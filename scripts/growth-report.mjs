#!/usr/bin/env node
// Plain-text growth report from Google Analytics: visits by source, the quiz from start to
// finish, what people get right, Telegram joins by button, tests and the rank predictor.
// Compares the last N full days with the N days before.
//
//   node scripts/growth-report.mjs            # last 7 days
//   node scripts/growth-report.mjs --days 14
//
// Needs the read-only service account key: GA_KEY_FILE, or ~/.config/jkaspirant/ga-service-account.json.
// Quiz details (theme, subject, right or wrong, click label) exist from 26 Dec 2026.

import { readFileSync } from "node:fs";
import { createSign } from "node:crypto";
import { homedir } from "node:os";

const days = Number(process.argv[process.argv.indexOf("--days") + 1]) || 7;
const key = JSON.parse(readFileSync(process.env.GA_KEY_FILE || `${homedir()}/.config/jkaspirant/ga-service-account.json`, "utf8"));
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const iat = Math.floor(Date.now() / 1000);
const unsigned = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({ iss: key.client_email, scope: "https://www.googleapis.com/auth/analytics.readonly", aud: key.token_uri, iat, exp: iat + 900 })}`;
const assertion = `${unsigned}.${createSign("RSA-SHA256").update(unsigned).sign(key.private_key, "base64url")}`;
const token = (await (await fetch(key.token_uri, { method: "POST", body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }) })).json()).access_token;

const NOW = { startDate: `${days}daysAgo`, endDate: "yesterday", name: "now" };
const BEFORE = { startDate: `${days * 2}daysAgo`, endDate: `${days + 1}daysAgo`, name: "before" };
const is = (fieldName, ...values) => ({ filter: { fieldName, inListFilter: { values } } });
/** Rows as [...dimensions, value]; with `compare`, [...dimensions, now, before]. */
async function report(dimensions, metric, { filter, compare = false, limit = 50 } = {}) {
  const r = await (
    await fetch("https://analyticsdata.googleapis.com/v1beta/properties/564380061:runReport", {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify({ dateRanges: compare ? [NOW, BEFORE] : [NOW], dimensions: dimensions.map((name) => ({ name })), metrics: [{ name: metric }], dimensionFilter: filter, limit: 1000 }),
    })
  ).json();
  if (r.error) return { error: r.error.message, rows: [] };
  const out = new Map();
  for (const row of r.rows ?? []) {
    const d = row.dimensionValues.map((v) => v.value);
    const range = compare ? d.pop() : "now";
    const k = d.join("\u0000");
    const e = out.get(k) ?? { d, now: 0, before: 0 };
    e[range] += Number(row.metricValues[0].value);
    out.set(k, e);
  }
  return { rows: [...out.values()].sort((a, b) => b.now - a.now).slice(0, limit) };
}
const pct = (a, b) => (b ? `${Math.round((a / b) * 100)}%` : "–");
const change = (a, b) => (b ? `${a >= b ? "+" : ""}${Math.round(((a - b) / b) * 100)}%` : a ? "new" : "–");
const line = (name, ...rest) => console.log(`  ${String(name).slice(0, 44).padEnd(45)}${rest.map((x) => String(x).padStart(9)).join("")}`);
const section = (title, { error, rows }, print) => {
  console.log(`\n${title}`);
  if (error) console.log(`  (not available: ${error.split(".")[0]})`);
  else if (!rows.length) console.log("  (nothing yet)");
  else print(rows);
};
const compared = (rows) => rows.forEach((r) => line(r.d.join(" · ") || "(not set)", r.now, r.before, change(r.now, r.before)));

const [total, sources, returning, landing, events, perQuestion, themes, subjects, joins, papers, telegram] = await Promise.all([
  report([], "sessions", { compare: true }),
  report(["sessionSource"], "sessions", { compare: true, limit: 8 }),
  report(["newVsReturning"], "sessions", { compare: true, limit: 2 }),
  report(["landingPage"], "sessions", { compare: true, limit: 12 }),
  report(["eventName"], "totalUsers", { compare: true, filter: is("eventName", "quiz_started", "quiz_finished", "quiz_answers_open", "telegram_join_click", "practice_started", "practice_submitted", "rank_predicted", "share", "app_installed") }),
  report(["customEvent:question_no"], "eventCount", { filter: { andGroup: { expressions: [is("eventName", "quiz_answer"), is("customEvent:quiz", "daily")] } } }),
  report(["customEvent:theme", "eventName"], "eventCount", { filter: { andGroup: { expressions: [is("eventName", "quiz_started", "quiz_finished"), is("customEvent:quiz", "daily")] } } }),
  report(["customEvent:subject", "customEvent:correct"], "eventCount", { filter: is("eventName", "quiz_answer") }),
  report(["customEvent:label"], "eventCount", { filter: is("eventName", "telegram_join_click") }),
  report(["customEvent:paper", "eventName"], "eventCount", { filter: is("eventName", "practice_started", "practice_submitted") }),
  report(["sessionCampaignName", "landingPage"], "sessions", { filter: is("sessionSource", "telegram"), limit: 10 }),
]);
/** Turns [name, kind] rows into one line per name with a ratio. */
const pairs = (rows, top, bottom) => {
  const m = new Map();
  for (const r of rows) {
    const e = m.get(r.d[0]) ?? { [top]: 0, [bottom]: 0 };
    e[r.d[1]] = r.now;
    m.set(r.d[0], e);
  }
  return [...m].filter(([name]) => name && name !== "(not set)").map(([name, e]) => [name, e[top], e[bottom]]);
};

console.log(`Last ${days} full days against the ${days} before`);
section("VISITS                                             now   before   change", total, (rows) => line("All", rows[0].now, rows[0].before, change(rows[0].now, rows[0].before)));
section("By source", sources, compared);
section("New and returning", returning, compared);
section("Where people land", landing, compared);
section("WHAT PEOPLE DO (people)", events, compared);
section("QUIZ: answers given at each question (shows where people stop)", perQuestion, (rows) => rows.sort((a, b) => a.d[0] - b.d[0]).forEach((r) => line(`Question ${r.d[0]}`, r.now)));
section("QUIZ: by theme                                 started finished     rate", themes, (rows) => pairs(rows, "quiz_started", "quiz_finished").forEach(([t, s, f]) => line(t, s, f, pct(f, s))));
section("QUIZ: how often each subject is answered right    right    wrong     rate", subjects, (rows) => pairs(rows, "yes", "no").forEach(([t, y, n]) => line(t, y, n, pct(y, y + n))));
section("TELEGRAM: join clicks by button", joins, (rows) => rows.forEach((r) => line(r.d[0] || "(before 26 Dec)", r.now)));
section("TELEGRAM: visits by channel and page", telegram, (rows) => rows.forEach((r) => line(r.d.join(" "), r.now)));
section("TESTS                                          started finished     rate", papers, (rows) => pairs(rows, "practice_started", "practice_submitted").forEach(([t, s, f]) => line(t, s, f, pct(f, s))));
