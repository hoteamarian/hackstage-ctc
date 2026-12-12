/** "Efectul": the demo's night against the same night without ponts and quests; null before the first one. */
import { create } from "zustand";
import type { NightEffect } from "@/quests/effect";

export const useNightEffect = create<{ effect: NightEffect | null }>()(() => ({ effect: null }));
