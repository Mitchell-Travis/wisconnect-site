"""Branded HTML alternative for hosted transactional mail. Always retain plain text."""
from html import escape

from .preview_config import ORIGIN


def action_email(message, *, heading, intro, action, path, note, unsubscribe=None):
    url = escape(ORIGIN + path, quote=True)
    logo = escape(ORIGIN + "/assets/wisconnect-footer-icon-192.png", quote=True)
    footer = escape(note)
    if unsubscribe:
        href = escape(ORIGIN + "/newsletter/#unsubscribe=" + unsubscribe, quote=True)
        footer += f' <a style="color:#4b2e83" href="{href}">Unsubscribe</a>'
    message.add_alternative(f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(heading)}</title></head>
<body style="margin:0;background:#f4f0f7">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f4f0f7">
<tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#ffffff"
 style="max-width:540px;border-radius:20px;color:#2a1b3d;font:16px/1.55 Arial,sans-serif">
<tr><td style="padding:26px 26px 0">
<img src="{logo}" alt="" width="48" height="48" style="vertical-align:middle">
<span style="font:bold 25px Georgia,serif;letter-spacing:-1px;vertical-align:middle">WisConnect</span>
<div style="border-top:2px solid #d4af7c;margin:22px 0"></div>
<h1 style="margin:0;font:normal 34px/1.14 Georgia,serif;letter-spacing:-1px">{escape(heading)}</h1>
<p style="margin:18px 0 24px">{escape(intro)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td bgcolor="#4b2e83" align="center" style="border-radius:28px;mso-padding-alt:15px">
<a href="{url}" style="display:block;font-weight:bold;color:white;text-decoration:none;padding:15px">{escape(action)}</a>
</td></tr></table>
</td></tr>
<tr><td style="padding:22px 26px 26px;color:#615569;font:14px/1.5 Arial,sans-serif">{footer}</td></tr>
</table></td></tr></table></body></html>""", subtype="html")


def sign_in_code_email(message, code):
    """A copyable code, with no credentials in the subject, links or image URLs."""
    logo = escape(ORIGIN + "/assets/wisconnect-footer-icon-192.png", quote=True)
    support = escape(ORIGIN + "/contact/", quote=True)
    message.add_alternative(f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Your WisConnect sign-in code</title></head>
<body style="margin:0;background:#f4f0f7">
<div style="display:none;max-height:0;overflow:hidden">Your sign-in code expires in 10 minutes. Keep it private.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f4f0f7"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#ffffff" style="max-width:540px;border-radius:16px;color:#2a1b3d;font:16px/1.55 Arial,sans-serif">
<tr><td style="padding:30px 26px"><img src="{logo}" alt="" width="48" height="48" style="vertical-align:middle"><span style="font:bold 25px Georgia,serif;vertical-align:middle"> WisConnect</span>
<h1 style="margin:26px 0 12px;font:normal 30px/1.2 Arial,sans-serif">Your sign-in code</h1>
<p>Enter this code in the browser where you requested it:</p>
<p style="padding:20px 12px;text-align:center;border-radius:8px;background:#f2edf7;color:#563578;font:32px/1.4 monospace;letter-spacing:6px">{escape(code)}</p>
<p style="margin:18px 0">Expires in <strong>10 minutes</strong>. Works once. Only your newest code will work.</p>
<p style="font-size:14px;color:#615569">Never share this code. WisConnect will not ask you to send it to anyone. If you didn’t request it, ignore this email. Your account has not been signed in.</p>
<p style="font-size:14px;margin-bottom:0"><a href="{support}" style="color:#563578">Contact WisConnect</a> if you need help.</p>
</td></tr></table></td></tr></table></body></html>""", subtype="html")
