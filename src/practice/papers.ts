// Practice section: official previous-year papers turned into timed tests.
// Kept apart from the public information site on purpose: practice code and
// data live in src/practice and app/(practice), and only read public data
// (exam facts, past cut-offs), never change it.

import constable2024 from "./data/jkp-constable-2024.json";

export type Question = {
  n: number;
  section: string;
  /** Text as printed. `[u]word[/u]` marks words underlined in the paper. */
  text: string;
  options: string[];
  /** Index into options of the official answer (final key). */
  answer: number;
  note?: string;
};

export type CutoffSource = {
  /** Exam facts slug whose pastCutoffs to compare against. */
  examSlug: string;
  /** Label prefix shown to users, e.g. "Executive". */
  name: string;
};

export type Paper = {
  slug: string;
  /** Name people search for, e.g. "JKP Constable". */
  searchName: string;
  title: string;
  post: string;
  year: number;
  heldOn: string;
  series: string;
  durationMin: number;
  marksPerCorrect: number;
  negative: number;
  sections: [string, number][];
  questionPdf: string;
  answerKeys: { label: string; url: string }[];
  /** Exam pages this paper prepares for (exam facts slugs). */
  forExams: string[];
  cutoffs: CutoffSource[];
  questions: Question[];
};

export const papers: Paper[] = [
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
    forExams: ["constable-executive", "constable-armed-irp-sdrf"],
    cutoffs: [
      { examSlug: "constable-executive", name: "Executive" },
      { examSlug: "constable-armed-irp-sdrf", name: "" },
    ],
    questions: constable2024.questions as Question[],
  },
];

export const getPaper = (slug: string) => papers.find((p) => p.slug === slug) ?? null;
export const papersForExam = (examSlug: string) => papers.filter((p) => p.forExams.includes(examSlug));

export const LETTERS = ["A", "B", "C", "D"];
