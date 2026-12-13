/**
 * The Claude route (docs/FAZA-3.md, "Claude"), with a stand-in for the client: no request leaves the tests. Every
 * problem must end in the template's texts, and what Claude gets must be only the planner's facts.
 */
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { describe, expect, it, vi } from "vitest";
import { hm } from "@/data/zones";
import { answerSchema, decide, MODEL, promptFor, questRequestSchema, statedPoints, type Ask, type QuestRequest } from "@/quests/claude";
import { Director, isPlanningMinute } from "@/quests/director";
import { createSim } from "@/sim/engine";
import { DEMO_START, SEED } from "@/sim/params";
import type { Variant } from "@/quests/planner";
import { templateFor } from "@/quests/templates";

vi.mock("@anthropic-ai/sdk", () => ({
  default: class {
    beta = { messages: { parse: () => Promise.reject(new Error("offline")) } };
  },
}));

const pont: Variant = {
  id: "pont:food-corner>beraria@1384",
  kind: "pont",
  from: "food-corner",
  to: "beraria",
  destinations: [{ to: "beraria", waitMin: 4, walkMin: 5, gainMin: 12, products: ["food", "drink"], maxAccepted: 300 }],
  points: 42,
  perk: null,
  catalogId: null,
  products: ["food", "drink"],
  fromWaitMin: 26,
  toLoad: 0.4,
  toWaitMin: 4,
  gainMin: 12,
  forecastAt: null,
  maxAccepted: 300,
  expectedAccepted: 120,
  expectedPoints: 2000,
  score: 120,
  facts: ["Food Corner: coadă de 26 min, 900 de oameni", "Berăria: coadă de 4 min, la 10 min de mers", "Puncte: 42, la plata de acolo"],
};
const quest: Variant = {
  ...pont,
  id: "quest:central-artist-nou@1384",
  kind: "quest",
  from: null,
  to: "central-stage",
  points: 180,
  perk: "Loc în primele rânduri",
  catalogId: "central-artist-nou",
  products: [],
  gainMin: null,
  facts: ["NIBIRU Central Stage: 10% plin", "Beneficiu: Loc în primele rânduri", "Puncte: 180, după indiciul de la destinație"],
};
const request: QuestRequest = {
  minute: hm(23, 4),
  zones: [
    { id: "food-corner", load: 1, waitMin: 26 },
    { id: "beraria", load: 0.5, waitMin: 4 },
    { id: "central-stage", load: 0.1, waitMin: null },
  ],
  variants: [pont, quest],
  recent: [],
};

const answering = (parsed_output: unknown, stop_reason: string = "end_turn"): Ask => async () => ({ stop_reason, parsed_output, model: MODEL });
const good = { variantId: pont.id, title: "Coadă scurtă la Berăria", text: "La Berăria se așteaptă 4 min. Primești 42 de puncte când plătești acolo.", reason: "Câștigă 12 min." };

describe("the call", () => {
  it("asks Haiku 5.5 at low effort, without a server-side fallback (Haiku has none), no retries and a time limit", async () => {
    const ask = vi.fn(answering(good));
    await decide(request, ask);
    const [params, options] = ask.mock.calls[0];
    expect(params).toMatchObject({ model: "claude-haiku-5-5" });
    expect(params).not.toHaveProperty("fallbacks");
    expect(params).not.toHaveProperty("betas");
    expect(params.output_config?.effort).toBe("low");
    expect(params.output_config?.format?.type).toBe("json_schema");
    expect(options.maxRetries).toBe(0);
    expect(options.signal).toBeInstanceOf(AbortSignal);
  });

  it("tells Claude only the planner's variants, ids and facts", () => {
    const sent = JSON.parse(promptFor(request));
    expect(sent.ora).toBe("23:04");
    expect(sent.variante.map((v: { id: string }) => v.id)).toEqual([pont.id, quest.id]);
    expect(sent.variante[0].fapte).toEqual(pont.facts);
    expect(sent.variante[0]).toMatchObject({ de_la: "Food Corner", spre: "Berăria NIBIRU", puncte: 42 });
  });

  it("turns the answer's schema into a JSON schema that allows only the ids sent", () => {
    const format = betaZodOutputFormat(answerSchema(request));
    const schema = format.schema as { properties: { variantId: { enum: string[] } } };
    expect(schema.properties.variantId.enum).toEqual([pont.id, quest.id]);
  });
});

describe("the answer", () => {
  it("keeps Claude's choice and texts when they pass the checks", async () => {
    expect(await decide(request, answering(good))).toEqual({ choice: good, author: "claude", fallback: null });
    const other = { ...good, variantId: quest.id, text: "Primele rânduri sunt libere: 180 de puncte și loc în față." };
    expect((await decide(request, answering(other))).choice.variantId).toBe(quest.id);
  });

  it.each([
    ["an unknown id", answering({ ...good, variantId: "pont:bar-1>bar-4@1384" }), "răspuns invalid"],
    ["a text too long", answering({ ...good, text: "a".repeat(161) }), "răspuns invalid"],
    ["the SDK's own check failing", (() => Promise.reject(new Error("Failed to parse structured output: too long"))) as Ask, "răspuns invalid"],
    ["other points", answering({ ...good, text: "Primești 100 de puncte la Berăria." }), "puncte schimbate"],
    ["a refusal", answering(null, "refusal"), "refuz"],
    ["a cut answer", answering(null, "max_tokens"), "răspuns incomplet"],
    ["an error", (() => Promise.reject(new Error("503"))) as Ask, "eroare"],
    ["no key", (() => Promise.reject(new Error("Could not resolve authentication method. Expected one of apiKey…"))) as Ask, "fără cheie"],
  ])("falls back to the template on %s", async (_, ask, fallback) => {
    expect(await decide(request, ask)).toEqual({ choice: templateFor(pont), author: "template", fallback });
  });

  it("falls back to the template when time runs out", async () => {
    const never: Ask = (_, { signal }) => new Promise((_, reject) => signal.addEventListener("abort", () => reject(signal.reason)));
    const started = Date.now();
    expect(await decide(request, never, 30)).toEqual({ choice: templateFor(pont), author: "template", fallback: "timp depășit" });
    expect(Date.now() - started).toBeLessThan(1_000);
  });

  it("reads the points a text states", () => {
    expect(statedPoints("Primești 42 de puncte, nu 1 punct.")).toEqual([42, 1]);
    expect(statedPoints("1.000 de puncte")).toEqual([1000]);
    expect(statedPoints("La 4 min de mers")).toEqual([]);
  });
});

describe("the page's requests", () => {
  it("are valid for the route at every decision of the night, on several seeds", () => {
    for (const seed of [SEED, 1, 2]) {
      const director = new Director(createSim(seed));
      director.sim.runUntil(DEMO_START);
      let asked = 0;
      for (let minute = DEMO_START + 1; minute <= hm(23, 45); minute++) {
        director.sim.runUntil(minute);
        if (!isPlanningMinute(minute)) continue;
        const variants = director.review();
        if (variants.length === 0) continue;
        const parsed = questRequestSchema.safeParse(JSON.parse(JSON.stringify(director.request(variants))));
        expect(parsed.error?.issues ?? [], `seed ${seed}, minute ${minute}`).toEqual([]);
        director.launch(variants[0], templateFor(variants[0]), "template");
        asked += 1;
      }
      expect(asked).toBeGreaterThan(2);
    }
  });
});

describe("POST /api/quest", () => {
  const post = async (body: string) => {
    const { POST } = await import("@/app/api/quest/route");
    return POST(new Request("http://localhost/api/quest", { method: "POST", body, headers: { "content-type": "application/json" } }));
  };

  it("refuses what is not a valid request", async () => {
    expect((await post("{")).status).toBe(400);
    expect((await post(JSON.stringify({ ...request, variants: [] }))).status).toBe(400);
    expect((await post(JSON.stringify({ ...request, variants: [{ ...pont, points: 5000 }] }))).status).toBe(400);
  });

  it("answers with the template when Claude cannot be reached", async () => {
    const response = await post(JSON.stringify(request));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ choice: templateFor(pont), author: "template", fallback: "eroare" });
  });
});
