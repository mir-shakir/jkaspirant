// Live cut-off sections for an open rank tool, shared by the tool page and the
// exam's expected cut-off page. Server-rendered from the ISR-cached stats, so
// the database sees one read per refresh however many people open them.

import { ScoreSpread } from "@/components/rank/ResultCharts";
import { CATEGORIES, getExamFacts } from "@/content/exams";
import type { RankExamConfig } from "@/config/rank-predictor";
import type { CutoffStats } from "@/lib/queries/rank";
import type { ExpectedCutoff } from "@/lib/rank";

const fmt = (n: number) => n.toLocaleString("en-IN");
export const MIN_SCORES_FOR_CHARTS = 30;

export const roundCut = (n: number) => Math.round(n * 2) / 2;

/** How the shared scores spread, with the expected open-merit cut-off marked. */
export function SpreadSection({ exam, data, cutoffs, headingId = "spread" }: { exam: RankExamConfig; data: CutoffStats | null; cutoffs: ExpectedCutoff[] | null; headingId?: string }) {
  const om = cutoffs?.find((c) => c.category === "OM")?.cutoff;
  if (!data || om === undefined || data.stats.total < MIN_SCORES_FOR_CHARTS) return null;
  const max = exam.totalQuestions * exam.marksPerCorrect;
  const from = Math.max(0, Math.floor((max * 0.2) / 20) * 20);
  return (
    <section className="mt-8" aria-labelledby={headingId}>
      <h2 id={headingId} className="text-[21px]">
        How the {fmt(data.stats.total)} shared scores spread
      </h2>
      <p className="mb-3 mt-1 text-[14.5px] text-[hsl(var(--muted))]">Updates every 15 minutes as more aspirants share.</p>
      <ScoreSpread histogram={data.stats.histogram} cutoff={roundCut(om)} from={from} to={max - 5} />
    </section>
  );
}

/** Cut-off, posts and scores shared for each category. */
export function CategoryTable({
  exam,
  data,
  cutoffs,
  heading = "By category",
  headingId = "by-category",
  showShared = true,
}: {
  exam: RankExamConfig;
  data: CutoffStats | null;
  cutoffs: ExpectedCutoff[] | null;
  heading?: string;
  headingId?: string;
  showShared?: boolean;
}) {
  if (!cutoffs) return null;
  const max = exam.totalQuestions * exam.marksPerCorrect;
  const shared = showShared && !!data && data.stats.total >= MIN_SCORES_FOR_CHARTS;
  const cats = [...CATEGORIES].filter((c) => exam.categories.includes(c));
  return (
    <section className="mt-8" aria-labelledby={headingId}>
      <h2 id={headingId} className="text-[21px]">
        {heading}
      </h2>
      <div className="surface-card mt-3 overflow-x-auto">
        <table className="w-full text-[14px]">
          <thead>
            <tr className="border-b text-left text-[12px] text-[hsl(var(--muted))]">
              <th className="px-3 py-2 font-medium">Category</th>
              <th className="px-3 py-2 text-right font-medium">Expected cut-off</th>
              <th className="px-3 py-2 text-right font-medium">Posts</th>
              {shared && <th className="px-3 py-2 text-right font-medium">Scores shared</th>}
            </tr>
          </thead>
          <tbody className="divide-y">
            {cats.map((c) => {
              const co = cutoffs.find((x) => x.category === c);
              return (
                <tr key={c}>
                  <td className="px-3 py-2 font-medium">{c === "OM" ? "OM (open merit)" : c}</td>
                  <td className="px-3 py-2 text-right font-mono-num font-semibold">{co ? roundCut(co.cutoff) : "–"}</td>
                  <td className="px-3 py-2 text-right font-mono-num">{co?.seats ?? "–"}</td>
                  {shared && <td className="px-3 py-2 text-right font-mono-num">{fmt(data!.catCounts[c] ?? 0)}</td>}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[12.5px] text-[hsl(var(--muted))]">Out of {max}. Open merit posts are for everyone, whatever the category.</p>
    </section>
  );
}

/** The paper's sections and marking, from the exam's official facts. */
export function PaperSection({ exam }: { exam: RankExamConfig }) {
  const pattern = getExamFacts(exam.examSlug)?.pattern;
  if (!pattern) return null;
  const max = exam.totalQuestions * exam.marksPerCorrect;
  return (
    <section className="mt-8" aria-labelledby="paper">
      <h2 id="paper" className="text-[21px]">
        The paper
      </h2>
      <p className="mb-3 mt-1 text-[14.5px] text-[hsl(var(--muted))]">
        {pattern.questions ?? exam.totalQuestions} questions · {max} marks · +{exam.marksPerCorrect} right, −{exam.negativePerWrong} wrong
        {pattern.durationMin ? ` · ${pattern.durationMin / 60} hours` : ""}
      </p>
      <div className="surface-card overflow-hidden">
        <table className="w-full text-[14px]">
          <thead>
            <tr className="border-b text-left text-[12px] text-[hsl(var(--muted))]">
              <th className="px-3 py-2 font-medium">Section</th>
              <th className="px-3 py-2 text-right font-medium">{pattern.sectionUnit === "marks" ? "Marks" : "Questions"}</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {pattern.sections.map(([name, n]) => (
              <tr key={name}>
                <td className="px-3 py-2">{name}</td>
                <td className="px-3 py-2 text-right font-mono-num">{n}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
