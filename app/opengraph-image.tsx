import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { HOOK_A, HOOK_B, PIN } from "@/components/mark";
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
          <svg width="60" height="60" viewBox="0 0 24 24" fill="none" strokeWidth="2">
            <path d={HOOK_A} stroke={INK} />
            <path d={HOOK_B} stroke={SIGNAL} />
            <path d={PIN} stroke={INK} />
          </svg>
          <div style={{ display: "flex" }}>LATCH / v0.1</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontFamily: "Serif", fontSize: 108, lineHeight: 1.05, letterSpacing: -2.7, whiteSpace: "nowrap" }}>
          <div style={{ display: "flex" }}>Run typed Python tools</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 24 }}>
            <span>without</span>
            <span style={{ fontFamily: "Italic", color: SIGNAL }}>silent</span>
            <span>failures.</span>
          </div>
        </div>
        <div style={{ ...row, borderTop: `1px solid ${INK}`, paddingTop: 24 }}>
          <div style={{ display: "flex" }}>github.com/krrish612/Latch</div>
          <div style={{ display: "flex" }}>Open source / MIT / start in your terminal</div>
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
