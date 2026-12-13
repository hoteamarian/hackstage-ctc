/**
 * The active intervention the organizer points at in "Intervenții active", beside the map on Live: the map draws that
 * one stronger and fades the others. Hover or keyboard focus on its card sets it; leaving the card clears it.
 */
import { create } from "zustand";

interface MapFocus {
  focused: string | null;
  setFocused: (id: string | null) => void;
}

export const useMapFocus = create<MapFocus>()((set) => ({
  focused: null,
  setFocused: (focused) => set({ focused }),
}));
