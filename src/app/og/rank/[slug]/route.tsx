import { ImageResponse } from "next/og";
import { roundCut } from "@/components/rank/CutoffSections";
import { listLabel } from "@/components/rank/meritListOptions";
import { getToolsForExamSlug } from "@/config/rank-predictor";
import { getExamFacts } from "@/content/exams";
import { getCutoffStats } from "@/lib/queries/rank";
import { expectedCutoffs } from "@/lib/rank";

// Share card for an exam's rank predictor / expected cut-off page (1200x630).
// Shows what the page does and the current open-merit estimate per list.
export const revalidate = 1800;

const INK = "#161d2b";
const MUTED = "#5f6673";
const ACCENT = "#c53b26";
const BG = "#f8f5f0";
const PANEL = "#ffffff";

export async function GET(_req: Request, { params }: { params: { slug: string } }) {
  const tools = getToolsForExamSlug(params.slug).filter((t) => !t.closedOn);
  if (!tools.length) return new Response("Not found", { status: 404 });
  const first = tools[0];
  const year = first.examDate.slice(0, 4);
  const title = (getExamFacts(params.slug)?.title ?? first.fullName).replace(/^JK Police /, "JKP ");
  const open = tools.some((t) => t.isOpen);

  const lists = await Promise.all(
    tools.map(async (t) => {
      const data = t.isOpen ? await getCutoffStats(t.examKey) : null;
      const om = expectedCutoffs(t, data?.stats ?? null, data?.catCounts ?? {}).find((c) => c.category === "OM")?.cutoff;
      return { label: tools.length > 1 ? listLabel(t) : "Open merit", om: om === undefined ? "–" : String(roundCut(om)), posts: t.posts };
    })
  );
  const outOf = first.totalQuestions * first.marksPerCorrect;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: BG, padding: "56px 64px", fontFamily: "sans-serif", color: INK }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 30, fontWeight: 700 }}>JK Aspirant</div>
          <div style={{ display: "flex", fontSize: 24, color: ACCENT, fontWeight: 700, letterSpacing: 2 }}>{`${first.board} · ${year}`}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", marginTop: 40 }}>
          <div style={{ display: "flex", fontSize: 34, color: MUTED }}>{title}</div>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 800, lineHeight: 1.05, marginTop: 8 }}>{open ? "Predict your rank" : "Rank predictor"}</div>
          <div style={{ display: "flex", fontSize: 30, color: MUTED, marginTop: 14 }}>
            {open ? "Enter your right and wrong answers. See your expected rank and category cut-off." : `Opens ${first.opensOn ?? "after the exam"}.`}
          </div>
        </div>

        <div style={{ display: "flex", gap: 24, marginTop: "auto" }}>
          {lists.map((l) => (
            <div key={l.label} style={{ display: "flex", flexDirection: "column", flex: 1, background: PANEL, border: "2px solid #e4ddd3", borderRadius: 20, padding: "20px 28px" }}>
              <div style={{ display: "flex", fontSize: 26, color: MUTED }}>{l.label}</div>
              <div style={{ display: "flex", alignItems: "baseline", marginTop: 6 }}>
                <div style={{ display: "flex", fontSize: 22, color: MUTED, marginRight: 12 }}>Expected OM cut-off</div>
                <div style={{ display: "flex", fontSize: 54, fontWeight: 800, color: ACCENT }}>{l.om}</div>
                <div style={{ display: "flex", fontSize: 24, color: MUTED, marginLeft: 6 }}>{`/ ${outOf}`}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
