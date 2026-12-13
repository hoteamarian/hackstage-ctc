"use client";

import { useCallback, useMemo, useRef } from "react";
import type { Mission, Sponsor } from "@/data/missions";
import { getCatalog, useCatalog } from "@/components/catalog/catalog-store";
import { count } from "@/lib/format";
import { useFestival, type FestivalState, type Intervention, type ZoneState } from "@/store/festival";

export type LoadState = "bonus" | "normal" | "full";
export const BONUS_ENTER = 0.3;
export const BONUS_EXIT = 0.35;
export const FULL_ENTER = 0.85;
export const FULL_EXIT = 0.75;

/** Cu histerezis, ca insigna să nu clipească la prag. Fără date (load undefined) → "normal". */
export function nextLoadState(prev: LoadState, load: number | undefined): LoadState {
  if (load === undefined) return "normal";
  if (prev === "full") {
    if (load > FULL_EXIT) return "full";
  } else if (prev === "bonus") {
    if (load < BONUS_EXIT) return "bonus";
  }
  if (load >= FULL_ENTER) return "full";
  if (load < BONUS_ENTER) return "bonus";
  return "normal";
}

/** "23:30" din minutul festivalului (1410). */
export function clock(minute: number): string {
  const m = ((Math.round(minute) % 1440) + 1440) % 1440;
  const hh = Math.floor(m / 60);
  const mm = m % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

/** Textele motorului spun încă „puncte”: „185 de puncte” / „48 puncte” → „185 Beach, Coins!”. Temporar, până se schimbă la sursă (faza 4). */
export function toCoins(text: string): string {
  return text.replace(/(\d[\d.]*) (de )?puncte/g, "$1 Beach, Coins!");
}

/** O intervenție activă de tip quest cu destinație devine misiune. */
export function liveMissionOf(
  i: Intervention,
  sponsors: Sponsor[] = getCatalog().sponsors,
): Mission | null {
  if (i.status !== "active" || i.to === null || i.kind !== "quest") {
    return null;
  }
  const dest = i.to;
  return {
    id: `live-${i.id}`,
    sponsorId:
      sponsors.find(
        (s) => s.standPlaceId === dest && s.standPlaceId.startsWith("sponsor-"),
      )?.id ?? "nibiru",
    title: toCoins(i.title),
    placeId: dest,
    validation: "gps",
    coins: i.points,
    window: `până la ${clock(i.endsAt)}`,
    voucher: null,
    description: toCoins(i.text),
    adultOnly: false,
  };
}

/** How many fans took the live mission; nothing while none has (docs/COPY-MISIUNI.md, rândul 25). */
export function fansLabel(n: number): string | null {
  const fans = Math.max(0, Math.round(n));
  if (fans === 0) return null;
  if (fans === 1) return "Un fan a pornit";
  return `${count(fans, "fan", "fani")} au pornit`;
}

/** The live mission's facts on one line: "Ocupare: 15%. 12 fani au pornit"; null when there is none. */
export function liveFacts(info: Pick<LiveInfo, "loadPct" | "accepted">): string | null {
  const facts = [info.loadPct === null ? null : `Ocupare: ${info.loadPct}%`, fansLabel(info.accepted)].filter(Boolean);
  return facts.length > 0 ? facts.join(". ") : null;
}

export interface LiveInfo {
  perk: string | null;
  endsAt: number;
  /** Minutul festivalului când organizatorul a lansat quest-ul. */
  startedAt: number;
  /** Ocuparea destinației acum, în procente rotunjite la 5 (0–100). null dacă zona lipsește din snapshot. */
  loadPct: number | null;
  /** Fani care au acceptat quest-ul (Intervention.accepted). */
  accepted: number;
}

function roundedLoadPct(load: number | undefined): number | null {
  if (load === undefined) return null;
  return Math.min(100, Math.max(0, Math.round(load * 20) * 5));
}

export function useLiveMissions(): {
  liveMissions: Mission[];
  liveInfo: Record<string, LiveInfo>;
  loadStates: Record<string, LoadState>;
} {
  const { missions: catalogMissions, sponsors: catalogSponsors } = useCatalog();
  const prevStatesRef = useRef<Record<string, LoadState>>({});

  const selector = useCallback(
    (s: FestivalState) => {
      const zones = s.zones as Record<string, ZoneState | undefined>;
      const prevStates = prevStatesRef.current;

      const loadSig = catalogMissions
        .map((m) => {
          const next = nextLoadState(prevStates[m.id] ?? "normal", zones[m.placeId]?.load);
          prevStates[m.id] = next;
          return `${m.id}:${next}`;
        })
        .join("|");

    const liveSig = s.interventions
      .filter((i) => i.status === "active" && i.to !== null && i.kind === "quest")
      .slice()
      .sort((a, b) => a.endsAt - b.endsAt || a.id.localeCompare(b.id))
      .map((i) => {
        const pct = i.to ? roundedLoadPct(zones[i.to]?.load) : null;
        return `${i.id}:${i.endsAt}:${i.points}:${i.to}:${i.accepted}:${pct ?? -5}`;
      })
      .join("|");

    return `${loadSig}||${liveSig}`;
  }, [catalogMissions]);

  const signature = useFestival(selector);

  return useMemo(() => {
    const [loadsPart = ""] = signature.split("||");
    const loadStates: Record<string, LoadState> = {};
    for (const part of loadsPart.split("|")) {
      if (!part) continue;
      const idx = part.lastIndexOf(":");
      if (idx === -1) continue;
      const id = part.slice(0, idx);
      const st = part.slice(idx + 1);
      if (id && (st === "bonus" || st === "normal" || st === "full")) {
        loadStates[id] = st;
      }
    }

    const state = useFestival.getState();
    const zones = state.zones as Record<string, ZoneState | undefined>;
    const active = state.interventions
      .filter((i) => i.status === "active" && i.to !== null && i.kind === "quest")
      .slice()
      .sort((a, b) => a.endsAt - b.endsAt || a.id.localeCompare(b.id));

    const liveMissions: Mission[] = [];
    const liveInfo: Record<string, LiveInfo> = {};
    for (const i of active) {
      const m = liveMissionOf(i, catalogSponsors);
      if (!m || !i.to) continue;
      liveMissions.push(m);
      liveInfo[m.id] = {
        perk: i.perk ? toCoins(i.perk) : null,
        endsAt: i.endsAt,
        startedAt: i.startedAt,
        loadPct: roundedLoadPct(zones[i.to]?.load),
        accepted: i.accepted,
      };
    }

    return { liveMissions, liveInfo, loadStates };
  }, [catalogSponsors, signature]);
}
