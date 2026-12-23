import { Breadcrumb } from "@/components/Breadcrumb";
import { GroupList, PageHeader, Row, Section } from "@/components/ui";
import { siteConfig } from "@/config/site";
import { todayIST } from "@/content/calendar";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { SUBJECTS, bankSize, dailyNumber, dailyQuestions, topics } from "@/practice/bank";
import { Quiz } from "@/practice/components/Quiz";
import { QuestionText } from "@/practice/components/QuestionText";
import { LETTERS, accepted } from "@/practice/types";

export const revalidate = 1800; // a new set soon after midnight IST

export const metadata = buildMetadata({
  title: "Daily JKSSB Quiz: 10 New Questions Every Day, Free",
  description: "Ten new questions every day from real JKSSB papers: maths, reasoning, English, J&K, GK, science and computers. See each answer at once and build a daily streak. Free, no sign-up.",
  canonicalPath: "/daily-quiz",
  keywords: ["JKSSB daily quiz", "JKSSB quiz", "JKSSB GK quiz", "J&K GK quiz", "JKSSB MCQ"],
});

export default function DailyQuizPage() {
  const date = todayIST();
  const number = dailyNumber(date);
  const yesterday = new Date(Date.parse(date) - 86_400_000).toISOString().slice(0, 10);
  const crumbs = [{ name: "Daily quiz", path: "/daily-quiz" }];
  const faqs = [
    { q: "When does the new quiz come out?", a: "Every day just after midnight. Yesterday's questions stay on this page with their answers." },
    { q: "Where are the questions from?", a: `From official JKSSB papers, with JKSSB's own answers. After each question you see which paper it was asked in. There are ${bankSize.toLocaleString("en-IN")} questions in the bank.` },
    { q: "Which exams does it help with?", a: "Any JKSSB exam with maths, reasoning, English, general knowledge or computers: Class-IV (MTS), Constable, Sub-Inspector, Accounts Assistant, Junior Assistant and more." },
    { q: "How is the streak counted?", a: "Finish the quiz on days in a row. The count is kept on your phone, so there is nothing to sign up for." },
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
      <PageHeader title="Daily JKSSB quiz" lede="Ten questions from real JKSSB papers, new every day." />

      <div className="mt-5">
        <Quiz
          key={date}
          date={date}
          dateLabel={`${new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "long" })} · Quiz ${number}`}
          subjects={SUBJECTS.map((s) => s.short)}
          name="daily"
          questions={dailyQuestions(date)}
          more={[]}
        />
      </div>

      {number > 1 && (
        <Section title="Yesterday's questions and answers" id="yesterday">
          <ol className="surface-card divide-y">
            {dailyQuestions(yesterday).map((q, i) => (
              <li key={`${q.paper}-${q.n}`} className="px-4 py-3">
                <div className="flex gap-2 text-[14.5px] leading-6">
                  <span className="shrink-0 font-mono-num font-semibold text-[hsl(var(--muted))]">{i + 1}.</span>
                  <QuestionText text={q.text} />
                </div>
                <p className="mt-1 pl-7 text-[14px] font-semibold leading-6">{accepted(q).map((k) => `${LETTERS[k]}) ${q.options[k]}`).join(" or ")}</p>
              </li>
            ))}
          </ol>
        </Section>
      )}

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
