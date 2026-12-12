/**
 * POST /api/quest (docs/FAZA-3.md, "Claude"): the page sends the planner's variants for this minute; the answer is
 * the variant to launch and its texts, from Claude or, on any problem, from the template. Runs on Node (the default).
 * The key is ANTHROPIC_API_KEY, in .env.local and in the project's settings on Vercel, never in the browser.
 */
import Anthropic from "@anthropic-ai/sdk";
import { decide, questRequestSchema, type Ask } from "@/quests/claude";

/** Claude has 8 seconds; the rest is margin for the platform. */
export const maxDuration = 15;

let client: Anthropic | null = null;
const ask: Ask = (params, options) => {
  client ??= new Anthropic();
  return client.beta.messages.parse(params, options);
};

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Cererea nu e JSON." }, { status: 400 });
  }
  const parsed = questRequestSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Cerere invalidă." }, { status: 400 });
  const decision = await decide(parsed.data, ask);
  if (decision.fallback) console.warn(`[api/quest] șablon: ${decision.fallback}`);
  return Response.json(decision);
}
