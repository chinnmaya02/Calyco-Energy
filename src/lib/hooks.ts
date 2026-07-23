"use client";

import { useEffect, useState } from "react";

/**
 * SSR-safe media query hook. Returns false during SSR and the first client
 * paint, then resolves to the real match to avoid hydration mismatches.
 */
function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}

/**
 * False during SSR and the first client render, true from the second render on.
 * Used to gate client-only 3D canvases so their markup never participates in
 * hydration (avoids mismatches). Setting state in this mount effect is the
 * intended pattern, so the set-state-in-effect rule is disabled for that line.
 */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot mount flag
  useEffect(() => setMounted(true), []);
  return mounted;
}

/** True when the user has requested reduced motion. Static fallbacks use this. */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

/** True on small/touch-first viewports. Used to scale down 3D effects. */
export function useIsMobile(breakpointPx = 768): boolean {
  return useMediaQuery(`(max-width: ${breakpointPx - 1}px)`);
}

/**
 * Repeatedly reports whether an element is in (or near) the viewport.
 * Used to pause off-screen R3F canvases (frameloop) so idle scenes stop
 * consuming GPU. Defaults to true so the first render always paints.
 */
export function useElementInViewport<T extends Element>(
  ref: React.RefObject<T | null>,
  margin = "250px"
): boolean {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: margin }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref, margin]);

  return visible;
}

/**
 * Tracks whether an element has entered the viewport once.
 * Used to defer count-ups and lazy 3D mounts until scrolled into view.
 */
export function useInView<T extends Element>(
  ref: React.RefObject<T | null>,
  { once = true, margin = "0px" }: { once?: boolean; margin?: string } = {}
): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) obs.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { rootMargin: margin }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref, once, margin]);

  return inView;
}
