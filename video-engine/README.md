# DRIPSCALLION Video Engine

This folder defines the self-hosted video-generation path for DRIPSCALLION AI Movie Studio.

## Integrated animation and photo-to-animation

Animation controls now live directly inside the existing Movie Studio. There is no separate 3D Cartoon Studio tab in the app navigation. Movie Studio includes:
- Clean 2D cartoon animation direction with original human and animal characters.
- Cinematic 3D animation direction with consistent original character descriptions.
- An upload-picture panel that sends an optional JPEG/PNG/WebP reference image to the video runner for image-conditioned MP4 animation.
- A motion prompt describing what should happen after the reference frame.

The photo-animation route uses the single configured video runner directly. It is not yet dispatched through the multi-GPU movie orchestrator. The model is instructed to preserve the source person's appearance, but generated frames can still vary and exact identity preservation is not guaranteed.

## Multi-GPU deployment package

The initial multi-GPU topology is now included:
- `orchestrator/movie_orchestrator.py` coordinates movie jobs and dispatches separate scenes across available runners.
- `runner/app.py` is the CUDA/Wan2.2 scene worker.
- `orchestrator/Dockerfile` and `runner/Dockerfile` build the services.
- `docker-compose.yml` defines two separate GPU runners (GPU 0 and GPU 1) plus the orchestrator.
- `.env.example` lists the three independent secrets required.

The orchestrator and runners communicate over the private Docker network. The runner's temporary file URL is therefore an internal service URL, not a public URL. The Cloudflare Worker connects only to the orchestrator's public HTTPS endpoint.

### Host prerequisites

This is a deployment package, not a hosted GPU service. It does not provision or rent hardware. The host must have:
- Two compatible NVIDIA CUDA GPUs, each with enough VRAM for the selected Wan2.2 TI2V-5B inference settings.
- Current NVIDIA drivers and NVIDIA Container Toolkit.
- Docker Engine and Docker Compose with GPU device reservations supported.
- Enough local disk for the model checkpoint, temporary scenes and assembled output.

The sample Compose file assigns physical GPU index 0 to runner 1 and index 1 to runner 2. Change the device IDs if the host uses different indices. One runner is one independent GPU process; multiple GPUs improve scene throughput, not the duration of an individual generated scene.

### Deploy

1. Copy `.env.example` to `.env` and set three different strong random secrets.
2. Download/place the compatible Wan2.2 TI2V-5B model checkpoint in `./models/Wan2.2-TI2V-5B`. The runner image clones the upstream Wan2.2 source and installs its Python requirements during image build; model weights are not bundled.
3. Install NVIDIA Container Toolkit on the GPU host.
4. From this directory, build and start the stack:

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f movie-orchestrator
```

5. Check `http://localhost:8080/health`. A ready response requires a configured orchestrator token and at least one healthy runner. Each runner health check requires CUDA, model files, token and its internal file URL to be ready.
6. Expose the orchestrator on HTTPS using a secured reverse proxy or tunnel. Do not expose the GPU runner ports publicly.

### Connect the Cloudflare Worker

Set Worker secrets/variables:
- `MOVIE_ORCHESTRATOR_URL`: public HTTPS base URL of the orchestrator, without a trailing slash.
- `MOVIE_ORCHESTRATOR_TOKEN`: the same value as `MOVIE_ORCHESTRATOR_TOKEN` in the host's `.env`.

Keep all runner tokens server-side. Never put these secrets in browser JavaScript.

## Existing project rules and limits

- No paid external video API fallback is used.
- Cloudflare Workers are the app/API gateway, not the GPU host for a large video diffusion model.
- The current Movie Studio director still prepares exactly six scenes, and its current submission uses six-second scenes. This is only a short preview, not a 10–90 minute movie.
- The orchestrator assembles one silent MP4. Dialogue, consistent character voices, music, ambience, sound effects, subtitles and final audio mix are not implemented.
- Scene jobs are limited to 4–12 seconds each. A duration-aware planner, large-job batching, persistent/resumable job state and a complete full-length production workflow remain to be implemented.
- The orchestrator's job registry is currently in memory; restarting it loses active job status. Do not call this production-ready until persistent job state, retry/cancellation and real GPU render tests are added.
- Free GPU services may impose quotas, sleep or stop long-running jobs. No unlimited free compute is promised.
- Do not claim GPUs are connected until the host is deployed, health checks report ready and a real render has succeeded.
