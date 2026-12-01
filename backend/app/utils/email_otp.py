
import os
import secrets
import logging
import httpx

logger = logging.getLogger(__name__)


class EmailDeliveryError(Exception):
    pass


def generate_otp():
    return str(secrets.randbelow(900000) + 100000)


def send_otp_email(email, otp, expiry_minutes=5):
    api_key = os.getenv("RESEND_API_KEY")
    if not api_key:
        raise EmailDeliveryError(
            "Email service is not configured. Set RESEND_API_KEY in the backend environment."
        )

    sender = os.getenv("RESEND_FROM_EMAIL")
    if not sender:
        sender = "SmartEdge AI <onboarding@resend.dev>"
        logger.warning(
            "RESEND_FROM_EMAIL is unset; using Resend's test sender, "
            "which can only deliver to the Resend account email."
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
        response.raise_for_status()
    except httpx.HTTPStatusError as error:
        logger.error(
            "Resend API error: status=%s response=%s",
            error.response.status_code,
            error.response.text
        )
        raise EmailDeliveryError(
            "Resend rejected the email. Check the API key and verified sender domain."
        ) from error
    except httpx.RequestError as error:
        logger.exception("Could not reach Resend")
        raise EmailDeliveryError(
            "Could not reach the email service. Please try again later."
        ) from error

    logger.info("OTP email accepted by Resend for %s", email)
    return True
