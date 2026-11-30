// Rank predictor configuration. One entry per exam.
// Operator sessions update these values and commit; no database change needed.
import type { CategorySeats, RankModel } from "@/lib/rank";

export interface RankExamConfig {
  /** URL slug: /tools/<toolSlug> */
  toolSlug: string;
  /** Key stored with every submission */
  examKey: string;
  examSlug: string; // links to /exams/<examSlug>
  name: string; // short display name
  fullName: string;
  /** Name in the words people search, used in page titles (e.g. "JKSSB SI", "JKP Constable (Executive)"). */
  searchName?: string;
  board: "JKSSB" | "JKPSC";
  examDate: string; // ISO date
  totalQuestions: number;
  marksPerCorrect: number;
  negativePerWrong: number;
  posts: number;
  /** Candidates registered (from official / press figures). */
  registered: number;
  /** Best estimate of candidates who actually sat the paper. */
  appeared: number;
  categories: string[];
  /** Open-merit seats, filled by overall rank whatever the category. */
  openSeats: number;
  /** Reserved seats per category, with a rough share of candidates in each. */
  reserved: Record<string, CategorySeats>;
  /**
   * The starting assumptions for rank estimates. Tune as better information
   * arrives; once the official result is out, set anchorScore to the real
   * cut-off and uncertainty to ~1 so predictions lock on to it.
   */
  model: RankModel;
  /** Scores above this are kept off the public leaderboard (obvious fakes). */
  leaderboardMaxScore: number;
  answerKeyReleased: boolean;
  /** Link to the official answer key, shown on the tool once it is out. */
  answerKeyUrl?: string;
  /** Pattern confirmed against the official notification */
  patternVerified: boolean;
  /**
   * False before the exam: the tool page is a score calculator only and nothing
   * is saved. Flip to true on exam evening, after tuning `model` and `appeared`.
   */
  isOpen: boolean;
  /** Shown while closed, e.g. "29 Nov, after the exam". */
  opensOn?: string;
  /**
   * Set when the tool has run its course (ISO date). The page then shows the frozen
   * results from src/content/rank-snapshots instead of the calculator; isOpen must be false.
   */
  closedOn?: string;
}

// J&K vertical reservation categories, as in Annexure-A of the FAA notification.
const JK_CATEGORIES = ["OM", "SC", "ST-1", "ST-2", "OBC", "ALC/IB", "RBA", "EWS"];

export const rankExams: RankExamConfig[] = [
  {
    toolSlug: "jkssb-faa-rank-predictor",
    examKey: "jkssb-faa-2026",
    examSlug: "finance-accounts-assistant",
    name: "FAA",
    fullName: "JKSSB Finance Accounts Assistant",
    board: "JKSSB",
    examDate: "2026-11-15",
    totalQuestions: 120,
    marksPerCorrect: 1,
    negativePerWrong: 0.25,
    posts: 600,
    registered: 161961,
    appeared: 150000, // no official attendance figure yet
    categories: JK_CATEGORIES,
    // Advertisement No. 10 of 2025, Annexure-A: 240 + 48 + 60 + 60 + 48 + 24 + 60 + 60 = 600.
    openSeats: 240,
    // `share` is our rough guess of each category's share of candidates (JKSSB
    // doesn't publish it). It is refined by the category mix of shared scores.
    // `gap` is how many marks lower the category tends to score on average,
    // judged from how far past JKSSB category cut-offs sit below open merit.
    // Both are estimates: replace them when real figures are available.
    // Last tuned 15 Nov 2026 from 469 saved scores (category mix and medians).
    reserved: {
      SC: { posts: 48, share: 0.07, gap: 9 },
      "ST-1": { posts: 60, share: 0.08, gap: 8 },
      "ST-2": { posts: 60, share: 0.07, gap: 4 },
      OBC: { posts: 48, share: 0.07, gap: 1 },
      "ALC/IB": { posts: 24, share: 0.04, gap: 6 },
      RBA: { posts: 60, share: 0.16, gap: 1 },
      EWS: { posts: 60, share: 0.08, gap: 4 },
    },
    model: {
      // Coaching estimates put the open-merit cut-off at 84–89, i.e. the score
      // of the candidate at overall rank 240 (the last open-merit seat).
      anchorScore: 86.5,
      anchorRank: 240,
      spread: 16.5,
      uncertainty: 5,
      // Until the answer key is out, people sharing scores are mostly strong
      // candidates from prep groups: the first 35 scores had a median near 86,
      // about where the cut-off is expected. So assume sharers sit far above
      // the average candidate and let them move the estimate only a little.
      // Revisit both once the answer key is out and the mix broadens.
      // 15 Nov evening: provisional key is out, so scores are now checked
      // against it and a wider mix will come in. Relaxed one step from
      // 2.75 / 0.7; relax further as the number of saved scores grows.
      selectionTilt: 2.25,
      sampleDoubt: 0.6,
      // With 100+ saved scores the cut-off is read from the top of the list.
      // 469 scores in, 60 of them at 90 or above: far too many for a cut-off
      // in the mid 80s unless we had reached a third of all top candidates.
      // Assuming top candidates are about 40x over-represented here puts the
      // open-merit cut-off in the low 90s. Lower this if results come in softer.
      topBoost: 40,
      // 115+ entries so far are 120/0-style fakes.
      ignoreScoresFrom: 115,
    },
    leaderboardMaxScore: 112,
    answerKeyReleased: true,
    answerKeyUrl: "/notices/jkssb-faa-provisional-answer-key-2026.pdf",
    patternVerified: false,
    // Closed 21 Nov 2026 after new scores dropped to a handful a day (900 in all).
    isOpen: false,
    closedOn: "2026-11-21",
  },
  {
    toolSlug: "jk-police-sub-inspector-rank-predictor",
    examKey: "jkp-si-2026",
    examSlug: "sub-inspector",
    name: "Sub-Inspector",
    fullName: "JK Police Sub-Inspector",
    searchName: "JKSSB SI",
    board: "JKSSB",
    examDate: "2026-11-29",
    // Syllabus notice (26.12.2024): 100 questions x 2 marks, 0.5 off per wrong answer.
    totalQuestions: 100,
    marksPerCorrect: 2,
    negativePerWrong: 0.5,
    posts: 669,
    // PLACEHOLDER until exam day: no official applicant or attendance figure yet.
    registered: 0,
    appeared: 100000,
    categories: JK_CATEGORIES,
    // Advertisement 02 of 2024, Annexure-A, Item 07: 267 + 53 + 67 + 67 + 54 + 27 + 67 + 67 = 669.
    openSeats: 267,
    // Shares copied from FAA; gaps scaled to a 200-mark paper. Estimates to tune.
    reserved: {
      SC: { posts: 53, share: 0.07, gap: 15 },
      "ST-1": { posts: 67, share: 0.08, gap: 13 },
      "ST-2": { posts: 67, share: 0.07, gap: 7 },
      OBC: { posts: 54, share: 0.07, gap: 2 },
      "ALC/IB": { posts: 27, share: 0.04, gap: 10 },
      RBA: { posts: 67, share: 0.16, gap: 2 },
      EWS: { posts: 67, share: 0.08, gap: 7 },
    },
    // Opening model (29 Nov): no usable past SI cut-off (the 2021-22 exam was
    // cancelled). Anchor at 75% of 200, the level FAA's shared scores settled at
    // (OM 93/120 with similar competition per seat and the same 25% negative
    // marking). Shared scores take over from 100 entries.
    model: {
      anchorScore: 150,
      anchorRank: 267,
      spread: 28,
      uncertainty: 15,
      selectionTilt: 2.25,
      sampleDoubt: 0.6,
      topBoost: 40,
      ignoreScoresFrom: 192,
    },
    leaderboardMaxScore: 190,
    // Provisional key released 29 Nov 2026 (PROV_ANSKEY_SI_29112026.pdf).
    answerKeyReleased: true,
    answerKeyUrl: "https://jkssb.nic.in/Pdf/PROV_ANSKEY_SI_29112026.pdf",
    patternVerified: true,
    isOpen: true,
    opensOn: "29 Nov, after the exam",
  },
  {
    toolSlug: "jkp-constable-executive-rank-predictor",
    examKey: "jkp-constable-executive-2026",
    examSlug: "constable-executive",
    name: "Constable (Executive)",
    fullName: "JK Police Constable (Executive)",
    searchName: "JKP Constable (Executive)",
    board: "JKSSB",
    examDate: "2026-12-13",
    // Advertisement 12 of 2025 and the syllabus notice: 100 questions x 1 mark, 0.25 off per wrong answer.
    totalQuestions: 100,
    marksPerCorrect: 1,
    negativePerWrong: 0.25,
    posts: 1815,
    // PLACEHOLDER until exam day: no official applicant or attendance figure yet.
    registered: 0,
    appeared: 150000,
    categories: JK_CATEGORIES,
    // Advertisement 12 of 2025, both divisions together: 728 + 145 + 181 + 181 + 147 + 72 + 181 + 180 = 1815.
    // Merit lists are division-wise (Jammu / Kashmir): decide how to handle that before opening.
    openSeats: 728,
    reserved: {
      SC: { posts: 145, share: 0.07, gap: 8 },
      "ST-1": { posts: 181, share: 0.08, gap: 7 },
      "ST-2": { posts: 181, share: 0.07, gap: 4 },
      OBC: { posts: 147, share: 0.07, gap: 1 },
      "ALC/IB": { posts: 72, share: 0.04, gap: 5 },
      RBA: { posts: 181, share: 0.16, gap: 1 },
      EWS: { posts: 180, share: 0.08, gap: 4 },
    },
    // PLACEHOLDER model, set properly on exam day. Reference: 2024 final list OM
    // cut-off 65.25 (Jammu) and 70.25 (Kashmir) out of 100.
    model: {
      anchorScore: 68,
      anchorRank: 728,
      spread: 14,
      uncertainty: 6,
      selectionTilt: 2.25,
      sampleDoubt: 0.6,
      topBoost: 40,
      ignoreScoresFrom: 97,
    },
    leaderboardMaxScore: 95,
    answerKeyReleased: false,
    patternVerified: true,
    isOpen: false,
    opensOn: "13 Dec, after the exam",
  },
  {
    toolSlug: "jkp-constable-armed-irp-sdrf-rank-predictor",
    examKey: "jkp-constable-armed-2026",
    examSlug: "constable-armed-irp-sdrf",
    name: "Constable (Armed/IRP & SDRF)",
    fullName: "JK Police Constable (Armed/IRP & SDRF)",
    searchName: "JKP Constable Armed/IRP & SDRF",
    board: "JKSSB",
    examDate: "2026-12-20",
    totalQuestions: 100,
    marksPerCorrect: 1,
    negativePerWrong: 0.25,
    posts: 487,
    // PLACEHOLDER until exam day.
    registered: 0,
    appeared: 100000,
    categories: JK_CATEGORIES,
    // Advertisement 14 of 2025, Armed/IRP and SDRF together: 196 + 39 + 49 + 49 + 38 + 20 + 48 + 48 = 487.
    // Armed/IRP and SDRF have separate merit lists: decide how to handle that before opening.
    openSeats: 196,
    reserved: {
      SC: { posts: 39, share: 0.07, gap: 8 },
      "ST-1": { posts: 49, share: 0.08, gap: 7 },
      "ST-2": { posts: 49, share: 0.07, gap: 4 },
      OBC: { posts: 38, share: 0.07, gap: 1 },
      "ALC/IB": { posts: 20, share: 0.04, gap: 5 },
      RBA: { posts: 48, share: 0.16, gap: 1 },
      EWS: { posts: 48, share: 0.08, gap: 4 },
    },
    // PLACEHOLDER model. Reference: 2024 OM cut-off 62.75 (Armed/IRP) and 71
    // (SDRF), with far more posts then (1,689 + 100 against 421 + 66 now).
    model: {
      anchorScore: 68,
      anchorRank: 196,
      spread: 14,
      uncertainty: 7,
      selectionTilt: 2.25,
      sampleDoubt: 0.6,
      topBoost: 40,
      ignoreScoresFrom: 97,
    },
    leaderboardMaxScore: 95,
    answerKeyReleased: false,
    patternVerified: true,
    isOpen: false,
    opensOn: "20 Dec, after the exam",
  },
];

export function getRankExam(toolSlug: string) {
  return rankExams.find((e) => e.toolSlug === toolSlug) ?? null;
}

export function getRankExamByKey(examKey: string) {
  return rankExams.find((e) => e.examKey === examKey) ?? null;
}

export function getRankExamForExamSlug(examSlug: string) {
  return rankExams.find((e) => e.examSlug === examSlug && e.isOpen) ?? null;
}

/** Any tool for the exam, open or not yet open (score calculator only). */
export function getToolForExamSlug(examSlug: string) {
  return rankExams.find((e) => e.examSlug === examSlug) ?? null;
}
