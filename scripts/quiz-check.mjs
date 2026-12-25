#!/usr/bin/env node
// Checks the planned daily quiz weeks in src/practice/quiz/*.json: seven days from a Monday,
// ten questions a day, four different options, a note on each, short enough for a phone,
// right answers spread over A to D, no question used twice, and the week registered in index.ts.
//
//   node scripts/quiz-check.mjs
//
// It can't tell whether a fact is true: every fact needs a source check before a week ships.

import { readFileSync, readdirSync } from "node:fs";

const dir = "src/practice/quiz/";
const index = readFileSync(`${dir}index.ts`, "utf8");
const problems = [];
const seen = new Map();
const key = (q) => `${q.text} ${/^odd one out/i.test(q.text) ? [...q.options].sort().join(" ") : ""}`.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const files = readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
let total = 0;
for (const f of files) {
  const start = f.replace(".json", "");
  // `partial`: a short run such as the opening weekend, not a full Monday-to-Sunday week.
  const { days, partial } = JSON.parse(readFileSync(dir + f, "utf8"));
  if (!partial && new Date(start).getUTCDay() !== 1) problems.push(`${f}: a week starts on a Monday`);
  if (!index.includes(`./${f}`)) problems.push(`${f}: not imported in index.ts`);
  if (!partial && days.length !== 7) problems.push(`${f}: ${days.length} days`);
  days.forEach((d, i) => {
    const want = new Date(Date.parse(start) + i * 86_400_000).toISOString().slice(0, 10);
    if (d.date !== want) problems.push(`${f}: day ${i + 1} is ${d.date}, expected ${want}`);
    if (!d.theme || !d.line) problems.push(`${d.date}: theme or line missing`);
    if (d.theme?.length > 28 || d.line?.length > 60) problems.push(`${d.date}: theme (28) or line (60) too long for the share card`);
    if (d.questions.length !== 10) problems.push(`${d.date}: ${d.questions.length} questions`);
    const spots = [0, 0, 0, 0];
    d.questions.forEach((q, k) => {
      total++;
      const at = `${d.date} Q${k + 1}`;
      if (q.options.length !== 4 || new Set(q.options.map((o) => o.toLowerCase())).size !== 4) problems.push(`${at}: needs four different options`);
      if (!(q.answer >= 0 && q.answer <= 3)) problems.push(`${at}: answer ${q.answer}`);
      else spots[q.answer]++;
      if (!q.note || q.note.length < 20 || q.note.length > 170) problems.push(`${at}: note is ${q.note?.length ?? 0} characters (20 to 170)`);
      if (q.text.length > 110) problems.push(`${at}: question is ${q.text.length} characters (110 at most)`);
      if (q.options.some((o) => o.length > 45)) problems.push(`${at}: an option is over 45 characters`);
      if (seen.has(key(q))) problems.push(`${at}: same as ${seen.get(key(q))}`);
      seen.set(key(q), at);
    });
    if (Math.max(...spots) > 4) problems.push(`${d.date}: right answers bunch on one letter (${spots})`);
  });
}
console.log(`${files.length} week(s), ${total} questions`);
if (problems.length) {
  console.log(problems.join("\n"));
  process.exit(1);
}
console.log("No problems.");
