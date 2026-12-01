
import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr, Field
from datetime import datetime, timedelta

from app.database.connection import SessionLocal
from app.database.student import Student

from app.services.security import hash_password, verify_password
from app.services.token import create_access_token
from app.api.dependencies import get_current_student

from app.utils.email_otp import generate_otp, send_otp_email


logger = logging.getLogger(__name__)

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


class OTPVerify(BaseModel):
    email: EmailStr
    otp: str = Field(min_length=6, max_length=6, pattern=r"^\d{6}$")


# --------------------------------
# STUDENT REGISTRATION WITH OTP
# --------------------------------

@router.post("/register")
def register_student(
    student: StudentRegister,
    db: Session = Depends(get_db)
):
    try:
        existing_student = db.query(Student).filter(
            Student.email == student.email
        ).first()

        if existing_student and existing_student.email_verified:
            raise HTTPException(
                status_code=400,
                detail="Email already registered"
            )

        otp = generate_otp()
        expiry = datetime.utcnow() + timedelta(minutes=1)

        if existing_student:
            existing_student.otp = otp
            existing_student.otp_expiry = expiry

            db.flush()

            send_otp_email(student.email, otp)

            db.commit()

            return {
                "message": "New OTP sent to your email",
                "email": student.email
            }

        new_student = Student(
            full_name=student.full_name,
            email=student.email,
            hashed_password=hash_password(student.password),
            email_verified=False,
            otp=otp,
            otp_expiry=expiry
        )

        db.add(new_student)
        db.flush()

        send_otp_email(student.email, otp)

        db.commit()
        db.refresh(new_student)

        return {
            "message": "Registration successful. OTP sent to your email.",
            "student_id": new_student.id,
            "email": new_student.email
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()

        # Print the actual error in the backend terminal
        logger.exception("STUDENT REGISTRATION FAILED")

        raise HTTPException(
            status_code=500,
            detail="Registration failed. Check backend terminal for details."
        )


# --------------------------------
# VERIFY EMAIL OTP
# --------------------------------

@router.post("/verify-otp")
def verify_otp(
    data: OTPVerify,
    db: Session = Depends(get_db)
):
    student = db.query(Student).filter(
        Student.email == data.email
    ).first()

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    if student.email_verified:
        return {"message": "Email already verified"}

    if not student.otp or not student.otp_expiry:
        raise HTTPException(
            status_code=400,
            detail="OTP not generated. Please register again."
        )

    if datetime.utcnow() > student.otp_expiry:
        raise HTTPException(
            status_code=400,
            detail="OTP expired. Please register again."
        )

    if student.otp != data.otp:
        raise HTTPException(
            status_code=400,
            detail="Invalid OTP"
        )

    student.email_verified = True
    student.otp = None
    student.otp_expiry = None

    db.commit()

    return {
        "message": "Email verified successfully. You can now login."
    }


# --------------------------------
# STUDENT LOGIN WITH JWT
# --------------------------------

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

    if not existing_student.email_verified:
        raise HTTPException(
            status_code=403,
            detail="Please verify your email using OTP before login"
        )

    access_token = create_access_token(
        data={"sub": existing_student.email}
    )

    return {
        "message": "Login successful",
        "access_token": access_token,
        "token_type": "bearer"
    }


# --------------------------------
# GET STUDENT PROFILE
# --------------------------------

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
