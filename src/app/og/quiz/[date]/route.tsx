import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { plannedDates, plannedDay } from "@/practice/quiz";

// Share card for the daily quiz (1200x630) with the day's theme. One address per day,
// because Telegram and WhatsApp keep a preview for days. "daily" is the card for a day
// without a plan. Same look as /og/exam.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return [...plannedDates, "daily"].map((date) => ({ date }));
}

const INK = "#161e2d";
const MUTED = "#5d6472";
const ACCENT = "#c53b26";
const CREAM = "#f8f5ef";
const LINE = "#e3dcd1";
const GREEN = "#2f8f63";

const font = (file: string) => readFile(join(process.cwd(), "src/og-fonts", file));

export async function GET(_req: Request, { params }: { params: { date: string } }) {
  const day = plannedDay(params.date);
  const theme = day?.theme ?? "Ten quick questions";
  const line = day?.line ?? "New every day for JKSSB aspirants";
  const [regular, semibold, display] = await Promise.all([font("Geist-Regular.ttf"), font("Geist-SemiBold.ttf"), font("Newsreader-Display.ttf")]);
  const bars = [210, 250, 180, 235];

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: CREAM, padding: "56px 60px", fontFamily: "Geist", color: INK }}>
        <div style={{ display: "flex", flexDirection: "column", width: 620, paddingRight: 44 }}>
          <div style={{ display: "flex", fontSize: 22, fontWeight: 600, color: ACCENT, letterSpacing: 3 }}>DAILY JKSSB QUIZ</div>
          <div style={{ display: "flex", fontFamily: "Newsreader", fontSize: theme.length > 22 ? 76 : 88, lineHeight: 1.02, marginTop: 24 }}>{theme}</div>
          <div style={{ display: "flex", fontSize: 29, color: MUTED, lineHeight: 1.35, marginTop: 24 }}>{line}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: "auto" }}>
            <div style={{ display: "flex", width: 48, height: 48, borderRadius: 11, background: ACCENT, color: "#fff", alignItems: "center", justifyContent: "center", fontFamily: "Newsreader", fontSize: 32 }}>A</div>
            <div style={{ display: "flex", fontFamily: "Newsreader", fontSize: 36 }}>JK Aspirant</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18, flex: 1, alignSelf: "center", background: "#fff", border: `2px solid ${LINE}`, borderRadius: 28, padding: "34px 32px", boxShadow: "0 18px 40px rgba(22,30,45,0.10)" }}>
          {bars.map((w, i) => {
            const right = i === 2;
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, height: 86, padding: "0 20px", borderRadius: 18, border: `2px solid ${right ? GREEN : LINE}`, background: right ? "#e8f4ee" : "#fff" }}>
                <div style={{ display: "flex", flexShrink: 0, width: 46, height: 46, borderRadius: 23, border: `2px solid ${right ? GREEN : LINE}`, background: right ? GREEN : "#fff", color: right ? "#fff" : INK, alignItems: "center", justifyContent: "center", fontSize: 23, fontWeight: 600 }}>{"ABCD"[i]}</div>
                <div style={{ display: "flex", width: w, height: 16, borderRadius: 8, background: right ? "#9fd0b7" : "#ebe6dd" }} />
              </div>
            );
          })}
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
