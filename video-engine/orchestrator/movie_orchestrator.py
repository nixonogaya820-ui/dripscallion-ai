from __future__ import annotations

import asyncio
import json
import os
import secrets
import shutil
import subprocess
import time
import uuid
from pathlib import Path
from typing import Any

import httpx
from fastapi import FastAPI, Header, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

APP_NAME = "DRIPSCALLION Movie Orchestrator"
API_TOKEN = os.getenv("MOVIE_ORCHESTRATOR_TOKEN", "")
TEMP_DIR = Path(os.getenv("MOVIE_TEMP_DIR", "./movie-temp")).resolve()
POLL_SECONDS = max(2, int(os.getenv("SCENE_POLL_SECONDS", "5")))
JOB_TTL = max(300, int(os.getenv("MOVIE_JOB_TTL_SECONDS", "3600")))
SCENE_TIMEOUT = max(60, int(os.getenv("SCENE_TIMEOUT_SECONDS", "3600")))
FFMPEG = os.getenv("FFMPEG_PATH", "ffmpeg")
TEMP_DIR.mkdir(parents=True, exist_ok=True)

# Configure one or more runners as JSON:
# [{"url":"https://gpu-1.example.com","token":"..."},
#  {"url":"https://gpu-2.example.com","token":"..."}]
try:
    RUNNERS = json.loads(os.getenv("VIDEO_RUNNERS_JSON", "[]"))
except json.JSONDecodeError:
    RUNNERS = []
RUNNERS = [
    {"url": str(item.get("url", "")).rstrip("/"), "token": str(item.get("token", ""))}
    for item in RUNNERS
    if isinstance(item, dict) and item.get("url") and item.get("token")
]
jobs: dict[str, dict[str, Any]] = {}
lock = asyncio.Lock()
app = FastAPI(title=APP_NAME, version="0.1.0")


class Scene(BaseModel):
    prompt: str = Field(min_length=1, max_length=5000)
    seconds: int = Field(default=6, ge=4, le=12)


class MovieRequest(BaseModel):
    title: str = Field(default="DRIPSCALLION Movie", max_length=160)
    scenes: list[Scene] = Field(min_length=1, max_length=120)


def authorize(value: str | None) -> None:
    if not API_TOKEN:
        raise HTTPException(status_code=503, detail="MOVIE_ORCHESTRATOR_TOKEN is not configured.")
    if not value or not secrets.compare_digest(value, "Bearer " + API_TOKEN):
        raise HTTPException(status_code=401, detail="Unauthorized.")


def runner_headers(runner: dict[str, str]) -> dict[str, str]:
    return {"Authorization": "Bearer " + runner["token"]}


async def runner_health(client: httpx.AsyncClient, runner: dict[str, str]) -> bool:
    try:
        response = await client.get(runner["url"] + "/health", timeout=12)
        data = response.json()
        return response.is_success and bool(data.get("ready"))
    except Exception:
        return False


async def render_scene(
    client: httpx.AsyncClient,
    runner: dict[str, str],
    scene: Scene,
    scene_index: int,
    job_dir: Path,
) -> Path:
    response = await client.post(
        runner["url"] + "/v1/video/jobs",
        headers=runner_headers(runner),
        json={"prompt": scene.prompt, "seconds": scene.seconds},
        timeout=30,
    )
    response.raise_for_status()
    scene_job_id = response.json().get("job_id")
    if not scene_job_id:
        raise RuntimeError(f"Runner did not return a job ID for scene {scene_index + 1}.")

    deadline = time.monotonic() + SCENE_TIMEOUT
    try:
        while time.monotonic() < deadline:
            await asyncio.sleep(POLL_SECONDS)
            status_response = await client.get(
                runner["url"] + f"/v1/video/jobs/{scene_job_id}",
                headers=runner_headers(runner),
                timeout=30,
            )
            status_response.raise_for_status()
            status = status_response.json()
            if status.get("status") == "failed":
                raise RuntimeError(f"Scene {scene_index + 1} failed: {status.get('error') or 'GPU runner error'}")
            if status.get("status") == "completed":
                file_url = status.get("url")
                if not file_url:
                    raise RuntimeError(f"Runner did not provide a temporary download URL for scene {scene_index + 1}.")
                file_response = await client.get(file_url, timeout=SCENE_TIMEOUT)
                file_response.raise_for_status()
                target = job_dir / f"scene-{scene_index + 1:03d}.mp4"
                target.write_bytes(file_response.content)
                if target.stat().st_size == 0:
                    raise RuntimeError(f"Scene {scene_index + 1} returned an empty video.")
                return target
        raise TimeoutError(f"Scene {scene_index + 1} exceeded the configured render timeout.")
    finally:
        try:
            await client.delete(
                runner["url"] + f"/v1/video/jobs/{scene_job_id}",
                headers=runner_headers(runner),
                timeout=20,
            )
        except Exception:
            pass


def assemble_movie(scene_files: list[Path], output: Path, job_dir: Path) -> None:
    # Re-encode to a common H.264/AAC-compatible MP4 stream so scenes with
    # slightly different encoder metadata can be joined reliably.
    normalized: list[Path] = []
    for index, source in enumerate(scene_files):
        target = job_dir / f"normalized-{index + 1:03d}.mp4"
        command = [
            FFMPEG, "-y", "-i", str(source),
            "-vf", "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,fps=24,format=yuv420p",
            "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20",
            "-movflags", "+faststart", str(target),
        ]
        result = subprocess.run(command, capture_output=True, text=True, timeout=1800)
        if result.returncode != 0 or not target.is_file() or target.stat().st_size == 0:
            raise RuntimeError(f"Movie assembly normalization failed on scene {index + 1}: {(result.stderr or '')[-2000:]}")
        normalized.append(target)

    concat_file = job_dir / "concat-list.txt"
    concat_file.write_text(
        "".join("file '" + str(path).replace("'", "'\\''") + "'\n" for path in normalized),
        encoding="utf-8",
    )
    result = subprocess.run(
        [FFMPEG, "-y", "-f", "concat", "-safe", "0", "-i", str(concat_file), "-c", "copy", "-movflags", "+faststart", str(output)],
        capture_output=True, text=True, timeout=1800,
    )
    if result.returncode != 0 or not output.is_file() or output.stat().st_size == 0:
        raise RuntimeError("Final MP4 assembly failed: " + (result.stderr or result.stdout or "")[-3000:])


async def build_movie(movie_id: str, payload: MovieRequest, job_dir: Path) -> None:
    async with lock:
        jobs[movie_id]["status"] = "processing"
        jobs[movie_id]["total_scenes"] = len(payload.scenes)

    try:
        async with httpx.AsyncClient(follow_redirects=True) as client:
            health = await asyncio.gather(*(runner_health(client, runner) for runner in RUNNERS))
            available = [runner for runner, ready in zip(RUNNERS, health) if ready]
            if not available:
                raise RuntimeError("No configured GPU runner is ready. Connect at least one healthy runner first.")

            # Each runner receives one scene at a time; runners work concurrently.
            semaphores = [asyncio.Semaphore(1) for _ in available]

            async def assigned(index: int, scene: Scene) -> Path:
                runner_index = index % len(available)
                async with semaphores[runner_index]:
                    async with lock:
                        jobs[movie_id]["completed_scenes"] = jobs[movie_id].get("completed_scenes", 0)
                        jobs[movie_id]["active_scene"] = index + 1
                    rendered = await render_scene(client, available[runner_index], scene, index, job_dir)
                    async with lock:
                        jobs[movie_id]["completed_scenes"] = jobs[movie_id].get("completed_scenes", 0) + 1
                    return rendered

            scene_files = await asyncio.gather(*(assigned(i, scene) for i, scene in enumerate(payload.scenes)))
        output = job_dir / "final-movie.mp4"
        await asyncio.to_thread(assemble_movie, scene_files, output, job_dir)
        async with lock:
            jobs[movie_id].update({
                "status": "completed",
                "finished_at": time.time(),
                "file_path": str(output),
                "duration_seconds": sum(scene.seconds for scene in payload.scenes),
                "gpu_runners_used": len(available),
            })
    except Exception as exc:
        async with lock:
            if movie_id in jobs:
                jobs[movie_id].update({"status": "failed", "error": str(exc)[-4000:], "finished_at": time.time()})


@app.get("/health")
async def health() -> dict[str, Any]:
    results = []
    if RUNNERS:
        async with httpx.AsyncClient() as client:
            checks = await asyncio.gather(*(runner_health(client, runner) for runner in RUNNERS))
        results = [{"runner": i + 1, "ready": ready} for i, ready in enumerate(checks)]
    return {
        "online": True,
        "service": APP_NAME,
        "configured_runners": len(RUNNERS),
        "runners": results,
        "ready": bool(API_TOKEN) and any(item["ready"] for item in results),
        "final_output": "single MP4",
        "audio_track": False,
    }


@app.post("/v1/movies", status_code=202)
async def create_movie(payload: MovieRequest, authorization: str | None = Header(default=None)) -> dict[str, Any]:
    authorize(authorization)
    if not RUNNERS:
        raise HTTPException(status_code=503, detail="VIDEO_RUNNERS_JSON has no configured GPU runners.")
    movie_id = uuid.uuid4().hex
    job_dir = TEMP_DIR / movie_id
    job_dir.mkdir(parents=True, exist_ok=False)
    async with lock:
        jobs[movie_id] = {
            "movie_id": movie_id,
            "title": payload.title,
            "status": "queued",
            "created_at": time.time(),
            "total_scenes": len(payload.scenes),
            "completed_scenes": 0,
            "duration_seconds": sum(scene.seconds for scene in payload.scenes),
            "gpu_runners_used": 0,
            "error": None,
            "directory": str(job_dir),
        }
    asyncio.create_task(build_movie(movie_id, payload, job_dir))
    return {"movie_id": movie_id, "status": "queued", "scenes": len(payload.scenes)}


@app.get("/v1/movies/{movie_id}")
async def movie_status(movie_id: str, authorization: str | None = Header(default=None)) -> dict[str, Any]:
    authorize(authorization)
    async with lock:
        job = jobs.get(movie_id)
        if not job:
            raise HTTPException(status_code=404, detail="Movie job not found or expired.")
        return {key: value for key, value in job.items() if key not in {"file_path", "directory"}}


@app.get("/v1/movies/{movie_id}/file")
async def download_movie(movie_id: str, authorization: str | None = Header(default=None)):
    authorize(authorization)
    async with lock:
        job = jobs.get(movie_id)
        if not job or job.get("status") != "completed":
            raise HTTPException(status_code=404, detail="Completed movie not found.")
        path = Path(job["file_path"])
        if not path.is_file():
            raise HTTPException(status_code=404, detail="Temporary movie file has expired.")
    return FileResponse(path, media_type="video/mp4", filename="dripscallion-movie.mp4", headers={"Cache-Control": "no-store"})


@app.delete("/v1/movies/{movie_id}")
async def delete_movie(movie_id: str, authorization: str | None = Header(default=None)) -> dict[str, Any]:
    authorize(authorization)
    async with lock:
        job = jobs.get(movie_id)
        if not job:
            raise HTTPException(status_code=404, detail="Movie job not found.")
        if job.get("status") in {"queued", "processing"}:
            raise HTTPException(status_code=409, detail="A movie that is still rendering cannot be deleted.")
        jobs.pop(movie_id, None)
    shutil.rmtree(job["directory"], ignore_errors=True)
    return {"deleted": True, "movie_id": movie_id}


@app.on_event("startup")
async def cleanup_old_files() -> None:
    cutoff = time.time() - JOB_TTL
    for entry in TEMP_DIR.iterdir():
        try:
            if entry.is_dir() and entry.stat().st_mtime < cutoff:
                shutil.rmtree(entry, ignore_errors=True)
        except OSError:
            pass

    async def expiry_loop() -> None:
        while True:
            await asyncio.sleep(60)
            cutoff_now = time.time() - JOB_TTL
            expired = []
            async with lock:
                for movie_id, job in list(jobs.items()):
                    if job.get("status") in {"completed", "failed"} and job.get("created_at", time.time()) < cutoff_now:
                        expired.append(movie_id)
                        jobs.pop(movie_id, None)
            for movie_id in expired:
                # Use the directory recorded in the in-memory job before removal.
                # Startup cleanup above handles folders left by a previous process.
                pass

    asyncio.create_task(expiry_loop())
