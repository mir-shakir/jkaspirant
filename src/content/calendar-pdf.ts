// The table "The exams most people wait for" in the calendar PDF (scripts/calendar-pdf.mjs).
// Facts from src/content/exams/data/*.json. "*" = JKSSB's latest pattern, new syllabus not out.
// A saved PDF can't be corrected: nothing here may go out of date by itself (no last dates, no status).

export const MAIN_EXAMS: { name: string; href: string; when: string; posts: string; who: string; paper: string; note?: string }[] = [
  { name: "Warder", href: "/exams/warder", when: "Feb–Mar", posts: "288", who: "Matric to 10+2 (not graduates)", paper: "100 marks, 2 hours*" },
  { name: "Junior Pharmacist", href: "/exams/junior-pharmacist", when: "Feb–Mar", posts: "211", who: "10+2 Science with a pharmacy degree or diploma", paper: "120 marks, 2 hours*", note: "Advt 08 of 2026" },
  { name: "Health worker (MPHW)", href: "/exams/mphw", when: "Feb–Mar", posts: "65", who: "Matric or above with the MPHW diploma", paper: "120 marks, 2 hours*", note: "Female and male" },
  { name: "Junior Staff Nurse", href: "/exams/junior-staff-nurse", when: "Feb–Mar", posts: "48", who: "Matric or above with Science and the GNM diploma", paper: "120 marks, 2 hours*" },
  { name: "Class-IV (MTS)", href: "/exams/class-iv-mts", when: "May–Jun", posts: "2,863", who: "Matric to 10+2. Sanitation Worker: 8th to 10+2", paper: "120 marks, 2 hours*", note: "With Sanitation Worker" },
  { name: "Junior Engineer (Civil)", href: "/exams/junior-engineer-civil", when: "May–Jun", posts: "458", who: "Diploma or degree in Civil Engineering, or AMIE", paper: "120 questions, 2 hours in 2025" },
  { name: "Junior Engineer (Mechanical)", href: "/exams/junior-engineer-mechanical", when: "May–Jun", posts: "127", who: "Diploma or degree in Mechanical Engineering, or AMIE", paper: "Not announced" },
  { name: "JK Police Sub-Inspector", href: "/exams/jkp-si-2027", when: "Aug–Sep", posts: "274", who: "Graduate. Telecom: B.E. or B.Tech in listed branches", paper: "200 marks, 2 hours*", note: "With SI Telecom. Physical test Oct–Nov" },
  { name: "JK Police Constable", href: "/exams/jkp-constable-2027", when: "Aug–Sep", posts: "2,644", who: "Matric. Telecom and Photographer: 10+2 with Science", paper: "100 marks, 2 hours*", note: "All branches. Physical test Oct–Nov" },
  { name: "Junior Assistant", href: "/exams/junior-assistant", when: "Nov–Dec", posts: "409", who: "Graduate with typing at 35 words a minute", paper: "80 marks, 80 minutes*", note: "Skill test January 2028" },
];
