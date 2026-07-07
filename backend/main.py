"""
Point d'entrée principal de l'application backend ChapEvent (FastAPI).
Gère l'initialisation de l'application, la configuration CORS, l'inclusion des routeurs,
ainsi que les tâches en arrière-plan (ex: Payout automatisé).
"""
from fastapi import FastAPI, UploadFile, File, Depends, HTTPException, Header, Request
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from apscheduler.schedulers.background import BackgroundScheduler
from sqlalchemy.orm import Session
from database import SessionLocal, engine
from routers import events
from fastapi.staticfiles import StaticFiles
import models
import os
import shutil
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from routers.events import limiter

# Helper pour obtenir une session de base de données dans les routes FastAPI
def get_db():
    """
    Fournit une session SQLAlchemy pour chaque requête HTTP.
    Ferme la session automatiquement une fois la requête terminée.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Création automatique des tables dans la base de données au démarrage (si elles n'existent pas)
models.Base.metadata.create_all(bind=engine)

def payout_job():
    """
    Tâche planifiée exécutée en arrière-plan (cron job).
    Récupère tous les événements ayant un solde virtuel positif, calcule la commission de la plateforme
    (5% + 100 FCFA par ticket vendu), et déclenche (simule) le reversement Wave à l'organisateur
    si son KYC (Know Your Customer) est vérifié.
    """
    db = SessionLocal()
    try:
        evenements = db.query(models.Evenement).filter(models.Evenement.solde_virtuel > 0).all()
        for ev in evenements:
            tickets_paid_count = db.query(models.Ticket).filter(
                models.Ticket.evenement_id == ev.id,
                models.Ticket.statut.in_(["paid", "valide", "scanned", "boisson_recuperee"])
            ).count()
            
            # Commission de la plateforme (5% + 100 FCFA par ticket)
            commission = (ev.solde_virtuel * 0.05) + (tickets_paid_count * 100)
            
            if ev.is_kyc_verified:
                payout = max(0.0, ev.solde_virtuel - commission)
                ev.solde_virtuel = 0.0
                print(f"[PAYOUT] Virement Wave de {payout:.2f} FCFA effectue vers {ev.numero_wave}", flush=True)
            else:
                print(f"[PAYOUT] Virement bloque - KYC en attente pour l'evenement {ev.id}", flush=True)
        db.commit()
    except Exception as e:
        print(f"[PAYOUT ERROR] {e}", flush=True)
    finally:
        db.close()

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Gestionnaire de cycle de vie de l'application FastAPI.
    Démarre le scheduler des tâches en arrière-plan au lancement et l'arrête proprement à l'extinction.
    """
    scheduler = BackgroundScheduler()
    # Le job de payout s'exécute toutes les 12 heures
    scheduler.add_job(payout_job, 'cron', hour='*/12', minute=0)
    scheduler.start()
    yield
    scheduler.shutdown()

app = FastAPI(title="ChapEvent API", lifespan=lifespan)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Configuration CORS pour autoriser le frontend (Next.js) à communiquer avec l'API
origins = [
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"], # Autorise tous les verbes HTTP (GET, POST, PUT, DELETE, etc.)
    allow_headers=["*"], # Autorise tous les headers
)

@app.middleware("http")
async def add_csp_header(request: Request, call_next):
    response = await call_next(request)
    # Autorise explicitement les requêtes vers le backend
    response.headers["Content-Security-Policy"] = "default-src 'self'; connect-src 'self' http://localhost:8000;"
    return response

import glob

@app.get("/api/track/{type_lien}/{ref}")
def register_click(type_lien: str, ref: str, request: Request, db: Session = Depends(get_db)):
    ip = request.client.host if request.client else "unknown"
    clic = models.ClicTracking(type_lien=type_lien, reference=ref, ip_address=ip)
    db.add(clic)
    db.commit()
    return {"status": "tracked"}

@app.get("/api/superadmin/metrics")
def get_superadmin_metrics(x_superadmin_token: str = Header(...), db: Session = Depends(get_db)):
    secret_token = os.getenv("SUPERADMIN_TOKEN")
    if not secret_token or x_superadmin_token != secret_token:
        raise HTTPException(status_code=401, detail="Accès non autorisé")

    evenements = db.query(models.Evenement).order_by(models.Evenement.id.asc()).all()
    tickets = db.query(models.Ticket).all()
    total_clics_prospect = db.query(models.ClicTracking).filter(models.ClicTracking.type_lien == "prospect").count()

    total_revenue = 0
    total_commission = 0
    tickets_by_status = {"pending": 0, "paid": 0, "scanned": 0, "boisson_recuperee": 0}
    chart_data = []
    events_data = []

    for ev in evenements:
        ev_tickets = [t for t in tickets if t.evenement_id == ev.id]
        ev_revenue = sum(t.categorie.prix for t in ev_tickets if t.statut in ["paid", "valide", "scanned", "boisson_recuperee"] and t.categorie)
        paid_count = len([t for t in ev_tickets if t.statut in ["paid", "valide", "scanned", "boisson_recuperee"]])
        commission = (ev_revenue * 0.05) + (paid_count * 100) if ev_revenue > 0 else 0
        
        total_revenue += ev_revenue
        total_commission += commission

        chart_data.append({
            "nom": ev.nom[:10] + "...",
            "revenu": ev_revenue,
            "commission": commission,
            "volume": len(ev_tickets)
        })

        ticket_details = []
        for t in ev_tickets:
            if t.statut in tickets_by_status:
                tickets_by_status[t.statut] += 1
            ticket_details.append({
                "id": t.id, "reference": t.reference, "acheteur": f"{t.prenom_acheteur} {t.nom_acheteur}",
                "telephone": t.telephone_acheteur, "statut": t.statut,
                "reseau": f"{t.plateforme_reseau}: {t.reseau_social}" if t.reseau_social else "N/A",
                "categorie": t.categorie.nom if t.categorie else "Standard", "prix": t.categorie.prix if t.categorie else 0
            })
        ticket_details.reverse()

        lien = db.query(models.LienAcces).filter(models.LienAcces.evenement_id == ev.id).first()
        kyc_url = None
        clics_public = 0
        if lien:
            found = glob.glob(f"./kyc_uploads/{lien.token_admin}.*")
            if found:
                kyc_url = found[0].replace("./", "/")
            clics_public = db.query(models.ClicTracking).filter(
                models.ClicTracking.type_lien == "public",
                models.ClicTracking.reference == lien.token_public
            ).count()

        scans_effectues = sum(1 for t in ev_tickets if t.statut in ["scanned", "boisson_recuperee"])
        
        events_data.append({
            "id": ev.id, "nom": ev.nom, "lieu": ev.lieu, "organisateur": ev.telephone_organisateur,
            "wave": ev.numero_wave, "kyc": ev.is_kyc_verified, "solde_virtuel": ev.solde_virtuel,
            "revenue_total": ev_revenue, "commission_generee": commission,
            "scans_started": scans_effectues > 0, "scans_count": scans_effectues,
            "url_affiche": ev.url_affiche, "kyc_url": kyc_url, "clics_public": clics_public,
            "tickets": ticket_details
        })

    events_data.reverse()

    return {
        "kpis": {
            "total_events": len(evenements), "total_tickets": len(tickets),
            "total_revenue": total_revenue, "total_commission": total_commission,
            "tickets_by_status": tickets_by_status, "total_clics_prospect": total_clics_prospect
        },
        "chart_data": chart_data, "events": events_data
    }

# Inclusion des routes spécifiques aux événements
app.include_router(events.router)

# Créer le dossier uploads s'il n'existe pas
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

os.makedirs("kyc_uploads", exist_ok=True)
app.mount("/kyc_uploads", StaticFiles(directory="kyc_uploads"), name="kyc_uploads")

@app.get("/health")
def health_check():
    """Route de vérification de l'état de santé du serveur."""
    return {"status": "ok"}


@app.post("/api/organizer/{token}/kyc")
async def upload_kyc(token: str, file: UploadFile = File(...), db: Session = Depends(get_db)):
    """
    Permet à un organisateur d'uploader son document d'identité (KYC)
    en utilisant son token d'administration. Valide le fichier et met à jour
    le statut `is_kyc_verified` de l'événement.
    """
    lien = db.query(models.LienAcces).filter(models.LienAcces.token_admin == token).first()
    if not lien:
        raise HTTPException(status_code=404, detail="Événement introuvable")

    evenement = db.query(models.Evenement).filter(models.Evenement.id == lien.evenement_id).first()
    if not evenement:
        raise HTTPException(status_code=404, detail="Événement introuvable")

    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in [".pdf", ".png", ".jpg", ".jpeg"]:
        raise HTTPException(status_code=400, detail="Seuls les fichiers PDF et les images (PNG, JPG) sont acceptés.")

    upload_dir = "./kyc_uploads"
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, f"{token}{ext}")
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    evenement.is_kyc_verified = True
    db.commit()
    db.refresh(evenement)

    return {"status": "success", "message": "KYC activé avec succès.", "is_kyc_verified": True}

