import { GroupList, Row } from "@/components/ui";
import { CategoryTable } from "@/components/exam/ExamFactsView";
import { annualCalendar } from "@/content/annual-calendar";
import { CATEGORIES, getExamFacts, type ExamFacts } from "@/content/exams";

// Police exams have two lines, not one: JKSSB calls six times the posts in each category for the
// physical test, and only then selects. A cut-off page that doesn't say so tells people they failed.

const fmt = (n: number) => n.toLocaleString("en-IN");

/** True when the advertisement has the six-times rule. */
export const callsSixTimes = (f: ExamFacts | null) => !!f?.selection?.some((s) => /6x vacancies|six times the posts/i.test(s));

/** When JKSSB's calendar plans this exam's physical test, e.g. "March 2027". Null without the rule. */
export function physicalTest(examSlug: string): { when: string | null } | null {
  if (!callsSixTimes(getExamFacts(examSlug))) return null;
  const period = annualCalendar.periods.find((p) => p.kind === "physical" && p.groups.some((g) => g.posts.some((x) => x.href === `/exams/${examSlug}`)));
  return { when: period?.when ?? null };
}

/** Right under an expected cut-off: what the number is for, and last time's marks for the physical test. */
export function PhysicalTestNote({ examSlug, link = true }: { examSlug: string; link?: boolean }) {
  const facts = getExamFacts(examSlug);
  if (!callsSixTimes(facts)) return null;
  const call = facts!.physicalCall;
  return (
    <>
      <p className="mt-3 text-[14.5px] leading-6">
        This is the expected cut-off for <strong>final selection</strong>. For the physical test, JKSSB calls six times the posts in each category, so people with lower marks are called too.
      </p>
      {link && call && (
        <GroupList className="mt-3">
          <Row href={`/exams/${examSlug}/previous-cut-off#physical-test`} title="Marks called for the physical test last time" sub={`Open merit from ${call.rows[0][1]} · every category`} />
        </GroupList>
      )}
    </>
  );
}

/** The same as a question. One entry in `lists` per merit list, with its open merit and ST-1 posts. */
export function physicalFaq(examSlug: string, lists: { label?: string; om: number; st1?: number }[]): { q: string; a: string }[] {
  const facts = getExamFacts(examSlug);
  if (!callsSixTimes(facts)) return [];
  const called = lists.map((l) => `${l.label ? `${l.label}: ` : ""}about ${fmt(l.om * 6)} people in open merit${l.st1 ? ` and ${fmt(l.st1 * 6)} in ST-1` : ""}`).join("; ");
  const call = facts!.physicalCall;
  return [
    {
      q: "Will I be called for the physical test (PST/PET) if I am below the cut-off?",
      a: `You may be. JKSSB calls six times the posts in each category, in order of written marks (${called}). The physical test is pass or fail; final selection goes by written marks plus NCC bonus.${call ? ` In the ${call.year} recruitment the lowest open merit marks called were ${call.rows[0][1]} out of ${call.outOf}.` : ""}`,
    },
  ];
}

/** Previous cut-off page: lowest marks called for the physical test, by category. */
export function PhysicalCallSection({ facts }: { facts: ExamFacts }) {
  const call = facts.physicalCall;
  if (!call) return null;
  return (
    <section className="mt-8 scroll-mt-20" id="physical-test" aria-labelledby="physical-test-title">
      <h2 id="physical-test-title" className="text-[21px]">
        Called for the physical test
      </h2>
      <p className="mb-3 mt-1 text-[14.5px] leading-6 text-[hsl(var(--muted))]">
        Lowest marks called for the PST/PET in the {call.year} recruitment, out of {call.outOf}. JKSSB called about six people for each post, so these are lower than the marks selected.
      </p>
      <CategoryTable columns={["Lowest called"]} values={[CATEGORIES.map((c) => call.rows.find((r) => r[0] === c)?.[1] ?? null)]} />
      <p className="mt-2 text-[13.5px] leading-5 text-[hsl(var(--muted))]">
        Women had their own list, down to {call.women}, and SPOs down to {call.spo}. {call.note}
      </p>
      <GroupList className="mt-3">
        <Row href={call.pdf} external title="Official physical test shortlist (PDF)" sub={call.source} />
      </GroupList>
    </section>
  );
}
