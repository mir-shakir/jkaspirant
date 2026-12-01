"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { track } from "@/lib/analytics";
import { OptionContent, QuestionBody } from "./QuestionText";
import { LETTERS, accepted, fmtDuration, type Paper } from "../types";
import { type Answers, type CutoffList, fmtMarks, scorePaper } from "../score";

// A timed attempt of one paper. Everything stays on this phone (localStorage):
// an attempt in progress survives a reload, and the last result stays until
// the person starts again. Nothing is sent anywhere.

type Run = { startedAt: number; answers: Answers; review: number[]; submittedAt?: number };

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

const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
};

export function Attempt({ paper, lists }: { paper: Paper; lists: CutoffList[] }) {
  const [run, setRun] = useState<Run | null>(null);
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [i, setI] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const limit = paper.durationMin * 60_000;

  useEffect(() => {
    setRun(load(paper.slug));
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
      update({ ...r, submittedAt: at });
      setConfirming(false);
      // How the test went, for Analytics: no score and nothing about the person.
      track("practice_submitted", {
        paper: paper.slug,
        finished_by: finishedBy,
        answered: Object.keys(r.answers).length,
        total_questions: paper.questions.length,
        minutes_taken: Math.round((at - r.startedAt) / 60_000),
      });
      window.scrollTo({ top: 0 });
    },
    [paper.slug, paper.questions.length, update],
  );

  // Tick while running; hand the paper in when time is up (also on a return visit).
  useEffect(() => {
    if (!run || run.submittedAt) return;
    const end = run.startedAt + limit;
    if (Date.now() >= end) {
      submit(run, end, "time_up");
      return;
    }
    const t = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n >= end) submit(run, end, "time_up");
    }, 1000);
    return () => clearInterval(t);
  }, [run, limit, submit]);

  if (!ready) return <div className="page-shell max-w-xl py-10" />;

  if (!run) {
    return (
      <div className="page-shell max-w-xl py-6 sm:py-10">
        <h1 className="text-[28px] leading-tight">{paper.searchName} {paper.year}: timed test</h1>
        <ul className="mt-4 space-y-2 text-[15px] leading-6">
          <li>{paper.questions.length} questions, {fmtDuration(paper.durationMin)}. The timer keeps running if you leave the page.</li>
          <li>+{paper.marksPerCorrect} for a right answer, −{paper.negative} for a wrong one, 0 if you leave it blank.</li>
          <li>Your answers stay on this phone. At the end you see your score{lists.length ? `, each section, and where it stands against the ${paper.year} cut-offs` : " and each section"}.</li>
        </ul>
        <button
          type="button"
          className="btn-primary mt-6 w-full"
          onClick={() => {
            update({ startedAt: Date.now(), answers: {}, review: [] });
            setI(0);
            setNow(Date.now());
            track("practice_started", { paper: paper.slug });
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

  if (run.submittedAt) return <Result paper={paper} run={run} lists={lists} onRestart={() => update(null)} />;

  const q = paper.questions[i];
  const answered = Object.keys(run.answers).length;
  const left = run.startedAt + limit - now;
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
        <button type="button" className="btn-secondary h-11 px-4" onClick={() => setConfirming(true)}>
          Submit
        </button>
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

function Result({ paper, run, lists, onRestart }: { paper: Paper; run: Run; lists: CutoffList[]; onRestart: () => void }) {
  const s = useMemo(() => scorePaper(paper, run.answers), [paper, run.answers]);
  const [list, setList] = useState(0);
  const [filter, setFilter] = useState<"wrong" | "skipped" | "all">("wrong");
  const took = Math.min((run.submittedAt ?? run.startedAt) - run.startedAt, paper.durationMin * 60_000);
  const cl = lists[list];
  const shown = paper.questions.filter((q) => {
    const a = run.answers[q.n];
    const ok = accepted(q);
    if (filter === "wrong") return a !== undefined && ok.length > 0 && !ok.includes(a);
    if (filter === "skipped") return a === undefined && ok.length > 0;
    return true;
  });

  return (
    <div className="page-shell max-w-xl py-6 sm:py-10">
      <p className="text-[13px] text-[hsl(var(--muted))]">
        {paper.searchName} {paper.year} · your score
      </p>
      <p className="mt-1 font-mono-num text-[44px] font-semibold leading-none">
        {fmtMarks(s.total)}
        <span className="text-[20px] text-[hsl(var(--muted))]"> / {s.max}</span>
      </p>
      <p className="mt-2 text-[14.5px] text-[hsl(var(--muted))]">
        {s.correct} right · {s.wrong} wrong (−{fmtMarks(s.wrong * paper.negative)}) · {s.skipped} blank · {clock(took).replace(/^0:/, "")} taken
      </p>

      {cl && (
        <section className="mt-8" aria-labelledby="vs-cutoff">
          <h2 id="vs-cutoff" className="text-[21px]">
            Against the {paper.year} cut-offs
          </h2>
          {lists.length > 1 && (
            <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4">
              {lists.map((l, k) => (
                <button key={l.label} type="button" className="chip" aria-pressed={k === list} onClick={() => setList(k)}>
                  {l.label}
                </button>
              ))}
            </div>
          )}
          <div className="surface-card mt-3 overflow-hidden">
            <table className="w-full text-[14px]">
              <thead>
                <tr className="border-b text-left text-[12px] text-[hsl(var(--muted))]">
                  <th className="px-3 py-2 font-medium">Category</th>
                  <th className="px-3 py-2 text-right font-medium">Cut-off</th>
                  <th className="px-3 py-2 text-right font-medium">You</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {cl.rows.map((r) => {
                  const gap = s.total - r.cutoff;
                  return (
                    <tr key={r.category}>
                      <td className="px-3 py-2 font-medium">{r.category === "OM" ? "OM (open merit)" : r.category}</td>
                      <td className="px-3 py-2 text-right font-mono-num">{fmtMarks(r.cutoff)}</td>
                      <td className={`px-3 py-2 text-right font-mono-num font-semibold ${gap >= 0 ? "text-emerald-700 dark:text-emerald-400" : "text-[hsl(var(--muted))]"}`}>
                        {gap >= 0 ? `+${fmtMarks(gap)}` : `−${fmtMarks(-gap)}`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[12.5px] leading-5 text-[hsl(var(--muted))]">
            Lowest marks selected in each category ({cl.source}).{cl.note ? ` ${cl.note}` : ""} This year&apos;s cut-off will differ with the number of posts.
          </p>
        </section>
      )}

      <section className="mt-8" aria-labelledby="by-section">
        <h2 id="by-section" className="text-[21px]">
          By section
        </h2>
        <div className="surface-card mt-3 overflow-hidden">
          <table className="w-full text-[14px]">
            <thead>
              <tr className="border-b text-left text-[12px] text-[hsl(var(--muted))]">
                <th className="px-3 py-2 font-medium">Section</th>
                <th className="px-3 py-2 text-right font-medium">Right</th>
                <th className="px-3 py-2 text-right font-medium">Wrong</th>
                <th className="px-3 py-2 text-right font-medium">Marks</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {s.sections.map((x) => (
                <tr key={x.name}>
                  <td className="px-3 py-2">{x.name}</td>
                  <td className="px-3 py-2 text-right font-mono-num">{x.correct}</td>
                  <td className="px-3 py-2 text-right font-mono-num">{x.wrong}</td>
                  <td className="px-3 py-2 text-right font-mono-num font-semibold">
                    {fmtMarks(x.marks)}/{x.of}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-8" aria-labelledby="review">
        <h2 id="review" className="text-[21px]">
          Go through your answers
        </h2>
        <div className="mt-3 flex gap-2">
          {(
            [
              ["wrong", `Wrong · ${s.wrong}`],
              ["skipped", `Blank · ${s.skipped}`],
              ["all", "All"],
            ] as const
          ).map(([k, label]) => (
            <button key={k} type="button" className="chip" aria-pressed={filter === k} onClick={() => setFilter(k)}>
              {label}
            </button>
          ))}
        </div>
        <ol className="mt-3 space-y-3">
          {shown.map((q) => {
            const a = run.answers[q.n];
            return (
              <li key={q.n} className="surface-card p-4">
                <div className="flex gap-2 text-[15px] leading-6">
                  <span className="shrink-0 font-mono-num font-semibold text-[hsl(var(--muted))]">{q.n}.</span>
                  <QuestionBody q={q} />
                </div>
                <ul className="mt-2 space-y-1 pl-7 text-[14.5px] leading-6">
                  {q.options.map((_, k) => {
                    const right = accepted(q).includes(k);
                    return (
                      <li
                        key={k}
                        className={right ? "font-semibold text-emerald-700 dark:text-emerald-400" : k === a ? "text-red-600 line-through dark:text-red-400" : "text-[hsl(var(--muted))]"}
                      >
                        {LETTERS[k]}) <OptionContent q={q} k={k} />
                        {right ? " ✓" : ""}
                        {k === a ? " (yours)" : ""}
                      </li>
                    );
                  })}
                </ul>
                {q.note && <p className="mt-1 pl-7 text-[13px] text-[hsl(var(--muted))]">{q.note}</p>}
              </li>
            );
          })}
          {shown.length === 0 && <li className="text-[14.5px] text-[hsl(var(--muted))]">Nothing here.</li>}
        </ol>
      </section>

      <button type="button" className="btn-secondary mt-8 w-full" onClick={onRestart}>
        Take the test again
      </button>
      <Link href={`/practice/${paper.slug}`} className="btn-secondary mt-3 w-full">
        Back to the paper
      </Link>
    </div>
  );
}
