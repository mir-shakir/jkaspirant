import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/Breadcrumb";
import { RankPredictor } from "@/components/rank/RankPredictor";
import { CutoffCard } from "@/components/rank/CutoffCard";
import { expectedCutoffs } from "@/lib/rank";
import { getCutoffStats } from "@/lib/queries/rank";
import { EarlyCheck } from "@/components/rank/EarlyCheck";
import { examStatus, liveExams } from "@/config/exams";
import { OpensIn } from "@/components/rank/OpensIn";
import { CategoryTable, PaperSection, SpreadSection } from "@/components/rank/CutoffSections";
import { physicalTest } from "@/components/exam/PhysicalCall";
import { ClosedResults } from "@/components/rank/ClosedResults";
import { getResultForExam, resultName, resultState } from "@/content/results";
import { getRankSnapshot, type RankSnapshot } from "@/content/rank-snapshots";
import { predict } from "@/lib/rank";
import { TelegramNudge } from "@/components/TelegramNudge";
import { CATEGORIES, getExamFacts } from "@/content/exams";
import { AwaitedResultRows } from "@/components/results/AwaitedResultRows";
import { GroupList, PageHeader, Row } from "@/components/ui";
import { buildMetadata, buildBreadcrumbJsonLd } from "@/lib/seo";
import { getRankExam, getToolsForExamSlug, rankExams, toolHref } from "@/config/rank-predictor";

interface PageProps {
  params: { tool: string };
}

export function generateStaticParams() {
  return rankExams.map((e) => ({ tool: e.toolSlug }));
}

export const dynamicParams = false;

// Rebuilt at most every 30 minutes so the expected cut-offs stay fresh while the
// database sees one read per refresh, however many people open the page.
export const revalidate = 1800;

export function generateMetadata({ params }: PageProps): Metadata {
  const exam = getRankExam(params.tool);
  if (!exam) return {};
  const year = exam.examDate.slice(0, 4);
  const snap = exam.closedOn ? getRankSnapshot(exam.examKey) : null;
  if (snap) {
    const om = expectedCutoffs(exam, snap, snap.catCounts).find((c) => c.category === "OM")?.cutoff;
    return buildMetadata({
      title: `${exam.fullName} Expected Cut-off ${year} & Rank Predictor`,
      description: `Expected ${exam.name} ${year} cut-off for every category (OM, SC, ST, OBC, RBA, EWS and more) from ${snap.total} candidate scores: open merit ${om} out of ${exam.totalQuestions * exam.marksPerCorrect}. Score spread, category medians and top scores.`,
      canonicalPath: `/tools/${exam.toolSlug}`,
      keywords: [
        `${exam.board} ${exam.name} expected cut off ${year}`,
        `${exam.name} cut off ${year} category wise`,
        `${exam.fullName} cut off`,
        `${exam.board} ${exam.name} rank predictor`,
      ],
    });
  }
  if (!exam.isOpen) {
    const opens = new Date(exam.examDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
    if (exam.early?.byCategory)
      return buildMetadata({
        title: `${exam.searchName ?? exam.fullName} Rank Predictor ${year}: Check Your Score for ${exam.posts} Posts`,
        description: `${exam.fullName} ${year} rank predictor: enter your right and wrong answers from the last paper or a mock test and compare your score with the early expected cut-off for your category. Exam ${exam.examWhen ?? "date out"}.`,
        canonicalPath: `/tools/${exam.toolSlug}`,
        ogImage: `/og/rank/${exam.examSlug}`,
        keywords: [`${exam.searchName} rank predictor ${year}`, `${exam.searchName} score calculator`, `${exam.fullName} rank predictor`],
      });
    return buildMetadata({
      title: `${exam.fullName} Rank Predictor ${year}${exam.postponed ? ": Opens After the Exam" : ` (Opens ${opens})`}`,
      description: `The ${exam.name} ${year} rank predictor opens ${exam.postponed ? "after the exam, which JKSSB has postponed" : `on ${opens}, after the exam`}. Enter your right and wrong answers to get your score out of ${exam.totalQuestions * exam.marksPerCorrect} and expected rank for the ${exam.posts} posts, category-wise.`,
      canonicalPath: `/tools/${exam.toolSlug}`,
      keywords: [`${exam.fullName} rank predictor ${year}`, `${exam.fullName} expected cut off ${year}`, `${exam.fullName} answer key ${year}`],
    });
  }
  return buildMetadata({
    title: `${exam.fullName} Expected Cut-off ${year} & Rank Predictor`,
    description: `Expected ${exam.name} ${year} cut-off for every category (OM, SC, ST, OBC, RBA, EWS and more), plus your score and expected rank for the ${exam.posts} posts. Free, no sign-up.`,
    canonicalPath: `/tools/${exam.toolSlug}`,
    ogImage: `/og/rank/${exam.examSlug}`,
    keywords: [
      `${exam.board} ${exam.name} rank predictor`,
      `${exam.board} ${exam.name} score calculator`,
      `${exam.board} ${exam.name} expected cut off ${year}`,
      `${exam.board} ${exam.name} answer key ${year}`,
    ],
  });
}

export default async function RankToolPage({ params }: PageProps) {
  const exam = getRankExam(params.tool);
  if (!exam) notFound();

  const year = exam.examDate.slice(0, 4);
  // Exams with several merit lists live on one page (expected cut-off, with a list chooser), also once closed.
  const home = toolHref(exam);
  if (home !== `/tools/${exam.toolSlug}`) permanentRedirect(home);
  const snap = exam.closedOn ? getRankSnapshot(exam.examKey) : null;
  if (snap) return <Closed exam={exam} year={year} snap={snap} />;
  if (!exam.isOpen) return <NotOpenYet exam={exam} year={year} />;
  const cutoffData = await getCutoffStats(exam.examKey);
  const cutoffs = cutoffData ? expectedCutoffs(exam, cutoffData.stats, cutoffData.catCounts) : null;
  const breadcrumbItems = [
    { name: "Tools", path: "/tools" },
    { name: `${exam.name} rank predictor`, path: `/tools/${exam.toolSlug}` },
  ];

  const faqs = [
    {
      q: `How is the ${exam.name} score calculated?`,
      a: `+${exam.marksPerCorrect} for each correct answer and −${exam.negativePerWrong} for each wrong answer. Unattempted questions carry no marks. The paper has ${exam.totalQuestions} questions.`,
    },
    {
      q: "Can I change my score?",
      a: "Each phone can save one score and correct it once, so count carefully. You can update it once more when the official answer key is out.",
    },
    {
      q: "How can you predict a rank before the result?",
      a: `We start from how scores have been spread in past JKSSB papers and the cut-off range expected for this one. As aspirants share their scores we check whether this paper ran easier or harder and adjust. It is an estimate and it gets sharper as more people share.`,
    },
    {
      q: "What do you save about me?",
      a: "Your answer counts, score and category, linked to this phone so you can see your rank again later and so each person counts once. No phone number or roll number. If you join the leaderboard we save your name, but other people only ever see the first two letters of each part, like Sh*** Mi***.",
    },
  ];

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="page-shell max-w-xl py-4 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd(breadcrumbItems)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <Breadcrumb items={breadcrumbItems} />

      <PageHeader
        kicker={`${exam.board} ${exam.name} ${year}`}
        title="What rank will you get?"
        lede={exam.answerKeyReleased ? "Check your answers against the official key, then count your right and wrong." : "Count your right and wrong answers. We'll do the rest."}
      />

      {exam.answerKeyReleased && exam.answerKeyUrl && (
        <GroupList className="mt-5">
          <Row href={exam.answerKeyUrl} external title="Official answer key (PDF)" sub="Provisional key for Series A, B, C and D" />
        </GroupList>
      )}

      <div className="mt-5">
        <RankPredictor
          exam={{
            examKey: exam.examKey,
            name: exam.name,
            totalQuestions: exam.totalQuestions,
            marksPerCorrect: exam.marksPerCorrect,
            negativePerWrong: exam.negativePerWrong,
            posts: exam.posts,
            openSeats: exam.openSeats,
            reserved: exam.reserved,
            registered: exam.registered,
            appeared: exam.appeared,
            categories: exam.categories,
            model: exam.model,
            answerKeyReleased: exam.answerKeyReleased,
            physicalTest: physicalTest(exam.examSlug),
          }}
          aboveBoard={
            cutoffs && cutoffData ? (
              <CutoffCard
                examLabel={`${exam.board} ${exam.name} ${year}`}
                cutoffs={cutoffs}
                shared={cutoffData.stats.total}
                updatedAt={new Date()}
                outOf={exam.totalQuestions * exam.marksPerCorrect}
              />
            ) : null
          }
        />
      </div>

      <SpreadSection exam={exam} data={cutoffData} cutoffs={cutoffs} />
      <CategoryTable exam={exam} data={cutoffData} cutoffs={cutoffs} />
      <PaperSection exam={exam} />

      <GroupList className="mt-8">
        <Row
          href={`/exams/${exam.examSlug}/expected-cut-off`}
          title={`${exam.name} ${year} expected cut-off`}
          sub="Category-wise, updated through the day"
        />
        <Row
          href={`/exams/${exam.examSlug}`}
          title={`${exam.name} exam page`}
          sub={exam.answerKeyReleased ? "Answer key, objections and what comes next" : "Answer key awaited. We'll post it the day it's out."}
        />
        {rankExams
          .filter((t) => t.closedOn)
          .map((t) => (
            <Row key={t.toolSlug} href={toolHref(t)} title={`${t.fullName} ${t.examDate.slice(0, 4)}: cut-offs and scores`} sub="How the last JKSSB rank predictor ended" />
          ))}
        <AwaitedResultRows examSlug={exam.examSlug} />
      </GroupList>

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

/**
 * Before the exam: nothing to enter yet. Say clearly that the tool is locked,
 * when it opens and how it will work, and give what's useful today.
 */
function NotOpenYet({ exam, year }: { exam: NonNullable<ReturnType<typeof getRankExam>>; year: string }) {
  const facts = getExamFacts(exam.examSlug);
  const totals = facts?.postTables.find((t) => t.label === "All posts" || t.label === "Total") ?? facts?.postTables[0];
  const admit = facts?.dates.find(([k]) => k === "Admit card")?.[1];
  const max = exam.totalQuestions * exam.marksPerCorrect;
  const opens = new Date(exam.examDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", timeZone: "Asia/Kolkata" });
  const breadcrumbItems = [
    { name: "Tools", path: "/tools" },
    { name: `${exam.name} rank predictor`, path: `/tools/${exam.toolSlug}` },
  ];
  const faqs = [
    {
      q: `When does the ${exam.name} rank predictor open?`,
      a: exam.examWhen
        ? `With real scores, after the exam, which JKSSB plans for ${exam.examWhen}. Until then you can compare a score from the last paper or a mock test with the early estimate.`
        : exam.postponed
        ? "After the exam. JKSSB has postponed it and will notify the new date. Until then there is nothing to enter, because the answer key isn't out."
        : `On ${opens}, after the exam ends. Until then there is nothing to enter, because the answer key isn't out.`,
    },
    {
      q: `How is the ${exam.name} score calculated?`,
      a: `+${exam.marksPerCorrect} for each correct answer and −${exam.negativePerWrong} for each wrong answer, out of ${max}. Unattempted questions carry no marks. The paper has ${exam.totalQuestions} questions.`,
    },
  ];
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const steps = [
    "Check your answers against the official answer key when it comes out.",
    "Enter how many you got right and wrong.",
    `See your score out of ${max} and your expected rank, overall and in your category.`,
  ];
  return (
    <div className="page-shell max-w-xl py-4 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd(breadcrumbItems)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <Breadcrumb items={breadcrumbItems} />

      <section className="rounded-3xl bg-[hsl(var(--focus))] p-5 text-[hsl(var(--focus-fg))] sm:p-6" aria-labelledby="locked-title">
        <p className="flex items-center gap-2 font-mono-num text-[11px] uppercase tracking-[0.16em] opacity-75">
          {!exam.early?.byCategory && (
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
              <rect x="4" y="9" width="12" height="8" rx="2" />
              <path d="M7 9V6.5a3 3 0 0 1 6 0V9" />
            </svg>
          )}
          {exam.board} {exam.name} {year}{exam.early?.byCategory ? "" : " · locked"}
        </p>
        <h1 id="locked-title" className="mt-3 text-[30px] leading-[1.1] sm:text-[36px]">
          {exam.early?.byCategory ? `${exam.searchName ?? exam.name} rank predictor ${year}` : exam.postponed ? "Rank predictor opens after the exam" : `Rank predictor opens ${opens}`}
        </h1>
        <p className="mt-2 text-[14.5px] opacity-80">
          {exam.early?.byCategory ? `Try a score now against our early estimate. Ranks from real scores come after the exam${exam.examWhen ? `, planned for ${exam.examWhen}` : ""}.` : exam.postponed ? "JKSSB has postponed the exam and will notify the new date." : <>After the exam ends. There&apos;s nothing to enter until then.</>}
        </p>
        {!exam.examWhen && (
          <p className="mt-4 inline-flex rounded-full bg-[hsl(var(--focus-fg)/0.12)] px-3 py-1.5 text-[13.5px] font-semibold">
            {exam.postponed ? "Exam postponed · new date awaited" : <OpensIn iso={exam.examDate} />}
          </p>
        )}
      </section>

      {exam.early?.byCategory && (
        <EarlyCheck
          exam={{ totalQuestions: exam.totalQuestions, marksPerCorrect: exam.marksPerCorrect, negativePerWrong: exam.negativePerWrong, posts: exam.posts, appeared: exam.appeared, model: exam.model, openSeats: exam.openSeats, reserved: exam.reserved }}
          early={exam.early.byCategory}
          categories={exam.categories}
          paper="the last SI paper or a full mock test"
        />
      )}

      <section className="surface-card mt-5 p-4" aria-labelledby="how">
        <h2 id="how" className="text-[17px] leading-tight">
          {exam.early?.byCategory ? "After the exam" : "How it will work"}
        </h2>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[14.5px]">
          {steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </section>

      <section className="surface-card mt-4 p-4" aria-labelledby="know">
        <h2 id="know" className="text-[17px] leading-tight">
          Good to know now
        </h2>
        <dl className="mt-3 divide-y text-[14.5px]">
          {(
            [
              ["Exam", exam.postponed ? "Postponed, new date awaited" : exam.examWhen ?? new Date(exam.examDate).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })],
              ...(admit ? [["Admit card", admit]] : []),
              ["Marking", `+${exam.marksPerCorrect} right · −${exam.negativePerWrong} wrong · out of ${max} (${exam.totalQuestions} questions)`],
            ] as [string, string][]
          ).map(([k, v]) => (
            <div key={k} className="flex gap-3 py-2 first:pt-0 last:pb-0">
              <dt className="w-24 shrink-0 text-[hsl(var(--muted))]">{k}</dt>
              <dd className="min-w-0 flex-1">{v}</dd>
            </div>
          ))}
        </dl>
        {totals && (
          <>
            <p className="mb-2 mt-4 text-[13px] text-[hsl(var(--muted))]">{exam.posts} posts by category</p>
            <dl className="grid grid-cols-4 gap-1.5">
              {CATEGORIES.map((c, i) => (
                <div key={c} className="rounded-xl bg-[hsl(var(--panel-soft))] px-2 py-1.5 text-center">
                  <dt className="text-[11px] text-[hsl(var(--muted))]">{c}</dt>
                  <dd className="font-mono-num text-[17px] font-semibold leading-snug">{totals.counts[i]}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </section>

      <TelegramNudge className="mt-4" title="Get a message when it opens" sub="Exam updates, the answer key and this predictor, on Telegram" />

      <GroupList className="mt-6">
        <Row href={`/exams/${exam.examSlug}/expected-cut-off`} title={`${exam.name} expected cut-off ${year}`} sub={exam.early?.byCategory ? "Our early estimate, category-wise" : exam.postponed ? "After the exam" : `From ${exam.opensOn ?? "exam day"}`} />
        {facts?.pastCutoffs && <Row href={`/exams/${exam.examSlug}/previous-cut-off`} title={`${exam.name} previous year cut-off`} sub="Category-wise, from the last final selection list" />}
        <Row href={`/exams/${exam.examSlug}`} title={`${exam.fullName} exam page`} sub="Pattern, syllabus, selection steps and official notices" />
      </GroupList>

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

/**
 * After a rank tool closes: say clearly that it ran and is closed, then give the
 * answer people search for (the expected cut-off by category) from the frozen
 * snapshot, with the data behind it. Nothing here reads the database except the
 * visitor's own saved score.
 */
function Closed({ exam, year, snap }: { exam: NonNullable<ReturnType<typeof getRankExam>>; year: string; snap: RankSnapshot }) {
  const next = liveExams[exam.examSlug]?.next;
  const max = exam.totalQuestions * exam.marksPerCorrect;
  const cutoffs = expectedCutoffs(exam, snap, snap.catCounts);
  const omPred = predict(exam, 0, { total: snap.total, histogram: snap.histogram, above: 0, catAbove: 0, catTotal: snap.catCounts.OM ?? 0 }, "OM");
  const om = cutoffs.find((c) => c.category === "OM")?.cutoff ?? omPred.cutoff.mid;
  const d = (iso: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) =>
    new Date(iso).toLocaleDateString("en-IN", { ...opts, timeZone: "Asia/Kolkata" });
  const ranFrom = d(exam.examDate);
  const ranTo = d(exam.closedOn ?? snap.closedOn);
  const fmt = (n: number) => n.toLocaleString("en-IN");
  const breadcrumbItems = [
    { name: "Tools", path: "/tools" },
    { name: `${exam.name} rank predictor`, path: `/tools/${exam.toolSlug}` },
  ];
  const result = getResultForExam(exam.examSlug);

  const faqs = [
    {
      q: `What is the expected ${exam.name} cut-off ${year}?`,
      a: `Our final estimate for open merit (OM) is about ${om} out of ${max}, most likely between ${omPred.cutoff.low} and ${omPred.cutoff.high}. Category estimates: ${cutoffs
        .filter((c) => c.category !== "OM")
        .map((c) => `${c.category} ${c.cutoff}`)
        .join(", ")}. From ${snap.total} scores aspirants shared, most of them checked against the provisional answer key.`,
    },
    {
      q: `Is the ${exam.name} rank predictor still open?`,
      a: `No. It ran from ${ranFrom} to ${ranTo} and took ${snap.total} scores. New scores are no longer accepted. If you saved a score on this phone, you can still see it here.`,
    },
    {
      q: `When will the official ${exam.name} cut-off and result come out?`,
      a: `JKSSB has not announced a date. The final answer key comes first, then the result and the official cut-offs. We post each one the day JKSSB publishes it${result ? `, and the result page on this site lets you search it by roll number or name` : ""}.`,
    },
    {
      q: "How were these estimates made?",
      a: `Aspirants entered their right and wrong answers after checking them against the provisional key. We combined how those ${snap.total} scores spread with the ${exam.posts} posts by category and the number of candidates${exam.registered ? ` (about ${fmt(exam.registered)} registered)` : ""}, allowing for the fact that people who share scores tend to have done well. ${snap.excludedAsFake} obviously fake scores were left out.`,
    },
  ];
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "Dataset",
      name: `${exam.fullName} ${year}: scores shared by candidates`,
      description: `${snap.total} self-reported scores for the ${exam.fullName} exam of ${d(exam.examDate, { day: "numeric", month: "long", year: "numeric" })}, with expected category-wise cut-offs.`,
      creator: { "@type": "Organization", name: "JK Aspirant" },
      temporalCoverage: `${exam.examDate}/${snap.lastScoreAt.slice(0, 10)}`,
      isAccessibleForFree: true,
    },
  ];

  return (
    <div className="page-shell max-w-xl py-4 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd(breadcrumbItems)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumb items={breadcrumbItems} />

      <section className="rounded-3xl bg-[hsl(var(--focus))] p-5 text-[hsl(var(--focus-fg))] sm:p-6" aria-labelledby="closed-title">
        <p className="flex items-center gap-2 font-mono-num text-[11px] uppercase tracking-[0.16em] opacity-75">
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
            <rect x="4" y="9" width="12" height="8" rx="2" />
            <path d="M7 9V6.5a3 3 0 0 1 6 0V9" />
          </svg>
          {exam.board} {exam.name} {year} rank predictor
        </p>
        <h1 id="closed-title" className="mt-3 text-[30px] leading-[1.1] sm:text-[36px]">
          Rank predictor closed
        </h1>
        <dl className="mt-4 grid grid-cols-3 gap-2">
          {(
            [
              [fmt(snap.total), "scores shared"],
              [ranFrom, "opened"],
              [ranTo, "closed"],
            ] as [string, string][]
          ).map(([v, k]) => (
            <div key={k} className="rounded-2xl bg-[hsl(var(--focus-fg)/0.1)] px-3 py-2">
              <dd className="whitespace-nowrap font-mono-num text-[19px] font-semibold leading-tight sm:text-[22px]">{v}</dd>
              <dt className="text-[11.5px] leading-tight opacity-75">{k}</dt>
            </div>
          ))}
        </dl>
      </section>

      {next && (
        <GroupList className="mt-5">
          <Row href={getToolsForExamSlug(next).length > 0 ? `/exams/${next}/expected-cut-off` : `/exams/${next}`} title={getToolsForExamSlug(next).length > 0 ? `${liveExams[next].title}: expected cut-off` : liveExams[next].title} sub={`${liveExams[next].posts?.toLocaleString("en-IN")} posts · ${examStatus(liveExams[next])}`} />
        </GroupList>
      )}

      <ClosedResults exam={exam} snap={snap} />

      <GroupList className="mt-8">
        {result && <Row href={`/results/${result.slug}`} title={`${resultName(result)} result ${year}`} sub={resultState(result) === "out" ? "Search by roll number or name" : resultState(result) === "declared" ? "Declared · official PDF" : "Not declared yet · where it stands"} />}
        {exam.answerKeyUrl && <Row href={exam.answerKeyUrl} external title="Provisional answer key (PDF)" sub="Series A, B, C and D" />}
        <Row href={`/exams/${exam.examSlug}`} title={`${exam.fullName} exam page`} sub="What's official so far, posts, pattern and notices" />
        {exam.examKey === "jkssb-faa-2026" && <Row href="/notifications/jkssb-faa-exam-integrity-press-note-2026" title="JKSSB press note on the exam" sub="19 November 2026" />}
        {rankExams
          .filter((t) => t.toolSlug !== exam.toolSlug && !t.closedOn)
          .flatMap((t) => [
            <Row key={t.toolSlug} href={toolHref(t)} title={`${t.fullName} rank predictor`} sub={t.isOpen ? "Open now" : `Opens ${t.opensOn ?? "after the exam"}`} />,
            ...(t.isOpen
              ? [<Row key={`${t.toolSlug}-cut`} href={`/exams/${t.examSlug}/expected-cut-off`} title={`${t.fullName} ${t.examDate.slice(0, 4)} expected cut-off`} sub="Category-wise, updated through the day" />]
              : []),
          ])}
      </GroupList>

      <TelegramNudge className="mt-4" title="Get the result the day it's out" sub="Final key, result and cut-offs, on Telegram" />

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
