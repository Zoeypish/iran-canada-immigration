import { NextResponse } from "next/server";
import { supabasePublic } from "@/lib/supabase/server";

// Called by .github/workflows/keep-supabase-awake.yml. Supabase pauses free projects that get
// too little database activity in a week, so this reads the three public views and reports
// whether the database answered. It returns no data.
export const dynamic = "force-dynamic";

const VIEWS = ["public_professionals", "public_professional_programs", "public_verified_cases"];

export async function GET() {
  const supabase = supabasePublic();
  const reply = (status: number, database: string) =>
    NextResponse.json({ database }, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
  if (!supabase) return reply(503, "not configured");
  const results = await Promise.all(
    VIEWS.map((view) => supabase.from(view).select("*").limit(1).abortSignal(AbortSignal.timeout(8000))),
  );
  const failed = results.find((r) => r.error);
  if (failed) {
    console.error("keep-alive query failed", failed.error);
    return reply(503, "unavailable");
  }
  return reply(200, "ok");
}
