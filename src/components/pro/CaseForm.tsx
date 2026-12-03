"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createCase } from "@/app/[locale]/pro/actions";
import type { Locale } from "@/lib/i18n";
import { PROGRAMS, pro } from "@/lib/i18n-pro";
import { supabaseBrowser } from "@/lib/supabase/browser";

const input = "w-full rounded-lg border border-border bg-surface px-3 py-2";
const TYPES: Record<string, string> = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png" };

export function CaseForm({ locale, userId }: { locale: Locale; userId: string }) {
  const p = pro(locale);
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const file = data.get("evidence") as File | null;
    setError(null);
    setDone(false);
    if (!file || !TYPES[file.type]) return setError(locale === "fa" ? "فقط PDF، JPG یا PNG." : "PDF, JPG or PNG only.");
    if (file.size > 10 * 1024 * 1024) return setError(locale === "fa" ? "حداکثر ۱۰ مگابایت." : "Up to 10 MB.");
    setBusy(true);
    // Upload straight to private storage under the user's own folder, then record the case.
    const path = `${userId}/${crypto.randomUUID()}.${TYPES[file.type]}`;
    const supabase = supabaseBrowser();
    const up = await supabase.storage.from("evidence").upload(path, file, { contentType: file.type, upsert: false });
    if (up.error) {
      setBusy(false);
      return setError(up.error.message);
    }
    const res = await createCase({
      program: String(data.get("program")),
      decision: String(data.get("decision")),
      decisionMonth: String(data.get("decision_month")),
      evidencePath: path,
      consent: data.get("consent") === "on",
      redaction: data.get("redaction") === "on",
    });
    setBusy(false);
    if (res.error) return setError(res.error);
    form.reset();
    setDone(true);
    router.refresh();
  }

  const thisMonth = new Date().toISOString().slice(0, 7);
  return (
    <form onSubmit={submit} className="space-y-4 rounded-xl border border-border bg-surface p-5">
      <h2 className="font-semibold">{p.addCase}</h2>
      <div className="grid gap-4 md:grid-cols-3">
        <label className="block space-y-1 text-sm">
          <span>{p.program}</span>
          <select name="program" required className={input}>
            {PROGRAMS.map((k) => (
              <option key={k} value={k}>
                {p.programs[k]}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1 text-sm">
          <span>{p.decision}</span>
          <select name="decision" required className={input}>
            <option value="approved">{p.approved}</option>
            <option value="refused">{p.refused}</option>
          </select>
        </label>
        <label className="block space-y-1 text-sm">
          <span>{p.decisionMonth}</span>
          <input type="month" name="decision_month" required min="2015-01" max={thisMonth} dir="ltr" className={input} />
        </label>
      </div>
      <label className="block space-y-1 text-sm">
        <span>{p.evidence}</span>
        <input type="file" name="evidence" required accept="application/pdf,image/jpeg,image/png" className={input} />
      </label>
      <p className="rounded-lg bg-warn-soft p-3 text-sm leading-7">{p.redactionHelp}</p>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="consent" required className="mt-1.5" />
        <span>{p.consent}</span>
      </label>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="redaction" required className="mt-1.5" />
        <span>{p.redaction}</span>
      </label>
      <p className="text-xs text-muted">{p.retentionNote}</p>
      {error && <p className="text-sm text-warn">{error}</p>}
      {done && <p className="text-sm text-accent">{p.submitted}</p>}
      <button disabled={busy} className="rounded-lg bg-accent px-4 py-2 font-medium text-background disabled:opacity-60">
        {busy ? p.submitting : p.submit}
      </button>
    </form>
  );
}
