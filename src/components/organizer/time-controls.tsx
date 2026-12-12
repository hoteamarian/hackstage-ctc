"use client";

import { useEffect } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { ARENA_SET_END, endArenaSet, restart, startRunner } from "@/sim/runner";
import { useFestival } from "@/store/festival";
import { useSimControls, type DecisionMode, type Speed } from "@/store/sim-controls";

const SPEEDS: { value: Speed; label: string }[] = [
  { value: 1, label: "1×" },
  { value: 2, label: "2×" },
  { value: 5, label: "5×" },
];

const MODES: { value: DecisionMode; label: string }[] = [
  { value: "ai", label: "NIBIRU AI" },
  { value: "template", label: "Șablon" },
];

/**
 * Runs the simulator while the organizer page is open, and drives it: pause, speed, who writes the ponts and quests,
 * the Arena set, start again.
 */
export function TimeControls() {
  const { playing, speed, mode, setPlaying, setSpeed, setMode } = useSimControls();
  const setOver = useFestival((s) => s.minute >= ARENA_SET_END);

  useEffect(() => startRunner({ broadcast: true }), []);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" size="icon" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pune pe pauză" : "Pornește"}>
        {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
      </Button>
      <Segmented label="Viteza" options={SPEEDS} value={speed} onChange={setSpeed} className="mx-0 px-0" />
      <Segmented label="Cine scrie mesajele" options={MODES} value={mode} onChange={setMode} className="mx-0 px-0" />
      <Button onClick={endArenaSet} disabled={setOver}>
        Se termină concertul de la Arena
      </Button>
      <Button variant="ghost" onClick={restart}>
        <RotateCcw aria-hidden />
        Ia-o de la capăt
      </Button>
    </div>
  );
}
