FROM pytorch/pytorch:2.5.1-cuda12.4-cudnn9-runtime
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg git build-essential && rm -rf /var/lib/apt/lists/*
WORKDIR /app
# Fetch the upstream inference implementation into the image; model weights remain a mounted volume.
RUN git clone --depth 1 https://github.com/Wan-Video/Wan2.2.git /app/Wan2.2
WORKDIR /app/Wan2.2
RUN pip install --no-cache-dir -r requirements.txt
WORKDIR /app
COPY requirements.txt /app/runner-requirements.txt
RUN pip install --no-cache-dir -r /app/runner-requirements.txt
COPY app.py /app/app.py
RUN mkdir -p /app/models/Wan2.2-TI2V-5B /app/runtime-temp
ENV WAN_REPO_DIR=/app/Wan2.2
ENV WAN_MODEL_DIR=/app/models/Wan2.2-TI2V-5B
ENV VIDEO_TEMP_DIR=/app/runtime-temp
EXPOSE 8000
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
