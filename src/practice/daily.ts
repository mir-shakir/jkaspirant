// The daily quiz result and the run of days, kept on this phone only.
export type Daily = { last: string; streak: number; best: number; score: number };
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
export const dayBefore = (d: string) => new Date(Date.parse(d) - 86_400_000).toISOString().slice(0, 10);
