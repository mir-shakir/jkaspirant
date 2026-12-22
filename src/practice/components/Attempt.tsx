"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { track } from "@/lib/analytics";
import { OptionContent, QuestionBody } from "./QuestionText";
import { LETTERS, fmtDuration, type Paper } from "../types";
import { type Answers, type CutoffList, scorePaper } from "../score";
import { addToHistory } from "../report";
import { Analysing, Report, type MorePaper } from "./Report";

// A timed attempt of one paper. Everything stays on this phone (localStorage):
// an attempt in progress survives a reload, and the last result stays until
// the person starts again. Nothing is sent anywhere.

export type Run = {
  startedAt: number;
  answers: Answers;
  review: number[];
  submittedAt?: number;
  /** "exam" (or missing): the clock runs from start to end, whatever happens. "practice": it can be paused. */
  mode?: "exam" | "practice";
  /** Practice mode: time used before the current stretch. */
  usedMs?: number;
  /** Practice mode: start of the current stretch; null while paused. */
  since?: number | null;
  /** Practice mode: last moment the page was seen running, in case the phone kills it. */
  seen?: number;
  finishedBy?: "submit" | "time_up";
};

/** Time used so far, or in all once submitted. */
export function elapsed(run: Run, now: number) {
  if (run.mode !== "practice") return (run.submittedAt ?? now) - run.startedAt;
  return (run.usedMs ?? 0) + (run.since ? Math.max(0, (run.submittedAt ?? now) - run.since) : 0);
}

const pause = (run: Run, at: number): Run => ({ ...run, usedMs: elapsed(run, at), since: null });

const storeKey = (slug: string) => `practice:v1:${slug}`;

function load(slug: string): Run | null {
  try {
    const raw = localStorage.getItem(storeKey(slug));
    return raw ? (JSON.parse(raw) as Run) : null;
  } catch {
    return null;
  }
}

function save(slug: string, run: Run | null) {
  try {
    if (run) localStorage.setItem(storeKey(slug), JSON.stringify(run));
    else localStorage.removeItem(storeKey(slug));
  } catch {
    /* private mode: the attempt still works, it just won't survive a reload */
  }
}

export const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
};

export function Attempt({ paper, lists, more }: { paper: Paper; lists: CutoffList[]; more: MorePaper[] }) {
  const [run, setRun] = useState<Run | null>(null);
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [i, setI] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [mode, setMode] = useState<"practice" | "exam">("practice");
  const [analysing, setAnalysing] = useState(false);
  const limit = paper.durationMin * 60_000;

  useEffect(() => {
    let saved = load(paper.slug);
    // A paused-mode test the phone closed mid-way: count only the time the page was open.
    if (saved?.mode === "practice" && saved.since && !saved.submittedAt) saved = pause(saved, Math.max(saved.since, saved.seen ?? saved.since));
    setRun(saved);
    setReady(true);
  }, [paper.slug]);

  const update = useCallback(
    (next: Run | null) => {
      setRun(next);
      save(paper.slug, next);
    },
    [paper.slug],
  );

  const submit = useCallback(
    (r: Run, at: number, finishedBy: "submit" | "time_up") => {
      const used = elapsed(r, at);
      const done: Run = { ...(r.mode === "practice" ? pause(r, at) : r), submittedAt: at, finishedBy };
      update(done);
      const score = scorePaper(paper, r.answers);
      if (score.correct + score.wrong > 0) addToHistory(paper.slug, { at, total: score.total, max: score.max });
      setAnalysing(true);
      setConfirming(false);
      // How the test went, for Analytics: no score and nothing about the person.
      track("practice_submitted", {
        paper: paper.slug,
        finished_by: finishedBy,
        answered: Object.keys(r.answers).length,
        total_questions: paper.questions.length,
        minutes_taken: Math.round(used / 60_000),
        mode: r.mode ?? "exam",
      });
      window.scrollTo({ top: 0 });
    },
    [paper, update],
  );

  // Tick while running; hand the paper in when time is up (also on a return visit).
  useEffect(() => {
    if (!run || run.submittedAt) return;
    if (run.mode === "practice" && !run.since) return; // paused
    const end = Date.now() + limit - elapsed(run, Date.now());
    if (Date.now() >= end) {
      submit(run, end, "time_up");
      return;
    }
    const t = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n >= end) submit(run, end, "time_up");
      else if (run.mode === "practice" && Math.round(n / 1000) % 5 === 0) save(paper.slug, { ...run, seen: n });
    }, 1000);
    return () => clearInterval(t);
  }, [run, limit, submit, paper.slug]);

  // Practice mode pauses by itself when the page is left (another app, a call, screen off).
  useEffect(() => {
    if (!run || run.submittedAt || run.mode !== "practice" || !run.since) return;
    const onHide = () => {
      if (document.visibilityState === "hidden") update(pause(run, Date.now()));
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [run, update]);

  if (!ready) return <div className="page-shell max-w-xl py-10" />;

  if (!run) {
    return (
      <div className="page-shell max-w-xl py-6 sm:py-10">
        <h1 className="text-[28px] leading-tight">{paper.searchName} {paper.year}: timed test</h1>
        <ul className="mt-4 space-y-2 text-[15px] leading-6">
          <li>{paper.questions.length} questions, {fmtDuration(paper.durationMin)}.</li>
          <li>+{paper.marksPerCorrect} for a right answer, −{paper.negative} for a wrong one, 0 if you leave it blank.</li>
          <li>At the end you get a detailed report: strong and weak areas, marks lost to wrong answers{lists.length ? `, how you compare with the ${paper.year} cut-offs` : ""} and what to work on next.</li>
        </ul>
        <fieldset className="mt-5">
          <legend className="text-[15px] font-medium">How do you want to take it?</legend>
          <div className="mt-2 grid gap-2">
            {(
              [
                ["practice", "Practice mode", "Pause any time and continue later on this phone. Leaving the page pauses it."],
                ["exam", "Exam mode", `${fmtDuration(paper.durationMin)} in one go, like the real exam. The clock never stops.`],
              ] as const
            ).map(([k, title, sub]) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={mode === k}
                onClick={() => setMode(k)}
                className={`min-h-[60px] rounded-xl border px-4 py-3 text-left transition-colors ${mode === k ? "border-[hsl(var(--accent))] bg-[hsl(var(--accent)/0.1)] ring-1 ring-[hsl(var(--accent))]" : "bg-[hsl(var(--panel))]"}`}
              >
                <span className="block text-[15px] font-semibold">{mode === k ? "✓ " : ""}{title}</span>
                <span className="mt-0.5 block text-[13px] leading-5 text-[hsl(var(--muted))]">{sub}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <button
          type="button"
          className="btn-primary mt-6 w-full"
          onClick={() => {
            const at = Date.now();
            update({ startedAt: at, answers: {}, review: [], mode, ...(mode === "practice" ? { usedMs: 0, since: at } : {}) });
            setI(0);
            setNow(Date.now());
            track("practice_started", { paper: paper.slug, mode });
          }}
        >
          Start now
        </button>
        <Link href={`/practice/${paper.slug}`} className="btn-secondary mt-3 w-full">
          Read the paper with answers instead
        </Link>
      </div>
    );
  }

  if (run.submittedAt && analysing) return <Analysing questions={paper.questions.length} cutoffs={lists.length > 0} onDone={() => setAnalysing(false)} />;
  if (run.submittedAt) return <Report paper={paper} run={run} lists={lists} more={more} onRestart={() => update(null)} />;

  if (run.mode === "practice" && !run.since) {
    const done = Object.keys(run.answers).length;
    return (
      <div className="page-shell max-w-xl py-6 sm:py-10">
        <p className="text-[13px] text-[hsl(var(--muted))]">
          {paper.searchName} {paper.year}
        </p>
        <h1 className="mt-1 text-[28px] leading-tight">Test paused</h1>
        <p className="mt-3 text-[15px] leading-6">
          <span className="font-mono-num text-[22px] font-semibold">{clock(limit - elapsed(run, now))}</span> left · {done} of {paper.questions.length} answered
        </p>
        <p className="mt-2 text-[14px] leading-6 text-[hsl(var(--muted))]">It&apos;s saved on this phone. Come back to this page whenever you&apos;re ready.</p>
        <button
          type="button"
          className="btn-primary mt-6 w-full"
          onClick={() => {
            const at = Date.now();
            setNow(at);
            update({ ...run, since: at, seen: at });
          }}
        >
          Continue the test
        </button>
        <button type="button" className="btn-secondary mt-3 w-full" onClick={() => submit(run, Date.now(), "submit")}>
          Finish now and see the report
        </button>
      </div>
    );
  }

  const q = paper.questions[i];
  const answered = Object.keys(run.answers).length;
  const left = limit - elapsed(run, now);
  const choose = (k: number) => {
    const answers = { ...run.answers };
    if (answers[q.n] === k) delete answers[q.n];
    else answers[q.n] = k;
    update({ ...run, answers });
  };
  const toggleReview = () =>
    update({ ...run, review: run.review.includes(q.n) ? run.review.filter((n) => n !== q.n) : [...run.review, q.n] });

  return (
    <div className="page-shell max-w-xl pb-10">
      <div className="sticky top-14 z-40 -mx-4 flex items-center justify-between gap-3 border-b bg-[hsl(var(--background)/0.95)] px-4 py-2 backdrop-blur-md">
        <div>
          <p className={`font-mono-num text-[20px] font-semibold leading-tight ${left < 5 * 60_000 ? "text-red-600 dark:text-red-400" : ""}`} aria-label="Time left">
            {clock(left)}
          </p>
          <p className="text-[12.5px] text-[hsl(var(--muted))]">
            {answered} of {paper.questions.length} answered
          </p>
        </div>
        <div className="flex gap-2">
          {run.mode === "practice" && (
            <button
              type="button"
              className="btn-secondary h-11 px-4"
              onClick={() => {
                update(pause(run, Date.now()));
                track("practice_paused", { paper: paper.slug });
                window.scrollTo({ top: 0 });
              }}
            >
              Pause
            </button>
          )}
          <button type="button" className="btn-secondary h-11 px-4" onClick={() => setConfirming(true)}>
            Submit
          </button>
        </div>
      </div>

      {confirming && (
        <div className="surface-card mt-4 p-4" role="alertdialog" aria-label="Submit the test?">
          <p className="text-[15px] font-medium">Submit the test?</p>
          <p className="mt-1 text-[14px] text-[hsl(var(--muted))]">
            {paper.questions.length - answered > 0 ? `${paper.questions.length - answered} questions are still blank. ` : ""}You can&apos;t change answers after this.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" className="btn-secondary" onClick={() => setConfirming(false)}>
              Keep going
            </button>
            <button type="button" className="btn-primary" onClick={() => submit(run, Date.now(), "submit")}>
              Submit
            </button>
          </div>
        </div>
      )}

      <div className="mt-4">
        <p className="text-[13px] text-[hsl(var(--muted))]">
          Question {q.n} of {paper.questions.length} · {q.section}
        </p>
        <div className="mt-2">
          <QuestionBody q={q} className="text-[16px] leading-7" />
        </div>
        <div className="mt-4 space-y-2" role="radiogroup" aria-label={`Options for question ${q.n}`}>
          {q.options.map((_, k) => {
            const on = run.answers[q.n] === k;
            return (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => choose(k)}
                className={`flex min-h-[52px] w-full items-center gap-3 rounded-xl border px-4 py-2.5 text-left text-[15px] leading-6 transition ${
                  on ? "border-[hsl(var(--accent-strong))] bg-[hsl(var(--accent)/0.12)]" : "bg-[hsl(var(--panel))] hover:border-[hsl(var(--foreground)/0.35)]"
                }`}
              >
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono-num text-[13px] font-semibold ${on ? "border-transparent bg-[hsl(var(--accent-strong))] text-white" : ""}`}>
                  {LETTERS[k]}
                </span>
                <span>
                  <OptionContent q={q} k={k} />
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-[12.5px] text-[hsl(var(--muted))]">Tap a chosen option again to leave the question blank.</p>
        <button type="button" className="chip mt-3" aria-pressed={run.review.includes(q.n)} onClick={toggleReview}>
          {run.review.includes(q.n) ? "Marked to review" : "Mark to review"}
        </button>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2">
        <button type="button" className="btn-secondary" disabled={i === 0} onClick={() => setI(i - 1)}>
          Previous
        </button>
        {i < paper.questions.length - 1 ? (
          <button type="button" className="btn-primary" onClick={() => setI(i + 1)}>
            Next
          </button>
        ) : (
          <button type="button" className="btn-primary" onClick={() => setConfirming(true)}>
            Finish
          </button>
        )}
      </div>

      <details className="surface-card mt-6 p-4" open>
        <summary className="cursor-pointer text-[15px] font-medium">All questions</summary>
        <p className="mt-1 text-[12.5px] text-[hsl(var(--muted))]">Filled: answered · ring: marked to review</p>
        <div className="mt-3 grid grid-cols-8 gap-1.5 sm:grid-cols-10">
          {paper.questions.map((x, k) => {
            const done = run.answers[x.n] !== undefined;
            const rev = run.review.includes(x.n);
            return (
              <button
                key={x.n}
                type="button"
                onClick={() => setI(k)}
                aria-label={`Question ${x.n}${done ? ", answered" : ""}${rev ? ", marked to review" : ""}`}
                aria-current={k === i ? "true" : undefined}
                className={`h-10 rounded-lg font-mono-num text-[13px] ${done ? "bg-[hsl(var(--accent-strong))] text-white" : "border bg-[hsl(var(--panel))]"} ${
                  rev ? "ring-2 ring-amber-500" : ""
                } ${k === i ? "outline outline-2 outline-offset-1 outline-[hsl(var(--foreground))]" : ""}`}
              >
                {x.n}
              </button>
            );
          })}
        </div>
      </details>
    </div>
  );
}
