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
