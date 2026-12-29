# One container: FastAPI serves the API and the built site from the same origin.
FROM node:24-slim AS site
WORKDIR /site
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM python:3.12-slim
COPY --from=ghcr.io/astral-sh/uv:0.12 /uv /usr/local/bin/uv
WORKDIR /app/backend
COPY backend/pyproject.toml backend/uv.lock ./
RUN uv sync --frozen --no-dev
COPY backend/app ./app
COPY --from=site /site/dist /app/site

ENV APP_ENV=production \
    STATIC_DIR=/app/site \
    DAILY_PROVIDER_CALL_LIMIT=40 \
    PATH=/app/backend/.venv/bin:$PATH
# No secrets here. Set PRICEMEND_API_KEY in the host's secret store.
RUN useradd --system app
USER app
EXPOSE 8000
# One worker: the rate limits live in memory.
CMD ["sh", "-c", "exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --workers 1 --no-server-header"]
