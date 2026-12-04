import { ImageResponse } from "next/og";
import { Seal, colors, fonts } from "@/lib/brand";
import { profile, projects } from "@/data/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Case study";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export default async function CaseStudyImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug) ?? projects[0];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          position: "relative",
          background: `linear-gradient(135deg, ${colors.paper} 0%, ${colors.paper2} 60%, ${p.accent}55 100%)`,
          fontFamily: "Serif",
          color: colors.ink,
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -20,
            bottom: -120,
            fontFamily: "Mincho",
            fontSize: p.kanji.length > 1 ? 420 : 600,
            lineHeight: 1,
            color: p.accent,
            opacity: 0.16,
          }}
        >
          {p.kanji}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <Seal size={64} />
          <div style={{ fontSize: 28, color: colors.muted }}>{`${profile.name} · Case study ${p.index}`}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 30, color: p.accent, fontStyle: "italic" }}>{p.category}</div>
          <div style={{ fontSize: 128, lineHeight: 0.95, letterSpacing: -3, marginTop: 10 }}>{p.title}</div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, maxWidth: 820 }}>
          {p.stack.slice(0, 5).map((s) => (
            <div
              key={s}
              style={{
                display: "flex",
                fontSize: 22,
                color: colors.muted,
                border: "1.5px solid rgb(23 20 15 / 0.18)",
                borderRadius: 999,
                padding: "6px 18px",
              }}
            >
              {s}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
