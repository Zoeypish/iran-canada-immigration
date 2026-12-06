"use client";
// A finished assessment waiting to be saved to the person's account. It is kept in
// localStorage and also carried in the sign-in link (?p=…), so it survives a sign-in
// that finishes in another tab or browser.
import { useEffect, useState } from "react";
import type { Profile } from "@/lib/eligibility/engine";
import type { Locale } from "@/lib/i18n";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { supabaseConfigured } from "@/lib/supabase/config";
import type { QuickAnswers } from "./quick";

export type SignupMeta = {
  name?: string;
  country?: string;
  marketing?: boolean;
  contact?: boolean;
  /** Exact consent sentences shown, in the person's language. */
  wording?: { marketing: string; contact: string; page: string };
  locale: Locale;
  source?: string;
};

export type Pending = { kind: "quick" | "detailed"; profile: Profile; answers?: QuickAnswers; meta: SignupMeta };

const KEY = "flynorth-score-pending-v1";
export const ANSWERS_KEY = "flynorth-score-answers-v1";

export function encodePending(p: Pending) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(p)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function decodePending(s: string): Pending | null {
  try {
    const p = JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))))) as Pending;
    return p && p.profile && (p.kind === "quick" || p.kind === "detailed") && p.meta ? p : null;
  } catch {
    return null;
  }
}

export function savePending(p: Pending) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {}
}
export function loadPending(): Pending | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Pending) : null;
  } catch {
    return null;
  }
}
export function clearPending() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}

/** Where the sign-in link brings the person back to. */
export function resultsPath(l: Locale, p?: Pending) {
  return `/${l}/score/my-results/${p ? `?p=${encodePending(p)}` : ""}`;
}
export function authRedirect(next: string) {
  return `${window.location.origin}/auth/confirm?next=${encodeURIComponent(next)}`;
}

/**
 * Whether full results may be shown: true when signed in, or when accounts are not set up
 * on this deployment (then the site stays fully usable without them). null while checking.
 */
export function useUnlocked(): boolean | null {
  const [state, setState] = useState<boolean | null>(supabaseConfigured ? null : true);
  useEffect(() => {
    if (!supabaseConfigured) return;
    const sb = supabaseBrowser();
    sb.auth.getSession().then(({ data }) => setState(Boolean(data.session)));
    const { data } = sb.auth.onAuthStateChange((_e, session) => setState(Boolean(session)));
    return () => data.subscription.unsubscribe();
  }, []);
  return state;
}

export const googleEnabled = process.env.NEXT_PUBLIC_AUTH_GOOGLE === "on";

const b64 = (o: unknown) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

/** Opens the detailed calculator prefilled with a saved profile (same #a= format it shares). */
export function calculatorLink(l: Locale, profile: Profile) {
  return `/${l}/eligibility/#a=${b64({ p: profile, eng: { test: "clb", raw: profile.eng }, fre: { test: "clb", raw: profile.fre } })}`;
}
