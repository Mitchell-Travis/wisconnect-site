"""Validate hosted configuration before applying database migrations."""
import subprocess
import sys
from .app.preview_config import HOSTED
from .app.mail import validate_mail_config

if not HOSTED:
    raise SystemExit('Hosted deployment requires WISCONNECT_ENV=production.')
validate_mail_config()
print('Hosted configuration is present. Sender verification and delivery must be checked separately.')
if '--migrate' in sys.argv:
    subprocess.run([sys.executable, '-m', 'alembic', '-c', 'backend/alembic.ini', 'upgrade', 'head'], check=True)
