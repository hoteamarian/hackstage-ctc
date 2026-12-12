"use client";

import { useEffect } from "react";
import { startRunner } from "@/sim/runner";
import { subscribe } from "@/sync/festival-channel";
import { startFanFeed } from "@/sync/fan-feed";
import { useFestival } from "@/store/festival";
import { useSimControls } from "@/store/sim-controls";

/**
 * Where the fan's app gets the night: the organizer's window in the same browser when there is one; otherwise the
 * same night run here, with the template for ponts and quests, so a phone never asks Claude. Renders nothing.
 */
export function FestivalFeed() {
  useEffect(
    () =>
      startFanFeed({
        subscribe,
        apply: (snapshot) => useFestival.getState().setSnapshot(snapshot),
        startLocal: () => {
          useSimControls.setState({ mode: "template", speed: 1, playing: true });
          return startRunner();
        },
        waitMs: 1_500,
        silentMs: 4_000,
      }),
    [],
  );
  return null;
}
