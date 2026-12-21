// Minimal Groq client (OpenAI-compatible endpoint). Server-side only.
import "server-only";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

export class LLMError extends Error {
  constructor(message: string, public status = 500) {
    super(message);
  }
}

type Message = { role: "system" | "user" | "assistant"; content: string };

export async function groqJSON<T>(messages: Message[], opts: { temperature?: number; maxTokens?: number } = {}): Promise<T> {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new LLMError("Server is missing GROQ_API_KEY.", 500);

  const res = await fetch(GROQ_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: DEFAULT_MODEL,
      messages,
      temperature: opts.temperature ?? 0.4,
      max_tokens: opts.maxTokens ?? 1500,
      response_format: { type: "json_object" },
    }),
    signal: AbortSignal.timeout(30_000),
  });

  if (res.status === 429) {
    throw new LLMError("We're getting a lot of requests right now. Please wait a minute and try again.", 429);
  }
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    console.error("Groq error", res.status, text.slice(0, 500));
    throw new LLMError("The AI service had a problem. Please try again.", 502);
  }

  const data = await res.json();
  const content: string | undefined = data?.choices?.[0]?.message?.content;
  if (!content) throw new LLMError("The AI returned an empty response. Please try again.", 502);
  try {
    return JSON.parse(content) as T;
  } catch {
    throw new LLMError("The AI returned an unexpected format. Please try again.", 502);
  }
}
