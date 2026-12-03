// The one thing most aspirants care about right now. Shown at the top of the
// homepage. Operator sessions edit this when a stage moves and commit.
// Set to `null` when nothing is hot; the homepage then leads with updates.

export type StageStatus = "done" | "current" | "upcoming";

export interface Spotlight {
  /** Short label for the exam, e.g. "JKSSB FAA 2026" */
  exam: string;
  /** What is true right now, in a few words. This is the headline. */
  headline: string;
  /** One line of context under the headline. */
  detail: string;
  stages: { label: string; status: StageStatus }[];
  primaryCta: { href: string; label: string };
  secondaryCta?: { href: string; label: string };
}

export const spotlight: Spotlight | null = {
  exam: "JK Police SI 2026",
  headline: "Provisional answer key is out.",
  detail: "Check your answers · objections closed 2 Dec · final key awaited · 669 posts",
  stages: [
    { label: "Applied", status: "done" },
    { label: "Admit card", status: "done" },
    { label: "Exam", status: "done" },
    { label: "Answer key", status: "current" },
    { label: "Result", status: "upcoming" },
  ],
  primaryCta: { href: "/tools/jk-police-sub-inspector-rank-predictor", label: "Check your rank" },
  secondaryCta: { href: "/notifications/jk-police-si-provisional-answer-key-2026", label: "Answer key & objections" },
};
