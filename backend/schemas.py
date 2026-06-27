import bleach
from pydantic import BaseModel, field_validator
from datetime import date, time
from typing import Optional

class EvenementCreate(BaseModel):
    nom: str
    date: date
    heure: time
    lieu: str
    prix: int
    jauge_max: int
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
    nom_acheteur: str
    prenom_acheteur: str
    telephone_acheteur: str

    @field_validator('nom_acheteur', 'prenom_acheteur', mode='before')
    @classmethod
    def clean_strings(cls, v):
        if isinstance(v, str):
            return bleach.clean(v)
        return v


class PublicEventDetails(BaseModel):
    nom: str
    date: date
    heure: time
    lieu: str
    prix: int
    jauge_max: int
    description_ambiance: Optional[str] = None
    url_affiche: Optional[str] = None
    tickets_sold: int
    tickets_remaining: int

    class Config:
        from_attributes = True

