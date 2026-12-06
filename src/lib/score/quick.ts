// The quick score form: a few plain questions, turned into the eligibility engine's Profile.
// Everything here runs in the browser; the engine itself is unchanged.
import { DEFAULT_PROFILE, toLevel, type Edu, type Evaluation, type Group, type Profile, type Prov, type Skills, type Test } from "@/lib/eligibility/engine";

export type LangMode = "none" | "estimate" | "test";

export type QuickAnswers = {
  age: number;
  married: boolean;
  partnerComing: boolean;
  edu: Edu;
  eduWhere: "abroad" | "canada";
  engMode: LangMode;
  engTest: Extract<Test, "ielts" | "celpip" | "pte">;
  engScores: [number, number, number, number];
  /** Self-estimated CLB when there is no test yet. */
  engEstimate: number;
  freMode: LangMode;
  freTest: Extract<Test, "tef" | "tcf">;
  freScores: [number, number, number, number];
  freEstimate: number;
  foreign: number;
  group: Group;
  cew: number;
  offer: boolean;
  offerProv: Prov;
  sibling: boolean;
  spouseEdu: Edu;
  spouseClb: number;
  spouseCew: number;
};

export const DEFAULT_ANSWERS: QuickAnswers = {
  age: 30,
  married: false,
  partnerComing: true,
  edu: "bach",
  eduWhere: "abroad",
  engMode: "test",
  engTest: "ielts",
  engScores: [0, 0, 0, 0],
  engEstimate: 7,
  freMode: "none",
  freTest: "tef",
  freScores: [0, 0, 0, 0],
  freEstimate: 5,
  foreign: 3,
  group: "other",
  cew: 0,
  offer: false,
  offerProv: "other",
  sibling: false,
  spouseEdu: "bach",
  spouseClb: 0,
  spouseCew: 0,
};

/** Self-estimate choices, as CLB levels: basic, intermediate, good, very good. */
export const ESTIMATES = [5, 7, 9, 10] as const;

const levels = (test: Test, raw: number[]) => raw.map((v, i) => toLevel(test, i as 0 | 1 | 2 | 3, v)) as Skills;
const flat = (n: number): Skills => [n, n, n, n];

export function hasSpouse(a: QuickAnswers) {
  return a.married && a.partnerComing;
}

export function toProfile(a: QuickAnswers): Profile {
  const eng = a.engMode === "test" ? levels(a.engTest, a.engScores) : a.engMode === "estimate" ? flat(a.engEstimate) : flat(0);
  const fre = a.freMode === "test" ? levels(a.freTest, a.freScores) : a.freMode === "estimate" ? flat(a.freEstimate) : flat(0);
  const canadian = a.eduWhere === "canada" && a.edu !== "none" && a.edu !== "sec";
  return {
    ...DEFAULT_PROFILE,
    age: a.age,
    edu: a.edu,
    eduWhere: a.eduWhere,
    cdnStudy: canadian ? (a.edu === "1y" || a.edu === "2y" ? "short" : "long") : "",
    eca: true,
    eng,
    fre,
    teer: 1,
    group: a.group,
    tier: "",
    cew: a.cew,
    foreign: a.foreign,
    cewProv: a.cew > 0 ? "other" : "",
    workPermit: false,
    offer: a.offer,
    offerProv: a.offer ? a.offerProv : "",
    offerHourly: 0,
    offerAbRural: false,
    tradeCert: false,
    regulatedCert: false,
    sibling: a.sibling,
    abFamily: false,
    spouse: hasSpouse(a) ? { edu: a.spouseEdu, clb: a.spouseClb, cew: a.spouseCew } : null,
    children: 0,
    funds: 0,
  };
}

/** A 30-point band that contains the score, shown before sign-up (the "soft gate"). */
export function scoreRange(total: number): [number, number] {
  const low = Math.max(0, Math.floor(total / 10) * 10 - 10);
  return [low, low + 30];
}

export const fittingPrograms = (e: Evaluation) => e.programs.filter((p) => p.status === "likely" || p.status === "possible").length;

/** Fills gaps when reading answers saved by an older version of the form. */
export function normalizeAnswers(x: unknown): QuickAnswers {
  const o = (x && typeof x === "object" ? x : {}) as Partial<QuickAnswers>;
  return { ...DEFAULT_ANSWERS, ...o };
}
