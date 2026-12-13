/** The planner's limits and thresholds (docs/FAZA-3.md, "Planificatorul"), in one place. */

/** The planner runs every PLAN_EVERY_MIN festival minutes. */
export const PLAN_EVERY_MIN = 2;

/** A pont starts from a queue at least this long, and must save at least PONT_MIN_GAIN_MIN (walk + queue there). */
export const PONT_FROM_WAIT_MIN = 12;
export const PONT_MIN_GAIN_MIN = 10;
/** A destination's wait is forecast for the walk plus this many minutes. */
export const FORECAST_SLACK_MIN = 2;
/**
 * Hysteresis, so ponts do not flicker on and off: a pont stops for balanced queues only once the gain falls below
 * PONT_STOP_GAIN_MIN and it has run MIN_ACTIVE_MIN; the same crowded zone or destination waits RELAUNCH_AFTER_MIN
 * before a new pont or quest.
 */
export const PONT_STOP_GAIN_MIN = 5;
export const MIN_ACTIVE_MIN = 6;
export const RELAUNCH_AFTER_MIN = 6;
/**
 * Never send people to a queue that is growing fast: one that gained more than GROWING_QUEUE_MIN minutes of service
 * over the last 2 camera readings (a crowd is already on its way there, which the estimate cannot see yet).
 */
export const GROWING_QUEUE_MIN = 2;
/** A stand without a camera counts as queue-free below STAND_QUIET_LOAD. */
export const STAND_QUIET_LOAD = 0.5;
export const STAND_QUIET_WAIT_MIN = 2;
/**
 * A pont's destinations (docs/SIMULARE-REALISTA.md, faza C): at most MAX_DESTINATIONS; each takes no more people than
 * it can serve before its wait rises past QUOTA_HORIZON_MIN or half the minutes saved, counting its queue and those
 * already walking toward it.
 */
export const MAX_DESTINATIONS = 3;
export const QUOTA_HORIZON_MIN = 12;
/**
 * What the organizer assumes when ranking ponts: the share of a food-and-drink queue that wants only a drink (their own
 * sales mix: ~72% of purchases are drinks, Weezevent), and the share of those reached who take a pont that saves them
 * time (field evidence puts it nearer 0,3 than 0,7: docs/SIMULARE-REALISTA.md, faza G).
 */
export const DRINK_SHARE = 0.72;
export const PONT_ACCEPT_ASSUMED = 0.3;
/** Points for a pont: 30 + the minutes it saves, at most 50. */
export const PONT_POINTS: readonly [number, number] = [30, 50];
export const PONT_DURATION_MIN = 20;

/** "The queue drops later": only when the camera shows it dropping below LATER_TARGET_WAIT_MIN within LATER_HORIZON_MIN. */
export const LATER_TARGET_WAIT_MIN = 10;
export const LATER_HORIZON_MIN = 30;
export const LATER_TREND_MIN = 4;
export const LATER_DURATION_MIN = 10;

/** A quest goes to a target below QUEST_TARGET_MAX_LOAD and stops when it passes QUEST_STOP_LOAD. */
export const QUEST_TARGET_MAX_LOAD = 0.3;
export const QUEST_STOP_LOAD = 0.7;
/** Points for a quest: 100 to 200, more the emptier the target. */
export const QUEST_POINTS: readonly [number, number] = [100, 200];
export const QUEST_DURATION_MIN = 30;

/** At most this many ponts and quests at once; a budget of points per hour, for 100.000 visitors (500 points are a drink: ~1.500 drinks). */
export const MAX_ACTIVE = 3;
export const POINTS_PER_HOUR = 750_000;
/** Variants offered to Claude. */
export const MAX_VARIANTS = 5;
