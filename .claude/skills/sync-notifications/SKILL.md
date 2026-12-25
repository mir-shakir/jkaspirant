---
name: sync-notifications
description: Check official J&K exam sources for new notices, prepare site notifications, and publish after approval. Use for scheduled or manual "sync updates" runs.
---

# Sync notifications

Goal: every new official notice relevant to JKSSB/JKPSC aspirants appears on the site (and Telegram) quickly, accurately, and exactly once.

## Sources (official only — never copy aggregator sites)
| Source | Page |
|---|---|
| JKSSB | https://jkssb.nic.in/Whatsnew.html |
| JKPSC | https://jkpsc.nic.in (What's New / Notifications) |

Add more sources here (JKBOSE, KU, JU, JKP) only after a script exists for them.

## Steps
1. For each source, run its scraper in `scripts/sources/` (e.g. `node scripts/sources/jkssb.mjs`). If no scraper exists yet, or it fails because the page changed, inspect the page (browser or curl), write/fix the scraper, and commit it. Scrapers print JSON lines: `{title, url, date}`.
2. Dedupe: skip any item whose PDF file name already appears in `src/content/notifications.ts`, or whose `source_url` or slug already exists in the `notifications` table. Do not rely on memory of previous runs.
   Relevance: only items for exams listed in `src/config/exams.ts`, plus new advertisements, exam schedules and admit cards for big recruitments. Results and lists for posts we don't cover are skipped; mention any notable ones to the owner instead of publishing.
   JKSSB's "date" is read from the PDF file name and is often the exam date, not the posting date; page order is what tells you what's newest. Scanned PDFs have no text layer: render the pages (PDFKit on macOS) and read them as images.
3. For each new item, open the PDF/notice and extract: exam/post, notification number, category (`notification | admit_card | answer_key | result`), key dates, vacancies, fee, eligibility summary. Never guess a date or number — if it isn't in the source, leave it out.
4. Write `tmp/notifications/<slug>.json` (format in `scripts/publish-notification.mjs`). Slug rule: `<board>-<post>-<category>-<year>`, e.g. `jkssb-faa-answer-key-2026`. Body: short plain-language summary, a key-dates list, and "Official notice: <source_url>".
   No database credentials in this session (e.g. a cloud session)? Add the item to `src/content/notifications.ts` instead, plus any dated events to `src/content/calendar.ts`, and commit after approval. Skip step 5.
5. Save as drafts: `node --env-file=.env.local scripts/publish-notification.mjs tmp/notifications/<slug>.json`
6. Approval: list the drafts (title + one line each) to the owner and wait. Only after approval run again with `--publish --telegram`.
   (Once the owner says auto-publish is on, skip the wait for JKSSB/JKPSC items.)
7. Watch list (`ops/watch.json`, `scripts/watch.mjs`): things JKSSB announced for a date that we confirm on the day.
   - **Adding:** when you record an admit card notice that gives a "from" date, add an item in the same change: `id` (`admit-<exam>-<year>`), `kind: "admit_card"`, `exam`, `name` (plain words, e.g. "JKP Constable (Armed/IRP & SDRF)"), `from` (ISO date), `match` (strings that must all appear in JKSSB's homepage "Download AdmitCard" menu entry: the advertisement number as JKSSB writes it, e.g. "14 of 2025", plus a post word, e.g. "Armed"), `update` (our update's slug), `status: "open"`.
   - **Checking, every run:** `node scripts/watch.mjs --notify --write`. It only looks at open items whose date has come. Results: `waiting` (not in JKSSB's menu yet: do nothing), `live`, or `unsure` / late (it messages the owner; nothing is posted).
   - **When an item is live:** in one branch, on the item's update in `src/content/notifications.ts`: add `action: { href: <item.link>, label: "Download admit card", note: "JKSSB's login page. Use the username and password from your application." }`, set `updated_at` to now, change the title and summary to the "live" form below (same slug), and add "<strong>Admit cards are out (<date>).</strong> Use the button above…" as the first line of the body. Move the homepage card on if this exam is in it (stage "Admit card" done, "Exam" current, main button "Download admit card" to the update). Commit with the `ops/watch.json` change, PR, merge (content and state only), wait for the deploy.
   - **Admit card titles** use the words people search, from the day of the notice, so the page can rank before the cards are out. Police posts start with "JKP", other JKSSB posts with "JKSSB"; "Admit Card <year>" follows the post name directly. Keep it near 65 characters and never change the slug.
     - Notice day: "<JKP/JKSSB post> Admit Card <year>: Release Date, Download Link", e.g. "JKP Constable Armed/IRP & SDRF Admit Card 2026: Release Date, Download Link". The summary gives the release and exam dates from the notice. Don't say or imply the card is out.
     - Live: "<JKP/JKSSB post> Admit Card <year> Out: Download Link, Exam <day month>", e.g. "JKP Constable Admit Card 2026 Out: Download Link, Exam 13 December". The summary says it is out and mentions the direct login link, how to download and the exam-day rules.
   - **Then post:** `node scripts/watch.mjs --post <id> --send`. It refuses unless our live page shows the JKSSB link, posts a fixed message to every channel in `ops/telegram-channels.json`, and marks the item `done`. Commit `ops/watch.json` in the Telegram state PR.
   - Never post a watch item any other way, never mark one live by hand, and never use other channels' posts as proof.
   - **Results we have a page waiting for** (`src/content/results/index.ts` entries with `pdf: ""`, e.g. FAA, JK Police SI): when JKSSB posts that exam's result or score sheet, in one branch: set `pdf` to the official URL and `declared` to the date (this flips the page to "Declared" with the official PDF at the top and a "Result Out" title), add the result update in `src/content/notifications.ts`, update the exam's `status` in `src/config/exams.ts`, commit, PR, merge (content only). Then message the owner (private note): "<exam> result is out. Page shows the official PDF; the roll number / name search needs the Mac: `node scripts/result-import.mjs <pdf url> <slug>`." Never post the result to Telegram without the owner's OK.
   - **The search (Mac session only):** `node scripts/result-import.mjs <pdf url> <slug>` writes the rows and must exit 0 (ranks 1..n, no gaps, marks never rise, no duplicate rolls). Import the JSON in `index.ts` as the entry's `rows`. Build, check the page on a phone (search a roll number from the PDF's first and last pages), merge, then `node scripts/indexnow.mjs /results/<slug> /results`.
   - **JKSSB's annual calendar** ("Tentative Annual Examination Calendar, 2027"; last year's came on 18 December): the most searched notice of the year, so ship it in the same run. In `src/content/annual-calendar.ts` set `annualCalendar.pdf`, `published` (e.g. "24 December 2026") and `periods` (one per month window in time order, posts grouped by advertisement, every line of the notice's table included, `href` where we have a page); `/calendar` and its title switch on their own. If JKSSB revises the calendar, update the same file, the months in the exam pages' `dates` and `CALENDAR_2027_FAQS` in the calendar page. Add an update titled "JKSSB Exam Calendar 2027 Out: Month-wise Schedule, PDF" that links `/calendar`. Exact dates never go into `calendarEvents` from it: it gives months only.
8. After any merge that changed the site, once the deploy is live: `node scripts/seo-check.mjs` (must exit 0; report any problem to the owner) and `node scripts/indexnow.mjs <each changed or new page path>` (e.g. the new update, its exam page, the expected cut-off page).
9. Report: what was new, what was published, any source that failed, each watch item checked (state and reason), and the site check result.

## Rules
- Official sources and links only. Every item links to the original notice.
- Never re-announce an item on Telegram (the script handles this; don't bypass it).
- `scripts/telegram-post.mjs --send` also sends the owner-approved timed posts in `ops/announcements.json` (rank predictor on exam day, 6 PM IST). Run it every run, commit `ops/telegram-posted.json` afterwards as usual, and report what it says about announcements. Never add, edit or re-time an announcement yourself.
- Big exams (lakh+ candidates): also update the exam hub page (`exams` / `exam_dates` tables) when dates change.
- When the exam in focus moves a stage, update `src/config/spotlight.ts` and `src/content/calendar.ts` in the same change (see "Operations" in CLAUDE.md).
- Only PDFs on jkssb.nic.in count. "Solved" or unofficial answer keys and question papers going round on social media are never a source, even when a post calls them provisional (13 Dec 2026: a solved Constable key circulated within hours of the exam).
- **Answer key for an exam with a rank predictor:** in `src/config/rank-predictor.ts`, set `answerKeyReleased: true` and `answerKeyUrl: "<official PDF>"` on every entry of that exam (both lists when there are two, e.g. the two `constable({...})` calls for Jammu division and Kashmir division). Change nothing else in that file; never touch `isOpen` or the model. Link the predictor as `/exams/<examSlug>/expected-cut-off` (one page for all lists), not `/tools/...`.
- Two merit lists for Jammu and Kashmir are always "Jammu division" and "Kashmir division" in titles, copy and Telegram. Never write "Jammu and Kashmir" or "Jammu or Kashmir" for them: on its own that means the whole UT.
