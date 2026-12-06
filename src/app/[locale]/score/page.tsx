import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/news";
import { QuickScore } from "@/components/score/QuickScore";
import { formatDate, t, type Locale } from "@/lib/i18n";
import { cutoffs } from "@/lib/eligibility/data";
import { sl } from "@/lib/score/labels";
import { abs, breadcrumbJsonLd, JsonLd, pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale: l } = await params;
  const S = sl(l);
  return pageMeta({ locale: l, rest: "score/", title: S.title, description: S.description });
}

const DRAW_NAMES: Record<string, { fa: string; en: string }> = {
  pnp: { fa: "نامزدی استانی (PNP)", en: "Provincial Nominee Program" },
  cec: { fa: "تجربه کاری کانادا (CEC)", en: "Canadian Experience Class" },
  french: { fa: "زبان فرانسه", en: "French language" },
  stem: { fa: "STEM", en: "STEM" },
  health: { fa: "سلامت", en: "Healthcare" },
  trades: { fa: "مشاغل فنی", en: "Trades" },
  transport: { fa: "حمل‌ونقل", en: "Transport" },
  education: { fa: "آموزش", en: "Education" },
  physicians: { fa: "پزشکان", en: "Physicians" },
  general: { fa: "عمومی", en: "General" },
  managers: { fa: "مدیران", en: "Managers" },
};

type Draw = { date: string; cutoff?: number; invited?: number; rules?: string };

export default async function ScorePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale: l } = await params;
  const S = sl(l);
  const n = (x: number) => x.toLocaleString(l === "fa" ? "fa-IR" : "en-CA");
  const draws = Object.entries((cutoffs.express_entry as unknown as { draws: Record<string, Draw> }).draws)
    .filter(([, d]) => d.cutoff)
    .sort((a, b) => b[1].date.localeCompare(a[1].date))
    .slice(0, 8);
  return (
    <div className="grid gap-8">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: t(l).siteShort, path: `/${l}/` },
            { name: S.nav, path: `/${l}/score/` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: S.h1,
            description: S.description,
            url: abs(`/${l}/score/`),
            inLanguage: l,
            applicationCategory: "UtilitiesApplication",
            operatingSystem: "Any",
            isAccessibleForFree: true,
            offers: { "@type": "Offer", price: "0", priceCurrency: "CAD" },
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            inLanguage: l,
            mainEntity: S.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
          },
        ]}
      />
      <div className="grid gap-2">
        <Breadcrumbs items={[{ name: S.nav }]} />
        <h1 className="text-3xl font-extrabold md:text-4xl">{S.h1}</h1>
        <p className="max-w-2xl leading-8 text-muted">{S.intro}</p>
      </div>
      <QuickScore l={l} />

      <div className="grid gap-8 md:grid-cols-2">
        <section aria-labelledby="how" className="grid content-start gap-3">
          <h2 id="how" className="text-xl font-bold">{S.howTitle}</h2>
          {S.how.map((p) => (
            <p key={p} className="leading-8">{p}</p>
          ))}
          <p className="text-sm">
            <Link href={`/${l}/eligibility/crs/`} className="text-link underline">CRS</Link>
            {" · "}
            <Link href={`/${l}/eligibility/`} className="text-link underline">{S.detailedLink}</Link>
            {" · "}
            <Link href={`/${l}/news/express-entry/`} className="text-link underline">{l === "fa" ? "اخبار اکسپرس انتری" : "Express Entry news"}</Link>
            {" · "}
            <Link href={`/${l}/statistics/`} className="text-link underline">{t(l).nav.dashboard}</Link>
          </p>
        </section>
        <section aria-labelledby="latest" className="grid content-start gap-3">
          <h2 id="latest" className="text-xl font-bold">{S.latestTitle}</h2>
          <div className="overflow-x-auto rounded-xl border border-border bg-surface">
            <table className="w-full text-sm">
              <tbody>
                {draws.map(([k, d]) => (
                  <tr key={k} className="border-b border-border last:border-0">
                    <td className="px-4 py-2">{DRAW_NAMES[k]?.[l] ?? k}</td>
                    <td className="px-4 py-2 text-muted">{formatDate(d.date, l)}</td>
                    <td className="px-4 py-2 text-end font-bold tabular-nums">{n(d.cutoff!)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted">
            {l === "fa" ? "منبع" : "Source"}: <a href={cutoffs.express_entry.source} className="underline" lang="en">IRCC</a> · {formatDate(cutoffs.checked_at, l)}
          </p>
        </section>
      </div>

      <section aria-labelledby="faq" className="grid gap-3">
        <h2 id="faq" className="text-xl font-bold">{S.faqTitle}</h2>
        {S.faq.map(([q, a]) => (
          <details key={q} className="rounded-xl border border-border bg-surface p-4">
            <summary className="cursor-pointer font-semibold">{q}</summary>
            <p className="mt-2 leading-7 text-muted">{a}</p>
          </details>
        ))}
      </section>
    </div>
  );
}
