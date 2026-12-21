"use client";
import { useState } from "react";
import type { ModelSuggestion } from "@/lib/types";

export const estimateTokens = (text: string) => Math.max(1, Math.round(text.length / 4));

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500"
    >
      {copied ? "Copied!" : label}
    </button>
  );
}

export function PromptBox({ prompt }: { prompt: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2">
        <span className="text-sm text-slate-500">~{estimateTokens(prompt)} tokens</span>
        <CopyButton text={prompt} label="Copy prompt" />
      </div>
      <pre className="whitespace-pre-wrap break-words p-4 font-mono text-sm leading-relaxed text-slate-800">{prompt}</pre>
    </div>
  );
}

const costColor: Record<string, string> = {
  Free: "bg-emerald-100 text-emerald-800",
  "Free tier": "bg-sky-100 text-sky-800",
  "Open source": "bg-violet-100 text-violet-800",
  Paid: "bg-amber-100 text-amber-800",
};

export function ModelList({ models }: { models: ModelSuggestion[] }) {
  if (!models.length) return null;
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {models.map((m, i) => (
        <div key={m.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              {i === 0 && <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-indigo-600">Best fit</div>}
              <div className="font-semibold text-slate-900">{m.name}</div>
              <div className="text-xs text-slate-500">{m.provider}</div>
            </div>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${costColor[m.cost] ?? "bg-slate-100"}`}>{m.cost}</span>
          </div>
          <p className="mt-2 text-sm text-slate-700">{m.reason}</p>
          <p className="mt-2 text-xs text-slate-500">Try it: {m.access}</p>
        </div>
      ))}
    </div>
  );
}
