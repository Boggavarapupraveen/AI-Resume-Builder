import json
import re
from typing import Any, Dict, List, Optional
from openai import OpenAI

from app.core.config import get_settings
from app.services.ats_engine import (
    ACTION_VERBS,
    _extract_keywords_from_jd,
    _extract_skills_from_text,
    analyze_resume,
)

ROLE_KEYWORDS: Dict[str, List[str]] = {
    "Fresher Resume": ["problem solving", "software development", "projects", "teamwork", "academic"],
    "Software Developer Resume": ["full-stack", "REST APIs", "data structures", "algorithms", "version control", "testing"],
    "Electronics and Communication Engineer Resume": ["circuit design", "signal processing", "embedded systems", "PCB", "communication protocols"],
    "Data Analyst Resume": ["SQL", "data visualization", "statistical analysis", "ETL", "dashboards", "reporting"],
    "Python Developer Resume": ["Python", "FastAPI", "Django", "REST APIs", "automated testing", "databases"],
    "Embedded Systems Engineer Resume": ["C/C++", "microcontrollers", "RTOS", "UART/SPI/I2C", "firmware", "hardware debugging"],
    "VLSI Engineer Resume": ["Verilog", "SystemVerilog", "RTL design", "UVM", "synthesis", "static timing analysis"],
    "Robotics Engineer Resume": ["ROS/ROS2", "kinematics", "SLAM", "control systems", "sensor fusion", "C++/Python"],
    "Experienced Professional Resume": ["system architecture", "cross-functional leadership", "scalability", "delivery", "optimization"],
}


def _get_openai_client() -> Optional[OpenAI]:
    settings = get_settings()
    if settings.OPENAI_API_KEY and settings.OPENAI_API_KEY.strip():
        return OpenAI(
            api_key=settings.OPENAI_API_KEY.strip(),
            base_url=settings.OPENAI_BASE_URL.strip() or "https://api.openai.com/v1",
        )
    return None


def _polish_bullet(text: str) -> str:
    cleaned = re.sub(r"^\s*[-•*]+\s*", "", text.strip())
    if not cleaned:
        return ""
    # Replace weak openings with stronger action verbs without inventing facts
    replacements = [
        (r"^(?:i\s+)?was\s+responsible\s+for\s+", "Managed "),
        (r"^(?:i\s+)?worked\s+on\s+", "Developed "),
        (r"^(?:i\s+)?helped\s+(?:with\s+|to\s+)?", "Supported "),
        (r"^(?:i\s+)?assisted\s+(?:in\s+|with\s+)?", "Contributed to "),
        (r"^(?:i\s+)?made\s+", "Built "),
        (r"^(?:i\s+)?did\s+", "Executed "),
    ]
    for pattern, repl in replacements:
        cleaned = re.sub(pattern, repl, cleaned, flags=re.IGNORECASE)

    # Capitalize first character
    cleaned = cleaned[0].upper() + cleaned[1:]
    # Remove trailing period for consistent ATS bullet style or keep clean sentence
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned


def _deterministic_summary(resume_data: Dict[str, Any], target_role: str) -> str:
    pi = resume_data.get("personal_info", {}) or {}
    skills = resume_data.get("skills", {}) or {}
    education = resume_data.get("education") or []
    experience = resume_data.get("experience") or []
    projects = resume_data.get("projects") or []

    all_skills: List[str] = []
    for k in ["programming_languages", "frameworks", "technologies", "software_tools", "domain_skills"]:
        all_skills.extend(skills.get(k) or [])
    top_skills = ", ".join(all_skills[:6])

    role_clean = target_role.replace(" Resume", "").strip() or pi.get("professional_title") or "Professional"
    edu_phrase = ""
    if education:
        e = education[0]
        deg = " ".join([x for x in [e.get("degree"), e.get("department")] if x]).strip()
        if deg:
            edu_phrase = f" holding a {deg}"
            if e.get("institution"):
                edu_phrase += f" from {e['institution']}"

    if experience:
        exp_phrase = f" with hands-on experience in {experience[0].get('job_title') or role_clean} roles"
    elif projects:
        exp_phrase = f" with practical project experience including {projects[0].get('title') or 'applied technical projects'}"
    else:
        exp_phrase = ""

    skills_phrase = f" Proficient in {top_skills}." if top_skills else ""
    return (
        f"Detail-oriented {role_clean}{edu_phrase}{exp_phrase}.{skills_phrase} "
        f"Committed to delivering reliable, well-structured solutions and contributing effectively to engineering goals."
    ).strip()


def generate_resume_content(
    resume_data: Dict[str, Any],
    target_role: str = "Software Developer Resume",
    job_description: Optional[str] = None,
) -> Dict[str, Any]:
    """Enhance and structure user-provided resume data for a specific role without inventing facts."""
    client = _get_openai_client()
    settings = get_settings()

    if client:
        try:
            prompt = (
                "You are an expert ATS resume writer. Refine the provided JSON resume data for the target role: "
                f"'{target_role}'.\n"
                "STRICT RULES:\n"
                "1. NEVER invent qualifications, companies, dates, certifications, skills, or numeric metrics not present in the input.\n"
                "2. Improve grammar, clarity, and conciseness using strong action verbs.\n"
                "3. Preserve the exact JSON schema and all factual details.\n"
                "4. If professional_summary is empty, write a concise 2-3 sentence summary based strictly on the provided data.\n"
            )
            if job_description:
                prompt += f"5. Align wording naturally with this job description where supported by existing user experience:\n{job_description[:2000]}\n"

            prompt += f"\nInput JSON:\n{json.dumps(resume_data)}"

            resp = client.chat.completions.create(
                model=settings.OPENAI_MODEL,
                messages=[
                    {"role": "system", "content": "Return only valid JSON matching the exact input structure."},
                    {"role": "user", "content": prompt},
                ],
                temperature=0.3,
                response_format={"type": "json_object"},
            )
            content = resp.choices[0].message.content or ""
            parsed = json.loads(content)
            return {
                "resume_data": parsed,
                "target_role": target_role,
                "ai_provider": f"openai:{settings.OPENAI_MODEL}",
                "notes": [
                    f"Tailored wording and structure for {target_role} using {settings.OPENAI_MODEL}.",
                    "All qualifications, dates, and projects were preserved from your input.",
                ],
            }
        except Exception:
            pass

    # Deterministic NLP Enhancement Fallback
    updated = json.loads(json.dumps(resume_data))
    summary_sec = updated.setdefault("summary", {})
    if not (summary_sec.get("professional_summary") or "").strip():
        summary_sec["professional_summary"] = _deterministic_summary(updated, target_role)
    else:
        summary_sec["professional_summary"] = _polish_bullet(summary_sec["professional_summary"])

    for exp in updated.get("experience", []):
        exp["responsibilities"] = [_polish_bullet(b) for b in exp.get("responsibilities", []) if b.strip()]
        exp["achievements"] = [_polish_bullet(b) for b in exp.get("achievements", []) if b.strip()]

    for proj in updated.get("projects", []):
        if proj.get("description"):
            proj["description"] = _polish_bullet(proj["description"])
        if proj.get("contribution"):
            proj["contribution"] = _polish_bullet(proj["contribution"])

    for intern in updated.get("internships", []):
        if intern.get("description"):
            intern["description"] = _polish_bullet(intern["description"])

    return {
        "resume_data": updated,
        "target_role": target_role,
        "ai_provider": "rule-based-nlp-engine (configure OPENAI_API_KEY for LLM enhancement)",
        "notes": [
            f"Polished grammar, action verbs, and ATS formatting for {target_role}.",
            "No unverified metrics or qualifications were added.",
        ],
    }


def improve_resume_section(
    section_type: str,
    content: str,
    target_role: Optional[str] = None,
    context: Optional[str] = None,
) -> Dict[str, Any]:
    """Improve a specific resume section with Before/After comparison and no fabricated facts."""
    client = _get_openai_client()
    settings = get_settings()

    if client:
        try:
            prompt = (
                f"Improve the following resume '{section_type}' section"
                + (f" for a {target_role} role" if target_role else "")
                + ".\nRules:\n"
                "- Fix grammar, remove filler words, and use strong action verbs.\n"
                "- Format as concise, ATS-friendly bullet points (except summary, which should be 2-4 crisp sentences).\n"
                "- NEVER invent metrics, percentages, tools, or achievements not present in the original text.\n"
                "Return JSON with keys: 'after' (string) and 'improvements_made' (list of strings).\n\n"
                f"Original text:\n{content}"
            )
            if context:
                prompt += f"\nAdditional context:\n{context[:1000]}"

            resp = client.chat.completions.create(
                model=settings.OPENAI_MODEL,
                messages=[
                    {"role": "system", "content": "Return valid JSON with keys 'after' and 'improvements_made'."},
                    {"role": "user", "content": prompt},
                ],
                temperature=0.3,
                response_format={"type": "json_object"},
            )
            parsed = json.loads(resp.choices[0].message.content or "{}")
            return {
                "section_type": section_type,
                "before": content,
                "after": parsed.get("after", content),
                "improvements_made": parsed.get("improvements_made", ["Refined clarity, grammar, and action-oriented phrasing."]),
                "ai_provider": f"openai:{settings.OPENAI_MODEL}",
            }
        except Exception:
            pass

    # Deterministic fallback
    lines = [l.strip() for l in content.splitlines() if l.strip()]
    improvements: List[str] = []

    if section_type == "summary":
        cleaned = re.sub(r"\b(i am|my name is|looking for a challenging position where i can)\b", "", content, flags=re.IGNORECASE)
        cleaned = re.sub(r"\s+", " ", cleaned).strip()
        if cleaned:
            cleaned = cleaned[0].upper() + cleaned[1:]
        after = cleaned or content
        improvements.append("Removed first-person filler phrases and tightened sentence structure.")
    elif section_type == "skills":
        items = [s.strip() for s in re.split(r"[,;\n]+", content) if s.strip()]
        deduped = list(dict.fromkeys(items))
        after = ", ".join(deduped)
        improvements.append("Deduplicated and standardized comma-separated ATS skill formatting.")
    else:
        polished_lines = []
        for line in lines:
            p = _polish_bullet(line)
            if p:
                polished_lines.append(f"- {p}")
        after = "\n".join(polished_lines) if polished_lines else content
        improvements.append("Replaced passive phrases with strong action verbs and standardized bullet formatting.")
        improvements.append("Preserved all original facts without adding unverified numbers.")

    return {
        "section_type": section_type,
        "before": content,
        "after": after,
        "improvements_made": improvements,
        "ai_provider": "rule-based-nlp-engine",
    }


def match_job_description(
    job_description: str,
    resume_text: str,
    job_title: str = "",
    resume_data: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """Extract JD requirements and compare with the user's resume."""
    ats_result = analyze_resume(resume_text=resume_text, job_title=job_title, job_description=job_description)

    jd_lines = [l.strip() for l in job_description.splitlines() if l.strip()]
    required_skills: List[str] = []
    preferred_skills: List[str] = []
    responsibilities: List[str] = []
    qualifications: List[str] = []

    section_mode = "general"
    for line in jd_lines:
        low = line.lower()
        if any(k in low for k in ["preferred", "nice to have", "bonus", "plus"]):
            section_mode = "preferred"
        elif any(k in low for k in ["required", "requirements", "must have", "qualifications", "eligibility"]):
            section_mode = "required"
        elif any(k in low for k in ["responsibilities", "what you will do", "duties", "role overview"]):
            section_mode = "responsibilities"

        skills_in_line = sorted(_extract_skills_from_text(line))
        if section_mode == "preferred":
            preferred_skills.extend(skills_in_line)
            if len(line) > 20 and line.startswith(("-", "•", "*")):
                qualifications.append(line.lstrip("-•* ").strip())
        elif section_mode == "responsibilities":
            if len(line) > 20:
                responsibilities.append(line.lstrip("-•* ").strip())
        elif section_mode == "required":
            required_skills.extend(skills_in_line)
            if any(q in low for q in ["bachelor", "master", "degree", "b.tech", "b.e", "years", "experience", "cgpa"]):
                qualifications.append(line.lstrip("-•* ").strip())
        else:
            required_skills.extend(skills_in_line)

    all_jd_skills = sorted(_extract_skills_from_text(job_description))
    required_skills = list(dict.fromkeys(required_skills or all_jd_skills))
    preferred_skills = list(dict.fromkeys([s for s in preferred_skills if s not in required_skills]))
    important_keywords = _extract_keywords_from_jd(job_description, top_n=20)

    highlight_suggestions: List[str] = []
    if resume_data:
        matched_set = set(k.lower() for k in ats_result["matched_keywords"])
        for proj in resume_data.get("projects", []):
            proj_text = f"{proj.get('title', '')} {proj.get('description', '')} {' '.join(proj.get('technologies', []))}".lower()
            hits = [kw for kw in matched_set if kw in proj_text]
            if hits and proj.get("title"):
                highlight_suggestions.append(
                    f"Highlight project '{proj['title']}' — it directly demonstrates: {', '.join(hits[:5])}."
                )
        for exp in resume_data.get("experience", []):
            exp_text = f"{exp.get('job_title', '')} {' '.join(exp.get('responsibilities', []))} {' '.join(exp.get('technologies', []))}".lower()
            hits = [kw for kw in matched_set if kw in exp_text]
            if hits and exp.get("company_name"):
                highlight_suggestions.append(
                    f"Emphasize your role at '{exp['company_name']}' — aligns with: {', '.join(hits[:5])}."
                )

    if not highlight_suggestions:
        if ats_result["matched_keywords"]:
            highlight_suggestions.append(
                f"Move your strongest matching keywords ({', '.join(ats_result['matched_keywords'][:6])}) higher into your summary and top project bullets."
            )
        else:
            highlight_suggestions.append(
                "Review your past projects and coursework for any transferable skills mentioned in the job description."
            )

    tailored_summary = None
    if resume_data:
        tailored_summary = _deterministic_summary(resume_data, job_title or "Target Role")

    return {
        "compatibility_score": ats_result["overall_score"],
        "score_label": ats_result["score_label"],
        "required_skills": required_skills[:20],
        "preferred_skills": preferred_skills[:15],
        "important_keywords": important_keywords[:20],
        "responsibilities": responsibilities[:10],
        "qualifications": qualifications[:8],
        "matched_keywords": ats_result["matched_keywords"],
        "missing_skills": ats_result["missing_skills"],
        "missing_keywords": ats_result["missing_keywords"],
        "highlight_suggestions": highlight_suggestions,
        "tailored_summary": tailored_summary,
    }
