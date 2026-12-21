"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { ModelList, PromptBox } from "@/components/PromptResult";
import { getSupabase } from "@/lib/supabase";
import type { ModelSuggestion } from "@/lib/types";

type Row = { id: string; idea: string; category: string | null; prompt: string; models: ModelSuggestion[]; created_at: string };

export default function History() {
  const { user, loading } = useAuth();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getSupabase();
    if (!user || !supabase) return;
    supabase
      .from("prompts")
      .select("id, idea, category, prompt, models, created_at")
      .order("created_at", { ascending: false })
      .limit(100)
      .then(({ data, error }) => {
        if (error) setError("Couldn't load your prompts.");
        else setRows(data as Row[]);
      });
  }, [user]);

  async function remove(id: string) {
    if (!confirm("Delete this prompt?")) return;
    const { error } = await getSupabase()!.from("prompts").delete().eq("id", id);
    if (error) setError("Couldn't delete that prompt.");
    else setRows((r) => r?.filter((x) => x.id !== id) ?? null);
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
      <h1 className="text-2xl font-bold text-slate-900">My prompts</h1>
      {loading ? null : !user ? (
        <p className="mt-4 text-slate-600">Sign in (top right) to see your saved prompts.</p>
      ) : error ? (
        <p className="mt-4 text-red-600">{error}</p>
      ) : rows === null ? (
        <p className="mt-4 text-slate-500">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="mt-4 text-slate-600">
          No prompts yet. <Link href="/" className="text-indigo-600 underline">Create your first one</Link>.
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {rows.map((r) => (
            <li key={r.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <button onClick={() => setOpen(open === r.id ? null : r.id)} className="text-left">
                  <div className="font-medium text-slate-900">{r.idea.length > 120 ? r.idea.slice(0, 120) + "…" : r.idea}</div>
                  <div className="mt-1 text-xs text-slate-500">
                    {new Date(r.created_at).toLocaleString()} {r.category && `· ${r.category}`}
                  </div>
                </button>
                <button onClick={() => remove(r.id)} className="text-xs text-slate-400 hover:text-red-600">
                  Delete
                </button>
              </div>
              {open === r.id && (
                <div className="mt-4 space-y-4">
                  <PromptBox prompt={r.prompt} />
                  <ModelList models={r.models ?? []} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
