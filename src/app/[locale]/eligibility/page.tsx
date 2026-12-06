import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/news";
import { Notice } from "@/components/ui";
import { Calculator } from "@/components/eligibility/Calculator";
import { Guides } from "@/components/eligibility/Guides";
import { ScoreCta } from "@/components/score/ScoreCta";
import { formatDate, t, type Locale } from "@/lib/i18n";
import { cutoffs } from "@/lib/eligibility/data";
import { el } from "@/lib/eligibility/labels";
import { abs, breadcrumbJsonLd, JsonLd, pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale: l } = await params;
  const L = el(l);
  return pageMeta({ locale: l, rest: "eligibility/", title: L.title, description: L.description });
}

export default async function EligibilityPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale: l } = await params;
  const L = el(l);
  return (
    <div className="grid gap-6">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: t(l).siteShort, path: `/${l}/` },
            { name: L.nav, path: `/${l}/eligibility/` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: L.h1,
            description: L.description,
            url: abs(`/${l}/eligibility/`),
            inLanguage: l,
            applicationCategory: "UtilitiesApplication",
            operatingSystem: "Any",
            isAccessibleForFree: true,
            offers: { "@type": "Offer", price: "0", priceCurrency: "CAD" },
          },
        ]}
      />
      <div>
        <Breadcrumbs items={[{ name: L.nav }]} />
        <h1 className="text-2xl font-bold md:text-3xl">{L.h1}</h1>
        <p className="mt-2 max-w-3xl leading-8 text-muted">{L.intro}</p>
      </div>
      <Notice tone="warn">
        <strong>{l === "fa" ? "فقط برآورد. " : "Estimate only. "}</strong>
        {L.estimate} {L.checked}: {formatDate(cutoffs.checked_at, l)}.
      </Notice>
      <ScoreCta l={l} from="eligibility" variant="banner" />
      <Calculator l={l} />
      <Guides l={l} current="" />
    </div>
  );
}
