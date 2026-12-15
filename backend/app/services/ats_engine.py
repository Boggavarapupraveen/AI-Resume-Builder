import re
from collections import Counter
from typing import Any, Dict, List, Optional, Set, Tuple

KNOWN_SKILLS: Set[str] = {
    # Languages
    "python", "java", "javascript", "typescript", "c", "c++", "c#", "go", "rust",
    "sql", "r", "matlab", "verilog", "systemverilog", "vhdl", "bash", "shell", "php",
    "kotlin", "swift", "scala", "html", "css", "sass", "assembly",
    # Frameworks & Libraries
    "react", "react.js", "next.js", "angular", "vue", "node.js", "express", "fastapi",
    "django", "flask", "spring", "spring boot", "tailwind", "tailwind css", "bootstrap",
    "pandas", "numpy", "scikit-learn", "tensorflow", "pytorch", "keras", "opencv",
    "langchain", "ros", "ros2", "qt", "streamlit",
    # Databases & Cloud & DevOps
    "postgresql", "mysql", "sqlite", "mongodb", "redis", "elasticsearch", "oracle",
    "aws", "azure", "gcp", "docker", "kubernetes", "git", "github", "gitlab",
    "ci/cd", "jenkins", "terraform", "linux", "nginx", "rest", "restful", "graphql",
    # Data & Analytics
    "power bi", "tableau", "excel", "spark", "hadoop", "airflow", "etl", "data analysis",
    "machine learning", "deep learning", "nlp", "computer vision", "statistics",
    "a/b testing", "data visualization",
    # Embedded / ECE / VLSI / Robotics
    "embedded systems", "microcontrollers", "arm", "stm32", "esp32", "arduino",
    "raspberry pi", "fpga", "asic", "rtl", "uvm", "vivado", "quartus", "cadence",
    "synopsys", "spice", "pcb design", "kicad", "altium", "rtos", "freertos",
    "i2c", "spi", "uart", "can", "modbus", "mqtt", "iot", "signal processing",
    "dsp", "control systems", "pid", "slam", "kinematics", "gazebo", "simulink",
    # Engineering & Soft / General
    "agile", "scrum", "jira", "unit testing", "pytest", "jest", "microservices",
    "system design", "object-oriented programming", "oop", "data structures",
    "algorithms", "problem solving", "communication", "leadership", "teamwork",
    "project management", "documentation", "debugging", "troubleshooting",
}

ACTION_VERBS: Set[str] = {
    "architected", "automated", "built", "created", "designed", "developed",
    "deployed", "engineered", "enhanced", "established", "executed", "implemented",
    "improved", "integrated", "launched", "led", "managed", "migrated", "modeled",
    "optimized", "orchestrated", "reduced", "refactored", "researched", "resolved",
    "scaled", "spearheaded", "streamlined", "tested", "trained", "validated",
    "analyzed", "configured", "debugged", "delivered", "evaluated", "fabricated",
    "simulated", "verified", "accelerated", "achieved", "collaborated", "authored",
}

WEAK_PHRASES = [
    "responsible for",
    "worked on",
    "helped with",
    "duties included",
    "assisted in",
    "hardworking",
    "team player",
    "detail oriented",
    "go-getter",
    "references available upon request",
]

STOPWORDS: Set[str] = {
    "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has", "have",
    "in", "is", "it", "of", "on", "or", "that", "the", "to", "was", "were", "will",
    "with", "you", "your", "we", "our", "they", "their", "this", "these", "those",
    "can", "could", "should", "would", "may", "might", "must", "shall", "about",
    "above", "after", "all", "also", "any", "because", "been", "before", "being",
    "between", "both", "but", "each", "etc", "into", "more", "most", "no", "not",
    "only", "other", "over", "per", "such", "than", "then", "there", "through",
    "under", "up", "use", "using", "used", "very", "what", "when", "where", "which",
    "while", "who", "within", "without", "work", "working", "role", "job", "team",
    "company", "candidate", "position", "looking", "seeking", "ability", "strong",
    "good", "excellent", "experience", "years", "year", "required", "preferred",
    "qualifications", "responsibilities", "skills", "knowledge", "understanding",
    "plus", "including", "related", "field", "degree", "bachelor", "master",
    "equivalent", "environment", "projects", "project", "solutions", "build",
    "support", "ensure", "develop", "maintain", "collaborate", "new", "well",
}

STANDARD_HEADINGS = {
    "summary": ["summary", "professional summary", "objective", "career objective", "profile"],
    "skills": ["skills", "technical skills", "core competencies", "technologies"],
    "experience": ["experience", "work experience", "employment", "professional experience", "internships", "internship"],
    "projects": ["projects", "academic projects", "key projects", "personal projects"],
    "education": ["education", "academic background", "qualifications"],
    "certifications": ["certifications", "certificates", "licenses", "achievements"],
}


def get_score_label(score: int) -> str:
    if score >= 90:
        return "Excellent Match"
    if score >= 75:
        return "Good Match"
    if score >= 60:
        return "Needs Improvement"
    if score >= 40:
        return "Weak Match"
    return "Poor Match"


def _normalize_text(text: str) -> str:
    return re.sub(r"\s+", " ", text or "").strip()


def _extract_skills_from_text(text: str) -> Set[str]:
    lower = text.lower()
    found: Set[str] = set()
    for skill in KNOWN_SKILLS:
        # Use word-boundary-like matching that handles C++, C#, Node.js, CI/CD
        pattern = r"(?<![a-z0-9])" + re.escape(skill) + r"(?![a-z0-9])"
        if re.search(pattern, lower):
            found.add(skill)
    return found


def _extract_keywords_from_jd(jd_text: str, top_n: int = 25) -> List[str]:
    lower = jd_text.lower()
    skills_found = sorted(_extract_skills_from_text(lower))

    tokens = re.findall(r"[a-z][a-z0-9+#./-]{2,}", lower)
    counts = Counter(
        tok.strip(".,-:/") for tok in tokens
        if tok.strip(".,-:/") not in STOPWORDS and len(tok.strip(".,-:/")) >= 3
    )

    keywords: List[str] = []
    seen: Set[str] = set()
    for s in skills_found:
        if s not in seen:
            keywords.append(s)
            seen.add(s)

    for word, _ in counts.most_common(top_n * 2):
        if word not in seen and not word.isdigit():
            keywords.append(word)
            seen.add(word)
        if len(keywords) >= top_n:
            break

    return keywords


def _detect_sections(resume_text: str) -> Dict[str, bool]:
    lines = [line.strip().lower() for line in resume_text.splitlines() if line.strip()]
    detected = {k: False for k in STANDARD_HEADINGS}
    for line in lines:
        clean = re.sub(r"[^a-z\s]", "", line).strip()
        for section, aliases in STANDARD_HEADINGS.items():
            if clean in aliases or any(clean.startswith(a) and len(clean) <= len(a) + 12 for a in aliases):
                detected[section] = True
    return detected


def analyze_resume(
    resume_text: str,
    job_title: str = "",
    job_description: str = "",
    file_metadata: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    """
    Analyze a resume deterministically and honestly against a job description,
    or in general resume quality mode if no job description is provided.
    """
    clean_resume = _normalize_text(resume_text)
    clean_jd = _normalize_text(job_description)
    clean_title = _normalize_text(job_title)
    lower_resume = clean_resume.lower()

    has_jd = len(clean_jd) >= 25
    mode = "job_specific" if has_jd else "general_quality"

    resume_skills = _extract_skills_from_text(lower_resume)
    sections = _detect_sections(resume_text)

    matched_keywords: List[str] = []
    missing_keywords: List[str] = []
    missing_skills: List[str] = []

    # A. Keyword Match (30 points) & B. Skills Match (20 points)
    if has_jd:
        jd_keywords = _extract_keywords_from_jd(clean_jd, top_n=24)
        jd_skills = _extract_skills_from_text(clean_jd)

        for kw in jd_keywords:
            pattern = r"(?<![a-z0-9])" + re.escape(kw) + r"(?![a-z0-9])"
            if re.search(pattern, lower_resume):
                matched_keywords.append(kw)
            else:
                missing_keywords.append(kw)

        # Title match bonus inside keyword match
        title_tokens = [t for t in re.findall(r"[a-z0-9+#.-]{2,}", clean_title.lower()) if t not in STOPWORDS]
        title_hits = sum(1 for t in title_tokens if t in lower_resume)
        title_ratio = (title_hits / len(title_tokens)) if title_tokens else 0.5

        kw_ratio = (len(matched_keywords) / len(jd_keywords)) if jd_keywords else 0.0
        keyword_score = round(min(30, kw_ratio * 26 + title_ratio * 4))

        if jd_skills:
            matched_sk = jd_skills.intersection(resume_skills)
            missing_skills = sorted(jd_skills - resume_skills)
            sk_ratio = len(matched_sk) / len(jd_skills)
            skills_score = round(min(20, sk_ratio * 20))
        else:
            # JD didn't list specific dictionary skills; evaluate general skill presence
            skills_score = min(20, max(6, len(resume_skills) * 2))
    else:
        # General quality mode (no JD)
        matched_keywords = sorted(list(resume_skills))[:20]
        # Score based on breadth of technical/domain keywords present
        keyword_score = min(30, 8 + len(resume_skills) * 2) if resume_skills else 6
        skills_score = min(20, 6 + len(resume_skills) * 2) if sections["skills"] else min(12, len(resume_skills) * 2)

    # C. Experience and Project Relevance (15 points)
    exp_score = 0
    if sections["experience"]:
        exp_score += 6
    if sections["projects"]:
        exp_score += 5
    # Check for measurable outcomes (numbers, %, $, metrics)
    metrics_found = re.findall(r"\b\d+(?:\.\d+)?%|\$\d+|\b\d+\+?\s*(?:users|ms|seconds|hours|days|projects|clients|requests|models|x)\b", lower_resume)
    if len(metrics_found) >= 3:
        exp_score += 4
    elif len(metrics_found) >= 1:
        exp_score += 2
    if has_jd and clean_title:
        title_words = [w for w in clean_title.lower().split() if w not in STOPWORDS and len(w) > 2]
        if any(w in lower_resume for w in title_words):
            exp_score = min(15, exp_score + 2)
    exp_score = min(15, exp_score)

    # D. Resume Structure (15 points)
    structure_score = 0
    core_sections_count = sum(
        1 for k in ["summary", "skills", "education"] if sections[k]
    ) + (1 if (sections["experience"] or sections["projects"]) else 0)
    structure_score += min(9, core_sections_count * 2 + (1 if core_sections_count >= 3 else 0))

    # Contact info check (email, phone, linkedin/github)
    has_email = bool(re.search(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}", resume_text))
    has_phone = bool(re.search(r"(\+?\d[\d\s\-()]{7,}\d)", resume_text))
    has_links = "linkedin" in lower_resume or "github" in lower_resume
    if has_email:
        structure_score += 2
    if has_phone:
        structure_score += 2
    if has_links:
        structure_score += 2

    formatting_issues: List[str] = []
    if file_metadata:
        if file_metadata.get("has_images"):
            formatting_issues.append("Embedded images detected; many ATS parsers ignore or misread images.")
            structure_score = max(0, structure_score - 2)
        if file_metadata.get("has_tables"):
            formatting_issues.append("Tables detected; complex tables can scramble reading order in older ATS systems.")
            structure_score = max(0, structure_score - 1)
        if file_metadata.get("page_count", 1) > 3:
            formatting_issues.append(f"Resume is {file_metadata['page_count']} pages; consider condensing to 1-2 pages.")
    if not has_email:
        formatting_issues.append("No email address detected in the resume header.")
    if not has_phone:
        formatting_issues.append("No phone number detected in the resume header.")
    word_count = len(clean_resume.split())
    if word_count < 150:
        formatting_issues.append("Resume text is very short (<150 words), which may indicate missing details or non-extractable text.")
        structure_score = max(0, structure_score - 3)
    elif word_count > 1200:
        formatting_issues.append("Resume text is quite long (>1200 words); aim for concise, high-impact content.")

    structure_score = min(15, max(0, structure_score))

    # E. Education and Certifications (10 points)
    edu_score = 0
    if sections["education"]:
        edu_score += 5
    if re.search(r"\b(b\.?tech|b\.?e\.?|b\.?s\.?|bachelor|m\.?tech|m\.?s\.?|master|ph\.?d|diploma|university|college|institute)\b", lower_resume):
        edu_score += 3
    if sections["certifications"] or "certified" in lower_resume or "certification" in lower_resume:
        edu_score += 2
    edu_score = min(10, edu_score)

    # F. Language and Readability (10 points)
    readability_score = 4  # baseline
    action_hits = [v for v in ACTION_VERBS if re.search(r"\b" + re.escape(v) + r"\b", lower_resume)]
    if len(action_hits) >= 6:
        readability_score += 4
    elif len(action_hits) >= 3:
        readability_score += 2
    elif len(action_hits) >= 1:
        readability_score += 1

    grammar_issues: List[str] = []
    weak_found = [p for p in WEAK_PHRASES if p in lower_resume]
    if weak_found:
        grammar_issues.append(f"Avoid passive or cliché phrases: {', '.join(weak_found[:4])}.")
        readability_score = max(0, readability_score - 2)
    else:
        readability_score += 2

    bullet_lines = [l for l in resume_text.splitlines() if l.strip().startswith(("-", "•", "*"))]
    if len(bullet_lines) < 3:
        grammar_issues.append("Use concise bullet points in Experience and Projects for faster ATS and recruiter scanning.")
        readability_score = max(0, readability_score - 1)

    if len(action_hits) < 3:
        grammar_issues.append("Start bullet points with strong action verbs (e.g., Engineered, Implemented, Optimized, Reduced).")

    readability_score = min(10, max(0, readability_score))

    overall_score = keyword_score + skills_score + exp_score + structure_score + edu_score + readability_score
    overall_score = min(100, max(0, overall_score))

    weak_sections: List[str] = []
    if not sections["summary"]:
        weak_sections.append("Professional Summary (missing standard heading)")
    if not sections["skills"]:
        weak_sections.append("Technical Skills (missing standard heading)")
    if not sections["experience"] and not sections["projects"]:
        weak_sections.append("Experience / Projects (no clear Experience or Projects section detected)")
    if not sections["education"]:
        weak_sections.append("Education (missing standard heading)")
    if len(metrics_found) == 0:
        weak_sections.append("Impact & Metrics (no quantifiable outcomes detected)")

    recommendations: List[str] = []
    if has_jd and missing_skills:
        recommendations.append(
            f"Add or highlight relevant skills from the job description (only if you genuinely possess them): {', '.join(missing_skills[:8])}."
        )
    if has_jd and missing_keywords:
        recommendations.append(
            f"Incorporate missing job-specific keywords naturally into your summary, skills, or project bullets: {', '.join(missing_keywords[:8])}."
        )
    if not has_jd:
        recommendations.append(
            "Paste a target job description to get an exact keyword and skills gap analysis tailored to that role."
        )
    if weak_sections:
        recommendations.append(f"Strengthen or add missing sections: {', '.join(weak_sections[:3])}.")
    if len(metrics_found) < 2:
        recommendations.append(
            "Quantify your achievements where possible (e.g., latency reduced by 30%, accuracy improved to 94%, served 500+ users)."
        )
    if grammar_issues:
        recommendations.extend(grammar_issues)
    if formatting_issues:
        recommendations.extend(formatting_issues)

    methodology = (
        "Score is computed across 6 weighted categories totaling 100 points: "
        "Keyword Match (30 pts), Skills Match (20 pts), Experience & Project Relevance (15 pts), "
        "Resume Structure & Formatting (15 pts), Education & Certifications (10 pts), and "
        "Language & Readability (10 pts). "
    )
    if has_jd:
        methodology += "Evaluated in Job-Specific Match mode against the provided job description."
    else:
        methodology += "No job description was provided, so Keyword and Skills scores reflect general ATS readiness rather than a job-specific match."

    disclaimer = (
        "Disclaimer: This score is an estimated ATS compatibility assessment based on text extraction, "
        "keyword overlap, structure, and readability heuristics. It is not an official score from an employer's ATS "
        "and does not guarantee interview selection."
    )

    return {
        "overall_score": overall_score,
        "score_label": get_score_label(overall_score),
        "mode": mode,
        "category_scores": {
            "keyword_match": keyword_score,
            "skills_match": skills_score,
            "experience_relevance": exp_score,
            "resume_structure": structure_score,
            "education": edu_score,
            "readability": readability_score,
        },
        "matched_keywords": matched_keywords[:30],
        "missing_keywords": missing_keywords[:25],
        "missing_skills": missing_skills[:20],
        "weak_sections": weak_sections,
        "formatting_issues": formatting_issues,
        "grammar_issues": grammar_issues,
        "recommendations": recommendations[:10],
        "methodology": methodology,
        "disclaimer": disclaimer,
        "extracted_text_preview": resume_text[:600] + ("..." if len(resume_text) > 600 else ""),
    }
