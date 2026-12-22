#!/usr/bin/env node
// Merge topic tags into the practice papers: <dir>/<paper>.json is {"1": "Percentage", ...}.
//   node scripts/practice-topics.mjs <dir with tag files>
// Every question must get a topic; prints topics per paper and stops on a mismatch.
import fs from "node:fs";
import path from "node:path";
const dir = process.argv[2];
if (!dir) { console.error("usage: node scripts/practice-topics.mjs <dir>"); process.exit(2); }
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json"))) {
  const file = path.join("src/practice/data", f);
  if (!fs.existsSync(file)) { console.log("skip", f, "(no such paper)"); continue; }
  const d = JSON.parse(fs.readFileSync(file, "utf8")), tags = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  const missing = d.questions.filter((q) => !tags[q.n]).map((q) => q.n), extra = Object.keys(tags).filter((n) => !d.questions.some((q) => q.n === +n));
  if (missing.length || extra.length) { console.log(`${f}: NOT WRITTEN, missing ${missing}, extra ${extra}`); process.exitCode = 1; continue; }
  // topic goes right after section
  d.questions = d.questions.map(({ n, section, topic: _, ...rest }) => ({ n, section, topic: tags[n].trim(), ...rest }));
  fs.writeFileSync(file, JSON.stringify(d, null, 1));
  const c = {}; for (const q of d.questions) (c[q.section] ??= {})[q.topic] = (c[q.section][q.topic] ?? 0) + 1;
  console.log(`== ${f}`); for (const [s, t] of Object.entries(c)) console.log(`  ${s}: ${Object.entries(t).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(", ")}`);
}
