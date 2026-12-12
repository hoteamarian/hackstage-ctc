/** Running or paused, and how fast: festival minutes per real second. Separate from the store shared with Sebi. */
import { create } from "zustand";

export type Speed = 1 | 2 | 5;

interface SimControls {
  playing: boolean;
  speed: Speed;
  setPlaying: (playing: boolean) => void;
  setSpeed: (speed: Speed) => void;
}

export const useSimControls = create<SimControls>()((set) => ({
  playing: true,
  speed: 1,
  setPlaying: (playing) => set({ playing }),
  setSpeed: (speed) => set({ speed }),
}));
