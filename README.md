# AI Resume Builder & ATS Score Analyzer

A production-ready, full-stack SaaS platform for building ATS-compatible resumes, evaluating resumes against real job descriptions with a transparent 100-point scoring engine, improving resume bullet points with AI, and exporting selectable PDF and editable DOCX documents.

---

## Key Features

- **9-Step Resume Creation Wizard**: Guided workflow covering Personal Info, Professional Summary (with AI generation), Education, Technical Skills, Work Experience (skippable for freshers), Projects, Internships & Certifications, Additional Info, and Final Review.
- **Role-Specific AI Resume Generation**: Tailors resume wording for 9 target tracks—*Fresher, Software Developer, Python Developer, Data Analyst, Electronics & Communication (ECE), Embedded Systems, VLSI, Robotics,* and *Experienced Professional*—without fabricating qualifications, dates, or unverified metrics.
- **Transparent ATS Score Analyzer (0–100%)**:
  - Upload **PDF** (PyMuPDF + pdfplumber) or **DOCX** (`python-docx`), paste text, or select a saved resume.
  - Weighted 100-point breakdown: **Keyword Match (30)**, **Skills Match (20)**, **Experience & Project Relevance (15)**, **Resume Structure (15)**, **Education & Certifications (10)**, and **Language & Readability (10)**.
  - Displays matched/missing keywords, missing technical skills, weak sections, formatting diagnostics, grammar feedback, and actionable recommendations.
  - Automatically switches to **General Resume Quality** mode when no job description is provided.
- **Job Description Matcher**: Extracts required skills, preferred skills, and keywords from any job posting and lets you create a separate customized resume copy without overwriting your original.
- **AI Resume Improver**: Side-by-side **Before & After** editor with Accept, Reject, Manual Edit, and Regenerate controls.
- **6 Single-Column ATS Templates**: *Modern Professional*, *Minimal ATS*, *Classic Corporate*, *Software Developer*, *Engineering Fresher*, and *Experienced Professional* with live preview.
- **Real Document Export**: Generates selectable, multi-page PDFs (ReportLab) and editable DOCX files (`python-docx`).
- **Secure Authentication & Data Isolation**: JWT authentication, bcrypt password hashing, and strict user-scoped database queries.

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS, React Router, Lucide Icons |
| **Backend** | Python 3.13, FastAPI, Pydantic v2, SQLAlchemy 2.0, Uvicorn |
| **Database** | PostgreSQL (production) / SQLite (local development) |
| **Document Processing** | PyMuPDF (`fitz`), `pdfplumber`, `python-docx`, ReportLab |
| **AI Integration** | OpenAI-compatible API (OpenAI / OpenRouter) + deterministic NLP fallback |
| **Deployment** | Vercel (Frontend), Render (Backend), Managed PostgreSQL |

---

## Project Structure

```text
ai-resume-builder/
├── backend/
│   ├── app/
│   │   ├── api/            # FastAPI routers (auth, resumes, ats, jobs, templates)
│   │   ├── core/           # Config, database engine, JWT & bcrypt security
│   │   ├── models/         # SQLAlchemy ORM models
│   │   ├── schemas/        # Pydantic request/response schemas
│   │   └── services/       # ATS engine, AI service, PDF/DOCX parser & generator
│   ├── tests/              # Automated pytest suite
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
│   ├── vercel.json         # SPA rewrite rules
│   ├── package.json
│   └── .env.example
├── documentation/
│   └── DEPLOYMENT.md
├── .gitignore
└── README.md
```

---

## Local Development Setup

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
- **Swagger Documentation**: `http://localhost:8000/docs`
- **Health Check**: `http://localhost:8000/api/health`

### 2. Frontend (React + Vite)

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

- **Frontend URL**: `http://localhost:5173`

---

## Automated Testing

Run the backend test suite (covers auth, user isolation, resume CRUD, PDF/DOCX export & text re-extraction, ATS upload & scoring, job matching, and AI endpoints):

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest tests\test_api.py -v
```

Build and type-check the frontend:

```powershell
cd frontend
npm run build
```

---

## Deployment

See [documentation/DEPLOYMENT.md](documentation/DEPLOYMENT.md) for step-by-step instructions to deploy the backend to **Render** with **PostgreSQL** and the frontend to **Vercel**.

---

## Disclaimer

ATS compatibility scores are estimated assessments based on text extraction, keyword overlap, structure, and readability heuristics. They do not represent an official score from any employer's ATS and do not guarantee interview selection.
