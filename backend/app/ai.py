
import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from google import genai

# Load environment variables
ENV_PATH = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(ENV_PATH)

# Create API router
router = APIRouter(
    prefix="/ai",
    tags=["AI Learning Assistant"]
)

# Request model
class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    course: str = "General Learning"


# AI Chat API
@router.post("/chat")
def ai_chat(request: ChatRequest):

    # Get Gemini API key
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="Gemini API key is missing."
        )

    try:
        # Initialize Gemini client
        client = genai.Client(api_key=api_key)

        # Prepare AI prompt
        prompt = f"""
You are SmartEdge AI, a friendly learning assistant.

Instructions:
1. Explain topics in simple English.
2. Give practical examples.
3. Explain step by step.
4. Use clear headings when useful.
5. Help students understand programming concepts.
6. Answer according to the selected course.
7. If the question is unclear, ask for clarification.

Course: {request.course}

Student Question:
{request.message}
"""

        # Generate Gemini response
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        # Check AI response
        answer = response.text

        if not answer or not answer.strip():
            raise HTTPException(
                status_code=502,
                detail="Gemini returned an empty response."
            )

        # Return successful response
        return {
            "success": True,
            "question": request.message,
            "course": request.course,
            "answer": answer.strip()
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Gemini API error:", repr(error))

        raise HTTPException(
            status_code=502,
            detail="Gemini request failed. Check backend logs."
        )
