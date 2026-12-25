---
name: weekly-quiz
description: Write, fact-check and ship next week's daily quiz (seven themed days of ten quick questions). Use for the scheduled weekly quiz run or when asked to plan quiz content.
---

# Weekly quiz

People take the quiz on a phone, on a bus, with five minutes. It should feel like fun and leave them knowing ten new things.

## Before writing
1. The job runs on Friday and again on Sunday, for the week starting the next Monday. Each week is one file named by its Monday, so the work is never done twice: `git pull`, then if `src/practice/quiz/<next Monday>.json` is on `main`, or an open PR adds it, stop there (finish that PR if it only needs merging).
2. Read the last four weeks so no question, answer or note repeats.
3. If Analytics is available, compare `quiz_started` with `quiz_finished` by day: write more of the themes people finish.

## A good question
- Answered in the head in about ten seconds. No calculation beyond one easy step, no long reading, no "which of the statements are correct".
- On JKSSB's syllabus: J&K, GK, science, English, computers, light reasoning. At least two J&K questions a day.
- One answer that nobody can argue with. Wrong options are believable, never silly.
- Nothing that dates: no current office holders, records, prices, rankings or "latest".
- Our own words. Never copy a question from a coaching site, book or app.

## A good note
One or two short sentences, shown after the answer. It says something the reader didn't know and will want to repeat: why it is so, where a word comes from, a trick to remember it, what exams swap it with. Never just restate the answer. No "Did you know".

## A good week
Seven days, Monday to Sunday, each with a `theme` (two to four words) and a `line` (one short line). About half of each day follows the theme and the rest is a mix. Start easy, put the hardest last. Vary the themes from week to week; Sunday is a mixed challenge, a little harder.

## Check every fact
- Find a reliable source for every answer and every claim in a note (government, encyclopaedia, university, official product help). Memory is not a source.
- Then go through the whole week again as someone trying to prove each question wrong: a second defensible option, a disputed number, a date that differs between sources. Replace anything doubtful; never soften it with "about" to hide doubt.

## Ship
1. Save `src/practice/quiz/<Monday>.json` (same shape as earlier weeks), import it in `src/practice/quiz/index.ts`, spread right answers over A to D.
2. `node scripts/quiz-check.mjs`, `npm run lint`, `npm run build`. To see a day: `QUIZ_PREVIEW_DATE=<date> npm run build`, then `npm run start`.
3. Branch `claude/quiz-<Monday>`, open a PR with a table of every question, its answer and its source link.
4. Merge it when all checks pass, the PR touches only `src/practice/quiz/`, and every fact has a source (owner, 25 Dec 2026). It shows on the site only from Monday, so the owner has the weekend to read it. Put the readable list where the owner will see it.

## Telegram
`scripts/telegram-post.mjs` posts "Today's quiz is live: <theme>" and the link at 9 AM to every channel. The preview card (`/og/quiz/<date>`) shows the theme and line, so both must make sense on their own. Look at each card once: theme at most 28 characters, line at most 60.
