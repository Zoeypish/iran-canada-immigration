import fs from "node:fs";
import path from "node:path";
import type { Locale } from "@/lib/i18n";
import { PROVINCE_NAMES, stories, type Photo } from "@/lib/news";

export type Program = {
  key: string;
  program: string;
  program_name: Record<Locale, string>;
  official_url: string;
  draws_url: string;
  overview: Record<Locale, string>;
};

export type Draw = { date: string; stream: string; invited: number | null; min_score: number | null };

export type DrawStatus = {
  status: "ok" | "error" | "no_table" | "no_source";
  source: string;
  checked_at: string;
  updated_at?: string;
  draws: Draw[];
  monthly?: { month: string; summary_en: string; summary_fa: string };
};

const DATA = path.join(process.cwd(), "data");
const read = <T,>(rel: string): T | null => {
  const f = path.join(DATA, rel);
  return fs.existsSync(f) ? (JSON.parse(fs.readFileSync(f, "utf8")) as T) : null;
};

export const programs = (): Program[] => read<{ provinces: Program[] }>("provinces/programs.json")?.provinces ?? [];
export const programByKey = (key: string) => programs().find((p) => p.key === key);
export const drawStatus = (key: string): DrawStatus | undefined => read<{ provinces: Record<string, DrawStatus> }>("provinces/draws.json")?.provinces[key];
export const provinceName = (key: string, l: Locale) => PROVINCE_NAMES[key]?.[l] ?? key;
export const provinceNews = (key: string) => stories().filter((s) => s.provinces.includes(key));

export function provincePhoto(key: string): Photo | null {
  const groups = read<{ groups: Record<string, Photo[]> }>("news/photos.json")?.groups ?? {};
  return groups[key]?.[0] ?? null;
}
