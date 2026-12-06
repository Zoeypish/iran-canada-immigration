import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/news";
import type { Locale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";

const COPY = {
  fa: {
    title: "حریم خصوصی",
    description: "FLYNORTH چه اطلاعاتی جمع می‌کند، چرا، کجا نگه می‌دارد و چطور می‌توانید آن را ببینید یا حذف کنید.",
    updated: "آخرین به‌روزرسانی: ۶ دسامبر ۲۰۲۶",
    sections: [
      ["چه چیزی جمع می‌کنیم", [
        "اگر برای دیدن امتیاز دقیق ثبت‌نام کنید: نام کوچک، ایمیل، کشور محل زندگی (اختیاری)، زبان سایت، صفحه‌ای که از آن ثبت‌نام کردید، و پاسخ‌های فرم ارزیابی با امتیاز محاسبه‌شده.",
        "از شما شماره پاسپورت، تلفن، نشانی یا مدارک پرونده مهاجرتی نمی‌خواهیم.",
        "اگر ثبت‌نام نکنید، پاسخ‌های فرم فقط در مرورگر خودتان می‌ماند و به ما فرستاده نمی‌شود.",
      ]],
      ["چرا", [
        "برای نشان دادن و ذخیره نتیجه شما و اینکه بتوانید بعداً آن را ویرایش کنید.",
        "فقط اگر خودتان تیک بزنید: برای ایمیل نتایج دعوت‌ها و اخبار (هر ایمیل لینک لغو اشتراک دارد و درخواست لغو حداکثر ظرف ۱۰ روز کاری انجام می‌شود).",
        "فقط اگر خودتان تیک بزنید: تا یک مشاور یا وکیل تأییدشده از فهرست FLYNORTH درباره پرونده‌تان با شما تماس بگیرد. بدون این تیک اطلاعات شما به هیچ‌کس داده نمی‌شود.",
      ]],
      ["کجا و چه کسی می‌بیند", [
        "اطلاعات در پایگاه داده Supabase در منطقه کانادا (مرکزی) نگهداری می‌شود.",
        "فقط شما و مدیر سایت می‌توانید آن را ببینید. اطلاعات شما فروخته نمی‌شود.",
        "هر رضایتی که می‌دهید یا پس می‌گیرید با تاریخ و متن دقیق آن ثبت می‌شود.",
      ]],
      ["چه مدت", [
        "تا وقتی حساب خود را حذف کنید. حساب‌هایی که ۲ سال وارد نشده‌اند حذف می‌شوند.",
      ]],
      ["حقوق شما", [
        "در صفحه «نتیجه‌های من» می‌توانید اطلاعات خود را ببینید، رضایت‌ها را تغییر دهید و حساب و همه اطلاعات خود را برای همیشه حذف کنید.",
        "برای هر سؤال درباره حریم خصوصی از طریق صفحه «درباره ما» با ما تماس بگیرید.",
      ]],
    ] as [string, string[]][],
    my: "نتیجه‌های من",
    about: "درباره ما",
  },
  en: {
    title: "Privacy",
    description: "What FLYNORTH collects, why, where it is stored, and how you can see or delete it.",
    updated: "Last updated: 6 December 2026",
    sections: [
      ["What we collect", [
        "If you sign up to see your exact score: first name, email, country you live in (optional), site language, the page you signed up from, and your score form answers with the calculated score.",
        "We never ask for passport numbers, phone numbers, addresses or immigration file documents.",
        "If you don't sign up, your form answers stay in your own browser and are not sent to us.",
      ]],
      ["Why", [
        "To show and save your result, and let you edit it later.",
        "Only if you tick the box: to email you draw results and news (every email has an unsubscribe link, and we act on it within 10 business days).",
        "Only if you tick the box: so a verified consultant or lawyer from the FLYNORTH directory can contact you about your case. Without it, your details are shared with no one.",
      ]],
      ["Where, and who can see it", [
        "Data is stored in a Supabase database in the Canada (Central) region.",
        "Only you and the site owner can see it. We never sell your data.",
        "Every consent you give or withdraw is recorded with its date and exact wording.",
      ]],
      ["How long", [
        "Until you delete your account. Accounts not signed in to for 2 years are deleted.",
      ]],
      ["Your rights", [
        "On the My results page you can see your data, change your consents, and permanently delete your account and all your data.",
        "For any privacy question, contact us through the About page.",
      ]],
    ] as [string, string[]][],
    my: "My results",
    about: "About",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale: l } = await params;
  return pageMeta({ locale: l, rest: "privacy/", title: COPY[l].title, description: COPY[l].description });
}

export default async function Privacy({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale: l } = await params;
  const c = COPY[l];
  return (
    <div className="grid max-w-3xl gap-6">
      <div>
        <Breadcrumbs items={[{ name: c.title }]} />
        <h1 className="text-3xl font-extrabold">{c.title}</h1>
        <p className="mt-1 text-sm text-muted">{c.updated}</p>
      </div>
      {c.sections.map(([h, items]) => (
        <section key={h} className="grid gap-2">
          <h2 className="text-xl font-bold">{h}</h2>
          <ul className="list-disc space-y-1.5 ps-5 leading-8">
            {items.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>
      ))}
      <p className="flex gap-4 text-sm">
        <Link href={`/${l}/score/my-results/`} className="text-link underline">{c.my}</Link>
        <Link href={`/${l}/about/`} className="text-link underline">{c.about}</Link>
      </p>
    </div>
  );
}
