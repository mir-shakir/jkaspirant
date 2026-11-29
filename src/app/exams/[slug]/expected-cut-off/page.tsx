import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/Breadcrumb";
import { CutoffCard } from "@/components/rank/CutoffCard";
import { CategoryTable, PaperSection, SpreadSection, roundCut } from "@/components/rank/CutoffSections";
import { TelegramNudge } from "@/components/TelegramNudge";
import { GroupList, PageHeader, Row } from "@/components/ui";
import { rankExams, type RankExamConfig } from "@/config/rank-predictor";
import { getCutoffStats } from "@/lib/queries/rank";
import { expectedCutoffs } from "@/lib/rank";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";

// Expected cut-off page for each exam whose rank predictor is open. People who
// search for "expected cut-off" want the numbers first, not a form, so this
// leads with them and sends people to the predictor for their own rank.
// Same live data as the predictor, refreshed with the page every 15 minutes.

export const revalidate = 900;
export const dynamicParams = false;

const openTools = () => rankExams.filter((t) => t.isOpen && !t.closedOn);
const toolFor = (slug: string) => openTools().find((t) => t.examSlug === slug) ?? null;

export function generateStaticParams() {
  return openTools().map((t) => ({ slug: t.examSlug }));
}

const shortName = (t: RankExamConfig) => (t.examSlug === "sub-inspector" ? "SI" : t.name);

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const t = toolFor(params.slug);
  if (!t) return {};
  const year = t.examDate.slice(0, 4);
  return buildMetadata({
    title: `${t.board} ${shortName(t)} Expected Cut-off ${year}: Category-wise (OM, SC, ST, OBC, RBA, EWS)`,
    description: `${t.fullName} ${year} expected cut-off for every category, out of ${t.totalQuestions * t.marksPerCorrect}, from the scores aspirants are sharing. ${t.posts} posts. Updated through the day.`,
    canonicalPath: `/exams/${t.examSlug}/expected-cut-off`,
    keywords: [
      `${t.board} ${shortName(t)} expected cut off ${year}`,
      `${t.fullName} cut off ${year}`,
      `${t.board} ${t.name} cut off`,
      `${shortName(t)} category wise cut off`,
      `${t.fullName} expected cutoff`,
    ],
  });
}

export default async function ExpectedCutoffPage({ params }: { params: { slug: string } }) {
  const exam = toolFor(params.slug);
  if (!exam) notFound();

  const year = exam.examDate.slice(0, 4);
  const max = exam.totalQuestions * exam.marksPerCorrect;
  const data = await getCutoffStats(exam.examKey);
  const cutoffs = expectedCutoffs(exam, data?.stats ?? null, data?.catCounts ?? {});
  const shared = data?.stats.total ?? 0;
  const cut = (c: string) => {
    const v = cutoffs.find((x) => x.category === c)?.cutoff;
    return v === undefined ? "–" : String(roundCut(v));
  };
  const om = cut("OM");
  const others = cutoffs.filter((c) => c.category !== "OM").map((c) => `${c.category} ${roundCut(c.cutoff)}`).join(", ");
  const updated = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(new Date());
  const name = `${exam.board} ${shortName(exam)} ${year}`;

  const breadcrumbItems = [
    { name: "Exams", path: "/exams" },
    { name: exam.fullName, path: `/exams/${exam.examSlug}` },
    { name: "Expected cut-off", path: `/exams/${exam.examSlug}/expected-cut-off` },
  ];

  const seatsLine = cutoffs.map((c) => `${c.seats} ${c.category}`).join(", ");
  const faqs = [
    {
      q: `What is the expected cut-off for ${name}?`,
      a: `Open merit (OM) about ${om} out of ${max}. ${others}. These move as more aspirants share their scores${shared > 0 ? `; ${shared.toLocaleString("en-IN")} have so far` : ""}.`,
    },
    {
      q: "Will the cut-off change after the answer key?",
      a: "Usually a little. Once JKSSB releases the provisional answer key, people recheck their answers and correct their scores, and the expected cut-off is recalculated from the corrected scores.",
    },
    {
      q: `How many posts are there in each category?`,
      a: `${exam.posts} posts in all: ${seatsLine}. Open merit posts go to the highest scores, whatever the category.`,
    },
    {
      q: "How is the expected cut-off worked out?",
      a: "From the scores aspirants enter in our rank predictor, the posts in each category, and how scores have spread in past JKSSB papers. The more people share, the closer it gets.",
    },
  ];
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  const closed = rankExams.filter((t) => t.closedOn);

  return (
    <div className="page-shell max-w-xl py-4 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd(breadcrumbItems)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <Breadcrumb items={breadcrumbItems} />

      <PageHeader
        kicker={`${exam.board} · ${exam.fullName}`}
        title={`${shortName(exam)} expected cut-off ${year}`}
        lede={`Category-wise, out of ${max}. ${exam.posts} posts.`}
      />

      <div className="mt-5">
        <CutoffCard examLabel={name} cutoffs={cutoffs.map((c) => ({ ...c, cutoff: roundCut(c.cutoff) }))} shared={shared} updatedAt={new Date()} outOf={max} />
        <p className="mt-2 text-[13px] leading-5 text-[hsl(var(--muted))]">
          Updated {updated} IST{shared > 0 ? ` from ${shared.toLocaleString("en-IN")} shared scores` : ""}. It sharpens as more aspirants share.
        </p>
      </div>

      <Link href={`/tools/${exam.toolSlug}`} className="btn-primary mt-5 w-full" data-event="cutoff_to_predictor">
        Predict your rank
      </Link>
      <p className="mt-2 text-center text-[13px] text-[hsl(var(--muted))]">Enter your right and wrong answers to see where you stand.</p>

      {exam.answerKeyReleased && exam.answerKeyUrl && (
        <GroupList className="mt-6">
          <Row href={exam.answerKeyUrl} external title="Official answer key (PDF)" sub="Check your answers, then update your score" />
        </GroupList>
      )}

      <CategoryTable exam={exam} data={data} cutoffs={cutoffs} headingId="table" />
      <SpreadSection exam={exam} data={data} cutoffs={cutoffs} />
      <PaperSection exam={exam} />

      <GroupList className="mt-8">
        <Row href={`/tools/${exam.toolSlug}`} title={`${exam.fullName} rank predictor`} sub="Your score, expected rank and category rank" />
        <Row href={`/exams/${exam.examSlug}`} title={`${exam.fullName} exam page`} sub={exam.answerKeyReleased ? "Answer key, objections and what comes next" : "Answer key awaited. We'll post it the day it's out."} />
        {closed.map((t) => (
          <Row key={t.toolSlug} href={`/tools/${t.toolSlug}`} title={`${t.fullName} ${t.examDate.slice(0, 4)}: cut-offs and scores`} sub="How the last JKSSB rank predictor ended" />
        ))}
      </GroupList>

      <TelegramNudge className="mt-4" title="Get the answer key the day it's out" sub="Answer keys, results and cut-offs, on Telegram" />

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
