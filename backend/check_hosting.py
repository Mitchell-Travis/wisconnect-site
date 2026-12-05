"""Hosted boundary regression in an owned disposable schema. No external mail."""
import json
import os
import secrets
import socket
import subprocess
import sys
import tempfile
import time
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen
from uuid import uuid4
from email.message import EmailMessage
from unittest.mock import patch

from sqlalchemy import create_engine, text
from sqlalchemy.engine import make_url
from sqlalchemy.orm import Session

from .app.auth import password_hash
from .app.database import DATABASE_URL
from .app.models import User
from .app import mail


def main():
    if os.getenv('WISCONNECT_ENV') == 'production':
        raise SystemExit('Never run regression tests in a production environment.')
    schema = 'hosting_check_' + secrets.token_hex(6)
    base = create_engine(DATABASE_URL)
    with base.begin() as connection:
        connection.execute(text(f'CREATE SCHEMA "{schema}"'))
    url = make_url(DATABASE_URL).update_query_dict({'options': f'-csearch_path={schema}'})
    engine = create_engine(url)
    password = secrets.token_urlsafe(24)
    secret = secrets.token_urlsafe(32)
    env = {k: v for k, v in os.environ.items() if k not in {
        'WISCONNECT_LOCAL_AUTH', 'WISCONNECT_LAN_ORIGIN', 'WISCONNECT_LAN_CIDR'}}
    env.update(DATABASE_URL=url.render_as_string(hide_password=False),
        WISCONNECT_ENV='production', WISCONNECT_PUBLIC_ORIGIN='https://staging.example.test',
        WISCONNECT_API_HOST='api.railway.internal', WISCONNECT_GATEWAY_SECRET=secret,
        WISCONNECT_MAIL_MODE='smtp', WISCONNECT_SMTP_HOST='smtp.example.invalid',
        WISCONNECT_SMTP_USER='synthetic', WISCONNECT_SMTP_PASSWORD='synthetic-only',
        WISCONNECT_MAIL_FROM='WisConnect <test@example.test>')
    server = None
    web = None
    log = tempfile.TemporaryFile()
    try:
        # Verify the shared production sender and TLS without making a network call.
        with patch.dict(os.environ, env, clear=True), patch.object(mail, 'HOSTED', True), patch.object(mail.smtplib, 'SMTP_SSL') as smtp:
            smtp.return_value.__enter__.return_value.send_message.return_value = {}
            message = EmailMessage(); message['To'] = 'synthetic@example.test'; message['From'] = 'old@example.test'
            message.set_content('Synthetic transport test')
            mail.send_message(message)
            assert message['From'] == env['WISCONNECT_MAIL_FROM']
            assert smtp.call_args.kwargs['context'].check_hostname
            smtp.return_value.__enter__.return_value.login.assert_called_once_with('synthetic', 'synthetic-only')
        # Production must refuse unsafe/missing prerequisites before serving.
        for overrides in ({'WISCONNECT_PUBLIC_ORIGIN':'http://staging.example.test'},
                          {'WISCONNECT_LOCAL_AUTH':'1'}, {'WISCONNECT_GATEWAY_SECRET':'short'},
                          {'WISCONNECT_MAIL_MODE':'local'}, {'WISCONNECT_SMTP_PASSWORD':''}):
            result = subprocess.run([sys.executable, '-c', 'import backend.app.main'],
                                    env=env | overrides, stdout=log, stderr=log)
            assert result.returncode != 0, overrides.keys()
        subprocess.run([sys.executable,'-m','alembic','-c','backend/alembic.ini','upgrade','head'],
                       env=env, check=True, stdout=log, stderr=log)
        with Session(engine) as db:
            db.add(User(email='hosted-check@example.test',name='Synthetic administrator',
                        password_hash=password_hash(password),role='admin'))
            db.commit()
        with socket.socket() as sock:
            sock.bind(('127.0.0.1',0)); port=sock.getsockname()[1]
        env['PORT'] = str(port)
        server=subprocess.Popen([sys.executable,'-m','backend.serve'],
            env=env,stdout=log,stderr=log)

        def request(path,body=None,headers=None,method=None):
            values={'Host':'api.railway.internal','Origin':env['WISCONNECT_PUBLIC_ORIGIN'],
                'X-Wisconnect-Request':'1','X-Wisconnect-Gateway':secret,
                'X-Wisconnect-Client-IP':'203.0.113.19','Content-Type':'application/json'}
            values.update(headers or {})
            req=Request(f'http://127.0.0.1:{port}'+path,headers=values,method=method,
                        data=json.dumps(body).encode() if body is not None else None)
            try: response=urlopen(req,timeout=10)
            except HTTPError as error: response=error
            with response:
                data=response.read()
                return response.status, data, response.headers

        for _ in range(100):
            try:
                if request('/health')[0]==200: break
            except URLError: time.sleep(.1)
        else: raise AssertionError('Hosted test API did not start.')
        from http.client import HTTPConnection
        ipv6 = HTTPConnection('::1', port, timeout=10)
        try:
            ipv6.request('GET', '/health', headers={'Host': 'healthcheck.railway.app'})
            assert ipv6.getresponse().status == 200
        finally:
            ipv6.close()
        assert request('/docs')[0]==404
        assert request('/auth/me',headers={'X-Wisconnect-Gateway':''})[0]==403
        assert request('/auth/me',headers={'X-Wisconnect-Gateway':'forged','X-Forwarded-For':'127.0.0.1'})[0]==403
        assert request('/auth/me',headers={'X-Wisconnect-Client-IP':'invalid'})[0]==400
        assert request('/auth/me',headers={'Host':'attacker.test'})[0]==400
        assert request('/auth/me')[0]==401
        credentials={'email':'hosted-check@example.test','password':password}
        assert request('/auth/login',credentials,{'Origin':'https://attacker.test'})[0]==403
        status,_,headers=request('/auth/login',credentials)
        assert status==200
        cookie=headers['Set-Cookie']
        for flag in ('__Secure-wisconnect_session=', 'Secure', 'HttpOnly', 'SameSite=strict', 'Path=/auth'):
            assert flag in cookie, flag
        assert headers['Cache-Control']=='no-store'
        session={'Cookie':cookie.split(';')[0]}
        assert request('/auth/me',headers=session)[0]==200
        payload={'submission_id':str(uuid4()),'name':'Synthetic applicant','email':'applicant@example.test',
            'location':'Test location','expertise':'Test expertise','contribution':'Test contribution'}
        status,receipt,_=request('/introductions',payload)
        assert status==201
        assert request('/introductions',payload)[1]==receipt
        assert request('/auth/login',{'password':'x'*9000,'email':'test@example.test'})[0]==413
        status,_,headers=request('/auth/logout',{},session)
        assert status==204 and 'Secure' in headers['Set-Cookie']
        assert request('/auth/me',headers=session)[0]==401
        if '--web' in sys.argv:
            # The optional end-to-end check uses the actual built Next server and
            # a disposable API/database, simulating Railway's TLS edge headers.
            from pathlib import Path
            manifest=json.loads(Path('.next/required-server-files.json').read_text())
            public_origin=manifest['config']['env']['NEXT_PUBLIC_APP_ORIGIN']
            server.terminate(); server.wait(timeout=10)
            env.update(WISCONNECT_PUBLIC_ORIGIN=public_origin, WISCONNECT_API_HOST='127.0.0.1')
            server=subprocess.Popen(server.args,env=env,stdout=log,stderr=log)
            for _ in range(100):
                try:
                    if request('/health',headers={'Host':'127.0.0.1'})[0]==200: break
                except URLError: time.sleep(.1)
            else: raise AssertionError('API did not restart for the website check.')
            with socket.socket() as sock:
                sock.bind(('127.0.0.1',0)); web_port=sock.getsockname()[1]
            web_env=dict(os.environ, NEXT_PUBLIC_APP_ORIGIN=public_origin,
                WISCONNECT_API_URL=f'http://127.0.0.1:{port}',WISCONNECT_GATEWAY_SECRET=secret,PORT=str(web_port))
            web=subprocess.Popen(['node','scripts/hosted-server.mjs'],env=web_env,stdout=log,stderr=log)
            def web_request(path,body=None,session_cookie=''):
                headers={'Host':public_origin.removeprefix('https://'),'Origin':public_origin,
                    'X-Real-IP':'203.0.113.22','X-Wisconnect-Request':'1','Content-Type':'application/json','Cookie':session_cookie}
                req=Request(f'http://127.0.0.1:{web_port}'+path,headers=headers,
                    data=json.dumps(body).encode() if body is not None else None)
                try: response=urlopen(req,timeout=10)
                except HTTPError as error: response=error
                with response: return response.status,response.read(),response.headers
            for _ in range(100):
                try:
                    if web_request('/healthz')[0]==200: break
                except URLError: time.sleep(.1)
            else: raise AssertionError('Hosted website did not start.')
            assert web_request('/')[0]==200
            status,response_body,headers=web_request('/auth/login',credentials)
            assert status==200, (status, response_body.decode())
            cookie=headers['Set-Cookie'].split(';')[0]
            assert web_request('/auth/me',session_cookie=cookie)[0]==200
            payload['submission_id']=str(uuid4())
            assert web_request('/_api/introductions',payload)[0]==201
            assert web_request('/auth/logout',{},cookie)[0]==204
            assert web_request('/auth/me',session_cookie=cookie)[0]==401
            print('PASS: built Next server → private gateway → FastAPI → PostgreSQL login, cookie, intake and logout.')
        print('PASS: hosted config fail-closed, private gateway, hosts/origins, secure cookie, login/logout, intake/retry and body limits.')
    except Exception:
        log.seek(0)
        diagnostics=log.read().decode(errors='replace')[-4000:]
        for sensitive in (password,secret,env['DATABASE_URL']):
            diagnostics=diagnostics.replace(sensitive,'[redacted]')
        print(diagnostics, file=sys.stderr)
        raise
    finally:
        if web:
            web.terminate(); web.wait(timeout=15)
        if server:
            server.terminate(); server.wait(timeout=10)
        log.close(); engine.dispose()
        with base.begin() as connection:
            connection.execute(text(f'DROP SCHEMA "{schema}" CASCADE'))
        base.dispose()


if __name__ == '__main__':
    main()
