import { ImageResponse } from "next/og";
import { Seal, colors, fonts } from "@/lib/brand";
import { profile, projects } from "@/data/site";

export const alt = `${profile.name}: ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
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
          background: `linear-gradient(135deg, ${colors.paper} 0%, ${colors.paper2} 55%, rgb(243 198 180) 100%)`,
          fontFamily: "Serif",
          color: colors.ink,
        }}
      >
        {/* Oversized 作 ("work") watermark, as on the site's section dividers */}
        <div
          style={{
            position: "absolute",
            right: -30,
            bottom: -150,
            fontFamily: "Mincho",
            fontSize: 640,
            lineHeight: 1,
            color: colors.shu,
            opacity: 0.1,
          }}
        >
          作
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <Seal size={72} />
          <div style={{ fontSize: 30, color: colors.muted }}>{new URL(profile.siteUrl).host}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 132, lineHeight: 0.95, letterSpacing: -3 }}>{profile.name}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 26 }}>
            <div style={{ width: 56, height: 3, background: colors.shu }} />
            <div style={{ fontSize: 50, fontStyle: "italic", color: colors.shu }}>{profile.role}</div>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", maxWidth: 900, rowGap: 6, columnGap: 18, fontSize: 26, color: colors.muted }}>
          {projects.map((p, i) => (
            <div key={p.slug} style={{ display: "flex", gap: 18 }}>
              {i > 0 && <span style={{ color: colors.shu }}>·</span>}
              <span>{p.title}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
