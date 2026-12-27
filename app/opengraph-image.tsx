import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { HEADLINE } from "@/lib/content";

export const alt = `Latch. ${HEADLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#141413";
const SIGNAL = "#b83227";

// Subset fonts: they hold only the characters used below.
const font = (file: string) => readFile(join(process.cwd(), "assets", file));

export default async function Image() {
  const [serif, italic, mono] = await Promise.all([
    font("og-newsreader.ttf"),
    font("og-newsreader-italic.ttf"),
    font("og-plex-mono.ttf"),
  ]);
  const row = { display: "flex", justifyContent: "space-between", fontFamily: "Mono", fontSize: 24 } as const;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "#f4f1ea",
          color: INK,
        }}
      >
        <div style={{ ...row, alignItems: "center", borderBottom: `2px solid ${INK}`, paddingBottom: 24 }}>
          <svg width="44" height="44" viewBox="0 0 18 18">
            <path d="M5 2v11h11" fill="none" stroke={INK} strokeWidth="1.5" />
            <path d="M13 16V5H2" fill="none" stroke={SIGNAL} strokeWidth="1.5" />
          </svg>
          <div style={{ display: "flex" }}>LATCH / v0.1</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontFamily: "Serif", fontSize: 96, lineHeight: 1.05, letterSpacing: -2.4, whiteSpace: "nowrap" }}>
          <div style={{ display: "flex" }}>Python tool calling</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 24 }}>
            <span>without the</span>
            <span style={{ fontFamily: "Italic", color: SIGNAL }}>silent</span>
            <span>failures.</span>
          </div>
        </div>
        <div style={{ ...row, borderTop: `1px solid ${INK}`, paddingTop: 24 }}>
          <div style={{ display: "flex" }}>github.com/krrish612/Latch</div>
          <div style={{ display: "flex" }}>280 offline tests / 0 extra SDK deps / 8 ADRs</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Serif", data: serif },
        { name: "Italic", data: italic },
        { name: "Mono", data: mono },
      ],
    },
  );
}
