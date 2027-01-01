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
  exam: "JKSSB Junior Assistant 2027",
  examSlug: "junior-assistant",
  // Right before, on and after 5 January, until the forms close on 3 February.
  headline: "Junior Assistant: apply from 5 January to 3 February.",
  detail: "409 posts · graduates who can type · exam November–December 2027",
  stages: [
    { label: "Forms", status: "current" },
    { label: "Written exam", status: "upcoming" },
    { label: "Type test", status: "upcoming" },
    { label: "Selection", status: "upcoming" },
  ],
  primaryCta: { href: "/exams/junior-assistant#eligibility", label: "Can I apply?" },
  secondaryCta: { href: "/practice/jkssb-junior-assistant-2026", label: "Practise the 2026 paper" },
};
