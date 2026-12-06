import { privatePage } from "@/lib/seo";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Notice, PageTitle } from "@/components/ui";
import { formatDate, formatMonth, type Locale } from "@/lib/i18n";
import { pro, type Program } from "@/lib/i18n-pro";
import { REGISTERS } from "@/lib/registers";
import { supabaseServer } from "@/lib/supabase/server";
import { reviewCase, reviewProfile } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = privatePage;

type Profile = {
  id: string;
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
  admin_note: string | null;
  created_at: string;
};
type Case = {
  id: string;
  professional_id: string;
  program: Program;
  decision: string;
  decision_month: string;
  evidence_path: string | null;
  submitted_at: string;
  profiles: { full_name: string; licence_number: string } | null;
};

const btn = "rounded-md border px-3 py-1 text-sm";

export default async function Admin({
  params,
  searchParams,
}: {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { locale: l } = await params;
  const { error: actionError } = await searchParams;
  const p = pro(l);
  const supabase = await supabaseServer();
  if (!supabase) return <Notice>{p.notConfigured}</Notice>;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/${l}/pro/login/`);
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) return <Notice tone="warn">{p.notAdmin}</Notice>;

  const [{ data: profiles }, { data: cases }] = await Promise.all([
    supabase.from("profiles").select("*").order("created_at", { ascending: false }).returns<Profile[]>(),
    supabase
      .from("cases")
      .select("id,professional_id,program,decision,decision_month,evidence_path,submitted_at,profiles(full_name,licence_number)")
      .eq("status", "pending")
      .order("submitted_at")
      .returns<Case[]>(),
  ]);
  const signed = new Map<string, string>();
  for (const c of cases ?? []) {
    if (!c.evidence_path) continue;
    const { data } = await supabase.storage.from("evidence").createSignedUrl(c.evidence_path, 600);
    if (data?.signedUrl) signed.set(c.id, data.signedUrl);
  }
  const pending = (profiles ?? []).filter((x) => x.status === "pending");
  const others = (profiles ?? []).filter((x) => x.status !== "pending");

  const ProfileCard = ({ x }: { x: Profile }) => (
    <li className="rounded-xl border border-border bg-surface p-4 text-sm">
      <div className="flex flex-wrap justify-between gap-2">
        <div>
          <div className="font-semibold">{x.full_name}</div>
          <div className="text-muted">
            {x.kind === "consultant" ? p.consultant : p.lawyer} · {x.regulator} · <span dir="ltr">{x.licence_number}</span>
          </div>
        </div>
        <span className="text-xs text-muted">
          {x.status} · {formatDate(x.created_at, l)}
        </span>
      </div>
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        <dt className="text-muted">{p.phone.split(" (")[0]}</dt>
        <dd dir="ltr" className="text-start">{x.phone || "—"}</dd>
        <dt className="text-muted">{p.firm}</dt>
        <dd>{x.firm || "—"}</dd>
        <dt className="text-muted">{p.city}</dt>
        <dd>{[x.city, x.province].filter(Boolean).join(", ") || "—"}</dd>
        <dt className="text-muted">{p.website}</dt>
        <dd dir="ltr" className="text-start">{x.website ? <a className="underline" href={x.website}>{x.website}</a> : "—"}</dd>
      </dl>
      {x.bio && <p className="mt-2 text-muted">{x.bio}</p>}
      <p className="mt-2 text-xs">
        {p.checkRegister}:{" "}
        {REGISTERS.map((r, i) => (
          <span key={r.url}>
            {i > 0 && " · "}
            <a className="underline" href={r.url} target="_blank" rel="noreferrer">
              {(l === "fa" ? r.name_fa : r.name_en).split(" (")[0]}
            </a>
          </span>
        ))}
      </p>
      <form className="mt-3 flex flex-wrap items-center gap-2">
        <input type="hidden" name="id" value={x.id} />
        <input name="note" placeholder={p.note} defaultValue={x.admin_note ?? ""} className="min-w-0 flex-1 rounded-md border border-border bg-background px-2 py-1" />
        <button formAction={reviewProfile.bind(null, l, "approved")} className={`${btn} border-accent text-accent`}>{p.approve}</button>
        <button formAction={reviewProfile.bind(null, l, "rejected")} className={`${btn} border-warn text-warn`}>{p.reject}</button>
        {x.status === "approved" && <button formAction={reviewProfile.bind(null, l, "suspended")} className={btn}>{p.suspend}</button>}
      </form>
    </li>
  );

  return (
    <div className="space-y-8">
      <PageTitle title={p.adminTitle} />
      <Link href={`/${l}/admin/leads/`} className="inline-block rounded-lg bg-navy px-4 py-2 font-semibold text-on-navy">
        {l === "fa" ? "سرنخ‌ها: ثبت‌نام‌های ارزیابی امتیاز" : "Leads: score check sign-ups"}
      </Link>
      {actionError && <Notice tone="warn">{actionError}</Notice>}
      <section>
        <h2 className="mb-3 text-lg font-semibold">{p.pendingCases} ({cases?.length ?? 0})</h2>
        {!cases?.length ? (
          <p className="text-sm text-muted">{p.none}</p>
        ) : (
          <ul className="space-y-3">
            {cases.map((c) => (
              <li key={c.id} className="rounded-xl border border-border bg-surface p-4 text-sm">
                <div className="font-semibold">
                  {c.profiles?.full_name} · <span dir="ltr">{c.profiles?.licence_number}</span>
                </div>
                <div className="text-muted">
                  {p.programs[c.program]} · {c.decision === "approved" ? p.approved : p.refused} · {formatMonth(c.decision_month.slice(0, 7), l)} · {formatDate(c.submitted_at, l)}
                </div>
                {signed.get(c.id) && (
                  <a className="mt-2 inline-block text-accent underline" href={signed.get(c.id)} target="_blank" rel="noreferrer">
                    {p.viewEvidence}
                  </a>
                )}
                <form className="mt-3 flex flex-wrap items-center gap-2">
                  <input type="hidden" name="id" value={c.id} />
                  <input name="note" placeholder={p.note} className="min-w-0 flex-1 rounded-md border border-border bg-background px-2 py-1" />
                  <button formAction={reviewCase.bind(null, l, "verified")} className={`${btn} border-accent text-accent`}>{p.verify}</button>
                  <button formAction={reviewCase.bind(null, l, "rejected")} className={`${btn} border-warn text-warn`}>{p.reject}</button>
                </form>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 text-xs text-muted">{p.retentionNote}</p>
      </section>
      <section>
        <h2 className="mb-3 text-lg font-semibold">{p.pendingAccounts} ({pending.length})</h2>
        {pending.length ? <ul className="space-y-3">{pending.map((x) => <ProfileCard key={x.id} x={x} />)}</ul> : <p className="text-sm text-muted">{p.none}</p>}
      </section>
      <section>
        <h2 className="mb-3 text-lg font-semibold">{p.allAccounts} ({others.length})</h2>
        {others.length ? <ul className="space-y-3">{others.map((x) => <ProfileCard key={x.id} x={x} />)}</ul> : <p className="text-sm text-muted">{p.none}</p>}
      </section>
    </div>
  );
}
