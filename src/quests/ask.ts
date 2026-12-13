/**
 * The page's side of the NIBIRU AI route: sends the planner's variant to /api/quest and brings back its texts. Without
 * the network, or with an answer that does not fit, the template writes them here, so a pont or a quest always starts
 * at its minute.
 */
import type { Variant } from "./planner";
import type { QuestRequest } from "./claude";
import { templateDecision, type Decision } from "./templates";

/** The route has 8 seconds for Claude; this leaves it room to answer with the template. */
const LIMIT_MS = 12_000;

export async function askClaude(request: QuestRequest): Promise<Decision> {
  const variant = request.variant as Variant;
  try {
    const response = await fetch("/api/quest", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(LIMIT_MS),
    });
    if (!response.ok) return templateDecision(variant, "eroare");
    const decision: unknown = await response.json();
    return fits(decision, variant) ? decision : templateDecision(variant, "răspuns invalid");
  } catch {
    return templateDecision(variant, "fără rețea");
  }
}

/** An answer the page can launch: for the variant sent, with its three texts. */
function fits(d: unknown, variant: Variant): d is Decision {
  if (typeof d !== "object" || d === null) return false;
  const { choice, author } = d as Partial<Decision>;
  if ((author !== "claude" && author !== "template") || typeof choice !== "object" || choice === null) return false;
  return choice.variantId === variant.id && [choice.title, choice.text, choice.reason].every((s) => typeof s === "string" && s.length > 0);
}
