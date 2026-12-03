
import os
import base64
import binascii
import io
import json
import re
import html
from pathlib import Path

from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from google import genai
from google.genai import types

from pypdf import PdfReader
from docx import Document
from pptx import Presentation
from openpyxl import load_workbook

from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer

ENV_PATH = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(ENV_PATH)

router = APIRouter(prefix="/ai", tags=["AI Learning Assistant"])

MAX_FILE_SIZE = 10 * 1024 * 1024
MAX_TEXT_LENGTH = 30000

ALLOWED_EXTENSIONS = {
    ".jpg", ".jpeg", ".png", ".webp",
    ".pdf", ".docx", ".pptx",
    ".xlsx", ".txt", ".csv"
}


class ChatRequest(BaseModel):
    message: str = Field(default="", max_length=4000)
    course: str = "General Learning"
    file_base64: str | None = None
    file_name: str | None = None
    file_mime_type: str | None = None


SYSTEM_PROMPT = """
You are SmartEdge AI.

GENERAL RULES:
1. Answer the user's exact question.
2. Use simple and clear English.
3. Do not start with unnecessary greetings.
4. Understand spelling mistakes and answer the intended question.
5. If the request is unclear, ask one short question.
6. Do not add unrelated information.
7. Help explain uploaded images, documents and code.

RESUME ASSISTANT RULES:
When the user uploads a resume or asks for resume-related help:

1. Read and analyze the complete uploaded resume.
2. Follow the user's exact instruction.
3. If the user asks to add a skill, update only the skills section.
4. If the user asks to add a project, update the projects section.
5. If the user asks to improve the summary, update only the summary.
6. If the user provides a job description (JD), compare it with the resume.
7. If asked to tailor the full resume to a JD, update relevant sections:
   summary, skills, projects, experience and other relevant sections.
8. Preserve the user's actual name, contact information, education,
   employers, dates and genuine experience.
9. Never invent employment, degrees, certifications, projects,
   achievements, years of experience or professional expertise.
10. Do not claim that the user has used a technology professionally
    unless the uploaded resume or user confirms it.
11. If project details are missing, ask the user for details instead
    of presenting an invented project as completed work.
12. Use relevant JD keywords naturally, without keyword stuffing.
13. Make the resume professional, readable and ATS-friendly.
14. Preserve sections that the user did not ask to change.
15. Return the complete updated resume when the user requests a
    complete resume. For a section-only request, return the updated
    section and explain what was changed.

For resume requests, return JSON with these fields:
{
  "answer": "A short explanation of the changes",
  "resume_text": "The complete updated resume or updated section",
  "create_downloads": true
}

If you need clarification or cannot safely update the resume:
{
  "answer": "Ask the user the missing question",
  "resume_text": "",
  "create_downloads": false
}

For non-resume questions, answer normally.
"""


def extract_document_text(file_bytes, extension):

    if extension in [".txt", ".csv"]:
        return file_bytes.decode("utf-8-sig", errors="replace")

    if extension == ".pdf":
        reader = PdfReader(io.BytesIO(file_bytes))
        return "\n".join(
            page.extract_text() or ""
            for page in reader.pages
        )

    if extension == ".docx":
        document = Document(io.BytesIO(file_bytes))
        paragraphs = [p.text for p in document.paragraphs]

        for table in document.tables:
            for row in table.rows:
                paragraphs.append(
                    " | ".join(cell.text for cell in row.cells)
                )

        return "\n".join(paragraphs)

    if extension == ".pptx":
        presentation = Presentation(io.BytesIO(file_bytes))
        slides_text = []

        for index, slide in enumerate(presentation.slides, start=1):
            slides_text.append(f"Slide {index}")

            for shape in slide.shapes:
                if shape.has_text_frame:
                    slides_text.append(shape.text)

                if shape.has_table:
                    for row in shape.table.rows:
                        slides_text.append(
                            " | ".join(cell.text for cell in row.cells)
                        )

        return "\n".join(slides_text)

    if extension == ".xlsx":
        workbook = load_workbook(
            io.BytesIO(file_bytes),
            read_only=True,
            data_only=True
        )

        sheets_text = []

        for sheet in workbook.worksheets:
            sheets_text.append(f"Sheet: {sheet.title}")

            for row in sheet.iter_rows(values_only=True):
                values = [
                    str(value) if value is not None else ""
                    for value in row
                ]

                if any(values):
                    sheets_text.append(" | ".join(values))

        workbook.close()
        return "\n".join(sheets_text)

    return ""


def is_resume_request(message, file_name):

    text = f"{message} {file_name or ''}".lower()

    keywords = [
        "resume", "résumé", "cv",
        "job description", "jd",
        "ats score", "ats friendly",
        "professional summary",
        "technical skills", "tailor my",
        "update my cv", "build my cv"
    ]

    return any(keyword in text for keyword in keywords)


def create_resume_files(resume_text):

    # Create Word document in memory
    word_buffer = io.BytesIO()
    document = Document()

    for line in resume_text.splitlines():
        clean_line = line.strip()

        if not clean_line:
            document.add_paragraph("")
        elif (
            len(clean_line) < 65
            and clean_line.isupper()
        ):
            document.add_heading(clean_line, level=2)
        else:
            document.add_paragraph(clean_line)

    document.save(word_buffer)
    word_buffer.seek(0)

    # Create PDF in memory
    pdf_buffer = io.BytesIO()

    pdf = SimpleDocTemplate(
        pdf_buffer,
        pagesize=A4,
        rightMargin=40,
        leftMargin=40,
        topMargin=40,
        bottomMargin=40
    )

    styles = getSampleStyleSheet()
    story = []

    for line in resume_text.splitlines():
        clean_line = line.strip()

        if not clean_line:
            story.append(Spacer(1, 6))
        else:
            safe_text = html.escape(clean_line)

            if len(clean_line) < 65 and clean_line.isupper():
                story.append(
                    Paragraph(safe_text, styles["Heading2"])
                )
            else:
                story.append(
                    Paragraph(safe_text, styles["Normal"])
                )

            story.append(Spacer(1, 4))

    pdf.build(story)
    pdf_buffer.seek(0)

    return {
        "docx": {
            "file_name": "SmartEdge_Updated_Resume.docx",
            "mime_type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "base64": base64.b64encode(word_buffer.getvalue()).decode("utf-8")
        },
        "pdf": {
            "file_name": "SmartEdge_Updated_Resume.pdf",
            "mime_type": "application/pdf",
            "base64": base64.b64encode(pdf_buffer.getvalue()).decode("utf-8")
        }
    }


@router.post("/chat")
def ai_chat(request: ChatRequest):

    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="Gemini API key is missing."
        )

    message = request.message.strip()

    if not message and not request.file_base64:
        raise HTTPException(
            status_code=400,
            detail="Enter a question or upload a file."
        )

    try:
        client = genai.Client(api_key=api_key)

        resume_mode = is_resume_request(
            message,
            request.file_name
        )

        prompt = f"""
{SYSTEM_PROMPT}

COURSE:
{request.course}

USER INSTRUCTION:
{message or "Please analyze the uploaded file."}

IMPORTANT:
Follow the user's instruction exactly.
If this is a resume task, use the uploaded resume as the source
of truth. Do not invent missing personal or professional details.
"""

        contents = [prompt]

        if request.file_base64:

            if not request.file_name:
                raise HTTPException(
                    status_code=400,
                    detail="File name is missing."
                )

            extension = Path(request.file_name).suffix.lower()

            if extension not in ALLOWED_EXTENSIONS:
                raise HTTPException(
                    status_code=400,
                    detail="This file format is not supported."
                )

            try:
                file_bytes = base64.b64decode(
                    request.file_base64,
                    validate=True
                )
            except (ValueError, binascii.Error):
                raise HTTPException(
                    status_code=400,
                    detail="Invalid file data."
                )

            if len(file_bytes) > MAX_FILE_SIZE:
                raise HTTPException(
                    status_code=413,
                    detail="File size must not exceed 10 MB."
                )

            image_mimes = {
                ".jpg": "image/jpeg",
                ".jpeg": "image/jpeg",
                ".png": "image/png",
                ".webp": "image/webp"
            }

            if extension in image_mimes:
                contents.append(
                    types.Part.from_bytes(
                        data=file_bytes,
                        mime_type=image_mimes[extension]
                    )
                )

            elif extension == ".pdf":
                pdf_text = extract_document_text(
                    file_bytes,
                    extension
                )

                if pdf_text.strip():
                    contents.append(
                        f"UPLOADED PDF CONTENT:\n{pdf_text[:MAX_TEXT_LENGTH]}"
                    )
                else:
                    contents.append(
                        types.Part.from_bytes(
                            data=file_bytes,
                            mime_type="application/pdf"
                        )
                    )

            else:
                document_text = extract_document_text(
                    file_bytes,
                    extension
                )

                if not document_text.strip():
                    raise HTTPException(
                        status_code=400,
                        detail="No readable text found in this file."
                    )

                contents.append(
                    f"""
UPLOADED FILE: {request.file_name}

FILE CONTENT:
{document_text[:MAX_TEXT_LENGTH]}
"""
                )

        if resume_mode:

            response = client.models.generate_content(
                model="gemini-3.5-flash-lite",
                contents=contents,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json"
                )
            )

            result = json.loads(response.text)

            answer = result.get("answer", "")
            resume_text = result.get("resume_text", "")
            create_downloads = result.get(
                "create_downloads",
                False
            )

            files = None

            if create_downloads and resume_text.strip():
                files = create_resume_files(resume_text)

            return {
                "success": True,
                "question": message,
                "course": request.course,
                "answer": answer,
                "resume_text": resume_text,
                "files": files
            }

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=contents
        )

        answer = response.text

        if not answer or not answer.strip():
            raise HTTPException(
                status_code=502,
                detail="Gemini returned an empty response."
            )

        return {
            "success": True,
            "question": message,
            "course": request.course,
            "answer": answer.strip(),
            "files": None
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Gemini API error:", repr(error))

        raise HTTPException(
            status_code=502,
            detail="Gemini request failed. Check the backend terminal."
        )
