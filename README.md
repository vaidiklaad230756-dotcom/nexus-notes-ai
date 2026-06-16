# Nexus Notes AI

Nexus Notes AI is a machine-learning powered web application for organizing and discovering information. It is not a traditional note-taking app: the core product experience is user-named categories, AI-generated divisions, semantic search, context references, tag suggestions, and duplicate detection.

## Stack

- Frontend: React, TypeScript, Tailwind CSS, Framer Motion, Lucide Icons
- Backend: Python, FastAPI, Sentence Transformers, Scikit-learn, SQLite
- Deployment: Vercel for frontend, Render or Railway for backend

## Project Structure

```text
frontend/             React + TypeScript SaaS interface
backend/              FastAPI semantic organization API
backend/app/          API, database, repository, and ML services
backend/sample_data/  Sample notes dataset
docs/                 Installation and deployment guides
```

## Quick Start

Backend:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload
```

Frontend:

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open the frontend at `http://localhost:5173`. The backend runs at `http://localhost:8000`.

## Core API

- `GET /notes`: list notes
- `GET /notes?q=research ideas`: semantic search
- `POST /notes`: create and organize a note
- `GET /notes/{id}`: note detail with context references and duplicate signal
- `PATCH /notes/{id}`: edit note and regenerate AI metadata
- `DELETE /notes/{id}`: delete note
- `GET /categories`: user-named categories with AI divisions
- `POST /seed`: load the sample dataset

## AI Behavior

The backend uses Sentence Transformers when available, with `all-MiniLM-L6-v2` as the default embedding model. It stores embeddings in SQLite, ranks notes with cosine similarity, divides notes with Scikit-learn clustering inside user categories, derives division names from TF-IDF topics, suggests editable tags, and flags near-duplicates above the configured threshold.

## Documentation

- [Installation Guide](docs/INSTALLATION.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- Database schema: [backend/schema.sql](backend/schema.sql)

## Environment

Backend values are documented in `backend/.env.example`. `EMBEDDING_BACKEND=auto` uses Sentence Transformers when the model can load and falls back to Scikit-learn when needed. Frontend values are documented in `frontend/.env.example`.
