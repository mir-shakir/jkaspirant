import { CATEGORIES, getExamFacts } from "@/content/exams";
import type { Paper } from "./types";

// Server side: past cut-off lists for a paper, passed to the test as props.

export type CutoffList = { label: string; source: string; note?: string; rows: { category: string; cutoff: number; women: number | null }[] };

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
