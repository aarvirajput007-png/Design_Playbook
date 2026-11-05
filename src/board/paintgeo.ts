// Paint geometry shared by the renderer, the canvas handles and the Figma transfer: a gradient's three handles
// (Figma's gradientHandlePositions), the CSS that draws them, Figma's paint transform, image placement and the
// image adjustments as a colour filter.
import type { Paint } from './types';

export type Pt = { x: number; y: number };
const r4 = (v: number) => Math.round(v * 10000) / 10000;

export const isRadialKind = (p: Paint) => p.type === 'LINEAR' && !!p.gradient && p.gradient !== 'LINEAR';

/** The gradient's handles as fractions of a w×h box: stored ones, else derived from angle / centre / radius the
 *  way the renderer has always drawn them (so an older board shows its gradient where it already is). */
export function gradHandles(p: Paint, w: number, h: number): [Pt, Pt, Pt] {
  if (p.handles?.length === 3) return [p.handles[0], p.handles[1], p.handles[2]];
  const W = w || 1;
  const H = h || 1;
  if (!isRadialKind(p)) {
    const th = (((p.angle ?? 180) % 360) * Math.PI) / 180;
    const u = { x: Math.sin(th), y: -Math.cos(th) };
    const L = Math.abs(W * u.x) + Math.abs(H * u.y);
    const s = { x: W / 2 - (u.x * L) / 2, y: H / 2 - (u.y * L) / 2 };
    const e = { x: W / 2 + (u.x * L) / 2, y: H / 2 + (u.y * L) / 2 };
    const k = { x: s.x - (u.y * L) / 2, y: s.y + (u.x * L) / 2 };
    return [frac(s, W, H), frac(e, W, H), frac(k, W, H)];
  }
  const c = p.center ?? { x: 0.5, y: 0.5 };
  const rad = p.radius ?? { x: 0.5, y: 0.5 };
  // radial and diamond: first radius down, second to the left (Figma's default); angular starts at its angle
  const a = p.gradient === 'ANGULAR' ? ((p.angle ?? 0) * Math.PI) / 180 : Math.PI / 2;
  const along = (dx: number, dy: number) => Math.abs(dx) * rad.x * W + Math.abs(dy) * rad.y * H;
  const d1 = { x: Math.cos(a), y: Math.sin(a) };
  const d2 = { x: Math.cos(a + Math.PI / 2), y: Math.sin(a + Math.PI / 2) };
  const c0 = { x: c.x * W, y: c.y * H };
  const h1 = { x: c0.x + d1.x * along(d1.x, d1.y), y: c0.y + d1.y * along(d1.x, d1.y) };
  const h2 = { x: c0.x + d2.x * along(d2.x, d2.y), y: c0.y + d2.y * along(d2.x, d2.y) };
  return [c, frac(h1, W, H), frac(h2, W, H)];
}
const frac = (p: Pt, W: number, H: number): Pt => ({ x: r4(p.x / W), y: r4(p.y / H) });

/** In pixels: the radial kinds' centre, rotation (degrees, first radius measured from straight down) and radii. */
export function radialFrame(p: Paint, w: number, h: number) {
  const [c, a, b] = gradHandles(p, w, h);
  const C = { x: c.x * w, y: c.y * h };
  const v1 = { x: a.x * w - C.x, y: a.y * h - C.y };
  const v2 = { x: b.x * w - C.x, y: b.y * h - C.y };
  const rot = (Math.atan2(v1.y, v1.x) * 180) / Math.PI - 90;
  return { C, rot, ra: Math.hypot(v1.x, v1.y), rb: Math.hypot(v2.x, v2.y) };
}

/** Whether a radial-kind gradient is turned off the box's axes (CSS can't draw that as a background). */
export function gradientTurned(p: Paint, w: number, h: number): boolean {
  if (!isRadialKind(p) || !p.handles) return false;
  const { rot } = radialFrame(p, w, h);
  return Math.abs(((rot % 90) + 90) % 90) > 0.01 && Math.abs((((rot % 90) + 90) % 90) - 90) > 0.01;
}

/** A linear gradient from its handles as CSS for a w×h box: the CSS angle, and each stop moved onto CSS's own
 *  gradient line (which runs corner to corner through the centre), so the start and end land on the handles. */
export function linearFromHandles(p: Paint, w: number, h: number, stops: { pos: number; css: string }[]): string {
  const [s0, e0] = gradHandles(p, w, h);
  const s = { x: s0.x * w, y: s0.y * h };
  const e = { x: e0.x * w, y: e0.y * h };
  const dx = e.x - s.x;
  const dy = e.y - s.y;
  if (!dx && !dy) return `linear-gradient(${stops[stops.length - 1]?.css ?? 'transparent'}, ${stops[stops.length - 1]?.css ?? 'transparent'})`;
  const th = Math.atan2(dx, -dy);
  const u = { x: Math.sin(th), y: -Math.cos(th) };
  const L = Math.abs(w * u.x) + Math.abs(h * u.y) || 1;
  const t = (P: Pt) => ((P.x - w / 2) * u.x + (P.y - h / 2) * u.y) / L + 0.5;
  const t0 = t(s);
  const t1 = t(e);
  const deg = Math.round(((th * 180) / Math.PI + 360) % 360 * 100) / 100;
  return `linear-gradient(${deg}deg, ${stops.map((st) => `${st.css} ${Math.round((t0 + st.pos * (t1 - t0)) * 10000) / 100}%`).join(', ')})`;
}

/** Figma's paint transform (layer-normalised → gradient space) for these handles. */
export function figmaGradientTransform(p: Paint, w: number, h: number) {
  const [a, b, c] = gradHandles(p, w, h);
  // the inverse map (gradient space → layer): columns and offset
  let c0: Pt, c1: Pt, o: Pt;
  if (!isRadialKind(p)) {
    c0 = { x: b.x - a.x, y: b.y - a.y };
    c1 = { x: (c.x - a.x) * 2, y: (c.y - a.y) * 2 };
    o = { x: a.x - c1.x * 0.5, y: a.y - c1.y * 0.5 };
  } else {
    c0 = { x: (b.x - a.x) * 2, y: (b.y - a.y) * 2 };
    c1 = { x: (c.x - a.x) * 2, y: (c.y - a.y) * 2 };
    o = { x: a.x - 0.5 * c0.x - 0.5 * c1.x, y: a.y - 0.5 * c0.y - 0.5 * c1.y };
  }
  const det = c0.x * c1.y - c1.x * c0.y || 1e-9;
  // invert [[c0.x c1.x o.x][c0.y c1.y o.y]]
  const m00 = c1.y / det;
  const m01 = -c1.x / det;
  const m10 = -c0.y / det;
  const m11 = c0.x / det;
  return { m00, m01, m02: -(m00 * o.x + m01 * o.y), m10, m11, m12: -(m10 * o.x + m11 * o.y) };
}

/** Handles back from Figma's paint transform (the paste-in direction). */
export function handlesFromTransform(t: { m00: number; m01: number; m02: number; m10: number; m11: number; m12: number }, radial: boolean): Pt[] {
  const det = t.m00 * t.m11 - t.m01 * t.m10 || 1e-9;
  const inv = (sx: number, sy: number): Pt => ({ x: r4((t.m11 * (sx - t.m02) - t.m01 * (sy - t.m12)) / det), y: r4((-t.m10 * (sx - t.m02) + t.m00 * (sy - t.m12)) / det) });
  return radial ? [inv(0.5, 0.5), inv(1, 0.5), inv(0.5, 1)] : [inv(0, 0.5), inv(1, 0.5), inv(0, 1)];
}

/* ---------- images ---------- */

/** Where the (rotated) image's box sits in a w×h layer for Fill / Fit / Crop, in pixels: the element is drawn
 *  unrotated at (left, top, ew, eh) and then turned about its centre. */
export function imagePlacement(p: Paint, w: number, h: number, iw: number, ih: number) {
  const rot = (((p.rotation ?? 0) % 360) + 360) % 360;
  const side = rot === 90 || rot === 270;
  const rw = side ? ih : iw;
  const rh = side ? iw : ih;
  let bx: number, by: number, bw: number, bh: number;
  if (p.fit === 'CROP' && p.crop) {
    bx = p.crop.x * w;
    by = p.crop.y * h;
    bw = p.crop.w * w;
    bh = p.crop.h * h;
  } else {
    const k = p.fit === 'FIT' ? Math.min(w / rw, h / rh) : Math.max(w / rw, h / rh);
    bw = rw * k;
    bh = rh * k;
    bx = (w - bw) / 2;
    by = (h - bh) / 2;
  }
  const ew = side ? bh : bw;
  const eh = side ? bw : bh;
  return { rot, box: { x: bx, y: by, w: bw, h: bh }, left: bx + bw / 2 - ew / 2, top: by + bh / 2 - eh / 2, ew, eh };
}

/** The crop that shows exactly what Fill shows now (where Crop mode starts). */
export function cropFromFill(p: Paint, w: number, h: number, iw: number, ih: number) {
  const pl = imagePlacement({ ...p, fit: 'FILL' }, w, h, iw, ih);
  return { x: r4(pl.box.x / w), y: r4(pl.box.y / h), w: r4(pl.box.w / w), h: r4(pl.box.h / h) };
}

export const ADJUSTMENTS = ['exposure', 'contrast', 'saturation', 'temperature', 'tint', 'highlights', 'shadows'] as const;
export type AdjustKey = (typeof ADJUSTMENTS)[number];
export const hasAdjust = (p: Paint) => !!p.adjust && ADJUSTMENTS.some((k) => Math.abs(p.adjust?.[k] ?? 0) > 0.0001);

/** The adjustments as an SVG filter: one transfer table per channel (exposure, temperature, tint, contrast,
 *  highlights, shadows are all per-channel curves) and a saturation matrix. */
export function adjustFilter(adj: NonNullable<Paint['adjust']>) {
  const ex = adj.exposure ?? 0;
  const ct = adj.contrast ?? 0;
  const te = adj.temperature ?? 0;
  const ti = adj.tint ?? 0;
  const hi = adj.highlights ?? 0;
  const sh = adj.shadows ?? 0;
  const gain = [1 + 0.2 * te, 1 - 0.2 * ti, 1 - 0.2 * te];
  const table = (g: number) => {
    const out: string[] = [];
    for (let i = 0; i <= 32; i++) {
      let x = (i / 32) * Math.pow(2, ex) * g;
      x = (x - 0.5) * (1 + ct) + 0.5;
      x = x + hi * 1.2 * x * x * (1 - x) + sh * 1.2 * x * (1 - x) * (1 - x);
      out.push(String(Math.round(Math.min(1, Math.max(0, x)) * 10000) / 10000));
    }
    return out.join(' ');
  };
  return { r: table(gain[0]), g: table(gain[1]), b: table(gain[2]), sat: Math.max(0, 1 + (adj.saturation ?? 0)) };
}

/* ---------- patterns ---------- */
export const ALIGN_K = { START: 0, CENTER: 0.5, END: 1 } as const;

/** The tile positions (top-left, pixels) that cover a w×h box, for a tw×th tile. */
export function patternTiles(p: Paint, w: number, h: number, tw: number, th: number, cap = 2500): Pt[] {
  if (tw < 0.5 || th < 0.5) return [];
  const sx = tw * (1 + (p.spacing?.x ?? 0));
  const sy = th * (1 + (p.spacing?.y ?? 0));
  const ax = ALIGN_K[p.align?.h ?? 'START'];
  const ay = ALIGN_K[p.align?.v ?? 'START'];
  const x0 = ax * w - ax * tw;
  const y0 = ay * h - ay * th;
  const out: Pt[] = [];
  const hexH = p.tile === 'HORIZONTAL_HEXAGONAL';
  const hexV = p.tile === 'VERTICAL_HEXAGONAL';
  const i0 = Math.floor(-x0 / sx) - 2;
  const i1 = Math.ceil((w - x0) / sx) + 1;
  const j0 = Math.floor(-y0 / sy) - 2;
  const j1 = Math.ceil((h - y0) / sy) + 1;
  if ((i1 - i0) * (j1 - j0) > cap) return [];
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) {
      const x = x0 + i * sx + (hexH && j % 2 ? sx / 2 : 0);
      const y = y0 + j * sy + (hexV && i % 2 ? sy / 2 : 0);
      if (x > w || y > h || x + tw < 0 || y + th < 0) continue;
      out.push({ x, y });
    }
  return out;
}
