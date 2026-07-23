/**
 * VIDEO 01 — Hero loop (9s, seamless).
 * 20ft container floats over a dark reflective stage, ±15° turntable swing,
 * cyan particle streams flow in, cell rows glow in a travelling wave.
 */

import {
  bgGradient,
  boxFaces,
  clamp,
  facesCamera,
  glow,
  haze,
  inQuad,
  particleStream,
  pathPoly,
  smoothstep,
  topLightCone,
  TWO_PI,
  vignette,
  type Camera,
  type ClipDef,
  type V3,
} from "./helpers";

export type ContainerOpts = {
  /** 0..1 wave phase driving the sequential cell illumination. */
  wavePhase: number;
  /** Extra cyan rim-light on the top edges, 0..1. */
  rim?: number;
  /** Overall interior glow, 0..1. */
  energy?: number;
};

export const CONTAINER = { hw: 150, hh: 66, hd: 62 };

/** Shared 20ft-container renderer (hero loop + tier turntable reuse it). */
export function drawContainer(
  ctx: CanvasRenderingContext2D,
  cam: Camera,
  center: V3,
  { wavePhase, rim = 0.35, energy = 0.8 }: ContainerOpts
) {
  const { hw, hh, hd } = CONTAINER;
  const faces = boxFaces(center, hw, hh, hd, cam);

  for (const face of faces) {
    if (!facesCamera(face.pts)) continue;
    const [nx, ny, nz] = face.normal;

    if (ny < -0.5) {
      // Roof: brightest under the top light, with cooling lines.
      pathPoly(ctx, face.pts);
      ctx.fillStyle = "#12262B";
      ctx.fill();
      inQuad(ctx, face.pts, () => {
        ctx.strokeStyle = "rgba(184,255,249,0.14)";
        ctx.lineWidth = 0.004;
        for (let i = 1; i < 8; i++) {
          ctx.beginPath();
          ctx.moveTo(i / 8, 0.08);
          ctx.lineTo(i / 8, 0.92);
          ctx.stroke();
        }
      });
    } else if (ny > 0.5) {
      pathPoly(ctx, face.pts);
      ctx.fillStyle = "#03080A";
      ctx.fill();
    } else if (Math.abs(nx) > 0.5) {
      // Ends: corrugated steel with a small vent block + status strip.
      pathPoly(ctx, face.pts);
      ctx.fillStyle = nx > 0 ? "#0A181D" : "#0C1C21";
      ctx.fill();
      inQuad(ctx, face.pts, () => {
        ctx.fillStyle = "rgba(255,255,255,0.035)";
        for (let i = 0; i < 6; i++) ctx.fillRect(0.08 + i * 0.15, 0.06, 0.055, 0.88);
        ctx.fillStyle = `rgba(0,229,255,${0.5 + 0.4 * energy})`;
        ctx.fillRect(0.1, 0.82, 0.8, 0.03);
      });
    } else if (nz < -0.5 || nz > 0.5) {
      // Long faces: open bay showing battery cell rows behind glass.
      pathPoly(ctx, face.pts);
      ctx.fillStyle = "#071013";
      ctx.fill();
      inQuad(ctx, face.pts, () => {
        // interior backwall
        ctx.fillStyle = "#050B0D";
        ctx.fillRect(0.02, 0.05, 0.96, 0.9);
        const cols = 8;
        const rows = 3;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const i = r * cols + c;
            const n = cols * rows;
            // travelling wave: each cell peaks once per loop, in order
            const ph = wavePhase * TWO_PI - (i / n) * TWO_PI;
            const b = Math.pow(Math.max(0, Math.sin(ph)), 3);
            const lit = 0.16 + 0.84 * b * energy;
            const x = 0.055 + c * 0.113;
            const y = 0.1 + r * 0.29;
            const g = ctx.createLinearGradient(0, y, 0, y + 0.24);
            g.addColorStop(0, `rgba(${20 + 60 * lit},${120 + 120 * lit},${140 + 115 * lit},${0.25 + 0.75 * lit})`);
            g.addColorStop(1, `rgba(8,30,36,${0.4 + 0.4 * lit})`);
            ctx.fillStyle = g;
            ctx.fillRect(x, y, 0.09, 0.24);
            if (b > 0.05) {
              ctx.fillStyle = `rgba(184,255,249,${0.55 * b})`;
              ctx.fillRect(x, y, 0.09, 0.035);
            }
          }
        }
        // glass mullions + frame
        ctx.fillStyle = "rgba(10,20,24,0.9)";
        for (let i = 1; i < 4; i++) ctx.fillRect(0.25 * i - 0.004, 0.05, 0.008, 0.9);
        ctx.strokeStyle = "rgba(184,255,249,0.16)";
        ctx.lineWidth = 0.006;
        ctx.strokeRect(0.02, 0.05, 0.96, 0.9);
        // glass sheen sweeping with the wave
        const sx = 0.1 + 0.8 * wavePhase;
        const sheen = ctx.createLinearGradient(sx - 0.18, 0, sx + 0.18, 0);
        sheen.addColorStop(0, "rgba(184,255,249,0)");
        sheen.addColorStop(0.5, "rgba(184,255,249,0.05)");
        sheen.addColorStop(1, "rgba(184,255,249,0)");
        ctx.fillStyle = sheen;
        ctx.fillRect(0, 0, 1, 1);
      });
    }
  }

  // Cyan rim light along the roof edges.
  if (rim > 0.02) {
    const top = faces.filter((f) => f.normal[1] < -0.5)[0];
    if (top) {
      pathPoly(ctx, top.pts);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = `rgba(0,229,255,${0.55 * rim})`;
      ctx.lineWidth = 1.6;
      ctx.shadowColor = "rgba(0,229,255,0.9)";
      ctx.shadowBlur = 12 * rim;
      ctx.stroke();
      ctx.restore();
    }
  }
}

const D = 9;

export const clip01Hero: ClipDef = {
  id: "01-hero",
  label: "Hero loop — container turntable",
  duration: D,
  width: 1024,
  height: 1024,
  loop: true,
  posterT: 2.6,
  bitrateMbps: 4.2,
  render(ctx, t, w, h) {
    const u = t / D;
    bgGradient(ctx, w, h, "#05080A", "#020506");
    haze(ctx, w, h, t, D, 0.05);

    const cx = w / 2;
    const floorY = h * 0.795;
    topLightCone(ctx, cx, -h * 0.05, floorY, w * 0.1, w * 0.42, 0.07);

    const bob = Math.sin(TWO_PI * u * 2) * 9;
    const cy = h * 0.52 + bob;
    const cam: Camera = {
      cx,
      cy,
      f: 900,
      zOff: 380,
      yaw: -0.1 + (15 * Math.PI / 180) * Math.sin(TWO_PI * u),
      pitch: 0.15,
      scale: 2.05,
    };

    const wavePhase = u;

    // Reflection first (under the container).
    ctx.save();
    ctx.translate(0, 2 * floorY + 30);
    ctx.scale(1, -1);
    ctx.globalAlpha = 0.16;
    drawContainer(ctx, cam, [0, 0, 0], { wavePhase, rim: 0, energy: 0.7 });
    ctx.restore();
    // Fade the reflection into the floor.
    const fg = ctx.createLinearGradient(0, floorY, 0, h);
    fg.addColorStop(0, "rgba(2,5,6,0.15)");
    fg.addColorStop(0.55, "rgba(2,5,6,0.92)");
    fg.addColorStop(1, "#020506");
    ctx.fillStyle = fg;
    ctx.fillRect(0, floorY - 4, w, h - floorY + 4);

    // Stage glow pool.
    ctx.save();
    ctx.translate(cx, floorY + 26);
    ctx.scale(1, 0.16);
    glow(ctx, 0, 0, w * 0.34, "rgba(0,180,205,1)", 0.16);
    ctx.restore();

    // Particle streams feeding the container from off-screen.
    const inY = cy - 30;
    particleStream(ctx, [-70, h * 0.3], [w * 0.24, h * 0.34], [cx - 130, inY], t, D, {
      count: 30, flow: 2, seed: 11, size: 2.4, alpha: 0.8,
    });
    particleStream(ctx, [w + 70, h * 0.24], [w * 0.78, h * 0.3], [cx + 130, inY - 14], t, D, {
      count: 26, flow: 2, seed: 23, size: 2.2, alpha: 0.7,
    });

    // Ambient energy glow around the unit, breathing with the wave.
    const breathe = 0.5 + 0.5 * Math.sin(TWO_PI * u);
    glow(ctx, cx, cy, w * 0.34, "rgba(0,160,190,1)", 0.10 + 0.05 * breathe);

    drawContainer(ctx, cam, [0, 0, 0], {
      wavePhase,
      rim: 0.3 + 0.25 * breathe,
      energy: 0.85,
    });

    // Dust motes in the light cone (slow, periodic).
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 22; i++) {
      const px = cx + Math.sin(TWO_PI * (u + i * 0.13) + i * 2.1) * w * (0.08 + (i % 5) * 0.05);
      const py = h * 0.16 + ((i * 53) % 100) / 100 * h * 0.5 + Math.sin(TWO_PI * u + i) * 8;
      const a = 0.05 + 0.05 * Math.sin(TWO_PI * (u * 2 + i * 0.31));
      ctx.globalAlpha = clamp(a, 0, 1) * smoothstep(0, 0.1, Math.abs(px - cx) / w + 0.02);
      ctx.fillStyle = "#B8FFF9";
      ctx.beginPath();
      ctx.arc(px, py, 1.1, 0, TWO_PI);
      ctx.fill();
    }
    ctx.restore();

    vignette(ctx, w, h, 0.55);
  },
};

/** Small centered badge variant used by the tier turntable (clip 04c). */
export function drawContainerTurntable(
  ctx: CanvasRenderingContext2D,
  t: number,
  D4: number,
  w: number,
  h: number
) {
  const u = t / D4;
  bgGradient(ctx, w, h, "#05080A", "#030608");
  glow(ctx, w / 2, h * 0.58, w * 0.42, "rgba(0,150,180,1)", 0.12);
  const cam: Camera = {
    cx: w / 2,
    cy: h * 0.52,
    f: 900,
    zOff: 420,
    yaw: TWO_PI * u,
    pitch: 0.2,
    scale: 0.78 * (w / 640),
  };
  drawContainer(ctx, cam, [0, 0, 0], { wavePhase: u, rim: 0.4, energy: 0.8 });
  // ground shadow
  ctx.save();
  ctx.translate(w / 2, h * 0.78);
  ctx.scale(1, 0.14);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.3);
  g.addColorStop(0, "rgba(0,0,0,0.55)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, w * 0.3, 0, TWO_PI);
  ctx.fill();
  ctx.restore();
  vignette(ctx, w, h, 0.5);
}
