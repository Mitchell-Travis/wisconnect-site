"""Single-use email codes for existing, active workspace accounts."""
import hmac
import logging
import secrets
import smtplib
from datetime import timedelta
from email.message import EmailMessage

from fastapi import APIRouter, HTTPException, Request, Response
from pydantic import Field
from sqlalchemy import delete, select

from .auth import DB, EmailInput, Input, digest, now, profile, start_session
from .mail import send_message
from .models import AccountEvent, EmailLoginCode, User
from .preview_config import HOSTED
from .rate_limits import throttle
from .transactional import sign_in_code_email

router = APIRouter(prefix="/auth/login-code")
CODE_SECONDS = 600
RESEND_SECONDS = 60
MAX_ATTEMPTS = 5
INVALID_CODE = "This code is incorrect, expired, or already used. Check your latest email or request a new code."


class VerifyCode(Input):
    challenge: str = Field(pattern=r"^[A-Za-z0-9_-]{43}$", repr=False)
    code: str = Field(pattern=r"^[0-9]{6}$", repr=False)


def code_digest(challenge: str, code: str):
    # The high-entropy browser challenge is never stored in plaintext. Binding
    # the code to it also prevents a code from being used in another login flow.
    return digest(f"email-login:{challenge}:{code}")


@router.post("/request", status_code=202)
def request_code(data: EmailInput, request: Request, db: DB):
    throttle("email-login-request-ip:" + request.client.host, 20, 900)
    throttle("email-login-request-minute:" + digest(data.email), 1, RESEND_SECONDS)
    throttle("email-login-request-hour:" + digest(data.email), 3, 3600)
    challenge = secrets.token_urlsafe(32)
    user = db.scalar(select(User).where(User.email == data.email).with_for_update())
    if user and user.active:
        code = f"{secrets.randbelow(1_000_000):06d}"
        timestamp = now()
        db.execute(delete(EmailLoginCode).where(EmailLoginCode.user_id == user.id))
        db.add(EmailLoginCode(challenge_hash=digest(challenge), code_hash=code_digest(challenge, code),
                             user_id=user.id, attempts=0, created_at=timestamp,
                             expires_at=timestamp + timedelta(seconds=CODE_SECONDS)))
        message = EmailMessage()
        message["From"] = "WisConnect local test <accounts@wisconnect.test>"
        message["To"] = user.email
        message["Subject"] = "Your WisConnect sign-in code"
        message.set_content(("" if HOSTED else "LOCAL TEST — captured in the local inbox only.\n\n") +
                            f"Your WisConnect sign-in code is:\n\n{code}\n\n"
                            f"Requested at {timestamp:%Y-%m-%d %H:%M:%S} UTC.\n"
                            "Enter this code in the browser where you requested it. It expires in 10 minutes and works once.\n"
                            "Only your newest code will work. Never share it; WisConnect will not ask you to send it to anyone.\n"
                            "If you did not request this code, ignore this email. Your account has not been signed in.\n")
        sign_in_code_email(message, code)
        try:
            db.flush()
            send_message(message)
            db.add(AccountEvent(actor_id=None, subject_id=user.id, action="email_login_code_requested", created_at=timestamp))
            db.commit()
        except (OSError, smtplib.SMTPException, ValueError, KeyError):
            db.rollback()
            # Keep the same response for unknown/inactive accounts and delivery
            # failures; no addresses, codes or challenges are written to logs.
            logging.getLogger(__name__).warning("Sign-in code email delivery failed.")
    return {"challenge": challenge, "expires_in": CODE_SECONDS, "resend_after": RESEND_SECONDS,
            "message": "If this email has an active account, we’ll send a six-digit sign-in code."}


@router.post("/verify")
def verify_code(data: VerifyCode, request: Request, response: Response, db: DB):
    throttle("email-login-verify-ip:" + request.client.host, 60, 900)
    key = digest(data.challenge)
    throttle("email-login-verify-challenge:" + key, 10, 900)
    candidate = db.get(EmailLoginCode, key)
    if not candidate:
        raise HTTPException(400, INVALID_CODE)
    # Match account/access/reset lock order. Parallel redemptions cannot create
    # two sessions, and a deactivation cannot race past the active check.
    user = db.scalar(select(User).where(User.id == candidate.user_id).with_for_update().execution_options(populate_existing=True))
    challenge = db.scalar(select(EmailLoginCode).where(EmailLoginCode.challenge_hash == key).with_for_update().execution_options(populate_existing=True))
    if not user or not user.active or not challenge or challenge.expires_at <= now() or challenge.attempts >= MAX_ATTEMPTS:
        raise HTTPException(400, INVALID_CODE)
    if not hmac.compare_digest(challenge.code_hash, code_digest(data.challenge, data.code)):
        challenge.attempts += 1
        db.commit()  # Failed attempts must survive a rejected request.
        raise HTTPException(400, INVALID_CODE)
    db.delete(challenge)
    start_session(db, user, request, response)  # Consumes the code and creates the session atomically.
    return profile(user)
