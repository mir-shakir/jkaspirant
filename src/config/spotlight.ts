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
  headline: "Executive answer key is out. Check your expected rank.",
  detail: "Objections from 14 Dec · Armed/IRP & SDRF 20 Dec (admit card 17 Dec) · Telecom 27 Dec · Photographer 30 Dec",
  stages: [
    { label: "Applied", status: "done" },
    { label: "Admit card", status: "done" },
    { label: "Exam", status: "done" },
    { label: "Answer key", status: "done" },
    { label: "Result", status: "current" },
  ],
  primaryCta: { href: "/exams/constable-executive/expected-cut-off", label: "Check your rank" },
  secondaryCta: { href: "/notifications/jkp-constable-executive-provisional-answer-key-2026", label: "Answer key & objections" },
};
