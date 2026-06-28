import bleach
from pydantic import BaseModel, field_validator
from datetime import date, time
from typing import Optional

class CategorieBilletCreate(BaseModel):
    nom: str
    prix: int
    quantite_max: int

class SessionEventCreate(BaseModel):
    date_session: str
    heure_debut: str
    heure_fin: str

class EvenementCreate(BaseModel):
    nom: str
    lieu: str
    sessions: list[SessionEventCreate]
    categories: list[CategorieBilletCreate]
    description_ambiance: Optional[str] = None
    telephone_organisateur: str
    numero_wave: str

    @field_validator('nom', 'lieu', 'description_ambiance', mode='before')
    @classmethod
    def clean_strings(cls, v):
        if isinstance(v, str):
            return bleach.clean(v)
        return v

class EvenementResponse(BaseModel):
    id: int
    token_public: str
    token_admin: str
    token_portier: str

    class Config:
        from_attributes = True


class TicketBuyRequest(BaseModel):
    categorie_id: int
    nom_acheteur: str
    prenom_acheteur: str
    telephone_acheteur: str
    quantite: int = 1

    @field_validator('nom_acheteur', 'prenom_acheteur', mode='before')
    @classmethod
    def clean_strings(cls, v):
        if isinstance(v, str):
            return bleach.clean(v)
        return v


class SessionEventResponse(BaseModel):
    id: int
    date_session: date
    heure_debut: time
    heure_fin: time

class CategorieBilletResponse(BaseModel):
    id: int
    nom: str
    prix: int
    quantite_max: int
    tickets_sold: int
    tickets_remaining: int

    class Config:
        from_attributes = True

class PublicEventDetails(BaseModel):
    nom: str
    lieu: str
    sessions: list[SessionEventResponse]
    categories: list[CategorieBilletResponse]
    description_ambiance: Optional[str] = None
    url_affiche: Optional[str] = None

    class Config:
        from_attributes = True

