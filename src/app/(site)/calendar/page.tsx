import { Metadata } from "next";
import { Breadcrumb } from "@/components/Breadcrumb";
import { EventRow } from "@/components/EventRow";
import { EmptyState, GroupList, PageHeader, Row, Section } from "@/components/ui";
import { TelegramNudge } from "@/components/TelegramNudge";
import { buildMetadata, buildBreadcrumbJsonLd } from "@/lib/seo";
import { PlanMonths } from "@/components/PlanMonths";
import { PlanSearch } from "@/components/PlanSearch";
import { annualCalendar, planEntries, type PlanEntry } from "@/content/annual-calendar";
import { calendarEvents, relativeDay, todayIST, upcomingEvents } from "@/content/calendar";
import { resultName, resultSheets, resultState } from "@/content/results";
import { liveExams } from "@/config/exams";
import { siteConfig } from "@/config/site";

export const revalidate = 1800;

const { year, pdf, published, periods, previous } = annualCalendar;
const out = !!pdf;

export const metadata: Metadata = buildMetadata({
  title: out ? `JKSSB Exam Calendar ${year} Out: PDF, Upcoming Exam Dates & Admit Cards` : `JKSSB Exam Calendar ${year}: Upcoming Exam Dates, Admit Cards & Last Dates`,
  description: out
    ? `JKSSB's official ${year} exam calendar, published ${published}: exam-wise schedule and PDF, with confirmed exam dates, admit cards, last dates to apply and results awaited.`
    : `JKSSB upcoming exams ${year}: confirmed exam dates, admit cards, last dates to apply, exams awaiting a date and results awaited. JKSSB's own ${year} calendar is not out yet.`,
  canonicalPath: "/calendar",
  keywords: [`JKSSB exam calendar ${year}`, `JKSSB calendar ${year}`, `JKSSB upcoming exams ${year}`, "JKSSB exam date", "JKSSB next exam date"],
});

// Answers from the 2027 notice (24 Dec 2026). Replace with the next calendar's.
const CALENDAR_2027_FAQS = [
  { q: "When is the JKSSB Class-IV (MTS) exam?", a: "May–June 2027 in JKSSB's calendar, for the 2,863 posts of Advertisement 09 of 2026. The exact date will come in a separate notice." },
  { q: "When are the JK Police SI and Constable physical tests (PET/PST)?", a: "March 2027, for the Sub-Inspector and Constable posts whose written exams were set for November and December 2026. JKSSB will announce the exact dates separately." },
  { q: "Will JKSSB advertise new JK Police SI and Constable posts?", a: "Yes. The calendar says a new advertisement will be issued shortly for Sub-Inspector and Constable posts, with the written exam in August–September 2027 and PET/PST in October–November 2027." },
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
  const past = calendarEvents.filter((e) => e.date < today).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const awaitingDate = Object.entries(liveExams).filter(([, e]) => e.awaited);
  const awaitingResult = resultSheets().filter((s) => resultState(s) === "awaited");
  const long = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

  const months = new Map<string, typeof upcoming>();
  for (const event of upcoming) {
    const key = new Date(event.date).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
    months.set(key, [...(months.get(key) ?? []), event]);
  }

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

  return (
    <div className="page-shell py-4 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd(breadcrumbItems)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      {eventsJsonLd.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(eventsJsonLd) }} />}
      <Breadcrumb items={breadcrumbItems} />
      <PageHeader title={`JKSSB exam calendar ${year}`} lede={out ? "When each exam is planned, and every confirmed exam date, admit card and last date." : "Every confirmed exam date, admit card and last date, from official notices."} />

      {out ? (
        <p className="mt-2 text-[14px] leading-6 text-[hsl(var(--muted))]">Published by JKSSB on {published}. Months are tentative; exact dates come in separate notices.</p>
      ) : (
        <section className="mt-5 rounded-3xl bg-[hsl(var(--focus))] p-5 text-[hsl(var(--focus-fg))]" aria-label={`Official ${year} calendar`}>
          <p className="text-[19px] font-semibold leading-snug">{`JKSSB's own ${year} calendar isn't out yet`}</p>
          <p className="mt-1.5 text-[14.5px] leading-6 opacity-85">{`The ${previous.year} one came out on ${previous.published}, so it's due around now. You'll find it here the day it's published.`}</p>
        </section>
      )}

      {out && periods.length > 0 && (
        <Section title="Month by month" className="!mt-7">
          <PlanSearch entries={[...confirmedEntries(upcoming), ...planEntries()]}>
            <PlanMonths periods={periods} />
          </PlanSearch>
          {pdf && (
            <p className="mt-3 text-[13.5px] text-[hsl(var(--muted))]">
              Source:{" "}
              <a href={pdf} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4" data-event="pdf_open">
                JKSSB exam calendar {year} (PDF)
              </a>
            </p>
          )}
        </Section>
      )}

      {upcoming.length === 0 && (
        <div className="mt-5">
          <EmptyState>No upcoming dates announced right now.</EmptyState>
        </div>
      )}

      {months.size > 0 && (
        <Section title="Confirmed dates">
          {Array.from(months.entries()).map(([month, events]) => (
            <div key={month} className="mt-5 first:mt-0">
              <h3 className="mb-2 font-sans text-[14px] font-semibold tracking-normal text-[hsl(var(--muted))]">{month}</h3>
              <GroupList>
                {events.map((event) => (
                  <EventRow key={`${event.date}-${event.title}`} event={event} />
                ))}
              </GroupList>
            </div>
          ))}
        </Section>
      )}

      {!out && awaitingDate.length > 0 && (
        <Section title="Exam date awaited">
          <GroupList>
            {awaitingDate.map(([slug, e]) => (
              <Row key={slug} href={`/exams/${slug}`} title={e.title} sub={`${e.posts ? `${e.posts.toLocaleString("en-IN")} posts · ` : ""}${e.status}`} />
            ))}
          </GroupList>
        </Section>
      )}

      {awaitingResult.length > 0 && (
        <Section title="Results awaited">
          <GroupList>
            {awaitingResult.map((s) => (
              <Row key={s.slug} href={`/results/${s.slug}`} title={`${resultName(s)} result ${s.examDate.slice(-4)}`} sub={`Exam held ${s.examDate} · not declared yet`} />
            ))}
          </GroupList>
        </Section>
      )}

      <TelegramNudge className="mt-6" title="Get exam dates the day they're announced" sub="JKSSB updates on Telegram" />

      <Section title={`How the ${previous.year} calendar went`}>
        <p className="mb-3 text-[14.5px] leading-6 text-[hsl(var(--muted))]">What JKSSB planned in its {previous.year} calendar, and the date each exam finally got.</p>
        <PlanTable rows={previous.rows} />
        <GroupList className="mt-3">
          <Row href={previous.pdf} external title={`JKSSB exam calendar ${previous.year} (PDF)`} sub={`Published ${previous.published} · jkssb.nic.in`} />
        </GroupList>
      </Section>

      {past.length > 0 && (
        <Section title="Recently held">
          <GroupList>
            {past.map((event) => (
              <EventRow key={`${event.date}-${event.title}`} event={event} />
            ))}
          </GroupList>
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

function PlanTable({ rows }: { rows: { exam: string; planned: string; actual?: string }[] }) {
  const withActual = rows.some((r) => r.actual);
  return (
    <div className="surface-card overflow-x-auto">
      <table className="w-full text-[14px]">
        <thead>
          <tr className="border-b text-left text-[12px] text-[hsl(var(--muted))]">
            <th className="px-4 py-2 font-medium">Exam</th>
            <th className="px-4 py-2 font-medium">Planned</th>
            {withActual && <th className="px-4 py-2 font-medium">Exam date</th>}
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((r) => (
            <tr key={r.exam}>
              <td className="px-4 py-2.5 font-medium">{r.exam}</td>
              <td className="px-4 py-2.5 text-[hsl(var(--muted))]">{r.planned}</td>
              {withActual && <td className="px-4 py-2.5">{r.actual ?? "–"}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
