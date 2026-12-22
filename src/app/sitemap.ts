import { topics } from "@/practice/bank";
import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { rankExams, toolHref, cutoffPageExams, cutoffPageLists } from "@/config/rank-predictor";
import { examFacts } from "@/content/exams";
import { resultSheets } from "@/content/results";
import { papers as practicePapers, practiceUpdated } from "@/practice/papers";
import { getAllExams, getExamSections } from "@/lib/queries/exams";
import { getAllPublishedNotifications } from "@/lib/queries/notifications";

// Built from what the site actually shows: live exams, visible updates and
// rank tools. Exam tabs with no content are left out (those pages 404).
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = (path: string) => `${siteConfig.url}${path}`;
  const now = new Date();

  const [exams, updates] = await Promise.all([getAllExams(), getAllPublishedNotifications()]);
  // Real "last changed" dates, so search engines can trust lastmod.
  const dateOf = (n: (typeof updates)[number]) => new Date(n.updated_at ?? n.published_at ?? 0);
  const newest = updates.reduce((d, n) => (dateOf(n) > d ? dateOf(n) : d), new Date(0));
  const contentChanged = newest.getTime() > 0 ? newest : now;
  const examChanged = (slug: string) =>
    updates.filter((n) => n.exam?.slug === slug).reduce((d, n) => (dateOf(n) > d ? dateOf(n) : d), new Date(0));

  const examTabs = await Promise.all(
    exams.map(async (exam) => {
      const s = await getExamSections(exam.id);
      const tabs: [string, number][] = [
        ["syllabus", s.syllabus],
        ["previous-papers", s.papers],
        ["cut-offs", s.cutoffs],
        ["important-dates", s.dates],
      ];
      return tabs.filter(([, n]) => n > 0).map(([tab]) => ({ url: url(`/exams/${exam.slug}/${tab}`) }));
    }),
  );

  return [
    { url: url("/"), lastModified: contentChanged, changeFrequency: "hourly", priority: 1 },
    { url: url("/notifications"), lastModified: contentChanged, changeFrequency: "hourly", priority: 0.9 },
    { url: url("/exams"), lastModified: contentChanged, changeFrequency: "daily", priority: 0.8 },
    { url: url("/calendar"), lastModified: contentChanged, changeFrequency: "daily", priority: 0.7 },
    { url: url("/about"), changeFrequency: "monthly", priority: 0.4 },
    { url: url("/privacy"), changeFrequency: "yearly", priority: 0.2 },
    { url: url("/contact"), changeFrequency: "yearly", priority: 0.3 },
    { url: url("/tools"), changeFrequency: "weekly", priority: 0.7 },
    { url: url("/practice"), lastModified: practiceUpdated, changeFrequency: "weekly", priority: 0.7 },
    { url: url("/practice/daily"), lastModified: now, changeFrequency: "daily" as const, priority: 0.8 },
    { url: url("/practice/topics"), lastModified: practiceUpdated, changeFrequency: "weekly" as const, priority: 0.7 },
    ...topics.map((t) => ({ url: url(`/practice/topics/${t.slug}`), lastModified: practiceUpdated, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...practicePapers.map((p) => ({ url: url(`/practice/${p.slug}`), lastModified: practiceUpdated, changeFrequency: "monthly" as const, priority: 0.8 })),
    // Per-list tools that redirect to the one expected cut-off page are left out.
    ...rankExams
      .filter((t) => toolHref(t) === `/tools/${t.toolSlug}`)
      .map((t) => ({ url: url(`/tools/${t.toolSlug}`), ...(t.isOpen ? { lastModified: now } : {}), changeFrequency: (t.isOpen ? "hourly" : "weekly") as "hourly" | "weekly", priority: 0.9 })),
    ...cutoffPageExams()
      .map((slug) => cutoffPageLists(slug)[0])
      // Open predictors change every hour; a locked page only changes when it opens.
      .map((t) => ({ url: url(`/exams/${t.examSlug}/expected-cut-off`), ...(rankExams.some((x) => x.examSlug === t.examSlug && x.isOpen) ? { lastModified: now } : {}), changeFrequency: (t.closedOn ? "weekly" : t.isOpen ? "hourly" : "daily") as "hourly" | "daily" | "weekly", priority: 0.9 })),
    ...Object.values(examFacts)
      .filter((f) => f.pastCutoffs)
      .map((f) => ({ url: url(`/exams/${f.slug}/previous-cut-off`), changeFrequency: "monthly" as const, priority: 0.8 })),
    ...exams.map((e) => {
      const changed = examChanged(e.slug);
      return { url: url(`/exams/${e.slug}`), ...(changed.getTime() > 0 ? { lastModified: changed } : {}), changeFrequency: "daily" as const, priority: 0.8 };
    }),
    ...examTabs.flat(),
    { url: url("/tools/age-checker"), changeFrequency: "weekly" as const, priority: 0.7 },
    { url: url("/cut-offs"), changeFrequency: "weekly" as const, priority: 0.8 },
    { url: url("/previous-papers"), changeFrequency: "weekly" as const, priority: 0.7 },
    { url: url("/results"), changeFrequency: "weekly" as const, priority: 0.6 },
    ...resultSheets.map((s) => ({ url: url(`/results/${s.slug}`), changeFrequency: "monthly" as const, priority: 0.7 })),
    ...updates.map((n) => ({
      url: url(`/notifications/${n.slug}`),
      lastModified: new Date(n.updated_at ?? n.published_at ?? now),
      priority: 0.7,
    })),
  ];
}
