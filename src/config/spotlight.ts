// The one thing most aspirants care about right now. Shown at the top of the
// homepage. Operator sessions edit this when a stage moves and commit.
// Set to `null` when nothing is hot; the homepage then leads with updates.

export type StageStatus = "done" | "current" | "upcoming";

export interface Spotlight {
  /** Short label for the exam, e.g. "JKSSB FAA 2026" */
  exam: string;
  /** Key of liveExams. The checker uses it to tell when the card has gone stale. */
  examSlug?: string;
  /** What is true right now, in a few words. This is the headline. */
  headline: string;
  /** One line of context under the headline. */
  detail: string;
  stages: { label: string; status: StageStatus }[];
  primaryCta: { href: string; label: string };
  secondaryCta?: { href: string; label: string };
}

export const spotlight: Spotlight | null = {
  exam: "JKP Constable Telecom & Photographer 2026",
  examSlug: "constable-telecom-photographer",
  headline: "Constable Telecom and Photographer exams are postponed.",
  detail: "No exam on 30 or 31 December · new dates awaited",
  stages: [
    { label: "Admit card", status: "done" },
    { label: "New date", status: "current" },
    { label: "Exam", status: "upcoming" },
    { label: "Answer key", status: "upcoming" },
    { label: "Result", status: "upcoming" },
  ],
  primaryCta: { href: "/notifications/jkp-constable-telecom-photographer-exam-postponed-2026", label: "Read the notice" },
  secondaryCta: { href: "/practice/jkp-constable-telecom-2024", label: "Practise the 2024 paper" },
};
