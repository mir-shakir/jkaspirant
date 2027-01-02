#!/usr/bin/env node
// Checks the content files against our page standards, before anything is published. Fast, no build,
// no network. The hourly sync runs it before every pull request; the daily site manager reads its TODO lines.
//
//   node scripts/content-check.mjs            # exit 1 when there is an ERROR
//   node scripts/content-check.mjs --json     # the same as JSON
//   CHECK_DATE=2026-12-29 node scripts/content-check.mjs   # as if it were that day
//
// ERROR  a page would be wrong, broken or a dead end: fix it before merging.
// WARN   gone stale or weak: fix it in the same change when it takes one line, else leave it to the manager.
// TODO   bigger work for the site manager (a new exam page, a practice paper), never for the hourly sync.
//
// When a new kind of mistake reaches the site, add a rule here so that it can't happen twice.

import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";

const ts = createRequire(import.meta.url)("typescript");
/** Load a content file that has only type imports. */
const load = (path) => loadSource(readFileSync(path, "utf8"));
async function loadSource(source) {
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  return import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));
}

const [{ contentNotifications }, { calendarEvents }, { annualCalendar }, { liveExams, examStatus }, { rankExams }, { spotlight }] = await Promise.all(
  ["src/content/notifications.ts", "src/content/calendar.ts", "src/content/annual-calendar.ts", "src/config/exams.ts", "src/config/rank-predictor.ts", "src/config/spotlight.ts"].map(load),
);
const dataDir = "src/content/exams/data/";
const facts = readdirSync(dataDir).filter((f) => f.endsWith(".json")).map((f) => ({ file: f, ...JSON.parse(readFileSync(dataDir + f, "utf8")) }));
const factsIndex = readFileSync("src/content/exams/index.ts", "utf8");
const papersSrc = readFileSync("src/practice/papers.ts", "utf8");
const resultsSrc = readFileSync("src/content/results/index.ts", "utf8");
// The result pages without their (large) score sheets.
const { allResultSheets } = await loadSource(resultsSrc.replace(/^import (\w+) from "\.\/[^"]+\.json";$/gm, "const $1 = [];"));
const watch = JSON.parse(readFileSync("ops/watch.json", "utf8")).items;

const today = process.env.CHECK_DATE || new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
const days = (iso) => Math.round((Date.parse(iso) - Date.parse(today)) / 86_400_000);
const out = [];
const say = (level, where, what) => out.push({ level, where, what });

// next/link loads every link on the screen in advance, which ran up the free plan's ISR reads.
for (const f of readdirSync("src", { recursive: true }).map(String)) {
  if (/\.tsx?$/.test(f) && f !== "components/Link.tsx" && /from "next\/link"/.test(readFileSync(`src/${f}`, "utf8"))) say("ERROR", `src/${f}`, 'import Link from "@/components/Link", not "next/link"');
}

// --- Links -----------------------------------------------------------------------------------------
const updateSlugs = new Set(contentNotifications.map((n) => n.slug));
const paperSlugs = new Set([...papersSrc.matchAll(/^\s+slug: "([^"]+)"/gm)].map((m) => m[1]));
const resultSlugs = new Set([...resultsSrc.matchAll(/slug: "([^"]+)"/g)].map((m) => m[1]));
const toolSlugs = new Set(rankExams.map((t) => t.toolSlug));
const cutoffExams = new Set(rankExams.map((t) => t.examSlug));
function checkLink(where, href) {
  if (!href?.startsWith("/")) return;
  const [, a, b, c] = href.split(/[?#]/)[0].split("/");
  const bad =
    (a === "exams" && b && !liveExams[b]) ||
    (a === "exams" && c === "expected-cut-off" && !cutoffExams.has(b)) ||
    (a === "notifications" && b && !updateSlugs.has(b)) ||
    (a === "practice" && b && b !== "topics" && !paperSlugs.has(b)) ||
    (a === "results" && b && !resultSlugs.has(b)) ||
    (a === "tools" && b && b !== "age-checker" && !toolSlugs.has(b));
  if (bad) say("ERROR", where, `links to ${href}, which does not exist`);
}

// --- Updates ---------------------------------------------------------------------------------------
const advertOf = (text) => [...text.matchAll(/\b(\d{2}) of (20\d\d)\b/g)].map((m) => `${m[1]} of ${m[2]}`);
/** "15, 16 and 17 of 2026" is three advertisements on one page. */
const advertsOf = (f) => { const [nos, year] = (f.advert?.no ?? "").split(" of "); return year ? nos.match(/\d{2}/g).map((n) => `${n} of ${year}`) : []; };
const hubFor = (advert) => facts.find((f) => advertsOf(f).includes(advert) && !liveExams[f.slug]?.unlisted) ?? facts.find((f) => advertsOf(f).includes(advert));
const WORDS = [
  [/Jammu (and|or|&|&amp;) Kashmir (division|list|merit)/i, 'says "Jammu and Kashmir" for the merit lists: write "Jammu division" and "Kashmir division"'],
  [/not (an )?official|unofficial|the notice always wins|please note that/i, "has a caveat we don't use"],
  [/stay tuned|don't miss|hurry|golden opportunity|exciting/i, "has marketing copy"],
];
/** Papers that belong to no exam page: { slug, post: "Driver" }. */
const loosePapers = papersSrc.split(/\n  \{\n/).filter((b) => /forExams: \[\]/.test(b)).map((b) => ({ slug: b.match(/slug: "([^"]+)"/)?.[1], post: b.match(/searchName: "JKSSB ([^"]+)"/)?.[1]?.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") })).filter((p) => p.slug && p.post);
const seen = new Set();
for (const n of contentNotifications) {
  const at = `update ${n.slug}`;
  const age = -days(n.published_at.slice(0, 10));
  const fresh = age <= 14; // older updates have found their ranking: don't touch their wording
  if (seen.has(n.slug)) say("ERROR", at, "slug is used twice");
  seen.add(n.slug);
  for (const m of n.body.matchAll(/href="([^"]+)"/g)) checkLink(at, m[1]);
  if (n.exam && !liveExams[n.exam.slug]) say("ERROR", at, `exam "${n.exam.slug}" is not in src/config/exams.ts, so the update is hidden`);
  if (!fresh) continue;

  if (!/^https:\/\/jkssb\.nic\.in\//.test(n.source_url ?? "")) say("ERROR", at, "source_url must be the official jkssb.nic.in PDF");
  if (n.title.length < 35 || n.title.length > 95) say("WARN", at, `title is ${n.title.length} characters: aim for 45 to 75`);
  if (!/20\d\d/.test(n.title)) say("WARN", at, "title has no year");
  if (!/^(JKSSB|JKP|JK Police)\b/.test(n.title)) say("WARN", at, 'title should start with "JKSSB" or "JKP", then the post name');
  if (/^(JKSSB )?(Advt|Advertisement|Notification)\b/i.test(n.title)) say("ERROR", at, "title leads with the advertisement number: name the posts");
  if (n.summary.length < 60 || n.summary.length > 300) say("WARN", at, `summary is ${n.summary.length} characters: aim for 80 to 220, with the dates and posts`);
  for (const [re, msg] of WORDS) if (re.test(`${n.title} ${n.summary} ${n.body}`)) say("ERROR", at, msg);

  // Every update leads somewhere on our own site.
  const adverts = [...new Set(advertOf(`${n.title} ${n.summary} ${n.body.slice(0, 700)}`))];
  const page = adverts.map(hubFor).find(Boolean);
  if (!n.exam && page && adverts.length === 1) say("ERROR", at, `is about Advt ${page.advert.no}: add exam: { slug: "${page.slug}", title: "${liveExams[page.slug]?.title ?? page.title}" }`);
  if (!n.exam && !/href="\/(exams|calendar|notifications|practice)/.test(n.body)) say("ERROR", at, "is a dead end: set `exam`, or link our exam page or /calendar in the body");
  if (["admit_card", "answer_key", "result"].includes(n.category) && !n.exam) say("ERROR", at, `is a ${n.category} update without an exam`);
  const isNew = n.category === "notification" && /\b(recruitment|posts)\b/i.test(n.title) && adverts.length === 1 && !page;
  if (isNew) say("TODO", at, `new advertisement ${adverts[0]} has no exam page: build it (facts, syllabus, calendar links), before applications open`);
  if (n.exam) {
    const f = facts.find((x) => x.slug === n.exam.slug);
    const planned = f?.dates.find(([k]) => k === "Exam date")?.[1];
    if (/exam( date)?:<\/strong> not announced/i.test(n.body) && planned && !/not announced|to be notified$/i.test(planned.split("(")[0])) say("WARN", at, `says the exam date is not announced, but the exam page has: ${planned}`);
  }
  // A new advertisement for a post whose paper we have as a test, but no exam page (Driver, 31 December 2026).
  if (n.category === "notification" && /recruitment|posts/i.test(n.title)) for (const p of loosePapers) {
    if (new RegExp(`\\b${p.post}\\b`).test(n.title) && !n.body.includes(`/practice/${p.slug}`)) say("WARN", at, `names ${p.post}, and we have that paper as a test: link /practice/${p.slug} in the body`);
  }
  // An update about many posts offers two papers of the whole advertisement unless it links each post's own (2 January 2027: a pharmacist test on a syllabus without pharmacists).
  const papersNamed = [...new Set([...n.body.matchAll(/href="\/exams\/([^"#/]+)"/g)].map((m) => m[1]))].filter((s) => new RegExp(`forExams: \\["${s}"`).test(papersSrc));
  if (liveExams[n.exam?.slug]?.parts && papersNamed.length >= 3 && !n.body.includes('href="/practice/')) say("WARN", at, `names ${papersNamed.length} posts whose papers we have as tests: link each one's /practice page beside its name`);
  if (n.category === "admit_card") {
    const href = `/notifications/${n.slug}`;
    if (!calendarEvents.some((e) => e.kind === "admit_card" && e.href === href)) say("ERROR", at, `no admit_card event in src/content/calendar.ts opens this update (href: "${href}")`);
    if (!watch.some((w) => w.update === n.slug)) say("ERROR", at, "is not on the watch list (ops/watch.json), so the download button would never be added");
  }
}

// --- Calendar --------------------------------------------------------------------------------------
for (const e of calendarEvents) {
  const at = `calendar ${e.date} ${e.title}`;
  checkLink(at, e.href);
  if (e.examSlug && !liveExams[e.examSlug]) say("ERROR", at, `examSlug "${e.examSlug}" does not exist`);
  if (days(e.date) < 0) continue;
  if (!e.href) say("ERROR", at, "opens nothing: set href");
  if (e.kind === "admit_card" && !/admit-card/.test(e.href ?? "")) say("ERROR", at, "must open the admit card update, not another notice");
  if (e.kind === "exam" && !e.examSlug) say("ERROR", at, "is an exam without examSlug, so its page and practice papers don't know it is coming");
}
for (const p of annualCalendar.periods) for (const g of p.groups) {
  checkLink(`annual calendar ${p.id}`, g.link?.href);
  for (const x of g.posts) {
    checkLink(`annual calendar ${p.id} ${x.name}`, x.href);
    // On 28 December 2026 the calendar still said "to be issued" for posts JKSSB had advertised.
    const f = facts.find((y) => x.href === `/exams/${y.slug}`);
    if (f && /to be issued/i.test(g.dept)) say("ERROR", `annual calendar ${p.id} ${x.name}`, `says the advertisement is "to be issued", but Advt ${f.advert.no} is out: name it`);
  }
}
if (/will be issued shortly/.test(readFileSync("src/app/(site)/calendar/page.tsx", "utf8")) && !annualCalendar.periods.some((p) => p.groups.some((g) => /to be issued/i.test(g.dept)))) say("ERROR", "calendar page questions", 'an answer still says an advertisement "will be issued shortly"');
// A form's opening and last date are paired by name: without the pair, /calendar shows a form as open before it opens.
const { formWindows } = await loadSource(readFileSync("src/lib/calendar-wall.ts", "utf8").replace(/^import .*$/gm, "").replace(/^/, `const annualCalendar = ${JSON.stringify({ year: annualCalendar.year })}; const calendarEvents = ${JSON.stringify(calendarEvents)}; const todayIST = () => "${today}";\n`));
for (const w of formWindows(today)) {
  const opens = calendarEvents.find((e) => /applications open/i.test(e.title) && e.href === w.href && e.date > today);
  if (!w.opens && opens) say("ERROR", `calendar ${w.closes} ${w.name}`, `shows as open now, but opens ${opens.date}: give "${opens.title}" and its last date the same name`);
}

// --- The calendar page's list of changes and its PDF -------------------------------------------------
// People come back to see what moved: a date JKSSB moved or extended needs a line in calendar-changes.ts.
const { calendarChanges } = await load("src/content/calendar-changes.ts");
for (const c of calendarChanges) checkLink(`calendar change "${c.text}"`, c.href);
if (calendarChanges.some((c, i) => i && c.date > calendarChanges[i - 1].date)) say("ERROR", "src/content/calendar-changes.ts", "newest change must come first");
for (const e of calendarEvents) {
  if (days(e.date) < 0 || !/postponed|extended|moved from/i.test(e.note ?? "")) continue;
  if (!calendarChanges.some((c) => c.examSlug === e.examSlug || (c.href && c.href === e.href))) say("ERROR", `calendar ${e.date} ${e.title}`, `"${e.note}" is not in src/content/calendar-changes.ts: add it at the top`);
}
const pdf = JSON.parse(readFileSync("src/content/calendar-pdf.json", "utf8"));
const plan = createHash("sha256").update(JSON.stringify([annualCalendar.year, annualCalendar.published, annualCalendar.periods])).digest("hex").slice(0, 16);
if (plan !== pdf.plan) say("TODO", "calendar PDF", "the calendar changed after the PDF was made: run node scripts/calendar-pdf.mjs on the Mac, look at every page, commit the new file");

// --- Exam pages ------------------------------------------------------------------------------------
const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const isoOf = (d, m, y) => `${y}-${String(MONTHS.indexOf(m.slice(0, 3)) + 1).padStart(2, "0")}-${d.padStart(2, "0")}`;
for (const f of facts) {
  const at = `exam ${f.slug}`;
  const live = liveExams[f.slug];
  if (!live) say("ERROR", at, "has facts but is not in src/config/exams.ts");
  if (!factsIndex.includes(`./data/${f.file}`)) say("ERROR", at, "is not imported in src/content/exams/index.ts");
  if (live?.posts && live.posts !== f.postsTotal) say("ERROR", at, `posts differ: ${live.posts} in config, ${f.postsTotal} in the facts`);
  const total = f.postTables.find((t) => /^(Total|All posts)$/.test(t.label));
  const sum = (t) => t.counts.reduce((a, b) => a + b, 0);
  const got = total ? sum(total) : f.postTables.reduce((a, t) => a + sum(t), 0);
  if (f.postTables.length && got !== f.postsTotal) say("ERROR", at, `category table adds up to ${got}, not ${f.postsTotal}`);
  for (const [k, v] of f.dates) {
    // The age checker reads these two names; anything else shows an open form as closed.
    if (/^last date/i.test(k) && k !== "Last date to apply") say("ERROR", at, `date row "${k}" must be named "Last date to apply"`);
    if (k === "Applications open" && / to |–/.test(v.replace(/\([^)]*\)/g, ""))) say("ERROR", at, 'split "Applications open" and "Last date to apply" into two rows');
  }
  for (const [k, v] of f.dates) if (/^admit card/i.test(k) && /week|7 days/i.test(v)) say("ERROR", at, `says the admit card comes "${v}": JKSSB gives it 3 days before the exam since its notice of 25 November 2026`);
  const exam = f.dates.filter(([k]) => k.startsWith("Exam")).map(([, v]) => v).join(" ");
  const year = exam.match(/20\d\d/)?.[0];
  if (live?.awaited && year && f.seoTitle && !f.seoTitle.includes(year) && !f.seoTitle.includes(`-${year.slice(2)}`)) say("WARN", at, `title doesn't have the exam year ${year}: "${f.seoTitle}"`);
  if (f.seoTitle && f.seoTitle.length > 95) say("WARN", at, `title is ${f.seoTitle.length} characters`);
  // 2 January 2027: seven pages still said "Expected syllabus" above the official one.
  if (f.expectedSyllabus && f.docs.some((d) => /official syllabus/i.test(d.label))) say("TODO", at, "the official syllabus is out, but the page still shows it as expected: fill `syllabus` and `pattern`, set `expectedSyllabus` to null");
  if (f.pattern && f.syllabus) for (const [n, m] of f.pattern.sections) {
    const s = f.syllabus.sections.find((x) => x.name === n);
    if (s && f.pattern.sectionUnit === "marks" && s.marks !== m) say("ERROR", at, `${n}: ${m} marks in the pattern, ${s.marks} in the syllabus`);
  }
  if (!f.syllabus && !f.expectedSyllabus && !f.pattern && live?.awaited && !live.parts) say("TODO", at, "has no syllabus or pattern: add JKSSB's, or the closest earlier one as expectedSyllabus");
}

// --- Police exams: the cut-off is not the only line ------------------------------------------------
// JKSSB calls six times the posts for the physical test. On 30 December 2026 our cut-off pages said nothing about it.
for (const f of facts) {
  const six = (f.selection ?? []).some((x) => /6x vacancies|six times the posts/i.test(x));
  if (f.physical && !six) say("WARN", `exam ${f.slug}`, 'has a physical test, but "How selection works" does not say how many are called (six times the posts?): check the advertisement');
  if (six && f.pastCutoffs && !f.physicalCall) say("TODO", `exam ${f.slug}`, "has past cut-offs but not the lowest marks called for the physical test: count them from JKSSB's shortlist (physicalCall)");
  if (f.physicalCall) for (const [c, m] of f.physicalCall.rows) {
    const selected = f.pastCutoffs?.tables.map((t) => t.rows.find((r) => r[0] === c)?.[1]).filter((v) => typeof v === "number") ?? [];
    if (selected.some((v) => v < m)) say("ERROR", `exam ${f.slug}`, `${c}: ${m} called for the physical test is above the marks selected (${Math.min(...selected)}): one of the two is wrong`);
  }
}

// --- What a cut-off note says about women -----------------------------------------------------------
// On 31 December 2026 a note said the women's cut-offs were lower, while our own table had five higher ones.
for (const f of facts) {
  const pc = f.pastCutoffs;
  if (!pc) continue;
  const higher = pc.tables.flatMap((t) => t.rows.filter(([, m, w]) => m !== null && w !== null && w > m).map(([c]) => `${t.label} ${c}`));
  const says = (pc.note ?? "").split(/(?<=\.)\s/).find((s) => /wom[ae]n/i.test(s) && /lower/i.test(s) && !/most|higher/i.test(s));
  if (says && higher.length) say("ERROR", `exam ${f.slug}`, `"${says}", but the women's list is higher for ${higher.join(", ")}`);
  if (liveExams[f.slug]?.next && !pc.thisTime) say("WARN", `exam ${f.slug}`, "a new recruitment is out: add pastCutoffs.thisTime (posts then and now), the answer to \"Will the cut-off be the same this time?\"");
}

// --- Things that go stale by themselves ------------------------------------------------------------
function stale(where, text, year = today.slice(0, 4)) {
  for (const m of text.matchAll(/(objections from|admit card(?: from)?|last date|Apply until|closes?|exams? on|moved to|·|Apply) (\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*(?: (20\d\d))?/gi)) {
    let gap = days(isoOf(m[2], m[3], m[4] ?? year));
    // No year in the text: take the nearest one ("29 Dec" read on 5 January was last week, not next winter).
    if (!m[4] && gap < -200) gap += 365;
    else if (!m[4] && gap > 200) gap -= 365;
    const grace = /objections/i.test(m[1]) ? 5 : /^Apply$/i.test(m[1]) ? 400 : 1;
    if (gap < -grace) say("WARN", where, `"${m[0]}" has passed: "${text}"`);
  }
}
for (const [slug, e] of Object.entries(liveExams)) {
  stale(`status of ${slug}`, examStatus(e, today).replace(/closed \d{1,2} [A-Z][a-z]+ · /, ""));
  // The form dates in the status line move on by themselves from `apply` (1 January 2027: a typed "last date 1 Jan" would have been wrong at midnight).
  if (/appl(y|ications)|last date/i.test(e.status) && !e.parts && slug !== "jkp-constable-2027" && slug !== "class-iv-mts") say("WARN", `status of ${slug}`, "has form dates as fixed text: put them in `apply: { from, until }` and leave them out of `status`");
  const f = facts.find((x) => x.slug === slug);
  const date = (name) => { const m = f?.dates.find(([k]) => k === name)?.[1].match(/^(\d{1,2}) ([A-Z][a-z]{2}) (\d{4})/); return m ? isoOf(m[1], m[2], m[3]) : null; };
  for (const [name, iso] of [["Applications open", e.apply?.from], ["Last date to apply", e.apply?.until]]) if (iso && f && date(name) !== iso) say("ERROR", `status of ${slug}`, `\`apply\` in src/config/exams.ts has ${iso}, the exam page's "${name}" has ${date(name)}: change both`);
  if (calendarEvents.some((c) => c.examSlug === slug && /last date to apply/i.test(c.title) && days(c.date) >= 0) && f && !f.needs) say("WARN", `exam ${slug}`, "the form is open or coming: add `needs` (who can apply, in a few words) to the facts, for the age checker and the \"Can I apply?\" row");
}
if (spotlight) {
  stale("homepage card", spotlight.detail);
  const form = liveExams[spotlight.examSlug]?.apply;
  if (/apply|forms/i.test(spotlight.headline) && form && days(form.until) < 0) say("WARN", "homepage card", `is about a form that closed on ${form.until} (src/config/spotlight.ts)`);
  checkLink("homepage card", spotlight.primaryCta.href);
  checkLink("homepage card", spotlight.secondaryCta?.href);
  // The card is about the exam people come for today: one in the next three days, else the latest news.
  const about = spotlight.examSlug ?? spotlight.primaryCta.href.match(/^\/exams\/([^/?#]+)/)?.[1];
  const near = calendarEvents.filter((e) => e.kind === "exam" && e.examSlug && days(e.date) >= 0 && days(e.date) <= 3).sort((a, b) => a.date.localeCompare(b.date));
  if (near.length > 0 && !near.some((e) => e.examSlug === about)) say("WARN", "homepage card", `is about ${about ?? spotlight.exam}, but ${near[0].title} is on ${near[0].date}: put that exam on the card (src/config/spotlight.ts)`);
  const news = contentNotifications.filter((n) => ["admit_card", "answer_key", "result"].includes(n.category) && n.exam);
  const lastFor = (list) => list.map((n) => (n.updated_at ?? n.published_at).slice(0, 10)).sort().pop();
  const heldOn = calendarEvents.filter((e) => e.kind === "exam" && e.examSlug === about && days(e.date) < 0).map((e) => e.date);
  const own = [lastFor(news.filter((n) => n.exam.slug === about)), ...heldOn].filter(Boolean).sort().pop();
  const other = lastFor(news.filter((n) => n.exam.slug !== about));
  if (near.length === 0 && own && days(own) < -7) say(other > own ? "WARN" : "TODO", "homepage card", `has had no news since ${own}: ${other > own ? "another exam has newer news" : "choose what people need now, or set it to null"} (src/config/spotlight.ts)`);
}
// A locked predictor names its exam day: that day must still be in the calendar.
for (const t of rankExams) {
  if (t.isOpen || t.closedOn || t.examWhen) continue;
  const dated = calendarEvents.some((e) => e.kind === "exam" && e.examSlug === t.examSlug && e.date === t.examDate);
  if (!dated && !t.postponed) say("ERROR", `predictor ${t.toolSlug}`, `says the exam is on ${t.examDate}, which is not in src/content/calendar.ts. Postponed: set postponed: true and opensOn "after the exam, new date awaited". New date: correct examDate and opensOn (src/config/rank-predictor.ts)`);
  if (t.postponed && calendarEvents.some((e) => e.kind === "exam" && e.examSlug === t.examSlug && days(e.date) >= 0)) say("WARN", `predictor ${t.toolSlug}`, "is marked postponed, but the calendar has a new exam date: set examDate and opensOn, remove postponed");
}
for (const w of watch) if (w.status === "open" && days(w.from) < -2) say("WARN", `watch ${w.id}`, `due ${w.from}, still not live: check JKSSB by hand`);

// --- Result pages: one for every exam, before exam day (owner's rule, 28 December 2026) ---------------
// People search for the result the evening of the exam. The page goes public by itself at 4 PM that day.
const dayOf = (text) => { const [d, m, y] = text.split(" "); return isoOf(d, m, y); };
for (const e of calendarEvents) {
  if (e.kind !== "exam" || !e.examSlug || days(e.date) > 30) continue;
  const sheets = allResultSheets.filter((r) => r.examSlug === e.examSlug);
  if (sheets.some((r) => dayOf(r.examDate) === e.date)) continue;
  say(days(e.date) <= 7 ? "ERROR" : "TODO", `exam ${e.examSlug}`, sheets.length ? `${e.title} is on ${e.date}, but no result page has that exam date: correct examDate, or add the page, in src/content/results/index.ts` : `${e.title} (${e.date}) has no result page: add it to src/content/results/index.ts`);
}
for (const r of allResultSheets) {
  if (r.pdf || !r.examSlug) continue;
  const at = `result page ${r.slug}`;
  const exam = calendarEvents.find((e) => e.kind === "exam" && e.examSlug === r.examSlug && e.date === dayOf(r.examDate));
  if (!exam) say("ERROR", at, `says the exam is on ${r.examDate}, which is not in src/content/calendar.ts: postponed?`);
  const key = calendarEvents.some((e) => e.examSlug === r.examSlug && /objections open/i.test(e.title) && e.date >= dayOf(r.examDate));
  if (key && !r.timeline?.done.some(([k]) => /answer key/i.test(k))) say("WARN", at, "the answer key is out: add it and the objection days to `timeline.done`");
}

// --- What the manager should prepare ---------------------------------------------------------------
for (const e of calendarEvents) {
  if (e.kind !== "exam" || days(e.date) < 0 || days(e.date) > 45) continue;
  if (!cutoffExams.has(e.examSlug)) say("TODO", `exam ${e.examSlug}`, `${e.title} is on ${e.date} and has no expected cut-off page: decide whether it needs one`);
  if (!papersSrc.includes(`"${e.examSlug}"`)) say("TODO", `exam ${e.examSlug}`, `${e.title} is on ${e.date} and has no practice paper`);
}

const order = { ERROR: 0, WARN: 1, TODO: 2 };
out.sort((a, b) => order[a.level] - order[b.level]);
const errors = out.filter((x) => x.level === "ERROR").length;
if (process.argv.includes("--json")) console.log(JSON.stringify(out, null, 1));
else {
  for (const x of out) console.log(`${x.level}  ${x.where}: ${x.what}`);
  console.log(`content-check ${today}: ${errors} errors, ${out.filter((x) => x.level === "WARN").length} warnings, ${out.filter((x) => x.level === "TODO").length} to do`);
}
process.exit(errors ? 1 : 0);
