/**
 * sketch.ts — hand-drawn rendering for any Lucide icon (or raw SVG primitives).
 *
 * Takes an IconNode (the `[tag, attrs][]` format Lucide uses) and returns the same
 * geometry redrawn with a repeatable wobble, pen overshoot at line ends, an optional
 * second lighter pass, and optional doodle accents. Output is plain path data, so it
 * pastes into Figma as editable vectors.
 *
 * Browser only: it measures paths with the SVG DOM. Call it from a client component
 * (see SketchIcon.tsx). Results are memoised, so re-rendering with the same node and
 * options costs nothing.
 *
 * Install the icon data once:  npm i lucide        (data only, tree-shakeable)
 * Then:                        import { Bell } from 'lucide'
 */

export type IconNode = [string, Record<string, string | number>][];

export interface SketchOptions {
  /** wobble amplitude in grid units (24 grid). 0.42 is the tuned default */
  amp?: number;
  /** pen overshoot at open line ends, grid units */
  overshoot?: number;
  /** 1 = single clean line, 2 = adds a lighter, slightly off-register pass */
  passes?: 1 | 2;
  /** change to get a different but still repeatable wobble */
  seed?: number;
  /** extra strokes drawn in the same style (sparkles, motion lines) */
  accents?: IconNode;
}

const DEFAULTS: Required<Omit<SketchOptions, 'accents'>> = { amp: 0.42, overshoot: 0.6, passes: 2, seed: 1 };
const NS = 'http://www.w3.org/2000/svg';

/* ---------- small helpers ---------- */
const r2 = (x: number) => Math.round(x * 100) / 100;
const noise = (s: number, t: number) =>
  Math.sin(t * 1.3 + s) * 0.55 + Math.sin(t * 2.9 + s * 1.7) * 0.3 + Math.sin(t * 0.45 + s * 0.3) * 0.45;

/** Every primitive becomes a path so one sampler handles all of them. */
function toPathD(tag: string, a: Record<string, string | number>): string | null {
  const g = (k: string) => parseFloat(String(a[k] ?? '0'));
  switch (tag) {
    case 'path': return String(a.d ?? '');
    case 'circle': { const cx = g('cx'), cy = g('cy'), r = g('r');
      return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`; }
    case 'ellipse': { const cx = g('cx'), cy = g('cy'), rx = g('rx'), ry = g('ry');
      return `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`; }
    case 'rect': { const x = g('x'), y = g('y'), w = g('width'), h = g('height'), r = Math.min(g('rx'), w / 2, h / 2);
      if (!r) return `M${x} ${y}h${w}v${h}h${-w}z`;
      return `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`; }
    case 'line': return `M${g('x1')} ${g('y1')}L${g('x2')} ${g('y2')}`;
    case 'polyline': case 'polygon': {
      const pts = String(a.points ?? '').trim().split(/[\s,]+/).map(Number);
      if (pts.length < 4) return null;
      let d = `M${pts[0]} ${pts[1]}`;
      for (let i = 2; i < pts.length; i += 2) d += `L${pts[i]} ${pts[i + 1]}`;
      return tag === 'polygon' ? d + 'z' : d;
    }
    default: return null;
  }
}

/** Catmull-Rom through the sampled points → cubic Béziers, so the wobble stays smooth. */
function catmull(pts: number[][]): string {
  if (pts.length < 2) return '';
  let d = `M${r2(pts[0][0])} ${r2(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += `C${r2(p1[0] + (p2[0] - p0[0]) / 6)} ${r2(p1[1] + (p2[1] - p0[1]) / 6)} ${r2(p2[0] - (p3[0] - p1[0]) / 6)} ${r2(p2[1] - (p3[1] - p1[1]) / 6)} ${r2(p2[0])} ${r2(p2[1])}`;
  }
  return d;
}

/* one hidden <svg> used for measuring, created lazily */
let measureSvg: SVGSVGElement | null = null;
function measurer(): SVGSVGElement {
  if (measureSvg) return measureSvg;
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('width', '0'); s.setAttribute('height', '0');
  s.setAttribute('aria-hidden', 'true'); s.style.position = 'absolute'; s.style.overflow = 'hidden';
  document.body.appendChild(s);
  return (measureSvg = s);
}

/** One pass: sample every primitive and wobble it. Returns inner markup (paths/circles). */
function pass(node: IconNode, seed: number, amp: number, ov: number): string {
  const svg = measurer();
  let out = '';
  node.forEach(([tag, attrs], k) => {
    const d = toPathD(tag, attrs);
    if (!d) return;
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d); svg.appendChild(p);
    const L = p.getTotalLength();
    if (L < 0.6) { // Lucide draws dots as `h.01`; render those as a filled dot
      const pt = p.getPointAtLength(0);
      out += `<circle cx="${r2(pt.x)}" cy="${r2(pt.y)}" r=".8" fill="currentColor" stroke="none"/>`;
      p.remove(); return;
    }
    const closed = /z\s*$/i.test(d);
    const n = Math.max(8, Math.round(L / 0.9));
    const extra = closed ? Math.min(2.2, L * 0.09) : 0; // closed shapes overlap their start a little
    const pts: number[][] = [];
    for (let i = 0; i <= n; i++) {
      // only closed shapes wrap past their start; on open paths `% L` would send the last sample back to 0
      const dist = closed ? ((L + extra) * i / n) % L : L * i / n;
      const pt = p.getPointAtLength(dist); const t = i * 0.42;
      pts.push([pt.x + amp * noise(seed * 7 + k * 13, t), pt.y + amp * noise(seed * 11 + k * 17 + 5, t)]);
    }
    if (!closed && ov > 0 && L > 2) { // overshoot both ends along the tangent
      const o = Math.min(ov, L * 0.12);
      const a0 = p.getPointAtLength(0), a1 = p.getPointAtLength(Math.min(0.8, L));
      const b0 = p.getPointAtLength(L), b1 = p.getPointAtLength(Math.max(0, L - 0.8));
      const m0 = Math.hypot(a0.x - a1.x, a0.y - a1.y) || 1, m1 = Math.hypot(b0.x - b1.x, b0.y - b1.y) || 1;
      pts.unshift([pts[0][0] + (a0.x - a1.x) / m0 * o, pts[0][1] + (a0.y - a1.y) / m0 * o]);
      pts.push([pts[pts.length - 1][0] + (b0.x - b1.x) / m1 * o, pts[pts.length - 1][1] + (b0.y - b1.y) / m1 * o]);
    }
    out += `<path d="${catmull(pts)}"/>`;
    p.remove();
  });
  return out;
}

const cache = new Map<string, string>();

/**
 * Inner SVG markup for a hand-drawn version of `node`.
 * Put it inside an <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={w} stroke-linecap="round" stroke-linejoin="round">.
 * `strokeWidth` is only needed to size the second pass relative to the first.
 */
export function sketchNode(node: IconNode, strokeWidth = 1.75, opts: SketchOptions = {}): string {
  if (typeof document === 'undefined') return '';
  const o = { ...DEFAULTS, ...opts };
  const prims: IconNode = opts.accents ? [...node, ...opts.accents] : node;
  const key = JSON.stringify([prims, strokeWidth, o.amp, o.overshoot, o.passes, o.seed]);
  const hit = cache.get(key); if (hit) return hit;
  let out = pass(prims, o.seed, o.amp, o.overshoot);
  if (o.passes > 1) {
    out += `<g stroke-width="${r2(strokeWidth * 0.65)}" opacity=".42" transform="translate(.18 -.16)">${pass(prims, o.seed + 40, o.amp * 1.15, o.overshoot * 0.8)}</g>`;
  }
  cache.set(key, out);
  return out;
}

/** A complete standalone SVG string, colour baked in, for copying to Figma. */
export function sketchSvgString(node: IconNode, { size = 24, strokeWidth = 1.75, color = '#15171C', ...opts }: SketchOptions & { size?: number; strokeWidth?: number; color?: string } = {}): string {
  const inner = sketchNode(node, strokeWidth, opts).replace(/currentColor/g, color);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
}

/* ---------- doodle accents: the sparkles and motion lines ---------- */

/** A four-point sparkle centred at (x, y) with arm length r. */
export const sparkle = (x: number, y: number, r = 1.4): IconNode => [
  ['path', { d: `M${r2(x)} ${r2(y - r)}v${r2(2 * r)}` }],
  ['path', { d: `M${r2(x - r)} ${r2(y)}h${r2(2 * r)}` }],
];
/** Two motion arcs either side of a shape, like a ringing bell. */
export const motionLines = (): IconNode => [
  ['path', { d: 'M2.6 8.8c-.5 1.3-.5 2.7 0 4' }],
  ['path', { d: 'M21.4 8.8c.5 1.3.5 2.7 0 4' }],
];
/** Three dots across the middle, for speech bubbles. */
export const dots = (y = 12): IconNode => [
  ['path', { d: `M8.6 ${y}h.01` }], ['path', { d: `M12 ${y}h.01` }], ['path', { d: `M15.4 ${y}h.01` }],
];

/** Per-icon accents, keyed by Lucide name. Add your own; anything missing gets none. */
export const ACCENTS: Record<string, IconNode> = {
  Search: [...sparkle(19.5, 3.8, 1.6), ['path', { d: 'M3 20.6h.01' }]],
  Bell: motionLines(),
  SlidersHorizontal: sparkle(21.2, 2.9, 1.3),
  Settings: sparkle(21.2, 2.9, 1.3),
  MessageCircle: dots(12),
  LayoutDashboard: sparkle(12, 10, 1.4),
  User: sparkle(19.6, 4.8, 1.4),
  UserPlus: sparkle(21, 18, 1.2),
  ShoppingCart: sparkle(13.2, 2.9, 1.3),
  ShoppingBag: sparkle(20.5, 4, 1.3),
  KeyRound: sparkle(21.2, 14.3, 1.3),
  Rocket: [...sparkle(20, 4, 1.4), ...sparkle(4, 20, 1)],
  Sparkles: [],
  PartyPopper: [],
  Gift: sparkle(21, 3.5, 1.3),
  Mail: sparkle(21, 3.5, 1.2),
  Lock: sparkle(20.5, 4, 1.2),
  Globe: sparkle(21, 3.5, 1.2),
  Moon: [...sparkle(18.5, 5, 1.2), ...sparkle(21, 10, .8)],
  Trash: sparkle(20.5, 4, 1.2),
  House: sparkle(20.5, 4, 1.2),
};
