import bleach
from pydantic import BaseModel, field_validator
from datetime import date, time
from typing import Optional

class CategorieBilletCreate(BaseModel):
    nom: str
    prix: int
    quantite_max: int

class EvenementCreate(BaseModel):
    nom: str
    date_debut: date
    date_fin: date
    heure: time
    lieu: str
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

    @field_validator('nom_acheteur', 'prenom_acheteur', mode='before')
    @classmethod
    def clean_strings(cls, v):
        if isinstance(v, str):
            return bleach.clean(v)
        return v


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
    date_debut: date
    date_fin: date
    heure: time
    lieu: str
    categories: list[CategorieBilletResponse]
    description_ambiance: Optional[str] = None
    url_affiche: Optional[str] = None

    class Config:
        from_attributes = True

