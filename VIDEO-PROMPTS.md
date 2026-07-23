# Calyco — Video Asset Prompts & Pipeline

Six video slots ship with the redesign. The repo currently contains
**procedurally rendered stand-ins** (canvas → MediaRecorder, see
`scripts/render-videos.mjs` and `src/lib/clips/`) that match every brief's
motion design. To upgrade any slot to real gen-AI footage, generate with the
prompts below and drop the files into `public/videos/` **under the same
names** — the UI needs no code change.

> **Style anchor — prepend to every prompt:**
> *"Dark studio environment, near-black background #060809, single soft
> top-light, cinematic product photography style, cyan #00E5FF energy
> accents, subtle volumetric haze, photoreal 3D render, no text, no logos,
> 4K."*

| Slot | Files (in `public/videos/`) | Duration | Playback |
|---|---|---|---|
| VIDEO 01 · Hero loop | `video-01-hero.{webm,mp4}` + `-poster.jpg` | 8–10 s seamless | autoplay muted loop |
| VIDEO 02 · Exploded assembly | `video-02-explode.*` | 12 s | scrubbed by scroll (live canvas) |
| VIDEO 03A · Day charging | `video-03a-day.*` | 10 s loop | autoplay muted loop |
| VIDEO 03B · Night discharging | `video-03b-night.*` | 10 s loop | autoplay muted loop |
| VIDEO 04 · Tier turntables | `video-04a-cell.*`, `video-04b-rack.*`, `video-04c-container.*`, `video-04d-grid.*` | 4 s loops | play on hover |
| VIDEO 05 · Calyco OS capture | `video-05-os.*` | 10 s | plays once in view, holds last frame |
| VIDEO 06 · CTA aerial | `video-06-aerial.*` | 12 s loop | background loop under dark overlay |

---

## VIDEO 01 — Hero loop (8–10 s, seamless)

> [style anchor] A 20ft battery storage container floats slightly above a
> dark reflective stage, slow turntable rotation of 15 degrees and back. Thin
> streams of glowing cyan particles flow into the container from off-screen;
> inside, rows of battery cells illuminate one by one in a wave. Loop ends
> where it began.

## VIDEO 02 — Exploded assembly (12 s, scrubbed by scroll)

> [style anchor] A battery container disassembles vertically in slow motion:
> roof lifts, then cooling plates, inverter module, battery racks, modules,
> finally a grid of individual cells — each layer separating with 20 cm gaps
> and pausing, lit by a cyan rim light as it detaches. Camera slowly orbits
> 30 degrees. Ends fully exploded, holds 1 second, reassembles.

Deliver as a **frame-exact clip**. Note: the site scrubs this sequence as a
live canvas render (`src/lib/clips/clip02Explode.ts`) because video seeking
is never frame-smooth; the exported file is for reels/social and as the
poster source. If you replace it with a gen-AI clip, keep the same timeline
(explode 0–7.4 s, hold to 8.4 s, reassemble to 12 s) so a future
video-scrub swap stays possible. For real video scrubbing, encode all-intra:
`ffmpeg -i in.mp4 -c:v libx264 -g 1 -crf 20 out.mp4`.

## VIDEO 03A — Day charging loop (10 s)

> [style anchor] Minimal isometric diorama: solar panels and a wind turbine
> on the left, a glowing teal battery cube center, city skyline right. A warm
> sun arcs overhead; streams of light particles flow from panels and turbine
> into the cube, which brightens as a thin charge bar fills along its edge.

## VIDEO 03B — Night discharging loop (10 s)

> [style anchor] Same isometric diorama at night, deep blue palette, moon
> overhead. Particle stream reverses: cyan light flows from the battery cube
> into the city; skyscraper windows light up one by one. Charge bar slowly
> drains.

## VIDEO 04 — Tier turntables (4 × 4 s hover loops)

One prompt, four subjects:

> [style anchor] 360-degree turntable of **[a single cylindrical battery
> cell / a server-style battery rack with glowing status LEDs / a 20ft
> storage container / an aerial view of 40 containers in rows at dusk]**,
> perfectly centered, seamless rotation loop.

Files, in order: `video-04a-cell`, `video-04b-rack`, `video-04c-container`,
`video-04d-grid`.

## VIDEO 05 — Calyco OS screen capture (10 s, plays once)

**Not gen-AI** — record a motion comp (After Effects / Rive / the procedural
version in `src/lib/clips/clip05Os.ts`) of the dashboard: fleet map pans, a
price-spike marker pulses, a "Dispatch" event fires, the revenue sparkline
ticks up, SOC dial drops 3 %. Hold last frame.

## VIDEO 06 — CTA aerial (12 s loop)

> [style anchor] Slow drone push-in over a large battery storage site at
> dusk, rows of containers with soft cyan status lights, mountains on the
> horizon, golden-hour haze, gentle forward dolly, loopable.

---

## Export spec (applies to every file)

- **Formats:** H.265/HEVC MP4 (`hvc1`, mp4 faststart) **and** WebM VP9.
  The `<video>` sources list WebM first, MP4 second.
- **Budget:** ≤ 6 MB per file.
- **Poster:** one JPEG per video (`{base}-poster.jpg`), used as the `poster`
  attribute and for the design-file slots.
- **Markup contract** (already implemented in
  `src/components/redesign/VideoSlot.tsx`): `autoplay muted loop playsinline`,
  poster set, videos pause off-screen, and everything stays paused under
  `prefers-reduced-motion` (poster shows instead).

### Encode commands (with ffmpeg installed)

```bash
# HEVC MP4 (Apple-compatible hvc1 tag) + faststart
ffmpeg -i in.mov -c:v libx265 -crf 26 -preset slow -tag:v hvc1 \
  -movflags +faststart -an video-XX.mp4

# WebM VP9
ffmpeg -i in.mov -c:v libvpx-vp9 -crf 34 -b:v 0 -row-mt 1 -an video-XX.webm

# Poster frame (pick a strong beat, e.g. 2.6s)
ffmpeg -ss 2.6 -i in.mov -frames:v 1 -q:v 3 video-XX-poster.jpg
```

Without ffmpeg (this machine): `scripts/render-videos.mjs` records VP9 WebM +
H.264 MP4 via Chromium's MediaRecorder, then converts MP4 → HEVC with macOS
`avconvert` (`PresetHEVC1920x1080`) when the result stays within budget.

```bash
npm run render:videos              # all clips
npm run render:videos -- 01-hero   # one clip
```

Preview any clip in the browser at `/video-lab?clip=01-hero`.
