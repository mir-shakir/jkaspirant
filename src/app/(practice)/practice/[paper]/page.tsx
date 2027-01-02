import Link from "@/components/Link";
import { siteConfig } from "@/config/site";
import { StartTest } from "@/practice/components/ContinueTest";
import { TestBar } from "@/practice/components/TestBar";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/Breadcrumb";
import { GroupList, PageHeader, Row } from "@/components/ui";
import { rankExams, toolHref } from "@/config/rank-predictor";
import { getExamFacts } from "@/content/exams";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { OptionContent, QuestionBody } from "@/practice/components/QuestionText";
import { LETTERS, accepted, fmtDuration, getPaper, papers, paperLabel, paperName, relatedPapers } from "@/practice/papers";
import { cutoffLists } from "@/practice/cutoffs";
import { fmtMarks } from "@/practice/score";
import { oneSection, topicCounts } from "@/practice/topics";
import { TopicCounts } from "@/components/exam/TopicCounts";

// The paper as an HTML page: every question with its official answer (behind
// "Show answer"), so it can be read, searched and found, plus one button to
// attempt it as a timed test.

export const dynamicParams = false;

export function generateStaticParams() {
  return papers.map((p) => ({ paper: p.slug }));
}

/** [1,2,3,7,8] -> "1–3, 7–8" */
function numberRanges(ns: number[]) {
  const out: string[] = [];
  for (let i = 0; i < ns.length; i++) {
    let j = i;
    while (j + 1 < ns.length && ns[j + 1] === ns[j] + 1) j++;
    out.push(i === j ? String(ns[i]) : `${ns[i]}–${ns[j]}`);
    i = j;
  }
  return out.join(", ");
}

const heldLong = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

export function generateMetadata({ params }: { params: { paper: string } }): Metadata {
  const p = getPaper(params.paper);
  if (!p) return {};
  if (p.written)
    return buildMetadata({
      title: `${p.title}: ${p.questions.length} Questions with Answers, Free`,
      description: `Free ${p.title.replace(/^JKSSB /, "")}: ${p.questions.length} new questions, ${fmtDuration(p.durationMin)}, −${p.negative} for a wrong answer, on ${p.written.syllabus}. Every answer explained. Pause any time, detailed report at the end.`,
      canonicalPath: `/practice/${p.slug}`,
      keywords: p.written.keywords,
    });
  if (p.mock)
    return buildMetadata({
      title: `${p.title}: 120 Questions with Answers, Free`,
      description: `Free ${p.title.replace(/^JKSSB /, "")} on JKSSB's latest MTS syllabus: ${p.sections.map(([n, c]) => `${n} ${c}`).join(", ")}. Every question was asked in a real JKSSB paper. Pause any time, detailed report at the end.`,
      canonicalPath: `/practice/${p.slug}`,
      keywords: ["JKSSB Class IV mock test", "JKSSB MTS mock test", "JKSSB Class 4th mock test free", "Class IV practice paper JKSSB"],
    });
  return buildMetadata({
    title: `${p.searchName} Previous Year Paper ${p.year} with Answers + Free Mock Test`,
    description: `All ${p.questions.length} questions of the ${p.searchName} written exam held on ${heldLong(p.heldOn)}, with answers checked against JKSSB's final answer key. Attempt it as a ${fmtDuration(p.durationMin)} timed test with negative marking${p.cutoffs.length ? ` and see where you'd stand against the ${p.year} cut-offs` : ""}.`,
    canonicalPath: `/practice/${p.slug}`,
    keywords: [
      `${p.searchName} previous year paper`,
      `${p.searchName} question paper ${p.year}`,
      `${p.searchName} previous year paper with answers`,
      `${p.searchName} answer key ${p.year}`,
      `${p.searchName} mock test`,
    ],
  });
}

export default function PaperPage({ params }: { params: { paper: string } }) {
  const p = getPaper(params.paper);
  if (!p) notFound();
  const lists = cutoffLists(p);
  const omLine = lists
    .map((l) => ({ l, om: l.rows.find((r) => r.category === "OM")?.cutoff }))
    .filter((x) => x.om !== undefined)
    .map((x) => `${x.l.label} ${fmtMarks(x.om!)}`)
    .join(", ");
  const tools = rankExams.filter((t) => p.forExams.includes(t.examSlug) && !t.closedOn);
  const exams = p.forExams.map((s) => getExamFacts(s)).filter((e): e is NonNullable<typeof e> => !!e);

  const breadcrumbItems = [
    { name: "Practice", path: "/practice" },
    { name: `${paperName(p)}`, path: `/practice/${p.slug}` },
  ];
  const fromPapers = Array.from(new Set(p.questions.map((q) => q.source?.split(", question")[0]).filter(Boolean)));
  const corrected = p.questions.filter((q) => q.officialKey !== undefined).map((q) => q.n);
  const faqs = [
    {
      q: `Where are the answers from?`,
      a: p.written ? "The questions are new, written for this test. Each answer was worked out or checked twice, and has a short explanation." : p.mock ? `Every question was asked by JKSSB in ${fromPapers.join(", ")}, and the answers follow JKSSB's final keys. The source is shown under each question.` : `From JKSSB's provisional answer key (${heldLong(p.heldOn)}) with the changes made in the final answer key after objections. Both are linked below.${
        corrected.length
          ? ` Where JKSSB's key is plainly wrong we give the correct answer instead (question${corrected.length > 1 ? "s" : ""} ${corrected.join(", ")}), so your score here can differ by a mark or two from the official marking.`
          : ""
      }`,
    },
    {
      q: "How is the test marked?",
      a: `+${p.marksPerCorrect} for a right answer, −${p.negative} for a wrong one, 0 for a question left blank, the same as the real exam. You get ${fmtDuration(p.durationMin)}.`,
    },
    ...(omLine ? [{ q: `What was the ${p.year} cut-off?`, a: `Open merit: ${omLine}, out of ${p.questions.length}. Your score card compares your marks with every category.` }] : []),
  ];
  if (exams.length) faqs.splice(1, 0, { q: "Which exam is this paper useful for?", a: `${exams.map((e) => e.title).join(", ")}. ${p.written ? p.written.why : p.mock ? "It follows the syllabus JKSSB used for its 2025 MTS exam; the Class-IV syllabus isn't published yet." : p.forExams.includes("class-iv-mts") ? "JKSSB hasn't published the Class-IV syllabus yet; this is an official paper of a similar level." : "It is an official JKSSB paper for the same kind of post."}` });
  const jsonLd = [
    buildBreadcrumbJsonLd(breadcrumbItems),
    {
      "@context": "https://schema.org",
      "@type": ["Quiz", "LearningResource"],
      name: p.mock ? p.title : `${p.title} with answers and free mock test`,
      url: `${siteConfig.url}/practice/${p.slug}`,
      about: { "@type": "Thing", name: `${p.searchName} written exam` },
      learningResourceType: "Practice test",
      educationalUse: "Exam preparation",
      timeRequired: `PT${p.durationMin}M`,
      inLanguage: "en",
      isAccessibleForFree: true,
      datePublished: p.heldOn,
      publisher: { "@type": "Organization", name: siteConfig.name },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })),
    },
  ];

  const topics = topicCounts(p);
  const more = relatedPapers(p).slice(0, 3);
  const sections = p.sections.map(([name]) => {
    const qs = p.questions.filter((q) => q.section === name);
    return { name, qs, range: numberRanges(qs.map((q) => q.n)) };
  });

  return (
    <div className="page-shell max-w-xl py-4 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumb items={breadcrumbItems} />
      <PageHeader
        kicker={p.mock ? "JKSSB · mock test" : `JKSSB · held ${heldLong(p.heldOn)}`}
        title={p.mock ? p.title : `${paperName(p)} question paper with answers`}
        lede={p.written ? `${p.questions.length} new questions on ${p.written.syllabus}: ${p.sections.map(([n, c]) => `${n.replace("General Knowledge", "GK")} ${c}`).join(", ")}. Every answer comes with a short explanation.` : p.mock ? `${p.questions.length} questions in the pattern of JKSSB's latest MTS syllabus: ${p.sections.map(([n, c]) => `${n} ${c}`).join(", ")}. All of them were asked in real JKSSB papers, none in our other Class-IV tests.` : `${p.post}. ${p.note ? `${p.questions.length}` : `All ${p.questions.length}`} questions (Series ${p.series}), answers checked against JKSSB's final answer key.${p.note ? ` ${p.note}` : ""}`}
      />

      <TestBar slug={p.slug} durationMin={p.durationMin} watch="start-test" />

      <div id="start-test" className="surface-card mt-5 p-4">
        <p className="text-[15px] font-medium">Attempt it like the real exam</p>
        <p className="mt-1 text-[14px] leading-6 text-[hsl(var(--muted))]">
          {fmtDuration(p.durationMin)} · +{p.marksPerCorrect} right, −{p.negative} wrong · pause any time. You get a detailed report at the end: strong and weak areas, marks lost to wrong answers{p.cutoffs.length ? `, and how you compare with the ${p.year} cut-offs` : ""}. Free, no sign-up.
        </p>
        <StartTest slug={p.slug} questions={p.questions.length} durationMin={p.durationMin} />
      </div>

      {oneSection(p) ? (
        <details className="group mt-6 border-y">
          <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 py-2 [&::-webkit-details-marker]:hidden">
            <span>
              <span className="block text-[15px] font-medium leading-snug">What it asked, by topic</span>
              <span className="block text-[13px] text-[hsl(var(--muted))]">{topics.slice(0, 3).map((t) => `${t.topic} ${t.n}`).join(" · ")}</span>
            </span>
            <span className="text-xl leading-none text-[hsl(var(--muted))] transition-transform group-open:rotate-45">+</span>
          </summary>
          <div className="pb-4">
            <TopicCounts counts={topics} />
          </div>
        </details>
      ) : (
      <nav aria-label="Sections" className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4">
        {sections.map((s, i) => (
          <a key={s.name} href={`#s${i + 1}`} className="chip">
            {s.name.replace("General Knowledge", "GK")} · {s.qs.length}
          </a>
        ))}
      </nav>
      )}

      {sections.map((s, i) => (
        <section key={s.name} id={`s${i + 1}`} className="mt-8 scroll-mt-20" aria-labelledby={`h${i + 1}`}>
          <h2 id={`h${i + 1}`} className="text-[21px]">
            {s.name}
          </h2>
          <p className="mt-0.5 text-[13px] text-[hsl(var(--muted))]">
            Questions {s.range}
          </p>
          <ol className="mt-3 space-y-3">
            {s.qs.map((q) => (
              <li key={q.n} id={`q${q.n}`} className="surface-card scroll-mt-20 p-4">
                <div className="flex gap-2 text-[15px] leading-6">
                  <span className="shrink-0 font-mono-num font-semibold text-[hsl(var(--muted))]">{q.n}.</span>
                  <QuestionBody q={q} />
                </div>
                <ol className="mt-2 space-y-1 pl-7 text-[14.5px] leading-6">
                  {q.options.map((o, k) => (
                    <li key={k} className="flex gap-2">
                      <span className="shrink-0 font-mono-num text-[hsl(var(--muted))]">{LETTERS[k]})</span>
                      <span>
                        <OptionContent q={q} k={k} />
                      </span>
                    </li>
                  ))}
                </ol>
                {q.source && <p className="mt-2 pl-7 text-[12.5px] text-[hsl(var(--muted))]">{q.source}</p>}
                <details className="group mt-2 pl-7">
                  <summary className="inline-flex min-h-[40px] cursor-pointer list-none items-center text-[14px] font-medium text-[hsl(var(--accent-strong))] dark:text-[hsl(var(--accent))] [&::-webkit-details-marker]:hidden">
                    <span className="group-open:hidden">Show answer</span>
                    <span className="hidden group-open:inline">Answer</span>
                  </summary>
                  <p className="text-[14.5px] leading-6">
                    {accepted(q).length === 0 ? (
                      <span className="font-semibold">Dropped by JKSSB</span>
                    ) : (
                      accepted(q).map((k) => (
                        <span key={k} className="block font-semibold">
                          {LETTERS[k]}) {q.options[k]}
                        </span>
                      ))
                    )}
                    {q.note && <span className="mt-1 block text-[13px] text-[hsl(var(--muted))]">{q.note}</span>}
                  </p>
                </details>
              </li>
            ))}
          </ol>
        </section>
      ))}

      <Link href={`/practice/${p.slug}/attempt`} className="btn-secondary mt-8 w-full">
        Take the test, get a detailed report
      </Link>

      {more.length > 0 && (
        <>
          <h2 className="mt-10 text-[21px]">{exams.length > 0 ? "More tests for this exam" : "More tests"}</h2>
          <GroupList className="mt-3">
            {more.map((x) => (
              <Row key={x.slug} href={`/practice/${x.slug}`} title={paperLabel(x)} sub={`Timed test · ${x.questions.length} questions · ${fmtDuration(x.durationMin)}`} />
            ))}
          </GroupList>
        </>
      )}

      {!p.mock && (
        <>
      <h2 className="mt-10 text-[21px]">Official sources</h2>
      <GroupList className="mt-3">
        <Row href={p.questionPdf} external title="Question paper (PDF)" sub={`Series ${p.series}, jkssb.nic.in`} />
        {p.answerKeys.map((k) => (
          <Row key={k.url} href={k.url} external title={k.label} sub="jkssb.nic.in" />
        ))}
      </GroupList>
        </>
      )}

      {exams.length + tools.length + (p.openings?.length ?? 0) > 0 && (
        <>
      <h2 className="mt-10 text-[21px]">{p.openings ? "New posts to apply for" : "For this year\u2019s exam"}</h2>
      <GroupList className="mt-3">
        {p.openings?.map((o) => <Row key={o.href} href={o.href} title={o.title} sub={o.sub} />)}
        {exams.map((e) => (
          <Row key={e.slug} href={`/exams/${e.slug}`} title={e.title} sub="Exam date, admit card and official notices" />
        ))}
        {exams.filter((e) => e.pastCutoffs).map((e) => (
          <Row key={`${e.slug}-pc`} href={`/exams/${e.slug}/previous-cut-off`} title={`${e.title}: ${p.year} cut-off`} sub="Category-wise, from the final selection list" />
        ))}
        {tools.map((t) => (
          <Row key={t.toolSlug} href={toolHref(t)} title={`${t.fullName} rank predictor`} sub={t.isOpen ? "Open now" : `Opens ${t.opensOn ?? "after the exam"}`} />
        ))}
      </GroupList>
        </>
      )}

      <section className="mt-9">
        <h2 className="text-[21px]">Common questions</h2>
        <div className="mt-1 divide-y border-b">
          {faqs.map((x) => (
            <details key={x.q} className="group">
              <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 py-2 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
                {x.q}
                <span className="text-xl leading-none text-[hsl(var(--muted))] transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="pb-4 text-[14.5px] leading-6 text-[hsl(var(--muted))]">{x.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
