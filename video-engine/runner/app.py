from __future__ import annotations

import asyncio
import base64
import binascii
import os
import secrets
import shutil
import subprocess
import threading
import time
import uuid
from pathlib import Path
from typing import Any

from fastapi import BackgroundTasks, FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel, Field
from PIL import Image
import io

APP_NAME = "DRIPSCALLION Video Runner"
WAN_REPO_DIR = Path(os.getenv("WAN_REPO_DIR", "./Wan2.1")).resolve()
WAN_MODEL_DIR = Path(os.getenv("WAN_MODEL_DIR", "./models/Wan2.1-I2V-14B-480P")).resolve()
TEMP_DIR = Path(os.getenv("VIDEO_TEMP_DIR", "./runtime-temp")).resolve()
PUBLIC_BASE_URL = os.getenv("PUBLIC_BASE_URL", "").rstrip("/")
RUNNER_TOKEN = os.getenv("VIDEO_ENGINE_TOKEN", "")
MAX_IMAGE_BYTES = int(os.getenv("MAX_IMAGE_BYTES", str(8 * 1024 * 1024)))
MAX_JOBS = int(os.getenv("MAX_QUEUED_JOBS", "1"))
JOB_TTL_SECONDS = int(os.getenv("JOB_TTL_SECONDS", "1800"))
GENERATION_TIMEOUT_SECONDS = int(os.getenv("GENERATION_TIMEOUT_SECONDS", "2400"))
WAN_SAMPLE_STEPS = int(os.getenv("WAN_SAMPLE_STEPS", "40"))
WAN_SIZE = os.getenv("WAN_SIZE", "832*480")
WAN_T5_CPU = os.getenv("WAN_T5_CPU", "true").lower() == "true"

TEMP_DIR.mkdir(parents=True, exist_ok=True)
app = FastAPI(title=APP_NAME, version="0.1.0")
allowed_origins = [x.strip() for x in os.getenv("ALLOWED_ORIGINS", "*").split(",") if x.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins or ["*"],
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

jobs: dict[str, dict[str, Any]] = {}
jobs_lock = threading.Lock()
generation_lock = threading.Lock()


class VideoJobRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=5000)
    seconds: int = Field(default=5, ge=4, le=12)
    width: int = Field(default=832, ge=256, le=1280)
    height: int = Field(default=480, ge=256, le=720)
    first_frame: str = Field(min_length=30)


def require_auth(authorization: str | None) -> None:
    if not RUNNER_TOKEN:
        raise HTTPException(status_code=503, detail="VIDEO_ENGINE_TOKEN is not configured.")
    expected = "Bearer " + RUNNER_TOKEN
    if not authorization or not secrets.compare_digest(authorization, expected):
        raise HTTPException(status_code=401, detail="Unauthorized.")


def decode_first_frame(data_url: str, destination: Path) -> None:
    if not data_url.startswith("data:image/") or ";base64," not in data_url:
        raise HTTPException(status_code=400, detail="first_frame must be a base64 image data URL.")
    header, encoded = data_url.split(",", 1)
    if not any(kind in header.lower() for kind in ("image/jpeg", "image/jpg", "image/png", "image/webp")):
        raise HTTPException(status_code=400, detail="Only JPEG, PNG and WebP reference frames are supported.")
    if len(encoded) > ((MAX_IMAGE_BYTES + 2) // 3) * 4 + 8:
        raise HTTPException(status_code=413, detail="Reference image is too large.")
    try:
        raw = base64.b64decode(encoded, validate=True)
    except (binascii.Error, ValueError):
        raise HTTPException(status_code=400, detail="Invalid base64 reference image.")
    if not raw or len(raw) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail="Reference image is empty or too large.")
    try:
        with Image.open(io.BytesIO(raw)) as im:
            im.verify()
        with Image.open(io.BytesIO(raw)) as im:
            im.convert("RGB").save(destination, format="JPEG", quality=94)
    except Exception:
        raise HTTPException(status_code=400, detail="Reference image could not be decoded.")


def wan_environment() -> tuple[bool, str | None]:
    script = WAN_REPO_DIR / "generate.py"
    if not script.is_file():
        return False, "Wan2.1 repository is missing. Follow runner/README.md setup first."
    if not WAN_MODEL_DIR.is_dir() or not any(WAN_MODEL_DIR.iterdir()):
        return False, "Wan image-to-video model checkpoint directory is missing or empty."
    try:
        import torch
        if not torch.cuda.is_available():
            return False, "CUDA GPU was not detected. This runner needs a compatible NVIDIA GPU."
        return True, None
    except Exception as exc:
        return False, "PyTorch/CUDA check failed: " + str(exc)


def public_video_url(job_id: str, file_token: str) -> str:
    if not PUBLIC_BASE_URL:
        return ""
    return f"{PUBLIC_BASE_URL}/v1/video/jobs/{job_id}/file?token={file_token}"


def run_generation(job_id: str) -> None:
    with jobs_lock:
        job = jobs.get(job_id)
        if not job:
            return
        job["status"] = "processing"
        job["started_at"] = time.time()
        image_path = Path(job["image_path"])
        output_path = Path(job["output_path"])
        prompt = job["prompt"]
        seconds = job["seconds"]

    ready, reason = wan_environment()
    if not ready:
        with jobs_lock:
            if job_id in jobs:
                jobs[job_id]["status"] = "failed"
                jobs[job_id]["error"] = reason
                jobs[job_id]["finished_at"] = time.time()
        return

    # Wan samples 4n+1 frames. Its I2V checkpoint runs at 16 fps.
    frame_count = max(65, int(seconds * 16))
    frame_count = ((frame_count - 1) // 4) * 4 + 1
    command = [
        os.getenv("PYTHON_EXECUTABLE", "python"),
        str(WAN_REPO_DIR / "generate.py"),
        "--task", "i2v-14B",
        "--size", WAN_SIZE,
        "--ckpt_dir", str(WAN_MODEL_DIR),
        "--image", str(image_path),
        "--prompt", prompt,
        "--frame_num", str(frame_count),
        "--sample_steps", str(WAN_SAMPLE_STEPS),
        "--offload_model", "True",
        "--save_file", str(output_path),
    ]
    if WAN_T5_CPU:
        command.append("--t5_cpu")

    try:
        with generation_lock:
            completed = subprocess.run(
                command,
                cwd=str(WAN_REPO_DIR),
                capture_output=True,
                text=True,
                timeout=GENERATION_TIMEOUT_SECONDS,
                check=False,
            )
        if completed.returncode != 0 or not output_path.is_file() or output_path.stat().st_size == 0:
            detail = (completed.stderr or completed.stdout or "Wan generation failed.")[-5000:]
            raise RuntimeError(detail)
        with jobs_lock:
            if job_id in jobs:
                jobs[job_id]["status"] = "completed"
                jobs[job_id]["finished_at"] = time.time()
                jobs[job_id]["url"] = public_video_url(job_id, job["file_token"])
                jobs[job_id]["model"] = "Wan2.1-I2V-14B"
    except subprocess.TimeoutExpired:
        with jobs_lock:
            if job_id in jobs:
                jobs[job_id]["status"] = "failed"
                jobs[job_id]["error"] = "Video generation timed out."
                jobs[job_id]["finished_at"] = time.time()
    except Exception as exc:
        with jobs_lock:
            if job_id in jobs:
                jobs[job_id]["status"] = "failed"
                jobs[job_id]["error"] = str(exc)[-5000:]
                jobs[job_id]["finished_at"] = time.time()
    finally:
        try:
            image_path.unlink(missing_ok=True)
        except Exception:
            pass


def remove_job(job_id: str) -> bool:
    with jobs_lock:
        job = jobs.get(job_id)
        if not job or job.get("status") in {"queued", "processing"}:
            return False
        jobs.pop(job_id, None)
    if not job:
        return False
    for key in ("image_path", "output_path"):
        try:
            Path(job[key]).unlink(missing_ok=True)
        except Exception:
            pass
    try:
        Path(job["directory"]).rmdir()
    except Exception:
        pass
    return True


def cleanup_expired_jobs() -> None:
    cutoff = time.time() - JOB_TTL_SECONDS
    with jobs_lock:
        expired = [
            job_id for job_id, job in jobs.items()
            if job.get("created_at", time.time()) < cutoff
            and job.get("status") in {"completed", "failed"}
        ]
    for job_id in expired:
        remove_job(job_id)


@app.on_event("startup")
async def start_expiry_loop() -> None:
    # Jobs are intentionally in-memory only. Remove abandoned temporary folders
    # from a previous process before accepting new work.
    cutoff = time.time() - JOB_TTL_SECONDS
    for entry in TEMP_DIR.iterdir():
        try:
            if entry.is_dir() and entry.stat().st_mtime < cutoff:
                shutil.rmtree(entry, ignore_errors=True)
        except OSError:
            pass

    async def loop() -> None:
        while True:
            cleanup_expired_jobs()
            await asyncio.sleep(60)
    asyncio.create_task(loop())


@app.get("/health")
def health() -> dict[str, Any]:
    ready, reason = wan_environment()
    gpu_name = None
    gpu_memory_gb = None
    try:
        import torch
        if torch.cuda.is_available():
            gpu_name = torch.cuda.get_device_name(0)
            gpu_memory_gb = round(torch.cuda.get_device_properties(0).total_memory / (1024 ** 3), 1)
    except Exception:
        pass
    return {
        "online": True,
        "service": APP_NAME,
        "ready": ready and bool(RUNNER_TOKEN) and bool(PUBLIC_BASE_URL),
        "model": "Wan2.1-I2V-14B",
        "gpu": gpu_name,
        "gpu_memory_gb": gpu_memory_gb,
        "public_base_url_configured": bool(PUBLIC_BASE_URL),
        "token_configured": bool(RUNNER_TOKEN),
        "reason": reason,
    }


@app.post("/v1/video/jobs", status_code=202)
def create_job(payload: VideoJobRequest, background: BackgroundTasks, authorization: str | None = Header(default=None)) -> dict[str, Any]:
    require_auth(authorization)
    cleanup_expired_jobs()
    with jobs_lock:
        active = sum(1 for job in jobs.values() if job["status"] in {"queued", "processing"})
        if active >= MAX_JOBS:
            raise HTTPException(status_code=429, detail="The video runner is busy. Try again after the current job.")
    ready, reason = wan_environment()
    if not ready:
        raise HTTPException(status_code=503, detail=reason)

    job_id = uuid.uuid4().hex
    job_dir = TEMP_DIR / job_id
    job_dir.mkdir(parents=True, exist_ok=False)
    image_path = job_dir / "first-frame.jpg"
    output_path = job_dir / "generated-video.mp4"
    try:
        decode_first_frame(payload.first_frame, image_path)
    except Exception:
        shutil.rmtree(job_dir, ignore_errors=True)
        raise

    file_token = secrets.token_urlsafe(32)
    record = {
        "job_id": job_id,
        "status": "queued",
        "created_at": time.time(),
        "prompt": payload.prompt.strip(),
        "seconds": payload.seconds,
        "image_path": str(image_path),
        "output_path": str(output_path),
        "directory": str(job_dir),
        "file_token": file_token,
        "url": None,
        "error": None,
        "model": "Wan2.1-I2V-14B",
    }
    with jobs_lock:
        jobs[job_id] = record
    background.add_task(run_generation, job_id)
    return {"job_id": job_id, "status": "queued", "model": "Wan2.1-I2V-14B"}


@app.get("/v1/video/jobs/{job_id}")
def get_job(job_id: str, authorization: str | None = Header(default=None)) -> dict[str, Any]:
    require_auth(authorization)
    with jobs_lock:
        job = jobs.get(job_id)
        if not job:
            raise HTTPException(status_code=404, detail="Video job not found or expired.")
        result = {
            "job_id": job_id,
            "status": job["status"],
            "url": job["url"],
            "error": job["error"],
            "model": job["model"],
        }
    return result


@app.get("/v1/video/jobs/{job_id}/file")
def download_job_file(job_id: str, request: Request, token: str = "") -> FileResponse:
    with jobs_lock:
        job = jobs.get(job_id)
        if not job or not secrets.compare_digest(token, job["file_token"]):
            raise HTTPException(status_code=404, detail="Video file not found or expired.")
        if job["status"] != "completed":
            raise HTTPException(status_code=409, detail="Video is not ready.")
        output_path = Path(job["output_path"])
        if not output_path.is_file():
            raise HTTPException(status_code=404, detail="Temporary video file has expired.")
    return FileResponse(
        str(output_path),
        media_type="video/mp4",
        filename=f"dripscallion-{job_id}.mp4",
        headers={"Cache-Control": "no-store"},
    )


@app.delete("/v1/video/jobs/{job_id}")
def delete_job(job_id: str, authorization: str | None = Header(default=None)) -> JSONResponse:
    require_auth(authorization)
    with jobs_lock:
        current = jobs.get(job_id)
        if current and current.get("status") in {"queued", "processing"}:
            raise HTTPException(status_code=409, detail="A running video job cannot be deleted.")
    if not remove_job(job_id):
        raise HTTPException(status_code=404, detail="Video job not found or already deleted.")
    return JSONResponse({"deleted": True, "job_id": job_id})
