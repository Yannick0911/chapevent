"""
Définition des schémas Pydantic.
Utilisés pour la validation des données entrantes (Create/Request)
et le formatage des données sortantes (Response) de l'API FastAPI.
"""
import bleach
from pydantic import BaseModel, field_validator
from datetime import date, time
from typing import Optional

class CategorieBilletCreate(BaseModel):
    """Schéma pour la création d'une catégorie de billet."""
    nom: str
    prix: int
    quantite_max: int

class SessionEventCreate(BaseModel):
    """Schéma pour la création d'une session (horaires) associée à un événement."""
    date_session: str
    heure_debut: str
    heure_fin: str

class EvenementCreate(BaseModel):
    """
    Schéma principal pour la création d'un événement.
    Inclut les sessions et catégories imbriquées.
    Intègre un validateur pour nettoyer les chaînes de caractères afin d'éviter les failles XSS.
    """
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
    """Schéma de réponse renvoyé après la création réussie d'un événement, incluant les tokens d'accès."""
    id: int
    token_public: str
    token_admin: str
    token_portier: str

    class Config:
        from_attributes = True


class TicketPurchaseItem(BaseModel):
    """Schéma d'un élément du panier."""
    categorie_id: int
    quantite: int = 1

class TicketBuyRequest(BaseModel):
    """
    Schéma de validation pour la requête d'achat de billets.
    Nettoie également les entrées utilisateur contre les XSS.
    """
    nom_acheteur: str
    prenom_acheteur: str
    telephone_acheteur: str
    reseau_social: Optional[str] = None
    plateforme_reseau: Optional[str] = None
    is_public: bool = False
    achats: list[TicketPurchaseItem]

    @field_validator('nom_acheteur', 'prenom_acheteur', 'reseau_social', mode='before')
    @classmethod
    def clean_strings(cls, v):
        if isinstance(v, str):
            return bleach.clean(v)
        return v


class SessionEventResponse(BaseModel):
    """Schéma de formatage pour l'affichage d'une session dans la vue publique."""
    id: int
    date_session: date
    heure_debut: time
    heure_fin: time

class CategorieBilletResponse(BaseModel):
    """
    Schéma de réponse pour une catégorie de billet.
    Calcule et renvoie le nombre de billets vendus et restants dynamiquement.
    """
    id: int
    nom: str
    prix: int
    quantite_max: int
    tickets_sold: int
    tickets_remaining: int

    class Config:
        from_attributes = True

class PublicGuestResponse(BaseModel):
    prenom: str
    nom_initial: str
    reseau_social: Optional[str] = None
    plateforme_reseau: Optional[str] = None

class PublicEventDetails(BaseModel):
    """
    Schéma englobant les détails publics d'un événement, exposés à l'acheteur.
    Ne contient aucune donnée sensible ou liée à la gestion.
    """
    nom: str
    lieu: str
    sessions: list[SessionEventResponse]
    categories: list[CategorieBilletResponse]
    public_guests: list[PublicGuestResponse]
    description_ambiance: Optional[str] = None
    url_affiche: Optional[str] = None

    class Config:
        from_attributes = True

