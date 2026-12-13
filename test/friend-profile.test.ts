import { describe, expect, it } from "vitest";
import { generateFriendProfile } from "@/components/profile/friend-profile";
import { FESTIVAL_XP } from "@/data/festivals";
import { levelOf } from "@/data/pass";

describe("generateFriendProfile", () => {
  it("returns identical profiles for the same seed", () => {
    const first = generateFriendProfile("bianca-1797101444278");
    const second = generateFriendProfile("bianca-1797101444278");

    expect(first).toEqual(second);
  });

  it("returns different profiles for two distinct fixed seeds", () => {
    const alpha = generateFriendProfile("seed-alpha-fixed");
    const beta = generateFriendProfile("seed-beta-fixed");

    expect(alpha).not.toEqual(beta);
  });

  it("holds invariants across 50 seeds", () => {
    for (let i = 0; i < 50; i++) {
      const profile = generateFriendProfile(`friend-seed-${i}`);

      expect(profile.level).toBeGreaterThanOrEqual(1);
      expect(profile.level).toBeLessThanOrEqual(10);
      expect(profile.events.length).toBeGreaterThanOrEqual(1);
      expect(profile.events.length).toBeLessThanOrEqual(5);

      const eventIds = profile.events.map((event) => event.id);
      expect(new Set(eventIds).size).toBe(profile.events.length);

      expect(profile.metrics.liveDone).toBeLessThanOrEqual(profile.metrics.missionsDone);
      expect(profile.metrics.sponsorsVisited).toBeLessThanOrEqual(profile.metrics.missionsDone);
      expect(profile.metrics.eventsAttended).toBe(profile.events.length);
      expect(profile.xp).toBe(profile.events.length * FESTIVAL_XP);
      expect(profile.level).toBe(levelOf(profile.xp).level);
      expect(profile.metrics.level).toBe(profile.level);
    }
  });
});
