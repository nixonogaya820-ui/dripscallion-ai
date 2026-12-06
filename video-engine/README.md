# DRIPSCALLION Video Engine

This folder defines the self-hosted video-generation path for DRIPSCALLION AI Movie Studio.

## Non-negotiable project rules

- Do not call Agnes AI or another paid video-generation API.
- Do not silently fall back to a paid provider.
- Do not export still-image slideshows and label them as generated video.
- Keep screenplay, character bible, scene prompts, reference images, and generated media in the existing Movie Studio workflow.
- Cloudflare Workers are the app/API gateway; they are not the GPU host for a large video diffusion model.
- Do not claim full-length movie generation is ready until a complete MP4 has been rendered and tested.

## Current backend

The runner is wired to the official **Wan2.2 TI2V-5B** model in text-to-video mode through the upstream `generate.py` command.

Official upstream:
- https://github.com/Wan-Video/Wan2.2
- https://github.com/Wan-Video/Wan2.2/blob/main/LICENSE.txt

The runner currently submits one short generation job at a time. Its API request validates durations from 4 to 12 seconds. The Movie Studio currently creates a six-scene plan and submits each scene as a separate job. It does **not** yet create a single full-length movie file, and it does not yet provide a full movie render/assembly pipeline.

The upstream model and runner require a compatible NVIDIA CUDA GPU, substantial GPU memory, and disk space for model weights. The known Lenovo laptop configuration (Intel Celeron N4100, 8 GB system RAM, Intel UHD 600 and 1 GB reported graphics memory) is not a suitable inference host. Do not download the model weights to that laptop.

## Existing architecture

1. Movie Studio creates a screenplay and a six-scene production plan.
2. The Cloudflare Worker validates each scene request and forwards it only to a configured DRIPSCALLION-controlled inference runner.
3. The runner checks for a local Wan2.2 checkpoint and CUDA GPU, then generates one short MP4 scene.
4. The Worker exposes job status and the temporary clip URL.
5. Movie Studio displays and downloads individual scene clips.

The current workflow is a working application-side integration design, not proof that the GPU runner is deployed or that generation works. No model weights have been downloaded and no real GPU render has been verified.

## Full-movie target (not implemented yet)

The requested experience is one action — **Generate Full Movie** — that returns one downloadable MP4 at the selected runtime (including 60 minutes). To achieve this without exposing separate clips in the UI, the engine still needs:

1. A duration-aware screenplay/scene planner that creates enough scenes to cover the full runtime instead of always returning exactly six.
2. A long-running movie job API with progress, cancellation, resumable scene state, and safe retry handling.
3. A GPU worker that generates the internal scene segments using consistent character and location references.
4. An audio pipeline for dialogue, character voice continuity, ambience, music and effects.
5. A media assembler using FFmpeg to sequence the generated segments, mix audio, and export one MP4.
6. Temporary storage with expiry and a final download flow; no permanent video library is required.
7. A complete GPU-host test proving that a real full-length MP4 can be produced.

Internally generating multiple segments is a technical implementation detail; the intended user-facing deliverable is one movie file. However, the current code does not yet implement this full-movie pipeline. Do not relabel the current six short scene jobs as a finished one-hour movie.

## Runner API currently implemented

See [runner/app.py](runner/app.py) and [runner/README.md](runner/README.md).

- `GET /health`: reports whether the local model, CUDA GPU, token and public URL are configured.
- `POST /v1/video/jobs`: accepts one prompt and a duration from 4 to 12 seconds; returns a job ID.
- `GET /v1/video/jobs/{job_id}`: authenticated status check and temporary clip URL.
- `GET /v1/video/jobs/{job_id}/file?token=...`: short-lived download URL for the MP4.
- `DELETE /v1/video/jobs/{job_id}`: authenticated cleanup after download.

The Cloudflare Worker requires an explicitly configured HTTPS `VIDEO_ENGINE_URL` before forwarding jobs. If it is missing, the Worker returns a setup-required response and does not send a generation request.

## Temporary output

Generated clips are temporary outputs. The runner uses per-job temporary folders and an expiry policy; Movie Studio requests deletion after a successful browser download. A Worker response alone cannot guarantee that runner files were erased. The final full-movie workflow must preserve this temporary-storage policy while allowing enough time to finish and download a long render.
