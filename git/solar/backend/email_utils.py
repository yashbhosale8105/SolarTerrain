from fastapi_mail import FastMail, MessageSchema, ConnectionConfig
from pydantic import BaseModel, EmailStr
from typing import List
import os

class EmailSchema(BaseModel):
    email: List[EmailStr]

# Email configuration
conf = ConnectionConfig(
    MAIL_USERNAME=os.getenv("MAIL_USERNAME", "your_email@gmail.com"),
    MAIL_PASSWORD=os.getenv("MAIL_PASSWORD", "your_app_password"),
    MAIL_FROM=os.getenv("MAIL_FROM", "your_email@gmail.com"),
    MAIL_PORT=587,
    MAIL_SERVER="smtp.gmail.com",
    MAIL_STARTTLS=True,
    MAIL_SSL_TLS=False,
    USE_CREDENTIALS=True,
    VALIDATE_CERTS=True
)

fastmail = FastMail(conf)

async def send_pdf_email(email: str, pdf_bytes: bytes, subject: str = "Your Subsidy Calculation Report", body: str = "Please find attached your subsidy calculation report."):
    """Send PDF as email attachment"""
    message = MessageSchema(
        subject=subject,
        recipients=[email],
        body=body,
        attachments=[{
            "file": pdf_bytes,
            "filename": "subsidy_calculation_report.pdf",
            "content_type": "application/pdf"
        }]
    )

    await fastmail.send_message(message)

async def send_email(email: str, subject: str, body: str):
    """Send a general email without attachments"""
    message = MessageSchema(
        subject=subject,
        recipients=[email],
        body=body,
        subtype="plain"
    )

    await fastmail.send_message(message)
