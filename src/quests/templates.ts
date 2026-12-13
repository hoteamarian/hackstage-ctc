/**
 * The texts without NIBIRU AI. A pont's, when NIBIRU AI is off or fails (no internet, a refusal, a timeout or an
 * invalid answer): built only from its own figures, in the same voice as the app: short, second person, no pressure.
 * A quest's, always: its mission's title and text as they are in Misiuni și hunt (src/data/missions.ts).
 */
import { MISSIONS } from "@/data/missions";
import { ZONE_BY_ID } from "@/data/zones";
import { count } from "@/lib/format";
import { APPROACH_RADIUS_M } from "@/sim/params";
import type { Variant } from "./planner";
import { QUEST_FROM_LOAD, QUEST_STOP_LOAD, QUEST_TARGET_MAX_LOAD } from "./rules";

/** The texts a pont or a quest is launched with. */
export interface Choice {
  variantId: string;
  title: string;
  text: string;
  reason: string;
}

/** What a decision brings back: the texts, who wrote them and, for the template, why it answered. */
export interface Decision {
  choice: Choice;
  author: "claude" | "template";
  fallback: string | null;
}

/** The template's decision for the variant. */
export function templateDecision(variant: Variant, fallback: string | null = null): Decision {
  return { choice: templateFor(variant), author: "template", fallback };
}

const puncte = (n: number) => count(n, "punct", "puncte");
const waitText = (m: number) => (Math.round(m) < 1 ? "fără coadă" : `${Math.round(m)} min`);
const pct = (load: number) => `${Math.round(load * 100)}%`;

/**
 * The texts without NIBIRU AI. The fan's title and text in the app's voice (docs/EDITORIAL.md): the queue here, then
 * each place with its queue and walk, so everyone picks the one for them. The reason, for the organizer, as a line of
 * data: the measure, its value, the threshold, who receives it (docs/EDITORIAL-DASHBOARD.md).
 */
export function templateFor(v: Variant): Choice {
  if (v.kind === "pont") {
    const arena = ZONE_BY_ID.arena.name;
    const places = v.destinations.map((d) => `${ZONE_BY_ID[d.to].name}: ${waitText(d.waitMin)} (${Math.round(d.walkMin)} min de mers)`).join(". ");
    const offer = v.perk ? ` ${v.perk}.` : "";
    return {
      variantId: v.id,
      title: `Coadă de ${Math.round(v.longestWaitMin)} min la barurile de lângă Arena`,
      text: `${places}.${offer} Primești ${puncte(v.points)} când plătești acolo.`,
      reason: `Cozi lângă ${arena}: până la ${Math.round(v.longestWaitMin)} min, în medie ${Math.round(v.fromWaitMin)}. ${v.destinations
        .map((d) => `${ZONE_BY_ID[d.to].name}: ${waitText(d.waitMin)}`)
        .join(", ")}. Câștig: până la ${Math.round(v.destinations[0].gainMin)} min cu tot cu drumul înapoi. Destinatari: cei din cozile de lângă Arena și cei care se apropie de ele, de la cel mult ${APPROACH_RADIUS_M} m.`,
    };
  }
  const to = v.to ? ZONE_BY_ID[v.to].name : "";
  const mission = MISSIONS.find((m) => m.id === v.catalogId);
  return {
    variantId: v.id,
    title: mission?.title ?? `Misiune la ${to}`,
    text: mission?.description ?? `Primești ${puncte(v.points)} când ajungi la ${to}.`,
    reason: `${to}: ocupare ${pct(v.toLoad ?? 0)}, sub pragul de ${pct(QUEST_TARGET_MAX_LOAD)}. Destinatari: cei din zonele aglomerate (peste ${pct(QUEST_FROM_LOAD)}): ${v.sources.map((s) => ZONE_BY_ID[s].name).join(", ")}. Se oprește la ${pct(QUEST_STOP_LOAD)}.`,
  };
}
