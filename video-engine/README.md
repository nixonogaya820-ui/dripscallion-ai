# DRIPSCALLION Video Engine

This folder defines the first self-hosted video-generation path for DRIPSCALLION AI Movie Studio.

## Non-negotiable project rules

- Do not call Agnes AI or another paid video-generation API.
- Do not silently fall back to a paid provider.
- Do not export still-image slideshows and label them as generated video.
- Keep screenplay, character bible, scene prompts, reference images, and generated clips in the existing Movie Studio workflow.
- Keep model inference separate from the Cloudflare Worker. Cloudflare Workers are the app/API gateway, not the GPU that runs a large video diffusion model.

## Selected first video backend

The first real text-to-video backend is **Wan2.2 TI2V-5B text-to-video at 480p**, using the official `i2v-14B` inference task. The upstream project documents I2V-14B checkpoints and CLI inference, and its repository states that the model family is Apache-2.0 licensed. Check the exact upstream license and checkpoint instructions before each model update.

Official upstream:
- https://github.com/Wan-Video/Wan2.2

This is a large model and requires a compatible NVIDIA CUDA GPU with substantial VRAM and disk for the checkpoint. The Lenovo diagnostic (Intel UHD 600, 8 GB system RAM and 1 GB reported graphics memory) is not a suitable inference host. The model must not be downloaded to that laptop. The separate runner implementation and setup are in [runner/README.md](runner/README.md).

## Intended architecture

1. Movie Studio creates a structured scene job from its existing screenplay and scene references.
2. The Cloudflare Worker validates the request and forwards it only to a DRIPSCALLION-controlled inference runner.
3. The inference runner loads an approved local model checkpoint and generates a short video clip.
4. The runner returns a job ID; the Worker exposes status and completed clip metadata.
5. Movie Studio displays the actual video file. It must never substitute a still-image slideshow.

The runner must be self-hosted on hardware controlled by the project owner. No hosted GPU endpoint, API billing, or third-party generation account is assumed.

## Hardware reality / development gate

The current known laptop configuration (Intel Celeron N4100, 8 GB system RAM, Intel UHD 600 and 1 GB reported graphics memory) is not sufficient to run the selected Wan2.2 TI2V-5B text-to-video GPU workflow. System RAM is not the same as GPU VRAM. Cloudflare Workers also cannot execute this model's GPU inference.

Therefore:
- Build and validate the application-side adapter and job protocol first.
- Do not claim that real clips can render until a compatible owner-controlled GPU runner is available and tested.
- Do not download multi-gigabyte model weights to the user's laptop as a speculative step.
- Do not introduce a paid cloud fallback.

## Implemented runner API contract

The implementation in [runner/app.py](runner/app.py) provides:

- `POST /v1/video/jobs`: accepts `prompt`, required `first_frame` data URL, and clip duration; returns `job_id` and `status`.
- `GET /v1/video/jobs/{job_id}`: authenticated status check and temporary clip URL.
- `GET /v1/video/jobs/{job_id}/file?token=...`: short-lived, unguessable download URL for the MP4.
- `DELETE /v1/video/jobs/{job_id}`: authenticated cleanup after download.
- `GET /health`: reports CUDA, GPU, model path and runner readiness.

The Cloudflare Worker must require an explicitly configured owner-controlled runner URL before forwarding jobs. If it is missing, return a clear setup-required response without sending any generation request.

## Remaining implementation stages

1. Provision an owner-controlled GPU host with sufficient CUDA GPU memory.
2. Install Wan2.2 and the runner using [runner/README.md](runner/README.md).
3. Configure Worker secrets `VIDEO_ENGINE_URL` and `VIDEO_ENGINE_TOKEN`.
4. Run a real short 480p text-to-video test and verify download plus cleanup.


## Temporary output and downloads

Generated clips are temporary outputs, not a permanent movie library. Movie Studio provides a per-scene download action. After a successful browser download it asks the owner-controlled runner to delete that job using the DELETE endpoint. The runner must implement that endpoint and an automatic expiry policy; a Worker response alone cannot guarantee that the runner actually erased its files. Saved project metadata must not retain generated video URLs or job IDs.
