import { CATEGORIES, getExamFacts } from "@/content/exams";
import type { Paper } from "./types";

// Server side: past cut-off lists for a paper, passed to the test as props.

export type CutoffList = { label: string; source: string; note?: string; rows: { category: string; cutoff: number; women: number | null }[] };

/** The lowest marks called for document verification in this very exam, while no final list is out. Not a cut-off. */
export type CalledMarks = { rows: { category: string; lowest: number }[] };
export function calledMarks(paper: Paper): CalledMarks | null {
  const sl = getExamFacts(paper.forExams[0] ?? "")?.lastShortlist;
  const held = new Date(paper.heldOn).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  // Same exam only: a paper of a close post was held on another day.
  if (!sl || paper.mock || sl.held !== held || sl.outOf !== paper.questions.length * paper.marksPerCorrect) return null;
  return { rows: sl.rows.flatMap(([category, lowest]) => (lowest === null ? [] : [{ category, lowest }])) };
}

/** The paper's past cut-off lists, e.g. "Executive · Jammu", "Armed/IRP". */
export function cutoffLists(paper: Paper): CutoffList[] {
  const lists: CutoffList[] = [];
  for (const src of paper.cutoffs) {
    const pc = getExamFacts(src.examSlug)?.pastCutoffs;
    if (!pc) continue;
    for (const t of pc.tables.filter((x) => !src.tables || src.tables.includes(x.label))) {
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
