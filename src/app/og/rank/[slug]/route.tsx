import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getToolsForExamSlug, type RankExamConfig } from "@/config/rank-predictor";
import { getExamFacts } from "@/content/exams";

// Share card for an exam's rank predictor (1200x630), linked from the expected
// cut-off page. It shows the tool (a picture of the form), never a number:
// previews are cached for days and live figures would go stale. Owner's pick,
// "option A", 13 Dec 2026. Fonts: Geist and Newsreader (OFL), static TTFs in src/og-fonts
// (traced into the function via outputFileTracingIncludes in next.config.mjs).
export const dynamic = "force-static";
export const revalidate = 86400;

const INK = "#161e2d";
const MUTED = "#5d6472";
const ACCENT = "#c53b26";
const CREAM = "#f8f5ef";
const LINE = "#e3dcd1";

const listLabel = (t: RankExamConfig) => (t.list === "Jammu" || t.list === "Kashmir" ? `${t.list} division` : t.list ?? t.name);

const font = (file: string) => readFile(join(process.cwd(), "src/og-fonts", file));

const Stepper = ({ label }: { label: string }) => (
  <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
    <div style={{ display: "flex", fontSize: 20, color: MUTED, marginBottom: 8 }}>{label}</div>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", border: `2px solid ${LINE}`, borderRadius: 14, height: 60, padding: "0 18px", fontSize: 30, color: MUTED }}>
      <div style={{ display: "flex" }}>−</div>
      <div style={{ display: "flex", width: 40, height: 4, background: LINE, borderRadius: 2 }} />
      <div style={{ display: "flex" }}>+</div>
    </div>
  </div>
);

export async function GET(_req: Request, { params }: { params: { slug: string } }) {
  const tools = getToolsForExamSlug(params.slug).filter((t) => !t.closedOn);
  if (!tools.length) return new Response("Not found", { status: 404 });
  const first = tools[0];
  const exam = (getExamFacts(params.slug)?.title ?? first.fullName).replace(/^JK Police /, "JKP ");
  const open = tools.some((t) => t.isOpen);
  const lists = tools.length > 1 ? tools.map(listLabel) : [];

  const [regular, semibold, display] = await Promise.all([font("Geist-Regular.ttf"), font("Geist-SemiBold.ttf"), font("Newsreader-Display.ttf")]);

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: CREAM, padding: "56px 60px", fontFamily: "Geist", color: INK }}>
        <div style={{ display: "flex", flexDirection: "column", width: 560, paddingRight: 40 }}>
          <div style={{ display: "flex", fontSize: 20, fontWeight: 600, color: ACCENT, letterSpacing: 3 }}>{`${exam} ${first.examDate.slice(0, 4)}`.toUpperCase()}</div>
          <div style={{ display: "flex", fontFamily: "Newsreader", fontSize: 82, lineHeight: 1.02, marginTop: 22 }}>What rank will you get?</div>
          <div style={{ display: "flex", fontSize: 27, color: MUTED, lineHeight: 1.35, marginTop: 22 }}>
            Enter your right and wrong answers. See your expected rank and category-wise cut-off.
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: "auto" }}>
            <div style={{ display: "flex", width: 44, height: 44, borderRadius: 10, background: ACCENT, color: "#fff", alignItems: "center", justifyContent: "center", fontFamily: "Newsreader", fontSize: 30 }}>A</div>
            <div style={{ display: "flex", fontFamily: "Newsreader", fontSize: 32 }}>JK Aspirant</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", flex: 1, alignSelf: "center", background: "#fff", border: `2px solid ${LINE}`, borderRadius: 28, padding: 30, boxShadow: "0 18px 40px rgba(22,30,45,0.10)" }}>
          {lists.length > 0 && (
            <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
              {lists.map((l, i) => (
                <div key={l} style={{ display: "flex", flex: 1, alignItems: "center", gap: 10, border: `2px solid ${i === 0 ? ACCENT : LINE}`, background: i === 0 ? "#fbeae6" : "#fff", borderRadius: 14, padding: "12px 14px", fontSize: 21, fontWeight: 600 }}>
                  {i === 0 && <div style={{ display: "flex", width: 16, height: 16, borderRadius: 8, background: ACCENT }} />}
                  {l}
                </div>
              ))}
            </div>
          )}
          <div style={{ display: "flex", gap: 14 }}>
            <Stepper label="Correct answers" />
            <Stepper label="Wrong answers" />
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 22 }}>
            <div style={{ display: "flex", fontSize: 20, color: MUTED, marginBottom: 8 }}>Category</div>
            <div style={{ display: "flex", border: `2px solid ${LINE}`, borderRadius: 14, height: 56, padding: "0 18px", alignItems: "center", fontSize: 22, color: MUTED }}>Select your category</div>
          </div>
          <div style={{ display: "flex", marginTop: 30, height: 64, borderRadius: 16, background: ACCENT, color: "#fff", alignItems: "center", justifyContent: "center", fontSize: 26, fontWeight: 600 }}>
            {open || first.early?.byCategory ? "Predict my rank" : `Opens ${first.opensOn ?? "after the exam"}`}
          </div>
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
