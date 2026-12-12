"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Check, Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { festivalClock } from "@/lib/format";
import { cn } from "@/lib/utils";
import { jumpTo, restart, startRunner, stepMinute } from "@/sim/runner";
import { SCENARIO } from "@/sim/scenario";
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
 * The scenario's controls (docs/DASHBOARD.md, "Scenariul"), on every organizer page: start and pause, a minute at a
 * time, the speed, who writes the messages, back to the start, and the timeline with its chapters. It runs the night
 * while the organizer's pages are open.
 */
export function ScenarioBar() {
  const { playing, speed, mode, deciding, setPlaying, setSpeed, setMode } = useSimControls();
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
        <Segmented label="Sursa mesajelor" options={MODES} value={mode} onChange={setMode} className="mx-0 px-0" />
        <Button variant="ghost" onClick={restart}>
          <RotateCcw aria-hidden />
          Revino la {festivalClock(SCENARIO.start)}
        </Button>
        {ended && (
          <p className="text-sm">
            <span className="font-semibold">Seara s-a încheiat.</span>{" "}
            <Link href="/rezultate" className="underline underline-offset-4 ui-hover:text-muted-foreground">
              Vezi rezultatele
            </Link>
          </p>
        )}
      </div>
      <Timeline minute={minute} disabled={deciding} />
    </section>
  );
}

/** The scenario from start to end: how far the night is, and its chapters; a chapter ahead runs the night to it. */
function Timeline({ minute, disabled }: { minute: number; disabled: boolean }) {
  const span = SCENARIO.end - SCENARIO.start;
  const at = (m: number) => ((m - SCENARIO.start) / span) * 100;
  const progress = Math.min(100, Math.max(0, at(minute)));
  return (
    <div className="mt-5">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <p className="font-semibold">{SCENARIO.title}</p>
        <p className="text-muted-foreground tabular-nums">
          {festivalClock(SCENARIO.start)}–{festivalClock(SCENARIO.end)}
        </p>
      </div>
      <div className="relative mt-3 h-1.5 rounded-full bg-muted" role="progressbar" aria-label="Seara" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
        <div className="absolute inset-y-0 left-0 rounded-full bg-foreground transition-[width] duration-500" style={{ width: `${progress}%` }} />
        {SCENARIO.chapters.map((c) => (
          <span
            key={c.at}
            aria-hidden
            className={cn("absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background", c.at <= minute ? "bg-foreground" : "bg-muted-foreground/40")}
            style={{ left: `${at(c.at)}%` }}
          />
        ))}
      </div>
      <ol className="relative mt-2 h-10 md:h-11">
        {SCENARIO.chapters.map((c, i) => {
          const reached = c.at <= minute;
          const edge = i === 0 ? "left-0 translate-x-0 text-left" : i === SCENARIO.chapters.length - 1 ? "right-0 translate-x-0 text-right" : "-translate-x-1/2 text-center";
          const style = i === 0 || i === SCENARIO.chapters.length - 1 ? undefined : { left: `${at(c.at)}%` };
          const label = (
            <>
              <span className="flex items-center gap-1 font-semibold tabular-nums">
                {reached && <Check className="hidden size-3.5 md:block" aria-hidden />}
                {festivalClock(c.at)}
              </span>
              <span className="hidden whitespace-nowrap md:block">{c.title}</span>
            </>
          );
          return (
            <li key={c.at} className={cn("absolute top-0 text-xs", edge)} style={style}>
              {reached ? (
                <span className="flex flex-col text-muted-foreground" aria-label={`${festivalClock(c.at)}, ${c.title}`}>
                  {label}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => jumpTo(c.at)}
                  disabled={disabled}
                  aria-label={`Sari la ${festivalClock(c.at)}, ${c.title}`}
                  className="flex flex-col rounded-sm text-foreground ui-hover:underline ui-focus:ring-2 ui-focus:ring-ring disabled:opacity-50"
                >
                  {label}
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
