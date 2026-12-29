// The daily quiz result and the run of days, kept on this phone only.
export type Daily = {
  last: string;
  streak: number;
  best: number;
  score: number;
  /** Right and wrong in order, e.g. "1101110111". */
  marks?: string;
  /** The day a missed day was last forgiven. */
  saved?: string;
};
const KEY = "practice:daily:v1";

export function readDaily(): Daily | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null");
  } catch {
    return null;
  }
}
export function saveDaily(d: Daily) {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    /* storage blocked: the quiz works, the run of days isn't kept */
  }
}

const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

/** One missed day a week doesn't break the run. */
const canSave = (d: Daily, date: string) => daysBetween(d.last, date) === 2 && (!d.saved || daysBetween(d.saved, date) >= 7);

/** The run a visitor would keep by playing on `date` (0 when it is broken or new). */
export const liveStreak = (d: Daily | null, date: string) => (d && (daysBetween(d.last, date) === 1 || canSave(d, date)) ? d.streak : 0);

export function afterQuiz(before: Daily | null, date: string, marks: string): Daily {
  const streak = liveStreak(before, date) + 1;
  const used = !!before && daysBetween(before.last, date) === 2 && streak > 1;
  return { last: date, streak, best: Math.max(streak, before?.best ?? 0), score: marks.split("1").length - 1, marks, saved: used ? date : before?.saved };
}
