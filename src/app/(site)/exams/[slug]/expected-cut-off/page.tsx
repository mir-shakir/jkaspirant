import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/Breadcrumb";
import { CutoffCard } from "@/components/rank/CutoffCard";
import { MeritLists } from "@/components/rank/MeritLists";
import { CategoryTable, PaperSection, SpreadSection, roundCut } from "@/components/rank/CutoffSections";
import { TelegramNudge } from "@/components/TelegramNudge";
import { GroupList, PageHeader, Row } from "@/components/ui";
import { rankExams, type RankExamConfig } from "@/config/rank-predictor";
import { CATEGORIES, getExamFacts } from "@/content/exams";
import { CategoryTable as FactsTable } from "@/components/exam/ExamFactsView";
import { OpensIn } from "@/components/rank/OpensIn";
import { getCutoffStats } from "@/lib/queries/rank";
import { papersForExam } from "@/practice/papers";
import { expectedCutoffs } from "@/lib/rank";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";

// Expected cut-off page for each exam with a rank predictor that is open or
// about to open (locked before the exam, so search engines find it early). People who
// search for "expected cut-off" want the numbers first, not a form, so this
// leads with them and sends people to the predictor for their own rank.
// Same live data as the predictor, refreshed with the page every 15 minutes.

export const revalidate = 900;
export const dynamicParams = false;

const activeTools = () => rankExams.filter((t) => !t.closedOn);
const toolsFor = (slug: string) => activeTools().filter((t) => t.examSlug === slug);

export function generateStaticParams() {
  return Array.from(new Set(activeTools().map((t) => t.examSlug))).map((slug) => ({ slug }));
}

/**
 * The page covers every merit list of the exam (Jammu / Kashmir, Armed/IRP / SDRF).
 * With several lists the names and posts come from the exam as a whole.
 */
function toolFor(slug: string): RankExamConfig | null {
  const tools = toolsFor(slug);
  if (tools.length <= 1) return tools[0] ?? null;
  const title = getExamFacts(slug)?.title ?? tools[0].fullName;
  return { ...tools[0], fullName: title, searchName: title.replace(/^JK Police /, "JKP "), posts: tools.reduce((n, t) => n + t.posts, 0), list: undefined };
}

/** "Jammu" -> "Jammu division"; other lists keep their name. */
const listLabel = (t: RankExamConfig) => (t.list === "Jammu" || t.list === "Kashmir" ? `${t.list} division` : t.list ?? "");

/** Practice papers for the exam, as rows. */
function PracticeRows({ slug }: { slug: string }) {
  return (
    <>
      {papersForExam(slug).map((pp) => (
        <Row key={pp.slug} href={`/practice/${pp.slug}`} title={`Practise the ${pp.searchName} ${pp.year} paper`} sub={`Timed test, answers and your score against the ${pp.year} cut-off`} />
      ))}
    </>
  );
}

const searchName = (t: RankExamConfig) => t.searchName ?? `${t.board} ${t.name}`;
/** Heading form: drop the board prefix ("JKSSB SI" -> "SI"). */
const shortName = (t: RankExamConfig) => searchName(t).replace(/^JKSSB /, "");

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const t = toolFor(params.slug);
  if (!t) return {};
  const year = t.examDate.slice(0, 4);
  return buildMetadata({
    title: `${searchName(t)} Expected Cut-off ${year}: Category-wise (OM, SC, ST, OBC, RBA, EWS)`,
    description: t.isOpen
      ? `${t.fullName} ${year} expected cut-off for every category, out of ${t.totalQuestions * t.marksPerCorrect}, from the scores aspirants are sharing. ${t.posts} posts. Updated through the day.`
      : `${t.fullName} ${year} expected cut-off, category-wise, from ${t.opensOn ?? "the exam day"}. Previous year cut-off, ${t.posts} posts by category and the exam pattern.`,
    canonicalPath: `/exams/${t.examSlug}/expected-cut-off`,
    keywords: [
      `${searchName(t)} expected cut off ${year}`,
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
  const lists = toolsFor(params.slug);
  if (!exam.isOpen) return <Locked exam={exam} lists={lists} />;
  if (lists.length > 1) return <OpenLists exam={exam} lists={lists} />;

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
  const name = `${searchName(exam)} ${year}`;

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
        <PracticeRows slug={exam.examSlug} />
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

/**
 * Before the exam: say when the expected cut-off appears, and give what helps
 * now: last recruitment's cut-off, posts by category and the paper.
 */
function Locked({ exam, lists }: { exam: RankExamConfig; lists: RankExamConfig[] }) {
  const year = exam.examDate.slice(0, 4);
  const max = exam.totalQuestions * exam.marksPerCorrect;
  const facts = getExamFacts(exam.examSlug);
  const pc = facts?.pastCutoffs;
  const pastYear = pc?.source.match(/of (20\d\d)/)?.[1] ?? "";
  const opens = new Date(exam.examDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", timeZone: "Asia/Kolkata" });
  const seatsOf = (t: RankExamConfig) => CATEGORIES.map((c) => (c === "OM" ? t.openSeats : t.reserved[c]?.posts ?? null));
  const multi = lists.length > 1;
  const breadcrumbItems = [
    { name: "Exams", path: "/exams" },
    { name: exam.fullName, path: `/exams/${exam.examSlug}` },
    { name: "Expected cut-off", path: `/exams/${exam.examSlug}/expected-cut-off` },
  ];
  const omPast = pc?.tables
    .map((t) => {
      const v = t.rows.find((r) => r[0] === "OM")?.[1];
      return v !== undefined && v !== null ? `${v} (${t.label.replace(/^Division /, "")})` : null;
    })
    .filter(Boolean)
    .join(" and ");
  const faqs = [
    {
      q: `When will the ${shortName(exam)} expected cut-off ${year} be out?`,
      a: `On ${opens}, after the exam. Enter your right and wrong answers in the rank predictor and the expected cut-off for every category appears here, updated through the day.`,
    },
    ...(omPast ? [{ q: `What was the ${shortName(exam)} cut-off last time?`, a: `In the ${pastYear || "last"} recruitment the lowest open merit (OM) marks selected were ${omPast}, out of ${pc!.outOf}.` }] : []),
    {
      q: "How many posts are there in each category?",
      a: lists
        .map((t) => {
          const seats = seatsOf(t);
          return `${multi ? `${listLabel(t)}: ` : ""}${t.posts} posts (${CATEGORIES.map((c, i) => (seats[i] !== null ? `${seats[i]} ${c}` : null)).filter(Boolean).join(", ")})`;
        })
        .join(". ")
        .concat(multi ? ". Each list has its own merit list and cut-offs." : "."),
    },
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

      <PageHeader kicker={`${exam.board} · ${exam.fullName}`} title={`${shortName(exam)} expected cut-off ${year}`} lede={`Category-wise, out of ${max}. ${exam.posts} posts.`} />

      <section className="mt-5 rounded-3xl bg-[hsl(var(--focus))] p-5 text-[hsl(var(--focus-fg))]" aria-label="When it opens">
        <p className="text-[19px] font-semibold leading-snug">Expected cut-off from {opens}, after the exam</p>
        <p className="mt-1.5 text-[14px] opacity-80">
          It comes from the scores candidates enter in the rank predictor{multi ? `, with a separate estimate for each list (${lists.map(listLabel).join(", ")})` : ""}.
        </p>
        <p className="mt-3 inline-flex rounded-full bg-[hsl(var(--focus-fg)/0.12)] px-3 py-1.5 text-[13.5px] font-semibold">
          <OpensIn iso={exam.examDate} />
        </p>
      </section>

      {papersForExam(exam.examSlug).length > 0 && (
        <section className="mt-6" aria-labelledby="practise">
          <h2 id="practise" className="text-[19px]">
            Practise while you wait
          </h2>
          <GroupList className="mt-2">
            <PracticeRows slug={exam.examSlug} />
          </GroupList>
        </section>
      )}

      {pc && (
        <section className="mt-8" aria-labelledby="last-time">
          <h2 id="last-time" className="text-[21px]">
            Last time{pastYear ? ` (${pastYear})` : ""}
          </h2>
          <p className="mb-3 mt-1 text-[14.5px] text-[hsl(var(--muted))]">Lowest marks selected, out of {pc.outOf}.</p>
          <FactsTable columns={pc.tables.map((t) => t.label.replace(/^Division /, ""))} values={pc.tables.map((t) => CATEGORIES.map((c) => t.rows.find((r) => r[0] === c)?.[1] ?? null))} />
          {pc.note && <p className="mt-2 text-[13px] text-[hsl(var(--muted))]">{pc.note}</p>}
        </section>
      )}

      <section className="mt-8" aria-labelledby="posts">
        <h2 id="posts" className="mb-3 text-[21px]">
          Posts this time
        </h2>
        <FactsTable columns={multi ? lists.map(listLabel) : ["Posts"]} values={lists.map(seatsOf)} />
        {multi && <p className="mt-2 text-[13px] text-[hsl(var(--muted))]">Separate merit lists: you compete only within yours.</p>}
      </section>

      <PaperSection exam={exam} />

      <GroupList className="mt-8">
        {pc && <Row href={`/exams/${exam.examSlug}/previous-cut-off`} title={`${shortName(exam)} previous year cut-off`} sub="Category-wise, with women's list cut-offs" />}
        {lists.map((t) => (
          <Row key={t.toolSlug} href={`/tools/${t.toolSlug}`} title={`${t.fullName} rank predictor`} sub={`Opens ${t.opensOn ?? "after the exam"}`} />
        ))}
        <Row href={`/exams/${exam.examSlug}`} title={`${exam.fullName} exam page`} sub="Exam date, admit card, syllabus and official notices" />
      </GroupList>

      <TelegramNudge className="mt-4" title="Get the admit card and answer key the day they're out" sub="JKSSB updates on Telegram" />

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
 * Open, with several merit lists: one estimate per list, each from its own
 * shared scores, then the paper and what to do next.
 */
async function OpenLists({ exam, lists }: { exam: RankExamConfig; lists: RankExamConfig[] }) {
  const year = exam.examDate.slice(0, 4);
  const max = exam.totalQuestions * exam.marksPerCorrect;
  const results = await Promise.all(
    lists.map(async (t) => {
      const data = await getCutoffStats(t.examKey);
      return { t, data, cutoffs: expectedCutoffs(t, data?.stats ?? null, data?.catCounts ?? {}) };
    })
  );
  const omOf = (r: (typeof results)[number]) => {
    const v = r.cutoffs.find((c) => c.category === "OM")?.cutoff;
    return v === undefined ? "–" : String(roundCut(v));
  };
  const updated = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(new Date());
  const breadcrumbItems = [
    { name: "Exams", path: "/exams" },
    { name: exam.fullName, path: `/exams/${exam.examSlug}` },
    { name: "Expected cut-off", path: `/exams/${exam.examSlug}/expected-cut-off` },
  ];
  const faqs = [
    {
      q: `What is the expected cut-off for ${searchName(exam)} ${year}?`,
      a: `Open merit (OM), out of ${max}: ${results.map((r) => `${listLabel(r.t)} about ${omOf(r)}`).join(", ")}. Each list has its own merit list. These move as more aspirants share their scores.`,
    },
    {
      q: "Will the cut-off change after the answer key?",
      a: "Usually a little. Once JKSSB releases the provisional answer key, people recheck their answers and correct their scores, and the expected cut-off is recalculated from the corrected scores.",
    },
    {
      q: "How is the expected cut-off worked out?",
      a: "From the scores aspirants enter in our rank predictor for their list, the posts in each category, and how scores have spread in past JKSSB papers. The more people share, the closer it gets.",
    },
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

      <PageHeader
        kicker={`${exam.board} · ${exam.fullName}`}
        title={`${shortName(exam)} expected cut-off ${year}`}
        lede={`Predict your rank and see category-wise cut-offs, out of ${max}, for each merit list. Updated ${updated} IST.`}
      />

      <MeritLists
        storeKey={exam.examSlug}
        options={results.map((r) => ({
          key: r.t.list ?? r.t.examKey,
          label: r.t.list ?? r.t.name,
          sub: `${r.t.posts} posts · OM ${omOf(r)}`,
          exam: {
            examKey: r.t.examKey,
            name: r.t.name,
            totalQuestions: r.t.totalQuestions,
            marksPerCorrect: r.t.marksPerCorrect,
            negativePerWrong: r.t.negativePerWrong,
            posts: r.t.posts,
            openSeats: r.t.openSeats,
            reserved: r.t.reserved,
            registered: r.t.registered,
            appeared: r.t.appeared,
            categories: r.t.categories,
            model: r.t.model,
            answerKeyReleased: r.t.answerKeyReleased,
          },
          cutoffs: (
            <>
              <p className="mb-3 text-[13px] text-[hsl(var(--muted))]">
                {listLabel(r.t)} · {r.t.posts} posts{r.data?.stats.total ? ` · ${r.data.stats.total.toLocaleString("en-IN")} shared scores` : ""}
              </p>
              <CutoffCard
                examLabel={`${searchName(r.t)} ${year}`}
                cutoffs={r.cutoffs.map((c) => ({ ...c, cutoff: roundCut(c.cutoff) }))}
                shared={r.data?.stats.total ?? 0}
                updatedAt={new Date()}
                outOf={max}
              />
              <CategoryTable exam={r.t} data={r.data} cutoffs={r.cutoffs} headingId={`table-${r.t.examKey}`} />
            </>
          ),
        }))}
      />

      {exam.answerKeyReleased && exam.answerKeyUrl && (
        <GroupList className="mt-6">
          <Row href={exam.answerKeyUrl} external title="Official answer key (PDF)" sub="Check your answers, then update your score" />
        </GroupList>
      )}

      <PaperSection exam={exam} />

      <GroupList className="mt-8">
        <PracticeRows slug={exam.examSlug} />
        <Row href={`/exams/${exam.examSlug}`} title={`${exam.fullName} exam page`} sub={exam.answerKeyReleased ? "Answer key, objections and what comes next" : "Answer key awaited. We'll post it the day it's out."} />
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
