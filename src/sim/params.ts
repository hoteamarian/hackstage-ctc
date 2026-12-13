/**
 * Every figure of the simulation that can be tuned, in one place. The scenario test (test/scenario.test.ts)
 * and `pnpm sim:report` show what a change does. Capacities and tills live in src/data/zones.ts. Where a figure comes
 * from: docs/SIMULARE-REALISTA.md and reports/Simulare de mulțime mai realistă.md.
 */
import { hm, type ZoneId, type ZoneKind } from "@/data/zones";

export const SEED = 2026;

/**
 * Simulated people; each one stands for WEIGHT visitors (4.000 × 10 = 40.000): the scale is 1:10, on people only
 * (docs/SCENARIU-CONCERT.md).
 */
export const AGENTS = 4_000;
export const WEIGHT = 10;

/**
 * The demo's concert: CONCERT_SHARE of the people came for it (30.000 of 40.000, NIBIRU Arena's places). While it draws
 * its crowd (from SET_LEAD_MIN before it starts until it ends) they go only there, and the others never: they spend the
 * evening around the festival. Exactly that share, spread evenly over the people, so the split is the same on every seed.
 */
export const CONCERT_ARTIST = "Kelvin Halo";
export const CONCERT_SHARE = 0.75;

/** A fixed step of 5 festival seconds: 12 steps per festival minute. */
export const STEP_S = 5;
export const STEPS_PER_MIN = 60 / STEP_S;

/**
 * The gates open at 19:00 and people come in three waves (docs/SIMULARE-REALISTA.md, D4): a third in the first hour,
 * fewer in the second, then a wave before the concert at the Arena; everyone is in by 21:50. The demo starts at 22:10,
 * during that concert.
 */
export const START = hm(19);
export const ARRIVALS: readonly (readonly [from: number, to: number, share: number])[] = [
  [hm(19), hm(20), 0.35],
  [hm(20), hm(21), 0.3],
  [hm(21), hm(21, 50), 0.35],
];
export const ENTRY_END = hm(21, 50);
export const DEMO_START = hm(22, 10);

/**
 * Leaving the festival: nobody before the end of the concert at the Arena (the demo shows the 40.000 all evening), a
 * share toward its end and after it; the rest stay for the late sets. No measured curve exists: an assumption.
 */
export const LEAVE_LATE = 0.18;
export const LEAVE_LATE_WINDOW: readonly [number, number] = [hm(23, 15), hm(24, 15)];

/**
 * Walking: each person has their own free speed, from a normal distribution with mean 1,3 m/s and deviation 0,3
 * (Daamen & Hoogendoorn), as 20 quantiles, 10% slower at night, on grass and in groups (an assumption).
 */
export const SPEED_QUANTILES_MS = [0.71, 0.87, 0.95, 1.02, 1.07, 1.12, 1.16, 1.2, 1.24, 1.28, 1.32, 1.36, 1.4, 1.44, 1.48, 1.53, 1.58, 1.65, 1.73, 1.89] as const;
export const NIGHT_SPEED = 0.9;
/** The planner's walking pace for the minutes a pont states (the median above, at night): 1,17 m/s. */
export const WALK_M_PER_MIN = 70;

/**
 * Serving: a till of a point takes ratePerTill payments a minute (src/data/zones.ts). A simulated person is WEIGHT
 * visitors served one after another, so their time at a till is the sum of WEIGHT services. With each service as
 * variable as in service data (coefficient of variation ≈ 1, Brown et al. 2005), the sum varies by ≈ 1/√10: the 20
 * quantiles below, of mean 1.
 */
export const SERVICE_QUANTILES = [0.48, 0.588, 0.654, 0.707, 0.753, 0.795, 0.835, 0.874, 0.912, 0.95, 0.989, 1.029, 1.071, 1.117, 1.166, 1.222, 1.288, 1.371, 1.487, 1.712] as const;

/**
 * Signals (docs/FAZA-2.md): what NIBIRU would see. Each kept for the last SIGNAL_HISTORY_MIN full minutes.
 * The wait estimate uses the payment rate over RATE_WINDOW_MIN minutes.
 */
export const SIGNAL_HISTORY_MIN = 10;
export const RATE_WINDOW_MIN = 2;
export const PEOPLE_WINDOW_MIN = 5;

/** Share of visitors with the NIBIRU app and location on: the heatmap and the messages reach only them. */
export const APP_SHARE = 0.4;

/**
 * Moving toward a place, as the app sees it from two locations a minute apart. A pont reaches those at least APPROACH_M
 * closer within APPROACH_RADIUS_M. The organizer counts as "on the way" to a zone only those already within
 * ON_WAY_RADIUS_M and at least ON_WAY_M closer: farther out, a walker heading that way may be going anywhere around it.
 * A pont uses the same 100 m: with 300 m, around the Arena it reached the whole crowd walking to the concert, people who
 * wanted no drink and then could get no pont for half an hour (docs/SCENARIU-CONCERT.md).
 */
export const APPROACH_M = 40;
export const APPROACH_RADIUS_M = 100;
export const ON_WAY_M = 50;
export const ON_WAY_RADIUS_M = 100;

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
/**
 * Leaving a stage with the crowd, people head for what is closest (least effort; at Roskilde most stayed around one
 * stage, Larsen et al.): the distance scale is much shorter, so the bars and stalls by the stage fill first.
 */
export const AFTER_SET_DIST_M = 60;
/**
 * Out of a concert for a drink, people do not walk far: they miss the set meanwhile. They look only at the places within
 * CONCERT_TRIP_M of where they stand (about 4 minutes on foot), unless the app's map of queues or a pont shows them more.
 */
export const CONCERT_TRIP_M = 300;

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
 * 40.000 visitors buying every 180 minutes on average make ~220 purchases a minute; the tills take more (src/data/zones.ts):
 * on average there is room, and the queues come from where people are, not from how many they are.
 */
export const NEED_FULL_MIN: readonly [number, number] = [120, 240];
export const NEED_AT_ENTRY: readonly [number, number] = [0, 0.5];
/** After giving up on a queue, still hungry, but not first in line to try again. */
export const NEED_AFTER_BALK = 0.85;

/**
 * Patience at a queue, in minutes, as 20 quantiles: ~8% leave almost at once, the median is ~10 min, the mean ~13, a
 * few stay past 30 (a mixture of lognormals, as in service data: Mandelbaum & Zeltyn; festival-goers declare 9 minutes
 * and wait 19 on average, Barclaycard 2017). Past their patience, people leave the queue without buying.
 */
export const PATIENCE_QUANTILES_MIN = [0.7, 1, 3.5, 4.5, 5.4, 6.3, 7.1, 7.9, 8.8, 9.7, 10.7, 11.8, 13, 14.3, 15.9, 17.9, 20.3, 23.7, 29.2, 42.3] as const;
/**
 * The table above has the shape of patience in service data, at the size festival-goers declare (9 minutes); in the same
 * survey they wait 19 on average. PATIENCE_SCALE stretches it toward what they do. At 2,5 (a median of ~24 minutes) the
 * bars by the Arena reach the queues of a big concert, ~40 minutes at the longest (docs/SCENARIU-CONCERT.md): out of the
 * concert for a drink, without the app's map, people know no other bar and wait. An assumption, shown under "Ipoteze".
 */
export const PATIENCE_SCALE = 2.5;
/** How long people think a queue they see will take, against the real wait: most underestimate it. */
export const PERCEIVED_WAIT: readonly [number, number] = [0.6, 1.1];
/** Of those who find a queue too long for them, the share who try another place that sells it instead of giving up for now. */
export const TRY_ELSEWHERE = 0.5;
/** At a row or a bar, people see the queues of the points within this many meters in the same zone and take a shorter one. */
export const JOCKEY_M = 35;
export const JOCKEY_SHORTER = 2 / 3;

/** A crowd gathers before a set starts, stays until it ends. */
export const SET_LEAD_MIN = 20;
/** Only a set that draws at least this much holds its crowd; at an unknown artist people come and go. */
export const SET_HOLDS_FROM = 3;
/** The first FRONT_SHARE of a held crowd stand at the front: they never leave during the set. */
export const FRONT_SHARE = 0.25;
/**
 * When a set ends (docs/SIMULARE-REALISTA.md, D1): with a strong set next on the same stage soon, most stay; otherwise
 * some linger (rest, wait for the crowd to thin), the rest leave over AFTER_SET_SPREAD_MIN minutes. No source measures
 * these shares: they are assumptions to sweep.
 */
export const STAY_FOR_NEXT_SET = 0.85;
export const LINGER_AFTER_SET = 0.2;
export const LINGER_MIN: readonly [number, number] = [10, 25];
export const AFTER_SET_SPREAD_MIN = 15;
/**
 * Share of those leaving a set who head straight for food or a drink: a part of the crowd, not all of it (no source
 * measures it; an assumption to sweep).
 */
export const AFTER_SET_HUNGRY = 0.3;
/** During a set, someone not at the front who gets hungry or thirsty goes within this many minutes, then comes back. */
export const NEED_DURING_SET_MIN: readonly [number, number] = [0, 10];
/**
 * Of those not at the front, the share who go for food or a drink during a set when they get hungry; the others wait
 * for its end (bar sales rise before main-stage sets and after them, NOQ; an assumption to sweep).
 */
export const NEED_DURING_SET_SHARE = 0.8;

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
  "Kelvin Halo": 10, // the concert at the Arena during the demo (CONCERT_ARTIST): it holds its crowd
  "Duo Periheliu": 5, // the Arena's first set
  "Velar Moss": 4,
  "Clubul Satelit": 3, // stand-up
  "Lumen Aster": 6, // the closing set
  "Trupa Apogeu": 0.6, // a new act few have heard of
};

/**
 * Where hungry or thirsty people prefer to go, before distance, by what they want: a zone's weight, shared among its
 * points by their tills (a zone of 8 rows draws like one place, not 8). For a meal, Food Corner first; for a drink, the
 * bars and Berăria, less a food court; a sponsor's stand is not where most think of a drink.
 */
export const NEED_PREFERENCE: Record<"food" | "drink", Partial<Record<ZoneId, number>>> = {
  food: { "food-corner": 1.3, "terasa-arena": 1.2, beraria: 1 },
  drink: { "food-corner": 0.6, "terasa-arena": 1, beraria: 1.2, "sponsor-1": 0.4 },
};
export const NEED_PREFERENCE_DEFAULT = 1;
/**
 * When hunger or thirst comes, the share who want food rather than a drink: ~72% of purchases at festivals are drinks
 * (Weezevent 2024–2025). Right after a set, more want a meal.
 */
export const WANT_FOOD = 0.28;
export const WANT_FOOD_AFTER_SET = 0.45;

/**
 * The fan's map with the queues (docs/AGLOMERATIE.md): once NIBIRU runs, the app shows every queue's minutes, a minute
 * late and rounded. When hunger or thirst comes, a group whose phone has the app picks by those minutes with
 * MAP_INFORMED chance: 25% of festival-goers say they already pick where to buy by queue length (Barclaycard 2017),
 * a little more when the minutes are in their hand. A queue of MAP_WAIT_SCALE_MIN minutes halves a place's pull.
 */
export const MAP_INFORMED = 0.3;
export const MAP_WAIT_SCALE_MIN = 5;

/**
 * Ponts and quests (docs/FAZA-3.md). A message reaches the visitors with the app in the targeted area, at most one
 * pont and one quest every MESSAGE_COOLDOWN_MIN each. A simulated person stands for WEIGHT visitors in groups of
 * GROUP_SIZE friends; a group hears of a message when at least one of them has the app. So the chances below apply to
 * the share of groups reached: 1 − (1 − k ÷ WEIGHT)^GROUP_SIZE, for k visitors with the app.
 */
export const MESSAGE_COOLDOWN_MIN = 30;
export const GROUP_SIZE = 3;
/** A pont or a quest is sent gradually: at most this share of its quota takes it in one minute, so stopping it early helps. */
export const SEND_PACE = 0.2;
/**
 * A pont is taken by a share that grows with the minutes it saves this person (their wait − the walk − the queue
 * there): none under PONT_GAIN_MIN, all of PONT_ACCEPT from PONT_GAIN_FULL_MIN, in between in proportion. People move
 * for small gains less often; nobody moves for nothing.
 */
export const PONT_GAIN_MIN = 5;
export const PONT_GAIN_FULL_MIN = 15;
export const PONT_ACCEPT = 0.7;
/** To count as arrived, the visitor pays at the new tills within the walk, the promised queue and this slack. */
export const PONT_ARRIVE_SLACK_MIN = 10;
/** A quest is taken by QUEST_ACCEPT × (points ÷ QUEST_POINTS_REF) ÷ (1 + distance ÷ QUEST_DIST_M), at most QUEST_ACCEPT_MAX; hungry people almost never. */
export const QUEST_ACCEPT = 0.12;
export const QUEST_POINTS_REF = 150;
export const QUEST_DIST_M = 300;
export const QUEST_ACCEPT_MAX = 0.3;
export const QUEST_ACCEPT_HUNGRY = 0.02;
/** Those who came for a quest stay longer; most solve the clue at the destination. */
export const QUEST_STAY_MIN: readonly [number, number] = [15, 30];
export const CLUE_SOLVED = 0.95;

/** Average spend per purchase, in lei: a meal, a drink, something at a sponsor's stand. */
export const PRICE_LEI = { food: 40, drink: 25, sponsor: 15 } as const;
