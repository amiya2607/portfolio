import { ImageResponse } from "next/og";
import { getProjects } from "@/lib/content";

export const alt = "Project preview";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// One image per project page is all we need, so a single default export is
// enough -- generateImageMetadata is for emitting several variants (sizes,
// locales) per route, and using it here nested this under an extra
// [__metadata_id__] segment that the plain /work/<slug>/opengraph-image URL
// (the one actually embedded in the page's metadata) doesn't match, so the
// image 404'd. Confirmed by curling the route directly before this fix.
export default async function OpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const projects = await getProjects();
  const project = projects.find((p) => p.slug === slug);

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
        <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#3ddc84", fontSize: 22 }}>
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#3ddc84", display: "flex" }} />
          <div style={{ display: "flex" }}>Amiya Soni — selected work</div>
        </div>
        <div style={{ display: "flex", fontSize: 64, fontWeight: 700, marginTop: 28, maxWidth: 980, lineHeight: 1.1 }}>
          {project ? project.title : "Project"}
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "#a3a39d", marginTop: 24, maxWidth: 940 }}>
          {project ? project.description : ""}
        </div>
        {project && (
          <div style={{ display: "flex", gap: 14, marginTop: 32 }}>
            {project.tags.map((t) => (
              <div
                key={t}
                style={{
                  display: "flex",
                  padding: "8px 18px",
                  borderRadius: 999,
                  border: "1px solid rgba(243,242,237,0.25)",
                  fontSize: 20,
                }}
              >
                {t}
              </div>
            ))}
          </div>
        )}
      </div>
    ),
    { ...size }
  );
}
