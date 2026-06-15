# Simplified build - psycopg2-binary is pre-compiled, no build deps needed
FROM python:3.11-alpine

WORKDIR /app

# Create user
RUN adduser -D -u 1000 appuser

# Copy and install Python dependencies (psycopg2-binary doesn't need build tools)
COPY requirements.txt .
RUN pip install --no-cache-dir --user -r requirements.txt && \
    find /root/.local -type d -name '__pycache__' -exec rm -rf {} + 2>/dev/null || true && \
    find /root/.local -type f -name '*.pyc' -delete

# Copy Python packages to user directory
RUN cp -r /root/.local /home/appuser/.local 2>/dev/null || mkdir -p /home/appuser/.local && \
    chown -R appuser:appuser /home/appuser/.local

# Copy service code
COPY --chown=appuser:appuser notification_service/notification_service.py ./
COPY --chown=appuser:appuser shared/ ./shared/

# Set environment and user
ENV PATH=/home/appuser/.local/bin:$PATH \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PYTHONOPTIMIZE=2

USER appuser
EXPOSE 8006

# Use exec form for better signal handling
CMD ["python", "-O", "notification_service.py"]
