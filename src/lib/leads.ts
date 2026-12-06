import type { SupabaseClient } from "@supabase/supabase-js";

export type Lead = {
  id: string;
  first_name: string;
  email: string;
  country: string | null;
  locale: string;
  source: string | null;
  marketing_consent: boolean;
  marketing_consent_at: string | null;
  contact_consent: boolean;
  contact_consent_at: string | null;
  lead_status: string;
  admin_note: string | null;
  created_at: string;
  assessments: { crs: number | null; kind: string; created_at: string }[];
};

export type LeadFilters = { consent?: string; min?: string; max?: string; country?: string; source?: string; status?: string };

/** Members with their latest score, newest first, filtered as on the admin Leads page. */
export async function fetchLeads(sb: SupabaseClient, f: LeadFilters, limit = 500) {
  let q = sb
    .from("members")
    .select("id,first_name,email,country,locale,source,marketing_consent,marketing_consent_at,contact_consent,contact_consent_at,lead_status,admin_note,created_at,assessments(crs,kind,created_at)")
    .order("created_at", { ascending: false })
    .order("created_at", { referencedTable: "assessments", ascending: false })
    .limit(limit);
  if (f.consent === "contact") q = q.eq("contact_consent", true);
  if (f.consent === "marketing") q = q.eq("marketing_consent", true);
  if (f.country) q = q.eq("country", f.country);
  if (f.status) q = q.eq("lead_status", f.status);
  if (f.source) q = q.ilike("source", `%${f.source.replace(/[%_]/g, "")}%`);
  const { data, error } = await q.returns<Lead[]>();
  const min = Number(f.min) || 0;
  const max = Number(f.max) || 1200;
  const rows = (data ?? []).filter((x) => {
    const s = x.assessments[0]?.crs;
    if (!f.min && !f.max) return true;
    return s != null && s >= min && s <= max;
  });
  return { rows, error };
}
