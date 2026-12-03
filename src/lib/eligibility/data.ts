import cutoffsJson from "../../../data/eligibility/cutoffs.json";
import personasJson from "../../../data/eligibility/personas.json";
import { DEFAULT_PROFILE, type Cutoffs, type L, type Profile } from "./engine";

export const cutoffs = cutoffsJson as unknown as Cutoffs & { checked_at: string; express_entry: { source: string }; bc: { source: string }; alberta: { source: string } };

export type Persona = {
  slug: string;
  name: L;
  title: L;
  story: L;
  profile: Partial<Profile>;
  expected: { crs: number; fsw: number | null };
};

export const personas = personasJson.personas as unknown as Persona[];
export const personaBySlug = (slug: string) => personas.find((p) => p.slug === slug);
/** Persona profiles list only what differs from an empty profile. */
export const personaProfile = (p: Persona): Profile => ({ ...DEFAULT_PROFILE, eduWhere: "abroad", foreign: 0, ...p.profile } as Profile);

/** Program explainer pages under /eligibility/programs/. */
export const PROGRAM_PAGES = ["express-entry", "bc-pnp-skills-immigration", "alberta-aaip", "ontario-oinp"] as const;
export type ProgramPage = (typeof PROGRAM_PAGES)[number];
