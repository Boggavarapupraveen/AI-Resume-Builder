import io
from html import escape
from typing import Any, Dict, List
from reportlab.lib import colors
from reportlab.lib.pagesizes import LETTER
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import HRFlowable, Paragraph, SimpleDocTemplate, Spacer
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH

from app.services.templates_catalog import get_template_by_id


def _hex_to_rl_color(hex_str: str) -> colors.Color:
    return colors.HexColor(hex_str)


def _hex_to_rgb(hex_str: str) -> RGBColor:
    h = hex_str.lstrip("#")
    return RGBColor(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def _safe(text: Any) -> str:
    return escape(str(text or "").strip())


def generate_pdf(resume_data: Dict[str, Any], template_name: str = "modern-professional") -> bytes:
    """Generate a clean, selectable, multi-page ATS-friendly PDF resume using ReportLab."""
    tpl = get_template_by_id(template_name)
    accent = _hex_to_rl_color(tpl["accent_color"])

    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=LETTER,
        leftMargin=0.6 * inch,
        rightMargin=0.6 * inch,
        topMargin=0.55 * inch,
        bottomMargin=0.55 * inch,
        title=f"{(resume_data.get('personal_info') or {}).get('full_name', 'Resume')}",
    )

    styles = getSampleStyleSheet()
    name_style = ParagraphStyle(
        "ResumeName",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=18,
        leading=22,
        textColor=accent,
        spaceAfter=2,
    )
    title_style = ParagraphStyle(
        "ResumeTitle",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=10.5,
        leading=14,
        textColor=colors.HexColor("#334155"),
        spaceAfter=3,
    )
    contact_style = ParagraphStyle(
        "ResumeContact",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9,
        leading=12,
        textColor=colors.HexColor("#475569"),
        spaceAfter=8,
    )
    heading_style = ParagraphStyle(
        "SectionHeading",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=11,
        leading=14,
        textColor=accent,
        spaceBefore=10,
        spaceAfter=3,
    )
    subheading_style = ParagraphStyle(
        "SubHeading",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=9.8,
        leading=13,
        textColor=colors.HexColor("#0F172A"),
        spaceBefore=4,
        spaceAfter=1,
    )
    body_style = ParagraphStyle(
        "BodyText",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9.3,
        leading=13,
        textColor=colors.HexColor("#1E293B"),
        spaceAfter=2,
    )
    bullet_style = ParagraphStyle(
        "BulletText",
        parent=body_style,
        leftIndent=12,
        firstLineIndent=-8,
        spaceAfter=2,
    )

    story: List[Any] = []
    pi = resume_data.get("personal_info") or {}
    full_name = pi.get("full_name") or "Candidate Name"
    story.append(Paragraph(_safe(full_name), name_style))
    if pi.get("professional_title"):
        story.append(Paragraph(_safe(pi["professional_title"]), title_style))

    contacts = [pi.get("email"), pi.get("phone"), pi.get("location"), pi.get("linkedin"), pi.get("github"), pi.get("portfolio")]
    contact_str = "  |  ".join(_safe(c) for c in contacts if c and str(c).strip())
    if contact_str:
        story.append(Paragraph(contact_str, contact_style))

    def add_section_header(title: str):
        story.append(Paragraph(_safe(title.upper()), heading_style))
        story.append(HRFlowable(width="100%", thickness=0.8, color=accent, spaceBefore=0, spaceAfter=5))

    def render_summary():
        sec = resume_data.get("summary") or {}
        text = (sec.get("professional_summary") or sec.get("career_objective") or "").strip()
        if text:
            add_section_header("Professional Summary")
            story.append(Paragraph(_safe(text), body_style))

    def render_skills():
        sk = resume_data.get("skills") or {}
        rows = [
            ("Programming Languages", sk.get("programming_languages") or []),
            ("Frameworks & Libraries", sk.get("frameworks") or []),
            ("Software & Tools", sk.get("software_tools") or []),
            ("Technologies", sk.get("technologies") or []),
            ("Domain Skills", sk.get("domain_skills") or []),
            ("Soft Skills", sk.get("soft_skills") or []),
        ]
        non_empty = [(lbl, vals) for lbl, vals in rows if vals]
        if non_empty:
            add_section_header("Technical Skills")
            for lbl, vals in non_empty:
                story.append(Paragraph(f"<b>{_safe(lbl)}:</b> {_safe(', '.join(vals))}", body_style))

    def render_experience():
        exps = resume_data.get("experience") or []
        if exps:
            add_section_header("Work Experience")
            for exp in exps:
                header_parts = [x for x in [exp.get("job_title"), exp.get("company_name"), exp.get("duration")] if x]
                if header_parts:
                    story.append(Paragraph(_safe("  |  ".join(header_parts)), subheading_style))
                for b in (exp.get("responsibilities") or []) + (exp.get("achievements") or []):
                    if str(b).strip():
                        story.append(Paragraph(f"• {_safe(b)}", bullet_style))
                if exp.get("technologies"):
                    story.append(Paragraph(f"<i>Technologies: {_safe(', '.join(exp['technologies']))}</i>", body_style))
                story.append(Spacer(1, 3))

    def render_projects():
        projs = resume_data.get("projects") or []
        if projs:
            add_section_header("Projects")
            for proj in projs:
                title_line = proj.get("title") or "Project"
                if proj.get("link"):
                    title_line += f"  ({proj['link']})"
                story.append(Paragraph(_safe(title_line), subheading_style))
                if proj.get("description"):
                    story.append(Paragraph(f"• {_safe(proj['description'])}", bullet_style))
                if proj.get("contribution"):
                    story.append(Paragraph(f"• <b>Contribution:</b> {_safe(proj['contribution'])}", bullet_style))
                if proj.get("outcomes"):
                    story.append(Paragraph(f"• <b>Outcome:</b> {_safe(proj['outcomes'])}", bullet_style))
                if proj.get("technologies"):
                    story.append(Paragraph(f"<i>Technologies: {_safe(', '.join(proj['technologies']))}</i>", body_style))
                story.append(Spacer(1, 3))

    def render_internships():
        interns = resume_data.get("internships") or []
        if interns:
            add_section_header("Internships")
            for intern in interns:
                header_parts = [x for x in [intern.get("role"), intern.get("organization"), intern.get("duration")] if x]
                if header_parts:
                    story.append(Paragraph(_safe("  |  ".join(header_parts)), subheading_style))
                if intern.get("description"):
                    story.append(Paragraph(f"• {_safe(intern['description'])}", bullet_style))

    def render_education():
        edus = resume_data.get("education") or []
        if edus:
            add_section_header("Education")
            for edu in edus:
                deg_parts = [x for x in [edu.get("degree"), edu.get("department")] if x]
                line1 = " — ".join(deg_parts)
                meta = [x for x in [edu.get("institution"), f"{edu.get('start_year', '')}-{edu.get('graduation_year', '')}".strip("-"), edu.get("score")] if x]
                if line1:
                    story.append(Paragraph(_safe(line1), subheading_style))
                if meta:
                    story.append(Paragraph(_safe("  |  ".join(meta)), body_style))
                if edu.get("coursework"):
                    story.append(Paragraph(f"<i>Relevant Coursework: {_safe(edu['coursework'])}</i>", body_style))

    def render_certifications():
        certs = resume_data.get("certifications") or []
        if certs:
            add_section_header("Certifications")
            for cert in certs:
                parts = [x for x in [cert.get("name"), cert.get("organization"), cert.get("completion_date")] if x]
                if parts:
                    story.append(Paragraph(f"• {_safe(' — '.join(parts))}", bullet_style))

    def render_additional():
        add = resume_data.get("additional") or {}
        rows = [
            ("Achievements", add.get("achievements") or []),
            ("Awards", add.get("awards") or []),
            ("Publications", add.get("publications") or []),
            ("Languages", add.get("languages") or []),
            ("Volunteer Experience", add.get("volunteer_experience") or []),
        ]
        non_empty = [(lbl, vals) for lbl, vals in rows if vals]
        if non_empty:
            add_section_header("Additional Information")
            for lbl, vals in non_empty:
                story.append(Paragraph(f"<b>{_safe(lbl)}:</b> {_safe(', '.join(vals))}", body_style))

    renderers = {
        "summary": render_summary,
        "skills": render_skills,
        "experience": render_experience,
        "projects": render_projects,
        "internships": render_internships,
        "education": render_education,
        "certifications": render_certifications,
        "additional": render_additional,
    }

    for section_key in tpl["section_order"]:
        fn = renderers.get(section_key)
        if fn:
            fn()

    doc.build(story)
    return buffer.getvalue()


def generate_docx(resume_data: Dict[str, Any], template_name: str = "modern-professional") -> bytes:
    """Generate an editable, ATS-friendly DOCX resume using python-docx."""
    tpl = get_template_by_id(template_name)
    accent_rgb = _hex_to_rgb(tpl["accent_color"])

    doc = Document()
    for section in doc.sections:
        section.top_margin = Inches(0.55)
        section.bottom_margin = Inches(0.55)
        section.left_margin = Inches(0.65)
        section.right_margin = Inches(0.65)

    normal_style = doc.styles["Normal"]
    normal_style.font.name = "Calibri"
    normal_style.font.size = Pt(10.5)

    pi = resume_data.get("personal_info") or {}
    p_name = doc.add_paragraph()
    p_name.paragraph_format.space_after = Pt(2)
    run_name = p_name.add_run(pi.get("full_name") or "Candidate Name")
    run_name.bold = True
    run_name.font.size = Pt(18)
    run_name.font.color.rgb = accent_rgb

    if pi.get("professional_title"):
        p_title = doc.add_paragraph()
        p_title.paragraph_format.space_after = Pt(2)
        run_t = p_title.add_run(pi["professional_title"])
        run_t.bold = True
        run_t.font.size = Pt(11)
        run_t.font.color.rgb = RGBColor(51, 65, 85)

    contacts = [pi.get("email"), pi.get("phone"), pi.get("location"), pi.get("linkedin"), pi.get("github"), pi.get("portfolio")]
    contact_str = " | ".join(str(c).strip() for c in contacts if c and str(c).strip())
    if contact_str:
        p_c = doc.add_paragraph(contact_str)
        p_c.paragraph_format.space_after = Pt(8)
        for r in p_c.runs:
            r.font.size = Pt(9.5)
            r.font.color.rgb = RGBColor(71, 85, 105)

    def add_heading(title: str):
        h = doc.add_paragraph()
        h.paragraph_format.space_before = Pt(8)
        h.paragraph_format.space_after = Pt(3)
        run = h.add_run(title.upper())
        run.bold = True
        run.font.size = Pt(11)
        run.font.color.rgb = accent_rgb

    def add_bullet(text: str):
        p = doc.add_paragraph(style="List Bullet")
        p.paragraph_format.space_after = Pt(2)
        r = p.add_run(text)
        r.font.size = Pt(10)

    def render_summary():
        sec = resume_data.get("summary") or {}
        text = (sec.get("professional_summary") or sec.get("career_objective") or "").strip()
        if text:
            add_heading("Professional Summary")
            p = doc.add_paragraph(text)
            p.paragraph_format.space_after = Pt(4)

    def render_skills():
        sk = resume_data.get("skills") or {}
        rows = [
            ("Programming Languages", sk.get("programming_languages") or []),
            ("Frameworks & Libraries", sk.get("frameworks") or []),
            ("Software & Tools", sk.get("software_tools") or []),
            ("Technologies", sk.get("technologies") or []),
            ("Domain Skills", sk.get("domain_skills") or []),
            ("Soft Skills", sk.get("soft_skills") or []),
        ]
        non_empty = [(lbl, vals) for lbl, vals in rows if vals]
        if non_empty:
            add_heading("Technical Skills")
            for lbl, vals in non_empty:
                p = doc.add_paragraph()
                p.paragraph_format.space_after = Pt(2)
                r1 = p.add_run(f"{lbl}: ")
                r1.bold = True
                p.add_run(", ".join(vals))

    def render_experience():
        exps = resume_data.get("experience") or []
        if exps:
            add_heading("Work Experience")
            for exp in exps:
                header_parts = [x for x in [exp.get("job_title"), exp.get("company_name"), exp.get("duration")] if x]
                if header_parts:
                    p = doc.add_paragraph()
                    p.paragraph_format.space_before = Pt(3)
                    p.paragraph_format.space_after = Pt(2)
                    r = p.add_run(" | ".join(header_parts))
                    r.bold = True
                for b in (exp.get("responsibilities") or []) + (exp.get("achievements") or []):
                    if str(b).strip():
                        add_bullet(str(b).strip())
                if exp.get("technologies"):
                    p_t = doc.add_paragraph(f"Technologies: {', '.join(exp['technologies'])}")
                    p_t.paragraph_format.space_after = Pt(3)

    def render_projects():
        projs = resume_data.get("projects") or []
        if projs:
            add_heading("Projects")
            for proj in projs:
                title_line = proj.get("title") or "Project"
                if proj.get("link"):
                    title_line += f" ({proj['link']})"
                p = doc.add_paragraph()
                p.paragraph_format.space_before = Pt(3)
                p.paragraph_format.space_after = Pt(2)
                r = p.add_run(title_line)
                r.bold = True
                if proj.get("description"):
                    add_bullet(proj["description"])
                if proj.get("contribution"):
                    add_bullet(f"Contribution: {proj['contribution']}")
                if proj.get("outcomes"):
                    add_bullet(f"Outcome: {proj['outcomes']}")
                if proj.get("technologies"):
                    p_t = doc.add_paragraph(f"Technologies: {', '.join(proj['technologies'])}")
                    p_t.paragraph_format.space_after = Pt(3)

    def render_internships():
        interns = resume_data.get("internships") or []
        if interns:
            add_heading("Internships")
            for intern in interns:
                header_parts = [x for x in [intern.get("role"), intern.get("organization"), intern.get("duration")] if x]
                if header_parts:
                    p = doc.add_paragraph()
                    p.paragraph_format.space_after = Pt(2)
                    r = p.add_run(" | ".join(header_parts))
                    r.bold = True
                if intern.get("description"):
                    add_bullet(intern["description"])

    def render_education():
        edus = resume_data.get("education") or []
        if edus:
            add_heading("Education")
            for edu in edus:
                deg_parts = [x for x in [edu.get("degree"), edu.get("department")] if x]
                if deg_parts:
                    p = doc.add_paragraph()
                    p.paragraph_format.space_after = Pt(1)
                    r = p.add_run(" — ".join(deg_parts))
                    r.bold = True
                meta = [x for x in [edu.get("institution"), f"{edu.get('start_year', '')}-{edu.get('graduation_year', '')}".strip("-"), edu.get("score")] if x]
                if meta:
                    p2 = doc.add_paragraph(" | ".join(meta))
                    p2.paragraph_format.space_after = Pt(2)
                if edu.get("coursework"):
                    p3 = doc.add_paragraph(f"Relevant Coursework: {edu['coursework']}")
                    p3.paragraph_format.space_after = Pt(3)

    def render_certifications():
        certs = resume_data.get("certifications") or []
        if certs:
            add_heading("Certifications")
            for cert in certs:
                parts = [x for x in [cert.get("name"), cert.get("organization"), cert.get("completion_date")] if x]
                if parts:
                    add_bullet(" — ".join(parts))

    def render_additional():
        add = resume_data.get("additional") or {}
        rows = [
            ("Achievements", add.get("achievements") or []),
            ("Awards", add.get("awards") or []),
            ("Publications", add.get("publications") or []),
            ("Languages", add.get("languages") or []),
            ("Volunteer Experience", add.get("volunteer_experience") or []),
        ]
        non_empty = [(lbl, vals) for lbl, vals in rows if vals]
        if non_empty:
            add_heading("Additional Information")
            for lbl, vals in non_empty:
                p = doc.add_paragraph()
                p.paragraph_format.space_after = Pt(2)
                r = p.add_run(f"{lbl}: ")
                r.bold = True
                p.add_run(", ".join(vals))

    renderers = {
        "summary": render_summary,
        "skills": render_skills,
        "experience": render_experience,
        "projects": render_projects,
        "internships": render_internships,
        "education": render_education,
        "certifications": render_certifications,
        "additional": render_additional,
    }

    for section_key in tpl["section_order"]:
        fn = renderers.get(section_key)
        if fn:
            fn()

    buf = io.BytesIO()
    doc.save(buf)
    return buf.getvalue()
