import type { Metadata } from "next";
import { locales, t, type Locale } from "@/lib/i18n";

// The public address of the site. Set NEXT_PUBLIC_SITE_URL in Vercel once a custom
// domain is connected; every canonical, sitemap and share link follows it.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://iran-canada-immigration.vercel.app").replace(/\/$/, "");

export const abs = (path: string) => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

/** Path of a page in a given language. `rest` is the part after /fa/ or /en/, e.g. "news/" or "". */
export const localePath = (l: Locale, rest = "") => `/${l}/${rest.replace(/^\//, "")}`;

/** Canonical address plus the Persian/English twins and x-default (the Persian page). */
export function alternates(l: Locale, rest = "", available: readonly Locale[] = locales): Metadata["alternates"] {
  const languages: Record<string, string> = {};
  for (const other of available) languages[other] = abs(localePath(other, rest));
  if (available.includes("fa")) languages["x-default"] = abs(localePath("fa", rest));
  return { canonical: abs(localePath(l, rest)), languages };
}

type PageMetaInput = {
  locale: Locale;
  rest: string;
  title: string;
  description?: string;
  image?: { url: string; alt?: string; width?: number; height?: number };
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
  noindex?: boolean;
  available?: readonly Locale[];
};

/** Full metadata for a public page: title, description, canonical, hreflang, Open Graph, X card. */
export function pageMeta(p: PageMetaInput): Metadata {
  const d = t(p.locale);
  const description = p.description ?? d.tagline;
  const images = p.image ? [p.image] : [{ url: abs("/og-default.png"), width: 1200, height: 630, alt: d.siteName }];
  return {
    title: p.title,
    description,
    alternates: alternates(p.locale, p.rest, p.available),
    robots: p.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: p.type ?? "website",
      siteName: d.siteName,
      locale: p.locale === "fa" ? "fa_IR" : "en_CA",
      alternateLocale: p.locale === "fa" ? ["en_CA"] : ["fa_IR"],
      url: abs(localePath(p.locale, p.rest)),
      title: p.title,
      description,
      images,
      ...(p.type === "article"
        ? { publishedTime: p.publishedTime, modifiedTime: p.modifiedTime ?? p.publishedTime, section: p.section }
        : {}),
    },
    twitter: { card: "summary_large_image", title: p.title, description, images: images.map((i) => i.url) },
  };
}

/** Pages that must never appear in search results (sign-in, dashboards, admin). */
export const privatePage: Metadata = { robots: { index: false, follow: false } };

export function organizationJsonLd(l: Locale) {
  const d = t(l);
  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: d.siteName,
      alternateName: [t("fa").siteDesc, t("en").siteDesc],
      url: abs(localePath(l)),
      logo: abs("/icon.png"),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website-${l}`,
      name: d.siteName,
      alternateName: d.siteDesc,
      url: abs(localePath(l)),
      inLanguage: l,
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ];
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

/** Render JSON-LD safely: "<" is escaped so text can never close the script tag. */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
