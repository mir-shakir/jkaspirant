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
  /** Our open-merit range before the exam, shown on the locked expected cut-off page. Remove when the predictor opens. */
  early?: { low: number; high: number; why: string; byCategory?: Record<string, [number, number]>; basis?: string };
  /** Set while JKSSB has given only months, e.g. "August–September 2027"; examDate is then the first day of that window. Remove it when the date comes. */
  examWhen?: string;
  /** JKSSB postponed the exam and gave no new date: examDate is then the old one, kept only for the year. Remove when the new date comes. */
  postponed?: boolean;
  /**
   * Set when the tool has run its course (ISO date). The page then shows the frozen
   * results from src/content/rank-snapshots instead of the calculator; isOpen must be false.
   */
  closedOn?: string;
  /**
   * Set when an exam has more than one merit list (e.g. "Jammu" / "Kashmir"):
   * each list is its own entry with its own examKey, sharing the examSlug.
   */
  list?: string;
}

// J&K vertical reservation categories, as in Annexure-A of the FAA notification.
const JK_CATEGORIES = ["OM", "SC", "ST-1", "ST-2", "OBC", "ALC/IB", "RBA", "EWS"];

/** JK Police Constable 2026 lists: same paper and marking, one entry per merit list. */
function constable(c: Pick<RankExamConfig, "toolSlug" | "examKey" | "examSlug" | "list" | "name" | "fullName" | "searchName" | "examDate" | "opensOn" | "postponed" | "posts" | "openSeats" | "reserved" | "appeared" | "early"> & { anchorScore: number; uncertainty?: number; isOpen?: boolean; answerKeyReleased?: boolean; answerKeyUrl?: string; closedOn?: string }): RankExamConfig {
  const { anchorScore, uncertainty, isOpen, answerKeyReleased, answerKeyUrl, ...rest } = c;
  return {
    ...rest,
    board: "JKSSB",
    // Advertisements 12 and 14 of 2025 and the syllabus notice: 100 questions x 1 mark, 0.25 off per wrong answer.
    totalQuestions: 100,
    marksPerCorrect: 1,
    negativePerWrong: 0.25,
    registered: 0,
    categories: JK_CATEGORIES,
    model: { anchorScore, anchorRank: c.openSeats, spread: 14, uncertainty: uncertainty ?? 6, selectionTilt: 2.25, sampleDoubt: 0.6, topBoost: 40, ignoreScoresFrom: 97 },
    leaderboardMaxScore: 95,
    // Set both on each list of the exam when JKSSB publishes its provisional key.
    answerKeyReleased: answerKeyReleased ?? false,
    ...(answerKeyUrl ? { answerKeyUrl } : {}),
    patternVerified: true,
    isOpen: isOpen ?? false,
  };
}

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
    // Closed 6 Dec 2026 after new scores dropped to about 20 a day (692 in all).
    isOpen: false,
    opensOn: "29 Nov, after the exam",
    closedOn: "2026-12-06",
  },
  {
    toolSlug: "jk-police-si-telecom-rank-predictor",
    examKey: "jkp-si-telecom-2026",
    examSlug: "sub-inspector-telecom",
    name: "SI (Telecommunication)",
    fullName: "JK Police Sub-Inspector (Telecommunication)",
    searchName: "JKP SI Telecom",
    board: "JKSSB",
    examDate: "2026-12-23",
    // Advertisement 11 of 2025 and the syllabus notice (10.04.2026): 100 questions x 2 marks, 0.5 off per wrong answer.
    totalQuestions: 100,
    marksPerCorrect: 2,
    negativePerWrong: 0.5,
    posts: 104,
    registered: 0,
    // OUR ESTIMATE: JKSSB has published no applicant or attendance figure for this
    // post. Only engineering graduates (CSE, ECE, IT, EEE and similar) up to 28 can
    // apply, so far fewer than the ~97,000 who sat the general SI paper. Closest known
    // turnout: 15,346 across the JE (Civil) and law posts exam of March 2022.
    appeared: 10000,
    categories: JK_CATEGORIES,
    // Addendum of 31.12.2025, Item 272: 42 + 9 + 11 + 10 + 8 + 4 + 10 + 10 = 104.
    openSeats: 42,
    // Shares and gaps copied from the Sub-Inspector entry. Estimates to tune.
    reserved: {
      SC: { posts: 9, share: 0.07, gap: 15 },
      "ST-1": { posts: 11, share: 0.08, gap: 13 },
      "ST-2": { posts: 10, share: 0.07, gap: 7 },
      OBC: { posts: 8, share: 0.07, gap: 2 },
      "ALC/IB": { posts: 4, share: 0.04, gap: 10 },
      RBA: { posts: 10, share: 0.16, gap: 2 },
      EWS: { posts: 10, share: 0.08, gap: 7 },
    },
    // Opening model (23 Dec): no past cut-off for this post. The general SI predictor
    // settled at 142/200 for open merit. 140 of the 200 marks here are engineering
    // topics, and Constable (Telecom) 2024 closed at 60.75/100 against 65-70 for
    // Executive, about 10% lower: 142 x 0.9 = 128. Raised to 132 because only 42 open
    // seats are on offer and every candidate is an engineer. Wide uncertainty; shared
    // scores take over from 100 entries.
    model: {
      anchorScore: 132,
      anchorRank: 42,
      spread: 28,
      uncertainty: 18,
      selectionTilt: 2.25,
      sampleDoubt: 0.6,
      topBoost: 40,
      ignoreScoresFrom: 190,
    },
    leaderboardMaxScore: 185,
    // Provisional key released 23 Dec 2026 (Provisional_Answer_key_23122026.pdf).
    answerKeyReleased: true,
    answerKeyUrl: "https://jkssb.nic.in/Pdf/Provisional_Answer_key_23122026.pdf",
    patternVerified: true,
    isOpen: true,
    opensOn: "23 Dec, after the exam",
  },
  // JK Police Constable 2026. Each merit list gets its own predictor, because
  // candidates only compete inside their list: Executive is division-wise
  // (Jammu / Kashmir); Armed/IRP and SDRF are separate UT-wide lists.
  // Opening models (6 Dec 2026), calculated guesses to retune on exam evening:
  // anchors start from the 2024 final list's open-merit cut-offs, raised for
  // fewer posts this time. Category `gap`s were fitted so the model reproduces
  // the 2024 category cut-offs with the `share` guesses below (capped at 15;
  // the 2024 EWS lists went very low because seats went unfilled).
  constable({
    toolSlug: "jkp-constable-executive-jammu-rank-predictor",
    examKey: "jkp-constable-executive-2026-jammu",
    examSlug: "constable-executive",
    list: "Jammu",
    name: "Constable (Executive), Jammu division",
    fullName: "JK Police Constable (Executive), Jammu division",
    searchName: "JKP Constable (Executive) Jammu division",
    examDate: "2026-12-13",
    opensOn: "13 Dec, after the exam",
    // Advertisement 12 of 2025, Division Jammu: 375 + 75 + 93 + 93 + 75 + 37 + 93 + 93 = 934.
    posts: 934,
    openSeats: 375,
    reserved: {
      SC: { posts: 75, share: 0.12, gap: 9 },
      "ST-1": { posts: 93, share: 0.1, gap: 11 },
      "ST-2": { posts: 93, share: 0.05, gap: 0 },
      OBC: { posts: 75, share: 0.08, gap: 10 },
      "ALC/IB": { posts: 37, share: 0.08, gap: 0 },
      RBA: { posts: 93, share: 0.18, gap: 0 },
      EWS: { posts: 93, share: 0.06, gap: 15 },
    },
    // JKSSB press note 12 Dec: 1.6 lakh applied, 1.3 lakh admit cards downloaded (both divisions).
    // Assume ~1.15 lakh sat, split ~41/59 Jammu/Kashmir (no official split).
    appeared: 47000,
    // 2024 OM cut-off 65.25 (Jammu); fewer posts now (934).
    anchorScore: 67,
    isOpen: false,
    closedOn: "2026-12-20",
    answerKeyReleased: true,
    answerKeyUrl: "https://jkssb.nic.in/Pdf/PROV_ANSKEY_13122026.pdf",
  }),
  constable({
    toolSlug: "jkp-constable-executive-kashmir-rank-predictor",
    examKey: "jkp-constable-executive-2026-kashmir",
    examSlug: "constable-executive",
    list: "Kashmir",
    name: "Constable (Executive), Kashmir division",
    fullName: "JK Police Constable (Executive), Kashmir division",
    searchName: "JKP Constable (Executive) Kashmir division",
    examDate: "2026-12-13",
    opensOn: "13 Dec, after the exam",
    // Advertisement 12 of 2025, Division Kashmir: 353 + 70 + 88 + 88 + 72 + 35 + 88 + 87 = 881.
    posts: 881,
    openSeats: 353,
    reserved: {
      SC: { posts: 70, share: 0.01, gap: 6 },
      "ST-1": { posts: 88, share: 0.08, gap: 15 },
      "ST-2": { posts: 88, share: 0.05, gap: 11 },
      OBC: { posts: 72, share: 0.06, gap: 9 },
      "ALC/IB": { posts: 35, share: 0.03, gap: 11 },
      RBA: { posts: 88, share: 0.28, gap: 0 },
      EWS: { posts: 87, share: 0.04, gap: 15 },
    },
    appeared: 68000, // see the Jammu entry
    // 2024 OM cut-off 70.25 (Kashmir); fewer posts now (881).
    anchorScore: 72,
    isOpen: false,
    closedOn: "2026-12-20",
    answerKeyReleased: true,
    answerKeyUrl: "https://jkssb.nic.in/Pdf/PROV_ANSKEY_13122026.pdf",
  }),
  constable({
    toolSlug: "jkp-constable-armed-irp-rank-predictor",
    examKey: "jkp-constable-armed-irp-2026",
    examSlug: "constable-armed-irp-sdrf",
    list: "Armed/IRP",
    name: "Constable (Armed/IRP)",
    fullName: "JK Police Constable (Armed/IRP)",
    searchName: "JKP Constable Armed/IRP",
    examDate: "2026-12-20",
    opensOn: "20 Dec, after the exam",
    // Advertisement 14 of 2025, Armed/IRP: 169 + 34 + 42 + 42 + 33 + 17 + 42 + 42 = 421.
    posts: 421,
    openSeats: 169,
    reserved: {
      SC: { posts: 34, share: 0.07, gap: 8 },
      "ST-1": { posts: 42, share: 0.09, gap: 12 },
      "ST-2": { posts: 42, share: 0.05, gap: 6 },
      OBC: { posts: 33, share: 0.07, gap: 10 },
      "ALC/IB": { posts: 17, share: 0.05, gap: 6 },
      RBA: { posts: 42, share: 0.22, gap: 0 },
      EWS: { posts: 42, share: 0.05, gap: 15 },
    },
    appeared: 100000,
    // 2024 OM cut-off 62.75 with 1,689 posts; only 421 now, so expect it well higher.
    anchorScore: 70,
    uncertainty: 7,
    isOpen: true,
    answerKeyReleased: true,
    answerKeyUrl: "https://jkssb.nic.in/Pdf/PROV_ANSKEY_20122026.pdf",
  }),
  constable({
    toolSlug: "jkp-constable-sdrf-rank-predictor",
    examKey: "jkp-constable-sdrf-2026",
    examSlug: "constable-armed-irp-sdrf",
    list: "SDRF",
    name: "Constable (SDRF)",
    fullName: "JK Police Constable (SDRF)",
    searchName: "JKP Constable SDRF",
    examDate: "2026-12-20",
    opensOn: "20 Dec, after the exam",
    // Advertisement 14 of 2025, SDRF: 27 + 5 + 7 + 7 + 5 + 3 + 6 + 6 = 66.
    posts: 66,
    openSeats: 27,
    reserved: {
      SC: { posts: 5, share: 0.07, gap: 8 },
      "ST-1": { posts: 7, share: 0.09, gap: 12 },
      "ST-2": { posts: 7, share: 0.05, gap: 6 },
      OBC: { posts: 5, share: 0.07, gap: 10 },
      "ALC/IB": { posts: 3, share: 0.05, gap: 6 },
      RBA: { posts: 6, share: 0.22, gap: 0 },
      EWS: { posts: 6, share: 0.05, gap: 15 },
    },
    appeared: 100000,
    // 2024 OM cut-off 71 with 100 posts; 66 now.
    anchorScore: 73,
    uncertainty: 7,
    isOpen: true,
    answerKeyReleased: true,
    answerKeyUrl: "https://jkssb.nic.in/Pdf/PROV_ANSKEY_20122026.pdf",
  }),
  constable({
    toolSlug: "jkp-constable-telecom-rank-predictor",
    examKey: "jkp-constable-telecom-2026",
    examSlug: "constable-telecom-photographer",
    name: "Constable (Telecommunication)",
    fullName: "JK Police Constable (Telecommunication)",
    searchName: "JKP Constable Telecom",
    examDate: "2026-12-31",
    // Postponed on 29 Dec 2026 (notice JKSSB-COE0EXAM/UT/06/2026-03), new date awaited.
    postponed: true,
    opensOn: "after the exam, new date awaited",
    // Advertisement 15 of 2025, Telecommunication: 70 + 13 + 18 + 18 + 14 + 7 + 17 + 17 = 174.
    // Photographer (8 posts, 30 Dec) has no predictor: too few posts and no earlier final list.
    posts: 174,
    openSeats: 70,
    // LOCKED until the exam is over (new date first): update `appeared` if JKSSB gives a figure, then set isOpen.
    // Tuned 26 Dec 2026 from JKSSB's 2024 score sheet (Final_Result_Telecommunications_20012025.pdf)
    // and document verification list (DV_Notice_Telecommunication_04122025.pdf): this year's seats
    // filled from the 2024 candidates, after the women/SPO/VHG quotas, close at about OM 65, RBA 61,
    // ST-2 57.5, OBC 57, ALC/IB 53, SC 52, ST-1 51, EWS 50. `gap`s reproduce that; `share`s are guesses.
    reserved: {
      SC: { posts: 13, share: 0.07, gap: 8 },
      "ST-1": { posts: 18, share: 0.09, gap: 9 },
      "ST-2": { posts: 18, share: 0.05, gap: 0 },
      OBC: { posts: 14, share: 0.07, gap: 3 },
      "ALC/IB": { posts: 7, share: 0.05, gap: 8 },
      RBA: { posts: 17, share: 0.22, gap: 1 },
      EWS: { posts: 17, share: 0.05, gap: 8 },
    },
    // OUR GUESS. In 2024, 55,729 of 1,67,609 sat this paper, for 502 posts.
    appeared: 40000,
    anchorScore: 65,
    uncertainty: 6,
    early: { low: 61, high: 69, why: "Open merit closed at 60.75 in 2024, when there were 502 posts. With this year's 174 posts, it would have closed near 65." },
  }),
  {
    toolSlug: "jkp-si-2027-rank-predictor",
    examKey: "jkp-si-2027",
    examSlug: "jkp-si-2027",
    name: "Sub-Inspector (JKPSI)",
    fullName: "JK Police Sub-Inspector",
    searchName: "JKPSI",
    board: "JKSSB",
    examDate: "2027-08-01",
    examWhen: "August–September 2027",
    opensOn: "after the exam, August–September 2027",
    // The last SI paper (syllabus of 26.12.2024): 100 questions x 2 marks, 0.5 off. The new syllabus is not out: check it.
    totalQuestions: 100,
    marksPerCorrect: 2,
    negativePerWrong: 0.5,
    // Advertisement 14 of 2026, Item 343: 98 + 21 + 25 + 25 + 19 + 9 + 24 + 23 = 244. Item 344 (Telecom, 30 posts) has no predictor yet.
    posts: 244,
    registered: 0,
    // About as many as sat the SI paper of 29 Nov 2026 (our figure, not official).
    appeared: 97000,
    categories: JK_CATEGORIES,
    openSeats: 98,
    // `gap`s fitted so the model gives the early estimates below.
    reserved: {
      SC: { posts: 21, share: 0.07, gap: 13 },
      "ST-1": { posts: 25, share: 0.08, gap: 13 },
      "ST-2": { posts: 25, share: 0.07, gap: 5 },
      OBC: { posts: 19, share: 0.07, gap: 3 },
      "ALC/IB": { posts: 9, share: 0.04, gap: 8 },
      RBA: { posts: 24, share: 0.16, gap: 2 },
      EWS: { posts: 23, share: 0.08, gap: 10 },
    },
    // Worked out 27 Dec 2026 from the 692 scores shared after the SI paper of 29 Nov (rank-snapshots/jkp-si-2026.json),
    // with these seats in place of 669: two methods gave OM 150.5 and 153.5. Redo it when the real SI cut-off is out.
    model: { anchorScore: 152, anchorRank: 98, spread: 28, uncertainty: 15, selectionTilt: 2.25, sampleDoubt: 0.6, topBoost: 40, ignoreScoresFrom: 192 },
    leaderboardMaxScore: 190,
    answerKeyReleased: false,
    patternVerified: false,
    isOpen: false,
    early: {
      low: 145,
      high: 159,
      why: "Our estimate for the last SI exam is 142, with 267 open merit posts. This time there are 98, so the line should be higher.",
      basis: "Worked out from the 692 scores candidates shared after the SI paper of 29 November 2026, with this recruitment's posts. The result of that exam isn't out yet; we'll update these when it is.",
      byCategory: { OM: [145, 159], SC: [121, 135], "ST-1": [121, 135], "ST-2": [127, 141], OBC: [131, 145], "ALC/IB": [128, 142], RBA: [136, 150], EWS: [125, 139] },
    },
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

/** Every tool for the exam: one per merit list (Jammu / Kashmir, Armed/IRP / SDRF). */
export function getToolsForExamSlug(examSlug: string) {
  return rankExams.filter((e) => e.examSlug === examSlug);
}

/**
 * Where an exam with a rank tool stands, for titles and the "next step" button:
 * "before" (tool locked), "held" (tool open, no answer key), "key" (answer key out),
 * or null (no tool, or every list closed).
 */
export type ExamStage = "before" | "held" | "key";
export function examStage(examSlug: string): ExamStage | null {
  const tools = getToolsForExamSlug(examSlug).filter((t) => !t.closedOn);
  if (!tools.length) return null;
  if (!tools.some((t) => t.isOpen)) return "before";
  return tools.some((t) => t.answerKeyReleased) ? "key" : "held";
}

/** URL value for a merit list, e.g. "Jammu" → "jammu", "Armed/IRP" → "armed-irp". */
export const listParam = (list: string) => list.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/**
 * Where to send people for a tool. An exam with several merit lists has one page
 * (the expected cut-off page with a list chooser) from before the exam and for good:
 * once its lists close, the same URL shows the frozen results of every list. The
 * per-list /tools pages redirect there. Close the lists of an exam together; a list
 * closed on its own gets its /tools results page until the others close.
 */
export function toolHref(t: RankExamConfig) {
  const siblings = getToolsForExamSlug(t.examSlug).filter((x) => !!x.closedOn === !!t.closedOn);
  if (t.list && siblings.length > 1) return `/exams/${t.examSlug}/expected-cut-off?list=${listParam(t.list)}`;
  return `/tools/${t.toolSlug}`;
}

/**
 * The lists shown on an exam's expected cut-off page: the ones not closed, or all of
 * them once every list of a multi-list exam has closed. Empty when the exam has no such
 * page (a closed single-list predictor keeps its results at /tools/<toolSlug>).
 */
export function cutoffPageLists(examSlug: string) {
  const tools = getToolsForExamSlug(examSlug);
  const active = tools.filter((t) => !t.closedOn);
  return active.length ? active : tools.length > 1 ? tools : [];
}

/** Exams that have an expected cut-off page. */
export const cutoffPageExams = () => Array.from(new Set(rankExams.map((t) => t.examSlug))).filter((s) => cutoffPageLists(s).length > 0);

/**
 * Share image for an exam's pages: the rank predictor card once the exam is held
 * (or while it is locked, for the expected cut-off page), otherwise the exam card.
 * Neither shows a number. Pages of exams without facts use the site default.
 */
export function examOgImage(examSlug: string, hasFacts = true): string | undefined {
  const stage = examStage(examSlug);
  if (stage === "held" || stage === "key") return `/og/rank/${examSlug}`;
  return hasFacts ? `/og/exam/${examSlug}` : undefined;
}
