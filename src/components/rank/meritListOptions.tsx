import { CutoffCard } from "@/components/rank/CutoffCard";
import { PhysicalTestNote, physicalTest } from "@/components/exam/PhysicalCall";
import { expectedWomen } from "@/lib/women-cutoff";
import { CategoryTable, roundCut } from "@/components/rank/CutoffSections";
import type { MeritListOption } from "@/components/rank/MeritLists";
import type { RankExamConfig } from "@/config/rank-predictor";
import { getCutoffStats } from "@/lib/queries/rank";
import { expectedCutoffs } from "@/lib/rank";

/**
 * "Jammu division", not "Jammu": on its own "Jammu and Kashmir" reads as the
 * whole UT, so a merit list is always named with "division".
 */
export const listLabel = (t: RankExamConfig) => (t.list === "Jammu" || t.list === "Kashmir" ? `${t.list} division` : t.list ?? t.name);

/** Server side: the data for MeritLists, one entry per open merit list of an exam. */
export async function meritListOptions(lists: RankExamConfig[]) {
  const results = await Promise.all(
    lists.map(async (t) => {
      const data = await getCutoffStats(t.examKey);
      return { t, data, cutoffs: expectedCutoffs(t, data?.stats ?? null, data?.catCounts ?? {}) };
    })
  );
  const omNumber = (r: (typeof results)[number]) => {
    const v = r.cutoffs.find((c) => c.category === "OM")?.cutoff;
    return v === undefined ? undefined : roundCut(v);
  };
  const omOf = (r: (typeof results)[number]) => String(omNumber(r) ?? "–");
  const options: MeritListOption[] = results.map((r) => {
    const max = r.t.totalQuestions * r.t.marksPerCorrect;
    return {
      key: r.t.list ?? r.t.examKey,
      label: listLabel(r.t),
      sub: `${r.t.posts} posts · OM ${omOf(r)}`,
      exam: {
        examKey: r.t.examKey,
        name: r.t.name,
        totalQuestions: r.t.totalQuestions,
        marksPerCorrect: r.t.marksPerCorrect,
        negativePerWrong: r.t.negativePerWrong,
        posts: r.t.posts,
        openSeats: r.t.openSeats,
        reserved: r.t.reserved,
        registered: r.t.registered,
        appeared: r.t.appeared,
        categories: r.t.categories,
        model: r.t.model,
        answerKeyReleased: r.t.answerKeyReleased,
        physicalTest: physicalTest(r.t.examSlug),
      },
      cutoffs: (
        <>
          <p className="mb-3 text-[13px] text-[hsl(var(--muted))]">
            {listLabel(r.t)} · {r.t.posts} posts
          </p>
          <CutoffCard
            examLabel={`${r.t.searchName ?? `${r.t.board} ${r.t.name}`} ${r.t.examDate.slice(0, 4)}`}
            cutoffs={r.cutoffs.map((c) => ({ ...c, cutoff: roundCut(c.cutoff) }))}
            shared={r.data?.stats.total ?? 0}
            updatedAt={new Date()}
            outOf={max}
            women={expectedWomen(r.t, omNumber(r))}
          />
          <PhysicalTestNote examSlug={r.t.examSlug} />
          <CategoryTable exam={r.t} data={r.data} cutoffs={r.cutoffs} headingId={`table-${r.t.examKey}`} />
        </>
      ),
    };
  });
  return { options, omByList: results.map((r) => ({ label: listLabel(r.t), om: omOf(r), shared: r.data?.stats.total ?? 0, women: expectedWomen(r.t, omNumber(r)) })) };
}
