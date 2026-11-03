/** Colour maths for the combinations view: WCAG contrast and OKLCH distance (how much a colour pops). */

export const rgb = (hex: string): [number, number, number] => {
  const h = hex.replace('#', '');
  const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) / 255) as [number, number, number];
};
const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

/** WCAG relative luminance */
export const luminance = (hex: string) => {
  const [r, g, b] = rgb(hex).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** WCAG 2 contrast ratio, 1–21 */
export const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

export const INK_LIGHT = '#ffffff';
export const INK_DARK = '#0f1416';
/** whichever of white or near-black reads better on this colour */
export const bestInk = (bg: string) => (contrast(bg, INK_LIGHT) >= contrast(bg, INK_DARK) ? INK_LIGHT : INK_DARK);

/** OKLab, then OKLCH (Björn Ottosson) */
export function oklch(hex: string): { l: number; c: number; h: number } {
  const [r, g, b] = rgb(hex).map(lin);
  const l_ = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m_ = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s_ = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const A = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const B = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
  return { l: L, c: Math.hypot(A, B), h: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}
/** perceptual distance in OKLab (0 = same, ~0.4+ = very different) */
export function deltaE(a: string, b: string) {
  const p = oklch(a);
  const q = oklch(b);
  const [pa, pb, qa, qb] = [p.c * Math.cos((p.h * Math.PI) / 180), p.c * Math.sin((p.h * Math.PI) / 180), q.c * Math.cos((q.h * Math.PI) / 180), q.c * Math.sin((q.h * Math.PI) / 180)];
  return Math.hypot(p.l - q.l, pa - qa, pb - qb);
}
export const hueGap = (a: string, b: string) => {
  const d = Math.abs(oklch(a).h - oklch(b).h) % 360;
  return d > 180 ? 360 - d : d;
};

export const isHex = (v: string) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v.trim());
export const fmt = (r: number) => `${r.toFixed(r >= 10 ? 1 : 2)}:1`;

/** OKLCH → hex, reducing chroma until the colour fits in sRGB (keeps hue and lightness). */
export function oklchToHex(l: number, c: number, h: number): string {
  const toRgb = (cc: number) => {
    const a = cc * Math.cos((h * Math.PI) / 180);
    const b = cc * Math.sin((h * Math.PI) / 180);
    const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const lr = 4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_;
    const lg = -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_;
    const lb = -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_;
    return [lr, lg, lb];
  };
  let lo = 0;
  let hi = c;
  let rgbLin = toRgb(c);
  const inGamut = (v: number[]) => v.every((x) => x >= -1e-4 && x <= 1 + 1e-4);
  if (!inGamut(rgbLin)) {
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (inGamut(toRgb(mid))) lo = mid;
      else hi = mid;
    }
    rgbLin = toRgb(lo);
  }
  const enc = (x: number) => {
    const v = Math.min(1, Math.max(0, x));
    const s = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
    return Math.round(s * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${rgbLin.map(enc).join('')}`;
}

/** The same colour, lighter or darker by dl (OKLCH lightness), chroma scaled by cs. */
export function shift(hex: string, dl: number, cs = 1): string {
  const { l, c, h } = oklch(hex);
  if (dl === 0 && cs === 1) return hex.toLowerCase();
  return oklchToHex(Math.min(1, Math.max(0, l + dl)), c * cs, h);
}
