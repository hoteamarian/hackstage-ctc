"use client";

import { useEffect } from "react";
import { nightRanHere, startRunner } from "@/sim/runner";
import { subscribe } from "@/sync/festival-channel";
import { startFanFeed } from "@/sync/fan-feed";
import { useFestival } from "@/store/festival";

/**
 * Where the fan's app gets the night: the organizer's window in the same browser when there is one; otherwise the
 * night runs here, with the template for ponts and quests, so a phone never asks Claude. Coming from the organizer's
 * page in this window, the same night goes on at once, at its speed. Renders nothing.
 */
export function FestivalFeed() {
  useEffect(
    () =>
      startFanFeed({
        subscribe,
        apply: (snapshot) => useFestival.getState().setSnapshot(snapshot),
        startLocal: () => startRunner({ templateOnly: true }),
        waitMs: nightRanHere() ? 0 : 1_500,
        silentMs: 4_000,
      }),
    [],
  );
  return null;
}
