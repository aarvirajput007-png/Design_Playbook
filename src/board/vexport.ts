/**
 * Vector export (Figma's SVG and PDF). The layers are turned into one vector scene — shapes with their outlines,
 * fills (solid, gradients, images), strokes, effects, clipping and masks, text with its glyph outlines — and the
 * scene is written out as real SVG elements (this file) or as PDF drawing operators (pdfvec.ts). Geometry comes
 * from the same helpers the canvas draws with (shapes.ts, pathdata.ts, paintgeo.ts) and the text layout from the
 * browser (figma-text.ts), so the file matches the Board.
 */
import { stopsOf, type BNode, type BoardDoc, type Paint } from './types';
import { absBox } from './doc';
import { arcPath, capsOf, lineParts, shapePath } from './shapes';
import { IDENTITY, mul, parsePath, parseTransform, serialize, transformSegs, type Mat, type Seg } from './pathdata';
import { adjustFilter, gradHandles, hasAdjust, imagePlacement, isRadialKind } from './paintgeo';
import { dashesOf, miterLimitOf } from './strokes';
import { smoothShadowLayers } from './render';
import { shapeText } from '../lib/figma-text';
import type { TextNode } from '../lib/figma-tree';

/* ---------- the scene ---------- */

export type Stop = { pos: number; color: string; a: number };
export type VPaint =
  | { k: 'solid'; color: string; a: number; blend?: string }
  | { k: 'linear'; x1: number; y1: number; x2: number; y2: number; stops: Stop[]; blend?: string }
  /** radial / angular / diamond: `m` maps the unit circle (angle 0 along x) onto the layer */
  | { k: 'radial' | 'angular' | 'diamond'; m: Mat; stops: Stop[]; blend?: string }
  /** `m` maps the image's own pixels (0…iw, 0…ih) onto the layer; a tile repeats every `tile` px from the layer's origin */
  | { k: 'image'; img: LoadedImage; m: Mat; a: number; tile?: { w: number; h: number }; adjust?: Paint['adjust']; blend?: string };

export type Prim = { tag: 'rect'; w: number; h: number; r: [number, number, number, number] } | { tag: 'ellipse'; w: number; h: number } | { tag: 'path'; d: string; evenodd?: boolean };

export interface VStroke {
  paints: VPaint[];
  w: number;
  align: 'INSIDE' | 'CENTER' | 'OUTSIDE';
  dash?: number[];
  cap: 'butt' | 'round' | 'square';
  join: 'miter' | 'round' | 'bevel';
  miter: number;
  /** individual sides (t r b l), drawn inside the box as bars */
  sides?: [number, number, number, number];
}

export interface Shadow {
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: string;
  a: number;
  blend?: string;
}

export interface VText {
  lines: { x: number; y: number; text: string }[];
  family: string;
  size: number;
  weight: number;
  italic: boolean;
  /** letter spacing in px */
  ls: number;
  /** glyph outlines in the layer's coordinates (null when the font file could not be had) */
  glyphs: string | null;
  deco: { x: number; y: number; w: number; h: number }[];
}

export interface VNode {
  id: string;
  name: string;
  type: BNode['type'];
  /** layer → export coordinates */
  M: Mat;
  w: number;
  h: number;
  opacity: number;
  blend?: string;
  prim: Prim | null;
  fills: VPaint[];
  stroke?: VStroke;
  /** shapes filled with the stroke's paints (line end points) */
  solids?: string;
  text?: VText;
  /** icon markup that could not be turned into shapes */
  raw?: string;
  clip: boolean;
  drops: Shadow[];
  inners: Shadow[];
  blur: number;
  groups: { mask: VNode | null; maskType: 'ALPHA' | 'VECTOR' | 'LUMINANCE'; items: VNode[] }[];
}

export interface Scene {
  w: number;
  h: number;
  items: VNode[];
}

export interface LoadedImage {
  /** a data: URL (an exported file must not depend on the app's server) */
  url: string;
  iw: number;
  ih: number;
  el: HTMLImageElement;
}

const images = new Map<string, Promise<LoadedImage | null>>();
export function loadImage(src: string): Promise<LoadedImage | null> {
  let p = images.get(src);
  if (!p) {
    p = (async () => {
      try {
        let url = src;
        if (!src.startsWith('data:')) {
          const r = await fetch(src);
          if (!r.ok) return null;
          const b = await r.blob();
          url = await new Promise<string>((ok, fail) => {
            const fr = new FileReader();
            fr.onload = () => ok(String(fr.result));
            fr.onerror = () => fail(fr.error);
            fr.readAsDataURL(b);
          });
        }
        const el = new Image();
        el.src = url;
        await el.decode();
        return { url, iw: el.naturalWidth || 1, ih: el.naturalHeight || 1, el };
      } catch {
        return null;
      }
    })();
    images.set(src, p);
  }
  return p;
}

const lineLike = (n: BNode) => n.type === 'LINE' || n.type === 'ARROW';

/** The layer's own transform (position, rotation about its centre, flips), as the canvas applies it. */
export function nodeMatrix(n: BNode, x = n.x, y = n.y, turn = true): Mat {
  let m: Mat = [1, 0, 0, 1, x, y];
  const rot = turn ? n.rotation || 0 : 0;
  if (rot || n.flipX || n.flipY) {
    const cx = n.w / 2;
    const cy = lineLike(n) ? 0 : n.h / 2;
    m = mul(m, [1, 0, 0, 1, cx, cy]);
    if (rot) {
      const a = (rot * Math.PI) / 180;
      m = mul(m, [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0]);
    }
    if (n.flipX) m = mul(m, [-1, 0, 0, 1, 0, 0]);
    if (n.flipY) m = mul(m, [1, 0, 0, -1, 0, 0]);
    m = mul(m, [1, 0, 0, 1, -cx, -cy]);
  }
  return m;
}

export function invert(m: Mat): Mat {
  const det = m[0] * m[3] - m[1] * m[2] || 1e-12;
  const a = m[3] / det;
  const b = -m[1] / det;
  const c = -m[2] / det;
  const d = m[0] / det;
  return [a, b, c, d, -(a * m[4] + c * m[5]), -(b * m[4] + d * m[5])];
}

const sorted = (p: Paint, k = 1): Stop[] => {
  const pk = p.stops?.length ? p.opacity : 1;
  return stopsOf(p)
    .slice()
    .sort((a, b) => a.pos - b.pos)
    .map((s) => ({ pos: Math.max(0, Math.min(1, s.pos)), color: s.color, a: s.opacity * pk * k }));
};

async function vpaint(p: Paint, w: number, h: number): Promise<VPaint | null> {
  if (!p.visible) return null;
  const blend = p.blend && p.blend !== 'normal' ? p.blend : undefined;
  if (p.type === 'SOLID') return { k: 'solid', color: p.color, a: p.opacity, blend };
  if (p.type === 'LINEAR') {
    const W = w || 1;
    const H = h || 1;
    const [a, b, c] = gradHandles(p, W, H);
    if (!isRadialKind(p)) return { k: 'linear', x1: a.x * W, y1: a.y * H, x2: b.x * W, y2: b.y * H, stops: sorted(p), blend };
    const C = { x: a.x * W, y: a.y * H };
    const m: Mat = [b.x * W - C.x, b.y * H - C.y, c.x * W - C.x, c.y * H - C.y, C.x, C.y];
    return { k: p.gradient === 'RADIAL' ? 'radial' : p.gradient === 'ANGULAR' ? 'angular' : 'diamond', m, stops: sorted(p), blend };
  }
  if (p.type === 'IMAGE' && p.src) {
    const img = await loadImage(p.src);
    if (!img) return null;
    const adjust = hasAdjust(p) ? p.adjust : undefined;
    if (p.fit === 'TILE') {
      const k = p.scale ?? 1;
      return { k: 'image', img, m: [k, 0, 0, k, 0, 0], a: p.opacity, tile: { w: img.iw * k, h: img.ih * k }, adjust, blend };
    }
    const pl = imagePlacement(p, w, h, img.iw, img.ih);
    // the unrotated element at (left, top, ew, eh), turned about its centre
    let m: Mat = [1, 0, 0, 1, pl.left + pl.ew / 2, pl.top + pl.eh / 2];
    if (pl.rot) {
      const r = (pl.rot * Math.PI) / 180;
      m = mul(m, [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0]);
    }
    m = mul(m, [pl.ew / img.iw, 0, 0, pl.eh / img.ih, -pl.ew / 2, -pl.eh / 2]);
    return { k: 'image', img, m, a: p.opacity, adjust, blend };
  }
  return null; // patterns are not exported
}

async function vpaints(ps: Paint[], w: number, h: number): Promise<VPaint[]> {
  const out: VPaint[] = [];
  for (const p of ps) {
    const v = await vpaint(p, w, h);
    if (v) out.push(v);
  }
  return out;
}

const n3 = (v: number) => {
  const r = Math.round(v * 1000) / 1000;
  return Object.is(r, -0) ? '0' : String(r);
};

/** A rectangle with a radius per corner (tl tr br bl), clamped as Figma does. */
export function rrectPath(x: number, y: number, w: number, h: number, r: [number, number, number, number]): string {
  const max = Math.max(0, Math.min(w, h) / 2);
  const [a, b, c, d] = r.map((v) => Math.max(0, Math.min(v, max)));
  if (!a && !b && !c && !d) return `M${n3(x)} ${n3(y)}H${n3(x + w)}V${n3(y + h)}H${n3(x)}Z`;
  const arc = (rr: number, ex: number, ey: number) => (rr ? `A${n3(rr)} ${n3(rr)} 0 0 1 ${n3(ex)} ${n3(ey)}` : '');
  return `M${n3(x + a)} ${n3(y)}H${n3(x + w - b)}${arc(b, x + w, y + b)}V${n3(y + h - c)}${arc(c, x + w - c, y + h)}H${n3(x + d)}${arc(d, x, y + h - d)}V${n3(y + a)}${arc(a, x + a, y)}Z`;
}

/** The outline as path data, in the layer's coordinates. */
export function primPath(p: Prim, inset = 0): string {
  if (p.tag === 'path') return p.d;
  if (p.tag === 'ellipse') {
    const rx = Math.max(0, p.w / 2 - inset);
    const ry = Math.max(0, p.h / 2 - inset);
    const cx = p.w / 2;
    const cy = p.h / 2;
    return `M${n3(cx - rx)} ${n3(cy)}A${n3(rx)} ${n3(ry)} 0 1 0 ${n3(cx + rx)} ${n3(cy)}A${n3(rx)} ${n3(ry)} 0 1 0 ${n3(cx - rx)} ${n3(cy)}Z`;
  }
  return rrectPath(inset, inset, Math.max(0, p.w - 2 * inset), Math.max(0, p.h - 2 * inset), p.r.map((v) => Math.max(0, v - inset)) as [number, number, number, number]);
}

function shadowsOf(n: BNode, inner: boolean): Shadow[] {
  const out: Shadow[] = [];
  for (const e of n.effects) {
    if (!e.visible) continue;
    const blend = e.blend && e.blend !== 'normal' && e.blend !== 'pass-through' ? e.blend : undefined;
    if (!inner && e.type === 'DROP_SHADOW') out.push({ x: e.x, y: e.y, blur: e.blur, spread: e.spread, color: e.color, a: e.opacity, blend });
    if (inner && e.type === 'INNER_SHADOW') out.push({ x: e.x, y: e.y, blur: e.blur, spread: e.spread, color: e.color, a: e.opacity, blend });
    if (!inner && e.type === 'SMOOTH_SHADOW') for (const l of smoothShadowLayers(e)) out.push({ x: l.x, y: l.y, blur: l.blur, spread: 0, color: e.color, a: l.alpha });
  }
  return out;
}

/* ---------- icons (raw SVG) as shapes ---------- */

type IconPart = { d: string; fill: string | null; fillA: number; stroke: string | null; strokeA: number; sw: number; cap: VStroke['cap']; join: VStroke['join']; evenodd: boolean };

/** Simple icon markup (paths and basic shapes, no gradients / images / text) as shapes in a w×h box; null when the
 *  markup uses anything else. */
function iconParts(svg: string, w: number, h: number, color: string): IconPart[] | null {
  let doc: Document;
  try {
    doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
  } catch {
    return null;
  }
  const root = doc.documentElement;
  if (!root || root.nodeName !== 'svg' || doc.querySelector('parsererror')) return null;
  const vb = (root.getAttribute('viewBox') ?? '').split(/[\s,]+/).map(Number);
  const [vx, vy, vw, vh] = vb.length === 4 && vb.every(Number.isFinite) ? vb : [0, 0, parseFloat(root.getAttribute('width') ?? '') || w, parseFloat(root.getAttribute('height') ?? '') || h];
  const par = root.getAttribute('preserveAspectRatio') ?? '';
  let base: Mat;
  if (par.startsWith('none')) base = [w / (vw || 1), 0, 0, h / (vh || 1), (-vx * w) / (vw || 1), (-vy * h) / (vh || 1)];
  else {
    const k = Math.min(w / (vw || 1), h / (vh || 1));
    base = [k, 0, 0, k, (w - vw * k) / 2 - vx * k, (h - vh * k) / 2 - vy * k];
  }
  const out: IconPart[] = [];
  const paintOf = (v: string | null) => (v == null ? undefined : v === 'none' ? null : v === 'currentColor' ? color : v);
  type Inh = { fill: string | null; stroke: string | null; sw: number; cap: VStroke['cap']; join: VStroke['join']; op: number; fop: number; sop: number; evenodd: boolean };
  let ok = true;
  const walk = (el: Element, m: Mat, inh: Inh) => {
    const style = (el.getAttribute('style') ?? '').split(';').reduce<Record<string, string>>((o, kv) => {
      const [k, v] = kv.split(':').map((s) => s?.trim());
      if (k && v) o[k] = v;
      return o;
    }, {});
    const at = (k: string) => style[k] ?? el.getAttribute(k);
    const fill = paintOf(at('fill'));
    const stroke = paintOf(at('stroke'));
    if ((fill && fill.startsWith('url')) || (stroke && stroke.startsWith('url'))) ok = false;
    const me: Inh = {
      fill: fill === undefined ? inh.fill : fill,
      stroke: stroke === undefined ? inh.stroke : stroke,
      sw: at('stroke-width') != null ? parseFloat(at('stroke-width')!) || 0 : inh.sw,
      cap: (at('stroke-linecap') as VStroke['cap']) ?? inh.cap,
      join: ((at('stroke-linejoin') === 'miter-clip' || at('stroke-linejoin') === 'arcs' ? 'miter' : at('stroke-linejoin')) as VStroke['join']) ?? inh.join,
      op: inh.op * (at('opacity') != null ? parseFloat(at('opacity')!) : 1),
      fop: at('fill-opacity') != null ? parseFloat(at('fill-opacity')!) : inh.fop,
      sop: at('stroke-opacity') != null ? parseFloat(at('stroke-opacity')!) : inh.sop,
      evenodd: at('fill-rule') ? at('fill-rule') === 'evenodd' : inh.evenodd,
    };
    const mm = mul(m, parseTransform(el.getAttribute('transform')));
    const num = (k: string) => parseFloat(el.getAttribute(k) ?? '0') || 0;
    let d: string | null = null;
    switch (el.nodeName) {
      case 'svg':
      case 'g':
        for (const c of el.children) walk(c, mm, me);
        return;
      case 'title':
      case 'desc':
      case 'defs':
        if (el.nodeName === 'defs' && el.children.length) ok = false;
        return;
      case 'path':
        d = el.getAttribute('d');
        break;
      case 'circle': {
        const r = num('r');
        d = `M${num('cx') - r} ${num('cy')}A${r} ${r} 0 1 0 ${num('cx') + r} ${num('cy')}A${r} ${r} 0 1 0 ${num('cx') - r} ${num('cy')}Z`;
        break;
      }
      case 'ellipse': {
        const rx = num('rx');
        const ry = num('ry');
        d = `M${num('cx') - rx} ${num('cy')}A${rx} ${ry} 0 1 0 ${num('cx') + rx} ${num('cy')}A${rx} ${ry} 0 1 0 ${num('cx') - rx} ${num('cy')}Z`;
        break;
      }
      case 'rect': {
        const rx = el.hasAttribute('rx') ? num('rx') : num('ry');
        d = rrectPath(num('x'), num('y'), num('width'), num('height'), [rx, rx, rx, rx]);
        break;
      }
      case 'line':
        d = `M${num('x1')} ${num('y1')}L${num('x2')} ${num('y2')}`;
        break;
      case 'polyline':
      case 'polygon': {
        const p = (el.getAttribute('points') ?? '').trim().split(/[\s,]+/).map(Number);
        const pts: string[] = [];
        for (let i = 0; i + 1 < p.length; i += 2) pts.push(`${p[i]} ${p[i + 1]}`);
        d = `M${pts.join('L')}${el.nodeName === 'polygon' ? 'Z' : ''}`;
        break;
      }
      default:
        ok = false;
        return;
    }
    if (!d) return;
    const k = Math.sqrt(Math.abs(mm[0] * mm[3] - mm[1] * mm[2]));
    out.push({ d: serialize(transformSegs(parsePath(d), mm)), fill: me.fill, fillA: me.op * me.fop, stroke: me.stroke, strokeA: me.op * me.sop, sw: me.sw * k, cap: me.cap ?? 'butt', join: me.join ?? 'miter', evenodd: me.evenodd });
  };
  walk(root, base, { fill: '#000000', stroke: null, sw: 1, cap: 'butt', join: 'miter', op: 1, fop: 1, sop: 1, evenodd: false });
  if (!ok) return null;
  for (const p of out) {
    // colour words and rgb() pass through as they are; only hex and named colours are kept (others fail the parse)
    for (const c of [p.fill, p.stroke]) if (c && !/^#|^rgb|^[a-z]+$/i.test(c)) return null;
  }
  return out;
}

const cssColorHex = (() => {
  let g: CanvasRenderingContext2D | null = null;
  return (c: string): { hex: string; a: number } => {
    if (/^#[0-9a-f]{6}$/i.test(c)) return { hex: c, a: 1 };
    g ??= document.createElement('canvas').getContext('2d');
    if (!g) return { hex: '#000000', a: 1 };
    g.fillStyle = '#000';
    g.fillStyle = c;
    const v = String(g.fillStyle);
    if (v.startsWith('#')) return { hex: v, a: 1 };
    const m = v.match(/rgba?\(([^)]+)\)/);
    if (!m) return { hex: '#000000', a: 1 };
    const p = m[1].split(',').map((s) => parseFloat(s));
    return { hex: `#${p.slice(0, 3).map((x) => Math.round(x).toString(16).padStart(2, '0')).join('')}`, a: p[3] ?? 1 };
  };
})();

/* ---------- text ---------- */

async function textOf(n: BNode): Promise<VText> {
  const size = n.fontSize ?? 16;
  const family = n.fontFamily ?? 'Inter';
  const weight = n.fontWeight ?? 400;
  const ls = ((n.letterSpacing ?? 0) / 100) * size;
  const text = n.textCase === 'LOWER' ? (n.text ?? '').toLowerCase() : (n.text ?? '');
  const tn = { t: 'text', name: n.name, x: 0, y: 0, w: n.w, h: n.h, sizeH: n.sizeH, sizeV: n.sizeV, runs: [{ text, size, weight, italic: !!n.italic, color: { r: 0, g: 0, b: 0, a: 1 }, underline: !!n.underline, strike: !!n.strike }], family, line: n.lineHeight ?? null, tracking: ls, align: n.textAlign === 'JUSTIFY' ? 'LEFT' : (n.textAlign ?? 'LEFT'), upper: n.textCase === 'UPPER', truncate: !!n.truncate } as unknown as TextNode;
  const shown = n.textCase === 'UPPER' ? text.toUpperCase() : text;
  const shaped = text.trim() ? await shapeText(tn).catch(() => null) : null;
  const vt: VText = { lines: [], family, size, weight, italic: !!n.italic, ls, glyphs: null, deco: [] };
  if (shaped) {
    const last = shaped.baselines[shaped.baselines.length - 1];
    const contentH = last ? last.lineY + last.lineHeight : 0;
    const dy = n.textAlignV === 'CENTER' ? (n.h - contentH) / 2 : n.textAlignV === 'BOTTOM' ? n.h - contentH : 0;
    const cut = shaped.truncationStartIndex;
    let d = '';
    shaped.glyphs.forEach((g, i) => {
      if (cut >= 0 && i >= cut) return;
      d += glyphPath(g.blob, g.x, g.y + dy, g.fontSize);
    });
    vt.glyphs = d;
    for (const b of shaped.baselines) {
      let t = shown.slice(b.firstCharacter, b.endCharacter).replace(/\n/g, '');
      if (cut >= 0) {
        const ell = shaped.glyphs[cut - 1];
        const keep = cut - 1 > 0 ? shaped.glyphs[cut - 2].firstCharacter + 1 : 0;
        if (ell) t = shown.slice(b.firstCharacter, keep) + '…';
      }
      vt.lines.push({ x: b.position.x, y: b.position.y + dy, text: t });
    }
    for (const dd of shaped.decorations) for (const r of dd.rects) vt.deco.push({ x: r.x, y: r.y + dy, w: r.w, h: r.h });
    return vt;
  }
  // no font file: lines from the browser, drawn as <text> (and in a standard font in a PDF)
  const box = document.createElement('div');
  const wrap = n.sizeH !== 'HUG' || !!n.shrink;
  box.style.cssText = `position:fixed;left:-40000px;top:0;width:${wrap ? `${n.w}px` : 'max-content'};white-space:${wrap ? 'pre-wrap' : 'pre'};overflow-wrap:break-word;font-family:${JSON.stringify(family)},ui-sans-serif,system-ui,sans-serif;font-size:${size}px;font-weight:${weight};font-style:${n.italic ? 'italic' : 'normal'};line-height:${n.lineHeight ? `${n.lineHeight}px` : 'normal'};letter-spacing:${ls}px;text-align:${(n.textAlign ?? 'LEFT').toLowerCase()}`;
  const probe = document.createElement('span');
  probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
  const span = document.createElement('span');
  span.textContent = shown;
  box.append(probe, span);
  document.body.appendChild(box);
  try {
    const o = box.getBoundingClientRect();
    const t = span.firstChild as Text | null;
    const rg = document.createRange();
    const rows: { top: number; x: number; s: number; e: number }[] = [];
    for (let i = 0; t && i < t.length; i++) {
      rg.setStart(t, i);
      rg.setEnd(t, i + 1);
      const q = [...rg.getClientRects()].find((r) => r.width > 0 || r.height > 0);
      if (!q || t.data[i] === '\n') continue;
      const row = rows.find((r) => Math.abs(r.top - (q.top - o.top)) < 2);
      if (row) (row.e = i + 1), (row.x = Math.min(row.x, q.left - o.left));
      else rows.push({ top: q.top - o.top, x: q.left - o.left, s: i, e: i + 1 });
    }
    rows.sort((a, b) => a.top - b.top);
    const base = probe.getBoundingClientRect().top - o.top - (rows[0]?.top ?? 0);
    const contentH = o.height;
    const dy = n.textAlignV === 'CENTER' ? (n.h - contentH) / 2 : n.textAlignV === 'BOTTOM' ? n.h - contentH : 0;
    for (const r of rows) vt.lines.push({ x: r.x, y: r.top + base + dy, text: shown.slice(r.s, r.e) });
  } finally {
    box.remove();
  }
  return vt;
}

/** Figma's glyph blob (em units, y up) as path data at a baseline point. */
function glyphPath(blob: Uint8Array, x: number, y: number, size: number): string {
  const dv = new DataView(blob.buffer, blob.byteOffset, blob.byteLength);
  let at = 0;
  let d = '';
  const P = () => {
    const ex = dv.getFloat32(at, true);
    const ey = dv.getFloat32(at + 4, true);
    at += 8;
    return `${n3(x + ex * size)} ${n3(y - ey * size)}`;
  };
  while (at < blob.length) {
    const c = blob[at++];
    if (c === 0) d += 'Z';
    else if (c === 1) d += `M${P()}`;
    else if (c === 2) d += `L${P()}`;
    else if (c === 4) d += `C${P()} ${P()} ${P()}`;
    else break;
  }
  return d === 'Z' ? '' : d;
}

/* ---------- building the scene ---------- */

async function build(doc: BoardDoc, n: BNode, M: Mat): Promise<VNode | null> {
  if (!n.visible || n.type === 'SLICE') return null;
  const w = n.w;
  const h = lineLike(n) ? 0 : n.h;
  const v: VNode = { id: n.id, name: n.name, type: n.type, M, w, h, opacity: n.opacity ?? 1, blend: n.blend && n.blend !== 'pass-through' && n.blend !== 'normal' ? n.blend : undefined, prim: null, fills: [], clip: false, drops: shadowsOf(n, false), inners: shadowsOf(n, true), blur: 0, groups: [] };
  for (const e of n.effects) if (e.visible && e.type === 'LAYER_BLUR') v.blur = Math.max(v.blur, e.blur);
  const strokePaints = n.strokeWeight > 0 ? await vpaints(n.strokes, w, h) : [];
  const dash = dashesOf(n) ?? undefined;
  const cap: VStroke['cap'] = n.strokeCap === 'ROUND' ? 'round' : n.strokeCap === 'SQUARE' ? 'square' : 'butt';
  const join: VStroke['join'] = n.strokeJoin === 'ROUND' ? 'round' : n.strokeJoin === 'BEVEL' ? 'bevel' : 'miter';
  const stroke = (align: VStroke['align']): VStroke | undefined => (strokePaints.length ? { paints: strokePaints, w: n.strokeWeight, align, dash, cap, join, miter: miterLimitOf(n.strokeMiter) } : undefined);

  if (n.type === 'TEXT') {
    v.fills = await vpaints(n.fills, w, h);
    v.text = await textOf(n);
    return v;
  }
  if (n.svg) {
    const f = n.fills.filter((p) => p.visible).slice(-1)[0];
    const color = f ? f.color : '#000000';
    const parts = iconParts(n.svg, w, h, color);
    if (!parts) {
      v.raw = n.svg.replace(/currentColor/g, color);
      if (f && f.opacity < 1) v.opacity *= f.opacity;
      return v;
    }
    const fa = f ? f.opacity : 1;
    // each piece of the icon becomes a shape of its own inside the layer
    const items: VNode[] = parts.map((p, i) => {
      const fc = p.fill ? cssColorHex(p.fill) : null;
      const sc = p.stroke ? cssColorHex(p.stroke) : null;
      return {
        ...v,
        id: `${n.id}-${i}`,
        name: `${n.name} ${i + 1}`,
        opacity: 1,
        blend: undefined,
        drops: [],
        inners: [],
        blur: 0,
        groups: [],
        prim: { tag: 'path', d: p.d, evenodd: p.evenodd },
        fills: fc ? [{ k: 'solid', color: fc.hex, a: fc.a * p.fillA * fa }] : [],
        stroke: sc && p.sw > 0 ? { paints: [{ k: 'solid', color: sc.hex, a: sc.a * p.strokeA * fa }], w: p.sw, align: 'CENTER', cap: p.cap, join: p.join, miter: 4 } : undefined,
      };
    });
    v.groups = [{ mask: null, maskType: 'ALPHA', items }];
    return v;
  }
  if (lineLike(n)) {
    const parts = lineParts(Math.max(n.w, 0), n.strokeWeight, capsOf(n));
    const st = stroke('CENTER');
    if (st) {
      v.prim = { tag: 'path', d: parts.body };
      v.stroke = st;
      if (parts.open) {
        v.groups = [{ mask: null, maskType: 'ALPHA', items: [{ ...v, id: `${n.id}-head`, opacity: 1, blend: undefined, drops: [], inners: [], blur: 0, groups: [], prim: { tag: 'path', d: parts.open }, fills: [], stroke: { ...st, dash: undefined, cap: 'round', join: 'round' } }] }];
      }
      v.solids = parts.solid || undefined;
    }
    return v;
  }
  v.fills = await vpaints(n.fills, w, h);
  if (n.type === 'ELLIPSE') {
    const d = arcPath(n);
    v.prim = d ? { tag: 'path', d, evenodd: true } : { tag: 'ellipse', w, h };
  } else if (n.type === 'POLYGON' || n.type === 'STAR') {
    v.prim = { tag: 'path', d: shapePath(n) ?? '' };
  } else if (n.type === 'VECTOR') {
    const [vw, vh] = n.viewBox ?? [w, h];
    v.prim = { tag: 'path', d: serialize(transformSegs(parsePath(n.path ?? ''), [w / (vw || 1), 0, 0, h / (vh || 1), 0, 0])), evenodd: n.fillRule === 'evenodd' };
  } else {
    const r = n.radii ?? [n.radius, n.radius, n.radius, n.radius];
    v.prim = { tag: 'rect', w, h, r: [...r] as [number, number, number, number] };
    v.clip = !!n.clip && n.type !== 'SECTION' && n.type !== 'GROUP';
  }
  v.stroke = stroke(n.strokeAlign ?? 'INSIDE');
  if (v.stroke && n.strokeSides && v.prim.tag === 'rect') v.stroke.sides = n.strokeSides;
  // children in draw order, grouped under masks (a mask clips the siblings above it)
  const kids = n.reverseZ && n.layout !== 'NONE' && !n.children.some((c) => doc.nodes[c]?.mask) ? [...n.children].reverse() : n.children;
  let cur: VNode['groups'][number] = { mask: null, maskType: 'ALPHA', items: [] };
  for (const cid of kids) {
    const c = doc.nodes[cid];
    if (!c) continue;
    const cm = mul(M, nodeMatrix(c));
    if (c.mask && c.visible) {
      if (cur.items.length || cur.mask) v.groups.push(cur);
      cur = { mask: await build(doc, c, cm), maskType: c.maskType ?? 'ALPHA', items: [] };
      continue;
    }
    const k = await build(doc, c, cm);
    if (k) cur.items.push(k);
  }
  if (cur.items.length) v.groups.push(cur);
  return v;
}

/** The scene for one export: the layer itself, or everything on the page inside its box (`region`). */
export async function buildScene(doc: BoardDoc, id: string, region: boolean): Promise<Scene> {
  const n = doc.nodes[id];
  if (!n) throw new Error('Layer not found');
  const w = Math.max(1, Math.ceil(n.w));
  const h = Math.max(1, Math.ceil(n.h || 1));
  if (!region && n.type !== 'SLICE') {
    // the layer at the origin, upright (Figma exports a layer in its own box)
    const root = await build(doc, n, nodeMatrix(n, 0, 0, false));
    return { w, h, items: root ? [root] : [] };
  }
  const box = absBox(doc, id);
  let page: string | undefined;
  for (let c: BNode | undefined = n; c; c = doc.nodes[c.parent]) page = c.parent;
  const pg = doc.pages.find((p) => p.id === page);
  const items: VNode[] = [];
  for (const rid of pg?.children ?? []) {
    const r = doc.nodes[rid];
    if (!r || !r.visible || r.type === 'SLICE') continue;
    const b = absBox(doc, rid);
    if (b.x > box.x + box.w || b.x + b.w < box.x || b.y > box.y + box.h || b.y + b.h < box.y) continue;
    const v = await build(doc, r, nodeMatrix(r, r.x - box.x, r.y - box.y));
    if (v) items.push(v);
  }
  return { w, h, items };
}

/* ---------- bounds ---------- */

export type Box = { x0: number; y0: number; x1: number; y1: number };
const pt = (m: Mat, x: number, y: number): [number, number] => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

/** The node's drawn area in export coordinates (its box, its unclipped children, stroke and shadows). */
export function boundsOf(v: VNode, withFx = true): Box {
  let b: Box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const add = (x: number, y: number) => {
    b.x0 = Math.min(b.x0, x);
    b.y0 = Math.min(b.y0, y);
    b.x1 = Math.max(b.x1, x);
    b.y1 = Math.max(b.y1, y);
  };
  const sw = v.stroke ? v.stroke.w * (v.stroke.align === 'INSIDE' ? 0 : v.stroke.align === 'CENTER' ? 0.5 : 1) + (v.type === 'LINE' || v.type === 'ARROW' ? v.stroke.w * 4 + 6 : 0) : 0;
  let bx = { x: 0, y: 0, w: v.w, h: v.h };
  if (v.prim?.tag === 'path' || v.text) {
    const segs = parsePath(v.prim?.tag === 'path' ? v.prim.d : '');
    const pb = segs.length ? boundsFromSegs(segs) : null;
    if (pb) bx = { x: Math.min(0, pb.x), y: Math.min(0, pb.y), w: Math.max(v.w, pb.x + pb.w) - Math.min(0, pb.x), h: Math.max(v.h, pb.y + pb.h) - Math.min(0, pb.y) };
    if (v.text) bx = { x: -v.text.size, y: -v.text.size, w: v.w + 2 * v.text.size, h: v.h + 2 * v.text.size };
  }
  for (const [x, y] of [
    [bx.x - sw, bx.y - sw],
    [bx.x + bx.w + sw, bx.y - sw],
    [bx.x + bx.w + sw, bx.y + bx.h + sw],
    [bx.x - sw, bx.y + bx.h + sw],
  ])
    add(...pt(v.M, x, y));
  if (!v.clip)
    for (const g of v.groups)
      for (const k of g.items) {
        const kb = boundsOf(k, withFx);
        add(kb.x0, kb.y0);
        add(kb.x1, kb.y1);
      }
  if (withFx) {
    let e = v.blur * 1.5;
    for (const s of [...v.drops]) e = Math.max(e, s.blur * 1.5 + Math.abs(s.spread) + Math.max(Math.abs(s.x), Math.abs(s.y)));
    b = { x0: b.x0 - e, y0: b.y0 - e, x1: b.x1 + e, y1: b.y1 + e };
  }
  return b;
}

function boundsFromSegs(segs: Seg[]) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const s of segs) {
    if (s.c === 'Z') continue;
    const xs = s.c === 'C' ? [s.x1, s.x2, s.x] : [s.x];
    const ys = s.c === 'C' ? [s.y1, s.y2, s.y] : [s.y];
    for (const x of xs) (x0 = Math.min(x0, x)), (x1 = Math.max(x1, x));
    for (const y of ys) (y0 = Math.min(y0, y)), (y1 = Math.max(y1, y));
  }
  return isFinite(x0) ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
}

/* ---------- SVG ---------- */

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const hex = (c: string) => {
  const h = c.replace('#', '');
  const full = h.length === 3 ? h.split('').map((x) => x + x).join('') : h.padEnd(6, '0').slice(0, 6);
  return `#${full.toUpperCase()}`;
};
const rgb01 = (c: string) => {
  const h = hex(c).slice(1);
  return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];
};
const matStr = (m: Mat) => `matrix(${m.map(n3).join(' ')})`;
const isTranslate = (m: Mat) => Math.abs(m[0] - 1) < 1e-9 && Math.abs(m[3] - 1) < 1e-9 && Math.abs(m[1]) < 1e-9 && Math.abs(m[2]) < 1e-9;

export interface SvgOpts {
  includeId?: boolean;
  outlineText?: boolean;
  /** only this effect of the top node, for a PDF's rasterised shadows */
  fxOnly?: 'drop' | 'inner';
}

class SvgOut {
  defs: string[] = [];
  count = 0;
  ids = new Map<string, number>();
  constructor(public o: SvgOpts) {}
  uid(kind: string) {
    return `${kind}${this.count++}`;
  }
  /** Figma's ids: the layer name, made unique with _2, _3 … */
  layerId(name: string) {
    const base = name.trim() || 'Layer';
    const c = (this.ids.get(base) ?? 0) + 1;
    this.ids.set(base, c);
    return c === 1 ? base : `${base}_${c}`;
  }
}

type Frame = { off: Mat; tr: string; base: Mat };
/** How a layer's elements are placed: an upright layer has its offset baked into the coordinates (as Figma
 *  writes them), a turned or flipped one gets a transform attribute. */
const frameOf = (T: Mat): Frame => (isTranslate(T) ? { off: [1, 0, 0, 1, T[4], T[5]], tr: '', base: T } : { off: IDENTITY, tr: ` transform="${matStr(T)}"`, base: T });
const subFrame = (F: Frame, x: number, y: number) => frameOf(mul(F.base, [1, 0, 0, 1, x, y]));

/** A shape element in the frame's coordinates. */
function shapeEl(p: Prim, F: Frame, attrs: string, inset = 0): string {
  const tx = F.off[4];
  const ty = F.off[5];
  const tr = F.tr;
  if (p.tag === 'rect' && !p.r.some((r) => r > inset)) return `<rect x="${n3(tx + inset)}" y="${n3(ty + inset)}" width="${n3(Math.max(0, p.w - 2 * inset))}" height="${n3(Math.max(0, p.h - 2 * inset))}"${tr}${attrs}/>`;
  if (p.tag === 'rect' && p.r.every((r) => r === p.r[0])) {
    const rr = Math.min(Math.max(0, p.r[0] - inset), Math.max(0, Math.min(p.w, p.h) / 2 - inset));
    return `<rect x="${n3(tx + inset)}" y="${n3(ty + inset)}" width="${n3(Math.max(0, p.w - 2 * inset))}" height="${n3(Math.max(0, p.h - 2 * inset))}" rx="${n3(rr)}"${tr}${attrs}/>`;
  }
  if (p.tag === 'ellipse') {
    const rx = Math.max(0, p.w / 2 - inset);
    const ry = Math.max(0, p.h / 2 - inset);
    if (Math.abs(rx - ry) < 1e-6) return `<circle cx="${n3(tx + p.w / 2)}" cy="${n3(ty + p.h / 2)}" r="${n3(rx)}"${tr}${attrs}/>`;
    return `<ellipse cx="${n3(tx + p.w / 2)}" cy="${n3(ty + p.h / 2)}" rx="${n3(rx)}" ry="${n3(ry)}"${tr}${attrs}/>`;
  }
  const d = tx || ty ? serialize(transformSegs(parsePath(primPath(p, inset)), F.off)) : primPath(p, inset);
  return `<path d="${d}"${p.tag === 'path' && p.evenodd ? ' fill-rule="evenodd" clip-rule="evenodd"' : ''}${tr}${attrs}/>`;
}

const stopEls = (ss: Stop[], alpha: number) => ss.map((s) => `<stop${s.pos ? ` offset="${n3(s.pos)}"` : ''} stop-color="${hex(s.color)}"${s.a * alpha < 1 ? ` stop-opacity="${n3(s.a * alpha)}"` : ''}/>`).join('');

/** A paint as an SVG paint reference (gradients and images go into <defs>), in the frame's element coordinates. */
function paintRef(o: SvgOut, p: VPaint, F: Frame, alpha = 1, prim?: Prim | null): { attr: string; op: number } {
  const off = F.off;
  if (p.k === 'solid') return { attr: hex(p.color), op: p.a * alpha };
  if (p.k === 'linear') {
    const id = o.uid('paint') + '_linear';
    const [x1, y1] = pt(off, p.x1, p.y1);
    const [x2, y2] = pt(off, p.x2, p.y2);
    o.defs.push(`<linearGradient id="${id}" x1="${n3(x1)}" y1="${n3(y1)}" x2="${n3(x2)}" y2="${n3(y2)}" gradientUnits="userSpaceOnUse">${stopEls(p.stops, alpha)}</linearGradient>`);
    return { attr: `url(#${id})`, op: 1 };
  }
  if (p.k === 'radial') {
    const id = o.uid('paint') + '_radial';
    o.defs.push(`<radialGradient id="${id}" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="${matStr(mul(off, p.m))}">${stopEls(p.stops, alpha)}</radialGradient>`);
    return { attr: `url(#${id})`, op: 1 };
  }
  if (p.k === 'image') {
    const id = o.uid('pattern');
    const m = mul(off, p.m);
    const filt = p.adjust ? adjustDef(o, p.adjust) : '';
    if (p.tile) o.defs.push(`<pattern id="${id}" patternUnits="userSpaceOnUse" width="${n3(p.img.iw)}" height="${n3(p.img.ih)}" patternTransform="${matStr(m)}"><image width="${p.img.iw}" height="${p.img.ih}" preserveAspectRatio="none"${filt} href="${p.img.url}"/></pattern>`);
    else {
      // one tile over the shape's box; the tile's content is measured from its corner
      const pb = !prim ? null : prim.tag === 'path' ? boundsFromSegs(parsePath(prim.d)) : { x: 0, y: 0, w: prim.w, h: prim.h };
      const bx = (pb?.x ?? -50000) + off[4];
      const by = (pb?.y ?? -50000) + off[5];
      const bw = pb?.w ?? 100000;
      const bh = pb?.h ?? 100000;
      o.defs.push(`<pattern id="${id}" patternUnits="userSpaceOnUse" x="${n3(bx)}" y="${n3(by)}" width="${n3(Math.max(bw, 0.01))}" height="${n3(Math.max(bh, 0.01))}"><image width="${p.img.iw}" height="${p.img.ih}" preserveAspectRatio="none" transform="${matStr(mul([1, 0, 0, 1, -bx, -by], m))}"${filt} href="${p.img.url}"/></pattern>`);
    }
    return { attr: `url(#${id})`, op: p.a * alpha };
  }
  // angular and diamond have no SVG paint: fillEl draws them as shapes; a stroke takes their middle colour
  const c = colorAt(p.stops, 0.5);
  return { attr: hex(c.color), op: c.a * alpha };
}

function adjustDef(o: SvgOut, adj: NonNullable<Paint['adjust']>): string {
  const id = o.uid('filter') + '_adjust';
  const a = adjustFilter(adj);
  o.defs.push(`<filter id="${id}" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="table" tableValues="${a.r}"/><feFuncG type="table" tableValues="${a.g}"/><feFuncB type="table" tableValues="${a.b}"/></feComponentTransfer><feColorMatrix type="saturate" values="${n3(a.sat)}"/></filter>`);
  return ` filter="url(#${id})"`;
}

/** Angular and diamond gradients as plain shapes in the gradient's unit space: thin coloured wedges (angular) or
 *  four linear ramps, one per quadrant (diamond). Shared with the PDF writer. */
export function angularWedges(stops: Stop[]): { d: Seg[]; color: string; a: number }[] {
  const N = 180;
  const R = 4000;
  const out: { d: Seg[]; color: string; a: number }[] = [];
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * Math.PI * 2;
    const a1 = (Math.min(i + 1.6, N) / N) * Math.PI * 2; // a little overlap hides the seams
    const c = colorAt(stops, (i + 0.5) / N);
    const am = (a0 + a1) / 2;
    out.push({ d: [{ c: 'M', x: 0, y: 0 }, { c: 'L', x: Math.cos(a0) * R, y: Math.sin(a0) * R }, { c: 'L', x: Math.cos(am) * R * 1.05, y: Math.sin(am) * R * 1.05 }, { c: 'L', x: Math.cos(a1) * R, y: Math.sin(a1) * R }, { c: 'Z' }], color: c.color, a: c.a });
  }
  return out;
}
export const DIAMOND_QUADS: [number, number][] = [
  [1, 1],
  [-1, 1],
  [-1, -1],
  [1, -1],
];

export function colorAt(stops: Stop[], t: number): { color: string; a: number } {
  if (!stops.length) return { color: '#000000', a: 0 };
  if (t <= stops[0].pos) return { color: stops[0].color, a: stops[0].a };
  const last = stops[stops.length - 1];
  if (t >= last.pos) return { color: last.color, a: last.a };
  for (let i = 0; i < stops.length - 1; i++) {
    const s = stops[i];
    const e = stops[i + 1];
    if (t >= s.pos && t <= e.pos) {
      const k = e.pos > s.pos ? (t - s.pos) / (e.pos - s.pos) : 0;
      const a = rgb01(s.color);
      const b = rgb01(e.color);
      const c = a.map((v, j) => Math.round((v + (b[j] - v) * k) * 255));
      return { color: `#${c.map((x) => x.toString(16).padStart(2, '0')).join('')}`, a: s.a + (e.a - s.a) * k };
    }
  }
  return { color: last.color, a: last.a };
}

/** One paint filling an outline: an element, or a clipped group for angular / diamond. */
function fillEl(o: SvgOut, p: Prim, paint: VPaint, F: Frame, alpha: number): string {
  const blend = paint.blend ? ` style="mix-blend-mode:${paint.blend === 'plus-darker' ? 'multiply' : paint.blend}"` : '';
  if (paint.k === 'angular' || paint.k === 'diamond') {
    const cid = o.uid('clip');
    o.defs.push(`<clipPath id="${cid}">${shapeEl(p, F, '')}</clipPath>`);
    let body = '';
    if (paint.k === 'angular') for (const w of angularWedges(paint.stops)) body += `<path d="${serialize(w.d)}" fill="${hex(w.color)}"${w.a * alpha < 1 ? ` fill-opacity="${n3(w.a * alpha)}"` : ''}/>`;
    else
      for (const q of DIAMOND_QUADS) {
        const id = o.uid('paint') + '_diamond';
        o.defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="${q[0] * 0.5}" y2="${q[1] * 0.5}" gradientUnits="userSpaceOnUse">${stopEls(paint.stops, alpha)}</linearGradient>`);
        body += `<rect x="${q[0] < 0 ? -4000 : 0}" y="${q[1] < 0 ? -4000 : 0}" width="4000" height="4000" fill="url(#${id})"/>`;
      }
    return `<g clip-path="url(#${cid})"${blend}><g transform="${matStr(mul(F.base, paint.m))}">${body}</g></g>`;
  }
  const r = paintRef(o, paint, F, alpha, p);
  return shapeEl(p, F, ` fill="${r.attr}"${r.op < 1 ? ` fill-opacity="${n3(r.op)}"` : ''}${blend}`);
}

function strokeEls(o: SvgOut, v: VNode, F: Frame, alpha: number): string {
  const s = v.stroke;
  const p = v.prim;
  if (!s || !p || s.w <= 0) return '';
  let out = '';
  if (s.sides) {
    // individual strokes: bars along each side, inside the box
    for (const paint of s.paints) for (const [x, y, w, h] of sideBars(v, s.sides)) out += fillEl(o, { tag: 'rect', w, h, r: [0, 0, 0, 0] }, paint, subFrame(F, x, y), alpha);
    return out;
  }
  const basic = (attrs: string) => `${attrs}${s.dash ? ` stroke-dasharray="${s.dash.map(n3).join(' ')}"` : ''}${s.cap !== 'butt' ? ` stroke-linecap="${s.cap}"` : ''}${s.join !== 'miter' ? ` stroke-linejoin="${s.join}"` : Math.abs(s.miter - 4) > 0.01 ? ` stroke-miterlimit="${n3(s.miter)}"` : ''}`;
  const simple = p.tag !== 'path';
  for (const paint of s.paints) {
    const ref = paintRef(o, paint, F, alpha, p);
    const sa = (w: number) => ` stroke="${ref.attr}"${ref.op < 1 ? ` stroke-opacity="${n3(ref.op)}"` : ''} stroke-width="${n3(w)}"`;
    if (s.align === 'CENTER') out += shapeEl(p, F, basic(sa(s.w)));
    else if (simple) out += shapeEl(p, F, basic(sa(s.w)), s.align === 'INSIDE' ? s.w / 2 : -s.w / 2);
    else if (s.align === 'INSIDE') {
      const cid = o.uid('clip') + '_inside';
      o.defs.push(`<clipPath id="${cid}">${shapeEl(p, F, '')}</clipPath>`);
      out += shapeEl(p, F, basic(sa(s.w * 2)) + ` clip-path="url(#${cid})"`);
    } else {
      const mid = o.uid('mask') + '_outside';
      o.defs.push(`<mask id="${mid}" maskUnits="userSpaceOnUse" x="-100000" y="-100000" width="200000" height="200000"><rect x="-100000" y="-100000" width="200000" height="200000" fill="white"/>${shapeEl(p, F, ' fill="black"')}</mask>`);
      out += shapeEl(p, F, basic(sa(s.w * 2)) + ` mask="url(#${mid})"`);
    }
  }
  return out;
}

export function sideBars(v: VNode, sides: [number, number, number, number]): [number, number, number, number][] {
  const [t, r, b, l] = sides;
  const bars: [number, number, number, number][] = [];
  if (t > 0) bars.push([0, 0, v.w, t]);
  if (b > 0) bars.push([0, v.h - b, v.w, b]);
  if (l > 0) bars.push([0, 0, l, v.h]);
  if (r > 0) bars.push([v.w - r, 0, r, v.h]);
  return bars;
}

function textEls(o: SvgOut, v: VNode, F: Frame, alpha: number): string {
  const t = v.text!;
  let out = '';
  for (const paint of v.fills) {
    if (o.o.outlineText && t.glyphs) out += fillEl(o, { tag: 'path', d: t.glyphs }, paint, F, alpha);
    else {
      const ref = paintRef(o, paint, F, alpha, { tag: 'rect', w: v.w, h: v.h, r: [0, 0, 0, 0] });
      const spans = t.lines.map((l) => `<tspan x="${n3(l.x + F.off[4])}" y="${n3(l.y + F.off[5])}">${esc(l.text)}</tspan>`).join('');
      out += `<text fill="${ref.attr}"${ref.op < 1 ? ` fill-opacity="${n3(ref.op)}"` : ''}${F.tr} xml:space="preserve" style="white-space: pre" font-family="${esc(t.family)}" font-size="${n3(t.size)}"${t.weight !== 400 ? ` font-weight="${t.weight}"` : ''}${t.italic ? ' font-style="italic"' : ''} letter-spacing="${n3(t.ls)}px">${spans}</text>`;
    }
    for (const r of t.deco) out += fillEl(o, { tag: 'rect', w: r.w, h: r.h, r: [0, 0, 0, 0] }, paint, subFrame(F, r.x, r.y), alpha);
  }
  return out;
}

const flood = (s: Shadow) => {
  const [r, g, b] = rgb01(s.color);
  return `0 0 0 0 ${n3(r)} 0 0 0 0 ${n3(g)} 0 0 0 0 ${n3(b)} 0 0 0 ${n3(s.a)} 0`;
};

/** Figma's effect filter: drop shadows under the layer, inner shadows over it, then the layer blur. */
function filterDef(o: SvgOut, v: VNode, only?: 'drop' | 'inner'): string | null {
  const drops = only === 'inner' ? [] : v.drops;
  const inners = only === 'drop' ? [] : v.inners;
  const blur = only ? 0 : v.blur;
  if (!drops.length && !inners.length && !blur) return null;
  const id = `${o.uid('filter')}_${drops.length ? 'd' : ''}${inners.length ? 'i' : ''}${blur ? 'f' : ''}`;
  const b = boundsOf(v);
  let f = `<filter id="${id}" x="${n3(b.x0)}" y="${n3(b.y0)}" width="${n3(b.x1 - b.x0)}" height="${n3(b.y1 - b.y0)}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feFlood flood-opacity="0" result="BackgroundImageFix"/>`;
  let prev = 'BackgroundImageFix';
  drops.forEach((s, i) => {
    const r = `effect${i + 1}_dropShadow`;
    f += `<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>`;
    if (s.spread) f += `<feMorphology radius="${n3(Math.abs(s.spread))}" operator="${s.spread > 0 ? 'dilate' : 'erode'}" in="SourceAlpha" result="${r}_spread"/>`;
    f += `<feOffset dx="${n3(s.x)}" dy="${n3(s.y)}"/>`;
    if (s.blur) f += `<feGaussianBlur stdDeviation="${n3(s.blur / 2)}"/>`;
    f += `<feComposite in2="hardAlpha" operator="out"/><feColorMatrix type="matrix" values="${flood(s)}"/><feBlend mode="${s.blend ?? 'normal'}" in2="${prev}" result="${r}"/>`;
    prev = r;
  });
  if (only === 'drop') {
    o.defs.push(f + '</filter>');
    return id;
  }
  let shape = 'BackgroundImageFix';
  if (only !== 'inner') {
    f += `<feBlend mode="normal" in="SourceGraphic" in2="${prev}" result="shape"/>`;
    shape = 'shape';
  }
  inners.forEach((s, i) => {
    const r = `effect${drops.length + i + 1}_innerShadow`;
    f += `<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>`;
    if (s.spread) f += `<feMorphology radius="${n3(Math.abs(s.spread))}" operator="${s.spread > 0 ? 'erode' : 'dilate'}" in="SourceAlpha" result="${r}_spread"/>`;
    f += `<feOffset dx="${n3(s.x)}" dy="${n3(s.y)}"/>`;
    if (s.blur) f += `<feGaussianBlur stdDeviation="${n3(s.blur / 2)}"/>`;
    f += `<feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1"/><feColorMatrix type="matrix" values="${flood(s)}"/><feBlend mode="${s.blend ?? 'normal'}" in2="${shape}" result="${r}"/>`;
    shape = r;
  });
  if (only === 'inner') f += `<feComposite in="${shape}" in2="SourceAlpha" operator="in"/>`;
  if (blur) f += `<feGaussianBlur stdDeviation="${n3(blur / 2)}" result="effect_layerBlur"/>`;
  o.defs.push(f + '</filter>');
  return id;
}

function nodeSvg(o: SvgOut, v: VNode, top = false): string {
  const F = frameOf(v.M);
  const alpha = 1;
  const parts: string[] = [];
  if (v.raw) {
    const d = new DOMParser().parseFromString(v.raw, 'image/svg+xml').documentElement;
    d.removeAttribute('style');
    d.removeAttribute('class');
    d.setAttribute('width', n3(v.w));
    d.setAttribute('height', n3(v.h));
    d.setAttribute('x', n3(F.off[4]));
    d.setAttribute('y', n3(F.off[5]));
    d.setAttribute('overflow', 'visible');
    const s = new XMLSerializer().serializeToString(d).replace(/ xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, '');
    parts.push(F.tr ? `<g${F.tr}>${s}</g>` : s);
  }
  if (v.prim) for (const f of v.fills) parts.push(fillEl(o, v.prim, f, F, alpha));
  if (v.text) parts.push(textEls(o, v, F, alpha));
  // children (clipped to the layer when it clips its content), mask groups
  let kids = '';
  for (const g of v.groups) {
    const body = g.items.map((k) => nodeSvg(o, k)).join('');
    if (!body) continue;
    if (g.mask) {
      const mid = o.uid('mask');
      const mk = g.mask;
      const plain = { ...mk, opacity: 1, blend: undefined, drops: [], inners: [], blur: 0 };
      // Figma's mask types: Alpha (the mask layer's transparency), Vector (its outline), Luminance (its brightness)
      const keep = o.o;
      o.o = { ...keep, includeId: false, fxOnly: undefined };
      const content = g.maskType === 'VECTOR' && mk.prim ? shapeEl(mk.prim, frameOf(mk.M), ' fill="white"') : nodeSvg(o, plain);
      o.o = keep;
      o.defs.push(`<mask id="${mid}" style="mask-type:${g.maskType === 'LUMINANCE' ? 'luminance' : 'alpha'}" maskUnits="userSpaceOnUse" x="-100000" y="-100000" width="200000" height="200000">${content}</mask>`);
      kids += `<g mask="url(#${mid})">${body}</g>`;
    } else kids += body;
  }
  if (kids) {
    if (v.clip && v.prim) {
      const cid = o.uid('clip');
      o.defs.push(`<clipPath id="${cid}">${shapeEl(v.prim, F, '')}</clipPath>`);
      parts.push(`<g clip-path="url(#${cid})">${kids}</g>`);
    } else parts.push(kids);
  }
  if (v.solids && v.stroke) for (const p of v.stroke.paints) parts.push(fillEl(o, { tag: 'path', d: v.solids }, p, F, alpha));
  parts.push(strokeEls(o, v, F, alpha));
  const list = parts.filter(Boolean);
  if (!list.length) return '';
  let body = list.join('');
  const fid = filterDef(o, v, top ? o.o.fxOnly : undefined);
  const attrs = `${o.o.includeId ? ` id="${esc(o.layerId(v.name))}"` : ''}${v.opacity < 1 ? ` opacity="${n3(v.opacity)}"` : ''}${v.blend ? ` style="mix-blend-mode:${v.blend === 'plus-darker' ? 'multiply' : v.blend}"` : ''}`;
  // one plain element takes the layer's attributes itself, as Figma writes it
  const single = !fid && list.length === 1 && (/^<(rect|circle|ellipse|path)\b[^<]*\/>$/.test(body) || (/^<text\b/.test(body) && body.indexOf('<text', 1) < 0)) && !/mix-blend-mode/.test(body);
  if (fid) body = `<g filter="url(#${fid})">${body}</g>`;
  if (!attrs) return body;
  if (single) return body.replace(/^<(\w+)/, `<$1${attrs}`);
  return `<g${attrs}>${body}</g>`;
}

/** The scene as an SVG document. `view` limits it to a region (export coordinates), drawn `k` times larger. */
export function sceneSvg(scene: Scene, o: SvgOpts = {}, view?: { x: number; y: number; w: number; h: number; k: number }, only?: VNode): string {
  const out = new SvgOut(o);
  const body = (only ? [only] : scene.items).map((v) => nodeSvg(out, v, !!only)).join('');
  const defs = out.defs.length ? `<defs>${out.defs.join('')}</defs>` : '';
  const vb = view ?? { x: 0, y: 0, w: scene.w, h: scene.h, k: 1 };
  return `<svg width="${n3(vb.w * vb.k)}" height="${n3(vb.h * vb.k)}" viewBox="${n3(vb.x)} ${n3(vb.y)} ${n3(vb.w)} ${n3(vb.h)}" fill="none" xmlns="http://www.w3.org/2000/svg">${body}${defs}</svg>`;
}

export type { Seg, Mat };
