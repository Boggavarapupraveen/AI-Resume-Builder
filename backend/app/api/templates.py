from fastapi import APIRouter
from app.services.templates_catalog import RESUME_TEMPLATES

router = APIRouter(prefix="/api/templates", tags=["Templates"])


@router.get("")
def list_templates():
    return {"templates": RESUME_TEMPLATES}
