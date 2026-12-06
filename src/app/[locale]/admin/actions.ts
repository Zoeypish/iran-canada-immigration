"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";

const str = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);

async function adminClient() {
  const supabase = await supabaseServer();
  if (!supabase) return null;
  const { data: isAdmin } = await supabase.rpc("is_admin");
  return isAdmin ? supabase : null;
}

// The status comes from .bind() on each button's formAction, not from the clicked
// button's name/value: React does not send the submitter's value with server actions.
const back = (locale: string, error?: string) =>
  redirect(`/${locale === "en" ? "en" : "fa"}/admin/${error ? `?error=${encodeURIComponent(error.slice(0, 200))}` : ""}`);

export async function reviewProfile(locale: string, status: string, form: FormData) {
  const supabase = await adminClient();
  if (!supabase) return back(locale, "not admin");
  if (!["approved", "rejected", "suspended", "pending"].includes(status)) return back(locale, "bad status");
  const { error } = await supabase
    .from("profiles")
    .update({ status, admin_note: str(form, "note", 500) || null })
    .eq("id", str(form, "id", 64));
  revalidatePath("/[locale]/admin", "page");
  revalidatePath("/[locale]/professionals", "page");
  back(locale, error?.message);
}

export async function reviewCase(locale: string, status: string, form: FormData) {
  const supabase = await adminClient();
  if (!supabase) return back(locale, "not admin");
  const id = str(form, "id", 64);
  if (status !== "verified" && status !== "rejected") return back(locale, "bad status");
  const { data: row } = await supabase.from("cases").select("evidence_path").eq("id", id).single();
  const { error } = await supabase
    .from("cases")
    .update({ status, reviewer_note: str(form, "note", 500) || null })
    .eq("id", id);
  // Evidence is deleted as soon as the case is reviewed (owner's decision, Dec 2026).
  if (!error && row?.evidence_path) {
    const removed = await supabase.storage.from("evidence").remove([row.evidence_path]);
    if (!removed.error) {
      await supabase.from("cases").update({ evidence_path: null, evidence_deleted_at: new Date().toISOString() }).eq("id", id);
    }
  }
  revalidatePath("/[locale]/admin", "page");
  revalidatePath("/[locale]/professionals", "page");
  back(locale, error?.message);
}

export async function updateLead(locale: string, form: FormData) {
  const supabase = await adminClient();
  const to = `/${locale === "en" ? "en" : "fa"}/admin/leads/`;
  if (!supabase) redirect(`${to}?error=not%20admin`);
  const status = str(form, "status", 20);
  if (!["new", "contacted", "closed"].includes(status)) redirect(`${to}?error=bad%20status`);
  const { error } = await supabase!
    .from("members")
    .update({ lead_status: status, admin_note: str(form, "note", 1000) || null })
    .eq("id", str(form, "id", 64));
  revalidatePath("/[locale]/admin/leads", "page");
  redirect(`${to}${error ? `?error=${encodeURIComponent(error.message.slice(0, 200))}` : ""}${str(form, "qs", 300) && !error ? `?${str(form, "qs", 300)}` : ""}`);
}
