/**
 * Claude picks one of the planner's variants and writes its texts (docs/FAZA-3.md, "Claude"). The points, the
 * places and the facts stay the planner's: Claude chooses and words. On any problem (a refusal, the time limit, an
 * error, an answer that fails the checks) the template answers instead, with the planner's first variant.
 */
import type Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { ZONE_BY_ID, ZONES, type ZoneId } from "@/data/zones";
import { festivalClock } from "@/lib/format";
import { setPlaying, type Variant } from "./planner";
import { MAX_VARIANTS, PONT_POINTS, QUEST_POINTS } from "./rules";
import { templateDecision, type Decision } from "./templates";

/** Haiku: the cheapest and fastest model, enough to choose among a few variants and word a short message. */
export const MODEL = "claude-haiku-5-5";
/** Everything within 8 seconds, with no retries: the SDK's default 2 retries would go past it. */
export const TIME_LIMIT_MS = 8_000;

// ---------------------------------------------------------------------------------------------------------------
// What the page sends. Checked here, since anyone can call the route: sizes are bounded, points within the rules.

const zoneIds = ZONES.map((z) => z.id) as [ZoneId, ...ZoneId[]];
const zoneId = z.enum(zoneIds);
const fact = z.string().max(200);

const variantSchema = z
  .object({
    id: z.string().min(1).max(80),
    kind: z.enum(["pont", "pont-timp", "quest"]),
    from: zoneId.nullable(),
    to: zoneId.nullable(),
    destinations: z
      .array(
        z.object({
          to: zoneId,
          waitMin: z.number().min(0).max(240),
          walkMin: z.number().min(0).max(120),
          gainMin: z.number().max(240),
          products: z.array(z.enum(["food", "drink"])).min(1).max(2),
          maxAccepted: z.number().min(0),
        }),
      )
      .max(3),
    points: z.number().int(),
    perk: z.string().max(120).nullable(),
    catalogId: z.string().max(80).nullable(),
    products: z.array(z.enum(["food", "drink"])).max(2),
    fromWaitMin: z.number().min(0).max(240),
    toWaitMin: z.number().min(0).max(240),
    toLoad: z.number().min(0).max(5).nullable(),
    gainMin: z.number().max(240).nullable(),
    forecastAt: z.number().int().min(0).max(48 * 60).nullable(),
    maxAccepted: z.number().min(0),
    expectedAccepted: z.number().min(0),
    expectedPoints: z.number().min(0),
    score: z.number(),
    facts: z.array(fact).min(1).max(8),
  })
  .refine((v) => {
    if (v.kind === "pont") return v.from !== null && v.to !== null && v.destinations.length >= 1 && v.points >= PONT_POINTS[0] && v.points <= PONT_POINTS[1];
    if (v.kind === "quest") return v.to !== null && v.points >= QUEST_POINTS[0] && v.points <= QUEST_POINTS[1];
    return v.from !== null && v.points === 0;
  }, "punctele sau zonele nu se potrivesc cu felul intervenției");

export const questRequestSchema = z.object({
  minute: z.number().int().min(0).max(48 * 60),
  zones: z
    .array(z.object({ id: zoneId, load: z.number().min(0).max(5), waitMin: z.number().min(0).max(240).nullable() }))
    .max(ZONES.length),
  variants: z.array(variantSchema).min(1).max(MAX_VARIANTS),
  recent: z
    .array(
      z.object({
        kind: z.enum(["pont", "pont-timp", "quest"]),
        title: z.string().max(80),
        status: z.enum(["active", "done", "stopped", "expired"]),
      }),
    )
    .max(10),
});

export type QuestRequest = z.infer<typeof questRequestSchema>;

// ---------------------------------------------------------------------------------------------------------------
// The prompt.

const SYSTEM = `Ești NIBIRU AI, asistentul echipei care organizează festivalul NIBIRU. Primești situația festivalului la un minut dat și câteva variante de mesaj, calculate de planificator din cozi, ocupare și program:
- „pont”: celor care stau la o coadă lungă sau se îndreaptă spre ea le spui unde găsesc același lucru cu o coadă mai scurtă; un pont poate avea 1–3 destinații, fiecare cu ce vinde și cât se așteaptă acolo;
- „pont-timp”: când nu e loc mai liber în altă parte, le spui când scade coada;
- „quest”: celor care se plimbă în apropiere le propui o scenă sau un stand aproape gol.

Alege o singură variantă: pe cea care ajută cel mai mult oamenii și festivalul acum. Variantele vin în ordinea efectului estimat, deci prima e de obicei alegerea bună; alege alta doar dacă ai un motiv, de pildă un mesaj aproape identic trimis de curând. Apoi scrie:
- title: titlul notificării din aplicația fanului, cel mult 60 de caractere;
- text: mesajul pentru fan, cel mult 160 de caractere, la persoana a doua singular;
- reason: motivul, pentru organizator, în formatul șablonului („Ocupare 13%, sub pragul de 30%. Destinatari: …”): măsura, valoarea și pragul care au declanșat varianta, apoi destinatarii; fără povestire și fără persoana întâi; cel mult 200 de caractere.

Fanul ajunge la fața locului și vede singur cum stau lucrurile, deci folosește doar faptele variantei alese: nu inventa cozi, distanțe, artiști sau oferte. Punctele le stabilește festivalul; dacă le pomenești, scrie exact numărul din fapte.

Mesajul ajunge la toți cei din coadă și la cei care vin spre ea, iar fiecare decide singur dacă i se potrivește. Când pontul are mai multe destinații, numește-le pe toate, fiecare cu ce vinde (mâncare, băuturi), ca fiecare om să aleagă locul potrivit pentru el. Când un pont duce spre un loc care vinde doar o parte din ce se vinde la coada de unde pleacă (de pildă doar băuturi, de la o coadă de mâncare), spune în titlu sau în text ce găsește omul acolo, ca să nu pornească degeaba cine caută altceva.

Tonul e calm și prietenos, fără presiune: fără „grăbește-te” sau „ultima șansă”, fără majuscule de accent și fără emoji. Omul alege singur dacă vine. Scrie în română corectă, cu ș și ț cu virgulă; după numere: 1 punct, 2–19 puncte, 20 de puncte și peste.`;

const kindName = { pont: "pont", "pont-timp": "pont-timp", quest: "quest" } as const;

/** A compact picture of the minute: the time, the sets playing, the zones, the variants with their facts, the recent ones. */
export function promptFor(req: QuestRequest): string {
  const sets = ZONES.flatMap((z) => {
    const s = setPlaying(z.id, req.minute);
    return s ? [{ scena: z.name, artist: s.artist, pana_la: festivalClock(s.end) }] : [];
  });
  const zones = req.zones.map((z) => ({
    nume: ZONE_BY_ID[z.id].name,
    ocupare: `${Math.round(z.load * 100)}%`,
    ...(z.waitMin !== null ? { coada_min: Math.round(z.waitMin) } : {}),
  }));
  const variants = req.variants.map((v) => ({
    id: v.id,
    fel: kindName[v.kind],
    ...(v.from ? { de_la: ZONE_BY_ID[v.from].name } : {}),
    ...(v.destinations.length > 1 ? { spre: v.destinations.map((d) => ZONE_BY_ID[d.to].name) } : v.to ? { spre: ZONE_BY_ID[v.to].name } : {}),
    puncte: v.points,
    fapte: v.facts,
  }));
  const recent = req.recent.map((r) => ({ fel: kindName[r.kind], titlu: r.title, stare: r.status }));
  return JSON.stringify({ ora: festivalClock(req.minute), seturi: sets, zone: zones, variante: variants, recente: recent });
}

/** Claude's answer, for this request: an id among those sent, texts within their lengths. */
export function answerSchema(req: QuestRequest) {
  const ids = req.variants.map((v) => v.id) as [string, ...string[]];
  return z.object({
    variantId: z.enum(ids),
    title: z.string().min(1).max(60),
    text: z.string().min(1).max(160),
    reason: z.string().min(1).max(200),
  });
}

/** Every number of points a text states ("40 de puncte", "1 punct", "1.000 de puncte"). */
export function statedPoints(text: string): number[] {
  return [...text.matchAll(/(\d{1,3}(?:\.\d{3})+|\d+)\s+(?:de\s+)?puncte?\b/gi)].map((m) => Number(m[1].replace(/\./g, "")));
}

// ---------------------------------------------------------------------------------------------------------------
// The call.

/** The one call this module makes: `client.beta.messages.parse`, or a stand-in in the tests. */
export type Ask = (
  params: Anthropic.Beta.Messages.MessageCreateParamsNonStreaming,
  options: { signal: AbortSignal; maxRetries: number },
) => PromiseLike<{ stop_reason: string | null; parsed_output: unknown; model: string }>;

const template = (req: QuestRequest, fallback: string): Decision => templateDecision(req.variants as Variant[], fallback);

/** Asks Claude to choose and write; the template answers on any problem. Never throws. */
export async function decide(req: QuestRequest, ask: Ask | null, timeLimitMs: number = TIME_LIMIT_MS): Promise<Decision> {
  if (!ask) return template(req, "fără Claude");
  const schema = answerSchema(req);
  const signal = AbortSignal.timeout(timeLimitMs);
  let response: Awaited<ReturnType<Ask>>;
  try {
    response = await ask(
      {
        model: MODEL,
        max_tokens: 2048,
        // Haiku has no server-side fallback: a refusal comes back as stop_reason "refusal" and the template answers.
        output_config: { effort: "low", format: betaZodOutputFormat(schema) },
        system: SYSTEM,
        messages: [{ role: "user", content: promptFor(req) }],
      },
      { signal, maxRetries: 0 },
    );
  } catch (error) {
    if (signal.aborted) return template(req, "timp depășit");
    // The SDK throws when the answer does not match the schema (a text too long, an unknown id), and before any
    // request when it finds no credentials (ANTHROPIC_API_KEY unset).
    const message = error instanceof Error ? error.message : String(error);
    if (message.startsWith("Failed to parse structured output")) return template(req, "răspuns invalid");
    if (message.startsWith("Could not resolve authentication method")) return template(req, "fără cheie");
    return template(req, "eroare");
  }
  if (response.stop_reason === "refusal") return template(req, "refuz");
  if (response.stop_reason === "max_tokens") return template(req, "răspuns incomplet");
  const answer = schema.safeParse(response.parsed_output);
  if (!answer.success) return template(req, "răspuns invalid");
  const variant = req.variants.find((v) => v.id === answer.data.variantId)!;
  const stated = [...statedPoints(answer.data.title), ...statedPoints(answer.data.text)];
  if (stated.some((n) => n !== variant.points)) return template(req, "puncte schimbate");
  return { choice: answer.data, author: "claude", fallback: null };
}
