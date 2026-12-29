import { liveExams } from "@/config/exams";
import { getToolsForExamSlug, toolHref } from "@/config/rank-predictor";
import { annualCalendar } from "@/content/annual-calendar";
import { todayIST, upcomingEvents } from "@/content/calendar";
import { getExamFacts } from "@/content/exams";
import { getResultForExam } from "@/content/results";
import { formWindows, weeksUntil } from "@/lib/calendar-wall";
import { papersForExam } from "@/practice/papers";
import type { ExamPick } from "./YearCalendar";

// The exams people can pick on /calendar. Months, posts, form dates, tests and buttons come from
// the calendar and exam files; only the list and the month windows are written here.
const PICKS: { key: string; name: string; slug: string; blocks: string[]; extra?: string; noCount?: true }[] = [
  { key: "mts", name: "Class-IV (MTS)", slug: "class-iv-mts", blocks: ["may-june"] },
  { key: "si", name: "JK Police SI", slug: "jkp-si-2027", blocks: ["aug-sep", "oct-nov"], extra: "Physical test in October–November." },
  { key: "constable", name: "Constable", slug: "jkp-constable-2027", blocks: ["aug-sep", "oct-nov", "march-pet"] },
  { key: "ja", name: "Junior Assistant", slug: "junior-assistant", blocks: ["nov-dec", "jan-2028"], extra: "Skill test in January 2028." },
  { key: "warder", name: "Warder", slug: "warder", blocks: ["feb-mar", "march-pet"], extra: "Physical test in March." },
  { key: "je-civil", name: "JE Civil", slug: "junior-engineer-civil", blocks: ["may-june"] },
  { key: "je-mech", name: "JE Mechanical", slug: "junior-engineer-mechanical", blocks: ["may-june"] },
  { key: "health", name: "Health posts", slug: "advt-08-2026", noCount: true, blocks: ["feb-mar"], extra: "Pharmacist, Staff Nurse, MPHW, Lab Technician and more." },
  { key: "steno", name: "Stenographer", slug: "junior-stenographer", blocks: ["feb-mar"] },
];

const day = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", timeZone: "Asia/Kolkata" });

export function examPicks(today = todayIST()): ExamPick[] {
  const forms = formWindows(today);
  const events = upcomingEvents();
  return PICKS.flatMap((p) => {
    const live = liveExams[p.slug];
    const period = annualCalendar.periods.find((x) => x.id === p.blocks[0]);
    if (!live || !period) return [];

    // Constable is two groups of people: those who sat the December 2026 exams, and those waiting for new posts.
    if (p.key === "constable")
      return [
        {
          key: p.key,
          name: p.name,
          when: `New posts: ${period.when}`,
          lines: [
            `${live.posts?.toLocaleString("en-IN")} new posts.`,
            ...forms.filter((f) => f.examSlug === p.slug).map((f) => `${f.name.replace(/^Constable \((.+)\)$/, "$1")}: ${f.opens && f.opens > today ? `forms open ${day(f.opens)}, until ${day(f.closes)}.` : `forms are open until ${day(f.closes)}.`}`),
            "Sat the December 2026 exam? The physical test is planned for March 2027, for those called.",
          ],
          blocks: forms.some((f) => f.examSlug === p.slug) ? [...p.blocks, "forms"] : p.blocks,
          actions: [
            { label: "2024 paper as a test", href: "/practice/jkp-constable-2024" },
            { label: "New posts and dates", href: `/exams/${p.slug}` },
            { label: "December exam: cut-off", href: "/exams/constable-executive/expected-cut-off" },
            { label: "December exam: result", href: `/results/${getResultForExam("constable-executive")?.slug ?? ""}` },
          ],
        },
      ];

    const exam = events.find((e) => e.kind === "exam" && e.examSlug === p.slug);
    const weeks = weeksUntil(period.from, today);
    const form = forms.find((f) => f.examSlug === p.slug);
    const facts = getExamFacts(p.slug);
    const tests = papersForExam(p.slug);
    const tools = getToolsForExamSlug(p.slug);
    const lines = [
      [exam ? null : weeks > 1 ? `At least ${weeks} weeks from now.` : null, live.posts && !p.noCount ? `${live.posts.toLocaleString("en-IN")} posts.` : null].filter(Boolean).join(" "),
      form ? (form.opens && form.opens > today ? `Forms open ${day(form.opens)}, until ${day(form.closes)}.` : `Forms are open until ${day(form.closes)}.`) : "",
      p.extra ?? "",
    ].filter(Boolean);

    const page = `/exams/${p.slug}`;
    const actions = [
      tests.length > 0 && !live.parts ? { label: tests[0].mock ? "Free mock test" : `${tests[0].year} paper as a test`, href: `/practice/${tests[0].slug}` } : null,
      live.parts ? { label: "Find your post", href: page } : null,
      facts?.syllabus ? { label: "Syllabus", href: `${page}#syllabus` } : facts?.expectedSyllabus ? { label: "Expected syllabus", href: `${page}#expected-syllabus` } : null,
      tests.length > 1 ? { label: tests.length === 2 ? "Both tests" : `All ${tests.length} tests`, href: live.parts ? "/practice" : page } : null,
      form && facts ? { label: "Can I apply?", href: "/tools/age-checker" } : null,
      tools.length > 0 ? { label: "Expected cut-off", href: toolHref(tools[0]) } : null,
      facts?.pastCutoffs ? { label: "Previous cut-off", href: `${page}/previous-cut-off` } : null,
      { label: "Posts and dates", href: page },
    ].filter((a): a is { label: string; href: string } => !!a);
    return [{ key: p.key, name: p.name, when: exam ? `Exam on ${day(exam.date)}` : period.when, lines, blocks: form ? [...p.blocks, "forms"] : p.blocks, actions: actions.slice(0, 4) }];
  });
}
