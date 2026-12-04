"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Locale } from "@/lib/i18n";
import { pro } from "@/lib/i18n-pro";
import { supabaseBrowser } from "@/lib/supabase/browser";

const input = "w-full rounded-lg border border-border bg-surface px-3 py-2";

export function AuthForm({ locale, initialError, initialMessage }: { locale: Locale; initialError?: string; initialMessage?: string }) {
  const p = pro(locale);
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(initialMessage ?? null);
  const [error, setError] = useState<string | null>(initialError ?? null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    const supabase = supabaseBrowser();
    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/confirm?next=/${locale}/pro/dashboard/` },
      });
      if (error) setError(error.message);
      else setMessage(p.checkEmail);
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message);
      else {
        router.push(`/${locale}/pro/dashboard/`);
        router.refresh();
      }
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="max-w-md space-y-4 rounded-xl border border-border bg-surface p-6">
      <h1 className="text-xl font-bold">{mode === "login" ? p.loginTitle : p.signupTitle}</h1>
      <label className="block space-y-1 text-sm">
        <span>{p.email}</span>
        <input type="email" required dir="ltr" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
      </label>
      <label className="block space-y-1 text-sm">
        <span>{p.password}</span>
        <input
          type="password"
          required
          minLength={8}
          dir="ltr"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={input}
        />
      </label>
      {error && <p className="text-sm text-warn">{error}</p>}
      {message && <p className="rounded-lg bg-accent-soft p-3 text-sm">{message}</p>}
      <button disabled={busy} className="w-full rounded-lg bg-accent px-4 py-2 font-medium text-background disabled:opacity-60">
        {mode === "login" ? p.login : p.signup}
      </button>
      <button type="button" onClick={() => setMode(mode === "login" ? "signup" : "login")} className="text-sm text-accent underline">
        {mode === "login" ? p.noAccount : p.haveAccount}
      </button>
    </form>
  );
}
