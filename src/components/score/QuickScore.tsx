"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { Edu, Group, Prov } from "@/lib/eligibility/engine";
import { EDU_LABELS, GROUP_LABELS, PROV_LABELS, TEST_LABELS } from "@/lib/eligibility/labels";
import type { Locale } from "@/lib/i18n";
import { sl } from "@/lib/score/labels";
import { ANSWERS_KEY, resultsPath, savePending, useUnlocked } from "@/lib/score/pending";
import { DEFAULT_ANSWERS, ESTIMATES, hasSpouse, normalizeAnswers, toProfile, type LangMode, type QuickAnswers } from "@/lib/score/quick";
import { Gate, num } from "./Gate";

type Step = "age" | "married" | "edu" | "eng" | "fre" | "work" | "canada" | "extras" | "partner";
type Phase = "intro" | "steps" | "done";

const EDUS: Edu[] = ["sec", "1y", "2y", "bach", "two", "mast", "phd"];
const GROUPS: Group[] = ["stem", "health", "trades", "transport", "education", "other"];
const PROVS: Prov[] = ["bc", "ab", "on", "other"];
const RANGES: Record<string, { min: number; max: number; step: number }> = {
  ielts: { min: 0, max: 9, step: 0.5 },
  celpip: { min: 0, max: 12, step: 1 },
  pte: { min: 10, max: 90, step: 1 },
  tef: { min: 0, max: 699, step: 1 },
  tcf: { min: 0, max: 699, step: 1 },
};

function Choice({ on, onClick, children, wide = false }: { on: boolean; onClick: () => void; children: React.ReactNode; wide?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`min-h-14 rounded-xl px-3 py-2 text-start text-[0.95rem] leading-6 ${wide ? "col-span-full" : ""} ${on ? "border-2 border-navy bg-accent-soft font-bold" : "border border-border bg-surface hover:border-link"}`}
    >
      {children}
    </button>
  );
}

function Counter({ value, set, min, max, label, l, unit }: { value: number; set: (n: number) => void; min: number; max: number; label: [string, string]; l: Locale; unit: string }) {
  const btn = "size-14 rounded-full border border-border bg-surface text-2xl text-accent disabled:opacity-40";
  return (
    <div className="flex items-center justify-center gap-5 py-4">
      <button type="button" className={btn} aria-label={label[0]} disabled={value <= min} onClick={() => set(value - 1)}>−</button>
      <div className="min-w-28 text-center">
        <div className="text-5xl font-extrabold tabular-nums">{num(value, l)}{value === max && max < 18 ? "+" : ""}</div>
        <div className="text-sm text-muted">{unit}</div>
      </div>
      <button type="button" className={btn} aria-label={label[1]} disabled={value >= max} onClick={() => set(value + 1)}>+</button>
    </div>
  );
}

export function QuickScore({ l }: { l: Locale }) {
  const S = sl(l);
  const router = useRouter();
  const unlocked = useUnlocked();
  const [a, setA] = useState<QuickAnswers>(DEFAULT_ANSWERS);
  const [phase, setPhase] = useState<Phase>("intro");
  const [i, setI] = useState(0);
  const [saved, setSaved] = useState(false);
  const [same, setSame] = useState({ eng: true, fre: true });
  const [source, setSource] = useState<string>("");
  const [failed, setFailed] = useState(false);

  // Restore saved answers once on the client.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(ANSWERS_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        setA(normalizeAnswers(s.answers));
        setI(typeof s.step === "number" ? s.step : 0);
        setSaved(true);
      }
    } catch {}
    const q = new URLSearchParams(window.location.search);
    setSource((q.get("from") ?? "").slice(0, 200));
    setFailed(q.get("signin") === "failed");
  }, []);

  const steps: Step[] = useMemo(() => ["age", "married", "edu", "eng", "fre", "work", "canada", "extras", ...(hasSpouse(a) ? (["partner"] as Step[]) : [])], [a]);
  const step = steps[Math.min(i, steps.length - 1)];

  const set = (patch: Partial<QuickAnswers>) => setA((o) => ({ ...o, ...patch }));
  useEffect(() => {
    if (phase === "intro") return;
    try {
      localStorage.setItem(ANSWERS_KEY, JSON.stringify({ answers: a, step: i }));
    } catch {}
  }, [a, i, phase]);

  const profile = useMemo(() => toProfile(a), [a]);
  const base = { kind: "quick" as const, profile, answers: a, meta: { source: source || `/${l}/score/` } };

  function finish() {
    setPhase("done");
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (unlocked) {
      savePending({ ...base, meta: { locale: l, source: base.meta.source } });
      router.push(resultsPath(l));
    }
  }
  const next = () => (i >= steps.length - 1 ? finish() : setI(i + 1));
  const back = () => (i === 0 ? setPhase("intro") : setI(i - 1));

  const langStep = (which: "eng" | "fre") => {
    const mode = which === "eng" ? a.engMode : a.freMode;
    const test = which === "eng" ? a.engTest : a.freTest;
    const scores = which === "eng" ? a.engScores : a.freScores;
    const est = which === "eng" ? a.engEstimate : a.freEstimate;
    const setMode = (m: LangMode) => set(which === "eng" ? { engMode: m } : { freMode: m });
    const setScores = (s: [number, number, number, number]) => set(which === "eng" ? { engScores: s } : { freScores: s });
    const r = RANGES[test];
    const abilities = l === "fa" ? ["صحبت کردن", "شنیدن", "خواندن", "نوشتن"] : ["Speaking", "Listening", "Reading", "Writing"];
    const field = (idx: number, label: string) => (
      <label key={idx} className="grid gap-1 text-sm text-muted">
        {label}
        <input
          type="number"
          dir="ltr"
          inputMode="decimal"
          min={r.min}
          max={r.max}
          step={r.step}
          value={scores[idx] || ""}
          onChange={(x) => {
            const v = Math.min(Math.max(Number(x.target.value) || 0, 0), r.max);
            setScores(same[which] ? [v, v, v, v] : (scores.map((s, k) => (k === idx ? v : s)) as [number, number, number, number]));
          }}
          className="h-12 rounded-xl border border-border bg-background text-center text-lg text-foreground"
        />
      </label>
    );
    return (
      <div className="grid gap-3">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Choice on={mode === "test"} onClick={() => setMode("test")}>{S.haveTest}</Choice>
          <Choice on={mode === "estimate"} onClick={() => setMode("estimate")}>{S.noTestYet}</Choice>
          <Choice on={mode === "none"} onClick={() => setMode("none")}>{which === "eng" ? S.noEnglish : S.noFrench}</Choice>
        </div>
        {mode === "test" && (
          <>
            <div className="flex gap-2">
              {(which === "eng" ? (["ielts", "celpip", "pte"] as const) : (["tef", "tcf"] as const)).map((k) => (
                <Choice key={k} on={test === k} onClick={() => set(which === "eng" ? { engTest: k as QuickAnswers["engTest"], engScores: [0, 0, 0, 0] } : { freTest: k as QuickAnswers["freTest"], freScores: [0, 0, 0, 0] })}>
                  {TEST_LABELS[k].split(" ")[0]}
                </Choice>
              ))}
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="size-4" checked={same[which]} onChange={(x) => setSame({ ...same, [which]: x.target.checked })} />
              {S.sameAll}
            </label>
            <div className="grid grid-cols-2 gap-3">{same[which] ? field(0, S.score) : abilities.map((ab, k) => field(k, ab))}</div>
          </>
        )}
        {mode === "estimate" && (
          <div className="grid gap-2">
            <div className="text-sm text-muted">{S.estimateLabel}</div>
            <div className="grid grid-cols-2 gap-2">
              {ESTIMATES.map((lv, k) => (
                <Choice key={lv} on={est === lv} onClick={() => set(which === "eng" ? { engEstimate: lv } : { freEstimate: lv })}>
                  {S.estimates[k]}
                </Choice>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const yesNo = (value: boolean, onChange: (v: boolean) => void, label: string) => (
    <div className="grid gap-2">
      <div className="font-semibold">{label}</div>
      <div className="grid grid-cols-2 gap-2">
        <Choice on={value} onClick={() => onChange(true)}>{S.yes}</Choice>
        <Choice on={!value} onClick={() => onChange(false)}>{S.no}</Choice>
      </div>
    </div>
  );

  const Q: Record<Step, [string, string, React.ReactNode]> = {
    age: [S.qAge, S.hAge, <Counter key="age" l={l} value={a.age} set={(n) => set({ age: n })} min={17} max={60} label={[S.less, S.more]} unit={S.years} />],
    married: [
      S.qMarried,
      S.hMarried,
      <div key="m" className="grid gap-3">
        <div className="grid gap-2 sm:grid-cols-2">
          <Choice on={!a.married} onClick={() => set({ married: false })}>{S.single}</Choice>
          <Choice on={a.married} onClick={() => set({ married: true })}>{S.married}</Choice>
        </div>
        {a.married && yesNo(a.partnerComing, (v) => set({ partnerComing: v }), S.partnerComing)}
      </div>,
    ],
    edu: [
      S.qEdu,
      S.hEdu,
      <div key="e" className="grid gap-3">
        <div className="grid grid-cols-2 gap-2">
          {EDUS.map((k) => (
            <Choice key={k} on={a.edu === k} onClick={() => set({ edu: k })} wide={k === "two"}>
              {EDU_LABELS[l][k]}
            </Choice>
          ))}
        </div>
        <div className="font-semibold">{S.eduWhere}</div>
        <div className="grid grid-cols-2 gap-2">
          <Choice on={a.eduWhere === "abroad"} onClick={() => set({ eduWhere: "abroad" })}>{S.abroad}</Choice>
          <Choice on={a.eduWhere === "canada"} onClick={() => set({ eduWhere: "canada" })}>{S.canada}</Choice>
        </div>
      </div>,
    ],
    eng: [S.qEng, S.hEng, <div key="eng">{langStep("eng")}</div>],
    fre: [S.qFre, S.hFre, <div key="fre">{langStep("fre")}</div>],
    work: [
      S.qWork,
      S.hWork,
      <div key="w" className="grid gap-3">
        <Counter l={l} value={a.foreign} set={(n) => set({ foreign: n })} min={0} max={3} label={[S.less, S.more]} unit={S.years} />
        <div className="font-semibold">{S.field}</div>
        <div className="grid grid-cols-2 gap-2">
          {GROUPS.map((g) => (
            <Choice key={g} on={a.group === g} onClick={() => set({ group: g })}>{GROUP_LABELS[l][g]}</Choice>
          ))}
        </div>
      </div>,
    ],
    canada: [S.qCanada, S.hCanada, <Counter key="c" l={l} value={a.cew} set={(n) => set({ cew: n })} min={0} max={5} label={[S.less, S.more]} unit={S.years} />],
    extras: [
      S.qExtras,
      S.hExtras,
      <div key="x" className="grid gap-4">
        {yesNo(a.offer, (v) => set({ offer: v }), S.offer)}
        {a.offer && (
          <div className="grid grid-cols-2 gap-2">
            {PROVS.map((p) => (
              <Choice key={p} on={a.offerProv === p} onClick={() => set({ offerProv: p })}>{PROV_LABELS[l][p]}</Choice>
            ))}
          </div>
        )}
        {yesNo(a.sibling, (v) => set({ sibling: v }), S.sibling)}
      </div>,
    ],
    partner: [
      S.qPartner,
      S.hPartner,
      <div key="p" className="grid gap-3">
        <label className="grid gap-1 text-sm font-semibold">
          {S.partnerEdu}
          <select className="h-12 rounded-xl border border-border bg-background px-3 font-normal" value={a.spouseEdu} onChange={(x) => set({ spouseEdu: x.target.value as Edu })}>
            {(["none", ...EDUS] as Edu[]).map((k) => (
              <option key={k} value={k}>{EDU_LABELS[l][k]}</option>
            ))}
          </select>
        </label>
        <div className="font-semibold">{S.partnerEng}</div>
        <div className="grid grid-cols-2 gap-2">
          <Choice on={a.spouseClb === 0} onClick={() => set({ spouseClb: 0 })} wide>{S.none}</Choice>
          {ESTIMATES.map((lv, k) => (
            <Choice key={lv} on={a.spouseClb === lv} onClick={() => set({ spouseClb: lv })}>{S.estimates[k]}</Choice>
          ))}
        </div>
        <div className="font-semibold">{S.partnerCew}</div>
        <Counter l={l} value={a.spouseCew} set={(n) => set({ spouseCew: n })} min={0} max={5} label={[S.less, S.more]} unit={S.years} />
      </div>,
    ],
  };

  const shell = "mx-auto w-full max-w-xl rounded-2xl border border-border bg-tint p-5 shadow-sm sm:p-6";

  if (phase === "done" && unlocked === false) {
    return (
      <div className={shell} id="score-form">
        <Gate l={l} base={base} signinFailed={failed} />
        <button type="button" onClick={() => setPhase("steps")} className="mt-4 text-sm text-link underline">{S.editQuick}</button>
      </div>
    );
  }
  if (phase === "done") {
    return <div className={`${shell} text-center text-muted`}>{S.signedInSaving}</div>;
  }

  if (phase === "intro") {
    return (
      <div className={`${shell} grid gap-4`} id="score-form">
        <ul className="grid gap-2 text-[0.95rem]">
          {S.perks.map((p) => (
            <li key={p} className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-coral" />
              {p}
            </li>
          ))}
        </ul>
        {failed && <p className="rounded-xl bg-warn-soft p-3 text-sm text-warn">{S.signinFailed}</p>}
        <button type="button" onClick={() => setPhase("steps")} className="h-14 rounded-xl bg-navy text-lg font-bold text-on-navy">
          {saved ? S.continue : S.start}
        </button>
        {saved && (
          <button
            type="button"
            onClick={() => {
              setA(DEFAULT_ANSWERS);
              setI(0);
              setSaved(false);
              setPhase("steps");
            }}
            className="text-sm text-link underline"
          >
            {S.startOver}
          </button>
        )}
        <p className="text-center text-xs text-muted">{S.estimateOnly}</p>
      </div>
    );
  }

  const [question, help, body] = Q[step];
  const missing = (step === "eng" && a.engMode === "test" && !a.engScores.every(Boolean)) || (step === "fre" && a.freMode === "test" && !a.freScores.every(Boolean));
  const pct = Math.round(((i + 1) / steps.length) * 100);
  return (
    <div className={`${shell} grid gap-4`} id="score-form">
      <div>
        <div className="flex justify-between text-sm text-muted">
          <span>{S.stepOf(i + 1, steps.length).replace(/\d+/g, (d) => num(Number(d), l))}</span>
          <span>{S.minutes}</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-border" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-2 rounded-full bg-navy transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>
      <div className="grid gap-1">
        <h2 className="text-2xl font-extrabold" tabIndex={-1}>{question}</h2>
        <p className="text-sm leading-7 text-muted">{help}</p>
      </div>
      {body}
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={back} className="h-14 w-28 rounded-xl border border-border bg-surface">{S.back}</button>
        <button type="button" onClick={next} disabled={missing} className="h-14 flex-1 rounded-xl bg-navy text-lg font-bold text-on-navy disabled:opacity-50">
          {i >= steps.length - 1 ? S.seeResult : S.next}
        </button>
      </div>
    </div>
  );
}
