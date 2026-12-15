import io
import os
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Use a dedicated test SQLite database
os.environ["DATABASE_URL"] = "sqlite:///./test_ai_resume_builder.db"

from app.core.database import Base, get_db  # noqa: E402
from app.main import app  # noqa: E402
from app.services.resume_parser import extract_text_from_docx, extract_text_from_pdf  # noqa: E402

SQLALCHEMY_DATABASE_URL = "sqlite:///./test_ai_resume_builder.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(scope="module", autouse=True)
def setup_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)
    engine.dispose()
    if os.path.exists("./test_ai_resume_builder.db"):
        try:
            os.remove("./test_ai_resume_builder.db")
        except PermissionError:
            pass


client = TestClient(app)


SAMPLE_FRESHER_RESUME = {
    "personal_info": {
        "full_name": "Aarav Sharma",
        "professional_title": "B.Tech Electronics and Communication Graduate",
        "email": "aarav.sharma@example.com",
        "phone": "+91-9876543210",
        "location": "Bengaluru, India",
        "linkedin": "linkedin.com/in/aaravsharma",
        "github": "github.com/aaravsharma",
        "portfolio": "",
    },
    "summary": {
        "career_objective": "Seeking an entry-level Embedded Systems or Software Engineering role.",
        "professional_summary": "Detail-oriented ECE graduate with hands-on projects in Python, C++, STM32 microcontrollers, and REST APIs.",
    },
    "education": [
        {
            "institution": "NIT Karnataka",
            "degree": "B.Tech",
            "department": "Electronics and Communication Engineering",
            "start_year": "2022",
            "graduation_year": "2026",
            "score": "8.7 CGPA",
            "coursework": "Embedded Systems, Data Structures, Digital Signal Processing",
        }
    ],
    "skills": {
        "programming_languages": ["Python", "C", "C++", "SQL"],
        "frameworks": ["FastAPI", "React"],
        "software_tools": ["Git", "Docker", "VS Code"],
        "technologies": ["PostgreSQL", "REST APIs", "Linux"],
        "soft_skills": ["Problem Solving", "Teamwork"],
        "domain_skills": ["Embedded Systems", "STM32", "UART", "SPI"],
    },
    "experience": [],
    "projects": [
        {
            "title": "Smart Environmental Telemetry Node",
            "description": "Designed a low-power sensor node using STM32 and MQTT that reduced polling overhead by 35%.",
            "technologies": ["C", "STM32", "MQTT", "Python", "FastAPI"],
            "contribution": "Developed firmware drivers and FastAPI ingestion backend.",
            "outcomes": "Achieved 99.2% packet delivery across 500+ test cycles.",
            "link": "github.com/aaravsharma/telemetry-node",
        }
    ],
    "internships": [
        {
            "role": "Embedded Firmware Intern",
            "organization": "Apex IoT Labs",
            "duration": "May 2025 - Jul 2025",
            "description": "Implemented I2C sensor calibration routines and automated Python test scripts.",
        }
    ],
    "certifications": [
        {
            "name": "Python for Data Science and Backend",
            "organization": "Coursera",
            "completion_date": "2025",
        }
    ],
    "additional": {
        "achievements": ["Finalist in National Robotics Hackathon 2025"],
        "awards": [],
        "publications": [],
        "languages": ["English", "Hindi"],
        "volunteer_experience": [],
    },
}


def test_health_and_templates():
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"

    t = client.get("/api/templates")
    assert t.status_code == 200
    assert len(t.json()["templates"]) >= 6


def test_auth_and_resume_crud_and_isolation():
    # Register User 1
    r1 = client.post("/api/auth/register", json={
        "name": "Aarav Sharma",
        "email": "aarav@example.com",
        "password": "Password123!",
    })
    assert r1.status_code == 201
    token1 = r1.json()["access_token"]
    headers1 = {"Authorization": f"Bearer {token1}"}

    # Duplicate email fails
    r_dup = client.post("/api/auth/register", json={
        "name": "Aarav 2",
        "email": "aarav@example.com",
        "password": "Password123!",
    })
    assert r_dup.status_code == 400

    # Login User 1
    r_login = client.post("/api/auth/login", json={
        "email": "aarav@example.com",
        "password": "Password123!",
    })
    assert r_login.status_code == 200

    # Invalid login fails
    r_bad = client.post("/api/auth/login", json={
        "email": "aarav@example.com",
        "password": "WrongPassword",
    })
    assert r_bad.status_code == 401

    # Register User 2
    r2 = client.post("/api/auth/register", json={
        "name": "Priya Nair",
        "email": "priya@example.com",
        "password": "Password123!",
    })
    assert r2.status_code == 201
    headers2 = {"Authorization": f"Bearer {r2.json()['access_token']}"}

    # Create fresher resume as User 1
    c_res = client.post(
        "/api/resumes",
        json={
            "resume_title": "Aarav Embedded & Python Resume",
            "resume_data": SAMPLE_FRESHER_RESUME,
            "template_name": "engineering-fresher",
        },
        headers=headers1,
    )
    assert c_res.status_code == 201
    resume_id = c_res.json()["id"]

    # User 2 cannot access User 1's resume
    iso_res = client.get(f"/api/resumes/{resume_id}", headers=headers2)
    assert iso_res.status_code == 404

    # Update resume
    u_res = client.put(
        f"/api/resumes/{resume_id}",
        json={"template_name": "software-developer"},
        headers=headers1,
    )
    assert u_res.status_code == 200
    assert u_res.json()["template_name"] == "software-developer"

    # Duplicate resume
    d_res = client.post(f"/api/resumes/{resume_id}/duplicate", headers=headers1)
    assert d_res.status_code == 201
    dup_id = d_res.json()["id"]

    # Export PDF & DOCX and verify text extraction!
    pdf_resp = client.get(f"/api/resumes/{resume_id}/export/pdf", headers=headers1)
    assert pdf_resp.status_code == 200
    assert pdf_resp.headers["content-type"] == "application/pdf"
    pdf_text, _ = extract_text_from_pdf(pdf_resp.content)
    assert "Aarav Sharma" in pdf_text
    assert "Python" in pdf_text

    docx_resp = client.get(f"/api/resumes/{resume_id}/export/docx", headers=headers1)
    assert docx_resp.status_code == 200
    docx_text, _ = extract_text_from_docx(docx_resp.content)
    assert "Aarav Sharma" in docx_text
    assert "NIT Karnataka" in docx_text

    # Upload generated PDF & DOCX to /api/ats/upload
    jd = (
        "Looking for a Python and Embedded Systems Engineer with experience in C, C++, "
        "FastAPI, PostgreSQL, Docker, STM32, and REST APIs. Kubernetes and AWS are a plus."
    )
    up_pdf = client.post(
        "/api/ats/upload",
        files={"file": ("resume.pdf", io.BytesIO(pdf_resp.content), "application/pdf")},
        data={"job_title": "Python & Embedded Engineer", "job_description": jd},
        headers=headers1,
    )
    assert up_pdf.status_code == 200
    ats_data = up_pdf.json()
    assert 0 <= ats_data["overall_score"] <= 100
    assert ats_data["mode"] == "job_specific"
    assert "python" in [k.lower() for k in ats_data["matched_keywords"]]
    assert any(k.lower() in ("kubernetes", "aws") for k in ats_data["missing_keywords"])

    up_docx = client.post(
        "/api/ats/upload",
        files={"file": ("resume.docx", io.BytesIO(docx_resp.content), "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
        data={"job_title": "Python Engineer", "job_description": ""},
        headers=headers1,
    )
    assert up_docx.status_code == 200
    assert up_docx.json()["mode"] == "general_quality"

    # Invalid file rejection
    bad_file = client.post(
        "/api/ats/upload",
        files={"file": ("malware.exe", io.BytesIO(b"MZ12345"), "application/octet-stream")},
        headers=headers1,
    )
    assert bad_file.status_code == 400

    # ATS History
    hist = client.get("/api/ats/history", headers=headers1)
    assert hist.status_code == 200
    assert len(hist.json()) >= 2

    # Job Matcher
    jm = client.post(
        "/api/jobs/match",
        json={"job_title": "Backend Python Developer", "job_description": jd, "resume_id": resume_id},
        headers=headers1,
    )
    assert jm.status_code == 200
    assert "required_skills" in jm.json()
    assert len(jm.json()["highlight_suggestions"]) >= 1

    # AI Generate & Improve
    gen = client.post(
        "/api/resumes/generate",
        json={"resume_data": SAMPLE_FRESHER_RESUME, "target_role": "Python Developer Resume"},
        headers=headers1,
    )
    assert gen.status_code == 200
    assert "resume_data" in gen.json()

    imp = client.post(
        "/api/resumes/improve",
        json={"section_type": "experience", "content": "I was responsible for building a Python API."},
        headers=headers1,
    )
    assert imp.status_code == 200
    assert "after" in imp.json()

    # Delete duplicated resume
    del_res = client.delete(f"/api/resumes/{dup_id}", headers=headers1)
    assert del_res.status_code == 204
