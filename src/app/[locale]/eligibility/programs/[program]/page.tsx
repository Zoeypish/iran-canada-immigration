import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/news";
import { Notice } from "@/components/ui";
import { Guides } from "@/components/eligibility/Guides";
import { formatDate, locales, t, type Locale } from "@/lib/i18n";
import { cutoffs, PROGRAM_PAGES, type ProgramPage } from "@/lib/eligibility/data";
import { el } from "@/lib/eligibility/labels";
import { PROGRAM_COPY } from "@/lib/eligibility/programs";
import { provinceName } from "@/lib/provinces";
import { breadcrumbJsonLd, JsonLd, pageMeta } from "@/lib/seo";

type Params = { params: Promise<{ locale: Locale; program: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => PROGRAM_PAGES.map((program) => ({ locale, program })));
}

const isProgram = (k: string): k is ProgramPage => (PROGRAM_PAGES as readonly string[]).includes(k);

const DRAW_ROWS: Record<ProgramPage, { key: string; group: "express_entry" | "bc" | "alberta"; label: { fa: string; en: string } }[]> = {
  "express-entry": [
    { group: "express_entry", key: "pnp", label: { fa: "نامزدهای استانی", en: "Provincial nominees" } },
    { group: "express_entry", key: "stem", label: { fa: "STEM", en: "STEM" } },
    { group: "express_entry", key: "french", label: { fa: "زبان فرانسوی", en: "French" } },
    { group: "express_entry", key: "cec", label: { fa: "تجربه کاری کانادا (CEC)", en: "Canadian Experience Class" } },
    { group: "express_entry", key: "health", label: { fa: "سلامت و خدمات اجتماعی", en: "Healthcare and social services" } },
    { group: "express_entry", key: "trades", label: { fa: "مشاغل فنی", en: "Trades" } },
    { group: "express_entry", key: "transport", label: { fa: "حمل‌ونقل", en: "Transport" } },
    { group: "express_entry", key: "physicians", label: { fa: "پزشکان با سابقه کار در کانادا", en: "Physicians with Canadian experience" } },
    { group: "express_entry", key: "managers", label: { fa: "مدیران ارشد با سابقه کار در کانادا", en: "Senior managers with Canadian experience" } },
  ],
  "bc-pnp-skills-immigration": [
    { group: "bc", key: "innovate_points", label: { fa: "Innovate (امتیاز)", en: "Innovate (points)" } },
    { group: "bc", key: "health", label: { fa: "Care: سلامت", en: "Care: Health" } },
    { group: "bc", key: "childcare", label: { fa: "Care: مربی کودک", en: "Care: Childcare" } },
    { group: "bc", key: "build", label: { fa: "Build: مشاغل ساختمانی", en: "Build: Construction trades" } },
  ],
  "alberta-aaip": [
    { group: "alberta", key: "opportunity", label: { fa: "جریان فرصت آلبرتا", en: "Alberta Opportunity Stream" } },
    { group: "alberta", key: "ee_priority", label: { fa: "اکسپرس انتری آلبرتا (بخش‌های اولویت‌دار)", en: "Alberta Express Entry (priority sectors)" } },
    { group: "alberta", key: "rural", label: { fa: "جریان روستایی", en: "Rural Renewal" } },
    { group: "alberta", key: "tourism", label: { fa: "گردشگری و مهمان‌داری", en: "Tourism and Hospitality" } },
  ],
  "ontario-oinp": [],
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale: l, program } = await params;
  if (!isProgram(program)) return {};
  const c = PROGRAM_COPY[program];
  return pageMeta({ locale: l, rest: `eligibility/programs/${program}/`, title: c.title[l], description: c.description[l] });
}

export default async function ProgramPageView({ params }: Params) {
  const { locale: l, program } = await params;
  if (!isProgram(program)) notFound();
  const L = el(l);
  const c = PROGRAM_COPY[program];
  const rows = DRAW_ROWS[program];
  const fmt = (n?: number) => (n == null ? "–" : n.toLocaleString(l === "fa" ? "fa-IR" : "en-CA"));
  return (
    <div className="grid gap-6">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: t(l).siteShort, path: `/${l}/` },
          { name: L.nav, path: `/${l}/eligibility/` },
          { name: c.name[l], path: `/${l}/eligibility/programs/${program}/` },
        ])}
      />
      <div>
        <Breadcrumbs items={[{ name: L.nav, href: `/${l}/eligibility/` }, { name: c.name[l] }]} />
        <h1 className="text-2xl font-bold md:text-3xl">{c.title[l]}</h1>
        <p className="mt-2 max-w-3xl leading-8 text-muted">{c.description[l]}</p>
      </div>
      <div className="grid max-w-3xl gap-6">
        {c.sections.map((s) => (
          <section key={s.h.en}>
            <h2 className="mb-2 text-lg font-bold">{s.h[l]}</h2>
            {s.p.map((x) => (
              <p key={x.en} className="mb-3 leading-8">
                {x[l]}
              </p>
            ))}
          </section>
        ))}
        {rows.length > 0 && (
          <section>
            <h2 className="mb-2 text-lg font-bold">{l === "fa" ? "آخرین حد نصاب‌ها" : "Latest cutoffs"}</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[420px] text-sm">
                <thead>
                  <tr className="border-b border-border text-muted">
                    <th className="py-2 text-start font-semibold">{l === "fa" ? "دعوت" : "Draw"}</th>
                    <th className="py-2 text-start font-semibold">{l === "fa" ? "تاریخ" : "Date"}</th>
                    <th className="py-2 text-end font-semibold">{l === "fa" ? "حداقل امتیاز" : "Lowest score"}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const d = (cutoffs[r.group].draws as Record<string, { date: string; cutoff?: number; rules?: string }>)[r.key];
                    if (!d) return null;
                    return (
                      <tr key={r.key} className="border-b border-border">
                        <td className="py-2">
                          {r.label[l]}
                          {d.rules === "old" && <span className="ms-1 text-xs text-muted">({L.oldRules})</span>}
                        </td>
                        <td className="py-2 whitespace-nowrap">{d.date}</td>
                        <td className="py-2 text-end tabular-nums">{fmt(d.cutoff)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-muted">
              {L.source}:{" "}
              <a className="underline" href={cutoffs[rows[0].group].source}>
                {new URL(cutoffs[rows[0].group].source).hostname}
              </a>{" "}
              · {L.checked}: {formatDate(cutoffs.checked_at, l)}
            </p>
          </section>
        )}
        <Notice tone="warn">{L.estimate}</Notice>
        <div className="flex flex-wrap gap-3">
          <Link href={`/${l}/eligibility/`} className="rounded-lg bg-accent px-4 py-2 font-semibold text-background hover:opacity-90">
            {L.nav}
          </Link>
          {c.province && (
            <Link href={`/${l}/provinces/${c.province}/`} className="rounded-lg border border-border px-4 py-2 hover:bg-accent-soft">
              {l === "fa" ? `اخبار و دعوت‌های ${provinceName(c.province, l)}` : `${provinceName(c.province, l)} news and draws`}
            </Link>
          )}
        </div>
        <ul className="text-sm">
          {c.official.map((o) => (
            <li key={o.url}>
              <a className="text-accent underline" href={o.url} lang="en">
                {o.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <Guides l={l} current={`programs/${program}/`} />
    </div>
  );
}
