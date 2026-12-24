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
  exam: "JKP SI Telecom 2026",
  headline: "SI Telecom answer key out. Check your expected rank.",
  detail: "Armed/IRP & SDRF: answer key out · Photographer 30 Dec (admit card 27 Dec) · Constable Telecom moved to 31 Dec (admit card 28 Dec)",
  stages: [
    { label: "Applied", status: "done" },
    { label: "Admit card", status: "done" },
    { label: "Exam", status: "done" },
    { label: "Answer key", status: "done" },
    { label: "Result", status: "current" },
  ],
  primaryCta: { href: "/exams/sub-inspector-telecom/expected-cut-off", label: "Check your rank" },
  secondaryCta: { href: "/exams/constable-armed-irp-sdrf/expected-cut-off", label: "Armed/IRP & SDRF rank predictor" },
};
