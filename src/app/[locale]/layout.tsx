import type { Metadata } from "next";
import { Inter, Libre_Baskerville, Vazirmatn } from "next/font/google";
import Link from "next/link";
import { notFound } from "next/navigation";
import "../globals.css";
import { dir, isLocale, locales, t, type Locale } from "@/lib/i18n";
import { HeaderTools, Nav } from "@/components/Nav";
import { JsonLd, organizationJsonLd, SITE_URL } from "@/lib/seo";

const vazirmatn = Vazirmatn({ subsets: ["arabic", "latin"], variable: "--font-vazirmatn", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const serif = Libre_Baskerville({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-serif", display: "swap" });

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
    title: { default: `${t(locale).siteName} · ${t(locale).siteDesc}`, template: `%s · ${t(locale).siteShort}` },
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
    <html lang={l} dir={dir(l)} className={`${vazirmatn.variable} ${inter.variable} ${serif.variable}`}>
      <body className="flex min-h-screen flex-col antialiased">
        <JsonLd data={organizationJsonLd(l)} />
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-2 focus:top-2 focus:z-50 focus:bg-surface focus:p-2">
          {l === "fa" ? "رفتن به محتوای اصلی" : "Skip to main content"}
        </a>
        <p className="bg-notice text-center text-[0.85rem] text-[#0d1018]">
          <span className="mx-auto block max-w-6xl px-4 py-2">{NOTICE[l]}</span>
        </p>
        <header className="mx-auto w-full max-w-6xl px-3 pt-3">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-1 pb-3">
            <p className="text-base font-semibold leading-snug text-foreground md:text-lg">{d.slogan}</p>
            <HeaderTools locale={l} />
          </div>
          <div className="flex items-center gap-4 rounded-xl border border-border bg-surface px-4 py-3">
            {/* Logo sits at the left edge in both languages (last item in RTL, first in LTR). */}
            <Link href={`/${l}/`} aria-label={`FLYNORTH – ${d.siteDesc}`} className="shrink-0 rtl:order-last">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt="FLYNORTH" width={245} height={191} className="h-14 w-auto dark:invert" />
            </Link>
            <div className="min-w-0 flex-1">
              <Nav locale={l} />
            </div>
          </div>
        </header>
        <div className="flex min-w-0 flex-1 flex-col">
          <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
            {children}
            <p className="mt-12 text-sm text-muted">
              {l === "fa" ? "تاریخ آخرین تغییر" : "Date modified"}: <time dateTime={BUILT} dir="ltr">{BUILT}</time>
            </p>
          </main>
          <footer className="bg-navy-2 text-on-navy">
            <div className="mx-auto max-w-6xl px-4 py-8">
              <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                {[
                  ["", d.nav.news],
                  ["statistics/", d.nav.dashboard],
                  ["provinces/", d.nav.provinces],
                  ["directory/", d.nav.directory],
                  ["screening/", d.nav.screening],
                  ["score/", l === "fa" ? "ارزیابی امتیاز" : "Score check"],
                  ["medical-roadmap/", l === "fa" ? "نقشه راه پزشکان" : "Roadmap for doctors"],
                  ["about/", d.nav.about],
                  ["privacy/", l === "fa" ? "حریم خصوصی" : "Privacy"],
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
