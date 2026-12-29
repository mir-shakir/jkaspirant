import { GroupList, Row } from "@/components/ui";
import { liveExams } from "@/config/exams";
import { daysUntil } from "@/content/calendar";
import { formWindows } from "@/lib/calendar-wall";

const day = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

/** Forms to fill now, the one closing first on top, then the next ones to open. All from the calendar file. */
export function FormsList({ today, next = 2 }: { today: string; next?: number }) {
  const all = formWindows(today);
  const open = all.filter((f) => !f.opens || f.opens <= today);
  const soon = all.filter((f) => f.opens && f.opens > today).sort((a, b) => a.opens!.localeCompare(b.opens!)).slice(0, next);
  if (open.length + soon.length === 0) return null;
  const href = (f: (typeof all)[number]) => (f.examSlug && liveExams[f.examSlug] ? `/exams/${f.examSlug}` : (f.href ?? "/calendar"));
  return (
    <GroupList>
      {open.map((f) => {
        const left = daysUntil(f.closes, today);
        return (
          <Row
            key={f.name + f.closes}
            href={href(f)}
            title={f.name}
            sub={`Open now · last date ${day(f.closes)}`}
            meta={<span className={left <= 7 ? "font-semibold text-[hsl(var(--accent))]" : undefined}>{left === 0 ? "Last day" : left === 1 ? "1 day left" : `${left} days left`}</span>}
          />
        );
      })}
      {soon.map((f) => (
        <Row key={f.name + f.closes} href={href(f)} title={f.name} sub={`Opens ${day(f.opens!)} · last date ${day(f.closes)}`} />
      ))}
    </GroupList>
  );
}
