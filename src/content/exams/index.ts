// Verified facts per exam, read from official JKSSB PDFs (advertisement, addenda,
// syllabus, schedule notices, past selection lists). Generated from the research
// set in the workspace (research/jkssb, tools/export_site.py); edit there and
// re-export rather than editing the JSON by hand.
//
// Rules: only facts stated in an official PDF. Every page links the PDFs it used.

import subInspector from "./data/sub-inspector.json";
import subInspectorTelecom from "./data/sub-inspector-telecom.json";
import constableExecutive from "./data/constable-executive.json";
import constableArmed from "./data/constable-armed-irp-sdrf.json";
import constableTelecom from "./data/constable-telecom-photographer.json";
import faa from "./data/finance-accounts-assistant.json";
import mts from "./data/class-iv-mts.json";
import advt08 from "./data/advt-08-2026.json";
import jeCivil from "./data/junior-engineer-civil.json";
import juniorAssistant from "./data/junior-assistant.json";
import jeMech from "./data/junior-engineer-mechanical.json";
import juniorPharmacist from "./data/junior-pharmacist.json";
import juniorStaffNurse from "./data/junior-staff-nurse.json";
import staffNurseGrade2 from "./data/staff-nurse-grade-2.json";
import mphw from "./data/mphw.json";
import juniorLabTechnician from "./data/junior-lab-technician.json";
import nursingAid from "./data/nursing-aid.json";
import juniorOphthalmicTechnician from "./data/junior-ophthalmic-technician.json";
import healthEducator from "./data/health-educator.json";
import sanitaryInspector from "./data/sanitary-inspector.json";
import juniorLaboratoryAssistant from "./data/junior-laboratory-assistant.json";
import juniorTheatreTechnician from "./data/junior-theatre-technician.json";
import advt012026 from "./data/advt-01-2026.json";
import warder from "./data/warder.json";
import juniorStenographer from "./data/junior-stenographer.json";
import jkpSi2027 from "./data/jkp-si-2027.json";
import jkpConstable2027 from "./data/jkp-constable-2027.json";

/** Category order used in every table. */
export const CATEGORIES = ["OM", "SC", "ST-1", "ST-2", "OBC", "ALC/IB", "RBA", "EWS"] as const;

type Pair = [string, string];

export interface ExamFacts {
  slug: string;
  title: string;
  board: string;
  advert: { no: string; date: string; items?: string | null };
  /** Replaces the generated page title when people search for the exam in other words. */
  seoTitle?: string | null;
  /** Replaces the generated search description. */
  seoDescription?: string | null;
  postsTotal: number;
  postsNote?: string | null;
  /** Category-wise posts; counts follow CATEGORIES. */
  postTables: { label: string; counts: number[] }[];
  /** Plain post or department counts, e.g. [["Junior Pharmacist", 211]]. */
  postList?: [string, number][] | null;
  pay?: string | null;
  cadre?: string | null;
  qualification?: Pair[] | null;
  /** Who can apply, in a few words, for the age checker and the "Can I apply?" row. */
  needs?: string | null;
  /** Read in the advertisement: qualification by the last date, category certificate uploaded with the form, no refund, no changes (clauses 5b, 6b, 8c, 17 in Advt 05, 11 and 13 to 17 of 2026). */
  standardRules?: boolean;
  age?: { asOn: string; rows: Pair[] | null; min?: number | null; note?: string | null } | null;
  fee?: Pair[] | null;
  /** "What's official so far": dated official events, each linking its notice or our update about it. */
  timeline?: { items: { date: string; title: string; href: string }[]; next?: string | null } | null;
  dates: Pair[];
  status?: string | null;
  pattern?: {
    questions?: number | null;
    marksEach?: number | null;
    total: number;
    negative: number;
    durationMin?: number | null;
    sections: [string, number][];
    /** What the section numbers mean: question counts (1 mark each) or marks. */
    sectionUnit: "questions" | "marks";
  } | null;
  negativeText?: string | null;
  syllabusNote?: string | null;
  /** Topic-by-topic syllabus copied from the official syllabus notice (wording kept close to the notice). */
  syllabus?: {
    source: string;
    /** Pages of this post in a notice that covers many, e.g. "36 to 41": adds a button to the PDF (`source`). */
    pages?: string | null;
    /** Replaces the line above the sections, e.g. whether it is the same as last time. */
    intro?: string | null;
    sections: { name: string; questions: number; marks: number; topics: [string | null, string][] }[];
    note?: string | null;
  } | null;
  /** Before the official syllabus: the closest earlier official one, shown as "Expected syllabus". Remove it when `syllabus` / `pattern` are filled. */
  expectedSyllabus?: {
    intro: string;
    source: string;
    pdf: string;
    pdfLabel?: string;
    /** e.g. "120 marks · 2 hours" */
    paper: string;
    sections: { name: string; marks: number; topics: string[] }[];
  } | null;
  selection?: string[] | null;
  physical?: Pair[] | null;
  extras: Pair[];
  /** Share of posts earmarked for women, from the advertisement (S.O. 288 of 2022 for JK Police), e.g. "15%". */
  womenQuota?: string | null;
  weightage?: Pair[] | null;
  pastCutoffs?: {
    source: string;
    pdf: string;
    outOf: number | string;
    note?: string | null;
    /** Answer to "Will the cut-off be the same this time?", with the post counts then and now. Without it the question is left out. */
    thisTime?: string | null;
    /** More questions for the previous cut-off page: [question, answer]. */
    faqs?: Pair[] | null;
    /** rows: [category, main-list cut-off, women's cut-off or null] */
    tables: { label: string; rows: [string, number | null, number | null][] }[];
  } | null;
  /**
   * Police exams: the lowest marks JKSSB called for the physical test last time (six times the posts in
   * each category), counted from its own shortlist. Rows: [category, lowest]. Never call these cut-offs.
   */
  physicalCall?: { year: string; outOf: number; source: string; pdf: string; rows: [string, number][]; women: number; spo: number; note: string } | null;
  /** Last exam's marks of the people called for document verification (about three per post), while no final list is out. Rows: [category, lowest, highest]. Never call these cut-offs. */
  lastShortlist?: { held: string; outOf: number; rows: [string, number | null, number | null][] } | null;
  papers: { title: string; url: string }[];
  docs: { label: string; url: string }[];
  notes: string[];
  checked: string;
}

const all = [subInspector, subInspectorTelecom, constableExecutive, constableArmed, constableTelecom, faa, mts, advt08, jeCivil, jeMech, juniorAssistant, juniorPharmacist, juniorStaffNurse, staffNurseGrade2, mphw, juniorLabTechnician, nursingAid, juniorOphthalmicTechnician, healthEducator, sanitaryInspector, juniorTheatreTechnician, juniorLaboratoryAssistant, advt012026, warder, juniorStenographer, jkpSi2027, jkpConstable2027] as unknown as ExamFacts[];

export const examFacts: Record<string, ExamFacts> = Object.fromEntries(all.map((e) => [e.slug, e]));

export function getExamFacts(slug: string): ExamFacts | null {
  return examFacts[slug] ?? null;
}
