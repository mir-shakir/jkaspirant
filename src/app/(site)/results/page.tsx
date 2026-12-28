import { Breadcrumb } from "@/components/Breadcrumb";
import { GroupList, PageHeader, Row } from "@/components/ui";
import { buildMetadata, buildBreadcrumbJsonLd } from "@/lib/seo";
import { resultName, resultSheets, resultState } from "@/content/results";

export const revalidate = 3600; // a new page appears on the exam day by itself

export const metadata = buildMetadata({
  title: "JKSSB Results: Search by Roll Number or Name",
  description: "Find your JKSSB marks and rank quickly without opening large result PDFs.",
  canonicalPath: "/results",
});

export default function ResultsPage() {
  const breadcrumbItems = [{ name: "Results", path: "/results" }];
  return (
    <div className="page-shell py-4 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd(breadcrumbItems)) }} />
      <Breadcrumb items={breadcrumbItems} />
      <PageHeader title="Results" lede="Search a result by roll number or name. No 300-page PDFs." />
      <GroupList className="mt-6">
        {/* Results still to come first: they are what people are looking for now. */}
        {[...resultSheets().filter((s) => resultState(s) !== "out"), ...resultSheets().filter((s) => resultState(s) === "out")].map((s) => {
          const state = resultState(s);
          const sub =
            state === "awaited"
              ? `Not declared yet · exam ${s.examDate}`
              : state === "declared"
                ? `Declared${s.declared ? ` ${s.declared}` : ""} · official PDF`
                : `${s.declared ? `Declared ${s.declared}` : `Exam ${s.examDate}`} · ${s.rows.length.toLocaleString("en-IN")} candidates`;
          return <Row key={s.slug} href={`/results/${s.slug}`} title={state === "out" ? `${s.title} result` : `${resultName(s)} result ${s.examDate.slice(-4)}`} sub={sub} />;
        })}
      </GroupList>
    </div>
  );
}
