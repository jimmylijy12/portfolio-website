import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { ImageResponse } from "next/og";
import { getProject, projects, site } from "@/lib/site";

// Per-project link preview: when someone pastes a case-study link into
// LinkedIn, Slack or iMessage, it shows that project, not the homepage card.
export const alt = "Project case study by Li Junyu";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

const MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
};

async function coverDataUrl(src: string | undefined) {
  if (!src) return null;
  const mime = MIME[extname(src).toLowerCase()];
  if (!mime) return null;
  try {
    const file = await readFile(join(process.cwd(), "public", src));
    return `data:${mime};base64,${file.toString("base64")}`;
  } catch {
    return null;
  }
}

export default async function ProjectOgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  const title = project?.title ?? site.name;
  const cover = await coverDataUrl(project?.cover ?? project?.images[0]?.src);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#0a0a0c",
          color: "#f2f2f0",
          fontFamily: "sans-serif",
          padding: 64,
          gap: 56,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 520 }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 26, color: "#ffb547" }}>{project?.category ?? "Project"}</div>
            <div
              style={{
                display: "flex",
                fontSize: title.length > 24 ? 60 : 76,
                fontWeight: 600,
                letterSpacing: -2,
                lineHeight: 1.05,
                marginTop: 18,
              }}
            >
              {title}
            </div>
            {project?.highlight && (
              <div style={{ display: "flex", fontSize: 28, color: "#9a9aa4", marginTop: 24, lineHeight: 1.3 }}>
                {project.highlight}
              </div>
            )}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24, color: "#68687a" }}>
            <div style={{ display: "flex", width: 12, height: 12, background: "#ffb547" }} />
            {site.name} · case study
          </div>
        </div>
        <div
          style={{
            display: "flex",
            flex: 1,
            borderRadius: 24,
            overflow: "hidden",
            border: "1px solid #26262c",
            background: "#141418",
          }}
        >
          {cover && (
            <img
              src={cover}
              alt=""
              width={496}
              height={502}
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top" }}
            />
          )}
        </div>
      </div>
    ),
    { ...size },
  );
}
