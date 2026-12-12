/**
 * `pnpm sim:report`: the night minute by minute, for tuning src/sim/params.ts. Not a test: it always passes
 * and prints the table. Rows from 22:40 to 23:20; set REPORT_FROM / REPORT_TO (HH:MM) to look elsewhere.
 */
import { it } from "vitest";
import { hm, type ZoneId } from "@/data/zones";
import { festivalClock } from "@/lib/format";
import { createSim } from "@/sim/engine";

const parse = (s: string | undefined, fallback: number) => {
  if (!s) return fallback;
  const [h, m] = s.split(":").map(Number);
  return hm(h < 12 ? h + 24 : h, m);
};

const FROM = parse(process.env.REPORT_FROM, hm(22, 40));
const TO = parse(process.env.REPORT_TO, hm(23, 20));
const BARS: ZoneId[] = ["beraria", "bar-1", "bar-2", "bar-3", "bar-4"];

it("prints the night", () => {
  const sim = createSim();
  const rows: Record<string, string | number>[] = [];
  for (let m = FROM; m <= TO; m++) {
    sim.runUntil(m);
    const { zones } = sim.snapshot();
    const stats = sim.stats();
    const pct = (id: ZoneId) => Math.round(zones[id].load * 100);
    rows.push({
      ora: festivalClock(m),
      "food coadă": sim.sensor("food-corner"),
      "food min": zones["food-corner"].waitMin ?? "",
      "food %": pct("food-corner"),
      "food pierdute": stats["food-corner"].lost,
      "arena %": pct("arena"),
      "central %": pct("central-stage"),
      "baruri min": BARS.map((b) => zones[b].waitMin).join(" "),
      "baruri %": BARS.map(pct).join(" "),
      promenada: pct("promenada"),
      "pe alei": sim.snapshot().people - Object.values(zones).reduce((n, z) => n + z.people, 0),
      "pierdute total": Object.values(stats).reduce((n, s) => n + s.lost, 0),
    });
  }
  console.table(rows);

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
