"use client";
import { useActionState } from "react";
import { saveProfile, type ActionState } from "@/app/[locale]/pro/actions";
import type { Locale } from "@/lib/i18n";
import { pro } from "@/lib/i18n-pro";

export type ProfileRow = {
  kind: string;
  full_name: string;
  licence_number: string;
  regulator: string;
  firm: string | null;
  city: string | null;
  province: string | null;
  languages: string[];
  phone: string | null;
  website: string | null;
  bio: string | null;
  status: string;
};

const input = "w-full rounded-lg border border-border bg-surface px-3 py-2";

export function ProfileForm({ locale, profile }: { locale: Locale; profile: ProfileRow | null }) {
  const p = pro(locale);
  const [state, action, pending] = useActionState<ActionState, FormData>(saveProfile, {});
  const field = (name: keyof ProfileRow, label: string, opts: { required?: boolean; ltr?: boolean; type?: string } = {}) => (
    <label className="block space-y-1 text-sm">
      <span>
        {label}
        {opts.required && " *"}
      </span>
      <input
        name={name}
        type={opts.type ?? "text"}
        required={opts.required}
        dir={opts.ltr ? "ltr" : undefined}
        defaultValue={(Array.isArray(profile?.[name]) ? (profile?.[name] as string[]).join(", ") : (profile?.[name] as string)) ?? ""}
        className={input}
      />
    </label>
  );
  return (
    <form action={action} className="space-y-4 rounded-xl border border-border bg-surface p-5">
      <h2 className="font-semibold">{p.profileTitle}</h2>
      <fieldset className="flex flex-wrap gap-4 text-sm">
        <legend className="mb-1">{p.kind} *</legend>
        {(["consultant", "lawyer"] as const).map((k) => (
          <label key={k} className="flex items-center gap-2">
            <input type="radio" name="kind" value={k} required defaultChecked={(profile?.kind ?? "consultant") === k} />
            {k === "consultant" ? p.consultant : p.lawyer}
          </label>
        ))}
      </fieldset>
      <div className="grid gap-4 md:grid-cols-2">
        {field("full_name", p.fullName, { required: true })}
        {field("licence_number", p.licence, { required: true, ltr: true })}
        {field("regulator", p.regulator, { required: true })}
        {field("firm", p.firm)}
        {field("city", p.city)}
        {field("province", p.province, { ltr: true })}
        {field("languages", p.languages)}
        {field("phone", p.phone, { ltr: true, type: "tel" })}
        {field("website", p.website, { ltr: true })}
      </div>
      <label className="block space-y-1 text-sm">
        <span>{p.bio}</span>
        <textarea name="bio" rows={3} maxLength={1000} defaultValue={profile?.bio ?? ""} className={input} />
      </label>
      {profile?.status === "approved" && <p className="text-xs text-muted">{p.identityChangeNote}</p>}
      {state.error && <p className="text-sm text-warn">{state.error}</p>}
      {state.ok && <p className="text-sm text-accent">{p.saved}</p>}
      <button disabled={pending} className="rounded-lg bg-accent px-4 py-2 font-medium text-background disabled:opacity-60">
        {p.save}
      </button>
    </form>
  );
}
