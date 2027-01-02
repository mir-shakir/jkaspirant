import { notFound } from "next/navigation";
import Link from "@/components/Link";
import { Metadata } from "next";
import { ExamHeader, examBreadcrumbs } from "@/components/ExamHeader";
import { UpdateRow } from "@/components/UpdateRow";
import { GroupList, Row, Section } from "@/components/ui";
import { buildMetadata, buildExamJsonLd, buildBreadcrumbJsonLd } from "@/lib/seo";
import { getCutoffs, getExamBySlug, getExamSlugs, getExamSections } from "@/lib/queries/exams";
import { getNotificationsForExam } from "@/lib/queries/notifications";
import { examOgImage, examStage, getToolsForExamSlug, toolHref } from "@/config/rank-predictor";
import { nextEventForExam, relativeDay, upcomingEvents } from "@/content/calendar";
import { getResultForExam, getResultsForExam, resultName, resultState } from "@/content/results";
import { getExamFacts } from "@/content/exams";
import { fmtDuration, papers as practicePapers, paperLabel, paperName } from "@/practice/papers";
import { examFaqJsonLd, examSeoDescription, examAwaitingResultSeo, examSeoTitle } from "@/content/exams/seo";
import { examStatus, liveExams } from "@/config/exams";
import { formWindows } from "@/lib/calendar-wall";
import { listLabel } from "@/components/rank/meritListOptions";
import { applyLine, AtAGlance, ExamFactsView } from "@/components/exam/ExamFactsView";
import { TopicCounts } from "@/components/exam/TopicCounts";
import { mainTopics, ownPaper, topicCounts } from "@/practice/topics";
import { WomenCutoffs } from "@/components/exam/WomenCutoffs";

export const revalidate = 1800; // "Today", "Tomorrow" and the next event move on by themselves

interface PageProps {
  params: { slug: string };
}

export async function generateStaticParams() {
  const slugs = await getExamSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const exam = await getExamBySlug(params.slug);
  if (!exam) return {};
  const facts = getExamFacts(exam.slug);
  const live = liveExams[exam.slug];
  // Every predictor list closed and the result still awaited: answer key / cut-off / what's next.
  const res = getResultForExam(exam.slug);
  const tools = getToolsForExamSlug(exam.slug);
  const awaiting =
    facts && (!res || resultState(res) !== "out") && tools.length > 0 && tools.every((t) => t.closedOn)
      ? examAwaitingResultSeo(facts, res ? resultName(res) : facts.title.replace(/^JK Police /, "JKP "))
      : null;
  return buildMetadata({
    title: awaiting ? awaiting.title : facts ? examSeoTitle(facts, examStage(exam.slug)) : live?.seoTitle ? live.seoTitle : live?.parts ? `${exam.title} 2026: Exam Dates, Posts, Syllabus & Cut-offs` : `${exam.title}: Latest Updates & Exam Dates`,
    description: awaiting
      ? awaiting.description
      : facts
      ? examSeoDescription(facts, examStage(exam.slug))
      : live?.parts
        ? `${exam.title}: ${examStatus(live)}. Posts, exam pattern, eligibility and past cut-offs for each exam.`
        : `${exam.title}: latest updates, exam dates and tools for J&K aspirants.`,
    canonicalPath: `/exams/${exam.slug}`,
    keywords: exam.seo_keywords || undefined,
    // Before the exam: the exam card; once it is held: the rank predictor card.
    ogImage: exam.og_image_url || examOgImage(exam.slug, !!facts),
  });
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export default async function ExamOverviewPage({ params }: PageProps) {
  const exam = await getExamBySlug(params.slug);
  if (!exam) notFound();

  const [sections, cutoffs, updates] = await Promise.all([
    getExamSections(exam.id),
    getCutoffs(exam.id),
    // Parts of a hub (e.g. Constable Executive) also show the hub's updates.
    Promise.all(
      [exam.slug, ...Object.entries(liveExams).filter(([, v]) => v.parts?.includes(exam.slug) || (exam.slug === "sub-inspector-telecom" && v.parts)).map(([s]) => s)].map((s) =>
        getNotificationsForExam(s, 3)
      )
    ).then((lists) => lists.flat().filter((n, i, a) => a.findIndex((m) => m.slug === n.slug) === i).slice(0, 3)),
  ]);

  const facts = getExamFacts(exam.slug);
  const rankTools = getToolsForExamSlug(exam.slug);
  const rankTool = rankTools[0] ?? null;
  const stage = examStage(exam.slug);
  const results = getResultsForExam(exam.slug);
  const result = results[0] ?? null;
  const expectedSyllabus = facts?.syllabus ? null : facts?.expectedSyllabus;
  // Several open or upcoming merit lists share the expected cut-off page (toolHref points there).
  const oneListPage = rankTools.length > 1 && rankTools.every((t) => toolHref(t).startsWith(`/exams/${exam.slug}/expected-cut-off`));
  // Practice papers for this exam, or for any of its parts (the Constable page covers four exams).
  const covered = [exam.slug, ...(liveExams[exam.slug]?.parts ?? [])];
  // The post's own paper first, then papers of close exams (forExams lists the closest exam first).
  const practice = practicePapers
    .filter((pp) => pp.forExams.some((s) => covered.includes(s)))
    .sort((a, b) => Number(b.forExams[0] === exam.slug) - Number(a.forExams[0] === exam.slug));
  // Before the exam the papers sit near the top; once it is over they move to "Prepare".
  const examAhead = !!liveExams[exam.slug]?.awaited || upcomingEvents().some((e) => e.kind === "exam" && e.examSlug && covered.includes(e.examSlug));
  // What the post's own last paper asked, by topic: the syllabus gives marks by section, not where to begin.
  const asked = facts?.syllabus ? ownPaper(practice, exam.slug) : null;
  const askedCounts = asked ? topicCounts(asked) : [];
  const askedMain = mainTopics(askedCounts);
  const nextEvent = nextEventForExam(exam.slug);
  // Forms open or coming: "Can I apply?" leads, and the last exam's result moves below the practice papers.
  const canApply = !!facts?.needs && formWindows().some((w) => w.examSlug === exam.slug);
  const resultRows = results.map((r) => (
        <Row
          key={r.slug}
          href={`/results/${r.slug}`}
          title={resultState(r) === "out" ? (results.length > 1 ? `${resultName(r)} result: search by roll number or name` : "Result: search by roll number or name") : `${resultName(r)} result ${r.examDate.slice(-4)}`}
          sub={resultState(r) === "awaited" ? "Not declared yet · where it stands" : resultState(r) === "declared" ? "Declared · official PDF" : `${r.title.replace(/^JKSSB /, "")} exam · your marks and rank`}
        />
  ));
  // A new recruitment has no cut-off of its own yet: link those of the last exams for the same posts.
  const lastExams = facts?.pastCutoffs ? [] : Object.entries(liveExams).filter(([s, e]) => e.next === exam.slug && getExamFacts(s)?.pastCutoffs);
  const latestCutoffYear = cutoffs.length > 0 ? Math.max(...cutoffs.map((c) => c.year)) : null;
  const hasPrepare = sections.syllabus + sections.papers + sections.cutoffs + sections.dates > 0 || (!examAhead && practice.length > 0);

  return (
    <div className="page-shell py-4 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildExamJsonLd(exam)) }} />
      {facts && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(examFaqJsonLd(facts)) }} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd(examBreadcrumbs(exam, "overview"))) }} />
      <ExamHeader exam={exam} tab="overview" />

      {/* An exam with several merit lists has one page for all of them: one card, not one per list. */}
      {(oneListPage ? rankTools.slice(0, 1) : rankTools).map((rankTool, i) => (
        <Link
          key={rankTool.toolSlug}
          href={oneListPage || rankTool.early ? `/exams/${exam.slug}/expected-cut-off` : toolHref(rankTool)}
          className={`${i === 0 ? "mt-5" : "mt-3"} flex items-center justify-between gap-3 rounded-2xl bg-[hsl(var(--focus))] px-4 py-4 text-[hsl(var(--focus-fg))]`}
        >
          <span>
            <span className="block text-[16px] font-semibold">
              {oneListPage
                ? rankTool.closedOn
                  ? "Expected cut-off"
                  : rankTool.isOpen
                  ? "Predict your rank · expected cut-off"
                  : "Rank predictor and expected cut-off 🔒"
                : rankTool.closedOn
                  ? `${rankTool.name} rank predictor`
                  : rankTool.isOpen
                    ? `Predict your ${rankTool.name} rank`
                    : rankTool.early
                      ? `Expected cut-off: ${rankTool.early.low}–${rankTool.early.high}`
                      : `${rankTool.name} rank predictor 🔒`}
            </span>
            <span className="mt-0.5 block text-[13px] opacity-75">
              {rankTool.closedOn
                ? oneListPage
                  ? `${rankTools.map((t) => listLabel(t)).join(" and ")} · final, by category`
                  : "Closed · expected cut-off by category"
                : rankTool.isOpen
                  ? oneListPage
                    ? `${rankTools.map((t) => listLabel(t)).join(" or ")} · category-wise, updated through the day`
                    : "Score and expected rank in under a minute"
                  : rankTool.early
                    ? rankTool.early.byCategory
                      ? "Our early estimate, category-wise · check your score"
                      : `${rankTool.name}, open merit · our early estimate`
                    : `Opens ${rankTool.opensOn ?? "after the exam"}`}
            </span>
          </span>
          <svg viewBox="0 0 20 20" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4 10h12m-4.5-4.5L16 10l-4.5 4.5" />
          </svg>
        </Link>
      ))}

      {(canApply || (rankTool && !rankTool.closedOn) || facts?.pastCutoffs || result || expectedSyllabus || (facts?.syllabus && examAhead)) && (
        <GroupList className="mt-3">
          {canApply && <Row href="#eligibility" title="Can I apply?" sub={applyLine(facts!)} />}
          {facts?.syllabus && examAhead && <Row href="#syllabus" title="Syllabus, topic by topic" sub={facts.syllabus.sections[0].name.startsWith("Technical") ? "With the 40-mark technical part" : "Every section with its marks"} />}
          {asked && askedMain && examAhead && <Row href="#asked" title="What to study first" sub={`The ${askedMain.k} topics that made up ${askedMain.sum} of the ${askedMain.all} questions in ${asked.year}`} />}
          {expectedSyllabus && <Row href="#expected-syllabus" title="Expected syllabus" sub={`${expectedSyllabus.paper} · topic by topic`} />}
          {!canApply && resultRows}
          {stage === "key" && rankTool?.answerKeyUrl && (
            <Row href={rankTool.answerKeyUrl} external title="Official answer key (PDF)" sub="Check your answers, then your rank" />
          )}
          {rankTool && !rankTool.closedOn && !oneListPage && !(rankTool.early && !rankTool.isOpen) && (
            <Row
              href={`/exams/${rankTool.examSlug}/expected-cut-off`}
              title={`Expected cut-off ${rankTool.examDate.slice(0, 4)}`}
              sub={rankTool.isOpen ? "Category-wise, updated through the day" : rankTool.postponed ? "Our early estimate, new exam date awaited" : `From ${rankTool.opensOn ?? "exam day"}`}
            />
          )}
          {facts?.pastCutoffs && <Row href={`/exams/${exam.slug}/previous-cut-off`} title="Previous year cut-off" sub="Category-wise, from the last final selection list" />}
        </GroupList>
      )}

      {liveExams[exam.slug]?.next && (
        <GroupList className="mt-5">
          <Row href={`/exams/${liveExams[exam.slug].next}`} title={liveExams[liveExams[exam.slug].next!].title} sub={`${liveExams[liveExams[exam.slug].next!].posts?.toLocaleString("en-IN")} posts · ${examStatus(liveExams[liveExams[exam.slug].next!])}`} />
        </GroupList>
      )}

      {nextEvent && (
        <p className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-[hsl(var(--panel-soft))] px-4 py-3.5 text-[14.5px]">
          <span>
            <span className="text-[hsl(var(--muted))]">Next: </span>
            {nextEvent.href ? (
              <Link href={nextEvent.href} className="font-semibold underline underline-offset-4">{nextEvent.title}</Link>
            ) : (
              <strong className="font-semibold">{nextEvent.title}</strong>
            )}
            {nextEvent.tentative && <span className="text-[hsl(var(--muted))]"> (expected)</span>}
          </span>
          <span className="shrink-0 font-mono-num text-[13px] font-semibold text-[hsl(var(--accent))]">{relativeDay(nextEvent.date)}</span>
        </p>
      )}

      {examAhead && practice.length > 0 && !(practice.length > 4 && liveExams[exam.slug]?.parts) && (
        <section className="mt-6" aria-labelledby="practise">
          <h2 id="practise" className="text-[19px]">
            Practise before the exam
          </h2>
          <GroupList className="mt-2">
            {practice.map((pp) => (
              <Row
                key={pp.slug}
                href={`/practice/${pp.slug}`}
                title={`${paperLabel(pp)}`}
                sub={`Timed test · ${pp.questions.length} questions · ${fmtDuration(pp.durationMin)} · free`}
              />
            ))}
          </GroupList>
        </section>
      )}

      {canApply && resultRows.length > 0 && <GroupList className="mt-6">{resultRows}</GroupList>}

      {facts && <AtAGlance facts={facts} />}

      {lastExams.length > 0 && (
        <Section title="Cut-offs of the last recruitment" className="!mt-6">
          <GroupList>
            {lastExams.map(([s, e]) => (
              <Row key={s} href={`/exams/${s}/previous-cut-off`} title={e.title.replace("JK Police ", "")} sub="Previous cut-off, category-wise" />
            ))}
          </GroupList>
        </Section>
      )}

      {liveExams[exam.slug]?.parts && (
        <Section title={facts ? "Choose your post" : "Choose your exam"} className="!mt-6">
          <GroupList>
            {liveExams[exam.slug].parts!.map((slug) => (
              <Row
                key={slug}
                href={`/exams/${slug}`}
                title={liveExams[slug].title.replace("JK Police ", "")}
                sub={examStatus(liveExams[slug])}
                meta={liveExams[slug].posts ? `${liveExams[slug].posts!.toLocaleString("en-IN")} posts` : undefined}
              />
            ))}
          </GroupList>
        </Section>
      )}

      {hasPrepare && (
        <Section title="Prepare" className="!mt-6">
          <GroupList>
            {sections.syllabus > 0 && (
              <Row href={`/exams/${exam.slug}/syllabus`} title="Syllabus" sub={`${plural(sections.syllabus, "section")} with topics and marks`} />
            )}
            {sections.papers > 0 && (
              <Row href={`/exams/${exam.slug}/previous-papers`} title="Previous papers" sub={`${plural(sections.papers, "paper")} to download`} />
            )}
            {sections.cutoffs > 0 && (
              <Row href={`/exams/${exam.slug}/cut-offs`} title="Cut-offs" sub={`Category-wise, latest ${latestCutoffYear}`} />
            )}
            {sections.dates > 0 && <Row href={`/exams/${exam.slug}/important-dates`} title="Important dates" sub={plural(sections.dates, "date")} />}
            {!examAhead &&
              practice.map((pp) => (
                <Row key={pp.slug} href={`/practice/${pp.slug}`} title={`Practice test: ${paperName(pp)}`} sub={pp.mock ? "Timed test with answers" : "The official paper as a timed test, with answers"} />
              ))}
          </GroupList>
        </Section>
      )}

      {updates.length > 0 && (
        <Section title="Latest" action={{ href: "/notifications", label: "All updates" }} className={hasPrepare || facts ? "" : "!mt-6"}>
          <GroupList>
            {updates.map((n) => (
              <UpdateRow key={n.id} update={n} />
            ))}
          </GroupList>
        </Section>
      )}

      {facts && (
        <ExamFactsView
          facts={facts}
          afterSyllabus={
            asked && (
              <Section title={`What the ${asked.year} paper asked`} id="asked">
                <p className="mb-2 text-[14.5px] leading-6">
                  {askedMain
                    ? `Start with the first ${askedMain.k}: they were ${askedMain.sum} of the ${askedMain.all} questions in ${new Date(asked.heldOn).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}. The next paper can be different, so don't skip the rest.`
                    : `The ${askedCounts.reduce((s, t) => s + t.n, 0)} questions were spread over ${askedCounts.length} topics, so give every section its time.`}
                </p>
                <TopicCounts counts={askedCounts} />
                <p className="mt-2 text-[13px] text-[hsl(var(--muted))]">Questions per topic, counted by us in JKSSB&apos;s paper.</p>
                <GroupList className="mt-3">
                  <Row href={`/practice/${asked.slug}`} title={`Practise the ${paperLabel(asked)}`} sub="Timed test with answers and a report by topic" />
                </GroupList>
              </Section>
            )
          }
        />
      )}
      <WomenCutoffs facts={facts} />

    </div>
  );
}
