"use client";
import { useEffect, useMemo, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { evaluate, toLevel, type Profile, type Skills, type Test } from "@/lib/eligibility/engine";
import { cutoffs, personas, personaProfile } from "@/lib/eligibility/data";
import { EDU_LABELS, EDU_WHERE_LABELS, GROUP_LABELS, PROV_LABELS, STUDY_LABELS, TEST_LABELS, TIER_LABELS, el } from "@/lib/eligibility/labels";
import { Results } from "./Results";
import { Gate } from "@/components/score/Gate";
import { resultsPath, savePending, useUnlocked } from "@/lib/score/pending";
import { scoreRange } from "@/lib/score/quick";
import { sl } from "@/lib/score/labels";
import { supabaseConfigured } from "@/lib/supabase/config";

type Lang = { test: Test; raw: [number, number, number, number] };
type State = { p: Profile; eng: Lang; fre: Lang };

const fromProfile = (p: Profile): State => ({ p, eng: { test: "clb", raw: [...p.eng] }, fre: { test: "clb", raw: [...p.fre] } });
const levels = (x: Lang) => x.raw.map((v, i) => toLevel(x.test, i as 0 | 1 | 2 | 3, v)) as Skills;

function encode(s: State) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(s)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function decode(h: string): State | null {
  try {
    const s = JSON.parse(decodeURIComponent(escape(atob(h.replace(/-/g, "+").replace(/_/g, "/"))))) as State;
    return s && s.p && s.eng && s.fre ? s : null;
  } catch {
    return null;
  }
}

const field = "w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-foreground focus:outline-2 focus:outline-accent";
const lab = "grid gap-1 text-sm text-muted";

export function Calculator({ l }: { l: Locale }) {
  const L = el(l);
  const [example, setExample] = useState(personas[0].slug);
  const [s, setS] = useState<State>(() => fromProfile(personaProfile(personas[0])));

  // Load a shared result (#a=…) or an example (?example=slug) once on the client.
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1)).get("a");
    const fromHash = hash ? decode(hash) : null;
    const ex = new URLSearchParams(window.location.search).get("example");
    const persona = personas.find((x) => x.slug === ex);
    if (fromHash) {
      setS(fromHash);
      setExample("");
    } else if (persona) {
      setS(fromProfile(personaProfile(persona)));
      setExample(persona.slug);
    }
  }, []);

  const profile: Profile = useMemo(() => ({ ...s.p, eng: levels(s.eng), fre: levels(s.fre) }), [s]);
  const result = useMemo(() => evaluate(profile, cutoffs), [profile]);
  // Example profiles stay open to everyone; your own answers need a free account (soft gate).
  const signedIn = useUnlocked();
  const open = Boolean(example) || signedIn === true;

  useEffect(() => {
    if (example) return;
    const url = `${window.location.pathname}#a=${encode(s)}`;
    window.history.replaceState(null, "", url);
  }, [s, example]);

  const set = (patch: Partial<Profile>) => {
    setExample("");
    setS((o) => ({ ...o, p: { ...o.p, ...patch } }));
  };
  const setLang = (which: "eng" | "fre", patch: Partial<Lang>) => {
    setExample("");
    setS((o) => ({ ...o, [which]: { ...o[which], ...patch } }));
  };
  const p = s.p;
  const nums = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const fmt = (n: number) => n.toLocaleString(l === "fa" ? "fa-IR" : "en-CA");

  const langBlock = (which: "eng" | "fre") => {
    const x = s[which];
    const step = x.test === "ielts" ? 0.5 : 1;
    return (
      <fieldset className="grid gap-2 rounded-lg border border-border p-3">
        <legend className="px-1 text-sm font-semibold">{which === "eng" ? L.english : L.french}</legend>
        <label className={lab} htmlFor={`${which}-test`}>
          {L.test}
          <select id={`${which}-test`} className={field} value={x.test} onChange={(e) => setLang(which, { test: e.target.value as Test, raw: [0, 0, 0, 0] })}>
            {(which === "eng" ? ["clb", "ielts", "celpip", "pte"] : ["clb", "tef", "tcf"]).map((k) => (
              <option key={k} value={k}>
                {TEST_LABELS[k]}
              </option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {L.abilities.map((a, i) => (
            <label key={a} className={lab} htmlFor={`${which}-${i}`}>
              {a}
              <input
                id={`${which}-${i}`}
                className={field}
                type="number"
                inputMode="decimal"
                min={0}
                step={step}
                value={x.raw[i] || ""}
                placeholder={L.noTest}
                onChange={(e) => {
                  const raw = [...x.raw] as Lang["raw"];
                  raw[i] = Number(e.target.value) || 0;
                  setLang(which, { raw });
                }}
              />
            </label>
          ))}
        </div>
        {x.test !== "clb" && (
          <p className="text-xs text-muted" dir="ltr">
            {levels(x).map((v) => (v ? (which === "eng" ? `CLB ${v}` : `NCLC ${v}`) : "–")).join(" · ")}
          </p>
        )}
      </fieldset>
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:items-start">
      <form className="grid gap-4 rounded-xl border border-border bg-surface p-4" onSubmit={(e) => e.preventDefault()} autoComplete="off">
        <label className={`${lab} rounded-lg bg-accent-soft p-3`} htmlFor="example">
          {L.tryExample}
          <select
            id="example"
            className={field}
            value={example}
            onChange={(e) => {
              const persona = personas.find((x) => x.slug === e.target.value);
              setExample(e.target.value);
              if (persona) setS(fromProfile(personaProfile(persona)));
            }}
          >
            <option value="">{L.yourOwn}</option>
            {personas.map((x) => (
              <option key={x.slug} value={x.slug}>
                {x.name[l]}: {x.title[l]}
              </option>
            ))}
          </select>
        </label>

        <fieldset className="grid gap-3">
          <legend className="mb-1 text-xs font-bold uppercase tracking-wide text-muted">{L.you}</legend>
          <div className="grid grid-cols-2 gap-3">
            <label className={lab} htmlFor="age">
              {L.age}
              <input id="age" className={field} type="number" min={17} max={70} value={p.age} onChange={(e) => set({ age: Number(e.target.value) || 0 })} />
            </label>
            <label className={lab} htmlFor="edu">
              {L.edu}
              <select id="edu" className={field} value={p.edu} onChange={(e) => set({ edu: e.target.value as Profile["edu"] })}>
                {Object.entries(EDU_LABELS[l]).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label className={lab} htmlFor="eduWhere">
              {L.eduWhere}
              <select id="eduWhere" className={field} value={p.eduWhere} onChange={(e) => set({ eduWhere: e.target.value as Profile["eduWhere"] })}>
                {Object.entries(EDU_WHERE_LABELS[l]).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label className={lab} htmlFor="cdnStudy">
              {L.cdnStudy}
              <select id="cdnStudy" className={field} value={p.cdnStudy} onChange={(e) => set({ cdnStudy: e.target.value as Profile["cdnStudy"] })}>
                {Object.entries(STUDY_LABELS[l]).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {p.eduWhere === "abroad" && (
            <label className="flex items-center gap-2 text-sm" htmlFor="eca">
              <input id="eca" type="checkbox" checked={p.eca} onChange={(e) => set({ eca: e.target.checked })} /> {L.eca}
            </label>
          )}
        </fieldset>

        <fieldset className="grid gap-3">
          <legend className="mb-1 text-xs font-bold uppercase tracking-wide text-muted">{L.language}</legend>
          {langBlock("eng")}
          {langBlock("fre")}
        </fieldset>

        <fieldset className="grid gap-3">
          <legend className="mb-1 text-xs font-bold uppercase tracking-wide text-muted">{L.work}</legend>
          <div className="grid grid-cols-2 gap-3">
            <label className={lab} htmlFor="group">
              {L.group}
              <select id="group" className={field} value={p.group} onChange={(e) => set({ group: e.target.value as Profile["group"] })}>
                {Object.entries(GROUP_LABELS[l]).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label className={lab} htmlFor="teer">
              {L.teer}
              <select id="teer" className={field} value={p.teer} onChange={(e) => set({ teer: Number(e.target.value) as Profile["teer"] })}>
                {nums(0, 5).map((n) => (
                  <option key={n} value={n}>
                    TEER {n}
                  </option>
                ))}
              </select>
            </label>
            <label className={lab} htmlFor="cew">
              {L.cew}
              <select id="cew" className={field} value={p.cew} onChange={(e) => set({ cew: Number(e.target.value) })}>
                {nums(0, 5).map((n) => (
                  <option key={n} value={n}>
                    {fmt(n)}
                    {n === 5 ? "+" : ""}
                  </option>
                ))}
              </select>
            </label>
            <label className={lab} htmlFor="foreign">
              {L.foreign}
              <select id="foreign" className={field} value={p.foreign} onChange={(e) => set({ foreign: Number(e.target.value) })}>
                {nums(0, 10).map((n) => (
                  <option key={n} value={n}>
                    {fmt(n)}
                    {n === 10 ? "+" : ""}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {p.cew > 0 && (
            <label className={lab} htmlFor="cewProv">
              {L.cewProv}
              <select id="cewProv" className={field} value={p.cewProv} onChange={(e) => set({ cewProv: e.target.value as Profile["cewProv"] })}>
                {Object.entries(PROV_LABELS[l]).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className={lab} htmlFor="tier">
            <span>
              {L.tier} ·{" "}
              <a className="underline" href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/check-score/high-wage.html" target="_blank" rel="noreferrer">
                {L.tierHelp}
              </a>
            </span>
            <select id="tier" className={field} value={p.tier} onChange={(e) => set({ tier: e.target.value as Profile["tier"] })}>
              {Object.entries(TIER_LABELS[l]).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm" htmlFor="permit">
            <input id="permit" type="checkbox" checked={p.workPermit} onChange={(e) => set({ workPermit: e.target.checked })} /> {L.permit}
          </label>
          <label className="flex items-center gap-2 text-sm" htmlFor="offer">
            <input id="offer" type="checkbox" checked={p.offer} onChange={(e) => set({ offer: e.target.checked })} /> {L.offer}
          </label>
          {p.offer && (
            <div className="grid grid-cols-2 gap-3">
              <label className={lab} htmlFor="offerProv">
                {L.offerProv}
                <select id="offerProv" className={field} value={p.offerProv} onChange={(e) => set({ offerProv: e.target.value as Profile["offerProv"] })}>
                  {Object.entries(PROV_LABELS[l]).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              <label className={lab} htmlFor="hourly">
                {L.hourly}
                <input id="hourly" className={field} type="number" min={0} value={p.offerHourly || ""} onChange={(e) => set({ offerHourly: Number(e.target.value) || 0 })} />
              </label>
              {p.offerProv === "ab" && (
                <label className="col-span-2 flex items-center gap-2 text-sm" htmlFor="abRural">
                  <input id="abRural" type="checkbox" checked={p.offerAbRural} onChange={(e) => set({ offerAbRural: e.target.checked })} /> {L.abRural}
                </label>
              )}
            </div>
          )}
          <label className="flex items-center gap-2 text-sm" htmlFor="tradeCert">
            <input id="tradeCert" type="checkbox" checked={p.tradeCert} onChange={(e) => set({ tradeCert: e.target.checked })} /> {L.tradeCert}
          </label>
          <label className="flex items-center gap-2 text-sm" htmlFor="regulated">
            <input id="regulated" type="checkbox" checked={p.regulatedCert} onChange={(e) => set({ regulatedCert: e.target.checked })} /> {L.regulated}
          </label>
        </fieldset>

        <fieldset className="grid gap-3">
          <legend className="mb-1 text-xs font-bold uppercase tracking-wide text-muted">{L.family}</legend>
          <label className="flex items-center gap-2 text-sm" htmlFor="spouse">
            <input id="spouse" type="checkbox" checked={!!p.spouse} onChange={(e) => set({ spouse: e.target.checked ? { edu: "bach", clb: 7, cew: 0 } : null })} /> {L.spouse}
          </label>
          {p.spouse && (
            <div className="grid grid-cols-3 gap-3">
              <label className={lab} htmlFor="sedu">
                {L.spouseEdu}
                <select id="sedu" className={field} value={p.spouse.edu} onChange={(e) => set({ spouse: { ...p.spouse!, edu: e.target.value as Profile["edu"] } })}>
                  {Object.entries(EDU_LABELS[l]).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              <label className={lab} htmlFor="sclb">
                {L.spouseClb}
                <select id="sclb" className={field} value={p.spouse.clb} onChange={(e) => set({ spouse: { ...p.spouse!, clb: Number(e.target.value) } })}>
                  {nums(0, 10).map((n) => (
                    <option key={n} value={n}>
                      {n || L.noTest}
                    </option>
                  ))}
                </select>
              </label>
              <label className={lab} htmlFor="scew">
                {L.spouseCew}
                <select id="scew" className={field} value={p.spouse.cew} onChange={(e) => set({ spouse: { ...p.spouse!, cew: Number(e.target.value) } })}>
                  {nums(0, 5).map((n) => (
                    <option key={n} value={n}>
                      {fmt(n)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <label className={lab} htmlFor="children">
              {L.children}
              <input id="children" className={field} type="number" min={0} max={10} value={p.children} onChange={(e) => set({ children: Number(e.target.value) || 0 })} />
            </label>
            <label className={lab} htmlFor="funds">
              {L.funds}
              <input id="funds" className={field} type="number" min={0} step={1000} value={p.funds || ""} onChange={(e) => set({ funds: Number(e.target.value) || 0 })} />
            </label>
          </div>
          <label className="flex items-center gap-2 text-sm" htmlFor="sibling">
            <input id="sibling" type="checkbox" checked={p.sibling} onChange={(e) => set({ sibling: e.target.checked })} /> {L.sibling}
          </label>
          <label className="flex items-center gap-2 text-sm" htmlFor="abFamily">
            <input id="abFamily" type="checkbox" checked={p.abFamily} onChange={(e) => set({ abFamily: e.target.checked })} /> {L.abFamily}
          </label>
        </fieldset>
        <p className="text-xs leading-6 text-muted">{L.share}</p>
      </form>

      <div id="results" aria-live="polite" className="min-w-0 scroll-mt-4">
        {open ? (
          <div className="grid gap-3">
            {signedIn === true && supabaseConfigured && !example && (
              <button
                type="button"
                onClick={() => {
                  savePending({ kind: "detailed", profile, meta: { locale: l, source: `/${l}/eligibility/` } });
                  window.location.href = resultsPath(l);
                }}
                className="w-fit rounded-lg border border-accent px-3 py-1.5 text-sm font-semibold text-accent"
              >
                {l === "fa" ? "ذخیره این نتیجه در «نتیجه‌های من»" : "Save this result to My results"}
              </button>
            )}
            <Results e={result} p={profile} l={l} />
          </div>
        ) : signedIn === null ? null : (
          <Gate l={l} base={{ kind: "detailed", profile, meta: { source: `/${l}/eligibility/` } }} title={sl(l).calcGateTitle} />
        )}
      </div>
      <a
        href="#results"
        className="fixed inset-x-0 bottom-0 z-10 flex items-center justify-between gap-3 border-t border-border bg-surface px-4 py-3 text-sm shadow-lg lg:hidden"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        <span>
          {open ? (
            <>
              {L.yourCrs}: <strong className="tabular-nums">{fmt(result.crs.total)}</strong> · FSW <strong className="tabular-nums">{fmt(result.fsw.score)}</strong>
            </>
          ) : (
            <>
              {L.yourCrs}: <strong className="tabular-nums">{scoreRange(result.crs.total).map(fmt).join("–")}</strong>
            </>
          )}
        </span>
        <span className="font-semibold text-accent">{L.programs} ↓</span>
      </a>
    </div>
  );
}
