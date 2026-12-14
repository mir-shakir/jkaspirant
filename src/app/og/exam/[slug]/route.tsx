import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { examFacts, getExamFacts } from "@/content/exams";
import { papersForExam } from "@/practice/papers";

// Share card for an exam (1200x630), used by its exam page and its updates until the
// exam is held (then the rank predictor card, /og/rank/<slug>, takes over). It says
// what the page holds, never a date or a count: previews are cached for days and
// dates and post counts can change (e.g. an addendum). Same look as /og/rank.
export const dynamic = "force-static";
export const revalidate = 86400;
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(examFacts).map((slug) => ({ slug }));
}

const INK = "#161e2d";
const MUTED = "#5d6472";
const ACCENT = "#c53b26";
const CREAM = "#f8f5ef";
const LINE = "#e3dcd1";

const font = (file: string) => readFile(join(process.cwd(), "src/og-fonts", file));

export async function GET(_req: Request, { params }: { params: { slug: string } }) {
  const f = getExamFacts(params.slug);
  if (!f) return new Response("Not found", { status: 404 });
  const title = f.title.replace(/\s*\(\d[\d,]* posts\)/, "").replace(/^JK Police /, "JKP ");
  const kicker = f.title.startsWith("JK Police") ? "JK POLICE · JKSSB" : "JKSSB";
  const items = [
    "Exam date and admit card",
    "Posts by category",
    f.postList?.length ? "Every post, department-wise" : null,
    f.qualification?.length ? "Eligibility and age limit" : null,
    f.pattern ? "Exam pattern and syllabus" : null,
    f.pastCutoffs ? "Previous year cut-off" : null,
    papersForExam(f.slug).length ? "Free practice paper" : null,
  ].filter(Boolean) as string[];
  const size = title.length > 46 ? 56 : title.length > 30 ? 64 : 74;

  const [regular, semibold, display] = await Promise.all([font("Geist-Regular.ttf"), font("Geist-SemiBold.ttf"), font("Newsreader-Display.ttf")]);

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: CREAM, padding: "56px 60px", fontFamily: "Geist", color: INK }}>
        <div style={{ display: "flex", flexDirection: "column", width: 600, paddingRight: 40 }}>
          <div style={{ display: "flex", fontSize: 20, fontWeight: 600, color: ACCENT, letterSpacing: 3 }}>{kicker}</div>
          <div style={{ display: "flex", fontFamily: "Newsreader", fontSize: size, lineHeight: 1.04, marginTop: 22 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 26, color: MUTED, lineHeight: 1.35, marginTop: 22 }}>Everything in one place, from official JKSSB notices.</div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: "auto" }}>
            <div style={{ display: "flex", width: 44, height: 44, borderRadius: 10, background: ACCENT, color: "#fff", alignItems: "center", justifyContent: "center", fontFamily: "Newsreader", fontSize: 30 }}>A</div>
            <div style={{ display: "flex", fontFamily: "Newsreader", fontSize: 32 }}>JK Aspirant</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", flex: 1, alignSelf: "center", background: "#fff", border: `2px solid ${LINE}`, borderRadius: 28, padding: "18px 30px", boxShadow: "0 18px 40px rgba(22,30,45,0.10)" }}>
          {items.map((it, i) => (
            <div key={it} style={{ display: "flex", alignItems: "center", gap: 16, padding: "16px 0", borderTop: i ? `2px solid ${LINE}` : "none", fontSize: 25 }}>
              <div style={{ display: "flex", width: 30, height: 30, borderRadius: 15, background: "#fbeae6", alignItems: "center", justifyContent: "center" }}>
                <div style={{ display: "flex", width: 12, height: 12, borderRadius: 6, background: ACCENT }} />
              </div>
              {it}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Geist", data: regular, weight: 400, style: "normal" },
        { name: "Geist", data: semibold, weight: 600, style: "normal" },
        { name: "Newsreader", data: display, weight: 400, style: "normal" },
      ],
    }
  );
}
