// The exams the site covers right now. Anything not listed here is hidden
// everywhere (lists, pages, search, updates), even if it exists in the database.
//
// An exam does not need a row in the database: without one it simply has no
// syllabus / papers / cut-offs tabs.
//
// Only facts we have confirmed are shown. Text fields from the database seed
// (pay scale, eligibility, description) are not displayed.
// Order here is the order on the site.

export interface LiveExam {
  title: string;
  board: "JKSSB" | "JKPSC";
  /** Confirmed number of posts. Leave out if not confirmed. */
  posts?: number;
  /** Where things stand, in a few words. Update when a stage moves. With `apply` set, leave the form dates out: show it with examStatus(). */
  status: string;
  /** One application form: first and last day (ISO). The status line then says "Apply ...", "Applications open" or "Applications closed" by itself. */
  apply?: { from: string; until: string };
  /** True when the advertisement is out but no exam date has been announced. */
  awaited?: boolean;
  /** A hub page that groups other exams (shown as rows on its page). */
  parts?: string[];
  /** Keep the page but leave it out of exam lists (e.g. a hub whose parts are listed). */
  unlisted?: boolean;
  /** The next recruitment for the same post, shown on this exam's page and its closed predictor. */
  next?: string;
  /** Search title in the words people use, for pages without exam facts (e.g. a hub). */
  seoTitle?: string;
}

export const liveExams: Record<string, LiveExam> = {
  "finance-accounts-assistant": {
    title: "Finance Accounts Assistant",
    board: "JKSSB",
    posts: 600,
    status: "Objections closed · final answer key awaited",
  },
  "sub-inspector": {
    title: "JK Police Sub-Inspector",
    board: "JKSSB",
    posts: 669,
    status: "Objections closed · final answer key awaited",
    next: "jkp-si-2027",
  },
  "jkp-si-2027": {
    title: "JK Police SI: new recruitment",
    board: "JKSSB",
    posts: 274,
    status: "exam August–September 2027",
    apply: { from: "2027-01-22", until: "2027-02-20" },
    awaited: true,
  },
  "jkp-constable-2027": {
    title: "JK Police Constable: new recruitment",
    board: "JKSSB",
    posts: 2644,
    status: "Forms: Telecom 30 Jan to 28 Feb, Executive 8 Feb to 9 Mar, Armed & SDRF 15 Feb to 16 Mar · exam August–September 2027",
    awaited: true,
  },
  "sub-inspector-telecom": {
    title: "JK Police Sub-Inspector (Telecommunication)",
    board: "JKSSB",
    posts: 104,
    status: "Provisional answer key out · final key awaited · rank predictor open",
    next: "jkp-si-2027",
  },
  "constable-executive": {
    title: "JK Police Constable (Executive)",
    board: "JKSSB",
    posts: 1815,
    status: "Objections closed · final answer key awaited",
    next: "jkp-constable-2027",
  },
  "constable-armed-irp-sdrf": {
    title: "JK Police Constable (Armed/IRP & SDRF)",
    board: "JKSSB",
    posts: 487,
    status: "Objections closed · final answer key awaited · rank predictor open",
    next: "jkp-constable-2027",
  },
  "constable-telecom-photographer": {
    title: "JK Police Constable (Telecom & Photographer)",
    board: "JKSSB",
    posts: 182,
    status: "Both exams postponed · new dates awaited",
    awaited: true,
    next: "jkp-constable-2027",
  },
  "police-constable": {
    title: "JK Police Constable",
    board: "JKSSB",
    posts: 2484,
    status: "Executive and Armed exams held · Telecom and Photographer postponed",
    next: "jkp-constable-2027",
    parts: ["constable-executive", "constable-armed-irp-sdrf", "constable-telecom-photographer"],
    unlisted: true,
    seoTitle: "JKP Constable Exam Date 2026: Telecom & Photographer Postponed, Previous Cut-off",
  },
  "class-iv-mts": {
    title: "Class-IV (MTS) & Sanitation Worker",
    board: "JKSSB",
    posts: 2863,
    status: "Applications closed 4 Dec · JKSSB calendar: exam May–June 2027",
    awaited: true,
  },
  "junior-assistant": {
    title: "Junior Assistant",
    board: "JKSSB",
    posts: 409,
    status: "exam November–December 2027",
    apply: { from: "2027-01-05", until: "2027-02-03" },
    awaited: true,
  },
  "advt-08-2026": {
    title: "Junior Pharmacist, Staff Nurse, Lab Assistant & more",
    board: "JKSSB",
    posts: 518,
    status: "Advt 08 of 2026 · nine posts on 1 to 13 February 2027 · Junior Pharmacist Feb–March, others May–June",
    awaited: true,
    parts: ["junior-pharmacist", "mphw", "junior-staff-nurse", "junior-lab-technician", "junior-laboratory-assistant", "junior-ophthalmic-technician", "health-educator", "sanitary-inspector", "junior-theatre-technician"],
  },
  "advt-01-2026": {
    title: "Staff Nurse, Nursing Aid, Technician & more (SKIMS)",
    board: "JKSSB",
    posts: 239,
    status: "Advt 01 of 2026 · official syllabus out · exams on 1 to 8 February 2027",
    awaited: true,
    parts: ["staff-nurse-grade-2", "nursing-aid"],
  },
  "warder": {
    title: "Warder (Prisons)",
    board: "JKSSB",
    posts: 288,
    status: "Matric to 10+2 only, not graduates · exam February–March 2027",
    apply: { from: "2026-12-24", until: "2027-01-22" },
    awaited: true,
  },
  "junior-stenographer": {
    title: "Junior Stenographer",
    board: "JKSSB",
    posts: 19,
    status: "Written exam on 12 February 2027 · official syllabus and 2024 paper",
  },
  "junior-pharmacist": {
    title: "Junior Pharmacist",
    board: "JKSSB",
    posts: 211,
    status: "Exam February–March 2027 · syllabus and mock test",
    awaited: true,
    unlisted: true,
  },
  "mphw": {
    title: "Multi-Purpose Health Worker (FMPHW, MMPHW)",
    board: "JKSSB",
    posts: 65,
    status: "Exam on 2 February 2027 · official syllabus and 2026 paper",
    unlisted: true,
  },
  "junior-staff-nurse": {
    title: "Junior Staff Nurse",
    board: "JKSSB",
    posts: 48,
    status: "Exam on 9 February 2027 · official syllabus and 2026 paper",
    unlisted: true,
  },
  "junior-lab-technician": {
    title: "Junior Lab Technician",
    board: "JKSSB",
    posts: 40,
    status: "Exam on 10 February 2027 · official syllabus",
    unlisted: true,
  },
  "junior-laboratory-assistant": {
    title: "Junior Laboratory Assistant",
    board: "JKSSB",
    posts: 48,
    status: "Exam on 13 February 2027 · official syllabus",
    unlisted: true,
  },
  "junior-ophthalmic-technician": {
    title: "Junior Ophthalmic Technician",
    board: "JKSSB",
    posts: 17,
    status: "Exam on 1 February 2027 · official syllabus and 2026 paper",
    unlisted: true,
  },
  "health-educator": {
    title: "Health Educator",
    board: "JKSSB",
    posts: 15,
    status: "Exam on 4 February 2027 · official syllabus and 2026 paper",
    unlisted: true,
  },
  "sanitary-inspector": {
    title: "Sanitary Inspector",
    board: "JKSSB",
    posts: 14,
    status: "Exam on 10 February 2027 · official syllabus and 2026 paper",
    unlisted: true,
  },
  "junior-theatre-technician": {
    title: "Junior Theatre Technician",
    board: "JKSSB",
    posts: 10,
    status: "Exam on 2 February 2027 · official syllabus and 2026 paper",
    unlisted: true,
  },
  "staff-nurse-grade-2": {
    title: "Staff Nurse Grade-II",
    board: "JKSSB",
    posts: 20,
    status: "Exam on 8 February 2027 · official syllabus and 2026 paper",
    unlisted: true,
  },
  "nursing-aid": {
    title: "Nursing Aid Grade-III",
    board: "JKSSB",
    posts: 59,
    status: "Exam on 5 February 2027 · official syllabus and 2026 paper",
    unlisted: true,
  },
  "junior-engineer-civil": {
    title: "Junior Engineer (Civil)",
    board: "JKSSB",
    posts: 458,
    status: "exam May–June 2027",
    apply: { from: "2026-11-30", until: "2027-01-08" },
    awaited: true,
  },
  "junior-engineer-mechanical": {
    title: "Junior Engineer (Mechanical)",
    board: "JKSSB",
    posts: 127,
    status: "exam May–June 2027",
    apply: { from: "2026-11-23", until: "2027-01-01" },
    awaited: true,
  },
};

const shortDay = (iso: string, year = false) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", ...(year ? { year: "numeric" } : {}), timeZone: "Asia/Kolkata" });

/** The status line to show today. The form part moves on by itself, so it can't be wrong the day after the last date. */
export function examStatus(exam: LiveExam | undefined, today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date())) {
  if (!exam?.apply) return exam?.status;
  const { from, until } = exam.apply;
  const form = today < from ? `Apply ${shortDay(from)} to ${shortDay(until, true)}` : today <= until ? `Applications open · last date ${shortDay(until)}` : `Applications closed ${shortDay(until)}`;
  return `${form} · ${exam.status}`;
}

export const liveExamSlugs = Object.keys(liveExams);

export function isLiveExam(slug: string | null | undefined) {
  return !!slug && slug in liveExams;
}
