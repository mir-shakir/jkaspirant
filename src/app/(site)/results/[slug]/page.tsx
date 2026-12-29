import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/Breadcrumb";
import { GroupList, PageHeader, Row, Section } from "@/components/ui";
import { ResultSearch } from "@/components/results/ResultSearch";
import { buildMetadata, buildBreadcrumbJsonLd } from "@/lib/seo";
import { allResultSheets, getResultSheet, isPublic, pastResultGaps, resultName, resultState, type ResultSheet } from "@/content/results";
import { getExamFacts } from "@/content/exams";
import { rankExams, toolHref } from "@/config/rank-predictor";
import { TelegramNudge } from "@/components/TelegramNudge";

interface PageProps {
  params: { slug: string };
}

export function generateStaticParams() {
  return allResultSheets.map((s) => ({ slug: s.slug }));
}
export const dynamicParams = false;
export const revalidate = 3600; // "Exam on ..." becomes "Not declared yet" on the exam day by itself

export function generateMetadata({ params }: PageProps): Metadata {
  const s = getResultSheet(params.slug);
  if (!s) return {};
  const state = resultState(s);
  const name = resultName(s);
  const year = s.examDate.slice(-4);
  const og = s.examSlug && getExamFacts(s.examSlug) ? `/og/exam/${s.examSlug}` : undefined;
  if (state === "out")
    return buildMetadata({
      title: s.searchName ? `${name} Result ${year} Out: Search by Roll Number or Name, Marks and Rank` : `${s.title} Result: Search by Roll Number or Name`,
      description: `Find your ${s.title} marks and rank among ${s.rows.length.toLocaleString("en-IN")} candidates in seconds, without opening the large official PDF.${s.outOf ? ` Marks out of ${s.outOf}.` : ""}`,
      canonicalPath: `/results/${s.slug}`,
      ogImage: og,
    });
  return buildMetadata({
    title:
      state === "declared"
        ? `${name} Result ${year} Out: Official PDF, Search by Roll Number or Name`
        : `${name} Result ${year}: Date, Merit List${name.length > 26 ? " & Roll Number Search" : ", Search by Roll Number or Name"}`,
    description:
      state === "declared"
        ? `JKSSB has declared the ${s.title} result. Open the official PDF here; search by roll number or name is being added.`
        : `${s.title} result is not declared yet. Exam ${isPublic(s) ? `held ${s.examDate}; final answer key next` : `on ${s.examDate}`}. On result day, search your marks and rank here by roll number or name, without the PDF.`,
    canonicalPath: `/results/${s.slug}`,
    ogImage: og,
  });
}

const fmt = (n: number) => n.toLocaleString("en-IN");

export default function ResultPage({ params }: PageProps) {
  const s = getResultSheet(params.slug);
  if (!s) notFound();
  if (resultState(s) !== "out") return <Awaited s={s} />;
  const n = s.rows.length;
  const marks = s.rows.map((r) => r[3]);
  const median = marks[Math.floor(n / 2)];
  const top = marks[0];
  // Spread of marks in 10-mark bands, highest first.
  const band = 10;
  const counts = new Map<number, number>();
  for (const m of marks) {
    const b = Math.max(0, Math.floor(m / band) * band);
    counts.set(b, (counts.get(b) ?? 0) + 1);
  }
  const bands = Array.from(counts.entries()).sort((a, b) => b[0] - a[0]);
  const maxCount = Math.max(...bands.map(([, c]) => c));
  const facts = s.examSlug ? getExamFacts(s.examSlug) : null;
  const cut = facts?.pastCutoffs?.tables.map((t) => [t.label, t.rows.find((r) => r[0] === "OM")?.[1]] as const) ?? [];
  const breadcrumbItems = [
    { name: "Results", path: "/results" },
    { name: s.title, path: `/results/${s.slug}` },
  ];

  return (
    <div className="page-shell max-w-xl py-4 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd(breadcrumbItems)) }} />
      <Breadcrumb items={breadcrumbItems} />
      <PageHeader kicker={s.declared ? `Result declared ${s.declared}` : "JKSSB score sheet"} title={`${s.title} result`} lede={`Exam held ${s.examDate}. Find your marks and rank without opening the ${fmt(n)}-row PDF.`} />

      <div className="surface-card mt-5 p-4">
        <ResultSearch slug={s.slug} candidates={n} outOf={s.outOf} />
      </div>

      <dl className="mt-4 grid grid-cols-3 gap-2">
        {[
          ["Candidates", fmt(n)],
          ["Top score", `${top}`],
          ["Median", `${median}`],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl bg-[hsl(var(--panel-soft))] px-3 py-2">
            <dt className="text-[11px] text-[hsl(var(--muted))]">{k}</dt>
            <dd className="font-mono-num text-[18px] font-semibold">{v}</dd>
          </div>
        ))}
      </dl>

      {cut.length > 0 && (
        <p className="mt-3 text-[13.5px] leading-5 text-[hsl(var(--muted))]">
          Lowest open-merit marks selected: {cut.map(([l, v]) => `${l} ${v}`).join(", ")}{s.outOf ? ` (out of ${s.outOf})` : ""}.
        </p>
      )}

      <Section title="How marks were spread">
        <div className="surface-card p-4">
          <ul className="space-y-1.5">
            {bands.map(([b, c]) => (
              <li key={b} className="flex items-center gap-3 text-[12.5px]">
                <span className="w-16 shrink-0 font-mono-num text-[hsl(var(--muted))]">
                  {b}–{b + band - 0.25}
                </span>
                <span className="h-3 rounded-sm bg-[hsl(var(--accent)/0.75)]" style={{ width: `${Math.max(1, (c / maxCount) * 70)}%` }} />
                <span className="font-mono-num">{fmt(c)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[12px] text-[hsl(var(--muted))]">Candidates in each 10-mark band. Negative scores are counted under 0.</p>
        </div>
      </Section>

      <GroupList className="mt-6">
        {facts?.pastCutoffs && <Row href={`/exams/${s.examSlug}/previous-cut-off`} title="Previous year cut-off" sub="Category-wise, from the final selection list" />}
        {s.examSlug && (
          <Row
            href={`/exams/${s.examSlug}`}
            title={facts && !facts.pastCutoffs ? `Next ${facts.title} exam` : "Past cut-offs and the next exam"}
            sub={facts && !facts.pastCutoffs ? `${facts.postsTotal.toLocaleString("en-IN")} posts, dates and syllabus` : "Category-wise cut-offs, pattern and dates"}
          />
        )}
        {/* No exam page for this post yet: point to the cut-offs and dates of the others. */}
        {!s.examSlug && <Row href="/cut-offs" title="JKSSB previous cut-offs" sub="Category-wise, for every exam we cover" />}
        {!s.examSlug && <Row href="/calendar" title="Upcoming JKSSB exams" sub="Exam, admit card and application dates" />}
        <Row href={s.pdf} external title="Official result (PDF)" sub="jkssb.nic.in" />
      </GroupList>
      <p className="mt-3 text-[12.5px] text-[hsl(var(--muted))]">
        Read from the official score sheet. If anything differs, the official PDF is correct.
      </p>
    </div>
  );
}

/** Before the result (and on result day until the search is ready): same URL, so it can rank early. */
function Awaited({ s }: { s: ResultSheet }) {
  const declared = resultState(s) === "declared";
  const held = isPublic(s);
  const name = resultName(s);
  const year = s.examDate.slice(-4);
  const facts = s.examSlug ? getExamFacts(s.examSlug) : null;
  const tool = s.examSlug ? rankExams.find((t) => t.examSlug === s.examSlug) : undefined;
  const breadcrumbItems = [
    { name: "Results", path: "/results" },
    { name: s.title, path: `/results/${s.slug}` },
  ];
  const days = pastResultGaps.map((g) => g.days);
  const gapRange = `${Math.min(...days)} days to about ${Math.round(Math.max(...days) / 7)} weeks`;
  const gaps = pastResultGaps.map((g) => `${g.post}: exam ${g.exam}, result ${g.result} (${g.days} days)`).join("; ");
  const faqs = [
    {
      q: `When will the ${name} result ${year} be declared?`,
      a: declared
        ? `It has been declared${s.declared ? ` on ${s.declared}` : ""}. The official PDF is linked on this page.`
        : `JKSSB has not announced a date. The exam ${held ? "was held" : "is"} on ${s.examDate}; the final answer key usually comes first, then the result. Recent JKSSB written-exam results came ${gapRange} after the exam (${gaps}).`,
    },
    {
      q: `How do I check the ${name} result ${year}?`,
      a: `JKSSB publishes it as a PDF on jkssb.nic.in. On this page you can search it by roll number or name and see your marks and rank, without downloading the PDF.`,
    },
    ...(s.about
      ? [
          { q: `How many posts are there?`, a: `${s.about.posts.toLocaleString("en-IN")} posts${s.about.candidates ? `; ${s.about.candidates}` : ""}.` },
          { q: `What happens after the result?`, a: s.about.selection },
        ]
      : []),
  ];
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <div className="page-shell max-w-xl py-4 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd(breadcrumbItems)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <Breadcrumb items={breadcrumbItems} />
      <PageHeader kicker={`JKSSB · ${s.title.replace(/^JKSSB /, "").replace(/\s+20\d\d$/, "")}`} title={`${name} result ${year}`} />

      <section className="mt-5 rounded-3xl bg-[hsl(var(--focus))] p-5 text-[hsl(var(--focus-fg))]" aria-label="Result status">
        <p className="text-[21px] font-semibold leading-snug">{declared ? `Declared${s.declared ? ` on ${s.declared}` : ""}` : held ? "Not declared yet" : `Exam on ${s.examDate}`}</p>
        <p className="mt-1.5 text-[14.5px] leading-6 opacity-85">
          {declared
            ? "Search by roll number or name is being added to this page. Until then, the official PDF:"
            : "We check jkssb.nic.in every hour. The day it's out, you can search it right here by roll number or name: your marks and rank, without the PDF."}
        </p>
        {declared && (
          <a href={s.pdf} target="_blank" rel="noopener noreferrer" className="btn-primary mt-4 w-full">
            Official result PDF <span className="font-normal opacity-80">· jkssb.nic.in</span>
          </a>
        )}
      </section>

      {s.timeline && (
        <Section title="Where it stands">
          <ol className="surface-card divide-y p-0">
            {(held ? s.timeline.done : []).map(([step, date]) => (
              <li key={step} className="flex items-center justify-between gap-3 px-4 py-3 text-[14.5px]">
                <span>
                  <span className="mr-2 text-[hsl(var(--accent))]" aria-hidden>●</span>
                  {step}
                </span>
                <span className="font-mono-num text-[13px] text-[hsl(var(--muted))]">{date}</span>
              </li>
            ))}
            {[...(held ? [] : [`Exam on ${s.examDate}`]), ...s.timeline.next].map((step, i) => (
              <li key={step} className="flex items-center justify-between gap-3 px-4 py-3 text-[14.5px] text-[hsl(var(--muted))]">
                <span>
                  <span className="mr-2" aria-hidden>○</span>
                  {step}
                </span>
                <span className="text-[13px]">{i === 0 && !declared ? "Next" : ""}</span>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {!declared && (
        <Section title="When will it come?">
          <p className="text-[14.5px] leading-6">
            JKSSB doesn&apos;t announce result dates in advance. Recent written-exam results came {gapRange} after the exam:
          </p>
          <ul className="surface-card mt-3 divide-y p-0">
            {pastResultGaps.map((g) => (
              <li key={g.post} className="flex items-center justify-between gap-3 px-4 py-3 text-[14px]">
                <span className="min-w-0">
                  <span className="block font-medium leading-snug">{g.post}</span>
                  <span className="text-[12.5px] text-[hsl(var(--muted))]">
                    Exam {g.exam} · result {g.result}
                  </span>
                </span>
                <span className="shrink-0 font-mono-num text-[13px] font-semibold">{g.days} days</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <GroupList className="mt-8">
        {tool && <Row href={toolHref(tool)} title={`${name} expected cut-off`} sub={tool.closedOn ? "From the scores aspirants shared in our rank predictor" : "Rank predictor and category-wise cut-off"} />}
        {facts?.pastCutoffs && <Row href={`/exams/${s.examSlug}/previous-cut-off`} title="Previous year cut-off" sub="Category-wise, from the last final selection list" />}
        {s.examSlug && <Row href={`/exams/${s.examSlug}`} title={`${facts?.title ?? s.title} exam page`} sub="Answer key, posts, dates and official notices" />}
        <Row href="/results" title="Other JKSSB results" sub="Search by roll number or name" />
      </GroupList>

      <TelegramNudge className="mt-4" title="Get the result the day it's out" sub="JKSSB results and answer keys, on Telegram" />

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
