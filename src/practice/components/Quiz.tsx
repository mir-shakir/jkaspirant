"use client";

import Link from "@/components/Link";
import { useEffect, useMemo, useRef, useState } from "react";
import { TelegramNudge } from "@/components/TelegramNudge";
import { track } from "@/lib/analytics";
import { OptionContent, QuestionBody } from "./QuestionText";
import { afterQuiz, liveStreak, readDaily, saveDaily, type Daily } from "../daily";
import { LETTERS, accepted, type Question } from "../types";

export type QuizQuestion = Question & { paperTitle?: string };
/**
 * Ten questions, one at a time, with the answer shown as soon as one is picked.
 * With `date` it is the day's quiz: the score and the run of days are kept on this
 * phone. Without it, ten are drawn from the list each time.
 */
export function Quiz({ questions, date, dateLabel, theme, line, tomorrow, name, more }: { questions: QuizQuestion[]; date?: string; dateLabel?: string; theme?: string; line?: string; tomorrow?: string; name: string; more: { href: string; title: string; sub: string }[] }) {
  const [round, setRound] = useState(0);
  const [set, setSet] = useState<QuizQuestion[]>(date ? questions : []);
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState<number[]>([]);
  const [daily, setDaily] = useState<Daily | null>(null);
  // The day's quiz opens on a start card; a link ending in #start skips it.
  const [started, setStarted] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const startedAt = useRef(0);
  // Same names on every quiz event, so Analytics can compare themes, subjects and drop-off.
  const kind = useMemo(() => ({ quiz: date ? "daily" : name, theme: theme ?? name }), [date, name, theme]);

  useEffect(() => {
    if (!date) return;
    setDaily(readDaily());
    if (window.location.hash === "#start" && readDaily()?.last !== date) {
      setStarted(true);
      startedAt.current = Date.now();
      track("quiz_started", { ...kind, from: "link", streak: liveStreak(readDaily(), date) });
    }
  }, [date, kind]);
  useEffect(() => {
    if (!date) setSet([...questions].sort(() => Math.random() - 0.5).slice(0, 10));
  }, [date, questions, round]);

  const score = useMemo(() => picks.filter((p, k) => set[k] && accepted(set[k]).includes(p)).length, [picks, set]);
  const marks = picks.map((p, k) => (set[k] && accepted(set[k]).includes(p) ? "1" : "0")).join("");
  const finished = set.length > 0 && i >= set.length;
  const doneToday = !!date && daily?.last === date && picks.length === 0;

  useEffect(() => {
    if (!finished) return;
    const seconds = startedAt.current ? Math.round((Date.now() - startedAt.current) / 1000) : undefined;
    const before = date ? readDaily() : null;
    if (!date || before?.last === date) {
      track("quiz_finished", { ...kind, score, seconds });
      return;
    }
    const next = afterQuiz(before, date, marks);
    track("quiz_finished", { ...kind, score, seconds, streak: next.streak });
    setDaily(next);
    saveDaily(next);
  }, [finished, date, kind, score, marks]);

  if (set.length === 0) return <div className="min-h-[320px]" />;

  if (finished || doneToday) {
    const s = doneToday ? daily!.score : score;
    const shown = doneToday ? daily!.marks ?? "" : marks;
    const squares = shown.replace(/1/g, "🟩").replace(/0/g, "🟥");
    const share = `JKSSB quiz, ${dateLabel}: ${s}/10\n${squares}\nCan you beat me? https://jkaspirant.in/daily-quiz?utm_source=whatsapp&utm_medium=share`;
    return (
      <div>
        <section className="rounded-3xl bg-[hsl(var(--focus))] p-6 text-center text-[hsl(var(--focus-fg))]">
          <p className="font-mono-num text-[52px] font-semibold leading-none">
            {s}
            <span className="text-[24px] opacity-70">/10</span>
          </p>
          <p className="mt-3 text-[16px] font-medium">{s === 10 ? "Perfect score!" : s >= 8 ? "Sharp. That's a strong score." : s >= 5 ? "Good going." : "Every question you missed is one you know now."}</p>
          {squares && (
            <p className="mt-3 text-[20px] leading-none tracking-[0.12em]" aria-label={`${s} right out of 10`}>
              {squares}
            </p>
          )}
          {date && daily && (
            <p className="mt-3 text-[14px] leading-6 opacity-85">
              {daily.saved === date
                ? `You missed a day, but your ${daily.streak}-day streak is safe. One miss a week is allowed.`
                : daily.streak === 1
                  ? "Day 1 of your streak."
                  : `${daily.streak} days in a row.`}
              {tomorrow && ` Tomorrow: ${tomorrow}.`}
            </p>
          )}
        </section>
        {date ? (
          <a href={`https://wa.me/?text=${encodeURIComponent(share)}`} target="_blank" rel="noopener noreferrer" className="btn-primary mt-4 w-full" data-event="share" data-event-label="daily_quiz">
            Challenge a friend on WhatsApp
          </a>
        ) : (
          <button
            type="button"
            className="btn-primary mt-4 w-full"
            onClick={() => {
              setPicks([]);
              setI(0);
              setRound(round + 1);
            }}
          >
            Ten more questions
          </button>
        )}
        {date && (
          <TelegramNudge className="mt-4" label="quiz" notes={false} title="Get the daily quiz on Telegram" sub="A message at 9 AM, plus JKSSB updates" />
        )}
        {date && (
          <details className="group mt-4 border-y" onToggle={(e) => e.currentTarget.open && track("quiz_answers_open", kind)}>
            <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between text-[15px] font-medium [&::-webkit-details-marker]:hidden">
              See all the answers
              <span className="text-xl leading-none text-[hsl(var(--muted))] transition-transform group-open:rotate-45">+</span>
            </summary>
            <ol className="space-y-4 pb-5">
              {set.map((x, k) => (
                <li key={k} className="text-[14.5px] leading-6">
                  <span aria-label={shown[k] === "1" ? "You got it right" : shown[k] === "0" ? "You got it wrong" : undefined}>{shown[k] === "1" ? "🟩 " : shown[k] === "0" ? "🟥 " : ""}</span>
                  {x.text} <strong className="font-semibold">{accepted(x).map((o) => x.options[o]).join(" or ")}</strong>
                  {x.note && <span className="mt-0.5 block text-[hsl(var(--muted))]">{x.note}</span>}
                </li>
              ))}
            </ol>
          </details>
        )}
        {more.length > 0 && (
        <div className="group-list mt-4">
          {more.map((m) => (
            <Link key={m.href} href={m.href} className="row">
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-medium leading-snug">{m.title}</span>
                <span className="mt-0.5 block text-[13px] text-[hsl(var(--muted))]">{m.sub}</span>
              </span>
              <span aria-hidden className="text-[hsl(var(--muted))]">›</span>
            </Link>
          ))}
        </div>
        )}
      </div>
    );
  }

  if (date && !started) {
    const live = liveStreak(daily, date);
    return (
      <section className="rounded-3xl bg-[hsl(var(--focus))] p-5 text-[hsl(var(--focus-fg))]" aria-label="Today's quiz">
        <p className="font-mono-num text-[11px] uppercase tracking-[0.16em] opacity-75">{dateLabel}</p>
        <p className="mt-2 text-[24px] font-semibold leading-snug">{theme}</p>
        <p className="mt-1 text-[15px] leading-6 opacity-85">{line}</p>
        <p className="mt-3 text-[14px] leading-6 opacity-85">10 quick questions. No pen, no paper.</p>
        <button
          type="button"
          className="btn mt-5 w-full bg-[hsl(var(--focus-fg))] text-[hsl(var(--focus))] hover:opacity-90"
          onClick={() => {
            setStarted(true);
            startedAt.current = Date.now();
            track("quiz_started", { ...kind, from: "page", streak: live });
            requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start" }));
          }}
        >
          Start quiz
        </button>
        {live > 0 && <p className="mt-3 text-center text-[13.5px] opacity-85">{live === 1 ? "You finished yesterday's. Make it two in a row." : `${live} days in a row. Keep it going.`}</p>}
      </section>
    );
  }

  const q = set[i];
  const pick = picks[i];
  const answered = pick !== undefined;
  const right = accepted(q);
  return (
    <div ref={top} className="scroll-mt-20">
      <div className="flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[hsl(var(--line))]">
          <div className="h-full rounded-full bg-[hsl(var(--accent-strong))] transition-[width] duration-300" style={{ width: `${((i + (answered ? 1 : 0)) / set.length) * 100}%` }} />
        </div>
        <span className="font-mono-num text-[13px] text-[hsl(var(--muted))]">
          {i + 1}/{set.length}
        </span>
      </div>
      <div className="mt-5">
        <QuestionBody q={q} className="text-[17px] leading-7" />
      </div>
      <div className="mt-4 space-y-2" role="radiogroup" aria-label="Options">
        {q.options.map((_, k) => {
          const good = answered && right.includes(k);
          const bad = answered && k === pick && !right.includes(k);
          return (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={k === pick}
              disabled={answered}
              onClick={() => {
                setPicks([...picks, k]);
                track("quiz_answer", { ...kind, question_no: String(i + 1), subject: q.section, correct: right.includes(k) ? "yes" : "no" });
              }}
              className={`flex min-h-[52px] w-full items-center gap-3 rounded-xl border px-4 py-2.5 text-left text-[15px] leading-6 transition ${
                good ? "border-emerald-600 bg-emerald-600/10" : bad ? "border-red-500 bg-red-500/10" : "bg-[hsl(var(--panel))]"
              } ${answered && !good && !bad ? "opacity-60" : ""}`}
            >
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono-num text-[13px] font-semibold ${good ? "border-transparent bg-emerald-600 text-white" : bad ? "border-transparent bg-red-500 text-white" : ""}`}>
                {good ? "✓" : bad ? "✕" : LETTERS[k]}
              </span>
              <span>
                <OptionContent q={q} k={k} />
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-4 min-h-[150px]" aria-live="polite">
        {answered && (
          <>
            <div className={`rounded-2xl border px-4 py-3 ${right.includes(pick) ? "border-emerald-600/40 bg-emerald-600/10" : "bg-[hsl(var(--panel))]"}`}>
              <p className="text-[15px] font-semibold">{right.includes(pick) ? "Right!" : `It's ${q.options[right[0]].length <= 34 ? q.options[right[0]].replace(/\.$/, "") : LETTERS[right[0]]}.`}</p>
              {date && q.note && <p className="mt-1 text-[14.5px] leading-6">{q.note}</p>}
              {q.paperTitle && (
                <p className="mt-1 text-[13px] text-[hsl(var(--muted))]">
                  Asked in the {q.paperTitle} paper, question {q.n}.
                </p>
              )}
            </div>
            <button type="button" className="btn-primary mt-3 w-full" onClick={() => setI(i + 1)}>
              {i === set.length - 1 ? "See your score" : "Next question"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
