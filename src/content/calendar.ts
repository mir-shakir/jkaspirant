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
const FAA_KEY_UPDATE = "/notifications/jkssb-faa-provisional-answer-key-2026";
const CONSTABLE_KEY_UPDATE = "/notifications/jkp-constable-executive-provisional-answer-key-2026";
const ARMED_KEY_UPDATE = "/notifications/jkp-constable-armed-irp-sdrf-provisional-answer-key-2026";
const SI_TELECOM_KEY_UPDATE = "/notifications/jkp-si-telecom-provisional-answer-key-2026";
const ADVT12_UPDATE = "/notifications/jkssb-advt-12-2026-notification";
const TELECOM_POSTPONED = "/notifications/jkp-constable-telecom-exam-postponed-2026";
const WARDER_APPLY = "/notifications/jkssb-warder-apply-online-2026";
const JA_ADVT13 = "/notifications/jkssb-junior-assistant-recruitment-2026";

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
  { date: "2026-12-24", title: "Warder (288 posts): applications open", board: "JKSSB", kind: "deadline", note: "Advt 05 of 2026", href: WARDER_APPLY },
  { date: "2026-12-27", title: "Constable (Photographer) admit card", board: "JKSSB", kind: "admit_card", note: "On jkssb.nic.in", examSlug: "constable-telecom-photographer", href: "/notifications/jkp-constable-photographer-admit-card-2026" },
  { date: "2026-12-28", title: "Constable (Telecommunication) admit card", board: "JKSSB", kind: "admit_card", note: "On jkssb.nic.in · moved from 24 Dec", examSlug: "constable-telecom-photographer", href: TELECOM_POSTPONED },
  { date: "2026-12-29", title: "Junior Engineer (Civil): last date to apply", board: "JKSSB", kind: "deadline", note: "11:59 PM", examSlug: "junior-engineer-civil", href: JE_CIVIL_APPLY },
  { date: "2026-12-30", title: "Constable (Photographer) exam", board: "JKSSB", kind: "exam", examSlug: "constable-telecom-photographer", href: CONSTABLE_UPDATE },
  { date: "2026-12-31", title: "Constable (Telecommunication) exam", board: "JKSSB", kind: "exam", note: "Postponed from 27 Dec", examSlug: "constable-telecom-photographer", href: TELECOM_POSTPONED },
  { date: "2027-01-01", title: "Junior Engineer (Mechanical): last date to apply", board: "JKSSB", kind: "deadline", note: "Extended from 22 Dec", examSlug: "junior-engineer-mechanical", href: JE_MECH_EXTENDED },
  { date: "2027-01-14", title: "Machineman, Binder, Head Weaver & more: last date to apply", board: "JKSSB", kind: "deadline", note: "Advt 04 of 2026 · 11:59 PM", href: ADVT04_UPDATE },
  { date: "2027-01-19", title: "X-Ray Technician, Driver, Warder Driver & more: applications open", board: "JKSSB", kind: "deadline", note: "Advt 12 of 2026 · 178 posts", href: ADVT12_UPDATE },
  { date: "2027-01-05", title: "Junior Assistant (409 posts): applications open", board: "JKSSB", kind: "deadline", note: "Advt 13 of 2026", href: JA_ADVT13 },
  { date: "2027-01-22", title: "Warder: last date to apply", board: "JKSSB", kind: "deadline", note: "Advt 05 of 2026 · 11:59 PM", href: WARDER_APPLY },
  { date: "2027-02-03", title: "Junior Assistant: last date to apply", board: "JKSSB", kind: "deadline", note: "Advt 13 of 2026", href: JA_ADVT13 },
  { date: "2027-02-17", title: "X-Ray Technician, Driver, Warder Driver & more: last date to apply", board: "JKSSB", kind: "deadline", note: "Advt 12 of 2026", href: ADVT12_UPDATE },
];

/**
 * JKSSB's own "Tentative Annual Examination Calendar", shown at the top of /calendar.
 * `current` is the year people search for now. The day JKSSB publishes it, set `pdf`,
 * `published` and `rows` (exam, when, as printed in the notice's schedule table):
 * the page, its title and its FAQ switch on their own.
 */
export const annualCalendar: {
  year: number;
  pdf: string | null;
  published: string | null;
  rows: { exam: string; planned: string }[];
  previous: { year: number; pdf: string; published: string; rows: { exam: string; planned: string; actual?: string }[] };
} = {
  year: 2027,
  pdf: "https://jkssb.nic.in/Pdf/Annual_Calendar_2027_24122026.pdf",
  published: "24 December 2026",
  // Annexure "A" of the notice, one row per line, in its order. Months as printed; tentative.
  rows: [
    { exam: "Sub-Inspector, PET/PST (Advt 02 of 2024)", planned: "March 2027 (PET/PST)" },
    { exam: "Constable (Executive Police), PET/PST (Advt 12 of 2025)", planned: "March 2027 (PET/PST)" },
    { exam: "Constable (Armed/IRP), PET/PST (Advt 14 of 2025)", planned: "March 2027 (PET/PST)" },
    { exam: "Sub-Inspector (Telecommunication), PET/PST (Advt 11 of 2025)", planned: "March 2027 (PET/PST)" },
    { exam: "Constable (Telecommunication), PET/PST (Advt 15 of 2025)", planned: "March 2027 (PET/PST)" },
    { exam: "Constable (Photographer), PET/PST (Advt 15 of 2025)", planned: "March 2027 (PET/PST)" },
    { exam: "Warder, PET/PST (Advt 05 of 2026)", planned: "March 2027 (PET/PST)" },
    { exam: "Junior Scale Stenographer / Junior Stenographer (Advt 07 of 2025)", planned: "February–March 2027" },
    { exam: "Assistant Cook G-II (Advt 01 of 2026)", planned: "February–March 2027" },
    { exam: "Chest Physiotherapist (Advt 01 of 2026)", planned: "February–March 2027" },
    { exam: "Junior Basic Physiotherapist G-II (Advt 01 of 2026)", planned: "February–March 2027" },
    { exam: "Junior Occupational Therapist (Advt 01 of 2026)", planned: "February–March 2027" },
    { exam: "Junior Pharmacist G-II, Drug & Pharmacy (Advt 01 of 2026)", planned: "February–March 2027" },
    { exam: "Junior Store Clerk (Advt 01 of 2026)", planned: "February–March 2027" },
    { exam: "Library Assistant G-II, Library Service (Advt 01 of 2026)", planned: "February–March 2027" },
    { exam: "Medical Record Assistant (Advt 01 of 2026)", planned: "February–March 2027" },
    { exam: "Speech Therapist (Advt 01 of 2026)", planned: "February–March 2027" },
    { exam: "Staff Nurse G-II (Advt 01 of 2026)", planned: "February–March 2027" },
    { exam: "Technician G-II, Lab Group (Advt 01 of 2026)", planned: "February–March 2027" },
    { exam: "Technician G-II, Perfusionist (Advt 01 of 2026)", planned: "February–March 2027" },
    { exam: "Technician G-II, Theatre Group (Advt 01 of 2026)", planned: "February–March 2027" },
    { exam: "Vocational Counsellor (Advt 01 of 2026)", planned: "February–March 2027" },
    { exam: "Attendant General Cadre G-II (Advt 01 of 2026)", planned: "February–March 2027" },
    { exam: "Barber G-III (Advt 01 of 2026)", planned: "February–March 2027" },
    { exam: "Nursing Aid G-III (Advt 01 of 2026)", planned: "February–March 2027" },
    { exam: "Insect Collector (Advt 07 of 2025)", planned: "February–March 2027" },
    { exam: "Refrigerator Mechanic, Health (Advt 07 of 2025)", planned: "February–March 2027" },
    { exam: "Extension Educator (Advt 07 of 2025)", planned: "February–March 2027" },
    { exam: "Service Engineer (Advt 07 of 2025)", planned: "February–March 2027" },
    { exam: "Warden (Advt 07 of 2025)", planned: "February–March 2027" },
    { exam: "Health Educator (Advt 08 of 2026)", planned: "February–March 2027" },
    { exam: "Sanitary Inspector (Advt 08 of 2026)", planned: "February–March 2027" },
    { exam: "Junior Pharmacist (Advt 08 of 2026)", planned: "February–March 2027" },
    { exam: "Para Medical Assistant (Advt 08 of 2026)", planned: "February–March 2027" },
    { exam: "Junior Theatre Technician (Advt 08 of 2026)", planned: "February–March 2027" },
    { exam: "Junior Ophthalmic Technician (Advt 08 of 2026)", planned: "February–March 2027" },
    { exam: "Junior Lab Technician (Advt 08 of 2026)", planned: "February–March 2027" },
    { exam: "Junior Staff Nurse (Advt 08 of 2026)", planned: "February–March 2027" },
    { exam: "Female MPHW (Advt 08 of 2026)", planned: "February–March 2027" },
    { exam: "Male MPHW (Advt 08 of 2026)", planned: "February–March 2027" },
    { exam: "Junior Laboratory Assistant (Advt 08 of 2026)", planned: "February–March 2027" },
    { exam: "Warder, written exam (Advt 05 of 2026)", planned: "February–March 2027" },
    { exam: "Stock Assistant (Advt 13 of 2025)", planned: "April–May 2027" },
    { exam: "Fisheries Development Assistant (Advt 13 of 2025)", planned: "April–May 2027" },
    { exam: "Assistant Handicrafts Training Officer (Advt 13 of 2025)", planned: "April–May 2027" },
    { exam: "Assistant Handloom Training Officer (Advt 13 of 2025)", planned: "April–May 2027" },
    { exam: "Deputy Inspector Fisheries (Advt 13 of 2025)", planned: "April–May 2027" },
    { exam: "Inspector Fisheries / Farm Manager (Advt 13 of 2025)", planned: "April–May 2027" },
    { exam: "Junior Supervisor / Sub Auditor, Cooperative (Advt 13 of 2025)", planned: "April–May 2027" },
    { exam: "Works Supervisor, Jal Shakti (Advt 13 of 2025)", planned: "April–May 2027" },
    { exam: "Supervisor, Social Welfare (Advt 13 of 2025)", planned: "April–May 2027" },
    { exam: "Motor Vehicle Traffic Assistant, Transport (Advt 13 of 2025)", planned: "April–May 2027" },
    { exam: "Fitter, Transport (Advt 13 of 2025)", planned: "April–May 2027" },
    { exam: "Greaser Washer (Advt 13 of 2025)", planned: "April–May 2027" },
    { exam: "Mechanic, Transport (Advt 13 of 2025)", planned: "April–May 2027" },
    { exam: "Stores Officer (Advt 13 of 2025)", planned: "April–May 2027" },
    { exam: "Upholster (Advt 13 of 2025)", planned: "April–May 2027" },
    { exam: "Dresser / Junior Pharmacist (Advt 07 of 2025)", planned: "April–May 2027" },
    { exam: "Draftsman Civil, Jal Shakti (Advt 02 of 2026)", planned: "April–May 2027" },
    { exam: "Veterinary Pharmacist (Advt 03 of 2026)", planned: "April–May 2027" },
    { exam: "Assistant Compiler (Advt 03 of 2026)", planned: "April–May 2027" },
    { exam: "Draftsman Civil, PW (R&B) (Advt 06 of 2026)", planned: "May–June 2027" },
    { exam: "Works Supervisor, PW (R&B) (Advt 06 of 2026)", planned: "May–June 2027" },
    { exam: "Draftsman (Civil), DMRRR (Advt 07 of 2026)", planned: "May–June 2027" },
    { exam: "Sub-Inspector, DMRRR (Advt 07 of 2026)", planned: "May–June 2027" },
    { exam: "Junior Statistical Assistant, DMRRR (Advt 07 of 2026)", planned: "May–June 2027" },
    { exam: "Motor Vehicle Traffic Assistant, DMRRR (Advt 07 of 2026)", planned: "May–June 2027" },
    { exam: "Junior Librarian, DMRRR (Advt 07 of 2026)", planned: "May–June 2027" },
    { exam: "Library Assistant, DMRRR (Advt 07 of 2026)", planned: "May–June 2027" },
    { exam: "Depot Assistant, DMRRR (Advt 07 of 2026)", planned: "May–June 2027" },
    { exam: "Senior Canning Attendant (Advt 08 of 2026)", planned: "May–June 2027" },
    { exam: "Horticulture Technician Grade-IV (Advt 08 of 2026)", planned: "May–June 2027" },
    { exam: "Supervisor, Labour (Advt 08 of 2026)", planned: "May–June 2027" },
    { exam: "Class-IV (MTS) (Advt 09 of 2026)", planned: "May–June 2027" },
    { exam: "Sanitation Worker (Advt 09 of 2026)", planned: "May–June 2027" },
    { exam: "Junior Engineer (Mechanical) (Advt 10 of 2026)", planned: "May–June 2027" },
    { exam: "Junior Engineer (Civil) (Advt 11 of 2026)", planned: "May–June 2027" },
    { exam: "Assistant Extension Officer (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Dyeing Master (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Boiler Mechanic (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Incubator Mechanic (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Head Weaver (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Inspector Induscos (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Loan Inspector (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Technical Assistant (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Quality Control Supervisor (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Refrigerator Mechanic, Agriculture (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Senior Horticulture Technician (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Supervisor Common Facility Centre (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Junior Storekeeper (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Caretaker (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Copy Holder (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Computer Assistant (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Dyeing Instructor (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Fitter, Industries & Commerce (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Junior Grader (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Laboratory Assistant, Home (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Library Assistant, Law (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Library Assistant, Higher Education (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Assistant Jobber (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Binder (Jr. Scale) (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Lathe Runner (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Machineman / Assistant Machineman (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Mistry (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Plumber, Agriculture (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Plumber Grade-II, Home (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Plumber-II, Higher Education (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Press Mechanic (Jr. Scale) (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Tailor (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Laboratory Attendant (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Weaver (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Electrician Grade-II, Home (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Electrician, Agriculture (Advt 04 of 2026)", planned: "July–August 2027" },
    { exam: "Multiple posts (Advt 12 of 2026)", planned: "August–September 2027" },
    { exam: "Sub-Inspector (Home) (new advertisement, to be issued)", planned: "August–September 2027 (written), October–November 2027 (PET/PST)" },
    { exam: "Sub-Inspector (Telecommunication) (new advertisement, to be issued)", planned: "August–September 2027 (written), October–November 2027 (PET/PST)" },
    { exam: "Constable (Armed/IRP/SDRF) (new advertisement, to be issued)", planned: "August–September 2027 (written), October–November 2027 (PET/PST)" },
    { exam: "Constable (Executive Police) (new advertisement, to be issued)", planned: "August–September 2027 (written), October–November 2027 (PET/PST)" },
    { exam: "Constable (Telecommunication) (new advertisement, to be issued)", planned: "August–September 2027 (written), October–November 2027 (PET/PST)" },
    { exam: "Constable (Photographer) (new advertisement, to be issued)", planned: "August–September 2027 (written), October–November 2027 (PET/PST)" },
    { exam: "Junior Assistant (Advt 13 of 2026)", planned: "November–December 2027 (written), January 2028 (skill test)" }
,
  ],
  previous: {
    year: 2026,
    pdf: "https://jkssb.nic.in/Pdf/Annual_calendar_2026_18122025.pdf",
    published: "18 December 2025",
    // Planned: Annexure to the notice. Actual: the dates on this site, from later notices.
    rows: [
      { exam: "Accounts Assistant (Finance)", planned: "June 2026", actual: "15 Nov 2026" },
      { exam: "JK Police Sub-Inspector", planned: "June 2026", actual: "29 Nov 2026" },
      { exam: "Sub-Inspector (Telecommunication)", planned: "June–July 2026", actual: "23 Dec 2026" },
    ],
  },
};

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
