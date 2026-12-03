
import logging

from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.orm import Session

from app.database.connection import SessionLocal
from app.database.student import Student

from app.services.security import hash_password, verify_password
from app.services.token import create_access_token
from app.api.dependencies import get_current_student


from app.utils.email_otp import (
    EmailDeliveryError,
    generate_otp,
    send_otp_email,
)


logger = logging.getLogger(__name__)

router = APIRouter(prefix="/auth", tags=["Authentication"])


# --------------------------------
# DATABASE CONNECTION
# --------------------------------

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# --------------------------------
# REQUEST MODELS
# --------------------------------

class StudentRegister(BaseModel):
    full_name: str
    email: EmailStr
    password: str = Field(min_length=8)


class StudentLogin(BaseModel):
    email: EmailStr
    password: str


class OTPVerify(BaseModel):
    email: EmailStr
    otp: str = Field(
        min_length=6,
        max_length=6,
        pattern=r"^\d{6}$"
    )


class OTPResend(BaseModel):
    email: EmailStr


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    email: EmailStr
    otp: str = Field(
        min_length=6,
        max_length=6,
        pattern=r"^\d{6}$"
    )
    new_password: str = Field(min_length=8)


# --------------------------------
# OTP TIME HELPERS
# --------------------------------

def get_utc_now():
    return datetime.utcnow()


def get_expiry_time(minutes=5):
    return get_utc_now() + timedelta(minutes=minutes)


def is_otp_expired(expiry):
    if expiry is None:
        return True

    expiry = expiry.replace(tzinfo=None)

    return get_utc_now() > expiry


# --------------------------------
# STUDENT REGISTRATION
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
                detail="Email already registered. Please login."
            )

        otp = generate_otp()
        expiry = get_expiry_time(5)

        if existing_student:
            existing_student.full_name = student.full_name
            existing_student.hashed_password = hash_password(
                student.password
            )
            existing_student.otp = otp
            existing_student.otp_expiry = expiry

            db.flush()

            send_otp_email(
                student.email,
                otp,
                expiry_minutes=5
            )

            db.commit()

            return {
                "message": "New OTP sent to your email.",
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

        send_otp_email(
            student.email,
            otp,
            expiry_minutes=5
        )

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

    except EmailDeliveryError as error:
        db.rollback()
        logger.warning("Student registration email delivery failed: %s", error)
        raise HTTPException(
            status_code=503,
            detail=str(error)
        ) from error

    except Exception:
        db.rollback()

        logger.exception("STUDENT REGISTRATION FAILED")

        raise HTTPException(
            status_code=500,
            detail="Registration failed. Please check backend logs."
        )


# --------------------------------
# RESEND OTP
# --------------------------------

@router.post("/resend-otp")
def resend_otp(
    request: OTPResend,
    db: Session = Depends(get_db)
):
    student = db.query(Student).filter(
        Student.email == request.email
    ).first()

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found. Please register first."
        )

    if student.email_verified:
        raise HTTPException(
            status_code=400,
            detail="Email is already verified. Please login."
        )

    otp = generate_otp()

    student.otp = otp
    student.otp_expiry = get_expiry_time(5)

    try:
        db.flush()

        send_otp_email(
            request.email,
            otp,
            expiry_minutes=5
        )

        db.commit()

        return {
            "message": "A new OTP was sent. It expires in 5 minutes."
        }

    except EmailDeliveryError as error:
        db.rollback()
        logger.warning("Resending registration OTP failed: %s", error)
        raise HTTPException(
            status_code=503,
            detail=str(error)
        ) from error

    except Exception:
        db.rollback()

        logger.exception("RESENDING REGISTRATION OTP FAILED")

        raise HTTPException(
            status_code=500,
            detail="Unable to send OTP. Please try again."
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
            detail="Student not found. Please register first."
        )

    if student.email_verified:
        return {
            "message": "Email already verified."
        }

    if not student.otp or not student.otp_expiry:
        raise HTTPException(
            status_code=400,
            detail="No active OTP. Please request a new OTP."
        )

    if is_otp_expired(student.otp_expiry):
        raise HTTPException(
            status_code=400,
            detail="OTP expired. Please request a new OTP."
        )

    if student.otp.strip() != data.otp.strip():
        raise HTTPException(
            status_code=400,
            detail="Invalid OTP. Please check your latest email."
        )

    try:
        student.email_verified = True
        student.otp = None
        student.otp_expiry = None

        db.commit()

        return {
            "message": "Email verified successfully. You can now login."
        }

    except Exception:
        db.rollback()

        logger.exception("OTP VERIFICATION FAILED")

        raise HTTPException(
            status_code=500,
            detail="OTP verification failed. Please try again."
        )


# --------------------------------
# STUDENT LOGIN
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
            detail="Invalid email or password."
        )

    if not verify_password(
        student.password,
        existing_student.hashed_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password."
        )

    if not existing_student.email_verified:
        raise HTTPException(
            status_code=403,
            detail="Please verify your email using OTP before login."
        )

    access_token = create_access_token(
        data={
            "sub": existing_student.email
        }
    )

    return {
        "message": "Login successful.",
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
        "message": "Authenticated student profile."
    }


# --------------------------------
# FORGOT PASSWORD
# --------------------------------

@router.post("/forgot-password")
def forgot_password(
    request: ForgotPasswordRequest,
    db: Session = Depends(get_db)
):
    student = db.query(Student).filter(
        Student.email == request.email
    ).first()

    if not student or not student.email_verified:
        return {
            "message": "If the account is eligible, a reset OTP will be sent."
        }

    

    otp = generate_otp()

    student.otp = otp
    student.otp_expiry = get_expiry_time(5)

    try:
        db.flush()

        send_otp_email(
            request.email,
            otp,
            expiry_minutes=5,
            purpose="password_reset"
        )

        db.commit()

    except EmailDeliveryError as error:
        db.rollback()
        logger.warning("Password reset email delivery failed: %s", error)
        raise HTTPException(
            status_code=503,
            detail=str(error)
        ) from error

    except Exception:
        db.rollback()

        logger.exception("FORGOT PASSWORD FAILED")

        raise HTTPException(
            status_code=500,
            detail="Unable to send password reset OTP."
        )

    return {
        "message": "If the account is eligible, a reset OTP will be sent."
    }


# --------------------------------
# RESET PASSWORD
# --------------------------------

@router.post("/reset-password")
def reset_password(
    request: ResetPasswordRequest,
    db: Session = Depends(get_db)
):
    student = db.query(Student).filter(
        Student.email == request.email
    ).first()

    if not student or not student.email_verified:
        raise HTTPException(
            status_code=400,
            detail="Invalid reset request."
        )

    if not student.otp or not student.otp_expiry:
        raise HTTPException(
            status_code=400,
            detail="Request a new OTP."
        )

    if is_otp_expired(student.otp_expiry):
        raise HTTPException(
            status_code=400,
            detail="OTP expired."
        )

    if student.otp.strip() != request.otp.strip():
        raise HTTPException(
            status_code=400,
            detail="Invalid OTP."
        )

    try:
        student.hashed_password = hash_password(
            request.new_password
        )

        student.otp = None
        student.otp_expiry = None

        db.commit()

        return {
            "message": "Password reset successful. Please login."
        }

    except Exception:
        db.rollback()

        logger.exception("PASSWORD RESET FAILED")

        raise HTTPException(
            status_code=500,
            detail="Password reset failed."
        )
