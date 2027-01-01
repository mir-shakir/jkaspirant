// The planned daily quiz: one file per week (Monday to Sunday), named by its Monday.
// Our own questions on JKSSB's syllabus, each answerable in about ten seconds without
// paper, with a short note shown after the answer. scripts/quiz-check.mjs checks the files.
// A day without a plan falls back to quick questions from official papers (bank.ts).

import weekend20261226 from "./2026-12-26.json";
import week20261228 from "./2026-12-28.json";
import week20270104 from "./2027-01-04.json";

export interface PlannedQuestion {
  subject: string;
  text: string;
  options: string[];
  answer: number;
  /** One or two lines worth knowing about the question or the answer. */
  note: string;
}
export interface PlannedDay {
  date: string;
  theme: string;
  line: string;
  questions: PlannedQuestion[];
}

const weeks: { days: PlannedDay[] }[] = [weekend20261226, week20261228, week20270104];

export const plannedDay = (date: string): PlannedDay | null => weeks.flatMap((w) => w.days).find((d) => d.date === date) ?? null;

/** Days with a plan (share cards exist for these). */
export const plannedDates = weeks.flatMap((w) => w.days.map((d) => d.date));
