import { GroupList, PageHeader, Row, Section } from "@/components/ui";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { ContinueRow } from "@/practice/components/ContinueTest";
import { siteConfig } from "@/config/site";
import { fmtDuration, paperBriefs, paperGroups, papers, paperLabel, paperName } from "@/practice/papers";

export const metadata = buildMetadata({
  title: "JKSSB Mock Tests: Free Previous Year Papers with Answers",
  description: "Attempt official JKSSB previous year papers as timed tests, with answers checked against JKSSB's keys, negative marking and a detailed report of your strong and weak areas. Pause any time. Free, no sign-up.",
  canonicalPath: "/practice",
  keywords: ["JKSSB mock test", "JKSSB MTS mock test", "JKSSB practice test", "JKSSB mock test free", "JKP Constable previous year paper", "JKSSB previous year paper with answers"],
});

export default function PracticeHome() {
  const jsonLd = [
    buildBreadcrumbJsonLd([{ name: "Practice", path: "/practice" }]),
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "JKSSB previous year papers with answers",
      url: `${siteConfig.url}/practice`,
      mainEntity: {
        "@type": "ItemList",
        itemListElement: papers.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: `${paperName(p)}${p.mock ? "" : " question paper with answers"}`, url: `${siteConfig.url}/practice/${p.slug}` })),
      },
    },
  ];
  return (
    <div className="page-shell max-w-xl py-6 sm:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHeader
        title="Practise with real JKSSB papers"
        lede="Official previous-year papers as timed tests. Pause any time, and get a detailed report at the end: strong and weak areas, marks lost to wrong answers, and how you compare with the last cut-offs."
      />
      <ContinueRow papers={paperBriefs} className="mt-6" />
      <GroupList className="mt-6">
        <Row href="/daily-quiz" title="Daily quiz" sub="Ten quick questions, new every day" />
        <Row href="/practice/topics" title="Practise by topic" sub="Percentage, reasoning, J&K history and more" />
      </GroupList>

      {paperGroups().map((g) => (
        <Section key={g.title} title={g.title}>
          <GroupList>
            {g.papers.map((p) => (
              <Row
                key={p.slug}
                href={`/practice/${p.slug}`}
                title={`${paperLabel(p)}`}
                sub={`${p.questions.length} questions · ${fmtDuration(p.durationMin)}${p.written ? " · new questions, answers explained" : p.mock ? " · from real JKSSB papers" : ` · held ${new Date(p.heldOn).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`}`}
              />
            ))}
          </GroupList>
        </Section>
      ))}
      <p className="mt-4 text-[13.5px] leading-6 text-[hsl(var(--muted))]">More papers are on the way. Your attempts stay on this phone; nothing to sign up for.</p>
    </div>
  );
}
