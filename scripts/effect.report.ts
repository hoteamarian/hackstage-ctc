/**
 * `pnpm sim:effect` (docs/SCENARIU-CONCERT.md): what the optimization changes in the demo's concert, measured honestly. The same
 * night run twice with the same people (common random numbers), without and with the optimization (the template writing), from
 * the demo's start to its end, on 30 seeds. For each figure: the night without, the mean difference, its 95% confidence
 * interval and the share of nights it helped. Then the same with more fans on the app and more of them taking a pont.
 * Not a test: it always passes and prints the tables. SEEDS=n runs fewer nights.
 */
import { it } from "vitest";
import { ZONES, type ZoneId } from "@/data/zones";
import { sideOf } from "@/night/history";
import { arenaLongest, arenaQueue, moved } from "@/night/metrics";
import { Director, runDirected } from "@/quests/director";
import { createSim, type Sim, type SimOptions } from "@/sim/engine";
import { festivalClock } from "@/lib/format";
import { APP_SHARE, DEMO_START, PONT_ACCEPT } from "@/sim/params";
import { SCENARIO } from "@/sim/scenario";

const START = DEMO_START;
const END = SCENARIO.end;
const FNB = ZONES.filter((z) => z.kind === "bar" || z.kind === "food" || z.kind === "sponsor").map((z) => z.id as ZoneId);
const SEEDS = Array.from({ length: Number(process.env.SEEDS ?? 30) }, (_, k) => 2026 + k);
/** Student's t for 95%, by the number of nights. */
const t95 = (n: number) => (n >= 30 ? 2.045 : n >= 20 ? 2.093 : n >= 10 ? 2.262 : n >= 6 ? 2.571 : 3.182);

interface Figures {
  /** The average queue by the Arena over the window, and at its end; the longest after the first ten minutes. In minutes. */
  arenaAvg: number;
  arenaEnd: number;
  arenaLongestLate: number;
  /** Hours spent in queues, all fans together. */
  queueHours: number;
  /** Visitors who gave up a queue; lei taken. */
  gaveUp: number;
  revenue: number;
  /** Those the ponts moved and their average wait there; visits to the sponsors through quests. */
  moved: number;
  movedWait: number;
  sponsors: number;
}

const totals = (s: Sim) => {
  const stats = Object.values(s.stats());
  return { gaveUp: stats.reduce((n, z) => n + z.lost, 0), revenue: stats.reduce((n, z) => n + z.revenue, 0) / 100 };
};

/** One night, with or without the optimization, over the demo's window. */
function night(seed: number, directed: boolean, options: SimOptions = {}): Figures {
  const sim = createSim(seed, undefined, options);
  const director = directed ? new Director(sim) : null;
  sim.runUntil(START);
  const before = totals(sim);
  let arenaSum = 0;
  let longestLate = 0;
  let queued = 0;
  for (let m = START + 1; m <= END; m++) {
    if (director) runDirected(director, m, START);
    else sim.runUntil(m);
    const side = sideOf(sim);
    arenaSum += arenaQueue(side);
    if (m >= START + 10) longestLate = Math.max(longestLate, arenaLongest(side));
    queued += FNB.reduce((n, z) => n + side.zones[z].queued, 0);
  }
  const after = totals(sim);
  const done = moved(director?.view().interventions ?? []);
  return {
    arenaAvg: arenaSum / (END - START),
    arenaEnd: arenaQueue(sideOf(sim)),
    arenaLongestLate: longestLate,
    queueHours: queued / 60,
    gaveUp: after.gaveUp - before.gaveUp,
    revenue: after.revenue - before.revenue,
    moved: done.people,
    movedWait: done.waitMin,
    sponsors: done.sponsors,
  };
}

/** Mean and 95% interval of a list of values. */
function interval(values: number[]): string {
  const n = values.length;
  const mean = values.reduce((a, b) => a + b, 0) / n;
  const sd = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, n - 1));
  const half = (t95(n) * sd) / Math.sqrt(n);
  const f = (v: number) => (Math.abs(v) >= 100 ? Math.round(v).toString() : v.toFixed(1));
  return `${f(mean)} (${f(mean - half)} … ${f(mean + half)})`;
}

type Key = keyof Figures;
const ROWS: { key: Key; name: string; better: "lower" | "higher" }[] = [
  { key: "arenaAvg", name: "Coada medie lângă Arena (min)", better: "lower" },
  { key: "arenaEnd", name: `Coada medie lângă Arena la ${festivalClock(END)} (min)`, better: "lower" },
  { key: "arenaLongestLate", name: `Cea mai lungă coadă lângă Arena după ${festivalClock(START + 10)} (min)`, better: "lower" },
  { key: "queueHours", name: "Timp total la cozi (ore)", better: "lower" },
  { key: "gaveUp", name: "Renunțări la coadă (vizitatori)", better: "lower" },
  { key: "revenue", name: "Încasări (lei)", better: "higher" },
];

function pairs(options: SimOptions = {}) {
  return SEEDS.map((seed) => ({ without: night(seed, false, options), with: night(seed, true, options) }));
}

it("measures what the optimization changes in the concert, on paired nights", () => {
  const nights = pairs();
  console.log(`\n${SEEDS.length} seri pereche, ${festivalClock(START)}–${festivalClock(END)}. Aplicația la ${APP_SHARE * 100}%, pontul acceptat de ${PONT_ACCEPT * 100}% la câștig mare.\n`);
  const table: Record<string, Record<string, string>> = {};
  for (const r of ROWS) {
    const diffs = nights.map((p) => p.with[r.key] - p.without[r.key]);
    const helped = diffs.filter((d) => (r.better === "lower" ? d < 0 : d > 0)).length;
    table[r.name] = {
      "fără optimizare": interval(nights.map((p) => p.without[r.key])),
      "cu optimizare": interval(nights.map((p) => p.with[r.key])),
      diferența: interval(diffs),
      seri: `${helped}/${nights.length}`,
    };
  }
  console.table(table);
  console.table({
    "Cu optimizare": {
      "mutați de ponturi": interval(nights.map((p) => p.with.moved)),
      "așteptarea lor acolo (min)": interval(nights.map((p) => p.with.movedWait)),
      "vizite la sponsori": interval(nights.map((p) => p.with.sponsors)),
      "ore economisite": interval(nights.map((p) => p.without.queueHours - p.with.queueHours)),
    },
  });
});

it("shows how the effect moves with the app's reach and the pont's acceptance", () => {
  const sweep: Record<string, Record<string, string>> = {};
  for (const [appShare, pontAccept] of [
    [0.4, 0.7],
    [0.4, 0.8],
    [0.6, 0.7],
    [0.6, 0.8],
  ]) {
    const nights = pairs({ appShare, pontAccept });
    sweep[`aplicația ${appShare * 100}%, pontul ${pontAccept * 100}%`] = {
      "coada medie lângă Arena, fără → cu (min)": `${interval(nights.map((p) => p.without.arenaAvg))} → ${interval(nights.map((p) => p.with.arenaAvg))}`,
      "ore economisite": interval(nights.map((p) => p.without.queueHours - p.with.queueHours)),
    };
  }
  console.table(sweep);
});
