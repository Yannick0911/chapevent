from pydantic import BaseModel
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

class EvenementResponse(BaseModel):
    id: int
    token_public: str
    token_admin: str
    token_portier: str

    class Config:
        from_attributes = True
