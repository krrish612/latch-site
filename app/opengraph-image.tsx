import { ImageResponse } from "next/og";
import { HEADLINE } from "@/lib/content";

export const alt = `Latch. ${HEADLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#0f1011",
          color: "#ecebe7",
          border: "2px solid #2c2f32",
        }}
      >
        <div style={{ display: "flex", fontSize: 44, color: "#e3b341" }}>Latch</div>
        <div style={{ display: "flex", fontSize: 84, lineHeight: 1.08, letterSpacing: -2 }}>{HEADLINE}</div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: "#a3a5a3" }}>
          <div style={{ display: "flex" }}>github.com/krrish612/Latch</div>
          <div style={{ display: "flex" }}>280 tests · 0 extra SDK deps · 8 ADRs</div>
        </div>
      </div>
    ),
    size,
  );
}
