import json
import os
import re
import time
from typing import Literal

from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

from app.data.portfolio import PROFILE, SKILLS, PROJECTS
from app.rag.retrieve import retrieve_context


router = APIRouter(prefix="/api", tags=["AI Assistant"])

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash")

GEMINI_CLIENT = (
    genai.Client(api_key=GEMINI_API_KEY)
    if GEMINI_API_KEY
    else None
)

print("Gemini model:", repr(GEMINI_MODEL))


# --------------------------------------------------
# REQUEST AND RESPONSE MODELS
# --------------------------------------------------

class HistoryMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=2000)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=1000)
    history: list[HistoryMessage] = Field(
        default_factory=list,
        max_length=10,
    )


class ChatResponse(BaseModel):
    answer: str


# --------------------------------------------------
# TEXT NORMALIZATION
# --------------------------------------------------

def normalize_text(message: str) -> str:
    """Normalize text for reliable keyword matching."""

    text = re.sub(r"[^a-z0-9\s]", " ", message.lower())
    return " ".join(text.split())


# --------------------------------------------------
# PROJECT LIST
# --------------------------------------------------

def get_project_list_answer() -> str:
    """Build the project list from verified portfolio data."""

    lines = [
        "Here are the projects listed in Aditya's portfolio:"
    ]

    for index, project in enumerate(PROJECTS, start=1):
        technologies = ", ".join(
            project.get("technologies", [])
        )

        lines.extend([
            f"{index}. **{project.get('name', 'Unnamed project')}**",
            f"   - Description: {project.get('description', 'Not specified')}",
            f"   - Technologies: {technologies or 'Not specified'}",
            f"   - Status: {project.get('status', 'Not specified')}",
        ])

    return "\n\n".join(lines)


def is_project_list_question(message: str) -> bool:
    """Identify questions asking for all portfolio projects."""

    text = normalize_text(message)

    patterns = [
        r"\b(list|show|display|name)\b.*\bprojects\b",
        r"\b(all|every)\s+projects\b",
        r"\bwhat projects\b",
        r"\bwhich projects\b",
        r"\bprojects (have|has|are|does)\b",
    ]

    return any(
        re.search(pattern, text)
        for pattern in patterns
    )


# --------------------------------------------------
# PROJECT DETECTION AND FOLLOW-UP CONTEXT
# --------------------------------------------------

PROJECT_ALIASES = {
    "security-log-analyzer": [
        "security log analyzer",
    ],
    "car-rental-management": [
        "car rental",
        "car rental project",
    ],
    "accessible-opportunity-portal": [
        "accessible career portal",
        "opportunity portal",
    ],
    "ai-developer-portfolio": [
        "ai portfolio",
        "developer portfolio",
    ],
}


def find_project_in_message(message: str) -> dict | None:
    """Find a project explicitly mentioned in a message."""

    text = normalize_text(message)

    for project in PROJECTS:
        project_name = normalize_text(
            project.get("name", "")
        )

        aliases = PROJECT_ALIASES.get(
            project.get("id"),
            [],
        )

        if project_name and project_name in text:
            return project

        if any(
            normalize_text(alias) in text
            for alias in aliases
        ):
            return project

    return None



def is_project_follow_up(message: str) -> bool:
    """Identify questions referring to a previously discussed project."""

    text = normalize_text(message)

    reference_terms = [
        "it",
        "its",
        "this",
        "that",
        "they",
        "them",
        "their",
        "these",
        "those",
        "the project",
        "that project",
        "this project",
    ]

    return any(
        re.search(
            rf"\b{re.escape(term)}\b",
            text,
        )
        for term in reference_terms
    )




def resolve_project_context(
    message: str,
    history: list[HistoryMessage],
) -> str:
    """Resolve project references without hijacking general technical questions."""

    # A project explicitly named in the current question
    # always takes priority.
    current_project = find_project_in_message(message)

    if current_project:
        return message

    # General technical questions should not inherit old project context.
    if is_general_technical_question(message):
        return message

    # Only resolve genuine project follow-up questions.
    if not is_project_follow_up(message):
        return message

    # Find the most recently mentioned project in user messages.
    for item in reversed(history):
        if item.role != "user":
            continue

        previous_project = find_project_in_message(
            item.content
        )

        if previous_project:
            project_name = previous_project.get("name")
            return f"{project_name}: {message}"

    return message



# --------------------------------------------------
# VERIFIED PROJECT ANSWERS
# --------------------------------------------------

def get_verified_project_answer(
    message: str,
) -> str | None:
    """Answer project questions using verified portfolio data."""

    text = normalize_text(message)

    project = find_project_in_message(message)

    if project is None:
        return None

    asks_technology = any(term in text for term in [
        "technologies",
        "technology",
        "tech stack",
        "tech stacks",
        "which tools",
        "what tools",
        "programming language",
        "languages",
        "frameworks",
        "what does it use",
        "what is it built with",
    ])

    asks_features = any(term in text for term in [
        "features",
        "feature",
        "functionality",
        "functionalities",
        "capabilities",
    ])

    asks_purpose = any(term in text for term in [
        "purpose",
        "what does",
        "what is",
        "tell me about",
        "describe",
        "explain",
        "what problem",
        "problem solve",
        "why was",
        "what is it for",
    ])

    asks_github = any(term in text for term in [
        "github",
        "repository",
        "source code",
        "repo",
    ])

    # If no specific category is requested,
    # provide a project overview.
    if not any([
        asks_technology,
        asks_features,
        asks_purpose,
        asks_github,
    ]):
        asks_purpose = True
        asks_technology = True
        asks_features = True

    answer = [
        f"**{project.get('name', 'Project')}**"
    ]

    if asks_purpose:
        description = project.get("description")

        if description:
            answer.append(
                f"\n**Description:** {description}"
            )

    if asks_technology:
        technologies = project.get("technologies", [])

        if technologies:
            answer.append(
                "\n**Technologies:** "
                + ", ".join(technologies)
            )
        else:
            answer.append(
                "\n**Technologies:** Not documented "
                "in Aditya's portfolio yet."
            )

    if asks_features:
        features = project.get("features", [])

        if features:
            answer.append(
                "\n**Features:**\n"
                + "\n".join(
                    f"- {feature}"
                    for feature in features
                )
            )
        else:
            answer.append(
                "\n**Features:** Specific features are not "
                "documented in Aditya's portfolio yet."
            )

    if asks_github:
        github = project.get("github")

        if github:
            answer.append(
                f"\n**GitHub:** {github}"
            )
        else:
            answer.append(
                "\n**GitHub:** Repository link is not available."
            )

    return "\n".join(answer)


# --------------------------------------------------
# VERIFIED PROFILE ANSWERS
# --------------------------------------------------

def get_verified_profile_answer(
    message: str,
) -> str | None:
    """Answer verified profile, education, skills and contact questions."""

    text = normalize_text(message)

    # 1. GitHub profile
    if (
        "github" in text
        and not any(term in text for term in [
            "project",
            "repository",
            "repo",
            "source code",
            "car rental",
            "security log analyzer",
            "opportunity portal",
            "developer portfolio",
        ])
    ):
        github = PROFILE.get("links", {}).get("github")

        if github:
            return f"Aditya's GitHub profile: {github}"

        return (
            "Aditya's GitHub profile link is not available yet."
        )

    # 2. LinkedIn profile
    if "linkedin" in text:
        linkedin = PROFILE.get("links", {}).get("linkedin")

        if linkedin:
            return f"Aditya's LinkedIn profile: {linkedin}"

        return (
            "Aditya's LinkedIn profile link is not available yet."
        )

    # 3. Email and contact
    if any(term in text for term in [
        "email",
        "contact",
        "reach aditya",
        "contact information",
    ]):
        email = PROFILE.get("links", {}).get("email")

        if email:
            return f"You can contact Aditya at {email}."

        return "Aditya's email address is not available yet."

    # 4. Profile introduction
    if any(term in text for term in [
        "who is aditya",
        "tell me about aditya",
        "about aditya",
        "introduce aditya",
    ]):
        return (
            f"{PROFILE['name']} is an {PROFILE['title']} "
            f"based in {PROFILE['location']}. "
            f"{PROFILE['introduction']}"
        )

    # 5. Education
    if any(term in text for term in [
        "education",
        "qualification",
        "degree",
        "graduation",
        "college",
    ]):
        education = PROFILE.get("education", {})

        return (
            f"Aditya completed "
            f"{education.get('degree', 'B.Tech in Computer Science')} "
            f"in {education.get('graduation_year', '2026')}."
        )

    # 6. Complete skills list
    if any(term in text for term in [
        "skills",
        "technical skills",
        "tech stack",
        "technologies known",
        "what can aditya do",
    ]):
        return (
            "Aditya's technical skills include:\n\n"
            + "\n\n".join(
                f"**{category.replace('_', ' ').title()}:** "
                + ", ".join(values)
                for category, values in SKILLS.items()
            )
        )

    # 7. Specific skill questions
    asks_skill = any(term in text for term in [
        "does aditya know",
        "does he know",
        "is aditya familiar with",
        "is he familiar with",
        "is aditya skilled in",
        "is he skilled in",
        "does aditya have experience with",
        "is aditya proficient in",
        "is he proficient in",
    ])

    if asks_skill:
        known_skills = [
            skill
            for values in SKILLS.values()
            for skill in values
        ]

        for skill in known_skills:
            pattern = (
                rf"\b{re.escape(skill.lower())}\b"
            )

            if re.search(pattern, text):
                return (
                    f"Yes. {skill} is listed among Aditya's "
                    "technical skills in his portfolio."
                )

        return (
            "I don't have verified information confirming "
            "that skill in Aditya's portfolio."
        )

    return None


# --------------------------------------------------
# GENERAL TECHNICAL QUESTION DETECTION
# --------------------------------------------------

def is_general_technical_question(
    message: str,
) -> bool:
    """Identify general programming and computer-science questions."""

    text = message.lower()

    technical_terms = [
        "python",
        "javascript",
        "java",
        "c++",
        "react",
        "node.js",
        "fastapi",
        "mongodb",
        "sql",
        "rag",
        "retrieval augmented generation",
        "generative ai",
        "gen ai",
        "llm",
        "large language model",
        "transformer",
        "embedding",
        "vector database",
        "chromadb",
        "machine learning",
        "deep learning",
        "neural network",
        "artificial intelligence",
        "algorithm",
        "data structure",
        "api",
        "programming",
        "coding",
        "prompt engineering",
        "fine tuning",
        "inference",
        "token",
        "ai agent",
        "software development",
        "recursion",
        "database",
        "operating system",
        "computer network",
        "cloud computing",
        "oop",
        "object oriented programming",
        "class",
        "object",
        "decorator",
        "exception handling",
        "array",
        "list",
        "tuple",
        "dictionary",
        "stack",
        "queue",
        "sorting",
        "searching",
        "inheritance",
        "polymorphism",
        "encapsulation",
        "abstraction",
        "html",
        "css",
        "git",
        "github",
        "debugging",
        "testing",
        "web development",
    ]

    return any(
        re.search(
            rf"(?<![a-z0-9]){re.escape(term)}(?![a-z0-9])",
            text,
        )
        for term in technical_terms
    )


# --------------------------------------------------
# CHAT ENDPOINT
# --------------------------------------------------

@router.post(
    "/chat",
    response_model=ChatResponse,
)
async def chat(request: ChatRequest):

    message = request.message.strip()

    # 1. Exact project listing
    if is_project_list_question(message):
        return ChatResponse(
            answer=get_project_list_answer()
        )

    # 2. Resolve project references from conversation history.
    contextual_message = resolve_project_context(
        message,
        request.history,
    )

    # 3. Verified project answers.
    # Run this before profile answers so a project question
    # containing "tech stack" isn't mistaken for a profile skills question.
    verified_answer = get_verified_project_answer(
        contextual_message
    )

    if verified_answer:
        return ChatResponse(
            answer=verified_answer
        )

    # 4. Verified profile answers.
    profile_answer = get_verified_profile_answer(
        message
    )

    if profile_answer:
        return ChatResponse(
            answer=profile_answer
        )

    # 5. Decide whether this is a general technical question.
    is_general = is_general_technical_question(message)

    if is_general:

        system_prompt = """
You are JARVIS, the AI assistant on Aditya Singh's developer portfolio.

Answer general programming, computer science, software development,
and artificial intelligence questions clearly and accurately.

Rules:
1. Explain concepts in beginner-friendly language.
2. Use examples when they help understanding.
3. Do not invent facts about Aditya or his projects.
4. If asked about Aditya's personal details or portfolio,
   use only verified portfolio information.
5. Keep answers helpful and reasonably concise.
"""

    else:

        # 6. Portfolio questions use RAG.
        try:
            retrieved_records = retrieve_context(
                contextual_message,
                top_k=4,
            )

        except Exception as exc:
            print(f"RAG retrieval error: {exc}")

            raise HTTPException(
                status_code=503,
                detail=(
                    "Portfolio search failed. Check the "
                    "embedding service and ChromaDB."
                ),
            ) from exc

        retrieved_context = "\n\n".join(
            record["text"]
            for record in retrieved_records
        )

        portfolio_context = {
            "profile": PROFILE,
            "skills": SKILLS,
            "projects": PROJECTS,
        }

        system_prompt = f"""
You are the AI assistant on Aditya Singh's developer portfolio.

Answer questions using verified portfolio data and retrieved context.

STRICT RULES:

1. Never invent projects, skills, technologies, features,
   achievements, employers, metrics, or project outcomes.

2. Use exact project names from the portfolio data.

3. Describe only information explicitly stated
   in the verified data.

4. Conversation history can resolve references such as
   "it" or "this", but conversation history is not
   verified evidence by itself.

5. If the available information does not answer
   the question, say:
   "I don't have that information in Aditya's portfolio yet."

6. Keep answers concise and professional.

7. Never mix information from different projects.

8. Do not assume that a project has features
   that are not explicitly documented.

Verified portfolio data:

{json.dumps(portfolio_context, ensure_ascii=False)}

Relevant retrieved context:

{retrieved_context if retrieved_context else "No relevant records were retrieved."}
"""

    # 7. Check Gemini configuration.
    if GEMINI_CLIENT is None:
        raise HTTPException(
            status_code=503,
            detail="Gemini API key is not configured.",
        )

    # 8. Convert conversation history to Gemini format.
    contents = []

    for item in request.history[-10:]:
        content = item.content.strip()

        if content:
            role = (
                "user"
                if item.role == "user"
                else "model"
            )

            contents.append(
                types.Content(
                    role=role,
                    parts=[
                        types.Part.from_text(text=content)
                    ],
                )
            )

    # Use the original question for general technical questions.
    # Use the contextualized question for portfolio questions.
    final_message = (
        message
        if is_general
        else contextual_message
    )

    contents.append(
        types.Content(
            role="user",
            parts=[
                types.Part.from_text(text=final_message)
            ],
        )
    )

    # 9. Generate Gemini response.
    try:
        start_time = time.perf_counter()

        response = await GEMINI_CLIENT.aio.models.generate_content(
            model=GEMINI_MODEL,
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=system_prompt,
                temperature=0.1,
                max_output_tokens=2048,
            ),
        )

        elapsed = time.perf_counter() - start_time

        print(
            f"JARVIS Gemini response time: {elapsed:.2f} seconds"
        )

        answer = (response.text or "").strip()

        if not answer:
            raise HTTPException(
                status_code=502,
                detail="Gemini returned an empty response.",
            )

        return ChatResponse(
            answer=answer
        )

    except HTTPException:
        raise

    except Exception as exc:
        print(
            f"Gemini API error: {type(exc).__name__}: {exc}"
        )

        raise HTTPException(
            status_code=502,
            detail=(
                "Gemini could not generate a response. "
                "Check the API configuration and try again."
            ),
        ) from exc