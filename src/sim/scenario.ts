/**
 * The demo's night as a scenario (docs/SCENARIU-CONCERT.md): a start and an end. The night opens paused at the start,
 * moves a minute at a time, and stops at the end. It is a concert at the Arena: 30.000 of the 40.000 there, the rest
 * around the festival; it ends while the set still plays.
 */
import { hm } from "@/data/zones";
import { DEMO_START } from "./params";

export const SCENARIO = {
  start: DEMO_START,
  end: hm(23),
} as const;
