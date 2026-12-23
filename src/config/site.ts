export const siteConfig = {
  name: "JK Aspirant",
  description:
    "Clear JKSSB exam updates from official notices: dates, posts, eligibility, past cut-offs and rank tools.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://jkaspirant.in",
  ogImage: "/og-default.png",
  // Our own channel: JKSSB updates only. Shown first everywhere (since 23 Dec 2026).
  telegramUrl: "https://t.me/jkaspirant_in",
  // Partner channel (run by a friend of the owner): free notes, PDFs and updates.
  notesChannelUrl: "https://t.me/JkExamSpark_jkssb",
  // Google Analytics 4 measurement ID (public by nature). Set NEXT_PUBLIC_GA_ID to "off" to disable.
  gaId: process.env.NEXT_PUBLIC_GA_ID === "off" ? "" : process.env.NEXT_PUBLIC_GA_ID || "G-FCTHK220S8",
  creator: "JK Aspirant",
  keywords: [
    "JKSSB",
    "Kashmir jobs",
    "JKSSB notifications",
    "JKSSB syllabus",
    "JKSSB previous papers",
    "JK government jobs",
  ],
} as const;

export const mainNav = [
  { href: "/notifications", label: "Updates" },
  { href: "/exams", label: "Exams" },
  { href: "/calendar", label: "Calendar" },
  { href: "/daily-quiz", label: "Quiz" },
  { href: "/tools", label: "Tools" },
] as const;
