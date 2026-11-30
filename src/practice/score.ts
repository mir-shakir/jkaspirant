import { CATEGORIES, getExamFacts } from "@/content/exams";
import type { Paper } from "./papers";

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
    if (a === undefined) s.skipped++;
    else if (a === q.answer) {
      s.correct++;
      correct++;
      s.marks += paper.marksPerCorrect;
    } else {
      s.wrong++;
      wrong++;
      s.marks -= paper.negative;
    }
  }
  const max = paper.questions.length * paper.marksPerCorrect;
  return {
    total: correct * paper.marksPerCorrect - wrong * paper.negative,
    max,
    correct,
    wrong,
    skipped: paper.questions.length - correct - wrong,
    sections: Array.from(bySection.values()),
  };
}

export type CutoffList = { label: string; source: string; note?: string; rows: { category: string; cutoff: number; women: number | null }[] };

/** The paper's past cut-off lists, e.g. "Executive · Jammu", "Armed/IRP". */
export function cutoffLists(paper: Paper): CutoffList[] {
  const lists: CutoffList[] = [];
  for (const src of paper.cutoffs) {
    const pc = getExamFacts(src.examSlug)?.pastCutoffs;
    if (!pc) continue;
    for (const t of pc.tables) {
      const part = t.label.replace(/^Division /, "").replace(/^Constable \((.*)\)$/, "$1");
      lists.push({
        label: [src.name, part].filter(Boolean).join(" · "),
        source: pc.source,
        note: pc.note ?? undefined,
        rows: CATEGORIES.flatMap((c) => {
          const r = t.rows.find((x) => x[0] === c);
          return r && typeof r[1] === "number" ? [{ category: c, cutoff: r[1], women: typeof r[2] === "number" ? r[2] : null }] : [];
        }),
      });
    }
  }
  return lists;
}

export const fmtMarks = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/0$/, ""));
