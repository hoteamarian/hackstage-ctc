/**
 * `pnpm sim:effect`: the demo's night from 22:50 to 23:40, without and with ponts and quests chosen by the template
 * (docs/FAZA-3.md), then every pont and quest with what it did, then how much it all depends on the quest acceptance
 * rate.
 */
import { it } from "vitest";
import { hm } from "@/data/zones";
import { festivalClock } from "@/lib/format";
import { createSim, type Sim } from "@/sim/engine";
import { SEED } from "@/sim/params";
import { Director, runDirected } from "@/quests/director";

it("runs the night with and without interventions", () => {
  const base = createSim();
  const sim = createSim();
  const director = new Director(sim);
  const rows = [];
  for (let m = hm(22, 50); m <= hm(23, 40); m += 2) {
    base.runUntil(m);
    runDirected(director, m);
    const b = base.truth().zones;
    const t = sim.truth().zones;
    const lost = (s: ReturnType<typeof sim.stats>) => Object.values(s).reduce((n, z) => n + z.lost, 0);
    rows.push({
      ora: festivalClock(m),
      "food min fără/cu": `${b["food-corner"].waitMin}/${t["food-corner"].waitMin}`,
      "bar-1 fără/cu": `${b["bar-1"].waitMin}/${t["bar-1"].waitMin}`,
      "central % fără/cu": `${Math.round(b["central-stage"].load * 100)}/${Math.round(t["central-stage"].load * 100)}`,
      "pierdute fără/cu": `${lost(base.stats())}/${lost(sim.stats())}`,
      active: director.interventions.filter((i) => i.status === "active").map((i) => i.id.split("@")[0]).join(" "),
    });
  }
  console.table(rows);
  console.table(director.view().interventions.map((i) => ({ id: i.id, status: i.status, motiv: i.endReason, trimis: i.sent, acceptat: i.accepted, ajuns: i.arrived, puncte: i.pointsGiven })));
});

/**
 * Sensitivity (docs/FAZA-3.md, "Testele"): how much the effect depends on the quest acceptance rate, which is a
 * prudent choice (12%), not a measurement. The demo's seed and seeds 1–5, 23:00–23:40.
 */
it("shows how much the effect depends on the quest acceptance rate", () => {
  const seeds = [SEED, 1, 2, 3, 4, 5];
  const lost = (s: Sim) => Object.values(s.stats()).reduce((n, z) => n + z.lost, 0);
  const without = seeds.map((seed) => {
    const sim = createSim(seed);
    sim.runUntil(hm(23));
    const lost0 = lost(sim);
    let peak = 0;
    for (let m = hm(23, 5); m <= hm(23, 40); m++) {
      sim.runUntil(m);
      peak = Math.max(peak, sim.truth().zones["central-stage"].load);
    }
    return { peak, lost: lost(sim) - lost0 };
  });
  const pct = (x: number) => `${Math.round(x * 100)}%`;
  const range = (xs: number[], show: (x: number) => string) => `${show(Math.min(...xs))}–${show(Math.max(...xs))}`;
  const rows = [0.05, 0.12, 0.2].map((rate) => {
    const runs = seeds.map((seed, k) => {
      const director = new Director(createSim(seed, undefined, { questAccept: rate }));
      runDirected(director, hm(23));
      const lost0 = lost(director.sim);
      let peak = 0;
      for (let m = hm(23, 5); m <= hm(23, 40); m++) {
        runDirected(director, m);
        peak = Math.max(peak, director.sim.truth().zones["central-stage"].load);
      }
      const quests = director.view().interventions.filter((i) => i.kind === "quest");
      return {
        peak,
        lostCut: 1 - (lost(director.sim) - lost0) / without[k].lost,
        arrived: quests.reduce((n, i) => n + i.arrived, 0),
      };
    });
    return {
      "acceptare quest": pct(rate),
      "Central Stage vârf fără": range(without.map((w) => w.peak), pct),
      "Central Stage vârf cu": range(runs.map((r) => r.peak), pct),
      "au ajuns la quest": range(runs.map((r) => r.arrived), String),
      "vânzări pierdute, mai puține cu": range(runs.map((r) => r.lostCut), pct),
    };
  });
  console.table(rows);
});
