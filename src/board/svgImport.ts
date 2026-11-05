/**
 * Paste or drop an SVG and get editable layers, the way Figma does: one frame the size of the
 * artwork, one VECTOR per shape with its own fill and stroke, transforms baked into the points.
 * The SVG is mounted off-screen for a moment so the browser resolves its CSS (class-based styles
 * from Illustrator/Figma exports), inherited fills and named colours.
 */
import type { Paint } from './types';
import { solid } from './doc';
import { bounds, ellipsePath, IDENTITY, mul, parsePath, parseTransform, rectPath, serialize, transformSegs, type Mat, type Seg } from './pathdata';

export interface ImportedShape {
  name: string;
  segs: Seg[];
  fills: Paint[];
  strokes: Paint[];
  strokeWeight: number;
  opacity: number;
  fillRule?: 'evenodd';
}
export interface ImportedSvg {
  name: string;
  w: number;
  h: number;
  shapes: ImportedShape[];
  /** elements we can't turn into vectors yet (text, images, filters), counted for the toast */
  skipped: string[];
}

export const looksLikeSvg = (text: string | undefined | null) => !!text && /^\s*(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE[^>]*>\s*)?<svg[\s>]/i.test(text);

const num = (v: string | null | undefined, d = 0) => {
  const n = parseFloat(v ?? '');
  return Number.isFinite(n) ? n : d;
};

let probe: CanvasRenderingContext2D | null = null;
/** any CSS colour → #rrggbb plus its alpha */
function toHex(css: string): { hex: string; a: number } | null {
  const m = css.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?\s*\)/);
  if (m) {
    const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    const h = [m[1], m[2], m[3]].map((x) => Math.round(Number(x)).toString(16).padStart(2, '0')).join('');
    return { hex: '#' + h.toUpperCase(), a };
  }
  probe ??= document.createElement('canvas').getContext('2d');
  if (!probe) return null;
  probe.fillStyle = '#000';
  probe.fillStyle = css;
  const v = String(probe.fillStyle);
  return v.startsWith('#') ? { hex: v.toUpperCase(), a: 1 } : toHex(v);
}

function gradientPaint(root: SVGSVGElement, id: string, opacity: number): Paint | null {
  const g = root.querySelector(`#${CSS.escape(id)}`) as SVGGradientElement | null;
  if (!g) return null;
  // stops may live on a gradient this one inherits from (xlink:href)
  let src: Element | null = g;
  let stops: SVGStopElement[] = [];
  for (let k = 0; src && k < 4 && !stops.length; k++) {
    stops = [...src.querySelectorAll('stop')] as SVGStopElement[];
    const href: string | null = src.getAttribute('href') ?? src.getAttribute('xlink:href');
    src = href?.startsWith('#') ? root.querySelector(`#${CSS.escape(href.slice(1))}`) : null;
  }
  if (!stops.length) return null;
  const list = stops.map((s) => {
    const cs = getComputedStyle(s);
    const c = toHex(cs.stopColor || s.getAttribute('stop-color') || '#000') ?? { hex: '#000000', a: 1 };
    const off = s.getAttribute('offset') ?? '0';
    return { pos: off.endsWith('%') ? parseFloat(off) / 100 : num(off), color: c.hex, opacity: c.a * num(cs.stopOpacity || s.getAttribute('stop-opacity'), 1) };
  });
  const base = solid(list[0].color, opacity);
  if (g.tagName.toLowerCase() === 'radialgradient') return { ...base, type: 'LINEAR', gradient: 'RADIAL', stops: list, to: list[list.length - 1].color };
  const pct = (v: string | null, d: number) => (v == null ? d : v.endsWith('%') ? parseFloat(v) / 100 : num(v, d));
  const dx = pct(g.getAttribute('x2'), 1) - pct(g.getAttribute('x1'), 0);
  const dy = pct(g.getAttribute('y2'), 0) - pct(g.getAttribute('y1'), 0);
  // CSS degrees: 0 points up, 90 points right
  const angle = Math.round(((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360);
  return { ...base, type: 'LINEAR', gradient: 'LINEAR', stops: list, angle, to: list[list.length - 1].color };
}

function paintOf(root: SVGSVGElement, v: string, opacity: number): Paint | null {
  if (!v || v === 'none' || v === 'transparent') return null;
  const url = v.match(/url\(["']?#([^"')]+)["']?\)/);
  if (url) return gradientPaint(root, url[1], opacity);
  const c = toHex(v);
  if (!c || c.a === 0) return null;
  return solid(c.hex, c.a * opacity);
}

function shapePath(el: Element): string | null {
  const a = (k: string) => el.getAttribute(k);
  switch (el.tagName.toLowerCase()) {
    case 'path':
      return a('d');
    case 'rect': {
      const rx = a('rx');
      const ry = a('ry');
      return rectPath(num(a('x')), num(a('y')), num(a('width')), num(a('height')), num(rx ?? ry), num(ry ?? rx));
    }
    case 'circle':
      return ellipsePath(num(a('cx')), num(a('cy')), num(a('r')), num(a('r')));
    case 'ellipse':
      return ellipsePath(num(a('cx')), num(a('cy')), num(a('rx')), num(a('ry')));
    case 'line':
      return `M${num(a('x1'))} ${num(a('y1'))} L${num(a('x2'))} ${num(a('y2'))}`;
    case 'polygon':
    case 'polyline': {
      const p = (a('points') ?? '').trim().split(/[\s,]+/).map(Number);
      if (p.length < 4) return null;
      let d = `M${p[0]} ${p[1]}`;
      for (let i = 2; i + 1 < p.length; i += 2) d += ` L${p[i]} ${p[i + 1]}`;
      return el.tagName.toLowerCase() === 'polygon' ? d + ' Z' : d;
    }
  }
  return null;
}

const SKIP = new Set(['defs', 'clippath', 'mask', 'lineargradient', 'radialgradient', 'pattern', 'symbol', 'style', 'title', 'desc', 'metadata', 'filter', 'marker']);

export function parseSvg(text: string, fallbackName = 'Illustration'): ImportedSvg {
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
  const parsed = doc.documentElement;
  if (!parsed || parsed.tagName.toLowerCase() !== 'svg') throw new Error('not an SVG');
  // mount off-screen so CSS and inheritance resolve
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-99999px;top:0;width:0;height:0;overflow:hidden;visibility:hidden';
  const root = document.importNode(parsed, true) as unknown as SVGSVGElement;
  host.appendChild(root);
  document.body.appendChild(host);
  try {
    const vb = (root.getAttribute('viewBox') ?? '').trim().split(/[\s,]+/).map(Number);
    const hasVb = vb.length === 4 && vb.every(Number.isFinite) && vb[2] > 0 && vb[3] > 0;
    const w = num(root.getAttribute('width'), hasVb ? vb[2] : 300) || (hasVb ? vb[2] : 300);
    const h = num(root.getAttribute('height'), hasVb ? vb[3] : 150) || (hasVb ? vb[3] : 150);
    // viewBox → the artwork's own size
    const rootM: Mat = hasVb ? mul([w / vb[2], 0, 0, h / vb[3], 0, 0], [1, 0, 0, 1, -vb[0], -vb[1]]) : IDENTITY;
    const shapes: ImportedShape[] = [];
    const skipped: string[] = [];
    const counts: Record<string, number> = {};
    const label = (el: Element) => {
      const own = el.getAttribute('id') || el.getAttribute('data-name') || el.getAttribute('inkscape:label');
      if (own) return own;
      const t = el.tagName.toLowerCase();
      const base = t === 'path' ? 'Vector' : t === 'circle' || t === 'ellipse' ? 'Ellipse' : t === 'rect' ? 'Rectangle' : t === 'line' ? 'Line' : 'Vector';
      counts[base] = (counts[base] ?? 0) + 1;
      return `${base} ${counts[base]}`;
    };
    const walk = (el: Element, m: Mat, opacity: number, depth: number) => {
      const tag = el.tagName.toLowerCase();
      if (SKIP.has(tag) || depth > 40) return;
      const cs = getComputedStyle(el);
      if (cs.display === 'none') return;
      const own = parseTransform(el.getAttribute('transform'));
      let mm = el === root ? m : mul(m, own);
      const op = opacity * (el === root ? 1 : num(cs.opacity, 1));
      if (tag === 'svg' && el !== root) {
        mm = mul(mm, [1, 0, 0, 1, num(el.getAttribute('x')), num(el.getAttribute('y'))]);
      }
      if (tag === 'use') {
        const href = el.getAttribute('href') ?? el.getAttribute('xlink:href');
        const ref = href?.startsWith('#') ? root.querySelector(`#${CSS.escape(href.slice(1))}`) : null;
        if (ref) {
          // render the referenced element as if it sat here, inheriting this <use>'s styles
          const clone = ref.cloneNode(true) as Element;
          clone.removeAttribute('id');
          const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
          for (const at of ['fill', 'stroke', 'stroke-width', 'class', 'style']) {
            const v = el.getAttribute(at);
            if (v) g.setAttribute(at, v);
          }
          g.appendChild(clone);
          el.parentNode?.insertBefore(g, el.nextSibling);
          walk(g, mul(mm, [1, 0, 0, 1, num(el.getAttribute('x')), num(el.getAttribute('y'))]), op, depth + 1);
          g.remove();
        }
        return;
      }
      const d = shapePath(el);
      if (d) {
        const segs = transformSegs(parsePath(d), mm);
        if (!segs.length) return;
        const fillOp = num(cs.fillOpacity, 1);
        const strokeOp = num(cs.strokeOpacity, 1);
        const isLine = tag === 'line' || tag === 'polyline';
        const fill = isLine ? null : paintOf(root, cs.fill, fillOp);
        const stroke = paintOf(root, cs.stroke, strokeOp);
        // a stroke's width scales with the shape
        const scale = Math.sqrt(Math.abs(mm[0] * mm[3] - mm[1] * mm[2])) || 1;
        if (!fill && !stroke) return;
        shapes.push({ name: label(el), segs, fills: fill ? [fill] : [], strokes: stroke ? [stroke] : [], strokeWeight: stroke ? Math.round(num(cs.strokeWidth, 1) * scale * 100) / 100 : 0, opacity: op, fillRule: cs.fillRule === 'evenodd' ? 'evenodd' : undefined });
        return;
      }
      if (tag === 'text' || tag === 'image' || tag === 'foreignobject') {
        skipped.push(tag);
        return;
      }
      for (const c of [...el.children]) walk(c, mm, op, depth + 1);
    };
    walk(root, rootM, 1, 0);
    const title = root.querySelector('title')?.textContent?.trim();
    return { name: title || fallbackName, w, h, shapes, skipped };
  } finally {
    host.remove();
  }
}

/** One shape's points moved into its own box: the node's frame position and a path from 0,0. */
export function shapeBox(segs: Seg[]): { x: number; y: number; w: number; h: number; path: string } {
  const b = bounds(segs);
  const w = Math.max(b.w, 0.01);
  const h = Math.max(b.h, 0.01);
  return { x: b.x, y: b.y, w, h, path: serialize(transformSegs(segs, [1, 0, 0, 1, -b.x, -b.y])) };
}
