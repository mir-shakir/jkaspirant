"use client";

import Link from "@/components/Link";
import { useEffect, useState } from "react";
import { readDaily, type Daily } from "@/practice/daily";

/** Today's quiz on the homepage: one line and one button. Shows the score once it's done. */
export function QuizCard({ date, theme, className = "" }: { date: string; theme: string; className?: string }) {
  const [daily, setDaily] = useState<Daily | null>(null);
  useEffect(() => setDaily(readDaily()), []);
  const done = daily?.last === date;
  return (
    <Link href={done ? "/daily-quiz" : "/daily-quiz#start"} className={`surface-card flex min-h-[72px] items-center gap-3 px-4 py-3 transition hover:brightness-[0.99] ${className}`} data-event="quiz_card_click">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--accent)/0.12)] font-mono-num text-[17px] font-semibold text-[hsl(var(--accent-strong))] dark:text-[hsl(var(--accent))]" aria-hidden>
        {done ? "✓" : "10"}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[16px] font-semibold leading-snug">{done ? `Today's quiz: ${daily.score}/10` : "Today's quiz"}</span>
        <span className="mt-0.5 block text-[13px] leading-snug text-[hsl(var(--muted))]">
          {done ? `${daily.streak > 1 ? `${daily.streak} days in a row. ` : ""}New questions tomorrow` : `${theme} · 10 quick questions`}
        </span>
      </span>
      {!done && <span className="shrink-0 rounded-full bg-[hsl(var(--accent-strong))] px-4 py-2 text-[14px] font-semibold text-white">Start</span>}
    </Link>
  );
}
