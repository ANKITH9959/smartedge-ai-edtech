from pathlib import Path
from dotenv import load_dotenv
from sqlalchemy import inspect, text

# Load .env
ENV_PATH = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(ENV_PATH)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.auth import router as auth_router
from app.api.ai import router as ai_router
from app.api.courses import router as courses_router
from app.database.connection import Base, engine
from app.database import student

app = FastAPI(
    title="SmartEdge AI EdTech Platform",
    description="AI-powered personalized learning platform",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://smartedge-ai-edtech.vercel.app",
        "https://smartedge-ai-edtech-cru34rzmo-ankithbairapaka-5048.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

# create_all() does not add columns to tables that already exist.
with engine.begin() as connection:
    student_columns = {
        column["name"] for column in inspect(connection).get_columns("students")
    }

    student_migrations = {
        "email_verified": (
            "ALTER TABLE students "
            "ADD COLUMN email_verified BOOLEAN NOT NULL DEFAULT FALSE"
        ),
        "otp": "ALTER TABLE students ADD COLUMN otp VARCHAR(6)",
        "otp_expiry": "ALTER TABLE students ADD COLUMN otp_expiry TIMESTAMP",
    }

    for column_name, statement in student_migrations.items():
        if column_name not in student_columns:
            connection.execute(text(statement))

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
