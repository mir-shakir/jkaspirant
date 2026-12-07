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
  exam: "JK Police Constable 2026",
  headline: "Executive admit card from 9 Dec, exam on 13 Dec.",
  detail: "Armed/IRP & SDRF 20 Dec · Telecom 27 Dec · Photographer 30 Dec · 2,484 posts",
  stages: [
    { label: "Applied", status: "done" },
    { label: "Admit card", status: "current" },
    { label: "Exam", status: "upcoming" },
    { label: "Answer key", status: "upcoming" },
    { label: "Result", status: "upcoming" },
  ],
  primaryCta: { href: "/notifications/jkp-constable-executive-admit-card-2026", label: "Admit card details" },
  secondaryCta: { href: "/practice/jkp-constable-2024", label: "Practise the 2024 paper" },
};
