/**
 * The loop in the browser (docs/FAZA-3.md, "Bucla în browser"), driven frame by frame: with the template it makes
 * the night the tests check (runDirected), and with Claude the clock waits for the decision.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { hm } from "@/data/zones";
import { Director, runDirected } from "@/quests/director";
import { createSim } from "@/sim/engine";
import { SEED } from "@/sim/params";
import { SCENARIO } from "@/sim/scenario";

let frames: FrameRequestCallback[] = [];
vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => frames.push(cb));
vi.stubGlobal("cancelAnimationFrame", () => {});

const runner = await import("@/sim/runner");
const { getDirector, getSim } = await import("@/sim/instance");
const { useSimControls } = await import("@/store/sim-controls");
const { useNight } = await import("@/store/night");
const { compare } = await import("@/night/metrics");
const { estimate } = await import("@/sim/estimate");

let now = 0;
/** One frame of 250 ms (the longest the loop takes at once). */
function frame() {
  now += 250;
  const due = frames;
  frames = [];
  for (const cb of due) cb(now);
}
const runFrames = (n: number) => {
  for (let i = 0; i < n; i++) frame();
};
const summary = (d: Director) => d.interventions.map((i) => `${i.id} ${i.status} ${i.author}`);

let stop: () => void;
const realFetch = globalThis.fetch;
beforeAll(() => {
  // Exact frame times: the loop's first frame measures from performance.now() at its start.
  vi.spyOn(performance, "now").mockReturnValue(0);
  now = 0;
  stop = runner.startRunner();
});
afterAll(() => {
  stop();
  vi.restoreAllMocks();
});
beforeEach(() => {
  globalThis.fetch = realFetch;
  runner.restart();
  expect(useNight.getState().rows).toHaveLength(1);
  expect(useNight.getState().firstIntervention).toBeNull();
  useSimControls.setState({ playing: true, speed: 5, mode: "template", deciding: false });
});

describe("with the template", () => {
  it("makes the night of the tests, minute for minute", () => {
    // 5× and 250 ms frames: 15 steps a frame, 48 frames for the hour from 22:40.
    runFrames(48);
    expect(getSim().minute()).toBe(hm(23, 40));
    const expected = new Director(createSim(SEED));
    runDirected(expected, hm(23, 40));
    expect(summary(getDirector())).toEqual(summary(expected));
    expect(getSim().truth()).toEqual(expected.sim.truth());

    // The night's history: a row a minute, what the organizer saw, and the two nights.
    const { rows, firstIntervention } = useNight.getState();
    expect(rows.map((r) => r.minute)).toEqual(Array.from({ length: 61 }, (_, k) => hm(22, 40) + k));
    expect(firstIntervention).toBe(expected.interventions[0].startedAt);
    for (const row of rows.filter((r) => r.minute <= firstIntervention!)) expect(row.without).toEqual(row.with);
    const last = rows.at(-1)!;
    expect(last.seen["food-corner"]).toEqual({ load: estimate(getSim().signals()).zones["food-corner"].load, waitMin: estimate(getSim().signals()).zones["food-corner"].waitMin });
    expect(last.with.zones["central-stage"].load).toBe(getSim().truth().zones["central-stage"].load);
    const alone = createSim(SEED);
    alone.runUntil(hm(23, 40));
    expect(last.without.zones["central-stage"].load).toBe(alone.truth().zones["central-stage"].load);
    const comparison = compare(rows, firstIntervention)!;
    expect(comparison.gaveUp.with).toBeLessThan(comparison.gaveUp.without);
    expect(comparison.centralPeak.with).toBeGreaterThan(comparison.centralPeak.without);
  });

  it("stops on the way at 23:00 for the decisions, when the Arena set ends", () => {
    runner.jumpTo(hm(23));
    frame();
    expect(getSim().minute()).toBe(hm(23));
    const expected = new Director(createSim(SEED));
    runDirected(expected, hm(23));
    expect(summary(getDirector())).toEqual(summary(expected));
  });
});

describe("the scenario", () => {
  it("opens paused at 22:40, and stays there until started", () => {
    expect(useSimControls.getInitialState().playing).toBe(false);
    runner.restart();
    expect(useSimControls.getState().playing).toBe(false);
    runFrames(10);
    expect(getSim().minute()).toBe(SCENARIO.start);
  });

  it("moves exactly one minute at a time with +1 min", () => {
    runner.restart();
    runner.stepMinute();
    frame();
    expect(getSim().minute()).toBe(SCENARIO.start + 1);
    runner.stepMinute();
    frame();
    expect(getSim().minute()).toBe(SCENARIO.start + 2);
  });

  it("jumps to a chapter ahead, never back", () => {
    useSimControls.setState({ playing: false });
    runner.jumpTo(hm(23, 10));
    frame();
    expect(getSim().minute()).toBe(hm(23, 10));
    runner.jumpTo(hm(23));
    frame();
    expect(getSim().minute()).toBe(hm(23, 10));
  });

  it("stops at its end, and goes no further", () => {
    runFrames(60);
    expect(getSim().minute()).toBe(SCENARIO.end);
    expect(useSimControls.getState().playing).toBe(false);
    runner.stepMinute();
    useSimControls.setState({ playing: true });
    runFrames(5);
    expect(getSim().minute()).toBe(SCENARIO.end);
  });

  it("starts over at its end when the fan's app runs it alone", () => {
    runner.startRunner({ templateOnly: true, loop: true });
    runFrames(60);
    expect(getSim().minute()).toBeLessThan(SCENARIO.end);
    expect(useSimControls.getState().playing).toBe(true);
    runner.startRunner();
  });
});

describe("with Claude", () => {
  it("waits for the decision, then starts the pont or quest at the same festival minute", async () => {
    useSimControls.setState({ mode: "ai" });
    let answer: (r: Response) => void = () => {};
    const fetch = vi.fn(() => new Promise<Response>((resolve) => (answer = resolve)));
    globalThis.fetch = fetch as unknown as typeof globalThis.fetch;

    runner.jumpTo(hm(23));
    frame();
    // 23:00, the first planning minute with something worth sending in this night: the clock waits.
    const minute = getSim().minute();
    expect(useSimControls.getState().deciding).toBe(true);
    runFrames(10);
    expect(getSim().minute()).toBe(minute);

    const request = JSON.parse((fetch.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    const variantId = request.variants[0].id;
    answer(Response.json({ choice: { variantId, title: "Titlu", text: "Text pentru fan.", reason: "Motiv." }, author: "claude", fallback: null }));
    await vi.waitFor(() => expect(useSimControls.getState().deciding).toBe(false));

    const launched = getDirector().interventions.at(-1)!;
    expect(launched).toMatchObject({ id: variantId, author: "claude", title: "Titlu", startedAt: minute });
  });

  it("never asks Claude when the fan's app runs the night, and keeps the organizer's choice", async () => {
    useSimControls.setState({ mode: "ai" });
    const fetch = vi.fn();
    globalThis.fetch = fetch as unknown as typeof globalThis.fetch;
    runner.startRunner({ templateOnly: true });
    runner.jumpTo(hm(23));
    frame();
    await vi.waitFor(() => expect(useSimControls.getState().deciding).toBe(false));
    expect(fetch).not.toHaveBeenCalled();
    expect(getDirector().interventions.at(-1)?.author).toBe("template");
    expect(useSimControls.getState().mode).toBe("ai");
    expect(runner.nightRanHere()).toBe(true);
    // Back to the organizer's page: Claude decides again.
    runner.startRunner();
  });

  it("starts with the template when the route fails", async () => {
    useSimControls.setState({ mode: "ai" });
    globalThis.fetch = (async () => new Response("", { status: 500 })) as typeof globalThis.fetch;
    runner.jumpTo(hm(23));
    frame();
    await vi.waitFor(() => expect(useSimControls.getState().deciding).toBe(false));
    expect(getDirector().interventions.at(-1)?.author).toBe("template");
  });
});
