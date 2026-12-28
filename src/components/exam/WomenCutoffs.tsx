import { Section } from "@/components/ui";
import { CategoryTable } from "@/components/exam/ExamFactsView";
import { CATEGORIES, type ExamFacts } from "@/content/exams";
import { cutoffListName as listName, womenTables, type WomenRange } from "@/lib/women-cutoff";

const pastYear = (f: ExamFacts) => f.pastCutoffs?.source.match(/of (20\d\d)/)?.[1] ?? "";

/** Expected range per merit list, when the page has one. */
export type WomenExpected = { name?: string; range: WomenRange }[];

const expectedText = (e: WomenExpected) => `We expect the open merit cut-off for women to be around ${e.map((x) => `${x.range.low} to ${x.range.high}${x.name ? ` (${x.name})` : ""}`).join(" and ")}.`;

/** The answer to "and for girls?", in one paragraph. Null when we have nothing official to say. */
export function womenAnswer(f: ExamFacts, expected: WomenExpected = []): string | null {
  const om = womenTables(f)
    .map((t) => ({ name: listName(t.label), row: t.rows.find((r) => r[0] === "OM") }))
    .filter((x) => x.row && x.row[1] !== null && x.row[2] !== null);
  const quota = f.womenQuota ? `${f.womenQuota} of the posts are earmarked for women.` : "";
  const past = om.length
    ? `In the ${pastYear(f)} recruitment women had their own list: the open merit (OM) cut-off for women was ${om.map((x) => `${x.row![2]} (${x.name})`).join(" and ")}, against ${om.map((x) => x.row![1]).join(" and ")} on the main list, out of ${f.pastCutoffs!.outOf}.`
    : "";
  return [expected.length ? expectedText(expected) : "", past, quota].filter(Boolean).join(" ") || null;
}

/** Women's quota and last women's cut-offs, for the exam and expected cut-off pages. */
export function WomenCutoffs({ facts, expected = [] }: { facts: ExamFacts | null; expected?: WomenExpected }) {
  const answer = facts && womenAnswer(facts, expected);
  if (!facts || !answer) return null;
  const tables = womenTables(facts);
  return (
    <Section title={tables.length > 0 ? (expected.length ? "Cut-off for women" : `Cut-off for women, ${pastYear(facts)}`) : "Posts for women"} id="women">
      <p className="text-[14.5px] leading-6">{answer}</p>
      {tables.length > 0 && (
        <div className="mt-3">
          {expected.length > 0 && <p className="mb-2 text-[13px] text-[hsl(var(--muted))]">Every category, last time ({pastYear(facts)})</p>}
          <CategoryTable columns={tables.map((t) => `${listName(t.label)}, women`)} values={tables.map((t) => CATEGORIES.map((c) => t.rows.find((r) => r[0] === c)?.[2] ?? null))} />
        </div>
      )}
    </Section>
  );
}
