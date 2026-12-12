/**
 * The texts used without Claude (docs/FAZA-3.md): no internet, a refusal, a timeout or an invalid answer. Built
 * only from the variant's own facts, in the same voice as the app: short, second person, no pressure.
 */
import { CATALOG } from "@/data/quests";
import { ZONE_BY_ID } from "@/data/zones";
import { count, festivalClock } from "@/lib/format";
import type { Variant } from "./planner";

export interface Choice {
  variantId: string;
  title: string;
  text: string;
  reason: string;
}

/** What a decision brings back: the texts to launch with, who wrote them and, for the template, why it answered. */
export interface Decision {
  choice: Choice;
  author: "claude" | "template";
  fallback: string | null;
}

/** The template's decision: the planner's first variant, with its texts. */
export function templateDecision(variants: readonly Variant[], fallback: string | null = null): Decision {
  return { choice: templateFor(variants[0]), author: "template", fallback };
}

const puncte = (n: number) => count(n, "punct", "puncte");

export function templateFor(v: Variant): Choice {
  const from = v.from ? ZONE_BY_ID[v.from].name : "";
  const to = v.to ? ZONE_BY_ID[v.to].name : "";
  if (v.kind === "pont") {
    const offer = v.perk ? ` ${v.perk}.` : "";
    return {
      variantId: v.id,
      title: `Coadă scurtă la ${to}`,
      text: `La ${to} se așteaptă ${Math.round(v.toWaitMin)} min, aici ${Math.round(v.fromWaitMin)}.${offer} Primești ${puncte(v.points)} când plătești acolo.`,
      reason: `${from} are ${Math.round(v.fromWaitMin)} min de coadă, iar ${to} e la ${Math.round(v.gainMin ?? 0)} min mai aproape de rând, cu drum cu tot.`,
    };
  }
  if (v.kind === "pont-timp") {
    return {
      variantId: v.id,
      title: "Coada scade în curând",
      text: `Acum se așteaptă ${Math.round(v.fromWaitMin)} min la ${from}. Pe la ${festivalClock(v.forecastAt ?? 0)} vor fi sub 10.`,
      reason: `Nu e loc mai liber în altă parte, iar coada de la ${from} scade: cine poate aștepta revine mai târziu.`,
    };
  }
  const entry = CATALOG.find((e) => e.id === v.catalogId);
  return {
    variantId: v.id,
    title: entry?.title ?? `Quest la ${to}`,
    text: (entry?.text ?? `Vino la ${to}: {puncte}.`).replace("{puncte}", puncte(v.points)),
    reason: `${to} e aproape gol, iar cine se plimbă prin apropiere poate veni.`,
  };
}
