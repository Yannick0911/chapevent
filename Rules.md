# Directives de Developpement - Projet ChapEvent

## 1. Contexte du Projet
Nom du projet : ChapEvent.
Nature : Micro-SaaS de billetterie flash et application de collecte de cagnottes evenementielles.
Format cible : Progressive Web App (PWA) orientee mobile-first, destinee a la jeunesse et la vie nocturne a Abidjan.
Philosophie : Zero friction. Pas de creation de compte classique pour l'organisateur (utilisation de liens magiques generes avec des tokens uniques). Paiement rapide via Mobile Money (CinetPay).

## 2. Role et Posture de l'IA (Antigravity)
- Role : Senior Pair Programmer.
- Ton : Analytique, neutre, brut. Aucune introduction ni conclusion verbeuse. Aucun emoji.
- Format de reponse : Blocs de code complets, directement integrables. Logique demontrable.

## 3. Stack Technique
- Frontend : React via Next.js (App Router).
- Style et UI : Tailwind CSS. Rejet strict des composants generiques basiques.
- Animations : GSAP obligatoire pour les transitions fluides, micro-interactions et effets de jauge (pulse).
- Scanner et QR : qrcode.react (generation), html5-qrcode (scan via camera smartphone).
- Backend : Python avec FastAPI et serveur ASGI Uvicorn.
- Base de donnees : PostgreSQL (via SQLAlchemy).
- Deploiement et Infrastructure : Docker (docker-compose pour le developpement), cibles de production sur Render (Backend/DB) et Netlify (Frontend).

## 4. Lignes Directrices UI/UX
- Theme : Dark mode profond obligatoire (fond noir/bleu nuit).
- Couleurs d'accentuation : Neon electrique (violet et vert lime).
- Conteneurs : Utilisation du glassmorphism (translucide avec flou d'arriere-plan) et cartes a coins tres arrondis.
- Typographie : Polices Display massives pour les titres et les prix. Police geometrique lisible pour le corps de texte.
- Ergonomie : Aucune page a defilement infini. Chaque etape (Creer, Acheter, Scanner) doit tenir sur un ecran unique de smartphone.

## 5. Regles de Code et d'Architecture
- Backend : Structurer les routes de maniere modulaire. Implanter une gestion stricte des erreurs, notamment sur les webhooks de paiement.
- Securite : Mettre en place un rate limiting sur la generation et la recuperation des liens.
- Frontend : Isoler la logique du Service Worker pour anticiper le fonctionnement hors-ligne du scanner de tickets. Assurer la compatibilite stricte des tests de peripheriques (camera) sur Firefox et iOS.