from typing import List, Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import ATSAnalysis, Resume, User
from app.schemas.schemas import ATSAnalysisResponse, ATSAnalyzeRequest
from app.services.ats_engine import analyze_resume
from app.services.resume_parser import (
    extract_text_from_docx,
    extract_text_from_pdf,
    resume_data_to_text,
)

router = APIRouter(prefix="/api/ats", tags=["ATS Analyzer"])
settings = get_settings()

ALLOWED_EXTENSIONS = {".pdf", ".docx"}


@router.post("/analyze", response_model=ATSAnalysisResponse)
def analyze_resume_endpoint(
    payload: ATSAnalyzeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume_text = (payload.resume_text or "").strip()

    if payload.resume_id is not None:
        resume = (
            db.query(Resume)
            .filter(Resume.id == payload.resume_id, Resume.user_id == current_user.id)
            .first()
        )
        if not resume:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found.")
        resume_text = resume_data_to_text(resume.resume_data)

    if len(resume_text) < 30:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please provide sufficient resume text or select a saved resume.",
        )

    result = analyze_resume(
        resume_text=resume_text,
        job_title=payload.job_title or "",
        job_description=payload.job_description or "",
    )

    record = ATSAnalysis(
        user_id=current_user.id,
        resume_id=payload.resume_id,
        job_title=(payload.job_title or "").strip() or None,
        job_description=(payload.job_description or "").strip() or None,
        overall_score=result["overall_score"],
        category_scores=result["category_scores"],
        matched_keywords=result["matched_keywords"],
        missing_keywords=result["missing_keywords"],
        recommendations=result["recommendations"],
        analysis_details={
            "score_label": result["score_label"],
            "mode": result["mode"],
            "missing_skills": result["missing_skills"],
            "weak_sections": result["weak_sections"],
            "formatting_issues": result["formatting_issues"],
            "grammar_issues": result["grammar_issues"],
            "methodology": result["methodology"],
            "disclaimer": result["disclaimer"],
        },
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    result["id"] = record.id
    result["created_at"] = record.created_at
    return result


@router.post("/upload", response_model=ATSAnalysisResponse)
async def upload_and_analyze_resume(
    file: UploadFile = File(...),
    job_title: Optional[str] = Form(default=""),
    job_description: Optional[str] = Form(default=""),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    filename = (file.filename or "").lower()
    ext = ""
    if filename.endswith(".pdf"):
        ext = ".pdf"
    elif filename.endswith(".docx"):
        ext = ".docx"
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file format. Only PDF and DOCX files are accepted.",
        )

    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file is empty.")

    if len(file_bytes) > settings.max_upload_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum allowed size of {settings.MAX_UPLOAD_SIZE_MB} MB.",
        )

    # Validate magic bytes
    if ext == ".pdf" and not file_bytes.startswith(b"%PDF"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid PDF file signature.",
        )
    if ext == ".docx" and not file_bytes.startswith(b"PK"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid DOCX file signature.",
        )

    try:
        if ext == ".pdf":
            extracted_text, meta = extract_text_from_pdf(file_bytes)
        else:
            extracted_text, meta = extract_text_from_docx(file_bytes)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Could not parse the uploaded {ext.upper()} file: {str(exc)}",
        )

    if len(extracted_text.strip()) < 30:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Could not extract readable text from this document. If this is a scanned image-only PDF, please use an OCR-processed PDF or paste your resume text directly.",
        )

    result = analyze_resume(
        resume_text=extracted_text,
        job_title=job_title or "",
        job_description=job_description or "",
        file_metadata=meta,
    )

    record = ATSAnalysis(
        user_id=current_user.id,
        resume_id=None,
        job_title=(job_title or "").strip() or None,
        job_description=(job_description or "").strip() or None,
        overall_score=result["overall_score"],
        category_scores=result["category_scores"],
        matched_keywords=result["matched_keywords"],
        missing_keywords=result["missing_keywords"],
        recommendations=result["recommendations"],
        analysis_details={
            "filename": file.filename,
            "score_label": result["score_label"],
            "mode": result["mode"],
            "missing_skills": result["missing_skills"],
            "weak_sections": result["weak_sections"],
            "formatting_issues": result["formatting_issues"],
            "grammar_issues": result["grammar_issues"],
            "methodology": result["methodology"],
            "disclaimer": result["disclaimer"],
        },
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    result["id"] = record.id
    result["created_at"] = record.created_at
    return result


@router.get("/history", response_model=List[dict])
def get_ats_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    records = (
        db.query(ATSAnalysis)
        .filter(ATSAnalysis.user_id == current_user.id)
        .order_by(ATSAnalysis.created_at.desc())
        .limit(30)
        .all()
    )
    output = []
    for r in records:
        details = r.analysis_details or {}
        output.append({
            "id": r.id,
            "resume_id": r.resume_id,
            "job_title": r.job_title or "General Resume Quality Check",
            "overall_score": r.overall_score,
            "score_label": details.get("score_label", ""),
            "mode": details.get("mode", "general_quality"),
            "category_scores": r.category_scores,
            "matched_keywords": r.matched_keywords,
            "missing_keywords": r.missing_keywords,
            "recommendations": r.recommendations,
            "created_at": r.created_at,
        })
    return output
