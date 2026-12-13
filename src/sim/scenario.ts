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
    { at: hm(23), title: "Sfârșitul concertului" },
    { at: hm(23, 18), title: "Vârf la mâncare" },
    { at: hm(23, 32), title: "Cozi în scădere" },
    { at: hm(23, 40), title: "Final" },
  ] satisfies Chapter[],
} as const;
