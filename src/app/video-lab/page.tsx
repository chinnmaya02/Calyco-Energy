"use client";

/**
 * Dev-only clip lab. Renders one procedural clip (?clip=01-hero) on canvas
 * and exposes window.__calycoRecord() which captures it with MediaRecorder
 * (VP9 WebM + MP4 where supported) plus a poster JPEG. Driven headlessly by
 * scripts/render-videos.mjs; also handy in a normal browser to eyeball a clip.
 */

import { useEffect, useRef, useState } from "react";
import { clipById, clips, type ClipDef } from "@/lib/clips";

type RecordResult = {
  webmB64: string;
  mp4B64: string | null;
  mp4Mime: string | null;
  posterB64: string;
  droppedMs: number;
};

declare global {
  interface Window {
    __labReady?: boolean;
    __calycoRecord?: () => Promise<RecordResult>;
  }
}

function blobToB64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve((r.result as string).split(",")[1]);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}

function recordOnce(
  clip: ClipDef,
  canvas: HTMLCanvasElement,
  mime: string,
  fps: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return reject(new Error("no 2d context"));
    clip.render(ctx, 0, clip.width, clip.height);

    const stream = canvas.captureStream(fps);
    const rec = new MediaRecorder(stream, {
      mimeType: mime,
      videoBitsPerSecond: clip.bitrateMbps * 1_000_000,
    });
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onerror = () => reject(new Error(`recorder error for ${mime}`));
    rec.onstop = () => resolve(new Blob(chunks, { type: mime }));

    rec.onstart = () => {
      const t0 = performance.now();
      const tick = () => {
        const t = (performance.now() - t0) / 1000;
        if (t >= clip.duration) {
          // final frame exactly at the end (loops: duration ≈ frame 0)
          clip.render(
            ctx,
            clip.loop ? 0 : clip.duration - 0.001,
            clip.width,
            clip.height
          );
          // give the stream a beat to grab the last frame
          setTimeout(() => rec.stop(), 120);
          return;
        }
        clip.render(ctx, t, clip.width, clip.height);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    rec.start();
  });
}

export default function VideoLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [clipId, setClipId] = useState<string | null>(null);
  const [status, setStatus] = useState("boot");
  const clip = clipId ? clipById(clipId) : undefined;

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot read of location.search after mount (SSR-safe)
    setClipId(q.get("clip") ?? clips[0].id);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !clip) return;
    canvas.width = clip.width;
    canvas.height = clip.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // preview loop (paused while a recording runs)
    let raf = 0;
    let recording = false;
    const t0 = performance.now();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (recording) return;
      const t = ((performance.now() - t0) / 1000) % clip.duration;
      clip.render(ctx, t, clip.width, clip.height);
    };
    raf = requestAnimationFrame(loop);

    window.__calycoRecord = async () => {
      recording = true;
      setStatus("recording");
      await document.fonts.ready;

      const webmMime = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"].find(
        (m) => MediaRecorder.isTypeSupported(m)
      );
      if (!webmMime) throw new Error("no webm support");
      const mp4Mime = [
        'video/mp4;codecs="avc1.640028"',
        "video/mp4;codecs=avc1",
        "video/mp4",
      ].find((m) => MediaRecorder.isTypeSupported(m));

      const started = performance.now();
      const webmBlob = await recordOnce(clip, canvas, webmMime, 30);
      let mp4Blob: Blob | null = null;
      if (mp4Mime) {
        mp4Blob = await recordOnce(clip, canvas, mp4Mime, 30);
      }
      const droppedMs =
        performance.now() - started - clip.duration * (mp4Mime ? 2000 : 1000);

      clip.render(ctx, clip.posterT, clip.width, clip.height);
      const posterBlob = await new Promise<Blob>((res, rej) =>
        canvas.toBlob((b) => (b ? res(b) : rej(new Error("poster failed"))), "image/jpeg", 0.86)
      );

      const out: RecordResult = {
        webmB64: await blobToB64(webmBlob),
        mp4B64: mp4Blob ? await blobToB64(mp4Blob) : null,
        mp4Mime: mp4Blob ? mp4Mime ?? null : null,
        posterB64: await blobToB64(posterBlob),
        droppedMs,
      };
      recording = false;
      setStatus("done");
      return out;
    };
    window.__labReady = true;
    setStatus(`previewing ${clip.id}`);

    return () => {
      cancelAnimationFrame(raf);
      window.__labReady = false;
      delete window.__calycoRecord;
    };
  }, [clip]);

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-[#060809] p-6">
      <div className="flex flex-wrap items-center gap-3 text-xs text-white/60">
        <span className="font-semibold text-pulse">video-lab</span>
        <span data-status>{status}</span>
        {clips.map((c) => (
          <a
            key={c.id}
            href={`/video-lab?clip=${c.id}`}
            className={c.id === clipId ? "text-white" : "text-white/40 hover:text-white"}
          >
            {c.id}
          </a>
        ))}
      </div>
      <canvas
        ref={canvasRef}
        className="max-h-[85vh] max-w-full rounded-xl border border-white/10"
      />
      {clip && (
        <div className="text-xs text-white/40">
          {clip.label} · {clip.duration}s · {clip.width}×{clip.height} ·{" "}
          {clip.loop ? "loop" : "one-shot"}
        </div>
      )}
    </div>
  );
}
