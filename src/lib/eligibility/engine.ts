// Eligibility engine: scores a profile with the official federal and provincial grids
// and compares it with recent draw cutoffs. Runs entirely in the browser; nothing is sent
// anywhere. Keep this file free of imports so `npm run test:engine` can load it directly.
//
// Sources (checked 2026-12-03):
// CRS (in force since 3 Nov 2026): https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/crs-criteria.html
// FSW 67-point grid: https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/who-can-apply/federal-skilled-workers.html
// Language minimums and test equivalency: https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/language-test.html
// Category-based selection: https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/rounds-invitations/category-based-selection.html
// BC SIRS: BC PNP Skills Immigration Program Guide, Part 8 (effective 10 June 2026)
// Alberta EOI grid: https://www.alberta.ca/system/files/im-worker-stream-expression-of-interest-points-grid.pdf (28 Sep 2026)

export type L = { fa: string; en: string };
export type Edu = "none" | "sec" | "1y" | "2y" | "bach" | "two" | "mast" | "phd";
export type Tier = "" | "1.3x" | "1.5x" | "2x";
export type Group = "stem" | "health" | "trades" | "transport" | "education" | "other";
export type Prov = "bc" | "ab" | "on" | "other" | "";
/** Language levels per ability, in order: speaking, listening, reading, writing. 0 = no test. */
export type Skills = [number, number, number, number];

export type Profile = {
  age: number;
  edu: Edu;
  /** Where the highest credential was earned. */
  eduWhere: "abroad" | "bc" | "ab" | "canada";
  /** Length of the Canadian credential, if any: short = 1–2 years, long = 3+ years, master's or PhD. */
  cdnStudy: "" | "short" | "long";
  eca: boolean;
  /** English CLB per ability and French NCLC per ability. */
  eng: Skills;
  fre: Skills;
  teer: 0 | 1 | 2 | 3 | 4 | 5;
  group: Group;
  tier: Tier;
  /** Skilled (TEER 0–3) paid work in the last 10 years, full-time years. */
  cew: number;
  foreign: number;
  /** Province of the Canadian work, if any. */
  cewProv: Prov;
  workPermit: boolean;
  offer: boolean;
  offerProv: Prov;
  offerHourly: number;
  /** Alberta job location: Calgary or Edmonton CMA vs elsewhere in Alberta. */
  offerAbRural: boolean;
  tradeCert: boolean;
  regulatedCert: boolean;
  sibling: boolean;
  abFamily: boolean;
  spouse: null | { edu: Edu; clb: number; cew: number };
  children: number;
  funds: number;
};

export const DEFAULT_PROFILE: Profile = {
  age: 30, edu: "bach", eduWhere: "abroad", cdnStudy: "", eca: true,
  eng: [7, 7, 7, 7], fre: [0, 0, 0, 0], teer: 1, group: "other", tier: "",
  cew: 0, foreign: 3, cewProv: "", workPermit: false, offer: false, offerProv: "", offerHourly: 0,
  offerAbRural: false, tradeCert: false, regulatedCert: false, sibling: false, abFamily: false,
  spouse: null, children: 0, funds: 0,
};

const min4 = (s: Skills) => Math.min(...s);
const has = (s: Skills) => min4(s) > 0;
const t = (fa: string, en: string): L => ({ fa, en });

// ---------- Language test conversion (IRCC equivalency charts) ----------
export type Test = "clb" | "ielts" | "celpip" | "pte" | "tef" | "tcf";
// Minimum score per CLB level 10..4, per ability [speaking, listening, reading, writing].
const CHART: Record<Exclude<Test, "clb" | "celpip">, number[][]> = {
  ielts: [[7.5, 8.5, 8, 7.5], [7, 8, 7, 7], [6.5, 7.5, 6.5, 6.5], [6, 6, 6, 6], [5.5, 5.5, 5, 5.5], [5, 5, 4, 5], [4, 4.5, 3.5, 4]],
  pte: [[89, 89, 88, 90], [84, 82, 78, 88], [76, 71, 69, 79], [68, 60, 60, 69], [59, 50, 51, 60], [51, 39, 42, 51], [42, 28, 33, 41]],
  // TEF Canada uses the "équivalence ancien score"; IRCC gives no separate NCLC 10 row, so 9 is the top.
  tef: [[371, 298, 248, 371], [371, 298, 248, 371], [349, 280, 233, 349], [310, 249, 207, 310], [271, 217, 181, 271], [226, 181, 151, 226], [181, 145, 121, 181]],
  tcf: [[16, 549, 549, 16], [14, 523, 524, 14], [12, 503, 499, 12], [10, 458, 453, 10], [7, 398, 406, 7], [6, 369, 375, 6], [4, 331, 342, 4]],
};
export function toLevel(test: Test, ability: 0 | 1 | 2 | 3, score: number): number {
  if (!score) return 0;
  if (test === "clb") return Math.min(Math.max(Math.round(score), 0), 12);
  if (test === "celpip") return score >= 4 ? Math.min(Math.floor(score), 10) : 0;
  const rows = CHART[test];
  for (let i = 0; i < rows.length; i++) {
    if (score >= rows[i][ability]) return test === "tef" && i === 0 ? 9 : 10 - i;
  }
  return 0;
}

// ---------- CRS (from 3 Nov 2026) ----------
const AGE: Record<number, [number, number]> = { 18: [90, 99], 19: [95, 105], 30: [95, 105], 31: [90, 99], 32: [85, 94], 33: [80, 88], 34: [75, 83], 35: [70, 77], 36: [65, 72], 37: [60, 66], 38: [55, 61], 39: [50, 55], 40: [45, 50], 41: [35, 39], 42: [25, 28], 43: [15, 17], 44: [5, 6] };
const EDU: Record<Edu, [number, number]> = { none: [0, 0], sec: [28, 30], "1y": [84, 90], "2y": [91, 98], bach: [112, 120], two: [119, 128], mast: [126, 135], phd: [140, 150] };
const CEW: [number, number][] = [[0, 0], [35, 40], [46, 53], [56, 64], [63, 72], [70, 80]];
const HW_EXP: Record<Tier, number> = { "": 0, "1.3x": 20, "1.5x": 40, "2x": 70 };
const HW_OFFER: Record<Tier, number> = { "": 0, "1.3x": 50, "1.5x": 70, "2x": 100 };
const SP_EDU: Record<Edu, number> = { none: 0, sec: 2, "1y": 6, "2y": 7, bach: 8, two: 9, mast: 10, phd: 10 };
const SP_CEW = [0, 5, 7, 8, 9, 10];

export const CRS_TABLES = { AGE, EDU, CEW, HW_EXP, HW_OFFER, SP_EDU, SP_CEW };

const crsAge = (a: number, sp: boolean) => (a >= 20 && a <= 29 ? (sp ? 100 : 110) : AGE[a]?.[sp ? 0 : 1] ?? 0);
function crsL1(c: number, sp: boolean) {
  if (c < 4) return 0;
  if (c <= 5) return 6;
  if (c === 6) return sp ? 8 : 9;
  if (c === 7) return sp ? 16 : 17;
  if (c === 8) return sp ? 22 : 23;
  if (c === 9) return sp ? 29 : 31;
  return sp ? 32 : 34;
}
const crsL2 = (c: number) => (c <= 4 ? 0 : c <= 6 ? 1 : c <= 8 ? 3 : 6);
const spLang = (c: number) => (c <= 4 ? 0 : c <= 6 ? 1 : c <= 8 ? 3 : 5);

export type CrsResult = { total: number; parts: { key: string; label: L; points: number; max: number }[]; first: "eng" | "fre" };

function crsWith(p: Profile, first: "eng" | "fre"): CrsResult {
  const sp = !!p.spouse;
  const s1 = first === "eng" ? p.eng : p.fre;
  const s2 = first === "eng" ? p.fre : p.eng;
  const cy = Math.min(Math.floor(p.cew), 5);
  const parts: CrsResult["parts"] = [];
  const add = (key: string, label: L, points: number, max: number) => parts.push({ key, label, points, max });

  add("age", t("سن", "Age"), crsAge(p.age, sp), sp ? 100 : 110);
  add("edu", t("تحصیلات", "Education"), EDU[p.edu][sp ? 0 : 1], sp ? 140 : 150);
  const lang1 = s1.reduce((a, c) => a + crsL1(c, sp), 0);
  const lang2 = Math.min(s2.reduce((a, c) => a + crsL2(c), 0), sp ? 22 : 24);
  add("lang", t("زبان", "Language"), lang1 + lang2, sp ? 150 : 160);

  const expOpt = CEW[cy][sp ? 0 : 1] + (cy >= 1 ? HW_EXP[p.tier] : 0);
  const offerOpt = p.offer ? HW_OFFER[p.tier] : 0;
  add("lmi", t("سابقه کار کانادا یا پیشنهاد شغلی", "Canadian work or job offer"), Math.min(Math.max(expOpt, offerOpt), sp ? 140 : 150), sp ? 140 : 150);

  if (p.spouse) {
    const s = p.spouse;
    add("spouse", t("همسر", "Spouse"), SP_EDU[s.edu] + 4 * spLang(s.clb) + SP_CEW[Math.min(Math.floor(s.cew), 5)], 40);
  }

  // Skill transferability (max 100, each group max 50)
  const post = !["none", "sec"].includes(p.edu);
  const hiEdu = ["two", "mast", "phd"].includes(p.edu);
  const ll = s1.every((c) => c >= 9) ? 2 : s1.every((c) => c >= 7) ? 1 : 0;
  const cl = cy >= 2 ? 2 : cy >= 1 ? 1 : 0;
  const fy = Math.floor(p.foreign);
  const fl = fy >= 3 ? 2 : fy >= 1 ? 1 : 0;
  const eduCombo = (lvl: number) => (!post || !lvl ? 0 : lvl === 1 ? (hiEdu ? 25 : 13) : hiEdu ? 50 : 25);
  const combo = (a: number, b: number) => (!a || !b ? 0 : a + b === 2 ? 13 : a + b === 3 ? 25 : 50);
  const eduGroup = Math.min(eduCombo(ll) + eduCombo(cl), 50);
  const forGroup = Math.min(combo(fl, ll) + combo(fl, cl), 50);
  const trade = p.tradeCert ? (s1.every((c) => c >= 7) ? 50 : s1.every((c) => c >= 5) ? 25 : 0) : 0;
  add("transfer", t("ترکیب مهارت‌ها", "Skill combinations"), Math.min(eduGroup + forGroup + trade, 100), 100);

  let extra = 0;
  if (p.sibling) extra += 15;
  if (p.fre.every((c) => c >= 7)) extra += p.eng.every((c) => c >= 5) ? 50 : 25;
  if (p.cdnStudy === "short") extra += 15;
  if (p.cdnStudy === "long") extra += 30;
  add("extra", t("امتیازهای اضافه (فرانسوی، تحصیل در کانادا، خواهر یا برادر)", "Additional (French, Canadian study, sibling)"), extra, 600);
  return { total: parts.reduce((a, x) => a + x.points, 0), parts, first };
}

/** CRS lets you pick which language is "first"; we use whichever scores higher. */
export function crs(p: Profile): CrsResult {
  const e = crsWith(p, "eng");
  if (!has(p.fre)) return e;
  const f = crsWith(p, "fre");
  return f.total > e.total ? f : e;
}

// ---------- FSW 67-point grid ----------
const FSW_EDU: Record<Edu, number> = { none: 0, sec: 5, "1y": 15, "2y": 19, bach: 21, two: 22, mast: 23, phd: 25 };
export const FSW_EDU_POINTS = FSW_EDU;
export type FswResult = { score: number; pass: boolean; parts: { label: L; points: number; max: number }[]; blockers: L[] };

export function fsw(p: Profile): FswResult {
  const blockers: L[] = [];
  const firstIsFre = min4(p.fre) > min4(p.eng);
  const s1 = firstIsFre ? p.fre : p.eng;
  const s2 = firstIsFre ? p.eng : p.fre;
  if (!s1.every((c) => c >= 7)) blockers.push(t("زبان اول باید در هر چهار مهارت حداقل CLB 7 باشد", "Needs CLB 7 in all four abilities of one official language"));
  const years = p.cew + p.foreign;
  if (years < 1) blockers.push(t("حداقل یک سال کار تمام‌وقت ماهر در ۱۰ سال اخیر لازم است", "Needs 1 year of full-time skilled work in the last 10 years"));
  if (p.teer > 3) blockers.push(t("شغل باید در سطح TEER 0 تا 3 باشد", "Occupation must be TEER 0 to 3"));
  if (p.eduWhere === "abroad" && p.edu !== "none" && !p.eca) blockers.push(t("برای مدرک خارجی ارزیابی ECA لازم است", "Foreign education needs an ECA"));
  const lang = s1.reduce((a, c) => a + (c >= 9 ? 6 : c === 8 ? 5 : c === 7 ? 4 : 0), 0) + (s2.every((c) => c >= 5) ? 4 : 0);
  const exp = years < 1 ? 0 : years < 2 ? 9 : years < 4 ? 11 : years < 6 ? 13 : 15;
  const age = p.age < 18 ? 0 : p.age <= 35 ? 12 : Math.max(0, 47 - p.age);
  const ae = p.offer && p.teer <= 3 ? 10 : 0;
  let ad = 0;
  if (p.spouse && p.spouse.clb >= 4) ad += 5;
  if (p.cdnStudy) ad += 5;
  if (p.spouse && p.spouse.cew >= 1) ad += 5;
  if (p.cew >= 1) ad += 10;
  if (ae) ad += 5;
  if (p.sibling) ad += 5;
  ad = Math.min(ad, 10);
  const parts = [
    { label: t("زبان", "Language"), points: lang, max: 28 },
    { label: t("تحصیلات", "Education"), points: FSW_EDU[p.edu], max: 25 },
    { label: t("سابقه کار", "Work experience"), points: exp, max: 15 },
    { label: t("سن", "Age"), points: age, max: 12 },
    { label: t("پیشنهاد شغلی", "Job offer"), points: ae, max: 10 },
    { label: t("سازگاری", "Adaptability"), points: ad, max: 10 },
  ];
  const score = parts.reduce((a, x) => a + x.points, 0);
  if (score < 67) blockers.push(t(`امتیاز ${score} از ۱۰۰؛ حداقل ۶۷ لازم است`, `Scores ${score} of 100; needs 67`));
  return { score, pass: blockers.length === 0, parts, blockers };
}

// Proof of funds (IRCC, updated 7 July 2025)
const FUNDS = [15263, 19001, 23360, 28362, 32168, 36280, 40392];
export const fundsNeeded = (family: number) => (family <= 7 ? FUNDS[family - 1] : FUNDS[6] + (family - 7) * 4112);

// ---------- BC SIRS (max 200) ----------
// Human capital tables are from the Program Guide (Part 8.1–8.3). The wage (max 55) and area
// (max 25) scales are applied only when BC_ECONOMIC is filled in; until then results say so.
export const BC_ECONOMIC: null | { wage: (hourly: number) => number; area: number } = null;

export function bcSirs(p: Profile) {
  const yrs = p.cew + p.foreign;
  const expBase = yrs >= 5 ? 20 : yrs >= 4 ? 16 : yrs >= 3 ? 12 : yrs >= 2 ? 8 : yrs >= 1 ? 4 : yrs > 0 ? 1 : 0;
  const exp = expBase + (p.cew >= 1 ? 10 : 0) + (p.cewProv === "bc" && p.offerProv === "bc" ? 10 : 0);
  const eduBase = { none: 0, sec: 0, "1y": 5, "2y": 5, bach: 15, two: 15, mast: 22, phd: 27 }[p.edu];
  const edu = eduBase + (eduBase && p.eduWhere === "bc" ? 8 : eduBase && p.eduWhere !== "abroad" ? 6 : 0) + (p.regulatedCert ? 5 : 0);
  const best = Math.max(min4(p.eng), min4(p.fre));
  const langBase = best >= 9 ? 30 : best === 8 ? 25 : best === 7 ? 20 : best === 6 ? 15 : best === 5 ? 10 : best === 4 ? 5 : 0;
  const lang = langBase + (min4(p.eng) >= 4 && min4(p.fre) >= 4 ? 10 : 0);
  const human = Math.min(exp, 40) + Math.min(edu, 40) + Math.min(lang, 40);
  const econ = BC_ECONOMIC ? BC_ECONOMIC.wage(p.offerHourly) + BC_ECONOMIC.area : null;
  return { human, econ, total: econ == null ? null : human + econ };
}

// ---------- Alberta EOI (max 100) ----------
export function abEoi(p: Profile) {
  const eduLvl = { none: 0, sec: 0, "1y": 4, "2y": 4, bach: 7, two: 7, mast: 10, phd: 12 }[p.edu];
  const eduLoc = p.eduWhere === "ab" ? 10 : p.eduWhere === "bc" || p.eduWhere === "canada" ? 6 : 0;
  const e = min4(p.eng), f = min4(p.fre);
  const langEng = e >= 6 ? 10 : e === 5 ? 8 : e === 4 ? 5 : 0;
  const langFre = f >= 6 ? 8 : f === 5 ? 5 : f === 4 ? 3 : 0;
  const lang = Math.max(langEng, langFre) + (e >= 4 && f >= 4 ? 3 : 0);
  const months = (p.cew + p.foreign) * 12;
  const expTotal = months >= 12 ? 11 : months >= 6 ? 7 : months > 0 ? 3 : 0;
  const expCan = p.cew >= 0.5 ? (p.cewProv === "ab" ? 10 : 6) : 0;
  const age = p.age >= 50 ? 3 : p.age >= 35 ? 4 : p.age >= 21 ? 5 : p.age >= 18 ? 3 : 0;
  const fam = p.abFamily ? 8 : 0;
  const abOffer = p.offer && p.offerProv === "ab";
  const offer = abOffer ? 10 : 0;
  const loc = abOffer && p.offerAbRural ? 5 : 0;
  const reg = p.regulatedCert ? 10 : 0;
  return eduLvl + eduLoc + lang + expTotal + expCan + age + fam + offer + loc + reg;
}

// ---------- Matching ----------
export type Status = "likely" | "possible" | "unlikely" | "ineligible" | "checklist";
export type Cutoff = { date: string; cutoff?: number; rules?: "new" | "old"; invited?: number };
export type Cutoffs = {
  express_entry: { draws: Record<string, Cutoff> };
  bc: { draws: Record<string, Cutoff & { hourly?: number }> };
  alberta: { draws: Record<string, Cutoff> };
};
export type ProgramResult = {
  id: string;
  name: L;
  level: "federal" | "bc" | "ab" | "on" | "other";
  status: Status;
  score?: number;
  scoreMax?: number;
  cutoff?: number | string;
  cutoffDate?: string;
  oldRules?: boolean;
  why: L[];
  href?: string;
};

const RANK: Record<Status, number> = { likely: 0, possible: 1, checklist: 2, unlikely: 3, ineligible: 4 };
const band = (score: number, cut: number, margin: number, oldRules = false): Status => {
  const s: Status = score >= cut ? "likely" : score >= cut - margin ? "possible" : "unlikely";
  return oldRules && s === "likely" ? "possible" : s;
};

export function cecEligible(p: Profile): L[] {
  const out: L[] = [];
  if (p.cew < 1) out.push(t("حداقل یک سال کار ماهر در کانادا در ۳ سال اخیر لازم است", "Needs 1 year of skilled Canadian work in the last 3 years"));
  if (p.teer > 3) out.push(t("شغل باید TEER 0 تا 3 باشد", "Occupation must be TEER 0 to 3"));
  const need = p.teer <= 1 ? 7 : 5;
  if (!(p.eng.every((c) => c >= need) || p.fre.every((c) => c >= need))) out.push(t(`زبان باید در هر چهار مهارت حداقل CLB ${need} باشد`, `Needs CLB ${need} in all four abilities`));
  return out;
}

export function fstEligible(p: Profile): L[] {
  const out: L[] = [];
  if (p.group !== "trades") out.push(t("فقط برای مشاغل فنی و حرفه‌ای", "Only for skilled trades"));
  if (p.cew + p.foreign < 2) out.push(t("حداقل ۲ سال کار در همان حرفه در ۵ سال اخیر لازم است", "Needs 2 years in the trade in the last 5 years"));
  if (!p.offer && !p.tradeCert) out.push(t("پیشنهاد شغلی یا گواهی صلاحیت حرفه‌ای کانادا لازم است", "Needs a job offer or a Canadian trade certificate"));
  const ok = (s: Skills) => s[0] >= 5 && s[1] >= 5 && s[2] >= 4 && s[3] >= 4;
  if (!ok(p.eng) && !ok(p.fre)) out.push(t("زبان: صحبت و شنیدن CLB 5، خواندن و نوشتن CLB 4", "Language: CLB 5 speaking and listening, CLB 4 reading and writing"));
  return out;
}

export type Evaluation = { crs: CrsResult; fsw: FswResult; inPool: boolean; programs: ProgramResult[]; tips: { label: L; gain: number }[] };

export function evaluate(p: Profile, C: Cutoffs): Evaluation {
  const c = crs(p);
  const f = fsw(p);
  const cecWhy = cecEligible(p);
  const fstWhy = fstEligible(p);
  const inPool = f.pass || cecWhy.length === 0 || fstWhy.length === 0;
  const S = c.total;
  const ee = C.express_entry.draws;
  const out: ProgramResult[] = [];
  const notInPool = t("ابتدا باید شرایط یکی از برنامه‌های FSW، CEC یا FST را داشته باشید", "First you must qualify for FSW, CEC or FST");

  out.push({ id: "fsw", name: t("کارگران ماهر فدرال (FSW)", "Federal Skilled Worker (FSW)"), level: "federal", status: f.pass ? "likely" : "ineligible", score: f.score, scoreMax: 100, cutoff: 67,
    why: f.pass ? [t("در جدول ۶۷ امتیازی قبول می‌شوید و وارد استخر اکسپرس انتری می‌شوید", "You pass the 67-point test and can enter the Express Entry pool")] : f.blockers, href: "fsw-67-points/" });

  const pool = (id: string, key: string, name: L, extraWhy: L[], note: L) => {
    const d = ee[key];
    if (!d?.cutoff) return;
    const old = d.rules === "old";
    if (!inPool) return out.push({ id, name, level: "federal", status: "ineligible", score: S, cutoff: d.cutoff, cutoffDate: d.date, oldRules: old, why: [notInPool] });
    if (extraWhy.length) return out.push({ id, name, level: "federal", status: "ineligible", score: S, cutoff: d.cutoff, cutoffDate: d.date, oldRules: old, why: extraWhy });
    const why = [note];
    if (old) why.push(t("این حد نصاب مربوط به قوانین قبل از ۳ نوامبر ۲۰۲۶ است و فقط راهنمای تقریبی است", "This cutoff is from before the 3 Nov 2026 rule change, so it is only a rough guide"));
    out.push({ id, name, level: "federal", status: band(S, d.cutoff, 30, old), score: S, cutoff: d.cutoff, cutoffDate: d.date, oldRules: old, why });
  };
  const yearInGroup = (g: Group) => (p.group === g && p.cew + p.foreign >= 1 ? [] : [t("حداقل ۱۲ ماه کار تمام‌وقت در یکی از مشاغل این دسته در ۳ سال اخیر لازم است", "Needs 12 months of full-time work in one of this category's occupations in the last 3 years")]);

  pool("cec", "cec", t("تجربه کاری کانادا (CEC)", "Canadian Experience Class (CEC)"), cecWhy, t("دعوت‌های عمومی CEC", "General CEC draws"));
  pool("stem", "stem", t("دعوت‌های STEM اکسپرس انتری", "Express Entry STEM draws"), yearInGroup("stem"), t("علوم، فناوری، مهندسی و ریاضی", "Science, technology, engineering and math occupations"));
  pool("health", "health", t("دعوت‌های حوزه سلامت", "Express Entry healthcare draws"), yearInGroup("health"), t("مشاغل سلامت و خدمات اجتماعی", "Healthcare and social services occupations"));
  pool("trades", "trades", t("دعوت‌های مشاغل فنی", "Express Entry trades draws"), yearInGroup("trades"), t("مشاغل فنی و حرفه‌ای", "Skilled trade occupations"));
  pool("transport", "transport", t("دعوت‌های حمل‌ونقل", "Express Entry transport draws"), yearInGroup("transport"), t("مشاغل حمل‌ونقل", "Transport occupations"));
  pool("french", "french", t("دعوت‌های زبان فرانسوی", "Express Entry French-language draws"),
    p.fre.every((x) => x >= 7) ? [] : [t("حداقل NCLC 7 در هر چهار مهارت فرانسوی لازم است", "Needs NCLC 7 in all four French abilities")], t("دعوت برای فرانسوی‌زبان‌ها", "Draws for French speakers"));

  if (fstWhy.length === 0 || p.group === "trades") {
    out.push({ id: "fst", name: t("مشاغل فنی فدرال (FST)", "Federal Skilled Trades (FST)"), level: "federal", status: fstWhy.length ? "ineligible" : "likely", why: fstWhy.length ? fstWhy : [t("شرایط ورود به استخر از طریق FST را دارید", "You meet the FST entry rules")] });
  }

  const pnp = ee.pnp;
  out.push({ id: "pnp-ee", name: t("نامزدی استانی از طریق اکسپرس انتری", "Provincial nomination through Express Entry"), level: "federal",
    status: inPool ? (S + 600 >= (pnp?.cutoff ?? 0) ? "possible" : "unlikely") : "ineligible", score: S + 600, cutoff: pnp?.cutoff, cutoffDate: pnp?.date,
    why: inPool ? [t(`نامزدی استانی ۶۰۰ امتیاز اضافه می‌کند و امتیاز شما را به ${S + 600} می‌رساند. سخت‌ترین مرحله گرفتن خود نامزدی از یک استان است.`, `A nomination adds 600 points, taking you to ${S + 600}. The hard part is getting a province to nominate you.`)] : [notInPool] });

  // BC
  const bc = bcSirs(p);
  const bcWhy: L[] = [];
  if (!(p.offer && p.offerProv === "bc")) bcWhy.push(t("پیشنهاد شغلی تمام‌وقت و دائمی از کارفرمای بریتیش کلمبیا لازم است", "Needs a full-time, indeterminate job offer from a B.C. employer"));
  if (p.teer > 3 && p.group !== "health") bcWhy.push(t("برای Skilled Worker شغل باید TEER 0 تا 3 باشد", "Skilled Worker requires a TEER 0 to 3 occupation"));
  if (p.cew + p.foreign < 2 && p.group !== "health") bcWhy.push(t("حداقل ۲ سال سابقه کار مرتبط لازم است", "Needs at least 2 years of related work experience"));
  if (Math.max(min4(p.eng), min4(p.fre)) < 4) bcWhy.push(t("حداقل CLB 4 لازم است", "Needs at least CLB 4"));
  const bcD = C.bc.draws;
  const bcCut = p.group === "health" ? bcD.health : p.group === "trades" ? bcD.build : bcD.innovate_points;
  const wageRoute = bcD.innovate_wage?.hourly && p.offerHourly >= bcD.innovate_wage.hourly && p.teer <= 3;
  let bcStatus: Status = "ineligible";
  const bcNotes: L[] = [];
  if (!bcWhy.length) {
    if (wageRoute) { bcStatus = "likely"; bcNotes.push(t(`دستمزد پیشنهادی شما بالاتر از حد دعوت بر اساس دستمزد (${bcD.innovate_wage.hourly} دلار در ساعت) است`, `Your offered wage is above the wage-based invitation level ($${bcD.innovate_wage.hourly}/hr)`)); }
    else if (bc.total != null && bcCut?.cutoff) bcStatus = band(bc.total, bcCut.cutoff, 5);
    else { bcStatus = "checklist"; bcNotes.push(t(`امتیاز سرمایه انسانی شما ${bc.human} از ۱۲۰ است. امتیاز دستمزد (تا ۵۵) و منطقه (تا ۲۵) هنوز در این محاسبه نیست.`, `Your human capital score is ${bc.human} of 120. Wage (up to 55) and area (up to 25) points are not yet included.`)); }
  }
  out.push({ id: "bc-pnp", name: t("BC PNP: مهاجرت مهارتی بریتیش کلمبیا", "BC PNP Skills Immigration"), level: "bc", status: bcStatus, score: bc.total ?? bc.human, scoreMax: bc.total != null ? 200 : 120,
    cutoff: bcCut?.cutoff ? `${bcCut.cutoff}/200` : undefined, cutoffDate: bcCut?.date, why: bcWhy.length ? bcWhy : bcNotes, href: "programs/bc-pnp-skills-immigration/" });

  // Alberta
  const ab = abEoi(p);
  const abD = C.alberta.draws;
  const aosWhy: L[] = [];
  if (!(p.offer && p.offerProv === "ab")) aosWhy.push(t("پیشنهاد شغلی تمام‌وقت در آلبرتا لازم است", "Needs a full-time Alberta job offer"));
  if (!p.workPermit) aosWhy.push(t("باید مجوز کار معتبر داشته باشید و در آلبرتا کار کنید", "Needs a valid work permit and current work in Alberta"));
  if (!(p.cewProv === "ab" && p.cew >= 1) && p.cew + p.foreign < 2) aosWhy.push(t("۱۲ ماه کار در آلبرتا در ۱۸ ماه اخیر یا ۲۴ ماه در همان شغل لازم است", "Needs 12 months of work in Alberta in the last 18 months, or 24 months in the same occupation"));
  const aosLang = p.teer <= 3 ? 5 : 4;
  if (!(p.eng.every((x) => x >= aosLang) || p.fre.every((x) => x >= aosLang))) aosWhy.push(t(`حداقل CLB ${aosLang} در هر چهار مهارت لازم است`, `Needs CLB ${aosLang} in all four abilities`));
  if (p.edu === "none") aosWhy.push(t("حداقل دیپلم دبیرستان لازم است", "Needs at least a high school diploma"));
  out.push({ id: "ab-aos", name: t("آلبرتا: جریان فرصت آلبرتا", "Alberta Opportunity Stream"), level: "ab", status: aosWhy.length ? "ineligible" : band(ab, abD.opportunity.cutoff ?? 0, 5), score: ab, scoreMax: 100,
    cutoff: abD.opportunity.cutoff, cutoffDate: abD.opportunity.date, why: aosWhy.length ? aosWhy : [t("امتیاز طبق جدول رسمی EOI آلبرتا", "Scored with Alberta's official EOI grid")], href: "programs/alberta-aaip/" });
  const abEeWhy: L[] = [];
  if (!inPool) abEeWhy.push(notInPool);
  if (S < 300) abEeWhy.push(t("حداقل امتیاز CRS برای این جریان ۳۰۰ است", "This stream needs a CRS of at least 300"));
  out.push({ id: "ab-ee", name: t("آلبرتا: جریان اکسپرس انتری", "Alberta Express Entry Stream"), level: "ab", status: abEeWhy.length ? "ineligible" : band(ab, abD.ee_priority.cutoff ?? 0, 5, true), score: ab, scoreMax: 100,
    cutoff: abD.ee_priority.cutoff, cutoffDate: abD.ee_priority.date,
    why: abEeWhy.length ? abEeWhy : [t("آلبرتا افراد را از استخر اکسپرس انتری در بخش‌های اولویت‌دار انتخاب می‌کند؛ ارتباط با آلبرتا شانس را بالا می‌برد", "Alberta picks people from the Express Entry pool in priority sectors; ties to Alberta help")], href: "programs/alberta-aaip/" });

  // Ontario (new Ontario Workforce Priority stream, no draws yet)
  const onWhy: L[] = [];
  if (!(p.offer && p.offerProv === "on")) onWhy.push(t("پیشنهاد شغلی تمام‌وقت و دائمی در انتاریو لازم است", "Needs a full-time permanent Ontario job offer"));
  if (p.teer <= 3 && !(p.eng.every((x) => x >= 6) || p.fre.every((x) => x >= 6))) onWhy.push(t("حداقل CLB 6 لازم است", "Needs at least CLB 6"));
  if (p.teer <= 3 && ["none", "sec"].includes(p.edu)) onWhy.push(t("مدرک پس از دبیرستان لازم است", "Needs a post-secondary credential"));
  out.push({ id: "on-owp", name: t("انتاریو: جریان اولویت نیروی کار (OWP)", "Ontario Workforce Priority stream"), level: "on", status: onWhy.length ? "ineligible" : "checklist",
    why: onWhy.length ? onWhy : [t("شرایط اولیه را دارید. این جریان جدید هنوز دعوتی برگزار نکرده و حد نصابی منتشر نشده است.", "You meet the basic rules. This new stream has held no draws yet, so there is no cutoff to compare.")], href: "programs/ontario-oinp/" });

  out.push({ id: "sk", name: t("ساسکاچوان (SINP)", "Saskatchewan (SINP)"), level: "other", status: "checklist",
    why: [t("دعوت‌های EOI ساسکاچوان از سپتامبر ۲۰۲۴ متوقف است. با پیشنهاد شغلی از کارفرمای ساسکاچوان، مسیر Employment Offer باز است.", "Saskatchewan's EOI draws have been paused since Sept 2024. With a Saskatchewan job offer, the Employment Offer route is open.")] });
  out.push({ id: "atlantic", name: t("برنامه مهاجرتی آتلانتیک و استان‌های شرقی", "Atlantic Immigration Program and Atlantic provinces"), level: "other", status: "checklist",
    why: [t("بر اساس پیشنهاد شغلی از کارفرمای تأییدشده؛ حد نصاب امتیازی منتشر نمی‌شود", "Based on a job offer from a designated employer; no score cutoff is published")] });

  out.sort((a, b) => RANK[a.status] - RANK[b.status]);
  return { crs: c, fsw: f, inPool, programs: out, tips: tips(p) };
}

/** Rerun the CRS with one change at a time and return the biggest gains. */
export function tips(p: Profile) {
  const up = (s: Skills, lvl: number): Skills => s.map((x) => Math.max(x, lvl)) as Skills;
  const tries: { label: L; change: Partial<Profile> }[] = [
    { label: t("رساندن انگلیسی به CLB 9 در هر چهار مهارت", "Raise English to CLB 9 in all four abilities"), change: { eng: up(p.eng, 9) } },
    { label: t("رساندن انگلیسی به CLB 10", "Raise English to CLB 10"), change: { eng: up(p.eng, 10) } },
    { label: t("یادگیری فرانسوی تا NCLC 7", "Learn French to NCLC 7"), change: { fre: up(p.fre, 7) } },
    { label: t("پیشنهاد شغلی در یک شغل پردرآمد", "A job offer in a high-wage occupation"), change: { offer: true, tier: p.tier || "1.5x" } },
    { label: p.cew >= 1 ? t("یک سال دیگر کار در کانادا", "One more year of Canadian work") : t("یک سال کار ماهر در کانادا", "A year of skilled work in Canada"), change: { cew: Math.min(p.cew + 1, 5) } },
    { label: t("یک مدرک تحصیلی کانادایی", "A Canadian post-secondary credential"), change: { cdnStudy: "long" } },
  ];
  const base = crs(p).total;
  return tries
    .map((x) => ({ label: x.label, gain: crs({ ...p, ...x.change }).total - base }))
    .filter((x) => x.gain > 0)
    .sort((a, b) => b.gain - a.gain)
    .slice(0, 3);
}
