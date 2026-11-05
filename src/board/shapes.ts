/** Figma's parametric shapes as SVG paths: rounded polygons and stars, ellipse arcs (pie / donut / ring),
 *  and line end points (caps and arrowheads). One source for the canvas, the exporter and the Figma clipboard. */
import type { BNode } from './types';

type Pt = [number, number];
const f = (v: number) => String(Math.round(v * 1000) / 1000);

/** Polygon / star vertices in the layer's box (first vertex at the top, clockwise). */
export function polyVerts(n: Pick<BNode, 'type' | 'w' | 'h' | 'points' | 'innerRadius'>): Pt[] {
  const cx = n.w / 2;
  const cy = n.h / 2;
  const count = Math.max(3, Math.round(n.points ?? (n.type === 'STAR' ? 5 : 3)));
  const star = n.type === 'STAR';
  const steps = star ? count * 2 : count;
  const out: Pt[] = [];
  for (let i = 0; i < steps; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / steps;
    const k = star && i % 2 === 1 ? (n.innerRadius ?? 0.382) : 1;
    out.push([cx + Math.cos(a) * cx * k, cy + Math.sin(a) * cy * k]);
  }
  return out;
}

/** A closed outline through `pts` with each corner rounded by `r` (an arc tangent to both edges, as Figma's corner radius). */
export function roundedPolyPath(pts: Pt[], r: number): string {
  const n = pts.length;
  if (!r || r <= 0) return `M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L')} Z`;
  let d = '';
  for (let i = 0; i < n; i++) {
    const P = pts[i];
    const A = pts[(i - 1 + n) % n];
    const B = pts[(i + 1) % n];
    const la = Math.hypot(A[0] - P[0], A[1] - P[1]) || 1;
    const lb = Math.hypot(B[0] - P[0], B[1] - P[1]) || 1;
    const u1: Pt = [(A[0] - P[0]) / la, (A[1] - P[1]) / la];
    const u2: Pt = [(B[0] - P[0]) / lb, (B[1] - P[1]) / lb];
    const cos = Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1]));
    const theta = Math.acos(cos);
    const tanHalf = Math.tan(theta / 2) || 1e-6;
    let t = r / tanHalf;
    const tMax = Math.min(la, lb) / 2;
    if (t > tMax) t = tMax;
    const rr = t * tanHalf;
    const s: Pt = [P[0] + u1[0] * t, P[1] + u1[1] * t];
    const e: Pt = [P[0] + u2[0] * t, P[1] + u2[1] * t];
    const cross = (P[0] - A[0]) * (B[1] - P[1]) - (P[1] - A[1]) * (B[0] - P[0]);
    d += `${i ? ' L' : 'M'}${f(s[0])} ${f(s[1])} A${f(rr)} ${f(rr)} 0 0 ${cross > 0 ? 1 : 0} ${f(e[0])} ${f(e[1])}`;
  }
  return d + ' Z';
}

/* ---------- ellipse arcs (Figma's arcData: starting angle, sweep, inner radius) ---------- */

export interface Arc {
  /** degrees, clockwise from 3 o'clock */
  start: number;
  /** fraction of the full turn, -1 … 1 (negative runs anticlockwise) */
  sweep: number;
  /** inner radius as a fraction of the outer, 0 … 1 (0 = pie) */
  inner: number;
}
export const arcOf = (n: BNode): Arc => ({ start: n.arc?.start ?? 0, sweep: n.arc?.sweep ?? 1, inner: n.arc?.inner ?? 0 });
export const isFullEllipse = (n: BNode) => {
  const a = arcOf(n);
  return Math.abs(a.sweep) >= 1 && a.inner <= 0;
};
export const isPartialArc = (n: BNode) => n.type === 'ELLIPSE' && Math.abs(arcOf(n).sweep) < 1;

/** A point on the ellipse at angle `deg` (clockwise from 3 o'clock), scaled by k (1 = the rim). */
export function ellipsePt(w: number, h: number, deg: number, k = 1): Pt {
  const a = (deg * Math.PI) / 180;
  return [w / 2 + Math.cos(a) * (w / 2) * k, h / 2 + Math.sin(a) * (h / 2) * k];
}

/** Round only the marked corners of a densely sampled outline: cut back `r` along both sides and join with a curve. */
function roundMarked(pts: Pt[], corner: boolean[], r: number): string {
  const n = pts.length;
  const walk = (i: number, dir: 1 | -1, dist: number): Pt => {
    let cur = pts[i];
    let left = dist;
    for (let k = 1; k < n; k++) {
      const nx = pts[(i + dir * k + n) % n];
      const seg = Math.hypot(nx[0] - cur[0], nx[1] - cur[1]);
      if (seg >= left) return [cur[0] + ((nx[0] - cur[0]) * left) / (seg || 1), cur[1] + ((nx[1] - cur[1]) * left) / (seg || 1)];
      left -= seg;
      cur = nx;
      if (corner[(i + dir * k + n) % n]) return cur;
    }
    return cur;
  };
  // how far a corner may cut: half the way to the next corner on each side
  const span = (i: number, dir: 1 | -1) => {
    let len = 0;
    for (let k = 1; k < n; k++) {
      const a = pts[(i + dir * (k - 1) + n) % n];
      const b = pts[(i + dir * k + n) % n];
      len += Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (corner[(i + dir * k + n) % n]) break;
    }
    return len / 2;
  };
  let d = '';
  let started = false;
  const add = (p: Pt) => {
    d += `${started ? ' L' : 'M'}${f(p[0])} ${f(p[1])}`;
    started = true;
  };
  for (let i = 0; i < n; i++) {
    if (!corner[i] || r <= 0) {
      add(pts[i]);
      continue;
    }
    const t = Math.min(r, span(i, -1), span(i, 1));
    const a = walk(i, -1, t);
    const b = walk(i, 1, t);
    add(a);
    d += ` Q${f(pts[i][0])} ${f(pts[i][1])} ${f(b[0])} ${f(b[1])}`;
  }
  return d + ' Z';
}

/** The ellipse's outline as a path when it is an arc or a ring; null for a plain ellipse. */
export function arcPath(n: BNode): string | null {
  if (n.type !== 'ELLIPSE') return null;
  const { start, sweep, inner } = arcOf(n);
  const w = Math.max(n.w, 0.01);
  const h = Math.max(n.h, 0.01);
  const full = Math.abs(sweep) >= 1;
  if (full && inner <= 0) return null;
  const rx = w / 2;
  const ry = h / 2;
  if (full) {
    // a ring: outer and inner ellipses, the hole cut with evenodd
    const ix = rx * inner;
    const iy = ry * inner;
    return `M${f(w)} ${f(ry)} A${f(rx)} ${f(ry)} 0 1 1 0 ${f(ry)} A${f(rx)} ${f(ry)} 0 1 1 ${f(w)} ${f(ry)} Z M${f(rx + ix)} ${f(ry)} A${f(ix)} ${f(iy)} 0 1 0 ${f(rx - ix)} ${f(ry)} A${f(ix)} ${f(iy)} 0 1 0 ${f(rx + ix)} ${f(ry)} Z`;
  }
  const deg = sweep * 360;
  const steps = Math.max(8, Math.ceil(Math.abs(deg) / 4));
  const outer: Pt[] = [];
  for (let i = 0; i <= steps; i++) outer.push(ellipsePt(w, h, start + (deg * i) / steps));
  const pts: Pt[] = [...outer];
  const corner: boolean[] = outer.map((_, i) => i === 0 || i === steps);
  if (inner > 0) {
    for (let i = steps; i >= 0; i--) {
      pts.push(ellipsePt(w, h, start + (deg * i) / steps, inner));
      corner.push(i === 0 || i === steps);
    }
  } else {
    pts.push([w / 2, h / 2]);
    corner.push(true);
  }
  return roundMarked(pts, corner, n.radius || 0);
}

/** The outline Figma draws for a polygon, star or arc (null when the layer isn't one of them). */
export function shapePath(n: BNode): string | null {
  if (n.type === 'POLYGON' || n.type === 'STAR') return roundedPolyPath(polyVerts(n), n.radius || 0);
  if (n.type === 'ELLIPSE') return arcPath(n);
  return null;
}

/* ---------- line end points (Figma's stroke caps) ---------- */

export type Cap = 'NONE' | 'ROUND' | 'SQUARE' | 'ARROW_LINES' | 'ARROW_EQUILATERAL' | 'TRIANGLE_FILLED' | 'CIRCLE_FILLED' | 'DIAMOND_FILLED';
export const CAPS: { value: Cap; label: string }[] = [
  { value: 'NONE', label: 'None' },
  { value: 'ROUND', label: 'Round' },
  { value: 'SQUARE', label: 'Square' },
  { value: 'ARROW_LINES', label: 'Line arrow' },
  { value: 'ARROW_EQUILATERAL', label: 'Triangle arrow' },
  { value: 'TRIANGLE_FILLED', label: 'Reversed triangle' },
  { value: 'CIRCLE_FILLED', label: 'Circle arrow' },
  { value: 'DIAMOND_FILLED', label: 'Diamond arrow' },
];
/** A line's caps: the Arrow tool's line ends in a line arrow unless set otherwise. */
export function capsOf(n: BNode): [Cap, Cap] {
  return [(n.startCap as Cap) ?? 'NONE', (n.endCap as Cap) ?? (n.type === 'ARROW' ? 'ARROW_LINES' : 'NONE')];
}

/** A line from (0,0) to (len,0) with its caps: `body` and `open` are stroked, `solid` is filled in the stroke colour. */
export function lineParts(len: number, sw: number, caps: [Cap, Cap]): { body: string; open: string; solid: string } {
  const w = Math.max(sw, 0.01);
  const L = Math.max(6, w * 3 + 4); // arrowhead length grows with the stroke
  let x0 = 0;
  let x1 = len;
  let open = '';
  let solid = '';
  // end 0 points left (towards -x), end 1 points right
  caps.forEach((cap, end) => {
    const x = end ? len : 0;
    const dir = end ? 1 : -1; // outward
    const hw = w / 2;
    if (cap === 'ROUND') solid += `M${f(x)} ${f(-hw)} A${f(hw)} ${f(hw)} 0 0 ${end ? 1 : 0} ${f(x)} ${f(hw)} Z `;
    else if (cap === 'SQUARE') solid += `M${f(x)} ${f(-hw)} L${f(x + dir * hw)} ${f(-hw)} L${f(x + dir * hw)} ${f(hw)} L${f(x)} ${f(hw)} Z `;
    else if (cap === 'ARROW_LINES') {
      const s = L * 0.9;
      open += `M${f(x - dir * s)} ${f(-s)} L${f(x)} 0 L${f(x - dir * s)} ${f(s)} `;
    } else if (cap === 'ARROW_EQUILATERAL') {
      const half = L * 0.6;
      solid += `M${f(x)} 0 L${f(x - dir * L)} ${f(-half)} L${f(x - dir * L)} ${f(half)} Z `;
      if (end) x1 = len - L * 0.5;
      else x0 = L * 0.5;
    } else if (cap === 'TRIANGLE_FILLED') {
      const half = L * 0.6;
      solid += `M${f(x - dir * L)} 0 L${f(x)} ${f(-half)} L${f(x)} ${f(half)} Z `;
    } else if (cap === 'CIRCLE_FILLED') {
      const r = L * 0.5;
      solid += `M${f(x - r)} 0 A${f(r)} ${f(r)} 0 1 0 ${f(x + r)} 0 A${f(r)} ${f(r)} 0 1 0 ${f(x - r)} 0 Z `;
    } else if (cap === 'DIAMOND_FILLED') {
      const r = L * 0.6;
      solid += `M${f(x - r)} 0 L${f(x)} ${f(-r)} L${f(x + r)} 0 L${f(x)} ${f(r)} Z `;
    }
  });
  return { body: `M${f(x0)} 0 L${f(x1)} 0`, open: open.trim(), solid: solid.trim() };
}

/** A standalone SVG for a line with its caps, turned to the line's angle (export and the Figma clipboard).
 *  `x`, `y` are where the SVG box sits relative to the line's own (unrotated) x / y. */
export function lineSvg(n: BNode, color: string, opacity: number): { svg: string; x: number; y: number; w: number; h: number } {
  const sw = n.strokeWeight || 1;
  const parts = lineParts(Math.max(n.w, 0), sw, capsOf(n));
  const pad = Math.ceil(Math.max(sw, 2) * 3 + 6);
  const a = ((n.rotation || 0) * Math.PI) / 180;
  const half = n.w / 2;
  // ends around the line's centre (n.x + w/2, n.y)
  const ex = Math.cos(a) * half;
  const ey = Math.sin(a) * half;
  const W = Math.abs(ex) * 2 + pad * 2;
  const H = Math.abs(ey) * 2 + pad * 2;
  const tr = `translate(${f(W / 2)} ${f(H / 2)}) rotate(${f(n.rotation || 0)}) translate(${f(-half)} 0)`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${f(W)}" height="${f(H)}" viewBox="0 0 ${f(W)} ${f(H)}"><g transform="${tr}">` +
    `<path d="${parts.body}" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${sw}"/>` +
    (parts.open ? `<path d="${parts.open}" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>` : '') +
    (parts.solid ? `<path d="${parts.solid}" fill="${color}" fill-opacity="${opacity}"/>` : '') +
    `</g></svg>`;
  return { svg, x: half - W / 2, y: -H / 2, w: W, h: H };
}
