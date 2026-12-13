"use client";

import { useMemo } from "react";
import { LineChart } from "@/components/charts/line-chart";
import { count, festivalClock, num } from "@/lib/format";
import { arenaQueue, compare, moved, type Pair } from "@/night/metrics";
import { QUEST_FROM_LOAD, QUEST_TARGET_MAX_LOAD } from "@/quests/rules";
import * as P from "@/sim/params";
import { useFestival } from "@/store/festival";
import { useNight } from "@/store/night";

const pct = (v: number) => `${Math.round(v * 100)}%`;

/**
 * How a figure is shown: the whole number printed and its unit. Differences are taken between the numbers as printed,
 * so the page never shows 33% and 14% with a difference of 20.
 */
interface Measure {
  shown: (v: number) => number;
  format: (n: number) => string;
  /** A share: its difference is in percentage points (33% against 14% is +19 pp, not +136%). */
  points?: boolean;
}
const MINUTES: Measure = { shown: Math.round, format: (n) => `${num(n)} min` };
const HOURS: Measure = { shown: Math.round, format: (n) => count(n, "oră", "ore") };
const COUNT: Measure = { shown: Math.round, format: num };
const LEI: Measure = { shown: Math.round, format: (n) => `${num(n)} lei` };

/** The two nights' names, the same on every figure, line and legend (docs/EDITORIAL-DASHBOARD.md, glossary). */
const WITH = "Cu optimizare";
const WITHOUT = "Fără optimizare";

/** Below these a difference is shown in gray, too small to call (docs/EDITORIAL-DASHBOARD.md, rule 12). */
const RELEVANT_SHARE = 0.03;
const RELEVANT_POINTS = 0.02;

/** The estimate's accuracy, as measured on six nights (test/accuracy.test.ts). */
const ACCURACY = { loadPoints: 15, waitMin: 5, share: 0.9, smallBarWaitMin: 8, smallBarShare: 0.85 };

/** The median of the patience table, scaled (src/sim/params.ts): what "răbdarea" means in the assumptions. */
const PATIENCE_MEDIAN_MIN = Math.round(((P.PATIENCE_QUANTILES_MIN[9] + P.PATIENCE_QUANTILES_MIN[10]) / 2) * P.PATIENCE_SCALE);

/**
 * "Cu și fără optimizare" (docs/SCENARIU-CONCERT.md): the same simulated night run twice with the same people, once with
 * ponts and quests and once without. The result as a title, four figures with their difference, the queue by the Arena
 * over the night, what the ponts and quests did, and the assumptions.
 */
export function Comparison() {
  const rows = useNight((s) => s.rows);
  const since = useNight((s) => s.firstIntervention);
  const interventions = useFestival((s) => s.interventions);
  const result = useMemo(() => compare(rows, since), [rows, since]);
  const done = moved(interventions);

  if (!result || since === null) return <p className="mt-3 text-muted-foreground">Nicio intervenție încă.</p>;

  const xs = rows.map((r) => r.minute);
  const last = xs[xs.length - 1];
  const marker = { x: since, label: `Primul pont (${festivalClock(since)})` };

  return (
    <div className="mt-3">
      <p className="text-h3 max-w-3xl">{headline(result.arenaQueueAvg)}</p>
      <p className="mt-2 max-w-3xl text-muted-foreground">Fără optimizare înseamnă aceeași seară simulată cu aceleași persoane, dar fără ponturi și quest-uri.</p>
      <p className="mt-1 text-sm text-muted-foreground tabular-nums">
        Valori simulate de la primul pont ({festivalClock(since)}) până la {festivalClock(last)}.
      </p>

      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-6 border-y border-separator py-6 lg:grid-cols-4">
        <Figure label="Coada medie lângă Arena" pair={result.arenaQueueAvg} measure={MINUTES} better="lower" />
        <Figure label="Timp total la cozi" pair={result.queueHours} measure={HOURS} better="lower" />
        <Figure label="Renunțări la coadă" pair={result.gaveUp} measure={COUNT} better="lower" />
        <Figure label="Încasări" pair={result.revenueLei} measure={LEI} better="higher" />
      </dl>
      <p className="mt-3 text-sm text-muted-foreground tabular-nums">
        {count(done.people, "persoană mutată", "persoane mutate")} la baruri libere, cu o așteptare medie de {Math.round(done.waitMin)} min acolo.{" "}
        {count(done.sponsors, "vizită", "vizite")} la standurile sponsorilor prin quest-uri.
      </p>

      <div className="mt-10 max-w-3xl">
        <LineChart
          title={chartTitle(result.arenaQueueNow)}
          subtitle="Coada medie la barurile de lângă Arena (min)"
          xs={xs}
          series={[
            { name: WITHOUT, values: rows.map((r) => arenaQueue(r.without)), tone: "context" },
            { name: WITH, values: rows.map((r) => arenaQueue(r.with)), tone: "story" },
          ]}
          yMax={Math.max(20, ...rows.map((r) => Math.max(arenaQueue(r.with), arenaQueue(r.without))))}
          format={(n) => `${Math.round(n)} min`}
          marker={marker}
        />
      </div>

      <aside aria-label="Ipoteze și precizie" className="mt-10 grid max-w-4xl gap-8 rounded-lg bg-surface p-5 text-sm md:grid-cols-2">
        <Parameters
          title="Ipoteze"
          rows={[
            ["Publicul", `${num(P.AGENTS * P.WEIGHT)}, dintre care ${pct(P.CONCERT_SHARE)} la concertul din Arena`],
            ["Fani cu aplicația și locația pornită", pct(P.APP_SHARE)],
            ["Acceptarea unui pont", `${pct(P.PONT_ACCEPT)} de la ${P.PONT_GAIN_FULL_MIN} min câștigate, mai puțin sub, nimeni sub ${P.PONT_GAIN_MIN} min`],
            ["Răbdarea la coadă", `${PATIENCE_MEDIAN_MIN} min pentru jumătate din fani`],
            ["Cine primește un pont", `cei din cozile de lângă Arena și cei care se apropie de ele, de la cel mult ${P.APPROACH_RADIUS_M} m`],
            ["Cine primește un quest", `cei din zonele aglomerate (peste ${pct(QUEST_FROM_LOAD)}), spre standurile sub ${pct(QUEST_TARGET_MAX_LOAD)}`],
          ]}
        />
        <Parameters
          title="Precizia estimării"
          rows={[
            ["Eroarea la ocupare", `sub ${ACCURACY.loadPoints} pp în ${pct(ACCURACY.share)} din minute`],
            ["Eroarea la coadă", `sub ${ACCURACY.waitMin} min în ${pct(ACCURACY.share)} din minute`],
            ["La barurile mici de lângă Arena", `sub ${ACCURACY.smallBarWaitMin} min în ${pct(ACCURACY.smallBarShare)} din minute`],
          ]}
        />
      </aside>
    </div>
  );
}

/** The result in one line: the average queue by the Arena with the ponts against without them. */
function headline(p: Pair): string {
  const [a, b] = [MINUTES.shown(p.with), MINUTES.shown(p.without)];
  // Right after the first pont the two nights are still the same: nothing to tell yet.
  if (a === b) return "Deocamdată, coada de lângă Arena e la fel în ambele seri";
  if (a > b) return "Ponturile nu scurtează coada de lângă Arena";
  return `Scurtează coada medie de lângă Arena de la ${b} la ${a} min`;
}

/** The chart, titled by where the queue stands now. */
function chartTitle(p: Pair): string {
  const [a, b] = [MINUTES.shown(p.with), MINUTES.shown(p.without)];
  if (a >= b) return `Acum: ${a} min de coadă lângă Arena, cu și fără optimizare`;
  return `Acum: ${a} min de coadă lângă Arena, față de ${b} min fără optimizare`;
}

/**
 * One figure: the night with the interventions large, the night without under it, then the difference between the two
 * as printed: absolute and relative, or in percentage points for a share. The color says whether it is good, and only
 * when the difference is large enough to call (docs/EDITORIAL-DASHBOARD.md, rules 11 and 12).
 */
function Figure({ label, pair, measure: m, better }: { label: string; pair: Pair; measure: Measure; better: "lower" | "higher" }) {
  const [a, b] = [m.shown(pair.with), m.shown(pair.without)];
  const diff = a - b;
  const sign = diff > 0 ? "+" : "−";
  const share = m.points || b === 0 ? null : Math.round((Math.abs(diff) / b) * 100);
  const delta =
    diff === 0
      ? null
      : m.points
        ? `${sign}${Math.abs(diff)} pp`
        : `${sign}${m.format(Math.abs(diff))}${share === null ? "" : share === 0 ? " (sub 1%)" : ` (${sign}${share}%)`}`;
  const relevant = m.points ? Math.abs(diff) >= Math.round(RELEVANT_POINTS * 100) : share !== null && share >= Math.round(RELEVANT_SHARE * 100);
  const good = better === "lower" ? diff < 0 : diff > 0;
  const tone = !relevant ? "text-muted-foreground" : good ? "text-success-text" : "text-danger-text";
  return (
    <div className="min-w-0">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-3xl font-bold tracking-[-0.01em] tabular-nums">{m.format(a)}</dd>
      <dd className="mt-0.5 text-sm text-muted-foreground tabular-nums">
        {WITHOUT}: {m.format(b)}
      </dd>
      {delta && (
        <dd className={`mt-1 text-sm font-semibold tabular-nums ${tone}`}>
          {delta}
          <span className="sr-only">
            {" "}
            față de seara fără optimizare{relevant ? (good ? ", o îmbunătățire" : ", o înrăutățire") : ", o diferență mică"}
          </span>
        </dd>
      )}
    </div>
  );
}

/** A small table of parameters: the name on the left, the value on the right. */
function Parameters({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <table className="w-full border-collapse self-start">
      <caption className="pb-2 text-left font-semibold">{title}</caption>
      <tbody>
        {rows.map(([name, value]) => (
          <tr key={name} className="border-t border-separator align-baseline">
            <th scope="row" className="py-1.5 pr-4 text-left font-normal text-muted-foreground">
              {name}
            </th>
            <td className="py-1.5 text-right tabular-nums">{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
