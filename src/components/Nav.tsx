"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { t, type Locale } from "@/lib/i18n";
import { pro } from "@/lib/i18n-pro";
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
    <div className="flex items-center gap-x-5 text-sm">
      <Link href={`/${locale}/pro/login/`} className="text-link underline hover:text-link-hover">
        {locale === "fa" ? "ورود مشاوران" : "Professional sign-in"}
      </Link>
      <Link href={switched} className="text-link underline hover:text-link-hover" lang={other} hrefLang={other}>
        {t(locale).switchLang}
      </Link>
    </div>
  );
}

/** Full-width navy menu bar. */
export function Nav({ locale }: { locale: Locale }) {
  const { pathname } = useSwitched(locale);
  const d = t(locale);
  const items = [
    ["", d.nav.dashboard],
    ["eligibility/", el(locale).nav],
    ["directory/", d.nav.directory],
    ["professionals/", pro(locale).nav],
    ["screening/", d.nav.screening],
    ["news/", d.nav.news],
    ["provinces/", d.nav.provinces],
    ["about/", d.nav.about],
  ] as const;
  return (
    <nav aria-label={locale === "fa" ? "منوی اصلی" : "Main menu"} className="bg-navy text-on-navy">
      <ul className="mx-auto flex max-w-6xl overflow-x-auto whitespace-nowrap px-2 md:flex-wrap md:whitespace-normal">
        {items.map(([href, label]) => {
          const full = `/${locale}/${href}`;
          const active = href === "" ? pathname === full || pathname === `/${locale}` : pathname.startsWith(full.replace(/\/$/, ""));
          return (
            <li key={href}>
              <Link
                href={full}
                aria-current={active ? "page" : undefined}
                className={`block px-3 py-3 text-[0.95rem] text-on-navy hover:bg-[#444] hover:underline ${active ? "shadow-[inset_0_-4px_0_currentColor]" : ""}`}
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
