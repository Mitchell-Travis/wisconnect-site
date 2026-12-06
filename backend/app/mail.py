"""Shared transactional transport; hosted startup requires certificate-verified SMTP."""
import os
import smtplib
import ssl
from email.utils import parseaddr

from .preview_config import HOSTED


def mail_mode():
    return os.getenv('WISCONNECT_MAIL_MODE', 'local')


def validate_mail_config():
    if mail_mode() != 'smtp':
        raise ValueError('Hosted services require WISCONNECT_MAIL_MODE=smtp.')
    for name in ('HOST', 'USER', 'PASSWORD'):
        if not os.getenv('WISCONNECT_SMTP_' + name):
            raise ValueError('Missing SMTP configuration: ' + name)
    sender = os.getenv('WISCONNECT_MAIL_FROM', '')
    if '\r' in sender or '\n' in sender or '@' not in parseaddr(sender)[1]:
        raise ValueError('Configure a verified WISCONNECT_MAIL_FROM address.')
    if os.getenv('WISCONNECT_SMTP_SECURITY', 'ssl') not in {'ssl', 'starttls'}:
        raise ValueError('SMTP requires certificate-verified TLS.')
    if not 1 <= int(os.getenv('WISCONNECT_SMTP_PORT', '465')) <= 65535:
        raise ValueError('Invalid SMTP port.')


def send_message(message):
    if not HOSTED and mail_mode() == 'local':
        with smtplib.SMTP('127.0.0.1', 1025, timeout=5) as smtp:
            if smtp.send_message(message):
                raise smtplib.SMTPException('Recipient refused')
        return
    validate_mail_config()
    if 'From' in message:
        message.replace_header('From', os.environ['WISCONNECT_MAIL_FROM'])
    else:
        message['From'] = os.environ['WISCONNECT_MAIL_FROM']
    security = os.getenv('WISCONNECT_SMTP_SECURITY', 'ssl')
    port = int(os.getenv('WISCONNECT_SMTP_PORT', '465'))
    context = ssl.create_default_context()
    host = os.environ['WISCONNECT_SMTP_HOST']
    client = (smtplib.SMTP_SSL(host, port, timeout=10, context=context)
              if security == 'ssl' else smtplib.SMTP(host, port, timeout=10))
    with client as smtp:
        if security == 'starttls':
            smtp.starttls(context=context)
        smtp.login(os.environ['WISCONNECT_SMTP_USER'], os.environ['WISCONNECT_SMTP_PASSWORD'])
        if smtp.send_message(message):
            raise smtplib.SMTPException('Recipient refused')
