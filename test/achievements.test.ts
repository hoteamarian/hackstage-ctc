import { describe, expect, it } from "vitest";
import {
  ACHIEVEMENTS,
  metricsFrom,
  progressOf,
} from "@/components/profile/achievements";

describe("metricsFrom", () => {
  it("counts done missions, live missions, and distinct fixed sponsors", () => {
    const metrics = metricsFrom({
      missions: {
        "orbit-refill": "done",
        "nova-roata": "done",
        "live-quest-1": "done",
        "polar-inghetata": "started",
      },
      hunt: { started: true, step: 2, hint: false, finished: false },
      tickets: [
        { festivalId: "beach-please-2027", code: "TK-111111", boughtAt: 100, scannedAt: 200 },
        { festivalId: "galaxia-2027", code: "TK-222222", boughtAt: 100, scannedAt: null },
      ],
      orders: [],
      level: 3,
    });

    expect(metrics.missionsDone).toBe(3);
    expect(metrics.liveDone).toBe(1);
    expect(metrics.sponsorsVisited).toBe(2);
    expect(metrics.huntFinished).toBe(0);
    expect(metrics.eventsAttended).toBe(1);
    expect(metrics.orders).toBe(0);
    expect(metrics.level).toBe(3);
  });
});

describe("progressOf", () => {
  it("caps value at goal and marks done when goal is reached", () => {
    const fiveMissions = ACHIEVEMENTS.find((a) => a.id === "cinci-misiuni")!;
    const firstMission = ACHIEVEMENTS.find((a) => a.id === "prima-misiune")!;

    const metrics = metricsFrom({
      missions: {
        "orbit-refill": "done",
        "nova-roata": "done",
        "polar-inghetata": "done",
        "kafe-cafea": "done",
        "lemon-limonada": "done",
        "forno-felie": "done",
      },
      hunt: { started: false, step: 0, hint: false, finished: false },
      tickets: [],
      orders: [],
      level: 0,
    });

    expect(progressOf(firstMission, metrics)).toEqual({ value: 1, done: true });
    expect(progressOf(fiveMissions, metrics)).toEqual({ value: 5, done: true });

    const partial = progressOf(fiveMissions, { ...metrics, missionsDone: 2 });
    expect(partial).toEqual({ value: 2, done: false });
  });
});
