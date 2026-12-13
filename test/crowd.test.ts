import { describe, expect, it } from "vitest";
import { hasQueueSensor, hm, ZONES, type ZoneId } from "@/data/zones";
import { crowdView, HOLD_MIN, JUMP_MIN, queueMinutes, type CrowdMemory } from "@/lib/crowd";
import { badgeWidth, chipWidth, pillWidth, placeBadges, placeChips, type LaidDot, type LaidPin, type Side } from "@/lib/crowd-layout";
import { createSim } from "@/sim/engine";
import { estimate } from "@/sim/estimate";

type Readings = Record<ZoneId, { load: number; waitMin: number | null }>;

/** Every zone quiet, the bars and Food Corner with no queue, then the given readings. */
function readings(over: Partial<Readings> = {}): Readings {
  const all = Object.fromEntries(ZONES.map((z) => [z.id, { load: 0.5, waitMin: hasQueueSensor(z) ? 0 : null }])) as Readings;
  return { ...all, ...over };
}

/** Runs the readings minute after minute and returns the memory and the pins of the last one. */
function run(steps: [minute: number, over: Partial<Readings>][], start: CrowdMemory | null = null) {
  let memory = start;
  let pins = {} as ReturnType<typeof crowdView>["pins"];
  for (const [minute, over] of steps) ({ memory, pins } = crowdView(memory, readings(over), minute));
  return { memory: memory!, pins };
}

describe("queueMinutes", () => {
  it("rounds to whole minutes, with 0 under one minute", () => {
    expect(queueMinutes(0)).toBe(0);
    expect(queueMinutes(0.99)).toBe(0);
    expect(queueMinutes(1.4)).toBe(1);
    expect(queueMinutes(14.4)).toBe(14);
    expect(queueMinutes(14.5)).toBe(15);
  });
});

describe("crowdView: the queues", () => {
  it("always shows the bars and Food Corner, even with no queue", () => {
    const { pins } = run([[hm(22), {}]]);
    for (const z of ZONES.filter(hasQueueSensor)) expect(pins[z.id]).toEqual({ kind: "queue", minutes: 0, long: false });
  });

  it("turns a queue red at 15 minutes as shown, at once, and back at once", () => {
    const at = (waitMin: number, minute: number, memory: CrowdMemory | null) =>
      crowdView(memory, readings({ "bar-1": { load: 0.5, waitMin } }), minute);
    const a = at(14.4, hm(22), null);
    expect(a.pins["bar-1"]).toEqual({ kind: "queue", minutes: 14, long: false });
    const b = at(14.5, hm(22, 0.25), a.memory);
    expect(b.pins["bar-1"]).toEqual({ kind: "queue", minutes: 15, long: true });
    const c = at(13, hm(22, 0.5), b.memory);
    expect(c.pins["bar-1"]).toEqual({ kind: "queue", minutes: 13, long: false });
  });

  it("never marks a bar crowded by how full it is: only its queue counts", () => {
    const { pins } = run([[hm(23, 20), { "bar-4": { load: 0.95, waitMin: 7 } }]]);
    expect(pins["bar-4"]).toEqual({ kind: "queue", minutes: 7, long: false });
  });

  it("leaves out a place with a sensor but no estimate of its queue", () => {
    const { pins } = run([[hm(22), { "food-corner": { load: 0.5, waitMin: null } }]]);
    expect(pins["food-corner"]).toBeUndefined();
  });
});

describe("crowdView: the crowded zones", () => {
  const full = { load: 0.9, waitMin: null };
  const between = { load: 0.82, waitMin: null };
  const under = { load: 0.79, waitMin: null };

  it("shows nothing for a zone that is not crowded", () => {
    const { pins } = run([[hm(22), {}]]);
    for (const z of ZONES.filter((z) => !hasQueueSensor(z))) expect(pins[z.id]).toBeUndefined();
  });

  it("starts from the threshold, without waiting, when there is no memory", () => {
    expect(run([[hm(22), { "sponsor-3": full }]]).pins["sponsor-3"]).toEqual({ kind: "crowded" });
  });

  it(`shows a zone over 85% only once it has stayed over for ${HOLD_MIN} min`, () => {
    const t = hm(22);
    expect(run([[t, {}], [t + 1, { arena: full }]]).pins.arena).toBeUndefined();
    expect(run([[t, {}], [t + 1, { arena: full }], [t + 2, { arena: full }]]).pins.arena).toBeUndefined();
    expect(run([[t, {}], [t + 1, { arena: full }], [t + 2, { arena: full }], [t + 3, { arena: full }]]).pins.arena).toEqual({ kind: "crowded" });
  });

  it("keeps it until it falls under 80%, then for the same wait", () => {
    const t = hm(23);
    const on = run([[t, { "the-fool": full }]]).memory;
    expect(run([[t + 1, { "the-fool": between }], [t + 4, { "the-fool": between }]], on).pins["the-fool"]).toEqual({ kind: "crowded" });
    expect(run([[t + 1, { "the-fool": under }], [t + 2, { "the-fool": under }]], on).pins["the-fool"]).toEqual({ kind: "crowded" });
    expect(run([[t + 1, { "the-fool": under }], [t + 2, { "the-fool": under }], [t + 3, { "the-fool": under }]], on).pins["the-fool"]).toBeUndefined();
  });

  it("starts the wait over when the zone comes back before it ends", () => {
    const t = hm(23);
    const on = run([[t, { "the-fool": full }]]).memory;
    const steps: [number, Partial<Readings>][] = [
      [t + 1, { "the-fool": under }],
      [t + 2, { "the-fool": between }],
      [t + 3, { "the-fool": under }],
      [t + 4, { "the-fool": under }],
    ];
    expect(run(steps, on).pins["the-fool"]).toEqual({ kind: "crowded" });
  });

  it("starts over from the thresholds when the clock goes back or jumps ahead", () => {
    const t = hm(23);
    const on = run([[t, { arena: full }]]).memory;
    expect(run([[t - 20, { arena: between }]], on).pins.arena).toBeUndefined();
    expect(run([[t + JUMP_MIN + 1, { arena: between }]], on).pins.arena).toBeUndefined();
    expect(run([[t + JUMP_MIN, { arena: between }]], on).pins.arena).toEqual({ kind: "crowded" });
  });
});

describe("crowdView on the simulated night", () => {
  it("changes a zone's state at most 10 times in the night, checked every 15 festival seconds", () => {
    const sim = createSim();
    let memory: CrowdMemory | null = null;
    let shown = new Set<string>();
    const changes = new Map<string, number>();
    for (let m = hm(20, 30); m <= hm(27); m += 0.25) {
      sim.runUntil(m);
      const view = crowdView(memory, estimate(sim.signals()).zones, m);
      memory = view.memory;
      const now = new Set(Object.entries(view.pins).filter(([, p]) => p.kind === "crowded").map(([id]) => id));
      for (const id of new Set([...now, ...shown])) if (now.has(id) !== shown.has(id)) changes.set(id, (changes.get(id) ?? 0) + 1);
      shown = now;
    }
    expect(Math.max(0, ...changes.values())).toBeLessThanOrEqual(10);
  });
});

describe("placeChips", () => {
  const pin = (id: string, x: number, prefer: Side = "right"): LaidPin => ({ id, x, y: 50, width: 32, chip: { width: 60, prefer } });

  it("puts every chip on its side when there is room", () => {
    expect(placeChips([pin("a", 10), pin("b", 50, "left")], 4000)).toEqual({ a: "right", b: "left" });
  });

  it("puts a chip on the other side when a pin is in the way", () => {
    // 2% of 4000 px: the other pin is 80 px to the right, inside the chip's 2 + 60 px past the pill's edge.
    expect(placeChips([pin("a", 10), { id: "b", x: 11.5, y: 50, width: 32 }], 4000)).toEqual({ a: "left" });
  });

  it("gives the room to the chip placed first, and leaves a chip out when neither side has room", () => {
    // On a 4000 px map: a's pill ends at 416 px, b's starts at 484 px; c's pill (564–596 px) blocks b's right side.
    const a = pin("a", 10);
    const b = pin("b", 12.5, "left");
    const c: LaidPin = { id: "c", x: 14.5, y: 50, width: 32 };
    expect(placeChips([a, b, c], 4000)).toEqual({ a: "right", b: null });
    expect(placeChips([b, a, c], 4000)).toEqual({ b: "left", a: "left" });
  });

  it("places every chip on its side before the map is measured", () => {
    expect(placeChips([pin("a", 10), pin("b", 10.1)], 0)).toEqual({ a: "right", b: "right" });
  });

  it("sizes pills and chips from their text", () => {
    expect(pillWidth("C", false)).toBe(32);
    expect(pillWidth("FC", true)).toBe(32 + 18);
    expect(chipWidth("35 min")).toBe(32 + 7 * 6);
  });
});

describe("placeBadges (the organizer's map)", () => {
  const dot = (id: string, x: number, y: number, badge = true): LaidDot => ({ id, x, y, size: 14, ...(badge ? { badge: { width: badgeWidth("33 min") } } : {}) });

  it("puts each badge right of its dot, or on the next side with room", () => {
    // At 1.000 px a percent of width is 10 px: b stands 3 % (30 px) right of a, so a's badge (~51 px) cannot go right.
    expect(placeBadges([dot("a", 50, 50), dot("b", 53, 50, false)], 1_000)).toEqual({ a: "left" });
    expect(placeBadges([dot("a", 50, 50), dot("b", 80, 50)], 1_000)).toEqual({ a: "right", b: "right" });
  });

  it("places them in the order given, and leaves one out where no side has room", () => {
    const around = [dot("c", 53, 50, false), dot("l", 47, 50, false), dot("d", 50, 53, false), dot("u", 50, 47, false)];
    expect(placeBadges([dot("a", 50, 50), ...around], 1_000)).toEqual({ a: null });
  });

  it("puts every badge on the right before the map is measured", () => {
    expect(placeBadges([dot("a", 50, 50), dot("b", 51, 50)], 0)).toEqual({ a: "right", b: "right" });
  });
});
