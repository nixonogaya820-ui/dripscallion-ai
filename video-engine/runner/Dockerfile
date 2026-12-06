FROM pytorch/pytorch:2.5.1-cuda12.4-cudnn9-runtime
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg git && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app.py .
RUN mkdir -p /app/Wan2.2 /app/models/Wan2.2-TI2V-5B /app/runtime-temp
ENV WAN_REPO_DIR=/app/Wan2.2
ENV WAN_MODEL_DIR=/app/models/Wan2.2-TI2V-5B
ENV VIDEO_TEMP_DIR=/app/runtime-temp
EXPOSE 8000
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
