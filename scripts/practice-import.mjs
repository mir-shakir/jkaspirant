#!/usr/bin/env node
// Turn a transcribed paper (Gemini's paper.json, see the gemini-handoff jobs)
// into src/practice/data/<slug>.json, and copy its figures to
// public/practice/<slug>/. Register the paper in src/practice/papers.ts after.
//
//   node scripts/practice-import.mjs <paper.json> <slug> [figures-dir]
//
// Answers: "B" -> 1; ["A","C"] -> [0,2] (either counts); null (dropped) -> null.

import fs from "node:fs";
import path from "node:path";

const [src, slug, figDir] = process.argv.slice(2);
if (!src || !slug) {
  console.error("usage: node scripts/practice-import.mjs <paper.json> <slug> [figures-dir]");
  process.exit(1);
}
const L = ["A", "B", "C", "D"];
// One name per topic across all papers, whatever the transcription called it.
const TOPIC = {
  "Idioms and Phrases": "Idioms, Phrases and One-word Substitution",
  "Grammar and Sentence Correction": "Sentence Correction and Grammar",
  "Computer Hardware and Memory": "Computer Fundamentals and Hardware",
  "Computer Fundamentals": "Computer Fundamentals and Hardware",
  "MS Office and Shortcuts": "Office Software and Shortcuts",
  "Computer Networks and Internet": "Internet and Networking",
  "Syllogism and Logical Reasoning": "Logical and Analytical Reasoning",
  "Ranking and Order": "Logical and Analytical Reasoning",
  "Logical Reasoning, Syllogism and Analogy": "Logical and Analytical Reasoning",
  "Grammar, Tenses and Sentence Correction": "Sentence Correction and Grammar",
  "Synonyms, Antonyms and Idioms": "Synonyms and Antonyms",
  "Coding-Decoding": "Coding-decoding",
  "Geography, Rivers and Economy of J&K": "Geography and Economy of J&K",
  "Operating Systems, Software and MS Office": "Office Software and Shortcuts",
  "Current Affairs, Awards and Static GK": "Current Affairs, Awards and Sports",
  "Simple and Compound Interest": "Arithmetic and Word Problems",
  "World Geography and Solar System": "Static GK and Miscellaneous",
  "Arithmetic and Financial Mathematics": "Arithmetic and Word Problems",
};
const d = JSON.parse(fs.readFileSync(src, "utf8"));
const pubDir = path.join("public", "practice", slug);
const figs = figDir && fs.existsSync(figDir) ? fs.readdirSync(figDir).filter((f) => f.endsWith(".png")) : [];
if (figs.length) fs.mkdirSync(pubDir, { recursive: true });
for (const f of figs) fs.copyFileSync(path.join(figDir, f), path.join(pubDir, f));

const pad = (n) => String(n).padStart(2, "0");
const toIdx = (a) => (a === null ? null : Array.isArray(a) ? a.map((x) => L.indexOf(x)) : L.indexOf(a));
const problems = [];

const questions = d.questions.map((x) => {
  const underlined = (x.flags || []).flatMap((f) => [...String(f).matchAll(/underlined[^"]*"([^"]+)"/g)].map((m) => m[1]));
  let text = x.text;
  for (const w of underlined) text = text.replace(new RegExp(`(?<![\\w\\]])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w\\[])`), `[u]${w}[/u]`);
  // Words the question calls "bold".
  for (const w of (x.flags || []).flatMap((f) => [...String(f).matchAll(/^bold[^"]*"([^"]+)"/g)].map((m) => m[1]))) text = text.replace(w, `[b]${w}[/b]`);
  const q = { n: x.n, section: x.section, ...(x.topic ? { topic: TOPIC[x.topic] ?? x.topic } : {}), text, options: L.map((k) => x.options[k]), answer: toIdx(x.answer) };
  if (x.has_figure) {
    const fig = `q${pad(x.n)}.png`;
    if (figs.includes(fig)) q.figure = `/practice/${slug}/${fig}`;
    const optFigs = L.map((k) => `q${pad(x.n)}_${k}.png`);
    if (optFigs.every((f) => figs.includes(f))) q.optionFigures = optFigs.map((f) => `/practice/${slug}/${f}`);
    if (!q.figure && !q.optionFigures) problems.push(`Q${x.n}: has_figure but no image (${x.figure_note})`);
    q.figureNote = x.figure_note;
  }
  if (x.answer_status === "revised") q.note = `Answer changed in JKSSB's final answer key.`;
  // Dropped questions need no note: the answer itself reads "Dropped by JKSSB".
  if (x.answer_status === "multiple") q.note = "JKSSB's final answer key accepts more than one option.";
  if (x.confidence !== "high") problems.push(`Q${x.n}: confidence ${x.confidence} ${JSON.stringify(x.flags)}`);
  if (q.options.some((o) => o === undefined)) problems.push(`Q${x.n}: missing option`);
  if (q.answer === -1 || (Array.isArray(q.answer) && q.answer.includes(-1))) problems.push(`Q${x.n}: bad answer ${x.answer}`);
  return q;
});

const out = path.join("src", "practice", "data", `${slug}.json`);
fs.writeFileSync(out, JSON.stringify({ questions }, null, 1));
const sections = [];
for (const q of questions) {
  const s = sections.find((x) => x[0] === q.section);
  if (s) s[1]++;
  else sections.push([q.section, 1]);
}
console.log(`wrote ${out}: ${questions.length} questions, ${figs.length} figure files`);
console.log("meta:", JSON.stringify(d.meta));
console.log("sections:", JSON.stringify(sections));
if (problems.length) console.log("CHECK:\n  " + problems.join("\n  "));
