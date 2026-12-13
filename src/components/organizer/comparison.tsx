"use client";

import { useMemo } from "react";
import { Dumbbell } from "@/components/charts/dumbbell";
import { LineChart } from "@/components/charts/line-chart";
import { ZONE_BY_ID } from "@/data/zones";
import { count, festivalClock, num } from "@/lib/format";
import { FULL_ABOVE } from "@/lib/heat";
import { compare, peopleQueued, type Pair } from "@/night/metrics";
import * as P from "@/sim/params";
import { useFestival } from "@/store/festival";
import { useNight } from "@/store/night";

const pct = (v: number) => `${Math.round(v * 100)}%`;
const minutes = (v: number) => `${num(Math.round(v))} min`;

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
const SHARE: Measure = { shown: (v) => Math.round(v * 100), format: (n) => `${n}%`, points: true };

/** The two nights' names, the same on every figure, line and legend (docs/EDITORIAL-DASHBOARD.md, glossary). */
const WITH = "Cu intervenții";
const WITHOUT = "Fără intervenții";

/** Below these a difference is shown in gray, too small to call (docs/EDITORIAL-DASHBOARD.md, rule 12). */
const RELEVANT_SHARE = 0.03;
const RELEVANT_POINTS = 0.02;

/** The estimate's accuracy, as measured on six nights (test/accuracy.test.ts). */
const ACCURACY = { loadPoints: 15, waitMin: 5, share: 0.9 };

/**
 * "Cu și fără intervenții" (docs/DASHBOARD.md, section 6): the same simulated night run twice with the same people,
 * once with ponts and quests and once without. Four figures with their difference, two charts over the night with
 * titles computed from the same figures, the time over 85% by zone, and the assumptions as parameters.
 */
export function Comparison() {
  const rows = useNight((s) => s.rows);
  const since = useNight((s) => s.firstIntervention);
  const interventions = useFestival((s) => s.interventions);
  const result = useMemo(() => compare(rows, since), [rows, since]);
  const points = interventions.reduce((n, i) => n + i.pointsGiven, 0);

  if (!result || since === null) return <p className="mt-3 text-muted-foreground">Nicio intervenție încă.</p>;

  const xs = rows.map((r) => r.minute);
  const last = xs[xs.length - 1];
  const marker = { x: since, label: `Prima intervenție (${festivalClock(since)})` };
  // The zones whose time over 85% changed, the biggest change first; the others are named in one line.
  const red = result.redByZone.filter((r) => r.with !== r.without).sort((a, b) => Math.abs(b.without - b.with) - Math.abs(a.without - a.with));
  const unchanged = result.redByZone.filter((r) => r.with === r.without).map((r) => ZONE_BY_ID[r.zone].name);
  const shortened = result.redByZone.filter((r) => r.with < r.without).length;
  const redMax = Math.max(1, ...red.flatMap((r) => [r.with, r.without]));
  const queuedWith = rows.map((r) => peopleQueued(r.with));
  const queuedWithout = rows.map((r) => peopleQueued(r.without));

  return (
    <div className="mt-3">
      <p className="max-w-3xl text-muted-foreground">Fără intervenții înseamnă aceeași seară simulată cu aceleași persoane, dar fără ponturi și quest-uri.</p>
      <p className="mt-1 text-sm text-muted-foreground tabular-nums">
        Valori simulate de la prima intervenție ({festivalClock(since)}) până la {festivalClock(last)}.
      </p>

      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-6 border-y border-separator py-6 lg:grid-cols-4">
        <Figure label="Așteptare medie la mâncare și băuturi" pair={result.waitAvg} measure={MINUTES} better="lower" />
        <Figure label="Timp total la coadă" pair={result.queueHours} measure={HOURS} better="lower" />
        <Figure label="Renunțări la coadă" pair={result.gaveUp} measure={COUNT} better="lower" />
        <Figure label="Vârf la Central Stage" pair={result.centralPeak} measure={SHARE} better="higher" />
      </dl>
      <p className="mt-3 text-sm text-muted-foreground tabular-nums">
        Încasări: {num(Math.round(result.revenueLei.without))} lei fără intervenții, {num(Math.round(result.revenueLei.with))} lei cu ele. Puncte acordate:{" "}
        {num(points)}
      </p>

      <div className="mt-10 grid gap-10 xl:grid-cols-2">
        <LineChart
          title={centralTitle(result.centralPeak)}
          subtitle="Ocupare (% din capacitate)"
          xs={xs}
          series={[
            { name: WITHOUT, values: rows.map((r) => r.without.zones["central-stage"].load), tone: "context" },
            { name: WITH, values: rows.map((r) => r.with.zones["central-stage"].load), tone: "story" },
          ]}
          yMax={Math.max(0.5, ...rows.map((r) => Math.max(r.with.zones["central-stage"].load, r.without.zones["central-stage"].load)))}
          format={pct}
          marker={marker}
        />
        <LineChart
          title={queueTitle(result.queueHours)}
          subtitle="Persoane la coadă în tot festivalul"
          xs={xs}
          series={[
            { name: WITHOUT, values: queuedWithout, tone: "context" },
            { name: WITH, values: queuedWith, tone: "story" },
          ]}
          yMax={Math.max(100, ...queuedWith, ...queuedWithout)}
          format={num}
          marker={marker}
        />
      </div>

      {red.length > 0 && (
        <div className="mt-10 max-w-3xl">
          <Dumbbell
            title={zonesTitle(shortened, result.redByZone.length)}
            subtitle={`Minute peste ${pct(FULL_ABOVE)} pe zonă`}
            rows={red.map((r) => ({ label: ZONE_BY_ID[r.zone].name, context: r.without, story: r.with }))}
            max={redMax}
            format={minutes}
            contextName={WITHOUT}
            storyName={WITH}
          />
          {unchanged.length > 0 && <p className="mt-3 text-sm text-muted-foreground">Zone neschimbate: {unchanged.join(", ")}.</p>}
        </div>
      )}

      <aside aria-label="Ipoteze și precizie" className="mt-10 grid max-w-4xl gap-8 rounded-lg bg-surface p-5 text-sm md:grid-cols-2">
        <Parameters
          title="Ipoteze"
          rows={[
            ["Fani cu aplicația și locația pornită", pct(P.APP_SHARE)],
            [
              "Acceptarea unui pont",
              `${pct(P.PONT_ACCEPT)} de la ${P.PONT_GAIN_FULL_MIN} min câștigate, mai puțin sub, nimeni sub ${P.PONT_GAIN_MIN} min`,
            ],
            ["Acceptarea unui pont de revenire", `${pct(P.PONT_LATER_ACCEPT)} (fanii care pot aștepta)`],
            [
              `Acceptarea unui quest de ${count(P.QUEST_POINTS_REF, "punct", "puncte")} lângă destinație`,
              `${pct(P.QUEST_ACCEPT)} (${pct(P.QUEST_ACCEPT_HUNGRY)} la fanii care caută mâncare sau băutură)`,
            ],
            ["Cine primește un pont", `cei din coadă și cei care se apropie, de la cel mult ${P.APPROACH_RADIUS_M} m`],
            ["Raza unui quest", `${P.QUEST_RADIUS_M} m în jurul destinației`],
            ["Mărimea unui grup", count(P.GROUP_SIZE, "persoană", "persoane")],
          ]}
        />
        <Parameters
          title="Precizia estimării"
          rows={[
            ["Eroarea la ocupare", `sub ${ACCURACY.loadPoints} pp în ${pct(ACCURACY.share)} din minute`],
            ["Eroarea la coadă", `sub ${ACCURACY.waitMin} min în ${pct(ACCURACY.share)} din minute`],
          ]}
        />
      </aside>
    </div>
  );
}

/** Central Stage's chart, titled by its result: the peak with the interventions against the peak without. */
function centralTitle(p: Pair): string {
  const [a, b] = [SHARE.shown(p.with), SHARE.shown(p.without)];
  if (Math.abs(a - b) < Math.round(RELEVANT_POINTS * 100)) return "Vârful la Central Stage rămâne aproape același";
  return `Intervențiile ${a > b ? "ridică" : "coboară"} vârful Central Stage de la ${b}% la ${a}%`;
}

/** The queues' chart, titled by the change in the time spent in queues (the chart's area). */
function queueTitle(p: Pair): string {
  const [a, b] = [HOURS.shown(p.with), HOURS.shown(p.without)];
  const share = b === 0 ? 0 : Math.round((Math.abs(a - b) / b) * 100);
  if (share < Math.round(RELEVANT_SHARE * 100)) return "Intervențiile abia schimbă numărul de persoane la coadă";
  return `Intervențiile ${a < b ? "reduc" : "cresc"} cu ${share}% numărul de persoane la coadă`;
}

/** The zones' chart, titled by how many of the zones that went over 85% spent less time there. */
function zonesTitle(shortened: number, total: number): string {
  if (shortened === 0) return `Intervențiile nu scurtează timpul peste ${pct(FULL_ABOVE)} în nicio zonă`;
  return `Intervențiile scurtează timpul peste ${pct(FULL_ABOVE)} în ${shortened} din ${count(total, "zonă", "zone")}`;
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
            față de seara fără intervenții{relevant ? (good ? ", o îmbunătățire" : ", o înrăutățire") : ", o diferență mică"}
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
