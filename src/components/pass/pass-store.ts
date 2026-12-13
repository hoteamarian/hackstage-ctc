"use client";

import { useMemo, useSyncExternalStore } from "react";
import { FESTIVALS, type Festival } from "@/data/festivals";
import { MAP_CATALOG } from "@/data/map-catalog";
import type { Mission } from "@/data/missions";
import { getCatalog, sponsorOf } from "@/components/catalog/catalog-store";
import {
  PASS_REWARDS,
  levelOf,
  nextLevelOf,
  type PassLevel,
} from "@/data/pass";
import { SHOP_ITEMS, shopPrice } from "@/data/shop";
import { num } from "@/lib/format";

export type PointsSource = "quest" | "clue" | "puzzle" | "offer" | "mission" | "pass" | "shop";

export interface PassEntry {
  id: string;
  kind: "xp" | "coins" | "reward";
  amount: number;
  label: string;
  detail?: string;
  at: number;
  mission?: { id: string; sponsorId: string };
}

export interface Order {
  id: string;
  itemId: string;
  kind: "shop" | "voucher";
  sponsorId: string | null;
  name: string;
  price: number;
  pickup: string;
  code: string;
  at: number;
  status: "ready" | "picked";
}

export interface Ticket {
  festivalId: string;
  code: string;
  boughtAt: number;
  scannedAt: number | null;
}

export type MissionStatus = "started" | "done";

export interface HuntProgress {
  started: boolean;
  step: number;
  hint: boolean;
  finished: boolean;
}

interface PassState {
  entries: PassEntry[];
  claimed: string[];
  orders: Order[];
  tickets: Ticket[];
  missions: Record<string, MissionStatus>;
  adult: boolean;
  hunt: HuntProgress;
}

const STORAGE_KEY = "fanpass:pass:v3";
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const INITIAL_HUNT: HuntProgress = {
  started: false,
  step: 0,
  hint: false,
  finished: false,
};

const INITIAL_STATE: PassState = {
  entries: [],
  claimed: [],
  orders: [],
  tickets: [],
  missions: {},
  adult: true,
  hunt: INITIAL_HUNT,
};

let cachedState: PassState = INITIAL_STATE;
let initialized = false;
let entryCounter = 0;
const listeners = new Set<() => void>();

export interface RewardEvent {
  kind: "coins" | "xp";
  amount: number;
  label: string;
}

const rewardListeners = new Set<(e: RewardEvent) => void>();

export function onReward(listener: (e: RewardEvent) => void): () => void {
  rewardListeners.add(listener);
  return () => {
    rewardListeners.delete(listener);
  };
}

function emitReward(e: RewardEvent) {
  for (const l of rewardListeners) l(e);
}

function readFromStorage(): PassState {
  if (typeof window === "undefined") return INITIAL_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<PassState>;
    if (!parsed || !Array.isArray(parsed.entries) || !Array.isArray(parsed.claimed)) {
      return INITIAL_STATE;
    }
    const rawHunt = parsed.hunt as Partial<HuntProgress> | undefined;
    const hunt: HuntProgress =
      rawHunt && typeof rawHunt === "object"
        ? {
            started: Boolean(rawHunt.started),
            step: typeof rawHunt.step === "number" ? rawHunt.step : 0,
            hint: Boolean(rawHunt.hint),
            finished: Boolean(rawHunt.finished),
          }
        : INITIAL_HUNT;

    const orders: Order[] = Array.isArray(parsed.orders)
      ? (parsed.orders as Order[]).map((o) => ({
          ...o,
          kind: o.kind === "voucher" ? "voucher" : "shop",
          sponsorId: typeof o.sponsorId === "string" ? o.sponsorId : null,
        }))
      : [];

    return {
      entries: parsed.entries,
      claimed: parsed.claimed,
      orders,
      tickets: Array.isArray(parsed.tickets) ? parsed.tickets : [],
      missions:
        parsed.missions && typeof parsed.missions === "object" && !Array.isArray(parsed.missions)
          ? (parsed.missions as Record<string, MissionStatus>)
          : {},
      adult: typeof parsed.adult === "boolean" ? parsed.adult : true,
      hunt,
    };
  } catch {
    return INITIAL_STATE;
  }
}

function writeState(next: PassState) {
  cachedState = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors.
    }
  }
  for (const listener of listeners) {
    listener();
  }
}

function ensureInitialized() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  cachedState = readFromStorage();

  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      cachedState = readFromStorage();
      for (const listener of listeners) {
        listener();
      }
    }
  });
}

function subscribe(listener: () => void): () => void {
  ensureInitialized();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): PassState {
  ensureInitialized();
  return cachedState;
}

function getServerSnapshot(): PassState {
  return INITIAL_STATE;
}

function sumXp(entries: PassEntry[]): number {
  let total = 0;
  for (const e of entries) {
    if (e.kind === "xp") total += e.amount;
  }
  return total;
}

function sumCoins(entries: PassEntry[]): number {
  let total = 0;
  for (const e of entries) {
    if (e.kind === "coins") total += e.amount;
  }
  return total;
}

function generateCode(prefix: string, length: number): string {
  let code = prefix;
  for (let i = 0; i < length; i++) {
    const idx = Math.floor(Math.random() * CODE_ALPHABET.length);
    code += CODE_ALPHABET[idx];
  }
  return code;
}

export function usePass(): {
  xp: number;
  coins: number;
  level: PassLevel;
  next: PassLevel | null;
  entries: PassEntry[];
  claimed: string[];
  orders: Order[];
  tickets: Ticket[];
  missions: Record<string, MissionStatus>;
  adult: boolean;
  hunt: HuntProgress;
} {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return useMemo(() => {
    const xp = sumXp(state.entries);
    const coins = sumCoins(state.entries);
    return {
      xp,
      coins,
      level: levelOf(xp),
      next: nextLevelOf(xp),
      entries: state.entries.slice().reverse(),
      claimed: state.claimed,
      orders: state.orders.slice().reverse(),
      tickets: state.tickets,
      missions: state.missions,
      adult: state.adult,
      hunt: state.hunt,
    };
  }, [state]);
}

export function addXp(amount: number, label: string): { levelUp: PassLevel | null } {
  if (amount <= 0) return { levelUp: null };
  ensureInitialized();
  const base = readFromStorage();
  const prevXp = sumXp(base.entries);
  const prevLevel = levelOf(prevXp);

  const now = Date.now();
  entryCounter += 1;
  const entry: PassEntry = {
    id: `xp-${now}-${entryCounter}`,
    kind: "xp",
    amount,
    label,
    at: now,
  };

  const nextEntries = [...base.entries, entry];
  writeState({
    ...base,
    entries: nextEntries,
  });
  emitReward({ kind: "xp", amount, label });

  const newLevel = levelOf(prevXp + amount);
  return {
    levelUp: newLevel.level > prevLevel.level ? newLevel : null,
  };
}

export function addPoints(
  source: PointsSource,
  amount: number,
  label: string,
  mission?: { id: string; sponsorId: string },
): void {
  void source;
  ensureInitialized();
  const base = readFromStorage();
  const now = Date.now();
  entryCounter += 1;
  const entry: PassEntry = {
    id: `coins-${now}-${entryCounter}`,
    kind: "coins",
    amount,
    label,
    at: now,
    ...(mission ? { mission } : {}),
  };
  writeState({
    ...base,
    entries: [...base.entries, entry],
  });
  if (amount > 0) {
    emitReward({ kind: "coins", amount, label });
  }
}

export function claimReward(id: string): boolean {
  ensureInitialized();
  const reward = PASS_REWARDS.find((r) => r.id === id);
  if (!reward) return false;

  const base = readFromStorage();
  if (base.claimed.includes(id)) return false;

  const currentLevel = levelOf(sumXp(base.entries));
  if (reward.level > currentLevel.level) return false;

  const nextClaimed = [...base.claimed, id];

  if (reward.type === "coins") {
    writeState({
      ...base,
      claimed: nextClaimed,
    });
    if (reward.coins > 0) {
      addPoints("pass", reward.coins, `Nivelul ${reward.level} din pass`);
    }
    return true;
  }

  const rewardEntry: PassEntry = {
    id: `reward-${reward.id}`,
    kind: "reward",
    amount: 0,
    label: `Nivelul ${reward.level} din pass`,
    detail: reward.label,
    at: Date.now(),
  };

  writeState({
    ...base,
    entries: [...base.entries, rewardEntry],
    claimed: nextClaimed,
  });

  return true;
}

function placeNameOf(placeId: string): string {
  return MAP_CATALOG.find((p) => p.id === placeId)?.name ?? placeId;
}

export function buyItem(
  itemId: string,
): { ok: true; order: Order } | { ok: false; reason: string } {
  ensureInitialized();
  const item = SHOP_ITEMS.find((i) => i.id === itemId);
  if (!item) {
    return { ok: false, reason: "Articolul nu există." };
  }

  const base = readFromStorage();
  const currentLevel = levelOf(sumXp(base.entries)).level;
  if (item.minLevel !== null && item.minLevel > currentLevel) {
    return { ok: false, reason: `Se deblochează la nivelul ${item.minLevel}.` };
  }

  const price = shopPrice(item, currentLevel);
  const balance = sumCoins(base.entries);
  if (balance < price) {
    return { ok: false, reason: `Îți mai trebuie ${num(price - balance)} Beach, Coins!` };
  }

  const now = Date.now();
  entryCounter += 1;
  const order: Order = {
    id: `order-${now}-${entryCounter}`,
    itemId: item.id,
    kind: "shop",
    sponsorId: null,
    name: item.name,
    price,
    pickup: item.pickup,
    code: generateCode("NB-", 4),
    at: now,
    status: "ready",
  };

  writeState({
    ...base,
    orders: [...base.orders, order],
  });

  addPoints("shop", -price, `Shop: ${item.name}`);

  return { ok: true, order };
}

export function markPicked(orderId: string): void {
  ensureInitialized();
  const base = readFromStorage();
  let changed = false;
  const nextOrders = base.orders.map((o) => {
    if (o.id === orderId && o.status !== "picked") {
      changed = true;
      return { ...o, status: "picked" as const };
    }
    return o;
  });
  if (!changed) return;
  writeState({
    ...base,
    orders: nextOrders,
  });
}

export function buyTicket(festivalId: string): Ticket | null {
  ensureInitialized();
  const festival = FESTIVALS.find((f) => f.id === festivalId);
  if (!festival) return null;

  const base = readFromStorage();
  if (base.tickets.some((t) => t.festivalId === festivalId)) return null;

  const ticket: Ticket = {
    festivalId,
    code: generateCode("TK-", 6),
    boughtAt: Date.now(),
    scannedAt: null,
  };

  writeState({
    ...base,
    tickets: [...base.tickets, ticket],
  });

  return ticket;
}

export function scanTicket(
  festivalId: string,
): { xp: number; levelUp: PassLevel | null } | null {
  ensureInitialized();
  const festival = FESTIVALS.find((f) => f.id === festivalId);
  if (!festival) return null;

  const base = readFromStorage();
  const existing = base.tickets.find((t) => t.festivalId === festivalId);
  if (!existing || existing.scannedAt !== null) return null;

  const now = Date.now();
  const nextTickets = base.tickets.map((t) =>
    t.festivalId === festivalId ? { ...t, scannedAt: now } : t,
  );

  writeState({
    ...base,
    tickets: nextTickets,
  });

  const { levelUp } = addXp(festival.xp, `Bilet scanat: ${festival.name}`);
  return { xp: festival.xp, levelUp };
}

export function scanNextTicket(): {
  festival: Festival;
  xp: number;
  levelUp: PassLevel | null;
} | null {
  ensureInitialized();
  const base = readFromStorage();
  const festival = FESTIVALS.find((f) => {
    const existing = base.tickets.find((t) => t.festivalId === f.id);
    return !existing || existing.scannedAt === null;
  });
  if (!festival) return null;

  const now = Date.now();
  const hasTicket = base.tickets.some((t) => t.festivalId === festival.id);
  const nextTickets = hasTicket
    ? base.tickets.map((t) =>
        t.festivalId === festival.id ? { ...t, scannedAt: now } : t,
      )
    : [
        ...base.tickets,
        {
          festivalId: festival.id,
          code: generateCode("TK-", 6),
          boughtAt: now,
          scannedAt: now,
        },
      ];

  writeState({
    ...base,
    tickets: nextTickets,
  });

  const { levelUp } = addXp(festival.xp, `Bilet scanat: ${festival.name}`);
  return { festival, xp: festival.xp, levelUp };
}

export function startMission(id: string, mission?: Mission): void {
  ensureInitialized();
  const resolved = mission ?? getCatalog().missions.find((m) => m.id === id);
  if (!resolved) return;

  const base = readFromStorage();
  if (base.missions[id] === "done" || base.missions[id] === "started") return;

  writeState({
    ...base,
    missions: { ...base.missions, [id]: "started" },
  });
}

export function completeMission(
  id: string,
  opts?: { mission?: Mission; coins?: number },
): { coins: number; voucher: string | null } {
  ensureInitialized();
  const mission = opts?.mission ?? getCatalog().missions.find((m) => m.id === id);
  if (!mission) return { coins: 0, voucher: null };

  const base = readFromStorage();
  if (base.missions[id] === "done") return { coins: 0, voucher: null };

  const coins = opts?.coins ?? mission.coins;

  let nextOrders = base.orders;
  if (mission.voucher) {
    const sponsor = sponsorOf(mission.sponsorId);
    const now = Date.now();
    entryCounter += 1;
    const voucherOrder: Order = {
      id: `order-${now}-${entryCounter}`,
      itemId: `mission:${mission.id}`,
      kind: "voucher",
      sponsorId: mission.sponsorId,
      name: mission.voucher,
      price: 0,
      pickup: placeNameOf(sponsor.standPlaceId ?? mission.placeId),
      code: generateCode("NB-", 4),
      at: now,
      status: "ready",
    };
    nextOrders = [...base.orders, voucherOrder];
  }

  writeState({
    ...base,
    missions: { ...base.missions, [id]: "done" },
    orders: nextOrders,
  });

  const label = id.startsWith("live-")
    ? `Misiune live: ${mission.title}`
    : coins === mission.coins * 2
      ? `Misiune: ${mission.title} (×2)`
      : `Misiune: ${mission.title}`;

  addPoints("mission", coins, label, { id: mission.id, sponsorId: mission.sponsorId });
  return { coins, voucher: mission.voucher };
}

export function setAdult(adult: boolean): void {
  ensureInitialized();
  const base = readFromStorage();
  if (base.adult === adult) return;
  writeState({
    ...base,
    adult,
  });
}

export function startHunt(): void {
  ensureInitialized();
  const base = readFromStorage();
  if (base.hunt.started) return;
  writeState({
    ...base,
    hunt: { started: true, step: 0, hint: false, finished: false },
  });
}

export function resetHuntProgress(): void {
  ensureInitialized();
  const base = readFromStorage();
  if (
    !base.hunt.started &&
    base.hunt.step === 0 &&
    !base.hunt.hint &&
    !base.hunt.finished
  ) {
    return;
  }
  writeState({
    ...base,
    hunt: INITIAL_HUNT,
  });
}

export function buyHuntHint(): boolean {
  ensureInitialized();
  const base = readFromStorage();
  const hunt = getCatalog().hunt;
  if (!base.hunt.started || base.hunt.finished || base.hunt.hint) return false;
  if (sumCoins(base.entries) < hunt.hintCost) return false;

  writeState({
    ...base,
    hunt: { ...base.hunt, hint: true },
  });
  addPoints("clue", -hunt.hintCost, "Treasure hunt: indiciu extra");
  return true;
}

export function advanceHunt(): { finished: boolean; coins: number; voucher: string | null } {
  ensureInitialized();
  const base = readFromStorage();
  if (!base.hunt.started || base.hunt.finished) {
    return { finished: base.hunt.finished, coins: 0, voucher: null };
  }

  const hunt = getCatalog().hunt;
  const nextStep = base.hunt.step + 1;
  if (nextStep >= hunt.steps.length) {
    const sponsor = sponsorOf(hunt.sponsorId);
    const now = Date.now();
    entryCounter += 1;
    const voucherOrder: Order = {
      id: `order-${now}-${entryCounter}`,
      itemId: `hunt:${hunt.id}`,
      kind: "voucher",
      sponsorId: hunt.sponsorId,
      name: hunt.voucher,
      price: 0,
      pickup: placeNameOf(sponsor.standPlaceId ?? "sponsor-3"),
      code: generateCode("NB-", 4),
      at: now,
      status: "ready",
    };
    writeState({
      ...base,
      hunt: {
        started: true,
        step: hunt.steps.length,
        hint: false,
        finished: true,
      },
      orders: [...base.orders, voucherOrder],
    });
    addPoints("quest", hunt.coins, `Treasure hunt: ${hunt.title}`);
    return { finished: true, coins: hunt.coins, voucher: hunt.voucher };
  }

  writeState({
    ...base,
    hunt: {
      started: true,
      step: nextStep,
      hint: false,
      finished: false,
    },
  });
  return { finished: false, coins: 0, voucher: null };
}

export function resetPass(): void {
  ensureInitialized();
  cachedState = INITIAL_STATE;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  }
  for (const listener of listeners) {
    listener();
  }
}
