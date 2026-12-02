import fs from "node:fs";
import path from "node:path";

const DATA = path.join(process.cwd(), "data");

function readJson<T>(rel: string): T | null {
  const file = path.join(DATA, rel);
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, "utf8")) as T;
}

export type MonthlyPoint = { month: string; count: number };

export type CsvDataset = {
  key: string;
  title: string;
  source_url: string;
  dataset_page: string;
  note: string;
  fetched_at: string;
  monthly: MonthlyPoint[];
  by_category?: { year: number; category: string; count: number }[];
};

export type OpsDataset = {
  key: string;
  title: string;
  source_url: string;
  dataset_page: string;
  fetched_at: string;
  points: { month: string; group: string | null; count: number }[];
};

export type Person = {
  id: string;
  kind: "consultant" | "lawyer";
  name: string;
  licence_number: string;
  regulator: string;
  status: string;
  city: string;
  province: string;
  languages: string[];
  firm: string;
  register_url: string;
  last_verified: string;
  discipline: { date: string; summary: string; url: string }[];
};

export type NewsItem = {
  id: string;
  title_en: string;
  summary_en: string;
  title_fa: string;
  summary_fa: string;
  url: string;
  published: string;
  tags: string[];
  reviewed: boolean;
};

export const loadCsv = (key: string) => readJson<CsvDataset>(`ircc/${key}.json`);

export function loadOps(): OpsDataset[] {
  const dir = path.join(DATA, "ircc");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.startsWith("ops_") && f.endsWith(".json"))
    .sort()
    .map((f) => readJson<OpsDataset>(`ircc/${f}`)!)
    .filter(Boolean);
}

export const loadPeople = () => readJson<{ generated_at: string; people: Person[] }>("directory/representatives.json")?.people ?? [];

export const loadNews = () => readJson<{ fetched_at: string; items: NewsItem[] }>("news/ircc.json");

export function lastN(points: MonthlyPoint[], n: number) {
  return points.slice(-n).reduce((s, p) => s + p.count, 0);
}
