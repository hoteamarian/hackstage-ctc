/**
 * `pnpm sim:effect` (docs/SIMULARE-REALISTA.md, faza A): what ponts and quests change, measured honestly. The same night
 * run twice with the same people (common random numbers), without and with ponts and quests chosen by the template,
 * on 30 seeds; for each figure, the mean difference, its 95% confidence interval and the share of nights it helped.
 * Then how much it depends on the assumptions nobody has measured: how readily a pont is taken and how many visitors
 * have the app. Not a test: it always passes and prints the tables. SEEDS=n runs fewer nights.
 */
import { it } from "vitest";
import { hm, type ZoneId } from "@/data/zones";
import { Director, runDirected } from "@/quests/director";
import { createSim, type Sim, type Waits } from "@/sim/engine";
import { APP_SHARE, PONT_ACCEPT } from "@/sim/params";

const FROM = hm(23);
const TO = hm(23, 40);
const FNB: ZoneId[] = ["food-corner", "terasa-arena", "beraria", "bar-1", "bar-2", "bar-3", "bar-4"];
const SEEDS = Array.from({ length: Number(process.env.SEEDS ?? 30) }, (_, k) => 2026 + k);
/** Student's t for 95% with n − 1 degrees of freedom (n ≥ 10); 1,96 beyond 30. */
const t95 = (n: number) => (n >= 30 ? 2.045 : n >= 20 ? 2.093 : n >= 10 ? 2.262 : 2.776);

interface Night {
  waitAvg: number;
  waitP90: number;
  queueMin: number;
  gaveUp: number;
  revenue: number;
  peakWait: number;
  centralPeak: number;
  pontMoved: number;
  questArrived: number;
  promised: number;
  waited: number;
  inside: number;
}

const gaveUp = (s: Sim) => FNB.reduce((n, z) => n + s.stats()[z].lost, 0);
const revenue = (s: Sim) => Object.values(s.stats()).reduce((n, z) => n + z.revenue, 0) / 100;

function p90(a: Waits, b: Waits): number {
  const h = b.hist.map((v, k) => v - a.hist[k]);
  const total = h.reduce((x, y) => x + y, 0);
  let seen = 0;
  for (let k = 0; k < h.length; k++) {
    seen += h[k];
    if (seen >= 0.9 * total) return k;
  }
  return h.length - 1;
}

/** One night from FROM to TO, with or without the director; the figures of that window. */
function night(seed: number, directed: boolean, options: { pontAccept?: number; appShare?: number } = {}): Night {
  const sim = createSim(seed, undefined, options);
  const director = directed ? new Director(sim) : null;
  const advance = (m: number) => (director ? runDirected(director, m) : sim.runUntil(m));
  advance(FROM);
  const w0 = sim.waits();
  const g0 = gaveUp(sim);
  const r0 = revenue(sim);
  let queueMin = 0;
  let peakWait = 0;
  let centralPeak = 0;
  for (let m = FROM + 1; m <= TO; m++) {
    advance(m);
    const zones = sim.truth().zones;
    for (const z of FNB) {
      queueMin += zones[z].queued;
      peakWait = Math.max(peakWait, zones[z].waitMin ?? 0);
    }
    centralPeak = Math.max(centralPeak, zones["central-stage"].load);
  }
  const w1 = sim.waits();
  const done = director ? director.view().interventions : [];
  const ponts = done.filter((i) => i.kind === "pont");
  return {
    waitAvg: (w1.minutes - w0.minutes) / Math.max(1, w1.served - w0.served),
    waitP90: p90(w0, w1),
    queueMin,
    gaveUp: gaveUp(sim) - g0,
    revenue: revenue(sim) - r0,
    peakWait,
    centralPeak,
    pontMoved: ponts.reduce((n, i) => n + i.accepted, 0),
    questArrived: done.filter((i) => i.kind === "quest").reduce((n, i) => n + i.arrived, 0),
    promised: ponts.reduce((n, i) => n + i.promisedMin, 0) / Math.max(1, ponts.reduce((n, i) => n + i.arrived, 0)),
    waited: ponts.reduce((n, i) => n + i.waitedMin, 0) / Math.max(1, ponts.reduce((n, i) => n + i.arrived, 0)),
    inside: sim.truth().people,
  };
}

function summary(diffs: number[], digits = 1) {
  const n = diffs.length;
  const mean = diffs.reduce((a, b) => a + b, 0) / n;
  const sd = Math.sqrt(diffs.reduce((a, d) => a + (d - mean) ** 2, 0) / Math.max(1, n - 1));
  const half = (t95(n) * sd) / Math.sqrt(n);
  const f = (v: number) => v.toFixed(digits);
  return `${f(mean)} (${f(mean - half)} … ${f(mean + half)})`;
}

const pct = (a: number, b: number) => (b === 0 ? 0 : ((a - b) / b) * 100);

it("measures what ponts and quests change, on paired nights", () => {
  const pairs = SEEDS.map((seed) => ({ without: night(seed, false), with: night(seed, true) }));
  const rows: [string, (p: { without: Night; with: Night }) => number, string, (p: { without: Night; with: Night }) => boolean][] = [
    ["Așteptarea medie la plată (min)", (p) => p.with.waitAvg - p.without.waitAvg, "", (p) => p.with.waitAvg < p.without.waitAvg],
    ["Așteptarea p90 la plată (min)", (p) => p.with.waitP90 - p.without.waitP90, "", (p) => p.with.waitP90 < p.without.waitP90],
    ["Minute de coadă, mâncare și băuturi (%)", (p) => pct(p.with.queueMin, p.without.queueMin), "", (p) => p.with.queueMin < p.without.queueMin],
    ["Minute de coadă economisite (mii de minute-vizitator)", (p) => (p.without.queueMin - p.with.queueMin) / 1000, "", (p) => p.with.queueMin < p.without.queueMin],
    ["Renunțări la coadă (%)", (p) => pct(p.with.gaveUp, p.without.gaveUp), "", (p) => p.with.gaveUp < p.without.gaveUp],
    ["Renunțări la coadă (vizitatori)", (p) => p.with.gaveUp - p.without.gaveUp, "", (p) => p.with.gaveUp < p.without.gaveUp],
    ["Încasări (lei)", (p) => p.with.revenue - p.without.revenue, "", (p) => p.with.revenue > p.without.revenue],
    ["Cea mai lungă coadă (min)", (p) => p.with.peakWait - p.without.peakWait, "", (p) => p.with.peakWait < p.without.peakWait],
    ["Vârf la Central Stage (pp)", (p) => (p.with.centralPeak - p.without.centralPeak) * 100, "", (p) => p.with.centralPeak > p.without.centralPeak],
  ];
  console.log(`\n${pairs.length} nopți pereche, ${festival(FROM)}–${festival(TO)}, pontul acceptat de ${PONT_ACCEPT} × câștigul, aplicația la ${APP_SHARE * 100}% dintre vizitatori`);
  console.table(
    Object.fromEntries(
      rows.map(([name, diff, , helped]) => [name, { "diferența medie (IÎ 95%)": summary(pairs.map(diff)), "nopți în care ajută": `${pairs.filter(helped).length}/${pairs.length}` }]),
    ),
  );
  const moved = pairs.map((p) => ((p.with.pontMoved + p.with.questArrived) / p.with.inside) * 100);
  console.table({
    "fără intervenții": {
      "așteptare medie (min)": summary(pairs.map((p) => p.without.waitAvg)),
      "p90 (min)": summary(pairs.map((p) => p.without.waitP90), 0),
      "cea mai lungă coadă (min)": summary(pairs.map((p) => p.without.peakWait), 0),
      "renunțări": summary(pairs.map((p) => p.without.gaveUp), 0),
    },
  });
  console.table({
    "mutați": {
      "de ponturi (vizitatori)": summary(pairs.map((p) => p.with.pontMoved), 0),
      "de quest-uri (au ajuns)": summary(pairs.map((p) => p.with.questArrived), 0),
      "din public (%)": summary(moved),
      "pont: promis / trăit (min)": `${summary(pairs.map((p) => p.with.promised))} / ${summary(pairs.map((p) => p.with.waited))}`,
    },
  });
}, 1_800_000);

/** How much the effect depends on the two assumptions nobody has measured at NIBIRU (docs/SIMULARE-REALISTA.md, faza G). */
it("shows how the effect depends on the pont's acceptance and the app's reach", () => {
  const seeds = SEEDS.slice(0, Math.min(10, SEEDS.length));
  const base = seeds.map((seed) => night(seed, false));
  const rows = [];
  for (const appShare of [0.25, 0.4]) {
    for (const pontAccept of [0.35, 0.7]) {
      const runs = seeds.map((seed) => night(seed, true, { appShare, pontAccept }));
      rows.push({
        aplicația: `${appShare * 100}%`,
        "acceptare pont (câștig ≥ 15 min)": pontAccept,
        "renunțări (%)": summary(runs.map((r, k) => pct(r.gaveUp, base[k].gaveUp))),
        "minute de coadă (%)": summary(runs.map((r, k) => pct(r.queueMin, base[k].queueMin))),
        "cea mai lungă coadă (min)": summary(runs.map((r, k) => r.peakWait - base[k].peakWait)),
        "Central Stage (pp)": summary(runs.map((r, k) => (r.centralPeak - base[k].centralPeak) * 100)),
        "mutați de ponturi": summary(runs.map((r) => r.pontMoved), 0),
      });
    }
  }
  console.table(rows);
}, 1_800_000);

function festival(m: number) {
  return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}
