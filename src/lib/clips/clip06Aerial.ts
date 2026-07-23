/**
 * VIDEO 06 — CTA aerial (12s seamless loop).
 * Slow drone push-in over a container site at dusk: rows of containers with
 * cyan status lights, mountain horizon, golden-hour haze. The camera advances
 * exactly one row pitch per loop, so the dolly is endless.
 */

import {
  fract,
  glow,
  mulberry32,
  smoothstep,
  TWO_PI,
  vignette,
  type ClipDef,
} from "./helpers";

const D = 12;
const W = 1600;
const H = 900;
const HORIZON = H * 0.42;
const CAM_H = 150; // camera height, scene units
const F = 620; // focal
const PITCH = 170; // row spacing (one loop = one pitch)

export const clip06Aerial: ClipDef = {
  id: "06-aerial",
  label: "CTA aerial dusk loop",
  duration: D,
  width: W,
  height: H,
  loop: true,
  posterT: 3,
  bitrateMbps: 3.8,
  render(ctx, t, w, h) {
    const u = t / D;

    // sky
    const sky = ctx.createLinearGradient(0, 0, 0, HORIZON + 30);
    sky.addColorStop(0, "#070C16");
    sky.addColorStop(0.5, "#141425");
    sky.addColorStop(0.82, "#33201A");
    sky.addColorStop(1, "#59331C");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, HORIZON + 30);

    // sun glow at the horizon
    glow(ctx, w * 0.62, HORIZON - 6, w * 0.3, "rgba(232,150,80,1)", 0.4);
    glow(ctx, w * 0.62, HORIZON - 6, w * 0.12, "rgba(255,205,140,1)", 0.5);

    // mountains, two silhouette layers
    const rnd = mulberry32(3);
    for (let layer = 0; layer < 2; layer++) {
      ctx.fillStyle = layer === 0 ? "#141118" : "#0C0A10";
      ctx.beginPath();
      ctx.moveTo(0, HORIZON + 6 + layer * 8);
      let x = 0;
      while (x < w) {
        const peakW = 130 + rnd() * 190;
        const peakH = (layer === 0 ? 60 : 34) * (0.5 + rnd());
        ctx.lineTo(x + peakW / 2, HORIZON + 6 + layer * 8 - peakH);
        x += peakW;
      }
      ctx.lineTo(w, HORIZON + 6 + layer * 8);
      ctx.closePath();
      ctx.fill();
    }

    // ground base
    const ground = ctx.createLinearGradient(0, HORIZON, 0, h);
    ground.addColorStop(0, "#191210");
    ground.addColorStop(0.16, "#0B0A0C");
    ground.addColorStop(1, "#040607");
    ctx.fillStyle = ground;
    ctx.fillRect(0, HORIZON, w, h - HORIZON);

    const cx = w / 2 + Math.sin(TWO_PI * u) * 12; // gentle periodic sway
    const zShift = fract(u) * PITCH;

    // project a ground point (xw, zw) → screen
    const proj = (xw: number, zw: number): [number, number, number] => {
      const k = F / zw;
      return [cx + xw * k, HORIZON + CAM_H * k, k];
    };

    // container rows, far to near
    const lanes = [-330, -240, -150, 150, 240, 330, -480, 480];
    for (let row = 26; row >= 1; row--) {
      const zw = row * PITCH - zShift + 60;
      if (zw < 40) continue;
      const fog = 1 - smoothstep(6 * PITCH, 24 * PITCH, zw);
      for (const lane of lanes) {
        const [sx, sy, k] = proj(lane, zw);
        const cw = 96 * k;
        const chh = 30 * k;
        const cd = 26 * k;
        if (sx < -cw || sx > w + cw) continue;
        // body
        ctx.globalAlpha = 0.25 + 0.75 * fog;
        ctx.fillStyle = "#101D22";
        ctx.fillRect(sx - cw / 2, sy - chh, cw, chh);
        // dusk-lit roof
        ctx.fillStyle = `rgba(120,80,52,${0.5 * fog + 0.12})`;
        ctx.fillRect(sx - cw / 2, sy - chh - cd * 0.4, cw, cd * 0.4);
        // warm side catch on the sun side
        ctx.fillStyle = `rgba(190,120,70,${0.30 * fog})`;
        ctx.fillRect(sx + cw / 2 - cw * 0.08, sy - chh, cw * 0.08, chh);
        // cyan status light
        const tw = 0.55 + 0.45 * Math.sin(TWO_PI * (zw / PITCH) * 0.5 + lane);
        ctx.fillStyle = `rgba(0,229,255,${(0.35 + 0.6 * tw) * fog})`;
        ctx.fillRect(sx - cw / 2 + cw * 0.06, sy - chh * 0.62, Math.max(1.2, cw * 0.025), Math.max(1.2, chh * 0.16));
        if (k > 0.9) glow(ctx, sx - cw / 2 + cw * 0.06, sy - chh * 0.55, 14 * k, "rgba(0,229,255,1)", 0.25 * fog);
        ctx.globalAlpha = 1;
      }
      // corridor edge lines
      const [lx1, ly1] = proj(-90, zw);
      const [lx2] = proj(90, zw);
      ctx.fillStyle = `rgba(255,255,255,${0.05 * fog})`;
      ctx.fillRect(lx1, ly1, lx2 - lx1, Math.max(1, 1.6 * (F / zw)));
    }

    // golden-hour haze band above the horizon
    const hz = ctx.createLinearGradient(0, HORIZON - 46, 0, HORIZON + 90);
    hz.addColorStop(0, "rgba(232,164,92,0)");
    hz.addColorStop(0.5, "rgba(232,164,92,0.16)");
    hz.addColorStop(1, "rgba(232,164,92,0)");
    ctx.fillStyle = hz;
    ctx.fillRect(0, HORIZON - 46, w, 140);

    // drifting haze wisps (periodic)
    glow(ctx, w * (0.3 + 0.05 * Math.sin(TWO_PI * u)), HORIZON + 60, w * 0.3, "rgba(180,120,80,1)", 0.05);
    glow(ctx, w * (0.75 - 0.04 * Math.sin(TWO_PI * u + 2)), HORIZON + 110, w * 0.26, "rgba(120,90,80,1)", 0.05);

    vignette(ctx, w, h, 0.5);
  },
};
