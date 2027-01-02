import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { Attempt } from "@/practice/components/Attempt";
import { fmtDuration, getPaper, papers, relatedPapers, paperLabel, paperName } from "@/practice/papers";
import { calledMarks, cutoffLists } from "@/practice/cutoffs";

export const dynamicParams = false;

export function generateStaticParams() {
  return papers.map((p) => ({ paper: p.slug }));
}

// The test screen itself stays out of search; the paper page is the one to rank.
export function generateMetadata({ params }: { params: { paper: string } }): Metadata {
  const p = getPaper(params.paper);
  if (!p) return {};
  return buildMetadata({
    title: `${paperName(p)} timed test`,
    description: `Attempt the ${paperLabel(p)} in ${fmtDuration(p.durationMin)} with negative marking.`,
    canonicalPath: `/practice/${p.slug}/attempt`,
    noIndex: true,
  });
}

export default function AttemptPage({ params }: { params: { paper: string } }) {
  const p = getPaper(params.paper);
  if (!p) notFound();
  return <Attempt paper={p} lists={cutoffLists(p)} called={calledMarks(p)} more={relatedPapers(p).slice(0, 3).map((x) => ({ slug: x.slug, title: `${paperLabel(x)}`, sub: `${x.questions.length} questions · ${fmtDuration(x.durationMin)}` }))} />;
}
