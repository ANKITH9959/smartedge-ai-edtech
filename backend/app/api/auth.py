from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr

from app.database.connection import SessionLocal
from app.database.student import Student
from app.services.security import hash_password, verify_password
from app.services.token import create_access_token
from app.api.dependencies import get_current_student
router = APIRouter(prefix="/auth", tags=["Authentication"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class StudentRegister(BaseModel):
    full_name: str
    email: EmailStr
    password: str


class StudentLogin(BaseModel):
    email: EmailStr
    password: str


# Student Registration
@router.post("/register")
def register_student(
    student: StudentRegister,
    db: Session = Depends(get_db)
):
    existing_student = db.query(Student).filter(
        Student.email == student.email
    ).first()

    if existing_student:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    new_student = Student(
        full_name=student.full_name,
        email=student.email,
        hashed_password=hash_password(student.password)
    )

    db.add(new_student)
    db.commit()
    db.refresh(new_student)

    return {
        "message": "Student registered successfully",
        "student_id": new_student.id,
        "email": new_student.email
    }


# Student Login with JWT
@router.post("/login")
def login_student(
    student: StudentLogin,
    db: Session = Depends(get_db)
):
    existing_student = db.query(Student).filter(
        Student.email == student.email
    ).first()

    if not existing_student:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not verify_password(
        student.password,
        existing_student.hashed_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    access_token = create_access_token(
        data={"sub": existing_student.email}
    )

    return {
        "message": "Login successful",
        "access_token": access_token,
        "token_type": "bearer"
    }
@router.get("/me")
def get_my_profile(
    current_student: Student = Depends(get_current_student)
):
    return {
        "student_id": current_student.id,
        "full_name": current_student.full_name,
        "email": current_student.email,
        "message": "Authenticated student profile"
    }