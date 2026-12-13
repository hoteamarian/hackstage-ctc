import { describe, expect, it } from "vitest";
import { DEMO_CATALOG, validateMission } from "@/components/catalog/catalog-store";
import {
  minuteToTime,
  parseWindow,
  phaseOf,
  scheduleLabel,
  timeToMinute,
} from "@/components/catalog/mission-schedule";

describe("mission-schedule", () => {
  it("converts HH:MM strings to festival minutes across midnight", () => {
    expect(timeToMinute("22:00")).toBe(1320);
    expect(timeToMinute("01:30")).toBe(1530);
    expect(timeToMinute("08:00")).toBe(480);
    expect(timeToMinute("25:00")).toBeNull();
  });

  it("formats minutes to 24h HH:MM", () => {
    expect(minuteToTime(1530)).toBe("01:30");
    expect(minuteToTime(1440)).toBe("00:00");
  });

  it("parses legacy window strings into MissionSchedule", () => {
    expect(parseWindow("12:00–02:00")).toEqual({ from: 720, to: 1560 });
    expect(parseWindow("22:00-23:00")).toEqual({ from: 1320, to: 1380 });
    expect(parseWindow("toată ziua")).toBeNull();
    expect(parseWindow("orice altceva")).toBeNull();
  });

  it("computes mission phase for paused, all-evening, upcoming, active, and ended", () => {
    expect(phaseOf({ schedule: null, paused: true }, 1350)).toBe("paused");
    expect(phaseOf({ schedule: null, paused: false }, 1350)).toBe("active");

    const timed = { schedule: { from: 1320, to: 1380 }, paused: false };
    expect(phaseOf(timed, 1319)).toBe("upcoming");
    expect(phaseOf(timed, 1320)).toBe("active");
    expect(phaseOf(timed, 1350)).toBe("active");
    expect(phaseOf(timed, 1380)).toBe("ended");
    expect(phaseOf(timed, 1400)).toBe("ended");
  });

  it("formats schedule labels", () => {
    expect(scheduleLabel({ schedule: null })).toBe("Toată seara");
    expect(scheduleLabel({ schedule: { from: 1320, to: 1500 } })).toBe("22:00–01:00");
  });

  it("validates mission schedule rules in validateMission", () => {
    const base = DEMO_CATALOG.missions[0]!;
    expect(
      validateMission({ ...base, schedule: { from: 1400, to: 1380 } }, DEMO_CATALOG.sponsors),
    ).toContain("Intervalul are cel puțin 15 minute, iar sfârșitul e după început");
    expect(
      validateMission({ ...base, schedule: { from: 1320, to: 1330 } }, DEMO_CATALOG.sponsors),
    ).toContain("Intervalul are cel puțin 15 minute, iar sfârșitul e după început");
    expect(validateMission({ ...base, schedule: null }, DEMO_CATALOG.sponsors)).toEqual([]);
  });
});
