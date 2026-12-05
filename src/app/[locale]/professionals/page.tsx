import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { DirectoryTabs, Notice, PageTitle } from "@/components/ui";
import { formatDate, formatNumber, t, type Locale } from "@/lib/i18n";
import { pro, type Program } from "@/lib/i18n-pro";
import { supabasePublic } from "@/lib/supabase/server";

export const revalidate = 300;

type Pro = {
  id: string;
  slug: string;
  kind: "consultant" | "lawyer";
  full_name: string;
  licence_number: string;
  regulator: string;
  firm: string | null;
  city: string | null;
  province: string | null;
  languages: string[];
  website: string | null;
  bio: string | null;
  approved_at: string;
  verified_cases: number;
  verified_approved: number;
  verified_refused: number;
};
type ProgramRow = { professional_id: string; program: Program; approved: number; refused: number };

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMeta({ locale, rest: "professionals/", title: pro(locale).nav });
}

export default async function Professionals({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale: l } = await params;
  const p = pro(l);
  const d = t(l).directory;
  const supabase = supabasePublic();
  const [{ data: pros }, { data: programs }] = supabase
    ? await Promise.all([
        supabase.from("public_professionals").select("*").order("verified_cases", { ascending: false }).returns<Pro[]>(),
        supabase.from("public_professional_programs").select("*").returns<ProgramRow[]>(),
      ])
    : [{ data: [] as Pro[] }, { data: [] as ProgramRow[] }];

  return (
    <div className="space-y-6">
      <DirectoryTabs l={l} active="professionals" />
      <PageTitle title={p.listTitle} intro={p.listIntro} />
      <Notice tone="warn">{p.listCaveat}</Notice>
      <div className="flex flex-wrap gap-3 text-sm">
        <Link href={`/${l}/pro/login/`} className="rounded-lg bg-accent px-4 py-2 font-medium text-background">
          {p.joinCta}
        </Link>
        <Link href={`/${l}/verify/`} className="rounded-lg border border-border px-4 py-2">
          {p.verifyLink}
        </Link>
      </div>
      {!pros?.length && <p className="text-muted">{p.listEmpty}</p>}
      <ul className="grid gap-4 md:grid-cols-2">
        {pros?.map((x) => {
          const mine = (programs ?? []).filter((r) => r.professional_id === x.id);
          return (
            <li key={x.id} className="rounded-xl border border-border bg-surface p-5">
              <div className="font-semibold">{x.full_name}</div>
              <div className="text-sm text-muted">
                {x.kind === "consultant" ? p.consultant : p.lawyer} · {x.regulator} · <span dir="ltr">{x.licence_number}</span>
              </div>
              <div className="mt-1 text-sm text-muted">
                {[x.firm, [x.city, x.province].filter(Boolean).join(", ")].filter(Boolean).join(" · ")}
                {x.languages.length > 0 && ` · ${x.languages.join("، ")}`}
              </div>
              <div className="mt-4 flex gap-6">
                <div>
                  <div className="text-2xl font-bold tabular-nums">{formatNumber(x.verified_cases, l)}</div>
                  <div className="text-xs text-muted">{p.verifiedCases}</div>
                </div>
                <div>
                  <div className="text-2xl font-bold tabular-nums text-accent">{formatNumber(x.verified_approved, l)}</div>
                  <div className="text-xs text-muted">{p.approved}</div>
                </div>
                <div>
                  <div className="text-2xl font-bold tabular-nums text-warn">{formatNumber(x.verified_refused, l)}</div>
                  <div className="text-xs text-muted">{p.refused}</div>
                </div>
              </div>
              {mine.length > 0 && (
                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer text-muted">{p.byProgram}</summary>
                  <ul className="mt-2 space-y-1">
                    {mine.map((r) => (
                      <li key={r.program}>
                        {p.programs[r.program]}: {formatNumber(r.approved, l)} {p.approved}، {formatNumber(r.refused, l)} {p.refused}
                      </li>
                    ))}
                  </ul>
                </details>
              )}
              {x.bio && <p className="mt-3 text-sm leading-7">{x.bio}</p>}
              <div className="mt-3 flex flex-wrap gap-x-4 text-xs text-muted">
                <span>
                  {p.memberSince} {formatDate(x.approved_at, l)}
                </span>
                {x.website && (
                  <a className="text-accent underline" href={x.website} rel="noreferrer nofollow">
                    {p.website}
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-muted">{d.checkYourself}</p>
    </div>
  );
}
