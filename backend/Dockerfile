FROM python:3.14.11-slim

WORKDIR /app

COPY pyproject.toml uv.lock ./
RUN pip install --no-cache-dir uv==0.13.4 \
    && uv sync --locked --no-dev --no-cache

# entrypoint.sh calls the installed programs by name.
ENV PATH="/app/.venv/bin:$PATH"

COPY . .

ENV API_COMMAND="uvicorn app.asgi:app --host 0.0.0.0 --port 8000"

CMD ["sh", "entrypoint.sh"]
