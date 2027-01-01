import { Metadata } from "next";
import Link from "@/components/Link";
import { Breadcrumb } from "@/components/Breadcrumb";
import { EventRow } from "@/components/EventRow";
import { EmptyState, GroupList, Row, Section } from "@/components/ui";
import { buildMetadata, buildBreadcrumbJsonLd } from "@/lib/seo";
import { ChangesSinceVisit, YearCalendar } from "@/components/calendar/YearCalendar";
import { examPicks } from "@/components/calendar/exam-picks";
import { PlanGroupList, PlanMonths } from "@/components/PlanMonths";
import { PlanSearch } from "@/components/PlanSearch";
import { annualCalendar, planEntries, type PlanEntry } from "@/content/annual-calendar";
import { calendarChanges } from "@/content/calendar-changes";
import calendarPdf from "@/content/calendar-pdf.json";
import { daysUntil, relativeDay, todayIST, upcomingEvents } from "@/content/calendar";
import { resultName, resultSheets, resultState } from "@/content/results";
import { examStatus, liveExams } from "@/config/exams";
import { siteConfig } from "@/config/site";
import { formWindows, yearWall } from "@/lib/calendar-wall";

export const revalidate = 1800;

const { year, pdf, published, periods, previous } = annualCalendar;
const out = !!pdf;

export const metadata: Metadata = buildMetadata({
  title: out ? `JKSSB Exam Calendar ${year} Out: PDF, Upcoming Exam Dates & Admit Cards` : `JKSSB Exam Calendar ${year}: Upcoming Exam Dates, Admit Cards & Last Dates`,
  description: out
    ? `JKSSB's official ${year} exam calendar, published ${published}: exam-wise schedule and PDF, with confirmed exam dates, admit cards, last dates to apply and results awaited.`
    : `JKSSB upcoming exams ${year}: confirmed exam dates, admit cards, last dates to apply, exams awaiting a date and results awaited. JKSSB's own ${year} calendar is not out yet.`,
  canonicalPath: "/calendar",
  ogImage: out ? `/jkssb-exam-calendar-${year}.png` : undefined,
  keywords: [`JKSSB exam calendar ${year}`, `JKSSB calendar ${year}`, `JKSSB upcoming exams ${year}`, "JKSSB exam date", "JKSSB next exam date"],
});

// Answers from the 2027 notice (24 Dec 2026). Replace with the next calendar's.
const CALENDAR_2027_FAQS = [
  { q: "When is the JKSSB Class-IV (MTS) exam?", a: "May–June 2027 in JKSSB's calendar, for the 2,863 posts of Advertisement 09 of 2026. The exact date will come in a separate notice." },
  { q: "When are the JK Police SI and Constable physical tests (PET/PST)?", a: "March 2027, for the Sub-Inspector and Constable posts whose written exams were set for November and December 2026. JKSSB will announce the exact dates separately." },
  { q: "Has JKSSB advertised new JK Police SI and Constable posts?", a: "Yes. 274 Sub-Inspector posts (Advertisement 14 of 2026, apply 22 January to 20 February 2027) and 2,644 Constable posts (Advertisements 15, 16 and 17 of 2026): Telecom and Photographer from 30 January to 28 February, Executive from 8 February to 9 March, Armed and SDRF from 15 February to 16 March 2027. The written exam is planned for August–September 2027 and PET/PST for October–November 2027." },
  { q: "When is the JKSSB Junior Assistant exam?", a: "The written exam is planned for November–December 2027 and the skill test for January 2028. Applications for the 409 posts (Advertisement 13 of 2026) are open from 5 January to 3 February 2027." },
  { q: "When are the Junior Engineer (Civil) and (Mechanical) exams?", a: "Both are planned for May–June 2027." },
];

/** Dated events for the search box, ahead of JKSSB's yearly plan: the exam three days away comes first. */
function confirmedEntries(events: ReturnType<typeof upcomingEvents>): PlanEntry[] {
  return events.map((e) => {
    const police = /constable|sub-inspector/i.test(e.title) ? "jkp jk police home department" : "";
    const short = `${/sub-inspector/i.test(e.title) ? "si jkpsi" : ""} ${/junior engineer/i.test(e.title) ? "je" : ""} ${/junior assistant/i.test(e.title) ? "ja" : ""}`;
    return {
      name: e.title,
      when: new Date(e.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }),
      stage: relativeDay(e.date),
      detail: e.note ?? "",
      href: e.href,
      text: `${e.title} ${e.note ?? ""} jkssb ${police} ${short}`.toLowerCase(),
    };
  });
}

export default function CalendarPage() {
  const breadcrumbItems = [{ name: "Calendar", path: "/calendar" }];
  const upcoming = upcomingEvents();
  const today = todayIST();
  const awaitingDate = Object.entries(liveExams).filter(([, e]) => e.awaited);
  const awaitingResult = resultSheets().filter((s) => resultState(s) === "awaited");
  const long = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

  const eventsJsonLd = upcoming
    .filter((e) => e.kind === "exam")
    .map((e) => ({
      "@context": "https://schema.org",
      "@type": "Event",
      name: `${e.board} ${e.title}`,
      startDate: e.date,
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: { "@type": "Place", name: "Jammu & Kashmir", address: "Jammu & Kashmir, India" },
      organizer: { "@type": "Organization", name: e.board },
      url: `${siteConfig.url}/calendar`,
    }));

  const nextExams = upcoming.filter((e) => e.kind === "exam");
  const faqs = [
    {
      q: `Is the JKSSB exam calendar ${year} out?`,
      a: out
        ? `Yes. JKSSB published its tentative ${year} calendar on ${published}. The full schedule is on this page, month by month, with a link to the official PDF below it.`
        : `Not yet. JKSSB published its ${previous.year} calendar on ${previous.published}, so the ${year} one is due around now. It will be on this page as soon as JKSSB publishes it.`,
    },
    {
      q: "Which JKSSB exam is next?",
      a: nextExams.length
        ? `${nextExams.slice(0, 3).map((e) => `${e.title.replace(/ exam$/, "")} on ${long(e.date)}`).join(", then ")}.`
        : "No exam date is announced right now.",
    },
    ...(out
      ? year === 2027
        ? CALENDAR_2027_FAQS
        : []
      : awaitingDate.length
        ? [{ q: `Which JKSSB exams are expected in ${year}?`, a: `These are advertised and waiting for an exam date: ${awaitingDate.map(([, e]) => `${e.title}${e.posts ? ` (${e.posts.toLocaleString("en-IN")} posts)` : ""}`).join(", ")}.` }]
        : []),
    {
      q: "Do JKSSB exams happen on the calendar dates?",
      a: `Often later. In the ${previous.year} calendar, ${previous.rows.filter((r) => r.actual).map((r) => `${r.exam} was planned for ${r.planned} and set for ${r.actual}`).join("; ")}. JKSSB announces each exact date in a separate notice.`,
    },
  ];
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  const wall = yearWall(today);
  const forms = formWindows(today);
  const lead = nextExams[0] ?? upcoming[0];
  const beside = upcoming.filter((e) => e !== lead).slice(0, 2);
  const updated = calendarChanges[0]?.date;
  const short = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", timeZone: "Asia/Kolkata" });
  /** "Tomorrow", "Thursday" within the week, else "5 January". */
  const near = (iso: string) => (daysUntil(iso, today) < 2 ? relativeDay(iso) : daysUntil(iso, today) < 7 ? new Date(iso).toLocaleDateString("en-IN", { weekday: "long", timeZone: "Asia/Kolkata" }) : short(iso));
  /** Names as people say them, for the small card. */
  const brief = (t: string) => t.replace("(Telecommunication)", "Telecom").replace("(Photographer)", "Photographer").replace(/Junior Engineer \((Civil|Mechanical)\)/, "JE $1").replace("last date to apply", "last date").replace("applications open", "forms open");
  const planned = out ? periods.find((p) => p.from >= today.slice(0, 7)) : undefined;
  const leadHref = lead && (lead.kind === "exam" && lead.examSlug ? `/exams/${lead.examSlug}` : lead.href);
  const share = `https://wa.me/?text=${encodeURIComponent(`JKSSB exam calendar ${year}: every exam, month by month\n${siteConfig.url}/calendar?utm_source=whatsapp&utm_medium=share`)}`;

  // What opens when a block of the year is tapped.
  const sheets: Record<string, React.ReactNode> = Object.fromEntries(
    periods.map((p) => [
      p.id,
      <div key={p.id}>
        <h3 className="text-[23px] leading-tight">{p.when}</h3>
        <p className="mb-3 mt-0.5 text-[14px] text-[hsl(var(--muted))]">{p.stage}</p>
        <div className="-mx-4 border-t">
          {p.groups.map((g, i) => (
            <PlanGroupList key={i} group={g} />
          ))}
        </div>
      </div>,
    ]),
  );
  if (forms.length > 0)
    sheets.forms = (
      <div>
        <h3 className="text-[23px] leading-tight">Forms to fill</h3>
        <p className="mb-3 mt-0.5 text-[14px] text-[hsl(var(--muted))]">Last dates from JKSSB&apos;s notices</p>
        <div className="-mx-4 divide-y border-t">
          {forms.map((f) => (
            <Row key={f.name + f.closes} href={f.examSlug ? `/exams/${f.examSlug}` : f.href ?? "/notifications"} title={f.name} sub={f.opens && f.opens > today ? `${short(f.opens)} to ${short(f.closes)}` : `Open until ${short(f.closes)}`} />
          ))}
        </div>
      </div>
    );

  return (
    <div className="page-shell max-w-2xl py-3 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd(breadcrumbItems)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      {eventsJsonLd.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(eventsJsonLd) }} />}
      <div className="hidden sm:block">
        <Breadcrumb items={breadcrumbItems} />
      </div>
      <h1 className="text-[27px] leading-[1.12] sm:text-[40px]">{`JKSSB exam calendar ${year}`}</h1>
      <p className="mt-1 text-[13.5px] text-[hsl(var(--muted))] sm:text-[15px]">
        {out ? `JKSSB's plan of ${published!.replace(/ 20\d\d$/, "")}` : `JKSSB's ${year} plan isn't out yet`}
        {updated && ` · updated ${short(updated)}`}
      </p>
      <ChangesSinceVisit dates={calendarChanges.map((c) => c.date)} today={today} />

      {lead ? (
        <section className="mt-3 overflow-hidden rounded-[22px] bg-[hsl(var(--focus))] text-[hsl(var(--focus-fg))]" aria-label="Coming up next">
          <Link href={leadHref ?? "#dates"} className="flex items-center gap-3.5 px-4 py-3.5" data-event="calendar_next_open">
            <span className="w-[60px] shrink-0 overflow-hidden rounded-xl bg-[#FDFCF9] text-center text-[#161F2D]">
              <span className="block bg-[#C53A26] font-mono-num text-[11px] font-semibold uppercase leading-[19px] tracking-[0.1em] text-white">{new Date(lead.date).toLocaleDateString("en-IN", { month: "short", timeZone: "Asia/Kolkata" })}</span>
              <span className="font-display block text-[29px] font-semibold leading-[37px]">{Number(lead.date.slice(8))}</span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-semibold text-[#F2B25C]">{`${lead.kind === "exam" ? "Next exam" : "Next date"} · ${relativeDay(lead.date).toLowerCase()}`}</span>
              <span className="mt-0.5 block text-[17px] font-semibold leading-snug">{brief(lead.title).replace(/ exam$/, "")}</span>
              <span className="mt-0.5 block text-[13.5px] opacity-75">{new Date(lead.date).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kolkata" })}</span>
            </span>
            <span aria-hidden className="text-[22px] opacity-60">›</span>
          </Link>
          {beside.length > 0 && (
            <div className="grid grid-cols-2 border-t border-white/15">
              {beside.map((e, i) => (
                <Link key={e.date + e.title} href={e.href ?? "#dates"} className={`px-4 py-2.5 text-[13.5px] leading-snug ${i ? "border-l border-white/15" : ""}`}>
                  <span className="block text-[12.5px] font-semibold text-[#F2B25C]">{near(e.date)}</span>
                  {brief(e.title)}
                </Link>
              ))}
            </div>
          )}
        </section>
      ) : planned ? (
        // No date fixed right now: what JKSSB planned next.
        <a href={`#${planned.id}`} className="mt-3 flex items-center gap-3.5 rounded-[22px] bg-[hsl(var(--focus))] px-4 py-4 text-[hsl(var(--focus-fg))]" data-event="calendar_next_open">
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-semibold text-[#F2B25C]">Next in JKSSB&apos;s plan</span>
            <span className="mt-0.5 block text-[19px] font-semibold leading-snug">{planned.when}</span>
            <span className="mt-0.5 block text-[14px] opacity-80">{planned.main}</span>
          </span>
          <span aria-hidden className="text-[22px] opacity-60">›</span>
        </a>
      ) : (
        <div className="mt-4">
          <EmptyState>No upcoming dates announced right now.</EmptyState>
        </div>
      )}

      {out && periods.length > 0 && (
        <YearCalendar
          exams={examPicks(today)}
          blocks={wall.blocks}
          months={wall.months}
          now={wall.now}
          sheets={sheets}
          search={<PlanSearch autoFocus entries={[...confirmedEntries(upcoming), ...planEntries()]} />}
          footer={
            <div className="grid grid-cols-2 divide-x border-t text-[14.5px] font-semibold">
              <a href={`${calendarPdf.file}?download=1`} download={`JKSSB-Exam-Calendar-${year}-jkaspirant.in.pdf`} data-event="calendar_pdf_save" className="flex min-h-[52px] flex-col items-center justify-center leading-tight">
                Download PDF
                <span className="text-[12px] font-normal text-[hsl(var(--muted))]">{`${calendarPdf.pages} pages · ${(calendarPdf.kb / 1024).toFixed(1)} MB`}</span>
              </a>
              <a href={share} target="_blank" rel="noopener noreferrer" data-event="share" data-event-label="calendar:whatsapp" className="flex min-h-[52px] items-center justify-center text-center">
                Share on WhatsApp
              </a>
            </div>
          }
        />
      )}

      <section className="mt-6 rounded-[22px] bg-[hsl(var(--panel-soft))] p-4 sm:p-5" aria-labelledby="move">
        <h2 id="move" className="text-[21px] leading-tight">These months can change</h2>
        <p className="mt-1 text-[14.5px] leading-6">{`What JKSSB planned in its ${previous.year} calendar, and the exam date it finally set:`}</p>
        <dl className="mt-2.5 space-y-2 text-[14px]">
          {previous.rows.filter((r) => r.actual).map((r) => (
            <div key={r.exam} className="flex items-baseline justify-between gap-3">
              <dt>{r.exam}</dt>
              <dd className="shrink-0 font-semibold">{`${r.planned.replace(/ 20\d\d/, "")} → ${r.actual!.replace(/ 20\d\d/, "")}`}</dd>
            </div>
          ))}
        </dl>
        <a href={siteConfig.telegramUrl} target="_blank" rel="noopener noreferrer" data-event="telegram_join_click" data-event-label="calendar" className="mt-4 flex min-h-[50px] items-center justify-center gap-2.5 rounded-2xl bg-[#1B7FB0] px-4 text-[15.5px] font-semibold text-white">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
            <path d="M21.9 4.3 18.7 19.4c-.2 1.1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.3-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.2 13 1.4 11.5c-1-.3-1.1-1 .2-1.5L20.5 2.7c.9-.3 1.7.2 1.4 1.6Z" />
          </svg>
          Get the real dates on Telegram
        </a>
        <p className="mt-2 text-center text-[12.5px] text-[hsl(var(--muted))]">JKSSB updates only</p>
      </section>

      {upcoming.length > 0 && (
        <Section title="Dates that are fixed" id="dates">
          <GroupList>
            {upcoming.slice(0, 6).map((event) => (
              <EventRow key={`${event.date}-${event.title}`} event={event} />
            ))}
            {upcoming.length > 6 && (
              <details className="group">
                <summary className="flex min-h-[50px] cursor-pointer list-none items-center justify-center text-[14.5px] font-semibold text-[hsl(var(--accent-strong))] group-open:hidden dark:text-[hsl(var(--accent))] [&::-webkit-details-marker]:hidden">{`Show ${upcoming.length - 6} more dates`}</summary>
                <div className="divide-y">
                  {upcoming.slice(6).map((event) => (
                    <EventRow key={`${event.date}-${event.title}`} event={event} />
                  ))}
                </div>
              </details>
            )}
          </GroupList>
        </Section>
      )}

      <Section title="What changed" id="changed">
        <ol className="ml-1.5 border-l-2">
          {calendarChanges.slice(0, 6).map((c) => (
            <li key={c.date + c.text} className="relative pb-3.5 pl-4 text-[15px] leading-snug last:pb-0">
              <span aria-hidden className="absolute -left-[7px] top-1 h-3 w-3 rounded-full border-2 border-[hsl(var(--accent))] bg-[hsl(var(--background))]" />
              {c.href ? (
                <Link href={c.href} className="inline-block py-1 underline decoration-[hsl(var(--muted)/0.45)] underline-offset-4">
                  {c.text}
                </Link>
              ) : (
                c.text
              )}
              <span className="mt-0.5 block text-[13px] text-[hsl(var(--muted))]">{short(c.date)}</span>
            </li>
          ))}
        </ol>
      </Section>

      {awaitingResult.length > 0 && (
        <Section title="Waiting for results">
          <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            {awaitingResult.map((s) => (
              <Link key={s.slug} href={`/results/${s.slug}`} className="surface-card w-[164px] shrink-0 p-3.5">
                <span className="block text-[15px] font-semibold leading-snug">{`${resultName(s)} result`}</span>
                <span className="mt-1.5 block text-[13px] leading-5 text-[hsl(var(--muted))]">{`Exam ${s.examDate.replace(/ 20\d\d$/, "")}`}<br />Not declared yet</span>
              </Link>
            ))}
          </div>
        </Section>
      )}

      {!out && awaitingDate.length > 0 && (
        <Section title="Exam date awaited">
          <GroupList>
            {awaitingDate.map(([slug, e]) => (
              <Row key={slug} href={`/exams/${slug}`} title={e.title} sub={`${e.posts ? `${e.posts.toLocaleString("en-IN")} posts · ` : ""}${examStatus(e)}`} />
            ))}
          </GroupList>
        </Section>
      )}

      {out && (
        <Section title="Every post, month by month">
          <PlanMonths periods={periods} />
          <p className="mt-3 text-[13.5px] leading-6 text-[hsl(var(--muted))]">
            Published by JKSSB on {published}. Months are tentative; exact dates come in separate notices. Source:{" "}
            <a href={pdf!} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4" data-event="pdf_open">
              JKSSB&apos;s notice (PDF)
            </a>
            , and its{" "}
            <a href={previous.pdf} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4" data-event="pdf_open">
              {previous.year} calendar (PDF)
            </a>
            .
          </p>
        </Section>
      )}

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

