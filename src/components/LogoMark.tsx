// The site's mark: the origami crane (see Crane in illustrations.tsx),
// refolded compactly into a hanko seal. Two tones stand in for light on
// folded paper. Pure SVG with no hooks, so it renders in client components
// and in next/og images (favicon, link previews) alike.

// Facets in a 100×100 box. "back" facets take the shaded tone.
const BACK = [
  "M52 56 L70 20 L66 58 Z", // far wing
  "M30 63 L6 48 L40 60 Z", // tail
  "M74 63 L88 28 L82 63 Z", // neck
];
const FRONT = [
  "M20 64 L50 56 L82 62 L50 76 Z", // body
  "M88 28 L98 36 L86 35 Z", // head
  "M34 60 L22 12 L64 56 Z", // near wing
];
const SCALE = 0.84;
// Centre the crane's bounds (x 6–98, y 12–76) in the seal.
const FOLD = `translate(${50 - 52 * SCALE} ${50 - 44 * SCALE}) scale(${SCALE})`;

type Props = {
  /** solid: paper crane on a red seal. stamp: red-ink crane in a red outline. */
  variant?: "solid" | "stamp";
  /** Seal outline: rounded square (icons, stamps) or circle (site nav). */
  shape?: "square" | "circle";
  size?: number | string;
  className?: string;
  /** Explicit colours, for next/og, which cannot read CSS variables. */
  colors?: { red: string; paper: string; shade: string };
};

export default function LogoMark({ variant = "solid", shape = "square", size, className, colors }: Props) {
  const solid = variant === "solid";
  const red = colors?.red ?? "var(--shu)";
  const front = solid ? (colors?.paper ?? "var(--paper)") : red;
  const back =
    colors?.shade ??
    (solid
      ? "color-mix(in oklab, var(--paper) 68%, var(--shu))"
      : "color-mix(in oklab, var(--shu) 55%, var(--paper))");

  // CSS variables and color-mix() go in `style` on the site; next/og gets
  // plain attributes with the explicit colours.
  const paint = (fill: string, stroke = fill) =>
    colors ? { fill, stroke } : { style: { fill, stroke } };

  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden focusable="false">
      {solid ? (
        <rect x="0" y="0" width="100" height="100" rx={shape === "circle" ? 50 : 16} {...paint(red, "none")} />
      ) : (
        <rect x="3" y="3" width="94" height="94" rx={shape === "circle" ? 47 : 14} strokeWidth="5" {...paint("none", red)} />
      )}
      <g transform={FOLD} strokeLinejoin="round" strokeWidth="0.6">
        {BACK.map((d) => (
          <path key={d} d={d} {...paint(back)} />
        ))}
        {FRONT.map((d) => (
          <path key={d} d={d} {...paint(front)} />
        ))}
      </g>
    </svg>
  );
}
