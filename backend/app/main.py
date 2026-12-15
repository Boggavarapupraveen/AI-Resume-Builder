import sys
from pathlib import Path

# Ensure backend/ is on sys.path when imported from repo root (e.g., Vercel)
_BACKEND_DIR = str(Path(__file__).resolve().parent.parent)
if _BACKEND_DIR not in sys.path:
    sys.path.insert(0, _BACKEND_DIR)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import ats, auth, jobs, resumes, templates
from app.core.config import get_settings
from app.core.database import Base, engine

settings = get_settings()

# Create tables on startup if not using external migrations
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Production-ready AI Resume Builder & ATS Compatibility Analyzer API",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(resumes.router)
app.include_router(ats.router)
app.include_router(jobs.router)
app.include_router(templates.router)


@app.get("/api/health", tags=["Health"])
def health_check():
    return {
        "status": "ok",
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "ai_configured": bool(settings.OPENAI_API_KEY and settings.OPENAI_API_KEY.strip()),
    }
