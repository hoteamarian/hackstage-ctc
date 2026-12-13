/**
 * NIBIRU's rules for the concert at the Arena (docs/SCENARIU-CONCERT.md), in one place: when a pont starts, where it
 * sends people, when a place stops taking them; which stands get a quest.
 */
import type { ZoneId } from "@/data/zones";
import { EMPTY_BELOW } from "@/lib/heat";

/** The director looks at the night every PLAN_EVERY_MIN festival minutes. */
export const PLAN_EVERY_MIN = 2;

/** The places by NIBIRU Arena, where its crowd goes for a drink during the concert: one pont reaches all their queues. */
export const ARENA_BARS: readonly ZoneId[] = ["terasa-arena", "bar-5", "bar-6", "bar-7", "bar-8", "bar-9", "bar-10"];

/**
 * A pont starts when a queue by the Arena reaches HOT_WAIT_MIN. Any place that sells drinks is a destination while its
 * total time is short: the walk there, its queue and the longer walk back to the concert save at least
 * PONT_MIN_GAIN_MIN against the queues by the Arena. A bar by the Arena with a short queue too, then, and a nearby
 * queue of 8 minutes may beat a far one of 1. The MAX_DESTINATIONS shortest totals; each takes people until its queue
 * no longer saves PONT_MIN_GAIN_MIN, at least until DEST_FULL_WAIT_MIN (each person still weighs their own gain, so a
 * running pont goes on while the queues by the Arena drop) and never past HOT_WAIT_MIN. It runs PONT_DURATION_MIN; while
 * the queues stay long, the next one starts with the places that are quick then.
 */
export const HOT_WAIT_MIN = 15;
export const PONT_MIN_GAIN_MIN = 10;
export const DEST_FULL_WAIT_MIN = 8;
export const MAX_DESTINATIONS = 5;
export const PONT_DURATION_MIN = 10;
/** Points for a pont: 30 + the minutes it saves, at most 50. */
export const PONT_POINTS: readonly [number, number] = [30, 50];

/** A stand without a camera (Kosmo Cola) counts as queue-free below STAND_QUIET_LOAD. */
export const STAND_QUIET_LOAD = 0.5;
export const STAND_QUIET_WAIT_MIN = 2;

/**
 * Quests move people from the crowded zones to the empty stands. Each partner's stand has one (src/quests/planner.ts,
 * STAND_QUESTS), sent while the stand is below QUEST_TARGET_MAX_LOAD, to those staying in a zone at QUEST_FROM_LOAD or
 * more: both the map's own threshold (src/lib/heat.ts, EMPTY_BELOW), lilac below it, pink and red from it. Stopped once
 * the stand passes QUEST_STOP_LOAD, after QUEST_DURATION_MIN at most. Points: 100 to 200, more the emptier the stand.
 */
export const QUEST_FROM_LOAD = EMPTY_BELOW;
export const QUEST_TARGET_MAX_LOAD = EMPTY_BELOW;
export const QUEST_STOP_LOAD = 0.7;
export const QUEST_DURATION_MIN = 20;
export const QUEST_POINTS: readonly [number, number] = [100, 200];
