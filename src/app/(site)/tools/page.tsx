import { Breadcrumb } from "@/components/Breadcrumb";
import { GroupList, PageHeader, Row, Section } from "@/components/ui";
import { paperGroups } from "@/practice/papers";
import { buildMetadata, buildBreadcrumbJsonLd } from "@/lib/seo";
import { rankExams, toolHref } from "@/config/rank-predictor";

export const metadata = buildMetadata({
  title: "JKSSB Tools — Rank Predictor, Cut-offs, Result Search, Age Checker",
  description: "Tools for JKSSB aspirants: rank predictor, previous cut-offs by category, result search by roll number and an age limit checker. No sign-up.",
  canonicalPath: "/tools",
  keywords: ["JKSSB rank predictor", "JKSSB score calculator", "JKSSB FAA rank predictor"],
});

const breadcrumbItems = [{ name: "Tools", path: "/tools" }];

export default function ToolsPage() {
  // Open first, then the ones still to come, closed ones last.
  const order = (e: (typeof rankExams)[number]) => (e.isOpen ? 0 : e.closedOn ? 2 : 1);
  const open = [...rankExams].sort((a, b) => order(a) - order(b));
  return (
    <div className="page-shell py-4 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd(breadcrumbItems)) }} />
      <Breadcrumb items={breadcrumbItems} />
      <PageHeader title="Tools" lede="Quick to use, no sign-up." />

      <Section title="Rank predictors" className="!mt-6">
        <GroupList>
          {open.map((e) => (
            <Row
              key={e.toolSlug}
              href={toolHref(e)}
              title={`${e.board} ${e.name} ${e.examDate.slice(0, 4)}`}
              sub={
                e.closedOn
                  ? "Closed · expected cut-off by category"
                  : e.isOpen
                    ? "Your score and expected rank in under a minute"
                    : e.early?.byCategory
                      ? "Check your score against the early estimate"
                      : `Locked · opens ${e.opensOn ?? "after the exam"}`
              }
            />
          ))}
        </GroupList>
      </Section>

      <Section title="Mock tests" action={{ href: "/practice", label: "All papers" }}>
        <GroupList>
          <Row href="/daily-quiz" title="Daily quiz" sub="Ten quick questions, new every day" />
          {paperGroups().map((g) => (
            <Row key={g.title} href={g.papers.length > 1 ? "/practice" : `/practice/${g.papers[0].slug}`} title={`${g.title} mock tests`} sub={`${g.papers.length} ${g.papers.length === 1 ? "test" : "tests"} from official papers · detailed report after each test`} />
          ))}
        </GroupList>
      </Section>

      <Section title="Check and look up">
        <GroupList>
          <Row href="/tools/age-checker" title="Age limit checker" sub="Which JKSSB advertisements your age allows" />
          <Row href="/cut-offs" title="Previous cut-offs" sub="Lowest marks selected, for your category" />
          <Row href="/previous-papers" title="Previous question papers" sub="Official JKSSB papers, 2023 to 2026" />
          <Row href="/results" title="Result search" sub="Find your marks by roll number or name" />
        </GroupList>
      </Section>

      <p className="mt-6 text-[13.5px] leading-6 text-[hsl(var(--muted))]">A predictor opens for each major exam on the day it is held.</p>
    </div>
  );
}
