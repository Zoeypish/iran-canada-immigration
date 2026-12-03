import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/news";
import { Notice } from "@/components/ui";
import { Guides } from "@/components/eligibility/Guides";
import { t, type Locale } from "@/lib/i18n";
import { CRS_TABLES } from "@/lib/eligibility/engine";
import { EDU_LABELS, el } from "@/lib/eligibility/labels";
import { breadcrumbJsonLd, JsonLd, pageMeta } from "@/lib/seo";

const SRC = "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/crs-criteria.html";
const HW = "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/high-wage.html";

const COPY = {
  fa: {
    title: "جدول امتیاز CRS اکسپرس انتری ۲۰۲۶ و تغییرات ۳ نوامبر",
    description: "جدول کامل امتیازهای CRS اکسپرس انتری: سن، تحصیلات، زبان، سابقه کار کانادا، پیشنهاد شغلی جدید (بدون LMIA)، همسر و امتیازهای اضافه، با تغییرات ۳ نوامبر ۲۰۲۶.",
    h1: "جدول امتیاز CRS اکسپرس انتری",
    lead: "امتیاز CRS حداکثر حدود ۱٬۲۷۰ است: تا ۵۷۰ امتیاز برای عوامل اصلی (۵۳۰ با همسر)، تا ۴۰ برای همسر، تا ۱۰۰ برای ترکیب مهارت‌ها، و تا ۶۰۰ امتیاز اضافه که بیشتر آن از نامزدی استانی می‌آید.",
    change: "تغییر ۳ نوامبر ۲۰۲۶",
    changeText: [
      "عامل جدید «یکپارچگی در بازار کار» جایگزین ردیف سابقه کار کانادا شد. حداکثر آن ۱۵۰ امتیاز است (۱۴۰ با همسر).",
      "سابقه کار در مشاغل پردرآمد امتیاز اضافه دارد: حداقل ۱۲ ماه کار در شغلی با ۲ برابر میانه دستمزد ۷۰ امتیاز، ۱.۵ برابر ۴۰ امتیاز و ۱.۳ برابر ۲۰ امتیاز.",
      "پیشنهاد شغلی دوباره امتیاز دارد و دیگر LMIA لازم نیست: ۱۰۰ امتیاز برای شغل ۲ برابر، ۷۰ برای ۱.۵ برابر و ۵۰ برای ۱.۳ برابر. شغلی که در فهرست نیست امتیازی ندارد.",
      "امتیاز سابقه کار و امتیاز پیشنهاد شغلی با هم جمع نمی‌شوند؛ هر کدام بیشتر باشد حساب می‌شود.",
    ],
    age: "سن",
    years: "سال",
    withSp: "با همسر",
    noSp: "بدون همسر",
    edu: "تحصیلات",
    lang: "زبان اول (برای هر مهارت)",
    cew: "سابقه کار در کانادا",
    hw: "امتیاز مشاغل پردرآمد",
    tier: "سطح شغل",
    exp: "۱۲ ماه سابقه کار",
    offer: "پیشنهاد شغلی",
    extra: "امتیازهای اضافه",
    extraRows: [
      ["نامزدی استانی", "۶۰۰"],
      ["فرانسوی NCLC 7 در هر چهار مهارت و انگلیسی CLB 5 یا بالاتر", "۵۰"],
      ["فرانسوی NCLC 7 در هر چهار مهارت و انگلیسی CLB 4 یا کمتر", "۲۵"],
      ["مدرک کانادایی ۳ ساله یا بیشتر، فوق‌لیسانس یا دکترا", "۳۰"],
      ["مدرک کانادایی ۱ تا ۲ ساله", "۱۵"],
      ["خواهر یا برادر شهروند یا مقیم دائم کانادا", "۱۵"],
    ],
    faq: [
      ["آیا پیشنهاد شغلی دوباره امتیاز CRS دارد؟", "بله. از ۳ نوامبر ۲۰۲۶ پیشنهاد شغلی در مشاغل فهرست پردرآمد ۵۰، ۷۰ یا ۱۰۰ امتیاز دارد و LMIA لازم نیست."],
      ["حداکثر امتیاز CRS چقدر است؟", "جمع حداکثرها حدود ۱٬۲۷۰ است. IRCC عدد کل را اعلام نکرده و این عدد از جمع ردیف‌ها به دست آمده است."],
      ["حد نصاب دعوت‌ها با قوانین جدید چقدر بوده است؟", "تا ۳ دسامبر ۲۰۲۶ سه دعوت با قوانین جدید برگزار شد: نامزدهای استانی ۶۷۳، فرانسوی ۴۰۱ و STEM ۵۴۷."],
    ],
  },
  en: {
    title: "Express Entry CRS points table 2026 and the 3 November changes",
    description: "The full Express Entry CRS points table: age, education, language, Canadian work, the new job offer points (no LMIA), spouse and additional points, with the changes of 3 Nov 2026.",
    h1: "Express Entry CRS points table",
    lead: "The CRS tops out at about 1,270: up to 570 for core factors (530 with a spouse), up to 40 for a spouse, up to 100 for skill combinations, and up to 600 additional points, mostly from a provincial nomination.",
    change: "The 3 November 2026 change",
    changeText: [
      "A new Labour Market Integration factor replaced the Canadian work experience row. It is worth up to 150 points (140 with a spouse).",
      "Work in high-wage occupations earns a bonus: at least 12 months in an occupation at 2× the median wage earns 70, at 1.5× earns 40, and at 1.3× earns 20.",
      "Job offers earn points again, with no LMIA needed: 100 for a 2× occupation, 70 for 1.5× and 50 for 1.3×. An occupation not on the list earns nothing.",
      "Work experience points and job offer points are never added together; you get whichever is higher.",
    ],
    age: "Age",
    years: "years",
    withSp: "With spouse",
    noSp: "Single",
    edu: "Education",
    lang: "First official language (per ability)",
    cew: "Canadian work experience",
    hw: "High-wage occupation points",
    tier: "Occupation tier",
    exp: "12 months of work",
    offer: "Job offer",
    extra: "Additional points",
    extraRows: [
      ["Provincial or territorial nomination", "600"],
      ["French NCLC 7 in all four abilities and English CLB 5+", "50"],
      ["French NCLC 7 in all four abilities and English CLB 4 or less", "25"],
      ["Canadian credential of 3+ years, master's or PhD", "30"],
      ["Canadian credential of 1–2 years", "15"],
      ["Brother or sister who is a Canadian citizen or PR", "15"],
    ],
    faq: [
      ["Do job offers earn CRS points again?", "Yes. Since 3 Nov 2026 a job offer in an occupation on the high-wage list earns 50, 70 or 100 points, and no LMIA is needed."],
      ["What is the maximum CRS score?", "The row maximums add up to about 1,270. IRCC does not publish a total; this is the sum of the rows."],
      ["What have cutoffs been under the new rules?", "By 3 Dec 2026, three rounds used the new rules: provincial nominees 673, French 401 and STEM 547."],
    ],
  },
};

const CLB_ROWS: [string, number, number][] = [
  ["CLB 4–5", 6, 6],
  ["CLB 6", 8, 9],
  ["CLB 7", 16, 17],
  ["CLB 8", 22, 23],
  ["CLB 9", 29, 31],
  ["CLB 10+", 32, 34],
];

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale: l } = await params;
  return pageMeta({ locale: l, rest: "eligibility/crs/", title: COPY[l].title, description: COPY[l].description, type: "article" });
}

const th = "py-2 text-start font-semibold";
const td = "py-1.5 tabular-nums";

export default async function CrsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale: l } = await params;
  const C = COPY[l];
  const L = el(l);
  const n = (x: number) => x.toLocaleString(l === "fa" ? "fa-IR" : "en-CA");
  const ages: [string, [number, number]][] = [["18", CRS_TABLES.AGE[18]], ["19", CRS_TABLES.AGE[19]], ["20–29", [100, 110]], ...Object.entries(CRS_TABLES.AGE).filter(([a]) => +a >= 30) as [string, [number, number]][], ["45+", [0, 0]]];
  const Table = ({ head, rows }: { head: string[]; rows: (string | number)[][] }) => (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[320px] text-sm">
        <thead>
          <tr className="border-b border-border text-muted">
            {head.map((h) => (
              <th key={h} className={th}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-border">
              {r.map((c, j) => (
                <td key={j} className={td}>
                  {typeof c === "number" ? n(c) : c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  return (
    <div className="grid gap-6">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: t(l).siteShort, path: `/${l}/` },
            { name: L.nav, path: `/${l}/eligibility/` },
            { name: C.h1, path: `/${l}/eligibility/crs/` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: C.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
          },
        ]}
      />
      <div>
        <Breadcrumbs items={[{ name: L.nav, href: `/${l}/eligibility/` }, { name: C.h1 }]} />
        <h1 className="text-2xl font-bold md:text-3xl">{C.h1}</h1>
        <p className="mt-2 max-w-3xl leading-8 text-muted">{C.lead}</p>
        <Link href={`/${l}/eligibility/`} className="mt-3 inline-block rounded-lg bg-accent px-4 py-2 font-semibold text-background hover:opacity-90">
          {L.nav}
        </Link>
      </div>
      <section className="max-w-3xl rounded-xl bg-accent-soft p-5">
        <h2 className="mb-2 text-lg font-bold">{C.change}</h2>
        <ul className="grid list-disc gap-1.5 ps-5 leading-7">
          {C.changeText.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </section>
      <div className="grid gap-8 md:grid-cols-2">
        <section>
          <h2 className="mb-2 text-lg font-bold">{C.age}</h2>
          <Table head={[C.age, C.withSp, C.noSp]} rows={ages.map(([a, [w, s]]) => [a, w, s])} />
        </section>
        <div className="grid content-start gap-8">
          <section>
            <h2 className="mb-2 text-lg font-bold">{C.edu}</h2>
            <Table head={[C.edu, C.withSp, C.noSp]} rows={Object.entries(CRS_TABLES.EDU).map(([k, [w, s]]) => [EDU_LABELS[l][k], w, s])} />
          </section>
          <section>
            <h2 className="mb-2 text-lg font-bold">{C.lang}</h2>
            <Table head={["CLB", C.withSp, C.noSp]} rows={CLB_ROWS} />
          </section>
          <section>
            <h2 className="mb-2 text-lg font-bold">{C.cew}</h2>
            <Table head={[C.years, C.withSp, C.noSp]} rows={CRS_TABLES.CEW.slice(1).map(([w, s], i) => [i === 4 ? "5+" : String(i + 1), w, s])} />
          </section>
          <section>
            <h2 className="mb-2 text-lg font-bold">{C.hw}</h2>
            <Table head={[C.tier, C.exp, C.offer]} rows={(["2x", "1.5x", "1.3x"] as const).map((k) => [k.replace("x", "×"), CRS_TABLES.HW_EXP[k], CRS_TABLES.HW_OFFER[k]])} />
            <a className="mt-1 inline-block text-xs text-accent underline" href={HW}>
              {L.tierHelp}
            </a>
          </section>
          <section>
            <h2 className="mb-2 text-lg font-bold">{C.extra}</h2>
            <Table head={["", ""]} rows={C.extraRows} />
          </section>
        </div>
      </div>
      <section className="max-w-3xl">
        <h2 className="mb-2 text-lg font-bold">{l === "fa" ? "پرسش‌های رایج" : "Common questions"}</h2>
        {C.faq.map(([q, a]) => (
          <div key={q} className="mb-3">
            <h3 className="font-semibold">{q}</h3>
            <p className="leading-7 text-muted">{a}</p>
          </div>
        ))}
      </section>
      <Notice>
        {L.source}:{" "}
        <a className="underline" href={SRC}>
          IRCC – Comprehensive Ranking System criteria
        </a>
        . {L.estimate}
      </Notice>
      <Guides l={l} current="crs/" />
    </div>
  );
}
