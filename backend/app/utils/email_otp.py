

import os
import secrets
import smtplib
from email.message import EmailMessage
from email.utils import formataddr


def generate_otp():
    return str(secrets.randbelow(900000) + 100000)


def send_otp_email(email, otp, expiry_minutes=5):
    sender = os.getenv("SMTP_EMAIL")
    password = os.getenv("SMTP_PASSWORD")

    if not sender or not password:
        raise Exception("SMTP_EMAIL or SMTP_PASSWORD is missing in .env")

    msg = EmailMessage()
    msg["Subject"] = "SmartEdge AI - Email Verification"

    # Display application name instead of personal name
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

    with smtplib.SMTP("smtp.gmail.com", 587, timeout=20) as server:
        server.starttls()
        server.login(sender, password)
        server.send_message(msg)
