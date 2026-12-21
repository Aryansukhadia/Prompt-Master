"use client";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { ModelList, PromptBox, estimateTokens } from "@/components/PromptResult";
import { getSupabase } from "@/lib/supabase";
import { MAX_IDEA_CHARS, type Answer, type PromptResponse, type QuestionsResponse } from "@/lib/types";

type Step = "idea" | "questions" | "result";
type Selection = Record<string, { selected: string[]; other: string }>;

const EXAMPLES = [
  "I want to build a website for my bakery where people can see the menu and order cakes",
  "Write a LinkedIn post announcing I got a new job",
  "Make a logo for my coffee brand",
  "Help me analyse my monthly expenses from a spreadsheet",
];

async function post<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data as T;
}

export default function Home() {
  const { user, enabled } = useAuth();
  const [step, setStep] = useState<Step>("idea");
  const [idea, setIdea] = useState("");
  const [qs, setQs] = useState<QuestionsResponse | null>(null);
  const [sel, setSel] = useState<Selection>({});
  const [result, setResult] = useState<PromptResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<"no" | "saving" | "yes" | "failed">("no");

  async function getQuestions() {
    setError("");
    setLoading(true);
    try {
      const data = await post<QuestionsResponse>("/api/questions", { idea });
      setQs(data);
      setSel(Object.fromEntries(data.questions.map((q) => [q.id, { selected: [], other: "" }])));
      setStep("questions");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  function toggle(qid: string, option: string, multiple: boolean) {
    setSel((s) => {
      const cur = s[qid].selected;
      const selected = multiple
        ? cur.includes(option) ? cur.filter((o) => o !== option) : [...cur, option]
        : cur[0] === option ? [] : [option];
      return { ...s, [qid]: { ...s[qid], selected } };
    });
  }

  async function getPrompt() {
    if (!qs) return;
    setError("");
    setLoading(true);
    setSaved("no");
    const answers: Answer[] = qs.questions.map((q) => ({ question: q.question, selected: sel[q.id].selected, other: sel[q.id].other }));
    try {
      const data = await post<PromptResponse>("/api/prompt", { idea, answers });
      setResult(data);
      setStep("result");
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (user) save(data, answers);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function save(data: PromptResponse, answers: Answer[]) {
    const supabase = getSupabase();
    if (!supabase) return;
    setSaved("saving");
    const { error } = await supabase.from("prompts").insert({
      idea,
      category: qs?.category,
      answers,
      prompt: data.prompt,
      models: data.models,
    });
    setSaved(error ? "failed" : "yes");
  }

  function reset() {
    setStep("idea");
    setIdea("");
    setQs(null);
    setResult(null);
    setError("");
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
      <Steps step={step} />

      {step === "idea" && (
        <section>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Turn your idea into a great AI prompt</h1>
          <p className="mt-3 text-slate-600">
            Describe what you want in your own words. We&apos;ll ask a few quick questions, then write a clear, efficient prompt
            and tell you which AI tool fits best.
          </p>
          <textarea
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            maxLength={MAX_IDEA_CHARS}
            rows={5}
            placeholder="e.g. I want an app that reminds me to drink water…"
            className="mt-6 w-full rounded-2xl border border-slate-300 bg-white p-4 text-slate-900 shadow-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && idea.trim().length >= 3) getQuestions();
            }}
          />
          <div className="mt-2 flex flex-wrap gap-2">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                onClick={() => setIdea(ex)}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600 hover:border-indigo-300 hover:text-indigo-700"
              >
                {ex}
              </button>
            ))}
          </div>
          <PrimaryButton onClick={getQuestions} disabled={idea.trim().length < 3} loading={loading}>
            Continue
          </PrimaryButton>
        </section>
      )}

      {step === "questions" && qs && (
        <section>
          <h2 className="text-2xl font-bold text-slate-900">A few quick questions</h2>
          {qs.summary && <p className="mt-2 text-slate-600">{qs.summary}</p>}
          <p className="mt-1 text-sm text-slate-500">Pick what fits. Skip any you&apos;re unsure about — we&apos;ll choose a sensible default.</p>
          <div className="mt-6 space-y-6">
            {qs.questions.map((q, i) => (
              <fieldset key={q.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <legend className="sr-only">{q.question}</legend>
                <div className="font-medium text-slate-900">
                  {i + 1}. {q.question}
                  {q.multiple && <span className="ml-2 text-xs font-normal text-slate-500">(choose any)</span>}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {q.options.map((o) => {
                    const active = sel[q.id]?.selected.includes(o);
                    return (
                      <button
                        key={o}
                        onClick={() => toggle(q.id, o, q.multiple)}
                        aria-pressed={active}
                        className={`rounded-xl border px-3 py-2 text-sm transition ${
                          active
                            ? "border-indigo-600 bg-indigo-600 text-white"
                            : "border-slate-300 bg-white text-slate-700 hover:border-indigo-400"
                        }`}
                      >
                        {o}
                      </button>
                    );
                  })}
                </div>
                <input
                  value={sel[q.id]?.other ?? ""}
                  onChange={(e) => setSel((s) => ({ ...s, [q.id]: { ...s[q.id], other: e.target.value } }))}
                  maxLength={300}
                  placeholder="Other (optional)"
                  className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </fieldset>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <PrimaryButton onClick={getPrompt} loading={loading}>
              Write my prompt
            </PrimaryButton>
            <button onClick={() => setStep("idea")} className="mt-6 text-sm text-slate-500 hover:text-slate-800">
              ← Edit idea
            </button>
          </div>
        </section>
      )}

      {step === "result" && result && (
        <section className="space-y-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Your prompt</h2>
            <p className="mt-1 text-sm text-slate-500">
              Your idea was ~{estimateTokens(idea)} tokens; this prompt is ~{estimateTokens(result.prompt)} tokens of clear, specific
              instructions.
            </p>
            <div className="mt-4">
              <PromptBox prompt={result.prompt} />
            </div>
            <SaveStatus saved={saved} signedIn={!!user} enabled={enabled} />
          </div>

          <div>
            <h3 className="text-lg font-semibold text-slate-900">Recommended AI tools</h3>
            <div className="mt-3">
              <ModelList models={result.models} />
            </div>
          </div>

          {result.tips.length > 0 && (
            <div className="rounded-2xl bg-indigo-50 p-5">
              <h3 className="font-semibold text-indigo-900">Tips</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-indigo-900">
                {result.tips.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={() => setStep("questions")} className="rounded-xl border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-50">
              Change answers
            </button>
            <button onClick={reset} className="rounded-xl bg-slate-900 px-4 py-2 text-white hover:bg-slate-700">
              New prompt
            </button>
          </div>
        </section>
      )}

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    </main>
  );
}

function Steps({ step }: { step: Step }) {
  const steps: [Step, string][] = [["idea", "Your idea"], ["questions", "Questions"], ["result", "Prompt"]];
  const idx = steps.findIndex(([s]) => s === step);
  return (
    <ol className="mb-8 flex items-center gap-2 text-xs font-medium">
      {steps.map(([s, label], i) => (
        <li key={s} className="flex items-center gap-2">
          <span className={`grid h-6 w-6 place-items-center rounded-full ${i <= idx ? "bg-indigo-600 text-white" : "bg-slate-200 text-slate-500"}`}>{i + 1}</span>
          <span className={i <= idx ? "text-slate-900" : "text-slate-400"}>{label}</span>
          {i < steps.length - 1 && <span className="mx-1 h-px w-8 bg-slate-300" />}
        </li>
      ))}
    </ol>
  );
}

function PrimaryButton({ children, onClick, disabled, loading }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; loading?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 font-medium text-white shadow-sm hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />}
      {loading ? "Thinking…" : children}
    </button>
  );
}

function SaveStatus({ saved, signedIn, enabled }: { saved: string; signedIn: boolean; enabled: boolean }) {
  if (!enabled) return null;
  if (!signedIn) return <p className="mt-2 text-xs text-slate-500">Sign in (top right) to save your prompts.</p>;
  const text = { no: "", saving: "Saving…", yes: "Saved to My prompts ✓", failed: "Couldn't save this prompt." }[saved];
  return text ? <p className={`mt-2 text-xs ${saved === "failed" ? "text-red-600" : "text-slate-500"}`}>{text}</p> : null;
}
