from typing import List
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import Resume, ResumeVersion, User
from app.schemas.schemas import (
    ResumeCreate,
    ResumeGenerateRequest,
    ResumeGenerateResponse,
    ResumeImproveRequest,
    ResumeImproveResponse,
    ResumeOut,
    ResumeUpdate,
)
from app.services.ai_service import generate_resume_content, improve_resume_section
from app.services.document_generator import generate_docx, generate_pdf

router = APIRouter(prefix="/api/resumes", tags=["Resumes"])


@router.post("", response_model=ResumeOut, status_code=status.HTTP_201_CREATED)
def create_resume(
    payload: ResumeCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = Resume(
        user_id=current_user.id,
        resume_title=payload.resume_title.strip(),
        resume_data=payload.resume_data.model_dump(),
        template_name=payload.template_name,
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)
    return resume


@router.post("/{resume_id}/duplicate", response_model=ResumeOut, status_code=status.HTTP_201_CREATED)
def duplicate_resume(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    original = (
        db.query(Resume)
        .filter(Resume.id == resume_id, Resume.user_id == current_user.id)
        .first()
    )
    if not original:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found.")
    copy = Resume(
        user_id=current_user.id,
        resume_title=f"{original.resume_title} (Copy)",
        resume_data=original.resume_data,
        template_name=original.template_name,
    )
    db.add(copy)
    db.commit()
    db.refresh(copy)
    return copy


@router.get("/{resume_id}/versions")
def list_resume_versions(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = (
        db.query(Resume)
        .filter(Resume.id == resume_id, Resume.user_id == current_user.id)
        .first()
    )
    if not resume:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found.")
    versions = (
        db.query(ResumeVersion)
        .filter(ResumeVersion.resume_id == resume_id)
        .order_by(ResumeVersion.created_at.desc())
        .all()
    )
    return [
        {
            "id": v.id,
            "resume_id": v.resume_id,
            "version_name": v.version_name,
            "created_at": v.created_at,
        }
        for v in versions
    ]


@router.get("", response_model=List[ResumeOut])
def list_resumes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Resume)
        .filter(Resume.user_id == current_user.id)
        .order_by(Resume.updated_at.desc())
        .all()
    )


@router.get("/{resume_id}", response_model=ResumeOut)
def get_resume(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = (
        db.query(Resume)
        .filter(Resume.id == resume_id, Resume.user_id == current_user.id)
        .first()
    )
    if not resume:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found.")
    return resume


@router.put("/{resume_id}", response_model=ResumeOut)
def update_resume(
    resume_id: int,
    payload: ResumeUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = (
        db.query(Resume)
        .filter(Resume.id == resume_id, Resume.user_id == current_user.id)
        .first()
    )
    if not resume:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found.")

    if payload.resume_title is not None:
        resume.resume_title = payload.resume_title.strip()
    if payload.resume_data is not None:
        resume.resume_data = payload.resume_data.model_dump()
    if payload.template_name is not None:
        resume.template_name = payload.template_name

    db.commit()
    db.refresh(resume)
    return resume


@router.post("/{resume_id}/duplicate", response_model=ResumeOut, status_code=status.HTTP_201_CREATED)
def duplicate_resume(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    original = (
        db.query(Resume)
        .filter(Resume.id == resume_id, Resume.user_id == current_user.id)
        .first()
    )
    if not original:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found.")
    copy = Resume(
        user_id=current_user.id,
        resume_title=f"{original.resume_title} (Copy)",
        resume_data=original.resume_data,
        template_name=original.template_name,
    )
    db.add(copy)
    db.commit()
    db.refresh(copy)
    return copy


@router.get("/{resume_id}/versions")
def list_resume_versions(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = (
        db.query(Resume)
        .filter(Resume.id == resume_id, Resume.user_id == current_user.id)
        .first()
    )
    if not resume:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found.")
    versions = (
        db.query(ResumeVersion)
        .filter(ResumeVersion.resume_id == resume_id)
        .order_by(ResumeVersion.created_at.desc())
        .all()
    )
    return [
        {
            "id": v.id,
            "resume_id": v.resume_id,
            "version_name": v.version_name,
            "created_at": v.created_at,
        }
        for v in versions
    ]


@router.delete("/{resume_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_resume(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = (
        db.query(Resume)
        .filter(Resume.id == resume_id, Resume.user_id == current_user.id)
        .first()
    )
    if not resume:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found.")
    db.delete(resume)
    db.commit()
    return None


@router.post("/generate", response_model=ResumeGenerateResponse)
def generate_resume(
    payload: ResumeGenerateRequest,
    current_user: User = Depends(get_current_user),
):
    result = generate_resume_content(
        resume_data=payload.resume_data.model_dump(),
        target_role=payload.target_role,
        job_description=payload.job_description,
    )
    return result


@router.post("/improve", response_model=ResumeImproveResponse)
def improve_section(
    payload: ResumeImproveRequest,
    current_user: User = Depends(get_current_user),
):
    return improve_resume_section(
        section_type=payload.section_type,
        content=payload.content,
        target_role=payload.target_role,
        context=payload.context,
    )


@router.get("/{resume_id}/export/pdf")
def export_resume_pdf(
    resume_id: int,
    template: str = Query(default=""),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = (
        db.query(Resume)
        .filter(Resume.id == resume_id, Resume.user_id == current_user.id)
        .first()
    )
    if not resume:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found.")

    tpl = template or resume.template_name or "modern-professional"
    pdf_bytes = generate_pdf(resume.resume_data, tpl)
    safe_name = "".join(c if c.isalnum() or c in ("-", "_") else "_" for c in resume.resume_title) or "resume"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{safe_name}.pdf"'},
    )


@router.get("/{resume_id}/export/docx")
def export_resume_docx(
    resume_id: int,
    template: str = Query(default=""),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = (
        db.query(Resume)
        .filter(Resume.id == resume_id, Resume.user_id == current_user.id)
        .first()
    )
    if not resume:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resume not found.")

    tpl = template or resume.template_name or "modern-professional"
    docx_bytes = generate_docx(resume.resume_data, tpl)
    safe_name = "".join(c if c.isalnum() or c in ("-", "_") else "_" for c in resume.resume_title) or "resume"
    return Response(
        content=docx_bytes,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": f'attachment; filename="{safe_name}.docx"'},
    )
