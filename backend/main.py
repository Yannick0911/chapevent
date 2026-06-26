from fastapi import FastAPI, UploadFile, File, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from apscheduler.schedulers.background import BackgroundScheduler
from sqlalchemy.orm import Session
from database import SessionLocal, engine
from routers import events
import models
import os
import shutil

# Helper to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Create database tables
models.Base.metadata.create_all(bind=engine)

def payout_job():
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
    scheduler = BackgroundScheduler()
    # Runs every 12 hours
    scheduler.add_job(payout_job, 'cron', hour='*/12', minute=0)
    scheduler.start()
    yield
    scheduler.shutdown()

app = FastAPI(title="ChapEvent API", lifespan=lifespan)


origins = [
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(events.router)

@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.post("/api/organizer/{token}/kyc")
async def upload_kyc(token: str, file: UploadFile = File(...), db: Session = Depends(get_db)):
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

