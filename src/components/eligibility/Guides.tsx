import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { PROGRAM_PAGES, personas } from "@/lib/eligibility/data";
import { el } from "@/lib/eligibility/labels";
import { PROGRAM_COPY } from "@/lib/eligibility/programs";
import { ScoreCta } from "@/components/score/ScoreCta";

/** Links between the calculator, its explainers, the examples and the program pages. */
export function Guides({ l, current }: { l: Locale; current?: string }) {
  const L = el(l);
  const link = (href: string, text: string) =>
    href === current ? (
      <span className="font-semibold">{text}</span>
    ) : (
      <Link href={`/${l}/eligibility/${href}`} className="text-accent hover:underline">
        {text}
      </Link>
    );
  return (
    <>
    {current !== "" && <ScoreCta l={l} from={`eligibility/${current ?? ""}`} variant="banner" />}
    <nav aria-label={L.learn} className="grid gap-6 rounded-xl border border-border bg-surface p-5 md:grid-cols-3">
      <div>
        <h2 className="mb-2 font-bold">{L.learn}</h2>
        <ul className="grid gap-1.5 text-sm">
          <li>
            <Link href={`/${l}/score/`} className="font-semibold text-accent hover:underline">
              {l === "fa" ? "ارزیابی سریع امتیاز (۲ دقیقه)" : "Quick score check (2 minutes)"}
            </Link>
          </li>
          <li>{link("", L.nav)}</li>
          <li>{link("crs/", L.crsGuide)}</li>
          <li>{link("fsw-67-points/", L.fswGuide)}</li>
          <li>
            <Link href={`/${l}/medical-roadmap/`} className="text-accent hover:underline">
              {l === "fa" ? "نقشه راه دانشجویان پزشکی ایرانی" : "Roadmap for Iranian medical students"}
            </Link>
          </li>
        </ul>
      </div>
      <div>
        <h2 className="mb-2 font-bold">{L.programGuides}</h2>
        <ul className="grid gap-1.5 text-sm">
          {PROGRAM_PAGES.map((k) => (
            <li key={k}>{link(`programs/${k}/`, PROGRAM_COPY[k].name[l])}</li>
          ))}
        </ul>
      </div>
      <div>
        <h2 className="mb-2 font-bold">{link("examples/", L.examples)}</h2>
        <ul className="grid gap-1.5 text-sm">
          {personas.slice(0, 6).map((p) => (
            <li key={p.slug}>{link(`examples/${p.slug}/`, `${p.name[l]}: ${p.title[l]}`)}</li>
          ))}
        </ul>
      </div>
    </nav>
    </>
  );
}
