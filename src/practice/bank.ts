import { papers } from "./papers";
import { plannedDay } from "./quiz";
import { isDropped, paperName, type Question } from "./types";

// Every question of every official paper, by topic. Server-only: pages pass the
// client just the questions they show. Feeds the topic pages and the daily quiz.

export type BankQuestion = Question & { topic: string; paper: string; paperTitle: string };

/** General subjects, asked in almost every JKSSB exam. Technical topics stay with their own papers. */
export const SUBJECTS: { title: string; short: string; topics: string[]; daily: number }[] = [
  { title: "Mathematics", short: "Maths", daily: 0, topics: ["Percentage", "Average", "Ratio and Proportion", "LCM and HCF", "Mensuration and Geometry", "Algebra and Equations", "Problems on Ages", "Time and Work", "Time, Speed and Distance", "Probability", "Arithmetic and Word Problems", "Ratio and Average", "Profit, Loss and Discount", "Number System and Simplification"] },
  { title: "Reasoning", short: "Reasoning", daily: 0, topics: ["Analogy and Classification", "Number and Letter Series", "Coding-decoding", "Direction Sense", "Blood Relations", "Blood Relations and Direction Sense", "Logical and Analytical Reasoning", "Non-verbal Reasoning", "Mathematical Operations and Venn Diagrams", "Seating Arrangement and Puzzles"] },
  { title: "English", short: "English", daily: 3, topics: ["Sentence Correction and Grammar", "Synonyms and Antonyms", "Spelling and Vocabulary", "Idioms, Phrases and One-word Substitution", "Articles and Determiners", "Prepositions and Conjunctions", "Tenses", "Active and Passive Voice", "Sentence Rearrangement", "Reading Comprehension"] },
  { title: "Jammu & Kashmir", short: "J&K", daily: 2, topics: ["History and Culture of J&K", "Geography and Economy of J&K", "Rivers of J&K", "J&K Polity and Reorganisation"] },
  { title: "General knowledge and science", short: "GK and science", daily: 4, topics: ["General Science", "Physics", "Chemistry", "Biology, Health and General Science", "Environment and Ecology", "Indian History", "Indian Geography", "Indian Polity and Constitution", "Indian Polity and Economy", "Static GK and Miscellaneous", "Indian Economy"] },
  { title: "Computers", short: "Computers", daily: 1, topics: ["Computer Fundamentals and Hardware", "Internet and Networking", "Office Software and Shortcuts", "Cyber Security and Software"] },
];

const all: BankQuestion[] = papers.filter((p) => !p.mock).flatMap((p) =>
  p.questions.filter((q) => q.topic && !isDropped(q)).map((q) => ({ ...q, topic: q.topic!, paper: p.slug, paperTitle: paperName(p) })),
);

export const topicSlug = (t: string) => t.toLowerCase().replace("j&k", "jk").replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** A topic gets a page of its own once it has this many questions. */
const MIN_PAGE = 8;
export interface Topic { slug: string; title: string; subject: string; questions: BankQuestion[] }
export const topics: Topic[] = SUBJECTS.flatMap((s) =>
  s.topics.map((t) => ({ slug: topicSlug(t), title: t, subject: s.title, questions: all.filter((q) => q.topic === t) })).filter((t) => t.questions.length >= MIN_PAGE),
);
export const getTopic = (slug: string) => topics.find((t) => t.slug === slug) ?? null;

/** Short, self-contained questions only: no passages, pictures or several right answers. */
const quizzable = (q: BankQuestion) => q.text.length <= 260 && !q.figure && !q.optionFigures && typeof q.answer === "number" && !/passage|refer|recent|latest|current(ly)? /i.test(q.text);

/** Fixed shuffle: the same list and seed always give the same order. */
function shuffled<T>(list: T[], seed: number): T[] {
  let s = seed;
  const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
  return list.map((x) => [rnd(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
}

const START = Date.UTC(2026, 11, 23);
/**
 * Papers added after the daily quiz began, oldest first. Their questions join the end of
 * each subject's list, so the days already played never change and nothing comes round early.
 * Add every new official paper's slug to the END of this list.
 */
const LATER = ["jkssb-junior-assistant-2026", "jkssb-staff-nurse-2026", "jkssb-junior-staff-nurse-2026", "jkssb-mphw-2026", "jkssb-technician-lab-2026", "jkssb-sanitary-inspector-2026", "jkssb-health-educator-2026", "jkssb-junior-ophthalmic-technician-2026", "jkssb-junior-theatre-technician-2026", "jkssb-paramedical-assistant-2026", "jkssb-junior-store-clerk-2026", "jkssb-junior-stenographer-2024", "jkssb-nursing-aid-2026"];
const LAUNCH_PAPERS = 15;
if (papers.filter((p) => !p.mock && !LATER.includes(p.slug)).length !== LAUNCH_PAPERS) throw new Error("New paper: add its slug to the end of LATER in src/practice/bank.ts, so the daily quiz keeps its order.");
const batches = [(q: BankQuestion) => !LATER.includes(q.paper), ...LATER.map((slug) => (q: BankQuestion) => q.paper === slug && !/planned|20[2-9]\d/.test(q.text))];
/** Topics that usually need pen and paper: fine in a test, not in a quiz people take on the move. Maths and reasoning have `daily: 0` for the same reason. */
const NEEDS_PAPER = new Set(["Number and Letter Series", "Coding-decoding", "Direction Sense", "Blood Relations", "Blood Relations and Direction Sense", "Logical and Analytical Reasoning", "Non-verbal Reasoning", "Mathematical Operations and Venn Diagrams", "Seating Arrangement and Puzzles", "Reading Comprehension", "Sentence Rearrangement"]);
const quick = (q: BankQuestion) => quizzable(q) && !/Q\.\s?No|order of the sentence|rearrange/i.test(q.text) && !NEEDS_PAPER.has(q.topic) && q.text.length + q.options.join("").length <= 200;
const pools = SUBJECTS.filter((s) => s.daily > 0).map((s, i) => ({ take: s.daily, list: batches.flatMap((inBatch) => shuffled(all.filter((q) => inBatch(q) && s.topics.includes(q.topic) && quick(q)), 1009 + i)) }));

/** The questions for a day without a plan (IST date). Each subject walks through its list, so nothing repeats until it runs out. */
function fromPapers(date: string): BankQuestion[] {
  const day = Math.max(0, Math.round((Date.parse(date) - START) / 86_400_000));
  return pools.flatMap(({ take, list }) => Array.from({ length: take }, (_, k) => list[(day * take + k) % list.length]));
}

export interface DailyQuiz {
  theme: string;
  line: string;
  questions: (Question & { paperTitle?: string })[];
}
/** The quiz for a day: the planned one, else quick questions from official papers. */
export function dailyQuiz(date: string): DailyQuiz {
  const plan = plannedDay(date);
  if (!plan) return { theme: "Quick mix", line: "Short questions from real JKSSB papers", questions: fromPapers(date) };
  return { theme: plan.theme, line: plan.line, questions: plan.questions.map(({ subject, ...q }, i) => ({ ...q, n: i + 1, section: subject })) };
}
export const dailyNumber = (date: string) => Math.max(0, Math.round((Date.parse(date) - START) / 86_400_000)) + 1;
export const bankSize = all.filter((q) => SUBJECTS.some((s) => s.topics.includes(q.topic))).length;
