/**
 * Spacing intelligence: what spacing and sizes this file already uses, grid checks, a fit calculator
 * and the Check (lint) rules. Pure functions over the document — the canvas and panels call in.
 */
import { ancestors, inAutoLayout, isPageId, pageOf } from './doc';
import { fits, isColor, modeCtx, resolveVar, type Variable } from './vars';
import { isFrameish, type BNode, type BoardDoc, type Box } from './types';

export const gridOf = (doc: BoardDoc) => doc.grid ?? { base: 4 as const, snap: true };
export const onGrid = (v: number, base: number) => Math.abs(v / base - Math.round(v / base)) < 1e-6;
export const roundTo = (v: number, base: number) => Math.round(v / base) * base;

/* ---------- what the file already uses ---------- */

export interface Stat {
  v: number;
  count: number;
  where: string[]; // a few layer names, for tooltips
}

function bump(map: Map<number, Stat>, v: number, where: string) {
  const r = Math.round(v * 100) / 100;
  if (r <= 0 || r > 400) return;
  const s = map.get(r) ?? { v: r, count: 0, where: [] };
  s.count++;
  if (s.where.length < 4 && !s.where.includes(where)) s.where.push(where);
  map.set(r, s);
}

/** Gaps, paddings, insets and distances between neighbouring layers, across the whole file. */
const spacingStatsCache = new WeakMap<object, ReturnType<typeof spacingStatsRaw>>();
/** Cached per board version (a pure function of the document): panels and drags share one computation. */
export function spacingStats(doc: BoardDoc) {
  let v = spacingStatsCache.get(doc);
  if (!v) {
    v = spacingStatsRaw(doc);
    spacingStatsCache.set(doc, v);
  }
  return v;
}
function spacingStatsRaw(doc: BoardDoc): Stat[] {
  const map = new Map<number, Stat>();
  for (const n of Object.values(doc.nodes)) {
    if (!n.visible || n.mainRef) continue;
    if (isFrameish(n) && n.layout !== 'NONE') {
      const flow = n.children.filter((c) => doc.nodes[c]?.visible && !doc.nodes[c].absolute).length;
      if (flow > 1 && n.mainAlign !== 'SPACE_BETWEEN') bump(map, n.gap, `${n.name} gap`);
      if (n.layout === 'GRID' && n.rowGap !== undefined) bump(map, n.rowGap, `${n.name} row gap`);
      new Set(n.pad).forEach((p) => bump(map, p, `${n.name} padding`));
      continue;
    }
    // freeform containers: neighbour distances and insets from the container's edges
    if (!(isFrameish(n) || n.type === 'SECTION')) continue;
    const kids = n.children.map((c) => doc.nodes[c]).filter((k) => k?.visible && !k.rotation);
    for (const k of kids) {
      if (k.x > 0 && k.x < n.w / 2) bump(map, k.x, `${k.name} inset`);
      if (k.y > 0 && k.y < n.h / 2) bump(map, k.y, `${k.name} inset`);
      let right = Infinity;
      let below = Infinity;
      for (const o of kids) {
        if (o === k) continue;
        const overlapY = o.y < k.y + k.h && o.y + o.h > k.y;
        const overlapX = o.x < k.x + k.w && o.x + o.w > k.x;
        if (overlapY && o.x >= k.x + k.w) right = Math.min(right, o.x - (k.x + k.w));
        if (overlapX && o.y >= k.y + k.h) below = Math.min(below, o.y - (k.y + k.h));
      }
      if (right < Infinity) bump(map, right, `${k.name} ↔`);
      if (below < Infinity) bump(map, below, `${k.name} ↕`);
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.v - b.v);
}

export interface SizeStat {
  axis: 'w' | 'h';
  v: number;
  count: number;
  names: string[];
}

/** Widths and heights of containers and shapes — "how tall was the other top bar?" */
const sizeStatsCache = new WeakMap<object, ReturnType<typeof sizeStatsRaw>>();
/** Cached per board version (a pure function of the document): panels and drags share one computation. */
export function sizeStats(doc: BoardDoc) {
  let v = sizeStatsCache.get(doc);
  if (!v) {
    v = sizeStatsRaw(doc);
    sizeStatsCache.set(doc, v);
  }
  return v;
}
function sizeStatsRaw(doc: BoardDoc): SizeStat[] {
  const map = new Map<string, SizeStat>();
  for (const n of Object.values(doc.nodes)) {
    if (!n.visible || n.mainRef || n.type === 'TEXT' || n.type === 'GROUP' || n.type === 'SECTION' || n.type === 'LINE' || n.type === 'ARROW') continue;
    if (isPageId(doc, n.parent)) continue; // whole screens are not "sizes" you match against
    for (const axis of ['w', 'h'] as const) {
      const v = Math.round(n[axis] * 100) / 100;
      if (v < 4) continue;
      const key = `${axis}${v}`;
      const s = map.get(key) ?? { axis, v, count: 0, names: [] };
      s.count++;
      if (s.names.length < 3 && !s.names.includes(n.name)) s.names.push(n.name);
      map.set(key, s);
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count);
}

/* ---------- live distances while dragging ---------- */

export interface GapMark {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  v: number;
  good: boolean; // on grid or a spacing already in use
  used: number; // how often this spacing is used in the file
}

/** Distances from a box to its nearest neighbours (and the container's inner edges). */
export function neighbourGaps(box: Box, others: Box[], container: Box | null): { left?: number; right?: number; top?: number; bottom?: number; marks: Omit<GapMark, 'good' | 'used'>[] } {
  const cy = box.y + box.h / 2;
  const cx = box.x + box.w / 2;
  let left: { v: number; at: number } | undefined;
  let right: { v: number; at: number } | undefined;
  let top: { v: number; at: number } | undefined;
  let bottom: { v: number; at: number } | undefined;
  const take = (cur: typeof left, v: number, at: number) => (v >= 0 && (!cur || v < cur.v) ? { v, at } : cur);
  for (const o of others) {
    const overlapY = o.y < box.y + box.h && o.y + o.h > box.y;
    const overlapX = o.x < box.x + box.w && o.x + o.w > box.x;
    if (overlapY) {
      if (o.x + o.w <= box.x + 0.5) left = take(left, box.x - (o.x + o.w), o.x + o.w);
      if (o.x >= box.x + box.w - 0.5) right = take(right, o.x - (box.x + box.w), o.x);
    }
    if (overlapX) {
      if (o.y + o.h <= box.y + 0.5) top = take(top, box.y - (o.y + o.h), o.y + o.h);
      if (o.y >= box.y + box.h - 0.5) bottom = take(bottom, o.y - (box.y + box.h), o.y);
    }
  }
  if (container) {
    left = left ?? take(undefined, box.x - container.x, container.x);
    right = right ?? take(undefined, container.x + container.w - (box.x + box.w), container.x + container.w);
    top = top ?? take(undefined, box.y - container.y, container.y);
    bottom = bottom ?? take(undefined, container.y + container.h - (box.y + box.h), container.y + container.h);
  }
  const marks: Omit<GapMark, 'good' | 'used'>[] = [];
  if (left && left.v > 0.5) marks.push({ x1: left.at, y1: cy, x2: box.x, y2: cy, v: left.v });
  if (right && right.v > 0.5) marks.push({ x1: box.x + box.w, y1: cy, x2: right.at, y2: cy, v: right.v });
  if (top && top.v > 0.5) marks.push({ x1: cx, y1: top.at, x2: cx, y2: box.y, v: top.v });
  if (bottom && bottom.v > 0.5) marks.push({ x1: cx, y1: box.y + box.h, x2: cx, y2: bottom.at, v: bottom.v });
  return { left: left?.v, right: right?.v, top: top?.v, bottom: bottom?.v, marks };
}

/** Nudge a gap onto a spacing that's already in use, else onto the grid. Returns the correction. */
export function spacingSnap(gap: number | undefined, used: number[], base: number, thr: number): { d: number; v: number } | null {
  if (gap === undefined || gap < 0) return null;
  let best: number | null = null;
  for (const v of used) if (Math.abs(v - gap) <= thr && (best === null || Math.abs(v - gap) < Math.abs(best - gap))) best = v;
  if (best === null) {
    const g = roundTo(gap, base);
    if (Math.abs(g - gap) <= thr) best = g;
  }
  return best === null || Math.abs(best - gap) < 1e-6 ? (best === null ? null : { d: 0, v: best }) : { d: best - gap, v: best };
}

/* ---------- fit calculator ---------- */

export interface FitResult {
  inner: number;
  perRow: number; // items of itemW that fit
  leftover: number;
  forN: { n: number; itemW: number; whole: boolean; onGrid: boolean }[];
  fixes: { label: string; gap: number; pad: number; itemW: number }[];
}

/** How many items fit across a container, and gap/padding tweaks that give whole, on-grid widths. */
export function fit(width: number, pad: number, itemW: number, gap: number, base: number, wantN: number): FitResult {
  const inner = width - pad * 2;
  const perRow = Math.max(0, Math.floor((inner + gap) / (itemW + gap)));
  const leftover = inner - (perRow * itemW + Math.max(0, perRow - 1) * gap);
  const forN = [2, 3, 4, 5, 6].map((n) => {
    const w = (inner - (n - 1) * gap) / n;
    return { n, itemW: Math.round(w * 100) / 100, whole: Math.abs(w - Math.round(w)) < 1e-6, onGrid: onGrid(w, base) };
  });
  const fixes: FitResult['fixes'] = [];
  const n = Math.max(1, wantN);
  for (let g = 0; g <= 48; g += base)
    for (let p = 0; p <= 64; p += base) {
      const w = (width - p * 2 - (n - 1) * g) / n;
      if (w <= 0 || !onGrid(w, base)) continue;
      const cost = Math.abs(g - gap) + Math.abs(p - pad);
      fixes.push({ label: `gap ${g}, padding ${p} → ${n} × ${w}`, gap: g, pad: p, itemW: w, ...{ cost } } as FitResult['fixes'][number] & { cost: number });
    }
  fixes.sort((a, b) => (a as unknown as { cost: number }).cost - (b as unknown as { cost: number }).cost);
  return { inner, perRow, leftover, forN, fixes: fixes.slice(0, 3) };
}

/** Standard bars — the heights that are easy to forget. */
export const BARS: { label: string; h: number; at: 'top' | 'bottom'; name: string }[] = [
  { label: 'iOS status bar', h: 54, at: 'top', name: 'Status bar' },
  { label: 'iOS nav bar', h: 44, at: 'top', name: 'Nav bar' },
  { label: 'iOS large title', h: 96, at: 'top', name: 'Large title' },
  { label: 'iOS tab bar', h: 83, at: 'bottom', name: 'Tab bar' },
  { label: 'Android status', h: 24, at: 'top', name: 'Status bar' },
  { label: 'Android top app bar', h: 64, at: 'top', name: 'Top app bar' },
  { label: 'Android nav bar', h: 80, at: 'bottom', name: 'Navigation bar' },
  { label: 'Web header', h: 64, at: 'top', name: 'Header' },
  { label: 'Web header compact', h: 56, at: 'top', name: 'Header' },
];

/* ---------- auto-name ---------- */

const DEFAULT_NAME = /^(Frame|Rectangle|Ellipse|Polygon|Star|Vector|Group|Line|Arrow|Section|Component)( \d+)?$/;
export const isDefaultName = (n: BNode) => DEFAULT_NAME.test(n.name);

function firstText(doc: BoardDoc, id: string): string | null {
  for (const c of doc.nodes[id]?.children ?? []) {
    const k = doc.nodes[c];
    if (!k) continue;
    if (k.type === 'TEXT' && k.text?.trim()) return k.text.trim().split('\n')[0].slice(0, 32);
    const deeper = firstText(doc, c);
    if (deeper) return deeper;
  }
  return null;
}

/** A readable name from what a layer is and what it says: "Button / Buy", "Top bar", "Avatar"… */
export function suggestName(doc: BoardDoc, id: string): string {
  const n = doc.nodes[id];
  const parent = doc.nodes[n.parent];
  const img = n.fills.some((f) => f.visible && f.type === 'IMAGE');
  if (n.type === 'TEXT') return (n.text ?? '').trim().split('\n')[0].slice(0, 40) || 'Text';
  if (n.type === 'ELLIPSE') return img || n.w >= 24 ? (img ? 'Avatar' : n.w <= 12 ? 'Dot' : 'Circle') : 'Dot';
  if (n.type === 'VECTOR' || n.type === 'POLYGON' || n.type === 'STAR') return Math.max(n.w, n.h) <= 32 ? 'Icon' : n.type === 'VECTOR' ? 'Shape' : n.name.replace(/ \d+$/, '');
  if (n.type === 'LINE' || ((n.type === 'RECTANGLE' || n.type === 'FRAME') && !n.children.length && Math.min(n.w, n.h) <= 2)) return 'Divider';
  if (n.type === 'RECTANGLE') {
    if (img) return 'Image';
    if (parent && n.w >= parent.w * 0.95 && n.h >= parent.h * 0.95) return 'Background';
    if (n.w >= 120 && n.h >= 60) return 'Card';
    if (n.w <= 48 && n.h <= 48) return n.radius >= Math.min(n.w, n.h) / 2 ? 'Badge' : 'Swatch';
    return n.name;
  }
  if (isFrameish(n) || n.type === 'GROUP') {
    const text = firstText(doc, id);
    const kids = n.children.map((c) => doc.nodes[c]).filter(Boolean);
    const wide = parent && n.w >= parent.w * 0.9;
    if (wide && parent && n.h <= 120 && n.y <= 4) return 'Top bar';
    if (wide && parent && n.h <= 120 && Math.abs(n.y + n.h - parent.h) <= 4) return 'Bottom bar';
    const filled = n.fills.some((f) => f.visible) || n.strokes.some((f) => f.visible);
    if (text && n.h <= 56 && filled && kids.length <= 3) return `Button / ${text}`;
    if (kids.some((k) => k.fills.some((f) => f.type === 'IMAGE')) && text) return `Card / ${text}`;
    if (!kids.length && !img) {
      // an empty box: what it is depends on where it sits
      if (parent && isFrameish(parent) && parent.layout !== 'NONE') return 'Item';
      return n.fills.some((f) => f.visible) || n.strokes.some((f) => f.visible) ? 'Box' : 'Placeholder';
    }
    if (n.layout === 'H') return text ? `Row / ${text}` : 'Row';
    if (n.layout === 'V') return text ? `Stack / ${text}` : 'Stack';
    if (n.layout === 'GRID') return 'Grid';
    if (text) return `${n.type === 'GROUP' ? 'Group' : 'Frame'} / ${text}`;
  }
  return n.name;
}

/* ---------- Check (lint) ---------- */

export type IssueKind = 'off-system' | 'offgrid-spacing' | 'offgrid-size' | 'near-color' | 'contrast' | 'default-name' | 'dup-name' | 'empty' | 'hidden';

export interface Issue {
  kind: IssueKind;
  id: string; // layer
  msg: string;
  fix?: string; // label of the fix
  patch?: Partial<BNode>;
  remove?: boolean;
  rename?: string;
}

export const ISSUE_TITLE: Record<IssueKind, string> = {
  'off-system': 'Not using the design system',
  'offgrid-spacing': 'Spacing off the 4/8 grid',
  'offgrid-size': 'Edges off the 4/8 grid',
  'near-color': 'Almost the same colour',
  contrast: 'Text contrast too low',
  'default-name': 'Unnamed layers',
  'dup-name': 'Names to tidy',
  empty: 'Empty frames',
  hidden: 'Hidden layers',
};

const hexRgb = (h: string) => {
  const x = h.replace('#', '');
  return [parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4, 6), 16)];
};
const lum = (h: string) => {
  const [r, g, b] = hexRgb(h).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const colorDist = (a: string, b: string) => {
  const [p, q] = [hexRgb(a), hexRgb(b)];
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
};

/** The solid colour sitting behind a layer: the nearest ancestor (or page) with an opaque fill. */
function backdrop(doc: BoardDoc, id: string): string {
  for (const a of ancestors(doc, id)) {
    const f = doc.nodes[a].fills.filter((p) => p.visible && p.type === 'SOLID' && p.opacity > 0.9).slice(-1)[0];
    if (f) return f.color;
  }
  return doc.pages.find((p) => p.id === pageOf(doc, id))?.bg ?? '#FFFFFF';
}

/** The 4/8 system: 4 is the finest step that counts as "on the grid", whichever snap step you chose. */
export const UNIT = 4;

/** Names Board (or a designer) gives by role — safe for Board to correct when they stop fitting. */
const ROLE_NAME = /^(Top bar|Bottom bar|Header|Footer|Nav bar|Status bar|Top app bar|Large title|Tab bar|Navigation bar|Card|Row|Stack|Grid|Image|Divider|Avatar|Icon|Background|Badge|Swatch|Dot|Circle|Shape)( \d+)?$|^(Button|Card|Row|Stack|Frame|Group) \/ /;
export const isRoleName = (n: BNode) => ROLE_NAME.test(n.name);

/** A name no sibling already has: "Card" → "Card 2" → "Card 3". */
export function uniqueAmong(doc: BoardDoc, parent: string, name: string, self?: string): string {
  const sibs = new Set((doc.nodes[parent]?.children ?? doc.pages.find((p) => p.id === parent)?.children ?? []).filter((i) => i !== self).map((i) => doc.nodes[i]?.name));
  if (!sibs.has(name)) return name;
  const base = name.replace(/ \d+$/, '');
  let k = 2;
  while (sibs.has(`${base} ${k}`)) k++;
  return `${base} ${k}`;
}

export function lint(doc: BoardDoc, pageId: string): Issue[] {
  const unit = UNIT;
  const out: Issue[] = [];
  const nodes = Object.values(doc.nodes).filter((n) => pageOf(doc, n.id) === pageId && !n.mainRef);
  const spacing = spacingStats(doc);
  const common = spacing.filter((s) => s.count >= 2 && onGrid(s.v, unit)).map((s) => s.v);
  // an off-grid value goes to the on-grid spacing you already use nearby, else the nearest step of 4
  const fixValue = (v: number) => common.find((c) => Math.abs(c - v) <= 2) ?? roundTo(v, unit);

  for (const n of nodes) {
    // auto layout spacing: only values that aren't on the 4/8 grid (12, 20, 28 are all fine)
    if (isFrameish(n) && n.layout !== 'NONE') {
      const vals: [string, number][] = [];
      if (n.mainAlign !== 'SPACE_BETWEEN') vals.push(['gap', n.gap]);
      n.pad.forEach((p, i) => vals.push([`${['top', 'right', 'bottom', 'left'][i]} padding`, p]));
      const off = vals.filter(([, v]) => !onGrid(v, unit));
      if (off.length) {
        const pad = n.pad.map((q) => (onGrid(q, unit) ? q : fixValue(q))) as BNode['pad'];
        const gap = onGrid(n.gap, unit) ? n.gap : fixValue(n.gap);
        out.push({
          kind: 'offgrid-spacing',
          id: n.id,
          msg: off.map(([k, v]) => `${k} ${v} → ${k === 'gap' ? gap : fixValue(v)}`).join(', '),
          fix: 'Fix',
          patch: { gap, pad },
        });
      }
    }
    // freeform position & size: snap each EDGE to the grid, so equal margins stay equal
    if (!inAutoLayout(doc, n) && n.type !== 'TEXT' && n.type !== 'LINE' && n.type !== 'ARROW' && n.type !== 'GROUP' && !n.rotation && !isPageId(doc, n.parent)) {
      const parent = doc.nodes[n.parent];
      const fixW = n.sizeH === 'FIXED';
      const fixH = n.sizeV === 'FIXED';
      const x1 = roundTo(n.x, unit);
      const y1 = roundTo(n.y, unit);
      const x2 = fixW ? roundTo(n.x + n.w, unit) : x1 + n.w;
      const y2 = fixH ? roundTo(n.y + n.h, unit) : y1 + n.h;
      const changed = Math.abs(x1 - n.x) > 0.01 || Math.abs(y1 - n.y) > 0.01 || Math.abs(x2 - x1 - n.w) > 0.01 || Math.abs(y2 - y1 - n.h) > 0.01;
      if (changed && x2 > x1 && y2 > y1) {
        const r = (v: number) => Math.round(v * 100) / 100;
        const parts: string[] = [];
        if (parent && (Math.abs(x1 - n.x) > 0.01 || Math.abs(x2 - (n.x + n.w)) > 0.01)) parts.push(`left ${r(n.x)} · right ${r(parent.w - n.x - n.w)} → ${r(x1)} · ${r(parent.w - x2)}`);
        if (parent && (Math.abs(y1 - n.y) > 0.01 || Math.abs(y2 - (n.y + n.h)) > 0.01)) parts.push(`top ${r(n.y)} · bottom ${r(parent.h - n.y - n.h)} → ${r(y1)} · ${r(parent.h - y2)}`);
        out.push({
          kind: 'offgrid-size',
          id: n.id,
          msg: parts.join('; ') || `X ${r(n.x)}, Y ${r(n.y)}`,
          fix: 'Snap edges',
          patch: { x: x1, y: y1, ...(fixW ? { w: x2 - x1 } : {}), ...(fixH ? { h: y2 - y1 } : {}) },
        });
      }
    }
    // contrast for text
    if (n.type === 'TEXT' && n.visible) {
      const f = n.fills.filter((p) => p.visible && p.type === 'SOLID').slice(-1)[0];
      if (f) {
        const bg = backdrop(doc, n.id);
        const ratio = contrast(f.color, bg);
        const large = (n.fontSize ?? 16) >= 24 || ((n.fontSize ?? 16) >= 18.66 && (n.fontWeight ?? 400) >= 700);
        const need = large ? 3 : 4.5;
        if (ratio < need) {
          const pick = contrast('#000000', bg) > contrast('#FFFFFF', bg) ? '#111111' : '#FFFFFF';
          out.push({ kind: 'contrast', id: n.id, msg: `${ratio.toFixed(2)}:1 on ${bg} — needs ${need}:1${large ? ' (large text)' : ''}`, fix: `Use ${pick}`, patch: { fills: n.fills.map((p) => (p === f ? { ...p, color: pick, opacity: 1 } : p)) } });
        }
      }
    }
    if (isDefaultName(n) && !isPageId(doc, n.parent)) {
      // every default name is reported — "all clear" must mean every layer really has a name
      const want = suggestName(doc, n.id);
      const name = uniqueAmong(doc, n.parent, want === n.name.replace(/ \d+$/, '') || want === n.name ? n.name : want, n.id);
      out.push({ kind: 'default-name', id: n.id, msg: name !== n.name ? `“${n.name}” → “${name}”` : `“${n.name}” — no good guess; double-click it in Layers to name it`, fix: name !== n.name ? 'Rename' : undefined, rename: name !== n.name ? name : undefined });
    } else if (isRoleName(n) && n.type !== 'TEXT') {
      // a role name that no longer fits: "Top bar" now sitting at the bottom
      const want = suggestName(doc, n.id);
      const stem = n.name.replace(/ \d+$/, '');
      const TOP = /^(Top bar|Header|Nav bar|Status bar|Top app bar|Large title)$/;
      const BOTTOM = /^(Bottom bar|Footer|Tab bar|Navigation bar)$/;
      if ((TOP.test(stem) && want === 'Bottom bar') || (BOTTOM.test(stem) && want === 'Top bar')) {
        out.push({ kind: 'dup-name', id: n.id, msg: `“${n.name}” is at the ${want === 'Top bar' ? 'top' : 'bottom'} → “${uniqueAmong(doc, n.parent, want, n.id)}”`, fix: 'Rename', rename: uniqueAmong(doc, n.parent, want, n.id) });
      }
    }
    if ((n.type === 'FRAME' || n.type === 'GROUP') && !n.children.length && !n.fills.some((f) => f.visible) && !n.strokes.some((f) => f.visible)) out.push({ kind: 'empty', id: n.id, msg: `${n.name} has no content and no fill`, fix: 'Delete', remove: true });
    if (!n.visible) out.push({ kind: 'hidden', id: n.id, msg: `${n.name} is hidden`, fix: 'Delete', remove: true });
  }

  // hard-coded values that are (almost) a variable or a style: link them so the system can change them later
  const sys = doc.system;
  const store = doc.variables;
  if (sys || store) {
    for (const n of nodes) {
      if (!n.visible) continue;
      const ctx = modeCtx(doc, n.id);
      for (const k of ['fills', 'strokes'] as const) {
        if (!store) break;
        n[k].forEach((p, i) => {
          if (p.var || p.type !== 'SOLID' || !p.visible) return;
          let best: { v: Variable; c: { c: string; a: number }; dist: number } | null = null;
          for (const v of store.vars) {
            if (!fits(v, k === 'fills' ? 'fill' : 'stroke', n)) continue;
            const val = resolveVar(store, v.id, ctx);
            if (!isColor(val)) continue;
            const dist = colorDist(p.color, val.c) + Math.abs(p.opacity - val.a) * 100;
            if (!best || dist < best.dist) best = { v, c: val, dist };
          }
          if (!best || best.dist > 14) return;
          const { v, c } = best;
          out.push({
            kind: 'off-system',
            id: n.id,
            msg: `${k === 'fills' ? 'Fill' : 'Stroke'} ${p.color}${best.dist > 0.5 ? ` ≈ ${c.c}` : ''} → ${v.name}`,
            fix: 'Link',
            patch: { [k]: n[k].map((q, j) => (j === i ? { ...q, var: v.id, color: c.c, opacity: c.a } : q)) } as Partial<BNode>,
          });
        });
      }
      if (!sys) continue;
      if (n.type === 'TEXT' && !n.textStyle) {
        const lh = n.lineHeight ?? Math.round((n.fontSize ?? 16) * 1.2);
        const match = sys.text.find((t) => Math.abs(t.fontSize - (n.fontSize ?? 16)) < 0.5 && Math.abs(t.lineHeight - lh) <= 2 && Math.abs(t.fontWeight - (n.fontWeight ?? 400)) <= 100);
        if (match)
          out.push({
            kind: 'off-system',
            id: n.id,
            msg: `${n.fontSize}/${Math.round(lh)} ${n.fontFamily ?? 'Inter'} → ${match.group} / ${match.name}`,
            fix: 'Use style',
            patch: { textStyle: match.id, fontFamily: match.fontFamily, fontSize: match.fontSize, fontWeight: match.fontWeight, lineHeight: match.lineHeight, letterSpacing: match.letterSpacing, textCase: match.textCase ?? 'NONE' },
          });
      }
    }
  }

  // two siblings with the same name (a duplicated "Top bar"): you can't tell them apart in the layers list
  const flagged = new Set(out.filter((i) => i.kind === 'dup-name' || i.kind === 'default-name').map((i) => i.id));
  const byName = new Map<string, string>();
  for (const n of nodes) {
    // instances carry their component's name, like Figma — that's not a clash
    if (!isDefaultName(n) || !/ \d+$/.test(n.name) || n.type === 'INSTANCE' || n.type === 'COMPONENT') continue;
    if (!byName.has(n.name)) {
      byName.set(n.name, n.id);
      continue;
    }
    if (flagged.has(n.id)) continue;
    // renumber it: the next free "Frame N" in the whole file
    const stem = n.name.replace(/ \d+$/, '');
    let k = 1;
    for (const m of Object.values(doc.nodes)) {
      const x = m.name.match(new RegExp(`^${stem} (\\d+)$`));
      if (x) k = Math.max(k, +x[1] + 1);
    }
    out.push({ kind: 'dup-name', id: n.id, msg: `Another layer is also called “${n.name}” → “${stem} ${k}”`, fix: 'Rename', rename: `${stem} ${k}` });
    flagged.add(n.id);
  }
  const seen = new Map<string, string>();
  for (const n of nodes) {
    if (n.type === 'TEXT' || n.type === 'INSTANCE' || isDefaultName(n)) continue;
    const key = `${n.parent}|${n.name}`;
    if (!seen.has(key)) {
      seen.set(key, n.id);
      continue;
    }
    if (flagged.has(n.id)) continue;
    const role = suggestName(doc, n.id);
    const want = uniqueAmong(doc, n.parent, role !== n.name.replace(/ \d+$/, '') && isRoleName({ ...n, name: role }) ? role : n.name, n.id);
    out.push({ kind: 'dup-name', id: n.id, msg: `Same name as another layer in ${doc.nodes[n.parent]?.name ?? 'this page'} → “${want}”`, fix: 'Rename', rename: want });
  }

  // near-duplicate colours: fold rare ones into the common neighbour
  const colors = new Map<string, { c: string; count: number; ids: string[] }>();
  for (const n of nodes)
    for (const f of n.fills)
      if (f.visible && f.type === 'SOLID') {
        const k = f.color.toUpperCase();
        const e = colors.get(k) ?? { c: k, count: 0, ids: [] };
        e.count++;
        e.ids.push(n.id);
        colors.set(k, e);
      }
  const list = [...colors.values()].sort((a, b) => b.count - a.count);
  for (const rare of list)
    for (const main of list) {
      if (main === rare || main.count <= rare.count) continue;
      const dist = colorDist(rare.c, main.c);
      if (dist > 0 && dist < 10) {
        for (const id of rare.ids) {
          const n = doc.nodes[id];
          out.push({ kind: 'near-color', id, msg: `${rare.c} is almost ${main.c} (used ${main.count}×)`, fix: `Use ${main.c}`, patch: { fills: n.fills.map((p) => (p.type === 'SOLID' && p.color.toUpperCase() === rare.c ? { ...p, color: main.c } : p)) } });
        }
        break;
      }
    }
  return out;
}
