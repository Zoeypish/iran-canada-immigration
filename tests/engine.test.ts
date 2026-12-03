// Run with: npm run test:engine (Node's built-in test runner with type stripping).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { DEFAULT_PROFILE, crs, evaluate, fsw, toLevel, type Cutoffs, type Profile } from "../src/lib/eligibility/engine.ts";

const personas = JSON.parse(fs.readFileSync(new URL("../data/eligibility/personas.json", import.meta.url), "utf8")).personas;
const cutoffs: Cutoffs = JSON.parse(fs.readFileSync(new URL("../data/eligibility/cutoffs.json", import.meta.url), "utf8"));
const full = (p: Partial<Profile>): Profile => ({ ...DEFAULT_PROFILE, eduWhere: "abroad", foreign: 0, ...p } as Profile);

for (const persona of personas) {
  test(`persona ${persona.slug}`, () => {
    const p = full(persona.profile);
    assert.equal(crs(p).total, persona.expected.crs, "CRS");
    const f = fsw(p);
    if (persona.expected.fsw === null) assert.equal(f.pass, false, "should fail FSW");
    else assert.equal(f.score, persona.expected.fsw, "FSW");
    const e = evaluate(p, cutoffs);
    assert.ok(e.programs.length > 5);
  });
}

test("CRS caps the work/job-offer factor and never adds both", () => {
  const p = full({ age: 30, edu: "mast", eng: [10, 10, 10, 10], cew: 5, tier: "2x", offer: true });
  const lmi = crs(p).parts.find((x) => x.key === "lmi")!;
  assert.equal(lmi.points, 150);
});

test("language test conversion follows IRCC charts", () => {
  assert.equal(toLevel("ielts", 0, 7), 9); // speaking 7.0 = CLB 9
  assert.equal(toLevel("ielts", 1, 7.5), 8); // listening 7.5 = CLB 8
  assert.equal(toLevel("ielts", 2, 6), 7); // reading 6.0 = CLB 7
  assert.equal(toLevel("celpip", 0, 11), 10);
  assert.equal(toLevel("tef", 0, 400), 9);
  assert.equal(toLevel("pte", 3, 60), 6);
});

test("French first language used when it scores higher", () => {
  const p = full({ age: 38, edu: "mast", eng: [6, 6, 6, 6], fre: [7, 7, 7, 7], foreign: 6 });
  assert.equal(crs(p).first, "fre");
});
