from pathlib import Path
from dotenv import load_dotenv

# Load .env BEFORE importing database and API modules
ENV_PATH = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(ENV_PATH)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.auth import router as auth_router
from app.api.ai import router as ai_router
from app.database.connection import Base, engine
from app.database import student
from app.api.courses import router as courses_router
app = FastAPI(
    title="SmartEdge AI EdTech Platform",
    description="AI-powered personalized learning platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.include_router(auth_router)
app.include_router(ai_router)
app.include_router(courses_router)

@app.get("/")
def home():
    return {
        "message": "Welcome to SmartEdge AI EdTech Platform!",
        "status": "Application is running successfully"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "project": "SmartEdge"
    }
