import { Breadcrumb } from "@/components/Breadcrumb";
import { GroupList, PageHeader, Row, Section } from "@/components/ui";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { SUBJECTS, bankSize, topics } from "@/practice/bank";

export const metadata = buildMetadata({
  title: "JKSSB Questions by Topic with Answers: Maths, Reasoning, English, J&K GK",
  description: `${bankSize.toLocaleString("en-IN")} questions from official JKSSB papers, sorted by topic, with answers checked against JKSSB's keys. Read them or take a quick quiz.`,
  canonicalPath: "/practice/topics",
  keywords: ["JKSSB topic wise questions", "JKSSB maths questions", "JKSSB reasoning questions", "J&K GK questions"],
});

export default function TopicsPage() {
  const crumbs = [
    { name: "Practice", path: "/practice" },
    { name: "Topics", path: "/practice/topics" },
  ];
  return (
    <div className="page-shell max-w-xl py-4 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd(crumbs)) }} />
      <Breadcrumb items={crumbs} />
      <PageHeader title="JKSSB questions by topic" lede="Every question was asked in a real JKSSB paper. Pick a topic to read them with answers, or take a quick quiz." />
      {SUBJECTS.map((s) => {
        const list = topics.filter((t) => t.subject === s.title);
        return list.length ? (
          <Section key={s.title} title={s.title}>
            <GroupList>
              {list.map((t) => (
                <Row key={t.slug} href={`/practice/topics/${t.slug}`} title={t.title} sub={`${t.questions.length} questions`} />
              ))}
            </GroupList>
          </Section>
        ) : null;
      })}
    </div>
  );
}
