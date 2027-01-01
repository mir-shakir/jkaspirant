#!/usr/bin/env node
// Runs after `next build` (npm "postbuild"). Keeps the script and style files of the
// previous deploys available for 72 hours, so a page saved before a deploy (by Google's
// renderer, or open in a visitor's tab) still loads instead of showing "Application error".
//
// Why: every Next.js build renames ~15 page script files (the content is the same; only
// the order of a list inside changes), and a deploy deletes the old names. Vercel's Skew
// Protection fixes this on the paid plan; this does it for free.
//
// How: every build writes the list of its own files, and of the files it kept from earlier
// deploys, to /_next/static/kept-assets.json. The next build reads that one list from the live
// site, downloads every file it lacks into .next/static, and writes the new list. A file is
// dropped 72 hours after the live site stopped using it. Only adds files; never fails the build
// (any error just logs).
//
// Until 2 January 2027 this read every live page on every deploy: about 5,000 ISR read units each
// time, out of 1,000,000 a month on the free plan. Don't crawl the site from here again.

import { mkdir, writeFile, access, readdir } from "node:fs/promises";
import { dirname, join, relative } from "node:path";

const BASE = process.env.KEEP_ASSETS_FROM || "https://jkaspirant.in";
const STATIC = join(process.cwd(), ".next", "static");
const MANIFEST = "kept-assets.json";
const KEEP_MS = 72 * 3600 * 1000;
const now = Date.now();

const exists = (p) => access(p).then(() => true, () => false);
async function get(url, type = "text") {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: { "user-agent": "jkaspirant-build" }, signal: AbortSignal.timeout(20000) });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return type === "text" ? await r.text() : type === "json" ? await r.json() : Buffer.from(await r.arrayBuffer());
    } catch (e) {
      if (i === 2) throw e;
    }
  }
}
// Several at a time.
async function pool(items, n, fn) {
  const q = [...items];
  await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()); }));
}

// Only when the live site has no such list (the first deploy after this change, or a lost file).
// Pages of one kind load the same scripts, so a few of each kind are enough.
async function sampleLive() {
  const live = new Set();
  const sitemap = await get(`${BASE}/sitemap.xml`).catch(() => null);
  const perKind = {};
  const pages = [];
  for (const [, u] of (sitemap ?? "").matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const [a = "", b, c = ""] = new URL(u).pathname.split("/").filter(Boolean);
    const kind = b ? (b === "topics" ? "practice/topics" : `${a}/*/${c}`) : `/${a}`;
    perKind[kind] = (perKind[kind] ?? 0) + 1;
    if (perKind[kind] > 3) continue;
    pages.push(BASE + new URL(u).pathname);
    if (kind === "practice/*/") pages.push(`${BASE}${new URL(u).pathname}/attempt`); // not in the sitemap, but open in tabs
  }
  await pool(pages, 4, async (url) => {
    const html = await get(url).catch(() => null);
    // Script tags and the chunk lists inside the page data (escaped or not).
    for (const m of (html ?? "").matchAll(/(?:\/_next\/)?static\/(?:chunks|css)\/[^"'\\\s]+?\.(?:js|css)(?=["'\\\s])/g)) {
      live.add(decodeURIComponent(m[0].replace(/^\/?_next\//, "")));
    }
  });
  console.log(`keep-old-assets: no list on the live site, read ${pages.length} pages instead`);
  return live;
}

async function main() {
  // Only Vercel's builds are deployed. A local build needs none of this, and reading the whole
  // live site on every local build gets this machine challenged by Vercel's firewall.
  if (!process.env.VERCEL && !process.argv.includes("--force")) return console.log("keep-old-assets: local build, skipped (--force to run)");
  if (!(await exists(STATIC))) return console.log("keep-old-assets: no .next/static, skipped");

  // This build's own scripts and styles, listed before anything older is copied in.
  const own = (await readdir(STATIC, { recursive: true, withFileTypes: true }))
    .filter((e) => e.isFile() && /\.(js|css)$/.test(e.name))
    .map((e) => relative(STATIC, join(e.parentPath ?? e.path, e.name)).split("\\").join("/"))
    .filter((f) => /^(chunks|css)\//.test(f))
    .map((f) => `static/${f}`);

  // 1. Files the live site uses now: the list its own build wrote.
  const prev = await get(`${BASE}/_next/static/${MANIFEST}`, "json").catch(() => null);
  const live = new Set(prev?.current ?? (await sampleLive()));

  // 2. Files earlier deploys kept, with when the live site last used them.
  const kept = {};
  for (const [f, t] of Object.entries(prev?.files ?? {})) if (now - Date.parse(t) < KEEP_MS) kept[f] = t;
  for (const f of live) kept[f] = new Date(now).toISOString();

  // 3. Copy in whatever the new build doesn't have.
  let added = 0;
  let missing = 0;
  await pool(Object.keys(kept), 6, async (f) => {
    const dest = join(STATIC, f.replace(/^static\//, ""));
    if (await exists(dest)) return;
    const body = await get(`${BASE}/_next/${encodeURI(f)}`, "buffer").catch(() => null);
    if (!body) {
      missing++;
      delete kept[f];
      return;
    }
    await mkdir(dirname(dest), { recursive: true });
    await writeFile(dest, body);
    added++;
  });

  await writeFile(join(STATIC, MANIFEST), JSON.stringify({ updated: new Date(now).toISOString(), current: own, files: kept }, null, 1));
  console.log(`keep-old-assets: ${live.size} files in use live, ${Object.keys(kept).length} kept, ${added} copied in, ${missing} gone`);
}

main().catch((e) => console.log(`keep-old-assets: skipped (${e.message})`));
