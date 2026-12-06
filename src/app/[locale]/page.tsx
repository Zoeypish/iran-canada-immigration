import type { Metadata } from "next";
import Link from "next/link";
import { Notice } from "@/components/ui";
import { ScoreCta } from "@/components/score/ScoreCta";
import { LatestList, LeadStory, newsLabels, SectionHead, StoryCard, TopicStrip, topicPath } from "@/components/news";
import { t, type Locale } from "@/lib/i18n";
import { stories, storiesInTopic, TOPIC_KEYS, TOPICS } from "@/lib/news";
import { abs, breadcrumbJsonLd, JsonLd, pageMeta } from "@/lib/seo";
import { storyPath } from "@/components/news";
import { programs, provinceName } from "@/lib/provinces";

const COPY = {
  fa: {
    title: "اخبار مهاجرت کانادا",
    h1: "اخبار مهاجرت کانادا به فارسی",
    description: "تازه‌ترین اخبار رسمی مهاجرت کانادا به فارسی: اکسپرس انتری، ویزای تحصیلی، پناهندگی، شهروندی و هشدار مشاوران، با پیوند به متن رسمی دولت کانادا.",
  },
  en: {
    title: "Canada immigration news",
    h1: "Canada immigration news",
    description: "The latest official Canadian immigration news: Express Entry, study permits, asylum, citizenship and consultant alerts, each linked to the Government of Canada release.",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale: l } = await params;
  return { ...pageMeta({ locale: l, rest: "", title: COPY[l].title, description: COPY[l].description }), title: { absolute: `${COPY[l].title} · ${t(l).siteShort}` } };
}

const MORE = {
  fa: {
    provinces: "استان‌ها",
    provincesIntro: "برنامه‌های نامزدی استانی (PNP)، آخرین دعوت‌ها و اخبار هر استان و قلمرو.",
    allProvinces: "همه استان‌ها",
    screening: "بررسی امنیتی",
    screeningIntro: "چرا پرونده‌های ایرانیان ممکن است طولانی‌تر شود، و وضعیت فعلی اقدامات ویژه دولت کانادا برای اتباع ایران.",
    readScreening: "درباره بررسی امنیتی بخوانید",
  },
  en: {
    provinces: "Provinces",
    provincesIntro: "Provincial Nominee Programs (PNP), the latest invitation rounds and news for each province and territory.",
    allProvinces: "All provinces",
    screening: "Security screening",
    screeningIntro: "Why files from Iranian nationals can take longer, and where Canada's special measures for Iranian nationals stand now.",
    readScreening: "Read about security screening",
  },
};

export default async function Home({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale: l } = await params;
  const L = newsLabels[l];
  const all = stories();
  const [lead, ...rest] = all;
  const secondary = rest.slice(0, 2);
  const latest = rest.slice(2, 7);
  const rows = TOPIC_KEYS.map((key) => ({ key, items: storiesInTopic(key).slice(0, 4) })).filter((r) => r.items.length);

  return (
    <div>
      <JsonLd
        data={[
          breadcrumbJsonLd([{ name: t(l).siteShort, path: `/${l}/` }]),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: COPY[l].title,
            description: COPY[l].description,
            inLanguage: l,
            url: abs(`/${l}/`),
            mainEntity: {
              "@type": "ItemList",
              itemListElement: all.slice(0, 20).map((s, i) => ({ "@type": "ListItem", position: i + 1, url: abs(storyPath(l, s)) })),
            },
          },
        ]}
      />
      <TopicStrip l={l} />
      <h1 className="sr-only">{COPY[l].h1}</h1>
      {!lead && <Notice>{L.empty}</Notice>}
      {lead && (
        <section className="grid gap-6 md:grid-cols-4" aria-label={L.latest}>
          <div className="md:col-span-2 md:row-span-2">
            <LeadStory story={lead} l={l} />
          </div>
          {secondary.map((s) => (
            <StoryCard key={s.slug} story={s} l={l} headingLevel={2} />
          ))}
          <div className="md:col-span-2">
            <LatestList items={latest} l={l} />
          </div>
        </section>
      )}
      <div className="mt-8">
        <ScoreCta l={l} from="home" variant="banner" />
      </div>
      <div className="mt-10 grid gap-10">
        {rows.map((r) => (
          <section key={r.key} aria-labelledby={`row-${r.key}`}>
            <SectionHead id={`row-${r.key}`} title={TOPICS[r.key][l].name} href={topicPath(l, r.key)} l={l} />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {r.items.map((s) => (
                <StoryCard key={s.slug} story={s} l={l} />
              ))}
            </div>
          </section>
        ))}
      </div>
      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        <section aria-labelledby="home-provinces" className="rounded-xl border border-border bg-surface p-5 lg:col-span-2">
          <SectionHead id="home-provinces" title={MORE[l].provinces} l={l} />
          <p className="mb-4 text-sm leading-7 text-muted">{MORE[l].provincesIntro}</p>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
            {programs().map((p) => (
              <li key={p.key}>
                <Link className="text-link underline hover:text-link-hover" href={`/${l}/provinces/${p.key}/`}>
                  {provinceName(p.key, l)}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm">
            <Link className="font-semibold text-link hover:underline" href={`/${l}/provinces/`}>
              {MORE[l].allProvinces}
            </Link>
          </p>
        </section>
        <section aria-labelledby="home-screening" className="rounded-xl border border-border bg-surface p-5">
          <SectionHead id="home-screening" title={MORE[l].screening} l={l} />
          <p className="mb-4 text-sm leading-7 text-muted">{MORE[l].screeningIntro}</p>
          <Link className="inline-block rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-on-navy hover:opacity-90" href={`/${l}/screening/`}>
            {MORE[l].readScreening}
          </Link>
        </section>
      </div>
      <p className="mt-10 text-xs text-muted">
        <a className="underline" href={`/${l}/news/rss.xml`}>
          {L.rss}
        </a>
      </p>
    </div>
  );
}
