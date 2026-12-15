# Production Deployment Guide

## 1. Database (PostgreSQL)
1. Provision a managed PostgreSQL database (Render PostgreSQL, Neon, Supabase, or Railway).
2. Copy the connection string (`postgresql://user:password@host:5432/dbname`).

## 2. Backend (Render)
1. Create a new **Web Service** on Render pointing to the repository with Root Directory `backend`.
2. Build Command: `pip install -r requirements.txt`
3. Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Set Environment Variables:
   - `DATABASE_URL`: Your PostgreSQL connection string.
   - `SECRET_KEY`: A strong random 32+ character string.
   - `CORS_ORIGINS`: Your deployed Vercel frontend URL (e.g. `https://your-app.vercel.app`).
   - `OPENAI_API_KEY`: Your OpenAI (or compatible) API key.
   - `OPENAI_MODEL`: `gpt-4o-mini` (or your preferred model).
   - `MAX_UPLOAD_SIZE_MB`: `5`

## 3. Frontend (Vercel)
1. Import the repository on Vercel and set the Root Directory to `frontend`.
2. Framework Preset: `Vite`.
3. Set Environment Variable:
   - `VITE_API_URL`: Your Render backend URL (e.g. `https://ai-resume-builder-api.onrender.com`).
4. Deploy. `frontend/vercel.json` handles SPA client-side routing rewrites.
