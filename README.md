<div align="center">

# AI Resume Builder & ATS Score Analyzer

**A production-ready, full-stack SaaS platform for building ATS-compatible resumes, evaluating resumes against real job descriptions with a deterministic 100-point scoring engine, improving resume content with AI, and exporting selectable PDF & editable DOCX documents.**

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/Frontend-React%2019%20%2B%20TypeScript-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![SQLAlchemy](https://img.shields.io/badge/ORM-SQLAlchemy%202.0-D71F00?style=flat-square)](https://www.sqlalchemy.org/)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL%20%2F%20SQLite-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)

</div>

---

## Table of Contents

- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [ATS Scoring Model](#ats-scoring-model)
- [Setup & Local Development](#setup--local-development)
- [API Reference](#api-reference)
- [Design Decisions](#design-decisions)
- [Automated Testing](#automated-testing)
- [Deployment](#deployment)
- [Learning & Future Scope](#learning--future-scope)
- [Disclaimer](#disclaimer)

---

## Key Features

| Feature | Description |
| :--- | :--- |
| **9-Step Resume Wizard** | Guided creation covering Personal Info, Summary, Education, Technical Skills, Work Experience *(skippable for freshers)*, Projects, Internships & Certifications, Additional Info, and Final Review. |
| **Role-Specific AI Generation** | Tailors phrasing for 9 tracks (*Fresher, Software Developer, Python Developer, Data Analyst, ECE, Embedded Systems, VLSI, Robotics, Experienced Professional*) without inventing unverified qualifications or metrics. |
| **ATS Score Analyzer (0–100%)** | Upload **PDF** or **DOCX**, paste resume text, or select a saved resume for a 6-category score breakdown, matched/missing keywords, missing skills, formatting/grammar diagnostics, and actionable recommendations. |
| **Job Description Matcher** | Extracts required skills, preferred skills, and keywords from any job posting and creates a separate customized resume copy without overwriting the original. |
| **AI Resume Improver** | Side-by-side **Before & After** editor with Accept, Reject, Manual Edit, and Regenerate controls. |
| **6 Single-Column ATS Templates** | Live preview across *Modern Professional, Minimal ATS, Classic Corporate, Software Developer, Engineering Fresher,* and *Experienced Professional*. |
| **Real Document Export** | Generates text-selectable, multi-page **PDF** files (ReportLab) and editable **DOCX** files (`python-docx`). |
| **Authentication & Isolation** | JWT authentication, bcrypt password hashing, and strict user-scoped database queries. |

---

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide Icons
- **Backend**: Python 3.13, FastAPI, Pydantic v2, SQLAlchemy 2.0, Uvicorn
- **Database**: PostgreSQL (production) / SQLite (local development)
- **Document Processing**: PyMuPDF (`fitz`), `pdfplumber`, `python-docx`, ReportLab
- **AI Integration**: OpenAI-compatible REST client (OpenAI / OpenRouter) with a deterministic NLP fallback
- **Deployment**: Vercel (Frontend), Render (Backend), Managed PostgreSQL

---

## Architecture

### System Flow

```mermaid
flowchart LR
    A[React + Vite UI] -->|JWT + JSON / Multipart| B[FastAPI Routers]
    B --> C[Auth & Security]
    B --> D[Resume Parser<br/>PyMuPDF / python-docx]
    B --> E[ATS Scoring Engine<br/>100-pt Rubric]
    B --> F[AI Service<br/>LLM / NLP Fallback]
    B --> G[Document Generator<br/>ReportLab / python-docx]
    B --> H[(PostgreSQL / SQLite)]
```

### Project Structure

```text
AI-Resume-Builder/
├── backend/
│   ├── app/
│   │   ├── api/            # FastAPI routers (auth, resumes, ats, jobs, templates)
│   │   ├── core/           # Settings, SQLAlchemy engine, JWT & bcrypt security
│   │   ├── models/         # ORM models (users, resumes, resume_versions, ats_analyses, job_applications)
│   │   ├── schemas/        # Pydantic v2 request & response schemas
│   │   └── services/       # ATS engine, AI service, PDF/DOCX parser & generator
│   ├── tests/              # Automated pytest integration suite
│   ├── render.yaml         # Render deployment blueprint
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/     # CircularScore, ResumePreview
│   │   ├── hooks/          # AuthContext & useAuth
│   │   ├── layouts/        # Responsive DashboardLayout
│   │   ├── pages/          # Landing, Auth, Dashboard, Wizard, ATS, Matcher, Improver, Templates, Settings
│   │   ├── services/       # Typed API client
│   │   └── types/          # TypeScript interfaces
│   ├── vercel.json         # SPA routing rewrites
│   ├── package.json
│   └── .env.example
├── documentation/
│   └── DEPLOYMENT.md       # Production deployment guide
├── .gitignore
└── README.md
```

### Processing Pipelines

1. **File Upload & Parsing**: Uploaded `.pdf` and `.docx` files are validated for extension, size limit (`MAX_UPLOAD_SIZE_MB`), and file signature (`%PDF` / `PK`). PDFs are extracted via **PyMuPDF** with **pdfplumber** fallback; DOCX files are extracted via **python-docx**. Scanned image-only PDFs return an explicit `422` diagnostic instead of failing silently.
2. **ATS Compatibility Evaluation**: Extracted text is normalized and evaluated in either `job_specific` mode (against a target job description) or `general_quality` mode (when no job description is provided).
3. **Document Generation**: Resumes are rendered into single-column flowables via **ReportLab** (PDF) and standard Word headings/lists via **python-docx** (DOCX) so text remains selectable and ATS-parseable.

---

## ATS Scoring Model

| Category | Max Points | Evaluation Criteria |
| :--- | :---: | :--- |
| **Keyword Match** | 30 | Overlap with extracted job description keywords and target role title |
| **Skills Match** | 20 | Technical skills, frameworks, tools, and domain knowledge |
| **Experience & Projects** | 15 | Presence of experience/projects, role alignment, and measurable outcomes |
| **Resume Structure** | 15 | Standard ATS headings, contact info, layout checks (no tables/images) |
| **Education & Certifications** | 10 | Degree/academic details and relevant certifications |
| **Language & Readability** | 10 | Action verbs, bullet formatting, absence of passive clichés |
| **Total** | **100** | **90–100**: Excellent · **75–89**: Good · **60–74**: Needs Improvement · **40–59**: Weak · **0–39**: Poor |

---

## Setup & Local Development

### Prerequisites
- Python 3.11+
- Node.js 20+ and npm

### 1. Backend (FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

- **API Base URL**: `http://localhost:8000`
- **Interactive Swagger Docs**: `http://localhost:8000/docs`
- **Health Check**: `http://localhost:8000/api/health`

> **AI Provider Configuration**: Set `OPENAI_API_KEY` (and optionally `OPENAI_BASE_URL` / `OPENAI_MODEL`) in `backend/.env`. If omitted, the backend automatically uses its built-in deterministic NLP engine.

### 2. Frontend (React + Vite)

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

- **Web Application**: `http://localhost:5173`

---

## API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new user and issue JWT |
| `POST` | `/api/auth/login` | Authenticate user and issue JWT |
| `GET` | `/api/auth/me` | Retrieve current user profile |
| `POST` | `/api/resumes` | Create a new resume |
| `GET` | `/api/resumes` | List resumes for the authenticated user |
| `GET` | `/api/resumes/{id}` | Get a specific resume |
| `PUT` | `/api/resumes/{id}` | Update resume title, data, or template |
| `DELETE` | `/api/resumes/{id}` | Delete a resume |
| `POST` | `/api/resumes/{id}/duplicate` | Duplicate an existing resume |
| `GET` | `/api/resumes/{id}/export/pdf` | Export selectable PDF |
| `GET` | `/api/resumes/{id}/export/docx` | Export editable DOCX |
| `POST` | `/api/resumes/generate` | Tailor resume content for a target role |
| `POST` | `/api/resumes/improve` | Improve a resume section (Before/After) |
| `POST` | `/api/ats/upload` | Upload PDF/DOCX and run ATS analysis |
| `POST` | `/api/ats/analyze` | Analyze pasted text or saved resume |
| `GET` | `/api/ats/history` | List previous ATS analyses |
| `POST` | `/api/jobs/match` | Match resume against a job description |
| `GET` | `/api/templates` | List available ATS templates |
| `GET` | `/api/health` | Service health and AI status |

<details>
<summary><strong>Example Request & Response: <code>POST /api/ats/analyze</code></strong></summary>

**Request**
```json
{
  "resume_id": 1,
  "job_title": "Python Backend Developer",
  "job_description": "Seeking a Python developer experienced with FastAPI, PostgreSQL, Docker, and REST APIs."
}
```

**Response**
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

</details>

---

## Design Decisions

1. **Deterministic ATS Scoring vs. Pure LLM Scoring**: LLMs can produce inconsistent numeric scores across identical runs. The ATS engine computes scores deterministically across 6 weighted categories, while LLMs are reserved strictly for phrasing improvements grounded in user-provided facts.
2. **Single-Column ATS Layouts**: Multi-column tables and skill-rating graphics frequently scramble reading order in enterprise ATS parsers. All 6 templates use single-column structures and standard section headings.
3. **ReportLab & `python-docx` over Headless Browser PDF**: Generating PDFs directly with ReportLab ensures selectable text, clean multi-page flow, and zero Chromium runtime overhead in production containers.
4. **SQLite Local + PostgreSQL Production**: SQLAlchemy supports zero-config SQLite locally and seamlessly switches to PostgreSQL via `DATABASE_URL` on Render.

---

## Automated Testing

```powershell
# Backend integration tests (auth, isolation, CRUD, PDF/DOCX export & re-extraction, ATS, AI)
cd backend
.\.venv\Scripts\python.exe -m pytest tests\test_api.py -v

# Frontend TypeScript check & production bundle
cd frontend
npm run build
```

---

## Deployment

See [documentation/DEPLOYMENT.md](documentation/DEPLOYMENT.md) for full instructions on deploying:
- **Frontend** to **Vercel** ([vercel.json](frontend/vercel.json))
- **Backend** to **Render** ([render.yaml](backend/render.yaml))
- **Database** to **Managed PostgreSQL**

---

## Learning & Future Scope

### Key Learnings
- Separating **general resume quality** from **job-specific ATS matching** prevents misleading scores when no job description is provided.
- Validating uploaded files by both extension and magic bytes (`%PDF`, `PK`) protects document parsers from malformed or disguised inputs.
- Grounding AI prompts strictly on user-supplied JSON prevents fabricated metrics, dates, and unverified skills.

### Future Scope
- **OCR Support**: Integrate Tesseract or cloud OCR for scanned image-only PDFs.
- **Alembic Migrations**: Automate versioned PostgreSQL schema migrations in CI/CD.
- **Rate Limiting & Caching**: Add Redis-backed rate limiting on AI and file-upload endpoints.
- **Application Tracker Board**: Expand `job_applications` into an interactive Kanban pipeline.

---

## Disclaimer

ATS compatibility scores are estimated assessments based on text extraction, keyword overlap, structure, and readability heuristics. They do not represent an official score from any employer's ATS and do not guarantee interview selection.
