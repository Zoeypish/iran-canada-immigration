import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { el } from "@/lib/eligibility/labels";
import { PROGRAM_COPY } from "@/lib/eligibility/programs";
import type { ProgramPage } from "@/lib/eligibility/data";

const BY_PROVINCE: Record<string, ProgramPage> = { "british-columbia": "bc-pnp-skills-immigration", alberta: "alberta-aaip", ontario: "ontario-oinp" };

/** "Check which program fits you" box, linking the calculator and, where there is one, the matching program guide. */
export function EligibilityCta({ l, province, topic }: { l: Locale; province?: string; topic?: string }) {
  const L = el(l);
  const prog = province ? BY_PROVINCE[province] : topic === "express-entry" ? "express-entry" : undefined;
  return (
    <section className="rounded-xl border border-accent/30 bg-accent-soft p-4">
      <h2 className="font-bold">{L.nav}</h2>
      <p className="mt-1 text-sm leading-7">
        {l === "fa"
          ? "امتیاز CRS خود را با قوانین جدید محاسبه کنید و با آخرین حد نصاب دعوت‌ها مقایسه کنید."
          : "Work out your CRS score under the new rules and compare it with the latest draw cutoffs."}
      </p>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <Link href={`/${l}/eligibility/`} className="font-semibold text-accent hover:underline">
          {l === "fa" ? "محاسبه امتیاز" : "Check your score"}
        </Link>
        {prog && (
          <Link href={`/${l}/eligibility/programs/${prog}/`} className="text-accent hover:underline">
            {PROGRAM_COPY[prog].name[l]}
          </Link>
        )}
        <Link href={`/${l}/eligibility/examples/`} className="text-accent hover:underline">
          {l === "fa" ? "نمونه‌ها" : "Examples"}
        </Link>
      </div>
    </section>
  );
}
