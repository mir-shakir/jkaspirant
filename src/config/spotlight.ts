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
  exam: "JKP Constable Telecom 2026",
  examSlug: "constable-telecom-photographer",
  headline: "Constable Telecom exam on 31 December. Admit card is out.",
  detail: "174 posts · Photographer exam 30 Dec: admit card out",
  stages: [
    { label: "Applied", status: "done" },
    { label: "Admit card", status: "current" },
    { label: "Exam", status: "upcoming" },
    { label: "Answer key", status: "upcoming" },
    { label: "Result", status: "upcoming" },
  ],
  primaryCta: { href: "/notifications/jkp-constable-telecom-admit-card-2026", label: "Get the admit card" },
  secondaryCta: { href: "/practice/jkp-constable-telecom-2024", label: "Practise the 2024 paper" },
};
