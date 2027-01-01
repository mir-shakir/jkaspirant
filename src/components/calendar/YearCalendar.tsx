"use client";

import Link from "@/components/Link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { track } from "@/lib/analytics";
import type { WallBlock, WallKind } from "@/lib/calendar-wall";

export interface ExamPick {
  key: string;
  name: string;
  /** "May–June 2027" */
  when: string;
  lines: string[];
  /** Blocks of the wall that belong to it. */
  blocks: string[];
  actions: { label: string; href: string }[];
}

const COLOR: Record<WallKind, string> = { written: "var(--cal-written)", physical: "var(--cal-physical)", forms: "var(--cal-forms)" };
const SAVED = "calendar:exam";
const VISIT = "calendar:visit";
const read = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const write = (k: string, v: string | null) => {
  try {
    if (v === null) localStorage.removeItem(k);
    else localStorage.setItem(k, v);
  } catch {
    /* storage blocked */
  }
};

/** Chips to pick an exam, its card, and the whole year as blocks. `sheets` are the posts of each block. */
export function YearCalendar({ exams, blocks, months, now, sheets, search, footer }: { exams: ExamPick[]; blocks: WallBlock[]; months: { label: string; year: number | null }[]; now: number; sheets: Record<string, ReactNode>; search: ReactNode; footer: ReactNode }) {
  const [key, setKey] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [sheet, setSheet] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  // A returning visitor sees their own exam first. A link to a block (from the PDF) opens it.
  useEffect(() => {
    const mine = read(SAVED);
    if (mine && exams.some((e) => e.key === mine)) {
      setSaved(mine);
      setKey(mine);
    }
    const open = () => {
      const id = location.hash.slice(1);
      if (id in sheets) setSheet(id);
    };
    open();
    addEventListener("hashchange", open);
    return () => removeEventListener("hashchange", open);
  }, [exams, sheets]);

  useEffect(() => {
    if (sheet && !dialog.current?.open) dialog.current?.showModal();
  }, [sheet]);

  const exam = exams.find((e) => e.key === key) ?? null;
  // The saved exam comes first in the row.
  const order = saved ? [...exams].sort((a, b) => Number(b.key === saved) - Number(a.key === saved)) : exams;
  const present = (["written", "physical", "forms"] as const).filter((k) => blocks.some((b) => b.kind === k));

  return (
    <div>
      <div className="mt-6 flex items-center justify-between gap-3">
        <h2 className="text-[21px] leading-tight">When is your exam?</h2>
        <button type="button" aria-expanded={searching} onClick={() => setSearching(!searching)} className="-my-2 min-h-[44px] shrink-0 text-[14px] font-semibold text-[hsl(var(--accent-strong))] dark:text-[hsl(var(--accent))]">
          {searching ? "Close search" : "Search all posts"}
        </button>
      </div>
      {searching && <div className="mt-2">{search}</div>}

      <div className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4 py-0.5 sm:mx-0 sm:flex-wrap sm:px-0">
        {order.map((e) => (
          <button
            key={e.key}
            type="button"
            aria-pressed={e.key === key}
            onClick={(ev) => {
              ev.currentTarget.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
              const next = e.key === key ? null : e.key;
              setKey(next);
              if (next) track("calendar_exam_pick", { exam: next });
            }}
            className={`h-[42px] shrink-0 rounded-full border px-4 text-[14.5px] font-medium transition-colors ${e.key === key ? "border-[hsl(var(--foreground))] bg-[hsl(var(--foreground))] text-[hsl(var(--background))]" : "bg-[hsl(var(--panel))]"}`}
          >
            {e.key === saved && <span aria-hidden>★ </span>}
            {e.name}
          </button>
        ))}
      </div>

      <div aria-live="polite">
        {exam && (
          <div key={exam.key} className="cal-in mt-3 rounded-[20px] border-[1.5px] border-[hsl(var(--foreground))] bg-[hsl(var(--panel))] p-4">
            <h3 className="text-[21px] leading-tight">{exam.name}</h3>
            <p className="mt-1 text-[15px] font-semibold">{exam.when}</p>
            {exam.lines.map((l) => (
              <p key={l} className="mt-0.5 text-[14.5px] leading-6 text-[hsl(var(--muted))]">
                {l}
              </p>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-2">
              {exam.actions.map((a, i) => (
                <Link key={a.href + a.label} href={a.href} data-event="calendar_exam_action" data-event-label={`${exam.key}:${a.label}`} className={`flex min-h-[46px] items-center justify-center rounded-2xl border px-2 text-center text-[14px] font-semibold leading-tight ${i === 0 ? "border-transparent bg-[hsl(var(--accent-strong))] text-white" : "bg-[hsl(var(--background))]"}`}>
                  {a.label}
                </Link>
              ))}
            </div>
            <button
              type="button"
              aria-pressed={saved === exam.key}
              onClick={() => {
                const next = saved === exam.key ? null : exam.key;
                setSaved(next);
                write(SAVED, next);
                if (next) track("calendar_exam_save", { exam: next });
              }}
              className="mt-3 flex min-h-[44px] w-full items-center gap-2 border-t pt-2 text-left text-[14px] font-medium"
            >
              <span aria-hidden className="text-[17px] text-[hsl(var(--accent))]">{saved === exam.key ? "★" : "☆"}</span>
              {saved === exam.key ? "Saved on this phone. It opens first next time." : "Keep this exam at the top for me"}
            </button>
          </div>
        )}
      </div>

      <div className="mt-3 overflow-hidden rounded-[20px] border bg-[hsl(var(--panel))]">
        <div className="flex flex-wrap gap-x-4 gap-y-1 border-b px-3.5 py-2.5 text-[12.5px] text-[hsl(var(--muted))]">
          {present.map((k) => (
            <span key={k}>
              <i aria-hidden className="mr-1.5 inline-block h-2.5 w-2.5 rounded-[3px]" style={{ background: `hsl(${COLOR[k]})` }} />
              {{ written: "Written", physical: "Physical / skill", forms: "Forms open" }[k]}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-[42px_1fr_1fr_.78fr] gap-x-[5px] pb-2 pr-2 sm:grid-cols-[64px_1fr_1fr_.8fr] sm:gap-x-2" style={{ gridTemplateRows: `repeat(${months.length}, var(--cal-row))` }}>
          {months.map((m, i) => (
            <div key={i} className={`pointer-events-none col-span-full border-t border-[hsl(var(--line)/0.65)] ${i === 0 ? "border-t-0" : ""}`} style={{ gridRow: i + 1, gridColumn: "1 / -1" }} aria-hidden />
          ))}
          {months.map((m, i) => (
            <div key={`m${i}`} className={`pl-3 pt-2.5 font-mono-num text-[12px] font-semibold uppercase leading-none ${i === now ? "text-[hsl(var(--accent))]" : "text-[hsl(var(--muted))]"} ${i < now ? "opacity-50" : ""}`} style={{ gridRow: i + 1, gridColumn: 1 }}>
              {m.label}
              {m.year && <span className="mt-1 block text-[10px]">{m.year}</span>}
            </div>
          ))}
          {blocks.map((b) => {
            const on = exam?.blocks.includes(b.id);
            const past = b.start + b.span - 1 < now;
            return (
              <button
                key={b.id}
                id={b.id}
                type="button"
                onClick={() => {
                  setSheet(b.id);
                  track("calendar_block_open", { block: b.id });
                }}
                className={`relative mt-1 flex scroll-mt-24 flex-col items-start overflow-hidden rounded-[10px] pb-1 pl-[11px] pr-1.5 pt-1.5 text-left leading-[1.24] transition-opacity sm:pl-4 sm:pt-2 ${on ? "ring-2 ring-[hsl(var(--foreground))]" : ""} ${(exam && !on) || past ? "opacity-30" : ""}`}
                style={{ gridRow: `${b.start + 1} / span ${b.span}`, gridColumn: b.lane + 2, background: `linear-gradient(hsl(${COLOR[b.kind]} / var(--cal-tint)), hsl(${COLOR[b.kind]} / var(--cal-tint))) hsl(var(--panel))` }}
              >
                <span aria-hidden className="absolute inset-y-0 left-0 w-1 sm:w-1.5" style={{ background: `hsl(${COLOR[b.kind]})` }} />
                <span className="text-[13.5px] font-semibold sm:text-[15px]">
                  {b.wide ? (
                    <>
                      <span className="sm:hidden">{b.title}</span>
                      <span className="hidden sm:inline">{b.wide}</span>
                    </>
                  ) : (
                    b.title
                  )}
                </span>
                {b.sub && <span className="mt-px text-[12.8px] opacity-80 sm:hidden">{b.sub}</span>}
                {b.more && <span className="mt-0.5 line-clamp-2 hidden text-[13px] opacity-80 sm:[display:-webkit-box]">{b.more}</span>}
                {b.span > 1 && <span className="mt-auto text-[12px] font-medium text-[hsl(var(--muted))]">{b.count || "See all"} ›</span>}
              </button>
            );
          })}
        </div>
        {footer}
      </div>

      <dialog
        ref={dialog}
        onClose={() => {
          setSheet(null);
          if (location.hash.slice(1) in sheets) history.replaceState(null, "", location.pathname + location.search);
        }}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="cal-sheet m-0 mx-auto mt-auto max-h-[84vh] w-full max-w-[460px] overflow-y-auto rounded-t-[24px] bg-[hsl(var(--panel))] p-0 text-[hsl(var(--foreground))] sm:my-auto sm:rounded-[24px]"
      >
        {sheet && (
          <div className="px-4 pb-7 pt-4">
            <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className="float-right -mr-2 -mt-1 h-11 w-11 text-[26px] leading-none">
              ×
            </button>
            {sheets[sheet]}
          </div>
        )}
      </dialog>
    </div>
  );
}

/** "2 changes since your last visit", for people who come back. Nothing on a first visit. */
export function ChangesSinceVisit({ dates, today }: { dates: string[]; today: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const last = read(VISIT);
    if (last) setN(dates.filter((d) => d > last).length);
    write(VISIT, today);
  }, [dates, today]);
  if (n === 0) return null;
  return (
    <a href="#changed" data-event="calendar_changes_open" className="mt-3 flex min-h-[44px] items-center justify-between rounded-2xl bg-[hsl(var(--warm)/0.16)] px-4 text-[14.5px] font-semibold">
      {n === 1 ? "1 change" : `${n} changes`} since your last visit
      <span aria-hidden>↓</span>
    </a>
  );
}
