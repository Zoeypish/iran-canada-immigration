import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/news";
import { Notice } from "@/components/ui";
import { Guides } from "@/components/eligibility/Guides";
import { num } from "@/components/eligibility/Results";
import { t, type Locale } from "@/lib/i18n";
import { cutoffs, personaProfile, personas } from "@/lib/eligibility/data";
import { evaluate } from "@/lib/eligibility/engine";
import { el } from "@/lib/eligibility/labels";
import { abs, breadcrumbJsonLd, JsonLd, pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale: l } = await params;
  const L = el(l);
  return pageMeta({
    locale: l,
    rest: "eligibility/examples/",
    title: L.examples,
    description:
      l === "fa"
        ? "۱۴ نمونه واقعی‌نما از ایرانیان با سن، تحصیلات، زبان و سابقه کار متفاوت، با امتیاز CRS و FSW و برنامه‌های مناسب هر کدام."
        : "14 example Iranian profiles with different ages, education, language and work, each with its CRS and FSW score and the programs that fit.",
  });
}

export default async function ExamplesPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale: l } = await params;
  const L = el(l);
  const rows = personas.map((p) => ({ p, e: evaluate(personaProfile(p), cutoffs) }));
  return (
    <div className="grid gap-6">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: t(l).siteShort, path: `/${l}/` },
            { name: L.nav, path: `/${l}/eligibility/` },
            { name: L.examples, path: `/${l}/eligibility/examples/` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            itemListElement: personas.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.title[l], url: abs(`/${l}/eligibility/examples/${p.slug}/`) })),
          },
        ]}
      />
      <div>
        <Breadcrumbs items={[{ name: L.nav, href: `/${l}/eligibility/` }, { name: L.examples }]} />
        <h1 className="text-2xl font-bold md:text-3xl">{L.examples}</h1>
        <p className="mt-2 max-w-3xl leading-8 text-muted">{L.examplesIntro}</p>
      </div>
      <Notice tone="warn">{L.estimate}</Notice>
      <ul className="grid gap-4 md:grid-cols-2">
        {rows.map(({ p, e }) => {
          const best = e.programs.filter((r) => r.status === "likely" || r.status === "possible").slice(0, 3);
          return (
            <li key={p.slug} className="rounded-xl border border-border bg-surface p-5">
              <h2 className="font-bold">
                <Link href={`/${l}/eligibility/examples/${p.slug}/`} className="hover:text-accent hover:underline">
                  {p.name[l]}: {p.title[l]}
                </Link>
              </h2>
              <p className="mt-1 text-sm text-muted">
                CRS <span className="font-semibold text-foreground tabular-nums">{num(e.crs.total, l)}</span> · FSW{" "}
                <span className="font-semibold text-foreground tabular-nums">{num(e.fsw.score, l)}</span>
              </p>
              <p className="mt-2 text-sm leading-7">
                {best.length ? best.map((r) => `${r.name[l]} (${L.status[r.status]})`).join(l === "fa" ? "، " : ", ") : e.tips[0] ? `${L.tips}: ${e.tips[0].label[l]}` : ""}
              </p>
            </li>
          );
        })}
      </ul>
      <Guides l={l} current="examples/" />
    </div>
  );
}
