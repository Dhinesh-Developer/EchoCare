# EchoCare

> EchoCare is a privacy-aware AI healthcare companion that collects a person's health records, daily measurements, medicines, reports, and voice-based history in one place. Its RAG assistant answers from that person's own stored data and clearly reports when a requested record is unavailable.

EchoCare is a decision-support and record-management application. It does not diagnose, prescribe, or replace a licensed clinician.

## Table of Contents

- [Overview](#overview) · [Features](#features) · [Tech Stack](#tech-stack) · [Architecture](#architecture) · [Project Structure](#project-structure)
- [Prerequisites](#prerequisites) · [Installation](#installation) · [Environment Variables](#environment-variables) · [Usage](#usage)
- [API Documentation](#api-documentation) · [Database Design](#database-design) · [Testing](#testing) · [Deployment](#deployment)
- [Security](#security) · [Known Issues](#known-issues) · [Roadmap](#roadmap) · [Contributing](#contributing) · [License](#license) · [Contact](#contact)

## Overview

EchoCare helps individuals and families maintain a structured health record. Users can describe symptoms by text or voice, complete a guided intake, record daily wellness and vitals, manage medicine doses, upload medical reports, and prepare clinician-friendly summaries.

The Echo Companion is a retrieval-augmented generation application. Each request is scoped to the signed-in user's selected profile. It retrieves relevant evidence from that profile only. For questions about a report, medicine, symptom, reading, date, or previous event, it does not invent an answer or use another user's information. When the requested record is absent, it responds with `No such record found in your EchoCare records.`

## Features

- Guided health intake combining the former Story and Survey flows
- Voice-first symptom collection with English and Tamil transcription support
- Original voice/text wording plus an English copy for stored story entries
- Daily Health page combining wellness tracking, vitals, and medicine adherence
- Sleep, water, stress, energy, pain, mood, steps, notes, blood pressure, sugar, heart rate, SpO₂, temperature, weight, and BMI tracking
- Medicine schedules, daily dose check-offs, adherence summaries, and missed-dose history
- Medical report upload and manual report values with extraction and range checks
- Document Vault and Verified Report combined in one Trust Center page
- SHA-256 file integrity, versions, verification history, and human review workflows
- Admin KYC review and approval required before newly registered users can sign in
- Existing accounts remain usable without re-approval; administrator approval is a one-time gate for newly registered non-admin accounts
- Profile-scoped family records and controlled caregiver sharing
- Dashboard, analytics, timeline, alerts, consultation report, emergency card, doctor directory, and privacy controls
- Tamil, Hindi, and English interface translations
- CMCHIS hospital directory sourced from `hospital_data.txt`, with district, hospital-name, specialist, disease/symptom, and nearby-location search
- Two healthcare chatbots: private EchoCare record chat and a separate general healthcare web-search chatbot using Tavily
- Light theme only
- Safety screening before emergency content is stored or sent to an AI provider

## Screenshots

Screenshots are not currently committed. Add approved images under `docs/assets/` and reference them here when available.

## Tech Stack

| Category | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| UI and charts | CSS, Lucide React, Recharts, React Leaflet |
| Backend | Python, FastAPI, Uvicorn |
| Database | MongoDB Atlas or the built-in mock backend |
| Retrieval | ChromaDB with Gemini embeddings or a local fallback vectorizer |
| AI | Google Gemini, optional and consent-gated |
| Web search | Tavily, optional and restricted to general questions |
| Authentication | JWT, bcrypt, role-based access |
| Testing | Pytest and TypeScript build checks |

## Architecture

```text
React/Vite SPA
      │ HTTPS JSON and multipart requests
      ▼
FastAPI routers and services
      ├── JWT authentication, KYC approval, profile access, audit logging
      ├── MongoDB or mock database for source records and files
      ├── ChromaDB retrieval index for profile-scoped evidence
      ├── Gemini for optional generation, transcription, extraction, and embeddings
      └── Tavily for optional general healthcare web search (kept separate from private-record chat)
```

The Echo request sequence is safety screening, follow-up handling when appropriate, profile-scoped retrieval, optional general web search, and language-aware response generation. Private record questions do not use web search to fill missing evidence.

## Project Structure

```text
echocare_v3/
├── backend/app/
│   ├── main.py
│   ├── core/                 # configuration, database, auth dependencies
│   ├── routers/              # auth, records, AI, trust, reports, profiles, admin
│   └── services/             # RAG, vectors, agent, safety, files, reports
├── backend/tests/
├── backend/.env.example
├── backend/requirements.txt
├── frontend/src/components/
├── frontend/src/pages/
├── frontend/src/lib/
├── frontend/src/locales/
├── frontend/package.json
├── FEATURES.md
├── hospital_data.txt          # CMCHIS-empanelled Tamil Nadu hospital directory
├── control.md
└── README.md
```

## Prerequisites

- Python 3.11 or later recommended
- Node.js 18 or later and npm
- Git
- MongoDB Atlas or local MongoDB for persistent storage
- Google Gemini API key only for optional AI functions
- Tavily API key only for optional general web search

## Installation

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd EchoCare_v3/echocare_v3
```

Replace `YOUR_REPOSITORY_URL` with the actual repository URL.

### 2. Configure and start the backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate       # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # Windows: copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

Set `DB_BACKEND=mock` for a no-database development run. Use MongoDB settings for persistent data.

### 3. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`. FastAPI documentation is available at `http://localhost:8000/docs`.

## Environment Variables

Copy `backend/.env.example` to `backend/.env`. The example file contains the complete supported configuration.

| Variable | Purpose | Required |
|---|---|---|
| `DB_BACKEND` | `mock` or MongoDB-backed storage | Yes |
| `MONGODB_URI` | MongoDB connection string | MongoDB only |
| `MONGODB_DB` | MongoDB database name | MongoDB only |
| `SECRET_KEY` | JWT signing secret | Yes |
| `GOOGLE_API_KEY` | Gemini generation, transcription, vision, or embeddings | Optional |
| `TAVILY_API_KEY` | General web search | Optional |
| `CHROMA_DIR` | ChromaDB persistence directory | Optional |
| `FRONTEND_URL` | Allowed frontend origin | Recommended |
| `SMTP_*` | E-mail OTP and mail delivery settings | Optional |
| `MAX_UPLOAD_MB` | Maximum upload size | Optional |

Never commit `.env` files, API keys, JWT secrets, or uploaded health documents.

## Usage

1. Register with name, email, password, and required KYC details. New non-admin registrations require one-time administrator approval; existing accounts do not require re-approval.
2. Complete the guided Health Survey. Voice recording can capture the user's description in English or Tamil.
3. Use Daily Tracker for wellness, vitals, and medicine doses.
4. Upload reports through Medical Reports. Documents appear in the combined Trust Center.
5. Use Echo Companion for private profile-scoped questions about records, reports, medicines, symptoms, and trends.
6. Use the General healthcare chatbot for short, general healthcare questions. It uses Tavily web sources and never accesses private records.
7. Open Find Doctors to search the CMCHIS directory by district, specialist, hospital name, or disease/symptom suggestion. Use “Use my location” to sort by nearby distance.

## API Documentation

The complete API contract is generated by FastAPI at `/docs` and `/openapi.json`.

| Group | Representative endpoints | Purpose |
|---|---|---|
| Authentication | `/api/auth/register`, `/api/auth/login`, `/api/auth/me` | Account and session management |
| KYC | `/api/kyc/identity`, `/api/kyc/admin/pending`, `/api/kyc/admin/{uid}/decide` | Identity submission and approval |
| Records | `/api/story`, `/api/survey`, `/api/tracker`, `/api/vitals` | Patient-entered health records |
| Medicines | `/api/medicines`, `/api/medicines/{id}/dose` | Schedules and adherence |
| Reports | `/api/reports`, `/api/reports/{id}` | Uploads and extracted report data |
| AI | `/api/chat`, `/api/general-chat`, `/api/voice/transcribe`, `/api/ai/status` | Private RAG chat, general Tavily chat, voice, provider status |
| Hospitals | `/api/doctors`, `/api/doctors/meta`, `/api/doctors/stats` | CMCHIS hospital directory and search |
| Trust | `/api/vault`, `/api/verified-report`, `/api/review/queue` | Vault and human review |
| Sharing | `/api/sharing/*` | Profiles and caregiver access |

Use `/docs` for authorization requirements, schemas, response models, and the full endpoint list.

## Database Design

MongoDB is the source of truth. Records are keyed by `user_id` and `profile_id` so family profiles remain isolated. Main collections include users, profiles, story entries, survey responses, tracker entries, vitals, medicines, dose logs, reports, KYC documents, verified reports, sharing records, alerts, chat messages, consents, and audit events.

ChromaDB is a rebuildable retrieval index. Evidence includes a profile identifier and source metadata. It is not the authority for ownership or authorization. Every profile-scoped request is checked by the backend.

## Testing

```bash
cd backend
source .venv/bin/activate
pip install -r requirements-dev.txt
python3 -m pytest -q
```

Frontend type check and production build:

```bash
cd frontend
npm run build
```

## Deployment

Build the frontend with `npm run build`, serve `frontend/dist`, and run FastAPI behind an HTTPS reverse proxy. Configure persistent MongoDB, persistent ChromaDB storage, a unique `SECRET_KEY`, upload limits, allowed origins, and SMTP when required. Review health checks and logs before public deployment. See [control.md](control.md) for project-specific operations notes.

## Security

- Passwords use bcrypt and sessions use JWTs.
- New non-admin registrations have a one-time KYC approval gate before their first login; existing accounts are not blocked by this gate.
- Queries are scoped to the authenticated user and selected profile.
- Administrator and reviewer actions require server-side authorization.
- Emergency screening runs before relevant storage or model operations.
- Gemini and Tavily access is controlled by backend configuration and privacy settings.
- Public verification pages expose limited metadata rather than health records.
- File integrity uses SHA-256 hashes and version history.
- Use HTTPS, rotate secrets, validate uploads, and keep dependencies updated.

## Known Issues

- EchoCare is not a medical device and cannot diagnose or prescribe.
- Gemini, Tavily, SMTP, and MongoDB require external configuration when enabled.
- The mock database is for development and is not durable across restarts.
- The hospital directory contains CMCHIS facility listings, not proof of current availability or on-duty doctors.
- The supplied hospital directory has no exact latitude/longitude. Map pins and nearby sorting currently use stable district-level approximate coordinates; exact facility geocoding is required for production-grade distance results.
- PDF generation and some translated output are English-first.
- KYC review is administrator-driven. An ID suffix is not proof of identity by itself.
- Uploaded documents require an appropriate production storage and retention policy.
- No production clinical accuracy claim is made.

## Roadmap

- [ ] Add production object storage for uploaded documents
- [ ] Add automated end-to-end browser coverage
- [ ] Add issuer or DigiLocker verification where appropriate
- [ ] Add wearable integrations and background retention jobs
- [ ] Improve clinician workflows and multilingual PDF generation

## Contributing

1. Fork the repository.
2. Create a focused feature branch.
3. Update tests and documentation with the change.
4. Run backend tests and `npm run build`.
5. Submit a pull request describing behavior, security impact, and verification performed.

## License

No license file is currently present in the repository. Add a `LICENSE` file before distributing the project or accepting external contributions under a defined license.

## Contact

The maintainer, official repository URL, issue tracker, and support email are not declared in the current project files. Add them here when finalized.
