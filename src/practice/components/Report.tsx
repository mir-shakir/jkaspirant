"use client";

import Link from "@/components/Link";
import { useEffect, useMemo, useState } from "react";
import { OptionContent, QuestionBody } from "./QuestionText";
import { clock, elapsed, type Run } from "../run";
import { LETTERS, accepted, type Paper, paperName } from "../types";
import { type CalledMarks, type CutoffList, fmtMarks, scorePaper } from "../score";
import { advice, readHistory, strongAndWeak, topicStats, type PastAttempt } from "../report";

/** Right, wrong and blank as one thin bar. */
function Bar({ right, wrong, blank }: { right: number; wrong: number; blank: number }) {
  const all = right + wrong + blank || 1;
  return (
    <span className="mt-1.5 flex h-1.5 w-full max-w-[220px] overflow-hidden rounded-full bg-[hsl(var(--line))]" role="img" aria-label={`${right} right, ${wrong} wrong, ${blank} blank`}>
      <span className="bg-emerald-600" style={{ width: `${(right / all) * 100}%` }} />
      <span className="bg-red-500" style={{ width: `${(wrong / all) * 100}%` }} />
    </span>
  );
}

/** A short pause between submitting and the report, naming what is being worked out. */
export function Analysing({ questions, cutoffs, onDone }: { questions: number; cutoffs: boolean; onDone: () => void }) {
  const steps = [`Checking your ${questions} answers`, "Finding strong and weak areas", cutoffs ? "Comparing with past cut-offs" : "Adding up each section", "Writing your report"];
  const [step, setStep] = useState(0);
  const last = step >= steps.length;
  useEffect(() => {
    const quick = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => (last ? onDone() : setStep((n) => n + 1)), quick ? 150 : last ? 350 : 700);
    return () => clearTimeout(t);
  }, [step, last, onDone]);
  return (
    <div className="page-shell flex min-h-[70vh] max-w-xl flex-col justify-center py-10" role="status" aria-live="polite">
      <h1 className="text-[28px] leading-tight">Preparing your report</h1>
      <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-[hsl(var(--line))]">
        <div className="h-full rounded-full bg-[hsl(var(--accent-strong))] transition-[width] duration-700 ease-out" style={{ width: `${Math.min(100, ((step + 0.6) / steps.length) * 100)}%` }} />
      </div>
      <ul className="mt-6 space-y-3">
        {steps.map((t, k) => (
          <li key={t} className={`flex items-center gap-3 text-[16px] transition-opacity duration-300 ${k <= step ? "opacity-100" : "opacity-30"}`}>
            <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[13px] ${k < step ? "bg-emerald-600 text-white" : "border"} ${k === step ? "animate-pulse border-[hsl(var(--accent-strong))]" : ""}`} aria-hidden>
              {k < step ? "✓" : ""}
            </span>
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Another paper for the same exam. */
export type MorePaper = { slug: string; title: string; sub: string };

export function Report({ paper, run, lists, called, more, onRestart }: { paper: Paper; run: Run; lists: CutoffList[]; called: CalledMarks | null; more: MorePaper[]; onRestart: () => void }) {
  const s = useMemo(() => scorePaper(paper, run.answers), [paper, run.answers]);
  const [list, setList] = useState(0);
  const [filter, setFilter] = useState<"wrong" | "skipped" | "all">("wrong");
  const [topic, setTopic] = useState<string | null>(null);
  const took = Math.min(elapsed(run, run.submittedAt ?? run.startedAt), paper.durationMin * 60_000);
  const stats = useMemo(() => topicStats(paper, run.answers), [paper, run.answers]);
  const { strong, weak } = useMemo(() => strongAndWeak(stats), [stats]);
  const tips = useMemo(() => advice({ paper, s, stats, lists, tookMs: took, timeUp: run.finishedBy === "time_up" }), [paper, s, stats, lists, took, run.finishedBy]);
  const [before, setBefore] = useState<PastAttempt | null>(null);
  useEffect(() => {
    setBefore(readHistory(paper.slug).filter((x) => x.at < (run.submittedAt ?? 0)).at(-1) ?? null);
  }, [paper.slug, run.submittedAt]);
  const openTopic = (t: string) => {
    setTopic(t);
    setFilter("all");
    document.getElementById("review")?.scrollIntoView({ behavior: "smooth" });
  };
  const cl = lists[list];
  const shown = paper.questions.filter((q) => {
    if (topic && q.topic !== topic) return false;
    const a = run.answers[q.n];
    const ok = accepted(q);
    if (filter === "wrong") return a !== undefined && ok.length > 0 && !ok.includes(a);
    if (filter === "skipped") return a === undefined && ok.length > 0;
    return true;
  });

  return (
    <div className="page-shell max-w-xl py-6 sm:py-10">
      <p className="text-[13px] text-[hsl(var(--muted))]">
        {paperName(paper)} · your report
      </p>
      <p className="mt-1 font-mono-num text-[44px] font-semibold leading-none">
        {fmtMarks(s.total)}
        <span className="text-[20px] text-[hsl(var(--muted))]"> / {s.max}</span>
      </p>
      <p className="mt-2 text-[14.5px] text-[hsl(var(--muted))]">
        {s.correct} right · {s.wrong} wrong (−{fmtMarks(s.wrong * paper.negative)}) · {s.skipped} blank · {clock(took).replace(/^0:/, "")} taken
      </p>
      {before && s.correct + s.wrong > 0 && (
        <p className="mt-1 text-[14.5px]">
          Last time: {fmtMarks(before.total)}.{" "}
          {s.total !== before.total && (
            <strong className={s.total > before.total ? "text-emerald-700 dark:text-emerald-400" : ""}>
              {s.total > before.total ? `Up ${fmtMarks(s.total - before.total)} marks` : `Down ${fmtMarks(before.total - s.total)} marks`}
            </strong>
          )}
        </p>
      )}

      {tips.length > 0 && (
        <section className="mt-6 rounded-3xl bg-[hsl(var(--focus))] p-5 text-[hsl(var(--focus-fg))]" aria-labelledby="next-steps">
          <h2 id="next-steps" className="text-[21px]">
            What to work on
          </h2>
          <ol className="mt-3 space-y-3.5">
            {tips.map((t, k) => (
              <li key={t.title} className="flex gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--focus-fg)/0.15)] font-mono-num text-[12.5px] font-semibold">{k + 1}</span>
                <span>
                  <span className="block text-[15px] font-semibold leading-6">{t.title}</span>
                  <span className="block text-[14px] leading-6 opacity-85">{t.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {s.correct + s.wrong > 0 && (weak.length > 0 || strong.length > 0) && (
        <section className="mt-8" aria-labelledby="topics">
          <h2 id="topics" className="text-[21px]">
            Strong and weak topics
          </h2>
          <p className="mt-1 text-[14px] text-[hsl(var(--muted))]">Tap a topic to see its questions.</p>
          {(
            [
              ["Work on these", weak],
              ["You're good at these", strong],
            ] as const
          ).map(([title, list]) =>
            list.length ? (
              <div key={title} className="mt-3">
                <h3 className="mb-1.5 text-[14px] font-semibold">{title}</h3>
                <div className="group-list">
                  {list.map((t) => (
                    <button key={t.topic} type="button" className="row w-full text-left" onClick={() => openTopic(t.topic)}>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-medium leading-snug">{t.topic}</span>
                        <Bar right={t.right} wrong={t.wrong} blank={t.blank} />
                      </span>
                      <span className="shrink-0 font-mono-num text-[13px] font-semibold">
                        {t.right}/{t.of}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null,
          )}
        </section>
      )}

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

      {!cl && called && called.rows.length > 0 && s.correct + s.wrong > 0 && (
        <section className="mt-8" aria-labelledby="vs-called">
          <h2 id="vs-called" className="text-[21px]">
            Against the marks called last time
          </h2>
          <div className="surface-card mt-3 overflow-hidden">
            <table className="w-full text-[14px]">
              <thead>
                <tr className="border-b text-left text-[12px] text-[hsl(var(--muted))]">
                  <th className="px-3 py-2 font-medium">Category</th>
                  <th className="px-3 py-2 text-right font-medium">Lowest called</th>
                  <th className="px-3 py-2 text-right font-medium">You</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {called.rows.map((r) => {
                  const gap = s.total - r.lowest;
                  return (
                    <tr key={r.category}>
                      <td className="px-3 py-2 font-medium">{r.category === "OM" ? "OM (open merit)" : r.category}</td>
                      <td className="px-3 py-2 text-right font-mono-num">{fmtMarks(r.lowest)}</td>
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
            Lowest marks JKSSB called for document verification in this exam, about three people for each post. The final cut-off will be higher.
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
                  <td className="px-3 py-2">
                    {x.name}
                    <Bar right={x.correct} wrong={x.wrong} blank={x.skipped} />
                  </td>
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
        <h2 id="review" className="scroll-mt-20 text-[21px]">
          Go through your answers
        </h2>
        {topic && (
          <button type="button" className="chip mt-3" aria-pressed onClick={() => setTopic(null)}>
            {topic} ✕
          </button>
        )}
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
                {q.source && <p className="mt-1 pl-7 text-[12.5px] text-[hsl(var(--muted))]">{q.source}</p>}
                {q.note && <p className="mt-1 pl-7 text-[13px] text-[hsl(var(--muted))]">{q.note}</p>}
              </li>
            );
          })}
          {shown.length === 0 && <li className="text-[14.5px] text-[hsl(var(--muted))]">Nothing here.</li>}
        </ol>
      </section>

      {more.length > 0 && (
        <section className="mt-9" aria-labelledby="next-paper">
          <h2 id="next-paper" className="text-[21px]">
            Try the next paper
          </h2>
          <div className="group-list mt-3">
            {more.map((m) => (
              <Link key={m.slug} href={`/practice/${m.slug}/attempt`} className="row" data-event="practice_next_paper" data-event-label={m.slug}>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-medium leading-snug">{m.title}</span>
                  <span className="mt-0.5 block text-[13px] text-[hsl(var(--muted))]">{m.sub}</span>
                </span>
                <span aria-hidden className="text-[hsl(var(--muted))]">›</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <Link href="/daily-quiz" className="btn-secondary mt-8 w-full" data-event="quiz_card_click" data-event-label="report">
        Try today&apos;s 10-question quiz
      </Link>
      <button type="button" className="btn-secondary mt-3 w-full" onClick={onRestart}>
        Take the test again
      </button>
      <Link href={`/practice/${paper.slug}`} className="btn-secondary mt-3 w-full">
        Back to the paper
      </Link>
    </div>
  );
}
