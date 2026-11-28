
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_profile():
    response = client.get("/api/profile")
    assert response.status_code == 200
    assert response.json()["name"] == "Aditya Singh"


def test_skills():
    response = client.get("/api/skills")
    assert response.status_code == 200
    assert "programming" in response.json()


def test_projects():
    response = client.get("/api/projects")
    assert response.status_code == 200
    assert isinstance(response.json(), list)
    assert len(response.json()) > 0


def test_project_not_found():
    response = client.get("/api/projects/does-not-exist")
    assert response.status_code == 404


def test_workflow():
    response = client.get("/api/workflow")
    assert response.status_code == 200
    assert len(response.json()) > 0
