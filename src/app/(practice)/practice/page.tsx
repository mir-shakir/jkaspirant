import { GroupList, PageHeader, Row } from "@/components/ui";
import { buildMetadata } from "@/lib/seo";
import { papers } from "@/practice/papers";

export const metadata = buildMetadata({
  title: "JKSSB Previous Year Papers: Free Practice Tests with Answers",
  description: "Attempt official JKSSB previous year papers as timed tests, with the official answers, negative marking and a score card against the last cut-offs. Free, no sign-up.",
  canonicalPath: "/practice",
  keywords: ["JKSSB practice test", "JKSSB mock test free", "JKP Constable previous year paper", "JKSSB previous year paper with answers"],
});

export default function PracticeHome() {
  return (
    <div className="page-shell max-w-xl py-6 sm:py-10">
      <PageHeader
        title="Practise with real JKSSB papers"
        lede="Official previous-year papers as timed tests. Answers checked against JKSSB's final answer key, negative marking, and a score card against the last cut-offs."
      />
      <GroupList className="mt-6">
        {papers.map((p) => (
          <Row
            key={p.slug}
            href={`/practice/${p.slug}`}
            title={`${p.searchName} ${p.year} paper`}
            sub={`${p.questions.length} questions · ${p.durationMin / 60} hours · held ${new Date(p.heldOn).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`}
          />
        ))}
      </GroupList>
      <p className="mt-4 text-[13.5px] leading-6 text-[hsl(var(--muted))]">More papers are on the way. Your attempts stay on this phone; nothing to sign up for.</p>
    </div>
  );
}
