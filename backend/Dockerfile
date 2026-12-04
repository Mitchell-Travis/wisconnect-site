FROM python:3.14-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
COPY backend/requirements.lock /app/backend/requirements.lock
RUN pip install --no-cache-dir --require-hashes -r backend/requirements.lock
COPY backend /app/backend
RUN useradd --system --uid 10001 appuser
USER appuser
CMD ["sh", "-c", "exec uvicorn backend.app.main:app --host :: --port ${PORT:-8000} --no-proxy-headers --no-access-log"]
