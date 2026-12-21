"use client";
import { useState, type FormEvent } from "react";
import { getSupabase } from "@/lib/supabase";

export function SignInDialog({ onClose }: { onClose: () => void }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase) return;
    setStatus("sending");
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: window.location.origin },
    });
    if (error) {
      setError(error.message);
      setStatus("error");
    } else {
      setStatus("sent");
    }
  }

  return (
    <div className="fixed inset-0 z-20 grid place-items-center bg-black/40 p-4" onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-semibold text-slate-900">Sign in to save your prompts</h2>
        {status === "sent" ? (
          <p className="mt-3 text-slate-600">
            Check <b>{email}</b> for a sign-in link. You can close this window.
          </p>
        ) : (
          <form onSubmit={submit} className="mt-4 space-y-3">
            <p className="text-sm text-slate-600">No password needed — we&apos;ll email you a magic link.</p>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            {status === "error" && <p className="text-sm text-red-600">{error}</p>}
            <button
              disabled={status === "sending"}
              className="w-full rounded-lg bg-indigo-600 py-2 font-medium text-white hover:bg-indigo-500 disabled:opacity-60"
            >
              {status === "sending" ? "Sending…" : "Email me a link"}
            </button>
          </form>
        )}
        <button onClick={onClose} className="mt-3 w-full text-sm text-slate-500 hover:text-slate-700">
          Close
        </button>
      </div>
    </div>
  );
}
