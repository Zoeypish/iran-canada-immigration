import { privatePage } from "@/lib/seo";
import type { Metadata } from "next";
import { Notice, PageTitle } from "@/components/ui";
import { formatDate, formatMonth, type Locale } from "@/lib/i18n";
import { pro, type Program } from "@/lib/i18n-pro";
import { supabasePublic } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type Row = {
  verification_code: string;
  full_name: string;
  kind: "consultant" | "lawyer";
  licence_number: string;
  regulator: string;
  program: Program;
  decision: "approved" | "refused";
  decision_month: string;
  reviewed_at: string;
};

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: pro(locale).verifyTitle, ...privatePage };
}

export default async function Verify({ params, searchParams }: { params: Promise<{ locale: Locale }>; searchParams: Promise<{ code?: string }> }) {
  const { locale: l } = await params;
  const p = pro(l);
  const raw = ((await searchParams).code ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const code = raw ? `IR-${raw.replace(/^IR/, "")}` : "";
  const supabase = supabasePublic();
  let row: Row | null = null;
  if (code && supabase && /^IR-[A-Z0-9]{6}$/.test(code)) {
    const { data } = await supabase.from("public_verified_cases").select("*").eq("verification_code", code).maybeSingle<Row>();
    row = data;
  }
  return (
    <div className="max-w-2xl space-y-6">
      <PageTitle title={p.verifyTitle} intro={p.verifyIntro} />
      <form className="flex gap-2" action="">
        <input
          name="code"
          defaultValue={code}
          placeholder="IR-XXXXXX"
          dir="ltr"
          required
          className="min-w-0 flex-1 rounded-lg border border-border bg-surface px-3 py-2 font-mono uppercase"
        />
        <button className="rounded-lg bg-accent px-4 py-2 font-medium text-background">{p.verifyButton}</button>
      </form>
      {code && !row && <Notice tone="warn">{p.verifyNotFound}</Notice>}
      {row && (
        <div className="rounded-xl border border-accent/40 bg-accent-soft p-5">
          <p className="font-semibold">{p.verifyFound}</p>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt className="text-muted">{p.code}</dt>
            <dd dir="ltr" className="text-start font-mono">{row.verification_code}</dd>
            <dt className="text-muted">{row.kind === "consultant" ? p.consultant : p.lawyer}</dt>
            <dd>
              {row.full_name} · {row.regulator} <span dir="ltr">{row.licence_number}</span>
            </dd>
            <dt className="text-muted">{p.program}</dt>
            <dd>{p.programs[row.program]}</dd>
            <dt className="text-muted">{p.decision}</dt>
            <dd>{row.decision === "approved" ? p.approved : p.refused}</dd>
            <dt className="text-muted">{p.decisionMonth}</dt>
            <dd>{formatMonth(row.decision_month.slice(0, 7), l)}</dd>
            <dt className="text-muted">{p.verifiedOn}</dt>
            <dd>{formatDate(row.reviewed_at, l)}</dd>
          </dl>
        </div>
      )}
    </div>
  );
}
