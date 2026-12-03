"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { PROGRAMS } from "@/lib/i18n-pro";
import { supabaseServer } from "@/lib/supabase/server";

export type ActionState = { ok?: boolean; error?: string };

const str = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);

export async function saveProfile(_: ActionState, form: FormData): Promise<ActionState> {
  const supabase = await supabaseServer();
  if (!supabase) return { error: "not_configured" };
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "not_signed_in" };
  const kind = str(form, "kind", 20);
  if (kind !== "consultant" && kind !== "lawyer") return { error: "kind" };
  const row = {
    id: user.id,
    kind,
    full_name: str(form, "full_name", 120),
    licence_number: str(form, "licence_number", 40),
    regulator: str(form, "regulator", 80),
    firm: str(form, "firm", 120) || null,
    city: str(form, "city", 80) || null,
    province: str(form, "province", 2).toUpperCase() || null,
    languages: str(form, "languages", 200).split(/[,،]/).map((s) => s.trim()).filter(Boolean).slice(0, 10),
    phone: str(form, "phone", 40) || null,
    website: str(form, "website", 200) || null,
    bio: str(form, "bio", 1000) || null,
  };
  if (row.full_name.length < 2 || row.licence_number.length < 2 || row.regulator.length < 2) return { error: "required" };
  if (row.website && !/^https?:\/\//.test(row.website)) row.website = `https://${row.website}`;
  const { error } = await supabase.from("profiles").upsert(row);
  if (error) return { error: error.message };
  revalidatePath("/[locale]/pro/dashboard", "page");
  return { ok: true };
}

export async function createCase(input: {
  program: string;
  decision: string;
  decisionMonth: string;
  evidencePath: string;
  consent: boolean;
  redaction: boolean;
}): Promise<ActionState> {
  const supabase = await supabaseServer();
  if (!supabase) return { error: "not_configured" };
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "not_signed_in" };
  if (!(PROGRAMS as readonly string[]).includes(input.program)) return { error: "program" };
  if (input.decision !== "approved" && input.decision !== "refused") return { error: "decision" };
  if (!/^\d{4}-\d{2}$/.test(input.decisionMonth)) return { error: "month" };
  if (!input.consent || !input.redaction) return { error: "confirm" };
  if (!input.evidencePath.startsWith(`${user.id}/`)) return { error: "evidence" };
  const { error } = await supabase.from("cases").insert({
    professional_id: user.id,
    program: input.program,
    decision: input.decision,
    decision_month: `${input.decisionMonth}-01`,
    evidence_path: input.evidencePath,
    consent_confirmed: true,
    redaction_confirmed: true,
  });
  if (error) {
    await supabase.storage.from("evidence").remove([input.evidencePath]);
    return { error: error.message };
  }
  revalidatePath("/[locale]/pro/dashboard", "page");
  return { ok: true };
}

export async function withdrawCase(form: FormData) {
  const supabase = await supabaseServer();
  if (!supabase) return;
  const id = str(form, "id", 64);
  const { data } = await supabase.from("cases").select("evidence_path,status").eq("id", id).single();
  if (data?.status !== "pending") return;
  if (data.evidence_path) await supabase.storage.from("evidence").remove([data.evidence_path]);
  await supabase.from("cases").delete().eq("id", id);
  revalidatePath("/[locale]/pro/dashboard", "page");
}

export async function signOut(form: FormData) {
  const supabase = await supabaseServer();
  await supabase?.auth.signOut();
  const locale = str(form, "locale", 2) === "en" ? "en" : "fa";
  redirect(`/${locale}/pro/login/`);
}
