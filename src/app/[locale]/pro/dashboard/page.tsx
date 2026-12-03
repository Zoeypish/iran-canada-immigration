import { privatePage } from "@/lib/seo";
import { redirect } from "next/navigation";
import { CaseForm } from "@/components/pro/CaseForm";
import { ProfileForm, type ProfileRow } from "@/components/pro/ProfileForm";
import { Notice, PageTitle } from "@/components/ui";
import { formatDate, formatMonth, type Locale } from "@/lib/i18n";
import { pro, type Program } from "@/lib/i18n-pro";
import { supabaseServer } from "@/lib/supabase/server";
import { signOut, withdrawCase } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = privatePage;

type CaseRow = {
  id: string;
  program: Program;
  decision: "approved" | "refused";
  decision_month: string;
  status: string;
  reviewer_note: string | null;
  verification_code: string | null;
  submitted_at: string;
};

export default async function Dashboard({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale: l } = await params;
  const p = pro(l);
  const supabase = await supabaseServer();
  if (!supabase) return <Notice>{p.notConfigured}</Notice>;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/${l}/pro/login/`);

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle<ProfileRow>();
  const { data: cases } = profile?.status === "approved"
    ? await supabase.from("cases").select("id,program,decision,decision_month,status,reviewer_note,verification_code,submitted_at").order("submitted_at", { ascending: false }).returns<CaseRow[]>()
    : { data: [] as CaseRow[] };

  const statusText: Record<string, string> = { pending: p.statusPending, approved: p.statusApproved, rejected: p.statusRejected, suspended: p.statusSuspended };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title={p.dashTitle} intro={user.email} />
        <form action={signOut}>
          <input type="hidden" name="locale" value={l} />
          <button className="rounded-lg border border-border px-3 py-1.5 text-sm">{p.logout}</button>
        </form>
      </div>
      {profile && <Notice tone={profile.status === "approved" ? "info" : "warn"}>{statusText[profile.status]}</Notice>}
      <ProfileForm locale={l} profile={profile} />
      {profile?.status === "approved" && (
        <>
          <CaseForm locale={l} userId={user.id} />
          <section className="rounded-xl border border-border bg-surface p-5">
            <h2 className="mb-3 font-semibold">{p.casesTitle}</h2>
            {!cases?.length ? (
              <p className="text-sm text-muted">{p.noCases}</p>
            ) : (
              <>
                <p className="mb-3 text-xs text-muted">{p.codeNote}</p>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="text-start text-muted">
                      <tr>
                        <th className="py-2 text-start font-normal">{p.program}</th>
                        <th className="py-2 text-start font-normal">{p.decision}</th>
                        <th className="py-2 text-start font-normal">{p.decisionMonth}</th>
                        <th className="py-2 text-start font-normal">{p.code}</th>
                        <th className="py-2 text-start font-normal"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {cases.map((c) => (
                        <tr key={c.id} className="border-t border-border">
                          <td className="py-2">{p.programs[c.program]}</td>
                          <td className="py-2">{c.decision === "approved" ? p.approved : p.refused}</td>
                          <td className="py-2">{formatMonth(c.decision_month.slice(0, 7), l)}</td>
                          <td className="py-2">
                            {c.verification_code ? (
                              <span dir="ltr" className="font-mono">{c.verification_code}</span>
                            ) : (
                              <span className="text-muted">{p.caseStatus[c.status]}</span>
                            )}
                            {c.status === "rejected" && c.reviewer_note && <div className="text-xs text-warn">{c.reviewer_note}</div>}
                          </td>
                          <td className="py-2 text-end">
                            {c.status === "pending" && (
                              <form action={withdrawCase}>
                                <input type="hidden" name="id" value={c.id} />
                                <button className="text-xs text-warn underline">{p.withdraw}</button>
                              </form>
                            )}
                            {c.status !== "pending" && <span className="text-xs text-muted">{formatDate(c.submitted_at, l)}</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}
