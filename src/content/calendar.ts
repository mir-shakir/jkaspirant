// Dated events shown under "Coming up" on the homepage and on /calendar.
// Past events drop off the homepage automatically. Only add dates that an
// official notice has announced; mark anything not final as tentative.

export interface CalendarEvent {
  /** ISO date (IST) */
  date: string;
  title: string;
  board: "JKSSB" | "JKPSC";
  kind: "exam" | "admit_card" | "deadline" | "result";
  /** Short qualifier shown under the title */
  note?: string;
  tentative?: boolean;
  /** Exam this belongs to (a key of liveExams) */
  examSlug?: string;
  href?: string;
}

const CONSTABLE_UPDATE = "/notifications/jkssb-police-constable-exam-dates-2026";
const SI_UPDATE = "/notifications/jkssb-sub-inspector-exam-date-2026";
const SI_ADMIT_UPDATE = "/notifications/jkssb-sub-inspector-admit-card-2026";

const MTS_UPDATE = "/notifications/jkssb-class-iv-mts-last-date-extended-december-2026";
const JE_MECH_UPDATE = "/notifications/jkssb-junior-engineer-mechanical-apply-dates-2026";
const JE_MECH_EXTENDED = "/notifications/jkssb-junior-engineer-mechanical-last-date-extended-2027";
const ADVT04_UPDATE = "/notifications/jkssb-advt-04-2026-apply-dates";
const SI_KEY_UPDATE = "/notifications/jk-police-si-provisional-answer-key-2026";
const JE_CIVIL_APPLY = "/notifications/jkssb-junior-engineer-civil-how-to-apply-2026";
const JE_CIVIL_EXTENDED = "/notifications/jkssb-junior-engineer-civil-last-date-extended-2027";
const FAA_KEY_UPDATE = "/notifications/jkssb-faa-provisional-answer-key-2026";
const CONSTABLE_KEY_UPDATE = "/notifications/jkp-constable-executive-provisional-answer-key-2026";
const ARMED_KEY_UPDATE = "/notifications/jkp-constable-armed-irp-sdrf-provisional-answer-key-2026";
const SI_TELECOM_KEY_UPDATE = "/notifications/jkp-si-telecom-provisional-answer-key-2026";
const ADVT12_UPDATE = "/notifications/jkssb-advt-12-2026-notification";
const WARDER_APPLY = "/notifications/jkssb-warder-apply-online-2026";
const JA_ADVT13 = "/notifications/jkssb-junior-assistant-recruitment-2026";
const SI_ADVT14 = "/notifications/jkp-si-recruitment-2026";
const CONST_EXEC_ADVT15 = "/notifications/jkp-constable-executive-recruitment-2026";
const CONST_ARMED_ADVT16 = "/notifications/jkp-constable-armed-sdrf-recruitment-2026";
const CONST_TELECOM_ADVT17 = "/notifications/jkp-constable-telecom-photographer-recruitment-2026";
const ADVT18_UPDATE = "/notifications/jkssb-panchayat-secretary-driver-recruitment-2026";
const FEB_EXAMS = "/notifications/jkssb-health-posts-exam-dates-february-2027";

export const calendarEvents: CalendarEvent[] = [
  { date: "2026-11-15", title: "Accounts Assistant (Finance) exam", board: "JKSSB", kind: "exam", examSlug: "finance-accounts-assistant", href: "/notifications/jkssb-faa-exam-held-answer-key-awaited-2026" },
  { date: "2026-11-16", title: "FAA answer key objections open", board: "JKSSB", kind: "deadline", note: "Three working days, in person", examSlug: "finance-accounts-assistant", href: FAA_KEY_UPDATE },
  { date: "2026-11-18", title: "FAA objections: last day", board: "JKSSB", kind: "deadline", note: "Third working day from 16 Nov", examSlug: "finance-accounts-assistant", tentative: true, href: FAA_KEY_UPDATE },
  { date: "2026-11-20", title: "Junior Pharmacist, Staff Nurse & more: last day to edit form", board: "JKSSB", kind: "deadline", note: "Advt 08 of 2026 · 11:59 PM", examSlug: "advt-08-2026", href: "/notifications/jkssb-advt-08-2026-edit-option" },
    { date: "2026-11-23", title: "Junior Engineer (Mechanical): applications open", board: "JKSSB", kind: "deadline", examSlug: "junior-engineer-mechanical", href: JE_MECH_UPDATE },
  { date: "2026-11-26", title: "Sub-Inspector admit card", board: "JKSSB", kind: "admit_card", note: "On jkssb.nic.in", examSlug: "sub-inspector", href: SI_ADMIT_UPDATE },
  { date: "2026-11-29", title: "Sub-Inspector exam", board: "JKSSB", kind: "exam", examSlug: "sub-inspector", href: SI_UPDATE },
  { date: "2026-11-30", title: "SI answer key objections open", board: "JKSSB", kind: "deadline", note: "Three working days, in person", examSlug: "sub-inspector", href: SI_KEY_UPDATE },
  { date: "2026-11-30", title: "Junior Engineer (Civil): applications open", board: "JKSSB", kind: "deadline", note: "Live face capture", examSlug: "junior-engineer-civil", href: JE_CIVIL_APPLY },
  { date: "2026-12-02", title: "SI objections: last day", board: "JKSSB", kind: "deadline", note: "Third working day from 30 Nov", examSlug: "sub-inspector", tentative: true, href: SI_KEY_UPDATE },
  { date: "2026-12-04", title: "Class-IV (MTS): last date to apply", board: "JKSSB", kind: "deadline", note: "Extended from 27 Nov", examSlug: "class-iv-mts", href: MTS_UPDATE },
  { date: "2026-12-09", title: "Constable (Executive) admit card", board: "JKSSB", kind: "admit_card", note: "On jkssb.nic.in", examSlug: "constable-executive", href: "/notifications/jkp-constable-executive-admit-card-2026" },
  { date: "2026-12-13", title: "Constable (Executive) exam", board: "JKSSB", kind: "exam", examSlug: "constable-executive", href: CONSTABLE_UPDATE },
  { date: "2026-12-14", title: "Constable (Executive) answer key objections open", board: "JKSSB", kind: "deadline", note: "Three working days, in person", examSlug: "constable-executive", href: CONSTABLE_KEY_UPDATE },
  { date: "2026-12-16", title: "Constable (Executive) objections: last day", board: "JKSSB", kind: "deadline", note: "Third working day from 14 Dec", examSlug: "constable-executive", tentative: true, href: CONSTABLE_KEY_UPDATE },
  { date: "2026-12-16", title: "Machineman, Binder, Head Weaver & more: applications open", board: "JKSSB", kind: "deadline", note: "Advt 04 of 2026 · 130 posts", href: ADVT04_UPDATE },
  { date: "2026-12-17", title: "Constable (Armed / IRP / SDRF) admit card", board: "JKSSB", kind: "admit_card", note: "On jkssb.nic.in", examSlug: "constable-armed-irp-sdrf", href: "/notifications/jkp-constable-armed-irp-sdrf-admit-card-2026" },
  { date: "2026-12-20", title: "Sub-Inspector (Telecommunication) admit card", board: "JKSSB", kind: "admit_card", note: "On jkssb.nic.in", examSlug: "sub-inspector-telecom", href: "/notifications/jkp-si-telecom-admit-card-2026" },
  { date: "2026-12-20", title: "Constable (Armed / IRP / SDRF) exam", board: "JKSSB", kind: "exam", examSlug: "constable-armed-irp-sdrf", href: CONSTABLE_UPDATE },
  { date: "2026-12-21", title: "Constable (Armed / IRP / SDRF) answer key objections open", board: "JKSSB", kind: "deadline", note: "Three working days, in person", examSlug: "constable-armed-irp-sdrf", href: ARMED_KEY_UPDATE },
  { date: "2026-12-23", title: "Constable (Armed / IRP / SDRF) objections: last day", board: "JKSSB", kind: "deadline", note: "Third working day from 21 Dec", examSlug: "constable-armed-irp-sdrf", tentative: true, href: ARMED_KEY_UPDATE },
  { date: "2026-12-23", title: "Sub-Inspector (Telecommunication) exam", board: "JKSSB", kind: "exam", examSlug: "sub-inspector-telecom", href: CONSTABLE_UPDATE },
  { date: "2026-12-24", title: "Sub-Inspector (Telecommunication) answer key objections open", board: "JKSSB", kind: "deadline", note: "Three working days, in person", examSlug: "sub-inspector-telecom", href: SI_TELECOM_KEY_UPDATE },
  { date: "2026-12-24", title: "Warder (288 posts): applications open", board: "JKSSB", kind: "deadline", note: "Advt 05 of 2026", examSlug: "warder", href: WARDER_APPLY },
  { date: "2026-12-27", title: "Constable (Photographer) admit card", board: "JKSSB", kind: "admit_card", note: "On jkssb.nic.in", examSlug: "constable-telecom-photographer", href: "/notifications/jkp-constable-photographer-admit-card-2026" },
  { date: "2026-12-28", title: "Constable (Telecommunication) admit card", board: "JKSSB", kind: "admit_card", note: "On jkssb.nic.in · moved from 24 Dec", examSlug: "constable-telecom-photographer", href: "/notifications/jkp-constable-telecom-admit-card-2026" },
  // Constable (Photographer) 30 Dec and Constable (Telecommunication) 31 Dec: postponed by the notice of 29.12.2026, no new date yet.
  { date: "2027-01-01", title: "Junior Engineer (Mechanical): last date to apply", board: "JKSSB", kind: "deadline", note: "Extended from 22 Dec", examSlug: "junior-engineer-mechanical", href: JE_MECH_EXTENDED },
  { date: "2027-01-08", title: "Junior Engineer (Civil): last date to apply", board: "JKSSB", kind: "deadline", note: "Extended from 29 Dec", examSlug: "junior-engineer-civil", href: JE_CIVIL_EXTENDED },
  { date: "2027-01-05", title: "Junior Assistant (409 posts): applications open", board: "JKSSB", kind: "deadline", note: "Advt 13 of 2026", examSlug: "junior-assistant", href: JA_ADVT13 },
  { date: "2027-01-14", title: "Machineman, Binder, Head Weaver & more: last date to apply", board: "JKSSB", kind: "deadline", note: "Advt 04 of 2026 · 11:59 PM", href: ADVT04_UPDATE },
  { date: "2027-01-19", title: "X-Ray Technician, Driver, Warder Driver & more: applications open", board: "JKSSB", kind: "deadline", note: "Advt 12 of 2026 · 178 posts", href: ADVT12_UPDATE },
  { date: "2027-01-22", title: "Sub-Inspector & SI Telecom (274 posts): applications open", board: "JKSSB", kind: "deadline", note: "Advt 14 of 2026", examSlug: "jkp-si-2027", href: SI_ADVT14 },
  { date: "2027-01-22", title: "Warder: last date to apply", board: "JKSSB", kind: "deadline", note: "Advt 05 of 2026 · 11:59 PM", examSlug: "warder", href: WARDER_APPLY },
  { date: "2027-02-03", title: "Junior Assistant: last date to apply", board: "JKSSB", kind: "deadline", note: "Advt 13 of 2026", examSlug: "junior-assistant", href: JA_ADVT13 },
  { date: "2027-02-17", title: "X-Ray Technician, Driver, Warder Driver & more: last date to apply", board: "JKSSB", kind: "deadline", note: "Advt 12 of 2026", href: ADVT12_UPDATE },
  { date: "2027-02-20", title: "Sub-Inspector & SI Telecom: last date to apply", board: "JKSSB", kind: "deadline", note: "Advt 14 of 2026", examSlug: "jkp-si-2027", href: SI_ADVT14 },
  { date: "2027-01-30", title: "Constable (Telecom & Photographer, 187 posts): applications open", board: "JKSSB", kind: "deadline", note: "Advt 17 of 2026", examSlug: "jkp-constable-2027", href: CONST_TELECOM_ADVT17 },
  { date: "2027-02-08", title: "Constable (Executive, 1346 posts): applications open", board: "JKSSB", kind: "deadline", note: "Advt 15 of 2026", examSlug: "jkp-constable-2027", href: CONST_EXEC_ADVT15 },
  { date: "2027-02-15", title: "Constable (Armed & SDRF, 1111 posts): applications open", board: "JKSSB", kind: "deadline", note: "Advt 16 of 2026", examSlug: "jkp-constable-2027", href: CONST_ARMED_ADVT16 },
  { date: "2027-02-28", title: "Constable (Telecom & Photographer): last date to apply", board: "JKSSB", kind: "deadline", note: "Advt 17 of 2026", examSlug: "jkp-constable-2027", href: CONST_TELECOM_ADVT17 },
  { date: "2027-03-09", title: "Constable (Executive): last date to apply", board: "JKSSB", kind: "deadline", note: "Advt 15 of 2026", examSlug: "jkp-constable-2027", href: CONST_EXEC_ADVT15 },
  { date: "2027-03-16", title: "Constable (Armed & SDRF): last date to apply", board: "JKSSB", kind: "deadline", note: "Advt 16 of 2026", examSlug: "jkp-constable-2027", href: CONST_ARMED_ADVT16 },
  { date: "2027-02-22", title: "Panchayat Secretary, Driver & more (132 posts): applications open", board: "JKSSB", kind: "deadline", note: "Advt 18 of 2026", href: ADVT18_UPDATE },
  { date: "2027-03-23", title: "Panchayat Secretary, Driver & more: last date to apply", board: "JKSSB", kind: "deadline", note: "Advt 18 of 2026", href: ADVT18_UPDATE },
  { date: "2027-02-01", title: "Junior Ophthalmic Technician exam", board: "JKSSB", kind: "exam", note: "Shift I · tentative · Advt 08 of 2026", examSlug: "junior-ophthalmic-technician", href: FEB_EXAMS },
  { date: "2027-02-01", title: "SKIMS Technician (Lab, Theatre), Assistant Cook & more exam", board: "JKSSB", kind: "exam", note: "Shift I and II · tentative · Advt 01 of 2026", examSlug: "advt-01-2026", href: FEB_EXAMS },
  { date: "2027-02-02", title: "Junior Theatre Technician exam", board: "JKSSB", kind: "exam", note: "Shift I · tentative · Advt 08 of 2026", examSlug: "junior-theatre-technician", href: FEB_EXAMS },
  { date: "2027-02-02", title: "Multi-Purpose Health Worker (FMPHW, MMPHW) exam", board: "JKSSB", kind: "exam", note: "Shift II · tentative · Advt 08 of 2026", examSlug: "mphw", href: FEB_EXAMS },
  { date: "2027-02-02", title: "SKIMS Library Assistant, Physiotherapist, Barber & more exam", board: "JKSSB", kind: "exam", note: "Shift I and II · tentative · Advt 01 of 2026", examSlug: "advt-01-2026", href: FEB_EXAMS },
  { date: "2027-02-03", title: "SKIMS Attendant and Junior Pharmacist G-II exam", board: "JKSSB", kind: "exam", note: "Shift I and II · tentative · Advt 01 of 2026", examSlug: "advt-01-2026", href: FEB_EXAMS },
  { date: "2027-02-04", title: "Health Educator exam", board: "JKSSB", kind: "exam", note: "Shift I · tentative · Advt 08 of 2026", examSlug: "health-educator", href: FEB_EXAMS },
  { date: "2027-02-05", title: "Nursing Aid Grade-III exam", board: "JKSSB", kind: "exam", note: "Shift I · tentative · Advt 01 of 2026", examSlug: "nursing-aid", href: FEB_EXAMS },
  { date: "2027-02-05", title: "SKIMS Junior Store Clerk exam", board: "JKSSB", kind: "exam", note: "Shift II · tentative · Advt 01 of 2026", examSlug: "advt-01-2026", href: FEB_EXAMS },
  { date: "2027-02-08", title: "SKIMS Medical Record Assistant exam", board: "JKSSB", kind: "exam", note: "Shift I · tentative · Advt 01 of 2026", examSlug: "advt-01-2026", href: FEB_EXAMS },
  { date: "2027-02-08", title: "Staff Nurse Grade-II exam", board: "JKSSB", kind: "exam", note: "Shift II · tentative · Advt 01 of 2026", examSlug: "staff-nurse-grade-2", href: FEB_EXAMS },
  { date: "2027-02-09", title: "Junior Staff Nurse exam", board: "JKSSB", kind: "exam", note: "Shift II · tentative · Advt 08 of 2026", examSlug: "junior-staff-nurse", href: FEB_EXAMS },
  { date: "2027-02-10", title: "Junior Lab Technician exam", board: "JKSSB", kind: "exam", note: "Shift I · tentative · Advt 08 of 2026", examSlug: "junior-lab-technician", href: FEB_EXAMS },
  { date: "2027-02-10", title: "Sanitary Inspector exam", board: "JKSSB", kind: "exam", note: "Shift II · tentative · Advt 08 of 2026", examSlug: "sanitary-inspector", href: FEB_EXAMS },
  { date: "2027-02-12", title: "Junior Stenographer exam", board: "JKSSB", kind: "exam", note: "Shift I · tentative · Advt 08 of 2025", examSlug: "junior-stenographer", href: FEB_EXAMS },
  { date: "2027-02-13", title: "Junior Laboratory Assistant exam", board: "JKSSB", kind: "exam", note: "Shift I · tentative · Advt 08 of 2026", examSlug: "junior-laboratory-assistant", href: FEB_EXAMS },
];

/** Today's date in IST as YYYY-MM-DD. */
export function todayIST(now: Date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now);
}

export function daysUntil(date: string, today: string = todayIST()) {
  return Math.round((Date.parse(date) - Date.parse(today)) / 86_400_000);
}

export function upcomingEvents(limit?: number) {
  const today = todayIST();
  const list = calendarEvents.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  return limit ? list.slice(0, limit) : list;
}

export function nextEventForExam(examSlug: string) {
  return upcomingEvents().find((e) => e.examSlug === examSlug) ?? null;
}

export function relativeDay(date: string) {
  const d = daysUntil(date);
  if (d === 0) return "Today";
  if (d === 1) return "Tomorrow";
  if (d > 1) return `In ${d} days`;
  if (d === -1) return "Yesterday";
  return `${-d} days ago`;
}
