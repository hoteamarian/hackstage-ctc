/**
 * Every figure of the simulation that can be tuned, in one place. The scenario test (test/scenario.test.ts)
 * and `pnpm sim:report` show what a change does. Capacities and tills live in src/data/zones.ts.
 */
import { hm, type ZoneId, type ZoneKind } from "@/data/zones";

export const SEED = 2026;

/** Simulated people; each one stands for WEIGHT visitors (2.000 × 10 ≈ 20.000). */
export const AGENTS = 2_000;
export const WEIGHT = 10;

/** A fixed step of 5 festival seconds: 12 steps per festival minute. */
export const STEP_S = 5;
export const STEPS_PER_MIN = 60 / STEP_S;

/** Gates open at 20:00; everyone is in by 21:45; the demo starts at 22:40, during the headliner. */
export const START = hm(20);
export const ENTRY_END = hm(21, 45);
export const DEMO_START = hm(22, 40);

/** Walking speed: 1,2 m/s, so 6 m per step. */
export const WALK_M_PER_STEP = 1.2 * STEP_S;

/** A till takes 1,5 payments a minute; a simulated person is WEIGHT payments, one every 40 seconds. */
export const PAYMENTS_PER_TILL_MIN = 1.5;
export const SERVICE_STEPS = Math.round((WEIGHT / PAYMENTS_PER_TILL_MIN) * STEPS_PER_MIN);
export const PAY_EVERY_STEPS = SERVICE_STEPS / WEIGHT;

/** Wait estimate: payments per minute over the last full minutes. */
export const RATE_WINDOW_MIN = 2;

/** Choosing where to go: attraction ÷ (1 + distance ÷ scale). No Math.exp: same result in every engine. */
export const LEISURE_DIST_M = 250;
export const NEED_DIST_M = 150;

/** Minutes a person stays before deciding again; minutes spent eating or drinking after paying. */
export const DWELL_MIN: readonly [number, number] = [3, 8];
export const AFTER_PAY_MIN: readonly [number, number] = [5, 10];
/** After giving up on a queue, a short while before trying elsewhere. */
export const AFTER_BALK_MIN: readonly [number, number] = [1, 3];

/** Hunger or thirst grows to 1 (time to eat or drink) in 100–200 minutes; at the gates it is 0–0,5. */
export const NEED_FULL_MIN: readonly [number, number] = [100, 200];
export const NEED_AT_ENTRY: readonly [number, number] = [0, 0.5];
/** After giving up on a queue, still hungry, but not first in line to try again. */
export const NEED_AFTER_BALK = 0.85;

/** Minutes of queue a person accepts; more than that, they leave without buying. */
export const PATIENCE_MIN: readonly [number, number] = [10, 35];

/** A crowd gathers before a set starts, stays until it ends, then leaves over a few minutes. */
export const SET_LEAD_MIN = 20;
/** Only a set that draws at least this much holds its crowd; at an unknown artist people come and go. */
export const SET_HOLDS_FROM = 3;
export const AFTER_SET_SPREAD_MIN = 4;
/** Share of a crowd leaving a set that heads straight for food or a drink. */
export const AFTER_SET_HUNGRY = 0.55;

/** Of those who stop at a sponsor's stand, the share who buy something. */
export const SPONSOR_BUY = 0.5;

/** How much a zone draws people, outside the schedule. */
export const ATTRACTION_BY_KIND: Record<ZoneKind, number> = {
  stage: 0.2,
  experience: 1,
  sponsor: 0.4,
  food: 0.3,
  bar: 0,
  entrance: 0,
};

export const ATTRACTION_BY_ZONE: Partial<Record<ZoneId, number>> = {
  promenada: 2.2,
  beraria: 1.5,
  "parc-distractii": 1.2,
  "muzeul-planetelor": 0.6,
  "the-fool": 0.6,
};

/** How much a set draws people, by its name in SCHEDULE. */
export const ATTRACTION_BY_SET: Record<string, number> = {
  Headliner: 4,
  "Set de deschidere": 6,
  "Live set": 4,
  "Artist nou": 1,
  "Stand-up": 3,
  "Set de închidere": 8,
};

/** Where hungry or thirsty people prefer to go, before distance. */
export const NEED_PREFERENCE: Partial<Record<ZoneId, number>> = {
  "food-corner": 1.3,
  beraria: 1.2,
};
export const NEED_PREFERENCE_DEFAULT = 1;
/** Right after a set, people want a meal more than a drink: Food Corner's preference is multiplied by this. */
export const AFTER_SET_FOOD_BOOST = 2;

/** Average spend per visitor, in lei. */
export const PRICE_LEI: Partial<Record<ZoneKind, number>> = { bar: 25, food: 40, sponsor: 15 };
