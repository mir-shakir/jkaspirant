// Practice section: official previous-year papers turned into timed tests.
// Kept apart from the public information site on purpose: practice code and
// data live in src/practice and app/(practice), and only read public data
// (exam facts, past cut-offs), never change it.

import constable2024 from "./data/jkp-constable-2024.json";
import telecom2024 from "./data/jkp-constable-telecom-2024.json";
import photographer2024 from "./data/jkp-constable-photographer-2024.json";
import jeCivil2025 from "./data/jkssb-je-civil-2025.json";
import jeMech2023 from "./data/jkssb-je-mechanical-2023.json";
import jeCivil2023 from "./data/jkssb-je-civil-2023.json";
import juniorAssistant2026 from "./data/jkssb-junior-assistant-2026.json";
import mts2025 from "./data/jkssb-mts-2025.json";
import siFinance2024 from "./data/jkssb-si-finance-2024.json";
import faa2024 from "./data/jkssb-faa-2024.json";
import wildlife2026 from "./data/jkssb-wildlife-guard-2026.json";
import fieldForest2026 from "./data/jkssb-field-assistant-forest-2026.json";
import driver2026 from "./data/jkssb-driver-2026.json";
import classIvMock1 from "./data/jkssb-class-iv-mock-1.json";
import classIvMock2 from "./data/jkssb-class-iv-mock-2.json";
import warderMock1 from "./data/jkssb-warder-mock-1.json";
import juniorPharmacistMock1 from "./data/jkssb-junior-pharmacist-mock-1.json";
import matric2023 from "./data/jkssb-matric-level-2023.json";
import matric19May2024 from "./data/jkssb-matric-level-19-may-2024.json";
import matric23May2024 from "./data/jkssb-matric-level-23-may-2024.json";
import staffNurse2026 from "./data/jkssb-staff-nurse-2026.json";
import juniorStaffNurse2026 from "./data/jkssb-junior-staff-nurse-2026.json";
import mphw2026 from "./data/jkssb-mphw-2026.json";
import technicianLab2026 from "./data/jkssb-technician-lab-2026.json";
import sanitaryInspector2026 from "./data/jkssb-sanitary-inspector-2026.json";
import healthEducator2026 from "./data/jkssb-health-educator-2026.json";
import ophthalmic2026 from "./data/jkssb-junior-ophthalmic-technician-2026.json";
import theatre2026 from "./data/jkssb-junior-theatre-technician-2026.json";
import paramedical2026 from "./data/jkssb-paramedical-assistant-2026.json";
import stenographer2024 from "./data/jkssb-junior-stenographer-2024.json";
import nursingAid2026 from "./data/jkssb-nursing-aid-2026.json";
import storeClerk2026 from "./data/jkssb-junior-store-clerk-2026.json";

import { paperLabel, type Paper, type Question } from "./types";

export type { CutoffSource, Paper, Question } from "./types";
export { LETTERS, accepted, fmtDuration, isDropped, paperLabel, paperName } from "./types";

/** Sections in the order they first appear, with question counts. */
function sectionsOf(questions: Question[]): [string, number][] {
  const out: [string, number][] = [];
  for (const q of questions) {
    const s = out.find((x) => x[0] === q.section);
    if (s) s[1]++;
    else out.push([q.section, 1]);
  }
  return out;
}

const constableCommon = { series: "A", durationMin: 120, marksPerCorrect: 1, negative: 0.25 };

export const papers: Paper[] = [
  {
    slug: "jkssb-mts-2025",
    searchName: "JKSSB MTS",
    title: "JKSSB MTS 2025 question paper",
    post: "Multi-Tasking Staff (MTS), Gardener, Farash, Traffic Orderly, Masalchi and Khansama-III",
    year: 2025,
    heldOn: "2025-06-29",
    ...constableCommon,
    sections: sectionsOf(mts2025.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/SET-A%20MULTIPE%20POSTS.pdf",
    answerKeys: [
      { label: "Provisional answer key (29.06.2025)", url: "https://jkssb.nic.in/Pdf/PROV_ANS_KEY_29.06.2025.pdf" },
      { label: "Final answer key (04.08.2025)", url: "https://jkssb.nic.in/Pdf/Final_answerkey_29062025_05082025.pdf" },
    ],
    forExams: ["class-iv-mts"],
    cutoffs: [],
    questions: mts2025.questions as Question[],
  },
  {
    slug: "jkssb-class-iv-mock-test-1",
    searchName: "JKSSB Class-IV (MTS) Mock Test 1",
    title: "JKSSB Class-IV (MTS) Mock Test 1",
    post: "Class-IV (MTS)",
    year: 2026,
    heldOn: "2026-12-23",
    mock: true,
    ...constableCommon,
    sections: sectionsOf(classIvMock1.questions as Question[]),
    questionPdf: "",
    answerKeys: [],
    forExams: ["class-iv-mts"],
    cutoffs: [],
    questions: classIvMock1.questions as Question[],
  },
  {
    slug: "jkssb-class-iv-mock-test-2",
    searchName: "JKSSB Class-IV (MTS) Mock Test 2",
    title: "JKSSB Class-IV (MTS) Mock Test 2",
    post: "Class-IV (MTS)",
    year: 2026,
    heldOn: "2026-12-23",
    mock: true,
    ...constableCommon,
    sections: sectionsOf(classIvMock2.questions as Question[]),
    questionPdf: "",
    answerKeys: [],
    forExams: ["class-iv-mts"],
    cutoffs: [],
    questions: classIvMock2.questions as Question[],
  },
  {
    slug: "jkssb-matric-level-19-may-2024",
    searchName: "JKSSB Matric Level (19 May)",
    title: "JKSSB Matric Level (19 May) 2024 question paper",
    post: "Matric Level posts of different departments",
    year: 2024,
    heldOn: "2024-05-19",
    ...constableCommon,
    sections: sectionsOf(matric19May2024.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/SET-A%20MATRIC%20LEVEL%20EXAM%2019-05-2024.pdf",
    answerKeys: [
      { label: "Provisional answer key (19.05.2024)", url: "https://jkssb.nic.in/Pdf/Answer_Key_Notice_19052024.pdf" },
      { label: "Final answer key (10.06.2024)", url: "https://jkssb.nic.in/Pdf/Final_Answer_Key_19052024_10062024.pdf" },
    ],
    forExams: ["class-iv-mts"],
    cutoffs: [],
    questions: matric19May2024.questions as Question[],
  },
  {
    slug: "jkssb-matric-level-23-may-2024",
    searchName: "JKSSB Matric Level (23 May)",
    title: "JKSSB Matric Level (23 May) 2024 question paper",
    post: "Matric Level posts of different departments",
    year: 2024,
    heldOn: "2024-05-23",
    ...constableCommon,
    sections: sectionsOf(matric23May2024.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/SET-A%20MATRIC%20LEVEL%20EXAM%2023-05-2024.pdf",
    answerKeys: [
      { label: "Provisional answer key (23.05.2024)", url: "https://jkssb.nic.in/Pdf/Notice_Answer_key_23052024.pdf" },
      { label: "Final answer key (10.06.2024)", url: "https://jkssb.nic.in/Pdf/Final_Answer_Key_23052024_10062024.pdf" },
    ],
    forExams: ["class-iv-mts"],
    note: "20 of them are on employability and workplace skills, which the MTS syllabus doesn't have.",
    cutoffs: [],
    questions: matric23May2024.questions as Question[],
  },
  {
    slug: "jkssb-matric-level-2023",
    searchName: "JKSSB Matric Level",
    title: "JKSSB Matric Level 2023 question paper",
    post: "Matric Level posts of different departments",
    year: 2023,
    heldOn: "2023-11-05",
    ...constableCommon,
    sections: sectionsOf(matric2023.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/SET-A%20MATRIC%20LEVEL%20EXAM%2005-11-2023.pdf",
    answerKeys: [
      { label: "Provisional answer key (05.11.2023)", url: "https://jkssb.nic.in/Pdf/Provisional_Answer_Key_Notice_Matric_Level_Posts_05112023.pdf" },
      { label: "Final answer key (19.11.2023)", url: "https://jkssb.nic.in/Pdf/Final_Answer_Key_Matric_Level_Posts_19112023.pdf" },
    ],
    forExams: ["class-iv-mts"],
    note: "16 of them are on employability and workplace skills, which the MTS syllabus doesn't have. JKSSB dropped questions 1 and 3.",
    cutoffs: [],
    questions: matric2023.questions as Question[],
  },
  {
    slug: "jkssb-junior-assistant-2026",
    searchName: "JKSSB Junior Assistant",
    title: "JKSSB Junior Assistant 2026 question paper",
    post: "Junior Assistant, various departments (Advt 08 of 2025)",
    year: 2026,
    heldOn: "2026-04-19",
    ...constableCommon,
    durationMin: 80,
    sections: sectionsOf(juniorAssistant2026.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/JuniorAssistant.pdf",
    answerKeys: [
      { label: "Provisional answer key (19.04.2026)", url: "https://jkssb.nic.in/Pdf/PROV_ANS_KEY_19042026.pdf" },
      { label: "Final answer key (24.06.2026)", url: "https://jkssb.nic.in/Pdf/FinalAnswerKeyJunior_Assistant_24062026.pdf" },
    ],
    forExams: ["junior-assistant"],
    cutoffs: [],
    questions: juniorAssistant2026.questions as Question[],
  },
  {
    slug: "jkssb-si-finance-2024",
    searchName: "JKSSB Sub-Inspector (Finance)",
    title: "JKSSB Sub-Inspector (Finance) 2024 question paper",
    post: "Sub-Inspector, Finance Department",
    year: 2024,
    heldOn: "2024-03-10",
    ...constableCommon,
    sections: sectionsOf(siFinance2024.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/SET-A%20SUB-INSPECTOR%20(FINANCE)%2010-03-2024.pdf",
    answerKeys: [
      { label: "Provisional answer key (10.03.2024)", url: "https://jkssb.nic.in/Pdf/Sub_Inspector_provisional_answer_key_10032024.pdf" },
      { label: "Final answer key (28.03.2024)", url: "https://jkssb.nic.in/Pdf/Final_Answer_Key_28032024.pdf" },
    ],
    forExams: [],
    group: "Finance department",
    cutoffs: [],
    questions: siFinance2024.questions as Question[],
  },
  {
    slug: "jkssb-faa-2024",
    searchName: "JKSSB FAA",
    title: "JKSSB Accounts Assistant (Finance) 2024 question paper",
    post: "Accounts Assistant, Finance Department",
    year: 2024,
    heldOn: "2024-01-28",
    ...constableCommon,
    sections: sectionsOf(faa2024.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/SET-A%20ACCOUNT%20ASSISTANT%20(FINANCE)%2028-01-2024.pdf",
    answerKeys: [
      { label: "Provisional answer key (28.01.2024)", url: "https://jkssb.nic.in/Pdf/Provisional_Answer_Key_28012024.pdf" },
      { label: "Final answer key (09.02.2024)", url: "https://jkssb.nic.in/Pdf/FINAL_ANSWER_KEY_FAA_09022024.pdf" },
    ],
    forExams: ["finance-accounts-assistant"],
    group: "Finance department",
    note: "JKSSB dropped six of them (19, 57, 64, 77, 86 and 89) after objections.",
    cutoffs: [],
    questions: faa2024.questions as Question[],
  },
  {
    slug: "jkssb-wildlife-guard-2026",
    searchName: "JKSSB Wildlife Guard",
    title: "JKSSB Wildlife Guard 2026 question paper",
    post: "Wildlife Guard, Forest, Ecology and Environment Department",
    year: 2026,
    heldOn: "2026-03-08",
    ...constableCommon,
    sections: sectionsOf(wildlife2026.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/wildlifeGuard.pdf",
    answerKeys: [
      { label: "Provisional answer key (08.03.2026)", url: "https://jkssb.nic.in/Pdf/PROV_ANSKEY_08032026.pdf" },
      { label: "Final answer key (28.04.2026)", url: "https://jkssb.nic.in/Pdf/Final_Answer_Key_Wildlife_Guard_08032026_28042026.pdf" },
    ],
    forExams: [],
    group: "Forest department",
    cutoffs: [],
    questions: wildlife2026.questions as Question[],
  },
  {
    slug: "jkssb-field-assistant-forest-2026",
    searchName: "JKSSB Field Assistant (Forest)",
    title: "JKSSB Field Assistant (Forest) 2026 question paper",
    post: "Field Assistant, Forest, Ecology and Environment Department",
    year: 2026,
    heldOn: "2026-05-20",
    ...constableCommon,
    sections: sectionsOf(fieldForest2026.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/FIELDASSISTANT.pdf",
    answerKeys: [
      { label: "Provisional answer key (20.05.2026)", url: "https://jkssb.nic.in/Pdf/Provisional_answerKey_20052026.pdf" },
      { label: "Final answer key (23.06.2026)", url: "https://jkssb.nic.in/Pdf/Final_Answerkey_FieldAssistant_23062026.pdf" },
    ],
    forExams: [],
    group: "Forest department",
    cutoffs: [],
    questions: fieldForest2026.questions as Question[],
  },
  {
    slug: "jkssb-driver-2026",
    searchName: "JKSSB Driver",
    title: "JKSSB Driver 2026 question paper",
    post: "Driver / Driver-II / Driver Grade-II, various departments",
    year: 2026,
    heldOn: "2026-10-18",
    ...constableCommon,
    sections: sectionsOf(driver2026.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/DRIVER_2026.pdf",
    answerKeys: [
      { label: "Provisional answer key (18.10.2026)", url: "https://jkssb.nic.in/Pdf/PROV_ANSKEY_18102026.pdf" },
      { label: "Final answer key (28.10.2026)", url: "https://jkssb.nic.in/Pdf/Final_answerkey_28102026.pdf" },
    ],
    forExams: [],
    group: "Driver",
    openings: [
      { title: "Driver, Rural Development: 55 posts", sub: "Forms from 22 February to 23 March 2027", href: "/notifications/jkssb-panchayat-secretary-driver-recruitment-2026" },
      { title: "Driver, five departments: 46 posts", sub: "Forms from 19 January to 17 February 2027", href: "/notifications/jkssb-advt-12-2026-notification" },
    ],
    cutoffs: [],
    questions: driver2026.questions as Question[],
  },
  {
    slug: "jkssb-warder-mock-test-1",
    searchName: "JKSSB Warder Mock Test 1",
    title: "JKSSB Warder Mock Test 1",
    post: "Warder (Prisons)",
    year: 2027,
    heldOn: "2026-12-28",
    mock: true,
    written: {
      syllabus: "JKSSB's JK Police Constable syllabus",
      why: "JKSSB hasn't published the Warder syllabus yet. This test follows its syllabus for JK Police Constable, the closest Home Department exam at Matric level.",
      keywords: ["JKSSB Warder mock test", "JKSSB Warder mock test free", "Warder practice test JKSSB", "JK Prisons Warder question paper"],
    },
    ...constableCommon,
    sections: sectionsOf(warderMock1.questions as Question[]),
    questionPdf: "",
    answerKeys: [],
    forExams: ["warder"],
    cutoffs: [],
    questions: warderMock1.questions as Question[],
  },
  {
    slug: "jkssb-junior-pharmacist-mock-test-1",
    searchName: "JKSSB Junior Pharmacist Mock Test 1",
    title: "JKSSB Junior Pharmacist Mock Test 1",
    post: "Junior Pharmacist",
    year: 2027,
    heldOn: "2027-01-01",
    mock: true,
    written: {
      syllabus: "JKSSB's Junior Pharmacist syllabus",
      why: "JKSSB hasn't published the syllabus for the 211 new posts yet. This test follows its official Junior Pharmacist syllabus of August 2025, with the same marks for each section.",
      keywords: ["JKSSB Junior Pharmacist mock test", "JKSSB Pharmacist question paper", "Junior Pharmacist practice test JKSSB", "JKSSB Junior Pharmacist previous paper"],
    },
    ...constableCommon,
    sections: sectionsOf(juniorPharmacistMock1.questions as Question[]),
    questionPdf: "",
    answerKeys: [],
    forExams: ["junior-pharmacist"],
    cutoffs: [],
    questions: juniorPharmacistMock1.questions as Question[],
  },
  {
    slug: "jkp-constable-2024",
    searchName: "JKP Constable",
    title: "JKP Constable 2024 question paper",
    post: "Constable (Executive Police / Armed / IRP / SDRF), Home Department",
    year: 2024,
    heldOn: "2024-12-01",
    series: "A",
    durationMin: 120,
    marksPerCorrect: 1,
    negative: 0.25,
    sections: [
      ["General English", 25],
      ["General Knowledge & Current Affairs", 25],
      ["General Knowledge of J&K", 10],
      ["Numerical & Reasoning Ability", 25],
      ["Basic Concepts of Computers", 15],
    ],
    questionPdf: "https://jkssb.nic.in/Pdf/SET-A%20CONSTABLE%2001-12-2024_0001.pdf",
    answerKeys: [
      { label: "Provisional answer key (01.12.2024)", url: "https://jkssb.nic.in/Pdf/Provisional_Answer_Key_01122024.pdf" },
      { label: "Final answer key (15.01.2025)", url: "https://jkssb.nic.in/Pdf/Answer_Key_Constable_15012025.pdf" },
    ],
    forExams: ["constable-executive", "constable-armed-irp-sdrf", "jkp-constable-2027", "warder"],
    cutoffs: [
      { examSlug: "constable-executive", name: "Executive" },
      { examSlug: "constable-armed-irp-sdrf", name: "" },
    ],
    questions: constable2024.questions as Question[],
  },
  {
    slug: "jkp-constable-telecom-2024",
    searchName: "JKP Constable Telecom",
    title: "JKP Constable (Telecommunication) 2024 question paper",
    post: "Constable (Telecommunication), Home Department",
    year: 2024,
    heldOn: "2024-12-08",
    ...constableCommon,
    sections: sectionsOf(telecom2024.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/SET-A%20CONSTABLE%20TELECOMMUNICATIONS%2008-12-2024.pdf",
    answerKeys: [
      { label: "Provisional answer key (08.12.2024)", url: "https://jkssb.nic.in/Pdf/Provisional_Answer_Key_08122024.pdf" },
      { label: "Final answer key (20.01.2025)", url: "https://jkssb.nic.in/Pdf/FAk_Telecommunications_20012025.pdf" },
    ],
    forExams: ["constable-telecom-photographer", "jkp-constable-2027"],
    cutoffs: [{ examSlug: "constable-telecom-photographer", name: "", tables: ["Constable (Telecommunication)"] }],
    questions: telecom2024.questions as Question[],
  },
  {
    slug: "jkp-constable-photographer-2024",
    searchName: "JKP Constable Photographer",
    title: "JKP Constable (Photographer) 2024 question paper",
    post: "Constable (Photographer), Home Department",
    year: 2024,
    heldOn: "2024-12-22",
    ...constableCommon,
    sections: sectionsOf(photographer2024.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/QP%20Series%20A%20Constable%20(Photography)%2022.12.2024.pdf",
    answerKeys: [
      { label: "Provisional answer key (22.12.2024)", url: "https://jkssb.nic.in/Pdf/Provisional_Answer_Key_22122024.pdf" },
      { label: "Final answer key (20.01.2025)", url: "https://jkssb.nic.in/Pdf/FAK_Photographer_20012025.pdf" },
    ],
    forExams: ["constable-telecom-photographer", "jkp-constable-2027"],
    cutoffs: [],
    questions: photographer2024.questions as Question[],
  },
  {
    slug: "jkssb-je-civil-2025",
    searchName: "JKSSB JE Civil",
    title: "JKSSB Junior Engineer (Civil) 2025 question paper",
    post: "Junior Engineer (Civil), Public Works (R&B) / Jal Shakti Department",
    year: 2025,
    heldOn: "2025-11-02",
    ...constableCommon,
    sections: sectionsOf(jeCivil2025.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/Civil_30122025.pdf",
    answerKeys: [
      { label: "Provisional answer key (02.11.2025)", url: "https://jkssb.nic.in/Pdf/Provisional_ans_key_civil_02112025.pdf" },
      { label: "Final answer key (24.11.2025)", url: "https://jkssb.nic.in/Pdf/Final_answer_key_civil_24112025.pdf" },
    ],
    forExams: ["junior-engineer-civil"],
    cutoffs: [{ examSlug: "junior-engineer-civil", name: "" }],
    questions: jeCivil2025.questions as Question[],
  },
  {
    slug: "jkssb-je-civil-2023",
    searchName: "JKSSB JE Civil",
    title: "JKSSB Junior Engineer (Civil) 2023 question paper",
    post: "Junior Engineer (Civil), Public Works (R&B) Department",
    year: 2023,
    heldOn: "2023-11-19",
    ...constableCommon,
    sections: sectionsOf(jeCivil2023.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/SET-A%20J.E%20(CIVIL)%2019-11-2023_0001.pdf",
    answerKeys: [
      { label: "Provisional answer key (19.11.2023)", url: "https://jkssb.nic.in/Pdf/Provisional_Answer_Key_for_the_post_of_JE_Civil_06_of_2022_19112023.pdf" },
      { label: "Final answer key (07.12.2023)", url: "https://jkssb.nic.in/Pdf/Final_Answer_Key_Notice_JE_Civil_07122023.pdf" },
    ],
    forExams: ["junior-engineer-civil"],
    // The site's JE Civil cut-offs are from the 2025 recruitment, not this one.
    cutoffs: [],
    questions: jeCivil2023.questions as Question[],
  },
  {
    slug: "jkssb-je-mechanical-2023",
    searchName: "JKSSB JE Mechanical",
    title: "JKSSB Junior Engineer (Mechanical) 2023 question paper",
    post: "Junior Engineer (Mechanical), Public Works (R&B) Department",
    year: 2023,
    heldOn: "2023-10-01",
    ...constableCommon,
    // JKSSB's scan skips printed pages 18–19, so the test runs 113 questions at a minute each.
    durationMin: 113,
    note: "JKSSB's published copy is missing printed pages 18–19 (questions 64–70), so this test has 113 questions and 113 minutes.",
    sections: sectionsOf(jeMech2023.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/SET-A%20JUNIOR%20ENGINEER%20MECHANICAL%2001-10-2023_0001.pdf",
    answerKeys: [
      { label: "Provisional answer key (01.10.2023)", url: "https://jkssb.nic.in/Pdf/Answer_key_notice_JE_Mechanical_01102023.pdf" },
      { label: "Final answer key (12.10.2023)", url: "https://jkssb.nic.in/Pdf/REVISED_ANSWER_KEY_JE_MECH_12102023.pdf" },
    ],
    forExams: ["junior-engineer-mechanical"],
    cutoffs: [],
    questions: jeMech2023.questions as Question[],
  },
  {
    slug: "jkssb-staff-nurse-2026",
    searchName: "JKSSB Staff Nurse",
    title: "JKSSB Staff Nurse Grade-II 2026 question paper",
    post: "Staff Nurse Grade-II, Health & Medical Education Department (Advt 07 of 2025)",
    year: 2026,
    heldOn: "2026-07-12",
    ...constableCommon,
    sections: sectionsOf(staffNurse2026.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/JUNIOR_STAFF_NURSE_G-II_2026.pdf",
    answerKeys: [
      { label: "Provisional answer key (12.07.2026)", url: "https://jkssb.nic.in/Pdf/Provisional_AnswerKey_12072026.pdf" },
      { label: "Final answer key (05.08.2026)", url: "https://jkssb.nic.in/Pdf/Final_AnswerKey_05082026.pdf" },
    ],
    forExams: ["staff-nurse-grade-2", "junior-staff-nurse"],
    cutoffs: [],
    questions: staffNurse2026.questions as Question[],
  },
  {
    slug: "jkssb-junior-staff-nurse-2026",
    searchName: "JKSSB Junior Staff Nurse",
    title: "JKSSB Junior Staff Nurse 2026 question paper",
    post: "Junior Staff Nurse / Junior Male Nurse, Health & Medical Education Department (Advt 07 of 2025)",
    year: 2026,
    heldOn: "2026-06-28",
    ...constableCommon,
    sections: sectionsOf(juniorStaffNurse2026.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/JUNIOR_STAFF_NURSE_2026.pdf",
    answerKeys: [
      { label: "Provisional answer key (28.06.2026)", url: "https://jkssb.nic.in/Pdf/PROV_ANSKEY_28062026.pdf" },
      { label: "Final answer key (04.08.2026)", url: "https://jkssb.nic.in/Pdf/Final_Answerkey_04082026.pdf" },
    ],
    forExams: ["junior-staff-nurse", "staff-nurse-grade-2"],
    cutoffs: [],
    questions: juniorStaffNurse2026.questions as Question[],
  },
  {
    slug: "jkssb-nursing-aid-2026",
    searchName: "JKSSB Nursing Aid",
    title: "JKSSB Nursing Aid (CSSD Attendant) 2026 question paper",
    post: "CSSD Attendant / Nursing Aid Grade-III, Health & Medical Education Department (Advt 07 of 2025)",
    year: 2026,
    heldOn: "2026-10-25",
    ...constableCommon,
    sections: sectionsOf(nursingAid2026.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/CSSD_Attendant_Nursing_GIII_2026.pdf",
    answerKeys: [
      { label: "Provisional answer key (25.10.2026)", url: "https://jkssb.nic.in/Pdf/PROVANSKEY_25102026.pdf" },
      { label: "Final answer key (06.11.2026)", url: "https://jkssb.nic.in/Pdf/Final_Answer_Key_25102026.pdf" },
    ],
    forExams: ["nursing-aid"],
    cutoffs: [],
    questions: nursingAid2026.questions as Question[],
  },
  {
    slug: "jkssb-mphw-2026",
    searchName: "JKSSB MPHW",
    title: "JKSSB MPHW (FMPHW and MMPHW) 2026 question paper",
    post: "Female and Male Multi-Purpose Health Worker, Health & Medical Education Department (Advt 07 of 2025)",
    year: 2026,
    heldOn: "2026-10-11",
    ...constableCommon,
    sections: sectionsOf(mphw2026.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/FMPW_MALE_MULTIPURPOSE_2026.pdf",
    answerKeys: [
      { label: "Provisional answer key (11.10.2026)", url: "https://jkssb.nic.in/Pdf/PROV_ANSKEY_11102026.pdf" },
      { label: "Final answer key (27.10.2026)", url: "https://jkssb.nic.in/Pdf/notice1_27102026.pdf" },
    ],
    forExams: ["mphw"],
    cutoffs: [],
    questions: mphw2026.questions as Question[],
  },
  {
    slug: "jkssb-technician-lab-2026",
    searchName: "JKSSB Lab Technician G-II",
    title: "JKSSB Technician G-II (Lab and Medical Group) 2026 question paper",
    post: "Technician G-II (Lab Group) and (Medical Group), Health & Medical Education Department (Advt 07 of 2025)",
    year: 2026,
    heldOn: "2026-10-07",
    ...constableCommon,
    sections: sectionsOf(technicianLab2026.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/Technician%20G_II_2026.pdf",
    answerKeys: [
      { label: "Provisional answer key (07.10.2026)", url: "https://jkssb.nic.in/Pdf/PROV_ANSKEY_07102026.pdf" },
      { label: "Final answer key (27.10.2026)", url: "https://jkssb.nic.in/Pdf/notice4_27102026.pdf" },
    ],
    forExams: ["junior-lab-technician", "advt-01-2026"],
    cutoffs: [],
    questions: technicianLab2026.questions as Question[],
  },
  {
    slug: "jkssb-sanitary-inspector-2026",
    searchName: "JKSSB Sanitary Inspector",
    title: "JKSSB Sanitary Inspector 2026 question paper",
    post: "Sanitary Inspector, Health & Medical Education Department (Advt 07 of 2025)",
    year: 2026,
    heldOn: "2026-07-09",
    ...constableCommon,
    sections: sectionsOf(sanitaryInspector2026.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/SANITARY_INSPECTOR_2026.pdf",
    answerKeys: [
      { label: "Provisional answer key (09.07.2026)", url: "https://jkssb.nic.in/Pdf/Provisional_answerKey_09072026.pdf" },
      { label: "Final answer key (04.08.2026)", url: "https://jkssb.nic.in/Pdf/Final_Answerkey2_04082026.pdf" },
    ],
    forExams: ["sanitary-inspector"],
    cutoffs: [],
    questions: sanitaryInspector2026.questions as Question[],
  },
  {
    slug: "jkssb-health-educator-2026",
    searchName: "JKSSB Health Educator",
    title: "JKSSB Health Educator 2026 question paper",
    post: "Health Educator, Health & Medical Education Department (Advt 07 of 2025)",
    year: 2026,
    heldOn: "2026-11-01",
    ...constableCommon,
    sections: sectionsOf(healthEducator2026.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/HEALTH_EDUCATOR_22122026.pdf",
    answerKeys: [
      { label: "Provisional answer key (01.11.2026)", url: "https://jkssb.nic.in/Pdf/Provisional_AnswerKey_Health%20Educator_01112026.pdf" },
      { label: "Final answer key (06.11.2026)", url: "https://jkssb.nic.in/Pdf/Final_Answer_Key_01112026.pdf" },
    ],
    forExams: ["health-educator"],
    cutoffs: [],
    questions: healthEducator2026.questions as Question[],
  },
  {
    slug: "jkssb-junior-ophthalmic-technician-2026",
    searchName: "JKSSB Junior Ophthalmic Technician",
    title: "JKSSB Junior Ophthalmic Technician 2026 question paper",
    post: "Junior Ophthalmic Technician, Health & Medical Education Department (Advt 07 of 2025)",
    year: 2026,
    heldOn: "2026-07-09",
    ...constableCommon,
    sections: sectionsOf(ophthalmic2026.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/JUNIOR_OPHTHALMIC_TECHNICIAN_2026.pdf",
    answerKeys: [
      { label: "Provisional answer key (09.07.2026)", url: "https://jkssb.nic.in/Pdf/Provisional_answerKey_09072026.pdf" },
      { label: "Final answer key (04.08.2026)", url: "https://jkssb.nic.in/Pdf/Final_Answerkey2_04082026.pdf" },
    ],
    forExams: ["junior-ophthalmic-technician"],
    cutoffs: [],
    questions: ophthalmic2026.questions as Question[],
  },
  {
    slug: "jkssb-junior-theatre-technician-2026",
    searchName: "JKSSB Junior Theatre Technician",
    title: "JKSSB Junior Theatre Technician 2026 question paper",
    post: "Junior Theatre Technician, Health & Medical Education Department (Advt 07 of 2025)",
    year: 2026,
    heldOn: "2026-10-29",
    ...constableCommon,
    sections: sectionsOf(theatre2026.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/Jr_Theatre_Tecnican_2026.pdf",
    answerKeys: [
      { label: "Provisional answer key (29.10.2026)", url: "https://jkssb.nic.in/Pdf/PROV_ANSKEY_29102026.pdf" },
      { label: "Final answer key (06.11.2026)", url: "https://jkssb.nic.in/Pdf/Final_Answer_Key_29102026.pdf" },
    ],
    forExams: ["junior-theatre-technician"],
    cutoffs: [],
    questions: theatre2026.questions as Question[],
  },
  {
    slug: "jkssb-paramedical-assistant-2026",
    searchName: "JKSSB Para Medical Assistant",
    title: "JKSSB Para Medical Assistant 2026 question paper",
    post: "Para Medical Assistant, Health & Medical Education Department (Advt 07 of 2025)",
    year: 2026,
    heldOn: "2026-09-10",
    ...constableCommon,
    sections: sectionsOf(paramedical2026.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/PARAMEDICAL_ASSISTANT_2026.pdf",
    answerKeys: [
      { label: "Provisional answer key (10.09.2026)", url: "https://jkssb.nic.in/Pdf/prov_answer_10092026.pdf" },
      { label: "Final answer key (09.10.2026)", url: "https://jkssb.nic.in/Pdf/Final_AnsKey_BCG_PARA_%2010092026_09102026.pdf" },
    ],
    forExams: ["advt-08-2026"],
    cutoffs: [],
    questions: paramedical2026.questions as Question[],
  },
  {
    slug: "jkssb-junior-store-clerk-2026",
    searchName: "JKSSB Junior Store Clerk",
    title: "JKSSB Junior Store Clerk 2026 question paper",
    post: "Junior Store Clerk, Health & Medical Education Department (Advt 07 of 2025)",
    year: 2026,
    heldOn: "2026-06-24",
    ...constableCommon,
    sections: sectionsOf(storeClerk2026.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/JUNIOR_STORE_CLERK_2026.pdf",
    answerKeys: [
      { label: "Provisional answer key (24.06.2026)", url: "https://jkssb.nic.in/Pdf/PROV_ANSKEY_24062026.pdf" },
      { label: "Final answer key (03.08.2026)", url: "https://jkssb.nic.in/Pdf/Final_AnswerKey1_03082026.pdf" },
    ],
    forExams: ["advt-01-2026"],
    cutoffs: [],
    questions: storeClerk2026.questions as Question[],
  },
  {
    slug: "jkssb-junior-stenographer-2024",
    searchName: "JKSSB Junior Stenographer",
    title: "JKSSB Junior Stenographer 2024 question paper",
    post: "Junior Stenographer and Junior Scale Stenographer (Advts 04 of 2021, 05 of 2021 and 02 of 2022)",
    year: 2024,
    heldOn: "2024-12-31",
    ...constableCommon,
    durationMin: 60,
    sections: sectionsOf(stenographer2024.questions as Question[]),
    questionPdf: "https://jkssb.nic.in/Pdf/SET-A%20JR.%20STENOGRAPHER%2031-12-2024_0001.pdf",
    answerKeys: [
      { label: "Provisional answer key (31.12.2024)", url: "https://jkssb.nic.in/Pdf/PROVISIONAL_ANS_KEY_SHIFT_I_31122024.pdf" },
      { label: "Final answer key (17.03.2025)", url: "https://jkssb.nic.in/Pdf/Final_Answer_Key_Jr_Stenographer_Shift_I_17032025.pdf" },
    ],
    forExams: ["junior-stenographer", "junior-assistant"],
    cutoffs: [],
    questions: stenographer2024.questions as Question[],
  },
];

/** Bump when papers or answers change (sitemap lastModified). */
export const practiceUpdated = new Date("2026-12-31");

export const getPaper = (slug: string) => papers.find((p) => p.slug === slug) ?? null;
/** What the "continue your test" row needs to know about each paper. */
export const paperBriefs = papers.map((p) => ({ slug: p.slug, title: paperLabel(p), questions: p.questions.length, durationMin: p.durationMin }));
export const papersForExam = (examSlug: string) => papers.filter((p) => p.forExams.includes(examSlug));

/** Papers for the same exams as this one, closest first in the registry's order. */
export const relatedPapers = (p: Paper) => papers.filter((x) => x.slug !== p.slug && (x.forExams.some((e) => p.forExams.includes(e)) || (!!p.group && x.group === p.group)));

/** The practice list, grouped by what people are preparing for. A new kind of exam needs a line here. */
const GROUPS: { title: string; exams: string[] }[] = [
  { title: "Class-IV (MTS)", exams: ["class-iv-mts"] },
  { title: "Junior Assistant and Stenographer", exams: ["junior-assistant", "junior-stenographer"] },
  { title: "Health department", exams: ["junior-staff-nurse", "staff-nurse-grade-2", "mphw", "junior-lab-technician", "sanitary-inspector", "health-educator", "junior-ophthalmic-technician", "junior-theatre-technician", "advt-08-2026", "advt-01-2026"] },
  { title: "JK Police and Warder", exams: ["warder", "jkp-constable-2027", "constable-executive", "constable-armed-irp-sdrf", "constable-telecom-photographer", "sub-inspector", "sub-inspector-telecom"] },
  { title: "Junior Engineer", exams: ["junior-engineer-civil", "junior-engineer-mechanical"] },
];
export function paperGroups() {
  const used = new Set<string>();
  const out = GROUPS.map((g) => ({ title: g.title, papers: papers.filter((p) => !used.has(p.slug) && p.forExams.some((e) => g.exams.includes(e)) && used.add(p.slug)) }));
  const byGroup = new Map<string, Paper[]>();
  for (const p of papers) if (!used.has(p.slug)) byGroup.set(p.group ?? "Other papers", [...(byGroup.get(p.group ?? "Other papers") ?? []), p]);
  return [...out, ...Array.from(byGroup, ([title, list]) => ({ title, papers: list }))].filter((g) => g.papers.length > 0);
}
