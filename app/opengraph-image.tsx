import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#0a0a0a",
          color: "#f3f2ed",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#3ddc84", fontSize: 24 }}>
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#3ddc84", display: "flex" }} />
          <div style={{ display: "flex" }}>{site.role} — {site.location}</div>
        </div>
        <div style={{ display: "flex", fontSize: 72, fontWeight: 700, marginTop: 28, maxWidth: 980, lineHeight: 1.1 }}>
          {site.name} — ships end to end.
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#a3a39d", marginTop: 28, maxWidth: 900 }}>
          React, TypeScript, Node.js and the Shopify app ecosystem.
        </div>
      </div>
    ),
    { ...size }
  );
}
