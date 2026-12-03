import fs from "node:fs";
import path from "node:path";
import type { Locale } from "@/lib/i18n";

export type Story = {
  id: string;
  slug: string;
  url: string;
  published: string;
  topic: TopicKey;
  provinces: string[];
  relevant: boolean;
  title_en: string;
  summary_en: string;
  title_fa: string;
  summary_fa: string;
  brief_en?: string;
  brief_fa?: string;
  points_en?: string[];
  points_fa?: string[];
  meta_en?: string;
  reviewed: boolean;
  machine_translated?: boolean;
  briefed_at?: string;
};

export type Photo = {
  id: string;
  src: string;
  alt: string;
  photographer: string;
  photographer_url: string;
  page_url: string;
  color: string;
};

export const TOPIC_KEYS = ["express-entry", "study", "family", "refugees", "citizenship", "visas-travel", "fraud-alerts", "policy"] as const;
export type TopicKey = (typeof TOPIC_KEYS)[number];

type Topic = { name: string; seoTitle: string; intro: string };

export const TOPICS: Record<TopicKey, Record<Locale, Topic>> = {
  "express-entry": {
    fa: {
      name: "کار و اکسپرس انتری",
      seoTitle: "اخبار اکسپرس انتری و مهاجرت کاری کانادا",
      intro:
        "اکسپرس انتری (Express Entry) سیستم اصلی کانادا برای انتخاب مهاجران ماهر است و امتیاز CRS تعیین می‌کند چه کسی دعوت‌نامه اقامت دائم می‌گیرد. در این بخش اطلاعیه‌های رسمی درباره تغییرات اکسپرس انتری، اجازه کار، برنامه‌های نیروی کار و مهاجرت فرانسوی‌زبان‌ها را می‌خوانید. هر خبر به متن رسمی دولت کانادا پیوند دارد.",
    },
    en: {
      name: "Work & Express Entry",
      seoTitle: "Express Entry and Canada work immigration news",
      intro:
        "Express Entry is Canada's main system for choosing skilled immigrants, and the Comprehensive Ranking System (CRS) decides who is invited to apply for permanent residence. This section collects official announcements on Express Entry changes, work permits, workforce programs and Francophone immigration. Every story links to the original Government of Canada release.",
    },
  },
  study: {
    fa: {
      name: "تحصیل",
      seoTitle: "اخبار ویزای تحصیلی و دانشجویان بین‌المللی کانادا",
      intro:
        "تغییرات ویزای تحصیلی (اجازه تحصیل)، سقف پذیرش دانشجویان بین‌المللی و اجازه کار پس از تحصیل (PGWP) را اینجا دنبال کنید. این خبرها مستقیم از اطلاعیه‌های اداره مهاجرت کانادا (IRCC) گرفته شده‌اند.",
    },
    en: {
      name: "Study",
      seoTitle: "Canada study permit and international student news",
      intro:
        "Follow changes to study permits, the cap on international students and the Post-Graduation Work Permit (PGWP). These stories come straight from Immigration, Refugees and Citizenship Canada (IRCC) announcements.",
    },
  },
  family: {
    fa: {
      name: "خانواده",
      seoTitle: "اخبار اسپانسرشیپ خانواده و ویزای والدین کانادا",
      intro:
        "خبرهای رسمی درباره اسپانسرشیپ همسر و فرزند، برنامه والدین و پدربزرگ و مادربزرگ و ویزای سوپر (Super Visa). هر تغییر در شرایط یا ظرفیت این برنامه‌ها اینجا منتشر می‌شود.",
    },
    en: {
      name: "Family",
      seoTitle: "Canada family sponsorship and parent visa news",
      intro:
        "Official news on spousal and child sponsorship, the Parents and Grandparents Program and the Super Visa. Changes to eligibility or intake for these programs are published here.",
    },
  },
  refugees: {
    fa: {
      name: "پناهندگی",
      seoTitle: "اخبار پناهندگی و درخواست پناهندگی در کانادا",
      intro:
        "تغییرات قوانین پناهندگی، روند بررسی درخواست پناهندگی و برنامه‌های اسکان مجدد کانادا. این بخش فقط اطلاع‌رسانی است؛ برای پرونده خود با وکیل یا مشاور دارای مجوز مشورت کنید.",
    },
    en: {
      name: "Refugees & asylum",
      seoTitle: "Canada refugee and asylum news",
      intro:
        "Changes to asylum rules, how refugee claims are decided and Canada's resettlement programs. This section is information only; for your own case, speak to a licensed consultant or lawyer.",
    },
  },
  citizenship: {
    fa: {
      name: "شهروندی و گذرنامه",
      seoTitle: "اخبار شهروندی و گذرنامه کانادا",
      intro:
        "خبرهای آزمون و مراسم شهروندی، تغییرات قانون شهروندی و خدمات گذرنامه کانادا، از جمله تمدید آنلاین گذرنامه.",
    },
    en: {
      name: "Citizenship & passports",
      seoTitle: "Canadian citizenship and passport news",
      intro: "News on the citizenship test and ceremonies, changes to citizenship law and Canadian passport services, including online renewal.",
    },
  },
  "visas-travel": {
    fa: {
      name: "ویزا و سفر",
      seoTitle: "اخبار ویزای توریستی و سفر به کانادا",
      intro:
        "تغییرات ویزای توریستی (ویزای اقامت موقت)، مجوز سفر الکترونیکی (eTA)، انگشت‌نگاری و قوانین مرزی کانادا. برای آمار رسمی ویزای اتباع ایران به صفحه آمار سر بزنید.",
    },
    en: {
      name: "Visas & travel",
      seoTitle: "Canada visitor visa and travel news",
      intro:
        "Changes to visitor visas (temporary resident visas), the electronic travel authorization (eTA), biometrics and border rules. For official visa figures for Iranian citizens, see the statistics page.",
    },
  },
  "fraud-alerts": {
    fa: {
      name: "هشدار مشاوران و کلاهبرداری",
      seoTitle: "هشدار کلاهبرداری مهاجرتی و نظارت بر مشاوران مهاجرت",
      intro:
        "اطلاعیه‌های رسمی درباره مشاوران مهاجرت دارای مجوز (RCIC)، جریمه نمایندگان غیرمجاز و روش‌های کلاهبرداری مهاجرتی. پیش از عقد قرارداد، مجوز مشاور را در فهرست مشاوران و وکلای همین سایت بررسی کنید.",
    },
    en: {
      name: "Consultant & fraud alerts",
      seoTitle: "Immigration fraud alerts and consultant regulation news",
      intro:
        "Official notices on licensed immigration consultants (RCIC), penalties for unauthorized representatives and common immigration scams. Before you sign a contract, check the consultant's licence in this site's directory.",
    },
  },
  policy: {
    fa: {
      name: "سیاست و برنامه مهاجرت",
      seoTitle: "برنامه سطح مهاجرت و سیاست‌های مهاجرتی کانادا",
      intro:
        "برنامه سالانه سطح مهاجرت کانادا، همکاری‌های بین‌المللی و تصمیم‌های کلی دولت درباره تعداد و نوع مهاجران. این تصمیم‌ها بر همه برنامه‌های مهاجرتی اثر می‌گذارند.",
    },
    en: {
      name: "Immigration policy",
      seoTitle: "Canada immigration levels plan and policy news",
      intro:
        "Canada's annual immigration levels plan, international cooperation and the government's overall decisions on how many and which immigrants to admit. These decisions shape every immigration program.",
    },
  },
};

export const PROVINCE_NAMES: Record<string, Record<Locale, string>> = {
  ontario: { fa: "انتاریو", en: "Ontario" },
  "british-columbia": { fa: "بریتیش کلمبیا", en: "British Columbia" },
  alberta: { fa: "آلبرتا", en: "Alberta" },
  saskatchewan: { fa: "ساسکاچوان", en: "Saskatchewan" },
  manitoba: { fa: "منیتوبا", en: "Manitoba" },
  quebec: { fa: "کبک", en: "Quebec" },
  "new-brunswick": { fa: "نیوبرانزویک", en: "New Brunswick" },
  "nova-scotia": { fa: "نوا اسکوشیا", en: "Nova Scotia" },
  "prince-edward-island": { fa: "جزیره پرنس ادوارد", en: "Prince Edward Island" },
  "newfoundland-and-labrador": { fa: "نیوفاندلند و لابرادور", en: "Newfoundland and Labrador" },
  yukon: { fa: "یوکان", en: "Yukon" },
  "northwest-territories": { fa: "قلمرو شمال غربی", en: "Northwest Territories" },
  nunavut: { fa: "نوناووت", en: "Nunavut" },
};

const DATA = path.join(process.cwd(), "data", "news");

function readJson<T>(file: string): T | null {
  const full = path.join(DATA, file);
  return fs.existsSync(full) ? (JSON.parse(fs.readFileSync(full, "utf8")) as T) : null;
}

let cache: Story[] | null = null;

/** Published stories, newest first: relevant, not duplicates, with an address. */
export function stories(): Story[] {
  if (!cache) {
    const raw = readJson<{ items: Story[] }>("ircc.json")?.items ?? [];
    cache = raw
      .filter((s) => s.relevant && s.slug && (TOPIC_KEYS as readonly string[]).includes(s.topic))
      .sort((a, b) => b.published.localeCompare(a.published));
  }
  return cache;
}

export const storyBySlug = (slug: string) => stories().find((s) => s.slug === slug);
export const isTopic = (key: string): key is TopicKey => (TOPIC_KEYS as readonly string[]).includes(key);
export const storiesInTopic = (topic: TopicKey) => stories().filter((s) => s.topic === topic);

/** Related stories: same topic first, then shared province, newest first. */
export function related(story: Story, n = 4): Story[] {
  const others = stories().filter((s) => s.slug !== story.slug);
  const score = (s: Story) => (s.topic === story.topic ? 2 : 0) + (s.provinces.some((p) => story.provinces.includes(p)) ? 1 : 0);
  return others
    .map((s) => ({ s, k: score(s) }))
    .filter((x) => x.k > 0)
    .sort((a, b) => b.k - a.k || b.s.published.localeCompare(a.s.published))
    .slice(0, n)
    .map((x) => x.s);
}

/** Does this story have real Persian text? Without it, the Persian page is held out of search. */
export const hasPersian = (s: Story) => Boolean(s.title_fa && s.summary_fa);

export function storyText(s: Story, l: Locale) {
  const fa = l === "fa" && hasPersian(s);
  return {
    lang: (fa || l === "en" ? l : "en") as Locale,
    title: fa ? s.title_fa : s.title_en,
    summary: fa ? s.summary_fa : s.meta_en || s.summary_en,
    brief: fa ? s.brief_fa : s.brief_en,
    points: (fa ? s.points_fa : s.points_en) ?? [],
    translated: fa,
  };
}

// ---- Photos -----------------------------------------------------------------

let photoCache: Record<string, Photo[]> | null = null;
function photoGroups(): Record<string, Photo[]> {
  if (!photoCache) photoCache = readJson<{ groups: Record<string, Photo[]> }>("photos.json")?.groups ?? {};
  return photoCache;
}

function hash(text: string) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h;
}

/** The same story always gets the same photo from its topic's set. */
export function photoFor(s: Story): Photo | null {
  const group = photoGroups()[s.topic] ?? [];
  return group.length ? group[hash(s.id) % group.length] : null;
}

export const UTM = "utm_source=iran_canada_immigration&utm_medium=referral";

/** Unsplash image address at a given size (Unsplash's image server crops and converts). */
export const photoUrl = (p: Photo, w: number, h = Math.round((w * 9) / 16)) =>
  `${p.src}${p.src.includes("?") ? "&" : "?"}w=${w}&h=${h}&fit=crop&auto=format&q=70`;

// ---- Dates --------------------------------------------------------------------

/** Persian pages show Solar Hijri dates (۱۴ آبان ۱۴۰۵); English pages show 5 Nov 2026. */
export function newsDate(iso: string, l: Locale) {
  const d = new Date(`${iso.slice(0, 10)}T12:00:00Z`);
  return new Intl.DateTimeFormat(l === "fa" ? "fa-IR-u-ca-persian" : "en-CA", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}
