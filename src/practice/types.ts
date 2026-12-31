// Types and small helpers shared by the server pages and the client test.
// No paper data here, so the test bundle carries only the paper it shows.

export type Question = {
  n: number;
  section: string;
  /** What the question tests, e.g. "Percentage". Feeds the report after a test. */
  topic?: string;
  /** Text as printed. `[u]word[/u]` marks words underlined in the paper. */
  text: string;
  options: string[];
  /** Official answer (final key): option index, several accepted indexes, or null if JKSSB dropped it. */
  answer: number | number[] | null;
  note?: string;
  /** JKSSB's keyed option, kept for the record when its key is plainly wrong and `answer` holds the correct one. Not shown. */
  officialKey?: number;
  /** Picture the question depends on (public path). */
  figure?: string;
  /** When the options are pictures (public paths, A–D). */
  optionFigures?: string[];
  figureNote?: string;
  /** Mock tests: the paper the question comes from, e.g. "JKP Constable 2024, question 5". */
  source?: string;
};

export const accepted = (q: Question): number[] => (q.answer === null ? [] : Array.isArray(q.answer) ? q.answer : [q.answer]);
export const isDropped = (q: Question) => q.answer === null;

export type CutoffSource = {
  /** Exam facts slug whose pastCutoffs to compare against. */
  examSlug: string;
  /** Label prefix shown to users, e.g. "Executive". */
  name: string;
  /** Only these tables (by label); all of them when left out. */
  tables?: string[];
};

export type Paper = {
  slug: string;
  /** Name people search for, e.g. "JKP Constable". */
  searchName: string;
  title: string;
  post: string;
  year: number;
  heldOn: string;
  series: string;
  durationMin: number;
  marksPerCorrect: number;
  negative: number;
  sections: [string, number][];
  questionPdf: string;
  answerKeys: { label: string; url: string }[];
  /** Exam pages this paper prepares for (exam facts slugs). */
  forExams: string[];
  /** Heading in the practice list when no exam on the site matches, e.g. "Forest department". */
  group?: string;
  /** New recruitments for the same post that have no exam page yet: rows to our updates. */
  openings?: { title: string; sub: string; href: string }[];
  /** One plain line about the paper itself, e.g. pages missing from JKSSB's scan. */
  note?: string;
  /** A test put together from questions of other official papers (scripts/practice-mocks.mjs), not a paper itself. */
  mock?: boolean;
  /** A mock test of new questions written by us, on a published syllabus. Words for its page. */
  written?: {
    /** What the questions follow, e.g. "JKSSB's JK Police Constable syllabus". */
    syllabus: string;
    /** For "Which exam is this useful for?". */
    why: string;
    keywords: string[];
  };
  cutoffs: CutoffSource[];
  questions: Question[];
};

/** "JKSSB MTS 2025", or a mock test's own name. */
export const paperName = (p: Pick<Paper, "searchName" | "year" | "mock">) => (p.mock ? p.searchName : `${p.searchName} ${p.year}`);
/** "JKSSB MTS 2025 paper", for lists. */
export const paperLabel = (p: Pick<Paper, "searchName" | "year" | "mock">) => (p.mock ? p.searchName : `${paperName(p)} paper`);

export const LETTERS = ["A", "B", "C", "D"];

/** 120 -> "2 hours", 113 -> "1 hr 53 min". */
export const fmtDuration = (min: number) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (!m) return `${h} hour${h === 1 ? "" : "s"}`;
  return h ? `${h} hr ${m} min` : `${m} min`;
};
