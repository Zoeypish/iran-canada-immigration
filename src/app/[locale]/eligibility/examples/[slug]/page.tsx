import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/news";
import { Notice } from "@/components/ui";
import { Guides } from "@/components/eligibility/Guides";
import { Results } from "@/components/eligibility/Results";
import { formatDate, locales, t, type Locale } from "@/lib/i18n";
import { cutoffs, personaBySlug, personaProfile, personas } from "@/lib/eligibility/data";
import { evaluate } from "@/lib/eligibility/engine";
import { el } from "@/lib/eligibility/labels";
import { abs, breadcrumbJsonLd, JsonLd, pageMeta } from "@/lib/seo";

type Params = { params: Promise<{ locale: Locale; slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => personas.map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale: l, slug } = await params;
  const p = personaBySlug(slug);
  if (!p) return {};
  const e = evaluate(personaProfile(p), cutoffs);
  const title = l === "fa" ? `${p.title[l]}: کدام برنامه مهاجرت کانادا؟` : `${p.title[l]}: which Canadian immigration program?`;
  const description =
    l === "fa"
      ? `نمونه: ${p.title[l]}. امتیاز CRS ${e.crs.total.toLocaleString("fa-IR")} و FSW ${e.fsw.score.toLocaleString("fa-IR")}، و برنامه‌های فدرال و استانی مناسب.`
      : `Example: ${p.title[l]}. CRS ${e.crs.total}, FSW ${e.fsw.score}, and the federal and provincial programs that fit.`;
  return pageMeta({ locale: l, rest: `eligibility/examples/${p.slug}/`, title, description, type: "article" });
}

export default async function PersonaPage({ params }: Params) {
  const { locale: l, slug } = await params;
  const p = personaBySlug(slug);
  if (!p) notFound();
  const L = el(l);
  const profile = personaProfile(p);
  const e = evaluate(profile, cutoffs);
  const others = personas.filter((x) => x.slug !== p.slug).slice(0, 6);
  return (
    <div className="grid gap-6">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: t(l).siteShort, path: `/${l}/` },
            { name: L.nav, path: `/${l}/eligibility/` },
            { name: L.examples, path: `/${l}/eligibility/examples/` },
            { name: p.name[l], path: `/${l}/eligibility/examples/${p.slug}/` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: p.title[l],
            description: p.story[l],
            inLanguage: l,
            dateModified: cutoffs.checked_at,
            mainEntityOfPage: abs(`/${l}/eligibility/examples/${p.slug}/`),
            publisher: { "@id": `${abs("/")}#organization` },
          },
        ]}
      />
      <div>
        <Breadcrumbs items={[{ name: L.nav, href: `/${l}/eligibility/` }, { name: L.examples, href: `/${l}/eligibility/examples/` }, { name: p.name[l] }]} />
        <h1 className="text-2xl font-bold md:text-3xl">
          {p.name[l]}: {p.title[l]}
        </h1>
        <p className="mt-3 max-w-3xl leading-8">{p.story[l]}</p>
        <Link href={`/${l}/eligibility/?example=${p.slug}`} className="mt-3 inline-block rounded-lg bg-accent px-4 py-2 font-semibold text-background hover:opacity-90">
          {L.tryOwn}
        </Link>
      </div>
      <Notice tone="warn">
        {L.estimate} {L.checked}: {formatDate(cutoffs.checked_at, l)}.
      </Notice>
      <Results e={e} p={profile} l={l} />
      <section>
        <h2 className="mb-3 text-lg font-bold">{L.examples}</h2>
        <ul className="grid gap-1.5 text-sm sm:grid-cols-2">
          {others.map((x) => (
            <li key={x.slug}>
              <Link href={`/${l}/eligibility/examples/${x.slug}/`} className="text-accent hover:underline">
                {x.name[l]}: {x.title[l]}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <Guides l={l} current={`examples/${p.slug}/`} />
    </div>
  );
}
