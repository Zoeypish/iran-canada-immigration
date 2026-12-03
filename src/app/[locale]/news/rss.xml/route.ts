import { isLocale, locales, t } from "@/lib/i18n";
import { stories, storyText, TOPICS } from "@/lib/news";
import { abs } from "@/lib/seo";

export const dynamic = "force-static";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET(_req: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return new Response("Not found", { status: 404 });
  const d = t(locale);
  const items = stories()
    .filter((s) => locale === "en" || s.title_fa)
    .slice(0, 50)
    .map((s) => {
      const tx = storyText(s, locale);
      const link = abs(`/${locale}/news/${s.slug}/`);
      return `<item><title>${esc(tx.title)}</title><link>${link}</link><guid isPermaLink="true">${link}</guid><pubDate>${new Date(`${s.published}T12:00:00Z`).toUTCString()}</pubDate><category>${esc(TOPICS[s.topic][locale].name)}</category><description>${esc(tx.summary)}</description></item>`;
    })
    .join("");
  const title = locale === "fa" ? "اخبار مهاجرت کانادا" : "Canada immigration news";
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${esc(`${title} · ${d.siteShort}`)}</title><link>${abs(`/${locale}/news/`)}</link><atom:link href="${abs(`/${locale}/news/rss.xml`)}" rel="self" type="application/rss+xml"/><description>${esc(d.tagline)}</description><language>${locale}</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
