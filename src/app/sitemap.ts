import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n";
import { hasPersian, photoFor, photoUrl, stories, TOPIC_KEYS } from "@/lib/news";
import { programs } from "@/lib/provinces";
import { abs } from "@/lib/seo";
import { personas, PROGRAM_PAGES } from "@/lib/eligibility/data";

// Every public page in both languages, each listing its twin (hreflang) so search
// engines pair the Persian and English versions.
const STATIC_PAGES = ["", "statistics/", "provinces/", "directory/", "professionals/", "screening/", "about/", "privacy/", "medical-roadmap/"];

function entry(rest: string, opts: Partial<MetadataRoute.Sitemap[number]> = {}, langs = locales as readonly string[]) {
  const languages = Object.fromEntries(langs.map((l) => [l, abs(`/${l}/${rest}`)]));
  if (langs.includes("fa")) languages["x-default"] = abs(`/fa/${rest}`);
  return langs.map((l) => ({ url: abs(`/${l}/${rest}`), alternates: { languages }, ...opts }));
}

export default function sitemap(): MetadataRoute.Sitemap {
  const all = stories();
  const newest = all[0]?.published;
  return [
    ...STATIC_PAGES.flatMap((rest) => entry(rest, rest === "" ? { lastModified: newest, changeFrequency: "daily", priority: 1 } : { changeFrequency: "weekly" })),
    ...TOPIC_KEYS.flatMap((k) => entry(`news/${k}/`, { lastModified: all.find((s) => s.topic === k)?.published, changeFrequency: "daily", priority: 0.8 })),
    ...entry("score/", { changeFrequency: "weekly", priority: 0.9 }),
    ...["eligibility/", "eligibility/crs/", "eligibility/fsw-67-points/", "eligibility/examples/"].flatMap((rest) => entry(rest, { changeFrequency: "weekly", priority: rest === "eligibility/" ? 0.9 : 0.8 })),
    ...PROGRAM_PAGES.flatMap((k) => entry(`eligibility/programs/${k}/`, { changeFrequency: "weekly", priority: 0.7 })),
    ...personas.flatMap((p) => entry(`eligibility/examples/${p.slug}/`, { changeFrequency: "monthly", priority: 0.6 })),
    ...programs().flatMap((p) => entry(`provinces/${p.key}/`, { changeFrequency: "weekly", priority: 0.8 })),
    ...all.flatMap((s) => {
      const photo = photoFor(s);
      return entry(
        `news/${s.slug}/`,
        { lastModified: s.briefed_at ?? s.published, changeFrequency: "monthly", priority: 0.7, images: photo ? [photoUrl(photo, 1200, 675)] : undefined },
        hasPersian(s) ? locales : ["en"],
      );
    }),
  ];
}
