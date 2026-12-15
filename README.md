# AI Resume Builder & ATS Score Analyzer

A production-ready, full-stack SaaS platform for building ATS-compatible resumes, evaluating resumes against real job descriptions with a transparent 100-point scoring engine, improving resume bullet points with AI, and exporting selectable PDF and editable DOCX documents.

---

## Key Features

- **9-Step Resume Creation Wizard**: Guided workflow covering Personal Info, Summary, Education, Technical Skills, Work Experience (skippable for freshers), Projects, Internships & Certifications, Additional Info, and Final Review.
- **Role-Specific AI Generation**: Tailors resume wording for 9 target roles (*Fresher, Software Developer, Python Developer, Data Analyst, ECE, Embedded Systems, VLSI, Robotics,* and *Experienced Professional*) without fabricating qualifications or metrics.
- **ATS Score Analyzer (0–100%)**: Upload **PDF** or **DOCX**, paste text, or select a saved resume to get a 6-category breakdown, matched/missing keywords, missing skills, formatting/grammar diagnostics, and actionable recommendations.
- **Job Description Matcher**: Extracts required/preferred skills and keywords from job postings and creates a separate customized resume copy without overwriting the original.
- **AI Resume Improver**: Side-by-side **Before & After** section refinement with Accept, Reject, Manual Edit, and Regenerate controls.
- **6 Single-Column ATS Templates & Document Export**: Live preview across 6 templates with selectable PDF (ReportLab) and editable DOCX (`python-docx`) downloads.

---

## Setup

### Prerequisites
- Python 3.11+
- Node.js 20+ and npm

### 1. Backend Setup (FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

- **API Base URL**: `http://localhost:8000`
- **Swagger UI**: `http://localhost:8000/docs`
- **AI Key**: Set `OPENAI_API_KEY` (and optionally `OPENAI_BASE_URL` / `OPENAI_MODEL`) in `backend/.env`. If omitted, the backend runs its built-in deterministic NLP engine.

### 2. Frontend Setup (React + TypeScript + Vite)

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

- **Frontend URL**: `http://localhost:5173`

### 3. Run Tests & Production Build

```powershell
# Backend pytest suite
cd backend
.\.venv\Scripts\python.exe -m pytest tests\test_api.py -v

# Frontend TypeScript check & Vite build
cd frontend
npm run build
```

---

## API Documentation

### Authentication
- `POST /api/auth/register` — Register a new user and return JWT token.
- `POST /api/auth/login` — Authenticate and return JWT token.
- `GET /api/auth/me` — Get current authenticated user profile.

### Resumes & Export
- `POST /api/resumes` — Save a new resume.
- `GET /api/resumes` — List all resumes owned by the authenticated user.
- `GET /api/resumes/{id}` — Retrieve a specific resume.
- `PUT /api/resumes/{id}` — Update resume data, title, or template.
- `DELETE /api/resumes/{id}` — Delete a resume.
- `POST /api/resumes/{id}/duplicate` — Duplicate a resume.
- `GET /api/resumes/{id}/export/pdf` — Download selectable PDF resume.
- `GET /api/resumes/{id}/export/docx` — Download editable DOCX resume.

### AI & ATS Analysis
- `POST /api/resumes/generate` — Tailor resume wording for a selected target role.
- `POST /api/resumes/improve` — Improve a specific resume section with Before/After output.
- `POST /api/ats/upload` — Upload a PDF/DOCX resume and analyze against a job description.
- `POST /api/ats/analyze` — Analyze pasted resume text or a saved resume.
- `GET /api/ats/history` — Retrieve past ATS analyses for the user.
- `POST /api/jobs/match` — Extract JD requirements and compute job-specific compatibility.
- `GET /api/templates` — List available ATS-friendly templates.
- `GET /api/health` — Service health and AI configuration status.

#### Example Request: `POST /api/ats/analyze`
```json
{
  "resume_id": 1,
  "job_title": "Python Backend Developer",
  "job_description": "Seeking a Python developer experienced with FastAPI, PostgreSQL, Docker, and REST APIs."
}
```

#### Example Response: `POST /api/ats/analyze`
```json
{
  "id": 1,
  "overall_score": 82,
  "score_label": "Good Match",
  "mode": "job_specific",
  "category_scores": {
    "keyword_match": 25,
    "skills_match": 18,
    "experience_relevance": 12,
    "resume_structure": 13,
    "education": 8,
    "readability": 6
  },
  "matched_keywords": ["python", "fastapi", "postgresql", "rest"],
  "missing_keywords": ["docker"],
  "missing_skills": ["docker"],
  "recommendations": [
    "Add or highlight relevant skills from the job description (only if you genuinely possess them): docker."
  ]
}
```

---

## Architecture

### Application Structure
- **`backend/app/api/`**: FastAPI routers enforcing JWT authentication, input validation, and user-scoped data access.
- **`backend/app/models/` & `schemas/`**: SQLAlchemy ORM models (`users`, `resumes`, `resume_versions`, `ats_analyses`, `job_applications`) and Pydantic v2 validation schemas.
- **`backend/app/services/`**: Core business logic isolated from HTTP handlers (`resume_parser.py`, `ats_engine.py`, `ai_service.py`, `document_generator.py`, `templates_catalog.py`).
- **`frontend/src/`**: Modular React + TypeScript architecture organized into `pages/`, `components/`, `layouts/`, `hooks/`, `services/`, and `types/`.

### File-Processing Flow
1. Uploaded files (`.pdf` or `.docx`) are validated for extension, size limit (`MAX_UPLOAD_SIZE_MB`), and file signature (`%PDF` / `PK`).
2. PDFs are parsed with **PyMuPDF** (`fitz`) with **pdfplumber** fallback for complex layouts; DOCX files are parsed with **python-docx**.
3. If extracted text is below threshold (e.g., scanned image-only PDF), the API returns a clear `422` diagnostic message instead of silently failing.

### ATS Scoring & Measurement Flow
1. Text is normalized and scanned for standard ATS headings, contact info, action verbs, passive clichés, and quantifiable outcomes.
2. When a job description is provided (`job_specific` mode), keywords and technical skills are extracted and matched against the resume across 6 weighted categories totaling 100 points.
3. When no job description is provided (`general_quality` mode), the engine evaluates general ATS readiness without fabricating a job-match percentage.

### Document Generation Flow
- **PDF**: Built with **ReportLab** using single-column flowables (`SimpleDocTemplate`, `Paragraph`, `HRFlowable`) so all text remains selectable and multi-page wrapping is automatic.
- **DOCX**: Built with **python-docx** using standard headings and bullet lists for clean Word editing and ATS parsing.

---

## Design Decisions

1. **Deterministic ATS Scoring + Optional LLM Enhancement**: Rather than relying on an LLM to invent arbitrary 0–100 scores, the ATS engine uses a deterministic, explainable 6-category rubric. An OpenAI-compatible LLM (or built-in NLP fallback) is used strictly for phrasing refinement—never for inventing qualifications or scores.
2. **Single-Column ATS Templates**: Multi-column tables and skill-bar graphics often scramble reading order in enterprise ATS parsers. All 6 templates enforce a clean single-column hierarchy.
3. **ReportLab & python-docx over HTML-to-PDF**: Generating PDFs directly with ReportLab guarantees selectable text and predictable page breaks without requiring headless Chromium on the backend server.
4. **SQLite Local Default + PostgreSQL Production Support**: SQLAlchemy is configured to run zero-setup SQLite locally while seamlessly switching to PostgreSQL via `DATABASE_URL` in production (Render).

---

## Learning & Future Scope

### Key Learnings
- Designing an honest, deterministic ATS scoring rubric requires separating general resume quality from job-specific keyword overlap so scores remain meaningful.
- Validating uploaded files by both extension and magic bytes prevents malformed uploads from reaching document parsers.
- Keeping AI prompts constrained to user-provided facts prevents hallucinated metrics and unverified skills.

### Future Scope
- **OCR Integration**: Add Tesseract/Cloud OCR fallback for scanned image-only PDFs.
- **Alembic Migrations**: Manage incremental PostgreSQL schema migrations in CI/CD.
- **Rate Limiting & Caching**: Add Redis-backed rate limiting on AI/upload endpoints.
- **Application Kanban Board**: Expand `job_applications` into a full interview-stage tracker.

---

## Disclaimer

ATS compatibility scores are estimated assessments based on text extraction, keyword overlap, structure, and readability heuristics. They do not represent an official score from any employer's ATS and do not guarantee interview selection.
