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
