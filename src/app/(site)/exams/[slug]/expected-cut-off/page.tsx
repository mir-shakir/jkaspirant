import Link from "@/components/Link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/Breadcrumb";
import { CutoffCard } from "@/components/rank/CutoffCard";
import { MeritLists } from "@/components/rank/MeritLists";
import { listLabel, meritListOptions } from "@/components/rank/meritListOptions";
import { CategoryTable, PaperSection, SpreadSection, roundCut } from "@/components/rank/CutoffSections";
import { TelegramNudge } from "@/components/TelegramNudge";
import { AwaitedResultRows } from "@/components/results/AwaitedResultRows";
import { GroupList, PageHeader, Row } from "@/components/ui";
import { cutoffPageExams, cutoffPageLists, rankExams, toolHref, type RankExamConfig } from "@/config/rank-predictor";
import { ClosedResults } from "@/components/rank/ClosedResults";
import { ListSwitch } from "@/components/rank/ListSwitch";
import { getRankSnapshot, type RankSnapshot } from "@/content/rank-snapshots";
import { getResultForExam, resultName, resultState } from "@/content/results";
import { CATEGORIES, getExamFacts } from "@/content/exams";
import { CategoryTable as FactsTable } from "@/components/exam/ExamFactsView";
import { PhysicalTestNote, physicalFaq } from "@/components/exam/PhysicalCall";
import { WomenCutoffs, womenAnswer, type WomenExpected } from "@/components/exam/WomenCutoffs";
import { expectedWomen } from "@/lib/women-cutoff";
import { OpensIn } from "@/components/rank/OpensIn";
import { EarlyCheck } from "@/components/rank/EarlyCheck";
import { getCutoffStats } from "@/lib/queries/rank";
import { liveExams } from "@/config/exams";
import { papersForExam, paperLabel } from "@/practice/papers";
import { expectedCutoffs } from "@/lib/rank";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";

// Expected cut-off page for each exam with a rank predictor that is open or
// about to open (locked before the exam, so search engines find it early). People who
// search for "expected cut-off" want the numbers first, not a form, so this
// leads with them and sends people to the predictor for their own rank.
// Same live data as the predictor, refreshed with the page every 30 minutes.

export const revalidate = 1800;
export const dynamicParams = false;

const toolsFor = cutoffPageLists;

export function generateStaticParams() {
  return cutoffPageExams().map((slug) => ({ slug }));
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

/** Practice papers for the exam, as rows. */
function PracticeRows({ slug }: { slug: string }) {
  return (
    <>
      {papersForExam(slug).map((pp) => (
        <Row key={pp.slug} href={`/practice/${pp.slug}`} title={`${pp.mock ? paperLabel(pp) : `Practise the ${paperLabel(pp)}`}`} sub={pp.cutoffs.length ? `Timed test, answers and your score against the ${pp.year} cut-off` : "Timed test with answers and a detailed report"} />
      ))}
    </>
  );
}

/** "What about girls?" is a common follow-up in search: answer it as a question of its own. */
function addWomenFaq(faqs: { q: string; a: string }[], examSlug: string, expected: WomenExpected = []) {
  const f = getExamFacts(examSlug);
  const a = f && womenAnswer(f, expected);
  if (a) faqs.splice(1, 0, { q: "What is the cut-off for women (girls)?", a });
}

/**
 * General searches ("jkp constable cut off") often land on the smaller exam of a group. When a bigger
 * exam of the same group has been held, offer its cut-off near the top. Groups are the hubs in liveExams (`parts`).
 */
function BiggerExamRow({ exam }: { exam: RankExamConfig }) {
  const group = Object.values(liveExams).find((e) => e.parts?.includes(exam.examSlug))?.parts ?? [];
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  const own = liveExams[exam.examSlug]?.posts ?? 0;
  const slug = group
    .filter((s) => s !== exam.examSlug && (liveExams[s]?.posts ?? 0) > own && cutoffPageLists(s).some((t) => !t.postponed && t.examDate <= today))
    .sort((a, b) => (liveExams[b].posts ?? 0) - (liveExams[a].posts ?? 0))[0];
  if (!slug) return null;
  const lists = cutoffPageLists(slug);
  const name = liveExams[slug].title.match(/\(([^)]+)\)/)?.[1] ?? liveExams[slug].title;
  const day = new Date(lists[0].examDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", timeZone: "Asia/Kolkata" });
  return (
    <GroupList className="mt-5">
      <Row href={`/exams/${slug}/expected-cut-off`} title={`Sat the ${name} exam on ${day}?`} sub={lists.length > 1 ? `Expected cut-off for ${lists.map(listLabel).join(" and ")}` : "See its expected cut-off"} />
    </GroupList>
  );
}

/** What changes once the provisional key is out: the next thing to wait for is the result. */
const keyNudge = (t: RankExamConfig) =>
  t.answerKeyReleased ? { title: "Get the result the day it's out", sub: "Final key, result and cut-offs, on Telegram" } : { title: "Get the answer key the day it's out", sub: "Answer keys, results and cut-offs, on Telegram" };
const keyAnswer = (t: RankExamConfig) =>
  t.answerKeyReleased
    ? "A little. JKSSB's provisional answer key is out, and people are correcting their scores against it. The final key can still change some answers."
    : "Usually a little. Once JKSSB releases the provisional answer key, people recheck their answers and correct their scores, and the expected cut-off is recalculated from the corrected scores.";

/** "Will I be called for the physical test?", after the first question. */
function addPhysicalFaq(faqs: { q: string; a: string }[], examSlug: string, lists: RankExamConfig[]) {
  faqs.splice(1, 0, ...physicalFaq(examSlug, lists.map((t) => ({ label: lists.length > 1 ? listLabel(t) : undefined, om: t.openSeats, st1: t.reserved["ST-1"]?.posts }))));
}

const searchName = (t: RankExamConfig) => t.searchName ?? `${t.board} ${t.name}`;
/** Heading form: drop the board prefix ("JKSSB SI" -> "SI"). */
const shortName = (t: RankExamConfig) => searchName(t).replace(/^JKSSB /, "");

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const t = toolFor(params.slug);
  if (!t) return {};
  const year = t.examDate.slice(0, 4);
  return buildMetadata({
    title: `${searchName(t)} Expected Cut-off ${year} & Rank Predictor: Category-wise`,
    ogImage: `/og/${t.closedOn ? "exam" : "rank"}/${t.examSlug}`,
    description: t.closedOn
      ? `${t.fullName} ${year} expected cut-off for every category, out of ${t.totalQuestions * t.marksPerCorrect}: final estimates for each merit list from the scores aspirants shared. ${t.posts.toLocaleString("en-IN")} posts.`
      : t.isOpen
      ? `${t.fullName} ${year} expected cut-off for every category, out of ${t.totalQuestions * t.marksPerCorrect}, from the scores aspirants are sharing${t.answerKeyReleased ? ", with JKSSB's answer key" : ""}. Predict your rank. ${t.posts} posts. Updated through the day.`
      : t.early
      ? `${t.fullName} ${year} expected cut-off: ${t.early.low} to ${t.early.high} for open merit, our early estimate${t.early.byCategory ? `, with SC, ST, OBC, RBA, ALC and EWS. Check your score now. ${t.posts} posts, exam ${t.examWhen ?? "date out"}.` : `. 2024 cut-off by category, women's cut-off, ${t.posts} posts and the exam pattern.`}`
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
  if (exam.closedOn) return <ClosedLists exam={exam} lists={lists} />;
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
      a: keyAnswer(exam),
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
  const womenOm = cutoffs.find((c) => c.category === "OM")?.cutoff;
  const women = expectedWomen(exam, womenOm === undefined ? undefined : roundCut(womenOm));
  const womenExpected: WomenExpected = women ? [{ range: women }] : [];
  addWomenFaq(faqs, exam.examSlug, womenExpected);
  addPhysicalFaq(faqs, exam.examSlug, lists);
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

      <BiggerExamRow exam={exam} />

      <div className="mt-5">
        <CutoffCard examLabel={name} cutoffs={cutoffs.map((c) => ({ ...c, cutoff: roundCut(c.cutoff) }))} shared={shared} updatedAt={new Date()} outOf={max} women={women} />
        <p className="mt-2 text-[13px] leading-5 text-[hsl(var(--muted))]">
          Updated {updated} IST{shared > 0 ? ` from ${shared.toLocaleString("en-IN")} shared scores` : ""}. It sharpens as more aspirants share.
        </p>
        <PhysicalTestNote examSlug={exam.examSlug} />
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
      <WomenCutoffs facts={getExamFacts(exam.examSlug)} expected={womenExpected} />

      <PaperSection exam={exam} />

      <GroupList className="mt-8">
        <Row href={`/tools/${exam.toolSlug}`} title={`${exam.fullName} rank predictor`} sub="Your score, expected rank and category rank" />
        <PracticeRows slug={exam.examSlug} />
        <Row href={`/exams/${exam.examSlug}`} title={`${exam.fullName} exam page`} sub={exam.answerKeyReleased ? "Answer key, objections and what comes next" : "Answer key awaited. We'll post it the day it's out."} />
        {closed.map((t) => (
          <Row key={t.toolSlug} href={toolHref(t)} title={`${t.fullName} ${t.examDate.slice(0, 4)}: cut-offs and scores`} sub="How the last JKSSB rank predictor ended" />
        ))}
        <AwaitedResultRows examSlug={exam.examSlug} />
      </GroupList>

      <TelegramNudge className="mt-4" {...keyNudge(exam)} />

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
  // Only months known so far: no day to count down to.
  const when = exam.postponed ? "after the exam" : exam.examWhen ? `after the exam (${exam.examWhen})` : `from ${opens}, after the exam`;
  const byCat = exam.early?.byCategory;
  const seatsOf = (t: RankExamConfig) => CATEGORIES.map((c) => (c === "OM" ? t.openSeats : t.reserved[c]?.posts ?? null));
  const multi = lists.length > 1;
  // A second post on the same exam page that has no predictor and no earlier cut-off (Photographer).
  const others = multi ? [] : (facts?.postTables ?? []).filter((t) => !/^(Total|All posts)$/.test(t.label) && t.counts.reduce((a, b) => a + b, 0) !== exam.posts && !pc?.tables.some((x) => x.label === t.label));
  const breadcrumbItems = [
    { name: "Exams", path: "/exams" },
    { name: exam.fullName, path: `/exams/${exam.examSlug}` },
    { name: "Expected cut-off", path: `/exams/${exam.examSlug}/expected-cut-off` },
  ];
  // The last recruitment's predictor, when this exam is named as its next one.
  const previous = rankExams.filter((t) => liveExams[t.examSlug]?.next === exam.examSlug);
  const omPast = pc?.tables
    .map((t) => {
      const v = t.rows.find((r) => r[0] === "OM")?.[1];
      return v !== undefined && v !== null ? `${v} (${t.label.replace(/^Division /, "")})` : null;
    })
    .filter(Boolean)
    .join(" and ");
  const faqs = [
    ...(exam.early ? [{ q: `What will the ${shortName(exam)} cut-off be in ${year}?`, a: `Our early estimate for open merit is ${exam.early.low} to ${exam.early.high} out of ${max}. ${exam.early.why} It will change with how hard the paper is.` }] : []),
    ...(byCat ? [{ q: `What is the category-wise ${shortName(exam)} expected cut-off ${year}?`, a: `Early ranges out of ${max}: ${CATEGORIES.map((c) => `${c} ${byCat[c][0]} to ${byCat[c][1]}`).join(", ")}. ${exam.early!.basis ?? ""}` }] : []),
    {
      q: `When will the ${shortName(exam)} expected cut-off ${year} be out?`,
      a: `${exam.postponed ? "After the exam. JKSSB has postponed it and will notify the new date" : exam.examWhen ? `After the exam, which JKSSB plans for ${exam.examWhen}` : `On ${opens}, after the exam`}. Enter your right and wrong answers in the rank predictor and the expected cut-off for every category appears here, updated through the day.`,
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
  addWomenFaq(faqs, exam.examSlug);
  addPhysicalFaq(faqs, exam.examSlug, lists);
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
        {exam.early ? (
          <>
            <p className="text-[14px] opacity-80">Open merit, our early estimate</p>
            <p className="mt-0.5 font-mono-num text-[34px] font-semibold leading-tight">
              {exam.early.low}–{exam.early.high}
              <span className="text-[17px] opacity-70"> / {max}</span>
            </p>
            <p className="mt-1.5 text-[14.5px] leading-6 opacity-85">{exam.early.why}</p>
          </>
        ) : null}
        <p className={exam.early ? "mt-4 border-t border-[hsl(var(--focus-fg)/0.18)] pt-4 text-[15.5px] font-semibold leading-snug" : "text-[19px] font-semibold leading-snug"}>
          {byCat ? `Updated from real scores ${when}` : exam.early ? `Every category ${when}` : `Expected cut-off ${when}`}
        </p>
        <p className="mt-1.5 text-[14px] opacity-80">
          It comes from the scores candidates enter in the rank predictor{multi ? `, with a separate estimate for each list (${lists.map(listLabel).join(", ")})` : ""}.
        </p>
        {!exam.examWhen && (
          <p className="mt-3 inline-flex rounded-full bg-[hsl(var(--focus-fg)/0.12)] px-3 py-1.5 text-[13.5px] font-semibold">
            {exam.postponed ? "Exam postponed · new date awaited" : <OpensIn iso={exam.examDate} />}
          </p>
        )}
      </section>

      {exam.early && <PhysicalTestNote examSlug={exam.examSlug} />}

      {byCat && (
        <section className="mt-7" aria-labelledby="early-by-category">
          <h2 id="early-by-category" className="mb-3 text-[21px]">
            Early estimate by category
          </h2>
          <FactsTable columns={["Expected cut-off", "Posts"]} values={[CATEGORIES.map((c) => `${byCat[c][0]}–${byCat[c][1]}`), seatsOf(exam)]} />
          <p className="mt-2 text-[13px] leading-5 text-[hsl(var(--muted))]">Out of {max}, if the paper has the same marks as last time. {exam.early!.basis}</p>
        </section>
      )}

      {exam.early?.byCategory && (
        <EarlyCheck
          exam={{ totalQuestions: exam.totalQuestions, marksPerCorrect: exam.marksPerCorrect, negativePerWrong: exam.negativePerWrong, posts: exam.posts, appeared: exam.appeared, model: exam.model, openSeats: exam.openSeats, reserved: exam.reserved }}
          early={exam.early.byCategory}
          categories={exam.categories}
          paper="the last SI paper or a full mock test"
        />
      )}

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

      {!byCat && <section className="mt-8" aria-labelledby="posts">
        <h2 id="posts" className="mb-3 text-[21px]">
          Posts this time
        </h2>
        <FactsTable columns={multi ? lists.map(listLabel) : ["Posts"]} values={lists.map(seatsOf)} />
        {multi && <p className="mt-2 text-[13px] text-[hsl(var(--muted))]">Separate merit lists: you compete only within yours.</p>}
      </section>}

      {others.map((t) => (
        <section key={t.label} className="mt-8" aria-labelledby="other-post">
          <h2 id="other-post" className="mb-1 text-[21px]">
            {t.label.replace(/^Constable \((.+)\)$/, "$1")}
          </h2>
          <p className="mb-3 text-[14.5px] leading-6 text-[hsl(var(--muted))]">
            {t.counts.reduce((a, b) => a + b, 0)} posts, with its own exam and merit list. The final selection list from the {pastYear || "last"} recruitment isn&apos;t out for this post, so there is no earlier cut-off to compare with.
          </p>
          <FactsTable columns={["Posts"]} values={[t.counts]} />
        </section>
      ))}

      <WomenCutoffs facts={getExamFacts(exam.examSlug)} />

      <PaperSection exam={exam} />

      <GroupList className="mt-8">
        {pc && <Row href={`/exams/${exam.examSlug}/previous-cut-off`} title={`${shortName(exam)} previous year cut-off`} sub="Category-wise, with women's list cut-offs" />}
        {/* Lists of a multi-list exam already live on this page; only a single-list tool has its own page. */}
        {lists
          .filter((t) => toolHref(t).startsWith("/tools/"))
          .map((t) => (
            <Row key={t.toolSlug} href={toolHref(t)} title={`${t.fullName} rank predictor`} sub={`Opens ${t.opensOn ?? "after the exam"}`} />
          ))}
        {previous.map((t) => (
          <Row key={t.toolSlug} href={toolHref(t)} title={`${t.fullName} ${t.examDate.slice(0, 4)} expected cut-off`} sub="The last exam: category-wise, from shared scores" />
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
  const { options, omByList } = await meritListOptions(lists);
  const sharedAll = omByList.reduce((n, l) => n + l.shared, 0);
  const updated = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(new Date());
  const breadcrumbItems = [
    { name: "Exams", path: "/exams" },
    { name: exam.fullName, path: `/exams/${exam.examSlug}` },
    { name: "Expected cut-off", path: `/exams/${exam.examSlug}/expected-cut-off` },
  ];
  const faqs = [
    {
      q: `What is the expected cut-off for ${searchName(exam)} ${year}?`,
      a: `Open merit (OM), out of ${max}: ${omByList.map((r) => `${r.label} about ${r.om}`).join(", ")}. ${lists.every((t) => listLabel(t).endsWith("division")) ? "Each division has its own merit list" : "Each is a separate merit list"}. These move as more aspirants share their scores.`,
    },
    {
      q: "Will the cut-off change after the answer key?",
      a: keyAnswer(exam),
    },
    {
      q: "How is the expected cut-off worked out?",
      a: "From the scores aspirants enter in our rank predictor for their list, the posts in each category, and how scores have spread in past JKSSB papers. The more people share, the closer it gets.",
    },
  ];
  const womenExpected: WomenExpected = omByList.flatMap((l) => (l.women ? [{ name: l.label, range: l.women }] : []));
  addWomenFaq(faqs, exam.examSlug, womenExpected);
  addPhysicalFaq(faqs, exam.examSlug, lists);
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
        lede={`Predict your rank and see category-wise cut-offs, out of ${max}, for each merit list. Updated ${updated} IST${sharedAll > 0 ? ` from ${sharedAll.toLocaleString("en-IN")} shared scores` : ""}.`}
      />

      <BiggerExamRow exam={exam} />

      <MeritLists storeKey={exam.examSlug} options={options} />

      {exam.answerKeyReleased && exam.answerKeyUrl && (
        <GroupList className="mt-6">
          <Row href={exam.answerKeyUrl} external title="Official answer key (PDF)" sub="Check your answers, then update your score" />
        </GroupList>
      )}

      <WomenCutoffs facts={getExamFacts(exam.examSlug)} expected={womenExpected} />

      <PaperSection exam={exam} />

      <GroupList className="mt-8">
        <PracticeRows slug={exam.examSlug} />
        <Row href={`/exams/${exam.examSlug}`} title={`${exam.fullName} exam page`} sub={exam.answerKeyReleased ? "Answer key, objections and what comes next" : "Answer key awaited. We'll post it the day it's out."} />
        <AwaitedResultRows examSlug={exam.examSlug} />
      </GroupList>

      <TelegramNudge className="mt-4" {...keyNudge(exam)} />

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
 * Every list closed: the same URL keeps the final numbers of each list, frozen. Nothing here
 * reads the database except the visitor's own saved score.
 */
function ClosedLists({ exam, lists }: { exam: RankExamConfig; lists: RankExamConfig[] }) {
  const year = exam.examDate.slice(0, 4);
  const max = exam.totalQuestions * exam.marksPerCorrect;
  const d = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
  const closed = lists
    .map((t) => ({ t, snap: getRankSnapshot(t.examKey) }))
    .filter((x): x is { t: RankExamConfig; snap: RankSnapshot } => !!x.snap)
    .map((x) => ({ ...x, cutoffs: expectedCutoffs(x.t, x.snap, x.snap.catCounts) }));
  const total = closed.reduce((n, x) => n + x.snap.total, 0);
  const fakes = closed.reduce((n, x) => n + x.snap.excludedAsFake, 0);
  const result = getResultForExam(exam.examSlug);
  const facts = getExamFacts(exam.examSlug);
  const breadcrumbItems = [
    { name: "Exams", path: "/exams" },
    { name: exam.fullName, path: `/exams/${exam.examSlug}` },
    { name: "Expected cut-off", path: `/exams/${exam.examSlug}/expected-cut-off` },
  ];
  const faqs = [
    {
      q: `What is the expected cut-off for ${searchName(exam)} ${year}?`,
      a: `Our final estimates, out of ${max}. ${closed.map(({ t, cutoffs }) => `${listLabel(t)}: ${cutoffs.map((c) => `${c.category} ${c.cutoff}`).join(", ")}`).join(". ")}. From ${total.toLocaleString("en-IN")} scores aspirants shared.`,
    },
    {
      q: `Is the ${shortName(exam)} rank predictor still open?`,
      a: `No. It ran from ${d(exam.examDate)} to ${d(exam.closedOn!)}. If you saved a score on this phone, you can still see it here.`,
    },
    {
      q: `When will the official ${shortName(exam)} cut-off and result come out?`,
      a: "JKSSB has not announced a date. The final answer key comes first, then the result and the official cut-offs. We post each one the day JKSSB publishes it.",
    },
    {
      q: "How were these estimates made?",
      a: `Aspirants entered their right and wrong answers. We combined how the scores in each list spread with its posts by category, allowing for the fact that people who share scores tend to have done well.${fakes > 0 ? ` ${fakes} obviously fake scores were left out.` : ""}`,
    },
  ];
  const womenExpected: WomenExpected = closed.flatMap(({ t, cutoffs }) => {
    const range = expectedWomen(t, cutoffs.find((c) => c.category === "OM")?.cutoff);
    return range ? [{ name: listLabel(t), range }] : [];
  });
  addWomenFaq(faqs, exam.examSlug, womenExpected);
  addPhysicalFaq(faqs, exam.examSlug, lists);
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    {
      "@context": "https://schema.org",
      "@type": "Dataset",
      name: `${exam.fullName} ${year}: scores shared by candidates`,
      description: `${total} self-reported scores for the ${exam.fullName} exam held on ${d(exam.examDate)} ${year}, with expected category-wise cut-offs for each merit list.`,
      creator: { "@type": "Organization", name: "JK Aspirant" },
      temporalCoverage: `${exam.examDate}/${exam.closedOn}`,
      isAccessibleForFree: true,
    },
  ];

  return (
    <div className="page-shell max-w-xl py-4 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd(breadcrumbItems)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumb items={breadcrumbItems} />

      <PageHeader
        kicker={`${exam.board} · ${exam.fullName}`}
        title={`${shortName(exam)} expected cut-off ${year}`}
        lede={`Final estimates, out of ${max}, from ${total.toLocaleString("en-IN")} shared scores. The rank predictor closed on ${d(exam.closedOn!)}.`}
      />

      <ListSwitch panels={closed.map(({ t, snap }) => ({ key: t.list ?? t.examKey, label: listLabel(t), examKey: t.examKey, content: <ClosedResults exam={t} snap={snap} /> }))} />

      <WomenCutoffs facts={facts} expected={womenExpected} />

      <GroupList className="mt-8">
        {result && <Row href={`/results/${result.slug}`} title={`${resultName(result)} result ${year}`} sub={resultState(result) === "out" ? "Search by roll number or name" : resultState(result) === "declared" ? "Declared · official PDF" : "Not declared yet · where it stands"} />}
        {exam.answerKeyUrl && <Row href={exam.answerKeyUrl} external title="Provisional answer key (PDF)" sub="Series A, B, C and D" />}
        {facts?.pastCutoffs && <Row href={`/exams/${exam.examSlug}/previous-cut-off`} title="Previous year cut-off" sub="Category-wise, from the last final selection list" />}
        <Row href={`/exams/${exam.examSlug}`} title={`${exam.fullName} exam page`} sub="What's official so far, posts, pattern and notices" />
        {cutoffPageExams()
          .filter((s) => s !== exam.examSlug && cutoffPageLists(s).some((t) => !t.closedOn))
          .map((s) => {
            const other = toolFor(s)!;
            return <Row key={s} href={`/exams/${s}/expected-cut-off`} title={`${other.fullName}: predict your rank`} sub={other.isOpen ? "Open now" : `Opens ${other.opensOn ?? "after the exam"}`} />;
          })}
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
