/**
 * `pnpm sim:report`: the night minute by minute, for tuning src/sim/params.ts. Not a test: it always passes
 * and prints the table. Rows from 22:10 to 23:00, the demo; set REPORT_FROM / REPORT_TO (HH:MM) to look elsewhere.
 * "est." columns are what the organizer sees (the estimate from signals); the others are what really happens.
 */
import { it } from "vitest";
import { hm, ZONES, type ZoneId } from "@/data/zones";
import { festivalClock } from "@/lib/format";
import { createSim } from "@/sim/engine";
import { estimate } from "@/sim/estimate";

const parse = (s: string | undefined, fallback: number) => {
  if (!s) return fallback;
  const [h, m] = s.split(":").map(Number);
  return hm(h < 12 ? h + 24 : h, m);
};

const FROM = parse(process.env.REPORT_FROM, hm(22, 10));
const TO = parse(process.env.REPORT_TO, hm(23));
const BARS: ZoneId[] = ["beraria", "bar-1", "bar-2", "bar-3", "bar-4"];

it("prints the night", { timeout: 600_000 }, () => {
  const sim = createSim();
  const rows: Record<string, string | number>[] = [];
  for (let m = FROM; m <= TO; m++) {
    sim.runUntil(m);
    const truth = sim.truth();
    const { zones } = truth;
    const seen = estimate(sim.signals()).zones;
    const stats = sim.stats();
    const pct = (id: ZoneId) => Math.round(zones[id].load * 100);
    const est = (id: ZoneId) => Math.round(seen[id].load * 100);
    rows.push({
      ora: festivalClock(m),
      "food coadă": sim.sensor("food-corner"),
      "food min": zones["food-corner"].waitMin ?? "",
      "est. min": seen["food-corner"].waitMin ?? "",
      "food %": pct("food-corner"),
      "est. %": est("food-corner"),
      "food pierdute": stats["food-corner"].lost,
      "arena %": pct("arena"),
      "central %": pct("central-stage"),
      "est. central": est("central-stage"),
      "baruri min": BARS.map((b) => zones[b].waitMin).join(" "),
      "baruri %": BARS.map(pct).join(" "),
      "est. baruri %": BARS.map(est).join(" "),
      "pe alei": truth.people - Object.values(zones).reduce((n, z) => n + z.people, 0),
      "pierdute total": Object.values(stats).reduce((n, s) => n + s.lost, 0),
    });
  }
  console.table(rows);

  // How far the organizer's estimate is from the truth, every 5 minutes from 21:00 to 23:30 on a fresh night.
  const check = createSim();
  const errors = new Map<ZoneId, number[]>();
  for (let m = hm(21); m <= hm(23, 30); m += 5) {
    check.runUntil(m);
    const truth = check.truth().zones;
    const seen = estimate(check.signals()).zones;
    for (const z of ZONES) errors.set(z.id, [...(errors.get(z.id) ?? []), Math.abs(seen[z.id].people - truth[z.id].people) / z.capacity]);
  }
  console.table(
    Object.fromEntries(
      [...errors].map(([id, e]) => [id, { "eroare medie (% din capacitate)": Math.round((e.reduce((a, b) => a + b, 0) / e.length) * 100), "sub 15%": `${e.filter((x) => x <= 0.15).length}/${e.length}` }]),
    ),
  );

  // Where the money went by the last row: visitors who paid, who left a queue without buying, and revenue.
  const stats = sim.stats();
  console.table(
    Object.fromEntries(
      Object.entries(stats)
        .filter(([, s]) => s.paid + s.lost > 0)
        .map(([id, s]) => [id, { plătit: s.paid, pierdute: s.lost, "încasat (lei)": Math.round(s.revenue / 100) }]),
    ),
  );
});
