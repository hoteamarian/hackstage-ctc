/**
 * `pnpm sim:effect`: the demo's night from 22:50 to 23:40, without and with ponts and quests chosen by the template
 * (docs/FAZA-3.md), then every pont and quest with what it did.
 */
import { it } from "vitest";
import { hm } from "@/data/zones";
import { festivalClock } from "@/lib/format";
import { createSim } from "@/sim/engine";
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
