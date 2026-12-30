import { CutoffCard } from "@/components/rank/CutoffCard";
import { ScoreSpread } from "@/components/rank/ResultCharts";
import { SavedRank } from "@/components/rank/SavedRank";
import type { RankExamConfig } from "@/config/rank-predictor";
import type { RankSnapshot } from "@/content/rank-snapshots";
import { expectedCutoffs, predict } from "@/lib/rank";
import { PhysicalTestNote } from "@/components/exam/PhysicalCall";
import { expectedWomen } from "@/lib/women-cutoff";

/**
 * The frozen results of one closed predictor list: the visitor's saved score, final expected
 * cut-offs, score spread, categories and top scores. Used by the /tools results page
 * and, once per list, by the expected cut-off page of an exam with several merit lists.
 */
export function ClosedResults({ exam, snap }: { exam: RankExamConfig; snap: RankSnapshot }) {
  const year = exam.examDate.slice(0, 4);
  const max = exam.totalQuestions * exam.marksPerCorrect;
  const cutoffs = expectedCutoffs(exam, snap, snap.catCounts);
  const omPred = predict(exam, 0, { total: snap.total, histogram: snap.histogram, above: 0, catAbove: 0, catTotal: snap.catCounts.OM ?? 0 }, "OM");
  const om = cutoffs.find((c) => c.category === "OM")?.cutoff ?? omPred.cutoff.mid;
  const fmt = (n: number) => n.toLocaleString("en-IN");
  const sorted = [...exam.categories].sort((a, b) => (snap.catCounts[b] ?? 0) - (snap.catCounts[a] ?? 0));

  return (
    <>
      <SavedRank
        examKey={exam.examKey}
        exam={{
          totalQuestions: exam.totalQuestions,
          marksPerCorrect: exam.marksPerCorrect,
          negativePerWrong: exam.negativePerWrong,
          posts: exam.posts,
          appeared: exam.appeared,
          model: exam.model,
          openSeats: exam.openSeats,
          reserved: exam.reserved,
        }}
      />

      <div className="mt-4">
        <CutoffCard examLabel={exam.list ? `${exam.searchName ?? exam.name} ${year}` : `${exam.board} ${exam.name} ${year}`} cutoffs={cutoffs} shared={snap.total} updatedAt={new Date(snap.lastScoreAt)} outOf={max} women={expectedWomen(exam, om)} />
        <p className="mt-2 text-[13px] leading-5 text-[hsl(var(--muted))]">
          Open merit most likely between {omPred.cutoff.low} and {omPred.cutoff.high}.
        </p>
        <PhysicalTestNote examSlug={exam.examSlug} />
      </div>

      <section className="mt-8" aria-labelledby={`spread-${exam.examKey}`}>
        <h2 id={`spread-${exam.examKey}`} className="text-[21px]">
          How the {fmt(snap.total)} scores spread
        </h2>
        <p className="mb-3 mt-1 text-[14.5px] text-[hsl(var(--muted))]">
          Half scored {snap.median} or more; the top 10% scored {snap.p90} or more. On average people got {snap.avgCorrect} right and {snap.avgWrong} wrong out
          of {exam.totalQuestions}.
        </p>
        <ScoreSpread histogram={snap.histogram} cutoff={om} from={Math.round(max / 6 / 5) * 5} to={max - 10} />
      </section>

      <section className="mt-8" aria-labelledby={`by-category-${exam.examKey}`}>
        <h2 id={`by-category-${exam.examKey}`} className="text-[21px]">
          By category
        </h2>
        <div className="surface-card mt-3 overflow-x-auto">
          <table className="w-full text-[14px]">
            <thead>
              <tr className="border-b text-left text-[12px] text-[hsl(var(--muted))]">
                <th className="px-3 py-2 font-medium">Category</th>
                <th className="px-3 py-2 text-right font-medium">Scores</th>
                <th className="px-3 py-2 text-right font-medium">Median</th>
                <th className="px-3 py-2 text-right font-medium">Cut-off</th>
                <th className="px-3 py-2 text-right font-medium">Posts</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {sorted.map((c) => {
                const co = cutoffs.find((x) => x.category === c);
                return (
                  <tr key={c}>
                    <td className="px-3 py-2 font-medium">{c}</td>
                    <td className="px-3 py-2 text-right font-mono-num">{fmt(snap.catCounts[c] ?? 0)}</td>
                    <td className="px-3 py-2 text-right font-mono-num">{snap.catMedian[c] !== undefined ? Math.round(snap.catMedian[c] * 10) / 10 : "–"}</td>
                    <td className="px-3 py-2 text-right font-mono-num">{co?.cutoff ?? "–"}</td>
                    <td className="px-3 py-2 text-right font-mono-num">{co?.seats ?? "–"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[12.5px] text-[hsl(var(--muted))]">Median and cut-off out of {max}. OM posts are open merit, for everyone.</p>
      </section>

      <section className="mt-8" aria-labelledby={`toppers-${exam.examKey}`}>
        <h2 id={`toppers-${exam.examKey}`} className="text-[21px]">
          Top shared scores
        </h2>
        <p className="mb-3 mt-1 text-[14.5px] text-[hsl(var(--muted))]">
          {fmt(snap.onLeaderboard)} aspirants joined the leaderboard.
        </p>
        <ol className="surface-card divide-y">
          {snap.board.map((b, i) => (
            <li key={i} className="flex items-center gap-3 px-4 py-2.5 text-[14.5px]">
              <span className="w-5 font-mono-num text-[hsl(var(--muted))]">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate">{b.name}</span>
              <span className="text-[12.5px] text-[hsl(var(--muted))]">{b.category}</span>
              <span className="w-14 text-right font-mono-num font-semibold">{b.score}</span>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
