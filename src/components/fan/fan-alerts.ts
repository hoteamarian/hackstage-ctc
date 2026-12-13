/**
 * Which ponts and quests reach the fan where "Tu" stands (docs/SCENARIU-CONCERT.md), by the simulator's own rules
 * (src/sim/engine.ts): a pont reaches those at its bars by the Arena (the simulator also reaches those walking toward
 * them; "Tu" is placed, not walking there); a quest, those staying in one of its crowded zones. Each one once, at most one pont and one quest every MESSAGE_COOLDOWN_MIN festival minutes; one
 * that is already running reaches the fan who walks into its area. Pure: the memory is the caller's.
 */
import { distanceM } from "@/data/map";
import { ZONE_BY_ID, type ZoneId } from "@/data/zones";
import { MESSAGE_COOLDOWN_MIN } from "@/sim/params";
import { servedRadiusM } from "@/sim/points";
import type { Intervention } from "@/store/festival";

/**
 * How far from a zone's pin "Tu" counts as in it: where its people stand (servedRadiusM, as in the simulator), and at
 * least this much, since "Tu" is dropped by hand on a pin a few meters across.
 */
export const IN_ZONE_MIN_M = 30;

export interface FanAlert {
  intervention: Intervention;
  /** pont: the bar of its queues nearest to "Tu"; quest: the crowded zone "Tu" is in. */
  at: ZoneId;
}

/** What the fan has received: each pont or quest once, and when the last of each kind came (festival minutes). */
export interface AlertMemory {
  seen: Set<string>;
  lastPont: number;
  lastQuest: number;
  lastMinute: number;
}

export const emptyMemory = (): AlertMemory => ({ seen: new Set(), lastPont: -Infinity, lastQuest: -Infinity, lastMinute: -Infinity });

export interface Point {
  x: number;
  y: number;
}

const pin = (id: ZoneId) => ({ x: ZONE_BY_ID[id].x, y: ZONE_BY_ID[id].y });

/** The meters from "Tu" to a zone's pin. */
export const metersTo = (you: Point, id: ZoneId) => distanceM(you, pin(id));

/** Whether "Tu" stands in a zone: within its radius around its pin. */
export function inZone(you: Point, id: ZoneId): boolean {
  const z = ZONE_BY_ID[id];
  return metersTo(you, id) <= Math.max(IN_ZONE_MIN_M, servedRadiusM(z.capacity, z.pos?.length ?? 0));
}

/**
 * Of a pont's bars, the one "Tu" stands at (the nearest, where two are close); null when "Tu" is not at its queues.
 * Being near is not enough: Food Corner, one of the places a pont sends people to, stands within 100 m of them.
 */
export function pontPlace(you: Point, i: Intervention): ZoneId | null {
  let best: ZoneId | null = null;
  for (const s of i.sources) if (inZone(you, s) && (best === null || metersTo(you, s) < metersTo(you, best))) best = s;
  return best;
}

/** Of a quest's crowded zones, the one "Tu" stands in; null otherwise. */
export function questPlace(you: Point, i: Intervention): ZoneId | null {
  return i.sources.find((s) => inZone(you, s)) ?? null;
}

/**
 * The ponts and quests that reach the fan now, and remembers them. A night started over (the minute went back) starts
 * the memory over. Standing at one of a running pont's bars the fan is there for a drink: no quest, as for the simulated
 * people in a queue.
 */
export function alertsFor(state: { minute: number; interventions: readonly Intervention[]; you: Point }, memory: AlertMemory): FanAlert[] {
  const { minute, interventions, you } = state;
  if (minute < memory.lastMinute) Object.assign(memory, emptyMemory());
  memory.lastMinute = minute;
  const active = interventions.filter((i) => i.status === "active" && !memory.seen.has(i.id));
  const out: FanAlert[] = [];
  const atPontBar = interventions.some((i) => i.status === "active" && i.kind === "pont" && pontPlace(you, i) !== null);
  for (const i of active) {
    if (i.kind === "pont") {
      const at = pontPlace(you, i);
      if (!at || minute - memory.lastPont < MESSAGE_COOLDOWN_MIN) continue;
      memory.lastPont = minute;
      memory.seen.add(i.id);
      out.push({ intervention: i, at });
    } else {
      const at = atPontBar ? null : questPlace(you, i);
      if (!at || minute - memory.lastQuest < MESSAGE_COOLDOWN_MIN) continue;
      memory.lastQuest = minute;
      memory.seen.add(i.id);
      out.push({ intervention: i, at });
    }
  }
  return out;
}
