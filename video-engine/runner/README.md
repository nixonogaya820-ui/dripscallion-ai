# DRIPSCALLION Self-Hosted Video Runner

This is the GPU inference service used by the DRIPSCALLION Movie Studio. It accepts a scene motion prompt only, runs a real text-to-video model, and serves the resulting MP4 temporarily. Scene reference images are not sent to the video model.

It does not use Agnes, a paid video API, a hosted inference API, or permanent video storage.

## Model choice

Selected backend: **Wan2.2 TI2V-5B in text-to-video mode** from the official Wan2.2 project. Although the checkpoint supports both text-to-video and image-to-video, this runner deliberately never supplies an image, so it runs text-to-video only. The official README documents 720p at 24 fps and a 24 GB GPU example with offloading. Wan2.2 is Apache-2.0 licensed. See:
- https://github.com/Wan-Video/Wan2.2
- https://github.com/Wan-Video/Wan2.2/blob/main/LICENSE.txt

This is a large model. It needs a compatible NVIDIA CUDA GPU, substantial GPU memory, and disk space for model weights. The Lenovo diagnostic we ran (Intel UHD 600, 8 GB system RAM, 1 GB reported graphics memory) is not a suitable inference host. Do not install or download this model on that laptop. A separate GPU machine controlled by the project owner is required. The model is not downloaded automatically by this runner.

## 1. Prepare a GPU machine

Use a Linux machine with a working NVIDIA driver and CUDA-enabled PyTorch. Confirm that `nvidia-smi` works before continuing. Install Python 3.10 or 3.11.

Clone the official Wan repository and install its dependencies following its current official instructions:

```bash
git clone https://github.com/Wan-Video/Wan2.2.git
cd Wan2.2
# Follow the official INSTALL.md for the matching CUDA/PyTorch setup.
pip install -r requirements.txt
cd ..
```

Download the official TI2V-5B checkpoint on that GPU machine only:

```bash
pip install "huggingface_hub[cli]"
huggingface-cli download Wan-AI/Wan2.2-TI2V-5B --local-dir ./models/Wan2.2-TI2V-5B
```

Model weights are large. Check available disk and GPU memory before downloading. This command is intentionally not run by the app or setup script.

## 2. Install the runner API

From the DRIPSCALLION repository root:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r video-engine/runner/requirements.txt
cp video-engine/runner/.env.example video-engine/runner/.env
```

Edit `video-engine/runner/.env`:
- Set `VIDEO_ENGINE_TOKEN` to a long random secret.
- Set `PUBLIC_BASE_URL` to the runner's public HTTPS URL.
- Set `WAN_REPO_DIR` and `WAN_MODEL_DIR` to the real directories.
- Set `ALLOWED_ORIGINS` to the exact DRIPSCALLION app origin.

Export the values from your secret manager or shell environment. Do not commit the real `.env` file or token.

Start the API:

```bash
set -a
source video-engine/runner/.env
set +a
uvicorn --app-dir video-engine/runner app:app --host 127.0.0.1 --port 8788
```

Put it behind an owner-managed HTTPS reverse proxy. Do not expose the raw service port to the public internet. The reverse proxy must preserve the Authorization header and allow large JSON POST bodies.

## 3. Connect Cloudflare Worker

Set these Worker secrets/variables only after the runner is reachable over HTTPS:
- `VIDEO_ENGINE_URL`: runner origin, e.g. `https://your-runner.example.com`
- `VIDEO_ENGINE_TOKEN`: the same secret as the runner's `VIDEO_ENGINE_TOKEN`

No paid provider fallback exists. If the runner is offline or not configured, Movie Studio reports that video generation is unavailable.

## API contract

- `GET /health` — runner/model/GPU readiness.
- `POST /v1/video/jobs` — accepts `prompt` and `seconds`; it does not accept or use a reference image. returns a queued job ID.
- `GET /v1/video/jobs/{job_id}` — authenticated status check; returns a temporary file URL when complete.
- `GET /v1/video/jobs/{job_id}/file?token=...` — unguessable temporary download URL for the completed MP4; CORS is enabled for the configured app origin.
- `DELETE /v1/video/jobs/{job_id}` — authenticated cleanup after download.

The runner serializes generation to one job by default, stores input/output only in a temporary per-job folder, and removes completed/failed jobs after the configured TTL (30 minutes by default). The browser can download the MP4 before cleanup. No database or permanent media bucket is used.

## Important current limitations

- This is a real Wan text-to-video inference adapter, not a slideshow exporter. Scene reference images remain visual planning aids in the Movie Studio only; the video model receives only the text scene prompt.
- It generates one short clip per scene. It does not yet produce a complete feature-length movie in one job.
- Dialogue, voices, music and sound effects are not synthesized by this video model runner; the Movie Director's audio cues remain production instructions until a separate local audio pipeline is integrated.
- Because video is generated from text alone, character identity consistency between separate scene clips is not guaranteed. Character descriptions should be repeated consistently in each scene prompt.
- Generation speed and quality depend on the actual GPU. The service has not been run or benchmarked on a GPU host as part of this repository change.
