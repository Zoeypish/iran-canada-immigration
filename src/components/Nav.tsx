"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { t, type Locale } from "@/lib/i18n";

export function Nav({ locale }: { locale: Locale }) {
  const pathname = usePathname() || `/${locale}/`;
  const d = t(locale);
  const items = [
    ["", d.nav.dashboard],
    ["directory/", d.nav.directory],
    ["screening/", d.nav.screening],
    ["news/", d.nav.news],
    ["about/", d.nav.about],
  ] as const;
  const other = locale === "fa" ? "en" : "fa";
  const switched = pathname.replace(/^\/(fa|en)/, `/${other}`);
  return (
    <nav className="flex flex-1 flex-wrap items-center gap-x-4 gap-y-2 text-sm">
      {items.map(([href, label]) => {
        const full = `/${locale}/${href}`;
        const active = pathname === full || pathname === full.replace(/\/$/, "");
        return (
          <Link key={href} href={full} className={active ? "font-semibold text-accent" : "text-muted hover:text-foreground"}>
            {label}
          </Link>
        );
      })}
      <Link href={switched} className="ms-auto rounded-md border border-border px-3 py-1 text-foreground hover:bg-accent-soft" lang={other}>
        {d.switchLang}
      </Link>
    </nav>
  );
}
