#!/usr/bin/env node
// Builds full mock tests from questions JKSSB has asked in other papers, following an
// official syllabus split. No question is written by us and none repeats between mocks.
//   node scripts/practice-mocks.mjs      # writes src/practice/data/jkssb-class-iv-mock-<n>.json
// The split below is JKSSB's 2025 MTS syllabus (24 + 24 + 24 + 48). Source papers are ones
// that are NOT themselves offered for Class-IV, so a mock never repeats those tests.
import fs from "node:fs";

const SOURCES = { "jkp-constable-2024": "JKP Constable 2024", "jkp-constable-telecom-2024": "JKP Constable Telecom 2024", "jkp-constable-photographer-2024": "JKP Constable Photographer 2024", "jkssb-si-finance-2024": "JKSSB Sub-Inspector (Finance) 2024", "jkssb-wildlife-guard-2026": "JKSSB Wildlife Guard 2026" };
const MOCKS = 2;
const PLAN = [
  { section: "Basic Mathematics", take: 24, topics: ["Percentage", "Average", "Ratio and Proportion", "Ratio and Average", "LCM and HCF", "Mensuration and Geometry", "Algebra and Equations", "Problems on Ages", "Time and Work", "Time, Speed and Distance", "Probability", "Arithmetic and Word Problems", "Profit, Loss and Discount"] },
  { section: "Basic Reasoning", take: 24, topics: ["Analogy and Classification", "Number and Letter Series", "Coding-decoding", "Blood Relations and Direction Sense", "Blood Relations", "Direction Sense", "Logical and Analytical Reasoning"], not: /English/ },
  { section: "Basic English", take: 24, topics: ["Sentence Correction and Grammar", "Synonyms and Antonyms", "Spelling and Vocabulary", "Idioms, Phrases and One-word Substitution", "Articles and Determiners", "Prepositions and Conjunctions", "Active and Passive Voice", "Sentence Rearrangement"] },
  { section: "General Awareness and Science", take: 10, topics: ["History and Culture of J&K", "Geography and Economy of J&K"] },
  { section: "General Awareness and Science", take: 12, topics: ["General Science", "Physics", "Chemistry", "Biology, Health and General Science", "Environment and Ecology"] },
  { section: "General Awareness and Science", take: 10, topics: ["Indian History", "Indian Geography"] },
  { section: "General Awareness and Science", take: 5, topics: ["Indian Polity and Constitution", "Indian Polity and Economy"] },
  { section: "General Awareness and Science", take: 8, topics: ["Static GK and Miscellaneous"] },
  { section: "General Awareness and Science", take: 3, topics: ["Current Affairs, Awards and Sports"] },
];
let s = 20261223;
const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
const shuffle = (l) => l.map((x) => [rnd(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

const seen = new Set();
const all = Object.entries(SOURCES).flatMap(([slug, name]) =>
  JSON.parse(fs.readFileSync(`src/practice/data/${slug}.json`, "utf8")).questions.filter((q) => typeof q.answer === "number" && !/passage|following (table|graph)|recent|latest|current(ly)? |ideal voltage/i.test(q.text)).map((q) => ({ ...q, text: q.text.replace(/\s*\(Q\.? ?No\.? ?\d+ to \d+\)\s*/i, "\n").replace(/\n+/g, "\n").trim(), source: `${name}, question ${q.n}` })),
).filter((q) => { const short = q.text.toLowerCase().replace(/[^a-z ]/g, "").split(" ").slice(0, 6).join(" ") + "|" + String(q.options[q.answer]).toLowerCase(); if (seen.has(short)) return false; seen.add(short); const k = (q.text + q.options.join()).toLowerCase().replace(/\W+/g, ""); return seen.has(k) ? false : seen.add(k); });
// Leave out anything the Class-IV papers already ask.
const inPapers = new Set(["jkssb-mts-2025", "jkssb-matric-level-19-may-2024", "jkssb-matric-level-23-may-2024", "jkssb-matric-level-2023"].flatMap((f) => JSON.parse(fs.readFileSync(`src/practice/data/${f}.json`, "utf8")).questions.map((q) => q.text.toLowerCase().replace(/\W+/g, ""))));
const mocks = Array.from({ length: MOCKS }, () => []);
for (const p of PLAN) {
  const pool = shuffle(all.filter((q) => p.topics.includes(q.topic) && !(p.not && p.not.test(q.section)) && !inPapers.has(q.text.toLowerCase().replace(/\W+/g, ""))));
  if (pool.length < p.take * MOCKS) throw new Error(`${p.section} (${p.topics[0]}…): need ${p.take * MOCKS}, have ${pool.length}`);
  mocks.forEach((m, i) => m.push(...pool.slice(i * p.take, (i + 1) * p.take).map((q) => ({ ...q, section: p.section }))));
}
mocks.forEach((m, i) => {
  // Mix the general awareness block; keep the sections in the paper's order.
  const order = [...new Set(PLAN.map((p) => p.section))];
  const questions = order.flatMap((sec) => shuffle(m.filter((q) => q.section === sec))).map(({ n: _, section, topic, ...q }, k) => ({ n: k + 1, section, topic, ...q }));
  fs.writeFileSync(`src/practice/data/jkssb-class-iv-mock-${i + 1}.json`, JSON.stringify({ questions }, null, 1));
  const c = {}; for (const q of questions) c[q.source.split(", question")[0]] = (c[q.source.split(", question")[0]] ?? 0) + 1;
  console.log(`mock ${i + 1}: ${questions.length} questions`, c);
});
