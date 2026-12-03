import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, SectionHead, StoryCard } from "@/components/news";
import { Notice } from "@/components/ui";
import { EligibilityCta } from "@/components/eligibility/EligibilityCta";
import { locales, t, type Locale } from "@/lib/i18n";
import { newsDate, photoUrl, UTM } from "@/lib/news";
import { drawStatus, programByKey, programs, provinceName, provinceNews, provincePhoto } from "@/lib/provinces";
import { abs, breadcrumbJsonLd, JsonLd, pageMeta } from "@/lib/seo";
import { PL } from "../labels";

type Params = { params: Promise<{ locale: Locale; province: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => programs().map((p) => ({ locale, province: p.key })));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale: l, province } = await params;
  const p = programByKey(province);
  if (!p) return {};
  const name = provinceName(p.key, l);
  const title = p.program
    ? l === "fa"
      ? `مهاجرت به ${name}: ${p.program_name.fa} و آخرین دعوت‌ها`
      : `${name} immigration: ${p.program} draws and news`
    : l === "fa"
      ? `مهاجرت به ${name}`
      : `${name} immigration news`;
  const photo = provincePhoto(p.key);
  return pageMeta({
    locale: l,
    rest: `provinces/${p.key}/`,
    title,
    description: p.overview[l].slice(0, 158),
    image: photo ? { url: photoUrl(photo, 1200, 675), width: 1200, height: 675, alt: photo.alt } : undefined,
  });
}

export default async function ProvincePage({ params }: Params) {
  const { locale: l, province } = await params;
  const p = programByKey(province);
  if (!p) notFound();
  const L = PL[l];
  const name = provinceName(p.key, l);
  const st = drawStatus(p.key);
  const draws = st?.draws ?? [];
  const news = provinceNews(p.key);
  const photo = provincePhoto(p.key);
  const fmt = (n: number | null) => (n == null ? "–" : n.toLocaleString(l === "fa" ? "fa-IR" : "en-CA"));
  const monthly = st?.monthly;

  return (
    <div>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: t(l).siteShort, path: `/${l}/` },
            { name: L.nav, path: `/${l}/provinces/` },
            { name, path: `/${l}/provinces/${p.key}/` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name,
            inLanguage: l,
            url: abs(`/${l}/provinces/${p.key}/`),
            about: { "@type": "AdministrativeArea", name: provinceName(p.key, "en"), containedInPlace: { "@type": "Country", name: "Canada" } },
          },
        ]}
      />
      <Breadcrumbs items={[{ name: L.nav, href: `/${l}/provinces/` }, { name }]} />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="grid min-w-0 content-start gap-6">
          <header>
            <h1 className="text-2xl font-bold md:text-3xl">
              {l === "fa" ? `مهاجرت به ${name}` : `Immigrating to ${name}`}
            </h1>
            {p.program && (
              <p className="mt-1 text-sm font-semibold text-accent">
                {p.program_name[l]} ({p.program})
              </p>
            )}
          </header>
          {photo && (
            <figure className="m-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photoUrl(photo, 900)} width={900} height={506} alt={photo.alt || name} className="aspect-video w-full rounded object-cover" style={{ backgroundColor: photo.color }} />
              <figcaption className="mt-1 text-xs text-muted">
                <a className="underline" href={`${photo.photographer_url}?${UTM}`} rel="nofollow">
                  {photo.photographer}
                </a>{" "}
                ·{" "}
                <a className="underline" href={`https://unsplash.com/?${UTM}`} rel="nofollow">
                  Unsplash
                </a>
              </figcaption>
            </figure>
          )}
          <section aria-labelledby="overview">
            <h2 id="overview" className="mb-2 text-lg font-bold">
              {L.overview}
            </h2>
            <p className="max-w-prose leading-8">{p.overview[l]}</p>
            <a href={p.official_url} className="mt-2 inline-block text-sm text-accent underline">
              {L.official}
            </a>
          </section>
          {monthly && (
            <section aria-labelledby="monthly" className="rounded-lg bg-accent-soft p-4">
              <h2 id="monthly" className="mb-1 font-bold">
                {L.monthly}
              </h2>
              <p className="leading-8">{l === "fa" ? monthly.summary_fa : monthly.summary_en}</p>
              {l === "fa" && <p className="mt-1 text-xs font-semibold text-warn">{L.machine}</p>}
            </section>
          )}
          {p.program && (
            <section aria-labelledby="draws">
              <SectionHead id="draws" title={L.draws} l={l} />
              {st?.status === "error" && draws.length > 0 && <Notice tone="warn">{L.statusError}</Notice>}
              {draws.length === 0 && <Notice>{p.draws_url ? L.statusNoTable : L.statusNoSource}</Notice>}
              {draws.length > 0 && (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[480px] text-sm">
                    <thead>
                      <tr className="border-b border-border text-start text-muted">
                        <th className="py-2 text-start font-semibold">{L.date}</th>
                        <th className="py-2 text-start font-semibold">{L.stream}</th>
                        <th className="py-2 text-end font-semibold">{L.invited}</th>
                        <th className="py-2 text-end font-semibold">{L.minScore}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {draws.slice(0, 15).map((d, i) => (
                        <tr key={i} className="border-b border-border">
                          <td className="py-2 whitespace-nowrap">{newsDate(d.date, l)}</td>
                          <td className="py-2" lang="en">
                            {d.stream || "–"}
                          </td>
                          <td className="py-2 text-end tabular-nums">{fmt(d.invited)}</td>
                          <td className="py-2 text-end tabular-nums">{fmt(d.min_score)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <p className="mt-2 text-xs text-muted">
                {L.source}:{" "}
                <a className="underline" href={p.draws_url || p.official_url}>
                  {p.program_name.en}
                </a>
                {st?.checked_at && (
                  <>
                    {" "}
                    · {L.checked}: {newsDate(st.checked_at, l)}
                  </>
                )}
              </p>
            </section>
          )}
          <section aria-labelledby="pnews">
            <SectionHead id="pnews" title={L.news} l={l} />
            {news.length === 0 ? (
              <p className="text-sm text-muted">{L.noNews}</p>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {news.slice(0, 9).map((s) => (
                  <StoryCard key={s.slug} story={s} l={l} />
                ))}
              </div>
            )}
          </section>
        </div>
        <aside className="grid content-start gap-5">
          <EligibilityCta l={l} province={p.key} />
          <div>
          <SectionHead title={L.others} l={l} />
          <ul className="grid gap-1.5 text-sm">
            {programs()
              .filter((o) => o.key !== p.key)
              .map((o) => (
                <li key={o.key}>
                  <Link href={`/${l}/provinces/${o.key}/`} className="hover:text-accent hover:underline">
                    {provinceName(o.key, l)}
                  </Link>
                  {o.program && <span className="text-xs text-muted"> · {o.program}</span>}
                </li>
              ))}
          </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
