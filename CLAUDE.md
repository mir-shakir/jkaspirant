# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

JK Aspirant (https://jkaspirant.in) — a mobile-first exam resource website for JKSSB and JKPSC candidates in J&K. Covers notifications, syllabi, previous papers, cut-off history, exam calendars and score/rank tools. Goal: the clean, fast, trustworthy alternative to spammy ad-heavy aggregator sites. The site covers JKSSB only for now; don't claim JKPSC coverage in copy or titles until it has JKPSC content.

The site is **operated by Claude Code sessions**, not by hand-entering data in the admin CRM. See "Operations" below.

## Tech Stack

- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Database:** Supabase (PostgreSQL) with Row Level Security
- **Storage:** Supabase Storage (PDF papers, OG images)
- **Hosting:** Vercel, domain jkaspirant.in
- **Dark mode:** next-themes
- **Sitemap:** `src/app/sitemap.ts`, built from live exams, visible updates and rank tools

## Build & Dev Commands

```bash
npm run dev          # Start dev server (localhost:3000)
npm run build        # Production build
npm run lint         # ESLint
```

## Architecture

### Rendering Strategy
- Exam content pages (`/exams/[slug]/*`) use **SSG** via `generateStaticParams`
- Notifications pages use **ISR** — feed revalidates every 30 min, detail pages every 1 hour
- Admin CRM pages (`/admin/*`) are **client-side** with `"use client"` and Supabase client SDK
- No `use client` on public content pages — keep them server-rendered

### SEO (First-Class Concern)
Every public page must have: `<title>`, meta description, Open Graph tags, JSON-LD structured data, canonical URL, and breadcrumbs. Use `buildMetadata()` from `src/lib/seo.ts` for all page metadata. SEO fields (seo_title, seo_description, focus_keyword) are stored per-record in the database.

### Key Source Paths
- `src/app/` — Next.js App Router pages
- `src/components/` — Shared React components
- `src/lib/supabase/client.ts` — Browser Supabase client (anon key)
- `src/lib/supabase/server.ts` — Server Supabase client (service role, server-only)
- `src/lib/seo.ts` — Metadata builder, JSON-LD helpers
- `src/lib/types/database.ts` — TypeScript interfaces matching DB schema
- `src/config/site.ts` — Site constants (name, URL, keywords)

### URL Structure
```
/                                Home: exam in focus, coming up, latest updates (ISR)
/notifications                   Updates feed (ISR)
/notifications/[slug]            Update detail (ISR)
/exams                           Exam list
/exams/[slug]                    SSG exam overview
/exams/[slug]/syllabus           SSG (404 when the exam has no rows; same for the three tabs below)
/exams/[slug]/previous-papers    SSG
/exams/[slug]/cut-offs           SSG
/exams/[slug]/important-dates    SSG
/calendar                        Upcoming exam / admit card dates
/previous-papers                 All official JKSSB question papers (links to jkssb.nic.in PDFs)
/tools, /tools/[tool]            Rank predictors
/practice                        Practice section (own layout): official papers as HTML + timed tests
/practice/[paper]                Paper with answers (SSG, indexed); /attempt is the timed test (noindex)
/admin/*                         Client-side CRM (auth-protected)
```

### Design & UX rules
The site is one narrow reading column (`.page-shell`, max-w-3xl) built from a few parts in `src/components/ui.tsx`. Keep to them:
- **Anything tappable is a `Row` inside a `GroupList`, a `.btn-primary` / `.btn-secondary`, or a `.chip`.** No tiny inline links, no cards with several links inside. Tap targets are at least 44px tall.
- **One primary action per screen.** Everything else is a row or secondary.
- **Show the answer first, details on demand.** Extra detail goes in a collapsed `<details>` (see the rank predictor).
- **Navigation:** four bottom tabs on phones (Home, Updates, Exams, Tools) in `MobileBottomNav`, the same links in the desktop header, a back link via `Breadcrumb`, and sticky tabs inside an exam (`ExamHeader`). Don't add a hamburger menu.
- Page titles use `PageHeader`; section titles use `Section`. Serif for headings, mono for dates and numbers.
- Plain words. No marketing copy, no "kickers" on every section.

### Database Tables
`exams`, `notifications`, `papers`, `cutoffs`, `syllabus_sections`, `exam_dates` — all have UUID primary keys. Full schema in `claude-info/inititl-plan.md` section 5.

## Technical Rules

- Use Next.js 14 **App Router** — not Pages Router
- All Supabase service role operations must be **server-side only** (Server Actions or Route Handlers)
- Use `next/image` for all images — no raw `<img>` tags
- Tailwind CSS only — no CSS modules or styled-components
- Target **Lighthouse mobile score 90+**
- No ads, no popups — clean reading experience
- PDFs go to Supabase Storage, never in `/public` or the repo. One exception, at the owner's request: small official notices we link from an update (e.g. an answer key) may live in `public/notices/` when the session has no Storage access. Papers and study material still go to Storage. The other exception (owner, 28 Dec 2026): our own calendar PDF and its preview picture, `public/jkssb-exam-calendar-<year>.pdf` and `.png`, made by `scripts/calendar-pdf.mjs`.

## Environment Variables

Required env vars are documented in `.env.local.example`. Key ones:
- `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` — client-side Supabase
- `SUPABASE_SERVICE_ROLE_KEY` — server-side only, never expose to client (also used by `scripts/` on the operator machine)
- `VERCEL_REVALIDATION_SECRET` — ISR revalidation webhook
- `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHANNEL_ID` — channel posting from `scripts/` only

## Before shipping any change

Think like the person who runs the site, not like someone fixing one thing. A change that is right in one way and wrong in another costs the owner a day. Before proposing, and again before merging, go through each point and say briefly how the change handles it:

1. **Accuracy:** every date and number from an official source. Nothing that goes stale where it can't be updated (share images, Telegram posts, cached previews).
2. **SEO:** one URL per search intent (don't split traffic across near-duplicate pages), title, description, canonical, sitemap, and redirects for any URL that moves.
3. **Layout and flow:** the same UI wherever the feature appears; check every way in (homepage card, exam page, old URLs, shared links) on a phone. Check that the flow makes sense end to end (e.g. what a returning visitor sees, what they can still change).
4. **Copy:** plain short English, confident, no repeated caveats. "Jammu division" / "Kashmir division" for the two merit lists, never "Jammu and Kashmir" (that means the whole UT).
5. **Sharing:** how the page looks when shared on WhatsApp, Telegram and X. Share images carry no live numbers. Show rendered images to the owner before committing.
6. **Automation:** can the hourly sync (`.claude/skills/sync-notifications/SKILL.md` and its routine prompt) handle the next stage of this exam (answer key, result, closing) without code it isn't allowed to touch? Fix that in the same change.
7. **Timing and approvals:** exam times, deploy time, and anything the owner must approve (Telegram and X posts, visuals, new features). Propose first, with alternatives; build after the owner agrees.

Messages for the owner go where they will see them (the chat, or a private Telegram note), never only into a file on their Mac.

### Page standards (growth, SEO, AI search)

Every public page meets these. Most are built into the templates; a new page type or template change must keep them, and `node scripts/seo-check.mjs` checks the mechanical ones.

- **Next step in the first screen.** Anything tied to an exam shows the reader's next move right under the title, from where the exam stands now (`examStage()` in `src/config/rank-predictor.ts`): admit card or practice before the exam, "Check your expected rank" after it, the answer key once it's out. Old updates follow the stage too. Never leave the key action at the bottom.
- **One URL per search intent.** Expected cut-off and rank predictor: `/exams/<slug>/expected-cut-off`. Previous cut-off: `/exams/<slug>/previous-cut-off`. News: one update per event. Duplicates redirect (308) and leave the sitemap.
- **Titles follow the stage and the searcher's words**: main phrase first ("JKP Constable Armed/IRP Expected Cut-off 2026"), year in it, post names rather than advertisement numbers, about 60–70 characters before " | JK Aspirant", one H1. Exam pages switch to "Answer Key, Expected Cut-off & Rank Predictor" on their own once the exam is held. Don't rewrite a title that ranks without a reason.
- **Description**: the facts that answer the search (dates, posts, what's on the page), under about 160 characters where possible.
- **Structured data**: breadcrumbs everywhere; FAQ on exam, cut-off and predictor pages; NewsArticle with dateModified on updates; Event on the calendar.
- **Share image**: the exam card (`/og/exam/<slug>`) or the rank card (`/og/rank/<slug>`). No dates, counts or live numbers.
- **AI search** (ChatGPT sends about as many visits as Google): facts stated plainly near the top, official notice linked, `/llms.txt` lists the key pages, IndexNow ping after every deploy (Bing feeds ChatGPT search).
- **Links**: every update links its exam page; every exam page links its expected and previous cut-off, practice paper and latest updates; result pages link cut-offs and what's next.
- **A result page for every exam, before exam day** (owner's rule, 28 Dec 2026): people search for the result the same evening, and a page needs weeks to rank. Add it to `src/content/results/index.ts` as soon as the exam date is announced; it goes public by itself at 4 PM on the exam day and stays at one address: awaited, declared, search. Separate papers get separate pages.
- **No dead ends**: every page offers a next step on our own site beside the official link. An official link is the main button only where the reader must act there (log in, admit card, apply), never for content we have ourselves.
- **Every mistake becomes a rule**: when something wrong reaches the site, fix it and add a check to `scripts/content-check.mjs` (content) or `scripts/seo-check.mjs` (rendered pages) so it can't happen twice. Prefer making the template do it over telling a job to remember it.
- **Free plan reads**: Vercel allows 1,000,000 ISR read units in 30 days. Links use `@/components/Link` (loads a page ahead only on touch or hover), never `next/link`; no script may crawl the whole live site (check a local build, or `--only` on the live one).
- **After every deploy**: `node scripts/seo-check.mjs --only <changed paths>` (exit 0, no new warnings; the whole site is checked on the local build) and `node scripts/indexnow.mjs <changed paths>`. Before a risky change, save a snapshot with `--out tmp/seo-before.json` and compare with `--diff`: every difference must be one you meant.

## Operations (how the site is maintained)

Claude Code sessions (scheduled or manual, on the owner's Mac or in the cloud) do the content work. No paid AI APIs; no GitHub Actions pipelines yet.

- **Repeatable jobs are skills** in `.claude/skills/` (e.g. `sync-notifications`). Scheduled runs invoke the skill rather than improvising, so output stays consistent.
- **Deterministic steps are scripts** in `scripts/`. When a session gets something working (a scraper, an import), it saves it as a script and commits it; later runs execute the script and only fix it when it breaks.
  - `scripts/publish-notification.mjs` — upsert a notification (draft by default), revalidate, announce on Telegram once. Run with `node --env-file=.env.local ...`.
  - `scripts/sources/*.mjs` — one scraper per official source, printing JSON lines `{title, url, date}`.
  - `scripts/sources/jkssb-papers.mjs` — reads JKSSB's official "Previous Question Papers" page and rewrites `src/content/papers.json`, which feeds `/previous-papers`. We only link the official PDFs, never re-host them. Papers tied to an exam go in that exam's `papers` list in `src/content/exams/data/*.json` (label stand-ins "(similar level)").
  - `ops/sync-state.json` — JKSSB notice URLs the sync has already handled (`seen_urls`). Committed so cloud runs share it; update it in the same PR as the site change.
  - `scripts/telegram-post.mjs` — posts updates that are already live on jkaspirant.in (read from the sitemap) to every channel in `ops/telegram-channels.json` (our `@jkaspirant_in` and the partner channel `@JkExamSpark_jkssb`), once each per channel. Related updates share one message with a title link each (owner, 28 Dec 2026): new recruitments that come out together, or several extended last dates. Admit cards, answer keys, results and everything else always get their own; max 3 messages per channel per run, at any hour. The script tells the kind from the slug, so keep these **update slugs**: a new advertisement ends in `-recruitment-<year>`, an extended last date contains `-last-date-extended-`. Dry run by default; `--send` posts; `--init --channel @name` marks everything live as posted in one channel. A channel new to the state starts from now (no backfill). Posted slugs per channel are kept in `ops/telegram-posted.json` (committed, so every cloud run shares it). The bot must be an admin with "Post messages" in each channel. Links in posts carry `utm_source=telegram&utm_medium=social&utm_campaign=<channel>` (shown as a clean jkaspirant.in link) so Analytics reports Telegram visits separately; add the same tag by hand to any one-off post.
  - `scripts/seo-check.mjs` — checks every sitemap page (status, title, description, canonical, one H1, schema, share image, "Application error") and every script file; `--out` saves a snapshot, `--diff a b` compares two. Run after each deploy. `--only /a,/b` checks just those pages: use it after a small deploy, and the full check once at the end of a session. Too many automated requests make Vercel challenge this machine's address (403 Security Checkpoint, exit code 2); visitors are not affected.
  - `scripts/keep-old-assets.mjs` — runs after every build (npm `postbuild`): copies the script and style files the live site uses now, plus those kept by earlier deploys, into the new build, and lists them in `/_next/static/kept-assets.json`; each is dropped 72 hours after the live site stopped using it. Every Next.js build renames ~15 page script files even with no code change, so without this a page Google or a visitor loaded before a deploy breaks into "Application error". Never fails the build.
  - `scripts/result-import.mjs` — turns a JKSSB result / score-sheet PDF into the rows for `/results/<slug>` (rank, roll, name and parentage, marks) and checks them (ranks 1..n, marks never rise, no duplicate rolls). macOS only: reads the PDF with PDFKit (`scripts/lib/pdftext.swift`). A result page exists before the result: an entry in `src/content/results/index.ts` with `pdf: ""` shows "Not declared yet", where the exam stands and past JKSSB result timings (`pastResultGaps`); setting `pdf` and `declared` shows the official PDF at the top; adding `rows` makes the search lead. Same URL throughout, so it ranks before result day. Exam pages, the exam's updates (after its predictor closes) and the closed predictor link to it.
  - `scripts/indexnow.mjs` — tells Bing and the other IndexNow engines which pages changed (`--all` for the whole sitemap). The key file is `public/<key>.txt`.
  - `scripts/growth-report.mjs` — visits by source, the quiz from start to finish, right answers by subject, Telegram joins by button and tests, this week against last. Needs the Analytics key on the owner's Mac.
  - `src/practice/quiz/<Monday>.json` + `scripts/quiz-check.mjs` — the daily quiz, planned a week at a time by the `weekly-quiz` skill: our own quick questions, each with a note shown after the answer. Days without a plan use short questions from official papers. Never show quiz answers to someone who hasn't taken the quiz.
  - `ops/watch.json` + `scripts/watch.mjs` — the watch list: things JKSSB announced for a date (admit card downloads open from X) that the hourly sync confirms on the day and then acts on. An admit card counts as live only when JKSSB's homepage "Download AdmitCard" menu lists that exam (matched on advertisement number and post) and its link loads a login page; JKSSB's login page is shared by all exams, so it proves nothing alone. When live: the update page gets a "Download admit card" button (`action` in `src/content/notifications.ts`), then `--post` sends a fixed Telegram message. Unsure or late items message the owner (`TELEGRAM_OWNER_CHAT_ID`) instead of posting. Steps in the sync-notifications skill.
- **When the sync runs.** Every 2 hours by the clock (7 AM to 5 AM IST on the odd hours, plus 6 PM for exam-day posts), and within minutes of a new JKSSB notice or admit card entry: the *watcher* in Supabase (schema `watcher`, not in this repo) reads JKSSB every minute and starts the same job. `scripts/run-lock.mjs` (branch `claude/run-lock`, never deployed, never delete it) lets only one run work at a time. Older text says "hourly sync": it is this job.
- **Who does what.** The *hourly sync* (cloud) publishes notices and keeps dates right: content files only, no big decisions. The *site manager* (daily about 5 AM, on the owner's Mac; method in the workspace's `reports/site-manager/HOW.md`) reviews everything published in the last day, builds exam pages for new advertisements, and applies safe fixes from the report jobs. New features, and anything the manager may not do, wait for the owner.
  - `scripts/content-check.mjs` checks the content files against the page standards in about a second: ERROR (don't merge), WARN (stale or weak), TODO (for the manager). Run it before every pull request that touches content.
  - `ops/manager-queue.json` is where the sync leaves work for the manager.
- **Scratch output** (drafts, downloaded PDFs) goes in `tmp/` (gitignored). PDFs to keep go to Supabase Storage.
- **Accuracy over speed:** official sources only, link the original notice, never invent dates/numbers. New items are drafts until the owner approves, unless the owner has switched auto-publish on.
- **Ask the owner** when blocked on accounts, credentials, CAPTCHAs, or anything needing a judgement call — then wait.
- **Which exams are live** is set in `src/config/exams.ts` (an exam needs no database row to be listed; entries marked `awaited` have an advertisement out but no exam date). Exams not listed there are hidden everywhere, and so are updates tied to them. For listed exams, only the title, board, confirmed post count and one-line status from that file are shown; pay scale, eligibility and description from the database are not displayed. Syllabus / Papers / Cut-offs / Dates tabs appear only when the database has rows for them. Add an exam there only when its facts are confirmed.
- **File-backed content** (edit + commit; works from sessions with no database access):
  - `src/content/notifications.ts` — updates shown alongside rows from the `notifications` table (database wins on a slug clash). Each gets a full detail page.
  - `src/content/calendar.ts` — dated events for "Coming up" on the homepage and `/calendar`. Past dates drop off the homepage on their own.
  - `src/content/calendar-changes.ts` — "What changed" on `/calendar`, newest first. A line for every date JKSSB moves, extends or adds, and every admit card that opens, in the same change. It is why people come back.
  - `src/config/spotlight.ts` — the homepage "exam in focus" card: headline, one-line detail, stage tracker, buttons. Set to `null` when nothing is hot. The checker warns when an exam is within three days and the card is about something else, or when the card has had no news for a week.
  - `src/config/rank-predictor.ts` — one entry per exam rank tool (`/tools/<toolSlug>`).
- **When an exam moves a stage** (answer key, objections, result): update the spotlight headline and stages, add an update in `src/content/notifications.ts` (or the database), adjust `src/content/calendar.ts`, update the exam's `status` line in `src/config/exams.ts`, and flip `answerKeyReleased` in the rank config. Exam-page titles, the next-step buttons on every update of that exam and the share images follow from the rank config (`examStage()`); don't hand-edit them per stage.
- **Expected cut-off before the exam:** give a locked entry `early: { low, high, why }` (our open-merit range with one plain reason, from the last official cut-off and the post counts). The exam page then leads with the range and `/exams/<slug>/expected-cut-off` shows it in the first screen, so there is something to index and read days ahead. Remove `early` when the predictor opens; before opening, tune `anchorScore`, `appeared`, shares and gaps.
- **Rank tool before the exam:** an entry with `isOpen: false` renders a locked page (no inputs, nothing saved, no database calls): when it opens with a live countdown, how it will work, exam date, marking and posts by category. The API also refuses submissions. On exam day: set `model.anchorScore` and `appeared` from the best available estimate, then flip `isOpen` to true. It may go live quietly before the evening.
- **Exam-day announcement: 6:00 PM IST, every exam** (owner's rule, 20 Dec 2026: nobody has their score ready right after the paper). The Telegram post and the X post about the predictor both go at 6 PM, never earlier. Get the owner's approval of both texts beforehand, then add the Telegram one to `ops/announcements.json` (`scripts/telegram-post.mjs`, run hourly by the sync, sends it once per channel from its `at` time, for 90 minutes, if the live page shows `mustShow`); the X post is a one-time scheduled task on the owner's Mac (Claude in Chrome). Don't add a site update that day that the sync would announce earlier.
- **Closing a rank tool** (when new scores have dried up): freeze the data into `src/content/rank-snapshots/<examKey>.json` (totals, per-day counts, the `rank_stats` histogram, category counts and medians, the masked top 10; see the FAA file and register it in `index.ts`), then set `isOpen: false` and `closedOn` in the rank config. A single-list tool's page becomes a results page at the same URL (several lists: see below) (says the predictor ran and is closed, expected cut-offs by category, charts, frozen leaderboard); people who saved a score still see it. The API refuses new scores once `isOpen` is false.
- **Several merit lists** (e.g. Constable Executive: Jammu / Kashmir; Armed/IRP / SDRF): one rank config entry per list, each with its own `toolSlug` and `examKey` and a `list` name, sharing the `examSlug`. From before the exam and for good, everything lives on one page: the expected cut-off page has one rank form with a required list choice ("Jammu division" / "Kashmir division", never bare "Jammu"/"Kashmir") and the cut-offs behind a list switch (`MeritLists`). Links use `toolHref()`, which points at that page with `?list=<list>`; the per-list `/tools/...` pages redirect there (a 308 in `next.config.mjs`, plus a fallback in the tool page) and are left out of the sitemap. Close the lists of an exam together, each with its own snapshot: the same page then shows every list's frozen results (`ClosedLists`, `ClosedResults`). Keep the redirects after closing: browsers remember a 308, so sending people back to `/tools/...` would loop, and the page keeps its ranking. One score per phone per exam: once a phone saves a score in one list, the list choice locks to it (the cut-off switch stays free) and the API refuses a new score in a sibling list (409).
- **Rank predictor.** `src/app/api/rank/route.ts` stores scores in `score_submissions` (migrations `006`–`008`) and returns counts plus the leaderboard; the estimate is computed in the browser by `predict()` in `src/lib/rank.ts`.
  - *Estimate:* starts from the `model` in the rank config (expected score at a known rank, spread, uncertainty), shifts with shared scores, and is never better than the number of higher scores already shared. The headline range is deliberately tight (about 100 ranks, `shownRange()`); the honest wider band drives the verdict and sits under "See the details". Tune `model.anchorScore` as better cut-off information arrives; after the official result, set it to the real cut-off and `uncertainty` to about 1.
  - *How shared scores are used:* under 100 scores, only the median nudges the estimate (`selectionTilt`, `sampleDoubt`). From 100 scores, the open-merit cut-off is read from the top of the shared scores (`cutoffFromTopScores()`): `topBoost` says how over-represented top candidates are among sharers, and the weight on data is n / (n + 300). Scores at or above `ignoreScoresFrom` are treated as fake. If estimates look too harsh or too soft against outside evidence, `topBoost` is the setting to change (lower = softer).
  - *Category seats:* `openSeats` and `reserved` in the rank config hold the notification's post breakup. The top `openSeats` overall take open-merit seats whatever their category; reserved candidates below that line are ranked inside their category against its seats. Each reserved category has a `share` (of candidates) and `gap` (marks below average); both are estimates to tune. Categories not listed in `reserved` are treated as open merit.
  - *One score per phone:* a phone is recognised by an httpOnly cookie backed by a localStorage id. A saved score can be corrected once, and once more after `answerKeyReleased` is set. New phones per network address are capped per day. A returning visitor sees their saved rank instead of the form.
  - *Leaderboard:* opt-in, top 10. The full name is stored privately in `full_name` (migration `008`); the site only ever sends the masked form (`maskName()`, first two letters of up to three names, e.g. `Sh*** Ah*** Mi***`). Entries saved before migration 008 have only the older one-letter mask. Scores above `leaderboardMaxScore` are kept off the board. To remove a fake entry, set `on_leaderboard = false` (or delete the row) in Supabase.
- **Contact:** `/contact` (name (required) + a single message box + optional email/phone, migration `010`; `/feedback` redirects here) posts to `src/app/api/feedback/route.ts`, stored in Supabase `feedback` (migration `009`, service role only; honeypot field + 8 per network per day; `kind` is always `other` now). Exam and update pages have a "Contact us" row with the page prefilled. The daily health check on the owner's Mac reads the `new` rows, drafts a reply for the owner and marks them `seen`; the hourly sync leaves messages alone. `done` = answered or dropped by the owner. Confirmed data errors go through the normal flow.
- **About / Privacy:** `/about` (first-person "we": why the site exists and why it can be trusted; no owner name or social links, by the owner's choice) and `/privacy` (what's stored; disclaimer). Update `/privacy` whenever the site starts storing something new.
- **Old address redirect:** `src/middleware.ts` sends pages on `jkaspirants.vercel.app` to the main domain when `REDIRECT_TO_PRIMARY=1`, and carries the visitor's device id across so saved ranks and the one-score rule survive the move. API routes and files are not redirected.
- **Vercel free plan:** 4 hours of Active CPU per rolling 30 days; past it Vercel can pause the whole site (503). Keep middleware off normal page views (the `has` conditions in `src/middleware.ts`), keep `revalidate` at 1800 or more, and don't deploy for trivia: each deploy rebuilds every page's cache. Deployment storage is limited too (warning mail at 75%, 28 Dec 2026): `scripts/skip-deploy.sh` (from `vercel.json`) builds only `main`, and only when something outside `ops/`, `.claude/`, `scripts/`, `docs/` and `*.md` changed. So branches have no preview: check them on a local build, and don't wait for a deploy after a state-only merge. Old deployments are deleted after a day (previews, failed) or a week (production); the last three production ones always stay. Usage: Vercel dashboard > Usage > Fluid Active CPU, by Type.
- **Analytics:** Google Analytics 4 loads from `src/components/Analytics.tsx` (ID in `siteConfig.gaId`, not on `/admin`). Report an action with `track()` from `src/lib/analytics.ts`, or put `data-event="name"` on a link or button. Current events: `rank_predicted`, `score_corrected`, `leaderboard_join`, `leaderboard_leave`, `share`, `telegram_join_click`, `pdf_open`, `rank_details_open`, `contact_sent`, `practice_start_click`, `practice_started`, `practice_submitted` (params: `paper`, `finished_by` submit|time_up, `answered`, `total_questions`, `minutes_taken`; no score). Event params only show in reports once registered as custom definitions in GA (Admin → Custom definitions); the service account is read-only. Analytics is off on localhost/.localhost so local testing doesn't count. Never send names, scores or anything identifying.
- **Calendar page** (`/calendar`, redesigned 28 Dec 2026; plan and numbers in the workspace's `notes/calendar-redesign/PLAN.md`): the hero page, found all year. Order: next exam card, pick your exam, the year wall, Download PDF (`?download=1` makes it save in one tap) / Share, why the months move + Telegram, fixed dates, what changed, results, every post, FAQ. The wall comes from `periods` in `src/content/annual-calendar.ts` (`from`, `span`, `short`, `kind`) and the open forms from the "applications open" / "last date to apply" events (`src/lib/calendar-wall.ts`); the exam buttons from `src/components/calendar/exam-picks.ts`. All posts stay in the HTML. JKSSB's PDF is only the source at the bottom: a third of visitors used to leave through it. After any change to `periods`, run `node scripts/calendar-pdf.mjs` on the Mac and look at every page. The PDF holds only the planned months and standing rules, never a date that can change. Events: `calendar_exam_pick`, `calendar_exam_action`, `calendar_exam_save`, `calendar_block_open`, `calendar_next_open`, `calendar_changes_open`, `calendar_pdf_save`; visits from the PDF carry `utm_source=pdf`.
- **Telegram:** `TelegramNudge` shows our own channel first (`telegramUrl`, @jkaspirant_in: "JKSSB updates", official updates only) and the partner channel as a smaller second row (`notesChannelUrl`, @JkExamSpark_jkssb: "Free notes and PDFs"), by the owner's decision of 23 Dec 2026. One card per page at most, after the main content, plus a footer link to ours. Clicks are the `telegram_join_click` event with label `updates` or `notes`. Don't add more placements or pop-ups. The sync still posts to both channels.
- **Practice section** (`/practice`, started 30 Nov 2026): official previous-year papers as HTML pages plus a timed test with a score card against past cut-offs. Kept apart from the public information site on purpose: routes live in `src/app/(practice)/practice/` with their own layout (no tab bar), code and data in `src/practice/` (`papers.ts` registry, `data/<slug>.json` questions, `score.ts`, `components/`). Public pages live in `src/app/(site)/` with `SiteChrome`. Practice may read public data (exam facts, past cut-offs) but never changes it; public pages link in from the exam page ("Practise before the exam" near the top until the exam, then a row under Prepare), the expected and previous cut-off pages, updates of an exam that is still ahead, `/previous-papers`, and the homepage card's second button when the owner chooses. Attempts stay in the browser (localStorage), nothing is sent. A test runs in *practice mode* (pause any time; leaving the page pauses it) or *exam mode* (the clock never stops). After submitting, a short screen leads to the detailed report (`report.ts`, `components/Report.tsx`): all arithmetic on the person's own answers plus each question's `topic` tag, so it is instant and never wrong about them; don't call it AI. Every new paper needs `topic` on each question (Gemini's `topic` field; same wording across papers). `scripts/practice-import.mjs` maps variant topic names to one (add new ones there). Class-IV mock tests (`mock: true` in `papers.ts`) are put together by `scripts/practice-mocks.mjs` from questions of other official papers in JKSSB's 2025 MTS split; re-running it reshuffles nothing unless the source papers change, and each question shows its source. Answers come from JKSSB's provisional key plus the final key's changes, except where the key is plainly wrong: then `answer` holds the correct option and `officialKey` keeps JKSSB's (owner's call, 30 Nov 2026; only when confident, and the paper's FAQ lists those questions); scanned papers are transcribed by Gemini (gemini-handoff) and checked against the page images before publishing. Add a paper with `node scripts/practice-import.mjs <gemini paper.json> <slug> <figures dir>` (writes `src/practice/data/<slug>.json`, copies figures to `public/practice/<slug>/`, flags anything uncertain), then register it in `src/practice/papers.ts`. `src/practice/types.ts` holds the client-safe types/helpers; `cutoffs.ts` is server-only, so the test page bundles only its own paper.
- **Daily quiz** (`/daily-quiz`, 23 Dec 2026): ten questions a day from `src/practice/bank.ts` (every general-subject question of the official papers, no mocks, nothing dated), new at midnight IST, start card first (`#start` in the link skips it), yesterday's answers below. The score and streak stay on the phone (`src/practice/daily.ts`). It has a tab, a homepage card and a link after each mock test: don't add more. Topic pages: `/practice/topics/<topic>`. New papers join the bank by themselves; a new general topic name needs a line in `SUBJECTS`. `TestBar` is the slim "Start test" bar on paper pages: only after the start card scrolls away, closable, nowhere else. Events: `quiz_card_click`, `quiz_started`, `quiz_finished`; `practice_start_click` with label `<slug>:bar` is the bar.
- Paid PDF bundles (Razorpay), `/search` and `/resources` were removed on 16 Nov 2026 (see git history to restore). `next.config.mjs` redirects their old URLs. The admin CRM keeps only the content pages.

## Implementation Plans

Original phase 1 plans are in `docs/superpowers/plans/` (historical; phase 1 is built). Master index: `2026-03-26-phase1-master-plan.md`.
