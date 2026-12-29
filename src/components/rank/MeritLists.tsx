"use client";

import { useEffect, useState } from "react";
import { RankPredictor, type RankPredictorExam } from "@/components/rank/RankPredictor";
import { listParam } from "@/config/rank-predictor";

export interface MeritListOption {
  key: string;
  /** Button text, e.g. "Jammu" */
  label: string;
  /** e.g. "934 posts · OM 67" */
  sub: string;
  exam: RankPredictorExam;
  /** Server-rendered cut-off card and table for this list. */
  cutoffs: React.ReactNode;
}

/**
 * One rank form for an exam with several merit lists: the list must be picked
 * first (nothing preselected), then the usual predictor for that list. Below
 * it, the expected cut-offs with a switch between lists. Every list's cut-offs
 * are in the HTML (hidden, not removed) so search engines still read them.
 */
export function MeritLists({ storeKey, options, initial }: { storeKey: string; options: MeritListOption[]; initial?: string }) {
  const [chosen, setChosen] = useState<string | null>(initial ?? null);
  const [view, setView] = useState(initial ?? options[0]?.key ?? "");
  // The list this phone saved a score in. One score per phone per exam, so the
  // choice locks once a rank is calculated; the cut-off switch below stays free.
  const [savedIn, setSavedIn] = useState<string | null>(null);
  // "division" for Jammu division / Kashmir division; never "Jammu or Kashmir", which reads as the whole UT.
  const noun = options.every((o) => o.label.endsWith("division")) ? "division" : "merit list";
  const memory = `jka:list:${storeKey}`;

  // Come back to the list this phone picked (or saved a score in) before.
  useEffect(() => {
    if (initial) return; // a page for one division opens on that division
    try {
      // A link for one list (?list=kashmir, from the old per-list pages) opens on it.
      const asked = new URLSearchParams(window.location.search).get("list");
      const fromLink = asked ? options.find((o) => listParam(o.key) === asked.toLowerCase())?.key : undefined;
      if (fromLink) {
        setChosen(fromLink);
        setView(fromLink);
        return;
      }
      const scored = options.find((o) => window.localStorage.getItem(`jka:rank:${o.exam.examKey}`))?.key ?? null;
      if (scored) {
        setSavedIn(scored);
        setChosen(scored);
        setView(scored);
        return;
      }
      const keep = window.localStorage.getItem(memory);
      const saved = keep;
      if (saved && options.some((o) => o.key === saved)) {
        setChosen(saved);
        setView(saved);
      }
    } catch {}
  }, [memory, options, initial]);

  // Lock as soon as a rank is calculated on this page.
  useEffect(() => {
    const onSaved = (e: Event) => {
      const key = options.find((o) => o.exam.examKey === (e as CustomEvent<string>).detail)?.key;
      if (key) setSavedIn((prev) => prev ?? key);
    };
    window.addEventListener("jka:rank-saved", onSaved);
    return () => window.removeEventListener("jka:rank-saved", onSaved);
  }, [options]);

  const choose = (key: string) => {
    if (savedIn && key !== savedIn) return;
    setChosen(key);
    setView(key);
    try {
      window.localStorage.setItem(memory, key);
    } catch {}
  };

  const picked = options.find((o) => o.key === chosen);

  return (
    <>
      <section className="mt-6" aria-labelledby="predict-title">
        <h2 id="predict-title" className="text-[21px]">
          Predict your rank
        </h2>
        {savedIn ? (
          <div className="mb-3" />
        ) : (
          <p className="mb-3 mt-0.5 text-[13px] text-[hsl(var(--muted))]">{`Pick your ${noun} first. Each ${noun} has its own posts and cut-off.`}</p>
        )}
        <div role="radiogroup" aria-label={`Your ${noun}`} className="grid grid-cols-2 gap-2">
          {options.map((o) => {
            const on = o.key === chosen;
            const locked = !!savedIn && o.key !== savedIn;
            return (
              <button
                key={o.key}
                type="button"
                role="radio"
                aria-checked={on}
                disabled={locked}
                onClick={() => choose(o.key)}
                className={`min-h-[56px] rounded-xl border px-3 py-2 text-left transition-colors ${
                  on ? "border-[hsl(var(--accent))] bg-[hsl(var(--accent)/0.1)] ring-1 ring-[hsl(var(--accent))]" : "border-[hsl(var(--line))] bg-[hsl(var(--panel))]"
                } ${locked ? "cursor-not-allowed opacity-45" : ""}`}
              >
                <span className="block text-[15px] font-semibold">{on ? "✓ " : ""}{o.label}</span>
                <span className="block text-[12.5px] text-[hsl(var(--muted))]">{o.sub}</span>
              </button>
            );
          })}
        </div>
        {picked ? (
          <div className="mt-5">
            <RankPredictor key={picked.key} exam={picked.exam} />
          </div>
        ) : (
          <p className="mt-3 text-[14px] text-[hsl(var(--muted))]">{`Choose your ${noun} to enter your score.`}</p>
        )}
      </section>

      <section className="mt-9" aria-labelledby="cutoffs-title">
        <h2 id="cutoffs-title" className="text-[21px]">
          Expected cut-offs
        </h2>
        <div role="tablist" aria-label="Merit list" className="mb-3 mt-2 inline-flex rounded-full border border-[hsl(var(--line))] p-1">
          {options.map((o) => {
            const on = o.key === view;
            return (
              <button
                key={o.key}
                type="button"
                role="tab"
                id={`tab-${o.key}`}
                aria-selected={on}
                aria-controls={`panel-${o.key}`}
                onClick={() => setView(o.key)}
                className={`min-h-[40px] rounded-full px-4 text-[14px] font-medium ${on ? "bg-[hsl(var(--foreground))] text-[hsl(var(--background))]" : "text-[hsl(var(--muted))]"}`}
              >
                {o.label}
              </button>
            );
          })}
        </div>
        {options.map((o) => (
          <div key={o.key} role="tabpanel" id={`panel-${o.key}`} aria-labelledby={`tab-${o.key}`} hidden={o.key !== view}>
            {o.cutoffs}
          </div>
        ))}
      </section>
    </>
  );
}
