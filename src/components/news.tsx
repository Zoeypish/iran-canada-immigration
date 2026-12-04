import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { newsDate, photoFor, photoUrl, storyText, TOPICS, UTM, type Story } from "@/lib/news";

export const newsLabels = {
  fa: {
    news: "اخبار",
    home: "خانه",
    latest: "تازه‌ترین‌ها",
    more: "خبرهای بیشتر",
    topics: "موضوع‌ها",
    photo: "عکس",
    on: "در",
    illustrative: "عکس تزئینی است",
    source: "منبع رسمی",
    readOriginal: "متن کامل اطلاعیه در سایت دولت کانادا",
    keyPoints: "نکته‌های اصلی",
    related: "خبرهای مرتبط",
    machine: "ترجمه ماشینی از متن رسمی انگلیسی",
    reviewed: "بازبینی‌شده توسط ویراستار",
    englishOnly: "ترجمه فارسی این خبر به‌زودی منتشر می‌شود. متن انگلیسی:",
    other: "English version",
    published: "تاریخ انتشار",
    provinces: "استان‌ها",
    count: (n: number) => `${n.toLocaleString("fa-IR")} خبر`,
    arrow: "←",
    empty: "هنوز خبری در این بخش نیست.",
    disclaimer: "این خلاصه فقط اطلاع‌رسانی است و مشاوره حقوقی نیست. ملاک، متن رسمی دولت کانادا است.",
    rss: "خبرخوان (RSS)",
  },
  en: {
    news: "News",
    home: "Home",
    latest: "Latest",
    more: "More stories",
    topics: "Topics",
    photo: "Photo",
    on: "on",
    illustrative: "Illustrative photo",
    source: "Official source",
    readOriginal: "Full release on canada.ca",
    keyPoints: "Key points",
    related: "Related stories",
    machine: "",
    reviewed: "",
    englishOnly: "",
    other: "نسخه فارسی",
    published: "Published",
    provinces: "Provinces",
    count: (n: number) => `${n} ${n === 1 ? "story" : "stories"}`,
    arrow: "→",
    empty: "No stories in this section yet.",
    disclaimer: "This summary is information only, not legal advice. The official Government of Canada text prevails.",
    rss: "RSS feed",
  },
} as const;

export const storyPath = (l: Locale, s: Story) => `/${l}/news/${s.slug}/`;
export const topicPath = (l: Locale, key: string) => `/${l}/news/${key}/`;

const PANEL: Record<string, string> = {
  "express-entry": "bg-[color:var(--chart-1)]",
  study: "bg-[color:var(--chart-3)]",
  family: "bg-[color:var(--chart-4)]",
  refugees: "bg-[color:var(--chart-2)]",
  citizenship: "bg-[color:var(--chart-5)]",
  "visas-travel": "bg-[color:var(--chart-3)]",
  "fraud-alerts": "bg-[color:var(--warn)]",
  policy: "bg-[color:var(--chart-1)]",
};

/** The story's photo, or a plain topic panel when the photo library is empty. */
export function StoryImage({ story, l, width, priority = false, credit = false }: { story: Story; l: Locale; width: number; priority?: boolean; credit?: boolean }) {
  const photo = photoFor(story);
  const L = newsLabels[l];
  const topic = TOPICS[story.topic][l].name;
  if (!photo) {
    // Story pages skip the placeholder; listings keep it so the grid stays even.
    if (credit) return null;
    return (
      <div className={`relative flex aspect-video w-full items-end overflow-hidden rounded ${PANEL[story.topic]}`} aria-hidden="true">
        <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,transparent_0_14px,rgba(255,255,255,.08)_14px_28px)]" />
      </div>
    );
  }
  const alt = photo.alt || topic;
  return (
    <figure className="m-0">
      {/* Unsplash serves the image; its API terms ask apps to show photos from its servers. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photoUrl(photo, width)}
        srcSet={[480, 800, 1200].filter((w) => w <= width * 2).map((w) => `${photoUrl(photo, w)} ${w}w`).join(", ")}
        sizes={`(max-width: 768px) 100vw, ${width}px`}
        width={width}
        height={Math.round((width * 9) / 16)}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        className="aspect-video w-full rounded object-cover"
        style={{ backgroundColor: photo.color }}
      />
      {credit && (
        <figcaption className="mt-1 text-xs text-muted">
          {L.illustrative} · {L.photo}:{" "}
          <a className="underline" href={`${photo.photographer_url}?${UTM}`} rel="nofollow">
            {photo.photographer}
          </a>{" "}
          {L.on}{" "}
          <a className="underline" href={`https://unsplash.com/?${UTM}`} rel="nofollow">
            Unsplash
          </a>
        </figcaption>
      )}
    </figure>
  );
}

export function TopicLabel({ story, l }: { story: Story; l: Locale }) {
  return (
    <Link href={topicPath(l, story.topic)} className="text-xs font-bold tracking-wide text-accent hover:underline ltr:uppercase">
      {TOPICS[story.topic][l].name}
    </Link>
  );
}

export function Meta({ story, l }: { story: Story; l: Locale }) {
  return (
    <div className="text-xs text-muted">
      <time dateTime={story.published}>{newsDate(story.published, l)}</time>
    </div>
  );
}

function Headline({ story, l, className }: { story: Story; l: Locale; className: string }) {
  const tx = storyText(story, l);
  return (
    <Link href={storyPath(l, story)} className="hover:underline" lang={tx.lang} dir={tx.lang === "fa" ? "rtl" : "ltr"}>
      <span className={className}>{tx.title}</span>
    </Link>
  );
}

export function LeadStory({ story, l }: { story: Story; l: Locale }) {
  const tx = storyText(story, l);
  return (
    <article className="grid content-start gap-3">
      <StoryImage story={story} l={l} width={760} priority />
      <TopicLabel story={story} l={l} />
      <h2 className="text-2xl font-bold leading-snug text-balance md:text-3xl rtl:leading-[1.6]">
        <Headline story={story} l={l} className="" />
      </h2>
      <p className="max-w-prose leading-7 text-muted" lang={tx.lang}>
        {tx.summary}
      </p>
      <Meta story={story} l={l} />
    </article>
  );
}

export function StoryCard({ story, l, headingLevel = 3 }: { story: Story; l: Locale; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="grid min-w-0 content-start gap-2">
      <StoryImage story={story} l={l} width={400} />
      <TopicLabel story={story} l={l} />
      <H className="font-semibold leading-snug text-balance rtl:leading-[1.7]">
        <Headline story={story} l={l} className="" />
      </H>
      <Meta story={story} l={l} />
    </article>
  );
}

export function LatestList({ items, l }: { items: Story[]; l: Locale }) {
  const L = newsLabels[l];
  return (
    <aside className="border-t-[3px] border-foreground pt-3" aria-labelledby="latest-heading">
      <h2 id="latest-heading" className="mb-1 text-sm font-bold">
        {L.latest}
      </h2>
      <ol className="divide-y divide-border">
        {items.map((s, i) => (
          <li key={s.slug} className="flex gap-3 py-2.5">
            <span className="min-w-5 text-xl font-extrabold leading-none text-accent">{(i + 1).toLocaleString(l === "fa" ? "fa-IR" : "en-CA")}</span>
            <div className="grid gap-1">
              <Headline story={s} l={l} className="text-sm font-semibold leading-6" />
              <Meta story={s} l={l} />
            </div>
          </li>
        ))}
      </ol>
    </aside>
  );
}

export function SectionHead({ title, href, l, id }: { title: string; href?: string; l: Locale; id?: string }) {
  const L = newsLabels[l];
  return (
    <div className="mb-4 flex items-baseline justify-between gap-3 border-t-[3px] border-foreground pt-2.5">
      <h2 id={id} className="text-xl font-bold">
        {href ? (
          <Link href={href} className="hover:underline">
            {title}
          </Link>
        ) : (
          title
        )}
      </h2>
      {href && (
        <Link href={href} className="shrink-0 text-sm font-semibold text-accent hover:underline">
          {L.more} {L.arrow}
        </Link>
      )}
    </div>
  );
}

export function TopicStrip({ l, active }: { l: Locale; active?: string }) {
  const L = newsLabels[l];
  return (
    <nav aria-label={L.topics} className="-mx-4 mb-6 overflow-x-auto border-b border-border px-4">
      <ul className="flex gap-5 whitespace-nowrap text-sm font-semibold">
        <li>
          <Link href={`/${l}/news/`} className={`inline-block border-b-[3px] py-2.5 ${!active ? "border-accent text-accent" : "border-transparent hover:text-accent"}`}>
            {L.news}
          </Link>
        </li>
        {Object.entries(TOPICS).map(([key, t]) => (
          <li key={key}>
            <Link
              href={topicPath(l, key)}
              aria-current={active === key ? "page" : undefined}
              className={`inline-block border-b-[3px] py-2.5 ${active === key ? "border-accent text-accent" : "border-transparent hover:text-accent"}`}
            >
              {t[l].name}
            </Link>
          </li>
        ))}
        <li>
          <Link href={`/${l}/provinces/`} className="inline-block border-b-[3px] border-transparent py-2.5 hover:text-accent">
            {l === "fa" ? "استان‌ها" : "Provinces"}
          </Link>
        </li>
      </ul>
    </nav>
  );
}

export function Breadcrumbs({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
      <ol className="flex flex-wrap gap-1.5">
        {items.map((it, i) => (
          <li key={i} className="flex gap-1.5">
            {i > 0 && <span aria-hidden="true">›</span>}
            {it.href ? (
              <Link href={it.href} className="text-link underline hover:text-link-hover">
                {it.name}
              </Link>
            ) : (
              <span aria-current="page">{it.name}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
