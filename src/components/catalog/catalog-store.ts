"use client";

import { useSyncExternalStore } from "react";
import { HUNT, type Hunt, type HuntStep } from "@/data/hunt";
import { MISSIONS, SPONSORS, type Mission, type MissionSchedule, type Sponsor } from "@/data/missions";
import { getLocations } from "@/components/map/locations";
import { resetHuntProgress } from "@/components/pass/pass-store";
import { parseWindow } from "./mission-schedule";

export interface Catalog {
  sponsors: Sponsor[];
  missions: Mission[];
  hunt: Hunt;
}

export const DEMO_CATALOG: Catalog = {
  sponsors: SPONSORS,
  missions: MISSIONS,
  hunt: HUNT,
};

export const SPONSOR_COLORS: {
  id: string;
  label: string;
  colorClass: string;
  fgClass: string;
}[] = [
  { id: "red", label: "Roșu", colorClass: "bg-danger", fgClass: "text-white" },
  { id: "blue", label: "Albastru", colorClass: "bg-brand-blue", fgClass: "text-black" },
  { id: "purple", label: "Mov", colorClass: "bg-brand-purple", fgClass: "text-white" },
  { id: "gold", label: "Auriu", colorClass: "bg-brand-gold", fgClass: "text-black" },
  { id: "green", label: "Verde", colorClass: "bg-success", fgClass: "text-white" },
  { id: "black", label: "Negru", colorClass: "bg-foreground", fgClass: "text-background" },
  { id: "pink", label: "Roz", colorClass: "bg-primary", fgClass: "text-primary-foreground" },
];

const STORAGE_KEY = "fanpass:catalog:v1";

const NIBIRU_DEMO =
  DEMO_CATALOG.sponsors.find((sponsor) => sponsor.id === "nibiru") ??
  DEMO_CATALOG.sponsors[DEMO_CATALOG.sponsors.length - 1]!;

let cachedCatalog: Catalog = DEMO_CATALOG;
let initialized = false;
const listeners = new Set<() => void>();

function isValidStep(value: unknown): value is HuntStep {
  if (!value || typeof value !== "object") return false;
  const s = value as Partial<HuntStep>;
  return (
    typeof s.clue === "string" &&
    typeof s.placeId === "string" &&
    typeof s.validation === "string" &&
    typeof s.radiusM === "number" &&
    Boolean(s.offsetM) &&
    typeof s.offsetM?.dx === "number" &&
    typeof s.offsetM?.dy === "number"
  );
}

function isValidHunt(value: unknown): value is Hunt {
  if (!value || typeof value !== "object") return false;
  const h = value as Partial<Hunt>;
  return (
    typeof h.id === "string" &&
    typeof h.title === "string" &&
    typeof h.sponsorId === "string" &&
    typeof h.coins === "number" &&
    typeof h.hintCost === "number" &&
    typeof h.voucher === "string" &&
    Array.isArray(h.steps) &&
    h.steps.every(isValidStep)
  );
}

function isValidSponsor(value: unknown): value is Sponsor {
  if (!value || typeof value !== "object") return false;
  const s = value as Partial<Sponsor>;
  return (
    typeof s.id === "string" &&
    typeof s.name === "string" &&
    typeof s.short === "string" &&
    typeof s.colorClass === "string" &&
    typeof s.fgClass === "string" &&
    typeof s.tagline === "string" &&
    (s.standPlaceId === null || typeof s.standPlaceId === "string")
  );
}

function isValidSchedule(value: unknown): value is MissionSchedule | null {
  if (value === null) return true;
  if (!value || typeof value !== "object") return false;
  const s = value as Partial<MissionSchedule>;
  return typeof s.from === "number" && typeof s.to === "number";
}

function migrateMission(raw: unknown): unknown {
  if (!raw || typeof raw !== "object") return raw;
  const item = raw as Record<string, unknown>;
  const hasSchedule =
    "schedule" in item && (item.schedule === null || typeof item.schedule === "object");
  const hasPaused = typeof item.paused === "boolean";
  if (hasSchedule && hasPaused && !("window" in item)) return item;
  const next: Record<string, unknown> = { ...item };
  if (!hasSchedule) {
    next.schedule = parseWindow(typeof item.window === "string" ? item.window : "");
  }
  if (!hasPaused) {
    next.paused = false;
  }
  delete next.window;
  return next;
}

function isValidMission(value: unknown): value is Mission {
  if (!value || typeof value !== "object") return false;
  const m = value as Partial<Mission>;
  return (
    typeof m.id === "string" &&
    typeof m.sponsorId === "string" &&
    typeof m.title === "string" &&
    typeof m.placeId === "string" &&
    typeof m.validation === "string" &&
    typeof m.coins === "number" &&
    isValidSchedule(m.schedule) &&
    typeof m.paused === "boolean" &&
    (m.voucher === null || typeof m.voucher === "string") &&
    typeof m.description === "string" &&
    typeof m.adultOnly === "boolean"
  );
}

function readFromStorage(): Catalog {
  if (typeof window === "undefined") return DEMO_CATALOG;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEMO_CATALOG;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return DEMO_CATALOG;
    const candidate = parsed as Partial<Catalog>;
    if (!Array.isArray(candidate.missions)) return DEMO_CATALOG;
    const migratedMissions = candidate.missions.map(migrateMission);
    if (
      !Array.isArray(candidate.sponsors) ||
      candidate.sponsors.length === 0 ||
      !candidate.sponsors.every(isValidSponsor) ||
      !migratedMissions.every(isValidMission) ||
      !isValidHunt(candidate.hunt)
    ) {
      return DEMO_CATALOG;
    }
    return {
      sponsors: candidate.sponsors,
      missions: migratedMissions,
      hunt: candidate.hunt,
    };
  } catch {
    return DEMO_CATALOG;
  }
}

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

function writeCatalog(next: Catalog) {
  cachedCatalog = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors.
    }
  }
  notifyListeners();
}

function ensureInitialized() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  cachedCatalog = readFromStorage();

  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    cachedCatalog = readFromStorage();
    notifyListeners();
  });
}

function subscribe(listener: () => void): () => void {
  ensureInitialized();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getServerSnapshot(): Catalog {
  return DEMO_CATALOG;
}

/** Reads the current catalog synchronously (browser localStorage or in-memory state). */
export function getCatalog(): Catalog {
  ensureInitialized();
  return cachedCatalog;
}

/** Subscribes a React component to live catalog edits across tabs. */
export function useCatalog(): Catalog {
  return useSyncExternalStore(subscribe, getCatalog, getServerSnapshot);
}

/** Looks up a sponsor by id, falling back to NIBIRU when missing. */
export function sponsorOf(id: string): Sponsor {
  return getCatalog().sponsors.find((sponsor) => sponsor.id === id) ?? NIBIRU_DEMO;
}

function upsertById<T extends { id: string }>(list: T[], item: T): T[] {
  const index = list.findIndex((existing) => existing.id === item.id);
  if (index === -1) return [...list, item];
  const next = list.slice();
  next[index] = item;
  return next;
}

/** Inserts or updates a sponsor in the editable catalog. */
export function upsertSponsor(s: Sponsor): void {
  const base = getCatalog();
  writeCatalog({
    ...base,
    sponsors: upsertById(base.sponsors, s),
  });
}

/** Deletes a sponsor unless it is NIBIRU or referenced by any mission or hunt. */
export function deleteSponsor(id: string): { ok: true } | { ok: false; reason: string } {
  if (id === "nibiru") {
    return { ok: false, reason: "NIBIRU nu se poate șterge." };
  }
  const base = getCatalog();
  if (base.missions.some((mission) => mission.sponsorId === id)) {
    return { ok: false, reason: "Sponsorul are misiuni. Mută-le sau șterge-le întâi." };
  }
  if (base.hunt.sponsorId === id) {
    return { ok: false, reason: "Sponsorul e la treasure hunt." };
  }
  writeCatalog({
    ...base,
    sponsors: base.sponsors.filter((sponsor) => sponsor.id !== id),
  });
  return { ok: true };
}

/** Inserts or updates a mission in the editable catalog. */
export function upsertMission(m: Mission): void {
  const base = getCatalog();
  writeCatalog({
    ...base,
    missions: upsertById(base.missions, m),
  });
}

/** Removes a mission from the editable catalog. */
export function deleteMission(id: string): void {
  const base = getCatalog();
  const next = base.missions.filter((mission) => mission.id !== id);
  if (next.length === base.missions.length) return;
  writeCatalog({
    ...base,
    missions: next,
  });
}

/** Toggles a mission's paused state in the editable catalog. */
export function setMissionPaused(id: string, paused: boolean): void {
  const base = getCatalog();
  let changed = false;
  const missions = base.missions.map((mission) => {
    if (mission.id !== id || mission.paused === paused) return mission;
    changed = true;
    return { ...mission, paused };
  });
  if (!changed) return;
  writeCatalog({ ...base, missions });
}

/** Updates the active treasure hunt and resets fan hunt progress. */
export function setHunt(h: Hunt): void {
  const base = getCatalog();
  writeCatalog({
    ...base,
    hunt: h,
  });
  resetHuntProgress();
}

/** Resets the catalog back to the built-in demo data. */
export function resetCatalog(): void {
  cachedCatalog = DEMO_CATALOG;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  }
  notifyListeners();
}

/** Generates a compact unique id for a new sponsor or mission. */
export function newId(prefix: "s" | "m"): string {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

const UPPER_SHORT_RE = /^[A-ZĂÂÎȘȚ]{1,2}$/;

function locationIds(): Set<string> {
  return new Set(getLocations().map((loc) => loc.id));
}

function checkLength(value: string, min: number, max: number): boolean {
  const len = value.trim().length;
  return len >= min && len <= max;
}

function checkIntRange(value: number, min: number, max: number): boolean {
  return Number.isInteger(value) && value >= min && value <= max;
}

/** Validates sponsor fields, returning a list of Romanian error messages. */
export function validateSponsor(s: Sponsor, all: Sponsor[]): string[] {
  const errors: string[] = [];
  if (!checkLength(s.name, 2, 30)) {
    errors.push("Numele are între 2 și 30 de caractere");
  }
  const short = s.short.trim();
  if (!UPPER_SHORT_RE.test(short)) {
    errors.push("Prescurtarea are 1–2 litere mari");
  }
  if (short && all.some((other) => other.id !== s.id && other.short.trim() === short)) {
    errors.push("Prescurtarea e deja folosită");
  }
  if (s.tagline.trim().length > 60) {
    errors.push("Descrierea scurtă are cel mult 60 de caractere");
  }
  if (s.standPlaceId !== null && !locationIds().has(s.standPlaceId)) {
    errors.push("Locul standului nu există pe hartă");
  }
  return errors;
}

/** Validates mission fields against sponsors and placed map locations. */
export function validateMission(m: Mission, sponsors: Sponsor[]): string[] {
  const errors: string[] = [];
  if (!checkLength(m.title, 3, 60)) {
    errors.push("Titlul are între 3 și 60 de caractere");
  }
  if (!sponsors.some((sponsor) => sponsor.id === m.sponsorId)) {
    errors.push("Alege un sponsor");
  }
  if (!locationIds().has(m.placeId)) {
    errors.push("Alege un loc de pe hartă");
  }
  if (!checkIntRange(m.coins, 0, 1000)) {
    errors.push("Recompensa e între 0 și 1.000 Beach, Coins!");
  }
  if (!checkLength(m.description, 10, 200)) {
    errors.push("Descrierea are între 10 și 200 de caractere");
  }
  if (m.schedule !== null) {
    const { from, to } = m.schedule;
    if (
      !Number.isInteger(from) ||
      !Number.isInteger(to) ||
      from < 0 ||
      to > 2880 ||
      from >= to ||
      to - from < 15
    ) {
      errors.push("Intervalul are cel puțin 15 minute, iar sfârșitul e după început");
    }
  }
  if (m.voucher !== null && !checkLength(m.voucher, 3, 60)) {
    errors.push("Voucher-ul are între 3 și 60 de caractere");
  }
  return errors;
}

/** Validates treasure hunt metadata and each clue step. */
export function validateHunt(h: Hunt, sponsors: Sponsor[]): string[] {
  const errors: string[] = [];
  if (!checkLength(h.title, 3, 40)) {
    errors.push("Titlul are între 3 și 40 de caractere");
  }
  if (!sponsors.some((sponsor) => sponsor.id === h.sponsorId)) {
    errors.push("Alege un sponsor");
  }
  if (!checkIntRange(h.coins, 0, 1000)) {
    errors.push("Recompensa e între 0 și 1.000 Beach, Coins!");
  }
  if (!checkIntRange(h.hintCost, 0, 200)) {
    errors.push("Indiciul costă între 0 și 200 Beach, Coins!");
  }
  if (!checkLength(h.voucher, 3, 60)) {
    errors.push("Voucher-ul are între 3 și 60 de caractere");
  }
  if (h.steps.length < 2 || h.steps.length > 8) {
    errors.push("Hunt-ul are între 2 și 8 pași");
  }

  const validPlaces = locationIds();
  h.steps.forEach((step, index) => {
    const n = index + 1;
    if (!checkLength(step.clue, 10, 200)) {
      errors.push(`Pasul ${n}: indiciul are între 10 și 200 de caractere`);
    }
    if (!validPlaces.has(step.placeId)) {
      errors.push(`Pasul ${n}: alege un loc de pe hartă`);
    }
    if (!Number.isFinite(step.radiusM) || step.radiusM < 40 || step.radiusM > 200) {
      errors.push(`Pasul ${n}: raza e între 40 și 200 m`);
    }
  });
  return errors;
}
