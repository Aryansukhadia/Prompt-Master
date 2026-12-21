// Minimal Groq client (OpenAI-compatible endpoint). Server-side only.
import "server-only";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

// Tried in order. Groq retires models from time to time; if one disappears we
// fall through to the next instead of breaking the site. GROQ_MODEL (optional)
// is tried first. Check current models at https://console.groq.com/docs/models
const FALLBACK_MODELS = ["openai/gpt-oss-120b", "qwen/qwen3.8-27b", "openai/gpt-oss-20b"];
const MODELS = [...new Set([process.env.GROQ_MODEL?.trim(), ...FALLBACK_MODELS].filter((m): m is string => !!m))];

export class LLMError extends Error {
  constructor(message: string, public status = 500) {
    super(message);
  }
}

type Message = { role: "system" | "user" | "assistant"; content: string };

export async function groqJSON<T>(messages: Message[], opts: { temperature?: number; maxTokens?: number } = {}): Promise<T> {
  const key = process.env.GROQ_API_KEY?.trim();
  if (!key) throw new LLMError("Server is missing GROQ_API_KEY.", 500);

  for (const model of MODELS) {
    const res = await fetch(GROQ_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages,
        temperature: opts.temperature ?? 0.4,
        // reasoning models spend part of this budget thinking, so keep it generous
        max_tokens: opts.maxTokens ?? 4000,
        response_format: { type: "json_object" },
        ...(model.startsWith("openai/gpt-oss") && { reasoning_effort: "low" }),
      }),
      signal: AbortSignal.timeout(45_000),
    });

    if (res.ok) {
      const data = await res.json();
      const content: string | undefined = data?.choices?.[0]?.message?.content;
      if (!content) throw new LLMError("The AI returned an empty response. Please try again.", 502);
      try {
        return JSON.parse(content) as T;
      } catch {
        throw new LLMError("The AI returned an unexpected format. Please try again.", 502);
      }
    }

    const text = await res.text().catch(() => "");
    console.error(`Groq error (${model})`, res.status, text.slice(0, 500));

    if (res.status === 401) {
      throw new LLMError("The AI service key is invalid. (Site owner: check GROQ_API_KEY — it should start with gsk_.)", 500);
    }
    if (res.status === 429) {
      throw new LLMError("We're getting a lot of requests right now. Please wait a minute and try again.", 429);
    }
    // Model retired / unavailable → try the next one.
    if (res.status === 404 || /model_not_found|decommissioned|does not exist/i.test(text)) continue;

    throw new LLMError("The AI service had a problem. Please try again.", 502);
  }

  throw new LLMError("No AI model is currently available. (Site owner: update the model list in src/lib/groq.ts.)", 503);
}
