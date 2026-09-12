# ChapEvent

Micro-SaaS de billetterie flash et de collecte de cagnottes événementielles :
une Progressive Web App mobile-first destinée à la jeunesse et à la vie
nocturne à Abidjan. Zéro friction pour l'organisateur (pas de compte
classique — liens magiques à token unique) et paiement Mobile Money via
CinetPay pour l'acheteur.

## Stack technique

**Frontend** (`frontend/`) : Next.js 14 (App Router) + React 18, Tailwind
CSS, GSAP (animations/micro-interactions), `qrcode.react` (génération QR),
`html5-qrcode` (scan caméra), `recharts` (dashboards), `@ducanh2912/next-pwa`
(PWA/offline).

**Backend** (`backend/`) : Python, FastAPI + Uvicorn (ASGI), SQLAlchemy sur
PostgreSQL, `slowapi` (rate limiting), APScheduler (tâches planifiées, ex.
payout automatisé), tests sous `backend/tests`.

**Intégration WhatsApp** : scripts racine `connect_whatsapp.py` /
`disconnect_whatsapp.py` — pilotent une instance Evolution API
(WHATSAPP-BAILEYS) pour générer un QR de connexion (`qr.png`) et notifier via
WhatsApp en complément du flux billetterie.

**Infrastructure** : Docker Compose (services `db`, `backend`, `frontend`)
en développement ; `docker-compose.prod.yml` dédié pour la production, avec
cibles Render (backend/DB) et Netlify (frontend).

## Installation et lancement local

Prérequis : Docker et Docker Compose.

```bash
git clone <url-du-repo>
cd ChapEvent
docker compose up --build
```

Cela démarre trois services :

- `db` — PostgreSQL 15 sur le port `5432` (base `chapevent_db`)
- `backend` — API FastAPI sur `http://localhost:8000`
- `frontend` — application Next.js sur `http://localhost:3000`

Le frontend est préconfiguré pour appeler l'API sur
`http://localhost:8000` (variable `NEXT_PUBLIC_API_URL` dans
`docker-compose.yml`), et le backend se connecte à la base via
`DATABASE_URL=postgresql://admin:admin_password@db:5432/chapevent_db`.

### Lancement sans Docker (développement backend/frontend séparé)

```bash
# Backend
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload

# Frontend (dans un autre terminal)
cd frontend
npm install
npm run dev
```

Une base PostgreSQL locale (ou via `docker compose up db`) et la variable
`DATABASE_URL` correspondante restent nécessaires côté backend.

### Intégration WhatsApp (optionnelle)

```bash
python connect_whatsapp.py     # génère qr.png à scanner avec WhatsApp
python disconnect_whatsapp.py  # déconnecte l'instance
```

Nécessite une instance Evolution API accessible en local
(`http://localhost:8080` par défaut dans le script).

## Déploiement

Aucune URL de déploiement public n'est documentée à ce jour dans le projet.
Les cibles prévues sont Render (backend/DB) et Netlify (frontend), voir
`docker-compose.prod.yml`.

## Aperçu

Aucune capture d'écran n'est disponible pour le moment.
