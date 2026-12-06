"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { evaluate } from "@/lib/eligibility/engine";
import { cutoffs } from "@/lib/eligibility/data";
import type { Locale } from "@/lib/i18n";
import { sl } from "@/lib/score/labels";
import { authRedirect, googleEnabled, resultsPath, savePending, type Pending } from "@/lib/score/pending";
import { fittingPrograms, scoreRange } from "@/lib/score/quick";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { supabaseConfigured } from "@/lib/supabase/config";

const input = "h-12 w-full min-w-0 rounded-xl border border-border bg-background px-3 text-base text-foreground focus:outline-2 focus:outline-accent";

export const num = (n: number, l: Locale) => n.toLocaleString(l === "fa" ? "fa-IR" : "en-CA");

/** Score range plus the free sign-up card ("soft gate"). */
export function Gate({ l, base, title, signinFailed = false }: { l: Locale; base: Omit<Pending, "meta"> & { meta?: Partial<Pending["meta"]> }; title?: string; signinFailed?: boolean }) {
  const S = sl(l);
  const router = useRouter();
  const e = evaluate(base.profile, cutoffs);
  const [lo, hi] = scoreRange(e.crs.total);
  const fit = fittingPrograms(e);
  const [name, setName] = useState(base.meta?.name ?? "");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState(base.meta?.country ?? "");
  const [marketing, setMarketing] = useState(false);
  const [contact, setContact] = useState(false);
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(signinFailed ? S.signinFailed : null);

  const pending = (): Pending => ({
    kind: base.kind,
    profile: base.profile,
    answers: base.answers,
    meta: {
      name: name.trim().slice(0, 60),
      country,
      marketing,
      contact,
      wording: { marketing: S.consentMarketing, contact: S.consentContact, page: window.location.pathname },
      locale: l,
      source: base.meta?.source ?? window.location.pathname,
    },
  });

  async function google() {
    setError(null);
    const p = pending();
    savePending(p);
    const { error } = await supabaseBrowser().auth.signInWithOAuth({ provider: "google", options: { redirectTo: authRedirect(resultsPath(l, p)) } });
    if (error) setError(error.message);
  }

  async function sendCode(ev: React.FormEvent) {
    ev.preventDefault();
    setBusy(true);
    setError(null);
    const p = pending();
    savePending(p);
    const { error } = await supabaseBrowser().auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: true, emailRedirectTo: authRedirect(resultsPath(l, p)), data: { first_name: p.meta.name } },
    });
    setBusy(false);
    if (error) setError(error.message);
    else setSent(true);
  }

  async function verify(ev: React.FormEvent) {
    ev.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await supabaseBrowser().auth.verifyOtp({ email: email.trim(), token: code.trim(), type: "email" });
    setBusy(false);
    if (error) setError(error.message);
    else router.push(resultsPath(l));
  }

  return (
    <div className="grid gap-4">
      <section className="rounded-2xl border border-border bg-surface p-5 text-center">
        <div className="text-sm text-muted">{S.rangeIntro}</div>
        <div className="my-1 text-4xl font-extrabold text-accent tabular-nums">
          {num(lo, l)} {S.and} {num(hi, l)}
        </div>
        <div className="text-sm text-muted">{S.programsFit(fit)}</div>
      </section>
      <section className="grid gap-3 rounded-2xl border border-border bg-surface p-5">
        <h2 className="text-xl font-bold">{title ?? S.gateTitle}</h2>
        <p className="text-sm leading-7 text-muted">{S.gateText}</p>
        {!supabaseConfigured ? (
          <p className="text-sm text-warn">{S.notConfigured}</p>
        ) : sent ? (
          <form onSubmit={verify} className="grid gap-3">
            <p className="rounded-xl bg-accent-soft p-3 text-sm leading-7">{S.codeSent(email)}</p>
            <label className="grid gap-1 text-sm">
              {S.code}
              <input className={`${input} text-center text-xl tracking-[0.4em]`} dir="ltr" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(x) => setCode(x.target.value.replace(/\D/g, ""))} />
            </label>
            {error && <p className="text-sm text-warn">{error}</p>}
            <button disabled={busy} className="h-12 rounded-xl bg-navy font-bold text-on-navy disabled:opacity-60">{S.verify}</button>
            <button type="button" onClick={() => setSent(false)} className="text-sm text-link underline">{S.changeEmail}</button>
          </form>
        ) : (
          <form onSubmit={sendCode} className="grid gap-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-sm">
                {S.firstName}
                <input className={input} required maxLength={60} autoComplete="given-name" value={name} onChange={(x) => setName(x.target.value)} />
              </label>
              <label className="grid gap-1 text-sm">
                {S.country}
                <select className={input} value={country} onChange={(x) => setCountry(x.target.value)}>
                  <option value="">{S.countryPick}</option>
                  {Object.entries(S.countries).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </label>
            </div>
            <fieldset className="grid gap-2 text-sm leading-6">
              <label className="flex items-start gap-2">
                <input type="checkbox" className="mt-1 size-4 shrink-0" checked={marketing} onChange={(x) => setMarketing(x.target.checked)} />
                {S.consentMarketing}
              </label>
              <label className="flex items-start gap-2">
                <input type="checkbox" className="mt-1 size-4 shrink-0" checked={contact} onChange={(x) => setContact(x.target.checked)} />
                {S.consentContact}
              </label>
            </fieldset>
            {googleEnabled && (
              <>
                <button type="button" onClick={google} className="flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-background font-semibold">
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" /><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" /></svg>
                  {S.google}
                </button>
                <div className="text-center text-xs text-muted">{S.orEmail}</div>
              </>
            )}
            <label className="grid gap-1 text-sm">
              {S.email}
              <input className={input} type="email" required dir="ltr" autoComplete="email" value={email} onChange={(x) => setEmail(x.target.value)} />
            </label>
            {error && <p className="text-sm text-warn">{error}</p>}
            <button disabled={busy} className="h-12 rounded-xl bg-navy font-bold text-on-navy disabled:opacity-60">{busy ? S.sending : S.sendCode}</button>
          </form>
        )}
        <p className="text-center text-xs text-muted">
          {S.privacyLine}{" "}
          <Link href={`/${l}/privacy/`} className="underline">{S.privacy}</Link>
        </p>
      </section>
    </div>
  );
}
