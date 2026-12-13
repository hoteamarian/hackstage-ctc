"use client";

import { useEffect } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { festivalClock } from "@/lib/format";
import { cn } from "@/lib/utils";
import { restart, startRunner, stepMinute } from "@/sim/runner";
import { SCENARIO } from "@/sim/scenario";
import { useFestival } from "@/store/festival";
import { useSimControls, type Speed } from "@/store/sim-controls";

const SPEEDS: { value: Speed; label: string }[] = [
  { value: 1, label: "1×" },
  { value: 2, label: "2×" },
  { value: 5, label: "5×" },
];

/**
 * The scenario's controls, on every organizer page: start and pause, a minute at a time, the speed, back to the start,
 * and the bar of the night from its start to its end. It runs the night while the organizer's pages are open.
 */
export function ScenarioBar() {
  const { playing, speed, deciding, setPlaying, setSpeed } = useSimControls();
  const minute = useFestival((s) => s.minute);
  const ended = minute >= SCENARIO.end;

  useEffect(() => startRunner({ broadcast: true }), []);

  return (
    <section aria-label="Scenariul serii">
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => setPlaying(!playing)} disabled={ended} className="min-w-32">
          {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
          {playing ? "Pauză" : "Pornește"}
        </Button>
        <Button variant="outline" onClick={stepMinute} disabled={playing || ended || deciding}>
          +1 min
        </Button>
        <Segmented label="Viteză" options={SPEEDS} value={speed} onChange={setSpeed} className="mx-0 px-0" />
        <Button variant="ghost" onClick={restart}>
          <RotateCcw aria-hidden />
          Revino la {festivalClock(SCENARIO.start)}
        </Button>
      </div>
      <Timeline minute={minute} deciding={deciding} />
    </section>
  );
}

/**
 * The night from its start to its end: the bar grows with the time. While the AI writes a pont the clock waits, and
 * the bar says so under its head, where the time stopped. Room for that line is kept at all times, so nothing moves.
 */
function Timeline({ minute, deciding }: { minute: number; deciding: boolean }) {
  const progress = Math.min(100, Math.max(0, ((minute - SCENARIO.start) / (SCENARIO.end - SCENARIO.start)) * 100));
  // Near either end the line under the head starts or ends at it, so it stays inside the bar.
  const align = progress < 15 ? "translate-x-0" : progress > 85 ? "-translate-x-full" : "-translate-x-1/2";
  return (
    <div className="mt-5 flex items-center gap-3 pb-7 text-sm font-semibold tabular-nums">
      <span>{festivalClock(SCENARIO.start)}</span>
      <div className="relative flex-1">
        <div
          className="relative h-1.5 rounded-full bg-muted"
          role="progressbar"
          aria-label="Seara"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
          aria-valuetext={festivalClock(minute)}
        >
          <div className="absolute inset-y-0 left-0 rounded-full bg-foreground transition-[width] duration-500" style={{ width: `${progress}%` }} />
        </div>
        <p role="status" className={cn("absolute top-full mt-2 flex items-center gap-1 text-xs whitespace-nowrap text-muted-foreground", align)} style={{ left: `${progress}%` }}>
          {deciding && (
            <>
              <Pause aria-hidden className="size-3.5" />
              AI scrie pontul…
            </>
          )}
        </p>
      </div>
      <span>{festivalClock(SCENARIO.end)}</span>
    </div>
  );
}
