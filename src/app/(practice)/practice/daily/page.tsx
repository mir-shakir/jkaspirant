import { Breadcrumb } from "@/components/Breadcrumb";
import { PageHeader } from "@/components/ui";
import { todayIST } from "@/content/calendar";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { bankSize, dailyNumber, dailyQuestions } from "@/practice/bank";
import { Quiz } from "@/practice/components/Quiz";

export const revalidate = 600; // a new set soon after midnight IST

export const metadata = buildMetadata({
  title: "Daily JKSSB Quiz: 10 Questions from Official Papers",
  description: "Ten new questions every day from real JKSSB papers: maths, reasoning, English, J&K, GK, science and computers. See each answer at once. Free, no sign-up.",
  canonicalPath: "/practice/daily",
  keywords: ["JKSSB daily quiz", "JKSSB quiz", "JKSSB GK quiz", "JKSSB MCQ"],
});

export default function DailyQuizPage() {
  const date = todayIST();
  const crumbs = [
    { name: "Practice", path: "/practice" },
    { name: "Daily quiz", path: "/practice/daily" },
  ];
  return (
    <div className="page-shell max-w-xl py-4 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd(crumbs)) }} />
      <Breadcrumb items={crumbs} />
      <PageHeader
        kicker={`${new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })} · No. ${dailyNumber(date)}`}
        title="Daily JKSSB quiz"
        lede={`Ten questions from a bank of ${bankSize.toLocaleString("en-IN")}, all asked in real JKSSB papers.`}
      />
      <div className="mt-6">
        <Quiz
          key={date}
          date={date}
          name="daily"
          questions={dailyQuestions(date)}
          more={[
            { href: "/practice/topics", title: "Practise by topic", sub: "Percentage, reasoning, J&K history and more" },
            { href: "/practice", title: "Take a full mock test", sub: "Official papers with a detailed report" },
          ]}
        />
      </div>
    </div>
  );
}
