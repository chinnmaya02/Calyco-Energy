import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * Brand assets rendered from the real Calyco artwork (vector-traced from the
 * supplied logo into /public/calyco-mark.svg and /public/calyco-word.svg).
 *
 * They're painted via CSS `mask-image`, so the same artwork recolors to
 * `currentColor` or the brand gradient without shipping multiple files —
 * crisp at any size and theme-aware on the dark UI.
 */

const BRAND_GRADIENT =
  "linear-gradient(135deg, #B8FFF9 0%, #00E5FF 55%, #4D7CFE 100%)";

function maskStyle(url: string, background: string): CSSProperties {
  return {
    background,
    WebkitMaskImage: `url(${url})`,
    maskImage: `url(${url})`,
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    maskPosition: "center",
    WebkitMaskSize: "contain",
    maskSize: "contain",
  };
}

/** The leaf mark. Height is set via className; width follows the artwork ratio. */
export function LogoMark({
  className,
  gradient = false,
}: {
  className?: string;
  gradient?: boolean;
}) {
  return (
    <span
      aria-hidden
      className={cn("inline-block shrink-0", className)}
      style={{
        aspectRatio: "798 / 1127",
        ...maskStyle(
          "/calyco-mark.svg",
          gradient ? BRAND_GRADIENT : "currentColor"
        ),
      }}
    />
  );
}

/** The "CALYCO" wordmark. Inherits currentColor. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-block", className)}
      style={{
        aspectRatio: "3010 / 578",
        ...maskStyle("/calyco-word.svg", "currentColor"),
      }}
    />
  );
}

/** Horizontal lockup: mark + wordmark. */
export function Logo({
  className,
  showWordmark = true,
  gradient = false,
  markClassName = "h-7",
  wordClassName = "h-4",
}: {
  className?: string;
  showWordmark?: boolean;
  gradient?: boolean;
  markClassName?: string;
  wordClassName?: string;
}) {
  return (
    <span
      role="img"
      aria-label="Calyco"
      className={cn("inline-flex items-center gap-2.5 text-white", className)}
    >
      <LogoMark gradient={gradient} className={markClassName} />
      {showWordmark && <Wordmark className={wordClassName} />}
    </span>
  );
}
