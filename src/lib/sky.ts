// Time-of-day colour engine. Scroll position (0 → 1) picks a point on the
// dawn → day → golden hour → dusk → night journey, and every theme token is
// interpolated from these keyframes. Text tokens are chosen from the surface
// luminance so copy always stays readable while the page darkens.

type RGBA = [number, number, number, number];

const hex = (h: string, a = 1): RGBA => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, a];
};

/** Surface + illustration tokens that follow the keyframes. */
const SURFACE_KEYS = [
  "paper", "paper-2", "card", "sky", "shu", "sun", "cloud", "snow", "mist",
  "l-far", "l-fuji", "l-mid", "l-hill", "l-near", "l-wave", "wave-line", "edge", "layer-shadow",
] as const;
type SurfaceKey = (typeof SURFACE_KEYS)[number];
type Palette = Record<SurfaceKey, RGBA>;

const dawn: Palette = {
  paper: hex("#f5e9e1"), "paper-2": hex("#efdfd4"), card: hex("#fcf6f1"), sky: hex("#f3c6b4"),
  shu: hex("#d4402a"), sun: hex("#e4553a"), cloud: hex("#fdf7f2"), snow: hex("#fbf3ee"),
  mist: hex("#faece4", 0.8),
  "l-far": hex("#e6d0cf"), "l-fuji": hex("#c7adbb"), "l-mid": hex("#b9b6a4"), "l-hill": hex("#97a58d"),
  "l-near": hex("#728a6e"), "l-wave": hex("#5d7186"), "wave-line": hex("#efe2d8"),
  edge: hex("#ffffff", 0.45), "layer-shadow": hex("#5a3428", 0.24),
};
const day: Palette = {
  paper: hex("#f3eee4"), "paper-2": hex("#ebe4d6"), card: hex("#fbf8f1"), sky: hex("#dce6e8"),
  shu: hex("#d4402a"), sun: hex("#d4402a"), cloud: hex("#fbf8f1"), snow: hex("#f7f3ec"),
  mist: hex("#f3eee4", 0.82),
  "l-far": hex("#d8dcda"), "l-fuji": hex("#a8b7c5"), "l-mid": hex("#b3bfa3"), "l-hill": hex("#8ea685"),
  "l-near": hex("#6a8968"), "l-wave": hex("#4a6782"), "wave-line": hex("#e6e2d8"),
  edge: hex("#ffffff", 0.45), "layer-shadow": hex("#2c3a2c", 0.22),
};
const golden: Palette = {
  paper: hex("#f4e3cf"), "paper-2": hex("#ecd5bb"), card: hex("#fbf0e2"), sky: hex("#f0bd8a"),
  shu: hex("#cf3d22"), sun: hex("#e8642c"), cloud: hex("#fbeee0"), snow: hex("#f6e2cc"),
  mist: hex("#f6e0c8", 0.8),
  "l-far": hex("#e8c4a0"), "l-fuji": hex("#c99482"), "l-mid": hex("#b59a74"), "l-hill": hex("#937a5c"),
  "l-near": hex("#6f5c48"), "l-wave": hex("#5a4a5e"), "wave-line": hex("#ecd6bd"),
  edge: hex("#fff4e0", 0.4), "layer-shadow": hex("#5a2c14", 0.26),
};
const dusk: Palette = {
  paper: hex("#2b2233"), "paper-2": hex("#33293d"), card: hex("#3a2f44"), sky: hex("#5b3f63"),
  shu: hex("#ff6a4a"), sun: hex("#ff7a4f"), cloud: hex("#5a4a66"), snow: hex("#8f7f99"),
  mist: hex("#786487", 0.45),
  "l-far": hex("#4f3f5e"), "l-fuji": hex("#463a57"), "l-mid": hex("#3c3150"), "l-hill": hex("#332a45"),
  "l-near": hex("#2a233a"), "l-wave": hex("#221d30"), "wave-line": hex("#4f4360"),
  edge: hex("#ffffff", 0.12), "layer-shadow": hex("#000000", 0.4),
};
const night: Palette = {
  paper: hex("#0f0f16"), "paper-2": hex("#16161f"), card: hex("#1c1c27"), sky: hex("#141832"),
  shu: hex("#ff5b3d"), sun: hex("#efe3c8"), cloud: hex("#3c3a48"), snow: hex("#8a8a9c"),
  mist: hex("#5a5c73", 0.4),
  "l-far": hex("#25273c"), "l-fuji": hex("#202237"), "l-mid": hex("#1b1d2e"), "l-hill": hex("#171928"),
  "l-near": hex("#131522"), "l-wave": hex("#0f111b"), "wave-line": hex("#2c2f45"),
  edge: hex("#ffffff", 0.08), "layer-shadow": hex("#000000", 0.5),
};
const moonlit: Palette = { ...night, paper: hex("#13121b"), sky: hex("#1f1b38"), "paper-2": hex("#1a1823") };

const LIGHT_JOURNEY: [number, Palette][] = [
  [0, dawn],
  [0.14, day],
  [0.5, golden],
  [0.68, dusk],
  [0.86, night],
  [1, night],
];
const DARK_JOURNEY: [number, Palette][] = [
  [0, moonlit],
  [1, night],
];

/** Text tokens: dark-ink version for light surfaces, light-ink for dark ones. */
const TEXT_DARK = {
  ink: hex("#17140f"), muted: hex("#6d6458"), line: hex("#17140f", 0.12), "cloud-line": hex("#17140f", 0.38),
};
const TEXT_LIGHT = {
  ink: hex("#ede6da"), muted: hex("#a39a8c"), line: hex("#ede6da", 0.12), "cloud-line": hex("#ede6da", 0.5),
};

const mix = (a: RGBA, b: RGBA, t: number): RGBA => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
  a[3] + (b[3] - a[3]) * t,
];
const css = ([r, g, b, a]: RGBA) =>
  a >= 0.999 ? `rgb(${r | 0} ${g | 0} ${b | 0})` : `rgb(${r | 0} ${g | 0} ${b | 0} / ${a.toFixed(3)})`;
const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};
const luminance = ([r, g, b]: RGBA) => {
  const f = (c: number) => {
    c /= 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};

/** Shared, mutable state read by the canvas effects every frame. */
export const skyState = {
  p: 0,
  night: 0,
  ink: [23, 20, 15, 1] as RGBA,
};

export function computeSky(p: number, dark: boolean) {
  const journey = dark ? DARK_JOURNEY : LIGHT_JOURNEY;
  let i = 0;
  while (i < journey.length - 2 && p > journey[i + 1][0]) i++;
  const [p0, a] = journey[i];
  const [p1, b] = journey[i + 1];
  const t = smooth(0, 1, (p - p0) / (p1 - p0 || 1));

  const vars: Record<string, string> = {};
  const surface = {} as Palette;
  for (const k of SURFACE_KEYS) {
    surface[k] = mix(a[k], b[k], t);
    vars[`--${k}`] = css(surface[k]);
  }

  // Pick text colour from how bright the page surface is (WCAG luminance).
  const lum = luminance(surface.paper);
  const lightText = smooth(0.32, 0.2, lum);
  for (const k of Object.keys(TEXT_DARK) as (keyof typeof TEXT_DARK)[]) {
    vars[`--${k}`] = css(mix(TEXT_DARK[k], TEXT_LIGHT[k], lightText));
  }

  const nightAmount = dark ? 1 : smooth(0.6, 0.84, p);
  vars["--night"] = nightAmount.toFixed(3);

  skyState.p = p;
  skyState.night = nightAmount;
  skyState.ink = mix(TEXT_DARK.ink, TEXT_LIGHT.ink, lightText);
  return vars;
}
