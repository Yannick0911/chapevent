from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import secrets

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
