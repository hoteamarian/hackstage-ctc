"use client";

import { useMemo } from "react";
import { Dumbbell } from "@/components/charts/dumbbell";
import { LineChart } from "@/components/charts/line-chart";
import { ZONE_BY_ID } from "@/data/zones";
import { festivalClock, num } from "@/lib/format";
import { compare, peopleQueued, type Pair } from "@/night/metrics";
import { useFestival } from "@/store/festival";
import { useNight } from "@/store/night";

const pct = (v: number) => `${Math.round(v * 100)}%`;
const minutes = (v: number) => `${num(Math.round(v))} min`;

/**
 * "Cu și fără NIBIRU" (docs/DASHBOARD.md, section 6): the same simulated night run twice with the same people, as
 * results to see. Four figures with their difference, two charts over the night where the two nights run together
 * until the first intervention and then part, the minutes in the red by zone, and the assumptions behind it all.
 */
export function Comparison() {
  const rows = useNight((s) => s.rows);
  const since = useNight((s) => s.firstIntervention);
  const interventions = useFestival((s) => s.interventions);
  const result = useMemo(() => compare(rows, since), [rows, since]);
  const points = interventions.reduce((n, i) => n + i.pointsGiven, 0);

  if (!result || since === null) return <p className="mt-3 text-muted-foreground">Apare de la prima intervenție.</p>;

  const xs = rows.map((r) => r.minute);
  const marker = { x: since, label: `Prima intervenție, ${festivalClock(since)}` };
  // The zones whose minutes in the red changed, the biggest change first; the others are named in one line.
  const red = result.redByZone.filter((r) => r.with !== r.without).sort((a, b) => Math.abs(b.without - b.with) - Math.abs(a.without - a.with));
  const unchanged = result.redByZone.filter((r) => r.with === r.without).map((r) => ZONE_BY_ID[r.zone].name);
  const redMax = Math.max(1, ...red.flatMap((r) => [r.with, r.without]));
  const queuedWith = rows.map((r) => peopleQueued(r.with));
  const queuedWithout = rows.map((r) => peopleQueued(r.without));

  return (
    <div className="mt-3">
      <p className="max-w-3xl text-muted-foreground">
        Aceeași seară simulată, rulată de două ori cu aceiași oameni: o dată cu NIBIRU, o dată fără. Până la prima intervenție, cele două seri sunt identice.
      </p>

      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-6 border-y border-separator py-6 lg:grid-cols-4">
        <Figure label={`Minute în roșu, din ${festivalClock(since)}`} pair={result.redMinutes} show={minutes} better="lower" />
        <Figure label="Ore stat la coadă" pair={result.queueHours} show={(v) => `${num(Math.round(v))} ore`} better="lower" />
        <Figure label="Au renunțat la coadă" pair={result.gaveUp} show={num} better="lower" />
        <Figure label="Central Stage, vârful" pair={result.centralPeak} show={pct} better="higher" points />
      </dl>
      <p className="mt-3 text-sm text-muted-foreground">Puncte date fanilor: {num(points)}</p>

      <div className="mt-10 grid gap-10 xl:grid-cols-2">
        <LineChart
          title="Central Stage, % din capacitate"
          xs={xs}
          series={[
            { name: "fără NIBIRU", values: rows.map((r) => r.without.zones["central-stage"].load), tone: "context" },
            { name: "cu NIBIRU", values: rows.map((r) => r.with.zones["central-stage"].load), tone: "story" },
          ]}
          yMax={Math.max(0.5, ...rows.map((r) => Math.max(r.with.zones["central-stage"].load, r.without.zones["central-stage"].load)))}
          format={pct}
          marker={marker}
        />
        <LineChart
          title="Oameni la coadă, în tot festivalul"
          xs={xs}
          series={[
            { name: "fără NIBIRU", values: queuedWithout, tone: "context" },
            { name: "cu NIBIRU", values: queuedWith, tone: "story" },
          ]}
          yMax={Math.max(100, ...queuedWith, ...queuedWithout)}
          format={num}
          marker={marker}
        />
      </div>

      {red.length > 0 && (
        <div className="mt-10 max-w-3xl">
          <Dumbbell
            title={`Minute în roșu, pe zone, din ${festivalClock(since)}`}
            rows={red.map((r) => ({ label: ZONE_BY_ID[r.zone].name, context: r.without, story: r.with }))}
            max={redMax}
            format={minutes}
            contextName="fără NIBIRU"
            storyName="cu NIBIRU"
          />
          {unchanged.length > 0 && <p className="mt-3 text-sm text-muted-foreground">La fel în ambele seri: {unchanged.join(", ")}.</p>}
        </div>
      )}

      <aside aria-label="Ipotezele" className="mt-10 max-w-3xl rounded-lg bg-surface p-5 text-sm">
        <p className="font-semibold">Ipotezele simulării</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
          <li>40% dintre fani au aplicația, cu locația pornită.</li>
          <li>Un pont e acceptat de 70% dintre cei care câștigă cel puțin 10 minute.</li>
          <li>Un quest e acceptat de aproximativ 12% dintre cei care se plimbă, mai rar de cei flămânzi.</li>
          <li>Fanii se mută în grupuri de câte 3.</li>
        </ul>
        <p className="mt-3 text-muted-foreground">
          Restul paginilor arată estimarea, ca la un festival real: aglomerarea iese la cel mult 15% din capacitate și coada la cel mult 5 minute de cea reală, în 9 momente din 10.
        </p>
      </aside>
    </div>
  );
}

/**
 * One figure: the night with NIBIRU large, the night without under it, and the difference in words: in percent, or in
 * percentage points for a figure that is itself a share (33% against 14% is +19 points, not +136%).
 */
function Figure({ label, pair, show, better, points = false }: { label: string; pair: Pair; show: (v: number) => string; better: "lower" | "higher"; points?: boolean }) {
  const diff = points ? pair.with - pair.without : pair.without === 0 ? null : (pair.with - pair.without) / pair.without;
  const good = diff !== null && (better === "lower" ? diff < 0 : diff > 0);
  return (
    <div className="min-w-0">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-3xl font-bold tracking-[-0.01em] tabular-nums">{show(pair.with)}</dd>
      <dd className="mt-0.5 text-sm text-muted-foreground tabular-nums">fără NIBIRU: {show(pair.without)}</dd>
      {diff !== null && Math.abs(diff) >= 0.005 && (
        <dd className={good ? "mt-1 text-sm font-semibold text-success-text" : "mt-1 text-sm font-semibold"}>
          {diff > 0 ? "+" : "−"}
          {Math.round(Math.abs(diff) * 100)}
          {points ? " puncte procentuale" : "%"} {good ? "mai bine" : "mai rău"}
        </dd>
      )}
    </div>
  );
}
