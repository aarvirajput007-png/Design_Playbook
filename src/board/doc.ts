import { measureText, textBaseline } from './measure';
import { applySystem, unbindFor } from './system';
import { applyVariables, applyVarProps, unbindVars } from './vars';
import { isContainer, isFrameish, type BNode, type BoardDoc, type BPage, type Box, type ComponentProp, type Constraint, type GridTrack, type NodeType, type PAction, type Paint, type PropValue } from './types';

/* ---------- ids & defaults ---------- */

let seq = 0;
export const uid = () => `${Date.now().toString(36)}${(seq++ % 1296).toString(36).padStart(2, '0')}${Math.random().toString(36).slice(2, 6)}`;

export const solid = (color: string, opacity = 1): Paint => ({ id: uid(), type: 'SOLID', color, opacity, visible: true });

const NAMES: Partial<Record<NodeType, string>> = {
  FRAME: 'Frame',
  SECTION: 'Section',
  GROUP: 'Group',
  COMPONENT: 'Component',
  COMPONENT_SET: 'Component set',
  RECTANGLE: 'Rectangle',
  ELLIPSE: 'Ellipse',
  POLYGON: 'Polygon',
  STAR: 'Star',
  LINE: 'Line',
  ARROW: 'Arrow',
  VECTOR: 'Vector',
  TEXT: 'Text',
  IMAGE: 'Image',
  SLICE: 'Slice',
};

/** Figma numbers new layers per kind: Frame 1, Frame 2, Rectangle 1… */
export function nextName(doc: BoardDoc, base: string): string {
  const re = new RegExp(`^${base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} (\\d+)$`);
  let max = 0;
  for (const n of Object.values(doc.nodes)) {
    const m = n.name.match(re);
    if (m) max = Math.max(max, +m[1]);
  }
  return `${base} ${max + 1}`;
}

export const baseName = (type: NodeType) => NAMES[type] ?? type;

export function makeNode(type: NodeType, parent: string, box: Partial<Box> = {}, extra: Partial<BNode> = {}): BNode {
  const shape = ['RECTANGLE', 'ELLIPSE', 'POLYGON', 'STAR', 'VECTOR'].includes(type);
  const frameish = ['FRAME', 'COMPONENT', 'COMPONENT_SET', 'INSTANCE'].includes(type);
  const line = type === 'LINE' || type === 'ARROW';
  const n: BNode = {
    id: uid(),
    type,
    name: NAMES[type] ?? type,
    parent,
    children: [],
    x: Math.round(box.x ?? 0),
    y: Math.round(box.y ?? 0),
    w: Math.max(box.w ?? 100, line ? 0 : 0.01),
    h: Math.max(box.h ?? 100, 0),
    rotation: 0,
    visible: true,
    locked: false,
    opacity: 1,
    fills: frameish ? [solid('#FFFFFF')] : type === 'SECTION' ? [solid('#FFFFFF')] : shape ? [solid('#D9D9D9')] : type === 'TEXT' ? [solid('#000000')] : [],
    strokes: line ? [solid('#000000')] : type === 'VECTOR' ? [solid('#000000')] : [],
    strokeWeight: 1,
    strokeAlign: line || type === 'VECTOR' ? 'CENTER' : 'INSIDE',
    radius: type === 'SECTION' ? 0 : 0,
    effects: [],
    clip: frameish, // a component set clips too: resized smaller, it crops its variants (Figma)
    layout: 'NONE',
    gap: 10,
    pad: [0, 0, 0, 0],
    mainAlign: 'MIN',
    crossAlign: 'MIN',
    sizeH: 'FIXED',
    sizeV: 'FIXED',
    ...extra,
  };
  if (type === 'TEXT') {
    Object.assign(n, {
      text: extra.text ?? '',
      fontFamily: 'Inter',
      fontSize: 16,
      fontWeight: 400,
      lineHeight: null,
      letterSpacing: 0,
      textAlign: 'LEFT',
      textAlignV: 'TOP',
      sizeH: 'HUG',
      sizeV: 'HUG',
      ...extra,
    });
  }
  if (type === 'POLYGON') n.points = extra.points ?? 3;
  if (type === 'STAR') {
    n.points = extra.points ?? 5;
    n.innerRadius = extra.innerRadius ?? 0.382;
  }
  if (type === 'SECTION') {
    // Figma's section: white, 2px corners, a 1px black stroke at 10% inside
    n.radius = extra.radius ?? 2;
    n.strokes = extra.strokes ?? [{ ...solid('#000000'), opacity: 0.1 }];
    n.strokeAlign = extra.strokeAlign ?? 'INSIDE';
  }
  if (type === 'SLICE') {
    // an export region: draws nothing
    n.fills = extra.fills ?? [];
    n.strokes = [];
  }
  if (type === 'COMPONENT_SET') {
    n.fills = [];
    n.strokes = [{ ...solid('#9747FF'), id: uid() }];
    n.strokeAlign = 'INSIDE';
    n.radius = 5;
  }
  return n;
}

/* ---------- draft: copy-on-write editing ---------- */

const same = (a: unknown, b: unknown) => a === b || (typeof a === 'object' && typeof b === 'object' && a !== null && b !== null && JSON.stringify(a) === JSON.stringify(b));
function sameRecord(a: object, b: object) {
  const ra = a as Record<string, unknown>;
  const rb = b as Record<string, unknown>;
  for (const k in ra) if (!same(ra[k], rb[k])) return false;
  for (const k in rb) if (!(k in ra) && rb[k] !== undefined) return false;
  return true;
}

export class Draft {
  doc: BoardDoc;
  private touched = new Set<string>();
  private base: BoardDoc;
  constructor(base: BoardDoc) {
    this.base = base;
    this.doc = { ...base, nodes: { ...base.nodes }, pages: base.pages.map((p) => ({ ...p, children: [...p.children] })) };
  }
  /** Every layer this edit copied so far (added, mutated or removed). */
  touchedIds(): string[] {
    return [...this.touched];
  }
  /** Touched layers that are new or whose box changed — the ones a parent must fit around. */
  movedIds(): string[] {
    return [...this.touched].filter((id) => {
      const now = this.doc.nodes[id];
      const was = this.base.nodes[id];
      return !!now && (!was || now.x !== was.x || now.y !== was.y || now.w !== was.w || now.h !== was.h || now.parent !== was.parent);
    });
  }
  /** The top-level layers whose layout this edit can affect. A layer that only moved (x/y) inside a page
   *  or a frame without auto layout affects nothing: moving a frame never re-lays out its children. */
  layoutRoots(): string[] {
    const roots = new Set<string>();
    for (const id of this.touched) {
      const now = this.doc.nodes[id];
      const was = this.base.nodes[id];
      if (!now) continue;
      if (was) {
        const parent = this.doc.nodes[now.parent];
        const free = !parent || parent.layout === 'NONE';
        if (free) {
          let onlyMoved = true;
          for (const k in now) if (k !== 'x' && k !== 'y' && !same((now as unknown as Record<string, unknown>)[k], (was as unknown as Record<string, unknown>)[k])) (onlyMoved = false);
          if (onlyMoved) continue;
        }
      }
      let top = id;
      for (let p = now.parent; this.doc.nodes[p]; p = this.doc.nodes[p].parent) top = p;
      roots.add(top);
    }
    return [...roots];
  }
  /** Layers and pages that were copied but ended up as they were get their original object back,
   *  so a save sends only real changes and React re-renders only what changed. */
  settle() {
    for (const id of this.touched) {
      const was = this.base.nodes[id];
      const now = this.doc.nodes[id];
      if (was && now && now !== was && sameRecord(was, now)) this.doc.nodes[id] = was;
    }
    this.doc.pages = this.doc.pages.map((p) => {
      const b = this.base.pages.find((x) => x.id === p.id);
      return b && sameRecord(b, p) ? b : p;
    });
    if (this.doc.pages.every((p, i) => p === this.base.pages[i]) && this.doc.pages.length === this.base.pages.length) this.doc.pages = this.base.pages;
  }
  get(id: string): BNode | undefined {
    return this.doc.nodes[id];
  }
  mut(id: string): BNode {
    if (!this.touched.has(id)) {
      const cur = this.doc.nodes[id];
      if (!cur) throw new Error(`No node ${id}`);
      this.doc.nodes[id] = { ...cur, children: [...cur.children] };
      this.touched.add(id);
    }
    return this.doc.nodes[id];
  }
  page(id: string): BPage | undefined {
    return this.doc.pages.find((p) => p.id === id);
  }
  /** children array of a node or page, mutable */
  kids(parent: string): string[] {
    const pg = this.page(parent);
    if (pg) return pg.children;
    return this.mut(parent).children;
  }
  add(n: BNode, index?: number) {
    this.doc.nodes[n.id] = n;
    this.touched.add(n.id);
    const k = this.kids(n.parent);
    if (index === undefined || index < 0 || index > k.length) k.push(n.id);
    else k.splice(index, 0, n.id);
  }
  remove(id: string) {
    const n = this.get(id);
    if (!n) return;
    const k = this.kids(n.parent);
    const i = k.indexOf(id);
    if (i >= 0) k.splice(i, 1);
    const drop = (x: string) => {
      const c = this.doc.nodes[x];
      if (!c) return;
      c.children.forEach(drop);
      delete this.doc.nodes[x];
    };
    drop(id);
  }
}

/* ---------- tree helpers ---------- */

export const isPageId = (doc: BoardDoc, id: string) => doc.pages.some((p) => p.id === id);

export function pageOf(doc: BoardDoc, id: string): string {
  let cur = id;
  for (let i = 0; i < 200; i++) {
    if (isPageId(doc, cur)) return cur;
    const n = doc.nodes[cur];
    if (!n) return doc.pages[0].id;
    cur = n.parent;
  }
  return doc.pages[0].id;
}

export function ancestors(doc: BoardDoc, id: string): string[] {
  const out: string[] = [];
  let cur = doc.nodes[id]?.parent;
  while (cur && doc.nodes[cur]) {
    out.push(cur);
    cur = doc.nodes[cur].parent;
  }
  return out;
}

export function isAncestor(doc: BoardDoc, anc: string, id: string) {
  return ancestors(doc, id).includes(anc);
}

export function childrenOf(doc: BoardDoc, parent: string): string[] {
  return doc.nodes[parent]?.children ?? doc.pages.find((p) => p.id === parent)?.children ?? [];
}

export function descendants(doc: BoardDoc, id: string): string[] {
  const out: string[] = [];
  const walk = (x: string) => {
    for (const c of doc.nodes[x]?.children ?? []) {
      out.push(c);
      walk(c);
    }
  };
  walk(id);
  return out;
}

/** Absolute (page) position of a node's top-left, ignoring ancestor rotation. */
export function absPos(doc: BoardDoc, id: string): { x: number; y: number } {
  let x = 0;
  let y = 0;
  let cur: BNode | undefined = doc.nodes[id];
  while (cur) {
    x += cur.x;
    y += cur.y;
    cur = doc.nodes[cur.parent];
  }
  return { x, y };
}

export function absBox(doc: BoardDoc, id: string): Box {
  const n = doc.nodes[id];
  const p = absPos(doc, id);
  if (!n) return { x: 0, y: 0, w: 0, h: 0 };
  if (!n.rotation) return { x: p.x, y: p.y, w: n.w, h: n.h };
  // axis-aligned bounds of the rotated box
  const cx = p.x + n.w / 2;
  const cy = p.y + n.h / 2;
  const a = (n.rotation * Math.PI) / 180;
  const c = Math.abs(Math.cos(a));
  const s = Math.abs(Math.sin(a));
  const w = n.w * c + n.h * s;
  const h = n.w * s + n.h * c;
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

export function unionBox(boxes: Box[]): Box {
  if (!boxes.length) return { x: 0, y: 0, w: 0, h: 0 };
  const x1 = Math.min(...boxes.map((b) => b.x));
  const y1 = Math.min(...boxes.map((b) => b.y));
  const x2 = Math.max(...boxes.map((b) => b.x + b.w));
  const y2 = Math.max(...boxes.map((b) => b.y + b.h));
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}

export const inAutoLayout = (doc: BoardDoc, n: BNode) => {
  const p = doc.nodes[n.parent];
  return !!p && isFrameish(p) && p.layout !== 'NONE' && !n.absolute;
};

/** Sort ids by their z-order (document order). */
export function docOrder(doc: BoardDoc, ids: string[]): string[] {
  const order = new Map<string, number>();
  let i = 0;
  const walk = (list: string[]) => {
    for (const c of list) {
      order.set(c, i++);
      walk(doc.nodes[c]?.children ?? []);
    }
  };
  doc.pages.forEach((p) => walk(p.children));
  return [...ids].sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0));
}

/** Drop ids whose ancestor is also in the list. */
export function topmost(doc: BoardDoc, ids: string[]): string[] {
  const set = new Set(ids);
  return ids.filter((id) => !ancestors(doc, id).some((a) => set.has(a)));
}

export function insideInstance(doc: BoardDoc, id: string) {
  return ancestors(doc, id).some((a) => doc.nodes[a]?.type === 'INSTANCE');
}

/* ---------- layout engine ---------- */

/** A layer's own size along one axis, ignoring any Fill: text at its natural width (or its height at
 *  its current width), an auto-layout frame hugging its children, anything else as it is. */
function naturalSize(d: Draft, c: BNode, horizontal: boolean): number {
  // a truncating text is always one line tall, however long it gets
  if (c.type === 'TEXT') return horizontal ? clampW(c, measureText(c, null).w) : clampH(c, measureText(c, c.sizeH === 'HUG' || c.truncate ? null : c.w).h);
  if (!isFrameish(c) || c.layout === 'NONE' || c.layout === 'GRID') return horizontal ? c.w : c.h;
  const fixed = horizontal ? c.sizeH === 'FIXED' : c.sizeV === 'FIXED';
  if (fixed) return horizontal ? c.w : c.h;
  const [pt, pr, pb, pl] = c.pad;
  const kids = c.children.map((k) => d.get(k)!).filter((k) => k && k.visible && !k.absolute);
  const sizes = kids.map((k) => naturalSize(d, k, horizontal) + marginAlong(k, horizontal));
  const along = (c.layout === 'H') === horizontal;
  const pad = horizontal ? pl + pr : pt + pb;
  const raw = along ? sizes.reduce((s, v) => s + v, 0) + (c.mainAlign === 'SPACE_BETWEEN' ? 0 : c.gap * Math.max(0, kids.length - 1)) + pad : Math.max(0, ...sizes) + pad;
  return horizontal ? clampW(c, raw) : clampH(c, raw);
}

/** CSS margins a child keeps around itself: the two along an axis, and the leading one. */
const marginAlong = (c: BNode, horizontal: boolean) => (c.margin ? (horizontal ? c.margin[3] + c.margin[1] : c.margin[0] + c.margin[2]) : 0);
const marginLead = (c: BNode, horizontal: boolean) => (c.margin ? (horizontal ? c.margin[3] : c.margin[0]) : 0);

/** fixW / fixH: lay out at the size already set on that axis (a hugging frame its parent just shrank), instead of hugging. */
/** An auto-layout frame's padding as the layout sees it: with Inside stroke "Included", its visible stroke takes room too
 *  (all of an inside stroke, half of a centred one). */
export function padOf(f: BNode): [number, number, number, number] {
  if (!f.strokesIncluded || !f.strokes.some((p) => p.visible) || f.strokeAlign === 'OUTSIDE') return f.pad;
  const s = f.strokeAlign === 'CENTER' ? f.strokeWeight / 2 : f.strokeWeight;
  return f.pad.map((p) => p + s) as [number, number, number, number];
}

function layoutNode(d: Draft, id: string, opts: { fixW?: boolean; fixH?: boolean } = {}) {
  const n = d.get(id);
  if (!n) return;
  for (const c of n.children) {
    const cn = d.get(c);
    if (cn && (isContainer(cn) || cn.type === 'TEXT')) layoutNode(d, c);
  }
  if (n.type === 'TEXT') return sizeText(d, id);
  if (n.type === 'GROUP') return fitGroup(d, id);
  if (!isFrameish(n) || n.layout === 'NONE') return;
  {
    // Figma never lets an auto-layout frame be smaller than its padding
    const [a, b, c, e] = n.pad;
    if (n.w < b + e || n.h < a + c) {
      const m = d.mut(id);
      m.w = Math.max(m.w, b + e);
      m.h = Math.max(m.h, a + c);
    }
  }
  if (n.layout === 'GRID') return layoutGrid(d, id);
  if (n.wrap && ((n.layout === 'H' && n.sizeH !== 'HUG') || (n.layout === 'V' && n.sizeV !== 'HUG'))) return layoutWrap(d, id);

  const f = d.mut(id);
  const hz = f.layout === 'H';
  const [pt, pr, pb, pl] = padOf(f);
  const flow = f.children.map((c) => d.get(c)!).filter((c) => c && c.visible && !c.absolute);
  const mainOf = (c: BNode) => (hz ? c.w : c.h);
  const crossOf = (c: BNode) => (hz ? c.h : c.w);
  const mainSizing = (c: BNode) => (hz ? c.sizeH : c.sizeV);
  const crossSizing = (c: BNode) => (hz ? c.sizeV : c.sizeH);
  const padMain = hz ? pl + pr : pt + pb;
  const padCross = hz ? pt + pb : pl + pr;
  const hugMain = !(hz ? opts.fixW : opts.fixH) && (hz ? f.sizeH : f.sizeV) === 'HUG';
  const hugCross = !(hz ? opts.fixH : opts.fixW) && (hz ? f.sizeV : f.sizeH) === 'HUG';
  const gaps = f.mainAlign === 'SPACE_BETWEEN' ? 0 : f.gap * Math.max(0, flow.length - 1);

  // Figma: a Fill child along an axis its parent hugs counts with its own natural size there
  const own = (c: BNode, horizontal: boolean) => ((horizontal ? c.sizeH : c.sizeV) === 'FILL' ? naturalSize(d, c, horizontal) : horizontal ? c.w : c.h);
  const setMain = (c: BNode, v: number) => {
    const m = d.mut(c.id);
    if (hz) m.w = v;
    else m.h = v;
    if (isContainer(m) || m.type === 'TEXT') layoutNode(d, c.id);
  };
  const clampMain = (c: BNode, v: number) => (hz ? clampW(c, v) : clampH(c, v));
  // main axis
  if (hugMain) {
    const total = flow.reduce((s, c) => s + own(c, hz) + marginAlong(c, hz), 0) + gaps + padMain;
    const v = Math.max(hz ? clampW(f, total) : clampH(f, total), 0.01);
    if (hz) {
      // a hugging frame anchored at its centre / right keeps that edge when its width changes (CSS left:50% / right:)
      if (f.anchorX === 'CENTER') f.x += (n.w - v) / 2;
      else if (f.anchorX === 'MAX') f.x += n.w - v;
      f.w = v;
    } else f.h = v;
    // Figma: a Fill child of a hugging parent is exactly its natural size (there is no space left to fill)
    for (const c of flow) if (mainSizing(c) === 'FILL' && Math.abs(mainOf(c) - own(c, hz)) > 0.01) setMain(c, own(c, hz));
  } else {
    const innerMainAll = (hz ? f.w : f.h) - padMain;
    // a percentage child takes its fraction of the parent, like CSS width: 40%
    for (const c of flow) {
      const p = hz ? c.pct?.w : c.pct?.h;
      if (mainSizing(c) === 'FILL' && p != null) setMain(c, clampMain(c, Math.max(1, innerMainAll * p)));
    }
    const fills = flow.filter((c) => mainSizing(c) === 'FILL' && (hz ? c.pct?.w : c.pct?.h) == null);
    if (fills.length) {
      // Fill children share the space left; one that hits its min or max keeps that and the rest re-share
      const fixed = flow.filter((c) => !fills.includes(c)).reduce((s, c) => s + mainOf(c), 0) + flow.reduce((s, c) => s + marginAlong(c, hz), 0);
      let free = (hz ? f.w : f.h) - padMain - fixed - (f.mainAlign === 'SPACE_BETWEEN' ? 0 : f.gap * Math.max(0, flow.length - 1));
      let open = [...fills];
      const got = new Map<string, number>();
      for (let round = 0; round < 3 && open.length; round++) {
        // (no room left: a Fill child collapses to nothing, as a CSS flex: 1 spacer does)
        const each = Math.max(0.01, free / open.length);
        const stuck = open.filter((c) => clampMain(c, each) !== each);
        if (!stuck.length) {
          open.forEach((c) => got.set(c.id, each));
          break;
        }
        for (const c of stuck) {
          const v = clampMain(c, each);
          got.set(c.id, v);
          free -= v;
        }
        open = open.filter((c) => !stuck.includes(c));
        open.forEach((c) => got.set(c.id, Math.max(0.01, free / Math.max(1, open.length))));
      }
      for (const c of fills) setMain(c, got.get(c.id) ?? 1);
    }
  }
  // CSS flex-shrink: when the children overflow a parent that isn't hugging, the ones marked shrink give up
  // space in proportion to their size, down to their min content; texts wrap (or truncate) at the new width
  const fresh = () => f.children.map((c) => d.get(c)!).filter((c) => c && c.visible && !c.absolute);
  if (!hugMain) {
    const now = fresh();
    const overflow = now.reduce((s, c) => s + mainOf(c) + marginAlong(c, hz), 0) + gaps + padMain - (hz ? f.w : f.h);
    const shrinkers = now.filter((c) => c.shrink && mainSizing(c) !== 'FILL');
    if (overflow > 0.01 && shrinkers.length) {
      // like CSS: each shrinker gives up space in proportion to its size, until it reaches its floor; then the rest share
      const pool = shrinkers.map((c) => ({ c, size: mainOf(c), floor: Math.min(mainOf(c), minContent(d, c, hz)) }));
      let left = overflow;
      let live = [...pool];
      for (let round = 0; round < 4 && left > 0.01 && live.length; round++) {
        const room = live.reduce((s, p) => s + (p.size - p.floor), 0);
        if (room <= 0) break;
        const take = Math.min(left, room);
        const scale = live.reduce((s, p) => s + p.size, 0) || 1;
        let taken = 0;
        for (const p of live) {
          const cut = Math.min((take * p.size) / scale, p.size - p.floor);
          p.size -= cut;
          taken += cut;
        }
        left -= taken;
        live = live.filter((p) => p.size - p.floor > 0.01);
      }
      // a text keeps its hug but is measured at the shrunk width (wraps, or truncates); a frame re-lays out
      for (const p of pool) {
        if (Math.abs(p.size - mainOf(p.c)) < 0.01) continue;
        const m = d.mut(p.c.id);
        if (hz) m.w = Math.max(1, p.size);
        else m.h = Math.max(1, p.size);
        if (m.type === 'TEXT') {
          if (hz && !m.truncate && m.sizeV !== 'FIXED') m.h = clampH(m, measureText(m, m.w).h);
        } else if (isContainer(m)) layoutNode(d, p.c.id, hz ? { fixW: true } : { fixH: true });
      }
    }
  }
  // cross axis
  // Text baseline (rows): each child's first text baseline lines up; a child without text uses its bottom
  const baselineOf = (cid: string): number | null => {
    const k = d.get(cid);
    if (!k || k.visible === false) return null;
    const shift = k.baselineShift ?? 0; // a raised child (CSS vertical-align) lines its baseline up that much higher
    if (k.type === 'TEXT') return textBaseline(k) + shift;
    for (const kk of k.children) {
      const b = baselineOf(kk);
      if (b != null) return d.get(kk)!.y + b + shift;
    }
    return null;
  };
  const baseOf = (list: BNode[]) => (hz && f.crossAlign === 'BASELINE' ? list.map((c) => baselineOf(c.id) ?? crossOf(d.get(c.id)!)) : null);
  if (hugCross) {
    const list = fresh();
    const bl = baseOf(list);
    const mb = bl ? Math.max(...bl) : 0;
    // on a baseline row a child pushed down to line up its baseline sticks out below the tallest child
    const max = Math.max(0, ...list.map((c, i) => own(c, !hz) + marginAlong(c, !hz) + (bl && !c.alignSelf ? mb - bl[i] : 0)));
    const v = Math.max(hz ? clampH(f, max + padCross) : clampW(f, max + padCross), 0.01);
    if (hz) f.h = v;
    else {
      if (f.anchorX === 'CENTER') f.x += (n.w - v) / 2;
      else if (f.anchorX === 'MAX') f.x += n.w - v;
      f.w = v;
    }
  }
  const innerCross = (hz ? f.h : f.w) - padCross;
  for (const c of fresh()) {
    if (crossSizing(c) === 'FILL') {
      const m = d.mut(c.id);
      const p = hz ? c.pct?.h : c.pct?.w;
      const v = Math.max(1, p != null ? innerCross * p : innerCross - marginAlong(c, !hz));
      if (hz) m.h = clampH(m, v);
      else m.w = clampW(m, v);
      if (isContainer(m) || m.type === 'TEXT') layoutNode(d, c.id);
    }
  }
  // positions
  const items = fresh();
  const used = items.reduce((s, c) => s + mainOf(c) + marginAlong(c, hz), 0);
  const innerMain = (hz ? f.w : f.h) - padMain;
  let cursor = hz ? pl : pt;
  let gap = f.gap;
  if (f.mainAlign === 'CENTER') cursor += (innerMain - used - gaps) / 2;
  else if (f.mainAlign === 'MAX') cursor += innerMain - used - gaps;
  else if (f.mainAlign === 'SPACE_BETWEEN') gap = items.length > 1 ? Math.max(0, (innerMain - used) / (items.length - 1)) : 0; // Figma's Auto gap stops at 0: children overflow rather than overlap
  const base = baseOf(items);
  const maxBase = base ? Math.max(...base) : 0;
  for (const [i, c] of items.entries()) {
    const m = d.mut(c.id);
    // a child's margins (CSS) sit around it on both axes
    const free = innerCross - crossOf(m) - marginAlong(m, !hz);
    // a child's own alignment (CSS align-self) wins over the parent's
    const align = m.alignSelf ?? f.crossAlign;
    const off = (hz ? pt : pl) + marginLead(m, !hz) + (base && !m.alignSelf ? maxBase - base[i] : align === 'CENTER' ? free / 2 : align === 'MAX' ? free : 0);
    cursor += marginLead(m, hz);
    if (hz) {
      m.x = cursor;
      m.y = off;
    } else {
      m.y = cursor;
      m.x = off;
    }
    cursor += mainOf(m) + (marginAlong(m, hz) - marginLead(m, hz)) + gap;
  }
}

/** Grid flow: equal tracks; children fill their cell when set to Fill, otherwise sit at the cell's start. */
/** The last laid-out tracks of each grid frame (frame-relative), for the canvas's track highlight. Not saved. */
export const gridGeometry = new Map<string, { x: number[]; w: number[]; y: number[]; h: number[] }>();

function layoutGrid(d: Draft, id: string) {
  const f = d.mut(id);
  const [pt, pr, pb, pl] = padOf(f);
  const items = f.children.map((c) => d.get(c)!).filter((c) => c && c.visible && !c.absolute);
  const colTracks: GridTrack[] = f.gridColSizes?.length ? f.gridColSizes : Array.from({ length: Math.max(1, f.gridCols ?? 2) }, () => ({ type: 'FLEX' as const, value: 1 }));
  const cols = colTracks.length;
  const cg = f.gap;
  const rg = f.rowGap ?? f.gap;
  // placement: row by row, each item takes the first free cells its span fits (CSS grid auto-flow)
  const taken: boolean[][] = [];
  const free = (r: number, c: number, cs: number, rs: number) => {
    if (c + cs > cols) return false;
    for (let y = r; y < r + rs; y++) for (let x = c; x < c + cs; x++) if (taken[y]?.[x]) return false;
    return true;
  };
  const place: { id: string; r: number; c: number; cs: number; rs: number }[] = [];
  let cursor = 0;
  // children pinned to a cell go first; the rest flow around them (CSS grid)
  const pinned = (it: BNode) => it.gridCol != null && it.gridRow != null;
  for (const it of items.filter(pinned)) {
    const cs = Math.min(cols, Math.max(1, it.gridColSpan ?? 1));
    const rs = Math.max(1, it.gridRowSpan ?? 1);
    const c = Math.max(0, Math.min(cols - cs, Math.round(it.gridCol!)));
    const r = Math.max(0, Math.round(it.gridRow!));
    for (let y = r; y < r + rs; y++) for (let x = c; x < c + cs; x++) (taken[y] ??= [])[x] = true;
    place.push({ id: it.id, r, c, cs, rs });
  }
  for (const it of items.filter((x) => !pinned(x))) {
    const cs = Math.min(cols, Math.max(1, it.gridColSpan ?? 1));
    const rs = Math.max(1, it.gridRowSpan ?? 1);
    let k = cursor;
    while (!free(Math.floor(k / cols), k % cols, cs, rs)) k++;
    const r = Math.floor(k / cols);
    const c = k % cols;
    for (let y = r; y < r + rs; y++) for (let x = c; x < c + cs; x++) (taken[y] ??= [])[x] = true;
    place.push({ id: it.id, r, c, cs, rs });
    cursor = k + cs;
  }
  const usedRows = Math.max(1, taken.length, f.gridRows ?? 0);
  const rowTracks: GridTrack[] = Array.from({ length: usedRows }, (_, i) => f.gridRowSizes?.[i] ?? (f.gridRowSizes?.length ? { type: 'HUG' as const, value: 0 } : { type: f.sizeV === 'HUG' ? ('HUG' as const) : ('FLEX' as const), value: 1 }));
  // track sizes: fixed first, hug from single-span content, flex shares what is left (all hug when the frame hugs)
  const solve = (tracks: GridTrack[], inner: number, hugFrame: boolean, contentOf: (i: number) => number, gap: number, spans: { from: number; n: number; size: number }[]) => {
    // a hugging grid keeps its flexible tracks at their current share (Figma: fr tracks don't collapse when the
    // frame hugs), growing them only for content; fixed stay fixed; hug tracks fit their content
    const flexTotal = tracks.reduce((s, t) => s + (t.type === 'FLEX' ? Math.max(0, t.value) : 0), 0);
    const fixedSum = tracks.reduce((s, t) => s + (t.type === 'FIXED' ? t.value : 0), 0);
    const hugShare = Math.max(0, inner - gap * Math.max(0, tracks.length - 1) - fixedSum);
    const out = tracks.map((t, i) => (t.type === 'FIXED' ? t.value : t.type === 'HUG' ? contentOf(i) : hugFrame ? Math.max(contentOf(i), flexTotal ? (hugShare * Math.max(0, t.value)) / flexTotal : 0) : 0));
    const flexSum = hugFrame ? 0 : flexTotal;
    const left = inner - gap * Math.max(0, tracks.length - 1) - out.reduce((s, v) => s + v, 0);
    if (flexSum > 0) tracks.forEach((t, i) => t.type === 'FLEX' && (out[i] = Math.max(0, (left * Math.max(0, t.value)) / flexSum)));
    // a child spanning several tracks that is wider than them widens its non-fixed tracks evenly (CSS grid)
    for (const sp of spans) {
      const have = out.slice(sp.from, sp.from + sp.n).reduce((s, v) => s + v, 0) + gap * (sp.n - 1);
      const grow = tracks.slice(sp.from, sp.from + sp.n).map((t, k) => (t.type === 'FIXED' ? -1 : sp.from + k)).filter((k) => k >= 0);
      if (sp.size > have && grow.length && (hugFrame || grow.some((k) => tracks[k].type === 'HUG'))) for (const k of grow) out[k] += (sp.size - have) / grow.length;
    }
    return out;
  };
  const byId = new Map(items.map((c) => [c.id, c]));
  const contentW = (ci: number) => Math.max(0, ...place.filter((p) => p.c === ci && p.cs === 1).map((p) => byId.get(p.id)!).filter((c) => c.sizeH !== 'FILL').map((c) => c.w));
  const contentH = (ri: number) => Math.max(0, ...place.filter((p) => p.r === ri && p.rs === 1).map((p) => byId.get(p.id)!).filter((c) => c.sizeV !== 'FILL').map((c) => c.h));
  const colW = solve(colTracks, f.w - pl - pr, f.sizeH === 'HUG', contentW, cg, place.filter((p) => p.cs > 1 && byId.get(p.id)!.sizeH !== 'FILL').map((p) => ({ from: p.c, n: p.cs, size: byId.get(p.id)!.w })));
  if (f.sizeH === 'HUG') f.w = pl + pr + colW.reduce((s, v) => s + v, 0) + cg * Math.max(0, cols - 1);
  // children that fill re-lay out at their cell width before rows measure them
  for (const p of place) {
    const m = d.mut(p.id);
    if (m.sizeH === 'FILL') m.w = colW.slice(p.c, p.c + p.cs).reduce((s, v) => s + v, 0) + cg * (p.cs - 1);
    if (isContainer(m) || m.type === 'TEXT') layoutNode(d, p.id);
  }
  const rowH = solve(rowTracks, f.h - pt - pb, f.sizeV === 'HUG', contentH, rg, place.filter((p) => p.rs > 1 && byId.get(p.id)!.sizeV !== 'FILL').map((p) => ({ from: p.r, n: p.rs, size: byId.get(p.id)!.h })));
  if (f.sizeV === 'HUG') f.h = pt + pb + rowH.reduce((s, v) => s + v, 0) + rg * Math.max(0, usedRows - 1);
  const xOf = (c: number) => pl + colW.slice(0, c).reduce((s, v) => s + v, 0) + cg * c;
  const yOf = (r: number) => pt + rowH.slice(0, r).reduce((s, v) => s + v, 0) + rg * r;
  gridGeometry.set(id, { x: colW.map((_, i) => xOf(i)), w: colW, y: rowH.map((_, i) => yOf(i)), h: rowH });
  for (const p of place) {
    const m = d.mut(p.id);
    const cw = colW.slice(p.c, p.c + p.cs).reduce((s, v) => s + v, 0) + cg * (p.cs - 1);
    const ch = rowH.slice(p.r, p.r + p.rs).reduce((s, v) => s + v, 0) + rg * (p.rs - 1);
    if (m.sizeV === 'FILL') {
      m.h = ch;
      if (isContainer(m)) layoutNode(d, p.id);
    }
    const fx = cw - m.w;
    const fy = ch - m.h;
    // a child's own cell alignment (Figma's six grid-child buttons) wins over the grid's
    const ah = m.gridAlignH ?? f.mainAlign;
    const av = m.gridAlignV ?? f.crossAlign;
    m.x = xOf(p.c) + (ah === 'CENTER' ? fx / 2 : ah === 'MAX' ? fx : 0);
    m.y = yOf(p.r) + (av === 'CENTER' ? fy / 2 : av === 'MAX' ? fy : 0);
  }
}

/** The grid a set of layers already forms: rows are layers whose vertical extents overlap, columns the longest row. */
export function inferGrid(kids: BNode[]): { cols: number; rows: number; order: string[] } {
  const sorted = [...kids].sort((a, b) => a.y - b.y || a.x - b.x);
  const rows: BNode[][] = [];
  for (const k of sorted) {
    const row = rows[rows.length - 1];
    const bottom = row ? Math.min(...row.map((r) => r.y + r.h)) : -Infinity;
    if (row && k.y < bottom - 0.5) row.push(k);
    else rows.push([k]);
  }
  for (const r of rows) r.sort((a, b) => a.x - b.x);
  return { cols: Math.max(1, ...rows.map((r) => r.length)), rows: Math.max(1, rows.length), order: rows.flat().map((k) => k.id) };
}

function fitTracks(tracks: GridTrack[] | undefined, n: number): GridTrack[] | undefined {
  if (!tracks?.length) return tracks;
  return Array.from({ length: n }, (_, i) => tracks[i] ?? { type: 'FLEX' as const, value: 1 });
}

/** Figma's grid dimensions (the C × R picker, or Flow → Grid). The frame only grows, so its tracks are at least as
 *  large as its children (a 250px stack of 230px children at 3 columns becomes 730px wide); on conversion the children
 *  fill their cells and the frame stops hugging. Typed tracks keep their sizes; a track count change pads with 1fr. */
export function setGridDims(d: Draft, id: string, cols: number, rows: number) {
  const n0 = d.get(id);
  if (!n0 || !isFrameish(n0)) return;
  const converting = n0.layout !== 'GRID';
  const f = d.mut(id);
  cols = Math.max(1, Math.round(cols));
  rows = Math.max(1, Math.round(rows));
  f.layout = 'GRID';
  f.wrap = false;
  f.gridCols = cols;
  f.gridRows = rows;
  f.gridColSizes = fitTracks(f.gridColSizes, cols);
  f.gridRowSizes = fitTracks(f.gridRowSizes, rows);
  if (f.rowGap == null) f.rowGap = f.gap;
  const kids = f.children.map((c) => d.get(c)!).filter((c) => c && c.visible && !c.absolute);
  if (!kids.length) return;
  const [pt, pr, pb, pl] = f.pad;
  const usedRows = Math.max(rows, Math.ceil(kids.length / cols));
  const flexCols = !f.gridColSizes?.length || f.gridColSizes.every((t) => t.type === 'FLEX');
  const flexRows = !f.gridRowSizes?.length || f.gridRowSizes.every((t) => t.type === 'FLEX');
  const maxW = Math.max(...kids.map((k) => k.w));
  const maxH = Math.max(...kids.map((k) => k.h));
  if (flexCols) f.w = Math.max(f.w, Math.round(pl + pr + cols * maxW + f.gap * (cols - 1)));
  if (flexRows) f.h = Math.max(f.h, Math.round(pt + pb + usedRows * maxH + (f.rowGap ?? f.gap) * (usedRows - 1)));
  if (!converting) return;
  f.sizeH = 'FIXED';
  f.sizeV = 'FIXED';
  for (const k of kids) {
    const m = d.mut(k.id);
    m.sizeH = 'FILL';
    if (k.type !== 'TEXT') m.sizeV = 'FILL';
  }
}

/** Figma's constraints: when a frame without auto layout is resized from (ow × oh), each child follows its rule —
 *  pinned to the left / right / both edges, centred, or scaled. Children without a rule stay pinned top-left. */
export function applyConstraints(d: Draft, id: string, ow: number, oh: number) {
  const f = d.get(id);
  if (!f || !isFrameish(f) || f.layout !== 'NONE' || (ow === f.w && oh === f.h)) return;
  const nw = f.w;
  const nh = f.h;
  for (const c of f.children) {
    const k = d.get(c);
    if (!k?.constraints) continue;
    const m = d.mut(c);
    const axis = (rule: Constraint, pos: number, size: number, o: number, n: number): [number, number] => {
      if (rule === 'MAX') return [pos + (n - o), size];
      if (rule === 'CENTER') return [pos + (n - o) / 2, size];
      if (rule === 'STRETCH') return [pos, Math.max(1, size + (n - o))];
      if (rule === 'SCALE') return [o ? (pos * n) / o : pos, o ? Math.max(1, (size * n) / o) : size];
      return [pos, size];
    };
    const [x, w] = axis(k.constraints.h, k.x, k.w, ow, nw);
    const [y, h] = axis(k.constraints.v, k.y, k.h, oh, nh);
    m.x = Math.round(x * 100) / 100;
    m.y = Math.round(y * 100) / 100;
    if (w !== k.w) {
      m.w = Math.round(w * 100) / 100;
      if (m.type === 'TEXT' && m.sizeH === 'HUG') m.sizeH = 'FIXED';
    }
    if (h !== k.h && m.type !== 'TEXT') m.h = Math.round(h * 100) / 100;
    if (isFrameish(m) && m.layout === 'NONE' && (w !== k.w || h !== k.h)) applyConstraints(d, c, k.w, k.h);
  }
}

/** Flow with wrap: a horizontal row breaks into new rows when it runs out of width, a vertical stack into new
 *  columns when it runs out of height (CSS flex-wrap in either direction). */
function layoutWrap(d: Draft, id: string) {
  const f = d.mut(id);
  const [pt, pr, pb, pl] = padOf(f);
  const hz = f.layout !== 'V';
  const items = f.children.map((c) => d.get(c)!).filter((c) => c && c.visible && !c.absolute);
  // along the flow: w for rows, h for columns; across: the other
  const main = (c: BNode) => (hz ? c.w : c.h);
  const cross = (c: BNode) => (hz ? c.h : c.w);
  const inner = hz ? f.w - pl - pr : f.h - pt - pb;
  const rg = f.rowGap ?? f.gap;
  const lines: BNode[][] = [[]];
  let used = 0;
  for (const c of items) {
    const line = lines[lines.length - 1];
    if (line.length && used + f.gap + main(c) > inner) {
      lines.push([c]);
      used = main(c);
    } else {
      used += (line.length ? f.gap : 0) + main(c);
      line.push(c);
    }
  }
  let acrossPos = hz ? pt : pl;
  for (const line of lines) {
    const lh = Math.max(0, ...line.map(cross));
    const lw = line.reduce((s, c) => s + main(c), 0) + f.gap * Math.max(0, line.length - 1);
    let along = (hz ? pl : pt) + (f.mainAlign === 'CENTER' ? (inner - lw) / 2 : f.mainAlign === 'MAX' ? inner - lw : 0);
    const gap = f.mainAlign === 'SPACE_BETWEEN' && line.length > 1 ? Math.max(0, (inner - line.reduce((s, c) => s + main(c), 0)) / (line.length - 1)) : f.gap;
    for (const c of line) {
      const m = d.mut(c.id);
      const off = f.crossAlign === 'CENTER' ? (lh - cross(m)) / 2 : f.crossAlign === 'MAX' ? lh - cross(m) : 0;
      if (hz) {
        m.x = along;
        m.y = acrossPos + off;
      } else {
        m.y = along;
        m.x = acrossPos + off;
      }
      along += main(m) + gap;
    }
    acrossPos += lh + rg;
  }
  if (hz && f.sizeV === 'HUG') f.h = Math.max(0.01, acrossPos - rg + pb);
  if (!hz && f.sizeH === 'HUG') f.w = Math.max(0.01, acrossPos - rg + pr);
}

/** ⌥⇧⌘R — a frame or group shrinks (or grows) to wrap its children exactly. */
export function resizeToFit(d: Draft, ids: string[]) {
  for (const id of ids) {
    const n = d.get(id);
    // a section resizes to its content too (Figma's Resize to fit on a section)
    if (!n || !(isFrameish(n) || n.type === 'SECTION') || !n.children.length) continue;
    if (n.layout !== 'NONE') {
      const m = d.mut(id);
      m.sizeH = 'HUG';
      m.sizeV = 'HUG';
      continue;
    }
    const kids = n.children.map((c) => d.get(c)!).filter((c) => c.visible);
    if (!kids.length) continue;
    const b = unionBox(kids.map((k) => ({ x: k.x, y: k.y, w: k.w, h: k.h })));
    const m = d.mut(id);
    m.x += b.x;
    m.y += b.y;
    m.w = b.w;
    m.h = b.h;
    for (const k of kids) {
      const km = d.mut(k.id);
      km.x -= b.x;
      km.y -= b.y;
    }
  }
}

/** ⌥⌘A — layers on the page that look the same as the selection (type, fills, strokes, text style). */
export function matchingLayers(doc: BoardDoc, pageId: string, ids: string[]): string[] {
  const key = (n: BNode) =>
    JSON.stringify([n.type, n.fills.map((f) => [f.type, f.color, f.opacity]), n.strokes.map((f) => [f.color, f.opacity]), n.strokeWeight, n.radius, n.fontFamily, n.fontSize, n.fontWeight, n.type === 'INSTANCE' ? n.componentId : 0]);
  const want = new Set(ids.map((i) => doc.nodes[i]).filter(Boolean).map(key));
  return Object.values(doc.nodes)
    .filter((n) => n.visible && !n.locked && pageOf(doc, n.id) === pageId && want.has(key(n)) && !insideInstance(doc, n.id))
    .map((n) => n.id);
}

/** Figma's min / max on a size. */
const clampW = (n: BNode, v: number) => Math.min(n.maxW ?? Infinity, Math.max(n.minW ?? 0, v));
const clampH = (n: BNode, v: number) => Math.min(n.maxH ?? Infinity, Math.max(n.minH ?? 0, v));

function sizeText(d: Draft, id: string) {
  const n = d.get(id)!;
  if (n.truncate && n.sizeH !== 'HUG') {
    const m = measureText(n, null);
    const h = n.sizeV === 'HUG' ? clampH(n, m.h) : n.h;
    if (Math.abs(h - n.h) > 0.01) d.mut(id).h = h;
    return;
  }
  if (n.sizeH === 'HUG') {
    let m = measureText(n, null);
    let w = clampW(n, m.w);
    // a hugging text wider than its max width wraps there and its box is that width (CSS shrink-to-fit, Figma's max width)
    if (n.maxW != null && m.w > n.maxW && !n.truncate) (m = measureText(n, n.maxW)), (w = n.maxW);
    const h = n.sizeV === 'HUG' ? clampH(n, m.h) : n.h;
    if (Math.abs(w - n.w) > 0.01 || Math.abs(h - n.h) > 0.01) {
      const mm = d.mut(id);
      // an anchored text keeps its centre / right edge as it grows (CSS left:50% / right:)
      if (n.anchorX === 'CENTER') mm.x += (n.w - Math.max(1, w)) / 2;
      else if (n.anchorX === 'MAX') mm.x += n.w - Math.max(1, w);
      Object.assign(mm, { w: Math.max(1, w), h });
    }
  } else if (n.sizeV === 'HUG') {
    const m = measureText(n, n.w);
    const h = clampH(n, m.h);
    if (Math.abs(h - n.h) > 0.01) d.mut(id).h = h;
  }
}

/** The narrowest a child can get when its parent runs out of room (CSS min-content): its min width if set,
 *  a text's longest word, a frame's narrowest content. Only children marked shrink give up space. */
function minContent(d: Draft, c: BNode, horizontal: boolean): number {
  const floor = horizontal ? c.minW : c.minH;
  if (floor != null) return floor;
  if (c.type === 'TEXT') return horizontal ? (c.truncate ? 0 : measureText(c, 'min').w) : measureText(c, c.sizeH === 'HUG' ? null : c.w).h;
  if (!isFrameish(c) || c.layout === 'NONE' || c.layout === 'GRID') return horizontal ? c.w : c.h;
  const [pt, pr, pb, pl] = c.pad;
  const kids = c.children.map((k) => d.get(k)!).filter((k) => k && k.visible && !k.absolute);
  const along = (c.layout === 'H') === horizontal;
  const pad = horizontal ? pl + pr : pt + pb;
  const sizes = kids.map((k) => (k.shrink || (horizontal ? k.sizeH : k.sizeV) === 'FILL' ? minContent(d, k, horizontal) : horizontal ? k.w : k.h) + marginAlong(k, horizontal));
  if (along) return sizes.reduce((s, v) => s + v, 0) + (c.mainAlign === 'SPACE_BETWEEN' ? 0 : c.gap * Math.max(0, kids.length - 1)) + pad;
  return Math.max(0, ...sizes) + pad;
}

/** A group is exactly the bounds of its children; children stay put on the page. */
function fitGroup(d: Draft, id: string) {
  const g = d.get(id)!;
  const kids = g.children.map((c) => d.get(c)!).filter(Boolean);
  if (!kids.length) return;
  const x1 = Math.min(...kids.map((k) => k.x));
  const y1 = Math.min(...kids.map((k) => k.y));
  const x2 = Math.max(...kids.map((k) => k.x + k.w));
  const y2 = Math.max(...kids.map((k) => k.y + k.h));
  if (Math.abs(x1) < 0.001 && Math.abs(y1) < 0.001 && Math.abs(x2 - x1 - g.w) < 0.001 && Math.abs(y2 - y1 - g.h) < 0.001) return;
  const m = d.mut(id);
  m.x += x1;
  m.y += y1;
  m.w = x2 - x1;
  m.h = y2 - y1;
  if (x1 || y1)
    for (const k of kids) {
      const km = d.mut(k.id);
      km.x -= x1;
      km.y -= y1;
    }
}

/** Run after every edit: instances follow their main, groups fit, auto layout flows. */
export function normalize(d: Draft, opts: { incremental?: boolean; /** false during a live drag: the set is fitted when the variant is dropped */ fitSets?: boolean } = {}) {
  // empty groups disappear
  for (const id of Object.keys(d.doc.nodes)) {
    const n = d.get(id);
    if (n?.type === 'GROUP' && n.children.length === 0) d.remove(id);
  }
  applyVarProps(d); // a variable-driven variant property switches the instance before it syncs
  syncInstances(d);
  applySystem(d);
  applyVariables(d);
  // an edit re-lays out only the top-level layers it can affect; everything else re-lays out the board
  if (opts.incremental) for (const id of d.layoutRoots()) layoutNode(d, id);
  else for (const p of d.doc.pages) for (const id of [...p.children]) layoutNode(d, id);
  // a component set grows to contain a variant that was moved, resized or added (Figma); resizing the set itself
  // is the user's call — smaller than its variants, it crops them
  if (opts.fitSets !== false && opts.incremental) {
    const sets = new Set<string>();
    for (const id of d.movedIds()) {
      const n = d.get(id);
      if (n && n.type !== 'COMPONENT_SET' && d.get(n.parent)?.type === 'COMPONENT_SET') sets.add(n.parent);
    }
    for (const id of sets) fitSet(d, id);
  }
  if (!opts.incremental && !d.doc.migrations?.includes('setClip')) {
    // files from before sets clipped: give every set Figma's default
    for (const n of Object.values(d.doc.nodes)) if (n.type === 'COMPONENT_SET' && !n.clip) d.mut(n.id).clip = true;
    d.doc.migrations = [...(d.doc.migrations ?? []), 'setClip'];
  }
  d.settle();
}

/** Figma keeps a component set's frame around its variants: it grows (never shrinks) to contain them, with the
 *  padding the set already had. Moving a variant past the top/left edge moves the set's origin instead. */
export function fitSet(d: Draft, setId: string, pad = 20) {
  const s = d.get(setId);
  if (s?.type !== 'COMPONENT_SET' || !s.children.length) return;
  const kids = s.children.map((c) => d.get(c)).filter((k): k is BNode => !!k);
  const minX = Math.min(...kids.map((k) => k.x));
  const minY = Math.min(...kids.map((k) => k.y));
  const maxX = Math.max(...kids.map((k) => k.x + k.w));
  const maxY = Math.max(...kids.map((k) => k.y + k.h));
  const shiftX = minX < pad ? pad - minX : 0;
  const shiftY = minY < pad ? pad - minY : 0;
  if (shiftX || shiftY) {
    const m = d.mut(setId);
    m.x -= shiftX;
    m.y -= shiftY;
    m.w += shiftX;
    m.h += shiftY;
    for (const k of kids) {
      const km = d.mut(k.id);
      km.x += shiftX;
      km.y += shiftY;
    }
  }
  const needW = maxX + shiftX + pad;
  const needH = maxY + shiftY + pad;
  const cur = d.get(setId)!;
  if (cur.w < needW || cur.h < needH) {
    const m = d.mut(setId);
    m.w = Math.max(m.w, needW);
    m.h = Math.max(m.h, needH);
  }
}

/* ---------- structural edits ---------- */

/** Move a node to a new parent, keeping where it sits on the page. */
export function reparent(d: Draft, id: string, parent: string, index?: number) {
  const n = d.get(id);
  if (!n) return;
  if (id === parent || isAncestor(d.doc, id, parent)) return;
  const before = absPos(d.doc, id);
  const oldKids = d.kids(n.parent);
  const oi = oldKids.indexOf(id);
  if (oi >= 0) oldKids.splice(oi, 1);
  const m = d.mut(id);
  m.parent = parent;
  const k = d.kids(parent);
  if (index === undefined || index < 0 || index > k.length) k.push(id);
  else k.splice(index, 0, id);
  const pp = d.get(parent) ? absPos(d.doc, parent) : { x: 0, y: 0 };
  m.x = before.x - pp.x;
  m.y = before.y - pp.y;
  if (m.sizeH === 'FILL' && !(d.get(parent) && d.get(parent)!.layout !== 'NONE')) m.sizeH = m.type === 'TEXT' ? 'FIXED' : 'FIXED';
  if (m.sizeV === 'FILL' && !(d.get(parent) && d.get(parent)!.layout !== 'NONE')) m.sizeV = 'FIXED';
  // a component dropped into a set becomes one of its variants (Figma names it "Property 1=VariantN")
  if (m.type === 'COMPONENT' && d.get(parent)?.type === 'COMPONENT_SET' && !m.name.includes('=')) {
    const sibs = k.filter((c) => c !== id).map((c) => d.get(c)?.name ?? '');
    const first = Object.keys(variantProps(sibs[0] ?? ''))[0] ?? 'Property 1';
    const taken = new Set(sibs.map((s) => variantProps(s)[first]));
    let i = k.length;
    while (taken.has(`Variant${i}`)) i++;
    m.name = `${first}=Variant${i}`;
  }
}

export function cloneSubtree(doc: BoardDoc, id: string, parent: string, keepMainRef = true, ids?: Map<string, string>): BNode[] {
  const out: BNode[] = [];
  const walk = (src: string, par: string): string => {
    const s = doc.nodes[src];
    const nid = ids?.get(src) ?? uid();
    const copy: BNode = JSON.parse(JSON.stringify(s));
    copy.id = nid;
    copy.parent = par;
    copy.fills = copy.fills.map((p) => ({ ...p, id: uid() }));
    copy.strokes = copy.strokes.map((p) => ({ ...p, id: uid() }));
    copy.effects = copy.effects.map((e) => ({ ...e, id: uid() }));
    if (!keepMainRef) delete copy.mainRef;
    out.push(copy);
    copy.children = s.children.map((c) => walk(c, nid));
    return nid;
  };
  walk(id, parent);
  // links between copied layers (an instance and its component, a mirror and its main layer) follow the copies
  if (ids)
    for (const n of out) {
      if (n.componentId && ids.has(n.componentId)) n.componentId = ids.get(n.componentId);
      if (n.mainRef && ids.has(n.mainRef)) n.mainRef = ids.get(n.mainRef);
      // prototype destinations and instance-swap targets follow the copies too
      if (n.reactions) n.reactions = n.reactions.map((r) => ({ ...r, actions: remapActions(r.actions, ids) }));
      if (n.props) n.props = n.props.map((p) => (p.type === 'INSTANCE_SWAP' && typeof p.default === 'string' && ids.has(p.default) ? { ...p, default: ids.get(p.default)! } : p));
      if (n.propValues) n.propValues = Object.fromEntries(Object.entries(n.propValues).map(([k, v]) => [k, typeof v === 'string' && ids.has(v) ? ids.get(v)! : v]));
    }
  return out;
}

function remapActions(actions: PAction[], ids: Map<string, string>): PAction[] {
  return actions.map((a) => {
    if (a.type === 'NODE' && a.destination && ids.has(a.destination)) return { ...a, destination: ids.get(a.destination)! };
    if (a.type === 'CONDITIONAL') return { ...a, then: remapActions(a.then, ids), else: remapActions(a.else, ids) };
    return a;
  });
}

export function insertClones(d: Draft, nodes: BNode[], index?: number) {
  const [root, ...rest] = nodes;
  d.add(root, index);
  for (const n of rest) d.doc.nodes[n.id] = n;
}

/** ⌥-drag: the copy that travels. A main component (or a variant) travels as an instance, like Figma, so a
 *  set keeps one main per variant; dropped back inside its set, the player turns it into a variant again. */
export function dupForDrag(d: Draft, ids: string[]): { copies: string[]; from: Record<string, string> } {
  const copies: string[] = [];
  const from: Record<string, string> = {};
  const rest: string[] = [];
  for (const id of docOrder(d.doc, topmost(d.doc, ids))) {
    const n = d.get(id)!;
    if (n.type === 'COMPONENT' && !insideInstance(d.doc, id)) {
      const setId = d.get(n.parent)?.type === 'COMPONENT_SET' ? n.parent : null;
      const parent = setId ? d.get(setId)!.parent : n.parent;
      const abs = absPos(d.doc, id);
      const pp = d.get(parent) ? absPos(d.doc, parent) : { x: 0, y: 0 };
      const inst = createInstance(d, id, parent, abs.x - pp.x, abs.y - pp.y);
      copies.push(inst);
      from[inst] = id;
    } else rest.push(id);
  }
  return { copies: [...copies, ...duplicate(d, rest, { x: 0, y: 0 })], from };
}

export function duplicate(d: Draft, ids: string[], offset: { x: number; y: number } | null = null): string[] {
  const out: string[] = [];
  for (const id of docOrder(d.doc, topmost(d.doc, ids))) {
    const n = d.get(id)!;
    if (insideInstance(d.doc, id)) continue;
    // Figma: duplicating a main component makes an instance of it (a variant inside its set makes another variant)
    if (n.type === 'COMPONENT' && d.get(n.parent)?.type !== 'COMPONENT_SET') {
      const isTop = isPageId(d.doc, n.parent);
      const inst = createInstance(d, id, n.parent, n.x + (offset ? offset.x : isTop ? n.w + 40 : 0), n.y + (offset ? offset.y : 0));
      out.push(inst);
      continue;
    }
    const clones = cloneSubtree(d.doc, id, n.parent);
    const root = clones[0];
    // "Frame 2" duplicates as "Frame 3"; names you typed yourself stay as they are
    const auto = n.name.match(/^(.*) (\d+)$/);
    if (auto && Object.values(NAMES).includes(auto[1])) root.name = nextName(d.doc, auto[1]);
    else {
      // a copy next to its original gets its own name, so the two can be told apart: "Top bar" → "Top bar 2"
      const sibs = new Set(d.kids(n.parent).map((i) => d.get(i)?.name));
      if (sibs.has(root.name) && n.type !== 'TEXT') {
        const stem = root.name.replace(/ \d+$/, '');
        let k = 2;
        while (sibs.has(`${stem} ${k}`)) k++;
        root.name = `${stem} ${k}`;
      }
    }
    const isTop = isPageId(d.doc, n.parent);
    if (offset) {
      root.x += offset.x;
      root.y += offset.y;
    } else if (isTop && isFrameish(n)) {
      root.x = n.x + n.w + 40;
    }
    const k = d.kids(n.parent);
    insertClones(d, clones, k.indexOf(id) + 1);
    out.push(root.id);
  }
  return out;
}

export function deleteNodes(d: Draft, ids: string[]) {
  for (const id of topmost(d.doc, ids)) {
    if (insideInstance(d.doc, id)) {
      d.mut(id).visible = false; // can't remove a layer from an instance: hide it
      addOverride(d, id, ['visible']);
      continue;
    }
    d.remove(id);
  }
}

function commonParent(doc: BoardDoc, ids: string[]): string {
  const ps = new Set(ids.map((i) => doc.nodes[i].parent));
  if (ps.size === 1) return [...ps][0];
  return pageOf(doc, ids[0]);
}

/** Wrap nodes in a new container (group / frame / component). */
export function wrap(d: Draft, ids: string[], type: 'GROUP' | 'FRAME' | 'COMPONENT' | 'SECTION'): string | null {
  const list = docOrder(d.doc, topmost(d.doc, ids)).filter((i) => !insideInstance(d.doc, i));
  if (!list.length) return null;
  const parent = commonParent(d.doc, list);
  const box = unionBox(list.map((i) => absBox(d.doc, i)));
  const pp = d.get(parent) ? absPos(d.doc, parent) : { x: 0, y: 0 };
  const k = d.kids(parent);
  const index = Math.max(...list.map((i) => k.indexOf(i)).filter((i) => i >= 0), 0);
  const pad = type === 'SECTION' ? 80 : 0;
  const g = makeNode(type, parent, { x: box.x - pp.x - pad, y: box.y - pp.y - pad, w: box.w + pad * 2, h: box.h + pad * 2 });
  if (type === 'FRAME' || type === 'COMPONENT') {
    g.fills = [];
    g.clip = false;
  }
  g.name = nextName(d.doc, NAMES[type] ?? type);
  d.add(g, index + 1);
  for (const id of list) reparent(d, id, g.id); // list is already in stacking order
  return g.id;
}

export function ungroup(d: Draft, ids: string[]): string[] {
  const out: string[] = [];
  for (const id of ids) {
    const n = d.get(id);
    if (!n || !isContainer(n) || n.type === 'INSTANCE' || insideInstance(d.doc, id)) continue;
    const parent = n.parent;
    const k = d.kids(parent);
    let at = k.indexOf(id);
    const kids = [...n.children];
    for (const c of kids) {
      reparent(d, c, parent, at++);
      const cm = d.mut(c);
      if (n.rotation) cm.rotation = (cm.rotation + n.rotation) % 360;
      if (n.opacity !== 1) cm.opacity *= n.opacity;
      out.push(c);
    }
    d.remove(id);
  }
  return out;
}

/* ---------- auto layout ---------- */

export function addAutoLayout(d: Draft, ids: string[]): string[] {
  const list = topmost(d.doc, ids);
  if (list.length === 1) {
    const n = d.get(list[0])!;
    if (isFrameish(n) && n.layout === 'NONE') {
      enableAutoLayout(d, n.id);
      return [n.id];
    }
  }
  const f = wrap(d, list, 'FRAME');
  if (!f) return [];
  enableAutoLayout(d, f);
  const m = d.mut(f);
  m.sizeH = 'HUG';
  m.sizeV = 'HUG';
  return [f];
}

function enableAutoLayout(d: Draft, id: string) {
  const f = d.mut(id);
  const kids = f.children.map((c) => d.get(c)!);
  // direction from how the children are arranged
  let hz = false;
  if (kids.length > 1) {
    const xs = unionBox(kids.map((k) => ({ x: k.x, y: 0, w: k.w, h: 1 })));
    const ys = unionBox(kids.map((k) => ({ x: 0, y: k.y, w: 1, h: k.h })));
    hz = xs.w - Math.max(...kids.map((k) => k.w)) > ys.h - Math.max(...kids.map((k) => k.h));
  }
  f.layout = hz ? 'H' : 'V';
  // order children by position, gap = median spacing
  const sorted = [...kids].sort((a, b) => (hz ? a.x - b.x : a.y - b.y));
  f.children = sorted.map((k) => k.id);
  const gaps: number[] = [];
  for (let i = 1; i < sorted.length; i++) gaps.push(Math.round(hz ? sorted[i].x - (sorted[i - 1].x + sorted[i - 1].w) : sorted[i].y - (sorted[i - 1].y + sorted[i - 1].h)));
  f.gap = gaps.length ? Math.max(0, gaps.sort((a, b) => a - b)[Math.floor(gaps.length / 2)]) : 10;
  if (kids.length) {
    const b = unionBox(kids);
    f.pad = [Math.max(0, Math.round(b.y)), Math.max(0, Math.round(f.w - b.x - b.w)), Math.max(0, Math.round(f.h - b.y - b.h)), Math.max(0, Math.round(b.x))];
    f.sizeH = 'HUG';
    f.sizeV = 'HUG';
  } else {
    f.pad = [10, 10, 10, 10];
  }
}

export function removeAutoLayout(d: Draft, ids: string[]) {
  for (const id of ids) {
    const n = d.get(id);
    if (n && isFrameish(n) && n.layout !== 'NONE') {
      const m = d.mut(id);
      m.layout = 'NONE';
      if (m.sizeH === 'HUG') m.sizeH = 'FIXED';
      if (m.sizeV === 'HUG') m.sizeV = 'FIXED';
      for (const c of m.children) {
        const cm = d.mut(c);
        if (cm.sizeH === 'FILL') cm.sizeH = 'FIXED';
        if (cm.sizeV === 'FILL') cm.sizeV = 'FIXED';
      }
    }
  }
}

/* ---------- arrange ---------- */

export type AlignHow = 'left' | 'hcenter' | 'right' | 'top' | 'vcenter' | 'bottom';

export function align(d: Draft, ids: string[], how: AlignHow) {
  const list = topmost(d.doc, ids).filter((i) => !inAutoLayout(d.doc, d.get(i)!));
  if (!list.length) return;
  let target: Box;
  if (list.length === 1) {
    const n = d.get(list[0])!;
    const p = d.get(n.parent);
    if (!p) return;
    target = { ...absPos(d.doc, p.id), w: p.w, h: p.h };
  } else target = unionBox(list.map((i) => absBox(d.doc, i)));
  for (const id of list) {
    const b = absBox(d.doc, id);
    const m = d.mut(id);
    if (how === 'left') m.x += target.x - b.x;
    if (how === 'right') m.x += target.x + target.w - (b.x + b.w);
    if (how === 'hcenter') m.x += target.x + target.w / 2 - (b.x + b.w / 2);
    if (how === 'top') m.y += target.y - b.y;
    if (how === 'bottom') m.y += target.y + target.h - (b.y + b.h);
    if (how === 'vcenter') m.y += target.y + target.h / 2 - (b.y + b.h / 2);
    m.x = Math.round(m.x);
    m.y = Math.round(m.y);
  }
}

export function distribute(d: Draft, ids: string[], axis: 'h' | 'v') {
  const list = topmost(d.doc, ids).filter((i) => !inAutoLayout(d.doc, d.get(i)!));
  if (list.length < 3) return;
  const boxes = list.map((id) => ({ id, b: absBox(d.doc, id) })).sort((a, b) => (axis === 'h' ? a.b.x - b.b.x : a.b.y - b.b.y));
  const all = unionBox(boxes.map((x) => x.b));
  const used = boxes.reduce((s, x) => s + (axis === 'h' ? x.b.w : x.b.h), 0);
  const gap = ((axis === 'h' ? all.w : all.h) - used) / (boxes.length - 1);
  let cur = axis === 'h' ? all.x : all.y;
  for (const { id, b } of boxes) {
    const m = d.mut(id);
    if (axis === 'h') m.x += Math.round(cur - b.x);
    else m.y += Math.round(cur - b.y);
    cur += (axis === 'h' ? b.w : b.h) + gap;
  }
}

export function zorder(d: Draft, ids: string[], how: 'front' | 'back' | 'forward' | 'backward') {
  const byParent = new Map<string, string[]>();
  for (const id of topmost(d.doc, ids)) {
    const p = d.get(id)!.parent;
    byParent.set(p, [...(byParent.get(p) ?? []), id]);
  }
  for (const [p, list] of byParent) {
    const k = d.kids(p);
    const set = new Set(list);
    if (how === 'front' || how === 'back') {
      const rest = k.filter((x) => !set.has(x));
      const moved = k.filter((x) => set.has(x));
      k.splice(0, k.length, ...(how === 'front' ? [...rest, ...moved] : [...moved, ...rest]));
    } else if (how === 'forward') {
      for (let i = k.length - 2; i >= 0; i--) if (set.has(k[i]) && !set.has(k[i + 1])) [k[i], k[i + 1]] = [k[i + 1], k[i]];
    } else {
      for (let i = 1; i < k.length; i++) if (set.has(k[i]) && !set.has(k[i - 1])) [k[i], k[i - 1]] = [k[i - 1], k[i]];
    }
  }
}

/* ---------- components ---------- */

function addOverride(d: Draft, id: string, keys: string[]) {
  const n = d.get(id);
  if (!n?.mainRef && !(n?.type === 'INSTANCE')) return;
  const m = d.mut(id);
  m.overrides = [...new Set([...(m.overrides ?? []), ...keys])];
}

/** Property edits made through the panels. Edits inside an instance are remembered as overrides. */
export function setProps(d: Draft, id: string, patch: Partial<BNode>) {
  const n = d.get(id);
  if (!n) return;
  Object.assign(d.mut(id), patch, unbindFor(n, patch), unbindVars(n, patch));
  if (n.mainRef || n.type === 'INSTANCE') {
    const keys = Object.keys(patch).filter((k) => !['parent', 'children', 'id'].includes(k));
    addOverride(d, id, keys);
  }
}

/** Figma's "Create component" makes one component around the selection; "Create multiple components" (each)
 *  makes one per selected layer. */
export function createComponent(d: Draft, ids: string[], each = false): string[] {
  const list = topmost(d.doc, ids).filter((i) => !insideInstance(d.doc, i));
  if (!list.length) return [];
  if (each && list.length > 1) return list.flatMap((i) => createComponent(d, [i]));
  if (list.length === 1) {
    const n = d.get(list[0])!;
    if (n.type === 'FRAME') {
      d.mut(n.id).type = 'COMPONENT';
      return [n.id];
    }
    if (n.type === 'COMPONENT' || n.type === 'SECTION') return [];
    if (n.type === 'INSTANCE') {
      // Figma wraps an instance in a new component
      const c = wrap(d, [n.id], 'COMPONENT')!;
      d.mut(c).name = nextName(d.doc, 'Component');
      return [c];
    }
    if (n.type === 'GROUP') {
      const kids = [...n.children];
      const c = wrap(d, [n.id], 'COMPONENT')!;
      d.mut(c).name = n.name;
      ungroup(d, [n.id]);
      void kids;
      return [c];
    }
    const c = wrap(d, list, 'COMPONENT')!;
    d.mut(c).name = n.name;
    return [c];
  }
  // several layers → one component around them
  const c = wrap(d, list, 'COMPONENT');
  return c ? [c] : [];
}

export function createInstance(d: Draft, componentId: string, parent: string, x: number, y: number, index?: number): string {
  const comp = d.get(componentId)!;
  const set = d.get(comp.parent);
  const inst: BNode = {
    ...JSON.parse(JSON.stringify(comp)),
    id: uid(),
    type: 'INSTANCE',
    parent,
    x: Math.round(x),
    y: Math.round(y),
    children: [],
    componentId,
    overrides: [],
    description: undefined,
    name: set?.type === 'COMPONENT_SET' ? set.name : comp.name,
  };
  delete inst.mainRef;
  d.add(inst, index);
  syncInstance(d, inst.id);
  return inst.id;
}

const ROOT_KEEP = ['id', 'type', 'parent', 'children', 'x', 'y', 'componentId', 'overrides', 'mainRef', 'name', 'locked', 'absolute', 'link', 'reactions', 'varProps', 'propValues', 'props', 'propRefs'];
const CHILD_KEEP = ['id', 'parent', 'children', 'mainRef', 'overrides'];

function namePath(doc: BoardDoc, root: string, id: string): string {
  const parts: string[] = [];
  let cur = doc.nodes[id];
  while (cur && cur.id !== root) {
    parts.unshift(cur.name);
    cur = doc.nodes[cur.parent];
  }
  return parts.join('/');
}

function syncInstance(d: Draft, instId: string) {
  const inst = d.get(instId);
  if (!inst?.componentId) return;
  const main = d.get(inst.componentId);
  if (!main || main.type !== 'COMPONENT') return;
  const defs = new Map(propsOf(d.doc, main.id).map((p) => [p.id, p]));
  // existing mirrors, by main id and by layer path (so a variant swap keeps text overrides)
  const byRef = new Map<string, BNode>();
  const byPath = new Map<string, BNode>();
  // slot content the instance placed itself (no mirror of the main): kept as it is, with everything inside it
  const ownSlot = new Set<string>();
  for (const id of descendants(d.doc, instId)) {
    const c = d.get(id)!;
    if (!c.mainRef && c.parent !== instId && d.get(c.parent)?.mainRef && d.get(d.get(c.parent)!.mainRef!)?.propRefs?.slot) {
      ownSlot.add(id);
      for (const k of descendants(d.doc, id)) ownSlot.add(k);
    }
  }
  for (const id of descendants(d.doc, instId)) {
    if (ownSlot.has(id)) continue;
    const c = d.get(id)!;
    if (c.mainRef) byRef.set(c.mainRef, c);
    byPath.set(namePath(d.doc, instId, id), c);
  }
  // root: take everything from the main except the instance's own placement & overrides
  const rootOver = new Set(inst.overrides ?? []);
  const r = d.mut(instId);
  for (const [k, v] of Object.entries(main)) {
    if (ROOT_KEEP.includes(k) || rootOver.has(k)) continue;
    (r as unknown as Record<string, unknown>)[k] = JSON.parse(JSON.stringify(v ?? null)) ?? undefined;
  }
  if (!rootOver.has('w')) r.w = main.w;
  if (!rootOver.has('h')) r.h = main.h;
  r.type = 'INSTANCE';
  const used = new Set<string>();
  const build = (mainId: string, parent: string): string => {
    const m = d.get(mainId)!;
    const old = byRef.get(mainId) ?? byPath.get(namePath(d.doc, main.id, mainId));
    const id = old && !used.has(old.id) ? old.id : uid();
    used.add(id);
    const next: BNode = JSON.parse(JSON.stringify(m));
    next.id = id;
    next.parent = parent;
    next.mainRef = mainId;
    next.overrides = old?.overrides ?? [];
    for (const k of next.overrides) (next as unknown as Record<string, unknown>)[k] = (old as unknown as Record<string, unknown>)[k];
    if (next.type === 'INSTANCE' && old?.type === 'INSTANCE' && next.overrides.includes('componentId')) next.componentId = old.componentId;
    // component properties: the instance's value (else the property's default) drives the bound field
    if (m.propRefs) {
      const val = (pid: string | undefined) => (pid ? (inst.propValues?.[pid] ?? defs.get(pid)?.default) : undefined);
      const v = val(m.propRefs.visible);
      if (typeof v === 'boolean') next.visible = v;
      const tx = val(m.propRefs.text);
      if (typeof tx === 'string' && next.type === 'TEXT') next.text = tx;
      const sw = val(m.propRefs.swap);
      if (typeof sw === 'string' && next.type === 'INSTANCE' && d.get(sw)?.type === 'COMPONENT') next.componentId = sw;
    }
    // a slot: the instance's own content when it has some; else the main's content, unless the slot starts empty
    const slotProp = m.propRefs?.slot ? defs.get(m.propRefs.slot) : undefined;
    const own = slotProp ? (d.doc.nodes[id]?.children ?? []).filter((c) => ownSlot.has(c)) : [];
    if (slotProp && own.length) {
      for (const c of own) used.add(c), descendants(d.doc, c).forEach((k) => used.add(k));
      next.children = own;
    } else if (slotProp?.defaultEmpty) next.children = [];
    else next.children = m.children.map((c) => build(c, id));
    // keep object identity when nothing changed
    const prev = d.doc.nodes[id];
    if (prev && JSON.stringify(prev) === JSON.stringify(next)) return id;
    d.doc.nodes[id] = next;
    return id;
  };
  const kids = main.children.map((c) => build(c, instId));
  for (const id of descendants(d.doc, instId)) if (!used.has(id)) delete d.doc.nodes[id];
  r.children = kids;
  void CHILD_KEEP;
}

export function syncInstances(d: Draft) {
  const insts = Object.values(d.doc.nodes).filter((n) => n.type === 'INSTANCE' && n.componentId);
  if (!insts.length) return;
  // instances nested inside components first, so outer instances copy finished trees
  const depth = (id: string) => ancestors(d.doc, id).length;
  for (let pass = 0; pass < 2; pass++) {
    const list = Object.values(d.doc.nodes)
      .filter((n) => n.type === 'INSTANCE' && n.componentId)
      .sort((a, b) => depth(b.id) - depth(a.id));
    for (const n of list) if (d.doc.nodes[n.id]) syncInstance(d, n.id);
  }
}

export function detachInstance(d: Draft, ids: string[]): string[] {
  const out: string[] = [];
  for (const id of ids) {
    const n = d.get(id);
    if (n?.type !== 'INSTANCE') continue;
    const m = d.mut(id);
    m.type = 'FRAME';
    delete m.componentId;
    delete m.overrides;
    delete m.mainRef;
    // its property values only meant something to the component
    delete m.propValues;
    delete m.varProps;
    for (const c of descendants(d.doc, id)) {
      if (d.get(c)?.type === 'INSTANCE' && ancestors(d.doc, c).includes(id)) {
        /* nested instances stay instances */
      }
      const cm = d.mut(c);
      delete cm.mainRef;
      delete cm.overrides;
    }
    out.push(id);
  }
  return out;
}

export function resetInstance(d: Draft, ids: string[]) {
  for (const id of ids) {
    const n = d.get(id);
    if (!n) continue;
    const targets = n.type === 'INSTANCE' ? [id, ...descendants(d.doc, id)] : [id];
    for (const t of targets) {
      const tn = d.get(t)!;
      if (tn.overrides?.length) d.mut(t).overrides = [];
    }
    // property values are overrides too (Figma's Reset all changes clears them)
    if (n.type === 'INSTANCE' && n.propValues) d.mut(id).propValues = undefined;
  }
}

/* ---------- component properties (boolean / text / instance swap) ---------- */

/** Where a main component's properties are defined: its set when it is a variant, else itself. */
export function propOwnerOf(doc: BoardDoc, mainId: string): string | null {
  const m = doc.nodes[mainId];
  if (!m) return null;
  if (m.type === 'COMPONENT_SET') return m.id;
  if (m.type !== 'COMPONENT') return null;
  return doc.nodes[m.parent]?.type === 'COMPONENT_SET' ? m.parent : m.id;
}
export function propsOf(doc: BoardDoc, mainId: string): ComponentProp[] {
  const owner = propOwnerOf(doc, mainId);
  return owner ? (doc.nodes[owner]?.props ?? []) : [];
}
/** The main component a layer belongs to (the layer is inside a main, not inside an instance). */
export function mainOf(doc: BoardDoc, id: string): string | null {
  const self = doc.nodes[id];
  if (!self || self.mainRef) return null; // a mirrored layer belongs to an instance, not a main
  for (const a of ancestors(doc, id)) {
    const n = doc.nodes[a];
    if (!n) break;
    if (n.type === 'INSTANCE' || n.mainRef) return null;
    if (n.type === 'COMPONENT') return a;
  }
  return null;
}

/** Figma's default name for a new property of each type (the create dialog starts with it). */
export const PROP_DEFAULT_NAME: Record<ComponentProp['type'], string> = { BOOLEAN: 'Boolean', TEXT: 'Text', INSTANCE_SWAP: 'Instance', SLOT: 'Slot' };

/** A property name that isn't taken yet on this owner: "Boolean", "Boolean 2"… */
export function freePropName(doc: BoardDoc, ownerId: string, base: string): string {
  const owner = propOwnerOf(doc, ownerId);
  const list = owner ? (doc.nodes[owner]?.props ?? []) : [];
  const taken = new Set([...list.map((p) => p.name), ...(owner && doc.nodes[owner]?.type === 'COMPONENT_SET' ? Object.keys(setProperties(doc, owner)) : [])]);
  let nm = base;
  for (let i = 2; taken.has(nm); i++) nm = `${base} ${i}`;
  return nm;
}

export function addProp(d: Draft, ownerId: string, type: ComponentProp['type'], name?: string, def?: PropValue, extra?: Partial<ComponentProp>, slotLayer = true): ComponentProp | null {
  const owner = propOwnerOf(d.doc, ownerId);
  if (!owner) return null;
  const list = d.get(owner)?.props ?? [];
  const nm = name && !list.some((p) => p.name === name) ? name : freePropName(d.doc, owner, name ?? PROP_DEFAULT_NAME[type]);
  const p: ComponentProp = { ...(extra ?? {}), id: uid(), name: nm, type, default: def ?? (type === 'BOOLEAN' ? true : '') };
  d.mut(owner).props = [...list, p];
  // a slot is a place in the component: Figma adds the slot layer with the property
  if (type === 'SLOT' && slotLayer) {
    const hosts = d.get(owner)!.type === 'COMPONENT_SET' ? d.get(owner)!.children : [owner];
    for (const h of hosts) addSlotLayer(d, h, p);
  }
  return p;
}

/** The slot layer of a new slot property: an empty auto-layout frame at the bottom of the component, bound to it. */
function addSlotLayer(d: Draft, compId: string, p: ComponentProp): string | null {
  const c = d.get(compId);
  if (!c || c.type !== 'COMPONENT') return null;
  const inFlow = c.layout === 'H' || c.layout === 'V';
  const kids = c.children.map((k) => d.get(k)).filter((k): k is BNode => !!k);
  const bottom = kids.reduce((m, k) => Math.max(m, k.y + k.h), 0);
  // in a row it takes a square of the row's height; in a column or a free component, the full width
  const inner = { w: c.w - (inFlow ? c.pad[1] + c.pad[3] : 0), h: c.h - (inFlow ? c.pad[0] + c.pad[2] : 0) };
  const w = c.layout === 'H' ? Math.max(24, inner.h) : Math.max(40, inner.w);
  const slot = makeNode('FRAME', compId, { x: 0, y: inFlow ? 0 : bottom, w, h: c.layout === 'H' ? Math.max(24, inner.h) : 40 }, { name: p.name });
  slot.fills = [];
  slot.layout = 'V';
  slot.sizeV = 'HUG';
  slot.propRefs = { slot: p.id };
  d.add(slot);
  if (!inFlow && bottom + 40 > c.h) d.mut(compId).h = bottom + 40;
  return slot.id;
}

/** Which properties of a main / set some layer actually follows (Figma flags the rest "Not used within component"). */
export function usedProps(doc: BoardDoc, ownerId: string): Set<string> {
  const used = new Set<string>();
  const stack = [ownerId];
  while (stack.length) {
    const n = doc.nodes[stack.pop()!];
    if (!n) continue;
    if (n.id !== ownerId && n.type === 'INSTANCE') {
      // a nested instance's own layers belong to its component, but its swap binding counts
      for (const r of Object.values(n.propRefs ?? {})) if (r) used.add(r);
      continue;
    }
    for (const r of Object.values(n.propRefs ?? {})) if (r) used.add(r);
    stack.push(...n.children);
  }
  return used;
}

/** The layer of an instance that mirrors a slot, and the property it follows. */
export function slotsOfInstance(doc: BoardDoc, instId: string): { layer: string; prop: ComponentProp }[] {
  const inst = doc.nodes[instId];
  if (inst?.type !== 'INSTANCE' || !inst.componentId) return [];
  const defs = new Map(propsOf(doc, inst.componentId).map((p) => [p.id, p]));
  const out: { layer: string; prop: ComponentProp }[] = [];
  const walk = (ids: string[]) => {
    for (const id of ids) {
      const n = doc.nodes[id];
      if (!n || !n.mainRef) continue;
      const pid = doc.nodes[n.mainRef]?.propRefs?.slot;
      const p = pid ? defs.get(pid) : undefined;
      if (p) out.push({ layer: id, prop: p });
      else if (n.type !== 'INSTANCE') walk(n.children);
    }
  };
  walk(inst.children);
  return out;
}

/** Slot content an instance placed itself: the slot layer's children that don't mirror the main. */
export function ownSlotContent(doc: BoardDoc, slotLayer: string): string[] {
  return (doc.nodes[slotLayer]?.children ?? []).filter((c) => doc.nodes[c] && !doc.nodes[c].mainRef);
}

/** Put an instance of a component into an instance's slot (Figma: + on a slot property). */
export function addToSlot(d: Draft, slotLayer: string, componentId: string): string | null {
  const s = d.get(slotLayer);
  if (!s) return null;
  // the first own item replaces the main's default content
  const own = ownSlotContent(d.doc, slotLayer);
  const kids = own.map((k) => d.get(k)!).filter(Boolean);
  const y = s.layout === 'NONE' ? kids.reduce((m, k) => Math.max(m, k.y + k.h), 0) : 0;
  // (the next instance sync drops the main's default content once the slot holds its own)
  return createInstance(d, componentId, slotLayer, 0, y);
}

export function updateProp(d: Draft, ownerId: string, propId: string, patch: Partial<ComponentProp>) {
  const owner = propOwnerOf(d.doc, ownerId);
  if (!owner) return;
  const list = d.get(owner)?.props ?? [];
  d.mut(owner).props = list.map((p) => (p.id === propId ? { ...p, ...patch, id: p.id } : p));
}

export function removeProp(d: Draft, ownerId: string, propId: string) {
  const owner = propOwnerOf(d.doc, ownerId);
  if (!owner) return;
  const list = (d.get(owner)?.props ?? []).filter((p) => p.id !== propId);
  d.mut(owner).props = list.length ? list : undefined;
  // bindings and values that pointed at it go
  for (const n of Object.values(d.doc.nodes)) {
    if (n.propRefs && Object.values(n.propRefs).includes(propId)) {
      const m = d.mut(n.id);
      const refs = { ...m.propRefs };
      for (const k of Object.keys(refs) as (keyof typeof refs)[]) if (refs[k] === propId) delete refs[k];
      m.propRefs = Object.keys(refs).length ? refs : undefined;
    }
    if (n.propValues && propId in n.propValues) {
      const m = d.mut(n.id);
      const vals = { ...m.propValues };
      delete vals[propId];
      m.propValues = Object.keys(vals).length ? vals : undefined;
    }
  }
}

/** Bind a layer's field (visible / text / swap) inside a main component to a property; a new property
 *  takes the layer's current value as its default. */
export function bindProp(d: Draft, layerId: string, field: 'visible' | 'text' | 'swap' | 'slot', propId: string | null): string | null {
  const n = d.get(layerId);
  const main = n ? mainOf(d.doc, layerId) : null;
  if (!n || !main) return null;
  if (propId === null) {
    const m = d.mut(layerId);
    const refs = { ...(m.propRefs ?? {}) };
    delete refs[field];
    m.propRefs = Object.keys(refs).length ? refs : undefined;
    return null;
  }
  let id = propId;
  if (propId === 'new') {
    const type = field === 'visible' ? 'BOOLEAN' : field === 'text' ? 'TEXT' : field === 'slot' ? 'SLOT' : 'INSTANCE_SWAP';
    const def = field === 'visible' ? n.visible : field === 'text' ? (n.text ?? '') : field === 'slot' ? '' : (n.componentId ?? '');
    const p = addProp(d, main, type, field === 'visible' ? `Show ${n.name}` : n.name, def, undefined, false);
    if (!p) return null;
    id = p.id;
  }
  const m = d.mut(layerId);
  m.propRefs = { ...(m.propRefs ?? {}), [field]: id };
  return id;
}

/* ---------- masks ---------- */

/** Figma's Use as mask: one layer masks the siblings above it; several layers get grouped with the
 *  bottom one as the mask. Toggles off when the selection is already a mask. */
export function useAsMask(d: Draft, ids: string[]): string[] {
  const list = topmost(d.doc, ids).filter((i) => d.get(i) && !insideInstance(d.doc, i));
  if (!list.length) return [];
  if (list.length === 1) {
    const m = d.mut(list[0]);
    m.mask = !m.mask;
    if (!m.mask) m.maskType = undefined;
    else if (!m.maskType) m.maskType = 'ALPHA';
    return list;
  }
  const g = wrap(d, list, 'FRAME');
  if (!g) return list;
  const gm = d.mut(g);
  gm.name = 'Mask group';
  gm.fills = [];
  gm.clip = false;
  const bottom = gm.children[0];
  const bm = d.mut(bottom);
  bm.mask = true;
  bm.maskType = 'ALPHA';
  return [g];
}

export function variantProps(name: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of name.split(',')) {
    const [k, v] = part.split('=').map((s) => s.trim());
    if (k && v !== undefined) out[k] = v;
  }
  return out;
}

/** "Property 1=On, Size=Large" ← {Property 1: On, Size: Large} */
export const variantName = (props: Record<string, string>) =>
  Object.entries(props)
    .map(([k, v]) => `${k}=${v}`)
    .join(', ');

/** What the Layers panel shows: a variant by its values ("Frame 18", "On, Large"), anything else by name. */
export function displayName(doc: BoardDoc, n: BNode): string {
  if (n.type === 'COMPONENT' && doc.nodes[n.parent]?.type === 'COMPONENT_SET') {
    const vals = Object.values(variantProps(n.name));
    if (vals.length) return vals.join(', ');
  }
  return n.name;
}

/** Rename from the UI. Typing "On" on a variant sets its first property's value (Figma keeps the
 *  "Property=Value" form); "Property 1=On, Size=Large" sets them all. */
export function renameNode(d: Draft, id: string, name: string) {
  const n = d.get(id);
  if (!n) return;
  let v = name.trim();
  if (!v) return;
  if (n.type === 'COMPONENT' && d.get(n.parent)?.type === 'COMPONENT_SET') {
    const props = variantProps(n.name);
    const keys = Object.keys(props);
    if (!v.includes('=')) {
      const parts = v.split(',').map((s) => s.trim());
      keys.forEach((k, i) => (props[k] = parts[i] ?? props[k]));
      if (!keys.length) props['Property 1'] = v;
      v = variantName(props);
    }
  }
  d.mut(id).name = v;
}

/** The properties of a set and their values, in order: {Property 1: [On, Off]} */
export function setProperties(doc: BoardDoc, setId: string): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const c of doc.nodes[setId]?.children ?? []) {
    for (const [k, v] of Object.entries(variantProps(doc.nodes[c]?.name ?? ''))) {
      (out[k] ??= []).includes(v) || out[k].push(v);
    }
  }
  return out;
}

export function renameVariantProperty(d: Draft, setId: string, from: string, to: string) {
  const t = to.trim();
  if (!t || t === from) return;
  for (const c of d.get(setId)?.children ?? []) {
    const n = d.get(c);
    if (!n) continue;
    const props = variantProps(n.name);
    if (!(from in props)) continue;
    const next: Record<string, string> = {};
    for (const [k, v] of Object.entries(props)) next[k === from ? t : k] = v;
    d.mut(c).name = variantName(next);
  }
}

/** Figma's "+ Add property" (variant): every variant gets the new property with a default value. */
export function addVariantProperty(d: Draft, setId: string): string | null {
  const s = d.get(setId);
  if (s?.type !== 'COMPONENT_SET') return null;
  const existing = Object.keys(setProperties(d.doc, setId));
  let i = existing.length + 1;
  while (existing.includes(`Property ${i}`)) i++;
  const name = `Property ${i}`;
  for (const c of s.children) {
    const n = d.get(c);
    if (!n) continue;
    d.mut(c).name = variantName({ ...variantProps(n.name), [name]: 'Default' });
  }
  return name;
}

export function combineAsVariants(d: Draft, ids: string[]): string | null {
  // variants are named in reading order: the top-left one is the default
  const comps = topmost(d.doc, ids)
    .filter((i) => d.get(i)?.type === 'COMPONENT')
    .sort((a, b) => {
      const pa = absPos(d.doc, a);
      const pb = absPos(d.doc, b);
      return Math.abs(pa.y - pb.y) > 4 ? pa.y - pb.y : pa.x - pb.x;
    });
  if (comps.length < 1) return null;
  const set = wrap(d, comps, 'FRAME');
  if (!set) return null;
  const s = d.mut(set);
  // Figma: "Button/Primary" + "Button/Secondary" → set "Button" with values Primary, Secondary;
  // plain names ("Frame 17", "Frame 18") become the values and the set is "Component N"
  const names = comps.map((c) => d.get(c)!.name);
  const slash = names.every((n) => n.includes('/')) ? names[0].slice(0, names[0].indexOf('/')).trim() : '';
  const shared = slash && names.every((n) => n.startsWith(slash + '/')) ? slash : '';
  const base = shared || (names.every((n) => n.includes('=')) ? names[0].split('=')[0].trim() : '') || nextName(d.doc, 'Component');
  Object.assign(s, makeNode('COMPONENT_SET', s.parent), { id: s.id, parent: s.parent, children: s.children, x: s.x - 20, y: s.y - 20, w: s.w + 40, h: s.h + 40, name: base });
  for (const c of s.children) {
    const cm = d.mut(c);
    cm.x += 20;
    cm.y += 20;
  }
  const used = new Set<string>();
  comps.forEach((c) => {
    const cm = d.mut(c);
    if (cm.name.includes('=')) return;
    let value = shared ? cm.name.slice(shared.length + 1).trim() : cm.name.trim();
    if (!value) value = 'Default';
    let v = value;
    for (let k = 2; used.has(v); k++) v = `${value} ${k}`;
    used.add(v);
    cm.name = `Property 1=${v}`;
  });
  // Figma keeps component properties when components become variants: they move up to the set (properties
  // are read from the set), keeping their ids so every layer bound to them stays bound; same-named
  // properties of the same type across variants become one
  const merged: NonNullable<BNode['props']> = [...(d.get(set)!.props ?? [])];
  const remap = new Map<string, string>();
  for (const c of comps) {
    const cm = d.mut(c);
    for (const pr of cm.props ?? []) {
      const twin = merged.find((m) => m.name === pr.name && m.type === pr.type);
      if (twin) remap.set(pr.id, twin.id);
      else merged.push(pr);
    }
    delete cm.props;
  }
  if (merged.length) d.mut(set).props = merged;
  if (remap.size)
    for (const c of comps) {
      const stack = [c];
      while (stack.length) {
        const id = stack.pop()!;
        const n = d.get(id);
        if (!n) continue;
        if (n.propRefs && Object.values(n.propRefs).some((r) => r && remap.has(r))) {
          const m = d.mut(id);
          m.propRefs = Object.fromEntries(Object.entries(m.propRefs!).map(([k, r]) => [k, r && remap.has(r) ? remap.get(r) : r]));
        }
        stack.push(...(n.children ?? []));
      }
    }
  return set;
}

export function addVariant(d: Draft, setId: string): string | null {
  const s = d.get(setId);
  if (s?.type !== 'COMPONENT_SET' || !s.children.length) return null;
  const last = d.get(s.children[s.children.length - 1])!;
  const count = s.children.length;
  const [id] = duplicate(d, [last.id], { x: 0, y: last.h + 20 });
  const m = d.mut(id);
  const props = variantProps(last.name);
  const first = Object.keys(props)[0] ?? 'Property 1';
  const taken = new Set(setProperties(d.doc, setId)[first] ?? []);
  // Figma counts the new one: the second variant is "Variant2"
  let i = count + 1;
  while (taken.has(`Variant${i}`)) i++;
  m.name = variantName({ ...props, [first]: `Variant${i}` });
  return id;
}

/** Figma's Add variant on a standalone main component: it becomes a set under the component's own name,
 *  holding "Default" (the original) and a new "Variant2" below it. Returns the new variant. */
export function addFirstVariant(d: Draft, compId: string): string | null {
  const c = d.get(compId);
  if (c?.type !== 'COMPONENT' || d.get(c.parent)?.type === 'COMPONENT_SET' || insideInstance(d.doc, compId)) return null;
  const name = c.name;
  const set = combineAsVariants(d, [compId]);
  if (!set) return null;
  d.mut(set).name = name;
  d.mut(compId).name = variantName({ 'Property 1': 'Default' });
  return addVariant(d, set);
}

/* ---------- scale tool ---------- */

export function scaleSubtree(d: Draft, id: string, k: number) {
  const walk = (x: string, root: boolean) => {
    const m = d.mut(x);
    if (!root) {
      m.x *= k;
      m.y *= k;
    }
    m.w *= k;
    m.h *= k;
    m.strokeWeight *= k;
    m.radius *= k;
    if (m.radii) m.radii = m.radii.map((r) => r * k) as [number, number, number, number];
    m.gap *= k;
    m.pad = m.pad.map((p) => p * k) as [number, number, number, number];
    if (m.fontSize) m.fontSize *= k;
    if (m.lineHeight) m.lineHeight *= k;
    m.effects = m.effects.map((e) => ({ ...e, x: e.x * k, y: e.y * k, blur: e.blur * k, spread: e.spread * k }));
    m.children.forEach((c) => walk(c, false));
  };
  walk(id, true);
}

/** Resize a group's children (and their children's boxes) to follow a new group size. */
export function resizeChildrenProportionally(d: Draft, id: string, sx: number, sy: number) {
  for (const c of d.get(id)!.children) {
    const m = d.mut(c);
    m.x *= sx;
    m.y *= sy;
    if (m.type === 'TEXT') {
      m.w *= sx;
      if (sx !== 1 && m.sizeH === 'HUG') m.sizeH = 'FIXED';
    } else {
      m.w *= sx;
      m.h *= sy;
    }
    if (m.type === 'GROUP') resizeChildrenProportionally(d, c, sx, sy);
  }
}

/* ---------- new documents ---------- */

export function newDoc(name = 'Untitled'): BoardDoc {
  const now = new Date().toISOString();
  return {
    id: `b-${uid()}`.toLowerCase().replace(/[^a-z0-9-]/g, ''),
    name,
    pages: [{ id: `p-${uid()}`, name: 'Page 1', children: [], bg: '#F5F5F5' }],
    nodes: {},
    createdAt: now,
    updatedAt: now,
    colorStyles: [],
  };
}

/* ---------- hit testing ---------- */

/** Inverse-rotate a page point into a node's local, unrotated box. */
export function toLocal(doc: BoardDoc, id: string, px: number, py: number): { x: number; y: number } {
  const n = doc.nodes[id];
  const p = absPos(doc, id);
  if (!n.rotation) return { x: px - p.x, y: py - p.y };
  const cx = p.x + n.w / 2;
  const cy = p.y + n.h / 2;
  const a = (-n.rotation * Math.PI) / 180;
  const dx = px - cx;
  const dy = py - cy;
  return { x: dx * Math.cos(a) - dy * Math.sin(a) + n.w / 2, y: dx * Math.sin(a) + dy * Math.cos(a) + n.h / 2 };
}

function hitsSelf(doc: BoardDoc, n: BNode, px: number, py: number, tol: number): boolean {
  const l = toLocal(doc, n.id, px, py);
  if (n.type === 'LINE' || n.type === 'ARROW') {
    // the line runs from (0,0) to (w,h)
    const len2 = n.w * n.w + n.h * n.h || 1;
    const t = Math.max(0, Math.min(1, (l.x * n.w + l.y * n.h) / len2));
    return Math.hypot(l.x - t * n.w, l.y - t * n.h) <= Math.max(tol, n.strokeWeight / 2 + tol / 2);
  }
  const inBox = l.x >= -tol && l.y >= -tol && l.x <= n.w + tol && l.y <= n.h + tol;
  if (!inBox) return false;
  if (n.type === 'ELLIPSE') {
    const rx = n.w / 2 + tol;
    const ry = n.h / 2 + tol;
    return ((l.x - n.w / 2) / rx) ** 2 + ((l.y - n.h / 2) / ry) ** 2 <= 1;
  }
  return true;
}

/** Deepest visible, unlocked node under a page point (topmost in z-order). */
export function hitTest(doc: BoardDoc, pageId: string, px: number, py: number, tol = 0): string[] {
  // returns the ancestry chain [top … leaf]
  const page = doc.pages.find((p) => p.id === pageId);
  if (!page) return [];
  const visit = (ids: string[], chain: string[]): string[] | null => {
    for (let i = ids.length - 1; i >= 0; i--) {
      const n = doc.nodes[ids[i]];
      if (!n || !n.visible || n.locked) continue;
      const self = hitsSelf(doc, n, px, py, tol);
      if (n.clip && isFrameish(n) && !self) continue;
      if (isContainer(n) && n.children.length) {
        const deeper = visit(n.children, [...chain, n.id]);
        if (deeper) return deeper;
      }
      if (self && n.type !== 'GROUP') return [...chain, n.id];
    }
    return null;
  };
  return visit(page.children, []) ?? [];
}

export function nodesInRect(doc: BoardDoc, parent: string, r: Box, contain = false): string[] {
  const out: string[] = [];
  for (const id of childrenOf(doc, parent)) {
    const n = doc.nodes[id];
    if (!n || !n.visible || n.locked) continue;
    const b = absBox(doc, id);
    const touches = b.x < r.x + r.w && b.x + b.w > r.x && b.y < r.y + r.h && b.y + b.h > r.y;
    const inside = b.x >= r.x && b.y >= r.y && b.x + b.w <= r.x + r.w && b.y + b.h <= r.y + r.h;
    if (contain ? inside : touches) out.push(id);
  }
  return out;
}
