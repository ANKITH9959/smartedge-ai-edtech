
import os
import secrets
import logging
import smtplib

from email.message import EmailMessage

logger = logging.getLogger(__name__)


class EmailDeliveryError(Exception):
    pass


def generate_otp():
    return str(secrets.randbelow(900000) + 100000)


def send_otp_email(email, otp, expiry_minutes=5, purpose="verification"):

    smtp_email = os.getenv("SMTP_EMAIL")
    smtp_password = os.getenv("SMTP_PASSWORD")
    smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))

    if not smtp_email or not smtp_password:
        raise EmailDeliveryError("Gmail SMTP credentials are missing.")

    if purpose == "password_reset":
        subject = "SmartEdge AI - Password Reset OTP"
        heading = "Password Reset Request"
        description = "Your password reset OTP is:"
        footer = "If you did not request a password reset, please ignore this email."
    else:
        subject = "SmartEdge AI - Email Verification OTP"
        heading = "Welcome to SmartEdge AI!"
        description = "Your email verification OTP is:"
        footer = "Please complete your email verification using this OTP."

    message = EmailMessage()
    message["Subject"] = subject
    message["From"] = f"SmartEdge AI <{smtp_email}>"
    message["To"] = email

    message.set_content(
        f"""
{heading}

{description}

{otp}

This OTP expires in {expiry_minutes} minutes.

{footer}

Please do not share your OTP with anyone.

Regards,
SmartEdge AI Team
        """
    )

    message.add_alternative(
        f"""
        <html>
        <body style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>{heading}</h2>
            <p>{description}</p>
            <h1 style="color: #2563eb;">{otp}</h1>
            <p>This OTP expires in {expiry_minutes} minutes.</p>
            <p>{footer}</p>
            <p>Please do not share your OTP with anyone.</p>
            <br>
            <p>Regards,<br>SmartEdge AI Team</p>
        </body>
        </html>
        """,
        subtype="html"
    )

    try:
        with smtplib.SMTP(smtp_server, smtp_port, timeout=30) as server:
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(smtp_email, smtp_password)
            server.send_message(message)

        logger.info("OTP email sent successfully to %s", email)
        return True

    except Exception as error:
        logger.exception("Gmail SMTP delivery failed")
        raise EmailDeliveryError(
            "Unable to send OTP email. Check Gmail SMTP settings."
        ) from error
