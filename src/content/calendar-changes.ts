// "What changed" on /calendar, newest first: every date JKSSB moved, extended or added, in one plain line.
// Add a line in the same change that moves a date (content-check.mjs refuses a moved date without one).
// It is the reason people come back, and it shows what is new since their last visit.

export interface CalendarChange {
  /** Day of JKSSB's notice, or the day an admit card opened (IST). */
  date: string;
  text: string;
  href?: string;
  examSlug?: string;
}

export const calendarChanges: CalendarChange[] = [
  { date: "2027-01-01", text: "Exam dates out for 32 posts, 1 to 13 February: Staff Nurse, MPHW, Lab Technician, Stenographer and more", href: "/notifications/jkssb-health-posts-exam-dates-february-2027", examSlug: "advt-08-2026" },
  { date: "2026-12-30", text: "Panchayat Secretary, Driver and more: 132 new posts, forms open 22 February", href: "/notifications/jkssb-panchayat-secretary-driver-recruitment-2026" },
  { date: "2026-12-29", text: "Constable Photographer (30 December) and Telecom (31 December) exams postponed, new dates awaited", href: "/notifications/jkp-constable-telecom-photographer-exam-postponed-2026", examSlug: "constable-telecom-photographer" },
  { date: "2026-12-28", text: "2,644 new Constable posts: first forms open 30 January", href: "/exams/jkp-constable-2027", examSlug: "jkp-constable-2027" },
  { date: "2026-12-28", text: "Constable Telecom admit card is out", href: "/notifications/jkp-constable-telecom-admit-card-2026", examSlug: "constable-telecom-photographer" },
  { date: "2026-12-28", text: "Junior Engineer (Civil): last date moved from 29 December to 8 January", href: "/notifications/jkssb-junior-engineer-civil-last-date-extended-2027", examSlug: "junior-engineer-civil" },
  { date: "2026-12-28", text: "Constable Photographer admit card is out", href: "/notifications/jkp-constable-photographer-admit-card-2026", examSlug: "constable-telecom-photographer" },
  { date: "2026-12-26", text: "New SI and SI Telecom posts: forms open 22 January", href: "/notifications/jkp-si-recruitment-2026", examSlug: "jkp-si-2027" },
  { date: "2026-12-24", text: "Constable Telecom exam moved from 27 to 31 December", href: "/notifications/jkp-constable-telecom-exam-postponed-2026", examSlug: "constable-telecom-photographer" },
  { date: "2026-12-24", text: "Junior Assistant: 409 new posts, forms open 5 January", href: "/notifications/jkssb-junior-assistant-recruitment-2026", examSlug: "junior-assistant" },
  { date: "2026-12-24", text: "JKSSB published its 2027 calendar" },
  { date: "2026-12-22", text: "Junior Engineer (Mechanical): last date moved from 22 December to 1 January", href: "/notifications/jkssb-junior-engineer-mechanical-last-date-extended-2027", examSlug: "junior-engineer-mechanical" },
];
