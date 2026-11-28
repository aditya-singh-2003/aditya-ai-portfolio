
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes import profile, projects, workflow, chat
from app.rag.ingest import ingest_portfolio


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Populate ChromaDB when the backend starts.
    ingest_portfolio()
    yield


app = FastAPI(
    title="Aditya's AI Portfolio API",
    lifespan=lifespan,
)

frontend_url = os.getenv("FRONTEND_URL", "").rstrip("/")

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

if frontend_url:
    allowed_origins.append(frontend_url)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"message": "AI Portfolio API is running"}


@app.get("/health")
def health():
    return {"status": "healthy"}


app.include_router(profile.router)
app.include_router(projects.router)
app.include_router(workflow.router)
app.include_router(chat.router)
