import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/news";
import { Notice } from "@/components/ui";
import { Guides } from "@/components/eligibility/Guides";
import { t, type Locale } from "@/lib/i18n";
import { fundsNeeded } from "@/lib/eligibility/engine";
import { el } from "@/lib/eligibility/labels";
import { breadcrumbJsonLd, JsonLd, pageMeta } from "@/lib/seo";

const SRC = "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/who-can-apply/federal-skilled-workers.html";

const COPY = {
  fa: {
    title: "جدول ۶۷ امتیازی کارگران ماهر فدرال (FSW) و حداقل شرایط",
    description: "جدول رسمی ۱۰۰ امتیازی FSW با حد قبولی ۶۷: زبان، تحصیلات، سابقه کار، سن، پیشنهاد شغلی و سازگاری، به‌همراه حداقل پس‌انداز لازم.",
    h1: "جدول ۶۷ امتیازی کارگران ماهر فدرال (FSW)",
    lead: "برای ورود به اکسپرس انتری از راه FSW باید از ۱۰۰ امتیاز حداقل ۶۷ بگیرید. این امتیاز با امتیاز CRS فرق دارد: فقط تعیین می‌کند می‌توانید وارد استخر شوید یا نه.",
    factor: "عامل",
    detail: "امتیاز",
    max: "حداکثر",
    rows: [
      ["زبان اول", "برای هر مهارت: CLB 9 به بالا ۶، CLB 8 پنج، CLB 7 چهار. کمتر از CLB 7 واجد شرایط نیست.", "۲۴"],
      ["زبان دوم", "CLB 5 یا بالاتر در هر چهار مهارت: ۴", "۴"],
      ["تحصیلات", "دکترا ۲۵، فوق‌لیسانس ۲۳، دو مدرک (یکی ۳ ساله) ۲۲، لیسانس ۲۱، دوساله ۱۹، یک‌ساله ۱۵، دبیرستان ۵", "۲۵"],
      ["سابقه کار ماهر", "۱ سال ۹، ۲ تا ۳ سال ۱۱، ۴ تا ۵ سال ۱۳، ۶ سال یا بیشتر ۱۵", "۱۵"],
      ["سن", "۱۸ تا ۳۵ سال ۱۲؛ از ۳۶ سالگی هر سال یک امتیاز کم می‌شود؛ ۴۷ سال به بالا صفر", "۱۲"],
      ["پیشنهاد شغلی", "پیشنهاد تمام‌وقت حداقل یک‌ساله در شغل TEER 0 تا 3: ۱۰ (از ۳ نوامبر ۲۰۲۶ بدون LMIA)", "۱۰"],
      ["سازگاری", "کار قبلی در کانادا ۱۰؛ زبان همسر CLB 4 به بالا ۵؛ تحصیل در کانادا ۵؛ پیشنهاد شغلی ۵؛ خویشاوند در کانادا ۵", "۱۰"],
    ],
    min: "حداقل شرایط",
    minRows: [
      "یک سال کار تمام‌وقت پیوسته (یا ۱٬۵۶۰ ساعت) در یک شغل TEER 0 تا 3 در ۱۰ سال اخیر",
      "CLB 7 در هر چهار مهارت زبان اول، با آزمون کمتر از ۲ سال",
      "مدرک تحصیلی کانادایی یا مدرک خارجی با ارزیابی ECA کمتر از ۵ سال",
      "پس‌انداز کافی، مگر اینکه مجوز کار و پیشنهاد شغلی معتبر داشته باشید",
    ],
    funds: "حداقل پس‌انداز (دلار کانادا)",
    family: "تعداد افراد خانواده",
  },
  en: {
    title: "Federal Skilled Worker (FSW) 67-point grid and minimum requirements",
    description: "The official 100-point FSW grid with its 67-point pass mark: language, education, work experience, age, job offer and adaptability, plus the proof of funds table.",
    h1: "Federal Skilled Worker (FSW) 67-point grid",
    lead: "To enter Express Entry through FSW you need at least 67 of 100 points. This is separate from the CRS: it only decides whether you can enter the pool.",
    factor: "Factor",
    detail: "Points",
    max: "Max",
    rows: [
      ["First official language", "Per ability: CLB 9+ = 6, CLB 8 = 5, CLB 7 = 4. Below CLB 7 is not eligible.", "24"],
      ["Second official language", "CLB 5+ in all four abilities: 4", "4"],
      ["Education", "PhD 25, master's 23, two credentials (one 3+ years) 22, bachelor's 21, 2-year 19, 1-year 15, high school 5", "25"],
      ["Skilled work experience", "1 year 9, 2–3 years 11, 4–5 years 13, 6+ years 15", "15"],
      ["Age", "18–35 = 12; one point less each year from 36; 47+ = 0", "12"],
      ["Arranged employment", "Full-time offer of at least one year in a TEER 0–3 job: 10 (no LMIA needed since 3 Nov 2026)", "10"],
      ["Adaptability", "Past Canadian work 10; spouse at CLB 4+ 5; study in Canada 5; job offer 5; relative in Canada 5", "10"],
    ],
    min: "Minimum requirements",
    minRows: [
      "1 year of continuous full-time work (or 1,560 hours) in one TEER 0–3 occupation in the last 10 years",
      "CLB 7 in all four abilities of your first language, from a test less than 2 years old",
      "A Canadian credential, or a foreign one with an ECA less than 5 years old",
      "Enough savings, unless you have both a work permit and a valid job offer",
    ],
    funds: "Minimum savings (CAD)",
    family: "Family members",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale: l } = await params;
  return pageMeta({ locale: l, rest: "eligibility/fsw-67-points/", title: COPY[l].title, description: COPY[l].description, type: "article" });
}

export default async function FswPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale: l } = await params;
  const C = COPY[l];
  const L = el(l);
  const n = (x: number) => x.toLocaleString(l === "fa" ? "fa-IR" : "en-CA");
  return (
    <div className="grid gap-6">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: t(l).siteShort, path: `/${l}/` },
          { name: L.nav, path: `/${l}/eligibility/` },
          { name: C.h1, path: `/${l}/eligibility/fsw-67-points/` },
        ])}
      />
      <div>
        <Breadcrumbs items={[{ name: L.nav, href: `/${l}/eligibility/` }, { name: C.h1 }]} />
        <h1 className="text-2xl font-bold md:text-3xl">{C.h1}</h1>
        <p className="mt-2 max-w-3xl leading-8 text-muted">{C.lead}</p>
        <Link href={`/${l}/eligibility/`} className="mt-3 inline-block rounded-lg bg-accent px-4 py-2 font-semibold text-background hover:opacity-90">
          {L.nav}
        </Link>
      </div>
      <div className="max-w-4xl overflow-x-auto">
        <table className="w-full min-w-[480px] text-sm">
          <thead>
            <tr className="border-b border-border text-muted">
              <th className="py-2 text-start font-semibold">{C.factor}</th>
              <th className="py-2 text-start font-semibold">{C.detail}</th>
              <th className="py-2 text-end font-semibold">{C.max}</th>
            </tr>
          </thead>
          <tbody>
            {C.rows.map(([f, d, m]) => (
              <tr key={f} className="border-b border-border align-top">
                <td className="py-2 pe-3 font-semibold">{f}</td>
                <td className="py-2 leading-7">{d}</td>
                <td className="py-2 text-end tabular-nums">{m}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid max-w-4xl gap-8 md:grid-cols-2">
        <section>
          <h2 className="mb-2 text-lg font-bold">{C.min}</h2>
          <ul className="grid list-disc gap-1.5 ps-5 leading-7">
            {C.minRows.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-bold">{C.funds}</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-muted">
                <th className="py-2 text-start font-semibold">{C.family}</th>
                <th className="py-2 text-end font-semibold">CAD</th>
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3, 4, 5, 6, 7].map((k) => (
                <tr key={k} className="border-b border-border">
                  <td className="py-1.5 tabular-nums">{n(k)}</td>
                  <td className="py-1.5 text-end tabular-nums">{n(fundsNeeded(k))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
      <Notice>
        {L.source}:{" "}
        <a className="underline" href={SRC}>
          IRCC – Federal Skilled Workers
        </a>
        . {L.estimate}
      </Notice>
      <Guides l={l} current="fsw-67-points/" />
    </div>
  );
}
