#!/usr/bin/env node
// Turn a JKSSB result / score-sheet PDF into the search data for a result page.
//   node scripts/result-import.mjs <pdf url or path> <result slug>
// Writes src/content/results/<file>.json as rows [rank, roll, "NAME PARENTAGE", marks]
// and prints what to change in src/content/results/index.ts. macOS only (PDFKit via swift).
// Checks: ranks run 1..n with no gaps, marks never rise down the list. Anything off is
// printed and the file is still written so you can look; don't ship it until it's clean.
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const [src, slug] = process.argv.slice(2);
if (!src || !slug) {
  console.error("usage: node scripts/result-import.mjs <pdf url or path> <result slug>");
  process.exit(2);
}
const here = dirname(fileURLToPath(import.meta.url));
let pdf = src;
if (/^https?:/.test(src)) {
  pdf = join(mkdtempSync(join(tmpdir(), "result-")), "result.pdf");
  const r = await fetch(src);
  if (!r.ok) throw new Error(`download failed: ${r.status}`);
  writeFileSync(pdf, Buffer.from(await r.arrayBuffer()));
}
if (!existsSync(pdf)) throw new Error(`no file: ${pdf}`);
const text = execFileSync("swift", [join(here, "lib/pdftext.swift"), pdf], { maxBuffer: 1 << 30 }).toString();
const pages = text.split("=== page ").length - 1;
const rowRe = /^(\d{1,6}) (\d{6,9}) (.+?) (-?\d{1,3}\.\d{2})$/;
const rows = [];
for (const line of text.split("\n")) {
  const m = rowRe.exec(line.trim());
  if (m) rows.push([+m[1], m[2], m[3], +m[4]]);
}
rows.sort((a, b) => a[0] - b[0]);
const gaps = rows.filter((r, i) => i && r[0] !== rows[i - 1][0] + 1).map((r) => r[0]);
const rises = rows.filter((r, i) => i && r[3] > rows[i - 1][3]).map((r) => r[0]);
const rolls = new Set(rows.map((r) => r[1]));
const file = slug.replace(/^(jkssb|jk-police)-/, "");
writeFileSync(join(here, `../src/content/results/${file}.json`), JSON.stringify(rows));
console.log(`pages ${pages}, rows ${rows.length}, unique rolls ${rolls.size}`);
if (!rows.length) {
  console.log("NO ROWS. Scanned PDF or a different layout: try research/jkssb/tools/parse_result_columns.py, or transcribe with Gemini.");
  process.exit(1);
}
console.log(`first ${JSON.stringify(rows[0])}\nlast  ${JSON.stringify(rows.at(-1))}`);
console.log(gaps.length ? `RANK GAPS (${gaps.length}): ${gaps.slice(0, 10).join(", ")}` : "ranks 1..n, no gaps");
console.log(rises.length ? `MARKS RISE at ranks (${rises.length}): ${rises.slice(0, 10).join(", ")}` : "marks never rise down the list");
if (rolls.size !== rows.length) console.log(`DUPLICATE ROLLS: ${rows.length - rolls.size}`);
console.log(`\nIn src/content/results/index.ts: import data from "./${file}.json"; set rows to it, pdf to the official URL and declared to the date.`);
process.exit(gaps.length || rises.length || rolls.size !== rows.length ? 1 : 0);
