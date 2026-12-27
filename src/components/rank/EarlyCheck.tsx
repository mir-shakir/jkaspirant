"use client";

import { useState } from "react";
import { computeScore, niceRank, predict, validateCounts, type PredictExam } from "@/lib/rank";
import { track } from "@/lib/analytics";

type Early = Record<string, [number, number]>;

/**
 * Before the exam: try a score from the last paper or a mock test against the early
 * estimate. Everything stays in the browser; nothing is saved or shared.
 */
export function EarlyCheck({ exam, early, categories, paper }: { exam: PredictExam; early: Early; categories: string[]; paper: string }) {
  const [right, setRight] = useState("");
  const [wrong, setWrong] = useState("");
  const [cat, setCat] = useState("");
  const [shown, setShown] = useState<{ score: number; cat: string; rank: number } | null>(null);
  const [error, setError] = useState("");
  const max = exam.totalQuestions * exam.marksPerCorrect;
  const digits = (v: string) => v.replace(/\D/g, "").slice(0, 3);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setShown(null);
    if (!right) return setError("Enter how many you got right");
    const c = Number(right);
    const w = Number(wrong || 0);
    const bad = validateCounts(exam, c, w);
    if (bad) return setError(bad);
    if (!cat) return setError("Choose your category");
    setError("");
    const score = computeScore(exam, c, w);
    setShown({ score, cat, rank: niceRank(predict(exam, score, null, cat).rank.mid) });
    track("early_check", { category: cat });
  }

  const [low, high] = shown ? early[shown.cat] : [0, 0];
  const verdict = !shown ? "" : shown.score >= high ? "Above the early range for your category." : shown.score >= low ? "Inside the early range for your category. It could go either way." : `About ${Math.ceil(low - shown.score)} marks below the early range for your category.`;

  return (
    <section className="surface-card mt-5 p-4" aria-labelledby="early-check">
      <h2 id="early-check" className="text-[19px] leading-tight">
        Check your score now
      </h2>
      <p className="mt-1 text-[14px] leading-6 text-[hsl(var(--muted))]">Use your answers from {paper}. Nothing is saved.</p>
      <form onSubmit={submit} noValidate>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="block text-[13px] font-medium">
            Right answers
            <input className="field mt-1.5" inputMode="numeric" value={right} onChange={(e) => setRight(digits(e.target.value))} />
          </label>
          <label className="block text-[13px] font-medium">
            Wrong answers
            <input className="field mt-1.5" inputMode="numeric" value={wrong} onChange={(e) => setWrong(digits(e.target.value))} />
          </label>
        </div>
        <label className="mt-3 block text-[13px] font-medium">
          Category
          <select className="field mt-1.5" value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">Select your category</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        {error && (
          <p role="alert" className="mt-2 text-[13.5px] font-medium text-[hsl(var(--accent))]">
            {error}
          </p>
        )}
        <button type="submit" className="btn-primary mt-4 w-full">
          See where I stand
        </button>
      </form>
      <div aria-live="polite">
        {shown && (
          <div className="mt-4 rounded-2xl bg-[hsl(var(--panel-soft))] p-4">
            <p className="font-mono-num text-[28px] font-semibold leading-tight">
              {shown.score}
              <span className="text-[15px] text-[hsl(var(--muted))]"> / {max}</span>
            </p>
            <p className="mt-1 text-[15px] font-medium leading-6">{verdict}</p>
            <p className="mt-1 text-[14px] leading-6 text-[hsl(var(--muted))]">
              Early range for {shown.cat}: {low}–{high}. Rank about {shown.rank.toLocaleString("en-IN")} if as many people sit the exam as last time (about {exam.appeared.toLocaleString("en-IN")}, our figure).
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
