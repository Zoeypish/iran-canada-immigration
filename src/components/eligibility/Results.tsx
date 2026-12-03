import Link from "next/link";
import { formatDate, type Locale } from "@/lib/i18n";
import { fundsNeeded, type Evaluation, type Profile, type Status } from "@/lib/eligibility/engine";
import { el } from "@/lib/eligibility/labels";

const PILL: Record<Status, string> = {
  likely: "bg-accent-soft text-accent",
  possible: "bg-warn-soft text-warn",
  checklist: "border border-accent/40 text-accent",
  unlikely: "border border-border text-muted",
  ineligible: "bg-background text-muted line-through decoration-1",
};

export const num = (n: number, l: Locale) => n.toLocaleString(l === "fa" ? "fa-IR" : "en-CA");

const date = formatDate;

export function Results({ e, p, l, compact = false }: { e: Evaluation; p: Profile; l: Locale; compact?: boolean }) {
  const L = el(l);
  const family = 1 + (p.spouse ? 1 : 0) + p.children;
  const need = fundsNeeded(family);
  const fundsShort = e.fsw.pass && !(p.workPermit && p.offer) && p.funds > 0 && p.funds < need;
  return (
    <div className="grid min-w-0 gap-4">
      <section className="grid gap-4 rounded-xl border border-border bg-surface p-5 sm:grid-cols-2" aria-label={L.yourCrs}>
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-muted">{L.yourCrs}</div>
          <div className="text-4xl font-bold tabular-nums">{num(e.crs.total, l)}</div>
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-muted">{L.fswTest}</div>
          <div className="text-4xl font-bold tabular-nums">{num(e.fsw.score, l)}</div>
          <div className="text-sm text-muted">{e.fsw.pass ? L.pass : e.fsw.blockers[0]?.[l]}</div>
        </div>
        <div className="sm:col-span-2">
          <div className="mb-1.5 text-xs font-semibold text-muted">{L.breakdown}</div>
          <ul className="flex flex-wrap gap-1.5 text-xs">
            {e.crs.parts.map((x) => (
              <li key={x.key} className="rounded-full border border-border px-2.5 py-0.5 tabular-nums">
                {x.label[l]}: {num(x.points, l)}
              </li>
            ))}
          </ul>
        </div>
        {e.tips.length > 0 && !compact && (
          <div className="rounded-lg bg-accent-soft p-3 text-sm sm:col-span-2">
            <div className="mb-1 font-semibold">{L.tips}</div>
            <ul className="grid gap-0.5">
              {e.tips.map((x) => (
                <li key={x.label.en}>
                  {x.label[l]} <span className="font-semibold tabular-nums">+{num(x.gain, l)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {fundsShort && <p className="text-sm text-warn sm:col-span-2">{L.funds_low(num(need, l))}</p>}
      </section>

      <section className="overflow-hidden rounded-xl border border-border bg-surface">
        <h2 className="border-b border-border px-5 py-3 font-bold">{L.programs}</h2>
        <ul>
          {e.programs.map((r) => (
            <li key={r.id} className="grid gap-2 border-b border-border px-5 py-3 last:border-0 sm:grid-cols-[120px_minmax(0,1fr)_auto] sm:items-start">
              <span className={`w-fit rounded-full px-2.5 py-0.5 text-xs font-bold ${PILL[r.status]}`}>{L.status[r.status]}</span>
              <div className="min-w-0">
                <div className="font-semibold">
                  {r.href ? (
                    <Link href={`/${l}/eligibility/${r.href}`} className="hover:text-accent hover:underline">
                      {r.name[l]}
                    </Link>
                  ) : (
                    r.name[l]
                  )}
                  <span className="ms-2 text-xs font-normal text-muted">{L.level[r.level]}</span>
                </div>
                <ul className="mt-0.5 text-sm leading-6 text-muted">
                  {r.why.map((w) => (
                    <li key={w.en}>{w[l]}</li>
                  ))}
                </ul>
              </div>
              {r.cutoff != null && (
                <div className="text-sm tabular-nums text-muted sm:text-end">
                  <div>
                    {L.lastCutoff}: <span className="font-semibold text-foreground">{typeof r.cutoff === "number" ? num(r.cutoff, l) : r.cutoff}</span>
                  </div>
                  {r.cutoffDate && (
                    <div className="text-xs">
                      {date(r.cutoffDate, l)}
                      {r.oldRules ? ` · ${L.oldRules}` : ""}
                    </div>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface px-5 py-4">
        <span>{L.pro}</span>
        <Link href={`/${l}/professionals/`} className="rounded-lg bg-accent px-4 py-2 font-semibold text-background hover:opacity-90">
          {L.proBtn}
        </Link>
      </div>
    </div>
  );
}
