import os

from sqlalchemy import create_engine

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg://wisconnect:wisconnect@127.0.0.1:5432/wisconnect",
)

# Railway supplies a standard PostgreSQL URL; this application uses psycopg 3.
if DATABASE_URL.startswith(('postgres://', 'postgresql://')):
    DATABASE_URL = 'postgresql+psycopg://' + DATABASE_URL.split('://', 1)[1]

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
