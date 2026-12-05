import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Vazirmatn } from "next/font/google";
import Link from "next/link";
import { notFound } from "next/navigation";
import "../globals.css";
import { dir, isLocale, locales, t, type Locale } from "@/lib/i18n";
import { HeaderTools, Nav } from "@/components/Nav";
import { JsonLd, organizationJsonLd, SITE_URL } from "@/lib/seo";

const vazirmatn = Vazirmatn({ subsets: ["arabic", "latin"], variable: "--font-vazirmatn", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "600", "700", "800"], variable: "--font-jakarta", display: "swap" });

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
    <html lang={l} dir={dir(l)} className={`${vazirmatn.variable} ${jakarta.variable}`}>
      <body className="antialiased md:grid md:min-h-screen md:grid-cols-[15rem_minmax(0,1fr)]">
        <JsonLd data={organizationJsonLd(l)} />
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-2 focus:top-2 focus:z-50 focus:bg-surface focus:p-2">
          {l === "fa" ? "رفتن به محتوای اصلی" : "Skip to main content"}
        </a>
        <header className="bg-navy text-on-navy md:sticky md:top-0 md:h-screen md:overflow-y-auto">
          <div className="flex h-full flex-col gap-4 px-4 py-4 md:gap-5 md:px-3 md:py-5">
            <Link href={`/${l}/`} className="flex items-center gap-3 font-heading text-base font-extrabold leading-snug text-on-navy">
              <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-mint text-sm text-[#0f766e]">
                {l === "fa" ? "ا‌ک" : "IC"}
              </span>
              {d.siteName}
            </Link>
            <Nav locale={l} />
            <div className="space-y-3 md:mt-auto">
              <HeaderTools locale={l} />
              <p className="rounded-lg bg-[#ccfbf1] px-3 py-2 text-[0.8rem] leading-6 text-[#1f2937]">{NOTICE[l]}</p>
            </div>
          </div>
        </header>
        <div className="flex min-h-screen min-w-0 flex-col">
          <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 md:px-8">
            {children}
            <p className="mt-12 text-sm text-muted">
              {l === "fa" ? "تاریخ آخرین تغییر" : "Date modified"}: <time dateTime={BUILT} dir="ltr">{BUILT}</time>
            </p>
          </main>
          <footer className="bg-navy-2 text-on-navy">
            <div className="mx-auto max-w-6xl px-4 py-6 md:px-8">
              <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                {[
                  ["", d.nav.dashboard],
                  ["news/", d.nav.news],
                  ["provinces/", d.nav.provinces],
                  ["directory/", d.nav.directory],
                  ["screening/", d.nav.screening],
                  ["about/", d.nav.about],
                ].map(([href, label]) => (
                  <li key={href}>
                    <Link className="text-on-navy hover:underline" href={`/${l}/${href}`}>{label}</Link>
                  </li>
                ))}
                <li>
                  <Link className="text-on-navy hover:underline" href={`/${l}/news/rss.xml`}>RSS</Link>
                </li>
                <li>
                  <a className="text-on-navy hover:underline" href="https://open.canada.ca/en/open-government-licence-canada">
                    Open Government Licence – Canada
                  </a>
                </li>
              </ul>
              <div className="mt-4 max-w-4xl space-y-1 text-[0.8rem] leading-6 text-[#e5e7eb]">
                <p>{NOTICE[l]}</p>
                <p>{d.disclaimer}</p>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
