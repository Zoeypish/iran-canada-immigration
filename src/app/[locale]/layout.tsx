import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import Link from "next/link";
import { notFound } from "next/navigation";
import "../globals.css";
import { dir, isLocale, locales, t, type Locale } from "@/lib/i18n";
import { Nav } from "@/components/Nav";
import { JsonLd, organizationJsonLd, SITE_URL } from "@/lib/seo";

const vazirmatn = Vazirmatn({ subsets: ["arabic", "latin"], variable: "--font-vazirmatn", display: "swap" });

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
    <html lang={l} dir={dir(l)} className={vazirmatn.variable}>
      <body className="min-h-screen antialiased">
        <JsonLd data={organizationJsonLd(l)} />
        <header className="border-b border-border bg-surface">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4">
            <Link href={`/${l}/`} className="w-full text-lg font-bold text-foreground md:w-auto">
              {d.siteName}
            </Link>
            <Nav locale={l} />
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <footer className="border-t border-border bg-surface">
          <div className="mx-auto max-w-6xl space-y-2 px-4 py-6 text-sm text-muted">
            <p>{d.disclaimer}</p>
            <p>
              {l === "fa" ? "داده‌ها تحت " : "Data under the "}
              <a className="underline" href="https://open.canada.ca/en/open-government-licence-canada">
                Open Government Licence – Canada
              </a>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
