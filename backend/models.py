"""
Définition des modèles de la base de données SQLAlchemy.
Chaque classe représente une table dans la base de données PostgreSQL.
"""
import uuid
import datetime
from sqlalchemy import Column, Integer, String, Date, Time, Text, ForeignKey, JSON, Boolean, Float, DateTime
from sqlalchemy.orm import relationship
from database import Base

class Evenement(Base):
    """
    Modèle central représentant un événement (ex: soirée, concert).
    Contient les informations générales (nom, lieu) ainsi que le solde virtuel
    généré par les ventes de tickets.
    """
    __tablename__ = "evenements"

    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String, nullable=False)
    lieu = Column(String, nullable=False)
    description_ambiance = Column(Text, nullable=True)
    url_affiche = Column(String, nullable=True)
    telephone_organisateur = Column(String, nullable=False)
    numero_wave = Column(String, nullable=False)
    is_kyc_verified = Column(Boolean, default=False, nullable=False)
    solde_virtuel = Column(Float, default=0.0, nullable=False)

    categories = relationship("CategorieBillet", back_populates="evenement", cascade="all, delete-orphan")
    sessions = relationship("SessionEvent", back_populates="evenement", cascade="all, delete-orphan")
    liens_acces = relationship("LienAcces", back_populates="evenement", cascade="all, delete-orphan")
    tickets = relationship("Ticket", back_populates="evenement", cascade="all, delete-orphan")
    avis = relationship("Avis", back_populates="evenement", cascade="all, delete-orphan")

class SessionEvent(Base):
    """
    Modèle représentant une session spécifique d'un événement (date et heures).
    Un événement peut avoir plusieurs sessions (ex: festival sur 3 jours).
    """
    __tablename__ = "sessions_evenement"

    id = Column(Integer, primary_key=True, index=True)
    evenement_id = Column(Integer, ForeignKey("evenements.id", ondelete="CASCADE"), nullable=False)
    date_session = Column(Date, nullable=False)
    heure_debut = Column(Time, nullable=False)
    heure_fin = Column(Time, nullable=False)

    evenement = relationship("Evenement", back_populates="sessions")

class CategorieBillet(Base):
    """
    Modèle définissant les différents types de billets disponibles pour un événement
    (ex: Standard, VIP, Early Bird) avec leur prix et la jauge maximale.
    """
    __tablename__ = "categories_billets"

    id = Column(Integer, primary_key=True, index=True)
    evenement_id = Column(Integer, ForeignKey("evenements.id", ondelete="CASCADE"), nullable=False)
    nom = Column(String, nullable=False)
    prix = Column(Integer, nullable=False)
    quantite_max = Column(Integer, nullable=False)

    evenement = relationship("Evenement", back_populates="categories")
    tickets = relationship("Ticket", back_populates="categorie")

class LienAcces(Base):
    """
    Modèle stockant les tokens (liens uniques) générés à la création de l'événement.
    Sert au routage sécurisé vers la vue publique, le dashboard admin et le scanner portier.
    """
    __tablename__ = "liens_acces"

    id = Column(Integer, primary_key=True, index=True)
    evenement_id = Column(Integer, ForeignKey("evenements.id", ondelete="CASCADE"), nullable=False)
    token_public = Column(String, unique=True, index=True, nullable=False)
    token_admin = Column(String, unique=True, index=True, nullable=False)
    token_portier = Column(String, unique=True, index=True, nullable=False)

    evenement = relationship("Evenement", back_populates="liens_acces")

class Ticket(Base):
    """
    Modèle représentant un billet acheté par un utilisateur.
    Stocke les données de l'acheteur, le statut du billet (ex: paid, scanned)
    ainsi que la référence unique et le code QR généré.
    """
    __tablename__ = "tickets"

    id = Column(String, primary_key=True, index=True, default=lambda: str(uuid.uuid4()))
    evenement_id = Column(Integer, ForeignKey("evenements.id", ondelete="CASCADE"), nullable=False)
    categorie_id = Column(Integer, ForeignKey("categories_billets.id", ondelete="CASCADE"), nullable=False)
    nom_acheteur = Column(String, nullable=False)
    prenom_acheteur = Column(String, nullable=False)
    telephone_acheteur = Column(String, nullable=False)
    reseau_social = Column(String, nullable=True)
    plateforme_reseau = Column(String, nullable=True)
    is_public = Column(Boolean, default=False, nullable=False)
    url_selfie = Column(String, nullable=True)
    suggestion_chanson = Column(String, nullable=True)
    options_ajoutees = Column(JSON, nullable=True)
    statut = Column(String, default="attente_vip", nullable=False) # attente_vip, valide, scanne, boisson_recuperee, paid, pending
    reference = Column(String, unique=True, index=True, nullable=True)
    qr_code = Column(Text, nullable=True)

    evenement = relationship("Evenement", back_populates="tickets")
    categorie = relationship("CategorieBillet", back_populates="tickets")

class Avis(Base):
    """
    Modèle permettant aux participants de laisser un avis (note et commentaire)
    sur un événement passé, rattaché au numéro de l'organisateur.
    """
    __tablename__ = "avis"

    id = Column(Integer, primary_key=True, index=True)
    evenement_id = Column(Integer, ForeignKey("evenements.id", ondelete="CASCADE"), nullable=False)
    telephone_organisateur = Column(String, index=True, nullable=False)
    note = Column(Integer, nullable=False) # 1 à 5
    badges_rapides = Column(JSON, nullable=True)
    commentaire = Column(Text, nullable=True)

    evenement = relationship("Evenement", back_populates="avis")

class ClicTracking(Base):
    __tablename__ = "clic_tracking"
    id = Column(Integer, primary_key=True, index=True)
    type_lien = Column(String, index=True) # ex: "prospect", "public"
    reference = Column(String, index=True)
    ip_address = Column(String, nullable=True)
    date_clic = Column(DateTime, default=datetime.datetime.utcnow)
