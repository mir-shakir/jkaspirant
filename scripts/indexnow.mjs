#!/usr/bin/env node
// Tells Bing (and the other IndexNow engines: Yandex, Seznam, Naver) that pages changed,
// so they recrawl within minutes instead of days. ChatGPT search reads Bing's index.
// The key is public by design: it is served at https://jkaspirant.in/02c57c1be57927c648adf871ff86c01f.txt.
//
//   node scripts/indexnow.mjs /notifications/some-update /exams/some-exam   # changed pages
//   node scripts/indexnow.mjs --all                                          # every sitemap URL
//
// Run after the deploy is live (the pages must already return 200).

const KEY = "02c57c1be57927c648adf871ff86c01f";
const HOST = "jkaspirant.in";
const args = process.argv.slice(2);

let urls;
if (args.includes("--all")) {
  const sm = await (await fetch(`https://${HOST}/sitemap.xml`)).text();
  urls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
} else {
  urls = args.map((p) => (p.startsWith("http") ? p : `https://${HOST}${p.startsWith("/") ? p : `/${p}`}`));
}
if (!urls.length) {
  console.error("No URLs. Pass paths or --all.");
  process.exit(1);
}

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
});
// 200 = accepted, 202 = accepted (key check pending). Anything else is a problem.
console.log(`IndexNow: ${urls.length} URLs -> HTTP ${res.status}`);
if (res.status !== 200 && res.status !== 202) {
  console.log(await res.text());
  process.exit(1);
}
