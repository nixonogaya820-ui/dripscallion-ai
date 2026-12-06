# DRIPSCALLION Multi-GPU Movie Orchestrator

This service coordinates multiple existing DRIPSCALLION Wan2.2 scene runners. It submits different scenes to different healthy GPU runners concurrently, downloads each temporary scene MP4, normalizes them with FFmpeg, and assembles one final MP4.

## What it does
- Health-checks every configured runner before starting a movie.
- Distributes scenes round-robin across healthy runners; each runner handles one scene at a time.
- Polls each scene until it completes, downloads its temporary MP4, then asks the runner to delete its temporary job.
- Re-encodes scene clips to a common 1280x720, 24 fps H.264 format and joins them into one MP4.
- Keeps movie output in a temporary folder and removes old folders on service startup. The owner can explicitly delete a completed/failed movie with the DELETE endpoint.

## What it does not do yet
- It does not increase the maximum duration of a single Wan2.2 scene. Longer movies require more scenes.
- It does not create dialogue, narration, music, or sound effects. The current final MP4 is silent.
- It does not guarantee character identity continuity across scenes. The Movie Studio must provide consistent character/reference conditioning to the video runners for that.
- It is not deployed or connected to GPU machines by this repository commit. No cloud GPU has been rented or started.

## Install
Install on an owner-controlled Linux service host with FFmpeg installed and Python 3.10+:

```bash
pip install -r video-engine/orchestrator/requirements.txt
```

Set environment variables in a secret manager (never commit real tokens):

- `MOVIE_ORCHESTRATOR_TOKEN`: strong secret used by Movie Studio / Worker to authenticate.
- `VIDEO_RUNNERS_JSON`: JSON array of GPU runner HTTPS URLs and their individual runner tokens.
- `MOVIE_TEMP_DIR`: temporary output directory (optional).
- `JOB_TTL_SECONDS`: cleanup age in seconds (default 3600).
- `SCENE_POLL_SECONDS`: status polling interval (default 5).
- `SCENE_TIMEOUT_SECONDS`: per-scene timeout (default 3600).
- `FFMPEG_PATH`: FFmpeg executable path (default ffmpeg).

Example runner configuration (use real HTTPS endpoints and tokens only in the host secret manager):

```json
[
  {"url":"https://gpu-runner-one.example","token":"RUNNER_ONE_SECRET"},
  {"url":"https://gpu-runner-two.example","token":"RUNNER_TWO_SECRET"}
]
```

Run:

```bash
uvicorn --app-dir video-engine/orchestrator movie_orchestrator:app --host 127.0.0.1 --port 8790
```

## API
- `GET /health`
- `POST /v1/movies` with `{"title":"My movie","scenes":[{"prompt":"...","seconds":6}]}`
- `GET /v1/movies/{movie_id}`
- `GET /v1/movies/{movie_id}/file` (Bearer orchestrator token)
- `DELETE /v1/movies/{movie_id}` after download

The movie endpoint accepts 1–120 scenes, each 4–12 seconds. The current Wan runner is text-to-video only. This API is a first orchestration milestone, not a full-length movie promise: the scene planner, image/character conditioning, audio pipeline, and front-end integration still need to be completed and tested.
