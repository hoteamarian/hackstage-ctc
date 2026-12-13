/**
 * The NIBIRU AI route (docs/SCENARIU-CONCERT.md), with a stand-in for the client: no request leaves the tests. Claude
 * writes the texts of the pont the planner chose; every problem must end in the template's texts. Quests never come
 * here: their texts are their missions' in Misiuni și hunt.
 */
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { describe, expect, it, vi } from "vitest";
import { hm } from "@/data/zones";
import { answerSchema, decide, MODEL, names, promptFor, questRequestSchema, statedMinutes, statedPoints, type Ask, type QuestRequest } from "@/quests/claude";
import { Director, isPlanningMinute } from "@/quests/director";
import { ARENA_BARS } from "@/quests/rules";
import { createSim } from "@/sim/engine";
import { DEMO_START, SEED } from "@/sim/params";
import { isPont, type PontVariant, type Variant } from "@/quests/planner";
import { templateFor } from "@/quests/templates";

vi.mock("@anthropic-ai/sdk", () => ({
  default: class {
    beta = { messages: { parse: () => Promise.reject(new Error("offline")) } };
  },
}));

const pont: PontVariant = {
  id: "pont:bar-9>food-corner+bar-2@1332",
  kind: "pont",
  from: "bar-9",
  to: "food-corner",
  sources: [...ARENA_BARS],
  destinations: [
    { to: "food-corner", waitMin: 0, walkMin: 3, gainMin: 24, maxAccepted: 500 },
    { to: "bar-2", waitMin: 2, walkMin: 5, gainMin: 20, maxAccepted: 360 },
  ],
  points: 50,
  perk: null,
  catalogId: null,
  fromWaitMin: 30,
  longestWaitMin: 41,
  toLoad: null,
  maxAccepted: 860,
  facts: ["Barurile de lângă NIBIRU Arena: coadă de până la 41 min (în medie 30 min)", "Food Corner: fără coadă, 3 min de mers", "Puncte: 50, la plata de acolo"],
};
const quest: Variant = {
  id: "quest:nova-roata@1334",
  kind: "quest",
  from: null,
  to: "sponsor-2",
  sources: [],
  destinations: [],
  points: 160,
  perk: null,
  catalogId: "nova-roata",
  fromWaitMin: 0,
  longestWaitMin: 0,
  toLoad: 0.12,
  maxAccepted: 580,
  facts: ["Stand RevoPay: ocupare 12%", "Misiunea: Roata norocului RevoPay", "Puncte: 160"],
};
const request: QuestRequest = { minute: hm(22, 12), variant: pont };

const answering = (parsed_output: unknown, stop_reason: string = "end_turn"): Ask => async () => ({ stop_reason, parsed_output, model: MODEL });
const good = {
  title: "Coadă de 41 min lângă Arena",
  text: "Food Corner: fără coadă, la 3 min. Bar Central: 2 min, la 5 min. Primești 50 de puncte când plătești acolo.",
  reason: "Cozi lângă NIBIRU Arena: până la 41 min. Food Corner: fără coadă. Bar Central: 2 min.",
};

describe("the call", () => {
  it("asks Haiku 5.5 at low effort, without a server-side fallback (Haiku has none), no retries and a time limit", async () => {
    const ask = vi.fn(answering(good));
    await decide(request, ask);
    const [params, options] = ask.mock.calls[0];
    expect(params).toMatchObject({ model: "claude-haiku-5-5", thinking: { type: "disabled" } });
    expect(params).not.toHaveProperty("fallbacks");
    expect(params).not.toHaveProperty("betas");
    expect(params.output_config?.effort).toBe("low");
    expect(params.output_config?.format?.type).toBe("json_schema");
    expect(options.maxRetries).toBe(0);
    expect(options.signal).toBeInstanceOf(AbortSignal);
  });

  it("tells Claude the pont's queues and places with their figures, and its facts", () => {
    const sent = JSON.parse(promptFor(request));
    expect(sent).toMatchObject({ ora: "22:12", de_la: "barurile de lângă NIBIRU Arena", coada_cea_mai_lunga_min: 41, coada_medie_min: 30, puncte: 50 });
    expect(sent.spre).toEqual([
      { nume: "Food Corner", coada_min: 0, mers_min: 3, castig_min: 24 },
      { nume: "Bar Central", coada_min: 2, mers_min: 5, castig_min: 20 },
    ]);
    expect(sent.fapte).toEqual(pont.facts);
  });

  // The lengths are checked after the answer (the SDK leaves them out of the JSON schema): "a text too long" below.
  it("asks only for the three texts", () => {
    const schema = betaZodOutputFormat(answerSchema).schema as { properties: Record<string, unknown> };
    expect(Object.keys(schema.properties).sort()).toEqual(["reason", "text", "title"]);
  });
});

describe("the answer", () => {
  it("keeps Claude's texts when they pass the checks", async () => {
    expect(await decide(request, answering(good))).toEqual({ choice: { variantId: pont.id, ...good }, author: "claude", fallback: null });
  });

  it("gives a quest its mission's title and text from Misiuni și hunt, never Claude's", () => {
    expect(templateFor(quest)).toMatchObject({ title: "Roata norocului RevoPay", text: "Învârți roata la standul RevoPay. Orice ai câștiga, staff-ul îți dă codul." });
  });

  it.each([
    ["a place the text does not name", { ...good, text: "Food Corner: fără coadă. Primești 50 de puncte acolo." }, "destinații nenumite"],
    ["another place named", { ...good, text: "Food Corner și Bar Central au loc, Berăria la fel. Primești 50 de puncte." }, "destinații nepotrivite"],
    ["minutes not in the facts", { ...good, text: "Food Corner: fără coadă, la 3 min. Bar Central: 2 min, la 4 min. Primești 50 de puncte." }, "minute schimbate"],
  ])("falls back to the template on %s", async (_, answer, fallback) => {
    expect(await decide(request, answering(answer))).toEqual({ choice: templateFor(pont), author: "template", fallback });
  });

  it("lets the text name the Arena and its own bars", async () => {
    const text = "Coadă la Bar Arena 4? Food Corner: fără coadă. Bar Central: 2 min. Te întorci repede la NIBIRU Arena. 50 de puncte.";
    expect((await decide(request, answering({ ...good, text }))).author).toBe("claude");
  });

  it("finds a place's name as a whole name, with or without the brand", () => {
    expect(names("La Berăria nu e coadă.", "beraria")).toBe(true);
    expect(names("La Berăria NIBIRU nu e coadă.", "beraria")).toBe(true);
    expect(names("Bar Arena 2 are coadă.", "bar-1")).toBe(false);
    expect(names("Bar Arena, fără coadă.", "bar-1")).toBe(true);
    expect(names("Bar Arena 2, fără coadă.", "bar-5")).toBe(true);
    expect(names("Kosmo Cola: 2 min, la 3 min de mers.", "sponsor-1")).toBe(true);
    expect(names("La Stand Kosmo Cola e loc.", "sponsor-1")).toBe(true);
  });

  it.each([
    ["a text too long", answering({ ...good, text: "a".repeat(161) }), "răspuns invalid"],
    ["the SDK's own check failing", (() => Promise.reject(new Error("Failed to parse structured output: too long"))) as Ask, "răspuns invalid"],
    ["other points", answering({ ...good, text: "Food Corner și Bar Central au loc. Primești 100 de puncte." }), "puncte schimbate"],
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

  it("reads the minutes a text states", () => {
    expect(statedMinutes("Coadă de 41 min. Bar Central: 2 minute, la 5 min de mers; 20 de minute câștig.")).toEqual([41, 2, 5, 20]);
    expect(statedMinutes("Primești 50 de puncte.")).toEqual([]);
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
      for (let minute = DEMO_START + 1; minute <= hm(23); minute++) {
        director.sim.runUntil(minute);
        if (!isPlanningMinute(minute)) continue;
        const variants = director.review();
        if (variants.length === 0) continue;
        const first = variants[0];
        if (isPont(first)) {
          const parsed = questRequestSchema.safeParse(JSON.parse(JSON.stringify(director.request(first))));
          expect(parsed.error?.issues ?? [], `seed ${seed}, minute ${minute}`).toEqual([]);
          asked += 1;
        }
        director.launch(first, templateFor(first), "template");
      }
      expect(asked).toBeGreaterThan(3);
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
    expect((await post(JSON.stringify({ minute: request.minute }))).status).toBe(400);
    expect((await post(JSON.stringify({ ...request, variant: { ...pont, points: 5000 } }))).status).toBe(400);
    expect((await post(JSON.stringify({ ...request, variant: { ...pont, to: "beraria" } }))).status).toBe(400);
    // A quest never goes to NIBIRU AI.
    expect((await post(JSON.stringify({ ...request, variant: quest }))).status).toBe(400);
  });

  it("answers with the template when Claude cannot be reached", async () => {
    const response = await post(JSON.stringify(request));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ choice: templateFor(pont), author: "template", fallback: "eroare" });
  });
});
