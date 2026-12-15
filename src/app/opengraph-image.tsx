import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

// Link preview for LinkedIn / WhatsApp / Telegram / iMessage shares.
export const alt = `${site.name}: ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Deterministic pixel field (no Math.random, so the image is stable between builds).
const dots = Array.from({ length: 140 }, (_, i) => {
  const x = (i * 389 + ((i * i * 13) % 97)) % 1200;
  const y = (i * 211 + ((i * i * 7) % 131)) % 630;
  const c = i % 9 === 0 ? "#ffb547" : "#f2f2f0";
  return { x, y, c, s: i % 5 === 0 ? 5 : 3, o: 0.12 + ((i * 37) % 30) / 100 };
});

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 90px",
          background: "#0a0a0c",
          color: "#f2f2f0",
          position: "relative",
          fontFamily: "sans-serif",
        }}
      >
        {dots.map((d, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: d.x,
              top: d.y,
              width: d.s,
              height: d.s,
              background: d.c,
              opacity: d.o,
            }}
          />
        ))}
        <div style={{ display: "flex", fontSize: 128, fontWeight: 600, letterSpacing: -4, marginTop: 18 }}>
          {site.name}
        </div>
        <div style={{ display: "flex", fontSize: 38, color: "#9a9aa4", marginTop: 18 }}>{site.tagline}</div>
        <div style={{ display: "flex", fontSize: 26, color: "#68687a", marginTop: 30 }}>
          CS at NUS · PlateScan, Waypoint, Momo
        </div>
        <div style={{ display: "flex", position: "absolute", right: 90, bottom: 54, fontSize: 24, color: "#68687a" }}>
          jimmylijunyu.com
        </div>
      </div>
    ),
    { ...size },
  );
}
