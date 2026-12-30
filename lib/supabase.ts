import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

/**
 * Public, read-only client. Safe to use in server components to read
 * `projects` / `experience`. Relies on Row Level Security policies
 * (see supabase/schema.sql) to only expose what's meant to be public.
 * Returns null if Supabase hasn't been configured yet, so the rest of
 * the app can fall back to the seed content in lib/content.ts.
 */
export function getPublicSupabase(): SupabaseClient | null {
  if (!url || !anonKey) return null;
  return createClient(url, anonKey, { auth: { persistSession: false } });
}

/**
 * Privileged client for server-only code (API routes). Uses the service
 * role key, which bypasses Row Level Security -- never import this file
 * into a client component, and never expose SUPABASE_SERVICE_ROLE_KEY
 * with the NEXT_PUBLIC_ prefix.
 */
export function getAdminSupabase(): SupabaseClient | null {
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, { auth: { persistSession: false } });
}
