// JKSSB's own "Tentative Annual Examination Calendar", shown on /calendar.
// `year` is the year people search for now. The day JKSSB publishes the next one, set
// `pdf`, `published` and `periods` (one period per month window, as printed in the
// notice's schedule table): the page, its title and its FAQ follow.
// Months only: exact dates come in separate notices and go into `calendarEvents`.

export interface PlanPost {
  name: string;
  /** Other words people search for this post, e.g. "class 4". */
  aka?: string;
  dept?: string;
  /** Advertisement, when it differs from the group's. */
  advt?: string;
  /** Our page for this post. */
  href?: string;
}

export interface PlanGroup {
  /** "08 of 2026"; null when JKSSB has yet to issue the advertisement. */
  advt: string | null;
  dept: string;
  posts: PlanPost[];
  /** Our page for the whole advertisement. */
  link?: { href: string; label: string };
}

export interface PlanPeriod {
  id: string;
  when: string;
  stage: string;
  /** Place on the year wall: first month ("2027-02") and how many months. */
  from: string;
  span: number;
  /** Words on the wall's block: a short name and what else is in it. */
  short: string;
  shortSub?: string;
  /** Words for the big poster page of the PDF, when `short` and `main` don't fit it. */
  poster?: { title: string; text: string };
  /** Written exams and physical or skill tests have their own colour. */
  kind: "written" | "physical";
  /** The posts most people look for, shown before the month is opened. */
  main: string;
  groups: PlanGroup[];
}

const n = (...names: string[]): PlanPost[] => names.map((name) => ({ name }));
const p = (name: string, dept: string, aka?: string): PlanPost => ({ name, dept, aka });

const AGRI = "Agriculture Production";
const INDUSTRIES = "Industries & Commerce";
const HIGHER_ED = "Higher Education";
const ARI = "ARI & Trainings";
const HEALTH = "Health & Medical Education";

const NEW_POLICE: PlanPost[] = [
  { name: "Sub-Inspector (Home)", advt: "14 of 2026", aka: "jkpsi si police", href: "/exams/jkp-si-2027" },
  { name: "Sub-Inspector (Telecommunication)", advt: "14 of 2026", aka: "jkpsi si police telecom", href: "/exams/jkp-si-2027" },
  { name: "Constable (Executive Police)", advt: "15 of 2026", aka: "jkp police", href: "/exams/jkp-constable-2027" },
  { name: "Constable (Armed/IRP/SDRF)", advt: "16 of 2026", aka: "jkp police", href: "/exams/jkp-constable-2027" },
  { name: "Constable (Telecommunication)", advt: "17 of 2026", aka: "jkp police telecom", href: "/exams/jkp-constable-2027" },
  { name: "Constable (Photographer)", advt: "17 of 2026", aka: "jkp police", href: "/exams/jkp-constable-2027" },
];

const JUNIOR_ASSISTANT: PlanPost = { name: "Junior Assistant", aka: "ja jr assistant typist", href: "/exams/junior-assistant" };

export const annualCalendar: {
  year: number;
  pdf: string | null;
  published: string | null;
  periods: PlanPeriod[];
  previous: { year: number; pdf: string; published: string; rows: { exam: string; planned: string; actual?: string }[] };
} = {
  year: 2027,
  pdf: "https://jkssb.nic.in/Pdf/Annual_Calendar_2027_24122026.pdf",
  published: "24 December 2026",
  // Annexure "A" of the notice: all 121 lines, months as printed. Lines 115 to 121 carry two
  // stages, so their posts appear in two periods.
  periods: [
    {
      id: "feb-mar",
      from: "2027-02",
      span: 2,
      short: "Health",
      shortSub: "Warder, Steno",
      poster: { title: "Health posts, Warder", text: "Staff Nurse, Pharmacist, MPHW, Lab Technician, Stenographer" },
      kind: "written",
      when: "February–March 2027",
      stage: "Written exams",
      main: "Staff Nurse, Junior Pharmacist, Lab Technician, MPHW, Stenographer, Warder",
      groups: [
        {
          advt: "08 of 2026",
          dept: HEALTH,
          link: { href: "/exams/advt-08-2026", label: "Junior Pharmacist, Staff Nurse, Lab Assistant & more" },
          posts: [
            { name: "Health Educator", href: "/exams/health-educator" },
            { name: "Sanitary Inspector", href: "/exams/sanitary-inspector" },
            { name: "Junior Pharmacist", href: "/exams/junior-pharmacist" },
            { name: "Para Medical Assistant", href: "/practice/jkssb-paramedical-assistant-2026" },
            { name: "Junior Theatre Technician", href: "/exams/junior-theatre-technician" },
            { name: "Junior Ophthalmic Technician", href: "/exams/junior-ophthalmic-technician" },
            { name: "Junior Lab Technician", aka: "laboratory", href: "/exams/junior-lab-technician" },
            { name: "Junior Staff Nurse", href: "/exams/junior-staff-nurse" },
            { name: "Female Multi-Purpose Health Worker", aka: "fmphw mphw", href: "/exams/mphw" },
            { name: "Male Multi-Purpose Health Worker", aka: "mmphw mphw", href: "/exams/mphw" },
            { name: "Junior Laboratory Assistant", aka: "lab", href: "/exams/junior-laboratory-assistant" },
          ],
        },
        {
          advt: "01 of 2026",
          dept: HEALTH,
          link: { href: "/exams/advt-01-2026", label: "Staff Nurse, Nursing Aid, Technician & more" },
          posts: [
            { name: "Staff Nurse G-II", href: "/exams/staff-nurse-grade-2" },
            ...n("Junior Pharmacist G-II (Drug & Pharmacy)"),
            { name: "Technician G-II (Lab Group)", aka: "laboratory" },
            ...n(
              "Technician G-II (Theatre Group)",
              "Technician G-II (Perfusionist)",
              "Medical Record Assistant",
              "Library Assistant G-II",
              "Junior Store Clerk",
              "Chest Physiotherapist",
              "Junior Basic Physiotherapist G-II",
              "Junior Occupational Therapist",
              "Speech Therapist",
              "Vocational Counsellor",
              "Attendant General Cadre G-II",
              "Assistant Cook G-II",
              "Barber G-III",
            ),
            { name: "Nursing Aid G-III", href: "/exams/nursing-aid" },
          ],
        },
        // JKSSB's table prints 07 of 2025 here; the posts were advertised in 08 of 2025 (type test and shorthand notices).
        { advt: "08 of 2025", dept: "Various departments", posts: [{ name: "Junior Scale Stenographer / Junior Stenographer", aka: "steno", href: "/exams/junior-stenographer" }] },
        { advt: "07 of 2025", dept: HEALTH, posts: n("Extension Educator", "Warden", "Service Engineer", "Refrigerator Mechanic", "Insect Collector") },
        { advt: "05 of 2026", dept: "Home Department", posts: [{ name: "Warder", aka: "jail", href: "/exams/warder" }] },
      ],
    },
    {
      id: "march-pet",
      from: "2027-03",
      span: 1,
      short: "PET",
      shortSub: "Police",
      poster: { title: "Police, Warder", text: "Physical test" },
      kind: "physical",
      when: "March 2027",
      stage: "Physical tests (PET/PST)",
      main: "JK Police Sub-Inspector and Constable (2026 exams), Warder",
      groups: [
        {
          advt: null,
          dept: "Home Department",
          posts: [
            { name: "Sub-Inspector", advt: "02 of 2024", aka: "jkpsi si police physical", href: "/exams/sub-inspector" },
            { name: "Constable (Executive Police)", advt: "12 of 2025", aka: "jkp police physical", href: "/exams/constable-executive" },
            { name: "Constable (Armed/IRP)", advt: "14 of 2025", aka: "jkp police physical sdrf", href: "/exams/constable-armed-irp-sdrf" },
            { name: "Sub-Inspector (Telecommunication)", advt: "11 of 2025", aka: "jkpsi si police physical telecom", href: "/exams/sub-inspector-telecom" },
            { name: "Constable (Telecommunication)", advt: "15 of 2025", aka: "jkp police physical telecom", href: "/exams/constable-telecom-photographer" },
            { name: "Constable (Photographer)", advt: "15 of 2025", aka: "jkp police physical", href: "/exams/constable-telecom-photographer" },
            { name: "Warder", advt: "05 of 2026", aka: "jail physical", href: "/exams/warder" },
          ],
        },
      ],
    },
    {
      id: "apr-may",
      from: "2027-04",
      span: 2,
      short: "Supervisor",
      shortSub: "Fisheries, Stock",
      poster: { title: "Supervisor, Stock Assistant", text: "Fisheries, Transport, Veterinary Pharmacist" },
      kind: "written",
      when: "April–May 2027",
      stage: "Written exams",
      main: "Stock Assistant, Veterinary Pharmacist, Supervisor, Fisheries and Transport posts",
      groups: [
        {
          advt: "13 of 2025",
          dept: "Various departments",
          posts: [
            p("Stock Assistant", AGRI),
            p("Fisheries Development Assistant", AGRI),
            p("Deputy Inspector Fisheries", AGRI),
            p("Inspector Fisheries / Farm Manager", AGRI),
            p("Assistant Handicrafts Training Officer", AGRI),
            p("Assistant Handloom Training Officer", AGRI),
            p("Junior Supervisor / Sub Auditor", "Cooperative"),
            p("Works Supervisor", "Jal Shakti"),
            p("Supervisor", "Social Welfare"),
            p("Motor Vehicle Traffic Assistant", "Transport", "mvta"),
            p("Fitter", "Transport"),
            p("Greaser Washer", "Transport"),
            p("Mechanic", "Transport"),
            p("Stores Officer", "Transport"),
            p("Upholster", "Transport"),
          ],
        },
        { advt: "03 of 2026", dept: "Various departments", posts: [p("Veterinary Pharmacist", AGRI), p("Assistant Compiler", "Finance")] },
        { advt: "02 of 2026", dept: "Jal Shakti", posts: n("Draftsman Civil") },
        { advt: "07 of 2025", dept: HEALTH, posts: n("Dresser / Junior Pharmacist") },
      ],
    },
    {
      id: "may-june",
      from: "2027-05",
      span: 2,
      short: "Class-IV, JE",
      shortSub: "MTS 2,863 posts",
      poster: { title: "Class-IV (MTS), Junior Engineer", text: "2,863 Class-IV posts. JE Civil and Mechanical" },
      kind: "written",
      when: "May–June 2027",
      stage: "Written exams",
      main: "Class-IV (MTS), Junior Engineer (Civil and Mechanical), Horticulture Technician",
      groups: [
        {
          advt: "09 of 2026",
          dept: "Various departments",
          posts: [
            { name: "Class-IV (MTS)", aka: "class 4 fourth class iv multi tasking staff", href: "/exams/class-iv-mts" },
            { name: "Sanitation Worker", href: "/exams/class-iv-mts" },
          ],
        },
        {
          advt: null,
          dept: "Public Works (R&B)",
          posts: [
            { name: "Junior Engineer (Civil)", advt: "11 of 2026", aka: "je", href: "/exams/junior-engineer-civil" },
            { name: "Junior Engineer (Mechanical)", advt: "10 of 2026", aka: "je", href: "/exams/junior-engineer-mechanical" },
          ],
        },
        {
          advt: "08 of 2026",
          dept: "Agriculture Production, Labour",
          link: { href: "/exams/advt-08-2026", label: "Posts, eligibility and dates of Advt 08" },
          posts: [p("Horticulture Technician Grade-IV", AGRI), p("Senior Canning Attendant", AGRI), p("Supervisor", "Labour")],
        },
        {
          advt: "07 of 2026",
          dept: "DMRRR",
          posts: [...n("Sub-Inspector", "Junior Statistical Assistant"), { name: "Motor Vehicle Traffic Assistant", aka: "mvta" }, ...n("Draftsman (Civil)", "Junior Librarian", "Library Assistant", "Depot Assistant")],
        },
        { advt: "06 of 2026", dept: "Public Works (R&B)", posts: n("Draftsman Civil", "Works Supervisor") },
      ],
    },
    {
      id: "jul-aug",
      from: "2027-07",
      span: 2,
      short: "Library, Computer Asst",
      shortSub: "Electrician",
      poster: { title: "Library and Computer Assistant", text: "Electrician, Plumber, Machineman, Weaver" },
      kind: "written",
      when: "July–August 2027",
      stage: "Written exams",
      main: "Computer Assistant, Library Assistant, Electrician, Plumber, Machineman and more",
      groups: [
        {
          advt: "04 of 2026",
          dept: "Various departments",
          link: { href: "/notifications/jkssb-advt-04-2026-apply-dates", label: "How to apply: open until 14 January 2027" },
          posts: [
            p("Computer Assistant", HIGHER_ED),
            p("Library Assistant", HIGHER_ED),
            p("Library Assistant", "Law, Justice & Parliamentary Affairs"),
            p("Laboratory Assistant", "Home Department", "lab"),
            p("Laboratory Attendant", "Home Department", "lab"),
            p("Junior Storekeeper", "Home Department"),
            p("Electrician Grade-II", "Home Department"),
            p("Electrician", AGRI),
            p("Plumber Grade-II", "Home Department"),
            p("Plumber-II", HIGHER_ED),
            p("Plumber", AGRI),
            p("Mistry", HIGHER_ED),
            p("Tailor", "Home Department"),
            p("Senior Horticulture Technician", AGRI),
            p("Refrigerator Mechanic", AGRI),
            p("Boiler Mechanic", AGRI),
            p("Incubator Mechanic", AGRI),
            p("Junior Grader", AGRI),
            p("Assistant Extension Officer", INDUSTRIES),
            p("Loan Inspector", INDUSTRIES),
            p("Inspector Induscos", INDUSTRIES),
            p("Technical Assistant", INDUSTRIES),
            p("Quality Control Supervisor", INDUSTRIES),
            p("Supervisor Common Facility Centre", INDUSTRIES),
            p("Caretaker", INDUSTRIES),
            p("Head Weaver", INDUSTRIES),
            p("Weaver", INDUSTRIES),
            p("Dyeing Master", INDUSTRIES),
            p("Dyeing Instructor", INDUSTRIES),
            p("Assistant Jobber", INDUSTRIES),
            p("Fitter", INDUSTRIES),
            p("Machineman / Assistant Machineman", ARI),
            p("Binder (Jr. Scale)", ARI),
            p("Press Mechanic (Jr. Scale)", ARI),
            p("Lathe Runner", ARI),
            p("Copy Holder", ARI),
          ],
        },
      ],
    },
    {
      id: "aug-sep",
      from: "2027-08",
      span: 2,
      short: "New SI and Constable",
      shortSub: "X-Ray Tech, Driver",
      poster: { title: "New JK Police SI and Constable", text: "X-Ray Technician, Driver and Warder Driver too" },
      kind: "written",
      when: "August–September 2027",
      stage: "Written exams",
      main: "New JK Police Sub-Inspector and Constable posts, Advt 12 (X-Ray Technician, Driver and more)",
      groups: [
        { advt: null, dept: "Home Department · new posts", posts: NEW_POLICE },
        {
          advt: "12 of 2026",
          dept: "Various departments",
          posts: [{ name: "X-Ray Technician, Driver, Warder Driver & more", aka: "xray multiple posts", href: "/notifications/jkssb-advt-12-2026-notification" }],
        },
      ],
    },
    {
      id: "oct-nov",
      from: "2027-10",
      span: 2,
      short: "PET",
      shortSub: "New police posts",
      poster: { title: "New police posts", text: "SI and Constable physical test" },
      kind: "physical",
      when: "October–November 2027",
      stage: "Physical tests (PET/PST)",
      main: "New JK Police Sub-Inspector and Constable posts",
      groups: [{ advt: null, dept: "Home Department · new posts", posts: NEW_POLICE }],
    },
    {
      id: "nov-dec",
      from: "2027-11",
      span: 2,
      short: "Junior Assistant",
      shortSub: "409 posts",
      poster: { title: "Junior Assistant", text: "409 posts in 11 departments" },
      kind: "written",
      when: "November–December 2027",
      stage: "Written exam",
      main: "Junior Assistant (skill test in January 2028)",
      groups: [{ advt: "13 of 2026", dept: "Various departments", posts: [JUNIOR_ASSISTANT] }],
    },
    {
      id: "jan-2028",
      from: "2028-01",
      span: 1,
      short: "JA skill test",
      poster: { title: "Skill test", text: "Junior Assistant" },
      kind: "physical",
      when: "January 2028",
      stage: "Skill test",
      main: "Junior Assistant",
      groups: [{ advt: "13 of 2026", dept: "Various departments", posts: [JUNIOR_ASSISTANT] }],
    },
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

export interface PlanEntry {
  name: string;
  when: string;
  stage: string;
  detail: string;
  href?: string;
  /** Lower-case text the search looks in. */
  text: string;
}

/** Every post of the calendar as one flat list, for the search box. */
export function planEntries(): PlanEntry[] {
  return annualCalendar.periods.flatMap((period) =>
    period.groups.flatMap((g) =>
      g.posts.map((post) => {
        const advt = post.advt ?? g.advt;
        const dept = post.dept ?? g.dept;
        return {
          name: post.name,
          when: period.when,
          stage: period.stage,
          detail: [advt ? `Advt ${advt}` : null, dept].filter(Boolean).join(" · "),
          href: post.href ?? g.link?.href,
          text: `${post.name} ${post.aka ?? ""} ${dept} ${advt ? `advt ${advt}` : ""}`.toLowerCase(),
        };
      }),
    ),
  );
}
