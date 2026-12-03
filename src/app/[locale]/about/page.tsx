import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import { PageTitle } from "@/components/ui";
import { t, type Locale } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMeta({ locale, rest: "about/", title: t(locale).about.title });
}

export default async function About({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  if (locale === "fa")
    return (
      <div className="prose-page max-w-3xl">
        <PageTitle title="درباره این سایت" />
        <p>این سایت آمار رسمی و اطلاعات قابل‌بررسی درباره وضعیت مهاجرت اتباع ایران به کانادا را در یک جا جمع می‌کند.</p>
        <h2>داده‌ها از کجا می‌آیند؟</h2>
        <ul>
          <li>آمار: داده‌های باز اداره مهاجرت کانادا (IRCC) در open.canada.ca، که هر ماه به‌روز می‌شود.</li>
          <li>مشاوران و وکلا: فقط ثبت‌های رسمی (CICC و کانون‌های وکلای استانی).</li>
          <li>اخبار: اطلاعیه‌های رسمی دولت کانادا، با خلاصه فارسی بازبینی‌شده.</li>
        </ul>
        <h2>چه چیزهایی نشان نمی‌دهیم؟</h2>
        <p>دولت کانادا نرخ قبولی مشاوران یا وکلا را منتشر نمی‌کند و ما آن را حدس نمی‌زنیم. ارقام صفحه «مشاوران عضو» را خود مشاوران ثبت می‌کنند و هر پرونده پس از بررسی نامه تصمیم (با اطلاعات شخصی پوشانده‌شده) شمرده می‌شود. فایل‌ها پس از بررسی حذف می‌شوند و فقط نوع برنامه، تصمیم و ماه نگه داشته می‌شود.</p>
        <h2>مشاوره</h2>
        <p>این سایت مشاوره حقوقی یا مهاجرتی نمی‌دهد.</p>
      </div>
    );
  return (
    <div className="prose-page max-w-3xl">
      <PageTitle title="About this site" />
      <p>This site brings together official figures and verifiable information about the immigration status of Iranian nationals in Canada.</p>
      <h2>Where the data comes from</h2>
      <ul>
        <li>Statistics: IRCC open data on open.canada.ca, refreshed monthly.</li>
        <li>Consultants and lawyers: official registers only (the CICC and provincial law societies).</li>
        <li>News: official Government of Canada announcements, with reviewed Persian summaries.</li>
      </ul>
      <h2>What we do not show</h2>
      <p>The Government of Canada does not publish approval rates for individual consultants or lawyers, and we do not estimate them. Figures on the Member professionals page are submitted by the professionals themselves, and a case counts only after its decision letter (with personal details blacked out) has been reviewed. Files are deleted after review; only the program, decision and month are kept.</p>
      <h2>Advice</h2>
      <p>This site does not give legal or immigration advice.</p>
    </div>
  );
}
