"use client";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let client: SupabaseClient | null = null;

// Captured before Supabase reads (and clears) the URL, so the UI can show
// "Signing you in…" or a friendly error for expired links.
const hash = typeof window !== "undefined" ? new URLSearchParams(window.location.hash.slice(1)) : null;
export const arrivingFromLink = !!hash?.get("access_token");
export const linkError = hash?.get("error_description")?.replace(/\+/g, " ") ?? null;

/** Returns null when Supabase isn't configured, so the app still works without accounts. */
export function getSupabase(): SupabaseClient | null {
  if (!url || !anonKey) return null;
  if (!client) {
    client = createClient(url, anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    });
  }
  return client;
}
