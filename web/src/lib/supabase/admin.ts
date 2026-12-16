import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "@/lib/env";

/**
 * Service-role Supabase client. It bypasses RLS, so use it only for trusted
 * server jobs (e.g. the report cron), never with user-supplied filters.
 * SUPABASE_SERVICE_ROLE_KEY lives only in Vercel environment variables.
 */
export function createAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !key) {
    throw new Error("Supabase service role is not configured");
  }
  return createClient(supabaseUrl, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
