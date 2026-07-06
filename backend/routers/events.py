from fastapi import APIRouter, Depends, HTTPException, status, Response, Request, Header, Form, File, UploadFile, BackgroundTasks
from sqlalchemy.orm import Session
from pydantic import BaseModel
from services.whatsapp import send_whatsapp_message
import secrets
import uuid
import hmac
import hashlib
from slowapi import Limiter
from slowapi.util import get_remote_address

from database import SessionLocal
import models
import schemas

"""
Routeur FastAPI pour la gestion des événements.
Contient tous les endpoints pour la création, l'achat de tickets, la récupération d'informations
publiques et administratives, la gestion des webhooks (CinetPay), et le scan de billets.
"""

router = APIRouter(prefix="/events", tags=["events"])

limiter = Limiter(key_func=get_remote_address)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

import json
import os
import shutil

@router.post("", response_model=schemas.EvenementResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit("5/minute")
def create_event(
    request: Request,
    data: str = Form(...),
    affiche: UploadFile = File(None),
    db: Session = Depends(get_db)
):
    """
    Création d'un nouvel événement avec upload d'affiche.
    Génère 3 tokens sécurisés uniques (public, admin, portier).
    """
    parsed_data = json.loads(data)
    evenement = schemas.EvenementCreate(**parsed_data)

    url_affiche = None
    if affiche and affiche.filename:
        # 1. Verification de la taille (Max 5 Mo)
        affiche.file.seek(0, os.SEEK_END)
        if affiche.file.tell() > 5 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="Fichier trop volumineux (max 5 Mo)")
        affiche.file.seek(0)
        
        # 2. Lecture des Magic Bytes (Signature binaire de l'en-tete)
        header = affiche.file.read(2048)
        affiche.file.seek(0)
        
        # 3. Attribution securisee de l'extension basee sur le vrai contenu
        if header.startswith(b'\xff\xd8'):
            file_ext = ".jpg"
        elif header.startswith(b'\x89PNG\r\n\x1a\n'):
            file_ext = ".png"
        elif header.startswith(b'RIFF') and header[8:12] == b'WEBP':
            file_ext = ".webp"
        else:
            raise HTTPException(status_code=400, detail="Format binaire invalide ou falsifie. Seuls JPEG, PNG et WEBP sont acceptes.")
            
        os.makedirs("uploads", exist_ok=True)
        # L'extension est forcee par le serveur, on ignore l'extension client (Protection anti-shell)
        file_name = f"{uuid.uuid4()}{file_ext}"
        file_path = os.path.join("uploads", file_name)
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(affiche.file, buffer)
        url_affiche = f"/uploads/{file_name}"

    # Création de l'événement
    event_data = evenement.model_dump(exclude={"categories", "sessions"})
    db_evenement = models.Evenement(**event_data, url_affiche=url_affiche)
    db.add(db_evenement)
    db.commit()
    db.refresh(db_evenement)

    for cat in evenement.categories:
        db_cat = models.CategorieBillet(evenement_id=db_evenement.id, **cat.model_dump())
        db.add(db_cat)

    for session in evenement.sessions:
        db_session = models.SessionEvent(evenement_id=db_evenement.id, **session.model_dump())
        db.add(db_session)
    db.commit()

    # Génération des tokens sécurisés
    token_public = secrets.token_urlsafe(16)
    token_admin = secrets.token_urlsafe(32)
    token_portier = secrets.token_urlsafe(16)

    # Enregistrement des liens d'accès
    db_lien = models.LienAcces(
        evenement_id=db_evenement.id,
        token_public=token_public,
        token_admin=token_admin,
        token_portier=token_portier
    )
    db.add(db_lien)
    db.commit()
    db.refresh(db_lien)

    return {
        "id": db_evenement.id,
        "token_public": db_lien.token_public,
        "token_admin": db_lien.token_admin,
        "token_portier": db_lien.token_portier
    }

@router.get("/recover/{telephone}")
def recover_admin_token(telephone: str, db: Session = Depends(get_db)):
    """
    Récupère le token admin d'un événement basé sur le numéro de téléphone de l'organisateur.
    Pratique si l'organisateur a fermé la page après la création.
    """
    evenement = db.query(models.Evenement).filter(models.Evenement.telephone_organisateur == telephone).order_by(models.Evenement.id.desc()).first()
    if not evenement:
        raise HTTPException(status_code=404, detail="Aucun événement trouvé pour ce numéro de téléphone")
    
    lien = db.query(models.LienAcces).filter(models.LienAcces.evenement_id == evenement.id).first()
    if not lien:
        raise HTTPException(status_code=404, detail="Liens d'accès introuvables")
        
    return {"token_admin": lien.token_admin}


@router.get("/public/{token_public}", response_model=schemas.PublicEventDetails)
def get_public_event(token_public: str, db: Session = Depends(get_db)):
    """
    Récupère les détails publics d'un événement pour l'affichage de la page d'achat (Vibe).
    N'expose aucune donnée sensible ou d'administration.
    """
    lien = db.query(models.LienAcces).filter(models.LienAcces.token_public == token_public).first()
    if not lien:
        raise HTTPException(status_code=404, detail="Événement introuvable")

    evenement = db.query(models.Evenement).filter(models.Evenement.id == lien.evenement_id).first()
    if not evenement:
        raise HTTPException(status_code=404, detail="Événement introuvable")

    cats_response = []
    for cat in evenement.categories:
        sold = db.query(models.Ticket).filter(
            models.Ticket.categorie_id == cat.id,
            models.Ticket.statut.in_(["paid", "valide", "scanned", "boisson_recuperee"])
        ).count()
        cats_response.append({
            "id": cat.id,
            "nom": cat.nom,
            "prix": cat.prix,
            "quantite_max": cat.quantite_max,
            "tickets_sold": sold,
            "tickets_remaining": max(0, cat.quantite_max - sold)
        })

    sessions_response = []
    for s in evenement.sessions:
        sessions_response.append({
            "id": s.id,
            "date_session": s.date_session,
            "heure_debut": s.heure_debut,
            "heure_fin": s.heure_fin
        })

    public_tickets = db.query(models.Ticket).filter(
        models.Ticket.evenement_id == evenement.id,
        models.Ticket.is_public == True,
        models.Ticket.statut.in_(["paid", "valide", "scanned", "boisson_recuperee"])
    ).all()
    
    public_guests = []
    for t in public_tickets:
        public_guests.append({
            "prenom": t.prenom_acheteur,
            "nom_initial": t.nom_acheteur[0].upper() + "." if t.nom_acheteur else "",
            "reseau_social": t.reseau_social,
            "plateforme_reseau": t.plateforme_reseau
        })

    return {
        "nom": evenement.nom,
        "lieu": evenement.lieu,
        "sessions": sessions_response,
        "categories": cats_response,
        "public_guests": public_guests,
        "description_ambiance": evenement.description_ambiance,
        "url_affiche": evenement.url_affiche
    }


@router.post("/{token_public}/buy")
def buy_ticket(token_public: str, request: schemas.TicketBuyRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    """
    Initie le processus d'achat de billets.
    Vérifie la jauge, crée les tickets en base avec le statut 'pending', et renvoie
    l'URL de paiement simulé (qui devrait pointer vers CinetPay en production).
    """
    lien = db.query(models.LienAcces).filter(models.LienAcces.token_public == token_public).first()
    if not lien:
        raise HTTPException(status_code=404, detail="Événement introuvable")

    evenement = db.query(models.Evenement).filter(models.Evenement.id == lien.evenement_id).first()
    if not evenement:
        raise HTTPException(status_code=404, detail="Événement introuvable")

    if not request.achats:
        raise HTTPException(status_code=400, detail="Panier vide")

    ref = secrets.token_hex(3).upper()
    ticket_counter = 1

    for achat in request.achats:
        cat = db.query(models.CategorieBillet).filter(models.CategorieBillet.id == achat.categorie_id).with_for_update().first()
        if not cat or cat.evenement_id != evenement.id:
            raise HTTPException(status_code=400, detail=f"Catégorie de billet invalide: {achat.categorie_id}")

        tickets_sold = db.query(models.Ticket).filter(
            models.Ticket.categorie_id == cat.id,
            models.Ticket.statut.in_(["paid", "valide", "scanned", "boisson_recuperee"])
        ).count()

        if tickets_sold + achat.quantite > cat.quantite_max:
            raise HTTPException(status_code=400, detail=f"Guichet fermé ou stock insuffisant pour la catégorie {cat.nom}")

        # Create Tickets with 'pending' status
        for _ in range(achat.quantite):
            db_ticket = models.Ticket(
                evenement_id=evenement.id,
                categorie_id=cat.id,
                nom_acheteur=request.nom_acheteur,
                prenom_acheteur=request.prenom_acheteur,
                telephone_acheteur=request.telephone_acheteur,
                reseau_social=request.reseau_social,
                plateforme_reseau=request.plateforme_reseau,
                is_public=request.is_public,
                statut="pending",
                reference=f"{ref}-{ticket_counter}"
            )
            db.add(db_ticket)
            ticket_counter += 1

    db.commit()

    # Return simulated checkout URL
    tickets_crees = db.query(models.Ticket).filter(models.Ticket.reference.startswith(ref)).all()
    tickets_list = []
    for t in tickets_crees:
        tickets_list.append({
            "id": t.id,
            "reference": t.reference,
            "nom_acheteur": t.nom_acheteur,
            "prenom_acheteur": t.prenom_acheteur,
            "categorie": {"nom": t.categorie.nom, "prix": t.categorie.prix} if t.categorie else {"nom": "STANDARD", "prix": 0}
        })

    # Return simulated checkout URL along with all tickets
    for t in tickets_crees:
        message = f"Merci pour votre achat ! Votre ticket pour l'evenement est valide. Code court : {t.reference}. Lien unique pour acceder a votre billet et le presenter au portier : http://localhost:3000/ticket/{t.reference}"
        background_tasks.add_task(send_whatsapp_message, t.telephone_acheteur, message)

    return {
        "reference": ref,
        "payment_url": f"http://localhost:3000/pay-simulate?reference={ref}&token={token_public}",
        "tickets": tickets_list
    }

class RecoverRequest(BaseModel):
    phone: str

@router.post("/recover")
@limiter.limit("3/minute")
def recover_access(request: Request, payload: RecoverRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    phone = payload.phone

    # Organisateur
    events = db.query(models.Evenement).filter(models.Evenement.telephone_organisateur == phone).all()
    for ev in events:
        lien = db.query(models.LienAcces).filter(models.LienAcces.evenement_id == ev.id).first()
        if lien:
            msg_admin = f"Voici le lien d'administration secret de votre evenement : http://localhost:3000/dashboard/{lien.token_admin}"
            background_tasks.add_task(send_whatsapp_message, phone, msg_admin)

    # Acheteur
    tickets = db.query(models.Ticket).filter(models.Ticket.telephone_acheteur == phone).all()
    for t in tickets:
        msg_ticket = f"Voici votre ticket pour l'evenement. Code court : {t.reference}. Lien : http://localhost:3000/ticket/{t.reference}"
        background_tasks.add_task(send_whatsapp_message, phone, msg_ticket)

    return {"message": "Si le numero est connu, vos liens d'acces viennent de vous etre envoyes sur WhatsApp !"}


@router.post("/webhook/cinetpay")
async def webhook_cinetpay(request: Request, db: Session = Depends(get_db)):
    """
    Webhook de notification appelé par CinetPay après un paiement.
    Vérifie la signature HMAC pour des raisons de sécurité.
    Si le paiement est confirmé, valide les tickets en base, génère leur QR code
    et crédite le solde virtuel de l'événement.
    """
    signature = request.headers.get("x-token")
    if not signature:
        raise HTTPException(status_code=401, detail="Unauthorized")

    payload_bytes = await request.body()
    secret = b"cinetpay_secret" # In production, use os.environ.get("CINETPAY_SECRET")
    expected_signature = hmac.new(secret, payload_bytes, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(signature, expected_signature):
        raise HTTPException(status_code=401, detail="Unauthorized")

    payload = await request.json()
    # Payload format: {"transaction_id": "TK-XXXXXX", "status": "SUCCESS"}
    ref = payload.get("transaction_id")
    status_str = payload.get("status")

    if not ref:
        raise HTTPException(status_code=400, detail="Identifiant de transaction manquant")

    tickets = db.query(models.Ticket).filter(models.Ticket.reference.startswith(ref)).all()
    if not tickets:
        raise HTTPException(status_code=404, detail="Tickets introuvables")

    if status_str in ["SUCCESS", "SUCCESSFUL", "paid", "success"]:
        for ticket in tickets:
            ticket.statut = "paid"
            
            # Generate QR code using python-qrcode
            import qrcode
            import io
            import base64
            
            qr = qrcode.QRCode(version=1, box_size=10, border=4)
            qr.add_data(ticket.reference)
            qr.make(fit=True)
            img = qr.make_image(fill_color="black", back_color="white")
            buffered = io.BytesIO()
            img.save(buffered, format="PNG")
            img_str = base64.b64encode(buffered.getvalue()).decode("utf-8")
            
            ticket.qr_code = f"data:image/png;base64,{img_str}"
            
            # Credit event balance
            evenement = db.query(models.Evenement).filter(models.Evenement.id == ticket.evenement_id).first()
            if evenement:
                prix = ticket.categorie.prix if ticket.categorie else 0
                evenement.solde_virtuel += float(prix)

        db.commit()

    return {"status": "success", "message": f"{len(tickets)} tickets générés"}


@router.get("/tickets/{reference}")
def get_tickets(reference: str, response: Response, db: Session = Depends(get_db)):
    """
    Récupère tous les tickets générés pour une référence donnée après achat.
    """
    tickets = db.query(models.Ticket).filter(models.Ticket.reference.startswith(reference)).all()
    if not tickets:
        raise HTTPException(status_code=404, detail="Tickets introuvables")

    response.headers["Cache-Control"] = "public, max-age=31536000, immutable"

    evenement = db.query(models.Evenement).filter(models.Evenement.id == tickets[0].evenement_id).first()
    if not evenement:
        raise HTTPException(status_code=404, detail="Événement introuvable")

    tickets_list = []
    for ticket in tickets:
        tickets_list.append({
            "id": ticket.id,
            "reference": ticket.reference,
            "nom_acheteur": ticket.nom_acheteur,
            "prenom_acheteur": ticket.prenom_acheteur,
            "statut": ticket.statut,
            "qr_code": ticket.qr_code,
            "categorie": {"nom": ticket.categorie.nom, "prix": ticket.categorie.prix} if ticket.categorie else {"nom": "STANDARD", "prix": 0}
        })

    return {
        "evenement": {
            "nom": evenement.nom,
            "lieu": evenement.lieu,
            "sessions": [
                {
                    "date_session": s.date_session,
                    "heure_debut": s.heure_debut,
                    "heure_fin": s.heure_fin
                } for s in evenement.sessions
            ]
        },
        "tickets": tickets_list
    }


@router.get("/ticket/{reference}")
def get_ticket(reference: str, response: Response, db: Session = Depends(get_db)):
    """
    Récupère un ticket spécifique par sa référence pour l'afficher à l'utilisateur (après achat).
    Ajoute des en-têtes HTTP de cache pour optimiser le rendu du QR code.
    """
    ticket = db.query(models.Ticket).filter(models.Ticket.reference.startswith(reference)).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket introuvable")

    # Add caching headers for dynamic QR code rendering optimization
    response.headers["Cache-Control"] = "public, max-age=31536000, immutable"

    evenement = db.query(models.Evenement).filter(models.Evenement.id == ticket.evenement_id).first()
    if not evenement:
        raise HTTPException(status_code=404, detail="Événement introuvable")

    return {
        "reference": ticket.reference,
        "nom_acheteur": ticket.nom_acheteur,
        "prenom_acheteur": ticket.prenom_acheteur,
        "telephone_acheteur": ticket.telephone_acheteur,
        "statut": ticket.statut,
        "qr_code": ticket.qr_code,
        "categorie": {"nom": ticket.categorie.nom, "prix": ticket.categorie.prix} if ticket.categorie else {"nom": "STANDARD", "prix": 0},
        "evenement": {
            "nom": evenement.nom,
            "lieu": evenement.lieu,
            "sessions": [
                {
                    "date_session": s.date_session,
                    "heure_debut": s.heure_debut,
                    "heure_fin": s.heure_fin
                } for s in evenement.sessions
            ]
        }
    }


@router.get("/admin/{token_admin}")
def get_admin_event(token_admin: str, db: Session = Depends(get_db)):
    """
    Récupère les informations détaillées d'un événement pour l'interface Dashboard.
    Renvoie les statistiques de vente, les informations financières et la liste complète des invités (guests).
    Accessible uniquement via le token administrateur.
    """
    lien = db.query(models.LienAcces).filter(models.LienAcces.token_admin == token_admin).first()
    if not lien:
        raise HTTPException(status_code=404, detail="Lien d'administration introuvable")

    evenement = db.query(models.Evenement).filter(models.Evenement.id == lien.evenement_id).first()
    if not evenement:
        raise HTTPException(status_code=404, detail="Événement introuvable")

    guests = db.query(models.Ticket).filter(
        models.Ticket.evenement_id == evenement.id,
        models.Ticket.statut.in_(["paid", "valide", "scanned", "boisson_recuperee"])
    ).all()

    guest_list = []
    for g in guests:
        guest_list.append({
            "id": g.id,
            "nom": g.nom_acheteur,
            "prenom": g.prenom_acheteur,
            "telephone_acheteur": g.telephone_acheteur,
            "reference": g.reference,
            "categorie": g.categorie.nom if g.categorie else "N/A",
            "statut": g.statut,
            "suggestion_chanson": g.suggestion_chanson,
            "reseau_social": g.reseau_social,
            "plateforme_reseau": g.plateforme_reseau
        })

    cats_response = []
    tickets_sold = 0
    total_jauge = 0
    for cat in evenement.categories:
        sold = sum(1 for g in guests if g.categorie_id == cat.id)
        tickets_sold += sold
        total_jauge += cat.quantite_max
        cats_response.append({
            "id": cat.id,
            "nom": cat.nom,
            "prix": cat.prix,
            "quantite_max": cat.quantite_max,
            "tickets_sold": sold,
            "tickets_remaining": max(0, cat.quantite_max - sold)
        })

    sessions_response = []
    for s in evenement.sessions:
        sessions_response.append({
            "id": s.id,
            "date_session": s.date_session,
            "heure_debut": s.heure_debut,
            "heure_fin": s.heure_fin
        })

    return {
        "nom": evenement.nom,
        "lieu": evenement.lieu,
        "sessions": sessions_response,
        "categories": cats_response,
        "description_ambiance": evenement.description_ambiance,
        "telephone_organisateur": evenement.telephone_organisateur,
        "numero_wave": evenement.numero_wave,
        "is_kyc_verified": evenement.is_kyc_verified,
        "solde_virtuel": evenement.solde_virtuel,
        "tickets_sold": tickets_sold,
        "tickets_remaining": max(0, total_jauge - tickets_sold),
        "token_public": lien.token_public,
        "token_admin": lien.token_admin,
        "token_portier": lien.token_portier,
        "guests": guest_list
    }

@router.post("/scan/{ticket_uuid}")
def scan_ticket(ticket_uuid: str, authorization: str = Header(...), db: Session = Depends(get_db)):
    """
    Vérifie et consomme un ticket lors de l'accès à l'événement.
    Le token portier est requis dans les en-têtes d'autorisation (Header).
    Met à jour le statut du ticket de 'paid' ou 'valide' vers 'scanned' pour éviter la réutilisation.
    """
    lien = db.query(models.LienAcces).filter(models.LienAcces.token_portier == authorization).first()
    if not lien:
        raise HTTPException(status_code=401, detail="Jeton contrôleur invalide")

    ticket = db.query(models.Ticket).filter(models.Ticket.reference == ticket_uuid).first()
    if not ticket or ticket.evenement_id != lien.evenement_id:
        raise HTTPException(status_code=404, detail="Ticket introuvable pour cet événement")

    if ticket.statut in ["scanned", "boisson_recuperee"]:
        raise HTTPException(status_code=400, detail="Ticket déjà scanné")

    if ticket.statut != "paid" and ticket.statut != "valide":
        raise HTTPException(status_code=400, detail="Ticket non valide ou impayé")

    ticket.statut = "scanned"
    db.commit()
    return {"status": "success", "message": "Ticket valide", "ticket": {"nom": ticket.nom_acheteur, "prenom": ticket.prenom_acheteur}}

@router.get("/scan/guests")
def get_scan_guests(authorization: str = Header(...), db: Session = Depends(get_db)):
    """
    Récupère la liste des invités pour la recherche manuelle du portier.
    """
    lien = db.query(models.LienAcces).filter(models.LienAcces.token_portier == authorization).first()
    if not lien:
        raise HTTPException(status_code=401, detail="Jeton contrôleur invalide")
        
    guests = db.query(models.Ticket).filter(
        models.Ticket.evenement_id == lien.evenement_id,
        models.Ticket.statut.in_(["paid", "valide", "scanned", "boisson_recuperee"])
    ).all()
    
    guest_list = []
    for g in guests:
        guest_list.append({
            "reference": g.reference,
            "nom_acheteur": g.nom_acheteur,
            "prenom_acheteur": g.prenom_acheteur,
            "statut": g.statut,
            "categorie": g.categorie.nom if g.categorie else "STANDARD"
        })
        
    return guest_list
