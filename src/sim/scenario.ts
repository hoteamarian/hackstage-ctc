/**
 * The demo's night as a scenario (docs/DASHBOARD.md, "Scenariul"): a name, a start, an end and the chapters on its
 * timeline. The night opens paused at the start, moves a minute at a time or to a chapter ahead, and stops at the end.
 */
import { hm } from "@/data/zones";
import { DEMO_START } from "./params";

export interface Chapter {
  at: number;
  title: string;
}

export const SCENARIO = {
  title: "Vârful de după headliner",
  start: DEMO_START,
  end: hm(23, 40),
  chapters: [
    { at: DEMO_START, title: "Headliner la Arena" },
    { at: hm(23), title: "Se termină concertul" },
    { at: hm(23, 10), title: "Vârful la mâncare" },
    { at: hm(23, 30), title: "Cozile scad" },
    { at: hm(23, 40), title: "Finalul" },
  ] satisfies Chapter[],
} as const;
