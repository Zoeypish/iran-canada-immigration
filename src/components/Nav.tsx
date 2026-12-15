"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { t, type Locale } from "@/lib/i18n";
import { el } from "@/lib/eligibility/labels";

function useSwitched(locale: Locale) {
  const pathname = usePathname() || `/${locale}/`;
  const other: Locale = locale === "fa" ? "en" : "fa";
  return { pathname, other, switched: pathname.replace(/^\/(fa|en)/, `/${other}`) };
}

/** Sign-in and language links shown at the end of the white header row. */
export function HeaderTools({ locale }: { locale: Locale }) {
  const { other, switched } = useSwitched(locale);
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
      <Link href={`/${locale}/score/?from=header`} className="rounded-lg bg-navy px-3.5 py-1.5 font-bold text-on-navy hover:opacity-90">
        {locale === "fa" ? "امتیازم را بسنج" : "Check my score"}
      </Link>
      <Link href={`/${locale}/pro/login/`} className="text-link underline hover:text-link-hover">
        {locale === "fa" ? "ورود مشاوران" : "Professional sign-in"}
      </Link>
      <Link href={switched} className="rounded-lg border border-border bg-surface px-3 py-1.5 font-semibold text-foreground hover:border-link" lang={other} hrefLang={other}>
        {t(locale).switchLang}
      </Link>
    </div>
  );
}

/** Menu of outlined tabs (a scrolling row on phones). */
export function Nav({ locale }: { locale: Locale }) {
  const { pathname } = useSwitched(locale);
  const d = t(locale);
  const items = [
    ["", d.nav.news],
    ["statistics/", d.nav.dashboard],
    ["eligibility/", el(locale).nav],
    ["medical-roadmap/", d.nav.doctors],
    ["directory/", d.nav.directory],
    ["about/", d.nav.about],
  ] as const;
  return (
    <nav aria-label={locale === "fa" ? "منوی اصلی" : "Main menu"} >
      <ul className="-mx-1 flex gap-2 overflow-x-auto whitespace-nowrap px-1 pb-1 lg:flex-wrap lg:overflow-visible lg:pb-0">
        {items.map(([href, label]) => {
          const full = `/${locale}/${href}`;
          const under = (rest: string) => pathname.startsWith(`/${locale}/${rest}`);
          const active =
            href === ""
              ? pathname === full || pathname === `/${locale}` || under("news/") || under("provinces/") || under("screening/")
              : href === "directory/"
                ? under("directory/") || under("professionals/")
                : pathname.startsWith(full.replace(/\/$/, ""));
          return (
            <li key={href}>
              <Link
                href={full}
                aria-current={active ? "page" : undefined}
                className={`block rounded-lg border px-3 py-2 text-[0.92rem] font-medium ${active ? "border-transparent bg-navy text-on-navy" : "border-border bg-surface text-foreground hover:border-link"}`}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
