/**
 * Filters a small set of known-benign, dev-only third-party console warnings
 * that we don't control from application code:
 *
 *  1. "THREE.Clock: This module has been deprecated..." — emitted by three
 *     r0.185 whenever @react-three/fiber constructs THREE.Clock internally.
 *  2. "You have Reduced Motion enabled on your device..." — an informational
 *     notice from Framer Motion shown only to developers who have the OS
 *     reduce-motion setting on. Our app already handles reduced motion with
 *     static fallbacks, so this is expected, not an issue.
 *
 * Each entry is matched by a distinctive substring so every other warning
 * still comes through untouched. Importing this module patches console once.
 */
const SILENCED_WARNINGS = [
  "THREE.Clock: This module has been deprecated",
  "You have Reduced Motion enabled on your device",
];

if (typeof window !== "undefined") {
  const w = window as unknown as { __calycoConsolePatched?: boolean };
  if (!w.__calycoConsolePatched) {
    w.__calycoConsolePatched = true;
    const original = console.warn.bind(console);
    console.warn = (...args: unknown[]) => {
      const first = args[0];
      if (
        typeof first === "string" &&
        SILENCED_WARNINGS.some((msg) => first.includes(msg))
      ) {
        return;
      }
      original(...(args as []));
    };
  }
}

export {};
