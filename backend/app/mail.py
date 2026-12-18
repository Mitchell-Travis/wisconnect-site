"""Transactional mail through local capture, TLS SMTP or Resend over HTTPS."""
import hashlib
import http.client
import json
import logging
import os
import smtplib
import ssl
from email.utils import parseaddr

from .preview_config import HOSTED, ORIGIN


def mail_mode():
    return os.getenv('WISCONNECT_MAIL_MODE', 'local')


def validate_mail_config():
    if mail_mode() not in {'smtp', 'resend'}:
        raise ValueError('Hosted services require smtp or resend mail mode.')
    sender = os.getenv('WISCONNECT_MAIL_FROM', '')
    if '\r' in sender or '\n' in sender or '@' not in parseaddr(sender)[1]:
        raise ValueError('Configure a verified WISCONNECT_MAIL_FROM address.')
    if mail_mode() == 'resend':
        # The Resend SMTP password is a sending API key. Never reuse another
        # provider's password or follow redirects with this credential.
        if (os.getenv('WISCONNECT_SMTP_HOST') != 'smtp.resend.com'
                or not os.getenv('WISCONNECT_SMTP_PASSWORD', '').startswith('re_')):
            raise ValueError('Configure a Resend sending key.')
        restricted = os.getenv('WISCONNECT_MAIL_TEST_RECIPIENT', '').strip()
        if ORIGIN != 'https://wisconnect.coop' and not restricted:
            raise ValueError('A test inbox is required on preview sites.')
        if restricted and ('@' not in restricted or ORIGIN == 'https://wisconnect.coop'):
            raise ValueError('Check the preview inbox and public origin.')
        return
    for name in ('HOST', 'USER', 'PASSWORD'):
        if not os.getenv('WISCONNECT_SMTP_' + name):
            raise ValueError('Missing SMTP configuration: ' + name)
    if os.getenv('WISCONNECT_SMTP_SECURITY', 'ssl') not in {'ssl', 'starttls'}:
        raise ValueError('SMTP requires certificate-verified TLS.')
    if not 1 <= int(os.getenv('WISCONNECT_SMTP_PORT', '465')) <= 65535:
        raise ValueError('Invalid SMTP port.')


def send_resend(message):
    recipient = str(message['To'])
    allowed = os.getenv('WISCONNECT_MAIL_TEST_RECIPIENT', '').strip().lower()
    if allowed and recipient.lower() != allowed:
        raise ValueError('Delivery to this test address is disabled.')
    body = {
        'from': str(message['From']), 'to': [recipient],
        'subject': ('[Staging] ' if allowed else '') + str(message['Subject']),
        'text': message.get_body(preferencelist=('plain',)).get_content(),
    }
    html = message.get_body(preferencelist=('html',))
    if html:
        body['html'] = html.get_content()
    if message['Reply-To']:
        body['reply_to'] = str(message['Reply-To'])
    payload = json.dumps(body, sort_keys=True).encode()
    connection = http.client.HTTPSConnection('api.resend.com', timeout=8, context=ssl.create_default_context())
    try:
        connection.request('POST', '/emails', payload, headers={
            'Authorization': 'Bearer ' + os.environ['WISCONNECT_SMTP_PASSWORD'],
            'Content-Type': 'application/json', 'User-Agent': 'WisConnect/1.0',
            'Idempotency-Key': hashlib.sha256(payload).hexdigest(),
        })
        response = connection.getresponse()
        if response.status not in (200, 201):
            logging.getLogger(__name__).warning('Mail provider returned HTTP %s.', response.status)
            raise OSError('Email service did not accept this message.')
        receipt = json.loads(response.read(4096))
        if not isinstance(receipt, dict) or not receipt.get('id'):
            raise OSError('No email receipt returned.')
    except http.client.HTTPException:
        raise OSError('Email connection failed.') from None
    finally:
        connection.close()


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
    if mail_mode() == 'resend':
        return send_resend(message)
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
