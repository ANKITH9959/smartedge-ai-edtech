
import os
import secrets
import logging
import httpx

logger = logging.getLogger(__name__)


def generate_otp():
    return str(secrets.randbelow(900000) + 100000)


def send_otp_email(email, otp, expiry_minutes=5):

    api_key = os.getenv("RESEND_API_KEY")

    if not api_key:
        raise Exception("RESEND_API_KEY is missing in Render")

    sender = os.getenv(
        "RESEND_FROM_EMAIL",
        "SmartEdge AI <onboarding@resend.dev>"
    )

    payload = {
        "from": sender,
        "to": [email],
        "subject": "SmartEdge AI - Email Verification",
        "html": f"""
        <html>
        <body style="font-family: Arial, sans-serif;">
            <h2>Welcome to SmartEdge AI!</h2>
            <p>Your email verification OTP is:</p>
            <h1 style="color: #2563eb;">{otp}</h1>
            <p>This OTP expires in {expiry_minutes} minutes.</p>
            <p>Please do not share your OTP with anyone.</p>
            <br>
            <p>Regards,<br>SmartEdge AI Team</p>
        </body>
        </html>
        """
    }

    try:
        response = httpx.post(
            "https://api.resend.com/emails",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json"
            },
            json=payload,
            timeout=30
        )

        if response.status_code not in (200, 201):
            logger.error(
                "Resend API error: status=%s response=%s",
                response.status_code,
                response.text
            )
            response.raise_for_status()

        logger.info("OTP email sent successfully to %s", email)
        return True

    except Exception:
        logger.exception("Failed to send OTP email")
        raise
