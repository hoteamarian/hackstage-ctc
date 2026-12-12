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

/**
 * Signals (docs/FAZA-2.md): what NIBIRU would see. Each kept for the last SIGNAL_HISTORY_MIN full minutes.
 * The wait estimate uses the payment rate over RATE_WINDOW_MIN minutes; the crowd estimate over PEOPLE_WINDOW_MIN,
 * closer to how long buyers stay in a zone.
 */
export const SIGNAL_HISTORY_MIN = 10;
export const RATE_WINDOW_MIN = 2;
export const PEOPLE_WINDOW_MIN = 5;

/** Share of visitors with the NIBIRU app and location on: the heatmap and, in phase 3, the messages reach only them. */
export const APP_SHARE = 0.4;

/**
 * Team declarations at zones without tills: a new level once it changed and the last one is 5 minutes old, at once
 * when it jumped by two levels, anyway every 10 minutes; a tenth of declarations misjudge by a level. A declaration
 * by the organizer holds 10 minutes.
 */
export const DECLARATION_MIN_GAP_MIN = 5;
export const DECLARATION_EVERY_MIN = 10;
export const DECLARATION_MISJUDGED = 0.1;
export const DECLARATION_MANUAL_MIN = 10;

/** Choosing where to go: attraction ÷ (1 + distance ÷ scale). No Math.exp: same result in every engine. */
export const LEISURE_DIST_M = 250;
export const NEED_DIST_M = 150;

/** Minutes a person stays before deciding again; minutes spent eating or drinking after paying. */
export const DWELL_MIN: readonly [number, number] = [3, 8];
/** The open space between zones (alleys, lawns): how much a stroll draws people, how far around a zone it goes, how long a pause lasts. */
export const STROLL_ATTRACTION = 2.5;
export const STROLL_RADIUS_M = 80;
export const STROLL_PAUSE_MIN: readonly [number, number] = [2, 6];
export const AFTER_PAY_MIN: readonly [number, number] = [5, 10];
/** Minutes at the gate before choosing where to go. */
export const AFTER_ENTRY_MIN: readonly [number, number] = [0, 2];

/**
 * Hunger or thirst grows to 1 (time to eat or drink) in 120–240 minutes; at the gates it is 0–0,5.
 * The tills are sized against this demand: 20.000 visitors buying every 180 minutes on average make about
 * 110 purchases a minute, and the tills at the bars and Food Corner take 144 a minute (96 tills × 1,5).
 * So queues stay short on an ordinary evening and only a crowd leaving a set at once overwhelms them.
 */
export const NEED_FULL_MIN: readonly [number, number] = [120, 240];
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
export const AFTER_SET_HUNGRY = 0.5;

/** Of those who stop at a sponsor's stand, the share who buy something: most only look or try something free. */
export const SPONSOR_BUY = 0.25;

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

/** How much a set draws people, by its name in SCHEDULE. A zone's capacity, not the pull, caps its crowd. */
export const ATTRACTION_BY_SET: Record<string, number> = {
  "Kelvin Halo": 10, // the headliner
  "Duo Periheliu": 5, // the opening set
  "Velar Moss": 4,
  "Clubul Satelit": 3, // stand-up
  "Lumen Aster": 6, // the closing set
  "Trupa Apogeu": 0.6, // a new act few have heard of
};

/** Where hungry or thirsty people prefer to go, before distance. A sponsor's stand is not where most think of a drink. */
export const NEED_PREFERENCE: Partial<Record<ZoneId, number>> = {
  "food-corner": 1.3,
  beraria: 1.2,
  "sponsor-1": 0.4,
};
export const NEED_PREFERENCE_DEFAULT = 1;
/** When hunger or thirst comes, the share who want food rather than a drink; right after a set, more want a meal. */
export const WANT_FOOD = 0.5;
export const WANT_FOOD_AFTER_SET = 0.65;

/**
 * Ponts and quests (docs/FAZA-3.md). A message reaches the visitors with the app in the targeted area, at most one
 * every MESSAGE_COOLDOWN_MIN. A simulated person stands for WEIGHT visitors in groups of GROUP_SIZE friends; a group
 * hears of a message when at least one of them has the app. So the chances below apply to the share of groups
 * reached: 1 − (1 − k ÷ WEIGHT)^GROUP_SIZE, for k visitors with the app.
 */
export const MESSAGE_COOLDOWN_MIN = 30;
export const GROUP_SIZE = 3;
/** A pont or a quest is sent gradually: at most this share of its quota takes it in one minute, so stopping it early helps. */
export const SEND_PACE = 0.2;
/** A pont reaches the crowded zone and this far around it. */
export const PONT_RADIUS_M = 60;
/** A pont is taken when walking there plus the queue there saves at least this much; then by this share. */
export const PONT_MIN_GAIN_MIN = 10;
export const PONT_ACCEPT = 0.7;
/** To count as arrived, the visitor pays at the new tills within the walk, the promised queue and this slack. */
export const PONT_ARRIVE_SLACK_MIN = 10;
/** A pont "the queue drops later": taken by this share of those not very hungry, who come back later. */
export const PONT_LATER_ACCEPT = 0.3;
export const PONT_LATER_MAX_NEED = 1.3;
export const PONT_LATER_NEED = 0.85;
/** A quest reaches the open space and the leisure zones this far around its target. */
export const QUEST_RADIUS_M = 350;
/** A quest is taken by QUEST_ACCEPT × (points ÷ QUEST_POINTS_REF) ÷ (1 + distance ÷ QUEST_DIST_M), at most QUEST_ACCEPT_MAX; hungry people almost never. */
export const QUEST_ACCEPT = 0.12;
export const QUEST_POINTS_REF = 150;
export const QUEST_DIST_M = 300;
export const QUEST_ACCEPT_MAX = 0.3;
export const QUEST_ACCEPT_HUNGRY = 0.02;
/** Those who came for a quest stay longer; most solve the clue at the destination. */
export const QUEST_STAY_MIN: readonly [number, number] = [15, 30];
export const CLUE_SOLVED = 0.95;

/** Average spend per visitor, in lei. */
export const PRICE_LEI: Partial<Record<ZoneKind, number>> = { bar: 25, food: 40, sponsor: 15 };
