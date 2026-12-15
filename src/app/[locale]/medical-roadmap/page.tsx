import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/news";
import { Notice } from "@/components/ui";
import { t, type Locale } from "@/lib/i18n";
import { abs, breadcrumbJsonLd, JsonLd, pageMeta } from "@/lib/seo";

// A plain-language roadmap for Iranian medical students who want to practise in
// Canada or the United States. Facts checked against official sources on the date below.
const PUBLISHED = "2026-12-15";
const MODIFIED = "2026-12-15";
const REST = "medical-roadmap/";

type Step = { title: string; what: string; when?: string };
type Copy = {
  title: string;
  description: string;
  h1: string;
  lead: string;
  checked: string;
  toc: [string, string][];
  shortH: string;
  short: [string, string][];
  step0H: string;
  step0: string;
  step0Notes: [string, string][];
  step0Foot: string;
  routeA: string;
  routeAIntro: string;
  aSteps: Step[];
  aNotesH: string;
  aNotes: [string, string][];
  aRisk: string;
  routeB: string;
  routeBIntro: string;
  bSteps: Step[];
  provH: string;
  provIntro: string;
  provinces: [string, string][];
  prH: string;
  prIntro: string;
  pr: [string, string][];
  prLinks: string;
  routeC: string;
  cIntro: string;
  c: [string, string][];
  routeD: string;
  d: string;
  nowH: string;
  now: [string, string[]][];
  rulesH: string;
  rules: string[];
  faqH: string;
  faq: [string, string][];
  sourcesH: string;
  sources: [string, string, string][];
  related: string;
  links: [string, string][];
  disclaimer: string;
  whenLabel: string;
};

const SOURCES_EN: [string, string, string][] = [
  ["World Directory of Medical Schools", "https://www.wdoms.org/", "Check your school's Sponsor Notes"],
  ["ECFMG", "https://www.ecfmg.org/", "U.S. certification, Pathways, J-1 sponsorship"],
  ["USMLE", "https://www.usmle.org/", "Step 1 and Step 2 CK"],
  ["NRMP", "https://www.nrmp.org/", "U.S. residency Match"],
  ["Medical Council of Canada", "https://mcc.ca/", "MCCQE, NAC, free pathway navigation"],
  ["physiciansapply.ca", "https://physiciansapply.ca/", "Degree verification and exam applications"],
  ["CaRMS", "https://www.carms.ca/", "Canadian residency match, province-by-province rules"],
  ["IRCC: medical doctors", "https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada/hire-temporary-foreign/doctors.html", "Live and work as a doctor in Canada"],
  ["U.S. travel-ban status", "https://travel.state.gov/", "Visa suspension updates"],
];

const COPY: Record<Locale, Copy> = {
  en: {
    title: "Roadmap for Iranian medical students: practising medicine in Canada and the U.S.",
    description:
      "Step-by-step roadmap for Iranian medical students and graduates who want to practise in Canada or the United States: USMLE, ECFMG, MCCQE, NAC, CaRMS, residency, the 2026 U.S. visa ban and permanent residence.",
    h1: "Roadmap for Iranian medical students: practising medicine in North America",
    lead: "Rules in both countries changed a lot in 2025 and 2026, and they keep changing. Use this page as a map, and check each step on the official site before you pay fees or make plans.",
    checked: "Last checked",
    toc: [
      ["short", "The short version"],
      ["step-0", "Step 0: your school"],
      ["route-a", "Route A: United States"],
      ["route-b", "Route B: Canada"],
      ["route-c", "Route C: research or PhD"],
      ["route-d", "Route D: as a specialist"],
      ["now", "What to do now"],
      ["sources", "Official sources"],
    ],
    shortH: "The short version",
    short: [
      ["Research and practice are separate tracks", "A PhD or research fellowship in North America is valuable, but it never gives you a licence to treat patients. To practise, you have to pass the licensing exams and almost always complete residency in the country where you want to work."],
      ["Canada: immigration comes first", "The Canadian residency match (CaRMS) is open only to Canadian citizens and permanent residents. For an Iranian graduate, the immigration step comes before the medical step."],
      ["United States: exams yes, visas no (for now)", "You can take the U.S. exams, but since January 1, 2026 a presidential proclamation has suspended all visas for Iranian nationals, including J-1 and H-1B. Exceptions are rare and unpredictable."],
      ["Best strategy while you are a student", "Start the exams early (USMLE Step 1 and/or the MCCQE), build your English and research, and plan an immigration route in parallel. That keeps both doors open whichever way policy moves."],
    ],
    step0H: "Step 0: Confirm your medical school is eligible",
    step0: "Before anything else, look up your school in the World Directory of Medical Schools (wdoms.org) and open the Sponsor Notes tab.",
    step0Notes: [
      ["ECFMG note", "You can sit the USMLE and get ECFMG Certification (United States)."],
      ["Canada note", "You can register with the Medical Council of Canada (MCC)."],
    ],
    step0Foot: "If a note is missing, that country's route is closed. Most major Iranian universities (Tehran, Shahid Beheshti, Iran, Shiraz, Isfahan, Mashhad, Tabriz) are listed, but check your own school.",
    routeA: "Route A: United States",
    routeAIntro: "Eight steps from medical school to a full licence. The first five can start before or around graduation.",
    aSteps: [
      { title: "ECFMG / MyIntealth account", what: "Registration and verification of your identity and medical school.", when: "As a student" },
      { title: "USMLE Step 1", what: "Basic sciences exam, pass or fail.", when: "As a student, after basic sciences" },
      { title: "USMLE Step 2 CK", what: "Clinical knowledge exam. It is scored, and the score matters a lot for the Match.", when: "Final years or after graduating" },
      { title: "OET Medicine", what: "English test required for ECFMG Certification.", when: "Anytime; scores have validity limits" },
      { title: "ECFMG Pathway", what: "Proves clinical and communication skills. Pathways 3 to 5 are for recent graduates (graduated on or after January 1, 2023).", when: "Around graduation" },
      { title: "ERAS application and NRMP Match", what: "Applying to and matching into residency.", when: "Applications open in September, results in March" },
      { title: "Visa (J-1 sponsored by ECFMG, or H-1B)", what: "Needed to start residency.", when: "After matching" },
      { title: "Residency (3 to 7 years), then a state licence", what: "Supervised training, then a full licence from a state medical board." },
    ],
    aNotesH: "Practical notes for an Iranian candidate",
    aNotes: [
      ["Exam location", "USMLE exams are not offered inside Iran, so candidates usually travel to a test centre in a nearby country. Check the Prometric centre list before booking."],
      ["Paying fees", "Sanctions block Iranian bank cards. You will need a card or payment method issued outside Iran, so sort this out early."],
      ["Cost", "Budget roughly US$1,000 or more each for Step 1 and Step 2 CK (international fees), plus OET, the Pathway, ERAS, travel and interviews."],
      ["U.S. clinical experience", "Observerships and electives in the U.S. strongly help the Match, but the visa ban makes them hard to get right now."],
      ["Dual nationals", "The ban has an exception for dual nationals who apply with the passport of a country that is not suspended."],
    ],
    aRisk: "The big risk: even with excellent scores and a Match, under the current ban you may not get a visa to start residency. Taking the USMLE is still worthwhile, because the scores keep the U.S. option open if policy changes. Physicians were exempted from a related USCIS processing hold in April–May 2026, but the visa ban itself still stands.",
    routeB: "Route B: Canada",
    routeBIntro: "The exams are open to you from abroad. The residency match is not, until you have permanent residence.",
    bSteps: [
      { title: "physiciansapply.ca account", what: "Verifies your medical degree with the Medical Council of Canada." },
      { title: "MCCQE (formerly MCCQE Part I)", what: "Computer-based knowledge exam, renamed on April 1, 2026 (same exam). Students can take it up to 15 months before they graduate." },
      { title: "NAC Examination", what: "Clinical skills exam (OSCE), taken in Canada. You can do it before or after the MCCQE." },
      { title: "Language test", what: "IELTS Academic or CELPIP for English (French for Quebec). Thresholds vary by province." },
      { title: "Permanent residence or citizenship", what: "Required to enter CaRMS. This is the main obstacle for an Iranian graduate." },
      { title: "CaRMS R-1 match (IMG stream)", what: "Applying to residency in the positions set aside for international medical graduates." },
      { title: "Residency (2 to 5+ years)", what: "Family medicine takes 2 years and offers the most IMG positions." },
      { title: "Certification and provincial licence", what: "LMCC, then CFPC or Royal College certification, then a licence from the provincial college (for example CPSO in Ontario)." },
    ],
    provH: "Pick a target province early",
    provIntro: "Every province sets its own rules for IMG positions.",
    provinces: [
      ["Ontario", "In 2025 Ontario limited first-iteration IMG positions to people who went to high school in Ontario. The province rescinded that rule on March 23, 2026, and CaRMS says no new IMG requirement applies to the 2027 match. Check CaRMS before you apply, because this has changed twice already."],
      ["British Columbia", "IMGs must pass the IMGBC Clinical Assessment Program, and matched IMGs owe return of service in a community of need."],
      ["Alberta", "IMGs must go through the Alberta International Medical Graduate (AIMG) program."],
      ["Most provinces", "IMG positions usually come with return of service: often 2 to 5 years in an underserved area."],
    ],
    prH: "How to get permanent residence (the step before CaRMS)",
    prIntro: "These are the realistic routes for a new graduate.",
    pr: [
      ["Express Entry", "General or category draws. Points come from age, education, English or French scores and work experience. French ability adds a lot of points."],
      ["Study in Canada first", "A master's or PhD, then a post-graduation work permit, then PR. This is where the research route helps: not as a licence, but as a way to get status in Canada."],
      ["Provincial nominee programs", "A nomination adds 600 CRS points in Express Entry or leads to PR through a provincial stream."],
      ["Not for new graduates", "The 2026 Express Entry category for physicians requires at least one year of work in Canada as a licensed doctor, so it does not help a new graduate."],
    ],
    prLinks: "Check your own Express Entry options",
    routeC: "Route C: The research or PhD bridge",
    cIntro: "Many Iranian doctors have gone abroad through research first. Here is what that route does and doesn't do.",
    c: [
      ["What it gives", "A study permit or visa, North American references, publications, and for Canada a realistic route to PR. Some go on to residency afterwards: one Isfahan graduate did a PhD at MD Anderson, then U.S. residency and an oncology fellowship, and is now faculty."],
      ["What it doesn't give", "Permission to practise. After the PhD you would still go through Route A or B (exams and residency)."],
      ["The trade-off", "A PhD adds 4 to 6 years and your clinical knowledge gets rusty. Some programs prefer recent graduates. If your goal is clinical practice, a 1 to 2 year master's or research fellowship is often a better bridge than a full PhD."],
      ["What makes an application strong", "Quality over quantity: first-author papers, good journals, a supervisor who will write a specific reference letter, and clear research interests. A Google Scholar profile helps."],
    ],
    routeD: "Route D: Later, as an experienced specialist",
    d: "If you complete specialist training in Iran first, other routes open later: provincial practice-ready assessment programs, the Royal College Practice Eligibility Route, and newer provincial fast tracks. These skip full residency but are years away, competitive, and usually need a job offer from a province. Worth knowing about, not worth planning around now.",
    nowH: "What to do now, while you are still in medical school",
    now: [
      ["Now", ["Check your school on wdoms.org", "Start serious English (target IELTS 7+ or OET B)", "Get a payment method outside Iran", "Join a research group and aim for 1 to 3 solid papers"]],
      ["Middle years", ["Prepare and take USMLE Step 1 (useful for both countries)", "Keep a list of clinical rotations and supervisors who can vouch for you", "Build a clean CV"]],
      ["Final 1 to 2 years", ["Take Step 2 CK and/or the MCCQE", "Get official transcripts and English translations of your diploma", "Decide on a target country and province", "Start the PR or study-permit plan"]],
      ["After graduation", ["ECFMG Pathway and OET (U.S.)", "NAC exam (Canada)", "Observerships or a research position abroad", "Apply to the Match once eligible"]],
    ],
    rulesH: "Golden rules",
    rules: [
      "Keep both countries open until the immigration picture is clear.",
      "Don't graduate and wait: long gaps since graduation hurt residency applications in both countries.",
      "Be careful with paid \"agents\" who promise residency or a licence. Every legitimate step goes through the official bodies below.",
    ],
    faqH: "Common questions",
    faq: [
      ["Can an Iranian medical graduate apply to CaRMS?", "Only after becoming a Canadian permanent resident or citizen. The exams (MCCQE, NAC) can be taken before that."],
      ["Can Iranians take the USMLE in 2026?", "Yes, if their school has an ECFMG note in the World Directory of Medical Schools. The exams are not offered in Iran, so candidates travel to a test centre in another country."],
      ["Can an Iranian doctor get a J-1 or H-1B visa for U.S. residency in 2026?", "Since January 1, 2026, visas for Iranian nationals are suspended, including J-1 and H-1B. Exceptions are rare, though dual nationals applying on a non-suspended passport are exempt."],
      ["Does a PhD in Canada or the U.S. let me practise medicine?", "No. Research gives status, references and publications, but practising still needs the licensing exams and residency."],
    ],
    sourcesH: "Official sources to check",
    sources: SOURCES_EN,
    related: "Related on this site",
    links: [
      ["eligibility/", "Which Canadian immigration programs fit you"],
      ["score/", "Quick Express Entry score check"],
      ["eligibility/crs/", "Express Entry CRS points table"],
      ["provinces/", "Provincial nominee programs"],
      ["directory/", "Find a licensed consultant or lawyer"],
    ],
    disclaimer: "This page is general information, not legal or immigration advice. Rules change often: confirm every step with the official body before paying fees.",
    whenLabel: "When",
  },
  fa: {
    title: "نقشه راه دانشجوی پزشکی ایرانی برای طبابت در کانادا و آمریکا",
    description:
      "راهنمای قدم‌به‌قدم برای دانشجویان و فارغ‌التحصیلان پزشکی ایرانی که می‌خواهند در کانادا یا آمریکا طبابت کنند: USMLE، ECFMG، MCCQE، NAC، CaRMS، رزیدنسی، ممنوعیت ویزای آمریکا در ۲۰۲۶ و اقامت دائم.",
    h1: "نقشه راه دانشجوی پزشکی ایرانی: طبابت در آمریکای شمالی",
    lead: "قوانین هر دو کشور در ۲۰۲۵ و ۲۰۲۶ خیلی تغییر کرده و هنوز هم تغییر می‌کند. از این صفحه به‌عنوان نقشه استفاده کنید و پیش از پرداخت هر هزینه یا برنامه‌ریزی، هر مرحله را در سایت رسمی بررسی کنید.",
    checked: "آخرین بررسی",
    toc: [
      ["short", "خلاصه"],
      ["step-0", "قدم صفر: دانشگاه شما"],
      ["route-a", "مسیر الف: آمریکا"],
      ["route-b", "مسیر ب: کانادا"],
      ["route-c", "مسیر ج: پژوهش یا دکترا"],
      ["route-d", "مسیر د: به‌عنوان متخصص"],
      ["now", "از همین حالا چه کنید"],
      ["sources", "منابع رسمی"],
    ],
    shortH: "خلاصه",
    short: [
      ["پژوهش و طبابت دو مسیر جدا هستند", "دکترا یا فلوشیپ پژوهشی در آمریکای شمالی ارزشمند است، اما هرگز مجوز درمان بیمار نمی‌دهد. برای طبابت باید آزمون‌های صدور مجوز را بگذرانید و تقریباً همیشه دوره رزیدنسی را در همان کشوری که می‌خواهید کار کنید تمام کنید."],
      ["کانادا: اول مهاجرت", "سامانه تطبیق رزیدنسی کانادا (CaRMS) فقط برای شهروندان و مقیمان دائم کانادا باز است. برای فارغ‌التحصیل ایرانی، قدم مهاجرتی پیش از قدم پزشکی می‌آید."],
      ["آمریکا: آزمون بله، ویزا فعلاً نه", "آزمون‌های آمریکا برای شما باز است، اما از ۱ ژانویه ۲۰۲۶ یک فرمان ریاست‌جمهوری صدور همه ویزاها برای اتباع ایران، از جمله J-1 و H-1B، را متوقف کرده است. استثناها کم و غیرقابل پیش‌بینی‌اند."],
      ["بهترین راهبرد در دوران دانشجویی", "آزمون‌ها را زود شروع کنید (USMLE Step 1 و/یا MCCQE)، زبان انگلیسی و سابقه پژوهشی بسازید و هم‌زمان یک مسیر مهاجرتی برنامه‌ریزی کنید. این‌طوری هر دو در باز می‌ماند، سیاست‌ها به هر سمتی بروند."],
    ],
    step0H: "قدم صفر: مطمئن شوید دانشکده پزشکی شما واجد شرایط است",
    step0: "پیش از هر کاری، دانشکده خود را در فهرست جهانی دانشکده‌های پزشکی (wdoms.org) پیدا کنید و زبانه Sponsor Notes را باز کنید.",
    step0Notes: [
      ["یادداشت ECFMG", "می‌توانید در USMLE شرکت کنید و گواهی ECFMG (آمریکا) بگیرید."],
      ["یادداشت Canada", "می‌توانید در شورای پزشکی کانادا (MCC) ثبت‌نام کنید."],
    ],
    step0Foot: "اگر یادداشت یک کشور نباشد، مسیر آن کشور بسته است. بیشتر دانشگاه‌های بزرگ ایران (تهران، شهید بهشتی، ایران، شیراز، اصفهان، مشهد، تبریز) در فهرست هستند، اما دانشگاه خودتان را بررسی کنید.",
    routeA: "مسیر الف: ایالات متحده آمریکا",
    routeAIntro: "هشت قدم از دانشکده پزشکی تا مجوز کامل. پنج قدم اول را می‌توان پیش از فارغ‌التحصیلی یا حوالی آن شروع کرد.",
    aSteps: [
      { title: "حساب ECFMG / MyIntealth", what: "ثبت‌نام و تأیید هویت و دانشکده پزشکی شما.", when: "در دوران دانشجویی" },
      { title: "USMLE Step 1", what: "آزمون علوم پایه، به‌صورت قبول یا رد.", when: "در دوران دانشجویی، پس از علوم پایه" },
      { title: "USMLE Step 2 CK", what: "آزمون دانش بالینی. نمره دارد و نمره آن برای Match خیلی مهم است.", when: "سال‌های آخر یا پس از فارغ‌التحصیلی" },
      { title: "OET Medicine", what: "آزمون زبان انگلیسی که برای گواهی ECFMG لازم است.", when: "هر زمان؛ نمره‌ها مدت اعتبار دارند" },
      { title: "ECFMG Pathway", what: "مهارت‌های بالینی و ارتباطی را اثبات می‌کند. Pathway های ۳ تا ۵ برای فارغ‌التحصیلان جدید است (فارغ‌التحصیلی از ۱ ژانویه ۲۰۲۳ به بعد).", when: "حوالی فارغ‌التحصیلی" },
      { title: "درخواست ERAS و NRMP Match", what: "درخواست و تطبیق برای دوره رزیدنسی.", when: "درخواست‌ها از سپتامبر، نتایج در مارس" },
      { title: "ویزا (J-1 با حمایت ECFMG یا H-1B)", what: "برای شروع رزیدنسی لازم است.", when: "پس از Match" },
      { title: "رزیدنسی (۳ تا ۷ سال) و سپس مجوز ایالتی", what: "آموزش زیر نظر، سپس مجوز کامل از هیئت پزشکی ایالت." },
    ],
    aNotesH: "نکته‌های عملی برای داوطلب ایرانی",
    aNotes: [
      ["محل آزمون", "آزمون‌های USMLE در ایران برگزار نمی‌شود و داوطلبان معمولاً به مرکز آزمون در یک کشور نزدیک سفر می‌کنند. پیش از رزرو، فهرست مراکز Prometric را بررسی کنید."],
      ["پرداخت هزینه‌ها", "تحریم‌ها کارت‌های بانکی ایرانی را مسدود می‌کند. به کارت یا روش پرداختی صادرشده در خارج از ایران نیاز دارید؛ این را زود حل کنید."],
      ["هزینه", "برای Step 1 و Step 2 CK هر کدام حدود ۱٬۰۰۰ دلار آمریکا یا بیشتر (هزینه بین‌المللی) در نظر بگیرید، به‌اضافه OET، Pathway، ERAS، سفر و مصاحبه‌ها."],
      ["تجربه بالینی در آمریکا", "Observership و Elective در آمریکا شانس Match را خیلی بالا می‌برد، اما ممنوعیت ویزا گرفتن آن را فعلاً سخت کرده است."],
      ["دوتابعیتی‌ها", "ممنوعیت برای افرادی که با گذرنامه کشوری که مشمول تعلیق نیست درخواست می‌دهند استثنا دارد."],
    ],
    aRisk: "ریسک اصلی: حتی با نمره عالی و Match، با ممنوعیت فعلی ممکن است برای شروع رزیدنسی ویزا نگیرید. با این حال گذراندن USMLE ارزش دارد، چون اگر سیاست‌ها تغییر کند نمره‌ها گزینه آمریکا را باز نگه می‌دارد. پزشکان در آوریل و مه ۲۰۲۶ از یک توقف بررسی پرونده در USCIS معاف شدند، اما خود ممنوعیت ویزا همچنان برقرار است.",
    routeB: "مسیر ب: کانادا",
    routeBIntro: "آزمون‌ها از خارج از کانادا برای شما باز است. اما سامانه تطبیق رزیدنسی تا وقتی اقامت دائم نگرفته‌اید باز نیست.",
    bSteps: [
      { title: "حساب physiciansapply.ca", what: "مدرک پزشکی شما را نزد شورای پزشکی کانادا تأیید می‌کند." },
      { title: "MCCQE (نام قبلی MCCQE Part I)", what: "آزمون رایانه‌ای دانش پزشکی که از ۱ آوریل ۲۰۲۶ تغییر نام داد (همان آزمون است). دانشجویان می‌توانند تا ۱۵ ماه پیش از فارغ‌التحصیلی در آن شرکت کنند." },
      { title: "آزمون NAC", what: "آزمون مهارت‌های بالینی (OSCE) که در کانادا برگزار می‌شود. می‌توانید پیش یا پس از MCCQE در آن شرکت کنید." },
      { title: "آزمون زبان", what: "IELTS Academic یا CELPIP برای انگلیسی (فرانسوی برای کبک). حد نصاب در هر استان فرق می‌کند." },
      { title: "اقامت دائم یا شهروندی", what: "برای شرکت در CaRMS لازم است. این مانع اصلی برای فارغ‌التحصیل ایرانی است." },
      { title: "تطبیق CaRMS R-1 (سهمیه IMG)", what: "درخواست برای رزیدنسی در جایگاه‌هایی که برای فارغ‌التحصیلان پزشکی خارجی کنار گذاشته شده است." },
      { title: "رزیدنسی (۲ تا ۵ سال یا بیشتر)", what: "پزشکی خانواده ۲ سال است و بیشترین جایگاه IMG را دارد." },
      { title: "گواهی تخصص و مجوز استانی", what: "LMCC، سپس گواهی CFPC یا Royal College، سپس مجوز از کالج پزشکان استان (مثلاً CPSO در انتاریو)." },
    ],
    provH: "استان هدف را زود انتخاب کنید",
    provIntro: "هر استان قوانین خودش را برای جایگاه‌های IMG دارد.",
    provinces: [
      ["انتاریو", "در ۲۰۲۵ انتاریو جایگاه‌های IMG دور اول را به کسانی محدود کرد که دبیرستان را در انتاریو گذرانده بودند. استان این قانون را در ۲۳ مارس ۲۰۲۶ لغو کرد و CaRMS می‌گوید برای Match سال ۲۰۲۷ شرط جدیدی برای IMG وجود ندارد. پیش از درخواست حتماً CaRMS را بررسی کنید، چون این قانون تا حالا دو بار تغییر کرده است."],
      ["بریتیش کلمبیا", "IMG ها باید برنامه ارزیابی بالینی IMGBC را بگذرانند و پس از Match موظف به خدمت در یک منطقه کم‌برخوردار هستند."],
      ["آلبرتا", "IMG ها باید از برنامه AIMG (فارغ‌التحصیلان پزشکی خارجی آلبرتا) بگذرند."],
      ["بیشتر استان‌ها", "جایگاه‌های IMG معمولاً تعهد خدمت دارند: اغلب ۲ تا ۵ سال در یک منطقه کم‌برخوردار."],
    ],
    prH: "چطور اقامت دائم بگیرید (قدم پیش از CaRMS)",
    prIntro: "این‌ها مسیرهای واقع‌بینانه برای یک فارغ‌التحصیل تازه است.",
    pr: [
      ["اکسپرس انتری", "دعوت‌های عمومی یا دسته‌ای. امتیاز از سن، تحصیلات، نمره زبان انگلیسی یا فرانسوی و سابقه کار می‌آید. دانستن فرانسوی امتیاز زیادی اضافه می‌کند."],
      ["اول تحصیل در کانادا", "فوق‌لیسانس یا دکترا، سپس مجوز کار پس از تحصیل (PGWP)، سپس اقامت دائم. این‌جاست که مسیر پژوهشی کمک می‌کند: نه به‌عنوان مجوز طبابت، بلکه به‌عنوان راهی برای گرفتن وضعیت اقامتی در کانادا."],
      ["برنامه‌های نامزدی استانی", "نامزدی استانی ۶۰۰ امتیاز CRS در اکسپرس انتری اضافه می‌کند یا از طریق یک برنامه استانی به اقامت دائم می‌رسد."],
      ["برای فارغ‌التحصیل تازه نیست", "دسته جدید پزشکان در اکسپرس انتری (۲۰۲۶) دست‌کم یک سال کار در کانادا به‌عنوان پزشک دارای مجوز می‌خواهد، پس به فارغ‌التحصیل تازه کمکی نمی‌کند."],
    ],
    prLinks: "گزینه‌های اکسپرس انتری خودتان را بررسی کنید",
    routeC: "مسیر ج: پل پژوهش یا دکترا",
    cIntro: "بسیاری از پزشکان ایرانی اول از راه پژوهش به خارج رفته‌اند. این مسیر چه می‌دهد و چه نمی‌دهد:",
    c: [
      ["چه می‌دهد", "مجوز تحصیل یا ویزا، توصیه‌نامه از آمریکای شمالی، مقاله، و برای کانادا مسیری واقعی به اقامت دائم. برخی پس از آن به رزیدنسی رفته‌اند: یک فارغ‌التحصیل اصفهان دکترا را در MD Anderson گرفت، سپس رزیدنسی آمریکا و فلوشیپ انکولوژی را گذراند و حالا عضو هیئت علمی است."],
      ["چه نمی‌دهد", "اجازه طبابت. پس از دکترا همچنان باید از مسیر الف یا ب (آزمون‌ها و رزیدنسی) بگذرید."],
      ["بده‌بستان", "دکترا ۴ تا ۶ سال اضافه می‌کند و دانش بالینی شما کهنه می‌شود. برخی برنامه‌ها فارغ‌التحصیلان جدید را ترجیح می‌دهند. اگر هدف شما طبابت است، فوق‌لیسانس یا فلوشیپ پژوهشی ۱ تا ۲ ساله اغلب پل بهتری از دکترای کامل است."],
      ["چه چیزی درخواست را قوی می‌کند", "کیفیت مهم‌تر از تعداد است: مقاله با نویسنده اول، مجله‌های خوب، استادی که توصیه‌نامه مشخص و دقیق بنویسد، و علایق پژوهشی روشن. پروفایل Google Scholar هم کمک می‌کند."],
    ],
    routeD: "مسیر د: بعدها، به‌عنوان متخصص باتجربه",
    d: "اگر اول دوره تخصص را در ایران تمام کنید، بعدها مسیرهای دیگری باز می‌شود: برنامه‌های استانی ارزیابی آمادگی طبابت (Practice-Ready Assessment)، مسیر Practice Eligibility کالج سلطنتی، و مسیرهای سریع جدید استانی. این مسیرها رزیدنسی کامل را حذف می‌کنند اما سال‌ها فاصله دارند، رقابتی‌اند و معمولاً پیشنهاد کار از یک استان می‌خواهند. دانستنش خوب است، اما فعلاً نباید بر اساس آن برنامه‌ریزی کرد.",
    nowH: "از همین حالا، در دوران دانشکده پزشکی، چه کنید",
    now: [
      ["همین حالا", ["دانشکده خود را در wdoms.org بررسی کنید", "انگلیسی را جدی شروع کنید (هدف: IELTS ۷ به بالا یا OET B)", "یک روش پرداخت خارج از ایران آماده کنید", "به یک گروه پژوهشی بپیوندید و ۱ تا ۳ مقاله محکم هدف بگیرید"]],
      ["سال‌های میانی", ["USMLE Step 1 را آماده شوید و بدهید (برای هر دو کشور مفید است)", "فهرستی از بخش‌های بالینی و استادانی که می‌توانند شما را تأیید کنند نگه دارید", "یک رزومه مرتب بسازید"]],
      ["۱ تا ۲ سال آخر", ["Step 2 CK و/یا MCCQE را بدهید", "ریزنمرات رسمی و ترجمه انگلیسی مدرک را بگیرید", "کشور و استان هدف را انتخاب کنید", "برنامه اقامت دائم یا مجوز تحصیل را شروع کنید"]],
      ["پس از فارغ‌التحصیلی", ["ECFMG Pathway و OET (آمریکا)", "آزمون NAC (کانادا)", "Observership یا موقعیت پژوهشی در خارج", "پس از واجد شرایط شدن برای Match درخواست دهید"]],
    ],
    rulesH: "قانون‌های طلایی",
    rules: [
      "تا وقتی وضعیت مهاجرت روشن نشده، هر دو کشور را باز نگه دارید.",
      "فارغ‌التحصیل نشوید و منتظر بمانید: فاصله طولانی از فارغ‌التحصیلی به درخواست رزیدنسی در هر دو کشور آسیب می‌زند.",
      "مراقب «کارگزاران» پولی باشید که رزیدنسی یا مجوز طبابت وعده می‌دهند. هر قدم قانونی از طریق نهادهای رسمی زیر انجام می‌شود.",
    ],
    faqH: "پرسش‌های رایج",
    faq: [
      ["آیا فارغ‌التحصیل پزشکی ایرانی می‌تواند در CaRMS شرکت کند؟", "فقط پس از گرفتن اقامت دائم یا شهروندی کانادا. آزمون‌های MCCQE و NAC را می‌توان پیش از آن داد."],
      ["آیا ایرانی‌ها در ۲۰۲۶ می‌توانند USMLE بدهند؟", "بله، اگر دانشکده‌شان در فهرست جهانی دانشکده‌های پزشکی یادداشت ECFMG داشته باشد. آزمون در ایران برگزار نمی‌شود و داوطلبان به مرکز آزمون در کشور دیگری سفر می‌کنند."],
      ["آیا پزشک ایرانی در ۲۰۲۶ می‌تواند برای رزیدنسی آمریکا ویزای J-1 یا H-1B بگیرد؟", "از ۱ ژانویه ۲۰۲۶ صدور ویزا برای اتباع ایران، از جمله J-1 و H-1B، متوقف است. استثناها کم است، اما دوتابعیتی‌هایی که با گذرنامه کشور غیرمشمول درخواست می‌دهند معاف‌اند."],
      ["آیا دکترا در کانادا یا آمریکا اجازه طبابت می‌دهد؟", "نه. پژوهش وضعیت اقامتی، توصیه‌نامه و مقاله می‌دهد، اما طبابت همچنان آزمون‌های مجوز و رزیدنسی لازم دارد."],
    ],
    sourcesH: "منابع رسمی برای بررسی",
    sources: [
      ["فهرست جهانی دانشکده‌های پزشکی (WDOMS)", "https://www.wdoms.org/", "یادداشت‌های Sponsor Notes دانشکده خود را بررسی کنید"],
      ["ECFMG", "https://www.ecfmg.org/", "گواهی آمریکا، Pathway ها، حمایت J-1"],
      ["USMLE", "https://www.usmle.org/", "Step 1 و Step 2 CK"],
      ["NRMP", "https://www.nrmp.org/", "Match رزیدنسی آمریکا"],
      ["شورای پزشکی کانادا (MCC)", "https://mcc.ca/", "MCCQE، NAC، راهنمای رایگان مسیر"],
      ["physiciansapply.ca", "https://physiciansapply.ca/", "تأیید مدرک و ثبت‌نام آزمون‌ها"],
      ["CaRMS", "https://www.carms.ca/", "تطبیق رزیدنسی کانادا و قوانین هر استان"],
      ["IRCC: پزشکان", SOURCES_EN[7][1], "زندگی و کار به‌عنوان پزشک در کانادا"],
      ["وضعیت ممنوعیت سفر آمریکا", "https://travel.state.gov/", "اطلاعیه‌های تعلیق ویزا"],
    ],
    related: "مطالب مرتبط در این سایت",
    links: [
      ["eligibility/", "کدام برنامه‌های مهاجرت کانادا به شما می‌خورد"],
      ["score/", "ارزیابی سریع امتیاز اکسپرس انتری"],
      ["eligibility/crs/", "جدول امتیاز CRS اکسپرس انتری"],
      ["provinces/", "برنامه‌های نامزدی استانی"],
      ["directory/", "پیدا کردن مشاور یا وکیل دارای مجوز"],
    ],
    disclaimer: "این صفحه اطلاعات عمومی است و مشاوره حقوقی یا مهاجرتی نیست. قوانین اغلب تغییر می‌کند: پیش از پرداخت هزینه، هر قدم را با نهاد رسمی تأیید کنید.",
    whenLabel: "زمان",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale: l } = await params;
  return pageMeta({ locale: l, rest: REST, title: COPY[l].title, description: COPY[l].description, type: "article", publishedTime: PUBLISHED, modifiedTime: MODIFIED, section: l === "fa" ? "راهنما" : "Guides" });
}

const H2 = ({ id, children }: { id: string; children: React.ReactNode }) => (
  <h2 id={id} className="scroll-mt-24 border-b-2 border-rule pb-2 text-xl font-bold md:text-2xl">
    {children}
  </h2>
);

function Steps({ steps, l, label }: { steps: Step[]; l: Locale; label: string }) {
  const n = (x: number) => x.toLocaleString(l === "fa" ? "fa-IR" : "en-CA");
  return (
    <ol className="relative grid gap-4 border-s-2 border-border ps-6">
      {steps.map((s, i) => (
        <li key={s.title} className="relative">
          <span aria-hidden="true" className="absolute -start-[2.4rem] top-0 grid size-8 place-items-center rounded-full bg-navy text-sm font-bold text-on-navy">
            {n(i + 1)}
          </span>
          <h3 className="font-semibold">{s.title}</h3>
          <p className="leading-7 text-muted">{s.what}</p>
          {s.when && (
            <p className="mt-1 inline-block rounded-md bg-accent-soft px-2 py-0.5 text-xs font-medium">
              <span className="sr-only">{label}: </span>
              {s.when}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}

function Pairs({ items, cols = 2 }: { items: [string, string][]; cols?: 2 | 4 }) {
  return (
    <div className={`grid gap-4 ${cols === 4 ? "md:grid-cols-2 lg:grid-cols-4" : "md:grid-cols-2"}`}>
      {items.map(([h, p]) => (
        <div key={h} className="rounded-xl border border-border bg-surface p-4">
          <h3 className="mb-1 font-semibold">{h}</h3>
          <p className="text-sm leading-7 text-muted">{p}</p>
        </div>
      ))}
    </div>
  );
}

export default async function MedicalRoadmap({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale: l } = await params;
  const C = COPY[l];
  const checked = new Date(MODIFIED).toLocaleDateString(l === "fa" ? "fa-IR" : "en-CA", { year: "numeric", month: "long", day: "numeric" });
  return (
    <div className="grid gap-10">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: t(l).siteShort, path: `/${l}/` },
            { name: C.h1, path: `/${l}/${REST}` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: C.h1,
            description: C.description,
            inLanguage: l,
            datePublished: PUBLISHED,
            dateModified: MODIFIED,
            mainEntityOfPage: abs(`/${l}/${REST}`),
            image: abs("/og-default.png"),
            author: { "@type": "Organization", name: t(l).siteName },
            publisher: { "@type": "Organization", name: t(l).siteName, logo: { "@type": "ImageObject", url: abs("/icon.png") } },
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: C.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
          },
        ]}
      />

      <header>
        <Breadcrumbs items={[{ name: t(l).siteShort, href: `/${l}/` }, { name: l === "fa" ? "نقشه راه پزشکان" : "Roadmap for doctors" }]} />
        <h1 className="max-w-4xl text-2xl font-bold leading-snug md:text-3xl">{C.h1}</h1>
        <p className="mt-3 max-w-3xl leading-8 text-muted">{C.lead}</p>
        <p className="mt-2 text-sm text-muted">
          {C.checked}: <time dateTime={MODIFIED}>{checked}</time>
        </p>
        <nav aria-label={l === "fa" ? "فهرست مطالب" : "On this page"} className="mt-5">
          <ul className="flex flex-wrap gap-2 text-sm">
            {C.toc.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="inline-block rounded-full border border-border bg-surface px-3 py-1.5 font-medium hover:border-accent hover:text-link">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <section className="grid gap-4">
        <H2 id="short">{C.shortH}</H2>
        <ol className="grid gap-4 md:grid-cols-2">
          {C.short.map(([h, p], i) => (
            <li key={h} className="rounded-xl border border-border border-s-[5px] border-s-coral bg-surface p-5 [&:nth-child(2)]:border-s-mustard [&:nth-child(3)]:border-s-green [&:nth-child(4)]:border-s-navy">
              <h3 className="mb-1 font-bold">
                <span className="text-muted">{(i + 1).toLocaleString(l === "fa" ? "fa-IR" : "en-CA")}. </span>
                {h}
              </h3>
              <p className="leading-7 text-muted">{p}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid max-w-4xl gap-4">
        <H2 id="step-0">{C.step0H}</H2>
        <p className="leading-8">
          {C.step0}{" "}
          <a className="text-link underline" href="https://www.wdoms.org/">
            wdoms.org
          </a>
        </p>
        <Pairs items={C.step0Notes} />
        <Notice tone="warn">{C.step0Foot}</Notice>
      </section>

      <section className="grid gap-6">
        <H2 id="route-a">{C.routeA}</H2>
        <p className="max-w-3xl leading-8 text-muted">{C.routeAIntro}</p>
        <div className="grid gap-8 lg:grid-cols-[3fr_2fr]">
          <Steps steps={C.aSteps} l={l} label={C.whenLabel} />
          <aside className="grid content-start gap-3 rounded-xl bg-tint p-5">
            <h3 className="font-bold">{C.aNotesH}</h3>
            <ul className="grid gap-3 text-sm leading-7">
              {C.aNotes.map(([h, p]) => (
                <li key={h}>
                  <strong>{h}: </strong>
                  {p}
                </li>
              ))}
            </ul>
          </aside>
        </div>
        <Notice tone="warn">{C.aRisk}</Notice>
      </section>

      <section className="grid gap-6">
        <H2 id="route-b">{C.routeB}</H2>
        <p className="max-w-3xl leading-8 text-muted">{C.routeBIntro}</p>
        <div className="max-w-3xl">
          <Steps steps={C.bSteps} l={l} label={C.whenLabel} />
        </div>
        <div className="grid gap-3">
          <h3 className="text-lg font-bold">{C.provH}</h3>
          <p className="text-muted">{C.provIntro}</p>
          <Pairs items={C.provinces} cols={4} />
        </div>
        <div className="grid gap-3 rounded-xl bg-accent-soft p-5">
          <h3 className="text-lg font-bold">{C.prH}</h3>
          <p>{C.prIntro}</p>
          <ul className="grid gap-3 md:grid-cols-2">
            {C.pr.map(([h, p]) => (
              <li key={h} className="leading-7">
                <strong>{h}: </strong>
                {p}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3">
            <Link href={`/${l}/score/`} className="rounded-lg bg-accent px-4 py-2 font-semibold text-background hover:opacity-90">
              {C.prLinks}
            </Link>
            <Link href={`/${l}/eligibility/`} className="rounded-lg border border-accent px-4 py-2 font-semibold text-link hover:bg-surface">
              {C.links[0][1]}
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4">
        <H2 id="route-c">{C.routeC}</H2>
        <p className="max-w-3xl leading-8 text-muted">{C.cIntro}</p>
        <Pairs items={C.c} />
      </section>

      <section className="grid max-w-4xl gap-4">
        <H2 id="route-d">{C.routeD}</H2>
        <p className="leading-8">{C.d}</p>
      </section>

      <section className="grid gap-4">
        <H2 id="now">{C.nowH}</H2>
        <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {C.now.map(([when, items]) => (
            <li key={when} className="rounded-xl border border-border bg-surface p-5">
              <h3 className="mb-2 font-bold text-link">{when}</h3>
              <ul className="grid list-disc gap-1.5 ps-5 text-sm leading-7">
                {items.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid max-w-4xl gap-3 rounded-xl bg-navy p-6 text-on-navy">
        <h2 className="text-xl font-bold">{C.rulesH}</h2>
        <ul className="grid list-disc gap-2 ps-5 leading-7">
          {C.rules.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </section>

      <section className="grid max-w-4xl gap-3">
        <H2 id="faq">{C.faqH}</H2>
        {C.faq.map(([q, a]) => (
          <div key={q}>
            <h3 className="font-semibold">{q}</h3>
            <p className="leading-7 text-muted">{a}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-4">
        <H2 id="sources">{C.sourcesH}</H2>
        <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {C.sources.map(([name, href, note]) => (
            <li key={href} className="rounded-xl border border-border bg-surface p-4">
              <a href={href} className="font-semibold text-link underline" rel="noopener">
                {name}
              </a>
              <p className="text-sm text-muted">{note}</p>
            </li>
          ))}
        </ul>
      </section>

      <nav aria-label={C.related} className="rounded-xl border border-border bg-surface p-5">
        <h2 className="mb-2 font-bold">{C.related}</h2>
        <ul className="grid gap-1.5 text-sm md:grid-cols-2">
          {C.links.map(([href, label]) => (
            <li key={href}>
              <Link href={`/${l}/${href}`} className="text-link hover:underline">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <Notice>{C.disclaimer}</Notice>
    </div>
  );
}
