import uuid
from sqlalchemy import Column, Integer, String, Date, Time, Text, ForeignKey, JSON, Boolean, Float
from sqlalchemy.orm import relationship
from database import Base

class Evenement(Base):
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
    __tablename__ = "sessions_evenement"

    id = Column(Integer, primary_key=True, index=True)
    evenement_id = Column(Integer, ForeignKey("evenements.id", ondelete="CASCADE"), nullable=False)
    date_session = Column(Date, nullable=False)
    heure_debut = Column(Time, nullable=False)
    heure_fin = Column(Time, nullable=False)

    evenement = relationship("Evenement", back_populates="sessions")

class CategorieBillet(Base):
    __tablename__ = "categories_billets"

    id = Column(Integer, primary_key=True, index=True)
    evenement_id = Column(Integer, ForeignKey("evenements.id", ondelete="CASCADE"), nullable=False)
    nom = Column(String, nullable=False)
    prix = Column(Integer, nullable=False)
    quantite_max = Column(Integer, nullable=False)

    evenement = relationship("Evenement", back_populates="categories")
    tickets = relationship("Ticket", back_populates="categorie")

class LienAcces(Base):
    __tablename__ = "liens_acces"

    id = Column(Integer, primary_key=True, index=True)
    evenement_id = Column(Integer, ForeignKey("evenements.id", ondelete="CASCADE"), nullable=False)
    token_public = Column(String, unique=True, index=True, nullable=False)
    token_admin = Column(String, unique=True, index=True, nullable=False)
    token_portier = Column(String, unique=True, index=True, nullable=False)

    evenement = relationship("Evenement", back_populates="liens_acces")

class Ticket(Base):
    __tablename__ = "tickets"

    id = Column(String, primary_key=True, index=True, default=lambda: str(uuid.uuid4()))
    evenement_id = Column(Integer, ForeignKey("evenements.id", ondelete="CASCADE"), nullable=False)
    categorie_id = Column(Integer, ForeignKey("categories_billets.id", ondelete="CASCADE"), nullable=False)
    nom_acheteur = Column(String, nullable=False)
    prenom_acheteur = Column(String, nullable=False)
    telephone_acheteur = Column(String, nullable=False)
    url_selfie = Column(String, nullable=True)
    suggestion_chanson = Column(String, nullable=True)
    options_ajoutees = Column(JSON, nullable=True)
    statut = Column(String, default="attente_vip", nullable=False) # attente_vip, valide, scanne, boisson_recuperee, paid, pending
    reference = Column(String, unique=True, index=True, nullable=True)
    qr_code = Column(Text, nullable=True)

    evenement = relationship("Evenement", back_populates="tickets")
    categorie = relationship("CategorieBillet", back_populates="tickets")

class Avis(Base):
    __tablename__ = "avis"

    id = Column(Integer, primary_key=True, index=True)
    evenement_id = Column(Integer, ForeignKey("evenements.id", ondelete="CASCADE"), nullable=False)
    telephone_organisateur = Column(String, index=True, nullable=False)
    note = Column(Integer, nullable=False) # 1 à 5
    badges_rapides = Column(JSON, nullable=True)
    commentaire = Column(Text, nullable=True)

    evenement = relationship("Evenement", back_populates="avis")
