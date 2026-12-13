import type { Sponsor } from "@/data/missions";
import type { Catalog } from "@/components/catalog/catalog-store";
import { phaseOf } from "@/components/catalog/mission-schedule";
import type { MissionStatus } from "@/components/pass/pass-store";

export interface SponsorStats {
  missions: number;
  activeNow: number;
  atStand: number | null;
  done: number;
  coinsGiven: number;
}

/** Computes live and fan-attributed metrics for a sponsor row. */
export function sponsorStats({
  sponsor,
  catalog,
  minute,
  zones,
  statuses,
  huntFinished,
}: {
  sponsor: Sponsor;
  catalog: Catalog;
  minute: number;
  zones: Record<string, { people: number } | undefined>;
  statuses: Record<string, MissionStatus>;
  huntFinished: boolean;
}): SponsorStats {
  const sponsorMissions = catalog.missions.filter(
    (mission) => mission.sponsorId === sponsor.id,
  );

  let activeNow = 0;
  let done = 0;
  let coinsGiven = 0;

  for (const mission of sponsorMissions) {
    if (phaseOf(mission, minute) === "active") {
      activeNow += 1;
    }
    if (statuses[mission.id] === "done") {
      done += 1;
      coinsGiven += mission.coins;
    }
  }

  if (catalog.hunt.sponsorId === sponsor.id && huntFinished) {
    done += 1;
    coinsGiven += catalog.hunt.coins;
  }

  const standZone = sponsor.standPlaceId ? zones[sponsor.standPlaceId] : undefined;
  const atStand = standZone ? Math.round(standZone.people) : null;

  return {
    missions: sponsorMissions.length,
    activeNow,
    atStand,
    done,
    coinsGiven,
  };
}
