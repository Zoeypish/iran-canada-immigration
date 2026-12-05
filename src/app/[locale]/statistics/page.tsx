import { EligibilityCta } from "@/components/eligibility/EligibilityCta";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { MonthlyLines, StackedYears, type Row } from "@/components/Charts";
import { Card, Notice, PageTitle, SourceLine, Stat } from "@/components/ui";
import { lastN, loadCsv, loadOps, type OpsDataset } from "@/lib/data";
import { formatMonth, formatNumber, t, type Locale } from "@/lib/i18n";

const CATEGORY_FA: [RegExp, string][] = [
  [/econom/i, "اقتصادی"],
  [/famil/i, "خانوادگی"],
  [/refug|protected/i, "پناهندگی"],
  [/other|humanitarian/i, "سایر و بشردوستانه"],
];

function categoryLabel(raw: string, l: Locale) {
  if (l === "en") return raw;
  return CATEGORY_FA.find(([re]) => re.test(raw))?.[1] ?? raw;
}

function categoryRows(by: { year: number; category: string; count: number }[], l: Locale) {
  const totals = new Map<string, number>();
  by.forEach((r) => totals.set(r.category, (totals.get(r.category) ?? 0) + r.count));
  const top = [...totals.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([c]) => c);
  const otherKey = l === "fa" ? "سایر" : "Other";
  const years = new Map<number, Row>();
  by.forEach((r) => {
    const row = years.get(r.year) ?? { year: r.year };
    const key = top.includes(r.category) ? categoryLabel(r.category, l) : otherKey;
    row[key] = Number(row[key] ?? 0) + r.count;
    years.set(r.year, row);
  });
  const keys = [...new Set([...top.map((c) => categoryLabel(c, l)), ...(totals.size > 4 ? [otherKey] : [])])];
  return { rows: [...years.values()].sort((a, b) => Number(a.year) - Number(b.year)), series: keys.map((k) => ({ key: k, label: k })) };
}

type Series = { key: string; ds: OpsDataset | null; en: string; fa: string };

/** Join several monthly datasets into one row per month, keeping the last `months`. */
function joinMonthly(series: Series[], months = 36) {
  const byMonth = new Map<string, Row>();
  series.forEach(({ key, ds }) =>
    ds?.points.forEach((p) => {
      const row = byMonth.get(p.month) ?? { month: p.month };
      row[key] = p.count;
      byMonth.set(p.month, row);
    }),
  );
  return [...byMonth.values()].sort((a, b) => String(a.month).localeCompare(String(b.month))).slice(-months);
}

function OpsCard({ title, series, l, rate }: { title: string; series: Series[]; l: Locale; rate?: { num: string; den: string } }) {
  const present = series.filter((s) => s.ds);
  if (!present.length) return null;
  const d = t(l);
  const rows = joinMonthly(present);
  const first = present[0].ds!;
  const rateRows = rate
    ? rows.map((r) => {
        const n = Number(r[rate.num]), dd = Number(r[rate.den]);
        return { month: r.month, rate: r[rate.num] != null && r[rate.den] != null && dd > 0 ? Math.min(n / dd, 1) : null };
      })
    : null;
  return (
    <Card>
      <h3 className="mb-4 font-semibold">{title}</h3>
      <MonthlyLines data={rows} series={present.map((s) => ({ key: s.key, label: l === "fa" ? s.fa : s.en }))} locale={l} />
      {rateRows && (
        <>
          <h4 className="mb-2 mt-6 text-sm font-semibold">{d.dashboard.approvalRate}</h4>
          <MonthlyLines data={rateRows} series={[{ key: "rate", label: d.dashboard.approvalRate }]} locale={l} percent />
          <p className="text-xs leading-6 text-muted">{d.dashboard.approvalNote}</p>
        </>
      )}
      <SourceLine locale={l} url={first.source_url} page={first.dataset_page} fetchedAt={first.fetched_at} note={d.roundingNote} />
    </Card>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const d = t(locale);
  return { ...pageMeta({ locale, rest: "statistics/", title: d.dashboard.title, description: d.dashboard.intro }), title: { absolute: `${d.dashboard.title} · ${d.siteShort}` } };
}

export default async function Dashboard({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale: l } = await params;
  const d = t(l);
  const prCat = loadCsv("pr_by_category");
  const prTotal = loadCsv("pr_total");
  const study = loadCsv("study_permits");
  const ops = {
    prIntake: loadOps("pr_intake"),
    prIssued: loadOps("pr_issued"),
    spFinalized: loadOps("sp_finalized"),
    trIntake: loadOps("tr_intake"),
    trFinalized: loadOps("tr_finalized"),
    trApproved: loadOps("tr_approved"),
    visitor: loadOps("visitor_visas"),
  };
  const hasOps = Object.values(ops).some(Boolean);
  const pr = prTotal?.monthly.length ? prTotal : prCat;
  const hasAny = Boolean(pr || study || hasOps);
  const latest = pr?.monthly.at(-1)?.month;

  return (
    <div className="space-y-6">
      <PageTitle title={d.dashboard.title} intro={d.dashboard.intro} />
      <EligibilityCta l={l} />
      {!hasAny && <Notice>{d.noData}</Notice>}

      {hasAny && (
        <div className="grid gap-4 sm:grid-cols-3">
          {pr && <Stat label={d.dashboard.prLast12} value={formatNumber(lastN(pr.monthly, 12), l)} hint={d.dashboard.people} />}
          {study && <Stat label={d.dashboard.studyLast12} value={formatNumber(lastN(study.monthly, 12), l)} hint={d.dashboard.people} />}
          {latest && <Stat label={d.dashboard.latestMonth} value={formatMonth(latest, l)} />}
        </div>
      )}

      {pr && (
        <Card>
          <h2 className="mb-4 font-semibold">{d.dashboard.prMonthly}</h2>
          <MonthlyLines data={pr.monthly as unknown as Row[]} series={[{ key: "count", label: d.dashboard.people }]} locale={l} />
          <SourceLine locale={l} url={pr.source_url} page={pr.dataset_page} fetchedAt={pr.fetched_at} note={d.roundingNote} />
        </Card>
      )}

      {prCat?.by_category && (
        <Card>
          <h2 className="mb-4 font-semibold">{d.dashboard.prByCategory}</h2>
          {(() => {
            const { rows, series } = categoryRows(prCat.by_category!, l);
            return <StackedYears data={rows} series={series} locale={l} />;
          })()}
          {latest && !latest.endsWith("-12") && (
            <p className="mt-2 text-xs text-muted">
              {l === "fa" ? `سال آخر ناقص است و تا ${formatMonth(latest, l)} را شامل می‌شود.` : `The latest year is partial, up to ${formatMonth(latest, l)}.`}
            </p>
          )}
          <SourceLine locale={l} url={prCat.source_url} page={prCat.dataset_page} fetchedAt={prCat.fetched_at} note={d.roundingNote} />
        </Card>
      )}

      {study && (
        <Card>
          <h2 className="mb-4 font-semibold">{d.dashboard.studyMonthly}</h2>
          <MonthlyLines data={study.monthly as unknown as Row[]} series={[{ key: "count", label: d.dashboard.people }]} locale={l} />
          <SourceLine locale={l} url={study.source_url} page={study.dataset_page} fetchedAt={study.fetched_at} note={d.roundingNote} />
        </Card>
      )}

      {hasOps && <h2 className="pt-4 text-xl font-bold">{d.dashboard.processing}</h2>}
      <div className="grid gap-6 lg:grid-cols-2">
        <OpsCard
          l={l}
          title={l === "fa" ? "اقامت موقت: دریافت، رسیدگی و تأیید (درخواست جدید و تمدید)" : "Temporary residence: received, processed and approved (new and extensions)"}
          series={[
            { key: "received", ds: ops.trIntake, en: "Received", fa: "دریافت‌شده" },
            { key: "processed", ds: ops.trFinalized, en: "Processed", fa: "رسیدگی‌شده" },
            { key: "approved", ds: ops.trApproved, en: "Approved", fa: "تأییدشده" },
          ]}
          rate={{ num: "approved", den: "processed" }}
        />
        <OpsCard
          l={l}
          title={l === "fa" ? "اقامت دائم: درخواست‌های دریافت‌شده و ویزاهای صادرشده" : "Permanent residence: applications received and visas issued"}
          series={[
            { key: "received", ds: ops.prIntake, en: "Applications received", fa: "درخواست دریافت‌شده" },
            { key: "issued", ds: ops.prIssued, en: "Visas and confirmations issued", fa: "ویزا و تأییدیه صادرشده" },
          ]}
        />
        <OpsCard
          l={l}
          title={l === "fa" ? "درخواست‌های جدید مجوز تحصیل رسیدگی‌شده" : "New study permit applications processed"}
          series={[{ key: "processed", ds: ops.spFinalized, en: "Processed", fa: "رسیدگی‌شده" }]}
        />
        <OpsCard
          l={l}
          title={l === "fa" ? "ویزای توریستی تأییدشده" : "Visitor visas approved"}
          series={[{ key: "approved", ds: ops.visitor, en: "Approved", fa: "تأییدشده" }]}
        />
      </div>
    </div>
  );
}
