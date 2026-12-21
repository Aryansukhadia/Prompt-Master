"use client";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { useAuth } from "./AuthProvider";
import { arrivingFromLink, getSupabase, linkError } from "@/lib/supabase";
import { SignInDialog } from "./SignInDialog";

export function Header() {
  const { user, loading, enabled } = useAuth();
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  // true only in the browser after hydration (the URL hash isn't visible to the server)
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const error = mounted && !dismissed ? linkError : null;

  return (
    <header className="border-b border-slate-200 bg-white/80 backdrop-blur sticky top-0 z-10">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold text-slate-900">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-600 text-white">P</span>
          Prompt Master
        </Link>
        {enabled && loading && (
          <span className="flex items-center gap-2 text-sm text-slate-500">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
            {mounted && arrivingFromLink ? "Signing you in…" : ""}
          </span>
        )}
        {enabled && !loading && (
          <nav className="flex items-center gap-3 text-sm">
            {user ? (
              <>
                <Link href="/history" className="text-slate-700 hover:text-indigo-600">
                  My prompts
                </Link>
                <button
                  onClick={() => getSupabase()?.auth.signOut()}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700 hover:bg-slate-50"
                >
                  Sign out
                </button>
              </>
            ) : (
              <button
                onClick={() => setOpen(true)}
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-white hover:bg-slate-700"
              >
                Sign in
              </button>
            )}
          </nav>
        )}
      </div>
      {error && !user && (
        <div className="bg-red-50 px-4 py-2 text-center text-sm text-red-700">
          Sign-in link didn&apos;t work ({error}). Links expire after one use or about an hour —{" "}
          <button className="underline" onClick={() => { setDismissed(true); setOpen(true); }}>
            request a new one
          </button>
          .
        </div>
      )}
      {open && <SignInDialog onClose={() => setOpen(false)} />}
    </header>
  );
}
