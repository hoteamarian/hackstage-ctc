/**
 * The page's side of the Claude route (docs/FAZA-3.md, "Bucla în browser"): sends the planner's variants to
 * /api/quest and brings back the decision. Without the network, or with an answer that does not fit, the template
 * decides here, so a pont or a quest always starts at its minute.
 */
import type { QuestRequest } from "./claude";
import { templateDecision, type Decision } from "./templates";

/** The route has 8 seconds for Claude; this leaves it room to answer with the template. */
const LIMIT_MS = 12_000;

export async function askClaude(request: QuestRequest): Promise<Decision> {
  try {
    const response = await fetch("/api/quest", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(LIMIT_MS),
    });
    if (!response.ok) return templateDecision(request.variants, "eroare");
    const decision: unknown = await response.json();
    return fits(decision, request) ? decision : templateDecision(request.variants, "răspuns invalid");
  } catch {
    return templateDecision(request.variants, "fără rețea");
  }
}

function fits(d: unknown, request: QuestRequest): d is Decision {
  if (typeof d !== "object" || d === null) return false;
  const { choice, author } = d as Partial<Decision>;
  return (
    (author === "claude" || author === "template") &&
    typeof choice === "object" &&
    choice !== null &&
    request.variants.some((v) => v.id === choice.variantId) &&
    [choice.title, choice.text, choice.reason].every((s) => typeof s === "string" && s.length > 0)
  );
}
