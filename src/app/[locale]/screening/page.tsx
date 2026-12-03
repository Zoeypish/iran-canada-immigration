import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import { Notice, PageTitle } from "@/components/ui";
import { t, type Locale } from "@/lib/i18n";

const SOURCE = "https://www.canada.ca/en/immigration-refugees-citizenship/corporate/transparency/committees/secu-apr-30-2026/iran.html";
const LAST_CHECKED = "2026-12-02";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMeta({ locale, rest: "screening/", title: t(locale).nav.screening });
}

function Fa() {
  return (
    <div className="prose-page max-w-3xl">
      <PageTitle
        title="بررسی امنیتی و اقدامات ویژه برای ایرانیان"
        intro="چرا پرونده‌های ایرانیان ممکن است طولانی‌تر شود، و وضعیت فعلی اقدامات ویژه دولت کانادا."
      />
      <h2>تصمیم‌های دولت کانادا</h2>
      <ul>
        <li>۱۹ ژوئن ۲۰۲۴: سپاه پاسداران (IRGC) طبق قانون جزای کانادا در فهرست نهادهای تروریستی قرار گرفت.</li>
        <li>
          ۱۵ سپتامبر ۲۰۲۴: حکومت ایران (از ۲۳ ژوئن ۲۰۰۳ به بعد) طبق بند ۳۵(۱)(b) قانون مهاجرت و حمایت از پناهندگان (IRPA) تعیین شد. در نتیجه مقامات ارشد این
          حکومت از ورود به کانادا منع هستند.
        </li>
      </ul>
      <h2>این تصمیم‌ها برای متقاضیان چه معنایی دارد؟</h2>
      <p>
        طبق اعلام اداره مهاجرت کانادا، متقاضیان کشورهایی که ویزا لازم دارند ابتدا یک ارزیابی اولیه می‌شوند. بیومتریک و اثر انگشت با پایگاه‌های داده داخلی و بین‌المللی
        مقایسه می‌شود و در صورت نیاز پرونده به نهادهای امنیتی ارجاع داده می‌شود. اداره مهاجرت می‌گوید پرونده‌های پیچیده ممکن است زمان رسیدگی را افزایش دهند.
      </p>
      <p>
        خدمت سربازی اجباری یا کار عادی در ادارات دولتی به‌خودی‌خود به معنای مقام ارشد بودن نیست، اما ممکن است باعث سؤالات بیشتر شود. برای ارزیابی وضعیت خودتان
        با مشاور دارای مجوز یا وکیل مشورت کنید.
      </p>
      <h2>آمار رسمی تا زمان آخرین گزارش</h2>
      <ul>
        <li>حدود ۱۷٬۸۰۰ درخواست از نظر احتمال منع ورود بررسی شده است.</li>
        <li>اداره مهاجرت ۲۳۹ ویزا را باطل کرده است.</li>
        <li>۳۲ مقام ارشد ایرانی به عنوان ممنوع‌الورود گزارش شده‌اند و هیئت مهاجرت و پناهندگی (IRB) ۳ نفر را ممنوع‌الورود شناخته است.</li>
      </ul>
      <h2>اقدامات ویژه برای ایرانیان داخل کانادا</h2>
      <ul>
        <li>از فوریه ۲۰۲۳: صدور یا تمدید برخی مجوزها بدون هزینه.</li>
        <li>از مارس ۲۰۲۵: هزینه‌ها دوباره برقرار شد و شرط حضور در کانادا تا ۲۸ فوریه ۲۰۲۵ اضافه شد.</li>
        <li>از ۱ مارس ۲۰۲۶: تمدید آسان‌تر مجوز کار داخل کانادا برای کسانی که مجوزشان تا ۲۸ فوریه ۲۰۲۵ صادر شده است.</li>
      </ul>
      <Notice>
        منبع: <a href={SOURCE}>گزارش اداره مهاجرت کانادا به کمیته امنیت عمومی پارلمان (SECU)، ۳۰ آوریل ۲۰۲۶</a>. آخرین بررسی این صفحه: {LAST_CHECKED}. شرایط
        ممکن است تغییر کند؛ همیشه سایت رسمی را بررسی کنید.
      </Notice>
    </div>
  );
}

function En() {
  return (
    <div className="prose-page max-w-3xl">
      <PageTitle
        title="Security screening and special measures for Iranians"
        intro="Why applications from Iranian nationals can take longer, and where the Government of Canada's special measures stand."
      />
      <h2>What the Government of Canada decided</h2>
      <ul>
        <li>June 19, 2024: the Islamic Revolutionary Guard Corps (IRGC) was listed as a terrorist entity under the Criminal Code.</li>
        <li>
          September 15, 2024: the Iranian regime (from June 23, 2003 onward) was designated under paragraph 35(1)(b) of the Immigration and Refugee Protection Act
          (IRPA). Senior officials of the regime are inadmissible to Canada.
        </li>
      </ul>
      <h2>What this means for applicants</h2>
      <p>
        According to IRCC, applicants from visa-required countries receive a preliminary assessment. Biometrics and fingerprints are checked against domestic and
        international databases, and files are referred to security partners where needed. IRCC says complex cases may increase processing times.
      </p>
      <p>
        Mandatory military service or ordinary public-sector work does not by itself make someone a senior official, but it can lead to more questions. Ask a
        licensed consultant or a lawyer to assess your own situation.
      </p>
      <h2>Official figures as of the latest report</h2>
      <ul>
        <li>About 17,800 applications reviewed for potential inadmissibility.</li>
        <li>239 visas cancelled by IRCC.</li>
        <li>32 senior Iranian officials reported inadmissible; 3 found inadmissible by the Immigration and Refugee Board.</li>
      </ul>
      <h2>Special measures for Iranians in Canada</h2>
      <ul>
        <li>From February 2023: some permits issued or extended free of charge.</li>
        <li>From March 2025: fees reinstated, and presence in Canada on or before February 28, 2025 required.</li>
        <li>From March 1, 2026: easier in-Canada work permit renewals for people whose permits were issued on or before February 28, 2025.</li>
      </ul>
      <Notice>
        Source: <a href={SOURCE}>IRCC briefing to the House of Commons Public Safety committee (SECU), April 30, 2026</a>. Page last checked: {LAST_CHECKED}. Rules
        change; always check the official site.
      </Notice>
    </div>
  );
}

export default async function Screening({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return locale === "fa" ? <Fa /> : <En />;
}
