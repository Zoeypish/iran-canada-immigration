"use server";
import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase/server";

const str = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);

async function adminClient() {
  const supabase = await supabaseServer();
  if (!supabase) return null;
  const { data: isAdmin } = await supabase.rpc("is_admin");
  return isAdmin ? supabase : null;
}

export async function reviewProfile(form: FormData) {
  const supabase = await adminClient();
  if (!supabase) return;
  const status = str(form, "status", 20);
  if (!["approved", "rejected", "suspended", "pending"].includes(status)) return;
  await supabase
    .from("profiles")
    .update({ status, admin_note: str(form, "note", 500) || null })
    .eq("id", str(form, "id", 64));
  revalidatePath("/[locale]/admin", "page");
  revalidatePath("/[locale]/professionals", "page");
}

export async function reviewCase(form: FormData) {
  const supabase = await adminClient();
  if (!supabase) return;
  const id = str(form, "id", 64);
  const status = str(form, "status", 20);
  if (status !== "verified" && status !== "rejected") return;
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
}
