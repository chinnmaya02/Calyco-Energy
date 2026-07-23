/**
 * VIDEO 02 — Exploded assembly (12s, frame-exact).
 * The container disassembles vertically: cooling roof → BMS → inverter →
 * racks → modules → a grid of individual cells. Each layer detaches with a
 * cyan rim-light flash while the camera orbits ~30°. Fully exploded at 7.4s,
 * holds 1s, then reassembles.
 *
 * The same render() is scrubbed live by scroll in the "Inside the container"
 * section (t = progress · EXPLODE_SCRUB_END), which is what "frame-exact"
 * scrubbing needs — no video seeking involved.
 */

import {
  bell,
  bgGradient,
  boxFaces,
  easeInOutCubic,
  facesCamera,
  glow,
  haze,
  inQuad,
  lerp,
  pathPoly,
  smoothstep,
  topLightCone,
  vignette,
  type Camera,
  type ClipDef,
  type V3,
} from "./helpers";

const D = 12;
/** Scrub the live section over explode + hold only (0 → fully exploded). */
export const EXPLODE_SCRUB_END = 8.4;

type Slab = {
  /** matches redesign.ts explodedContent.layers order */
  name: string;
  hh: number;
  tint: [string, string];
  detachAt: number;
};

const HW = 150;
const HD = 62;
const GAP = 40;

const SLABS: Slab[] = [
  { name: "Cooling", hh: 8, tint: ["#14343B", "#0C2127"], detachAt: 0.6 },
  { name: "BMS", hh: 5, tint: ["#1C4D80", "#123253"], detachAt: 1.75 },
  { name: "Inverter / PCS", hh: 12, tint: ["#0F3E46", "#0A272C"], detachAt: 2.9 },
  { name: "Battery Racks", hh: 17, tint: ["#0D2A31", "#081A1F"], detachAt: 4.05 },
  { name: "Modules", hh: 13, tint: ["#0C242B", "#071518"], detachAt: 5.2 },
  { name: "Cells", hh: 10, tint: ["#123A42", "#0A2228"], detachAt: 6.35 },
];

const DETACH_DUR = 1.0;
const HOLD_START = SLABS[5].detachAt + DETACH_DUR; // 7.35
const REASSEMBLE_AT = 8.4;
const REASSEMBLE_DUR = 3.1;

/** Rest (stacked) center-y of slab i, top slab first; y grows downward. */
function restY(i: number) {
  let y = -66;
  for (let k = 0; k < i; k++) y += SLABS[k].hh * 2 + 1;
  return y + SLABS[i].hh;
}

/** 0..1 detach progress of slab i at time t (handles hold + reassembly). */
function detachProgress(i: number, t: number) {
  const s = SLABS[i];
  const out = easeInOutCubic((t - s.detachAt) / DETACH_DUR);
  if (t < REASSEMBLE_AT) return out;
  // reassemble bottom-first, slightly staggered
  const back = easeInOutCubic(
    (t - REASSEMBLE_AT - (5 - i) * 0.18) / (REASSEMBLE_DUR - 0.9)
  );
  return out * (1 - back);
}

/** Index of the most recently detached layer, -1 before the first. Drives the UI list. */
export function explodeActiveLayer(t: number): number {
  let active = -1;
  SLABS.forEach((s, i) => {
    if (t >= s.detachAt + 0.25) active = i;
  });
  if (t >= REASSEMBLE_AT) {
    // walking back down as layers re-seat
    for (let i = 5; i >= 0; i--) {
      if (detachProgress(i, t) > 0.4) return i;
    }
    return -1;
  }
  return active;
}

function drawSlab(
  ctx: CanvasRenderingContext2D,
  cam: Camera,
  center: V3,
  hw: number,
  hh: number,
  hd: number,
  tint: [string, string],
  rim: number,
  detail: (face: "front" | "top", q: [number, number][]) => void
) {
  const faces = boxFaces(center, hw, hh, hd, cam);
  for (const face of faces) {
    if (!facesCamera(face.pts)) continue;
    const [nx, ny, nz] = face.normal;
    pathPoly(ctx, face.pts);
    if (ny < -0.5) {
      ctx.fillStyle = tint[0];
      ctx.fill();
      detail("top", face.pts);
    } else if (ny > 0.5) {
      ctx.fillStyle = "#03080A";
      ctx.fill();
    } else if (Math.abs(nx) > 0.5) {
      ctx.fillStyle = nx > 0 ? tint[1] : tint[0];
      ctx.fill();
    } else if (nz < -0.5 || nz > 0.5) {
      const ys = face.pts.map((p) => p[1]);
      const g = ctx.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys));
      g.addColorStop(0, tint[0]);
      g.addColorStop(1, tint[1]);
      ctx.fillStyle = g;
      ctx.fill();
      detail("front", face.pts);
    }
    if (rim > 0.02 && ny < -0.5) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = `rgba(0,229,255,${0.85 * rim})`;
      ctx.lineWidth = 1.5;
      ctx.shadowColor = "rgba(0,229,255,1)";
      ctx.shadowBlur = 14 * rim;
      pathPoly(ctx, face.pts);
      ctx.stroke();
      ctx.restore();
    }
  }
}

export const clip02Explode: ClipDef = {
  id: "02-explode",
  label: "Exploded assembly — scroll scrubbed",
  duration: D,
  width: 1024,
  height: 960,
  loop: false,
  posterT: 7.9,
  bitrateMbps: 4.0,
  render(ctx, t, w, h) {
    bgGradient(ctx, w, h, "#060A0D", "#020506");
    haze(ctx, w, h, t, D, 0.045);
    const cx = w / 2;
    topLightCone(ctx, cx, -h * 0.04, h * 0.9, w * 0.09, w * 0.4, 0.05);

    const cam: Camera = {
      cx,
      cy: h * 0.52,
      f: 950,
      zOff: 430,
      yaw: lerp(-0.38, 0.14, t / D), // ~30° orbit over the clip
      pitch: 0.3,
      scale: 1.9,
    };

    // recenter the stack as it expands
    const globalShift = SLABS.reduce((s, _sl, i) => s + detachProgress(i, t) * GAP * (5 - i), 0) / 6;

    // draw far-to-near by slab depth after rotation: with small yaw, order by z
    // (slabs never overlap in x/z, so painter order by y works for our camera)
    const order = [...SLABS.keys()];

    for (const i of order) {
      const s = SLABS[i];
      const p = detachProgress(i, t);
      const lift = p * GAP * (5 - i);
      const y = restY(i) - lift + globalShift * 0.55;
      const rim = bell(t, s.detachAt + DETACH_DUR * 0.55, 0.55) +
        (t > REASSEMBLE_AT ? bell(detachProgress(i, t), 0.5, 0.35) * 0.4 : 0);

      if (i === 5) {
        // Cells layer: splits into a grid of individual cells as it detaches.
        const spread = smoothstep(0.25, 1, p);
        const cols = 8;
        const rowsZ = 2;
        for (let rz = 0; rz < rowsZ; rz++) {
          for (let c = 0; c < cols; c++) {
            const fx = (c / (cols - 1) - 0.5) * 2; // -1..1
            const fz = (rz / (rowsZ - 1) - 0.5) * 2;
            const cellHw = (HW * 0.82) / cols;
            const cellHd = HD * 0.34;
            const x = fx * (HW * 0.78 + spread * 26);
            const z = fz * (HD * 0.5 + spread * 22);
            drawSlab(
              ctx,
              cam,
              [x, y + Math.sin((c + rz * 3) * 1.7) * spread * 6, z],
              cellHw * (1 - 0.18 * spread),
              s.hh,
              cellHd,
              ["#155059", "#0B2A30"],
              rim * 0.8,
              (kind, q) => {
                if (kind !== "front") return;
                inQuad(ctx, q, () => {
                  const litG = ctx.createLinearGradient(0, 0, 0, 1);
                  litG.addColorStop(0, `rgba(0,229,255,${0.25 + 0.45 * spread})`);
                  litG.addColorStop(0.25, "rgba(0,229,255,0.04)");
                  litG.addColorStop(1, "rgba(0,0,0,0)");
                  ctx.fillStyle = litG;
                  ctx.fillRect(0, 0, 1, 1);
                });
              }
            );
          }
        }
        continue;
      }

      drawSlab(ctx, cam, [0, y, 0], HW, s.hh, HD, s.tint, rim, (kind, q) => {
        inQuad(ctx, q, () => {
          if (kind === "front") {
            if (i === 0) {
              // cooling: pipe runs
              ctx.strokeStyle = "rgba(184,255,249,0.2)";
              ctx.lineWidth = 0.02;
              for (let k = 0; k < 4; k++) {
                ctx.beginPath();
                ctx.moveTo(0.05 + k * 0.24, 0.5);
                ctx.lineTo(0.21 + k * 0.24, 0.5);
                ctx.stroke();
              }
            } else if (i === 1) {
              // BMS: small indicator ticks
              for (let k = 0; k < 12; k++) {
                ctx.fillStyle = k % 3 === 0 ? "rgba(0,255,163,0.8)" : "rgba(0,229,255,0.35)";
                ctx.fillRect(0.05 + k * 0.078, 0.36, 0.02, 0.28);
              }
            } else if (i === 2) {
              // inverter: heat-sink fins
              ctx.fillStyle = "rgba(255,255,255,0.05)";
              for (let k = 0; k < 18; k++) ctx.fillRect(0.03 + k * 0.054, 0.12, 0.022, 0.76);
            } else if (i === 3) {
              // racks: cabinet doors with handles
              for (let k = 0; k < 5; k++) {
                ctx.strokeStyle = "rgba(184,255,249,0.14)";
                ctx.lineWidth = 0.008;
                ctx.strokeRect(0.03 + k * 0.19, 0.1, 0.17, 0.8);
                ctx.fillStyle = "rgba(0,229,255,0.5)";
                ctx.fillRect(0.045 + k * 0.19, 0.44, 0.012, 0.12);
              }
            } else if (i === 4) {
              // modules: two rows of trays
              for (let r = 0; r < 2; r++)
                for (let k = 0; k < 6; k++) {
                  ctx.fillStyle = "rgba(0,229,255,0.10)";
                  ctx.fillRect(0.035 + k * 0.158, 0.12 + r * 0.46, 0.13, 0.32);
                  ctx.fillStyle = "rgba(184,255,249,0.35)";
                  ctx.fillRect(0.035 + k * 0.158, 0.12 + r * 0.46, 0.13, 0.05);
                }
            }
          }
        });
      });
    }

    // ambient glow behind the stack
    glow(ctx, cx, h * 0.5, w * 0.36, "rgba(0,150,180,1)", 0.09);

    // floor pool
    ctx.save();
    ctx.translate(cx, h * 0.9);
    ctx.scale(1, 0.13);
    glow(ctx, 0, 0, w * 0.3, "rgba(0,170,200,1)", 0.13);
    ctx.restore();

    vignette(ctx, w, h, 0.55);
  },
};

export { HOLD_START as EXPLODE_HOLD_START };
