import { NextResponse } from "next/server";
import { supabasePublic } from "@/lib/supabase/server";

// Called by .github/workflows/keep-supabase-awake.yml. Supabase pauses free projects that get
// too little database activity in a week, so this reads the three public views and reports
// whether the database answered. It returns no data, only an error code if a query fails.
export const dynamic = "force-dynamic";

const VIEWS = ["public_professionals", "public_professional_programs", "public_verified_cases"];

export async function GET() {
  const supabase = supabasePublic();
  const reply = (status: number, database: string, reason?: string) =>
    NextResponse.json({ database, reason }, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
  if (!supabase) return reply(503, "not configured");
  const results = await Promise.all(
    VIEWS.map((view) => supabase.from(view).select("*").limit(1).abortSignal(AbortSignal.timeout(8000))),
  );
  const failed = results.find((r) => r.error);
  if (failed) {
    console.error("keep-alive query failed", failed.error);
    // A PostgREST or Postgres error code, or no code when the request never reached the database.
    return reply(503, "unavailable", failed.error?.code || "no connection");
  }
  return reply(200, "ok");
}
