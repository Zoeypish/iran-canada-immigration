import type { Metadata } from "next";
import { Lato, Noto_Sans, Vazirmatn } from "next/font/google";
import Link from "next/link";
import { notFound } from "next/navigation";
import "../globals.css";
import { dir, isLocale, locales, t, type Locale } from "@/lib/i18n";
import { HeaderTools, Nav } from "@/components/Nav";
import { JsonLd, organizationJsonLd, SITE_URL } from "@/lib/seo";

const vazirmatn = Vazirmatn({ subsets: ["arabic", "latin"], variable: "--font-vazirmatn", display: "swap" });
const lato = Lato({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-lato", display: "swap" });
const noto = Noto_Sans({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-noto", display: "swap" });

/** Build date, shown as "Date modified" (the site is rebuilt whenever data refreshes). */
const BUILT = new Date().toISOString().slice(0, 10);

const NOTICE: Record<Locale, string> = {
  fa: "سایت مستقل و غیررسمی. این سایت هیچ وابستگی به دولت کانادا یا اداره مهاجرت کانادا (IRCC) ندارد.",
  en: "Independent, unofficial site. Not affiliated with the Government of Canada or Immigration, Refugees and Citizenship Canada (IRCC).",
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t(locale).siteName, template: `%s · ${t(locale).siteShort}` },
    description: t(locale).tagline,
    applicationName: t(locale).siteName,
    alternates: { types: { "application/rss+xml": `${SITE_URL}/${locale}/news/rss.xml` } },
  };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale;
  const d = t(l);
  return (
    <html lang={l} dir={dir(l)} className={`${vazirmatn.variable} ${lato.variable} ${noto.variable}`}>
      <body className="flex min-h-screen flex-col antialiased">
        <JsonLd data={organizationJsonLd(l)} />
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-2 focus:top-2 focus:z-50 focus:bg-surface focus:p-2">
          {l === "fa" ? "رفتن به محتوای اصلی" : "Skip to main content"}
        </a>
        <header>
          <p className="bg-notice text-[0.8rem] text-muted">
            <span className="mx-auto block max-w-6xl px-4 py-1.5">{NOTICE[l]}</span>
          </p>
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4">
            <Link href={`/${l}/`} className="flex items-center gap-3 font-heading text-xl font-bold text-foreground">
              <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-navy text-sm text-on-navy">
                {l === "fa" ? "ا‌ک" : "IC"}
              </span>
              {d.siteName}
            </Link>
            <HeaderTools locale={l} />
          </div>
          <Nav locale={l} />
        </header>
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
          {children}
          <p className="mt-12 text-sm text-muted">
            {l === "fa" ? "تاریخ آخرین تغییر" : "Date modified"}: <time dateTime={BUILT} dir="ltr">{BUILT}</time>
          </p>
        </main>
        <footer className="text-on-navy">
          <div className="bg-navy-2">
            <div className="mx-auto max-w-6xl px-4 py-7">
              <h2 className="mb-4 text-xl font-bold">{d.siteShort}</h2>
              <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2 md:grid-cols-3">
                {[
                  ["", d.nav.dashboard],
                  ["news/", d.nav.news],
                  ["provinces/", d.nav.provinces],
                ].map(([href, label]) => (
                  <li key={href}>
                    <Link className="text-on-navy hover:underline" href={`/${l}/${href}`}>{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="bg-navy">
            <div className="mx-auto max-w-6xl px-4 py-7">
              <h2 className="mb-4 text-xl font-bold">{l === "fa" ? "درباره این سایت" : "About this site"}</h2>
              <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2 md:grid-cols-3">
                {[
                  ["about/", d.nav.about],
                  ["directory/", d.nav.directory],
                  ["screening/", d.nav.screening],
                ].map(([href, label]) => (
                  <li key={href}>
                    <Link className="text-on-navy hover:underline" href={`/${l}/${href}`}>{label}</Link>
                  </li>
                ))}
              </ul>
              <div aria-hidden="true" className="my-5 h-1 w-11 bg-on-navy" />
              <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2 md:grid-cols-3">
                <li>
                  <Link className="text-on-navy hover:underline" href={`/${l}/news/rss.xml`}>RSS</Link>
                </li>
                <li>
                  <Link className="text-on-navy hover:underline" href={`/${l}/pro/login/`}>
                    {l === "fa" ? "ورود مشاوران" : "Professional sign-in"}
                  </Link>
                </li>
                <li>
                  <a className="text-on-navy hover:underline" href="https://open.canada.ca/en/open-government-licence-canada">
                    Open Government Licence – Canada
                  </a>
                </li>
              </ul>
              <div className="mt-6 max-w-4xl space-y-2 text-[0.85rem] leading-7 text-[#d6dbe1]">
                <p>{NOTICE[l]}</p>
                <p>{d.disclaimer}</p>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
