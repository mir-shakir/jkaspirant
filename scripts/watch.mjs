// Watch list: things JKSSB has announced for a date, which we confirm on the day
// and then act on. Today: "admit card downloads open". Kept in ops/watch.json.
//
//   node scripts/watch.mjs                      # check due items, print JSON, change nothing
//   node scripts/watch.mjs --write              # same, and save lastCheck / status changes to ops/watch.json
//   node scripts/watch.mjs --notify --write     # also message the owner about items that need a person
//   node --env-file=.env.local scripts/watch.mjs --post <id> --send   # Telegram post for a live item, then mark it done
//
// How an admit card is confirmed live (JKSSB has one login page for all exams, so the
// login page alone proves nothing): JKSSB's homepage has a "Download AdmitCard" menu
// that lists, by name and advertisement number, each exam whose admit cards are open.
// An item is live when an entry in that menu matches every string in `match` AND its
// link loads a real login page. Each fetch is tried 3 times with a generous timeout.
//
// Item states: open -> live (site updated, post pending) -> done. "escalated" means the
// owner was asked; it stays checkable and can still go live.
//
// Item fields: id, kind ("admit_card"), exam (examSlug), name (plain words, for messages),
// from (ISO date the notice gives), match (strings that must all appear in the menu entry,
// e.g. ["12 of 2025", "Executive"]), update (slug of our update page), status, plus
// written by this script: lastCheck, link, escalatedAt, postedAt.
//
// Env: TELEGRAM_BOT_TOKEN for posts and owner messages; TELEGRAM_OWNER_CHAT_ID (the owner's
// private chat with the bot) for escalations. Without it, escalations are printed only and
// the run report must carry them.

import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const FILE = process.env.WATCH_FILE || "ops/watch.json";
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://jkaspirant.in";
const HOME = "https://jkssb.nic.in/";
const args = process.argv.slice(2);
const has = (f) => args.includes(f);
const arg = (f) => (args.includes(f) ? args[args.indexOf(f) + 1] : null);

const state = JSON.parse(readFileSync(FILE, "utf8"));
const save = () => writeFileSync(FILE, JSON.stringify(state, null, 1) + "\n");
const nowIST = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 16).replace("T", " ");
const todayIST = () => nowIST().slice(0, 10);
const hourIST = () => Number(nowIST().slice(11, 13));

/** curl with retries and a long timeout; JKSSB is slow and busy on release days. */
function fetchText(url) {
  let last = "";
  for (let i = 1; i <= 3; i++) {
    try {
      const out = execFileSync("curl", ["-sk", "-L", "-A", "Mozilla/5.0", "--connect-timeout", "45", "-m", "90", "-w", "\n%{http_code}", url], {
        encoding: "utf8",
        maxBuffer: 20e6,
      });
      const code = out.slice(out.lastIndexOf("\n") + 1);
      if (code === "200") return { ok: true, body: out.slice(0, out.lastIndexOf("\n")) };
      last = `HTTP ${code}`;
    } catch (e) {
      last = String(e.message).split("\n")[0];
    }
    if (i < 3) execFileSync("sleep", ["20"]);
  }
  return { ok: false, error: last };
}

/** Entries of the "Download AdmitCard" menu on JKSSB's homepage: [{ text, href }]. */
function admitMenu(html) {
  const clean = html.replace(/<!--[\s\S]*?-->/g, "");
  const at = clean.search(/>\s*Download\s*Admit\s*Card\s*</i);
  if (at < 0) return null;
  const rest = clean.slice(at);
  const ul = rest.match(/<ul[^>]*>([\s\S]*?)<\/ul>/i);
  // The menu's own <ul> starts right after its label; a later one belongs to another menu.
  if (!ul || ul.index > 400) return [];
  return [...ul[1].matchAll(/<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)].map((m) => ({
    href: new URL(m[1], HOME).href,
    text: m[2].replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(),
  }));
}

const isLoginPage = (html) => /type=["']?password/i.test(html) && /captcha/i.test(html) && /log\s*in/i.test(html);

function check(item, home) {
  if (!home.ok) return { state: "unsure", reason: `JKSSB homepage did not load (${home.error})` };
  const menu = admitMenu(home.body);
  if (menu === null) return { state: "unsure", reason: "no Download AdmitCard menu on JKSSB's homepage (layout changed?)" };
  const entry = menu.find((e) => item.match.every((m) => e.text.toLowerCase().includes(m.toLowerCase())));
  if (!entry) return { state: "waiting", reason: `not in the menu yet (menu: ${menu.map((e) => e.text).join("; ") || "empty"})` };
  const page = fetchText(entry.href);
  if (!page.ok) return { state: "unsure", reason: `menu lists "${entry.text}" but its link did not load (${page.error})`, link: entry.href };
  if (!isLoginPage(page.body)) return { state: "unsure", reason: `menu lists "${entry.text}" but the link is not a login page`, link: entry.href };
  return { state: "live", reason: `menu lists "${entry.text}" and its login page loads`, link: entry.href };
}

// From 10 PM to 8 AM (IST) channel posts arrive without a sound (owner, 28 Dec 2026).
const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", hourCycle: "h23" }).format(new Date()));
const night = hour >= 22 || hour < 8;

async function tg(chat, text, silent = false) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN missing");
  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chat, text, parse_mode: "HTML", ...(silent ? { disable_notification: true } : {}) }),
  });
  const j = await r.json();
  if (!j.ok) throw new Error(j.description);
  return j.result.message_id;
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// --- post mode: announce a live item, only once our page shows the download button ---
if (arg("--post")) {
  const item = state.items.find((i) => i.id === arg("--post"));
  if (!item) throw new Error(`no item ${arg("--post")}`);
  if (item.status !== "live") throw new Error(`item is ${item.status}, not live`);
  const pageUrl = `${SITE}/notifications/${item.update}`;
  const page = await (await fetch(pageUrl)).text();
  if (!item.link || !page.includes(item.link.replace(/&/g, "&amp;")) && !page.includes(item.link)) {
    throw new Error(`${pageUrl} does not show the download link yet; deploy the site change first`);
  }
  const channels = JSON.parse(readFileSync("ops/telegram-channels.json", "utf8")).channels;
  const sent = {};
  for (const ch of channels) {
    const tagged = `${pageUrl}?utm_source=telegram&utm_medium=social&utm_campaign=${encodeURIComponent(ch.replace(/^@/, "").toLowerCase())}`;
    const text = `<b>${esc(item.name)} admit card is out: download now</b>\n\nAdmit cards can now be downloaded. Our page has a direct button to JKSSB's admit card login, plus what to carry and the exam-day rules.\n\n👉 <a href="${tagged}">${esc(pageUrl.replace(/^https:\/\//, ""))}</a>`;
    if (!has("--send")) {
      console.log(`[dry run] ${ch}:\n${text}\n`);
      continue;
    }
    try {
      sent[ch] = await tg(ch, text, night);
      console.log(`${ch}: sent, message ${sent[ch]}`);
    } catch (e) {
      console.log(`${ch}: FAILED ${e.message}`);
    }
  }
  if (has("--send") && Object.keys(sent).length) {
    item.status = "done";
    item.postedAt = nowIST();
    item.posted = sent;
    save();
  }
  process.exit(0);
}

// --- check mode ---
const due = state.items.filter((i) => ["open", "escalated"].includes(i.status) && i.from <= todayIST());
const results = [];
if (due.length) {
  const home = fetchText(HOME);
  for (const item of due) {
    const r = check(item, home);
    // A late card is reported by the 9 PM run only: JKSSB often uploads during the day, and one message a day is enough.
    const late = r.state === "waiting" && hourIST() === 21;
    const needsOwner = r.state === "unsure" || late;
    results.push({ id: item.id, name: item.name, update: item.update, ...r, needsOwner });
    if (has("--write")) {
      item.lastCheck = `${nowIST()} IST: ${r.state}`;
      if (r.link) item.link = r.link;
      if (r.state === "live") item.status = "live";
    }
    if (needsOwner && has("--notify") && item.escalatedAt?.slice(0, 10) !== todayIST()) {
      const chat = process.env.TELEGRAM_OWNER_CHAT_ID;
      const msg = `<b>Needs a look: ${esc(item.name)} admit card</b>\n\nJKSSB said downloads open from ${item.from}. Check at ${nowIST()} IST: ${esc(r.reason)}.\n\nNothing was posted. Check jkssb.nic.in and tell Claude whether to post.`;
      if (chat) {
        try {
          await tg(chat, msg);
          if (has("--write")) {
            item.escalatedAt = nowIST();
            item.status = "escalated";
          }
        } catch (e) {
          results.at(-1).notifyError = e.message;
        }
      } else results.at(-1).notifyError = "TELEGRAM_OWNER_CHAT_ID not set: put this in the run report";
    }
  }
  if (has("--write")) save();
}
console.log(JSON.stringify({ checkedAt: `${nowIST()} IST`, due: due.length, results }, null, 1));
