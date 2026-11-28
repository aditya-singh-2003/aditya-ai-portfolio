
from fastapi import APIRouter, HTTPException
from app.data.portfolio import PROJECTS

router = APIRouter(prefix="/api", tags=["Projects"])


@router.get("/projects")
def get_projects():
    return PROJECTS


@router.get("/projects/{project_id}")
def get_project(project_id: str):
    for project in PROJECTS:
        if project["id"] == project_id:
            return project

    raise HTTPException(
        status_code=404,
        detail="Project not found",
    )
