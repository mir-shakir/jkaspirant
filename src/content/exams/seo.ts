import { womenAnswer } from "@/components/exam/WomenCutoffs";
import { applyRules } from "@/components/exam/ExamFactsView";
import type { ExamFacts } from "./index";
import { fmtDuration } from "@/practice/types";

// Search titles, descriptions and FAQ answers built only from verified facts.

const fmt = (n: number) => n.toLocaleString("en-IN");

/** Search-friendly name: no "(518 posts)" suffix, "JKSSB" in front unless it's a JK Police post. */
function name(f: ExamFacts) {
  const t = f.title.replace(/\s*\(\d[\d,]* posts\)/, "");
  return t.startsWith("JK Police") ? t : `JKSSB ${t}`;
}

function examDate(f: ExamFacts) {
  return f.dates.filter(([k]) => k.startsWith("Exam")).map(([k, v]) => (k === "Exam date" ? v : `${v} (${k.replace(/^Exam \((.+)\)$/, "$1")})`));
}

/** "May–June 2027 (JKSSB calendar 2027); exact date to be notified" is a planned month, not a date. */
const PLANNED = / \(JKSSB calendar \d{4}\).*$/;
const isPlanned = (d: string[]) => d.some((x) => PLANNED.test(x));
const plannedMonths = (d: string[]) => d.map((x) => x.replace(PLANNED, "")).join(", ");

function year(f: ExamFacts) {
  const d = examDate(f).join(" ").match(/20\d\d/) ?? f.advert.date.match(/20\d\d/);
  return d ? d[0] : "";
}

/** "JK Police Constable (Executive)" -> "JKP Constable (Executive)": the short form people search. */
function shortName(f: ExamFacts) {
  return name(f).replace(/^JK Police /, "JKP ");
}

/**
 * Exams with a rank tool change title once the exam is held: searches move from
 * "exam date / admit card" to "answer key / expected cut-off". stage comes from
 * examStage() in src/config/rank-predictor.ts.
 */
export function examSeoTitle(f: ExamFacts, stage?: "before" | "held" | "key" | null) {
  if (stage === "key") return `${shortName(f)} Answer Key ${year(f)}, Expected Cut-off & Rank Predictor`;
  if (stage === "held") return `${shortName(f)} ${year(f)}: Expected Cut-off, Rank Predictor & Answer Key`;
  if (f.seoTitle) return f.seoTitle;
  const parts = [`${f.postsTotal.toLocaleString("en-IN")} Posts`, f.pattern ? "Exam Pattern" : "Eligibility", f.pastCutoffs ? "Cut-off" : "Dates"];
  return `${name(f)} ${year(f)}: ${parts.join(", ")}`;
}

export function examSeoDescription(f: ExamFacts, stage?: "before" | "held" | "key" | null) {
  const held = examDate(f).join(", ");
  if (f.seoDescription && stage !== "held" && stage !== "key") return f.seoDescription;
  if (stage === "key")
    return `${name(f)}: JKSSB's provisional answer key is out (exam held ${held}). Download it, check your score, then see the expected cut-off by category and predict your rank. ${fmt(f.postsTotal)} posts.`;
  if (stage === "held")
    return `${name(f)}: exam held ${held}. Expected cut-off by category and a rank predictor from the scores aspirants share. The answer key is posted here the day JKSSB releases it. ${fmt(f.postsTotal)} posts.`;
  const bits = [`${name(f)}: ${fmt(f.postsTotal)} posts (Advt ${f.advert.no}).`];
  const d = examDate(f).filter((x) => !/not announced/i.test(x));
  bits.push(!d.length ? "Exam date awaited." : isPlanned(d) ? `Exam planned for ${plannedMonths(d)}.` : `Exam on ${d.join(", ")}.`);
  if (f.pattern) bits.push(`${f.pattern.total} marks, −${f.pattern.negative} per wrong answer.`);
  if (f.expectedSyllabus && !f.pattern) bits.push(`Expected syllabus (${f.expectedSyllabus.sections.map((s) => s.name.replace(/^Basic /, "")).join(", ")}), previous papers, posts and eligibility.`);
  else if (f.pastCutoffs) bits.push("Category-wise posts and past cut-offs.");
  else bits.push("Category-wise posts, eligibility and fee.");
  return bits.join(" ");
}

export function examFaqJsonLd(f: ExamFacts) {
  const qa: [string, string][] = [];
  const d = examDate(f);
  qa.push([`When is the ${f.title} exam?`, isPlanned(d) ? `JKSSB's calendar plans it for ${plannedMonths(d)}. The exact date will come in a separate notice.` : d.length && !/not announced/i.test(d.join()) ? `JKSSB has scheduled it for ${d.join(", ")}.` : "JKSSB has not announced the exam date yet."]);
  // Open merit seats: the "Total" table if there is one, else the sum of all tables.
  const totalTable = f.postTables.find((t) => t.label === "Total" || t.label === "All posts");
  const om = f.postTables.length ? (totalTable ? totalTable.counts[0] : f.postTables.reduce((s, t) => s + t.counts[0], 0)) : null;
  qa.push([`How many posts are there in ${f.title}?`, `${fmt(f.postsTotal)} posts under Advertisement ${f.advert.no}${om !== null ? `, of which ${fmt(om)} are open merit (OM)` : ""}.`]);
  if (f.pattern) {
    const p = f.pattern;
    qa.push([
      `What is the ${f.title} exam pattern?`,
      `${p.questions ? `${p.questions} objective questions, ` : ""}${p.total} marks${p.durationMin ? `, ${fmtDuration(p.durationMin)}` : ""}, with ${p.negative} marks deducted for each wrong answer. Sections: ${p.sections.map(([s, n]) => `${s} (${n})`).join(", ")}.`,
    ]);
  }
  for (const s of f.syllabus?.sections.filter((x) => x.name.startsWith("Technical: ")) ?? [])
    qa.push([`What is the technical syllabus for ${s.name.slice(11)} (${s.marks} marks)?`, s.topics.map(([k, v]) => (k ? `${k}: ${v}` : v)).join(" ")]);
  if (f.expectedSyllabus && !f.pattern) {
    const x = f.expectedSyllabus;
    qa.push([`What is the syllabus for ${f.title}?`, `JKSSB has not published it yet. ${x.source.split(",")[0].replace("JKSSB notice", "The closest official syllabus, from JKSSB's notice")}, has ${x.paper.replace(" · ", " and ")}: ${x.sections.map((s) => `${s.name} (${s.marks} marks)`).join(", ")}.`]);
  }
  if (f.qualification?.length) qa.push([`What is the qualification for ${f.title}?`, f.qualification.map(([k, v]) => (k ? `${k}: ${v}` : v)).join(" ")]);
  const rules = applyRules(f);
  if (rules.length) qa.push([`Can I apply for ${f.title} if my result is awaited?`, `No. ${rules[0]}`]);
  if (f.age?.rows?.length) qa.push([`What is the age limit for ${f.title}?`, `As on ${f.age.asOn}: ${f.age.rows.map(([k, v]) => `maximum ${v} for ${k}`).join("; ")}${f.age.min ? `; minimum ${f.age.min}` : ""}.`]);
  if (f.fee?.length) qa.push([`What is the application fee for ${f.title}?`, f.fee.map(([k, v]) => `${v} for ${k}`).join(", ") + "."]);
  const sl = f.lastShortlist?.rows.find((r) => r[0] === "OM");
  if (f.lastShortlist && sl?.[1])
    qa.push([`How many marks were needed in the last ${f.title} exam?`, `In the exam of ${f.lastShortlist.held}, the lowest open merit (OM) marks called for document verification were ${sl[1]} out of ${f.lastShortlist.outOf}. JKSSB calls about three people per post, so the final cut-off is higher.`]);
  if (f.pastCutoffs) {
    const t = f.pastCutoffs.tables[0];
    const om = t.rows.find((r) => r[0] === "OM")?.[1];
    if (om !== undefined && om !== null)
      qa.push([`What was the last cut-off for ${f.title}?`, `In the last recruitment (${f.pastCutoffs.source}), the lowest open merit (OM) marks selected${f.pastCutoffs.tables.length > 1 ? ` for ${t.label}` : ""} were ${om} out of ${f.pastCutoffs.outOf}.`]);
  }
  const women = womenAnswer(f);
  if (women) qa.push([`Is there a separate cut-off for women in ${f.title}?`, women]);
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: qa.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
}

/**
 * After the exam, once every rank predictor list has closed and the result is still awaited:
 * the exam page answers "answer key / expected cut-off / what happens next". The result
 * search itself belongs to /results/<slug> (one URL per intent), so "result" stays out of
 * this title. searchName is the result page's name, e.g. "JKSSB FAA" or "JKPSI".
 */
export function examAwaitingResultSeo(f: ExamFacts, searchName: string) {
  const held = examDate(f).join(", ");
  return {
    title: `${searchName} ${year(f)}: Answer Key, Expected Cut-off & Selection Process`,
    description: `${name(f)}: exam held ${held}, ${fmt(f.postsTotal)} posts. Answer key, expected cut-off by category and selection steps. Result awaited.`,
  };
}
