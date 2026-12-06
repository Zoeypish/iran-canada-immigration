import { NextResponse, type NextRequest } from "next/server";
import { fetchLeads } from "@/lib/leads";
import { supabaseServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const cell = (v: unknown) => {
  const s = v == null ? "" : String(v);
  // Quote every cell and neutralise spreadsheet formulas.
  return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

// CSV of leads who gave the chosen consent (contact or marketing) only, for the admin.
export async function GET(request: NextRequest) {
  const supabase = await supabaseServer();
  if (!supabase) return new NextResponse("Not configured", { status: 503 });
  const { data: { user } } = await supabase.auth.getUser();
  const { data: isAdmin } = user ? await supabase.rpc("is_admin") : { data: false };
  if (!isAdmin) return new NextResponse("Admin only", { status: 403 });
  const sp = request.nextUrl.searchParams;
  const consent = sp.get("consent") === "marketing" ? "marketing" : "contact";
  const { rows, error } = await fetchLeads(
    supabase,
    { consent, min: sp.get("min") ?? undefined, max: sp.get("max") ?? undefined, country: sp.get("country") ?? undefined, source: sp.get("source") ?? undefined, status: sp.get("status") ?? undefined },
    5000,
  );
  if (error) return new NextResponse(error.message, { status: 500 });
  const head = ["first_name", "email", "country", "language", "latest_crs", "signed_up", "source", "consent", "consent_given_at", "status", "note"];
  const lines = rows.map((x) =>
    [
      x.first_name,
      x.email,
      x.country,
      x.locale,
      x.assessments[0]?.crs,
      x.created_at,
      x.source,
      consent,
      consent === "marketing" ? x.marketing_consent_at : x.contact_consent_at,
      x.lead_status,
      x.admin_note,
    ].map(cell).join(","),
  );
  const body = "﻿" + [head.join(","), ...lines].join("\r\n");
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="flynorth-leads-${consent}-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
