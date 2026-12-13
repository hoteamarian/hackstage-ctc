/**
 * Running or paused, how fast (festival minutes per real second), who writes the ponts, and whether the clock waits
 * for them now. Separate from the store shared with Sebi.
 */
import { create } from "zustand";

export type Speed = 1 | 2 | 5;
/**
 * "ai" (the page's only mode): the AI writes a pont's texts, the template on any problem. "template": no AI at all, for
 * the tests, which need the same texts at every run.
 */
export type DecisionMode = "ai" | "template";

interface SimControls {
  playing: boolean;
  speed: Speed;
  mode: DecisionMode;
  deciding: boolean;
  setPlaying: (playing: boolean) => void;
  setSpeed: (speed: Speed) => void;
  setDeciding: (deciding: boolean) => void;
}

export const useSimControls = create<SimControls>()((set) => ({
  // The night opens paused (docs/DASHBOARD.md, "Scenariul"); the fan's app opened alone sets it going.
  playing: false,
  speed: 1,
  mode: "ai",
  deciding: false,
  setPlaying: (playing) => set({ playing }),
  setSpeed: (speed) => set({ speed }),
  setDeciding: (deciding) => set({ deciding }),
}));
