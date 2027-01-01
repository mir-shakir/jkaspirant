#!/usr/bin/env node
// Site check: fetches every page in the sitemap and records what search engines
// and AI crawlers see (status, title, description, canonical, robots, share image,
// H1, structured data), checks every script file the pages load, and flags
// "Application error" pages. Used as the baseline before a change, the check after
// a deploy, and the diff between the two.
//
//   node scripts/seo-check.mjs                         # check https://jkaspirant.in
//   node scripts/seo-check.mjs --base http://localhost:3007 --sitemap-from https://jkaspirant.in
//   node scripts/seo-check.mjs --only /calendar,/exams      # just these pages (after a small deploy)
//   node scripts/seo-check.mjs --all                   # also every test and topic page of the live site
//   node scripts/seo-check.mjs --out tmp/seo-before.json
//   node scripts/seo-check.mjs --diff tmp/seo-before.json tmp/seo-after.json
//
// On the live site a normal run reads a seventh of the test and topic pages, a different part each
// day, because they are large and every read counts towards the free plan's ISR limit (a full run is
// about 5,000 of 1,000,000 units a month). Use --all only before and after a risky change.
//
// Exit code 1 when a page is broken (non-200 without a redirect, missing title,
// canonical or H1, an "Application error", or a script file that fails to load).
// Exit code 2 when the site couldn't be read at all. Vercel answers an address that fetches
// too much with a 403 "Security Checkpoint" for a while: that blocks only this machine, not
// visitors. Wait, and check from elsewhere (e.g. check-host.net) before worrying.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : dflt;
};

if (args[0] === "--diff") {
  diff(JSON.parse(readFileSync(args[1], "utf8")), JSON.parse(readFileSync(args[2], "utf8")));
  process.exit(0);
}

const base = opt("--base", "https://jkaspirant.in").replace(/\/$/, "");
const sitemapFrom = opt("--sitemap-from", base).replace(/\/$/, "");
const out = opt("--out", null);
const extra = (opt("--paths", "") || "").split(",").filter(Boolean);
const only = (opt("--only", "") || "").split(",").filter(Boolean);
const local = /localhost|127\.0\.0\.1/.test(base);
const blocked = (r) => r.status === 403 && r.headers.get("x-vercel-mitigated");
function stopBlocked() {
  console.log(`${base}: NOT CHECKED. Vercel is challenging this machine (403 Security Checkpoint) after too many requests; try again later.`);
  process.exit(2);
}

const unescape = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");
const text = (h) => unescape(h.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const first = (t, re) => {
  const m = t.match(re);
  return m ? unescape(m[1]) : null;
};

async function get(url, redirect = "manual") {
  for (let i = 0; i < 3; i++) {
    try {
      return await fetch(url, { redirect, headers: { "user-agent": "jkaspirant-site-check" } });
    } catch (e) {
      if (i === 2) throw e;
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
}

async function main() {
  let sm = "";
  if (!only.length) {
    const r = await get(`${sitemapFrom}/sitemap.xml`, "follow");
    if (blocked(r)) stopBlocked();
    sm = await r.text();
    if (r.status !== 200 || !sm.includes("<loc>")) {
      console.log(`${sitemapFrom}: NOT CHECKED. sitemap.xml returned HTTP ${r.status} with no pages.`);
      process.exit(2);
    }
  }
  let paths = only.length ? only : [...new Set([...[...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname), ...extra])];
  if (!only.length && !local && !args.includes("--all")) {
    const day = Math.floor(Date.now() / 864e5);
    const heavy = paths.filter((p) => /^\/practice\/./.test(p)).sort();
    const skip = new Set(heavy.filter((_, n) => n % 7 !== day % 7));
    paths = paths.filter((p) => !skip.has(p));
    console.log(`${skip.size} of ${heavy.length} test and topic pages left for other days (--all reads them all).`);
  }
  const pages = {};
  const scripts = new Set();
  let i = 0;
  const work = paths.map((p) => async () => {
    const res = await get(base + p);
    if (blocked(res)) stopBlocked();
    const page = { status: res.status };
    if (res.status >= 300 && res.status < 400) {
      page.redirect = new URL(res.headers.get("location"), base).pathname + new URL(res.headers.get("location"), base).search;
    } else if (res.status === 200) {
      const t = await res.text();
      const ld = [...t.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => m[1]).join("");
      Object.assign(page, {
        title: first(t, /<title>(.*?)<\/title>/s),
        description: first(t, /<meta name="description" content="([^"]*)"/),
        canonical: first(t, /<link rel="canonical" href="([^"]*)"/),
        robots: first(t, /<meta name="robots" content="([^"]*)"/),
        ogImage: first(t, /<meta property="og:image" content="([^"]*)"/),
        h1: [...t.matchAll(/<h1[^>]*>(.*?)<\/h1>/gs)].map((m) => text(m[1])),
        h2: [...t.matchAll(/<h2[^>]*>(.*?)<\/h2>/gs)].map((m) => text(m[1])),
        schema: [...new Set([...ld.matchAll(/"@type":"([A-Za-z]+)"/g)].map((m) => m[1]))].sort(),
        appError: /Application error: a client-side exception/.test(t),
        links: [...new Set([...t.matchAll(/<a [^>]*href="(\/[^"#]*)"/g)].map((m) => unescape(m[1])))].sort(),
      });
      for (const m of t.matchAll(/<script src="(\/_next\/[^"]+)"/g)) scripts.add(m[1]);
    }
    pages[p] = page;
    if (++i % 20 === 0) process.stderr.write(`${i}/${paths.length}\n`);
  });
  // Two at a time on the live site (more gets this machine challenged), five locally.
  const queue = [...work];
  await Promise.all(Array.from({ length: local ? 5 : 2 }, async () => { while (queue.length) await queue.shift()(); }));

  const badScripts = [];
  for (const s of scripts) {
    const r = await get(base + s, "follow");
    if (r.status !== 200) badScripts.push(`${s} ${r.status}`);
  }

  const problems = [];
  const warnings = [];
  for (const [p, pg] of Object.entries(pages).sort()) {
    if (pg.status >= 300 && pg.status < 400) continue;
    if (pg.status !== 200) { problems.push(`${p}: HTTP ${pg.status}`); continue; }
    if (!pg.title) problems.push(`${p}: no title`);
    if (!pg.canonical) problems.push(`${p}: no canonical`);
    if (pg.h1.length !== 1) problems.push(`${p}: ${pg.h1.length} H1s`);
    if (pg.appError) problems.push(`${p}: "Application error" in page`);
    if (!pg.description) warnings.push(`${p}: no description`);
    if (pg.robots && /noindex/.test(pg.robots)) warnings.push(`${p}: noindex but in the sitemap`);
    if (pg.canonical && new URL(pg.canonical).pathname.replace(/\/$/, "") !== p.replace(/\/$/, "") && p !== "/") warnings.push(`${p}: canonical points to ${pg.canonical}`);
    if (pg.title && (pg.title.match(/JK Aspirant/g) || []).length > 1) warnings.push(`${p}: brand twice in title`);
  }
  for (const s of badScripts) problems.push(`script ${s}`);

  const report = { base, at: new Date().toISOString(), count: paths.length, scripts: scripts.size, problems, warnings, pages };
  if (out) {
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, JSON.stringify(report, null, 1));
  }
  console.log(`${base}: ${paths.length} pages, ${scripts.size} script files checked`);
  console.log(problems.length ? `PROBLEMS (${problems.length}):\n  ${problems.join("\n  ")}` : "No problems.");
  if (warnings.length) console.log(`Warnings (${warnings.length}):\n  ${warnings.join("\n  ")}`);
  process.exit(problems.length ? 1 : 0);
}

function diff(a, b) {
  const keys = ["status", "redirect", "title", "description", "canonical", "robots", "ogImage", "h1", "schema", "appError"];
  const all = [...new Set([...Object.keys(a.pages), ...Object.keys(b.pages)])].sort();
  let n = 0;
  for (const p of all) {
    const x = a.pages[p];
    const y = b.pages[p];
    if (!x) { console.log(`+ ${p} (new) ${y.status} ${y.title ?? y.redirect ?? ""}`); n++; continue; }
    if (!y) { console.log(`- ${p} (gone from sitemap)`); n++; continue; }
    const changes = keys.filter((k) => JSON.stringify(x[k]) !== JSON.stringify(y[k]));
    const lostLinks = (x.links ?? []).filter((l) => !(y.links ?? []).includes(l));
    const lostSchema = (x.schema ?? []).filter((s) => !(y.schema ?? []).includes(s));
    if (!changes.length && !lostLinks.length) continue;
    n++;
    console.log(`~ ${p}`);
    for (const k of changes) console.log(`    ${k}: ${JSON.stringify(x[k])}\n      -> ${JSON.stringify(y[k])}`);
    if (lostSchema.length) console.log(`    LOST schema: ${lostSchema.join(", ")}`);
    if (lostLinks.length) console.log(`    lost links: ${lostLinks.join(", ")}`);
  }
  console.log(n ? `${n} pages differ.` : "No differences.");
}

if (args[0] !== "--diff") main();
