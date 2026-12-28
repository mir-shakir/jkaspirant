import { annualCalendar } from "@/content/annual-calendar";
import { calendarEvents, todayIST } from "@/content/calendar";

// The year wall on /calendar: where each block sits. Everything comes from the calendar file
// and the dated events, so a new year or a new last date needs no work here.

export type WallKind = "written" | "physical" | "forms";
export interface WallBlock {
  id: string;
  kind: WallKind;
  title: string;
  sub?: string;
  /** Longer words for wide screens. */
  wide?: string;
  more?: string;
  count: string;
  start: number;
  span: number;
  lane: number;
}
export interface FormWindow {
  name: string;
  opens: string | null;
  closes: string;
  href?: string;
  examSlug?: string;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const at = (ym: string) => (Number(ym.slice(0, 4)) - annualCalendar.year) * 12 + Number(ym.slice(5, 7)) - 1;

/** Application windows still open or coming, from the "applications open" and "last date to apply" events. */
export function formWindows(today = todayIST()): FormWindow[] {
  // "Warder (288 posts)" and "Constable (Executive, 1346 posts)" both lose the count, to match their last date.
  const base = (t: string) => t.split(":")[0].replace(/\s*\(\d+ posts\)/, "").replace(/, \d+ posts\)/, ")").trim();
  const opens = new Map(calendarEvents.filter((e) => /applications open/i.test(e.title)).map((e) => [base(e.title), e.date]));
  return calendarEvents
    .filter((e) => /last date to apply/i.test(e.title) && e.date >= today)
    .map((e) => ({ name: base(e.title), opens: opens.get(base(e.title)) ?? null, closes: e.date, href: e.href, examSlug: e.examSlug }))
    .sort((a, b) => a.closes.localeCompare(b.closes));
}

export function yearWall(today = todayIST()) {
  const { periods, year } = annualCalendar;
  const last = Math.max(11, ...periods.map((p) => at(p.from) + p.span - 1));
  const taken: boolean[][] = [[], [], []];
  const fits = (lane: number, start: number, span: number) => !Array.from({ length: span }, (_, i) => taken[lane][start + i]).some(Boolean);
  const take = (lane: number, start: number, span: number) => {
    for (let i = 0; i < span; i++) taken[lane][start + i] = true;
    return lane;
  };
  const blocks: WallBlock[] = periods.map((p) => {
    const start = at(p.from);
    const lane = p.kind === "physical" ? 2 : fits(0, start, p.span) ? 0 : 1;
    const posts = p.groups.reduce((n, g) => n + g.posts.length, 0);
    return { id: p.id, kind: p.kind, title: p.short, sub: p.shortSub, wide: p.poster?.title, more: p.poster?.text ?? p.main, count: posts > 1 ? `${posts} posts` : "", start, span: p.span, lane: take(lane, start, p.span) };
  });
  // Open forms take a free place beside the exams; when there is none, the dated list below still has them.
  const forms = formWindows(today);
  if (forms.length > 0) {
    const start = Math.max(0, at(today));
    const span = Math.max(1, at(forms[forms.length - 1].closes) - start + 1);
    const lane = [1, 0, 2].find((l) => start + span - 1 <= last && fits(l, start, span));
    if (lane !== undefined) {
      // The big ones people know, in two or three letters where that is what they say.
      const names = forms.filter((f) => f.examSlug).map((f) => f.name.split(/[,&]/)[0].trim().replace("Junior Assistant", "JA").replace("Sub-Inspector", "SI").replace(/^Junior Engineer.*/, "JE").replace(/^Constable.*/, "Constable"));
      blocks.push({ id: "forms", kind: "forms", title: "Forms", sub: Array.from(new Set(names)).slice(-3).join(", "), more: forms.map((f) => f.name).join(", "), count: `${forms.length} to fill`, start, span, lane });
    }
  }
  return {
    blocks: blocks.sort((a, b) => a.start - b.start || a.lane - b.lane),
    months: Array.from({ length: last + 1 }, (_, i) => ({ label: MONTHS[i % 12], year: i > 11 ? year + Math.floor(i / 12) : null })),
    now: at(today),
  };
}

/** Whole weeks until a month begins, at least. */
export const weeksUntil = (ym: string, today = todayIST()) => Math.floor((Date.parse(`${ym}-01`) - Date.parse(today)) / (7 * 86_400_000));
