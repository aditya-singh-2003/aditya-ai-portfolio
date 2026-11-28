
import os
from pathlib import Path

import chromadb
from dotenv import load_dotenv
from google import genai
from google.genai import types

from app.data.portfolio import PROFILE, SKILLS, PROJECTS, WORKFLOW

load_dotenv()

# Gemini embedding configuration
EMBED_MODEL = os.getenv(
    "GEMINI_EMBEDDING_MODEL",
    "gemini-embedding-001",
)

# Backend paths
BACKEND_DIR = Path(__file__).resolve().parents[2]
CHROMA_PATH = BACKEND_DIR / "data" / "chroma_db"

COLLECTION_NAME = "portfolio_knowledge"

# ChromaDB persistent client
client = chromadb.PersistentClient(path=str(CHROMA_PATH))

collection = client.get_or_create_collection(
    name=COLLECTION_NAME,
    metadata={"hnsw:space": "cosine"},
)


def get_gemini_client():
    """Create a Gemini client using the configured API key."""
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise RuntimeError(
            "GEMINI_API_KEY is missing. Add it to backend/.env "
            "or your deployment environment variables."
        )

    return genai.Client(api_key=api_key)


def get_embeddings(
    texts: list[str],
    task_type: str = "RETRIEVAL_DOCUMENT",
) -> list[list[float]]:
    """Generate embeddings using the Gemini embedding model."""
    if not texts:
        return []

    try:
        gemini_client = get_gemini_client()

        response = gemini_client.models.embed_content(
            model=EMBED_MODEL,
            contents=texts,
            config=types.EmbedContentConfig(
                task_type=task_type,
            ),
        )

        if not response.embeddings:
            raise RuntimeError("Gemini returned no embeddings.")

        embeddings = [
            embedding.values
            for embedding in response.embeddings
        ]

        if len(embeddings) != len(texts):
            raise RuntimeError(
                "Gemini returned an unexpected number of embeddings."
            )

        return embeddings

    except Exception as exc:
        raise RuntimeError(
            f"Gemini embedding generation failed: {exc}"
        ) from exc


def build_portfolio_documents() -> list[dict]:
    """Create knowledge records from verified portfolio data."""
    documents = []

    # Profile information
    documents.append({
        "id": "profile",
        "text": (
            f"Name: {PROFILE.get('name', '')}\n"
            f"Title: {PROFILE.get('title', '')}\n"
            f"Location: {PROFILE.get('location', '')}\n"
            f"Introduction: {PROFILE.get('introduction', '')}\n"
            f"Education: {PROFILE.get('education', {})}\n"
            f"Interests: {', '.join(PROFILE.get('interests', []))}\n"
            f"GitHub: {PROFILE.get('links', {}).get('github', '')}\n"
            f"LinkedIn: {PROFILE.get('links', {}).get('linkedin', '')}\n"
            f"Email: {PROFILE.get('links', {}).get('email', '')}"
        ),
        "metadata": {
            "type": "profile",
            "source": "portfolio.py",
        },
    })

    # Skills
    for category, skills in SKILLS.items():
        documents.append({
            "id": f"skills-{category}",
            "text": (
                f"Skill category: {category}\n"
                f"Skills: {', '.join(skills)}"
            ),
            "metadata": {
                "type": "skills",
                "category": category,
                "source": "portfolio.py",
            },
        })

    # Projects
    for project in PROJECTS:
        features = project.get("features", [])

        project_text = (
            f"Project: {project['name']}\n"
            f"Description: {project['description']}\n"
            f"Technologies: "
            f"{', '.join(project.get('technologies', []))}\n"
            f"Features: {', '.join(features)}\n"
            f"Status: {project.get('status', 'Not specified')}\n"
            f"GitHub: {project.get('github', '')}"
        )

        documents.append({
            "id": f"project-{project['id']}",
            "text": project_text,
            "metadata": {
                "type": "project",
                "project_id": project["id"],
                "source": "portfolio.py",
            },
        })

    # Development workflow
    workflow_text = "\n".join(
        (
            f"Step {item['step']}: {item['title']}. "
            f"{item['description']}"
        )
        for item in WORKFLOW
    )

    documents.append({
        "id": "workflow",
        "text": f"Aditya's development workflow:\n{workflow_text}",
        "metadata": {
            "type": "workflow",
            "source": "portfolio.py",
        },
    })

    return documents


def ingest_portfolio() -> int:
    """
    Rebuild the portfolio collection with fresh Gemini embeddings.

    The old collection is replaced only after new embeddings
    have been generated successfully.
    """
    global collection

    documents = build_portfolio_documents()

    if not documents:
        return 0

    texts = [document["text"] for document in documents]

    # Generate embeddings before modifying the existing collection.
    embeddings = get_embeddings(
        texts,
        task_type="RETRIEVAL_DOCUMENT",
    )

    ids = [document["id"] for document in documents]
    metadatas = [document["metadata"] for document in documents]

    # Delete the old collection to remove incompatible Ollama vectors.
    client.delete_collection(name=COLLECTION_NAME)

    # Create a fresh collection with the new embedding dimensions.
    collection = client.create_collection(
        name=COLLECTION_NAME,
        metadata={"hnsw:space": "cosine"},
    )

    collection.add(
        ids=ids,
        documents=texts,
        embeddings=embeddings,
        metadatas=metadatas,
    )

    return len(documents)


if __name__ == "__main__":
    count = ingest_portfolio()

    print(f"Successfully indexed {count} portfolio records.")
    print(f"Embedding model: {EMBED_MODEL}")
    print(f"ChromaDB location: {CHROMA_PATH}")
    print(f"Total records in collection: {collection.count()}")
