
import re

from app.rag import ingest


def get_retrieval_filter(question: str) -> dict | None:
    """Prioritize portfolio records matching the question's topic."""
    text = re.sub(r"[^a-z0-9\s]", " ", question.lower())
    text = " ".join(text.split())

    # Programming language questions
    if any(term in text for term in [
        "programming language",
        "programming languages",
        "coding language",
        "coding languages",
    ]):
        return {
            "$and": [
                {"type": "skills"},
                {"category": "programming"},
            ]
        }

    # Development workflow questions
    if any(term in text for term in [
        "workflow",
        "development process",
        "development approach",
        "how do you develop",
        "how does aditya develop",
    ]):
        return {"type": "workflow"}

    # Project questions
    project_names = [
        "car rental",
        "security log analyzer",
        "accessible career",
        "opportunity portal",
        "developer portfolio",
    ]

    if any(name in text for name in project_names) or "project" in text:
        return {"type": "project"}

    # General skills and technology questions
    if any(term in text for term in [
        "skills",
        "skill",
        "technologies",
        "technology",
        "frameworks",
        "tools",
        "database",
        "databases",
    ]):
        return {"type": "skills"}

    # Profile questions
    if any(term in text for term in [
        "introduction",
        "education",
        "degree",
        "graduation",
        "background",
        "about aditya",
        "who is aditya",
    ]):
        return {"type": "profile"}

    # Unrestricted semantic search for other questions
    return None


def retrieve_context(
    question: str,
    top_k: int = 4,
) -> list[dict]:
    """Retrieve relevant portfolio records using Gemini embeddings."""
    if not question or not question.strip() or top_k < 1:
        return []

    collection = ingest.collection

    total_records = collection.count()

    if total_records == 0:
        return []

    # Embed the question using the same model as document ingestion.
    query_embedding = ingest.get_embeddings(
        [question],
        task_type="RETRIEVAL_QUERY",
    )[0]

    metadata_filter = get_retrieval_filter(question)

    query_options = {
        "query_embeddings": [query_embedding],
        "n_results": min(top_k, total_records),
        "include": ["documents", "metadatas", "distances"],
    }

    if metadata_filter is not None:
        query_options["where"] = metadata_filter

    results = collection.query(**query_options)

    documents = results.get("documents", [[]])[0]
    metadatas = results.get("metadatas", [[]])[0]
    distances = results.get("distances", [[]])[0]

    return [
        {
            "text": document,
            "metadata": metadata,
            "distance": distance,
        }
        for document, metadata, distance in zip(
            documents,
            metadatas,
            distances,
        )
    ]


if __name__ == "__main__":
    question = input("Ask about Aditya's portfolio: ")
    results = retrieve_context(question)

    if not results:
        print(
            "No portfolio records found. "
            "Run the ingestion module first."
        )
    else:
        for index, result in enumerate(results, start=1):
            print(f"\n--- Result {index} ---")
            print(result["text"])
            print(
                "Source:",
                result["metadata"].get("source", "unknown"),
            )
            print("Distance:", round(result["distance"], 4))
