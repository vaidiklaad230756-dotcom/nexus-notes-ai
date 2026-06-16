# Deployment Guide

## Backend on Render

1. Create a new Render Web Service.
2. Set the root directory to `backend`.
3. Use this build command:

```bash
pip install -r requirements.txt
```

4. Use this start command:

```bash
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

5. Add environment variables:

```text
DATABASE_URL=sqlite:///./nexus_notes.db
FRONTEND_ORIGIN=https://your-vercel-app.vercel.app
EMBEDDING_MODEL=all-MiniLM-L6-v2
EMBEDDING_BACKEND=auto
SEED_SAMPLE_DATA=true
DUPLICATE_THRESHOLD=0.92
```

The included `backend/render.yaml` can also be used as a Render blueprint.

## Backend on Railway

1. Create a Railway service from the repository.
2. Set the service root to `backend`.
3. Add the same environment variables listed above.
4. Use the start command:

```bash
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

## Frontend on Vercel

1. Create a Vercel project from the repository.
2. Set the root directory to `frontend`.
3. Add this environment variable:

```text
VITE_API_URL=https://your-backend-url.onrender.com
```

4. Deploy. The included `frontend/vercel.json` points Vercel to the Vite build output.

## Deployment Notes

- SQLite is simple for this project, but free hosting file systems may be ephemeral. For persistent production data, mount persistent storage or replace the repository layer with a managed database.
- Keep `FRONTEND_ORIGIN` on the backend equal to the deployed frontend URL so browser requests pass CORS.
- The first production request that loads the transformer model can be slower than subsequent requests.
