import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

/** Shared 1200×630 card: brand green, big title, a few facts, "Verificado por Puente" line. */
export function ogCard({ kicker, title, lines, footer }: { kicker: string; title: string; lines: string[]; footer: string }) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0b5d3b", color: "#fbf6e9", padding: "64px 72px", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 30, fontWeight: 700 }}>
          <div style={{ width: 18, height: 18, borderRadius: 9, background: "#fcd116" }} />
          {kicker}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: title.length > 48 ? 58 : 72, fontWeight: 800, lineHeight: 1.05, color: "#ffffff" }}>{title}</div>
          {lines.filter(Boolean).map((l) => (
            <div key={l} style={{ fontSize: 36, color: "#fbf6e9" }}>
              {l}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#cfe9da" }}>
          <span>{footer}</span>
          <span style={{ color: "#fcd116", fontWeight: 700 }}>puentenetwork.com</span>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
