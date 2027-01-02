import { accepted, isDropped, type Paper } from "./types";

/** Chosen option index per question number; missing = skipped. */
export type Answers = Record<number, number>;

export type Score = {
  total: number;
  max: number;
  correct: number;
  wrong: number;
  skipped: number;
  sections: { name: string; correct: number; wrong: number; skipped: number; marks: number; of: number }[];
};

export function scorePaper(paper: Paper, answers: Answers): Score {
  const bySection = new Map<string, Score["sections"][number]>();
  for (const [name] of paper.sections) bySection.set(name, { name, correct: 0, wrong: 0, skipped: 0, marks: 0, of: 0 });
  let correct = 0;
  let wrong = 0;
  for (const q of paper.questions) {
    const s = bySection.get(q.section) ?? { name: q.section, correct: 0, wrong: 0, skipped: 0, marks: 0, of: 0 };
    bySection.set(q.section, s);
    s.of += paper.marksPerCorrect;
    const a = answers[q.n];
    // A dropped question is left out of the count (JKSSB's notices decide its marks).
    if (isDropped(q)) {
      s.of -= paper.marksPerCorrect;
      continue;
    }
    if (a === undefined) s.skipped++;
    else if (accepted(q).includes(a)) {
      s.correct++;
      correct++;
      s.marks += paper.marksPerCorrect;
    } else {
      s.wrong++;
      wrong++;
      s.marks -= paper.negative;
    }
  }
  const counted = paper.questions.filter((q) => !isDropped(q)).length;
  const max = counted * paper.marksPerCorrect;
  return {
    total: correct * paper.marksPerCorrect - wrong * paper.negative,
    max,
    correct,
    wrong,
    skipped: counted - correct - wrong,
    sections: Array.from(bySection.values()),
  };
}

export type { CalledMarks, CutoffList } from "./cutoffs";

export const fmtMarks = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/0$/, ""));
