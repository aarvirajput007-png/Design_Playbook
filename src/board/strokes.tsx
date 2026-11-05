// Figma's advanced strokes, drawn: dashes, caps, joins and the miter angle, individual stroke weights per side,
// width profiles, Dynamic (wiggly) strokes and brushes (stretch and scatter). A plain stroke stays a box-shadow
// (render.tsx); anything a box-shadow can't draw is drawn here, over the layer, as Figma draws strokes.
import type { CSSProperties, ReactNode } from 'react';
import type { BNode, Paint } from './types';

type Pt = [number, number];

/** Figma's default miter angle (a miter limit of 4). */
export const MITER_DEFAULT = 28.96;
export const miterLimitOf = (deg = MITER_DEFAULT) => 1 / Math.sin((Math.max(1, Math.min(179, deg)) * Math.PI) / 360);
export const miterAngleOf = (limit: number) => Math.round(((2 * Math.asin(1 / Math.max(1.0001, limit)) * 180) / Math.PI) * 100) / 100;

export type Profile = NonNullable<BNode['strokeProfile']>;
/** Figma's six width profiles, in its menu order. */
export const PROFILES: Profile[] = ['UNIFORM', 'WEDGE', 'TAPER', 'TEARDROP', 'LENS', 'ELLIPSE'];
export function profileAt(p: Profile | undefined, t: number, flip?: boolean): number {
  const u = Math.min(1, Math.max(0, flip ? 1 - t : t));
  switch (p) {
    case 'WEDGE':
      return 1 - u;
    case 'TAPER':
      return 1 - 0.72 * u;
    case 'TEARDROP':
      return Math.sqrt(Math.max(0, 1 - u)) * Math.min(1, 0.55 + u * 4);
    case 'LENS':
      return Math.sin(Math.PI * u);
    case 'ELLIPSE':
      return Math.sqrt(Math.max(0, Math.sin(Math.PI * u)));
    default:
      return 1;
  }
}
/** A profile drawn in a w × h box (the menu's previews). */
export function profileShape(p: Profile, w: number, h: number, flip?: boolean): string {
  const N = 40;
  const top: string[] = [];
  const bot: string[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const k = (profileAt(p, t, flip) * h) / 2;
    top.push(`${(t * w).toFixed(2)},${(h / 2 - k).toFixed(2)}`);
    bot.unshift(`${(t * w).toFixed(2)},${(h / 2 + k).toFixed(2)}`);
  }
  return `M${top.join(' L')} L${bot.join(' L')} Z`;
}

export interface Brush {
  id: string;
  family: 'STRETCH' | 'SCATTER';
  name: string;
  /** stretch: width along the stroke (0–1) */
  width?: (t: number) => number;
  /** stretch: how ragged the edge is, and how much grain shows through (0–1) */
  rough?: number;
  grain?: number;
  /** scatter: spacing (× weight), size jitter, offset jitter, stamp */
  gap?: number;
  sizeJitter?: number;
  spread?: number;
  stamp?: 'DOT' | 'SPECK' | 'DASH';
}
/** The brushes Form ships, in Figma's two families (Figma's own brush artwork is a library asset). */
export const BRUSHES: Brush[] = [
  { id: 'stretch-paint', family: 'STRETCH', name: 'Paint brush', width: (t) => Math.min(1, t * 9, (1 - t) * 3.5) * (0.82 + 0.18 * Math.sin(t * 19)), rough: 0.35, grain: 0.25 },
  { id: 'stretch-ink', family: 'STRETCH', name: 'Ink pen', width: (t) => 0.6 + 0.4 * Math.sqrt(Math.max(0, Math.sin(Math.PI * t))), rough: 0.12, grain: 0 },
  { id: 'stretch-marker', family: 'STRETCH', name: 'Marker', width: () => 1, rough: 0.08, grain: 0.18 },
  { id: 'stretch-charcoal', family: 'STRETCH', name: 'Charcoal', width: (t) => 0.75 + 0.25 * Math.sin(t * 7), rough: 0.55, grain: 0.6 },
  { id: 'scatter-dots', family: 'SCATTER', name: 'Dots', gap: 1.8, sizeJitter: 0.25, spread: 0.15, stamp: 'DOT' },
  { id: 'scatter-spray', family: 'SCATTER', name: 'Spray', gap: 0.35, sizeJitter: 0.7, spread: 0.9, stamp: 'SPECK' },
  { id: 'scatter-stitch', family: 'SCATTER', name: 'Stitches', gap: 2.4, sizeJitter: 0.05, spread: 0, stamp: 'DASH' },
];
export const brushOf = (id?: string) => BRUSHES.find((b) => b.id === id) ?? BRUSHES[0];

const SHAPES = ['POLYGON', 'STAR', 'VECTOR', 'LINE', 'ARROW'];
/** A box-like layer: its stroke follows its (rounded) bounds. */
export const boxy = (n: BNode) => !SHAPES.includes(n.type) && n.type !== 'TEXT' && !n.svg;
/** Figma offers individual strokes on rectangles, frames, components and instances. */
export const sidesCapable = (n: BNode) => boxy(n) && n.type !== 'ELLIPSE' && n.type !== 'GROUP' && n.type !== 'SECTION' && n.type !== 'COMPONENT_SET';

export function sidesOf(n: BNode): [number, number, number, number] {
  const w = n.strokeWeight;
  return n.strokeSides ?? [w, w, w, w];
}
export type SideMode = 'ALL' | 'TOP' | 'BOTTOM' | 'LEFT' | 'RIGHT' | 'CUSTOM';
/** Which of Figma's individual-stroke choices the layer's weights read as. */
export function sideMode(n: BNode): SideMode {
  if (!n.strokeSides) return 'ALL';
  const [t, r, b, l] = n.strokeSides;
  const on = [t, r, b, l].filter((v) => v > 0).length;
  // weights kept per side, even when equal, are Figma's Custom (All clears them)
  if (on === 1) return t ? 'TOP' : r ? 'RIGHT' : b ? 'BOTTOM' : 'LEFT';
  return 'CUSTOM';
}

/** The dash pattern, if the stroke is dashed. */
export function dashesOf(n: BNode): number[] | null {
  if (n.strokeMode === 'DYNAMIC' || n.strokeMode === 'BRUSH') return null;
  if (n.strokeStyle === 'DASHED') {
    const d = n.strokeDashes?.[0] ?? Math.max(1, n.strokeWeight * 2);
    const g = n.strokeDashes?.[1] ?? d;
    return d > 0 ? [d, Math.max(0, g)] : null;
  }
  if (n.strokeStyle === 'CUSTOM') {
    const l = (n.strokeDashes ?? []).filter((v) => Number.isFinite(v) && v >= 0);
    return l.length && l.some((v) => v > 0) ? l : null;
  }
  return null;
}

const visibleStroke = (n: BNode): Paint | undefined => n.strokes.filter((p) => p.visible).slice(-1)[0];
const capCss = (c?: BNode['strokeCap']) => (c === 'ROUND' ? 'round' : c === 'SQUARE' ? 'square' : 'butt');
const joinCss = (j?: BNode['strokeJoin']) => (j === 'ROUND' ? 'round' : j === 'BEVEL' ? 'bevel' : 'miter');

/** SVG stroke attributes for the Basic settings (dashes, cap, join, miter) on an SVG-drawn shape. */
export function svgStrokeAttrs(n: BNode, fallbackCap: 'round' | 'butt' = 'round', fallbackJoin: 'round' | 'miter' = 'round') {
  const d = dashesOf(n);
  return {
    strokeDasharray: d ? d.join(' ') : undefined,
    strokeLinecap: (n.strokeCap ? capCss(n.strokeCap) : fallbackCap) as 'round' | 'butt' | 'square',
    strokeLinejoin: (n.strokeJoin ? joinCss(n.strokeJoin) : fallbackJoin) as 'round' | 'miter' | 'bevel',
    strokeMiterlimit: n.strokeMiter != null ? miterLimitOf(n.strokeMiter) : undefined,
  };
}

/** True when the stroke needs the overlay (a box-shadow or the shape's own SVG stroke can't draw it). */
export function strokeOverlay(n: BNode): boolean {
  if (n.type === 'TEXT' || n.svg || !visibleStroke(n)) return false;
  const sides = sidesOf(n);
  if (!sides.some((v) => v > 0)) return false;
  if (n.strokeMode === 'DYNAMIC' || n.strokeMode === 'BRUSH') return true;
  if (n.strokeProfile && n.strokeProfile !== 'UNIFORM' && !dashesOf(n)) return true;
  if (boxy(n)) return !!(n.strokeSides || dashesOf(n) || (n.strokeJoin && n.strokeJoin !== 'MITER'));
  return false;
}

/* ---------- geometry ---------- */

function radiiOf(n: BNode): [number, number, number, number] {
  if (n.type === 'ELLIPSE') return [0, 0, 0, 0];
  return n.radii ?? [n.radius, n.radius, n.radius, n.radius];
}

/** A rounded rectangle path, its corners clamped as CSS clamps them. */
function rrectPath(x0: number, y0: number, x1: number, y1: number, r: [number, number, number, number]): string {
  const w = Math.max(0, x1 - x0);
  const h = Math.max(0, y1 - y0);
  const k = Math.min(1, w / Math.max(1e-6, r[0] + r[1]), w / Math.max(1e-6, r[3] + r[2]), h / Math.max(1e-6, r[0] + r[3]), h / Math.max(1e-6, r[1] + r[2]));
  const [tl, tr, br, bl] = r.map((v) => Math.max(0, v * k));
  const f = (v: number) => +v.toFixed(3);
  return `M${f(x0 + tl)} ${f(y0)}H${f(x1 - tr)}${tr ? `A${f(tr)} ${f(tr)} 0 0 1 ${f(x1)} ${f(y0 + tr)}` : ''}V${f(y1 - br)}${br ? `A${f(br)} ${f(br)} 0 0 1 ${f(x1 - br)} ${f(y1)}` : ''}H${f(x0 + bl)}${bl ? `A${f(bl)} ${f(bl)} 0 0 1 ${f(x0)} ${f(y1 - bl)}` : ''}V${f(y0 + tl)}${tl ? `A${f(tl)} ${f(tl)} 0 0 1 ${f(x0 + tl)} ${f(y0)}` : ''}Z`;
}

function rrectPts(x0: number, y0: number, x1: number, y1: number, r: [number, number, number, number], step: number): Pt[] {
  const w = Math.max(0, x1 - x0);
  const h = Math.max(0, y1 - y0);
  const k = Math.min(1, w / Math.max(1e-6, r[0] + r[1]), w / Math.max(1e-6, r[3] + r[2]), h / Math.max(1e-6, r[0] + r[3]), h / Math.max(1e-6, r[1] + r[2]));
  const [tl, tr, br, bl] = r.map((v) => Math.max(0, v * k));
  const out: Pt[] = [];
  const line = (a: Pt, b: Pt) => {
    const m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let i = 0; i < m; i++) out.push([a[0] + ((b[0] - a[0]) * i) / m, a[1] + ((b[1] - a[1]) * i) / m]);
  };
  const arc = (cx: number, cy: number, rr: number, a0: number) => {
    if (rr <= 0) return;
    const m = Math.max(2, Math.ceil((rr * Math.PI) / 2 / step));
    for (let i = 0; i < m; i++) {
      const a = a0 + ((Math.PI / 2) * i) / m;
      out.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
  };
  line([x0 + tl, y0], [x1 - tr, y0]);
  arc(x1 - tr, y0 + tr, tr, -Math.PI / 2);
  line([x1, y0 + tr], [x1, y1 - br]);
  arc(x1 - br, y1 - br, br, 0);
  line([x1 - br, y1], [x0 + bl, y1]);
  arc(x0 + bl, y1 - bl, bl, Math.PI / 2);
  line([x0, y1 - bl], [x0, y0 + tl]);
  arc(x0 + tl, y0 + tl, tl, Math.PI);
  return out;
}

function polyPts(n: BNode): Pt[] {
  const cx = n.w / 2;
  const cy = n.h / 2;
  const count = Math.max(3, n.points ?? 3);
  const star = n.type === 'STAR';
  const steps = star ? count * 2 : count;
  const out: Pt[] = [];
  for (let i = 0; i < steps; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / steps;
    const k = star && i % 2 === 1 ? (n.innerRadius ?? 0.38) : 1;
    out.push([cx + Math.cos(a) * cx * k, cy + Math.sin(a) * cy * k]);
  }
  return out;
}

/** A polyline resampled every `step` px. */
function resample(pts: Pt[], closed: boolean, step: number): Pt[] {
  const src = closed ? [...pts, pts[0]] : pts;
  const out: Pt[] = [];
  for (let i = 0; i < src.length - 1; i++) {
    const a = src[i];
    const b = src[i + 1];
    const m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let j = 0; j < m; j++) out.push([a[0] + ((b[0] - a[0]) * j) / m, a[1] + ((b[1] - a[1]) * j) / m]);
  }
  if (!closed && src.length) out.push(src[src.length - 1]);
  return out;
}

const pathCache = new Map<string, { pts: Pt[]; closed: boolean }[]>();
/** A vector's path sampled by the browser, split where it jumps (a new subpath). */
function vectorPts(n: BNode, step: number): { pts: Pt[]; closed: boolean }[] {
  const [vw, vh] = n.viewBox ?? [n.w, n.h];
  const sx = n.w / (vw || 1);
  const sy = n.h / (vh || 1);
  const key = `${n.path}|${sx}|${sy}|${step}`;
  const hit = pathCache.get(key);
  if (hit) return hit;
  const out: { pts: Pt[]; closed: boolean }[] = [];
  if (typeof document !== 'undefined' && n.path) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    el.setAttribute('d', n.path);
    let len = 0;
    try {
      len = el.getTotalLength();
    } catch {
      len = 0;
    }
    const m = Math.min(4000, Math.max(2, Math.ceil((len * Math.max(sx, sy)) / step)));
    let cur: Pt[] = [];
    let prev: Pt | null = null;
    for (let i = 0; i <= m; i++) {
      const p = el.getPointAtLength((len * i) / m);
      const q: Pt = [p.x * sx, p.y * sy];
      if (prev && Math.hypot(q[0] - prev[0], q[1] - prev[1]) > step * 4) {
        if (cur.length > 1) out.push({ pts: cur, closed: false });
        cur = [];
      }
      cur.push(q);
      prev = q;
    }
    if (cur.length > 1) out.push({ pts: cur, closed: false });
    for (const s of out) {
      const a = s.pts[0];
      const b = s.pts[s.pts.length - 1];
      if (s.pts.length > 3 && Math.hypot(a[0] - b[0], a[1] - b[1]) < step * 1.5) {
        s.pts.pop();
        s.closed = true;
      }
    }
  }
  if (pathCache.size > 200) pathCache.clear();
  pathCache.set(key, out);
  return out;
}

/** The stroke's centre line(s): the layer's outline moved in or out for its alignment. */
function centreLines(n: BNode, w: number, step: number, align = n.strokeAlign): { pts: Pt[]; closed: boolean }[] {
  const off = boxy(n) ? (align === 'INSIDE' ? w / 2 : align === 'OUTSIDE' ? -w / 2 : 0) : 0;
  if (n.type === 'LINE' || n.type === 'ARROW') return [{ pts: resample([[0, 0], [n.w, 0]], false, step), closed: false }];
  if (n.type === 'VECTOR') return vectorPts(n, step);
  if (n.type === 'POLYGON' || n.type === 'STAR') return [{ pts: resample(polyPts(n), true, step), closed: true }];
  if (n.type === 'ELLIPSE') {
    const rx = Math.max(0.5, n.w / 2 - off);
    const ry = Math.max(0.5, n.h / 2 - off);
    const m = Math.max(48, Math.ceil((Math.PI * (rx + ry)) / step));
    const pts: Pt[] = [];
    for (let i = 0; i < m; i++) {
      const a = -Math.PI / 2 + (i / m) * Math.PI * 2;
      pts.push([n.w / 2 + Math.cos(a) * rx, n.h / 2 + Math.sin(a) * ry]);
    }
    return [{ pts, closed: true }];
  }
  const r = radiiOf(n).map((v) => Math.max(0, v - off)) as [number, number, number, number];
  return [{ pts: rrectPts(off, off, n.w - off, n.h - off, r, step), closed: true }];
}

function normals(pts: Pt[], closed: boolean): Pt[] {
  const N = pts.length;
  return pts.map((_, i) => {
    const a = pts[closed ? (i - 1 + N) % N : Math.max(0, i - 1)];
    const b = pts[closed ? (i + 1) % N : Math.min(N - 1, i + 1)];
    const tx = b[0] - a[0];
    const ty = b[1] - a[1];
    const l = Math.hypot(tx, ty) || 1;
    return [-ty / l, tx / l];
  });
}

function arcLengths(pts: Pt[]): number[] {
  const s = [0];
  for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return s;
}

/** A filled ribbon of varying width along a centre line. */
function ribbon(pts: Pt[], widths: number[], closed: boolean): string {
  const nm = normals(pts, closed);
  const L = pts.map((p, i) => [p[0] + (nm[i][0] * widths[i]) / 2, p[1] + (nm[i][1] * widths[i]) / 2]);
  const R = pts.map((p, i) => [p[0] - (nm[i][0] * widths[i]) / 2, p[1] - (nm[i][1] * widths[i]) / 2]);
  const f = (q: number[]) => `${q[0].toFixed(2)} ${q[1].toFixed(2)}`;
  if (closed) return `M${L.map(f).join('L')}ZM${R.reverse().map(f).join('L')}Z`;
  return `M${L.map(f).join('L')}L${R.reverse().map(f).join('L')}Z`;
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
function rng(seed: number) {
  let a = seed || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Figma's Dynamic stroke: the centre line wiggles (frequency, wiggle) and is then smoothed. */
function wiggle(pts: Pt[], closed: boolean, weight: number, d: NonNullable<BNode['strokeDynamic']>, seed: number): Pt[] {
  if (pts.length < 3) return pts;
  const s = arcLengths(pts);
  const total = s[s.length - 1] + (closed ? Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) : 0);
  const period = 140 - 125 * Math.min(1, Math.max(0, d.frequency));
  const amp = Math.min(1, Math.max(0, d.wiggle)) * (Math.max(2, weight) * 0.9 + 4);
  const r = rng(seed);
  const waves = [1, 0.53, 0.29].map((m, k) => {
    const cycles = closed ? Math.max(1, Math.round(total / (period * m))) : total / (period * m);
    return { f: (2 * Math.PI * cycles) / (total || 1), ph: r() * Math.PI * 2, a: [0.62, 0.28, 0.14][k] };
  });
  const nm = normals(pts, closed);
  let out: Pt[] = pts.map((p, i) => {
    const v = waves.reduce((acc, w) => acc + w.a * Math.sin(w.f * s[i] + w.ph), 0);
    return [p[0] + nm[i][0] * v * amp, p[1] + nm[i][1] * v * amp];
  });
  const passes = Math.round(Math.min(1, Math.max(0, d.smoothen)) * 10);
  for (let k = 0; k < passes; k++) {
    const N = out.length;
    out = out.map((p, i) => {
      if (!closed && (i === 0 || i === N - 1)) return p;
      const a = out[(i - 1 + N) % N];
      const b = out[(i + 1) % N];
      return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4];
    });
  }
  return out;
}

const polyD = (pts: Pt[], closed: boolean) => `M${pts.map((p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('L')}${closed ? 'Z' : ''}`;

function hexA(hex: string, a: number): string {
  const h = hex.replace('#', '').padEnd(6, '0');
  return `rgba(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)},${a})`;
}

/** The stroke drawn over the layer (a sibling of the layer, positioned like it, so a clipping frame doesn't cut
 *  an outside stroke). `box` carries the layer's position, transform, opacity and visibility. */
export function StrokeOverlay({ n, box }: { n: BNode; box: CSSProperties }) {
  const st = visibleStroke(n);
  if (!st) return null;
  const color = hexA(st.color, st.opacity);
  const w = n.strokeWeight;
  const sides = sidesOf(n);
  const mode = n.strokeMode ?? 'BASIC';
  const dashes = dashesOf(n);
  const style: CSSProperties = { ...box, pointerEvents: 'none' };
  const svg = (children: ReactNode, defs?: ReactNode) => (
    <div data-stroke-overlay={mode.toLowerCase()} style={style}>
      <svg width={Math.max(1, n.w)} height={Math.max(1, n.h)} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        {defs && <defs>{defs}</defs>}
        {children}
      </svg>
    </div>
  );
  const uidKey = n.id.replace(/[^\w-]/g, '');

  if (mode === 'BASIC' && boxy(n) && (!n.strokeProfile || n.strokeProfile === 'UNIFORM' || dashes)) {
    const k = n.strokeAlign === 'INSIDE' ? 0 : n.strokeAlign === 'CENTER' ? 0.5 : 1;
    const [t, r, b, l] = sides;
    const uniform = t === r && r === b && b === l;
    // individual solid strokes: a bordered box, each side as thick as its own weight
    if (!dashes && !uniform) {
      const rad = radiiOf(n);
      const grow = [Math.max(t, l), Math.max(t, r), Math.max(b, r), Math.max(b, l)].map((v, i) => (rad[i] ? Math.max(0, rad[i] + v * k) : 0));
      return (
        <div data-stroke-overlay="sides" style={style}>
          <div style={{ position: 'absolute', left: -l * k, top: -t * k, right: -r * k, bottom: -b * k, borderStyle: 'solid', borderColor: color, borderWidth: `${t}px ${r}px ${b}px ${l}px`, borderRadius: grow.map((v) => `${v}px`).join(' '), boxSizing: 'border-box' }} />
        </div>
      );
    }
    const attrs = { fill: 'none', stroke: color, strokeDasharray: dashes ? dashes.join(' ') : undefined, strokeLinecap: capCss(n.strokeCap), strokeLinejoin: joinCss(n.strokeJoin), strokeMiterlimit: miterLimitOf(n.strokeMiter) } as const;
    if (uniform) {
      const off = (0.5 - k) * w; // the centre line: inside → half the weight in
      const rr = radiiOf(n).map((v) => (v ? Math.max(0, v - off) : 0)) as [number, number, number, number];
      if (n.type === 'ELLIPSE') return svg(<ellipse cx={n.w / 2} cy={n.h / 2} rx={Math.max(0, n.w / 2 - off)} ry={Math.max(0, n.h / 2 - off)} strokeWidth={w} {...attrs} />);
      return svg(<path d={rrectPath(off, off, n.w - off, n.h - off, rr)} strokeWidth={w} {...attrs} />);
    }
    // dashed with individual weights: each side its own dashed line
    const seg = (key: string, wt: number, x1: number, y1: number, x2: number, y2: number) => (wt > 0 ? <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={wt} {...attrs} /> : null);
    const o = (v: number) => (0.5 - k) * v;
    return svg(
      <>
        {seg('t', t, 0, o(t), n.w, o(t))}
        {seg('r', r, n.w - o(r), 0, n.w - o(r), n.h)}
        {seg('b', b, n.w, n.h - o(b), 0, n.h - o(b))}
        {seg('l', l, o(l), n.h, o(l), 0)}
      </>,
    );
  }

  const step = 2.5;
  const seed = hash(n.id);
  const lines = centreLines(n, w, step, mode === 'BASIC' ? n.strokeAlign : 'CENTER');
  const profile = (t: number) => profileAt(n.strokeProfile, t, n.strokeProfileFlip);
  if (mode === 'DYNAMIC') {
    const d = n.strokeDynamic ?? { frequency: 0.75, wiggle: 0.3, smoothen: 0.5 };
    const varying = n.strokeProfile && n.strokeProfile !== 'UNIFORM';
    return svg(
      lines.map((ln, i) => {
        const pts = wiggle(ln.pts, ln.closed, w, d, seed + i);
        if (!varying) return <path key={i} d={polyD(pts, ln.closed)} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" strokeLinecap={n.strokeCap ? capCss(n.strokeCap) : 'round'} />;
        const s = arcLengths(pts);
        const L = s[s.length - 1] || 1;
        return <path key={i} d={ribbon(pts, s.map((v) => w * profile(v / L)), ln.closed)} fill={color} fillRule="evenodd" />;
      }),
    );
  }
  if (mode === 'BRUSH') {
    const br = brushOf(n.strokeBrush?.id);
    const rev = !!n.strokeBrush?.reverse;
    if (br.family === 'SCATTER') {
      const r = rng(seed);
      const stamps: ReactNode[] = [];
      lines.forEach((ln, li) => {
        const pts = rev ? [...ln.pts].reverse() : ln.pts;
        const nm = normals(pts, ln.closed);
        const s = arcLengths(pts);
        const L = s[s.length - 1] || 1;
        const gap = Math.max(1.5, (br.gap ?? 1.5) * Math.max(1, w));
        let j = 0;
        for (let at = 0; at <= L && stamps.length < 6000; at += gap) {
          while (j < s.length - 1 && s[j + 1] < at) j++;
          const p = pts[j];
          const k = profile(at / L);
          if (k <= 0.01) continue;
          const size = (w / 2) * k * (1 + (br.sizeJitter ?? 0) * (r() * 2 - 1));
          const off = (br.spread ?? 0) * w * (r() * 2 - 1);
          const cx = p[0] + nm[j][0] * off;
          const cy = p[1] + nm[j][1] * off;
          if (br.stamp === 'DASH') {
            const tx = -nm[j][1];
            const ty = nm[j][0];
            stamps.push(<line key={`${li}-${stamps.length}`} x1={cx - tx * size} y1={cy - ty * size} x2={cx + tx * size} y2={cy + ty * size} stroke={color} strokeWidth={Math.max(1, size * 0.5)} strokeLinecap="round" />);
          } else stamps.push(<circle key={`${li}-${stamps.length}`} cx={cx} cy={cy} r={Math.max(0.3, br.stamp === 'SPECK' ? size * 0.35 : size)} fill={color} />);
        }
      });
      return svg(<g data-brush={br.id}>{stamps}</g>);
    }
    const pad = Math.max(8, w * 3);
    const fid = `brush-${uidKey}`;
    const defs = (
      <filter id={fid} filterUnits="userSpaceOnUse" x={-pad} y={-pad} width={n.w + pad * 2} height={Math.max(1, n.h) + pad * 2}>
        <feTurbulence type="fractalNoise" baseFrequency={0.09} numOctaves={2} seed={seed % 1000} result="wob" />
        <feDisplacementMap in="SourceGraphic" in2="wob" scale={(br.rough ?? 0.2) * Math.max(2, w) * 1.2} xChannelSelector="R" yChannelSelector="G" result="rag" />
        {br.grain ? (
          <>
            <feTurbulence type="fractalNoise" baseFrequency={0.7} numOctaves={1} seed={(seed >> 3) % 1000} result="g" />
            <feColorMatrix in="g" type="matrix" values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${-3 * br.grain} ${1 + 1.4 * br.grain}`} result="ga" />
            <feComposite in="rag" in2="ga" operator="in" />
          </>
        ) : null}
      </filter>
    );
    return svg(
      <g filter={`url(#${fid})`} data-brush={br.id}>
        {lines.map((ln, i) => {
          const pts = rev ? [...ln.pts].reverse() : ln.pts;
          const s = arcLengths(pts);
          const L = s[s.length - 1] || 1;
          return <path key={i} d={ribbon(pts, s.map((v) => w * profile(v / L) * (br.width ? br.width(v / L) : 1)), ln.closed)} fill={color} fillRule="evenodd" />;
        })}
      </g>,
      defs,
    );
  }
  // Basic with a width profile
  return svg(
    lines.map((ln, i) => {
      const s = arcLengths(ln.pts);
      const L = s[s.length - 1] || 1;
      return <path key={i} data-profile={n.strokeProfile} d={ribbon(ln.pts, s.map((v) => w * profile(v / L)), ln.closed)} fill={color} fillRule="evenodd" />;
    }),
  );
}
