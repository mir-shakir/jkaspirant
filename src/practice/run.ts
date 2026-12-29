import type { Answers } from "./score";

// One attempt of a paper, as kept on the phone (localStorage). Nothing is sent anywhere.

export type Run = {
  startedAt: number;
  answers: Answers;
  review: number[];
  /** Index of the question on screen, so the test opens where the person left it. */
  at?: number;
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

export const pause = (run: Run, at: number): Run => ({ ...run, usedMs: elapsed(run, at), since: null });

const storeKey = (slug: string) => `practice:v1:${slug}`;

/** The saved attempt. A practice test the phone closed mid-way comes back paused, counting only the time its page was open. */
export function loadRun(slug: string): Run | null {
  try {
    const raw = localStorage.getItem(storeKey(slug));
    const run = raw ? (JSON.parse(raw) as Run) : null;
    return run?.mode === "practice" && run.since && !run.submittedAt ? pause(run, Math.max(run.since, run.seen ?? run.since)) : run;
  } catch {
    return null;
  }
}

export function saveRun(slug: string, run: Run | null) {
  try {
    if (run) localStorage.setItem(storeKey(slug), JSON.stringify(run));
    else localStorage.removeItem(storeKey(slug));
  } catch {
    /* private mode: the attempt still works, it just won't survive a reload */
  }
}

/** Where to open a saved attempt: the question on screen when it was left, else the one after the last answer. */
export function resumeAt(run: Run, questions: { n: number }[]) {
  const last = questions.length - 1;
  if (run.at !== undefined) return Math.min(Math.max(0, run.at), last);
  const answered = questions.reduce((m, q, k) => (run.answers[q.n] !== undefined ? k : m), -1);
  return Math.min(answered + 1, last);
}

export const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
};

export type Unfinished = { answered: number; leftMs: number; startedAt: number };

/** A test begun on this phone and not handed in, with at least one answer and time left. */
export function unfinished(slug: string, durationMin: number): Unfinished | null {
  const run = loadRun(slug);
  if (!run || run.submittedAt) return null;
  const answered = Object.keys(run.answers).length;
  const leftMs = durationMin * 60_000 - elapsed(run, Date.now());
  return answered > 0 && leftMs > 0 ? { answered, leftMs, startedAt: run.startedAt } : null;
}
