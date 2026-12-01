
import os
import secrets
import smtplib
import logging
from email.message import EmailMessage
from email.utils import formataddr

logger = logging.getLogger(__name__)


def generate_otp():
    return str(secrets.randbelow(900000) + 100000)


def send_otp_email(email, otp, expiry_minutes=5):
    sender = os.getenv("SMTP_EMAIL")
    password = os.getenv("SMTP_PASSWORD")

    # Validate SMTP environment variables
    if not sender or not password:
        raise RuntimeError(
            "SMTP_EMAIL or SMTP_PASSWORD is missing in environment variables"
        )

    msg = EmailMessage()
    msg["Subject"] = "SmartEdge AI - Email Verification"
    msg["From"] = formataddr(("SmartEdge AI", sender))
    msg["To"] = email

    msg.set_content(
        f"""
Welcome to SmartEdge AI!

Your email verification OTP is: {otp}

This OTP expires in {expiry_minutes} minutes.

Do not share your OTP with anyone.

Regards,
SmartEdge AI Team
"""
    )

    try:
        with smtplib.SMTP("smtp.gmail.com", 587, timeout=30) as server:
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(sender, password)
            server.send_message(msg)

        logger.info("OTP email sent successfully to %s", email)
        return True

    except Exception:
        logger.exception("Failed to send OTP email")
        raise
