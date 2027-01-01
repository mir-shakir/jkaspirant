import { siteConfig } from "@/config/site";
import { examStatus, liveExams } from "@/config/exams";
import { examStage, rankExams, cutoffPageExams, cutoffPageLists, toolHref } from "@/config/rank-predictor";
import { examFacts } from "@/content/exams";
import { resultName, resultSheets, resultState } from "@/content/results";
import { papers } from "@/practice/papers";
import { getAllPublishedNotifications } from "@/lib/queries/notifications";

// /llms.txt: a plain map of the site for AI assistants (ChatGPT, Perplexity, Gemini,
// Claude), built from the same config as the pages so it never goes stale.
export const revalidate = 3600;

const stageWords = { before: "rank predictor opens after the exam", held: "rank predictor open", key: "answer key out, rank predictor open" } as const;

export async function GET() {
  const u = (p: string) => `${siteConfig.url}${p}`;
  const updates = (await getAllPublishedNotifications()).slice(0, 12);
  const exams = Object.entries(liveExams).filter(([, e]) => !e.unlisted || !e.parts);

  const lines: string[] = [
    `# ${siteConfig.name}`,
    "",
    `> JKSSB exam updates for Jammu and Kashmir aspirants, taken only from official JKSSB notices (jkssb.nic.in): exam dates, admit cards, answer keys, posts by category, eligibility, previous year cut-offs, rank predictors with expected cut-offs, and official previous papers as free timed tests. Every page links the official notice. No ads, no sign-up.`,
    "",
    "Merit lists: JK Police Constable (Executive) has separate Jammu division and Kashmir division lists; Armed/IRP and SDRF are separate lists. Categories: OM (open merit), SC, ST-1, ST-2, OBC, RBA, ALC/IB, EWS.",
    "",
    "## Exams",
    ...exams.map(([slug, e]) => {
      const stage = examStage(slug);
      return `- [${e.title}](${u(`/exams/${slug}`)}): ${examStatus(e)}${e.posts ? `. ${e.posts.toLocaleString("en-IN")} posts` : ""}${stage ? `. ${stageWords[stage]}` : ""}`;
    }),
    "",
    "## Expected cut-offs and rank predictors",
    ...cutoffPageExams()
      .map((slug) => cutoffPageLists(slug)[0])
      .map((t) => {
        const name = examFacts[t.examSlug]?.title ?? liveExams[t.examSlug]?.title ?? t.fullName;
        return `- [${name} expected cut-off ${t.examDate.slice(0, 4)}](${u(`/exams/${t.examSlug}/expected-cut-off`)}): ${t.closedOn ? "final category-wise expected cut-offs for each merit list, from scores aspirants shared (rank predictor closed)" : `category-wise expected cut-off from scores aspirants share, and a rank predictor (${t.isOpen ? "open" : `opens ${t.opensOn ?? "after the exam"}`})`}`;
      }),
    ...rankExams.filter((t) => t.closedOn && toolHref(t).startsWith("/tools/")).map((t) => `- [${t.fullName} ${t.examDate.slice(0, 4)} rank predictor results](${u(`/tools/${t.toolSlug}`)}): closed; final shared scores and expected cut-offs`),
    "",
    "## Previous year cut-offs",
    `- [All previous cut-offs](${u("/cut-offs")}): official category-wise cut-offs from JKSSB final selection lists`,
    ...Object.values(examFacts)
      .filter((f) => f.pastCutoffs)
      .map((f) => `- [${f.title} previous year cut-off](${u(`/exams/${f.slug}/previous-cut-off`)}): ${f.pastCutoffs!.source}`),
    "",
    "## Latest updates",
    ...updates.map((n) => `- [${n.title}](${u(`/notifications/${n.slug}`)})${n.published_at ? `: ${n.published_at.slice(0, 10)}` : ""}`),
    `- [All updates](${u("/notifications")})`,
    "",
    `- [Daily JKSSB quiz](${u("/daily-quiz")}): ten quick questions every day on JKSSB syllabus subjects, each answer with a short explanation; free, no sign-up`,
    `- [JKSSB questions by topic](${u("/practice/topics")}): questions JKSSB has asked, sorted by topic, with answers`,
    "",
    "## Mock tests: official previous papers with answers",
    `Each page has every question with the answer from JKSSB's final key, and the same paper as a free timed test: negative marking, pause any time, and a detailed report (strong and weak topics, marks lost to wrong answers). No sign-up. [All mock tests](${u("/practice")})`,
    ...papers.map((p) => `- [${p.title}${p.mock ? "" : " with answers and mock test"}](${u(`/practice/${p.slug}`)}): ${p.questions.length} questions, ${p.mock ? "from real JKSSB papers in the latest MTS pattern" : `held ${p.heldOn}`}; practice for ${p.forExams.map((s) => examFacts[s]?.title ?? liveExams[s]?.title ?? s).join(", ")}`),
    `- [All official JKSSB question papers (PDF links)](${u("/previous-papers")})`,
    "",
    "## Tools",
    `- [JKSSB exam calendar 2027](${u("/calendar")}): JKSSB's official 2027 calendar (published 24 December 2026) month by month, with confirmed exam dates, admit cards and last dates`,
    `- [Age limit checker](${u("/tools/age-checker")}): which open JKSSB exams you can apply for`,
    ...resultSheets().map((s) =>
      resultState(s) === "out"
        ? `- [${s.title} result](${u(`/results/${s.slug}`)}): search by roll number or name`
        : `- [${resultName(s)} result ${s.examDate.slice(-4)}](${u(`/results/${s.slug}`)}): ${resultState(s) === "awaited" ? `not declared yet (exam ${s.examDate}); where it stands, past JKSSB result timings, and search by roll number or name on result day` : "declared; official PDF, search being added"}`,
    ),
    "",
    "## About",
    `- [About](${u("/about")}) · [Privacy](${u("/privacy")}) · [Contact](${u("/contact")})`,
    "",
  ];

  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
