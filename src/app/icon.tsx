import { ImageResponse } from "next/og";
import { Seal, fonts } from "@/lib/brand";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(<Seal size={64} />, { ...size, fonts });
}
