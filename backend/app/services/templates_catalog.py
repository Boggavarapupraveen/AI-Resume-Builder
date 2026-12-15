from typing import Any, Dict, List

RESUME_TEMPLATES: List[Dict[str, Any]] = [
    {
        "id": "modern-professional",
        "name": "Modern Professional",
        "description": "Clean single-column layout with subtle navy-blue section dividers and balanced hierarchy.",
        "best_for": "All roles, Software Engineers, Analysts, Product & Tech",
        "accent_color": "#1E3A8A",
        "ats_friendly": True,
        "section_order": ["summary", "skills", "experience", "projects", "internships", "education", "certifications", "additional"],
    },
    {
        "id": "minimal-ats",
        "name": "Minimal ATS",
        "description": "Zero-clutter monochrome single-column layout engineered for maximum ATS parser accuracy.",
        "best_for": "Strict enterprise ATS portals (Workday, Taleo, Greenhouse)",
        "accent_color": "#0F172A",
        "ats_friendly": True,
        "section_order": ["summary", "experience", "projects", "skills", "education", "internships", "certifications", "additional"],
    },
    {
        "id": "classic-corporate",
        "name": "Classic Corporate",
        "description": "Traditional formal layout with structured headings and crisp horizontal rules.",
        "best_for": "Corporate, Consulting, Finance, Core Engineering",
        "accent_color": "#1E293B",
        "ats_friendly": True,
        "section_order": ["summary", "experience", "education", "skills", "projects", "internships", "certifications", "additional"],
    },
    {
        "id": "software-developer",
        "name": "Software Developer",
        "description": "Prioritizes Technical Skills, Projects, and Work Experience for engineering recruiters.",
        "best_for": "Software Developers, Python Developers, Full-Stack & Backend Engineers",
        "accent_color": "#1D4ED8",
        "ats_friendly": True,
        "section_order": ["summary", "skills", "experience", "projects", "education", "internships", "certifications", "additional"],
    },
    {
        "id": "engineering-fresher",
        "name": "Engineering Fresher",
        "description": "Highlights Education, Coursework, Projects, and Internships for students and recent graduates.",
        "best_for": "Students, Fresh Graduates, ECE, VLSI, Embedded & Robotics Freshers",
        "accent_color": "#0F4C81",
        "ats_friendly": True,
        "section_order": ["summary", "education", "skills", "projects", "internships", "certifications", "experience", "additional"],
    },
    {
        "id": "experienced-professional",
        "name": "Experienced Professional",
        "description": "Leads with Executive Summary and Work Experience to showcase career progression and impact.",
        "best_for": "Senior Engineers, Leads, Managers, Experienced Professionals",
        "accent_color": "#172554",
        "ats_friendly": True,
        "section_order": ["summary", "experience", "skills", "projects", "certifications", "education", "internships", "additional"],
    },
]


def get_template_by_id(template_id: str) -> Dict[str, Any]:
    for tpl in RESUME_TEMPLATES:
        if tpl["id"] == template_id:
            return tpl
    return RESUME_TEMPLATES[0]
