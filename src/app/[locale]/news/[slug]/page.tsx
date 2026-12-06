import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EligibilityCta } from "@/components/eligibility/EligibilityCta";
import { ScoreCta, ScoreStickyBar } from "@/components/score/ScoreCta";
import { Breadcrumbs, LeadStory, newsLabels, SectionHead, StoryCard, StoryImage, storyPath, TopicLabel, TopicStrip, topicPath } from "@/components/news";
import { Notice } from "@/components/ui";
import { locales, t, type Locale } from "@/lib/i18n";
import {
  hasPersian,
  isTopic,
  newsDate,
  photoFor,
  photoUrl,
  PROVINCE_NAMES,
  related,
  stories,
  storiesInTopic,
  storyBySlug,
  storyText,
  TOPIC_KEYS,
  TOPICS,
  type Story,
  type TopicKey,
} from "@/lib/news";
import { abs, breadcrumbJsonLd, JsonLd, pageMeta, SITE_URL } from "@/lib/seo";

type Params = { params: Promise<{ locale: Locale; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  const slugs = [...TOPIC_KEYS, ...stories().map((s) => s.slug)];
  return locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale: l, slug } = await params;
  if (isTopic(slug)) {
    const topic = TOPICS[slug][l];
    return pageMeta({ locale: l, rest: `news/${slug}/`, title: topic.seoTitle, description: topic.intro.slice(0, 158) });
  }
  const s = storyBySlug(slug);
  if (!s) return {};
  const tx = storyText(s, l);
  const photo = photoFor(s);
  return pageMeta({
    locale: l,
    rest: `news/${s.slug}/`,
    title: tx.title,
    description: tx.summary.slice(0, 160),
    type: "article",
    publishedTime: s.published,
    modifiedTime: s.briefed_at?.slice(0, 10) ?? s.published,
    section: TOPICS[s.topic][l].name,
    image: photo ? { url: photoUrl(photo, 1200, 675), width: 1200, height: 675, alt: photo.alt } : undefined,
    // A Persian page that still shows English text stays out of search until it is translated.
    noindex: l === "fa" && !hasPersian(s),
    available: hasPersian(s) ? locales : ["en"],
  });
}

export default async function NewsSlug({ params }: Params) {
  const { locale: l, slug } = await params;
  if (isTopic(slug)) return <TopicHub l={l} topic={slug} />;
  const s = storyBySlug(slug);
  if (!s) notFound();
  return <StoryPage l={l} s={s} />;
}

function TopicHub({ l, topic }: { l: Locale; topic: TopicKey }) {
  const L = newsLabels[l];
  const T = TOPICS[topic][l];
  const items = storiesInTopic(topic);
  const [lead, ...rest] = items;
  return (
    <div>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: t(l).siteShort, path: `/${l}/` },
            { name: L.news, path: `/${l}/` },
            { name: T.name, path: topicPath(l, topic) },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: T.seoTitle,
            description: T.intro,
            inLanguage: l,
            url: abs(topicPath(l, topic)),
            mainEntity: {
              "@type": "ItemList",
              itemListElement: items.slice(0, 30).map((s, i) => ({ "@type": "ListItem", position: i + 1, url: abs(storyPath(l, s)) })),
            },
          },
        ]}
      />
      <TopicStrip l={l} active={topic} />
      <Breadcrumbs items={[{ name: L.news, href: `/${l}/` }, { name: T.name }]} />
      <header className="mb-8 max-w-3xl">
        <h1 className="text-2xl font-bold md:text-3xl">{T.seoTitle}</h1>
        <p className="mt-3 leading-8 text-muted">{T.intro}</p>
        <p className="mt-2 text-xs text-muted">{L.count(items.length)}</p>
      </header>
      {topic === "express-entry" && (
        <div className="mb-8">
          <ScoreCta l={l} from="news/express-entry" variant="banner" />
        </div>
      )}
      {!lead && <Notice>{L.empty}</Notice>}
      {lead && (
        <div className="grid gap-8">
          <div className="max-w-3xl">
            <LeadStory story={lead} l={l} />
          </div>
          {rest.length > 0 && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {rest.map((s) => (
                <StoryCard key={s.slug} story={s} l={l} />
              ))}
            </div>
          )}
        </div>
      )}
      <section className="mt-12" aria-labelledby="other-topics">
        <SectionHead id="other-topics" title={L.topics} l={l} />
        <ul className="flex flex-wrap gap-2 text-sm">
          {TOPIC_KEYS.filter((k) => k !== topic).map((k) => (
            <li key={k}>
              <Link href={topicPath(l, k)} className="inline-block rounded-full border border-border px-3 py-1 hover:border-accent hover:text-accent">
                {TOPICS[k][l].name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Paragraphs({ text, lang }: { text: string; lang: string }) {
  return (
    <>
      {text
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p, i) => (
          <p key={i} lang={lang} className="leading-8">
            {p}
          </p>
        ))}
    </>
  );
}

function StoryPage({ l, s }: { l: Locale; s: Story }) {
  const L = newsLabels[l];
  const tx = storyText(s, l);
  const other: Locale = l === "fa" ? "en" : "fa";
  const showOther = other === "en" || hasPersian(s);
  const photo = photoFor(s);
  const rel = related(s);
  const englishFallback = l === "fa" && !tx.translated;
  const url = abs(storyPath(l, s));

  return (
    <div>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: t(l).siteShort, path: `/${l}/` },
            { name: L.news, path: `/${l}/` },
            { name: TOPICS[s.topic][l].name, path: topicPath(l, s.topic) },
            { name: tx.title, path: storyPath(l, s) },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "NewsArticle",
            mainEntityOfPage: url,
            url,
            headline: tx.title.slice(0, 110),
            description: tx.summary,
            inLanguage: tx.lang,
            datePublished: s.published,
            dateModified: s.briefed_at ?? s.published,
            articleSection: TOPICS[s.topic][l].name,
            image: photo ? [photoUrl(photo, 1200, 675), photoUrl(photo, 1200, 900), photoUrl(photo, 1200, 1200)] : [abs("/og-default.png")],
            author: { "@type": "Organization", name: t(l).siteName, url: abs(`/${l}/about/`) },
            publisher: { "@id": `${SITE_URL}/#organization` },
            isBasedOn: s.url,
            ...(s.provinces.length ? { contentLocation: s.provinces.map((p) => ({ "@type": "AdministrativeArea", name: PROVINCE_NAMES[p]?.en ?? p })) } : {}),
          },
        ]}
      />
      <Breadcrumbs
        items={[
          { name: L.news, href: `/${l}/` },
          { name: TOPICS[s.topic][l].name, href: topicPath(l, s.topic) },
        ]}
      />
      <article className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="grid min-w-0 content-start gap-4">
          <TopicLabel story={s} l={l} />
          <h1 className="text-2xl font-bold leading-snug text-balance md:text-4xl rtl:leading-[1.55]" lang={tx.lang} dir={tx.lang === "fa" ? "rtl" : "ltr"}>
            {tx.title}
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
            <span>
              {L.published}: <time dateTime={s.published}>{newsDate(s.published, l)}</time>
            </span>
            {showOther && (
              <Link href={storyPath(other, s)} hrefLang={other} lang={other} className="underline">
                {L.other}
              </Link>
            )}
          </div>
          {l === "fa" && tx.translated && (
            <p className="text-xs font-semibold text-warn">{s.reviewed ? L.reviewed : L.machine}</p>
          )}
          <StoryImage story={s} l={l} width={820} priority credit />
          {englishFallback && <Notice>{L.englishOnly}</Notice>}
          <div className="grid max-w-prose gap-4" dir={tx.lang === "fa" ? "rtl" : "ltr"}>
            <p className="text-lg leading-8" lang={tx.lang}>
              {tx.summary}
            </p>
            {tx.points.length > 0 && (
              <section className="rounded-lg border border-border bg-surface p-4">
                <h2 className="mb-2 font-bold">{L.keyPoints}</h2>
                <ul className="list-disc space-y-1.5 ps-5 leading-7" lang={tx.lang}>
                  {tx.points.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </section>
            )}
            {s.topic === "express-entry" && <ScoreCta l={l} from={`news/${s.slug}`} />}
            {tx.brief && <Paragraphs text={tx.brief} lang={tx.lang} />}
          </div>
          {s.topic === "express-entry" && <ScoreStickyBar l={l} from={`news/${s.slug}`} />}
          <div className="max-w-prose rounded-lg bg-accent-soft p-4 text-sm leading-7">
            <div className="font-semibold">{L.source}</div>
            <a href={s.url} className="text-accent underline" lang="en">
              {L.readOriginal}
            </a>
            <p className="mt-2 text-xs text-muted">{L.disclaimer}</p>
          </div>
          {s.provinces.length > 0 && (
            <p className="text-sm text-muted">
              {L.provinces}:{" "}
              {s.provinces.map((p, i) => (
                <span key={p}>
                  {i > 0 && (l === "fa" ? "، " : ", ")}
                  <Link href={`/${l}/provinces/${p}/`} className="text-accent underline">
                    {PROVINCE_NAMES[p]?.[l] ?? p}
                  </Link>
                </span>
              ))}
            </p>
          )}
        </div>
        <aside className="grid content-start gap-5">
          {(s.topic === "express-entry" || s.provinces.length > 0) && <EligibilityCta l={l} topic={s.topic} province={s.provinces[0]} />}
          {rel.length > 0 && (
            <section aria-labelledby="related-heading">
              <SectionHead id="related-heading" title={L.related} l={l} />
              <div className="grid gap-5">
                {rel.map((r) => (
                  <StoryCard key={r.slug} story={r} l={l} />
                ))}
              </div>
            </section>
          )}
          <Link href={topicPath(l, s.topic)} className="text-sm font-semibold text-accent hover:underline">
            {TOPICS[s.topic][l].name} · {L.more} {L.arrow}
          </Link>
        </aside>
      </article>
    </div>
  );
}

