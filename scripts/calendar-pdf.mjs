#!/usr/bin/env node
// Makes the yearly calendar as a PDF people can keep, print and pass on:
//   public/jkssb-exam-calendar-<year>.pdf, from src/content/annual-calendar.ts,
// and the picture shown when /calendar is shared (same name, .png, 1200 x 630).
//   node scripts/calendar-pdf.mjs            (needs Google Chrome: the owner's Mac)
//   node scripts/calendar-pdf.mjs --html     only writes tmp/calendar-pdf.html, to look at
// Run it again whenever JKSSB revises the calendar: content-check.mjs says so.
//
// A saved copy can't be corrected, so nothing in it may go out of date by itself: JKSSB's planned
// months and standing rules only, with the date of the plan. Exact dates stay on /calendar.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ts = createRequire(import.meta.url)("typescript");
const load = (path) => import("data:text/javascript;base64," + Buffer.from(ts.transpileModule(readFileSync(path, "utf8"), { compilerOptions: { module: 99, target: 9 } }).outputText).toString("base64"));
const { annualCalendar: cal } = await load("src/content/annual-calendar.ts");
const { MAIN_EXAMS } = await load("src/content/calendar-pdf.ts");
const mark = readFileSync("src/components/LogoMark.tsx", "utf8").match(/"(M48[^"]+)"/)[1];
const { year, published, periods, previous } = cal;

const SITE = "https://jkaspirant.in";
const to = (path) => `${SITE}${path}${path.includes("?") ? "&" : "?"}utm_source=pdf&utm_medium=calendar`.replace(/^([^#?]+)(#[^?]+)\?(.*)$/, "$1?$3$2");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const font = (name, file, weight) => `@font-face{font-family:${name};src:url(data:font/woff2;base64,${readFileSync("src/app/fonts/" + file).toString("base64")});font-weight:${weight}}`;
const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const count = (p) => p.groups.reduce((n, g) => n + g.posts.length, 0);

// --- Page 1: the year ------------------------------------------------------------------------------
const index = (ym) => (Number(ym.slice(0, 4)) - year) * 12 + Number(ym.slice(5)) - 1;
const last = Math.max(11, ...periods.map((p) => index(p.from) + p.span - 1));
const free = [-1, -1];
const blocks = periods.map((p) => {
  const start = index(p.from);
  let lane = 2;
  if (p.kind === "written") {
    lane = free[0] < start ? 0 : 1;
    free[lane] = start + p.span - 1;
  }
  return { p, start, lane };
});
const wall = `<div class="wall" style="grid-template-rows:repeat(${last + 1},minmax(0,1fr))">
${Array.from({ length: last + 1 }, (_, i) => `<div class="line" style="grid-row:${i + 1}"></div><div class="month" style="grid-row:${i + 1}">${MONTHS[i % 12]}${i > 11 ? `<small>${year + 1}</small>` : ""}</div>`).join("")}
${blocks.map(({ p, start, lane }) => `<a class="block ${p.kind}${p.span === 1 ? " one" : ""}" href="${to(`/calendar#${p.id}`)}" style="grid-area:${start + 1}/${lane + 2}/span ${p.span}"><b>${esc(p.poster?.title ?? p.short)}</b><span>${esc(p.poster?.text ?? p.main)}</span></a>`).join("")}
</div>`;

// --- Pages 3 and 4: every line -----------------------------------------------------------------------
const list = periods.map((p) => `<section class="${p.kind}"><h3>${p.when}<small>${esc(p.stage)}</small></h3>
${p.groups.flatMap((g) => {
  // Posts of one department together, under one small heading.
  const byDept = new Map();
  for (const x of g.posts) byDept.set(x.dept ?? g.dept, [...(byDept.get(x.dept ?? g.dept) ?? []), x]);
  return [...byDept].map(([dept, posts]) => `<div class="group"><h4>${esc([g.advt && `Advt ${g.advt}`, dept].filter(Boolean).join(" · "))}</h4><ul>${posts.map((x) => {
    const name = esc(x.name) + (x.advt ? ` <i>Advt ${x.advt}</i>` : "");
    return `<li>${x.href ? `<a href="${to(x.href)}">${name}</a>` : name}</li>`;
  }).join("")}</ul></div>`);
}).join("")}</section>`).join("");

const page = (n, title, body, cls = "") => `<div class="page ${cls}">
<div class="mark"><svg viewBox="0 0 100 100"><path d="${mark}"/><circle cx="50" cy="43" r="6"/></svg><span>jkaspirant.in</span></div>
<header>${title}<span class="brand"><svg viewBox="0 0 100 100"><path d="${mark}" fill="#161F2D"/><circle cx="50" cy="43" r="6" fill="#C0392B"/></svg>JK Aspirant</span></header>
<main>${body}</main>
<footer><span>JKSSB's plan of ${published}. Exact dates come in separate notices.</span><a href="${to("/calendar")}">Fixed dates: jkaspirant.in/calendar</a><span>${n}</span></footer></div>`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>JKSSB Exam Calendar ${year}</title><meta name="author" content="JK Aspirant"><style>
${font("Newsreader", "NewsreaderVF.woff2", "200 800")}${font("Geist", "GeistVF.woff", "100 900")}${font("Mono", "GeistMonoVF.woff", "100 900")}
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
:root{--ink:#161F2D;--muted:#545B66;--line:#D9D2C7;--written:#C53A26;--physical:#A86A00}
body{font:15px/1.45 Geist;color:var(--ink);background:#fff}a{color:inherit;text-decoration:none}
.page{position:relative;width:210mm;height:297mm;padding:12mm 13mm 9mm;display:flex;flex-direction:column;overflow:hidden;break-after:page;background:#FEFDFB}.page:last-child{break-after:auto}
h1,h2,h3{font-family:Newsreader;font-weight:600;letter-spacing:-.015em;line-height:1.1}h1{font-size:46px}h2{font-size:33px}
header{display:flex;justify-content:space-between;align-items:flex-start;gap:20px}header p{font-size:16.5px;color:var(--muted);margin-top:6px}.brand{display:flex;align-items:center;gap:7px;font:600 18px Newsreader;white-space:nowrap;padding-top:7px}.brand svg{width:23px}
main{flex:1;min-height:0;display:flex;flex-direction:column}
footer{display:flex;justify-content:space-between;gap:16px;border-top:1px solid var(--line);padding-top:7px;margin-top:10px;font-size:12.5px;color:var(--muted)}footer a{font-weight:600;color:var(--ink)}
.mark{position:absolute;left:0;right:0;top:92mm;text-align:center;z-index:5;opacity:.042;pointer-events:none}.mark svg{width:112mm;fill:var(--ink);display:block;margin:0 auto}.mark span{display:block;font:600 44px/1 Newsreader;margin-top:3mm;letter-spacing:.01em}
/* year */
.year header{background:var(--ink);color:#FBF7EF;margin:-12mm -13mm 0;padding:11mm 13mm 8.5mm;align-items:flex-end;position:relative;z-index:6}.year h1{font-size:46px;white-space:nowrap}.year header p{color:#C9C3B7}.year .brand{padding:0 0 3px;font-size:19px}.year .brand path{fill:#FBF7EF}
.key{display:flex;gap:20px;font-size:14px;margin:12px 0 9px;color:var(--muted)}.key i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:7px}.key span:last-child{margin-left:auto}
.wall{flex:1;min-height:0;display:grid;grid-template-columns:58px 1fr 1fr .66fr;column-gap:9px;border-bottom:1px solid var(--line)}
.line{grid-column:1/-1;border-top:1px solid var(--line)}.month{grid-column:1;font:600 17px/1 Mono;text-transform:uppercase;padding-top:11px}.month small{display:block;font-size:11.5px;color:var(--muted);margin-top:4px}
.block{margin:4px 0 3px;border-radius:11px;padding:9px 9px 5px 17px;position:relative;overflow:hidden;background:#F9E9E4}.block:before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px;background:var(--written)}
.block.physical{background:#F7EDD9}.block.physical:before{background:var(--physical)}.block b{display:block;font-size:17.6px;line-height:1.18;font-weight:650}.block span{display:block;font-size:13.6px;line-height:1.34;color:#3B424E;margin-top:3px}.block.one{padding-top:7px}.block.one b{font-size:16.5px}.block.one span{font-size:13px;margin-top:0}
/* tables */
table{width:100%;border-collapse:collapse;margin-top:12px}th{text-align:left;font-size:12.5px;color:var(--muted);font-weight:500;padding:0 9px 6px 0;border-bottom:1.5px solid var(--ink)}td{padding:7.8px 9px 7.8px 0;border-bottom:1px solid var(--line);vertical-align:top;font-size:14.3px;line-height:1.36}td:first-child{font-weight:600;font-size:15.5px}td.n{font-variant-numeric:tabular-nums;white-space:nowrap}td small{display:block;font-weight:400;font-size:12.8px;color:var(--muted)}td a{border-bottom:1px solid #C9A79F}
.small{font-size:12.8px;color:var(--muted);margin-top:9px;line-height:1.45}.sub{margin-top:20px;font-size:24px}
/* list */
.cols{columns:2;column-gap:11mm;margin-top:12px;flex:1;column-fill:auto;height:0}.cols section{margin-bottom:12px}.cols h3{font-size:20px;border-bottom:3px solid var(--written);padding-bottom:4px;break-after:avoid;display:flex;justify-content:space-between;align-items:baseline}.cols .physical h3{border-color:var(--physical)}.cols h3 small{font:500 12px Geist;white-space:nowrap;letter-spacing:0;color:var(--muted)}
.cols h4{font-size:12.4px;color:var(--muted);font-weight:600;margin:5.5px 0 0;break-after:avoid}.cols ul{list-style:none}.cols li{font-size:13.4px;line-height:1.28;padding:1.2px 0;break-inside:avoid}.cols li i{font-style:normal;color:var(--muted);font-size:12.2px}.cols li a{border-bottom:1px solid #C9A79F}
/* notes */
.two{display:grid;grid-template-columns:1fr 1fr;gap:4px 11mm;margin-top:14px}.two h3{font-size:19.5px;margin:10px 0 4px}.two p,.two li{font-size:13.9px;line-height:1.45}.two ul{padding-left:16px}.two li{margin-bottom:2.5px}
.mine td{height:39px;font-weight:400}.mine th:not(:first-child),.mine td:not(:first-child){border-left:1px solid var(--line);padding-left:9px}.rule{border-bottom:1px solid var(--line);flex:1;min-height:30px}
</style></head><body>
${page(1, `<div><h1>JKSSB exam calendar ${year}</h1><p>When each exam is planned, on one page</p></div>`, `<div class="key"><span><i style="background:var(--written)"></i>Written exam</span><span><i style="background:var(--physical)"></i>Physical or skill test</span><span>Blank space is for your own dates</span></div>${wall}`, "year")}
${page(2, `<div><h2>The exams most people wait for</h2></div>`, `<table><thead><tr><th style="width:28%">Exam</th><th style="width:12%">Planned</th><th style="width:8.5%">Posts</th><th style="width:30%">Who can apply</th><th>Paper</th></tr></thead><tbody>${MAIN_EXAMS.map((e) => `<tr><td><a href="${to(e.href)}">${esc(e.name)}</a>${e.note ? `<small>${esc(e.note)}</small>` : ""}</td><td>${e.when}</td><td class="n">${e.posts}</td><td>${esc(e.who)}</td><td>${esc(e.paper).replace(/(\d+) (marks|hours|minutes|questions)/g, "$1&nbsp;$2")}</td></tr>`).join("")}</tbody></table>
<p class="small">* JKSSB hasn't published the new syllabus yet. This is its latest pattern for the same or the closest post.</p>
<h2 class="sub">Police and Warder: the physical test</h2>
<table><thead><tr><th style="width:16%"></th><th style="width:42%">Men</th><th>Women</th></tr></thead><tbody><tr><td>Height</td><td>5 feet 6 inches</td><td>5 feet 2 inches</td></tr><tr><td>Chest</td><td>32 inches, 33.5 expanded</td><td>Not measured</td></tr><tr><td>Run</td><td>1600 m in 6 minutes 30 seconds</td><td>1000 m in 6 minutes 30 seconds</td></tr><tr><td>Then</td><td>20 push-ups</td><td>4 kg shot put, 14.5 feet, three attempts</td></tr></tbody></table>
<p class="small">From the 2024 to 2026 advertisements. Six candidates are called for each post in every category. You pass or fail; it adds no marks. Relaxations: see your advertisement.</p>`)}
<!--LIST-->
${page("@", `<div><h2>Good to know</h2></div>`, `<div class="two">
<div><h3>Months can move</h3><p>JKSSB calls this plan tentative. In ${previous.year}:</p><ul>${previous.rows.filter((r) => r.actual).map((r) => `<li>${esc(r.exam)}: planned for ${r.planned.replace(/ 20\d\d/, "")}, date set as ${r.actual.replace(/ 20\d\d/, "")}</li>`).join("")}</ul>
<h3>Admit card</h3><p>Opens only 3 days before the exam, on jkssb.nic.in. Take the original printout, both pages.</p>
<h3>Marks</h3><p>A wrong answer costs one fourth of that question's marks. A blank costs nothing.</p></div>
<div><h3>On exam day</h3><ul><li>Reach 2 hours before the gate closes</li><li>One original photo ID. Photocopies are refused</li><li>2 recent colour photos, with your name and date on them</li><li>A simple blue or black ball pen, and a clear water bottle</li><li>No phone, watch, calculator, wallet, bag or jewellery</li><li>No hoodies, thick soles or large metal buttons</li></ul>
<p class="small" style="margin-top:5px">From JKSSB's instructions of November and December 2026. Read the ones for your exam too.</p>
<h3>Short forms</h3><p><b>PST</b> height and chest. <b>PET</b> run and strength. <b>DV</b> document verification. <b>OMR</b> answer sheet filled by pen. <b>OM</b> open merit.</p></div></div>
<h2 class="sub">My exams</h2><table class="mine"><thead><tr><th style="width:30%">Exam</th><th style="width:22%">Application no.</th><th style="width:18%">Exam date</th><th>Centre</th></tr></thead><tbody>${"<tr><td></td><td></td><td></td><td></td></tr>".repeat(4)}</tbody></table>
<h2 class="sub">Notes</h2>${'<div class="rule"></div>'.repeat(5)}
<p class="small">New dates and changes, the day JKSSB announces them: <a href="https://t.me/jkaspirant_in" style="font-weight:600;color:var(--ink)">t.me/jkaspirant_in</a> on Telegram</p>`)}
</body></html>`;

// The list runs over as many pages as it needs: Chrome measures it, then it is split by columns.
const listPages = 2;
const flow = (k) => page(2 + k, `<div><h2>${k === 1 ? `All ${LINES()} lines of the plan` : "The plan, continued"}</h2></div>`, `<div class="cols" data-part="${k}">${k === 1 ? list : ""}</div>`);
function LINES() { return 121; }
const doc = html.replace("<!--LIST-->", Array.from({ length: listPages }, (_, i) => flow(i + 1)).join("")).replace("<span>@</span>", `<span>${3 + listPages}</span>`).replace("</body>", `<script>
// Move what doesn't fit into the next page's columns, keeping headings with their posts.
document.fonts.ready.then(()=>{const parts=[...document.querySelectorAll(".cols")];for(let i=0;i<parts.length-1;i++){const a=parts[i],b=parts[i+1];const over=()=>a.scrollWidth>a.clientWidth+2;
while(over()){const s=a.lastElementChild,g=s.lastElementChild;let t=b.firstElementChild;if(!t||t.dataset.of!==s.querySelector("h3").textContent){t=s.cloneNode(false);t.append(s.querySelector("h3").cloneNode(true));t.dataset.of=s.querySelector("h3").textContent;b.prepend(t)}
t.querySelector("h3").after(g);if(s.children.length===1)s.remove()}}
document.body.dataset.fit=parts.every(p=>p.scrollWidth<=p.clientWidth+2)&&[...document.querySelectorAll("main,.block")].every(m=>m.scrollHeight<=m.clientHeight+1)?"yes":"no: list "+parts.map(p=>p.scrollWidth-p.clientWidth).join("/")+" | "+[...document.querySelectorAll("main,.block")].filter(m=>m.scrollHeight>m.clientHeight+1).map(m=>m.innerText.slice(0,40)).join(" | ")})
</script></body>`);

mkdirSync("tmp", { recursive: true });
writeFileSync("tmp/calendar-pdf.html", doc);
if (!process.argv.includes("--html")) {
  const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  const src = pathToFileURL(resolve("tmp/calendar-pdf.html")).href;
  const flags = ["--headless=new", "--disable-gpu", "--no-first-run", `--user-data-dir=${resolve("tmp/chrome-pdf")}`, "--virtual-time-budget=8000"];
  const dom = execFileSync(chrome, [...flags, "--dump-dom", src], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1e8, timeout: 60000 });
  const fit = dom.match(/data-fit="([^"]*)"/)?.[1];
  if (fit !== "yes") throw new Error(`Text doesn't fit its page. ${fit}`);
  const file = `public/jkssb-exam-calendar-${year}.pdf`;
  execFileSync(chrome, [...flags, "--no-pdf-header-footer", `--print-to-pdf=${resolve(file)}`, src], { stdio: "ignore", timeout: 60000 });
  // Link preview: the year from left to right.
  const n = last + 1;
  const card = `<!doctype html><meta charset="utf-8"><style>${html.match(/<style>([\s\S]*?)@page/)[1]}*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;background:#FDFCF9;font:500 21px Geist;color:#161F2D;overflow:hidden}
.t{background:#161F2D;color:#FBF7EF;height:164px;padding:0 50px;display:flex;justify-content:space-between;align-items:center}.t h1{font:600 66px/1 Newsreader;letter-spacing:-.015em}.t span{display:flex;align-items:center;gap:11px;font:600 27px Newsreader}.t svg{width:36px}
.g{display:grid;grid-template-columns:repeat(${n},1fr);grid-template-rows:44px repeat(3,1fr);height:466px;padding:16px 34px 30px;column-gap:0;row-gap:10px}.g i{grid-row:1/-1;border-left:1.5px solid #E3DCD0}.g u{grid-row:1;text-decoration:none;font:600 20px/36px Mono;text-transform:uppercase;padding-left:11px;color:#545B66}
.b{margin:0 5px;border-radius:13px;background:#F9E9E4;border-left:8px solid #C53A26;padding:13px 6px 0 13px;font-weight:650;font-size:23px;line-height:1.17;overflow:hidden}.b small{display:block;font-weight:450;font-size:18.5px;color:#3B424E;margin-top:5px;line-height:1.22}.b.physical{background:#F7EDD9;border-color:#A86A00}</style>
<div class="t"><h1>JKSSB exam calendar ${year}</h1><span><svg viewBox="0 0 100 100"><path d="${mark}" fill="#FBF7EF"/><circle cx="50" cy="43" r="6" fill="#E0523C"/></svg>JK Aspirant</span></div>
<div class="g">${Array.from({ length: n }, (_, i) => `<i style="grid-column:${i + 1}"></i><u style="grid-column:${i + 1}">${MONTHS[i % 12]}</u>`).join("")}${blocks.map(({ p, start, lane }) => `<div class="b ${p.kind}" style="grid-area:${lane + 2}/${start + 1}/auto/span ${p.span}">${esc(p.short)}${p.shortSub && p.short.length <= 20 ? `<small>${esc(p.shortSub)}</small>` : ""}</div>`).join("")}</div>`;
  writeFileSync("tmp/calendar-card.html", card);
  execFileSync(chrome, [...flags, "--hide-scrollbars", "--window-size=1200,630", `--screenshot=${resolve(file.replace(".pdf", ".png"))}`, pathToFileURL(resolve("tmp/calendar-card.html")).href], { stdio: "ignore", timeout: 60000 });
  const kb = Math.round(statSync(file).size / 1024);
  // content-check.mjs compares this with the calendar: a revised plan needs a new PDF.
  const hash = createHash("sha256").update(JSON.stringify([year, published, periods])).digest("hex").slice(0, 16);
  writeFileSync("src/content/calendar-pdf.json", JSON.stringify({ file: file.replace("public", ""), pages: 3 + listPages, kb, plan: hash }, null, 1) + "\n");
  console.log(`${file}: ${3 + listPages} pages, ${kb} KB`);
}
