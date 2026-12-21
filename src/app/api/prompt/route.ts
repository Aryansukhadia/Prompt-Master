import { groqJSON, LLMError } from "@/lib/groq";
import { PROMPT_SYSTEM } from "@/lib/meta-prompts";
import { MODEL_CATALOG } from "@/lib/models";
import { MAX_IDEA_CHARS, type Answer, type ModelSuggestion, type PromptResponse } from "@/lib/types";

type Raw = { prompt?: unknown; models?: { id?: unknown; reason?: unknown }[]; tips?: unknown[] };

export async function POST(request: Request) {
  let body: { idea?: unknown; answers?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const { idea, answers } = body;
  if (typeof idea !== "string" || idea.trim().length < 3 || idea.length > MAX_IDEA_CHARS) {
    return Response.json({ error: "Invalid idea." }, { status: 400 });
  }
  if (!Array.isArray(answers) || answers.length > 8) {
    return Response.json({ error: "Invalid answers." }, { status: 400 });
  }

  const qa = (answers as Answer[])
    .map((a) => {
      const picks = [...(Array.isArray(a.selected) ? a.selected : []), a.other?.trim()]
        .filter((s): s is string => typeof s === "string" && s !== "")
        .map((s) => s.slice(0, 300));
      return `Q: ${String(a.question).slice(0, 200)}\nA: ${picks.length ? picks.join("; ") : "(skipped — choose a sensible default)"}`;
    })
    .join("\n\n");

  try {
    const raw = await groqJSON<Raw>(
      [
        { role: "system", content: PROMPT_SYSTEM },
        { role: "user", content: `My idea:\n"""\n${idea.trim()}\n"""\n\nMy answers:\n${qa}` },
      ],
      { temperature: 0.3, maxTokens: 1800 },
    );
    return Response.json(sanitize(raw));
  } catch (e) {
    const err = e instanceof LLMError ? e : new LLMError("Something went wrong. Please try again.");
    return Response.json({ error: err.message }, { status: err.status });
  }
}

function sanitize(raw: Raw): PromptResponse {
  if (typeof raw.prompt !== "string" || raw.prompt.trim() === "") {
    throw new LLMError("Couldn't write the prompt. Please try again.", 502);
  }
  const seen = new Set<string>();
  const models: ModelSuggestion[] = [];
  for (const m of Array.isArray(raw.models) ? raw.models : []) {
    const entry = MODEL_CATALOG.find((c) => c.id === m?.id);
    if (!entry || seen.has(entry.id)) continue;
    seen.add(entry.id);
    models.push({
      id: entry.id,
      name: entry.name,
      provider: entry.provider,
      access: entry.access,
      cost: entry.cost,
      reason: typeof m.reason === "string" ? m.reason : entry.bestFor,
    });
    if (models.length === 3) break;
  }
  const tips = (Array.isArray(raw.tips) ? raw.tips : []).filter((t): t is string => typeof t === "string").slice(0, 3);
  return { prompt: raw.prompt.trim(), models, tips };
}
