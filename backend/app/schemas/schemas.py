from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, EmailStr, Field


# --- Auth Schemas ---
class UserRegister(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1)


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    created_at: datetime

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# --- Resume Data Structure ---
class PersonalInfo(BaseModel):
    full_name: str = ""
    professional_title: str = ""
    email: str = ""
    phone: str = ""
    location: str = ""
    linkedin: str = ""
    github: str = ""
    portfolio: str = ""


class SummarySection(BaseModel):
    career_objective: str = ""
    professional_summary: str = ""


class EducationItem(BaseModel):
    institution: str = ""
    degree: str = ""
    department: str = ""
    start_year: str = ""
    graduation_year: str = ""
    score: str = ""
    coursework: str = ""


class TechnicalSkills(BaseModel):
    programming_languages: List[str] = Field(default_factory=list)
    frameworks: List[str] = Field(default_factory=list)
    software_tools: List[str] = Field(default_factory=list)
    technologies: List[str] = Field(default_factory=list)
    soft_skills: List[str] = Field(default_factory=list)
    domain_skills: List[str] = Field(default_factory=list)


class WorkExperienceItem(BaseModel):
    company_name: str = ""
    job_title: str = ""
    duration: str = ""
    responsibilities: List[str] = Field(default_factory=list)
    achievements: List[str] = Field(default_factory=list)
    technologies: List[str] = Field(default_factory=list)


class ProjectItem(BaseModel):
    title: str = ""
    description: str = ""
    technologies: List[str] = Field(default_factory=list)
    contribution: str = ""
    outcomes: str = ""
    link: str = ""


class InternshipItem(BaseModel):
    role: str = ""
    organization: str = ""
    duration: str = ""
    description: str = ""


class CertificationItem(BaseModel):
    name: str = ""
    organization: str = ""
    completion_date: str = ""


class AdditionalInfo(BaseModel):
    achievements: List[str] = Field(default_factory=list)
    awards: List[str] = Field(default_factory=list)
    publications: List[str] = Field(default_factory=list)
    languages: List[str] = Field(default_factory=list)
    volunteer_experience: List[str] = Field(default_factory=list)


class ResumeData(BaseModel):
    personal_info: PersonalInfo = Field(default_factory=PersonalInfo)
    summary: SummarySection = Field(default_factory=SummarySection)
    education: List[EducationItem] = Field(default_factory=list)
    skills: TechnicalSkills = Field(default_factory=TechnicalSkills)
    experience: List[WorkExperienceItem] = Field(default_factory=list)
    projects: List[ProjectItem] = Field(default_factory=list)
    internships: List[InternshipItem] = Field(default_factory=list)
    certifications: List[CertificationItem] = Field(default_factory=list)
    additional: AdditionalInfo = Field(default_factory=AdditionalInfo)


# --- Resume CRUD Schemas ---
class ResumeCreate(BaseModel):
    resume_title: str = Field(..., min_length=1, max_length=200)
    resume_data: ResumeData
    template_name: str = Field(default="modern-professional", max_length=100)


class ResumeUpdate(BaseModel):
    resume_title: Optional[str] = Field(None, min_length=1, max_length=200)
    resume_data: Optional[ResumeData] = None
    template_name: Optional[str] = Field(None, max_length=100)


class ResumeOut(BaseModel):
    id: int
    user_id: int
    resume_title: str
    resume_data: Dict[str, Any]
    template_name: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


# --- AI Generation & Improvement Schemas ---
class ResumeGenerateRequest(BaseModel):
    resume_data: ResumeData
    target_role: str = Field(default="Software Developer Resume", max_length=120)
    job_description: Optional[str] = None


class ResumeGenerateResponse(BaseModel):
    resume_data: ResumeData
    target_role: str
    ai_provider: str
    notes: List[str] = Field(default_factory=list)


class ResumeImproveRequest(BaseModel):
    section_type: str = Field(..., description="summary | experience | project | internship | skills | bullet")
    content: str = Field(..., min_length=3, max_length=6000)
    target_role: Optional[str] = None
    context: Optional[str] = None


class ResumeImproveResponse(BaseModel):
    section_type: str
    before: str
    after: str
    improvements_made: List[str]
    ai_provider: str


# --- ATS Analysis Schemas ---
class ATSAnalyzeRequest(BaseModel):
    resume_text: Optional[str] = None
    resume_id: Optional[int] = None
    job_title: Optional[str] = ""
    job_description: Optional[str] = ""


class CategoryScores(BaseModel):
    keyword_match: int
    skills_match: int
    experience_relevance: int
    resume_structure: int
    education: int
    readability: int


class ATSAnalysisResponse(BaseModel):
    id: Optional[int] = None
    overall_score: int
    score_label: str
    mode: str  # "job_specific" or "general_quality"
    category_scores: CategoryScores
    matched_keywords: List[str]
    missing_keywords: List[str]
    missing_skills: List[str]
    weak_sections: List[str]
    formatting_issues: List[str]
    grammar_issues: List[str]
    recommendations: List[str]
    methodology: str
    disclaimer: str
    extracted_text_preview: Optional[str] = None
    created_at: Optional[datetime] = None


# --- Job Matcher Schemas ---
class JobMatchRequest(BaseModel):
    job_title: str = Field(default="", max_length=200)
    company_name: str = Field(default="", max_length=200)
    job_description: str = Field(..., min_length=20)
    resume_id: Optional[int] = None
    resume_text: Optional[str] = None


class JobMatchResponse(BaseModel):
    compatibility_score: int
    score_label: str
    required_skills: List[str]
    preferred_skills: List[str]
    important_keywords: List[str]
    responsibilities: List[str]
    qualifications: List[str]
    matched_keywords: List[str]
    missing_skills: List[str]
    missing_keywords: List[str]
    highlight_suggestions: List[str]
    tailored_summary: Optional[str] = None


class JobApplicationCreate(BaseModel):
    company_name: str = Field(..., min_length=1, max_length=200)
    job_title: str = Field(..., min_length=1, max_length=200)
    resume_id: Optional[int] = None
    application_status: str = Field(default="saved", max_length=50)


class JobApplicationOut(BaseModel):
    id: int
    user_id: int
    company_name: str
    job_title: str
    resume_id: Optional[int]
    application_status: str
    created_at: datetime

    model_config = {"from_attributes": True}
