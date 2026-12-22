import { Section } from "@/components/ui";
import { CategoryTable } from "@/components/exam/ExamFactsView";
import { CATEGORIES, type ExamFacts } from "@/content/exams";

/** "Division Jammu" -> "Jammu division"; other lists keep their name. */
const listName = (label: string) => label.replace(/^Division (.+)$/, "$1 division").replace(/^Constable \((.+)\)$/, "$1");
const pastYear = (f: ExamFacts) => f.pastCutoffs?.source.match(/of (20\d\d)/)?.[1] ?? "";
const womenTables = (f: ExamFacts) => (f.pastCutoffs?.tables ?? []).filter((t) => t.rows.some((r) => r[2] !== null));

/** The answer to "and for girls?", in one paragraph. Null when we have nothing official to say. */
export function womenAnswer(f: ExamFacts): string | null {
  const om = womenTables(f)
    .map((t) => ({ name: listName(t.label), row: t.rows.find((r) => r[0] === "OM") }))
    .filter((x) => x.row && x.row[1] !== null && x.row[2] !== null);
  const quota = f.womenQuota ? `${f.womenQuota} of the posts are earmarked for women.` : "";
  const past = om.length
    ? `In the ${pastYear(f)} recruitment women had their own list: the open merit (OM) cut-off for women was ${om.map((x) => `${x.row![2]} (${x.name})`).join(" and ")}, against ${om.map((x) => x.row![1]).join(" and ")} on the main list, out of ${f.pastCutoffs!.outOf}.`
    : "";
  return [quota, past].filter(Boolean).join(" ") || null;
}

/** Women's quota and last women's cut-offs, for the exam and expected cut-off pages. */
export function WomenCutoffs({ facts }: { facts: ExamFacts | null }) {
  const answer = facts && womenAnswer(facts);
  if (!facts || !answer) return null;
  const tables = womenTables(facts);
  return (
    <Section title={tables.length > 0 ? `Cut-off for women, ${pastYear(facts)}` : "Posts for women"} id="women">
      <p className="text-[14.5px] leading-6">{answer}</p>
      {tables.length > 0 && (
        <div className="mt-3">
          <CategoryTable columns={tables.map((t) => `${listName(t.label)}, women`)} values={tables.map((t) => CATEGORIES.map((c) => t.rows.find((r) => r[0] === c)?.[2] ?? null))} />
        </div>
      )}
    </Section>
  );
}
