import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/Breadcrumb";
import { CategoryTable } from "@/components/exam/ExamFactsView";
import { PhysicalCallSection } from "@/components/exam/PhysicalCall";
import { TelegramNudge } from "@/components/TelegramNudge";
import { GroupList, PageHeader, Row } from "@/components/ui";
import { liveExams } from "@/config/exams";
import { cutoffPageLists, examStage, rankExams, toolHref } from "@/config/rank-predictor";
import { calendarEvents, todayIST } from "@/content/calendar";
import { CATEGORIES, examFacts, getExamFacts, type ExamFacts } from "@/content/exams";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { papersForExam, paperLabel } from "@/practice/papers";

// Previous-year cut-off page for every exam with a past final selection list.
// People search for it well before the exam ("jkp constable previous year cut
// off"), so it leads with the official numbers, category by category.

export const dynamicParams = false;

const withCutoffs = () => Object.values(examFacts).filter((f) => f.pastCutoffs);

export function generateStaticParams() {
  return withCutoffs().map((f) => ({ slug: f.slug }));
}

/** The name people search, e.g. "JKP Constable (Executive)". */
function searchName(f: ExamFacts) {
  const tools = rankExams.filter((t) => t.examSlug === f.slug);
  // One list: its search name. Several lists (Jammu / Kashmir division): the exam's own name.
  if (tools.length === 1 && tools[0].searchName) return tools[0].searchName;
  const t = f.title.replace(/\s*\(\d[\d,]* posts\)/, "");
  if (t.startsWith("JK Police Constable")) return t.replace("JK Police Constable", "JKP Constable");
  return t.startsWith("JK Police") ? t : `JKSSB ${t}`;
}

/** Year of the past recruitment, e.g. "Advt 01 of 2024" -> "2024". */
const pastYear = (f: ExamFacts) => f.pastCutoffs?.source.match(/of (20\d\d)/)?.[1] ?? f.pastCutoffs?.source.match(/20\d\d/)?.[0] ?? "";

/** The recruitment that follows this one (`next` in the exam config), with the dates of the form for these posts. */
function nextRecruitment(f: ExamFacts) {
  const slug = liveExams[f.slug]?.next;
  const next = slug ? liveExams[slug] : undefined;
  if (!slug || !next) return null;
  // "Constable (Armed & SDRF): last date to apply" belongs to "JK Police Constable (Armed/IRP & SDRF)".
  const mine = calendarEvents.filter((e) => e.examSlug === slug && f.title.includes(e.title.match(/\((\w+)/)?.[1] ?? "-"));
  const opens = mine.find((e) => /applications open/i.test(e.title));
  const closes = mine.find((e) => /last date to apply/i.test(e.title));
  const day = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", timeZone: "UTC" });
  const list = closes?.title.match(/\(([^),]+)/)?.[1];
  return {
    href: `/exams/${slug}`,
    title: `New recruitment: ${(next.posts ?? 0).toLocaleString("en-IN")} ${next.title.replace(/^JK Police |: new recruitment$/g, "")} posts`,
    sub: opens && closes && closes.date >= todayIST() ? `${list} forms from ${day(opens.date)} to ${day(closes.date)}` : "Posts, syllabus and exam date",
  };
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const f = getExamFacts(params.slug);
  if (!f?.pastCutoffs) return {};
  const name = searchName(f);
  const year = pastYear(f);
  // Department tables (e.g. "Jal Shakti, PWD (R&B)") are search words worth keeping in the title;
  // merit-list tables of an exam with rank tools (Jammu / Kashmir division) are not.
  const hasLists = rankExams.some((t) => t.examSlug === f.slug && t.list);
  const labels = f.pastCutoffs.tables.length > 1 && !hasLists ? `, ${f.pastCutoffs.tables.map((t) => t.label.replace(/^Division /, "")).join(", ")}` : "";
  return buildMetadata({
    title: `${name} Previous Year Cut-off${year ? ` (${year})` : ""}: Category-wise${labels}`,
    description: `Official category-wise cut-off marks for ${name}${year ? ` from the ${year} recruitment` : ""}, out of ${f.pastCutoffs.outOf}: OM, SC, ST-1, ST-2, OBC, RBA, ALC/IB and EWS, with women's list cut-offs. From JKSSB's final selection list.`,
    canonicalPath: `/exams/${f.slug}/previous-cut-off`,
    ogImage: `/og/exam/${f.slug}`,
    keywords: [`${name} previous year cut off`, `${name} cut off ${year}`, `${name} cut off`, `${f.title} cut off`],
  });
}

export default function PreviousCutoffPage({ params }: { params: { slug: string } }) {
  const f = getExamFacts(params.slug);
  if (!f?.pastCutoffs) notFound();
  const pc = f.pastCutoffs;
  const name = searchName(f);
  const year = pastYear(f);
  const tool = cutoffPageLists(f.slug)[0];
  const call = f.physicalCall;
  // Exam over (open or closed predictor): the admit card and the answer key are behind us.
  const stage = examStage(f.slug);
  const over = stage === "key" || !!tool?.closedOn;
  const hasWomen = pc.tables.some((t) => t.rows.some((r) => r[2] !== null));
  const womenGap = hasWomen && pc.tables.some((t) => t.rows.some((r) => r[2] === null));
  const next = nextRecruitment(f);
  const om = (t: (typeof pc.tables)[number]) => t.rows.find((r) => r[0] === "OM")?.[1];

  const breadcrumbItems = [
    { name: "Exams", path: "/exams" },
    { name: f.title, path: `/exams/${f.slug}` },
    { name: "Previous year cut-off", path: `/exams/${f.slug}/previous-cut-off` },
  ];

  const omLine = pc.tables
    .map((t) => (om(t) !== undefined && om(t) !== null ? `${om(t)} (${t.label.replace(/^Division /, "")})` : null))
    .filter(Boolean)
    .join(" and ");
  const faqs = [
    {
      q: `What was the ${name} cut-off${year ? ` in ${year}` : ""}?`,
      a: `The lowest open merit (OM) marks selected were ${omLine}, out of ${pc.outOf}. Reserved categories were lower; the full category-wise list is above.`,
    },
    ...(hasWomen
      ? [{ q: "Was there a separate cut-off for women?", a: "Yes. Women had their own lists, and their cut-offs are shown under \"Women's list\" for each category." }]
      : []),
    ...(call
      ? [{ q: "What were the lowest marks called for the physical test?", a: `In the ${call.year} recruitment: ${call.rows.map(([c, m]) => `${c} ${m}`).join(", ")}, out of ${call.outOf}. JKSSB calls about six people for each post. Women's list: from ${call.women}. ${call.note}` }]
      : []),
    ...(pc.thisTime ? [{ q: "Will the cut-off be the same this time?", a: pc.thisTime }] : []),
    ...(pc.faqs ?? []).map(([q, a]) => ({ q, a })),
    {
      q: "Where do these numbers come from?",
      a: `From JKSSB's ${pc.source.replace(/^Final/, "final")}. They are the lowest marks selected in each category.`,
    },
  ];
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })),
  };

  return (
    <div className="page-shell max-w-xl py-4 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd(breadcrumbItems)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <Breadcrumb items={breadcrumbItems} />

      <PageHeader
        kicker={`${f.board} · ${f.title}`}
        title={`${name.replace(/^JKSSB /, "")} previous year cut-off`}
        lede={`Lowest marks selected in each category, out of ${pc.outOf}${year ? `, in the ${year} recruitment` : ""}.`}
      />

      {pc.tables.length > 0 && (
        <div className="mt-5 grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(pc.tables.length, 2)}, minmax(0, 1fr))` }}>
          {pc.tables.map((t) => (
            <div key={t.label} className="rounded-2xl bg-[hsl(var(--accent)/0.12)] px-4 py-3">
              <p className="text-[12.5px] text-[hsl(var(--muted))]">{t.label.replace(/^Division /, "")} · OM</p>
              <p className="font-mono-num text-[28px] font-semibold leading-tight text-[hsl(var(--accent-strong))] dark:text-[hsl(var(--accent))]">{om(t) ?? "–"}</p>
            </div>
          ))}
        </div>
      )}

      {(tool || next) && (
        <GroupList className="mt-3">
          {tool && <Row
            href={`/exams/${f.slug}/expected-cut-off`}
            title={`${name.replace(/^JKSSB /, "")} expected cut-off ${tool.examDate.slice(0, 4)}`}
            sub={tool.closedOn ? "This year's final estimates, category-wise" : tool.isOpen ? "This year, category-wise, updated through the day" : tool.early ? "Our early estimate for this year" : `Opens ${tool.opensOn ?? "after the exam"}`}
          />}
          {next && <Row href={next.href} title={next.title} sub={next.sub} />}
        </GroupList>
      )}

      <section className="mt-8" aria-labelledby="by-category">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id="by-category" className="text-[21px]">
            By category
          </h2>
          {hasWomen && (
            <a href="#women" className="chip">
              Women&apos;s list
            </a>
          )}
        </div>
        <CategoryTable columns={pc.tables.map((t) => t.label.replace(/^Division /, ""))} values={pc.tables.map((t) => CATEGORIES.map((c) => t.rows.find((r) => r[0] === c)?.[1] ?? null))} />
      </section>

      {hasWomen && (
        <section className="mt-8" aria-labelledby="women">
          <h2 id="women" className="mb-3 scroll-mt-20 text-[21px]">
            Women&apos;s list
          </h2>
          <CategoryTable columns={pc.tables.map((t) => t.label.replace(/^Division /, ""))} values={pc.tables.map((t) => CATEGORIES.map((c) => t.rows.find((r) => r[0] === c)?.[2] ?? null))} />
          {womenGap && <p className="mt-2 text-[13.5px] leading-5 text-[hsl(var(--muted))]">– means no woman was selected on that list.</p>}
        </section>
      )}

      {pc.note && <p className="mt-3 text-[13.5px] leading-5 text-[hsl(var(--muted))]">{pc.note}</p>}

      <PhysicalCallSection facts={f} />

      <GroupList className="mt-8">
        {papersForExam(f.slug).map((pp) => (
          <Row key={pp.slug} href={`/practice/${pp.slug}`} title={`${pp.mock ? paperLabel(pp) : `Practise the ${paperLabel(pp)}`}`} sub="Timed test, then see your score against these cut-offs" />
        ))}
        <Row href={pc.pdf} external title="Official final selection list (PDF)" sub={pc.source} />
        {tool && toolHref(tool).startsWith("/tools/") && <Row href={toolHref(tool)} title={`${tool.fullName} rank predictor`} sub={tool.isOpen ? "Open now" : `Opens ${tool.opensOn ?? "after the exam"}`} />}
        <Row href={`/exams/${f.slug}`} title={`${f.title} exam page`} sub="Exam date, posts, syllabus and official notices" />
      </GroupList>

      <TelegramNudge className="mt-4" title={over ? "Get the result the day it's out" : "Get the admit card and answer key the day they're out"} sub={over ? "Final key, result and cut-offs, on Telegram" : "JKSSB updates on Telegram"} />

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
