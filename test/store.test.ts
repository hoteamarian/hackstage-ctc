import { beforeEach, describe, expect, it } from "vitest";
import { hm, ZONES } from "@/data/zones";
import { DEMO_START } from "@/sim/params";
import { useFestival } from "@/store/festival";

const initial = useFestival.getState();

describe("festival store", () => {
  beforeEach(() => useFestival.setState(initial, true));

  it("starts from the demo's simulator at 22:40, for every zone", () => {
    const s = useFestival.getState();
    expect(s.minute).toBe(DEMO_START);
    for (const z of ZONES) {
      const zone = s.zones[z.id];
      expect(zone, z.id).toBeDefined();
      expect(zone.load).toBeGreaterThanOrEqual(0);
      expect(zone.load).toBeLessThanOrEqual(1);
      expect(zone.people).toBeGreaterThanOrEqual(0);
    }
  });

  it("takes a snapshot from the simulator and keeps the points", () => {
    useFestival.getState().addPoints("quest", 150, "Quest la Central Stage");
    const zones = { ...initial.zones, "food-corner": { people: 1_150, load: 0.96, waitMin: 20, source: "app" as const, updatedAt: hm(23, 4), declared: null } };
    useFestival.getState().setSnapshot({ minute: hm(23, 5), people: 19_000, zones, interventions: [] });
    const s = useFestival.getState();
    expect(s.minute).toBe(hm(23, 5));
    expect(s.zones["food-corner"].waitMin).toBe(20);
    expect(s.points.total).toBe(150);
  });

  it("adds points with their source, label and festival minute, newest first", () => {
    useFestival.getState().addPoints("quest", 150, "Quest la Central Stage");
    useFestival.getState().addPoints("clue", 50, "Indiciu rezolvat");
    const { points } = useFestival.getState();
    expect(points.total).toBe(200);
    expect(points.history.map((p) => p.label)).toEqual(["Indiciu rezolvat", "Quest la Central Stage"]);
    expect(points.history[0]).toMatchObject({ source: "clue", amount: 50, at: DEMO_START });
  });
});
