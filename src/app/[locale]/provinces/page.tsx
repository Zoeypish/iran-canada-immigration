import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/news";
import { t, type Locale } from "@/lib/i18n";
import { newsDate } from "@/lib/news";
import { drawStatus, programs, provinceName, provinceNews } from "@/lib/provinces";
import { abs, breadcrumbJsonLd, JsonLd, pageMeta } from "@/lib/seo";
import { PL } from "./labels";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale: l } = await params;
  return pageMeta({ locale: l, rest: "provinces/", title: PL[l].title, description: PL[l].description });
}

export default async function Provinces({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale: l } = await params;
  const L = PL[l];
  const fmt = (n: number | null) => (n == null ? "–" : n.toLocaleString(l === "fa" ? "fa-IR" : "en-CA"));
  return (
    <div>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: t(l).siteShort, path: `/${l}/` },
            { name: L.nav, path: `/${l}/provinces/` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: L.title,
            description: L.description,
            inLanguage: l,
            url: abs(`/${l}/provinces/`),
          },
        ]}
      />
      <Breadcrumbs items={[{ name: t(l).siteShort, href: `/${l}/` }, { name: L.nav }]} />
      <header className="mb-8 max-w-3xl">
        <h1 className="text-2xl font-bold md:text-3xl">{L.h1}</h1>
        <p className="mt-3 leading-8 text-muted">{L.intro}</p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {programs().map((p) => {
          const st = drawStatus(p.key);
          const last = st?.draws?.[0];
          const news = provinceNews(p.key).length;
          return (
            <li key={p.key} className="grid content-start gap-2 rounded-lg border border-border bg-surface p-4">
              <h2 className="text-lg font-bold">
                <Link href={`/${l}/provinces/${p.key}/`} className="hover:underline">
                  {provinceName(p.key, l)}
                </Link>{" "}
                {p.program && <span className="text-xs font-bold text-accent">{p.program}</span>}
              </h2>
              {last ? (
                <div className="flex gap-5 text-sm text-muted">
                  <div>
                    <b className="block text-xl tabular-nums text-foreground">{fmt(last.invited)}</b>
                    {L.invited}
                  </div>
                  <div>
                    <b className="block text-xl tabular-nums text-foreground">{fmt(last.min_score)}</b>
                    {L.minScore}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted">{p.program ? L.noDraws : L.noProgram}</p>
              )}
              <div className="text-xs text-muted">
                {last && (
                  <>
                    {L.lastDraw}: {newsDate(last.date, l)} ·{" "}
                  </>
                )}
                {L.newsCount(news)}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
