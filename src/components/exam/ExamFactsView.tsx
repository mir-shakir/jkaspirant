import { GroupList, Row, Section } from "@/components/ui";
import { fmtDuration } from "@/practice/types";
import { CATEGORIES, type ExamFacts } from "@/content/exams";

// Renders the verified facts of one exam: answer first (at a glance), then the
// details people come for, long text collapsed. No links inside text: every
// link is a Row.

const fmt = (n: number) => n.toLocaleString("en-IN");
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`surface-card p-4 ${className}`}>{children}</div>;
}

function Pairs({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="divide-y text-[14.5px]">
      {rows.map(([k, v], i) => (
        <div key={i} className="flex gap-3 py-2 first:pt-0 last:pb-0">
          {k && <dt className="w-[38%] shrink-0 text-[hsl(var(--muted))] sm:w-44">{cap(k)}</dt>}
          <dd className="min-w-0 flex-1">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Categories down the side, one column per table; fits a phone screen. */
export function CategoryTable({
  columns,
  values,
  unit,
}: {
  columns: string[];
  values: (string | number | null)[][]; // [column][category]
  unit?: string;
}) {
  return (
    <div className="surface-card overflow-x-auto">
      <table className="w-full text-[14px]">
        <thead>
          <tr className="border-b text-left text-[12px] text-[hsl(var(--muted))]">
            <th className="px-3 py-2 font-medium">Category</th>
            {columns.map((c) => (
              <th key={c} className="px-3 py-2 text-right font-medium">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {CATEGORIES.map((cat, i) => (
            <tr key={cat}>
              <td className="px-3 py-2 font-medium">{cat}</td>
              {values.map((col, j) => (
                <td key={j} className="px-3 py-2 text-right font-mono-num">
                  {col[i] === null || col[i] === undefined ? "–" : typeof col[i] === "number" ? fmt(col[i] as number) : col[i]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {unit && <p className="border-t px-3 py-2 text-[12px] text-[hsl(var(--muted))]">{unit}</p>}
    </div>
  );
}

/** True when a "29 Nov 2026 ..." style value is today or later (IST). Undated text counts as current.
 *  Several dates ("28 Feb 2027 (Telecom), 9 Mar 2027 (Executive)") count until the last one; brackets are history. */
function upcoming(value: string) {
  if (!/^\d{1,2} [A-Z][a-z]{2} \d{4}/.test(value)) return true;
  const m = value.replace(/\([^)]*\)/g, "").match(/\d{1,2} [A-Z][a-z]{2} \d{4}/g)!;
  const today = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  today.setHours(0, 0, 0, 0);
  return new Date(m[m.length - 1]) >= today;
}

/** While a form is open or coming: the conditions that cancel an application, in plain words. */
export function applyRules(facts: ExamFacts): string[] {
  const last = facts.dates.find(([k]) => k === "Last date to apply")?.[1];
  if (!facts.standardRules || !last || !upcoming(last)) return [];
  const dates = last.replace(/\([^)]*\)/g, "").match(/\d{1,2} [A-Z][a-z]{2} \d{4}/g) ?? [];
  const by = dates.length === 1 ? `${dates[0]}, the last date to apply` : "the last date of the form you fill";
  return [
    `You must have the qualification by ${by}. If your final result comes later, you can't apply this time.`,
    "Keep your category certificate ready: it is uploaded with the form, and JKSSB gives no second chance.",
    "The fee is not refunded, and you can't change the form or your preferences after you submit it.",
  ];
}

/** "Graduates, typing 35 words a minute · age up to 40, reserved 43 · ₹700" */
export function applyLine(facts: ExamFacts) {
  const max = (re: RegExp) => facts.age?.rows?.find(([k]) => re.test(k))?.[1];
  const om = max(/^OM$|all categories/i);
  const reserved = max(/^SC/);
  return [facts.needs, om && `age up to ${om}${reserved ? `, reserved ${reserved}` : ""}`, facts.fee?.[0]?.[1]].filter(Boolean).join(" · ");
}

export function AtAGlance({ facts }: { facts: ExamFacts }) {
  const lastDate = facts.dates.find(([k, v]) => (k === "Last date to apply" || k === "Applications open") && upcoming(v));
  const examDate = facts.dates.filter(([k]) => k.startsWith("Exam"));
  const rows: [string, string][] = [["Posts", fmt(facts.postsTotal)]];
  for (const [k, v] of examDate) rows.push([k, v]);
  if (lastDate) rows.push(lastDate);
  if (facts.pay) rows.push(["Pay", facts.pay]);
  if (facts.pattern) rows.push(["Paper", `${facts.pattern.total} marks · −${facts.pattern.negative} per wrong answer`]);
  rows.push(["Advertisement", `${facts.advert.no}, dated ${facts.advert.date}${facts.advert.items ? ` · Item ${facts.advert.items}` : ""}`]);
  return (
    <Card className="mt-5">
      <h2 className="mb-3 text-[17px] leading-tight">At a glance</h2>
      <Pairs rows={rows} />
      {facts.status && <p className="mt-3 border-t pt-3 text-[14px]">{facts.status}</p>}
    </Card>
  );
}

/** `afterSyllabus`: what the last paper asked, from the exam page (this file must not import the papers). */
export function ExamFactsView({ facts, afterSyllabus }: { facts: ExamFacts; afterSyllabus?: React.ReactNode }) {
  const p = facts.pattern;
  const rules = applyRules(facts);
  const sectionTotal = p ? p.sections.reduce((s, [, n]) => s + n, 0) : 0;

  return (
    <>
      {facts.timeline && (
        <Section title="What's official so far" id="timeline">
          <GroupList>
            {facts.timeline.items.map((t, i) => (
              <Row key={i} href={t.href} external={/^https?:/.test(t.href)} title={t.title} sub={t.date} />
            ))}
          </GroupList>
          {facts.timeline.next && <p className="mt-2 text-[14px] text-[hsl(var(--muted))]">{facts.timeline.next}</p>}
        </Section>
      )}

      <Section title="Important dates" id="dates">
        <Card>
          <Pairs rows={facts.dates} />
        </Card>
      </Section>

      <Section title={`Posts: ${fmt(facts.postsTotal)}`} id="posts">
        {facts.postsNote && <p className="mb-2 text-[14px] text-[hsl(var(--muted))]">{facts.postsNote}</p>}
        {facts.postList && (
          <Card className="mb-3">
            <Pairs rows={facts.postList.map(([k, n]) => [k, fmt(n)])} />
          </Card>
        )}
        {facts.postTables.length > 0 && (
          // More than four columns don't fit a phone: three to a table.
          <div className="space-y-3">
            {(facts.postTables.length > 4 ? [facts.postTables.slice(0, 3), facts.postTables.slice(3)] : [facts.postTables]).map((tables, i) => (
              <CategoryTable key={i} columns={tables.map((t) => t.label)} values={tables.map((t) => t.counts)} />
            ))}
          </div>
        )}
      </Section>

      <Section title="Who can apply" id="eligibility">
        <Card>
          <Pairs
            rows={[
              ...(facts.qualification ?? []).map(([k, v]): [string, string] => [k ? `Qualification (${k})` : "Qualification", v]),
              ...(facts.age
                ? [[`Age (as on ${facts.age.asOn})`, [facts.age.min ? `Minimum ${facts.age.min}` : "", ...(facts.age.rows ?? []).map(([k, v]) => `maximum ${v} (${k})`)].filter(Boolean).join(" · ")] as [string, string]]
                : []),
              ...(facts.fee ? [["Application fee", facts.fee.map(([k, v]) => `${v} (${k})`).join(" · ")] as [string, string]] : []),
            ]}
          />
          {facts.age?.note && <p className="mt-3 border-t pt-3 text-[13px] text-[hsl(var(--muted))]">{facts.age.note}</p>}
          {rules.length > 0 && (
            <div className="mt-3 border-t pt-3">
              <h3 className="text-[15px] font-semibold">Before you apply</h3>
              <ul className="mt-1.5 list-disc space-y-1.5 pl-5 text-[14.5px]">
                {rules.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      </Section>

      <Section title="Exam pattern" id="pattern">
        {p ? (
          <>
            <p className="mb-2 text-[14.5px]">
              {[p.questions && `${p.questions} questions`, `${p.total} marks`, p.durationMin && fmtDuration(p.durationMin), `−${p.negative} for each wrong answer`].filter(Boolean).join(" · ")}
            </p>
            <div className="surface-card overflow-hidden">
              <table className="w-full text-[14px]">
                <thead>
                  <tr className="border-b text-left text-[12px] text-[hsl(var(--muted))]">
                    <th className="px-3 py-2 font-medium">Section</th>
                    <th className="px-3 py-2 text-right font-medium">{p.sectionUnit === "questions" ? "Questions" : "Marks"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {p.sections.map(([name, n]) => (
                    <tr key={name}>
                      <td className="px-3 py-2">{name}</td>
                      <td className="px-3 py-2 text-right font-mono-num">{n}</td>
                    </tr>
                  ))}
                  <tr className="font-semibold">
                    <td className="px-3 py-2">Total</td>
                    <td className="px-3 py-2 text-right font-mono-num">{sectionTotal}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-[13px] text-[hsl(var(--muted))]">Objective multiple choice, OMR sheet, questions in English.</p>
          </>
        ) : (
          <Card>
            <p className="text-[14.5px]">{facts.syllabusNote === "To be notified" ? "JKSSB hasn't published the syllabus yet. It usually comes out separately, before the exam date is announced." : facts.syllabusNote}</p>
            {facts.negativeText && <p className="mt-2 text-[14px] text-[hsl(var(--muted))]">Negative marking: {facts.negativeText.toLowerCase()}.</p>}
          </Card>
        )}
      </Section>

      {facts.expectedSyllabus && !facts.syllabus && (
        <Section title="Expected syllabus" id="expected-syllabus">
          <p className="mb-3 text-[14.5px] leading-6 text-[hsl(var(--muted))]">{facts.expectedSyllabus.intro}</p>
          <p className="mb-2 text-[15px] font-medium">{facts.expectedSyllabus.paper}</p>
          <div className="surface-card divide-y">
            {facts.expectedSyllabus.sections.map((s) => (
              <div key={s.name} className="px-4 py-3">
                <p className="flex items-baseline justify-between gap-3">
                  <span className="text-[15px] font-medium">{s.name}</span>
                  <span className="shrink-0 font-mono-num text-[13px] text-[hsl(var(--muted))]">{s.marks} marks</span>
                </p>
                <p className="mt-1 text-[14px] leading-6 text-[hsl(var(--muted))]">{s.topics.join(", ")}</p>
              </div>
            ))}
          </div>
          <GroupList className="mt-3">
            <Row href={facts.expectedSyllabus.pdf} external title={facts.expectedSyllabus.pdfLabel ?? "2025 syllabus notice (PDF)"} sub={facts.expectedSyllabus.source} />
          </GroupList>
        </Section>
      )}

      {facts.syllabus && (
        <Section title="Syllabus" id="syllabus">
          <p className="mb-2 text-[14px] text-[hsl(var(--muted))]">{facts.syllabus.intro ?? "Topics for each section, from the official syllabus notice."} Tap a section to open it.</p>
          <div className="border-y">
            {facts.syllabus.sections.map((s) => (
              <details key={s.name} className="group border-b last:border-b-0">
                <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 py-2 [&::-webkit-details-marker]:hidden">
                  <span>
                    <span className="block text-[15px] font-medium leading-snug">{s.name}</span>
                    <span className="block text-[13px] text-[hsl(var(--muted))]">
                      {s.questions} questions · {s.marks} marks
                    </span>
                  </span>
                  <span className="text-xl leading-none text-[hsl(var(--muted))] transition-transform group-open:rotate-45">+</span>
                </summary>
                <div className="space-y-2 pb-4 text-[14.5px] leading-6">
                  {s.topics.map(([label, text], i) => (
                    <p key={i}>
                      {label && <strong>{label}: </strong>}
                      {text}
                    </p>
                  ))}
                </div>
              </details>
            ))}
          </div>
          {facts.syllabus.note && <p className="mt-2 text-[13px] text-[hsl(var(--muted))]">{facts.syllabus.note}</p>}
          {facts.syllabus.pages && (
            <GroupList className="mt-3">
              <Row href={facts.syllabus.source} external title="Official syllabus (PDF)" sub={`This post is on pages ${facts.syllabus.pages}`} />
            </GroupList>
          )}
        </Section>
      )}

      {afterSyllabus}

      {(facts.selection?.length || facts.physical || facts.extras.length > 0 || facts.weightage) && (
        <Section title="How selection works" id="selection">
          <Card>
            {facts.selection && (
              <ol className="list-decimal space-y-1.5 pl-5 text-[14.5px]">
                {facts.selection.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            )}
            {facts.extras.length > 0 && (
              <div className={facts.selection ? "mt-3 border-t pt-3" : ""}>
                <Pairs rows={facts.extras} />
              </div>
            )}
            {facts.weightage && (
              <div className="mt-3 border-t pt-3">
                <p className="mb-2 text-[13px] text-[hsl(var(--muted))]">Marks out of 100 by cadre</p>
                <Pairs rows={facts.weightage} />
              </div>
            )}
          </Card>
          {facts.physical && (
            <details className="group mt-3 border-y">
              <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between text-[15px] font-medium [&::-webkit-details-marker]:hidden">
                Physical standards (PST and PET)
                <span className="text-xl leading-none text-[hsl(var(--muted))] transition-transform group-open:rotate-45">+</span>
              </summary>
              <div className="pb-4">
                <Pairs rows={facts.physical.map(([k, v]) => [k.replace(/_/g, " ").replace("PST", "Standard test,").replace("PET", "Endurance test,"), v])} />
              </div>
            </details>
          )}
        </Section>
      )}

      {facts.lastShortlist && (
        <Section title="Marks in the last exam" id="last-marks">
          <p className="mb-2 text-[14px] text-[hsl(var(--muted))]">
            Exam of {facts.lastShortlist.held}, out of {facts.lastShortlist.outOf}: marks of the people called for document verification, about three for each post. The final cut-off will be higher than the lowest marks here.
          </p>
          <CategoryTable columns={["Lowest called", "Highest"]} values={[1, 2].map((i) => facts.lastShortlist!.rows.map((r) => r[i] as number | null))} />
        </Section>
      )}

      {facts.pastCutoffs && (
        <Section title="Past cut-offs" id="cut-offs">
          <p className="mb-2 text-[14px] text-[hsl(var(--muted))]">
            Lowest marks selected in each category, out of {facts.pastCutoffs.outOf}. From the {facts.pastCutoffs.source.replace(/^Final/, "final")}.
          </p>
          <CategoryTable
            columns={facts.pastCutoffs.tables.map((t) => t.label)}
            values={facts.pastCutoffs.tables.map((t) => CATEGORIES.map((c) => t.rows.find((r) => r[0] === c)?.[1] ?? null))}
          />
          {facts.pastCutoffs.tables.some((t) => t.rows.some((r) => r[2] !== null)) && (
            <details className="group mt-3 border-y">
              <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between text-[15px] font-medium [&::-webkit-details-marker]:hidden">
                Women&apos;s list cut-offs
                <span className="text-xl leading-none text-[hsl(var(--muted))] transition-transform group-open:rotate-45">+</span>
              </summary>
              <div className="pb-4">
                <CategoryTable
                  columns={facts.pastCutoffs.tables.map((t) => t.label)}
                  values={facts.pastCutoffs.tables.map((t) => CATEGORIES.map((c) => t.rows.find((r) => r[0] === c)?.[2] ?? null))}
                />
              </div>
            </details>
          )}
          {facts.pastCutoffs.note && <p className="mt-2 text-[13px] text-[hsl(var(--muted))]">{facts.pastCutoffs.note}</p>}
        </Section>
      )}

      <Section title="Official documents" id="documents">
        <GroupList>
          {facts.docs.map((d) => (
            <Row key={d.url} href={d.url} external title={d.label} sub="jkssb.nic.in" />
          ))}
          {facts.pastCutoffs && <Row href={facts.pastCutoffs.pdf} external title="Past final selection list (PDF)" sub="jkssb.nic.in" />}
          {facts.papers.map((d) => (
            <Row key={d.url} href={d.url} external title={`Previous paper: ${d.title}`} sub="jkssb.nic.in" />
          ))}
          <Row href={`/contact?page=${encodeURIComponent(`/exams/${facts.slug}`)}`} title="Contact us" sub="Questions or corrections about this page" />
        </GroupList>
        <p className="mt-3 text-[12.5px] text-[hsl(var(--muted))]">
          Checked against the official JKSSB documents on {new Date(facts.checked).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}. If JKSSB issues a change, the notice wins.
        </p>
      </Section>
    </>
  );
}
