import { locales, t } from "@/lib/i18n";
import { hasPersian, stories, storyText } from "@/lib/news";
import { abs } from "@/lib/seo";

// Google News sitemap: stories from the last two days only, in each language they exist in.
export const dynamic = "force-static";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function GET() {
  const cutoff = new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10);
  const urls = stories()
    .filter((s) => s.published >= cutoff)
    .flatMap((s) =>
      locales
        .filter((l) => l === "en" || hasPersian(s))
        .map((l) => {
          const tx = storyText(s, l);
          return `<url><loc>${abs(`/${l}/news/${s.slug}/`)}</loc><news:news><news:publication><news:name>${esc(t(l).siteName)}</news:name><news:language>${l}</news:language></news:publication><news:publication_date>${s.published}</news:publication_date><news:title>${esc(tx.title)}</news:title></news:news></url>`;
        }),
    )
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${urls}</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
