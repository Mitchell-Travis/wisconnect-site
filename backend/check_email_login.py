"""Email-code lifecycle regression in a disposable schema and local Mailpit."""
import json
import os
import re
import secrets
import socket
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta
from unittest.mock import patch
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from sqlalchemy import create_engine, delete, select, text
from sqlalchemy.engine import make_url
from sqlalchemy.orm import Session

from .app.auth import EmailInput, digest, now, password_hash
from .app.access import CAPABILITIES
from .app.database import DATABASE_URL
from .app.email_login import code_digest, request_code
from .app.models import AccountEvent, EmailLoginCode, LoginSession, User
from .app.rate_limits import bucket_key
from .check_support import wait_for_server


def main():
    url = make_url(DATABASE_URL)
    if os.getenv('WISCONNECT_ENV') == 'production' or url.host not in {'127.0.0.1', 'localhost'}:
        raise SystemExit('Run only against disposable local or CI databases.')
    suffix = secrets.token_hex(6)
    schema = 'email_login_check_' + suffix
    base = create_engine(DATABASE_URL)
    with base.begin() as connection:
        connection.execute(text(f'CREATE SCHEMA "{schema}"'))
    test_url = url.update_query_dict({'options': f'-csearch_path={schema}'})
    engine = create_engine(test_url)
    env = dict(os.environ, DATABASE_URL=test_url.render_as_string(hide_password=False), WISCONNECT_LOCAL_AUTH='1', WISCONNECT_MAIL_MODE='local')
    server = None
    log = tempfile.TemporaryFile()
    password = secrets.token_urlsafe(24)
    emails = {name: f'otp-{name}-{suffix}@example.test' for name in ('member', 'admin', 'staff', 'inactive', 'missing')}
    checks = []
    def check(value, label):
        assert value, label
        checks.append(label)
    def mail(path):
        with urlopen('http://127.0.0.1:8025/api/v1' + path, timeout=5) as response:
            return json.load(response)
    def latest_code(email):
        messages = mail('/messages')['messages']
        item = next(message for message in messages if any(to['Address'] == email for to in message['To']))
        content = mail('/message/' + item['ID'])
        code = re.search(r'^([0-9]{6})\r?$', content['Text'], re.M).group(1)
        check(code not in content['Subject'] and code in content['HTML'], 'Code is copyable in HTML, absent from subject')
        return code
    def clear_limits():
        with engine.begin() as connection: connection.execute(text('DELETE FROM rate_limit_buckets'))
    def clear_minute(email):
        with engine.begin() as connection:
            connection.execute(text('DELETE FROM rate_limit_buckets WHERE key_hash = :key'), {'key': bucket_key('email-login-request-minute:' + digest(email), 60)})
    try:
        subprocess.run([sys.executable, '-m', 'alembic', '-c', 'backend/alembic.ini', 'upgrade', 'head'], env=env, check=True, stdout=log, stderr=log)
        stored = password_hash(password)
        with Session(engine) as db:
            for name in ('member', 'admin', 'staff', 'inactive'):
                db.add(User(email=emails[name], name='Synthetic ' + name, password_hash=stored, role='admin' if name == 'admin' else 'member', active=name != 'inactive', capabilities=['reports.view'] if name == 'staff' else []))
            db.commit()
        with socket.socket() as sock:
            sock.bind(('127.0.0.1', 0)); port = sock.getsockname()[1]
        server = subprocess.Popen([sys.executable, '-m', 'uvicorn', 'backend.app.main:app', '--host', '127.0.0.1', '--port', str(port), '--no-access-log', '--no-proxy-headers'], env=env, stdout=log, stderr=log)
        def request(path, body=None, cookie='', method=None, headers=None):
            extra = {'Origin': 'http://localhost:3000', 'X-WisConnect-Request': '1', 'Content-Type': 'application/json'}
            if cookie: extra['Cookie'] = cookie
            extra.update(headers or {})
            req = Request(f'http://127.0.0.1:{port}' + path, data=json.dumps(body).encode() if body is not None else None, method=method or ('POST' if body is not None else 'GET'), headers=extra)
            try: response = urlopen(req, timeout=10)
            except HTTPError as error: response = error
            with response:
                raw = response.read()
                return response.status, json.loads(raw) if raw else None, response.headers
        def send(email):
            status, data, headers = request('/auth/login-code/request', {'email': email})
            check(status == 202 and headers['Cache-Control'] == 'no-store', 'Code request accepted privately')
            check(set(data) == {'challenge', 'expires_in', 'resend_after', 'message'} and data['expires_in'] == 600 and data['resend_after'] == 60, 'Request returns only browser challenge and timing')
            return data
        def verify(challenge, code):
            return request('/auth/login-code/verify', {'challenge': challenge, 'code': code})
        wait_for_server(server, lambda: request('/health')[0])
        check(request('/auth/login-code/request', {'email': emails['member']}, headers={'Origin': 'https://other.example'})[0] == 403, 'Code requests enforce origin')
        check(request('/auth/login-code/request', {'email': 'invalid'})[0] == 422, 'Invalid email rejected')
        for name in ('missing', 'inactive'):
            response = send(emails[name])
            check(verify(response['challenge'], '123456')[0] == 400, 'Missing/inactive account cannot sign in')
        with Session(engine) as db:
            check(len(db.scalars(select(User)).all()) == 4 and not db.scalars(select(EmailLoginCode)).all(), 'Code requests never create accounts or inactive challenges')
        clear_limits()
        for name in ('member', 'staff', 'admin'):
            response = send(emails[name].upper()); code = latest_code(emails[name])
            with Session(engine) as db:
                row = db.get(EmailLoginCode, digest(response['challenge']))
                check(row.code_hash == code_digest(response['challenge'], code) and row.code_hash != code, 'Only challenge-bound code digest stored')
            status, user, headers = verify(response['challenge'], code)
            check(status == 200 and user['email'] == emails[name], name + ' signs in with email and code')
            check(user['role'] == ('admin' if name == 'admin' else 'member') and user['capabilities'] == (sorted(CAPABILITIES) if name == 'admin' else ['reports.view'] if name == 'staff' else []), name + ' keeps exact permissions')
            cookie = headers['Set-Cookie'].split(';')[0]
            check('HttpOnly' in headers['Set-Cookie'] and 'SameSite=strict' in headers['Set-Cookie'] and 'Path=/auth' in headers['Set-Cookie'], 'Existing secure session settings retained')
            check(request('/auth/me', cookie=cookie)[0] == 200 and verify(response['challenge'], code)[0] == 400, 'Code works once and session is usable')
            if name == 'admin': admin_cookie = cookie
            check(request('/auth/logout', cookie=cookie, method='POST')[0] == 204 and request('/auth/me', cookie=cookie)[0] == 401, 'Logout still revokes session')
        clear_limits()
        original = send(emails['member']); old_code = latest_code(emails['member'])
        limited = request('/auth/login-code/request', {'email': emails['member']})
        check(limited[0] == 429 and int(limited[2]['Retry-After']) > 0, 'Server enforces resend cooldown')
        clear_minute(emails['member']); replacement = send(emails['member']); code = latest_code(emails['member'])
        check(verify(original['challenge'], old_code)[0] == 400, 'Resend invalidates previous code')
        wrong = '000000' if code != '000000' else '999999'
        for _ in range(5): check(verify(replacement['challenge'], wrong)[0] == 400, 'Incorrect code is rejected')
        check(verify(replacement['challenge'], code)[0] == 400, 'Five failures exhaust the challenge')
        with Session(engine) as db: check(db.get(EmailLoginCode, digest(replacement['challenge'])).attempts == 5, 'Failed attempts persist')
        clear_limits(); expired = send(emails['member']); code = latest_code(emails['member'])
        with Session(engine) as db:
            db.get(EmailLoginCode, digest(expired['challenge'])).expires_at = now() - timedelta(seconds=1); db.commit()
        check(verify(expired['challenge'], code)[0] == 400, 'Expired code cannot sign in')
        clear_limits(); concurrent = send(emails['member']); code = latest_code(emails['member'])
        with ThreadPoolExecutor(max_workers=2) as pool:
            statuses = list(pool.map(lambda _: verify(concurrent['challenge'], code)[0], range(2)))
        check(sorted(statuses) == [200, 400], 'Concurrent redemption creates exactly one session')
        clear_limits(); active = send(emails['member']); code = latest_code(emails['member'])
        with Session(engine) as db:
            user = db.scalar(select(User).where(User.email == emails['member'])); user.active = False; db.commit()
        check(verify(active['challenge'], code)[0] == 400, 'Deactivated account cannot redeem a pending code')
        # Exercise lifecycle endpoints using an isolated administrator session.
        _, _, headers = request('/auth/login', {'email': emails['admin'], 'password': password}); admin_cookie = headers['Set-Cookie'].split(';')[0]
        with Session(engine) as db:
            member = db.scalar(select(User).where(User.email == emails['member'])); member_id, version = member.id, member.version
        status, _, _ = request(f'/auth/members/{member_id}/access', {'active': True, 'version': version}, cookie=admin_cookie, method='PATCH')
        check(status == 200 and verify(active['challenge'], code)[0] == 400, 'Reactivation never revives a code')
        clear_limits()
        for _ in range(3):
            send(emails['missing']); clear_minute(emails['missing'])
        check(request('/auth/login-code/request', {'email': emails['missing']})[0] == 429, 'Hourly request limit applies even to unknown addresses')
        clear_limits()
        # A failed send must not disclose account existence or leave a usable new challenge.
        with Session(engine) as db, patch('backend.app.email_login.send_message', side_effect=OSError), patch('backend.app.rate_limits.rate_limit_engine', engine):
            req = type('SyntheticRequest', (), {'client': type('Client', (), {'host': '127.0.0.1'})()})()
            result = request_code(EmailInput(email=emails['member']), req, db)
            check(set(result) == {'challenge', 'expires_in', 'resend_after', 'message'}, 'Delivery failure preserves generic response')
        with Session(engine) as db:
            check(db.get(EmailLoginCode, digest(result['challenge'])) is None, 'Failed delivery rolls back new challenge')
            check(db.scalar(select(AccountEvent).where(AccountEvent.action == 'signed_in')) is not None, 'Sign-in audit events preserved')
        malformed = request('/auth/login-code/verify', {'challenge': 'private-invalid-token', 'code': 'secret-invalid'})
        check(malformed[0] == 422 and 'private-invalid-token' not in json.dumps(malformed[1]) and 'secret-invalid' not in json.dumps(malformed[1]), 'Validation never echoes submitted secrets')
        print(f'PASS: {len(checks)} email-code authentication checks. Disposable accounts and local captured emails only.')
    finally:
        if server: server.terminate(); server.wait(timeout=10)
        engine.dispose()
        with base.begin() as connection: connection.execute(text(f'DROP SCHEMA IF EXISTS "{schema}" CASCADE'))
        base.dispose(); log.close()
        try:
            for item in mail('/messages')['messages']:
                if any(suffix in to['Address'] for to in item['To']):
                    with urlopen(Request('http://127.0.0.1:8025/api/v1/messages', method='DELETE', data=json.dumps({'IDs': [item['ID']]}).encode(), headers={'Content-Type': 'application/json'}), timeout=5): pass
        except Exception: pass


if __name__ == '__main__': main()
