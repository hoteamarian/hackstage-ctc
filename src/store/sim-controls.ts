/**
 * Running or paused, how fast (festival minutes per real second), who writes the ponts and quests, and whether the
 * clock waits for that decision now. Separate from the store shared with Sebi.
 */
import { create } from "zustand";

export type Speed = 1 | 2 | 5;
/** "ai": Claude chooses and writes, the template answers on any problem. "template": the same night at every run. */
export type DecisionMode = "ai" | "template";

interface SimControls {
  playing: boolean;
  speed: Speed;
  mode: DecisionMode;
  deciding: boolean;
  setPlaying: (playing: boolean) => void;
  setSpeed: (speed: Speed) => void;
  setMode: (mode: DecisionMode) => void;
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
  setMode: (mode) => set({ mode }),
  setDeciding: (deciding) => set({ deciding }),
}));
