import type { RankExamConfig } from "@/config/rank-predictor";
import { getExamFacts, type ExamFacts } from "@/content/exams";

/** "Division Jammu" -> "Jammu division", "Constable (Armed/IRP)" -> "Armed/IRP". */
export const cutoffListName = (label: string) => label.replace(/^Division (.+)$/, "$1 division").replace(/^Constable \((.+)\)$/, "$1");

/** Last recruitment's lists that had a separate women's list. */
export const womenTables = (f: ExamFacts) => (f.pastCutoffs?.tables ?? []).filter((t) => t.rows.some((r) => r[2] !== null));

export interface WomenRange {
  low: number;
  high: number;
  /** Women's open merit cut-off last time. */
  last: number;
}

/**
 * Expected open merit cut-off for women, as a four-mark range. Last time the women's cut-off was
 * 73% to 79% of the main list's in every police Constable list, so each list keeps its own share of
 * our expected main cut-off. Null where JKSSB had no women's list last time (e.g. Sub-Inspector).
 */
export function expectedWomen(exam: Pick<RankExamConfig, "examSlug" | "list">, om: number | undefined): WomenRange | null {
  const facts = getExamFacts(exam.examSlug);
  if (!facts || om === undefined) return null;
  const tables = womenTables(facts);
  const table = exam.list ? tables.find((t) => cutoffListName(t.label) === exam.list || t.label === exam.list) ?? tables.find((t) => cutoffListName(t.label).startsWith(exam.list!)) : tables.length === 1 ? tables[0] : undefined;
  const row = table?.rows.find((r) => r[0] === "OM");
  if (!row || typeof row[1] !== "number" || typeof row[2] !== "number") return null;
  const mid = om * (row[2] / row[1]);
  return { low: Math.floor(mid - 2), high: Math.floor(mid + 2), last: row[2] };
}
