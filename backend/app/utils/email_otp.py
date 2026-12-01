
import os
import secrets
import logging
import json
import urllib.request
import urllib.error

logger = logging.getLogger(__name__)


class EmailDeliveryError(Exception):
    pass


def generate_otp():
    return str(secrets.randbelow(900000) + 100000)


def send_otp_email(email, otp, expiry_minutes=5, purpose="verification"):

    api_key = os.getenv("BREVO_API_KEY")
    sender_email = os.getenv("BREVO_SENDER_EMAIL") or os.getenv("SMTP_EMAIL")

    if not api_key:
        raise EmailDeliveryError("Brevo API key is missing.")

    if not sender_email:
        raise EmailDeliveryError("Brevo sender email is missing.")

    if purpose == "password_reset":
        subject = "SmartEdge AI - Password Reset OTP"
        heading = "Password Reset Request"
        description = "Your password reset OTP is:"
        footer = (
            "If you did not request a password reset, "
            "please ignore this email."
        )
    else:
        subject = "SmartEdge AI - Email Verification OTP"
        heading = "Welcome to SmartEdge AI!"
        description = "Your email verification OTP is:"
        footer = "Please complete your email verification using this OTP."

    text_content = f"""
{heading}

{description}

{otp}

This OTP expires in {expiry_minutes} minutes.

{footer}

Please do not share your OTP with anyone.

Regards,
SmartEdge AI Team
"""

    html_content = f"""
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
    """

    payload = {
        "sender": {
            "name": "SmartEdge AI",
            "email": sender_email
        },
        "to": [
            {
                "email": email
            }
        ],
        "subject": subject,
        "textContent": text_content,
        "htmlContent": html_content
    }

    request = urllib.request.Request(
        "https://api.brevo.com/v3/smtp/email",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "accept": "application/json",
            "api-key": api_key,
            "content-type": "application/json"
        },
        method="POST"
    )

    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            result = response.read().decode("utf-8")

            logger.info(
                "Brevo OTP email accepted for delivery to %s",
                email
            )

            return True

    except urllib.error.HTTPError as error:
        error_body = error.read().decode("utf-8", errors="replace")

        logger.error(
            "Brevo API rejected email. HTTP status: %s, Response: %s",
            error.code,
            error_body
        )

        raise EmailDeliveryError(
            "Brevo could not send the OTP email. Check sender verification "
            "and API permissions."
        ) from error

    except Exception as error:
        logger.exception("Brevo email delivery failed")

        raise EmailDeliveryError(
            "Unable to send OTP email through Brevo."
        ) from error
