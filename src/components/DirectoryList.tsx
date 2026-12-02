"use client";
import { useMemo, useState } from "react";
import type { Person } from "@/lib/data";
import { formatDate, t, type Locale } from "@/lib/i18n";

const PERSIAN = /persian|farsi|فارسی/i;

export function DirectoryList({ people, locale }: { people: Person[]; locale: Locale }) {
  const d = t(locale).directory;
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<"all" | "consultant" | "lawyer">("all");
  const [persian, setPersian] = useState(false);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return people.filter(
      (p) =>
        (kind === "all" || p.kind === kind) &&
        (!persian || p.languages.some((x) => PERSIAN.test(x))) &&
        (!needle || [p.name, p.city, p.licence_number, p.firm].join(" ").toLowerCase().includes(needle)),
    );
  }, [people, q, kind, persian]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={d.search}
          className="min-w-0 flex-1 rounded-lg border border-border bg-surface px-3 py-2"
          aria-label={d.search}
        />
        <select value={kind} onChange={(e) => setKind(e.target.value as typeof kind)} className="rounded-lg border border-border bg-surface px-3 py-2">
          <option value="all">{d.all}</option>
          <option value="consultant">{d.consultant}</option>
          <option value="lawyer">{d.lawyer}</option>
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={persian} onChange={(e) => setPersian(e.target.checked)} />
          {d.persianOnly}
        </label>
      </div>
      <p className="text-sm text-muted">
        {filtered.length} {d.results}
      </p>
      <ul className="grid gap-4 md:grid-cols-2">
        {filtered.map((p) => {
          const status = d.statuses[p.status] ?? p.status;
          const good = p.status === "active";
          return (
            <li key={p.id} className="rounded-xl border border-border bg-surface p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold">{p.name}</div>
                  <div className="text-sm text-muted">
                    {p.kind === "consultant" ? d.consultant : d.lawyer} · {p.regulator}
                    {p.firm ? ` · ${p.firm}` : ""}
                  </div>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${good ? "bg-accent-soft text-accent" : "bg-warn-soft text-warn"}`}>
                  {status}
                </span>
              </div>
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                <dt className="text-muted">{d.licence}</dt>
                <dd dir="ltr" className="text-start">{p.licence_number || "—"}</dd>
                <dt className="text-muted">{locale === "fa" ? "شهر" : "City"}</dt>
                <dd>{[p.city, p.province].filter(Boolean).join(", ")}</dd>
                <dt className="text-muted">{locale === "fa" ? "زبان‌ها" : "Languages"}</dt>
                <dd>{p.languages.join("، ")}</dd>
                <dt className="text-muted">{d.verified}</dt>
                <dd>{formatDate(p.last_verified, locale)}</dd>
              </dl>
              <div className="mt-3 text-sm">
                <div className="font-medium">{d.discipline}</div>
                {p.discipline.length === 0 ? (
                  <p className="text-muted">{d.noDiscipline}</p>
                ) : (
                  <ul className="mt-1 list-disc space-y-1 ps-5">
                    {p.discipline.map((x, i) => (
                      <li key={i}>
                        {x.date && <span className="text-muted">{formatDate(x.date, locale)}: </span>}
                        {x.url ? <a className="underline" href={x.url}>{x.summary}</a> : x.summary}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <a className="mt-3 inline-block text-sm text-accent underline" href={p.register_url}>
                {d.official}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
