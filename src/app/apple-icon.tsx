import { ImageResponse } from "next/og";
import { Seal, colors, fonts } from "@/lib/brand";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// iOS adds its own rounded mask, so the seal sits on paper with a margin.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: colors.paper,
        }}
      >
        <Seal size={132} />
      </div>
    ),
    { ...size, fonts },
  );
}
