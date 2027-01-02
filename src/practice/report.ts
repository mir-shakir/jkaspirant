import { accepted, isDropped, type Paper, type Question } from "./types";
import { fmtMarks, type Answers, type CutoffList, type Score } from "./score";

// The detailed report after a test: worked out on the phone from the answers, the
// topic tags in the paper data and past cut-offs. Every line is arithmetic on the
// person's own answers, so it is instant and can't be wrong about them.

export type TopicStat = { topic: string; section: string; right: number; wrong: number; blank: number; of: number };

export type Advice = { title: string; text: string };

/** Fewer questions than this say nothing about a topic. */
const MIN_TOPIC = 3;

export function topicStats(paper: Paper, answers: Answers): TopicStat[] {
  const m = new Map<string, TopicStat>();
  for (const q of paper.questions) {
    if (!q.topic || isDropped(q)) continue;
    const t = m.get(q.topic) ?? { topic: q.topic, section: q.section, right: 0, wrong: 0, blank: 0, of: 0 };
    m.set(q.topic, t);
    t.of++;
    const a = answers[q.n];
    if (a === undefined) t.blank++;
    else if (accepted(q).includes(a)) t.right++;
    else t.wrong++;
  }
  return Array.from(m.values());
}

const share = (t: { right: number; of: number }) => t.right / t.of;

/** Strong: 70% or more right. Weak: under half right, most marks to gain first. */
export function strongAndWeak(stats: TopicStat[]) {
  const enough = stats.filter((t) => t.of >= MIN_TOPIC);
  return {
    strong: enough.filter((t) => share(t) >= 0.7).sort((a, b) => share(b) - share(a) || b.of - a.of).slice(0, 5),
    weak: enough.filter((t) => share(t) < 0.5).sort((a, b) => b.of - b.right - (a.of - a.right) || share(a) - share(b)).slice(0, 5),
  };
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** Two to four plain things to do next, most useful first. */
export function advice({ paper, s, stats, lists, tookMs, timeUp }: { paper: Paper; s: Score; stats: TopicStat[]; lists: CutoffList[]; tookMs: number; timeUp: boolean }): Advice[] {
  const out: Advice[] = [];
  const attempted = s.correct + s.wrong;
  if (attempted === 0) return [{ title: "Nothing was answered", text: "Take the test again and answer what you can. The report needs your answers to work with." }];

  // The section with the most marks still to gain: a big half-done one before a small weak one.
  const sections = s.sections.filter((x) => x.of > 0);
  const most = [...sections].sort((a, b) => b.of - b.marks - (a.of - a.marks) || a.marks / a.of - b.marks / b.of)[0];
  if (most && most.marks < most.of && sections.length > 1) {
    const { weak } = strongAndWeak(stats.filter((t) => t.section === most.name));
    out.push({
      title: `Start with ${most.name}`,
      text: `You got ${fmtMarks(most.marks)} of ${most.of} marks, so the most marks to gain are here.${weak.length ? ` Begin with ${weak.slice(0, 3).map((t) => t.topic).join(", ")}.` : ""}`,
    });
  }

  // One section for the whole paper (most health papers): the topic with the most marks to gain.
  if (sections.length === 1) {
    const gain = (t: TopicStat) => t.of - t.right;
    const [first, ...rest] = stats.filter((t) => t.of >= MIN_TOPIC && gain(t) > 0).sort((a, b) => gain(b) - gain(a) || share(a) - share(b));
    if (first)
      out.push({
        title: `Start with ${first.topic}`,
        text: `You got ${first.right} of ${first.of} right, so the most marks to gain are here.${rest.length ? ` Then ${rest.slice(0, 2).map((t) => t.topic).join(" and ")}.` : ""}`,
      });
  }

  // Wrong answers: what they cost, and whether guessing pays under this marking.
  const lost = s.wrong * paper.negative;
  const acc = s.correct / attempted;
  if (s.wrong >= 5)
    out.push({
      title: acc < 0.6 ? "Wrong answers are costing you" : "Marks lost to wrong answers",
      text: `${plural(s.wrong, "wrong answer")} took away ${fmtMarks(lost)} marks. ${Math.round(acc * 100)}% of your answers were right.${acc < 0.6 ? " Go through them below: the ones you were sure about show what to revise first." : ""}`,
    });

  // Blanks: a pure guess is worth this much; ruling out one option is always better.
  const guess = paper.marksPerCorrect / 4 - (3 / 4) * paper.negative;
  const guessOne = paper.marksPerCorrect / 3 - (2 / 3) * paper.negative;
  if (s.skipped >= 5)
    out.push({
      title: `${s.skipped} questions left blank`,
      text: timeUp
        ? "Time ran out. Do your fastest section first, and move on when a question takes more than a minute."
        : guessOne > 0
          ? `With −${paper.negative} for a wrong answer, ${guess > 0 ? "a question is worth answering as soon as you can rule out one option" : "leave blind guesses, but answer when you can rule out one option"}.`
          : "Keep leaving the ones you can't narrow down.",
    });

  const limit = paper.durationMin * 60_000;
  if (!timeUp && tookMs < limit * 0.6 && s.wrong >= 10)
    out.push({ title: "You had time to spare", text: `You finished with about ${Math.round((limit - tookMs) / 60_000)} minutes left. Use them to check the answers you weren't sure of.` });

  // Nearest open-merit cut-off.
  const om = lists.map((l) => ({ label: l.label, cut: l.rows.find((r) => r.category === "OM")?.cutoff })).filter((x): x is { label: string; cut: number } => x.cut !== undefined);
  if (om.length) {
    const above = om.filter((x) => s.total >= x.cut);
    const next = om.filter((x) => s.total < x.cut).sort((a, b) => a.cut - b.cut)[0];
    if (next)
      out.push({
        title: `${fmtMarks(next.cut - s.total)} marks from the ${paper.year} open merit cut-off`,
        text: `${next.label} closed at ${fmtMarks(next.cut)}. That is about ${plural(Math.ceil((next.cut - s.total) / paper.marksPerCorrect), "more right answer")}.`,
      });
    else if (above.length) out.push({ title: `Above the ${paper.year} open merit cut-off`, text: `You cleared ${om.length > 1 ? "every list" : above[0].label}. Keep your accuracy and work on speed.` });
  }
  return out.slice(0, 5);
}

// Past attempts on this phone, so a second try can show progress.
export type PastAttempt = { at: number; total: number; max: number };
const historyKey = (slug: string) => `practice:history:${slug}`;
export function readHistory(slug: string): PastAttempt[] {
  try {
    const v = JSON.parse(localStorage.getItem(historyKey(slug)) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
export function addToHistory(slug: string, a: PastAttempt) {
  try {
    const all = readHistory(slug).filter((x) => x.at !== a.at);
    localStorage.setItem(historyKey(slug), JSON.stringify([...all, a].slice(-10)));
  } catch {
    /* storage blocked */
  }
}

export const inTopic = (q: Question, topic: string | null) => !topic || q.topic === topic;
