# Installation Guide

## Prerequisites

- Python 3.10 or newer
- Node.js 18 or newer
- npm 9 or newer

## Backend Setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`.

The first run may take longer because Sentence Transformers can download the embedding model. If the model cannot load, the service falls back to a Scikit-learn hashing vectorizer so development can continue. For a fast local demo without model download, set `EMBEDDING_BACKEND=sklearn` in `backend/.env`.

## Frontend Setup

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

The app will be available at `http://localhost:5173`.

## Sample Dataset

Sample notes live in `backend/sample_data/notes.json`. With `SEED_SAMPLE_DATA=true`, the backend loads them when the database is empty. You can also call:

```bash
curl -X POST http://localhost:8000/seed
```

## Useful Commands

```bash
# Backend health check
curl http://localhost:8000/health

# Frontend production build
cd frontend
npm run build
```
