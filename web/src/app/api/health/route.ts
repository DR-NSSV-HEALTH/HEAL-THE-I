import { connection } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";

// Liveness check. Reports only whether services are configured, never secrets or PHI.
export async function GET() {
  await connection();
  return Response.json({
    status: "ok",
    region: process.env.VERCEL_REGION ?? "local",
    supabaseConfigured: isSupabaseConfigured(),
    serviceRoleConfigured: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
  });
}
