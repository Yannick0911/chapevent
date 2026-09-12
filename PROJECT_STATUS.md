# PROJECT_STATUS.md

## Stack et décisions clés

**Frontend** : Next.js (App Router) + React, Tailwind CSS, GSAP pour les
animations/micro-interactions, `qrcode.react` (génération QR) et
`html5-qrcode` (scan caméra).

**Backend** : Python, FastAPI + Uvicorn (ASGI), PostgreSQL via SQLAlchemy.

**Infrastructure** : Docker Compose (`db`, `backend`, `frontend`) en
développement ; cibles de production Render (backend/DB) et Netlify
(frontend).

**Décision produit centrale** (`Rules.md`) : micro-SaaS de billetterie
flash et de cagnottes événementielles, PWA mobile-first ciblant la vie
nocturne à Abidjan. Zéro friction organisateur — pas de compte classique,
liens magiques à token unique. Paiement Mobile Money via CinetPay.
Direction artistique imposée : dark mode profond, néon violet/vert lime,
glassmorphism, pas de scroll infini.

## État actuel

- Backend structuré en routers/services/schemas avec tests (`backend/tests`).
- Intégration WhatsApp présente au niveau racine (`connect_whatsapp.py`,
  `disconnect_whatsapp.py`, `qr.png`) — suggère un canal de notification ou
  de scan lié à WhatsApp en plus du flux billetterie principal.
- `docker-compose.prod.yml` distinct du compose de dev existe déjà, signe
  d'une réflexion de déploiement déjà entamée.

## En cours

Rien de spécifique identifié comme en cours au moment de la rédaction —
à mettre à jour à la prochaine session de travail sur ce projet.

## Bloquant / en attente d'une décision utilisateur

Aucun bloquant explicite trouvé dans la documentation existante du projet
(`Rules.md` ne liste pas de dette connue). À constituer au fil des
prochaines sessions.

## Dernière session

Première version de ce fichier, créée lors de la standardisation
`PROJECT_STATUS.md` sur les 10 projets du portefeuille (voir
`~/dev/CONSOLIDATION_REPORT.md`). Propagation des 3 fichiers de règles du
starter kit (`00`, `10`, `25`) dans la même session.
