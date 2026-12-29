#!/usr/bin/env node
// Runs after `next build` (npm "postbuild"). Keeps the script and style files of the
// previous deploys available for 72 hours, so a page saved before a deploy (by Google's
// renderer, or open in a visitor's tab) still loads instead of showing "Application error".
//
// Why: every Next.js build renames ~15 page script files (the content is the same; only
// the order of a list inside changes), and a deploy deletes the old names. Vercel's Skew
// Protection fixes this on the paid plan; this does it for free.
//
// How: read the live site's pages (from its sitemap) and the list of files kept by earlier
// deploys (/_next/static/kept-assets.json), download every one the new build lacks into
// .next/static, and write the updated list. A file is dropped 72 hours after the live site
// stopped using it. Only adds files; never fails the build (any error just logs).

import { mkdir, writeFile, access } from "node:fs/promises";
import { dirname, join } from "node:path";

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

async function main() {
  // Only Vercel's builds are deployed. A local build needs none of this, and reading the whole
  // live site on every local build gets this machine challenged by Vercel's firewall.
  if (!process.env.VERCEL && !process.argv.includes("--force")) return console.log("keep-old-assets: local build, skipped (--force to run)");
  if (!(await exists(STATIC))) return console.log("keep-old-assets: no .next/static, skipped");

  // 1. Files the live site uses now: every page in its sitemap.
  const sitemap = await get(`${BASE}/sitemap.xml`);
  if (!sitemap) return console.log("keep-old-assets: no live sitemap, skipped");
  const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(/^https?:\/\/[^/]+/, BASE));
  // Timed tests are left out of the sitemap (noindex) but are open in tabs during a deploy.
  pages.push(...pages.filter((u) => /\/practice\/[^/]+$/.test(u)).map((u) => `${u}/attempt`));
  const live = new Set();
  await pool(pages, 6, async (url) => {
    const html = await get(url).catch(() => null);
    if (!html) return;
    // Script tags and the chunk lists inside the page data (escaped or not).
    for (const m of html.matchAll(/(?:\/_next\/)?static\/(?:chunks|css)\/[^"'\\\s]+?\.(?:js|css)(?=["'\\\s])/g)) {
      live.add(decodeURIComponent(m[0].replace(/^\/?_next\//, "")));
    }
  });

  // 2. Files earlier deploys kept, with when the live site last used them.
  const prev = await get(`${BASE}/_next/static/${MANIFEST}`, "json").catch(() => null);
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

  await writeFile(join(STATIC, MANIFEST), JSON.stringify({ updated: new Date(now).toISOString(), files: kept }, null, 1));
  console.log(`keep-old-assets: ${live.size} files in use live, ${Object.keys(kept).length} kept, ${added} copied in, ${missing} gone`);
}

main().catch((e) => console.log(`keep-old-assets: skipped (${e.message})`));
