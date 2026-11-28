from fastapi import APIRouter
from app.data.portfolio import PROFILE, SKILLS

router = APIRouter(prefix="/api", tags=["Profile"])


@router.get("/profile")
def get_profile():
    return PROFILE


@router.get("/skills")
def get_skills():
    return SKILLS
