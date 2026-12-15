export const locales = ["fa", "en"] as const;
export type Locale = (typeof locales)[number];

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export const dir = (l: Locale) => (l === "fa" ? "rtl" : "ltr");

const fa = {
  siteName: "FLYNORTH",
  siteShort: "FLYNORTH",
  /** Former site name, kept as the descriptive line beside the logo and in titles. */
  siteDesc: "وضعیت مهاجرت ایرانیان به کانادا",
  /** Slogan shown beside the logo. */
  slogan: "مسیر مهاجرت به کانادا از اینجا می‌گذرد",
  tagline: "آمار رسمی، نمایندگان مجاز و اخبار مهاجرت کانادا، فقط برای اتباع ایران",
  nav: { dashboard: "آمار", directory: "مشاوران و وکلا", screening: "بررسی امنیتی", news: "اخبار", provinces: "استان‌ها", about: "درباره", doctors: "مسیر پزشکان" },
  switchLang: "English",
  disclaimer:
    "این سایت فقط اطلاع‌رسانی است و مشاوره حقوقی یا مهاجرتی نمی‌دهد. برای پرونده خود با مشاور دارای مجوز (RCIC) یا وکیل مشورت کنید.",
  source: "منبع",
  updated: "آخرین به‌روزرسانی",
  roundingNote: "اداره مهاجرت کانادا (IRCC) این ارقام را به نزدیک‌ترین مضرب ۵ گرد می‌کند و مقادیر ۰ تا ۵ را نمایش نمی‌دهد.",
  noData:
    "داده‌ها پس از اولین به‌روزرسانی ماهانه از سایت داده‌های باز دولت کانادا اینجا نمایش داده می‌شوند.",
  dashboard: {
    title: "آمار رسمی مهاجرت اتباع ایران",
    intro:
      "ارقام ماهانه اداره مهاجرت، پناهندگی و شهروندی کانادا (IRCC) برای شهروندان ایران. همه ارقام از داده‌های باز دولت کانادا گرفته شده‌اند.",
    prLast12: "اقامت دائم در ۱۲ ماه اخیر",
    studyLast12: "مجوز تحصیل در ۱۲ ماه اخیر",
    latestMonth: "آخرین ماه موجود",
    prMonthly: "پذیرش اقامت دائم در هر ماه",
    prByCategory: "اقامت دائم بر اساس نوع برنامه، در هر سال",
    studyMonthly: "دارندگان مجوز تحصیل جدید در هر ماه",
    processing: "پرونده‌های دریافت‌شده و نهایی‌شده",
    approvalRate: "سهم تأییدشده از پرونده‌های رسیدگی‌شده",
    approvalNote: "محاسبه ما: تأییدشده ÷ رسیدگی‌شده در هر ماه. IRCC این نسبت را منتشر نمی‌کند. رسیدگی‌شده شامل ردشده و پس‌گرفته‌شده است، و پرونده‌های تأییدشده در یک ماه لزوماً همان پرونده‌های رسیدگی‌شده آن ماه نیستند؛ پس این عدد تقریبی است.",
    people: "نفر",
    month: "ماه",
  },
  directory: {
    title: "فهرست مشاوران مهاجرت و وکلای دارای مجوز",
    intro:
      "اطلاعات این فهرست فقط از ثبت‌های رسمی می‌آید: کالج مشاوران مهاجرت و شهروندی (CICC) برای مشاوران و کانون‌های وکلای استانی برای وکلا. برای هر نفر وضعیت مجوز و سوابق انضباطی رسمی نمایش داده می‌شود.",
    noRatings:
      "دولت کانادا نرخ قبولی یا رد پرونده را برای هیچ مشاور یا وکیلی منتشر نمی‌کند، بنابراین ما هم امتیاز یا نرخ قبولی نشان نمی‌دهیم.",
    search: "جستجوی نام، شهر یا شماره مجوز",
    all: "همه",
    consultant: "مشاور (RCIC)",
    lawyer: "وکیل",
    persianOnly: "فقط فارسی‌زبان",
    licence: "شماره مجوز",
    status: "وضعیت مجوز",
    discipline: "سوابق انضباطی",
    noDiscipline: "سابقه انضباطی منتشرشده‌ای نیست",
    verified: "آخرین بررسی",
    official: "مشاهده در ثبت رسمی",
    empty:
      "فهرست در حال آماده‌سازی است. ما از CICC و کانون‌های وکلا اجازه استفاده از داده‌های ثبت را درخواست کرده‌ایم. تا آن زمان می‌توانید مستقیم در ثبت‌های رسمی جستجو کنید:",
    checkYourself: "همیشه پیش از امضای قرارداد، مجوز نماینده را خودتان در ثبت رسمی بررسی کنید.",
    statuses: { active: "فعال", suspended: "تعلیق", revoked: "لغو شده", inactive: "غیرفعال" } as Record<string, string>,
    results: "نتیجه",
  },
  news: {
    title: "اخبار مهاجرت کانادا",
    intro: "اطلاعیه‌های رسمی اداره مهاجرت کانادا. خلاصه فارسی هر خبر پس از بازبینی ویراستار اضافه می‌شود.",
    read: "متن کامل در سایت دولت کانادا",
    pending: "خلاصه فارسی به‌زودی",
    empty: "اخبار پس از اولین به‌روزرسانی نمایش داده می‌شوند.",
  },
  about: { title: "درباره این سایت" },
};

type Dict = typeof fa;

const en: Dict = {
  siteName: "FLYNORTH",
  siteShort: "FLYNORTH",
  siteDesc: "Iranian Immigration Status in Canada",
  slogan: "Helping You Navigate Your Canadian Journey.",
  tagline: "Official figures, licensed representatives and Canadian immigration news, for Iranian nationals only",
  nav: { dashboard: "Statistics", directory: "Consultants & lawyers", screening: "Security screening", news: "News", provinces: "Provinces", about: "About", doctors: "Doctors' Roadmap" },
  switchLang: "فارسی",
  disclaimer:
    "This site provides information only, not legal or immigration advice. For your case, consult a licensed consultant (RCIC) or a lawyer.",
  source: "Source",
  updated: "Last updated",
  roundingNote: "IRCC rounds these figures to the nearest 5 and hides values from 0 to 5.",
  noData: "Figures appear here after the first monthly refresh from the Government of Canada open data portal.",
  dashboard: {
    title: "Official immigration figures for Iranian nationals",
    intro:
      "Monthly figures from Immigration, Refugees and Citizenship Canada (IRCC) for citizens of Iran. All numbers come from Government of Canada open data.",
    prLast12: "New permanent residents, last 12 months",
    studyLast12: "New study permit holders, last 12 months",
    latestMonth: "Latest month available",
    prMonthly: "Permanent residents admitted each month",
    prByCategory: "Permanent residents by program, per year",
    studyMonthly: "New study permit holders each month",
    processing: "Applications received and finalized",
    approvalRate: "Share of processed applications approved",
    approvalNote: "Our calculation: approved ÷ processed each month. IRCC does not publish this ratio. Processed includes refused and withdrawn files, and files approved in a month are not exactly the files processed that month, so treat it as approximate.",
    people: "people",
    month: "Month",
  },
  directory: {
    title: "Licensed immigration consultants and lawyers",
    intro:
      "Everything in this directory comes from official registers: the College of Immigration and Citizenship Consultants (CICC) for consultants and the provincial law societies for lawyers. Each entry shows licence status and official discipline records.",
    noRatings:
      "The Government of Canada does not publish approval or refusal rates for any consultant or lawyer, so we do not show ratings or success rates.",
    search: "Search name, city or licence number",
    all: "All",
    consultant: "Consultant (RCIC)",
    lawyer: "Lawyer",
    persianOnly: "Speaks Persian",
    licence: "Licence number",
    status: "Licence status",
    discipline: "Discipline records",
    noDiscipline: "No published discipline records",
    verified: "Last checked",
    official: "View on the official register",
    empty:
      "The directory is being prepared. We have asked the CICC and the law societies for permission to reuse their register data. Until then, you can search the official registers directly:",
    checkYourself: "Always check a representative's licence on the official register yourself before signing anything.",
    statuses: { active: "Active", suspended: "Suspended", revoked: "Revoked", inactive: "Inactive" },
    results: "results",
  },
  news: {
    title: "Canadian immigration news",
    intro: "Official announcements from IRCC. A Persian summary is added to each item after an editor reviews it.",
    read: "Full text on canada.ca",
    pending: "Persian summary coming soon",
    empty: "News appears here after the first refresh.",
  },
  about: { title: "About this site" },
};

export const dictionaries: Record<Locale, Dict> = { fa, en };
export const t = (l: Locale) => dictionaries[l];

const faDigits = "۰۱۲۳۴۵۶۷۸۹";
export function formatNumber(n: number, l: Locale) {
  return new Intl.NumberFormat(l === "fa" ? "fa-IR" : "en-CA").format(n);
}
export function formatMonth(ym: string, l: Locale) {
  const [y, m] = ym.split("-").map(Number);
  return new Intl.DateTimeFormat(l === "fa" ? "fa-IR-u-ca-gregory" : "en-CA", { year: "numeric", month: "short", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, 1)),
  );
}
export function formatDate(iso: string, l: Locale) {
  if (!iso) return "";
  const d = new Date(iso.length === 10 ? iso + "T00:00:00Z" : iso);
  return new Intl.DateTimeFormat(l === "fa" ? "fa-IR-u-ca-gregory" : "en-CA", { dateStyle: "medium", timeZone: "UTC" }).format(d);
}
export const toFaDigits = (s: string) => s.replace(/\d/g, (d) => faDigits[Number(d)]);
