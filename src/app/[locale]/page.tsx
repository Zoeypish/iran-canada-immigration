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

const OPS_FA: Record<string, string> = {
  ops_pr_intake: "درخواست‌های اقامت دائم دریافت‌شده",
  ops_pr_issued: "ویزا و تأییدیه‌های اقامت دائم صادرشده",
  ops_sp_finalized: "درخواست‌های جدید مجوز تحصیل نهایی‌شده",
  ops_tr_finalized: "درخواست‌های اقامت موقت نهایی‌شده",
  ops_tr_intake: "درخواست‌های اقامت موقت دریافت‌شده",
  ops_tr_approved: "درخواست‌ها و تمدیدهای اقامت موقت تأییدشده",
  ops_visitor_visas: "ویزای توریستی تأییدشده",
};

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

function opsRows(ds: OpsDataset, months = 36) {
  const groups = [...new Set(ds.points.map((p) => p.group ?? "total"))];
  const byMonth = new Map<string, Row>();
  ds.points.forEach((p) => {
    const row = byMonth.get(p.month) ?? { month: p.month };
    const g = p.group ?? "total";
    row[g] = Number(row[g] ?? 0) + p.count;
    byMonth.set(p.month, row);
  });
  const rows = [...byMonth.values()].sort((a, b) => String(a.month).localeCompare(String(b.month))).slice(-months);
  const approved = groups.find((g) => /approv/i.test(g));
  const refused = groups.find((g) => /refus/i.test(g));
  const rate =
    approved && refused
      ? rows.map((r) => {
          const a = Number(r[approved] ?? 0), f = Number(r[refused] ?? 0);
          return { month: r.month, rate: a + f > 0 ? a / (a + f) : null };
        })
      : null;
  return { rows, groups, rate };
}

export default async function Dashboard({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale: l } = await params;
  const d = t(l);
  const prCat = loadCsv("pr_by_category");
  const prTotal = loadCsv("pr_total");
  const study = loadCsv("study_permits");
  const ops = loadOps();
  const pr = prTotal?.monthly.length ? prTotal : prCat;
  const hasAny = Boolean(pr || study || ops.length);
  const latest = pr?.monthly.at(-1)?.month;

  return (
    <div className="space-y-6">
      <PageTitle title={d.dashboard.title} intro={d.dashboard.intro} />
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

      {ops.length > 0 && <h2 className="pt-4 text-xl font-bold">{d.dashboard.processing}</h2>}
      <div className="grid gap-6 lg:grid-cols-2">
        {ops.map((ds) => {
          const { rows, groups, rate } = opsRows(ds);
          return (
            <Card key={ds.key}>
              <h3 className="mb-4 font-semibold">{l === "fa" ? OPS_FA[ds.key] ?? ds.title : ds.title}</h3>
              <MonthlyLines data={rows} series={groups.map((g) => ({ key: g, label: g === "total" ? d.dashboard.people : g }))} locale={l} />
              {rate && (
                <>
                  <h4 className="mb-2 mt-6 text-sm font-semibold">{d.dashboard.approvalRate}</h4>
                  <MonthlyLines data={rate} series={[{ key: "rate", label: d.dashboard.approvalRate }]} locale={l} percent />
                  <p className="text-xs text-muted">{d.dashboard.approvalNote}</p>
                </>
              )}
              <SourceLine locale={l} url={ds.source_url} page={ds.dataset_page} fetchedAt={ds.fetched_at} />
            </Card>
          );
        })}
      </div>
    </div>
  );
}
