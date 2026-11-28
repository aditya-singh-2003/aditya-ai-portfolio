
from fastapi import APIRouter
from app.data.portfolio import WORKFLOW

router = APIRouter(prefix="/api", tags=["Workflow"])


@router.get("/workflow")
def get_workflow():
    return WORKFLOW
