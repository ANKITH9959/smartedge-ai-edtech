import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from google import genai

ENV_PATH = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(ENV_PATH)

router = APIRouter(prefix="/ai", tags=["AI Learning Assistant"])


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    course: str = "General Learning"


@router.post("/chat")
def ai_chat(request: ChatRequest):
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="Gemini API key is missing."
        )

    try:
        client = genai.Client(api_key=api_key)

        prompt = f"""
        You are SmartEdge AI, a friendly learning assistant.
        Explain topics in simple English with examples.

        Course: {request.course}
        Student Question: {request.message}
        """

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        return {
            "success": True,
            "question": request.message,
            "answer": response.text
        }

    except Exception as error:
        print("Gemini API error:", error)
        raise HTTPException(
            status_code=502,
            detail="Gemini request failed. Check backend terminal."
        )
