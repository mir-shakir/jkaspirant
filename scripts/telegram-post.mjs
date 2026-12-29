// Post new site updates to our Telegram channels, once each per channel, only after they are live.
//
// It reads the LIVE site (sitemap + each update page's meta tags), so nothing is posted
// before it is merged and deployed.
//
//   node --env-file=.env.local scripts/telegram-post.mjs                  # dry run: show what would be posted
//   node --env-file=.env.local scripts/telegram-post.mjs --send           # post new updates (max 3 messages per channel per run)
//   node --env-file=.env.local scripts/telegram-post.mjs --init --channel @name   # mark everything live as already posted in one channel
//   ... --only <slug> [--force] [--channel @name]                         # limit to one update / one channel (--force re-posts)
//
// Related updates share one message (owner, 28 Dec 2026): new recruitments that come out together,
// or several extended last dates, with a title link for each. Everything else (admit cards, answer
// keys, results, exam dates) always gets its own message. Posts go out at any hour, at once.
//
// It also sends timed announcements the owner has approved, from ops/announcements.json
// (e.g. "check your expected rank", 6 PM on exam day): once per channel, from `at` for
// WINDOW_MIN minutes, and only while the live page shows `mustShow`. Sent ones are kept in the
// same state file. A dry run lists the ones still to come.
//
// Every day from 9 AM (IST) it also posts "today's quiz is live" with the day's theme, once per
// channel, read from the live /daily-quiz page (owner, 25 Dec 2026). Only the theme and
// the link: the preview card carries the rest.
//
// Channels: ops/telegram-channels.json (falls back to TELEGRAM_CHANNEL_ID). A channel that is
// new to the state file starts from now: everything already live is marked as posted for it.
// Env: TELEGRAM_BOT_TOKEN, optional TELEGRAM_STATE_FILE (default ops/telegram-posted.json,
// committed so cloud runs share it), NEXT_PUBLIC_SITE_URL.

import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repo = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://jkaspirant.in").replace(/\/$/, "");
const stateFile = process.env.TELEGRAM_STATE_FILE || resolve(repo, "ops", "telegram-posted.json");
const channelsFile = resolve(repo, "ops", "telegram-channels.json");
const MAX_PER_RUN = 3; // messages per channel
const announcementsFile = process.env.TELEGRAM_ANNOUNCEMENTS_FILE || resolve(repo, "ops", "announcements.json");
const WINDOW_MIN = 150; // two runs of the 2-hourly job: the due one and one retry

const args = process.argv.slice(2);
const send = args.includes("--send");
const init = args.includes("--init");
const force = args.includes("--force");
const arg = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
const only = arg("--only");
const onlyChannel = arg("--channel");

let channels = existsSync(channelsFile)
  ? JSON.parse(readFileSync(channelsFile, "utf8")).channels
  : [process.env.TELEGRAM_CHANNEL_ID].filter(Boolean);
if (onlyChannel) channels = channels.filter((c) => c === onlyChannel);
if (!channels.length) {
  console.error(onlyChannel ? `${onlyChannel} is not in ops/telegram-channels.json` : "no channels configured");
  process.exit(1);
}

const state = existsSync(stateFile) ? JSON.parse(readFileSync(stateFile, "utf8")) : { channels: {} };
state.channels ??= {};
function saveState() {
  mkdirSync(dirname(stateFile), { recursive: true });
  writeFileSync(stateFile, JSON.stringify(state, null, 2) + "\n");
}

const decode = (s) =>
  s.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const escapeHtml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const meta = (html, key) => {
  const m = html.match(new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`));
  return m ? decode(m[1]) : null;
};

// 1. Live update URLs from the sitemap
const sitemap = await (await fetch(`${site}/sitemap.xml`)).text();
const allLive = [...sitemap.matchAll(/<loc>[^<]*\/notifications\/([^<\/]+)<\/loc>/g)].map((m) => m[1]);
let slugs = only ? allLive.filter((s) => s === only) : allLive;
if (only && !slugs.length) {
  console.error(`"${only}" is not live on ${site} (not in the sitemap).`);
  process.exit(1);
}

// A channel seen for the first time starts from now, so it isn't flooded with old updates.
const now = new Date().toISOString();
for (const c of channels) {
  if (state.channels[c] && !init) continue;
  state.channels[c] ??= { posted: {} };
  for (const s of allLive) state.channels[c].posted[s] ??= { at: now, sent: false };
  console.log(`${c}: marked ${allLive.length} live updates as already posted (nothing sent)`);
  if (send || init) saveState();
}
if (init) process.exit(0);

// Timed announcements (owner-approved wording). Skipped when limited to one update.
if (!only) await sendAnnouncements();
async function sendAnnouncements() {
  const items = existsSync(announcementsFile) ? JSON.parse(readFileSync(announcementsFile, "utf8")).items : [];
  for (const a of items) {
    const waiting = channels.filter((c) => !state.channels[c].announced?.[a.id]);
    const minutes = (Date.now() - Date.parse(a.at)) / 60000;
    if (!(minutes <= WINDOW_MIN) || !waiting.length) continue; // missed, badly dated or done
    const text = (c) => `<b>${escapeHtml(a.title)}</b>\n\n${escapeHtml(a.body)}\n\n<a href="${site}${a.page}?utm_source=telegram&utm_medium=social&utm_campaign=${encodeURIComponent(c.replace(/^@/, "").toLowerCase())}">${escapeHtml(`${site.replace(/^https:\/\//, "")}${a.page}`)}</a>`;
    if (minutes < 0 || !send) {
      console.log(`announcement ${a.id}: ${minutes < 0 ? "due" : "due now, was due"} ${a.at}, ${waiting.length} channel(s)${send ? "" : `\n${text(waiting[0])}\n`}`);
      continue;
    }
    const res = await fetch(`${site}${a.page}`);
    if (res.status !== 200 || !(await res.text()).includes(a.mustShow)) {
      console.error(`announcement ${a.id}: NOT SENT, ${a.page} is not showing "${a.mustShow}"`);
      process.exitCode = 1;
      continue;
    }
    if (!process.env.TELEGRAM_BOT_TOKEN) {
      console.error(`announcement ${a.id}: NOT SENT, TELEGRAM_BOT_TOKEN must be set`);
      process.exitCode = 1;
      continue;
    }
    for (const c of waiting) {
      const r = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ chat_id: c, text: text(c), parse_mode: "HTML" }),
      });
      const body = await r.json();
      if (!body.ok) {
        console.error(`${c}: failed announcement ${a.id}: ${body.description}`);
        process.exitCode = 1;
        continue;
      }
      (state.channels[c].announced ??= {})[a.id] = { at: new Date().toISOString(), message_id: body.result.message_id };
      saveState();
      console.log(`${c}: posted announcement ${a.id} (message ${body.result.message_id})`);
    }
  }
}

const istDate = (t = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(t);
if (!only) await sendQuiz();
async function sendQuiz() {
  const today = istDate();
  const minutes = (Date.now() - Date.parse(`${today}T09:00:00+05:30`)) / 60000;
  const waiting = channels.filter((c) => state.channels[c].quiz?.last !== today);
  if (minutes < 0 || minutes > WINDOW_MIN || !waiting.length) return;
  // The page rebuilds on the first visit after midnight, so the first read can still be yesterday's.
  let quiz = null;
  for (let i = 0; i < 4 && !quiz; i++) {
    if (i) await new Promise((r) => setTimeout(r, 8000));
    const html = await (await fetch(`${site}/daily-quiz`)).text();
    const attr = (k) => decode(html.match(new RegExp(`data-quiz-${k}="([^"]*)"`))?.[1] ?? "");
    if (attr("date") === today && attr("theme")) quiz = { theme: attr("theme") };
  }
  if (!quiz) {
    console.error(`daily quiz: NOT SENT, /daily-quiz is not showing the quiz for ${today}`);
    process.exitCode = 1;
    return;
  }
  // A new address every day (utm_content), so Telegram fetches that day's preview card.
  const link = (c) => `${site}/daily-quiz?utm_source=telegram&utm_medium=social&utm_campaign=${encodeURIComponent(c.replace(/^@/, "").toLowerCase())}&utm_content=quiz-${today}`;
  const text = (c) => `<b>Today's quiz is live: ${escapeHtml(quiz.theme)}</b>\n\n<a href="${escapeHtml(link(c))}">${escapeHtml(`${site.replace(/^https?:\/\//, "")}/daily-quiz`)}</a>`;
  for (const c of waiting) {
    if (!send) {
      console.log(`--- would post the daily quiz to ${c}\n${text(c)}\n`);
      continue;
    }
    const r = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: c, text: text(c), parse_mode: "HTML", link_preview_options: { url: link(c), prefer_large_media: true } }),
    });
    const body = await r.json();
    if (!body.ok) {
      console.error(`${c}: failed daily quiz: ${body.description}`);
      process.exitCode = 1;
      continue;
    }
    state.channels[c].quiz = { last: today, message_id: body.result.message_id };
    saveState();
    console.log(`${c}: posted the daily quiz "${quiz.theme}" (message ${body.result.message_id})`);
  }
}

const freshFor = (c) => slugs.filter((s) => force || !state.channels[c].posted[s]);
/** Only these kinds are ever merged. The slug names the kind, see "Update slugs" in CLAUDE.md. */
const MERGED = [
  { test: /-recruitment-20\d\d$/, heading: (n) => `JKSSB: ${n} new recruitments` },
  { test: /-last-date-extended(-|$)/, heading: (n) => `JKSSB: last date extended for ${n} forms` },
];
/** One entry per message: { heading?, slugs }. */
function messagesFor(channel) {
  const out = [];
  for (const slug of freshFor(channel)) {
    const kind = MERGED.find((k) => k.test.test(slug));
    const open = kind && out.find((m) => m.kind === kind);
    if (open) open.slugs.push(slug);
    else out.push({ kind, slugs: [slug] });
  }
  return out;
}
const wanted = [...new Set(channels.flatMap((c) => messagesFor(c).slice(0, MAX_PER_RUN).flatMap((m) => m.slugs)))];
if (!wanted.length) {
  console.log("no new updates to post");
  process.exit();
}

// Links carry a Telegram tag so Analytics can tell Telegram visits apart from
// "direct" ones (app taps send no referrer). The page itself is unchanged.
const tagged = (url, channel) => `${url}?utm_source=telegram&utm_medium=social&utm_campaign=${encodeURIComponent(channel.replace(/^@/, "").toLowerCase())}`;
const textFor = (p, channel) => `<b>${escapeHtml(p.title)}</b>\n\n${escapeHtml(p.summary)}\n\nFull details and the official notice:\n<a href="${tagged(p.url, channel)}">${escapeHtml(p.url.replace(/^https:\/\//, ""))}</a>`;

const messageFor = ({ kind, slugs }, channel) =>
  slugs.length === 1
    ? textFor(posts.get(slugs[0]), channel)
    : `<b>${kind.heading(slugs.length)}</b>\n\n${slugs.map((s) => `• <a href="${tagged(posts.get(s).url, channel)}">${escapeHtml(posts.get(s).title)}</a>`).join("\n\n")}`;
/** This run's messages, without updates whose page could not be read. */
const readyFor = (channel) =>
  messagesFor(channel).slice(0, MAX_PER_RUN).map((m) => ({ ...m, slugs: m.slugs.filter((s) => posts.has(s)) })).filter((m) => m.slugs.length);

// 2. Build each post from the live page
const posts = new Map();
for (const slug of wanted) {
  const url = `${site}/notifications/${slug}`;
  const res = await fetch(url);
  if (res.status !== 200) {
    console.log(`skip ${slug}: page returned ${res.status}`);
    continue;
  }
  const html = await res.text();
  const title = meta(html, "og:title");
  const summary = meta(html, "og:description") || meta(html, "description") || "";
  if (!title) {
    console.log(`skip ${slug}: no title on the page`);
    continue;
  }
  posts.set(slug, { title, summary, url });
}

if (!send) {
  for (const c of channels) for (const m of readyFor(c)) console.log(`--- would post to ${c}: ${m.slugs.join(", ")}\n${messageFor(m, c)}\n`);
  console.log("dry run. add --send to post.");
  process.exit(0);
}

// 3. Send
const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) {
  console.error("TELEGRAM_BOT_TOKEN must be set");
  process.exit(1);
}
for (const c of channels) {
  const left = messagesFor(c).length - MAX_PER_RUN;
  if (left > 0) console.log(`${c}: ${left} more waiting for the next run`);
  for (const m of readyFor(c)) {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: c, text: messageFor(m, c), parse_mode: "HTML", ...(m.slugs.length > 1 ? { link_preview_options: { is_disabled: true } } : {}) }),
    });
    const body = await res.json();
    if (!body.ok) {
      console.error(`${c}: failed ${m.slugs.join(", ")}: ${body.description}`);
      process.exitCode = 1;
      continue;
    }
    for (const slug of m.slugs) state.channels[c].posted[slug] = { at: new Date().toISOString(), sent: true, message_id: body.result.message_id };
    saveState();
    console.log(`${c}: posted ${m.slugs.join(", ")} (message ${body.result.message_id})`);
  }
}
