"use client";

import { Html, useProgress } from "@react-three/drei";
import { LogoMark, Wordmark } from "@/components/ui/Logo";

/**
 * Branded in-canvas loader. Drop it into a <Suspense fallback> inside a
 * <Canvas> so heavy scenes/models stream in without blocking paint.
 */
export function CanvasLoader() {
  const { progress, active } = useProgress();
  return (
    <Html center>
      <div className="flex w-40 flex-col items-center gap-3 text-center">
        <div className="flex items-center gap-2 text-white">
          <span className="relative flex h-6 w-5 items-center justify-center">
            <span className="absolute inset-0 animate-ping rounded-md bg-pulse/30" />
            <LogoMark gradient className="relative h-6" />
          </span>
          <Wordmark className="h-3.5" />
        </div>
        <div className="h-0.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-volt to-pulse transition-[width] duration-200"
            style={{ width: `${active ? progress : 100}%` }}
          />
        </div>
      </div>
    </Html>
  );
}

/**
 * Lightweight DOM overlay loader for lazy-mounted canvases (before R3F
 * boots). Sits absolutely inside a relatively-positioned canvas wrapper.
 */
export function OverlayLoader({ label = "Loading experience" }: { label?: string }) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      role="status"
      aria-label={label}
    >
      <span className="relative flex h-8 w-8 items-center justify-center text-white">
        <span className="absolute inset-0 animate-ping rounded-lg bg-pulse/25" />
        <LogoMark gradient className="relative h-7" />
      </span>
    </div>
  );
}
