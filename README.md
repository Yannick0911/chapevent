# ChapEvent — Flash Ticketing & Event Crowdfunding PWA

![Next.js](https://img.shields.io/badge/Next.js-App_Router-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-Motion-88CE02?style=flat-square&logo=greensock&logoColor=black)
![PWA](https://img.shields.io/badge/Mobile--First-PWA-5A0FC8?style=flat-square)
![Python](https://img.shields.io/badge/Backend-Python_API-3776AB?style=flat-square&logo=python&logoColor=white)

**ChapEvent** is a mobile-first **Progressive Web App (PWA)** for flash event ticketing and group contributions designed for Abidjan's nightlife and youth event ecosystem.

Built around **zero-friction organizer onboarding** (launch an event in under 60 seconds), instant QR-code ticket generation, and real-time camera-based entry validation at the door.

---

## Architecture

```mermaid
flowchart TD
    ORG["Event Organizer (Mobile PWA)"] -->|Create Event & Tiers| API["Backend API"]
    GUEST["Attendee (Mobile Web)"] -->|Purchase / Contribute| PAY["Mobile Money / Payment Flow"]
    PAY --> API
    API -->|Signed Ticket Payload| QR["QR Ticket Generator (qrcode.react)"]
    STAFF["Door Staff (PWA Scanner)"] -->|html5-qrcode Camera Scan| API
    API -->|Atomic Check-In| DB[("Relational Database")]
```

---

## Key Features & Engineering Choices

- **Zero-Friction Mobile-First UX**: Engineered specifically for mobile networks and touch ergonomics, enhanced with subtle GSAP micro-interactions.
- **End-to-End QR Lifecycle**: Client-side QR rendering (`qrcode.react`) paired with real-time camera scanning (`html5-qrcode`) and single-use check-in verification to prevent duplicate entries.
- **West African Payment Readiness**: Designed around local payment flows (Mobile Money: Wave, Orange Money, MTN MoMo, Djamo) and ARTCI/GDPR privacy standards.
- **100% Software Architecture**: Zero hardware lock-in — any smartphone browser acts as a door scanner.

---

## Development Timeline & Metrics

| Metric | Value |
|---|---|
| **Development Window** | Jun 2026 – Dec 2026 |
| **Active Build Days** | 14 focused engineering days |
| **Commit History** | 125 structured commits |
| **Role** | Solo Architect & Full-Stack Engineer |

---

## Tech Stack

- **Frontend**: Next.js (App Router), React, TypeScript, Tailwind CSS, GSAP, `qrcode.react`, `html5-qrcode`
- **Backend**: Python API, SQLAlchemy, relational persistence
- **Quality & Security**: OWASP checklist, ARTCI/GDPR compliance, `gitleaks` pre-commit hooks

---

## Local Setup

```bash
# Backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r backend/requirements.txt
# Configure .env from .env.example and start API

# Frontend
cd frontend
npm install
npm run dev
```

---

## Author

Built by **Yannick Sica** — Full-Stack Engineer & AI-Native Solo Builder (Abidjan, Côte d'Ivoire).
