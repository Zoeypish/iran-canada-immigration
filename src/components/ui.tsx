import { formatDate, t, type Locale } from "@/lib/i18n";

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-xl border border-border bg-surface p-5 ${className}`}>{children}</section>;
}

export function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card className="border-s-[5px] border-s-coral [&:nth-child(2)]:border-s-mustard [&:nth-child(3)]:border-s-green">
      <div className="text-sm text-muted">{label}</div>
      <div className="mt-1 text-3xl font-bold tabular-nums">{value}</div>
      {hint && <div className="mt-1 text-xs text-muted">{hint}</div>}
    </Card>
  );
}

export function SourceLine({ locale, url, page, fetchedAt, note }: { locale: Locale; url: string; page: string; fetchedAt: string; note?: string }) {
  const d = t(locale);
  return (
    <p className="mt-3 text-xs leading-6 text-muted">
      {d.source}:{" "}
      <a className="underline" href={page}>
        IRCC – open.canada.ca
      </a>{" "}
      (
      <a className="underline" href={url}>
        {locale === "fa" ? "فایل" : "file"}
      </a>
      ) · {d.updated}: {formatDate(fetchedAt, locale)}
      {note ? ` · ${note}` : ""}
    </p>
  );
}

export function PageTitle({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold md:text-3xl">{title}</h1>
      {intro && <p className="mt-2 max-w-3xl leading-8 text-muted">{intro}</p>}
    </div>
  );
}

export function Notice({ children, tone = "info" }: { children: React.ReactNode; tone?: "info" | "warn" }) {
  return (
    <div className={`rounded-lg border px-4 py-3 text-sm leading-7 ${tone === "warn" ? "border-warn/40 bg-warn-soft" : "border-accent/30 bg-accent-soft"}`}>
      {children}
    </div>
  );
}

/** Tabs linking the licensed-register directory and the member professionals list (one menu item). */
export function DirectoryTabs({ l, active }: { l: Locale; active: "directory" | "professionals" }) {
  const tabs = [
    ["directory", `/${l}/directory/`, t(l).nav.directory],
    ["professionals", `/${l}/professionals/`, l === "fa" ? "مشاوران عضو" : "Member professionals"],
  ] as const;
  return (
    <nav aria-label={t(l).nav.directory} className="flex gap-2 border-b border-border">
      {tabs.map(([key, href, label]) => (
        <a
          key={key}
          href={href}
          aria-current={active === key ? "page" : undefined}
          className={`-mb-px border-b-[3px] px-3 py-2 text-sm font-semibold ${active === key ? "border-navy text-foreground" : "border-transparent text-muted hover:text-foreground"}`}
        >
          {label}
        </a>
      ))}
    </nav>
  );
}
