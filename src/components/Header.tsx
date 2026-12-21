"use client";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "./AuthProvider";
import { getSupabase } from "@/lib/supabase";
import { SignInDialog } from "./SignInDialog";

export function Header() {
  const { user, loading, enabled } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="border-b border-slate-200 bg-white/80 backdrop-blur sticky top-0 z-10">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold text-slate-900">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-600 text-white">P</span>
          Prompt Master
        </Link>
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
      {open && <SignInDialog onClose={() => setOpen(false)} />}
    </header>
  );
}
