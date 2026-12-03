import type { L } from "./engine";
import type { ProgramPage } from "./data";

type Copy = {
  name: L;
  title: L;
  description: L;
  province?: string;
  official: { label: string; url: string }[];
  sections: { h: L; p: L[] }[];
};

export const PROGRAM_COPY: Record<ProgramPage, Copy> = {
  "express-entry": {
    name: { fa: "اکسپرس انتری (FSW، CEC، FST)", en: "Express Entry (FSW, CEC, FST)" },
    title: { fa: "اکسپرس انتری ۲۰۲۶: شرایط FSW، CEC و FST و حد نصاب دعوت‌ها", en: "Express Entry 2026: FSW, CEC and FST rules and draw cutoffs" },
    description: {
      fa: "اکسپرس انتری چگونه افراد را انتخاب می‌کند: شرایط سه برنامه FSW، CEC و FST، دعوت‌های دسته‌بندی‌شده و حد نصاب‌های اخیر با قوانین جدید ۳ نوامبر ۲۰۲۶.",
      en: "How Express Entry selects people: the rules of FSW, CEC and FST, category-based draws and recent cutoffs under the 3 Nov 2026 rules.",
    },
    official: [
      { label: "IRCC: Express Entry", url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry.html" },
      { label: "IRCC: Category-based selection", url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/rounds-invitations/category-based-selection.html" },
    ],
    sections: [
      {
        h: { fa: "اکسپرس انتری چطور کار می‌کند", en: "How Express Entry works" },
        p: [
          {
            fa: "ابتدا باید شرایط حداقل یکی از سه برنامه را داشته باشید: کارگران ماهر فدرال (FSW)، تجربه کاری کانادا (CEC) یا مشاغل فنی فدرال (FST). سپس پروفایل شما وارد استخر می‌شود و با امتیاز CRS رتبه‌بندی می‌شود. در هر دعوت، IRCC بالاترین امتیازها را دعوت می‌کند و امتیاز آخرین نفر دعوت‌شده همان «حد نصاب» است.",
            en: "First you must qualify for at least one of three programs: Federal Skilled Worker (FSW), Canadian Experience Class (CEC) or Federal Skilled Trades (FST). Your profile then enters the pool and is ranked by CRS score. In each round IRCC invites the highest scores; the score of the last person invited is the cutoff.",
          },
        ],
      },
      {
        h: { fa: "شرایط هر برنامه", en: "Who qualifies for each program" },
        p: [
          { fa: "FSW: حداقل CLB 7 در هر چهار مهارت، یک سال کار تمام‌وقت ماهر (TEER 0 تا 3) در ۱۰ سال اخیر، ارزیابی مدرک (ECA) برای مدرک خارجی، حداقل ۶۷ امتیاز از ۱۰۰ در جدول FSW و پس‌انداز کافی.", en: "FSW: CLB 7 in all four abilities, 1 year of full-time skilled work (TEER 0–3) in the last 10 years, an ECA for foreign education, at least 67 of 100 on the FSW grid, and enough savings." },
          { fa: "CEC: یک سال کار ماهر در کانادا در ۳ سال اخیر با مجوز معتبر. زبان: CLB 7 برای TEER 0 و 1، و CLB 5 برای TEER 2 و 3. نیازی به پس‌انداز نیست.", en: "CEC: 1 year of skilled work in Canada in the last 3 years with valid status. Language: CLB 7 for TEER 0 and 1, CLB 5 for TEER 2 and 3. No proof of funds needed." },
          { fa: "FST: دو سال کار در یک حرفه فنی در ۵ سال اخیر، پیشنهاد شغلی یا گواهی صلاحیت حرفه‌ای کانادا، و زبان CLB 5 برای صحبت و شنیدن و CLB 4 برای خواندن و نوشتن.", en: "FST: 2 years in a skilled trade in the last 5 years, a job offer or a Canadian certificate of qualification, and CLB 5 for speaking and listening and CLB 4 for reading and writing." },
        ],
      },
      {
        h: { fa: "دعوت‌های دسته‌بندی‌شده", en: "Category-based draws" },
        p: [
          {
            fa: "در کنار دعوت‌های عمومی، IRCC برای گروه‌های خاص دعوت جداگانه برگزار می‌کند: زبان فرانسوی، سلامت و خدمات اجتماعی، STEM، مشاغل فنی، آموزش، حمل‌ونقل، پزشکان و مدیران ارشد با سابقه کار در کانادا، پژوهشگران و نیروهای نظامی. برای دسته‌های شغلی باید حداقل ۱۲ ماه کار تمام‌وقت (نه لزوماً پیوسته) در یکی از مشاغل آن دسته در ۳ سال اخیر داشته باشید. برای دسته فرانسوی، حداقل NCLC 7 در هر چهار مهارت لازم است. حد نصاب این دعوت‌ها معمولاً پایین‌تر است.",
            en: "Alongside general rounds, IRCC holds separate rounds for French speakers, healthcare and social services, STEM, trades, education, transport, physicians and senior managers with Canadian experience, researchers and military recruits. Occupation categories need at least 12 months of full-time work (not necessarily continuous) in one listed occupation in the last 3 years. The French category needs NCLC 7 in all four abilities. Cutoffs in these rounds are usually lower.",
          },
        ],
      },
    ],
  },
  "bc-pnp-skills-immigration": {
    name: { fa: "BC PNP: مهاجرت مهارتی بریتیش کلمبیا", en: "BC PNP Skills Immigration" },
    title: { fa: "BC PNP مهاجرت مهارتی: شرایط، جدول امتیاز SIRS و آخرین دعوت‌ها", en: "BC PNP Skills Immigration: rules, SIRS points and latest draws" },
    description: {
      fa: "شرایط برنامه مهارتی بریتیش کلمبیا، جدول امتیاز ۲۰۰ امتیازی SIRS، دسته‌های دعوت (Innovate، Care، Build) و حد نصاب‌های اخیر.",
      en: "Who qualifies for BC's Skills Immigration program, the 200-point SIRS grid, the draw categories (Innovate, Care, Build) and recent cutoffs.",
    },
    province: "british-columbia",
    official: [
      { label: "WelcomeBC: Skills Immigration", url: "https://www.welcomebc.ca/immigrate-to-b-c/skills-immigration" },
      { label: "WelcomeBC: Invitations to apply", url: "https://www.welcomebc.ca/immigrate-to-b-c/about-the-bc-provincial-nominee-program/invitations-to-apply" },
    ],
    sections: [
      {
        h: { fa: "چه کسی می‌تواند ثبت‌نام کند", en: "Who can register" },
        p: [
          { fa: "جریان Skilled Worker: پیشنهاد شغلی تمام‌وقت و دائمی از کارفرمای واجد شرایط در بریتیش کلمبیا در شغل TEER 0 تا 3، حداقل ۲ سال سابقه کار تمام‌وقت و حداقل CLB 4. جریان Health Authority برای پیشنهاد شغلی از سازمان‌های سلامت استان است. مشاغل اداری، فروش و مذهبی واجد شرایط نیستند.", en: "Skilled Worker stream: a full-time, indeterminate offer from an eligible B.C. employer in a TEER 0–3 occupation, at least 2 years of full-time experience, and at least CLB 4. The Health Authority stream is for offers from a B.C. health authority. Administrative, sales and religious occupations are not eligible." },
        ],
      },
      {
        h: { fa: "جدول امتیاز SIRS (از ۲۰۰)", en: "SIRS points (out of 200)" },
        p: [
          { fa: "سرمایه انسانی تا ۱۲۰ امتیاز: سابقه کار مرتبط (۵ سال یا بیشتر ۲۰ امتیاز، به‌علاوه ۱۰ امتیاز برای یک سال کار در کانادا و ۱۰ امتیاز اگر الان برای همان کارفرما در بریتیش کلمبیا کار می‌کنید)، تحصیلات (دکترا ۲۷، فوق‌لیسانس ۲۲، لیسانس ۱۵، به‌علاوه ۸ امتیاز برای تحصیل در بریتیش کلمبیا یا ۶ امتیاز در جای دیگر کانادا) و زبان (CLB 9 به بالا ۳۰ امتیاز، به‌علاوه ۱۰ امتیاز برای هر دو زبان).", en: "Human capital up to 120: related work experience (5+ years = 20, plus 10 for a year of Canadian experience and 10 if you work full-time in B.C. for the same employer now), education (PhD 27, master's 22, bachelor's 15, plus 8 for study in B.C. or 6 elsewhere in Canada) and language (CLB 9+ = 30, plus 10 for both English and French)." },
          { fa: "عوامل اقتصادی تا ۸۰ امتیاز: دستمزد ساعتی پیشنهاد شغلی (تا ۵۵) و منطقه محل کار در استان (تا ۲۵). ماشین‌حساب ما فعلاً این ۸۰ امتیاز را محاسبه نمی‌کند، چون جدول کامل آن را نتوانستیم از راهنمای رسمی بخوانیم.", en: "Economic factors up to 80: the hourly wage of the job offer (up to 55) and the area of B.C. where you will work (up to 25). Our calculator does not yet add these 80 points because we could not read the full table from the official guide." },
        ],
      },
      {
        h: { fa: "دسته‌های دعوت", en: "Draw categories" },
        p: [
          { fa: "Innovate: High Economic Impact برای مشاغل TEER 0 تا 3، یا بر اساس امتیاز یا بر اساس دستمزد بالا. Care برای مربیان کودک، کادر سلامت، آموزش و دامپزشکی. Build برای مشاغل ساختمانی. حد نصاب هر دسته جداگانه است.", en: "Innovate: High Economic Impact for TEER 0–3 occupations, by points or by high wage. Care for early childhood educators, health, education and veterinary roles. Build for construction trades. Each category has its own cutoff." },
        ],
      },
    ],
  },
  "alberta-aaip": {
    name: { fa: "آلبرتا (AAIP)", en: "Alberta (AAIP)" },
    title: { fa: "برنامه مهاجرتی آلبرتا (AAIP): جدول امتیاز رسمی و آخرین دعوت‌ها", en: "Alberta Advantage Immigration Program (AAIP): official points grid and latest draws" },
    description: {
      fa: "جریان فرصت آلبرتا، جریان اکسپرس انتری آلبرتا و جریان روستایی؛ جدول رسمی ۱۰۰ امتیازی EOI و حد نصاب‌های اخیر.",
      en: "The Alberta Opportunity, Alberta Express Entry and Rural Renewal streams; the official 100-point EOI grid and recent cutoffs.",
    },
    province: "alberta",
    official: [
      { label: "Alberta: EOI points grid (PDF)", url: "https://www.alberta.ca/system/files/im-worker-stream-expression-of-interest-points-grid.pdf" },
      { label: "Alberta: Opportunity Stream eligibility", url: "https://www.alberta.ca/aaip-alberta-opportunity-stream-eligibility" },
      { label: "Alberta: AAIP draws", url: "https://www.alberta.ca/aaip-processing-information" },
    ],
    sections: [
      {
        h: { fa: "جریان‌ها", en: "Streams" },
        p: [
          { fa: "جریان فرصت آلبرتا: برای کسانی که با مجوز کار معتبر در آلبرتا کار می‌کنند و پیشنهاد شغلی تمام‌وقت دارند؛ ۱۲ ماه کار در آلبرتا در ۱۸ ماه اخیر (یا ۲۴ ماه در همان شغل)، زبان CLB 5 برای TEER 0 تا 3 و CLB 4 برای TEER 4 و 5.", en: "Alberta Opportunity Stream: for people working in Alberta on a valid work permit with a full-time job offer; 12 months of Alberta work in the last 18 months (or 24 months in the same occupation), CLB 5 for TEER 0–3 and CLB 4 for TEER 4–5." },
          { fa: "جریان اکسپرس انتری آلبرتا: باید در استخر اکسپرس انتری باشید و حداقل ۳۰۰ امتیاز CRS داشته باشید. آلبرتا در بخش‌های اولویت‌دار مثل فناوری، سلامت و هوانوردی دعوت می‌کند. جریان روستایی به تأییدیه یکی از جوامع تعیین‌شده نیاز دارد.", en: "Alberta Express Entry Stream: you must be in the Express Entry pool with a CRS of at least 300. Alberta invites in priority sectors such as tech, health care and aviation. Rural Renewal needs an endorsement from a designated community." },
        ],
      },
      {
        h: { fa: "جدول رسمی امتیاز (از ۱۰۰)", en: "Official points grid (out of 100)" },
        p: [
          { fa: "تحصیلات تا ۲۲ (دکترا ۱۲، فوق‌لیسانس ۱۰، لیسانس ۷؛ به‌علاوه ۱۰ امتیاز برای تحصیل در آلبرتا یا ۶ در استان دیگر)، زبان تا ۱۳ (CLB 6 به بالا ۱۰، به‌علاوه ۳ برای دو زبانه بودن)، سابقه کار تا ۲۱ (۱۲ ماه یا بیشتر ۱۱، به‌علاوه ۱۰ برای ۶ ماه کار در آلبرتا یا ۶ در استان دیگر)، سن تا ۵ (۲۱ تا ۳۴ سال ۵)، خانواده در آلبرتا ۸، پیشنهاد شغلی تا ۱۶، محل کار خارج از کلگری و ادمونتون ۵، و مجوز حرفه‌ای ۱۰.", en: "Education up to 22 (PhD 12, master's 10, bachelor's 7; plus 10 for study in Alberta or 6 elsewhere in Canada), language up to 13 (CLB 6+ = 10, plus 3 if bilingual), work experience up to 21 (12+ months = 11, plus 10 for 6 months in Alberta or 6 elsewhere in Canada), age up to 5 (21–34 = 5), family in Alberta 8, job offer up to 16, a job outside Calgary and Edmonton 5, and an Alberta licence or certification 10." },
        ],
      },
    ],
  },
  "ontario-oinp": {
    name: { fa: "انتاریو (OINP)", en: "Ontario (OINP)" },
    title: { fa: "برنامه نامزدی انتاریو (OINP) در ۲۰۲۶: جریان جدید اولویت نیروی کار", en: "Ontario Immigrant Nominee Program (OINP) in 2026: the new Workforce Priority stream" },
    description: {
      fa: "انتاریو جریان‌های قدیمی را در ۳۰ مه ۲۰۲۶ بست و جریان جدید Ontario Workforce Priority را با جدول ۱۳۰ امتیازی راه‌اندازی کرد. شرایط و وضعیت دعوت‌ها.",
      en: "Ontario closed its old streams on 30 May 2026 and launched the Ontario Workforce Priority stream with a 130-point grid. Who qualifies and where draws stand.",
    },
    province: "ontario",
    official: [
      { label: "Ontario: OINP", url: "https://www.ontario.ca/page/ontario-immigrant-nominee-program-oinp" },
      { label: "Ontario: Workforce Priority stream", url: "https://www.ontario.ca/page/ontario-workforce-priority-stream" },
    ],
    sections: [
      {
        h: { fa: "چه چیزی تغییر کرد", en: "What changed" },
        p: [
          { fa: "انتاریو نُه جریان قدیمی، از جمله Masters Graduate، PhD Graduate و Human Capital Priorities را در ۳۰ مه ۲۰۲۶ لغو کرد. جریان جدید Ontario Workforce Priority از ژوئن ۲۰۲۶ جایگزین آن‌ها شده و جدول امتیاز آن در ۲۰ ژوئیه ۲۰۲۶ منتشر شد.", en: "Ontario revoked nine old streams, including Masters Graduate, PhD Graduate and Human Capital Priorities, on 30 May 2026. The new Ontario Workforce Priority stream replaced them from June 2026, and its points grid was published on 20 July 2026." },
        ],
      },
      {
        h: { fa: "شرایط جریان جدید", en: "Who qualifies for the new stream" },
        p: [
          { fa: "برای TEER 0 تا 3: پیشنهاد شغلی تمام‌وقت و دائمی در انتاریو، حداقل CLB 6 (CLB 5 برای برخی مشاغل فنی)، مدرک پس از دبیرستان، و ۶ ماه کار با همان کارفرما در ۱۲ ماه اخیر یا ۲ سال در همان شغل در ۵ سال اخیر. کارفرما باید در سامانه OINP ثبت شده باشد.", en: "For TEER 0–3: a full-time permanent Ontario job offer, at least CLB 6 (CLB 5 for some trades), a post-secondary credential, and 6 months with the same employer in the last 12 months or 2 years in the same occupation in the last 5 years. The employer must be registered with the OINP." },
          { fa: "تا امروز هیچ دعوتی با جدول جدید برگزار نشده و حد نصابی منتشر نشده است. به همین دلیل ماشین‌حساب ما برای انتاریو فقط شرایط پایه را بررسی می‌کند.", en: "So far no draw has used the new grid and no cutoff has been published. That is why our calculator only checks Ontario's basic rules." },
        ],
      },
    ],
  },
};
