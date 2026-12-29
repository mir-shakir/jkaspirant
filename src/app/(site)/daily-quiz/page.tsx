import { Breadcrumb } from "@/components/Breadcrumb";
import { GroupList, PageHeader, Row, Section } from "@/components/ui";
import { siteConfig } from "@/config/site";
import { todayIST } from "@/content/calendar";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { dailyNumber, dailyQuiz, topics } from "@/practice/bank";
import { Quiz } from "@/practice/components/Quiz";
import { plannedDay } from "@/practice/quiz";

export const revalidate = 1800; // a new set soon after midnight IST

// QUIZ_PREVIEW_DATE shows another day's quiz in a local build, to try a week before it goes out.
const quizDate = () => process.env.QUIZ_PREVIEW_DATE || todayIST();

export const generateMetadata = () => buildMetadata({
  ogImage: `/og/quiz/${plannedDay(quizDate()) ? quizDate() : "daily"}`,
  title: "Daily JKSSB Quiz: 10 New Questions Every Day, Free",
  description: "Ten quick questions every day for JKSSB aspirants: J&K, GK, science, English and computers. No pen or paper, an interesting fact with every answer, and a daily streak. Free, no sign-up.",
  canonicalPath: "/daily-quiz",
  keywords: ["JKSSB daily quiz", "JKSSB quiz", "JKSSB GK quiz", "J&K GK quiz", "JKSSB MCQ"],
});

export default function DailyQuizPage() {
  const date = quizDate();
  const number = dailyNumber(date);
  const quiz = dailyQuiz(date);
  const next = dailyQuiz(new Date(Date.parse(date) + 86_400_000).toISOString().slice(0, 10));
  const crumbs = [{ name: "Daily quiz", path: "/daily-quiz" }];
  const faqs = [
    { q: "When does the new quiz come out?", a: "Every day just after midnight, with a new theme." },
    { q: "What kind of questions are these?", a: "Short ones you can answer in your head, on the subjects in JKSSB's syllabus. Every answer comes with a fact worth remembering. For full-length questions with calculations, take a mock test." },
    { q: "Which exams does it help with?", a: "Any JKSSB exam with general knowledge, J&K, science, English, reasoning or computers: Class-IV (MTS), Constable, Sub-Inspector, Accounts Assistant, Junior Assistant and more." },
    { q: "How is the streak counted?", a: "Finish the quiz on days in a row. Missing one day in a week doesn't break it. The count is kept on your phone, so there is nothing to sign up for." },
  ];
  const jsonLd = [
    buildBreadcrumbJsonLd(crumbs),
    { "@context": "https://schema.org", "@type": ["Quiz", "LearningResource"], name: "Daily JKSSB quiz", url: `${siteConfig.url}/daily-quiz`, learningResourceType: "Quiz", educationalUse: "Exam preparation", timeRequired: "PT5M", inLanguage: "en", isAccessibleForFree: true, publisher: { "@type": "Organization", name: siteConfig.name } },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  return (
    <div className="page-shell max-w-xl py-4 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumb items={crumbs} />
      <PageHeader title="Daily JKSSB quiz" lede="Ten quick questions, new every day. No pen or paper needed." />

      {/* scripts/telegram-post.mjs reads these for the 9 AM post. */}
      <div className="mt-5" data-quiz-date={date} data-quiz-theme={quiz.theme} data-quiz-line={quiz.line}>
        <Quiz
          key={date}
          date={date}
          dateLabel={`${new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "long" })} · Quiz ${number}`}
          theme={quiz.theme}
          line={quiz.line}
          tomorrow={next.theme}
          name="daily"
          questions={quiz.questions}
          more={[]}
        />
      </div>

      <Section title="Practise more">
        <GroupList>
          <Row href="/practice/topics" title="Questions by topic" sub={`${topics.length} topics, from percentage to J&K history`} />
          <Row href="/practice" title="Full mock tests" sub="Official papers with a detailed report" />
        </GroupList>
      </Section>

      <section className="mt-9">
        <h2 className="text-[21px]">Common questions</h2>
        <div className="mt-1 divide-y border-b">
          {faqs.map((f) => (
            <details key={f.q} className="group">
              <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 py-2 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="text-xl leading-none text-[hsl(var(--muted))] transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="pb-4 text-[14.5px] leading-6 text-[hsl(var(--muted))]">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
