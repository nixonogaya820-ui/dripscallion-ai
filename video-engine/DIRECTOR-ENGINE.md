# DRIPSCALLION Movie Director Engine

## Purpose

The Movie Director Engine is the production-planning layer inside DRIPSCALLION AI Movie Studio. It runs independently of the video model so screenplay planning and continuity work can be developed on the current laptop without attempting heavy video inference.

It does not render video and must never label still images as video.

## Inputs

A movie project may provide:

- Movie idea and title
- Genre, target runtime, setting, and visual direction
- Language and per-character dialect/accent preferences
- Dialogue pace and acting style
- Character descriptions or reference-image identifiers
- User-supplied story rules and required events

## Production package

The Director Engine should produce one structured package with:

1. **Project bible** — title, logline, genre, runtime target, setting, visual language.
2. **Character bible** — stable character IDs, names, roles, appearance, wardrobe, personality, voice profile, and reference-image association.
3. **Location bible** — stable location IDs, geography, time of day, weather, lighting, and recurring set details.
4. **Scene plan** — ordered scenes with scene IDs, duration estimates, location IDs, character IDs, objective, action beats, dialogue, performance direction, camera plan, and transitions.
5. **Continuity ledger** — character wardrobe, props, injuries or other story-state changes (described non-graphically), location state, timeline, and unresolved continuity checks.
6. **Audio plan** — dialogue, ambience, music mood, and sound-effect cues, with timing notes. The plan must not claim audio has been rendered.
7. **Video-generation brief** — a separate motion-focused prompt for each scene, describing continuous action, character movement, interactions, environment movement, camera movement, and timing.
8. **Reference-frame brief** — a separate still-image prompt for visual reference only. It must be explicitly distinguished from the video-generation brief.

## Stable identifiers

Use stable IDs such as `char_job`, `loc_market`, and `scene_001`. Reuse the same character and location IDs across the project. Do not identify a character only by a changing display name.

## Scene record contract

Each scene should follow this logical shape:

```json
{
  "scene_id": "scene_001",
  "title": "The Market Warning",
  "duration_seconds": 8,
  "location_id": "loc_market",
  "character_ids": ["char_job", "char_amanda"],
  "story_goal": "Deliver a warning and establish the next objective.",
  "action_beats": [
    "Job crosses the busy market.",
    "Amanda approaches and speaks quietly.",
    "Both turn toward the road as a distant commotion draws attention."
  ],
  "dialogue": [
    {
      "character_id": "char_amanda",
      "text": "We need to leave before sunset.",
      "language": "English",
      "delivery": "urgent, natural pace"
    }
  ],
  "performance_direction": "Natural eye-lines, believable gestures, clear turn-taking.",
  "camera_plan": "Medium tracking shot, then a controlled over-the-shoulder angle.",
  "ambience": ["busy market crowd", "distant birds"],
  "music_cue": "Low, restrained suspense; no vocals.",
  "sound_effects": ["footsteps on packed earth"],
  "reference_frame_prompt": "One photorealistic frozen frame; not a video.",
  "video_action_prompt": "A continuous live-action event with visible character and camera movement."
}
```

The example is a schema illustration only, not a rendered scene.

## Continuity rules

- Assign each character one stable ID and preserve identity, appearance, voice profile, and wardrobe unless the story explicitly changes them.
- Track wardrobe and prop changes by scene; do not silently reset them.
- Track scene order, time of day, weather, location state, and who knows each story fact.
- Reuse approved character/location reference assets where available.
- If a required detail is missing or contradictory, flag it for review rather than inventing a silent correction.
- Keep dialogue language and dialect attached to each character's line.
- Dialogue speed and physical movement speed are separate controls.

## Resource and privacy rules

- Director planning must not require a local GPU video model.
- Do not download large model weights to the user's laptop as part of planning.
- Do not add permanent storage for generated video files. Generated clips are temporary and are downloaded by the owner, then deleted by the runner.
- Keep project metadata and continuity records separate from temporary video output files.
- Do not introduce paid APIs, hosted GPU services, or automatic paid fallbacks.
- Never claim a scene, soundtrack, or video has been rendered unless a real generation process returned the corresponding asset.

## Video runner boundary

The Director Engine prepares scene jobs. The separate owner-controlled video runner performs model inference through the API contract documented in `README.md`. The Cloudflare Worker remains the application gateway; it is not the GPU.

## Implementation sequence

1. Define and validate the production-package schema.
2. Generate the project bible, character bible, location bible, and scene plan from the user's story.
3. Add continuity checks and a review/edit step before generation.
4. Generate separate still-reference and motion prompts for each scene.
5. Hand approved motion prompts to the self-hosted video runner only when a compatible GPU host is configured.
6. Add audio generation/rendering only after a real, permitted audio pipeline is configured.

## Completion criteria

The Director Engine is ready for its first integration when it can return a valid production package, preserve stable IDs across scenes, flag continuity conflicts, and clearly distinguish planning assets from rendered media.