"""
Configuration de la connexion à la base de données PostgreSQL via SQLAlchemy.
Ce module initialise le moteur (engine), configure le gestionnaire de session (SessionLocal)
et expose la classe `Base` dont hériteront tous les modèles de l'application.
"""
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# Récupération de la variable d'environnement ou valeur par défaut
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://admin:admin_password@db:5432/chapevent_db")

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()
