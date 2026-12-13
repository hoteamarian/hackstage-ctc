/**
 * NIBIRU AI writes a pont's message (docs/SCENARIU-CONCERT.md): the planner chose its places and computed the figures;
 * Claude writes the fan's title and text and the organizer's reason from them. On any problem (a refusal, the time limit,
 * an error, an answer that fails the checks) the template writes them instead. Quests never come here: each partner's
 * stand has its quest written in Misiuni și hunt.
 */
import type Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { ZONE_BY_ID, ZONES, type ZoneId } from "@/data/zones";
import { festivalClock } from "@/lib/format";
import type { Variant } from "./planner";
import { MAX_DESTINATIONS, PONT_POINTS } from "./rules";
import { templateDecision, type Decision } from "./templates";

/**
 * Haiku: the cheapest and fastest model, enough to word a short message from a few figures. Without thinking: measured
 * on the demo's night, a decision takes 2,3–2,9 s, against 5,7–7,5 s with thinking at low effort. The planner has done
 * the arithmetic already.
 */
export const MODEL = "claude-haiku-5-5";
/** The organizer's line: a few figures and the places. */
export const REASON_MAX = 300;
/** Everything within 8 seconds, with no retries: the SDK's default 2 retries would go past it. */
export const TIME_LIMIT_MS = 8_000;

// ---------------------------------------------------------------------------------------------------------------
// What the page sends. Checked here, since anyone can call the route: sizes are bounded, points within the rules.

const zoneIds = ZONES.map((z) => z.id) as [ZoneId, ...ZoneId[]];
const zoneId = z.enum(zoneIds);

const destinationSchema = z.object({
  to: zoneId,
  waitMin: z.number().min(0).max(240),
  walkMin: z.number().min(0).max(120),
  gainMin: z.number().max(240),
  maxAccepted: z.number().min(0),
});

const variantSchema = z
  .object({
    id: z.string().min(1).max(120),
    kind: z.literal("pont"),
    from: zoneId.nullable(),
    to: zoneId.nullable(),
    sources: z.array(zoneId).max(ZONES.length),
    destinations: z.array(destinationSchema).max(MAX_DESTINATIONS),
    points: z.number().int(),
    perk: z.string().max(120).nullable(),
    catalogId: z.string().max(80).nullable(),
    fromWaitMin: z.number().min(0).max(240),
    longestWaitMin: z.number().min(0).max(240),
    toLoad: z.number().min(0).max(5).nullable(),
    maxAccepted: z.number().min(0),
    facts: z.array(z.string().max(200)).min(1).max(8),
  })
  .refine(
    (v) => v.from !== null && v.destinations.length > 0 && v.to === v.destinations[0].to && v.points >= PONT_POINTS[0] && v.points <= PONT_POINTS[1],
    "punctele, zonele sau destinațiile nu se potrivesc cu un pont",
  );

export const questRequestSchema = z.object({
  minute: z.number().int().min(0).max(48 * 60),
  variant: variantSchema,
});

export type QuestRequest = z.infer<typeof questRequestSchema>;

// ---------------------------------------------------------------------------------------------------------------
// The prompt.

const SYSTEM = `Ești asistentul echipei care organizează festivalul NIBIRU. În seara asta, 30.000 de oameni sunt la concertul din NIBIRU Arena și 10.000 prin festival. Primești un pont de trimis, ales deja de planificator, cu faptele lui: celor din cozile barurilor de lângă NIBIRU Arena (și celor care se îndreaptă spre ele) le spui unde găsesc băuturi cu o coadă mai scurtă. Fiecare loc are coada de acolo și minutele de mers; oamenii se întorc la concert după ce plătesc, iar câștigul ține cont de drumul înapoi.

Scrii trei texte:
- title: titlul notificării din aplicația fanului, cel mult 60 de caractere;
- text: mesajul pentru fan, cel mult 160 de caractere, la persoana a doua singular;
- reason: motivul, pentru organizator, ca un rând de date („Cozi lângă NIBIRU Arena: până la 41 min, în medie 32. Bar Central: 5 min. Câștig: până la 28 min cu tot cu drumul înapoi. Destinatari: cei din cozile de lângă Arena.”): coada care a declanșat mesajul, locurile cu coada lor, câștigul, cine primește mesajul; fără povestire și fără persoana întâi; cel mult ${REASON_MAX} de caractere.

Titlul spune coada cea mai lungă de lângă Arena, iar textul ia fiecare loc din „spre”, exact cu numele lui, cu coada lui și minutele lui de mers, fiecare cu cifrele lui (de pildă „Food Corner: fără coadă, 3 min de mers. Bar Central: 2 min, 5 min de mers.”), ca fiecare om să aleagă locul potrivit pentru el; nu le comasa și nu pomeni alte baruri sau standuri.

Folosește doar faptele primite: nu inventa cozi, distanțe, artiști sau oferte. Punctele le stabilește festivalul; dacă le pomenești, scrie exact numărul din fapte.

Tonul e calm și prietenos, fără presiune: fără „grăbește-te” sau „ultima șansă”, fără majuscule de accent și fără emoji. Omul alege singur dacă vine. Scrie în română corectă, cu ș și ț cu virgulă; după numere: 1 punct, 2–19 puncte, 20 de puncte și peste.`;

/** A compact picture of the pont: the time, where from and where to with their figures, its facts. */
export function promptFor(req: QuestRequest): string {
  const v = req.variant;
  return JSON.stringify({
    ora: festivalClock(req.minute),
    de_la: `barurile de lângă ${ZONE_BY_ID.arena.name}`,
    coada_cea_mai_lunga_min: Math.round(v.longestWaitMin),
    coada_medie_min: Math.round(v.fromWaitMin),
    spre: v.destinations.map((d) => ({ nume: ZONE_BY_ID[d.to].name, coada_min: Math.round(d.waitMin), mers_min: Math.round(d.walkMin), castig_min: Math.round(d.gainMin) })),
    puncte: v.points,
    fapte: v.facts,
  });
}

/** Claude's answer: the three texts, within their lengths. */
export const answerSchema = z.object({
  title: z.string().min(1).max(60),
  text: z.string().min(1).max(160),
  reason: z.string().min(1).max(REASON_MAX),
});

/** Every number of minutes a text states ("41 min", "3 minute", "20 de minute"). */
export function statedMinutes(text: string): number[] {
  return [...text.matchAll(/(\d+)\s+(?:de\s+)?min(?:ute|ut)?\b/gi)].map((m) => Number(m[1]));
}

/** The minutes a pont's texts may state: its queues, and each place's queue, walk and gain, as the facts round them. */
function pontMinutes(v: Variant): Set<number> {
  return new Set([v.longestWaitMin, v.fromWaitMin, ...v.destinations.flatMap((d) => [d.waitMin, d.walkMin, d.gainMin])].map(Math.round));
}

/** Every number of points a text states ("40 de puncte", "1 punct", "1.000 de puncte"). */
export function statedPoints(text: string): number[] {
  return [...text.matchAll(/(\d{1,3}(?:\.\d{3})+|\d+)\s+(?:de\s+)?puncte?\b/gi)].map((m) => Number(m[1].replace(/\./g, "")));
}

const escape = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/**
 * Whether a text names a zone: its full name, without the brand at its end ("Berăria NIBIRU", "Berăria") or a partner's
 * stand without "Stand" ("Stand Kosmo Cola", "Kosmo Cola"), as a whole name: "Bar Arena" is not in "Bar Arena 2".
 */
export function names(text: string, id: ZoneId): boolean {
  const full = ZONE_BY_ID[id].name;
  return [full, full.replace(/\s+NIBIRU$/, ""), full.replace(/^Stand\s+/, "")].some((n) => new RegExp(`(?<![\\p{L}\\p{N}])${escape(n)}(?![\\p{L}\\p{N}])(?!\\s+\\d)`, "iu").test(text));
}

/**
 * Why a pont's texts do not fit, or null: each of its places named in the fan's texts, and no other place that sells
 * food or drinks (only the Arena and its own bars may be named besides them).
 */
function placesProblem(v: Variant, fanText: string): string | null {
  if (v.destinations.some((d) => !names(fanText, d.to))) return "destinații nenumite";
  const allowed = new Set<ZoneId>(["arena", ...v.sources, ...v.destinations.map((d) => d.to)]);
  if (ZONES.some((z) => !allowed.has(z.id) && "pos" in z && names(fanText, z.id))) return "destinații nepotrivite";
  return null;
}

// ---------------------------------------------------------------------------------------------------------------
// The call.

/** The one call this module makes: `client.beta.messages.parse`, or a stand-in in the tests. */
export type Ask = (
  params: Anthropic.Beta.Messages.MessageCreateParamsNonStreaming,
  options: { signal: AbortSignal; maxRetries: number },
) => PromiseLike<{ stop_reason: string | null; parsed_output: unknown; model: string }>;

const template = (req: QuestRequest, fallback: string): Decision => templateDecision(req.variant as Variant, fallback);

/** Asks Claude to write the pont's message; the template answers on any problem. Never throws. */
export async function decide(req: QuestRequest, ask: Ask | null, timeLimitMs: number = TIME_LIMIT_MS): Promise<Decision> {
  if (!ask) return template(req, "fără Claude");
  const signal = AbortSignal.timeout(timeLimitMs);
  let response: Awaited<ReturnType<Ask>>;
  try {
    response = await ask(
      {
        model: MODEL,
        max_tokens: 2048,
        // Thinking off (allowed on Haiku 5.5 at low effort): see MODEL. Haiku has no server-side fallback: a refusal
        // comes back as stop_reason "refusal" and the template answers.
        thinking: { type: "disabled" },
        output_config: { effort: "low", format: betaZodOutputFormat(answerSchema) },
        system: SYSTEM,
        messages: [{ role: "user", content: promptFor(req) }],
      },
      { signal, maxRetries: 0 },
    );
  } catch (error) {
    if (signal.aborted) return template(req, "timp depășit");
    // The SDK throws when the answer does not match the schema (a text too long), and before any request when it
    // finds no credentials (ANTHROPIC_API_KEY unset).
    const message = error instanceof Error ? error.message : String(error);
    if (message.startsWith("Failed to parse structured output")) return template(req, "răspuns invalid");
    if (message.startsWith("Could not resolve authentication method")) return template(req, "fără cheie");
    return template(req, "eroare");
  }
  if (response.stop_reason === "refusal") return template(req, "refuz");
  if (response.stop_reason === "max_tokens") return template(req, "răspuns incomplet");
  const answer = answerSchema.safeParse(response.parsed_output);
  if (!answer.success) return template(req, "răspuns invalid");
  const variant = req.variant as Variant;
  const stated = [...statedPoints(answer.data.title), ...statedPoints(answer.data.text)];
  if (stated.some((n) => n !== variant.points)) return template(req, "puncte schimbate");
  const fanText = `${answer.data.title} ${answer.data.text}`;
  const problem = placesProblem(variant, fanText);
  if (problem) return template(req, problem);
  const allowed = pontMinutes(variant);
  if (statedMinutes(fanText).some((m) => !allowed.has(m))) return template(req, "minute schimbate");
  return { choice: { variantId: variant.id, ...answer.data }, author: "claude", fallback: null };
}
