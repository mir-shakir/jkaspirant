import { FocusCard } from "@/components/FocusCard";
import { FormsList } from "@/components/FormsList";
import { EventRow } from "@/components/EventRow";
import { UpdateRow } from "@/components/UpdateRow";
import { TelegramNudge } from "@/components/TelegramNudge";
import { EmptyState, GroupList, PageHeader, Row, Section } from "@/components/ui";
import { buildMetadata } from "@/lib/seo";
import { getAllExams } from "@/lib/queries/exams";
import { examStatus, liveExams } from "@/config/exams";
import { getLatestNotifications } from "@/lib/queries/notifications";
import { spotlight } from "@/config/spotlight";
import { QuizCard } from "@/components/QuizCard";
import { dailyQuiz } from "@/practice/bank";
import { daysUntil, todayIST, upcomingEvents } from "@/content/calendar";
import { siteConfig } from "@/config/site";
import { formWindows } from "@/lib/calendar-wall";
import { ContinueRow } from "@/practice/components/ContinueTest";
import { paperBriefs, papersForExam, paperLabel } from "@/practice/papers";

export const revalidate = 1800; // ISR: revalidate every 30 minutes

export const metadata = buildMetadata({
  title: "JK Aspirant — JKSSB Updates, Exam Dates, Cut-offs & Rank Predictor",
  description:
    "Latest JKSSB updates, upcoming exam dates and a rank predictor for J&K aspirants. Fast, clean, no ads.",
  canonicalPath: "/",
  absoluteTitle: true,
});

// The homepage answers these questions in order, and nothing else: what is happening now,
// what is coming, which forms to fill, what to practise, what just changed, and which results are due.
export default async function HomePage() {
  const [exams, notifications] = await Promise.all([getAllExams(), getLatestNotifications(4)]);
  const today = todayIST();
  // Form dates have their own list below.
  const events = upcomingEvents().filter((e) => !/applications open|last date to apply/i.test(e.title)).slice(0, 4);
  // Exams already held: nothing dated ahead, result still to come.
  const held = exams.filter((exam) => !liveExams[exam.slug]?.awaited && !liveExams[exam.slug]?.unlisted && !upcomingEvents().some((e) => e.kind === "exam" && e.examSlug === exam.slug));
  // Practice papers for the coming exams: one per exam in the next seven days (two at most), else the next exam's.
  // An exam with several papers gets the one named after the post.
  const examPapers = upcomingEvents()
    .filter((e) => e.kind === "exam" && e.examSlug)
    .flatMap((e) => {
      const list = papersForExam(e.examSlug!);
      const paper = list.find((p) => e.title.includes(p.searchName.split(" ").pop()!)) ?? list[0];
      return paper ? [{ paper, e }] : [];
    })
    .filter((x, i, all) => all.findIndex((y) => y.paper.slug === x.paper.slug) === i);
  const soon = examPapers.filter((x) => daysUntil(x.e.date) <= 7);
  const nextPapers = (soon.length > 0 ? soon : examPapers).slice(0, soon.length > 0 ? 2 : 1);
  const warderTests = papersForExam("warder");

  // Site name and logo for search results.
  const websiteJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: siteConfig.name,
      alternateName: ["JKAspirant", "jkaspirant.in"],
      url: `${siteConfig.url}/`,
      description: siteConfig.description,
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: siteConfig.name,
      url: `${siteConfig.url}/`,
      logo: `${siteConfig.url}/logo.png`,
    },
  ];

  return (
    <div className="page-shell py-4 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />

      {spotlight ? (
        <FocusCard spotlight={spotlight} />
      ) : (
        <PageHeader kicker="JKSSB" title="Every exam update, the day it happens." />
      )}

      <QuizCard date={today} theme={dailyQuiz(today).theme} className="mt-4" />

      {events.length > 0 && (
        <Section title="Coming up" action={{ href: "/calendar", label: "Calendar" }} id="coming-up">
          <GroupList>
            {events.map((event) => (
              <EventRow key={`${event.date}-${event.title}`} event={event} />
            ))}
          </GroupList>
        </Section>
      )}

      {formWindows(today).length > 0 && (
        <Section title="Forms to fill" action={{ href: "/calendar", label: "All dates" }} id="forms">
          <FormsList today={today} />
        </Section>
      )}

      <Section title="Mock tests" action={{ href: "/practice", label: "All papers" }} id="mock-tests">
        <ContinueRow papers={paperBriefs} className="mb-3" />
        <GroupList>
          {/* The next exams with a paper of their own, then the ones people are preparing for now. */}
          {nextPapers.map(({ paper, e }) => (
            <Row key={paper.slug} href={`/practice/${paper.slug}`} title={paperLabel(paper)} sub={`Exam on ${new Date(e.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", timeZone: "Asia/Kolkata" })} · detailed report at the end`} />
          ))}
          {liveExams["warder"]?.awaited && warderTests[0] && <Row href={`/practice/${warderTests[0].slug}`} title={paperLabel(warderTests[0])} sub={`${liveExams["warder"].posts} posts · ${warderTests[0].questions.length} questions, answers explained`} />}
          <Row href="/exams/class-iv-mts" title="Class-IV (MTS): syllabus and mock tests" sub={`${liveExams["class-iv-mts"].posts?.toLocaleString("en-IN")} posts · ${papersForExam("class-iv-mts").length} tests`} />
        </GroupList>
      </Section>

      <Section title="Latest updates" action={{ href: "/notifications", label: "See all" }} id="latest-updates">
        {notifications.length > 0 ? (
          <GroupList>
            {notifications.map((n) => (
              <UpdateRow key={n.id} update={n} />
            ))}
          </GroupList>
        ) : (
          <EmptyState>New JKSSB notices appear here the day they are published.</EmptyState>
        )}
      </Section>

      {held.length > 0 && (
        <Section title="Results awaited" action={{ href: "/exams", label: "All exams" }} id="your-exam">
          <GroupList>
            {held.map((exam) => (
              <Row
                key={exam.id}
                href={`/exams/${exam.slug}`}
                title={exam.title}
                sub={examStatus(liveExams[exam.slug])}
                meta={exam.vacancy_count ? `${exam.vacancy_count.toLocaleString("en-IN")} posts` : undefined}
              />
            ))}
          </GroupList>
        </Section>
      )}

      <TelegramNudge className="mt-9" />
    </div>
  );
}
