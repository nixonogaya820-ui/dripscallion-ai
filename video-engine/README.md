# DRIPSCALLION Video Engine

This folder defines the first self-hosted video-generation path for DRIPSCALLION AI Movie Studio.

## Non-negotiable project rules

- Do not call Agnes AI or another paid video-generation API.
- Do not silently fall back to a paid provider.
- Do not export still-image slideshows and label them as generated video.
- Keep screenplay, character bible, scene prompts, reference images, and generated clips in the existing Movie Studio workflow.
- Keep model inference separate from the Cloudflare Worker. Cloudflare Workers are the app/API gateway, not the GPU that runs a large video diffusion model.

## Initial model direction

Evaluate the official Wan2.1 T2V-1.3B checkpoint first. Its upstream project publishes inference code and weights under Apache 2.0 and documents an 8.19 GB VRAM configuration for the 1.3B model. The upstream README reports a 5-second 480p generation taking about four minutes on an RTX 4090 in its stated setup.

Official upstream:
- https://github.com/Wan-Video/Wan2.1

Before adopting any checkpoint, verify its exact license, model-card terms, hardware requirements, and current upstream instructions. Do not assume that every model variant has the same license or requirements.

## Intended architecture

1. Movie Studio creates a structured scene job from its existing screenplay and scene references.
2. The Cloudflare Worker validates the request and forwards it only to a DRIPSCALLION-controlled inference runner.
3. The inference runner loads an approved local model checkpoint and generates a short video clip.
4. The runner returns a job ID; the Worker exposes status and completed clip metadata.
5. Movie Studio displays the actual video file. It must never substitute a still-image slideshow.

The runner must be self-hosted on hardware controlled by the project owner. No hosted GPU endpoint, API billing, or third-party generation account is assumed.

## Hardware reality / development gate

The current known laptop configuration (Intel Celeron N4100, 8 GB system RAM) is not sufficient to run the documented Wan2.1 1.3B GPU workflow. System RAM is not the same as GPU VRAM. Cloudflare Workers also cannot execute this model's GPU inference.

Therefore:
- Build and validate the application-side adapter and job protocol first.
- Do not claim that real clips can render until a compatible owner-controlled GPU runner is available and tested.
- Do not download multi-gigabyte model weights to the user's laptop as a speculative step.
- Do not introduce a paid cloud fallback.

## Initial API contract

The self-hosted runner should implement:

- `POST /v1/video/jobs`: accepts `prompt`, optional `first_frame`, `seconds`, `width`, `height`, and a deterministic `seed`; returns `job_id` and `status`.
- `GET /v1/video/jobs/{job_id}`: returns `queued | processing | completed | failed`, progress when available, and a completed clip URL or controlled file identifier.
- `DELETE /v1/video/jobs/{job_id}`: deletes the temporary job output after the owner downloads it; the runner should also enforce an automatic expiry policy for abandoned jobs.
- `GET /health`: returns runner readiness, selected model, and whether the model is loaded.

The Cloudflare Worker must require an explicitly configured owner-controlled runner URL before forwarding jobs. If it is missing, return a clear setup-required response without sending any generation request.

## Next implementation stages

1. Add a Worker adapter for the self-hosted runner, with no Agnes code path and no paid-provider fallback.
2. Add the local runner implementation and pinned environment/dependency instructions.
3. Add job polling, error handling, and clip playback in Movie Studio.
4. Test with one short 480p scene before attempting multi-scene films.


## Temporary output and downloads

Generated clips are temporary outputs, not a permanent movie library. Movie Studio provides a per-scene download action. After a successful browser download it asks the owner-controlled runner to delete that job using the DELETE endpoint. The runner must implement that endpoint and an automatic expiry policy; a Worker response alone cannot guarantee that the runner actually erased its files. Saved project metadata must not retain generated video URLs or job IDs.
