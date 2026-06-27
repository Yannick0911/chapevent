from fastapi import APIRouter, Depends, HTTPException, status, Response, Request, Header
from sqlalchemy.orm import Session
import secrets
import uuid
import hmac
import hashlib

from database import SessionLocal
import models
import schemas

router = APIRouter(prefix="/events", tags=["events"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/", response_model=schemas.EvenementResponse, status_code=status.HTTP_201_CREATED)
def create_event(evenement: schemas.EvenementCreate, db: Session = Depends(get_db)):
    # Création de l'événement
    db_evenement = models.Evenement(**evenement.model_dump())
    db.add(db_evenement)
    db.commit()
    db.refresh(db_evenement)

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
    evenement = db.query(models.Evenement).filter(models.Evenement.telephone_organisateur == telephone).order_by(models.Evenement.id.desc()).first()
    if not evenement:
        raise HTTPException(status_code=404, detail="Aucun événement trouvé pour ce numéro de téléphone")
    
    lien = db.query(models.LienAcces).filter(models.LienAcces.evenement_id == evenement.id).first()
    if not lien:
        raise HTTPException(status_code=404, detail="Liens d'accès introuvables")
        
    return {"token_admin": lien.token_admin}


@router.get("/public/{token_public}", response_model=schemas.PublicEventDetails)
def get_public_event(token_public: str, db: Session = Depends(get_db)):
    lien = db.query(models.LienAcces).filter(models.LienAcces.token_public == token_public).first()
    if not lien:
        raise HTTPException(status_code=404, detail="Événement introuvable")

    evenement = db.query(models.Evenement).filter(models.Evenement.id == lien.evenement_id).first()
    if not evenement:
        raise HTTPException(status_code=404, detail="Événement introuvable")

    tickets_sold = db.query(models.Ticket).filter(
        models.Ticket.evenement_id == evenement.id,
        models.Ticket.statut.in_(["paid", "valide", "scanned", "boisson_recuperee"])
    ).count()

    tickets_remaining = max(0, evenement.jauge_max - tickets_sold)

    return {
        "nom": evenement.nom,
        "date": evenement.date,
        "heure": evenement.heure,
        "lieu": evenement.lieu,
        "prix": evenement.prix,
        "jauge_max": evenement.jauge_max,
        "description_ambiance": evenement.description_ambiance,
        "url_affiche": evenement.url_affiche,
        "tickets_sold": tickets_sold,
        "tickets_remaining": tickets_remaining
    }


@router.post("/{token_public}/buy")
def buy_ticket(token_public: str, request: schemas.TicketBuyRequest, db: Session = Depends(get_db)):
    lien = db.query(models.LienAcces).filter(models.LienAcces.token_public == token_public).first()
    if not lien:
        raise HTTPException(status_code=404, detail="Événement introuvable")

    evenement = db.query(models.Evenement).filter(models.Evenement.id == lien.evenement_id).first()
    if not evenement:
        raise HTTPException(status_code=404, detail="Événement introuvable")

    tickets_sold = db.query(models.Ticket).filter(
        models.Ticket.evenement_id == evenement.id,
        models.Ticket.statut.in_(["paid", "valide", "scanned", "boisson_recuperee"])
    ).count()

    if tickets_sold >= evenement.jauge_max:
        raise HTTPException(status_code=400, detail="Guichet fermé, plus de places disponibles !")

    # Create Ticket with 'pending' status
    ref = str(uuid.uuid4())
    db_ticket = models.Ticket(
        evenement_id=evenement.id,
        nom_acheteur=request.nom_acheteur,
        prenom_acheteur=request.prenom_acheteur,
        telephone_acheteur=request.telephone_acheteur,
        statut="pending",
        reference=ref
    )
    db.add(db_ticket)
    db.commit()
    db.refresh(db_ticket)

    # Return simulated checkout URL
    return {
        "reference": ref,
        "payment_url": f"http://localhost:3000/pay-simulate?reference={ref}&token={token_public}"
    }


@router.post("/webhook/cinetpay")
async def webhook_cinetpay(request: Request, db: Session = Depends(get_db)):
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

    ticket = db.query(models.Ticket).filter(models.Ticket.reference == ref).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket introuvable")

    if status_str in ["SUCCESS", "SUCCESSFUL", "paid", "success"]:
        ticket.statut = "paid"
        
        # Generate QR code using python-qrcode
        import qrcode
        import io
        import base64
        
        qr = qrcode.QRCode(version=1, box_size=10, border=4)
        qr.add_data(ref)
        qr.make(fit=True)
        img = qr.make_image(fill_color="black", back_color="white")
        buffered = io.BytesIO()
        img.save(buffered, format="PNG")
        img_str = base64.b64encode(buffered.getvalue()).decode("utf-8")
        
        ticket.qr_code = f"data:image/png;base64,{img_str}"
        
        # Credit event balance
        evenement = db.query(models.Evenement).filter(models.Evenement.id == ticket.evenement_id).first()
        if evenement:
            evenement.solde_virtuel += float(evenement.prix)

        db.commit()
        db.refresh(ticket)

    return {"status": "success", "ticket_status": ticket.statut}


@router.get("/ticket/{reference}")
def get_ticket(reference: str, response: Response, db: Session = Depends(get_db)):
    ticket = db.query(models.Ticket).filter(models.Ticket.reference == reference).first()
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
        "evenement": {
            "nom": evenement.nom,
            "date": evenement.date,
            "heure": evenement.heure,
            "lieu": evenement.lieu,
            "prix": evenement.prix
        }
    }


@router.get("/admin/{token_admin}")
def get_admin_event(token_admin: str, db: Session = Depends(get_db)):
    lien = db.query(models.LienAcces).filter(models.LienAcces.token_admin == token_admin).first()
    if not lien:
        raise HTTPException(status_code=404, detail="Lien d'administration introuvable")

    evenement = db.query(models.Evenement).filter(models.Evenement.id == lien.evenement_id).first()
    if not evenement:
        raise HTTPException(status_code=404, detail="Événement introuvable")

    tickets_sold = db.query(models.Ticket).filter(
        models.Ticket.evenement_id == evenement.id,
        models.Ticket.statut.in_(["paid", "valide", "scanned", "boisson_recuperee"])
    ).count()

    tickets_remaining = max(0, evenement.jauge_max - tickets_sold)

    return {
        "nom": evenement.nom,
        "date": evenement.date,
        "heure": evenement.heure,
        "lieu": evenement.lieu,
        "prix": evenement.prix,
        "jauge_max": evenement.jauge_max,
        "description_ambiance": evenement.description_ambiance,
        "telephone_organisateur": evenement.telephone_organisateur,
        "numero_wave": evenement.numero_wave,
        "is_kyc_verified": evenement.is_kyc_verified,
        "solde_virtuel": evenement.solde_virtuel,
        "tickets_sold": tickets_sold,
        "tickets_remaining": tickets_remaining,
        "token_public": lien.token_public
    }

@router.post("/scan/{ticket_uuid}")
def scan_ticket(ticket_uuid: str, authorization: str = Header(...), db: Session = Depends(get_db)):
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
