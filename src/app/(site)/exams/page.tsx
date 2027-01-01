import { Metadata } from "next";
import { Breadcrumb } from "@/components/Breadcrumb";
import { GroupList, PageHeader, Row, Section } from "@/components/ui";
import { buildMetadata, buildBreadcrumbJsonLd } from "@/lib/seo";
import { getAllExams } from "@/lib/queries/exams";
import { examStatus, liveExams } from "@/config/exams";
import { getResultForExam, resultState } from "@/content/results";
import { todayIST, upcomingEvents } from "@/content/calendar";
import { formWindows } from "@/lib/calendar-wall";

export const revalidate = 1800;

export const metadata: Metadata = buildMetadata({
  title: "Exams — JKSSB Updates, Dates and Tools",
  description: "The JKSSB exams JK Aspirant is covering right now, with the latest updates, dates and tools for each.",
  canonicalPath: "/exams",
});

export default async function ExamsPage() {
  const exams = await getAllExams();
  const breadcrumbItems = [{ name: "Exams", path: "/exams" }];
  const listed = exams.filter((exam) => !liveExams[exam.slug]?.unlisted);
  // Four groups that sort themselves by date: what to do now comes first, exams already held come last.
  const today = todayIST();
  const examAhead = (slug: string) => upcomingEvents().some((e) => e.kind === "exam" && e.examSlug === slug);
  const dated = listed.filter((exam) => examAhead(exam.slug));
  const open = formWindows(today).filter((w) => !w.opens || w.opens <= today).map((w) => w.examSlug);
  const apply = listed.filter((exam) => !dated.includes(exam) && open.includes(exam.slug)).sort((a, b) => open.indexOf(a.slug) - open.indexOf(b.slug));
  const coming = listed.filter((exam) => liveExams[exam.slug]?.awaited && !dated.includes(exam) && !apply.includes(exam));
  const held = listed.filter((exam) => !liveExams[exam.slug]?.awaited && !dated.includes(exam) && !apply.includes(exam));
  const resultOut = held.filter((exam) => { const r = getResultForExam(exam.slug); return !!r && resultState(r) !== "awaited"; });
  const groups = [
    { title: "Exam dates announced", exams: dated },
    { title: "Apply now", exams: apply },
    { title: "Coming exams", exams: coming },
    { title: "Results awaited", exams: held.filter((exam) => !resultOut.includes(exam)) },
    { title: "Results out", exams: resultOut },
  ].filter((g) => g.exams.length > 0);
  const row = (exam: (typeof exams)[number]) => (
    <Row
      key={exam.id}
      href={`/exams/${exam.slug}`}
      title={exam.title}
      sub={examStatus(liveExams[exam.slug])}
      meta={exam.vacancy_count ? `${exam.vacancy_count.toLocaleString("en-IN")} posts` : undefined}
    />
  );

  return (
    <div className="page-shell py-4 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd(breadcrumbItems)) }} />
      <Breadcrumb items={breadcrumbItems} />
      <PageHeader title="Exams" lede="Forms to fill now, exams that are coming, and results still awaited." />

      {groups.map((g, i) => (
        <Section key={g.title} title={g.title} className={i === 0 ? "!mt-6" : ""}>
          <GroupList>{g.exams.map(row)}</GroupList>
        </Section>
      ))}

      <GroupList className="mt-6">
        <Row href="/calendar" title="JKSSB exam calendar 2027" sub="Month-wise schedule, exam dates and last dates" />
        <Row href="/previous-papers" title="Previous question papers" sub="Official JKSSB papers, 2023 to 2026" />
      </GroupList>
    </div>
  );
}
