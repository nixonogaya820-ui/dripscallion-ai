# DRIPSCALLION Self-Hosted Video Runner

This CUDA GPU runner uses the Wan2.2 TI2V-5B model for both text-to-video and image-to-video generation. Movie Studio can upload one JPG, PNG or WebP reference picture and request a short MP4 animation directly inside its Movie Studio panel.

It does not use a paid hosted video API or permanent media storage.

## Model and image animation

Wan2.2 TI2V-5B supports both text-only and image-conditioned video generation. The runner passes an uploaded image using the upstream `--image` argument when present; without an image it generates from text only.

Official project and examples:
- https://github.com/Wan-Video/Wan2.2
- https://github.com/Wan-Video/Wan2.2/blob/main/README.md

The official TI2V-5B 720p example uses 1280×704 and documents a compatible NVIDIA GPU with around 24 GB VRAM for single-GPU inference. Actual speed depends on GPU, settings and model load. This project does not rent or provision GPU hardware.

## Prepare a GPU machine

Use a Linux machine with a compatible NVIDIA driver and CUDA-enabled PyTorch. Confirm `nvidia-smi` works. Install Python 3.10 or 3.11.

Clone the upstream model repository and install dependencies following its official instructions:

```bash
git clone https://github.com/Wan-Video/Wan2.2.git
cd Wan2.2
pip install -r requirements.txt
cd ..
```

Download the official TI2V-5B checkpoint on the GPU machine only:

```bash
pip install "huggingface_hub[cli]"
huggingface-cli download Wan-AI/Wan2.2-TI2V-5B --local-dir ./models/Wan2.2-TI2V-5B
```

Model weights are large. Check available disk and GPU memory before downloading. The app does not download weights automatically.

## Run the runner API

From the repository root:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r video-engine/runner/requirements.txt
```

Configure environment variables:
- `VIDEO_ENGINE_TOKEN`: long random secret.
- `PUBLIC_BASE_URL`: runner's public HTTPS URL.
- `WAN_REPO_DIR`: path to the cloned Wan2.2 repository.
- `WAN_MODEL_DIR`: path to the TI2V-5B checkpoint.
- `ALLOWED_ORIGINS`: exact DRIPSCALLION app origin.

Start the API behind an owner-managed HTTPS reverse proxy:

```bash
uvicorn --app-dir video-engine/runner app:app --host 127.0.0.1 --port 8788
```

Do not expose the raw service port publicly. The reverse proxy must preserve Authorization headers and allow request bodies large enough for a base64 image under 5 MB.

## Connect the Cloudflare Worker

Set these Worker secrets/variables after the runner is reachable over HTTPS:
- `VIDEO_ENGINE_URL`: runner origin.
- `VIDEO_ENGINE_TOKEN`: same secret as the runner.

No paid provider fallback exists. If the runner is not connected, Movie Studio will explain that video generation is unavailable.

## API

- `GET /health` — runner/model/GPU readiness.
- `POST /v1/video/jobs` — accepts a prompt, duration from 4 to 12 seconds and an optional JPEG/PNG/WebP data URL under 5 MB.
- `GET /v1/video/jobs/{job_id}` — authenticated status check.
- `GET /v1/video/jobs/{job_id}/file?token=...` — temporary MP4 download.
- `DELETE /v1/video/jobs/{job_id}` — cleanup after download.

Reference images are decoded and validated, converted to a temporary JPEG, and removed with the temporary job. The original browser upload is not modified. The model receives the image as its first-frame visual reference; prompt instructions control subsequent motion. It does not guarantee perfect identity preservation or exact face consistency in generated frames.

## Limits and status

- Each generated clip is short (4–12 seconds per runner job). This feature currently requests a six-second photo animation.
- Photo animation currently submits to the configured single video runner. The multi-GPU orchestrator separately distributes movie scenes; it is not yet wired to accept image-conditioned scene payloads.
- A 10–90 minute film still needs a duration-aware scene planner, batched orchestration, persistent/resumable jobs and a complete audio pipeline.
- Dialogue, voice consistency, music, ambience, sound effects and subtitles are not synthesized by this runner.
- Jobs are held in memory and temporary files expire; restarting the runner loses active job records.
- The current code change adds the software path only. A real render still requires a deployed GPU host, model checkpoint and successful GPU health check.
