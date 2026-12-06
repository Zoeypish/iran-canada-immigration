import Link from "next/link";
import { cutoffs } from "@/lib/eligibility/data";
import { formatDate, type Locale } from "@/lib/i18n";

type Draw = { date: string; cutoff?: number };
const NAMES: Record<string, { fa: string; en: string }> = {
  pnp: { fa: "نامزدی استانی", en: "PNP" },
  cec: { fa: "تجربه کاری کانادا", en: "CEC" },
  french: { fa: "فرانسه", en: "French" },
  stem: { fa: "STEM", en: "STEM" },
  health: { fa: "سلامت", en: "Healthcare" },
  trades: { fa: "مشاغل فنی", en: "Trades" },
  transport: { fa: "حمل‌ونقل", en: "Transport" },
  education: { fa: "آموزش", en: "Education" },
  physicians: { fa: "پزشکان", en: "Physicians" },
  general: { fa: "عمومی", en: "General" },
  managers: { fa: "مدیران", en: "Managers" },
};

/** The most recent Express Entry draw in data/eligibility/cutoffs.json. */
export function latestDraw() {
  const draws = (cutoffs.express_entry as unknown as { draws: Record<string, Draw> }).draws;
  const [key, d] = Object.entries(draws)
    .filter(([, x]) => x.cutoff)
    .sort((a, b) => b[1].date.localeCompare(a[1].date))[0] ?? [];
  return key && d ? { key, name: NAMES[key] ?? { fa: key, en: key }, cutoff: d.cutoff!, date: d.date } : null;
}

const href = (l: Locale, from: string) => `/${l}/score/?from=${encodeURIComponent(from)}`;
const n = (x: number, l: Locale) => x.toLocaleString(l === "fa" ? "fa-IR" : "en-CA");

/** "Would you have been invited?" card. inline: inside an article; side: column card; banner: wide strip. */
export function ScoreCta({ l, from, variant = "inline" }: { l: Locale; from: string; variant?: "inline" | "side" | "banner" }) {
  const d = latestDraw();
  const fa = l === "fa";
  const badge = d && (
    <span className="inline-block rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-bold text-accent">
      {fa ? "آخرین حد نصاب" : "Latest cutoff"}: {n(d.cutoff, l)} · {d.name[l]} · {formatDate(d.date, l)}
    </span>
  );
  const button = (cls = "") => (
    <Link href={href(l, from)} className={`inline-flex items-center justify-center rounded-xl bg-navy px-5 py-3 font-bold text-on-navy hover:opacity-90 ${cls}`}>
      {fa ? "امتیازم را بسنج" : "Check my score"}
    </Link>
  );
  if (variant === "side") {
    return (
      <section className="grid gap-2 rounded-xl border border-border bg-surface p-4">
        <h2 className="font-bold">{fa ? "امتیاز CRS شما در ۲ دقیقه" : "Your CRS score in 2 minutes"}</h2>
        <p className="text-sm leading-6 text-muted">{fa ? "با آخرین دعوت‌ها مقایسه کنید و ببینید کدام برنامه برای شما مناسب است." : "Compare it with recent draws and see which programs fit you."}</p>
        {badge}
        {button("w-full")}
      </section>
    );
  }
  return (
    <section className={`flex flex-wrap items-center gap-4 rounded-2xl border-2 border-navy bg-surface p-5 ${variant === "banner" ? "justify-between" : ""}`}>
      <div className="min-w-0 flex-[1_1_18rem]">
        {badge}
        <h2 className="mt-2 text-xl font-bold">{fa ? "آیا شما در این دعوت‌ها دعوت می‌شدید؟" : "Would you have been invited?"}</h2>
        <p className="mt-1 text-[0.95rem] leading-7 text-muted">
          {fa ? "به چند سؤال ساده جواب دهید و امتیاز CRS خود را با قوانین نوامبر ۲۰۲۶ ببینید. رایگان، حدود ۲ دقیقه." : "Answer a few simple questions and see your CRS score under the November 2026 rules. Free, about 2 minutes."}
        </p>
      </div>
      {button()}
    </section>
  );
}

/** Bottom bar on phones, for Express Entry stories. */
export function ScoreStickyBar({ l, from }: { l: Locale; from: string }) {
  const fa = l === "fa";
  return (
    <Link
      href={href(l, from)}
      className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 border-t border-border bg-ink px-4 py-3 text-sm text-on-navy shadow-lg lg:hidden"
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
    >
      <span>{fa ? "امتیاز CRS خود را بسنجید" : "Check your CRS score"}</span>
      <span className="rounded-lg bg-navy px-3 py-1.5 font-bold">{fa ? "شروع" : "Start"}</span>
    </Link>
  );
}
