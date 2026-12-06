FROM python:3.11-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY movie_orchestrator.py .
RUN mkdir -p /data/movie-temp
ENV MOVIE_TEMP_DIR=/data/movie-temp
EXPOSE 8080
CMD ["uvicorn", "movie_orchestrator:app", "--host", "0.0.0.0", "--port", "8080"]
