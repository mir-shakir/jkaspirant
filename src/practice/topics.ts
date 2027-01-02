import { isDropped, type Paper } from "./types";

// What an official paper asked, counted from its questions' topic tags. Server side and the report only.

export type TopicCount = { topic: string; n: number };

/** Topics with their number of questions, biggest first. */
export function topicCounts(paper: Paper): TopicCount[] {
  const m = new Map<string, number>();
  for (const q of paper.questions) if (q.topic && !isDropped(q)) m.set(q.topic, (m.get(q.topic) ?? 0) + 1);
  return Array.from(m, ([topic, n]) => ({ topic, n })).sort((a, b) => b.n - a.n);
}

/** The few topics that made up 60% of the paper, or null when the questions were spread too thin to say. */
export function mainTopics(counts: TopicCount[]) {
  const all = counts.reduce((s, t) => s + t.n, 0);
  let sum = 0;
  let k = 0;
  while (k < counts.length && sum < all * 0.6) sum += counts[k++].n;
  return k <= 6 ? { k, sum, all } : null;
}

/** A paper whose section names say nothing ("Health Science · 120"): show its topics instead. */
export const oneSection = (paper: Paper) => !paper.mock && paper.sections.length === 1;

/** The official paper of this very post, when its topics help to plan: for "What the 2026 paper asked". */
export const ownPaper = (papers: Paper[], examSlug: string) => papers.find((p) => p.forExams[0] === examSlug && oneSection(p)) ?? null;
