/**
 * Registry of procedural video clips. Each ClipDef renders deterministically
 * from (t) so the same code:
 *   1. records the shipped assets in /public/videos (scripts/render-videos.mjs
 *      drives /video-lab with Playwright + MediaRecorder), and
 *   2. powers the live scroll-scrub in the "Inside the container" section.
 *
 * These are stand-ins matching the VIDEO 01–06 briefs; regenerate with real
 * gen-AI footage any time — see VIDEO-PROMPTS.md — and drop the files into
 * /public/videos under the same names.
 */

import type { ClipDef } from "./helpers";
import { clip01Hero } from "./clip01Hero";
import { clip02Explode } from "./clip02Explode";
import { clip03aDay, clip03bNight } from "./clip03Diorama";
import {
  clip04aCell,
  clip04bRack,
  clip04cContainer,
  clip04dGrid,
} from "./clip04Turntables";
import { clip05Os } from "./clip05Os";
import { clip06Aerial } from "./clip06Aerial";

export const clips: ClipDef[] = [
  clip01Hero,
  clip02Explode,
  clip03aDay,
  clip03bNight,
  clip04aCell,
  clip04bRack,
  clip04cContainer,
  clip04dGrid,
  clip05Os,
  clip06Aerial,
];

export const clipById = (id: string) => clips.find((c) => c.id === id);

export type { ClipDef };
