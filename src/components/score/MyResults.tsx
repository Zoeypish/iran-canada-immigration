"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { Results } from "@/components/eligibility/Results";
import { evaluate, fsw as fswScore, crs as crsScore, type Profile } from "@/lib/eligibility/engine";
import { cutoffs } from "@/lib/eligibility/data";
import { formatDate, type Locale } from "@/lib/i18n";
import { sl } from "@/lib/score/labels";
import { ANSWERS_KEY, calculatorLink, clearPending, decodePending, loadPending, type Pending } from "@/lib/score/pending";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { supabaseConfigured } from "@/lib/supabase/config";
import { Gate, num } from "./Gate";

type Member = { id: string; first_name: string; email: string; marketing_consent: boolean; contact_consent: boolean };
type Assessment = { id: string; kind: "quick" | "detailed"; profile: Profile; answers: unknown; crs: number | null; created_at: string };

const firstNameOf = (u: User) => {
  const m = u.user_metadata ?? {};
  const raw = (m.first_name || m.given_name || (typeof m.full_name === "string" ? m.full_name.split(" ")[0] : "") || m.name || u.email?.split("@")[0] || "-") as string;
  return raw.slice(0, 60) || "-";
};

/** Saves an assessment that was waiting for sign-in, creating the member row on first use. */
async function savePendingAssessment(user: User, p: Pending) {
  const sb = supabaseBrowser();
  const { data: existing } = await sb.from("members").select("id,marketing_consent,contact_consent").eq("id", user.id).maybeSingle();
  if (!existing) {
    const { error } = await sb.from("members").insert({
      id: user.id,
      first_name: p.meta.name?.trim() || firstNameOf(user),
      email: user.email ?? "",
      country: p.meta.country || null,
      locale: p.meta.locale,
      source: p.meta.source ?? null,
      marketing_consent: Boolean(p.meta.marketing),
      contact_consent: Boolean(p.meta.contact),
      consent_wording: p.meta.wording ?? null,
    });
    if (error) throw error;
  } else if ((p.meta.marketing && !existing.marketing_consent) || (p.meta.contact && !existing.contact_consent)) {
    // A new opt-in on a later sign-up is recorded; an unticked box never withdraws an earlier consent.
    await sb
      .from("members")
      .update({
        marketing_consent: existing.marketing_consent || Boolean(p.meta.marketing),
        contact_consent: existing.contact_consent || Boolean(p.meta.contact),
        consent_wording: p.meta.wording ?? null,
      })
      .eq("id", user.id);
  }
  const { error } = await sb.from("assessments").insert({
    member_id: user.id,
    kind: p.kind,
    profile: p.profile,
    answers: p.answers ?? null,
    crs: crsScore(p.profile).total,
    fsw: fswScore(p.profile).score,
    source: p.meta.source ?? null,
  });
  if (error) throw error;
}

export function MyResults({ l }: { l: Locale }) {
  const S = sl(l);
  const [state, setState] = useState<"loading" | "signedOut" | "ready" | "deleted" | "error">("loading");
  const [pending, setPending] = useState<Pending | null>(null);
  const [failed, setFailed] = useState(false);
  const [member, setMember] = useState<Member | null>(null);
  const [rows, setRows] = useState<Assessment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [confirm, setConfirm] = useState("");
  const started = useRef(false);

  const load = useCallback(async () => {
    const sb = supabaseBrowser();
    const q = new URLSearchParams(window.location.search);
    const p = (q.get("p") && decodePending(q.get("p")!)) || loadPending();
    setFailed(q.get("signin") === "failed");
    const { data: { user } } = await sb.auth.getUser();
    if (!user) {
      setPending(p);
      setState("signedOut");
      return;
    }
    try {
      if (p) {
        await savePendingAssessment(user, p);
        clearPending();
        window.history.replaceState(null, "", window.location.pathname);
      }
      const [{ data: m }, { data: a }] = await Promise.all([
        sb.from("members").select("id,first_name,email,marketing_consent,contact_consent").eq("id", user.id).maybeSingle<Member>(),
        sb.from("assessments").select("id,kind,profile,answers,crs,created_at").eq("member_id", user.id).order("created_at", { ascending: false }).limit(20).returns<Assessment[]>(),
      ]);
      setMember(m ?? null);
      setRows(a ?? []);
      setState("ready");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setState("error");
    }
  }, []);

  useEffect(() => {
    if (!supabaseConfigured) return setState("error");
    if (started.current) return;
    started.current = true;
    load();
  }, [load]);

  const latest = rows[0];
  const evaluation = useMemo(() => (latest ? evaluate(latest.profile, cutoffs) : null), [latest]);

  async function setConsent(kind: "marketing" | "contact", value: boolean) {
    if (!member) return;
    const sb = supabaseBrowser();
    const patch = kind === "marketing" ? { marketing_consent: value } : { contact_consent: value };
    const { error } = await sb
      .from("members")
      .update({ ...patch, consent_wording: { marketing: S.consentMarketing, contact: S.consentContact, page: window.location.pathname } })
      .eq("id", member.id);
    if (error) setError(error.message);
    else {
      setMember({ ...member, ...patch });
      setFlash(S.saved);
      setTimeout(() => setFlash(null), 2000);
    }
  }

  async function signOut() {
    await supabaseBrowser().auth.signOut();
    window.location.href = `/${l}/score/`;
  }

  async function deleteAccount() {
    const sb = supabaseBrowser();
    const { error } = await sb.rpc("delete_my_account");
    if (error) {
      setError(error.message);
      return;
    }
    await sb.auth.signOut();
    try {
      localStorage.removeItem(ANSWERS_KEY);
    } catch {}
    clearPending();
    setState("deleted");
  }

  if (state === "loading") return <p className="text-muted">{S.signedInSaving}</p>;
  if (state === "deleted") return <p className="rounded-xl bg-accent-soft p-4">{S.deleted}</p>;
  if (state === "error") return <p className="rounded-xl bg-warn-soft p-4 text-warn">{supabaseConfigured ? error : S.notConfigured}</p>;
  if (state === "signedOut") {
    return pending ? (
      <div className="mx-auto w-full max-w-xl">
        <Gate l={l} base={pending} signinFailed={failed} />
      </div>
    ) : (
      <div className="grid gap-3 rounded-xl border border-border bg-surface p-5">
        <p>{S.signInToSee}</p>
        <Link href={`/${l}/score/`} className="w-fit rounded-xl bg-navy px-5 py-3 font-bold text-on-navy">{S.takeQuick}</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      {latest && evaluation ? (
        <>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <p className="text-lg">{S.hello(member?.first_name ?? "")}</p>
            <p className="text-xs text-muted">{S.rescored}</p>
          </div>
          <Results e={evaluation} p={latest.profile} l={l} />
          <div className="flex flex-wrap gap-3">
            <Link href={`/${l}/score/`} className="rounded-xl border border-border bg-surface px-4 py-2.5 font-semibold">{S.editQuick}</Link>
            <a href={calculatorLink(l, latest.profile)} className="rounded-xl border border-border bg-surface px-4 py-2.5 font-semibold">{S.openDetailed}</a>
          </div>
        </>
      ) : (
        <div className="grid gap-3 rounded-xl border border-border bg-surface p-5">
          <p>{S.noResults}</p>
          <Link href={`/${l}/score/`} className="w-fit rounded-xl bg-navy px-5 py-3 font-bold text-on-navy">{S.takeQuick}</Link>
        </div>
      )}

      {rows.length > 1 && (
        <section className="rounded-xl border border-border bg-surface p-5">
          <h2 className="mb-2 font-bold">{S.history}</h2>
          <ul className="grid gap-1 text-sm">
            {rows.slice(1).map((r) => (
              <li key={r.id} className="flex justify-between gap-3 border-t border-border py-1.5 first:border-0">
                <span>{formatDate(r.created_at, l)} · {r.kind === "quick" ? S.quickKind : S.detailedKind}</span>
                <span className="font-semibold tabular-nums">{r.crs != null ? num(r.crs, l) : "—"}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {member && (
        <section className="grid gap-3 rounded-xl border border-border bg-surface p-5">
          <h2 className="font-bold">{S.account}</h2>
          <p className="text-sm text-muted" dir="ltr">{member.email}</p>
          <h3 className="font-semibold">{S.emailPrefs}</h3>
          <label className="flex items-start gap-2 text-sm leading-6">
            <input type="checkbox" className="mt-1 size-4 shrink-0" checked={member.marketing_consent} onChange={(x) => setConsent("marketing", x.target.checked)} />
            {S.consentMarketing}
          </label>
          <label className="flex items-start gap-2 text-sm leading-6">
            <input type="checkbox" className="mt-1 size-4 shrink-0" checked={member.contact_consent} onChange={(x) => setConsent("contact", x.target.checked)} />
            {S.consentContact}
          </label>
          {flash && <p className="text-sm text-accent">{flash}</p>}
          {error && <p className="text-sm text-warn">{error}</p>}
          <div className="flex flex-wrap items-center gap-3 border-t border-border pt-3">
            <button type="button" onClick={signOut} className="rounded-lg border border-border px-3 py-1.5 text-sm">{S.signOut}</button>
          </div>
          <details className="text-sm">
            <summary className="cursor-pointer text-warn">{S.deleteAccount}</summary>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <input aria-label={S.deleteConfirm} placeholder={S.deleteConfirm} value={confirm} onChange={(x) => setConfirm(x.target.value)} dir="ltr" className="h-10 rounded-lg border border-border bg-background px-3" />
              <button type="button" disabled={confirm !== "DELETE"} onClick={deleteAccount} className="h-10 rounded-lg border border-warn px-3 text-warn disabled:opacity-40">{S.deleteAccount}</button>
            </div>
          </details>
        </section>
      )}
    </div>
  );
}
