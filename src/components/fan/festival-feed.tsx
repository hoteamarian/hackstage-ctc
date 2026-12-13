"use client";

import { useEffect } from "react";
import { nightRanHere, startRunner } from "@/sim/runner";
import { subscribe } from "@/sync/festival-channel";
import { startFanFeed } from "@/sync/fan-feed";
import { useFestival } from "@/store/festival";
import { useSimControls } from "@/store/sim-controls";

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
        startLocal: () => {
          // Opened alone (a juror's phone): the night goes, and starts over at its end. Coming from the organizer's
          // page in this window: it goes on as it was, paused or not.
          const alone = !nightRanHere();
          if (alone) useSimControls.getState().setPlaying(true);
          return startRunner({ templateOnly: true, loop: alone });
        },
        waitMs: nightRanHere() ? 0 : 1_500,
        silentMs: 4_000,
      }),
    [],
  );
  return null;
}
