import Link from "next/link";
import { redirect } from "next/navigation";
import { Notice, PageTitle } from "@/components/ui";
import { formatDate, type Locale } from "@/lib/i18n";
import { fetchLeads, type LeadFilters } from "@/lib/leads";
import { sl } from "@/lib/score/labels";
import { privatePage } from "@/lib/seo";
import { supabaseServer } from "@/lib/supabase/server";
import { updateLead } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = privatePage;

const C = {
  fa: {
    title: "سرنخ‌ها (ثبت‌نام‌های ارزیابی امتیاز)", back: "بازگشت به مدیریت", filter: "فیلتر", all: "همه", consent: "رضایت",
    contactOk: "تماس مشاور", marketingOk: "ایمیل خبری", min: "حداقل امتیاز", max: "حداکثر امتیاز", country: "کشور", source: "صفحه ثبت‌نام",
    status: "وضعیت", statuses: { new: "جدید", contacted: "تماس گرفته شد", closed: "بسته" } as Record<string, string>,
    csvContact: "خروجی CSV (رضایت تماس)", csvMarketing: "خروجی CSV (رضایت ایمیل)", save: "ذخیره", note: "یادداشت",
    count: (n: number) => `${n} نفر`, none: "هنوز کسی ثبت‌نام نکرده است.", score: "امتیاز", signed: "ثبت‌نام", notAdmin: "فقط مدیر سایت",
    tip: "فقط با کسانی که رضایت تماس داده‌اند تماس بگیرید. ایمیل خبری فقط به کسانی که رضایت ایمیل داده‌اند.",
  },
  en: {
    title: "Leads (score check sign-ups)", back: "Back to admin", filter: "Filter", all: "All", consent: "Consent",
    contactOk: "Consultant contact", marketingOk: "News emails", min: "Min score", max: "Max score", country: "Country", source: "Sign-up page",
    status: "Status", statuses: { new: "New", contacted: "Contacted", closed: "Closed" } as Record<string, string>,
    csvContact: "CSV export (contact consent)", csvMarketing: "CSV export (email consent)", save: "Save", note: "Note",
    count: (n: number) => `${n} people`, none: "Nobody has signed up yet.", score: "Score", signed: "Signed up", notAdmin: "Site admin only",
    tip: "Only contact people who agreed to be contacted. Send news emails only to people who agreed to emails.",
  },
};

const field = "rounded-md border border-border bg-background px-2 py-1 text-sm";

export default async function Leads({ params, searchParams }: { params: Promise<{ locale: Locale }>; searchParams: Promise<LeadFilters & { error?: string }> }) {
  const { locale: l } = await params;
  const sp = await searchParams;
  const c = C[l];
  const S = sl(l);
  const supabase = await supabaseServer();
  if (!supabase) return <Notice>{S.notConfigured}</Notice>;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/${l}/pro/login/`);
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) return <Notice tone="warn">{c.notAdmin}</Notice>;
  const f: LeadFilters = { consent: sp.consent, min: sp.min, max: sp.max, country: sp.country, source: sp.source, status: sp.status };
  const { rows, error } = await fetchLeads(supabase, f);
  const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v) as [string, string][]).toString();
  const n = (x: number) => x.toLocaleString(l === "fa" ? "fa-IR" : "en-CA");

  return (
    <div className="space-y-6">
      <PageTitle title={c.title} />
      <Link href={`/${l}/admin/`} className="text-sm text-link underline">{c.back}</Link>
      {(sp.error || error) && <Notice tone="warn">{sp.error ?? error?.message}</Notice>}
      <p className="text-sm text-muted">{c.tip}</p>
      <form className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-surface p-4 text-sm">
        <label className="grid gap-1">{c.consent}
          <select name="consent" defaultValue={f.consent ?? ""} className={field}>
            <option value="">{c.all}</option>
            <option value="contact">{c.contactOk}</option>
            <option value="marketing">{c.marketingOk}</option>
          </select>
        </label>
        <label className="grid gap-1">{c.min}<input name="min" type="number" defaultValue={f.min} className={`${field} w-24`} /></label>
        <label className="grid gap-1">{c.max}<input name="max" type="number" defaultValue={f.max} className={`${field} w-24`} /></label>
        <label className="grid gap-1">{c.country}
          <select name="country" defaultValue={f.country ?? ""} className={field}>
            <option value="">{c.all}</option>
            {Object.entries(S.countries).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label className="grid gap-1">{c.source}<input name="source" defaultValue={f.source} className={`${field} w-40`} dir="ltr" /></label>
        <label className="grid gap-1">{c.status}
          <select name="status" defaultValue={f.status ?? ""} className={field}>
            <option value="">{c.all}</option>
            {Object.entries(c.statuses).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <button className="rounded-md bg-navy px-3 py-1.5 font-semibold text-on-navy">{c.filter}</button>
      </form>
      <div className="flex flex-wrap gap-3 text-sm">
        <a href={`/${l}/admin/leads/csv/?${new URLSearchParams({ ...Object.fromEntries(new URLSearchParams(qs)), consent: "contact" })}`} className="rounded-md border border-border px-3 py-1.5">{c.csvContact}</a>
        <a href={`/${l}/admin/leads/csv/?${new URLSearchParams({ ...Object.fromEntries(new URLSearchParams(qs)), consent: "marketing" })}`} className="rounded-md border border-border px-3 py-1.5">{c.csvMarketing}</a>
        <span className="self-center text-muted">{c.count(rows.length)}</span>
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-muted">{c.none}</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((x) => (
            <li key={x.id} className="rounded-xl border border-border bg-surface p-4 text-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <div className="font-semibold">{x.first_name} · <span dir="ltr">{x.email}</span></div>
                  <div className="text-muted">
                    {x.country ? S.countries[x.country] ?? x.country : "—"} · {x.locale} · <span dir="ltr">{x.source ?? "—"}</span> · {c.signed} {formatDate(x.created_at, l)}
                  </div>
                  <div className="mt-1 flex flex-wrap gap-2 text-xs">
                    {x.contact_consent && <span className="rounded-full bg-accent-soft px-2 py-0.5 text-accent">{c.contactOk}</span>}
                    {x.marketing_consent && <span className="rounded-full bg-accent-soft px-2 py-0.5 text-accent">{c.marketingOk}</span>}
                  </div>
                </div>
                <div className="text-end">
                  <div className="text-xs text-muted">{c.score}</div>
                  <div className="text-2xl font-bold tabular-nums">{x.assessments[0]?.crs != null ? n(x.assessments[0].crs) : "—"}</div>
                </div>
              </div>
              <form action={updateLead.bind(null, l)} className="mt-3 flex flex-wrap items-center gap-2">
                <input type="hidden" name="id" value={x.id} />
                <input type="hidden" name="qs" value={qs} />
                <select name="status" defaultValue={x.lead_status} className={field}>
                  {Object.entries(c.statuses).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <input name="note" placeholder={c.note} defaultValue={x.admin_note ?? ""} className={`${field} min-w-0 flex-1`} />
                <button className="rounded-md border border-accent px-3 py-1 text-accent">{c.save}</button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
