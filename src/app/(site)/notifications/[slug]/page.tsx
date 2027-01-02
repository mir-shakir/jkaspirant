import Link from "@/components/Link";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { Breadcrumb } from "@/components/Breadcrumb";
import { TelegramNudge } from "@/components/TelegramNudge";
import { GroupList, Row, categoryLabels, formatLongDate } from "@/components/ui";
import { buildMetadata, buildBreadcrumbJsonLd } from "@/lib/seo";
import { getNotificationBySlug, getNotificationSlugs } from "@/lib/queries/notifications";
import { cutoffPageLists, examOgImage, examStage, getToolsForExamSlug, toolHref } from "@/config/rank-predictor";
import { getResultsForExam, resultName, resultState } from "@/content/results";
import { getExamFacts } from "@/content/exams";
import { calendarEvents, todayIST, upcomingEvents } from "@/content/calendar";
import { papers as practicePapers, paperLabel, type Paper } from "@/practice/papers";
import { siteConfig } from "@/config/site";
import { isLiveExam, liveExams } from "@/config/exams";

export const revalidate = 3600;

interface PageProps {
  params: { slug: string };
}

export async function generateStaticParams() {
  const slugs = await getNotificationSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const notification = await getNotificationBySlug(params.slug);
  if (!notification) return {};
  return buildMetadata({
    title: notification.seo_title || notification.title,
    description: notification.seo_description || `${notification.title} — full details and the official notice.`,
    canonicalPath: `/notifications/${notification.slug}`,
    keywords: notification.focus_keyword ? [notification.focus_keyword] : undefined,
    ogImage: notification.exam ? examOgImage(notification.exam.slug, !!getExamFacts(notification.exam.slug)) : undefined,
  });
}

export default async function NotificationDetailPage({ params }: PageProps) {
  const notification = await getNotificationBySlug(params.slug);
  if (!notification) notFound();

  const breadcrumbItems = [
    { name: "Updates", path: "/notifications" },
    { name: notification.title, path: `/notifications/${notification.slug}` },
  ];
  // The exam, plus its parts when the update is about a group (e.g. all Constable exams).
  const covered = notification.exam ? [notification.exam.slug, ...(liveExams[notification.exam.slug]?.parts ?? [])] : [];
  // The next step for the reader, right under the title, from where the exam stands now
  // (so an old admit card update points to the rank predictor once the exam is held).
  const next: { href: string; label: string; external?: boolean; primary?: boolean }[] = [];
  const after: typeof next = []; // closed exams come after the ones still open
  let heldNote: string | null = null;
  // A new recruitment's update: the reader wants the exam page, not the last exam's result or answer key.
  const recruitment = notification.category === "notification" && /\b(recruitment|new posts|apply)\b/i.test(notification.title);
  if (recruitment && notification.exam && isLiveExam(notification.exam.slug)) {
    const slug = notification.exam.slug;
    next.push({ href: `/exams/${slug}`, label: "Syllabus, eligibility and dates" });
    if (getToolsForExamSlug(slug).some((t) => t.early && !t.isOpen && !t.closedOn)) next.push({ href: `/exams/${slug}/expected-cut-off`, label: "See the expected cut-off" });
  }
  for (const slug of recruitment ? [] : covered) {
    // After the predictor closes, the reader's next move is the result page (same URL before and after).
    const results = getResultsForExam(slug);
    if (results.length > 0 && !getToolsForExamSlug(slug).some((t) => !t.closedOn)) {
      for (const res of results) {
        const st = resultState(res);
        const name = results.length > 1 ? `${resultName(res)} result` : "";
        next.push({
          href: `/results/${res.slug}`,
          label: st === "out" ? (name ? `${name}: search by roll number or name` : "Search your result by roll number or name") : st === "declared" ? `${name || "Result"} declared: open it here` : `${resultName(res)} result ${res.examDate.slice(-4)}: where it stands`,
        });
      }
      continue;
    }
    // Every list closed and no result page yet: the final expected cut-offs.
    const lists = cutoffPageLists(slug);
    if (lists.length > 0 && lists.every((t) => t.closedOn)) {
      const name = (getExamFacts(slug)?.title ?? lists[0].fullName).replace(/^JK Police /, "");
      after.push({ href: `/exams/${slug}/expected-cut-off`, label: covered.length > 1 ? `${name} expected cut-off` : "See the expected cut-off" });
      const key = lists[0].answerKeyUrl;
      if (key && covered.length === 1 && !notification.action) after.push({ href: key, label: "Answer key (PDF)", external: true });
      continue;
    }
    const stage = examStage(slug);
    if (stage !== "held" && stage !== "key") continue;
    const tools = getToolsForExamSlug(slug).filter((t) => !t.closedOn);
    const tool = tools[0];
    const name = (getExamFacts(slug)?.title ?? tool.fullName).replace(/^JK Police /, "");
    const rankHref = tools.length > 1 ? `/exams/${slug}/expected-cut-off` : toolHref(tool);
    const keyUrl = stage === "key" ? tool.answerKeyUrl : undefined;
    const isKeyUpdate = !!keyUrl && notification.source_url === keyUrl;
    if (isKeyUpdate) next.push({ href: keyUrl, label: "Download the answer key (PDF)", external: true });
    next.push({ href: rankHref, label: covered.length > 1 ? `Check your ${name} rank` : "Check your expected rank" });
    if (keyUrl && !isKeyUpdate && !notification.action) next.push({ href: keyUrl, label: "Answer key (PDF)", external: true });
    if (!heldNote && notification.published_at && notification.published_at.slice(0, 10) < tool.examDate)
      heldNote = `The ${covered.length > 1 ? `${name} ` : ""}exam was held on ${formatLongDate(tool.examDate)}.`;
  }
  const nextSteps = [...next, ...after].slice(0, notification.action ? 1 : 2);
  const leadNext = nextSteps.length > 0 && (!notification.action || !!heldNote);
  // Before the exam, point to its previous paper as a timed test.
  const examAhead = upcomingEvents().some((e) => e.kind === "exam" && e.examSlug && covered.includes(e.examSlug));
  const practice = examAhead ? practicePapers.filter((pp) => pp.forExams.some((s) => covered.includes(s))).slice(0, 2) : [];
  // An update about many posts that links each post's own paper: two papers picked from the whole advertisement would be the wrong ones for most readers.
  const linksOwnPapers = covered.length > 1 && /href="\/practice\//.test(notification.body ?? "");
  // An admit card update whose card is not on JKSSB yet: say so, and give a practice test meanwhile.
  // The hourly sync adds `action` (the download button) once the card is up, which ends this.
  const cardEvent = calendarEvents.find((e) => e.kind === "admit_card" && e.href === `/notifications/${notification.slug}`);
  const waiting = notification.category === "admit_card" && !notification.action && !!cardEvent && examAhead && nextSteps.length === 0;
  // Any admit card update, before and after the card is out: the previous paper is the reader's next step until the exam.
  const cardPaper = notification.category === "admit_card" && nextSteps.length === 0 ? practice.find((pp) => notification.title.includes(pp.searchName)) ?? practice[0] : undefined;
  let sourceHost: string | null = null;
  try {
    if (notification.source_url) sourceHost = new URL(notification.source_url).hostname.replace(/^www\./, "");
  } catch {}

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: notification.title,
    datePublished: notification.published_at,
    dateModified: notification.updated_at,
    mainEntityOfPage: `${siteConfig.url}/notifications/${notification.slug}`,
    publisher: { "@type": "Organization", name: siteConfig.name, url: siteConfig.url },
  };

  const actionBlock = notification.action && (
    <div className={leadNext ? "mt-3" : "mt-5"}>
      <a
        href={notification.action.href}
        target="_blank"
        rel="noopener noreferrer"
        className={`${leadNext ? "btn-secondary" : "btn-primary"} w-full sm:w-auto`}
        data-event="update_action_click"
        data-event-label={notification.slug}
      >
        {notification.action.label}
        <span className="font-normal opacity-80">· {new URL(notification.action.href).hostname.replace(/^www\./, "")}</span>
      </a>
      {notification.action.note && <p className="mt-2 text-[13px] text-[hsl(var(--muted))]">{notification.action.note}</p>}
    </div>
  );
  const nextBlock = nextSteps.length > 0 && (
    <div className={leadNext ? "mt-5" : "mt-3"}>
      {heldNote && <p className="mb-2 text-[14px] font-medium">{heldNote}</p>}
      <div className="flex flex-col gap-3 sm:flex-row">
        {nextSteps.map((n, i) => {
          const cls = `${leadNext && i === 0 ? "btn-primary" : "btn-secondary"} w-full sm:w-auto`;
          return n.external ? (
            <a key={n.href} href={n.href} target="_blank" rel="noopener noreferrer" className={cls} data-event="update_next_step" data-event-label={notification.slug}>
              {n.label}
            </a>
          ) : (
            <Link key={n.href} href={n.href} className={cls} data-event="update_next_step" data-event-label={notification.slug}>
              {n.label}
            </Link>
          );
        })}
      </div>
    </div>
  );

  return (
    <article className="page-shell py-4 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd(breadcrumbItems)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <Breadcrumb items={breadcrumbItems} />

      <p className="flex flex-wrap items-center gap-2 text-[13px] text-[hsl(var(--muted))]">
        {notification.category && <span className="tag">{categoryLabels[notification.category] || notification.category}</span>}
        {notification.published_at && <time dateTime={notification.published_at}>{formatLongDate(notification.published_at)}</time>}
      </p>
      <h1 className="mt-2 text-[28px] leading-[1.15] sm:text-[36px]">{notification.title}</h1>

      {/* The update's own button (e.g. admit card) leads until the exam is held; after that the
          next step (rank, answer key) leads and the old button drops to second. */}
      {leadNext ? (
        <>
          {nextBlock}
          {actionBlock}
        </>
      ) : (
        <>
          {actionBlock}
          {nextBlock}
        </>
      )}

      {!waiting && notification.action && cardPaper && <PractiseButton paper={cardPaper} from={notification.slug} />}

      {waiting && cardEvent && (
        <section className="mt-5 rounded-3xl bg-[hsl(var(--panel-soft))] p-5" aria-label="Admit card status">
          <p className="text-[17px] font-semibold leading-snug">Not on JKSSB yet</p>
          <p className="mt-1 text-[14.5px] leading-6 text-[hsl(var(--muted))]">
            {cardEvent.date > todayIST() ? `Due ${formatLongDate(cardEvent.date)}. ` : ""}We check every hour and add the download button here.
          </p>
          {cardPaper && <PractiseButton paper={cardPaper} from={notification.slug} primary />}
        </section>
      )}

      {notification.body && <div className="notice-body mt-4" dangerouslySetInnerHTML={{ __html: notification.body }} />}

      {notification.source_url && (
        <a href={notification.source_url} target="_blank" rel="noopener noreferrer" className={`${notification.action || nextSteps.length || waiting ? "btn-secondary" : "btn-primary"} mt-7 w-full sm:w-auto`}>
          Open official notice
          {sourceHost && <span className="font-normal opacity-80">· {sourceHost}</span>}
        </a>
      )}

      <GroupList className="mt-8">
        {(linksOwnPapers ? [] : practice).map((pp) => (
          <Row key={pp.slug} href={`/practice/${pp.slug}`} title={`${pp.mock ? paperLabel(pp) : `Practise the ${paperLabel(pp)}`}`} sub="Before the exam: timed test with answers and your score" />
        ))}
        {notification.exam && (
          <Row href={`/exams/${notification.exam.slug}`} title={liveExams[notification.exam.slug]?.title ?? notification.exam.title} sub="All updates and dates for this exam" />
        )}
        <Row href={`/contact?page=${encodeURIComponent(`/notifications/${notification.slug}`)}`} title="Contact us" sub="Questions or corrections about this update" />
      </GroupList>

      <TelegramNudge className="mt-6" />
    </article>
  );
}

/** The previous paper as the next step on an admit card update: main button while the card is awaited, second button once it is out. */
function PractiseButton({ paper, from, primary }: { paper: Paper; from: string; primary?: boolean }) {
  return (
    <Link href={`/practice/${paper.slug}`} className={`${primary ? "btn-primary mt-4" : "btn-secondary mt-3"} w-full sm:w-auto`} data-event="update_next_step" data-event-label={from}>
      Practise the {paper.mock ? "mock test" : `${paper.year} paper`}
    </Link>
  );
}
