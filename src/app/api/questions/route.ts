import { groqJSON, LLMError } from "@/lib/groq";
import { QUESTIONS_SYSTEM } from "@/lib/meta-prompts";
import { CATEGORIES, MAX_IDEA_CHARS, type Question, type QuestionsResponse } from "@/lib/types";

export async function POST(request: Request) {
  let idea: unknown;
  try {
    ({ idea } = await request.json());
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  if (typeof idea !== "string" || idea.trim().length < 3) {
    return Response.json({ error: "Please describe what you want in a few words." }, { status: 400 });
  }
  if (idea.length > MAX_IDEA_CHARS) {
    return Response.json({ error: `Please keep your idea under ${MAX_IDEA_CHARS} characters.` }, { status: 400 });
  }

  try {
    const raw = await groqJSON<Partial<QuestionsResponse>>(
      [
        { role: "system", content: QUESTIONS_SYSTEM },
        { role: "user", content: `My idea:\n"""\n${idea.trim()}\n"""` },
      ],
      { temperature: 0.5, maxTokens: 1000 },
    );
    return Response.json(sanitize(raw));
  } catch (e) {
    const err = e instanceof LLMError ? e : new LLMError("Something went wrong. Please try again.");
    return Response.json({ error: err.message }, { status: err.status });
  }
}

function sanitize(raw: Partial<QuestionsResponse>): QuestionsResponse {
  const questions: Question[] = (Array.isArray(raw.questions) ? raw.questions : [])
    .filter((q) => q && typeof q.question === "string" && Array.isArray(q.options))
    .slice(0, 5)
    .map((q, i) => ({
      id: `q${i + 1}`,
      question: q.question.trim(),
      options: q.options
        .filter((o): o is string => typeof o === "string" && o.trim() !== "" && !/^other\b/i.test(o.trim()))
        .slice(0, 5),
      multiple: q.multiple === true,
    }))
    .filter((q) => q.options.length >= 2);

  if (questions.length === 0) throw new LLMError("Couldn't generate questions. Please try rephrasing your idea.", 502);

  const category = (CATEGORIES as readonly string[]).includes(raw.category ?? "") ? raw.category! : "other";
  return { summary: typeof raw.summary === "string" ? raw.summary : "", category, questions };
}
