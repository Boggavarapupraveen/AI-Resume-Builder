import io
from typing import Any, Dict, Tuple
import fitz  # PyMuPDF
import pdfplumber
from docx import Document


def extract_text_from_pdf(file_bytes: bytes) -> Tuple[str, Dict[str, Any]]:
    """Extract text and structural metadata from a PDF file using PyMuPDF with pdfplumber fallback."""
    metadata: Dict[str, Any] = {
        "page_count": 0,
        "has_images": False,
        "has_tables": False,
        "extractor": "pymupdf",
    }
    text_parts = []

    try:
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        metadata["page_count"] = len(doc)
        for page in doc:
            if page.get_images():
                metadata["has_images"] = True
            page_text = page.get_text("text") or ""
            if page_text.strip():
                text_parts.append(page_text)
        doc.close()
    except Exception:
        pass

    combined = "\n".join(text_parts).strip()

    # Fallback to pdfplumber if PyMuPDF extracted very little text
    if len(combined) < 40:
        try:
            plumber_parts = []
            with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
                metadata["page_count"] = len(pdf.pages)
                metadata["extractor"] = "pdfplumber"
                for page in pdf.pages:
                    tables = page.extract_tables()
                    if tables:
                        metadata["has_tables"] = True
                    txt = page.extract_text() or ""
                    if txt.strip():
                        plumber_parts.append(txt)
            plumber_text = "\n".join(plumber_parts).strip()
            if len(plumber_text) > len(combined):
                combined = plumber_text
        except Exception:
            pass

    return combined, metadata


def extract_text_from_docx(file_bytes: bytes) -> Tuple[str, Dict[str, Any]]:
    """Extract text and structural metadata from a DOCX file using python-docx."""
    metadata: Dict[str, Any] = {
        "page_count": 1,
        "has_images": False,
        "has_tables": False,
        "extractor": "python-docx",
    }
    doc = Document(io.BytesIO(file_bytes))
    lines = []

    for para in doc.paragraphs:
        if para.text.strip():
            lines.append(para.text.strip())

    if doc.tables:
        metadata["has_tables"] = True
        for table in doc.tables:
            for row in table.rows:
                row_cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                if row_cells:
                    lines.append(" | ".join(row_cells))

    return "\n".join(lines).strip(), metadata


def resume_data_to_text(data: Dict[str, Any]) -> str:
    """Convert structured ResumeData dictionary into clean plain text for ATS analysis."""
    parts = []
    pi = data.get("personal_info", {}) or {}
    if pi.get("full_name"):
        parts.append(pi["full_name"])
    if pi.get("professional_title"):
        parts.append(pi["professional_title"])
    contact = [pi.get("email"), pi.get("phone"), pi.get("location"), pi.get("linkedin"), pi.get("github"), pi.get("portfolio")]
    contact_line = " | ".join([c for c in contact if c])
    if contact_line:
        parts.append(contact_line)

    summary = data.get("summary", {}) or {}
    if summary.get("professional_summary") or summary.get("career_objective"):
        parts.append("\nPROFESSIONAL SUMMARY")
        if summary.get("professional_summary"):
            parts.append(summary["professional_summary"])
        elif summary.get("career_objective"):
            parts.append(summary["career_objective"])

    skills = data.get("skills", {}) or {}
    skill_lines = []
    for label, key in [
        ("Programming Languages", "programming_languages"),
        ("Frameworks", "frameworks"),
        ("Software Tools", "software_tools"),
        ("Technologies", "technologies"),
        ("Domain Skills", "domain_skills"),
        ("Soft Skills", "soft_skills"),
    ]:
        vals = skills.get(key) or []
        if vals:
            skill_lines.append(f"{label}: {', '.join(vals)}")
    if skill_lines:
        parts.append("\nTECHNICAL SKILLS")
        parts.extend(skill_lines)

    experience = data.get("experience") or []
    if experience:
        parts.append("\nWORK EXPERIENCE")
        for exp in experience:
            header = " - ".join([x for x in [exp.get("job_title"), exp.get("company_name"), exp.get("duration")] if x])
            if header:
                parts.append(header)
            for b in (exp.get("responsibilities") or []) + (exp.get("achievements") or []):
                if b:
                    parts.append(f"- {b}")
            if exp.get("technologies"):
                parts.append(f"Technologies: {', '.join(exp['technologies'])}")

    projects = data.get("projects") or []
    if projects:
        parts.append("\nPROJECTS")
        for proj in projects:
            if proj.get("title"):
                parts.append(proj["title"])
            if proj.get("description"):
                parts.append(f"- {proj['description']}")
            if proj.get("contribution"):
                parts.append(f"- Contribution: {proj['contribution']}")
            if proj.get("outcomes"):
                parts.append(f"- Outcome: {proj['outcomes']}")
            if proj.get("technologies"):
                parts.append(f"Technologies: {', '.join(proj['technologies'])}")

    internships = data.get("internships") or []
    if internships:
        parts.append("\nINTERNSHIPS")
        for intern in internships:
            header = " - ".join([x for x in [intern.get("role"), intern.get("organization"), intern.get("duration")] if x])
            if header:
                parts.append(header)
            if intern.get("description"):
                parts.append(f"- {intern['description']}")

    education = data.get("education") or []
    if education:
        parts.append("\nEDUCATION")
        for edu in education:
            line = " | ".join([x for x in [edu.get("degree"), edu.get("department"), edu.get("institution"), edu.get("graduation_year"), edu.get("score")] if x])
            if line:
                parts.append(line)
            if edu.get("coursework"):
                parts.append(f"Relevant Coursework: {edu['coursework']}")

    certifications = data.get("certifications") or []
    if certifications:
        parts.append("\nCERTIFICATIONS")
        for cert in certifications:
            line = " - ".join([x for x in [cert.get("name"), cert.get("organization"), cert.get("completion_date")] if x])
            if line:
                parts.append(f"- {line}")

    additional = data.get("additional", {}) or {}
    add_lines = []
    for label, key in [
        ("Achievements", "achievements"),
        ("Awards", "awards"),
        ("Publications", "publications"),
        ("Languages", "languages"),
        ("Volunteer Experience", "volunteer_experience"),
    ]:
        vals = additional.get(key) or []
        if vals:
            add_lines.append(f"{label}: {', '.join(vals)}")
    if add_lines:
        parts.append("\nADDITIONAL INFORMATION")
        parts.extend(add_lines)

    return "\n".join(parts).strip()
