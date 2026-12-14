FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    WORKSPACES_ROOT=/workspaces

WORKDIR /app

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY main.py ./

RUN groupadd --system deducia \
    && useradd --system --gid deducia --create-home deducia \
    && mkdir -p /workspaces \
    && chown -R deducia:deducia /app /workspaces

USER deducia

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
