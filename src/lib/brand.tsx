// Shared pieces for generated images (favicon, apple icon, link previews).
// Rendered by next/og (Satori): flexbox and inline styles only.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import LogoMark from "@/components/LogoMark";

const dir = join(process.cwd(), "assets/fonts");

const [serif, serifItalic, jp] = await Promise.all([
  readFile(join(dir, "InstrumentSerif-Regular.ttf")),
  readFile(join(dir, "InstrumentSerif-Italic.ttf")),
  // Subset containing only 作縁墨結七八語刷美言霊 — regenerate it (Google Fonts
  // css2 API with &text=) when a new project kanji is added.
  readFile(join(dir, "ShipporiMincho-Bold-subset.ttf")),
]);

export const fonts = [
  { name: "Serif", data: serif, weight: 400 as const, style: "normal" as const },
  { name: "Serif", data: serifItalic, weight: 400 as const, style: "italic" as const },
  { name: "Mincho", data: jp, weight: 700 as const, style: "normal" as const },
];

export const colors = {
  paper: "rgb(245 233 225)",
  paper2: "rgb(239 223 212)",
  ink: "rgb(23 20 15)",
  muted: "rgb(109 100 88)",
  shu: "rgb(212 64 42)",
};

/**
 * The site's crane mark as a solid red seal, in the nav logo's dark-mode
 * colours (--shu / --paper from globals.css). `size` is its width/height in px.
 */
export function Seal({ size }: { size: number }) {
  return (
    <LogoMark
      variant="solid"
      size={size}
      colors={{ red: "rgb(255 91 61)", paper: "rgb(19 18 27)", shade: "rgb(104 44 40)" }}
    />
  );
}
