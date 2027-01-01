"use client";

import Link from "@/components/Link";
import { useEffect, useState } from "react";
import { GroupList, Row } from "@/components/ui";
import { clock, unfinished, type Unfinished } from "../run";

export function useUnfinished(slug: string, durationMin: number) {
  const [open, setOpen] = useState<Unfinished | null>(null);
  useEffect(() => setOpen(unfinished(slug, durationMin)), [slug, durationMin]);
  return open;
}

/** The main button of a paper. Someone half-way through the test gets it back from here. */
export function StartTest({ slug, questions, durationMin }: { slug: string; questions: number; durationMin: number }) {
  const open = useUnfinished(slug, durationMin);
  return (
    <>
      {open && (
        <p className="mt-3 text-[14px] font-medium">
          {open.answered} of {questions} answered · <span className="font-mono-num">{clock(open.leftMs)}</span> left
        </p>
      )}
      <Link href={`/practice/${slug}/attempt`} className="btn-primary mt-3 w-full" data-event="practice_start_click" data-event-label={open ? `${slug}:continue` : slug}>
        {open ? "Continue your test" : "Take the test, get a detailed report"}
      </Link>
    </>
  );
}

export type PaperBrief = { slug: string; title: string; questions: number; durationMin: number };

/** One row for the test left unfinished on this phone, the latest if there are several. Nothing for everyone else. */
export function ContinueRow({ papers, className = "" }: { papers: PaperBrief[]; className?: string }) {
  const [found, setFound] = useState<{ paper: PaperBrief; open: Unfinished } | null>(null);
  useEffect(() => {
    const all = papers.flatMap((paper) => {
      const open = unfinished(paper.slug, paper.durationMin);
      return open ? [{ paper, open }] : [];
    });
    setFound(all.sort((a, b) => b.open.startedAt - a.open.startedAt)[0] ?? null);
  }, [papers]);
  if (!found) return null;
  const { paper, open } = found;
  return (
    <GroupList className={className}>
      <Row href={`/practice/${paper.slug}/attempt`} title={`Continue: ${paper.title}`} sub={`${open.answered} of ${paper.questions} answered · ${clock(open.leftMs)} left`} />
    </GroupList>
  );
}
