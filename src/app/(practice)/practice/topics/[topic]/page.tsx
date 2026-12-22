import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/Breadcrumb";
import { GroupList, PageHeader, Row } from "@/components/ui";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { getTopic, topics } from "@/practice/bank";
import { OptionContent, QuestionBody } from "@/practice/components/QuestionText";
import { Quiz } from "@/practice/components/Quiz";
import { LETTERS, accepted } from "@/practice/types";

export const dynamicParams = false;
export const generateStaticParams = () => topics.map((t) => ({ topic: t.slug }));

export function generateMetadata({ params }: { params: { topic: string } }): Metadata {
  const t = getTopic(params.topic);
  if (!t) return {};
  const from = Array.from(new Set(t.questions.map((q) => q.paperTitle)));
  return buildMetadata({
    title: `${t.title} Questions Asked in JKSSB Exams, with Answers`,
    description: `${t.questions.length} ${t.title} questions from official JKSSB papers (${from.slice(0, 3).join(", ")}${from.length > 3 ? " and more" : ""}), with answers. Read them all or take a quick 10-question quiz.`,
    canonicalPath: `/practice/topics/${t.slug}`,
    keywords: [`JKSSB ${t.title} questions`, `${t.title} questions with answers`, `${t.title} MCQ JKSSB`],
  });
}

export default function TopicPage({ params }: { params: { topic: string } }) {
  const t = getTopic(params.topic);
  if (!t) notFound();
  const crumbs = [
    { name: "Practice", path: "/practice" },
    { name: "Topics", path: "/practice/topics" },
    { name: t.title, path: `/practice/topics/${t.slug}` },
  ];
  const next = topics.filter((x) => x.subject === t.subject && x.slug !== t.slug).slice(0, 4);
  // The quiz carries only what it needs.
  const forQuiz = t.questions.filter((q) => q.text.length <= 700);
  return (
    <div className="page-shell max-w-xl py-4 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd(crumbs)) }} />
      <Breadcrumb items={crumbs} />
      <PageHeader kicker={t.subject} title={`${t.title}: questions asked in JKSSB exams`} lede={`${t.questions.length} questions from official papers. Start with ten, or scroll down to read them all with answers.`} />
      <div className="surface-card mt-5 p-4">
        <Quiz questions={forQuiz} name={t.slug} more={[{ href: "/practice/daily", title: "Daily quiz", sub: "Ten mixed questions, new every day" }, ...next.slice(0, 2).map((x) => ({ href: `/practice/topics/${x.slug}`, title: x.title, sub: `${x.questions.length} questions` }))]} />
      </div>
      <h2 className="mt-9 text-[21px]">All {t.questions.length} questions with answers</h2>
      <ol className="mt-3 space-y-3">
        {t.questions.map((q, i) => (
          <li key={`${q.paper}-${q.n}`} className="surface-card p-4">
            <div className="flex gap-2 text-[15px] leading-6">
              <span className="shrink-0 font-mono-num font-semibold text-[hsl(var(--muted))]">{i + 1}.</span>
              <QuestionBody q={q} />
            </div>
            <ol className="mt-2 space-y-1 pl-7 text-[14.5px] leading-6">
              {q.options.map((_, k) => (
                <li key={k} className="flex gap-2">
                  <span className="shrink-0 font-mono-num text-[hsl(var(--muted))]">{LETTERS[k]})</span>
                  <span>
                    <OptionContent q={q} k={k} />
                  </span>
                </li>
              ))}
            </ol>
            <details className="group mt-2 pl-7">
              <summary className="inline-flex min-h-[40px] cursor-pointer list-none items-center text-[14px] font-medium text-[hsl(var(--accent-strong))] dark:text-[hsl(var(--accent))] [&::-webkit-details-marker]:hidden">
                <span className="group-open:hidden">Show answer</span>
                <span className="hidden group-open:inline">Answer</span>
              </summary>
              <p className="text-[14.5px] font-semibold leading-6">{accepted(q).map((k) => `${LETTERS[k]}) ${q.options[k]}`).join(" or ")}</p>
            </details>
            <p className="mt-1 pl-7 text-[12.5px] text-[hsl(var(--muted))]">
              {q.paperTitle}, question {q.n}
            </p>
          </li>
        ))}
      </ol>
      <h2 className="mt-9 text-[21px]">More {t.subject.toLowerCase().replace("jammu & kashmir", "Jammu & Kashmir").replace("english", "English")} topics</h2>
      <GroupList className="mt-3">
        {next.map((x) => (
          <Row key={x.slug} href={`/practice/topics/${x.slug}`} title={x.title} sub={`${x.questions.length} questions`} />
        ))}
        <Row href="/practice" title="Full mock tests" sub="Official papers with a detailed report" />
      </GroupList>
    </div>
  );
}
