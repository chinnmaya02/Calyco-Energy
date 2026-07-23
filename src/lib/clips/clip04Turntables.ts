/**
 * VIDEO 04 — four 4s hover-loop turntables: a single cell, a battery rack,
 * a 20ft container, and an aerial fleet view. 360° seamless rotations.
 */

import {
  bgGradient,
  boxFaces,
  facesCamera,
  glow,
  inQuad,
  mulberry32,
  pathPoly,
  TWO_PI,
  vignette,
  type Camera,
  type ClipDef,
} from "./helpers";
import { drawContainerTurntable } from "./clip01Hero";

const D = 4;
const W = 640;
const H = 432;

const base = {
  duration: D,
  width: W,
  height: H,
  loop: true,
  posterT: 0.4,
  bitrateMbps: 3.2,
};

/* -------------------------------------------------------------- 04a · cell */

export const clip04aCell: ClipDef = {
  ...base,
  id: "04a-cell",
  label: "Cell turntable",
  render(ctx, t, w, h) {
    const u = t / D;
    bgGradient(ctx, w, h, "#05080A", "#030608");
    glow(ctx, w / 2, h * 0.55, w * 0.4, "rgba(0,150,180,1)", 0.12);

    const cx = w / 2;
    const cy = h * 0.54;
    const R = w * 0.105;
    const bodyH = h * 0.56;
    const capH = R * 0.32;

    // ground shadow
    ctx.save();
    ctx.translate(cx, cy + bodyH / 2 + 14);
    ctx.scale(1, 0.18);
    const sh = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 2.4);
    sh.addColorStop(0, "rgba(0,0,0,0.6)");
    sh.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sh;
    ctx.beginPath();
    ctx.arc(0, 0, R * 2.4, 0, TWO_PI);
    ctx.fill();
    ctx.restore();

    // body: static shading (light from upper-left), rotation shown by the
    // wrapped band graphics sweeping across the surface
    const g = ctx.createLinearGradient(cx - R, 0, cx + R, 0);
    g.addColorStop(0, "#31424A");
    g.addColorStop(0.22, "#5A7078");
    g.addColorStop(0.5, "#22343B");
    g.addColorStop(1, "#0D181D");
    ctx.fillStyle = g;
    ctx.fillRect(cx - R, cy - bodyH / 2, R * 2, bodyH);

    // wrapped teal label band with moving seams
    const bandTop = cy - bodyH / 2 + bodyH * 0.18;
    const bandH = bodyH * 0.58;
    const bg = ctx.createLinearGradient(cx - R, 0, cx + R, 0);
    bg.addColorStop(0, "#0E4A54");
    bg.addColorStop(0.25, "#17828C");
    bg.addColorStop(0.55, "#0C3E47");
    bg.addColorStop(1, "#062026");
    ctx.fillStyle = bg;
    ctx.fillRect(cx - R, bandTop, R * 2, bandH);

    // seam lines + tick marks wrapped around the cylinder (this sells the spin)
    const spin = TWO_PI * u;
    for (let i = 0; i < 12; i++) {
      const a = spin + (i * TWO_PI) / 12;
      const s = Math.sin(a);
      const c = Math.cos(a);
      if (c <= 0.02) continue; // back side
      const x = cx + R * s;
      ctx.globalAlpha = 0.5 * c;
      ctx.fillStyle = i % 3 === 0 ? "rgba(184,255,249,0.9)" : "rgba(9,28,33,0.9)";
      ctx.fillRect(x - 1, bandTop + 6, 2, bandH - 12);
      if (i % 3 === 0) {
        ctx.fillStyle = "rgba(184,255,249,0.8)";
        ctx.fillRect(x - 4.5, bandTop + bandH * 0.42, 9, 3);
      }
      ctx.globalAlpha = 1;
    }

    // top cap + terminal
    ctx.fillStyle = "#3A4A52";
    ctx.beginPath();
    ctx.ellipse(cx, cy - bodyH / 2, R, capH, 0, 0, TWO_PI);
    ctx.fill();
    const capG = ctx.createRadialGradient(cx - R * 0.3, cy - bodyH / 2 - 2, 2, cx, cy - bodyH / 2, R);
    capG.addColorStop(0, "#66787F");
    capG.addColorStop(1, "#2A383E");
    ctx.fillStyle = capG;
    ctx.beginPath();
    ctx.ellipse(cx, cy - bodyH / 2, R, capH, 0, 0, TWO_PI);
    ctx.fill();
    ctx.fillStyle = "#0E2A30";
    ctx.beginPath();
    ctx.ellipse(cx, cy - bodyH / 2, R * 0.34, capH * 0.34, 0, 0, TWO_PI);
    ctx.fill();
    const pulse = 0.6 + 0.4 * Math.sin(TWO_PI * u * 2);
    glow(ctx, cx, cy - bodyH / 2, R * 0.9, "rgba(0,229,255,1)", 0.3 * pulse);
    ctx.fillStyle = `rgba(0,229,255,${0.75 * pulse})`;
    ctx.beginPath();
    ctx.ellipse(cx, cy - bodyH / 2, R * 0.16, capH * 0.16, 0, 0, TWO_PI);
    ctx.fill();

    // bottom ellipse edge
    ctx.fillStyle = "#0B1519";
    ctx.beginPath();
    ctx.ellipse(cx, cy + bodyH / 2, R, capH, 0, 0, Math.PI);
    ctx.fill();

    // rim light
    ctx.fillStyle = "rgba(184,255,249,0.5)";
    ctx.fillRect(cx - R - 1.5, cy - bodyH / 2 + 4, 2.5, bodyH - 8);

    vignette(ctx, w, h, 0.5);
  },
};

/* -------------------------------------------------------------- 04b · rack */

export const clip04bRack: ClipDef = {
  ...base,
  id: "04b-rack",
  label: "Rack turntable",
  render(ctx, t, w, h) {
    const u = t / D;
    bgGradient(ctx, w, h, "#05080A", "#030608");
    glow(ctx, w / 2, h * 0.55, w * 0.4, "rgba(0,150,180,1)", 0.12);

    const cam: Camera = {
      cx: w / 2,
      cy: h * 0.52,
      f: 800,
      zOff: 330,
      yaw: TWO_PI * u,
      pitch: 0.12,
      scale: 1.15,
    };

    const faces = boxFaces([0, 0, 0], 62, 142, 48, cam);
    for (const face of faces) {
      if (!facesCamera(face.pts)) continue;
      const [nx, ny, nz] = face.normal;
      pathPoly(ctx, face.pts);
      if (ny < -0.5) {
        ctx.fillStyle = "#152A30";
        ctx.fill();
      } else if (ny > 0.5) {
        ctx.fillStyle = "#04090B";
        ctx.fill();
      } else if (Math.abs(nx) > 0.5) {
        ctx.fillStyle = "#0A181D";
        ctx.fill();
        inQuad(ctx, face.pts, () => {
          ctx.fillStyle = "rgba(255,255,255,0.04)";
          for (let k = 0; k < 10; k++) ctx.fillRect(0.08, 0.06 + k * 0.09, 0.84, 0.045);
        });
      } else {
        // front & back
        const isFront = nz < 0;
        ctx.fillStyle = isFront ? "#0B191E" : "#081114";
        ctx.fill();
        inQuad(ctx, face.pts, () => {
          if (isFront) {
            for (let k = 0; k < 9; k++) {
              const y = 0.045 + k * 0.105;
              ctx.fillStyle = "rgba(16,42,50,0.95)";
              ctx.fillRect(0.06, y, 0.88, 0.088);
              ctx.fillStyle = "rgba(184,255,249,0.16)";
              ctx.fillRect(0.06, y, 0.88, 0.012);
              // handle
              ctx.fillStyle = "rgba(184,255,249,0.25)";
              ctx.fillRect(0.09, y + 0.032, 0.1, 0.02);
              // status LEDs — integer blink frequencies keep the loop seamless
              for (let l = 0; l < 3; l++) {
                const ph = 0.5 + 0.5 * Math.sin(TWO_PI * u * (l + 1) + k * 1.3 + l * 2.1);
                const on = ph > 0.35;
                ctx.fillStyle = l === 0
                  ? `rgba(0,255,163,${on ? 0.9 : 0.15})`
                  : `rgba(0,229,255,${on ? 0.8 : 0.12})`;
                ctx.beginPath();
                ctx.arc(0.78 + l * 0.05, y + 0.044, 0.011, 0, TWO_PI);
                ctx.fill();
              }
            }
          } else {
            // back: cable channels
            ctx.strokeStyle = "rgba(0,229,255,0.22)";
            ctx.lineWidth = 0.014;
            for (let k = 0; k < 3; k++) {
              ctx.beginPath();
              ctx.moveTo(0.2 + k * 0.3, 0.05);
              ctx.bezierCurveTo(0.16 + k * 0.3, 0.4, 0.26 + k * 0.3, 0.6, 0.2 + k * 0.3, 0.95);
              ctx.stroke();
            }
          }
        });
      }
    }

    // ground shadow
    ctx.save();
    ctx.translate(w / 2, h * 0.87);
    ctx.scale(1, 0.16);
    const sh = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.22);
    sh.addColorStop(0, "rgba(0,0,0,0.6)");
    sh.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sh;
    ctx.beginPath();
    ctx.arc(0, 0, w * 0.22, 0, TWO_PI);
    ctx.fill();
    ctx.restore();

    vignette(ctx, w, h, 0.5);
  },
};

/* --------------------------------------------------------- 04c · container */

export const clip04cContainer: ClipDef = {
  ...base,
  id: "04c-container",
  label: "Container turntable",
  render(ctx, t, w, h) {
    drawContainerTurntable(ctx, t, D, w, h);
  },
};

/* ------------------------------------------------------- 04d · fleet aerial */

export const clip04dGrid: ClipDef = {
  ...base,
  id: "04d-grid",
  label: "Fleet aerial at dusk",
  render(ctx, t, w, h) {
    const u = t / D;
    // dusk ground
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#0A0F14");
    g.addColorStop(1, "#050708");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // warm dusk cast from the left
    const warm = ctx.createLinearGradient(0, 0, w, 0);
    warm.addColorStop(0, "rgba(214,140,80,0.10)");
    warm.addColorStop(0.5, "rgba(214,140,80,0)");
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, w, h);

    const cam: Camera = {
      cx: w / 2,
      cy: h * 0.5,
      f: 900,
      zOff: 700,
      yaw: TWO_PI * u,
      pitch: 0.98,
      scale: 1.75,
    };

    // 8 × 5 = 40 containers, sorted far-to-near after rotation
    type Item = { x: number; z: number; depth: number; seed: number };
    const items: Item[] = [];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 8; c++) {
        const x = (c - 3.5) * 62;
        const z = (r - 2) * 66;
        const cy2 = Math.cos(cam.yaw);
        const sy = Math.sin(cam.yaw);
        items.push({ x, z, depth: -(x * sy) + z * cy2, seed: r * 8 + c });
      }
    }
    items.sort((a, b) => a.depth - b.depth);

    for (const it of items) {
      const faces = boxFaces([it.x, 10, it.z], 24, 8, 10, cam);
      for (const face of faces) {
        if (!facesCamera(face.pts)) continue;
        const [nx, ny] = face.normal;
        pathPoly(ctx, face.pts);
        if (ny < -0.5) {
          ctx.fillStyle = "#18333A";
          ctx.fill();
          // roof status light
          const mx = face.pts.reduce((s, p) => s + p[0], 0) / 4;
          const my = face.pts.reduce((s, p) => s + p[1], 0) / 4;
          const rnd = mulberry32(it.seed);
          const k = 1 + Math.floor(rnd() * 2);
          const a = 0.45 + 0.4 * Math.sin(TWO_PI * u * k + rnd() * TWO_PI);
          ctx.fillStyle = `rgba(0,229,255,${a})`;
          ctx.beginPath();
          ctx.arc(mx, my, 1.7, 0, TWO_PI);
          ctx.fill();
        } else if (Math.abs(nx) > 0.5) {
          ctx.fillStyle = nx > 0 ? "#0B1B20" : "#123037";
          ctx.fill();
        } else {
          ctx.fillStyle = "#0D2228";
          ctx.fill();
        }
      }
    }

    // access roads
    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w * 0.36, 0, TWO_PI);
    ctx.stroke();

    glow(ctx, w * 0.2, h * 0.25, w * 0.3, "rgba(214,150,90,1)", 0.08);
    vignette(ctx, w, h, 0.55);
  },
};
