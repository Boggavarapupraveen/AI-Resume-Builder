from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import JobApplication, Resume, User
from app.schemas.schemas import (
    JobApplicationCreate,
    JobApplicationOut,
    JobMatchRequest,
    JobMatchResponse,
)
from app.services.ai_service import match_job_description
from app.services.resume_parser import resume_data_to_text

router = APIRouter(prefix="/api/jobs", tags=["Job Matcher"])


@router.post("/match", response_model=JobMatchResponse)
def match_job(
    payload: JobMatchRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume_text = (payload.resume_text or "").strip()
    resume_data = None

    if payload.resume_id is not None:
        resume = (
            db.query(Resume)
            .filter(Resume.id == payload.resume_id, Resume.user_id == current_user.id)
            .first()
        )
        if not resume:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found.")
        resume_data = resume.resume_data
        resume_text = resume_data_to_text(resume_data)

    if len(resume_text) < 30:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please select a saved resume or paste resume text to match against the job description.",
        )

    return match_job_description(
        job_description=payload.job_description,
        resume_text=resume_text,
        job_title=payload.job_title,
        resume_data=resume_data,
    )


@router.get("/applications", response_model=List[JobApplicationOut])
def list_job_applications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(JobApplication)
        .filter(JobApplication.user_id == current_user.id)
        .order_by(JobApplication.created_at.desc())
        .all()
    )


@router.post("/applications", response_model=JobApplicationOut, status_code=status.HTTP_201_CREATED)
def create_job_application(
    payload: JobApplicationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if payload.resume_id is not None:
        resume = (
            db.query(Resume)
            .filter(Resume.id == payload.resume_id, Resume.user_id == current_user.id)
            .first()
        )
        if not resume:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found.")

    app_record = JobApplication(
        user_id=current_user.id,
        company_name=payload.company_name.strip(),
        job_title=payload.job_title.strip(),
        resume_id=payload.resume_id,
        application_status=payload.application_status.strip(),
    )
    db.add(app_record)
    db.commit()
    db.refresh(app_record)
    return app_record
