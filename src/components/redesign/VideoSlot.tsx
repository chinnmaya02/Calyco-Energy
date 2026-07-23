"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { videoSrc } from "@/lib/redesign";
import { cn } from "@/lib/utils";

export type VideoSlotMode =
  /** autoplay muted loop while in viewport (pauses off-screen) */
  | "loop"
  /** plays a single time when scrolled into view, then holds the last frame */
  | "once"
  /** poster until hovered (touch devices fall back to in-view autoplay) */
  | "hover";

type VideoSlotProps = {
  /** file base in /public/videos, e.g. "video-01-hero" */
  base: string;
  mode?: VideoSlotMode;
  className?: string;
  preload?: "auto" | "metadata" | "none";
  label?: string;
};

export type VideoSlotHandle = {
  hoverStart: () => void;
  hoverEnd: () => void;
};

/**
 * The video primitive for every VIDEO 01–06 slot of the redesign.
 * WebM/VP9 first, MP4 (HEVC) fallback, poster frame, muted + playsInline for
 * mobile autoplay, and everything pauses under prefers-reduced-motion (the
 * poster stays visible instead).
 */
export const VideoSlot = forwardRef<VideoSlotHandle, VideoSlotProps>(
  function VideoSlot(
    { base, mode = "loop", className, preload = "metadata", label },
    handle
  ) {
    const ref = useRef<HTMLVideoElement | null>(null);
    const playedOnce = useRef(false);
    const [hovering, setHovering] = useState(false);
    const [coarse, setCoarse] = useState(false);
    const reduced = usePrefersReducedMotion();
    const src = videoSrc(base);

    useImperativeHandle(handle, () => ({
      hoverStart: () => setHovering(true),
      hoverEnd: () => setHovering(false),
    }));

    useEffect(() => {
      setCoarse(window.matchMedia("(pointer: coarse)").matches);
    }, []);

    // Viewport-driven play/pause.
    useEffect(() => {
      const el = ref.current;
      if (!el || reduced) return;

      const wantsHover = mode === "hover" && !coarse;

      const obs = new IntersectionObserver(
        ([entry]) => {
          const visible = entry.isIntersecting;
          if (!visible) {
            if (mode !== "once") el.pause();
            return;
          }
          if (mode === "once") {
            if (!playedOnce.current) {
              playedOnce.current = true;
              el.play().catch(() => {});
            }
            return;
          }
          if (wantsHover) return; // hover handler drives playback
          el.play().catch(() => {});
        },
        { threshold: mode === "once" ? 0.45 : 0.1, rootMargin: "80px" }
      );
      obs.observe(el);
      return () => obs.disconnect();
    }, [mode, coarse, reduced]);

    // Hover-driven playback (tier turntables).
    useEffect(() => {
      const el = ref.current;
      if (!el || reduced || mode !== "hover" || coarse) return;
      if (hovering) {
        el.play().catch(() => {});
      } else {
        el.pause();
      }
    }, [hovering, mode, coarse, reduced]);

    // Reduced motion: freeze on the poster.
    useEffect(() => {
      const el = ref.current;
      if (el && reduced) el.pause();
    }, [reduced]);

    return (
      <video
        ref={ref}
        className={cn("h-full w-full object-cover", className)}
        muted
        playsInline
        loop={mode !== "once"}
        preload={reduced ? "none" : preload}
        poster={src.poster}
        aria-label={label}
        disablePictureInPicture
        onPointerEnter={mode === "hover" ? () => setHovering(true) : undefined}
        onPointerLeave={mode === "hover" ? () => setHovering(false) : undefined}
      >
        {/* VP9 first (smaller); HEVC/H.264 MP4 fallback for Safari */}
        <source src={src.webm} type="video/webm" />
        <source src={src.mp4} type="video/mp4" />
      </video>
    );
  }
);
