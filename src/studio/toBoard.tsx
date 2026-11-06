/**
 * Studio → Board. Renders each screen of a project's final design off-screen at 1:1, walks the real
 * layout, and writes it as Board layers: frames with auto layout (from flex), text, image fills
 * (CSS crops rasterised), SVG icons as vectors, borders, radius, shadows. Layers get readable
 * names. Every design pin, review comment and critique issue lands as a Board comment on the spot
 * it is about. One Board file per project; re-exporting replaces only the Studio pages and Studio
 * comments, so anything you add in the Board stays.
 */
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import type { ReactNode } from 'react';
import { KITS } from '../styles/kits';
import { SCREEN_H, SCREEN_W } from '../styles/KitScreens';
import { TECHNIQUES } from '../iris/taxonomy';
import type { BComment, BNode, BoardDoc, BPage, Effect, Paint, PAction, Reaction, Transition } from '../board/types';
import { Draft, normalize } from '../board/doc';
import { installKit } from '../board/system';
import { textBaseline } from '../board/measure';
import type { TextStyle } from '../board/system';
import type { FinalDesign, ProtoLink, Prototype } from './designs/types';
import { SPECIALISTS, type Project } from './types';

let seq = 0;
const nid = (p: string) => `${p}${Date.now().toString(36)}${(seq++).toString(36)}`;
const who = (id: string) => SPECIALISTS.find((s) => s.id === id)?.name ?? id;
const techName = (id: string) => TECHNIQUES.find((t) => t.id === id)?.name ?? id;

/* ---------- colour ---------- */
function rgba(css: string): { color: string; opacity: number } | null {
  const m = css.match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const [r, g, b, a = '1'] = m[1].split(/[,\s/]+/).filter(Boolean);
  const op = parseFloat(a);
  if (op === 0) return null;
  const h = (v: string) => Math.round(parseFloat(v)).toString(16).padStart(2, '0');
  return { color: `#${h(r)}${h(g)}${h(b)}`, opacity: op };
}
const paint = (c: { color: string; opacity: number }, extra: Partial<Paint> = {}): Paint => ({ id: nid('p'), type: 'SOLID', color: c.color, opacity: c.opacity, visible: true, ...extra });

/** 2-decimal precision: whole-pixel rounding at every nesting level adds up to visible drift */
const r2 = (v: number) => Math.round(v * 100) / 100;
function base(type: BNode['type'], parent: string, b: { x: number; y: number; w: number; h: number }, name: string): BNode {
  return {
    id: nid('n'), type, name, parent, children: [], x: r2(b.x), y: r2(b.y), w: Math.max(1, r2(b.w)), h: Math.max(1, r2(b.h)),
    rotation: 0, visible: true, locked: false, opacity: 1, fills: [], strokes: [], strokeWeight: 0, strokeAlign: 'INSIDE', radius: 0, effects: [], clip: false,
    layout: 'NONE', gap: 0, pad: [0, 0, 0, 0], mainAlign: 'MIN', crossAlign: 'MIN', sizeH: 'FIXED', sizeV: 'FIXED',
  };
}

/* ---------- images: CSS crops are rasterised so the Board shows exactly what the screen shows ---------- */
const imgCache = new Map<string, Promise<HTMLImageElement>>();
const loadImg = (src: string) => {
  if (!imgCache.has(src))
    imgCache.set(
      src,
      new Promise((ok, fail) => {
        const i = new Image();
        i.onload = () => ok(i);
        i.onerror = fail;
        i.src = src;
      }),
    );
  return imgCache.get(src)!;
};
async function cropToDataUrl(el: HTMLElement, cs: CSSStyleDeclaration, src: string, w: number, h: number): Promise<string | null> {
  try {
    const img = await loadImg(src);
    const c = document.createElement('canvas');
    const k = 2;
    c.width = Math.max(1, Math.round(w * k));
    c.height = Math.max(1, Math.round(h * k));
    const g = c.getContext('2d')!;
    // background-size / -position in px (what the design uses); 'cover' falls back to cover maths
    // layered backgrounds (gradient over image): read the size and position of the url() layer
    const layers = (v: string) => v.split(/,(?![^(]*\))/).map((x) => x.trim());
    const li = Math.max(0, layers(cs.backgroundImage).findIndex((x) => x.startsWith('url(')));
    const bgSize = layers(cs.backgroundSize)[li] ?? layers(cs.backgroundSize)[0];
    const bgPos = layers(cs.backgroundPosition)[li] ?? layers(cs.backgroundPosition)[0];
    let [bw, bh] = bgSize.split(' ').map((v) => parseFloat(v));
    if (bgSize === 'cover' || isNaN(bw)) {
      const s = Math.max(w / img.width, h / img.height);
      bw = img.width * s;
      bh = img.height * s;
    } else if (isNaN(bh)) bh = (img.height / img.width) * bw;
    const pos = bgPos.split(' ').map((v, i) => (v.endsWith('%') ? (parseFloat(v) / 100) * ((i ? h : w) - (i ? bh : bw)) : parseFloat(v) || 0));
    g.filter = cs.filter && cs.filter !== 'none' ? cs.filter : 'none';
    g.drawImage(img, pos[0] * k, pos[1] * k, bw * k, bh * k);
    return c.toDataURL('image/jpeg', 0.9);
  } catch {
    return null;
  }
}

/* ---------- names ---------- */
function snippet(el: Element) {
  const t = (el as HTMLElement).innerText?.replace(/\s+/g, ' ').trim() ?? '';
  return t.length > 28 ? `${t.slice(0, 27)}…` : t;
}
function nameFor(el: HTMLElement, cs: CSSStyleDeclaration, pinName?: string): string {
  if (el.dataset.name) return el.dataset.name;
  if (pinName) return pinName;
  if (el.getAttribute('aria-label')) return el.getAttribute('aria-label')!;
  const text = snippet(el);
  const hasBg = !!rgba(cs.backgroundColor);
  const kids = el.children.length;
  const looksButton = el.tagName === 'BUTTON' || (hasBg && parseFloat(cs.borderTopLeftRadius) > 0 && text.length > 0 && text.length <= 32 && kids <= 3 && el.getBoundingClientRect().height <= 56);
  if (looksButton) return `Button · ${text}`;
  if (hasBg && kids > 1) return text ? `Card · ${text}` : 'Card';
  if (cs.display.includes('flex')) return `${cs.flexDirection.startsWith('column') ? 'Stack' : 'Row'}${text ? ` · ${text}` : ''}`;
  return text ? `Group · ${text}` : 'Group';
}

/**
 * The text's line box: CSS 'normal' line height differs per font, and an inline element reports the
 * font's content area rather than its line box. Returns the line height and the box (centred on what
 * the browser drew) so the Board places glyphs, and re-lays them out, exactly where they were.
 */
function lineBox(target: Node | Range, cs: CSSStyleDeclaration, top: number, height: number) {
  const range = target instanceof Range ? target : document.createRange();
  if (!(target instanceof Range)) range.selectNodeContents(target);
  const tops = new Set<number>();
  for (const r of range.getClientRects()) if (r.width > 0) tops.add(Math.round(r.top));
  const lines = Math.max(1, tops.size);
  const lh = cs.lineHeight !== 'normal' ? parseFloat(cs.lineHeight) : Math.round((height / lines) * 100) / 100;
  const h = lh * lines;
  // where the glyphs start inside the box, in the source vs in the Board (explicit px line height):
  // 'normal' line height can carry the font's line gap differently, so shift by the measured difference
  const first = [...range.getClientRects()].find((q) => q.width > 0);
  // measured from the text's own box: the element for a text element, the run itself for a bare text node
  const boxTop = target instanceof Element ? target.getBoundingClientRect().top : range.getBoundingClientRect().top;
  const srcOffset = first ? first.top - boxTop - (height - h) / 2 : 0;
  const dy = first ? srcOffset - glyphOffset(cs, lh) : 0;
  return { lh, y: top + (height - h) / 2 + dy, h };
}

const probeCache = new Map<string, number>();
/** Offset of the first line's glyph box inside a Board-style text box (px line height). */
function glyphOffset(cs: CSSStyleDeclaration, lh: number) {
  const key = [cs.fontFamily, cs.fontSize, cs.fontWeight, cs.fontStyle, cs.letterSpacing, lh].join('|');
  const hit = probeCache.get(key);
  if (hit !== undefined) return hit;
  const box = document.createElement('div');
  box.style.cssText = `position:fixed;left:-20000px;top:0;white-space:pre;font-family:${cs.fontFamily};font-size:${cs.fontSize};font-weight:${cs.fontWeight};font-style:${cs.fontStyle};letter-spacing:${cs.letterSpacing};line-height:${lh}px;`;
  box.textContent = 'Hg';
  document.body.appendChild(box);
  const range = document.createRange();
  range.selectNodeContents(box.firstChild!);
  const v = range.getClientRects()[0].top - box.getBoundingClientRect().top;
  box.remove();
  probeCache.set(key, v);
  return v;
}


/* ---------- paint the browser can draw but layers can't express: rasterise it ---------- */

/** radial / multi-stop / angled gradients, masks, dashed or dotted borders, outlines, ring shadows */
function needsRaster(el: Element, cs: CSSStyleDeclaration) {
  const bi = cs.backgroundImage;
  const grads = bi.match(/(linear|radial|conic)-gradient\(/g) ?? [];
  const simpleLinear = grads.length === 1 && bi.startsWith('linear-gradient(') && !/deg|turn|to /.test(bi.slice(16, 40)) && (bi.match(/rgba?\(/g) ?? []).length === 2;
  const dashed = ['top', 'right', 'bottom', 'left'].some((k) => /dashed|dotted|double/.test(cs.getPropertyValue(`border-${k}-style`)) && parseFloat(cs.getPropertyValue(`border-${k}-width`)) > 0);
  const mask = (cs.getPropertyValue('mask-image') || cs.getPropertyValue('-webkit-mask-image') || 'none') !== 'none';
  const outline = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0;
  const shadows = cs.boxShadow !== 'none' ? cs.boxShadow.split(/,(?![^(]*\))/) : [];
  // every box shadow (several, spread, inset) is a native effect in the Board and in Figma: never a reason to rasterise
  void shadows;
  const ringShadow = false;
  // image backgrounds (crops, layered over gradients, filtered) and styled images: let the browser paint them
  const urlBg = /url\(/.test(bi);
  const styledImg = el instanceof HTMLImageElement && (cs.filter !== 'none' || cs.objectFit !== 'fill' || mask);
  return (grads.length > 0 && !simpleLinear) || dashed || mask || outline || ringShadow || urlBg || styledImg;
}

/** how far outlines and shadows paint outside the box */
function overflowExtent(cs: CSSStyleDeclaration) {
  let e = 0;
  if (cs.outlineStyle !== 'none') e = Math.max(e, (parseFloat(cs.outlineWidth) || 0) + Math.max(0, parseFloat(cs.outlineOffset) || 0));
  // box shadows are native effects, never part of the raster, so they don't extend it
  return Math.ceil(e);
}

const dataUrlCache = new Map<string, Promise<string>>();
function toDataUrl(url: string) {
  if (url.startsWith('data:')) return Promise.resolve(url);
  if (!dataUrlCache.has(url))
    dataUrlCache.set(
      url,
      fetch(url)
        .then((r) => r.blob())
        .then((b) => new Promise<string>((ok) => {
          const fr = new FileReader();
          fr.onload = () => ok(String(fr.result));
          fr.readAsDataURL(b);
        })),
    );
  return dataUrlCache.get(url)!;
}
async function inlineUrls(v: string) {
  let out = v;
  for (const m of v.matchAll(/url\(["']?([^"')]+)["']?\)/g)) out = out.replace(m[0], `url("${await toDataUrl(m[1])}")`);
  return out;
}

const PAINT_PROPS = ['background-color', 'background-image', 'background-size', 'background-position', 'background-repeat', 'background-origin', 'background-clip', 'border-top', 'border-right', 'border-bottom', 'border-left', 'border-top-left-radius', 'border-top-right-radius', 'border-bottom-right-radius', 'border-bottom-left-radius', 'mask-image', 'mask-size', 'mask-position', 'mask-repeat', '-webkit-mask-image', '-webkit-mask-size', '-webkit-mask-position', '-webkit-mask-repeat', 'outline', 'outline-offset', 'filter', 'object-fit', 'object-position'];

/** brightness(b < 1) on an element with content: an exact black overlay at 1 - b over everything inside */
function dimOf(el: HTMLElement, cs: CSSStyleDeclaration) {
  const m = cs.filter.match(/brightness\(([\d.]+)\)/);
  const b = m ? parseFloat(m[1]) : 1;
  return b < 1 && (el.children.length > 0 || !!el.textContent?.trim()) ? 1 - b : 0;
}

/** Paint just this element (no children) exactly as the browser does, via SVG foreignObject. */
async function rasterise(el: HTMLElement, cs: CSSStyleDeclaration, w: number, h: number, ext: number): Promise<string | null> {
  try {
    const decl: string[] = [];
    for (const p of PAINT_PROPS) {
      let v = cs.getPropertyValue(p);
      if (!v) continue;
      if (/url\(/.test(v)) v = await inlineUrls(v);
      // the dim overlay carries brightness for the whole subtree; don't apply it twice
      if (p === 'filter' && dimOf(el, cs)) v = v.replace(/brightness\([^)]*\)/, '').trim() || 'none';
      decl.push(`${p}:${v.replace(/"/g, "'")}`);
    }
    const style = `position:absolute;left:${ext}px;top:${ext}px;width:${w}px;height:${h}px;box-sizing:border-box;margin:0;${decl.join(';')}`;
    const inner = el instanceof HTMLImageElement ? `<img src="${await toDataUrl(el.currentSrc || el.src)}" style="${style}"/>` : `<div style="${style}"></div>`;
    const W = w + ext * 2;
    const H = h + ext * 2;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject x="0" y="0" width="${W}" height="${H}"><div xmlns="http://www.w3.org/1999/xhtml" style="position:relative;width:${W}px;height:${H}px">${inner}</div></foreignObject></svg>`;
    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    await img.decode();
    const k = 2;
    const c = document.createElement('canvas');
    c.width = Math.ceil(W * k);
    c.height = Math.ceil(H * k);
    const g = c.getContext('2d')!;
    g.scale(k, k);
    g.drawImage(img, 0, 0, W, H);
    return c.toDataURL('image/png');
  } catch {
    return null;
  }
}

/** The text exactly as an ellipsis truncation shows it (layers can't truncate, so bake it in). */
function visibleText(el: HTMLElement, cs: CSSStyleDeclaration, text: string) {
  const g = document.createElement('canvas').getContext('2d')!;
  g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const max = el.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
  if (g.measureText(text).width <= max) return text;
  let lo = 0;
  let hi = text.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (g.measureText(text.slice(0, mid).trimEnd() + '…').width <= max) lo = mid;
    else hi = mid - 1;
  }
  return text.slice(0, lo).trimEnd() + '…';
}

/* ---------- the walk ---------- */
interface Ctx {
  origin: { x: number; y: number };
  nodes: BNode[];
  pins: Map<Element, string>;
  jobs: Promise<void>[];
  styles: Styles;
  /** the screen frame being exported (the top of every layer's parent chain) */
  frame?: BNode;
}

/** The Board and Figma (as we encode it) draw text without tabular figures. Return the letter spacing, in %,
 *  that makes the text as wide as the browser drew it with them, so widths and auto layout stay exact. */
function tnumSpacing(text: string, cs: CSSStyleDeclaration, inkW: number): number | null {
  if (!/tabular-nums/.test(cs.fontVariantNumeric) || !text) return null;
  const probe = document.createElement('span');
  probe.textContent = text;
  probe.style.cssText = `position:fixed;left:-30000px;top:0;white-space:pre;font:${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily};letter-spacing:${cs.letterSpacing};text-transform:${cs.textTransform};font-variant-numeric:normal`;
  document.body.appendChild(probe);
  const plain = probe.getBoundingClientRect().width;
  probe.remove();
  const fs = parseFloat(cs.fontSize);
  const base = cs.letterSpacing === 'normal' ? 0 : parseFloat(cs.letterSpacing);
  const extra = (inkW - plain) / Math.max(1, [...text].length);
  return Math.round(((base + extra) / fs) * 1000) / 10;
}

type Sizing = BNode['sizeH'];
/** How the design sizes this element, read from its authored (inline) styles and its flex context:
 *  explicit size → Fixed, flex-grow or 100% → Fill, stretched on the cross axis → Fill, otherwise Hug. */
function sizingIntent(el: HTMLElement, cs: CSSStyleDeclaration): { h: Sizing; v: Sizing } {
  const p = el.parentElement;
  const pcs = p ? getComputedStyle(p) : null;
  const grid = !!pcs && pcs.display.includes('grid') && cs.position !== 'absolute';
  const flex = (!!pcs && pcs.display.includes('flex') && cs.position !== 'absolute') || grid;
  const row = flex && !grid && pcs!.flexDirection.startsWith('row');
  const st = el.style;
  const authored = (v: string) => !!v && v !== 'auto' && v !== 'initial';
  const one = (dim: 'width' | 'height'): Sizing => {
    const v = st[dim];
    const main = flex && (dim === 'width') === row;
    if (authored(v) && v.endsWith('%')) return flex ? 'FILL' : 'FIXED';
    if (authored(v)) return 'FIXED';
    // a grid cell: stretched unless placed; rows size to content
    if (grid) {
      if (dim === 'height') return 'HUG';
      const js = cs.justifySelf !== 'auto' ? cs.justifySelf : pcs!.justifyItems;
      return js === 'stretch' || js === 'normal' ? 'FILL' : 'HUG';
    }
    if (main) {
      if (parseFloat(cs.flexGrow) > 0) return 'FILL';
      const basis = st.flexBasis;
      if (authored(basis) && !basis.endsWith('%') && parseFloat(cs.flexShrink) === 0) return 'FIXED';
      return 'HUG';
    }
    if (flex) {
      const self = cs.alignSelf;
      const items = pcs!.alignItems;
      const stretch = self === 'stretch' || ((self === 'auto' || self === 'normal') && (items === 'stretch' || items === 'normal'));
      return stretch ? 'FILL' : 'HUG';
    }
    // an absolutely positioned box with an auto size hugs its content (unless pinned on both sides)
    if (cs.position === 'absolute') {
      const both = dim === 'width' ? authored(st.left) && authored(st.right) : authored(st.top) && authored(st.bottom);
      return both ? 'FIXED' : 'HUG';
    }
    // a block in normal flow: its width follows the parent (fixed here), its height its content
    return dim === 'width' ? 'FIXED' : 'HUG';
  };
  return { h: one('width'), v: one('height') };
}

/** The rest of how the design sizes an element: min / max, its own alignment, whether it shrinks (CSS flex-shrink),
 *  and for text its figures and word breaking — so the Board responds to changes the way the browser does. */
function sizeExtras(el: HTMLElement, cs: CSSStyleDeclaration, n: BNode) {
  const px = (v: string) => (v && v.endsWith('px') ? parseFloat(v) : NaN);
  const st = el.style;
  const r2 = (v: number) => Math.round(v * 100) / 100;
  const minW = px(st.minWidth || cs.minWidth);
  const maxW = px(st.maxWidth || cs.maxWidth);
  const minH = px(st.minHeight || cs.minHeight);
  const maxH = px(st.maxHeight || cs.maxHeight);
  if (minW > 0) n.minW = r2(minW);
  if (maxW > 0 && isFinite(maxW)) n.maxW = r2(maxW);
  if (minH > 0) n.minH = r2(minH);
  if (maxH > 0 && isFinite(maxH)) n.maxH = r2(maxH);
  // a box that hugs with a min width is Hug + min in the Board (the exporter's Fixed loses the growth)
  if (n.minW != null && n.type !== 'TEXT' && n.sizeH === 'FIXED' && !(st.width && st.width !== 'auto') && n.layout !== 'NONE') n.sizeH = 'HUG';
  if (n.minH != null && n.type !== 'TEXT' && n.sizeV === 'FIXED' && !(st.height && st.height !== 'auto') && n.layout !== 'NONE') n.sizeV = 'HUG';
  const p = el.parentElement;
  const pcs = p ? getComputedStyle(p) : null;
  const grid = !!pcs && pcs.display.includes('grid') && cs.position !== 'absolute';
  const flex = (!!pcs && pcs.display.includes('flex') && cs.position !== 'absolute') || grid;
  if (flex) {
    const map: Record<string, BNode['alignSelf']> = { center: 'CENTER', 'flex-start': 'MIN', start: 'MIN', 'self-start': 'MIN', 'flex-end': 'MAX', end: 'MAX', 'self-end': 'MAX' };
    const self = grid ? (cs.justifySelf !== 'auto' ? cs.justifySelf : '') : cs.alignSelf;
    if (map[self]) n.alignSelf = map[self];
    const row = !grid && pcs!.flexDirection.startsWith('row');
    const mainHug = row ? n.sizeH === 'HUG' : n.sizeV === 'HUG';
    // a text can only give up width (in a row) and only when it may wrap or truncate: CSS min-width:auto
    // keeps a nowrap text at its full width
    const nowrapText = n.type === 'TEXT' && /nowrap|pre(?!-wrap|-line)/.test(cs.whiteSpace) && cs.minWidth !== '0px' && !n.truncate;
    const textOk = n.type !== 'TEXT' || (row && !nowrapText);
    if (parseFloat(cs.flexShrink) > 0 && mainHug && textOk) {
      n.shrink = true;
      if (row && cs.minWidth === '0px') n.minW = 0;
      if (!row && cs.minHeight === '0px') n.minH = 0;
    }
  }
  // vertical-align on an inline-level child of a text line (a raised citation badge): a baseline shift
  if (/^inline/.test(cs.display)) {
    const va = px(cs.verticalAlign);
    if (!isNaN(va) && va !== 0) n.baselineShift = r2(va);
  }
  if (n.type === 'TEXT') {
    if (/tabular/.test(cs.fontVariantNumeric)) n.tnum = true;
    if (cs.overflowWrap === 'normal' && cs.wordBreak === 'normal') n.keepWords = true;
  }
  // margins of a flex child, or of an inline thing in a line of text: the Board keeps them around the child
  // (Figma has none; they ride in plugin data)
  if (flex || (/^inline/.test(cs.display) && cs.position !== 'absolute')) {
    const m = (['marginTop', 'marginRight', 'marginBottom', 'marginLeft'] as const).map((k) => r2(px(cs[k]) || 0)) as [number, number, number, number];
    if (m.some((v) => Math.abs(v) > 0.05)) n.margin = m;
  }
  // percentage width / height: Fill as a fraction of the parent
  const pw = st.width && st.width.endsWith('%') ? parseFloat(st.width) / 100 : NaN;
  const ph = st.height && st.height.endsWith('%') ? parseFloat(st.height) / 100 : NaN;
  if (!isNaN(pw) && pw > 0 && pw < 1) (n.sizeH = 'FILL'), (n.pct = { ...(n.pct ?? {}), w: pw });
  if (!isNaN(ph) && ph > 0 && ph < 1) (n.sizeV = 'FILL'), (n.pct = { ...(n.pct ?? {}), h: ph });
  // an absolutely positioned layer that is centred or pinned right keeps that edge as it grows
  if (cs.position === 'absolute') {
    const tx = /translate(?:X)?\(\s*-50%/.test(st.transform || '') || /matrix/.test(cs.transform) && st.left === '50%';
    if (st.left === '50%' && tx) n.anchorX = 'CENTER';
    else if (st.right && st.right !== 'auto' && (!st.left || st.left === 'auto')) n.anchorX = 'MAX';
  }
}

/** CSS never lets a hugging text run past the box that contains it: it wraps at the first ancestor with a real
 *  width (walking up through hugging stacks and one-child wrappers; a row with several children shares its room
 *  through shrink instead). The Board models that as a max width on the text. */
function capHugText(t: BNode, parent: BNode, cs: CSSStyleDeclaration, ctx: Ctx) {
  if (t.sizeH !== 'HUG' || t.maxW != null || /nowrap|pre(?!-wrap|-line)/.test(cs.whiteSpace)) return;
  let pads = 0;
  let a: BNode | undefined = parent;
  for (let depth = 0; a && depth < 12; depth++) {
    if (a.type === 'SECTION' || a.layout === 'NONE' || a.layout === 'GRID') return;
    const flow = a.children.filter((id) => { const k = ctx.nodes.find((x) => x.id === id); return k && !k.absolute; });
    if (a.layout === 'H' && flow.length > 1) return; // a row: the Board's shrink shares the room
    pads += a.pad[1] + a.pad[3];
    if (a.sizeH === 'FIXED') {
      t.maxW = Math.round((a.w - pads) * 100) / 100;
      return;
    }
    a = ctx.nodes.find((x) => x.id === a!.parent) ?? (ctx.frame && ctx.frame.id === a.parent ? ctx.frame : undefined);
  }
}

/** a text node cut at its rendered line breaks: one range per line box */
function lineSegments(tn: Text): { text: string; range: Range; rect: DOMRect }[] {
  const src = tn.textContent ?? '';
  const spans: [number, number][] = [];
  const rg = document.createRange();
  let top = -Infinity;
  for (let i = 0; i < src.length; i++) {
    rg.setStart(tn, i);
    rg.setEnd(tn, i + 1);
    const q = [...rg.getClientRects()].find((x) => x.width > 0);
    if (q && (!spans.length || q.top > top + q.height / 2)) {
      spans.push([i, i + 1]);
      top = q.top;
    } else if (spans.length) spans[spans.length - 1][1] = i + 1;
  }
  // a run that follows / precedes an inline element keeps the space that separates them ("15 credits" + " · 105 left")
  const keepLead = !!tn.previousSibling && tn.previousSibling.nodeType === Node.ELEMENT_NODE;
  const keepTrail = !!tn.nextSibling && tn.nextSibling.nodeType === Node.ELEMENT_NODE;
  return spans
    .map(([a, b], i) => {
      const range = document.createRange();
      range.setStart(tn, a);
      range.setEnd(tn, b);
      // drop the trailing space a wrap leaves at the line end
      while (b > a && /\s/.test(src[b - 1]) && !(keepTrail && i === spans.length - 1)) range.setEnd(tn, --b);
      while (a < b && /\s/.test(src[a]) && !(keepLead && i === 0)) range.setStart(tn, ++a);
      return { text: src.slice(a, b).replace(/\s+/g, ' '), range, rect: range.getBoundingClientRect() };
    })
    .filter((o) => o.text && o.rect.width > 0);
}

const ascentCache = new Map<string, number>();
/** the font's ascent: where the baseline sits below the top of an inline content box */
function ascentOf(cs: CSSStyleDeclaration) {
  const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  let a = ascentCache.get(font);
  if (a == null) {
    const g = document.createElement('canvas').getContext('2d')!;
    g.font = font;
    a = g.measureText('Hg').fontBoundingBoxAscent;
    ascentCache.set(font, a);
  }
  return a;
}

/** text runs as TEXT layers, one per rendered line; custom underlines (own colour or offset) as line layers */
function emitText(tn: Text, cs: CSSStyleDeclaration, into: BNode, ctx: Ctx, abs: { x: number; y: number }, whole = false) {
  const col = rgba(cs.color) ?? { color: '#000000', opacity: 1 };
  const fs = parseFloat(cs.fontSize);
  const under = cs.textDecorationLine.includes('underline');
  const custom = under && (cs.textUnderlineOffset !== 'auto' || cs.textDecorationColor !== cs.color);
  let segs = lineSegments(tn);
  // the only text of a block that wraps: one layer filling the block, so it reflows like the design
  if (whole && segs.length > 1) {
    const range = document.createRange();
    range.selectNodeContents(tn);
    const text = (tn.textContent ?? '').replace(/\s+/g, ' ').trim();
    let rect: DOMRect = range.getBoundingClientRect();
    // in a flex row the run is an anonymous flex item: its box runs from the previous sibling to the next
    // (the glyph extent is only its longest line, and the next sibling sits after the box)
    if (cs.display.includes('flex') && cs.flexDirection.startsWith('row') && tn.parentElement) {
      const p = tn.parentElement;
      const pr = p.getBoundingClientRect();
      const gap = parseFloat(cs.columnGap) || parseFloat(cs.gap) || 0;
      const prev = tn.previousElementSibling?.getBoundingClientRect();
      const next = tn.nextElementSibling?.getBoundingClientRect();
      const left = prev ? prev.right + gap : pr.left + (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.borderLeftWidth) || 0);
      const right = next ? next.left - gap : pr.right - (parseFloat(cs.paddingRight) || 0) - (parseFloat(cs.borderRightWidth) || 0);
      if (right - left >= rect.width - 0.5) rect = new DOMRect(left, rect.top, right - left, rect.height);
    }
    segs = [{ text, range, rect }];
  }
  for (const sg of segs) {
    const rr = sg.rect;
    const t = base('TEXT', into.id, { x: rr.left - ctx.origin.x - abs.x, y: rr.top - ctx.origin.y - abs.y, w: rr.width + 1, h: rr.height }, sg.text.slice(0, 28));
    Object.assign(t, {
      text: sg.text,
      textCase: cs.textTransform === 'uppercase' ? ('UPPER' as const) : cs.textTransform === 'lowercase' ? ('LOWER' as const) : cs.textTransform === 'capitalize' ? ('TITLE' as const) : undefined,
      fills: [paint(col)],
      fontFamily: cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(),
      fontSize: fs,
      fontWeight: parseInt(cs.fontWeight) || 400,
      italic: cs.fontStyle === 'italic',
      letterSpacing: cs.letterSpacing === 'normal' ? 0 : Math.round((parseFloat(cs.letterSpacing) / fs) * 1000) / 10,
      textAlign: 'LEFT',
      underline: under && !custom,
      strike: cs.textDecorationLine.includes('line-through'),
    } satisfies Partial<BNode>);
    const lb = lineBox(sg.range, cs, t.y, rr.height);
    t.lineHeight = lb.lh;
    t.y = Math.round(lb.y * 100) / 100;
    t.h = Math.max(1, Math.round(lb.h * 100) / 100);
    t.sizeH = 'HUG';
    if (whole && lb.h > lb.lh * 1.5) {
      // wrapped: in a flex row it is a shrinking item that wraps at the room it gets; elsewhere it fills the block
      const row = cs.display.includes('flex') && cs.flexDirection.startsWith('row');
      if (row) (t.sizeH = 'HUG'), (t.shrink = true);
      else t.sizeH = 'FILL';
      t.sizeV = 'HUG';
    }
    if (/tabular/.test(cs.fontVariantNumeric)) t.tnum = true;
    if (cs.overflowWrap === 'normal' && cs.wordBreak === 'normal') t.keepWords = true;
    t.w = Math.round(rr.width * 100) / 100;
    if (whole) capHugText(t, into, cs, ctx);
    ctx.styles.add(t);
    ctx.nodes.push(t);
    into.children.push(t.id);
    if (custom) {
      const thick = parseFloat(cs.textDecorationThickness) || Math.max(1, Math.round(fs / 14));
      const off = parseFloat(cs.textUnderlineOffset) || 0;
      const y = rr.top + ascentOf(cs) + off - ctx.origin.y - abs.y;
      const ln = base('FRAME', into.id, { x: rr.left - ctx.origin.x - abs.x, y, w: rr.width, h: thick }, 'Underline');
      ln.absolute = true;
      ln.fills = [paint(rgba(cs.textDecorationColor) ?? col)];
      ctx.nodes.push(ln);
      into.children.push(ln.id);
    }
  }
}

/** An element's own uniform scale from its CSS transform (1 when none, or when it rotates/skews). */
function ownScale(el: Element): number {
  const t = getComputedStyle(el).transform;
  if (!t || t === 'none') return 1;
  const m = new DOMMatrix(t);
  if (Math.abs(m.b) > 1e-3 || Math.abs(m.c) > 1e-3) return 1;
  const k = (Math.abs(m.a) + Math.abs(m.d)) / 2;
  return Math.abs(k - 1) < 0.005 ? 1 : k;
}

/** Scale the CSS-derived lengths of a layer (boxes are measured on screen and already scaled). */
function scaleLengths(n: BNode, k: number) {
  const r = (v: number) => Math.round(v * k * 100) / 100;
  if (n.fontSize) n.fontSize = r(n.fontSize);
  if (typeof n.lineHeight === 'number') n.lineHeight = r(n.lineHeight);
  n.radius = r(n.radius);
  if (n.radii) n.radii = n.radii.map(r) as BNode['radii'];
  n.strokeWeight = r(n.strokeWeight);
  n.gap = r(n.gap);
  if (n.rowGap) n.rowGap = r(n.rowGap);
  n.pad = n.pad.map(r) as BNode['pad'];
  n.effects = n.effects.map((e) => ({ ...e, x: r(e.x), y: r(e.y), blur: r(e.blur), spread: r(e.spread) }));
}

/** A scaled subtree (e.g. a page preview shrunk with transform: scale) keeps its proportions on the Board:
 *  positions and sizes come from screen boxes, so only type, padding, gaps, radii, strokes and shadows scale here. */
function walk(el: HTMLElement | SVGElement, parent: BNode, ctx: Ctx, pbox: { x: number; y: number }) {
  const k = ownScale(el);
  if (k === 1) return walkBox(el, parent, ctx, pbox);
  const start = ctx.nodes.length;
  walkBox(el, parent, ctx, pbox);
  for (const n of ctx.nodes.slice(start)) scaleLengths(n, k);
}

function walkBox(el: HTMLElement | SVGElement, parent: BNode, ctx: Ctx, pbox: { x: number; y: number }) {
  const cs = getComputedStyle(el);
  if (cs.display === 'none' || cs.visibility === 'hidden') return;
  // a display:contents wrapper (e.g. one that only carries a design pin) has no box of its own: its children
  // belong to the parent's layout, so walk them in its place instead of dropping the whole subtree
  if (cs.display === 'contents') {
    for (const c of el.children) walk(c as HTMLElement, parent, ctx, pbox);
    return;
  }
  const r = el.getBoundingClientRect();
  if (r.width < 0.5 || r.height < 0.5) {
    // a flex spacer (flex: 1, no content) is invisible but takes the free space: keep it as an empty frame
    // any empty flex child still counts in the flex flow (gaps and space-between distribute around it)
    const inFlex = !!el.parentElement && getComputedStyle(el.parentElement).display.includes('flex') && cs.position !== 'absolute' && cs.display !== 'none';
    // an empty wrapper (a slot that rendered nothing) is still a spacer: nothing inside it has a size
    const hasContent = !!el.textContent?.trim() || [...el.querySelectorAll('*')].some((c) => { const q = c.getBoundingClientRect(); return q.width >= 0.5 && q.height >= 0.5; });
    if (!inFlex || hasContent) return;
    const grows = parseFloat(cs.flexGrow) > 0;
    const sp = base('FRAME', parent.id, { x: r.left - ctx.origin.x - pbox.x, y: r.top - ctx.origin.y - pbox.y, w: Math.max(r.width, 0.01), h: Math.max(r.height, 0.01) }, 'Spacer');
    sp.fills = [];
    sp.clip = false;
    const row = getComputedStyle(el.parentElement!).flexDirection.startsWith('row');
    if (grows && row) sp.sizeH = 'FILL';
    else if (grows) sp.sizeV = 'FILL';
    ctx.nodes.push(sp);
    parent.children.push(sp.id);
    return;
  }
  const abs = { x: r.left - ctx.origin.x, y: r.top - ctx.origin.y, w: r.width, h: r.height };
  const rel = { x: abs.x - pbox.x, y: abs.y - pbox.y, w: abs.w, h: abs.h };

  if (el instanceof SVGSVGElement) {
    const n = base('VECTOR', parent.id, rel, el.getAttribute('aria-label') ?? 'Icon');
    const col = rgba(cs.color) ?? { color: '#000000', opacity: 1 };
    const clone = el.cloneNode(true) as SVGSVGElement;
    clone.removeAttribute('class');
    clone.setAttribute('width', String(Math.round(r.width)));
    clone.setAttribute('height', String(Math.round(r.height)));
    n.svg = clone.outerHTML;
    n.fills = [paint(col)];
    sizeExtras(el as unknown as HTMLElement, cs, n); // an icon's margins and align-self count in its row
    ctx.nodes.push(n);
    parent.children.push(n.id);
    return;
  }
  if (!(el instanceof HTMLElement)) return;

  const elKids = [...el.children].filter((c) => getComputedStyle(c).display !== 'none');
  const ownText = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim());
  const bg = rgba(cs.backgroundColor);
  // borders per side: a uniform border is the frame's stroke; anything else (a top divider, a left
  // rule) becomes thin edge layers, so a one-sided line never turns into a full box
  const sides = (['top', 'right', 'bottom', 'left'] as const).map((k) => {
    const w = parseFloat(cs.getPropertyValue(`border-${k}-width`)) || 0;
    const c = w > 0 && cs.getPropertyValue(`border-${k}-style`) !== 'none' ? rgba(cs.getPropertyValue(`border-${k}-color`)) : null;
    return { k, w: c ? w : 0, c };
  });
  const uniform = sides.every((x) => x.w === sides[0].w && x.c?.color === sides[0].c?.color && x.c?.opacity === sides[0].c?.opacity);
  const borderW = uniform ? sides[0].w : 0;
  const border = uniform ? sides[0].c : null;
  const edges = uniform ? [] : sides.filter((x) => x.w > 0 && x.c);
  const hasImg = el instanceof HTMLImageElement || /url\(/.test(cs.backgroundImage);
  const grad = cs.backgroundImage.startsWith('linear-gradient') ? cs.backgroundImage.match(/rgba?\([^)]+\)/g)?.map((c) => rgba(c)).filter(Boolean) : null;

  // pure text, or a paragraph of inline runs (bold, links): one TEXT layer, so wrapped lines stay intact
  const wraps = (() => {
    // line boxes of the text itself (an inline badge sitting a little above the baseline is not a second line)
    const tops: number[] = [];
    for (const c of el.childNodes) {
      if (c.nodeType !== Node.TEXT_NODE) continue;
      const rg = document.createRange();
      rg.selectNodeContents(c);
      for (const q of rg.getClientRects()) if (q.width > 0.5 && !tops.some((t) => Math.abs(t - q.top) < q.height / 2)) tops.push(q.top);
    }
    if (!tops.length) {
      const rg = document.createRange();
      rg.selectNodeContents(el);
      for (const q of rg.getClientRects()) if (q.width > 0.5 && !tops.some((t) => Math.abs(t - q.top) < q.height / 2)) tops.push(q.top);
    }
    return tops.length > 1;
  })();
  const inlineOnly = elKids.length > 0 && elKids.every((c) => {
    const k = getComputedStyle(c);
    const same = k.fontSize === cs.fontSize && k.fontWeight === cs.fontWeight && k.fontStyle === cs.fontStyle && k.color === cs.color && k.textDecorationLine === cs.textDecorationLine && k.verticalAlign === 'baseline';
    // a differently styled run becomes its own layer only when nothing wraps (separate boxes can't share a line box);
    // a wrapped paragraph stays one layer so its lines remain intact
    return (k.display === 'inline' || k.display === 'inline-block') && same && !rgba(k.backgroundColor) && !(c instanceof SVGElement) && c.children.length === 0;
  });
  // padding around text: a padded element is a frame (auto layout + padding) around its text, as in Figma
  const padded = (['top', 'right', 'bottom', 'left'] as const).some((k) => (parseFloat(cs.getPropertyValue(`padding-${k}`)) || 0) > 0.5);
  const plain = !bg && !border && !edges.length && !hasImg && !needsRaster(el, cs) && !padded;
  // a pure-text inline that wraps mid-paragraph, or text with a custom underline: per-line layers in the parent
  const customUnder = cs.textDecorationLine.includes('underline') && (cs.textUnderlineOffset !== 'auto' || cs.textDecorationColor !== cs.color);
  if (ownText && elKids.length === 0 && plain && ((cs.display === 'inline' && wraps) || customUnder)) {
    for (const c of el.childNodes) if (c.nodeType === Node.TEXT_NODE && c.textContent!.trim()) emitText(c as Text, cs, parent, ctx, pbox);
    return;
  }
  if ((ownText || inlineOnly) && (elKids.length === 0 || inlineOnly) && plain) {
    // layers keep their own names on every screen (pins are comments): a pinned layer named after its pin
    // would differ between screens and break smart animate's matching
    const n = base('TEXT', parent.id, rel, snippet(el));
    const col = rgba(cs.color) ?? { color: '#000000', opacity: 1 };
    const fs = parseFloat(cs.fontSize);
    Object.assign(n, {
      // the source text, with the transform kept as a property (so what's added to it later transforms too)
      // a <br> is a real line break in the design: keep it (textContent would glue the words together)
      text: el.querySelector('br') ? (el as HTMLElement).innerText.split('\n').map((l) => l.replace(/[ \t\r]+/g, ' ').trim()).join('\n') : (el.textContent ?? '').replace(/[ \t\r\n]+/g, ' ').trim(),
      textCase: cs.textTransform === 'uppercase' ? ('UPPER' as const) : cs.textTransform === 'lowercase' ? ('LOWER' as const) : cs.textTransform === 'capitalize' ? ('TITLE' as const) : undefined,
      fills: [paint(col)],
      fontFamily: cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(),
      fontSize: fs,
      fontWeight: parseInt(cs.fontWeight) || 400,
      italic: cs.fontStyle === 'italic',
      underline: cs.textDecorationLine.includes('underline'),
      lineHeight: lineBox(el, cs, rel.y, r.height).lh,
      letterSpacing: cs.letterSpacing === 'normal' ? 0 : Math.round((parseFloat(cs.letterSpacing) / fs) * 1000) / 10,
      textAlign: cs.textAlign === 'center' ? 'CENTER' : cs.textAlign === 'right' || cs.textAlign === 'end' ? 'RIGHT' : 'LEFT',
      opacity: parseFloat(cs.opacity),
    } satisfies Partial<BNode>);
    // balanced / pretty wrapping has no Board or Figma equivalent: bake the browser's line breaks in
    const wrapStyle = `${cs.getPropertyValue('text-wrap-style')} ${cs.getPropertyValue('text-wrap')}`;
    let balanced = false;
    if (/balance|pretty/.test(wrapStyle) && elKids.length === 0) {
      const lines = [...el.childNodes].filter((c) => c.nodeType === Node.TEXT_NODE).flatMap((c) => lineSegments(c as Text).map((sg) => sg.text));
      if (lines.length > 1) {
        n.text = lines.join('\n');
        balanced = true;
      }
    }
    {
      const lb = lineBox(el, cs, rel.y, r.height);
      n.y = Math.round(lb.y * 100) / 100;
      n.h = Math.max(1, Math.round(lb.h * 100) / 100);
    }
    // one line: hug the text so a slightly different font metric never wraps it
    const lh = n.lineHeight ?? fs * 1.25;
    // …unless the design truncates it on purpose (ellipsis): then keep the measured width
    const truncated = cs.textOverflow === 'ellipsis' || cs.overflow === 'hidden' || (el.parentElement && getComputedStyle(el.parentElement).overflow === 'hidden' && el.scrollWidth > el.clientWidth);
    // hug only when the CSS box hugs its text: a fixed-width or growing box keeps its width; and the Board
    // can't draw tabular figures, so digit text with them keeps the browser's exact width too
    const ink = (() => {
      const rg = document.createRange();
      rg.selectNodeContents(el);
      return rg.getBoundingClientRect().width;
    })();
    const parentFlex = el.parentElement ? getComputedStyle(el.parentElement) : null;
    const grows = !!parentFlex && parentFlex.display.includes('flex') && parentFlex.flexDirection.startsWith('row') && parseFloat(cs.flexGrow) > 0;
    // single-line text never wraps in the Board when it hugs; a fixed width only when the CSS box is really wider
    const it = sizingIntent(el, cs);
    const nowrap = /nowrap|pre(?!-wrap|-line)/.test(cs.whiteSpace) || cs.textWrapMode === 'nowrap';
    // (a one-line text stretched across its column fills it: it wraps at the column's width when it grows, like CSS;
    // an authored width is a fixed box whatever the glyphs measure)
    const authoredW = !!el.style.width && el.style.width !== 'auto' && !el.style.width.endsWith('%');
    if (r.height < lh * 1.6 && !truncated) n.sizeH = authoredW ? 'FIXED' : nowrap && !grows ? 'HUG' : grows ? 'FILL' : r.width - ink > 1.5 ? (it.h === 'FILL' ? 'FILL' : 'FIXED') : it.h === 'FILL' && !nowrap ? 'FILL' : 'HUG';
    else if (!truncated && it.h === 'FILL') n.sizeH = 'FILL';
    // a wrapped text that hugs in a flex row is only wrapped because the row squeezed it (flex-shrink):
    // it hugs and shrinks in the Board too, and wraps at whatever width the row leaves it
    // (a balanced / pretty paragraph keeps its baked line breaks and fills the row instead, so its box behaves like the CSS one)
    else if (!truncated && balanced && !!parentFlex && parentFlex.display.includes('flex') && parentFlex.flexDirection.startsWith('row') && parseFloat(cs.flexShrink) > 0) n.sizeH = 'FILL';
    else if (!truncated && it.h === 'HUG' && !!parentFlex && parentFlex.display.includes('flex') && parentFlex.flexDirection.startsWith('row') && parseFloat(cs.flexShrink) > 0) (n.sizeH = 'HUG'), (n.shrink = true);
    if (!truncated) n.sizeV = 'HUG';
    if (truncated) {
      n.clip = true;
      // CSS ellipsis on one line is Figma's Truncate: keep the full text, let the Board and Figma cut it
      if (cs.textOverflow === 'ellipsis' && /nowrap|pre(?!-)/.test(cs.whiteSpace)) n.truncate = true;
      else if (cs.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth) n.text = visibleText(el, cs, n.text ?? '');
      // a truncating text sized by its flex parent: in a row it hugs and shrinks (CSS min-width 0), in a
      // column it fills the width; either way its height is its one line
      if (n.truncate && parentFlex?.display.includes('flex')) {
        const row = parentFlex.flexDirection.startsWith('row');
        if (row && parseFloat(cs.flexShrink) > 0 && cs.minWidth === '0px' && !grows) (n.sizeH = 'HUG'), (n.shrink = true), (n.minW = 0), (n.sizeV = 'HUG');
        else if (!row && it.h === 'FILL') (n.sizeH = 'FILL'), (n.sizeV = 'HUG');
        else if (grows) (n.sizeH = 'FILL'), (n.sizeV = 'HUG');
      }
    }
    // wrapping text keeps 2px of slack against a different line break; hugging text is re-measured by the
    // Board and by Figma, so slack there would only shift its auto-layout siblings
    else if (n.sizeH === 'FIXED' && r.height >= lh * 1.6) n.w += 2;
    // tabular figures, min / max, align-self, shrink, word breaking — as the CSS says (the Board draws tnum itself now)
    sizeExtras(el, cs, n);
    capHugText(n, parent, cs, ctx);
    void ink;
    ctx.styles.add(n);
    ctx.nodes.push(n);
    parent.children.push(n.id);
    return;
  }

  const n = base('FRAME', parent.id, rel, nameFor(el, cs, undefined));
  const raster = needsRaster(el, cs);
  if (raster) {
    // the element's own paint as one exact image layer behind its children; children stay layers
    const ext = overflowExtent(cs);
    const layer = base('FRAME', n.id, { x: -ext, y: -ext, w: r.width + ext * 2, h: r.height + ext * 2 }, 'Paint');
    layer.absolute = true;
    const fill: Paint = { id: nid('p'), type: 'IMAGE', color: '#000000', opacity: 1, visible: false, src: '', fit: 'FILL' };
    layer.fills = [fill];
    ctx.jobs.push(
      rasterise(el, cs, r.width, r.height, ext).then((u) => {
        if (u) {
          fill.src = u;
          fill.visible = true;
        }
      }),
    );
    ctx.nodes.push(layer);
    n.children.push(layer.id);
    if (ext > 0) n.clip = false;
  }
  if (raster) {
    /* painted by the raster layer */
  } else if (grad && grad.length >= 2) n.fills.push({ id: nid('p'), type: 'LINEAR', color: grad[0]!.color, to: grad[grad.length - 1]!.color, opacity: grad[0]!.opacity, visible: true });
  else if (bg) n.fills.push(paint(bg));
  if (hasImg && !raster) {
    const src = el instanceof HTMLImageElement ? el.currentSrc || el.src : cs.backgroundImage.match(/url\(["']?([^"')]+)/)?.[1];
    if (src) {
      const fill: Paint = { id: nid('p'), type: 'IMAGE', color: '#000000', opacity: 1, visible: true, src, fit: el instanceof HTMLImageElement && cs.objectFit === 'contain' ? 'FIT' : 'FILL' };
      n.fills.push(fill);
      if (!(el instanceof HTMLImageElement))
        ctx.jobs.push(
          cropToDataUrl(el, cs, src, r.width, r.height).then((u) => {
            if (u) fill.src = u;
            else fill.visible = false; // never fall back to the whole uncropped source
          }),
        );
    }
  }
  if (border && !raster) {
    n.strokes = [paint(border)];
    n.strokeWeight = borderW;
  }
  n.radius = parseFloat(cs.borderTopLeftRadius) || 0;
  const radii = [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius].map((v) => parseFloat(v) || 0) as [number, number, number, number];
  if (radii.some((v) => v !== radii[0])) n.radii = radii;
  if (!raster || overflowExtent(cs) === 0) n.clip = cs.overflow === 'hidden' || cs.overflowX === 'hidden';
  n.opacity = parseFloat(cs.opacity);
  if (cs.mixBlendMode && cs.mixBlendMode !== 'normal') n.blend = cs.mixBlendMode;
  // all shadows, in CSS order (the first paints on top, as in the Board's renderer)
  if (cs.boxShadow !== 'none') {
    const fx: Effect[] = [];
    for (const part of cs.boxShadow.split(/,(?![^(]*\))/)) {
      const col = part.match(/rgba?\([^)]+\)/)?.[0];
      const c = col ? rgba(col) : null;
      const nums = (part.replace(/rgba?\([^)]*\)/, '').match(/-?[\d.]+px/g) ?? []).map(parseFloat);
      if (!c || nums.length < 2) continue;
      fx.push({ id: nid('e'), type: /inset/.test(part) ? 'INNER_SHADOW' : 'DROP_SHADOW', visible: true, x: nums[0], y: nums[1], blur: nums[2] ?? 0, spread: nums[3] ?? 0, color: c.color, opacity: c.opacity } satisfies Effect);
    }
    if (fx.length) n.effects = fx;
  }
  // backdrop blur (frosted panels): a native background-blur effect
  const bf = (cs.getPropertyValue('backdrop-filter') || cs.getPropertyValue('-webkit-backdrop-filter') || '').match(/blur\(([\d.]+)px\)/);
  if (bf) n.effects = [...n.effects, { id: nid('e'), type: 'BACKGROUND_BLUR', visible: true, x: 0, y: 0, blur: parseFloat(bf[1]), spread: 0, color: '#000000', opacity: 1 } satisfies Effect];
  // flex → auto layout (sizes stay fixed so the Board reproduces the measured layout)
  const wrapRow = cs.display.includes('flex') && cs.flexWrap === 'wrap' && cs.flexDirection.startsWith('row');
  if (cs.display.includes('flex') && (cs.flexWrap !== 'wrap' || wrapRow)) {
    n.layout = cs.flexDirection.startsWith('column') ? 'V' : 'H';
    if (wrapRow) {
      n.wrap = true;
      n.rowGap = parseFloat(cs.rowGap) || 0;
    }
    n.gap = parseFloat(n.layout === 'H' ? cs.columnGap : cs.rowGap) || parseFloat(cs.gap) || 0;
    // the Board measures padding from the frame edge; CSS content starts after border + padding
    n.pad = (['Top', 'Right', 'Bottom', 'Left'] as const).map((k) => (parseFloat(cs.getPropertyValue(`padding-${k.toLowerCase()}`)) || 0) + (parseFloat(cs.getPropertyValue(`border-${k.toLowerCase()}-width`)) || 0)) as BNode['pad'];
    const j = cs.justifyContent;
    n.mainAlign = j.includes('between') ? 'SPACE_BETWEEN' : j.includes('center') ? 'CENTER' : j.includes('end') ? 'MAX' : 'MIN';
    const a = cs.alignItems;
    n.crossAlign = a.includes('baseline') && n.layout === 'H' ? 'BASELINE' : a.includes('center') ? 'CENTER' : a.includes('end') ? 'MAX' : 'MIN';
  }
  // a one-column grid (place-items: center boxes, stacked cells): a vertical stack aligned by its place-items
  else if (cs.display.includes('grid') && elKids.length > 0 && !/\s/.test(cs.gridTemplateColumns.trim()) ) {
    n.layout = 'V';
    n.gap = parseFloat(cs.rowGap) || 0;
    n.pad = (['Top', 'Right', 'Bottom', 'Left'] as const).map((k) => (parseFloat(cs.getPropertyValue(`padding-${k.toLowerCase()}`)) || 0) + (parseFloat(cs.getPropertyValue(`border-${k.toLowerCase()}-width`)) || 0)) as BNode['pad'];
    const ac = cs.alignContent !== 'normal' ? cs.alignContent : cs.alignItems;
    n.mainAlign = ac.includes('center') ? 'CENTER' : ac.includes('end') ? 'MAX' : 'MIN';
    const ji = cs.justifyItems;
    n.crossAlign = ji.includes('center') ? 'CENTER' : ji.includes('end') ? 'MAX' : 'MIN';
  }
  // a block that only holds text (a padded label, a pill, a tab): one-child auto layout, aligned like its text
  else if (ownText && elKids.length === 0) {
    n.layout = 'H';
    n.gap = 0;
    n.pad = (['Top', 'Right', 'Bottom', 'Left'] as const).map((k) => (parseFloat(cs.getPropertyValue(`padding-${k.toLowerCase()}`)) || 0) + (parseFloat(cs.getPropertyValue(`border-${k.toLowerCase()}-width`)) || 0)) as BNode['pad'];
    // a grid cell centres its text with place-items / justify-items / align-items, not text-align
    const grid = cs.display.includes('grid');
    const ji = grid ? cs.justifyItems : '';
    const ai = grid ? cs.alignItems : '';
    n.mainAlign = ji === 'center' || cs.textAlign === 'center' ? 'CENTER' : ji === 'end' || cs.textAlign === 'right' || cs.textAlign === 'end' ? 'MAX' : 'MIN';
    n.crossAlign = ai === 'center' ? 'CENTER' : ai === 'end' ? 'MAX' : 'MIN';
  }
  // one line of text with inline things in it (a sentence ending in a citation badge): a row on the text's
  // baseline, so the inline things follow the text as it changes
  else if (ownText && elKids.length > 0 && !wraps && elKids.every((c) => /^inline/.test(getComputedStyle(c).display) && getComputedStyle(c).position !== 'absolute')) {
    n.layout = 'H';
    n.gap = 0;
    n.pad = (['Top', 'Right', 'Bottom', 'Left'] as const).map((k) => (parseFloat(cs.getPropertyValue(`padding-${k.toLowerCase()}`)) || 0) + (parseFloat(cs.getPropertyValue(`border-${k.toLowerCase()}-width`)) || 0)) as BNode['pad'];
    n.mainAlign = cs.textAlign === 'center' ? 'CENTER' : cs.textAlign === 'right' || cs.textAlign === 'end' ? 'MAX' : 'MIN';
    n.crossAlign = 'BASELINE';
  }
  // sizing as the design means it (Hug / Fill / Fixed); a frame without auto layout can't hug
  {
    const it = sizingIntent(el, cs);
    n.sizeH = it.h === 'HUG' && n.layout === 'NONE' ? 'FIXED' : it.h;
    n.sizeV = it.v === 'HUG' && n.layout === 'NONE' ? 'FIXED' : it.v;
    sizeExtras(el, cs, n);
  }
  ctx.nodes.push(n);
  parent.children.push(n.id);

  for (const c of el.childNodes) {
    if (c.nodeType === Node.TEXT_NODE && c.textContent!.trim()) {
      // text mixed with elements: TEXT layers at the run's own lines; a block's only text stays one layer, and so
      // does a run inside a flex container (CSS makes it one anonymous flex item that wraps as a whole)
      emitText(c as Text, cs, n, ctx, abs, elKids.length === 0 || cs.display.includes('flex'));
    } else if (c instanceof HTMLElement || c instanceof SVGElement) {
      const before = n.children.length;
      walk(c, n, ctx, abs);
      // absolutely positioned children sit outside the auto layout flow
      if (n.children.length > before && getComputedStyle(c).position === 'absolute') ctx.nodes.find((x) => x.id === n.children[n.children.length - 1])!.absolute = true;
    }
  }
  if (n.layout !== 'NONE' && !layoutMatches(n, ctx)) n.layout = 'NONE';
  // fill only means something inside auto layout: children of a fixed-position frame keep their measured size
  if (n.layout === 'NONE') {
    if (n.sizeH === 'HUG') n.sizeH = 'FIXED';
    if (n.sizeV === 'HUG') n.sizeV = 'FIXED';
  }
  if (n.layout === 'NONE')
    for (const id of n.children) {
      const k = ctx.nodes.find((x) => x.id === id);
      if (k?.sizeH === 'FILL') k.sizeH = 'FIXED';
      if (k?.sizeV === 'FILL') k.sizeV = 'FIXED';
    }
  // one-sided borders, drawn under the content and outside the auto layout flow
  for (const e of raster ? [] : [...edges].reverse()) {
    const box = e.k === 'top' ? { x: 0, y: 0, w: abs.w, h: e.w } : e.k === 'bottom' ? { x: 0, y: abs.h - e.w, w: abs.w, h: e.w } : e.k === 'left' ? { x: 0, y: 0, w: e.w, h: abs.h } : { x: abs.w - e.w, y: 0, w: e.w, h: abs.h };
    const line = base('FRAME', n.id, box, `Border ${e.k}`);
    line.fills = [paint(e.c!)];
    line.absolute = true;
    ctx.nodes.push(line);
    n.children.unshift(line.id);
  }  const dim = dimOf(el, cs);
  if (dim) {
    const ov = base('FRAME', n.id, { x: 0, y: 0, w: abs.w, h: abs.h }, 'Dim');
    ov.fills = [paint({ color: '#000000', opacity: Math.round(dim * 1000) / 1000 })];
    ov.radius = n.radius;
    if (n.radii) ov.radii = n.radii;
    ov.absolute = true;
    ctx.nodes.push(ov);
    n.children.push(ov.id);
  }
}

/**
 * Keep auto layout only if the Board's own layout maths would put every child where the browser
 * did. Anything CSS does that auto layout doesn't model (stretch, margins, align-self, flex-grow)
 * would otherwise move layers when the Board relays the frame; those frames keep exact positions.
 */
// dev: why a flex row lost auto layout (read by the test harness)
function lmFail(n: BNode, k: BNode, axis: string, d: number) {
  ((window as unknown as { __lm?: unknown[] }).__lm ??= []).push({ frame: n.name.slice(0, 40), child: `${k.type} ${k.name.slice(0, 24)} ${Math.round(k.w)}×${Math.round(k.h)}@${Math.round(k.x)},${Math.round(k.y)}${k.margin ? ' m' + JSON.stringify(k.margin) : ''}${k.baselineShift ? ' bs' + k.baselineShift : ''}`, axis, d: Math.round(d * 100) / 100, layout: n.layout, align: `${n.mainAlign}/${n.crossAlign} ${Math.round(n.w)}×${Math.round(n.h)} pad${JSON.stringify(n.pad)}` });
  return false;
}
function layoutMatches(n: BNode, ctx: Ctx): boolean {
  const kids = n.children.map((id) => ctx.nodes.find((x) => x.id === id)!).filter((k) => k && !k.absolute);
  if (!kids.length) return true;
  // wrapping row: lay it out the way the Board's wrap engine does and compare
  if (n.wrap && n.layout === 'H') {
    const [pt, pr, , pl] = n.pad;
    const inner = n.w - pl - pr;
    const rg = n.rowGap ?? n.gap;
    const lines: BNode[][] = [[]];
    let used = 0;
    for (const c of kids) {
      const line = lines[lines.length - 1];
      if (line.length && used + n.gap + c.w > inner) (lines.push([c]), (used = c.w));
      else (used += (line.length ? n.gap : 0) + c.w), line.push(c);
    }
    let y = pt;
    for (const line of lines) {
      const lh = Math.max(0, ...line.map((c) => c.h));
      const lw = line.reduce((t, c) => t + c.w, 0) + n.gap * Math.max(0, line.length - 1);
      let x = pl + (n.mainAlign === 'CENTER' ? (inner - lw) / 2 : n.mainAlign === 'MAX' ? inner - lw : 0);
      const gap = n.mainAlign === 'SPACE_BETWEEN' && line.length > 1 ? (inner - line.reduce((t, c) => t + c.w, 0)) / (line.length - 1) : n.gap;
      for (const c of line) {
        const wy = y + (n.crossAlign === 'CENTER' ? (lh - c.h) / 2 : n.crossAlign === 'MAX' ? lh - c.h : 0);
        if (Math.abs(c.x - x) > 0.75) return lmFail(n, c, 'wrap-x', c.x - x);
        if (Math.abs(c.y - wy) > 0.75) return lmFail(n, c, 'wrap-y', c.y - wy);
        x += c.w + gap;
      }
      y += lh + rg;
    }
    return true;
  }
  const hz = n.layout === 'H';
  const [pt, pr, pb, pl] = n.pad;
  const main = (k: BNode) => (hz ? k.x : k.y);
  const size = (k: BNode) => (hz ? k.w : k.h);
  const cross = (k: BNode) => (hz ? k.y : k.x);
  const csize = (k: BNode) => (hz ? k.h : k.w);
  const total = hz ? n.w : n.h;
  const ctotal = hz ? n.h : n.w;
  const sum = kids.reduce((a, k) => a + size(k) + (k.margin ? (hz ? k.margin[3] + k.margin[1] : k.margin[0] + k.margin[2]) : 0), 0);
  const free = total - (hz ? pl + pr : pt + pb) - sum - n.gap * (kids.length - 1);
  let cur = (hz ? pl : pt) + (n.mainAlign === 'CENTER' ? free / 2 : n.mainAlign === 'MAX' ? free : 0);
  const step = n.mainAlign === 'SPACE_BETWEEN' && kids.length > 1 ? (free + n.gap * (kids.length - 1)) / (kids.length - 1) : n.gap;
  // Text baseline: the Board lines up each child's first text baseline; check the design does the same
  if (n.crossAlign === 'BASELINE') {
    const byId = (id: string) => ctx.nodes.find((x) => x.id === id);
    const baseOf = (k: BNode): number | null => {
      const shift = k.baselineShift ?? 0;
      if (k.type === 'TEXT') return textBaseline(k) + shift;
      for (const c of k.children) {
        const ch = byId(c);
        const b = ch && baseOf(ch);
        if (b != null) return ch!.y + b + shift;
      }
      return null;
    };
    const lines = kids.map((k) => k.y + (baseOf(k) ?? k.h));
    const top = Math.max(...kids.map((k, i) => lines[i] - k.y)) + pt;
    for (const [i, k] of kids.entries()) if (Math.abs(lines[i] - top) > 0.75) return lmFail(n, k, 'baseline', lines[i] - top);
  }
  for (const k of kids) {
    // a text's box is re-measured by the Board anyway: a sub-pixel of centring slack is not a different layout
    const tol = k.type === 'TEXT' ? 1.5 : 1;
    const mg = k.margin ?? [0, 0, 0, 0];
    const mLead = hz ? mg[3] : mg[0];
    const mAlong = hz ? mg[3] + mg[1] : mg[0] + mg[2];
    const cLead = hz ? mg[0] : mg[3];
    const cAlong = hz ? mg[0] + mg[2] : mg[3] + mg[1];
    // an empty spacer only takes space; where exactly it sits is invisible
    const spacer = k.name === 'Spacer' && !k.children.length;
    if (!spacer && Math.abs(main(k) - (cur + mLead)) > tol) return lmFail(n, k, 'main', main(k) - cur - mLead);
    if (n.crossAlign === 'BASELINE') {
      cur += size(k) + mAlong + step;
      continue;
    }
    const cs0 = hz ? pt : pl;
    const cspace = ctotal - (hz ? pt + pb : pl + pr) - cAlong;
    const ca = k.alignSelf ?? n.crossAlign; // a child's own alignment (CSS align-self) wins
    const want = cs0 + cLead + (ca === 'CENTER' ? (cspace - csize(k)) / 2 : ca === 'MAX' ? cspace - csize(k) : 0);
    // a hairline spacer has no visible cross position
    if (!spacer && csize(k) > 1 && Math.abs(cross(k) - want) > tol) return lmFail(n, k, 'cross', cross(k) - want);
    cur += size(k) + mAlong + step;
  }
  return true;
}

/** Re-lay the screen out with the Board's own engine; any axis whose Hug / Fill would not reproduce
 *  the design exactly goes back to Fixed, until the layout is stable. Appearance stays exact while
 *  everything that can respond like the design does. */
function verifySizing(frame: BNode, nodes: BNode[], pageId: string) {
  const root = document.documentElement;
  const prev = root.style.fontOpticalSizing;
  root.style.fontOpticalSizing = 'none'; // the Board's measurer, as on the Board page
  try {
    const measured = new Map(nodes.map((n) => [n.id, { x: n.x, y: n.y, w: n.w, h: n.h }]));
    const byId = new Map([frame, ...nodes].map((n) => [n.id, n]));
    for (let round = 0; round < 40; round++) {
      const doc = { id: 'verify', name: '', pages: [{ id: pageId, name: '', bg: '#fff', children: [frame.id] }], nodes: Object.fromEntries([frame, ...nodes].map((n) => [n.id, n])) } as BoardDoc;
      const d = new Draft(doc);
      normalize(d);
      let reverted = 0;
      // only the topmost mismatch per round: a child measured inside a wrong parent is wrong for the parent's sake
      const hit = new Set<string>();
      const under = (n: BNode) => {
        for (let p = n.parent; p; p = byId.get(p)?.parent ?? '') if (hit.has(p)) return true;
        return false;
      };
      for (const n of nodes) {
        const m = measured.get(n.id)!;
        const got = d.doc.nodes[n.id];
        if (!got || under(n)) continue;
        const before = reverted;
        const log = (axis: string, g: number, w: number) => ((window as unknown as { __vs?: unknown[] }).__vs ??= []).push({ n: `${n.type} ${n.name.slice(0, 30)}`, axis, mode: axis === 'w' ? n.sizeH : n.sizeV, got: Math.round(g * 100) / 100, want: Math.round(w * 100) / 100 });
        // a frame squeezed by flex-shrink lands within a pixel of CSS's share: that is the same layout, not a fixed size
        const squeezes = (id: string): boolean => (byId.get(id)?.children ?? []).some((c) => byId.get(c)?.shrink || squeezes(c));
        const tolW = squeezes(n.id) || n.shrink ? 2.5 : 0.75;
        if (n.sizeH !== 'FIXED' && Math.abs(got.w - m.w) > tolW && !(n.type === 'TEXT' && n.sizeH === 'HUG')) (log('w', got.w, m.w), (n.sizeH = 'FIXED'), reverted++);
        if (n.sizeV !== 'FIXED' && Math.abs(got.h - m.h) > 0.75) (log('h', got.h, m.h), (n.sizeV = 'FIXED'), reverted++);
        if (reverted > before) hit.add(n.id);
      }
      if (!reverted) break;
    }
  } finally {
    root.style.fontOpticalSizing = prev;
  }
}

/** Render one screen off-screen at 1:1 and convert it. */
async function screenToNodes(C: FinalDesign['screens'][number]['C'], kit: (typeof KITS)[number], pageId: string, at: { x: number; y: number }, name: string, pinNames: Record<number, string>, styles: Styles, size: { w: number; h: number } = { w: SCREEN_W, h: SCREEN_H }) {
  const host = document.createElement('div');
  // designs render Inter's standard text cut, like the Board and Figma do (no automatic optical sizes)
  host.style.cssText = `position:fixed;left:-20000px;top:0;width:${size.w}px;height:${size.h}px;pointer-events:none;font-optical-sizing:none;`;
  document.body.appendChild(host);
  const root = createRoot(host);
  flushSync(() => root.render(<C k={kit} />));
  // React writes `Undo {label}` as two adjacent text nodes; merge them so a label stays one text layer
  host.normalize();
  // the browser asks for a font face only once text using it is laid out, so fonts.ready alone can resolve
  // early and leave text measured in a fallback; load every face the screen uses before measuring
  // load each face with the very characters it draws (fonts arrive in unicode-range subsets, and load()
  // with no text only checks a space), then wait until every text's width stops changing
  const faces = new Map<string, Set<string>>();
  host.querySelectorAll('*').forEach((e) => {
    const k = getComputedStyle(e);
    const f = `${k.fontStyle} ${k.fontWeight} ${k.fontSize} ${k.fontFamily}`;
    const own = [...e.childNodes].filter((c) => c.nodeType === Node.TEXT_NODE).map((c) => c.textContent ?? '').join('');
    const set = faces.get(f) ?? new Set<string>();
    for (const ch of own) set.add(ch);
    faces.set(f, set);
  });
  await Promise.all([...faces].map(([f, chars]) => document.fonts?.load(f, [...chars].join('') || ' ').catch(() => null)));
  const widths = () => {
    let sum = 0;
    const tw = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
    const rg = document.createRange();
    for (let t = tw.nextNode(); t; t = tw.nextNode()) {
      rg.selectNodeContents(t);
      sum += rg.getBoundingClientRect().width;
    }
    return Math.round(sum * 100);
  };
  for (let i = 0, last = -1; i < 20; i++) {
    await document.fonts?.ready;
    await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
    const now = widths();
    if (now === last && document.fonts?.status === 'loaded') break;
    last = now;
  }
  await Promise.all([...host.querySelectorAll('img')].map((i) => (i.complete ? null : new Promise((ok) => ((i.onload = ok), (i.onerror = ok))))));
  await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
  const top = host.firstElementChild as HTMLElement;
  const hr = host.getBoundingClientRect();
  const frame = base('FRAME', pageId, { x: at.x, y: at.y, w: size.w, h: size.h }, name);
  frame.clip = true;
  const pins = new Map<Element, string>();
  host.querySelectorAll<HTMLElement>('[data-pin]').forEach((el) => pins.set(el, pinNames[Number(el.dataset.pin)] ?? `Pin ${el.dataset.pin}`));
  const pinBoxes: Record<number, { x: number; y: number }> = {};
  host.querySelectorAll<HTMLElement>('[data-pin]').forEach((el) => {
    const b = el.getBoundingClientRect();
    pinBoxes[Number(el.dataset.pin)] = { x: at.x + b.left - hr.left, y: at.y + b.top - hr.top };
  });
  const ctx: Ctx = { origin: { x: hr.left, y: hr.top }, nodes: [], pins, jobs: [], styles, frame };
  if (top) walk(top, frame, ctx, { x: 0, y: 0 });
  await Promise.all(ctx.jobs);
  verifySizing(frame, ctx.nodes, pageId);
  root.unmount();
  host.remove();
  return { frame, nodes: ctx.nodes, pinBoxes };
}

const GAP = 160;

/** Build (or refresh) the project's Board file and return its id. */
export async function exportToBoard(p: Project, versions: { label: string; d: FinalDesign; team?: string[]; at?: string }[]): Promise<string> {
  const id = `studio-${p.id}`;
  const now = new Date().toISOString();
  const existing: BoardDoc | null = await fetch(`/api/boards/${id}`)
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);
  const nodes: Record<string, BNode> = {};
  const pages: BPage[] = [];
  const comments: BComment[] = [];
  const styles = new Styles();

  for (const [vi, v] of versions.entries()) {
    const kit = KITS.find((k) => k.id === v.d.kit) ?? KITS[0];
    const pageId = `studio-pg-${vi}`;
    // the team's mark: whose faces show beside the page and each screen, and when they made it
    const madeBy = { team: v.team?.length ? v.team : [v.d.by], at: v.at ?? now, what: v.label };
    const page: BPage = { id: pageId, name: `Studio · ${v.label}`, children: [], bg: '#1e1e1e', madeBy };
    // screen id → its frame and layers, so the prototype can be wired once every screen exists
    const built: Record<string, { frame: BNode; layers: BNode[] }> = {};
    for (const [si, s] of v.d.screens.entries()) {
      const at = { x: si * ((v.d.frame?.w ?? SCREEN_W) + GAP), y: 0 };
      const pinNames = Object.fromEntries(s.pins.map((pin, i) => [pin.n, `${i + 1} · ${techName(pin.tech)}`]));
      const { frame, nodes: ns, pinBoxes } = await screenToNodes(s.C, kit, pageId, at, /^\d+[a-z][a-z-]* · |^\d+ · /.test(s.name) ? s.name : `${String(si + 1).padStart(2, '0')} · ${s.name}`, pinNames, styles, v.d.frame);
      frame.madeBy = madeBy;
      nodes[frame.id] = frame;
      for (const n of ns) nodes[n.id] = n;
      page.children.push(frame.id);
      built[s.id] = { frame, layers: ns };
      // the design's own reasoning, as comments from the designer
      s.pins.forEach((pin, i) => {
        const b = pinBoxes[pin.n];
        if (!b) return;
        comments.push({ id: `sc-${vi}-${si}-${i}`, page: pageId, x: Math.round(b.x), y: Math.round(b.y), node: frame.id, nx: Math.round(b.x - frame.x), ny: Math.round(b.y - frame.y), author: who(v.d.by), at: now, text: `${i + 1} · ${techName(pin.tech)}\n\nWhat you see: ${pin.what}\nWhy: ${pin.why}\nWatch out: ${pin.against}` });
      });
    }
    if (v.d.prototype) wirePrototype(v.d.prototype, built);
    pages.push(page);
  }

  // the design you brought, with the team's critique pinned on it
  if (p.existingScreen?.image) {
    const pageId = 'studio-pg-original';
    const img = await loadImg(p.existingScreen.image).catch(() => null);
    const w = img ? img.width : 1600;
    const h = img ? img.height : 1000;
    const fr = base('FRAME', pageId, { x: 0, y: 0, w, h }, 'Original screen');
    fr.fills = [{ id: nid('p'), type: 'IMAGE', color: '#000000', opacity: 1, visible: true, src: p.existingScreen.image, fit: 'FILL' }];
    nodes[fr.id] = fr;
    pages.push({ id: pageId, name: 'Studio · Original + critique', children: [fr.id], bg: '#1e1e1e' });
    (p.critique?.issues ?? []).forEach((x, i) => {
      if (!x.box) return;
      comments.push({ id: `sc-crit-${i}`, page: pageId, x: Math.round((x.box.x / 100) * w), y: Math.round((x.box.y / 100) * h), node: fr.id, nx: Math.round((x.box.x / 100) * w), ny: Math.round((x.box.y / 100) * h), author: who(x.by), at: now, text: `${x.keep ? 'Keep' : x.severity} · ${x.area}\n\n${x.issue}\n\nBetter: ${x.fix}` });
    });
  }

  // design review comments land on the version they reviewed (round 1 → the oldest version shown)
  const reviews = (p as Project & { designReview?: { by: string; round: number; comments?: { id: string; screen: number; element: string; box?: { x: number; y: number }; issue: string; change: string; severity: string; status?: string }[] }[] }).designReview ?? [];
  const v1Page = pages.find((pg) => pg.name.includes('v1'));
  if (v1Page)
    for (const r of reviews)
      for (const c of r.comments ?? []) {
        const frameId = v1Page.children[c.screen - 1];
        const f = frameId && nodes[frameId];
        if (!f || !c.box) continue;
        comments.push({ id: `sc-rv-${c.id}`, page: v1Page.id, x: Math.round(f.x + (c.box.x / 100) * f.w), y: Math.round(f.y + (c.box.y / 100) * f.h), node: f.id, nx: Math.round((c.box.x / 100) * f.w), ny: Math.round((c.box.y / 100) * f.h), author: who(r.by), at: now, resolved: c.status === 'resolved' || c.status === 'declined_accepted', text: `${c.severity} · ${c.element}\n\n${c.issue}\n\nChange: ${c.change}${c.status ? `\n\nRound 2: ${c.status.replace('_', ' ')}` : ''}` });
      }

  // keep everything the owner made in this Board; replace only Studio pages and Studio comments
  const keepPages = (existing?.pages ?? []).filter((pg) => !pg.id.startsWith('studio-pg-'));
  const keepNodes = Object.fromEntries(Object.entries(existing?.nodes ?? {}).filter(([, n]) => keepPages.some((pg) => isUnder(existing!, n.id, pg.id))));
  const doc: BoardDoc = {
    ...(existing ?? {}),
    id,
    name: existing?.name ?? `${p.title} · Studio`,
    pages: [...pages, ...keepPages],
    nodes: { ...keepNodes, ...nodes },
    comments: [...comments, ...(existing?.comments ?? []).filter((c) => !c.id.startsWith('sc-'))],
    system: { kitId: existing?.system?.kitId ?? 'studio', name: existing?.system?.name ?? `${p.title} (Studio)`, effects: existing?.system?.effects ?? [], ...(existing?.system ?? {}), text: [...(existing?.system?.text ?? []).filter((t) => t.group !== 'Studio'), ...styles.list()] },
    colorStyles: [...(existing?.colorStyles ?? []).filter((c) => !c.id.startsWith('sc-col-')), ...topColours(Object.values(nodes))],
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
  const res = await fetch(`/api/boards/${id}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(doc) });
  if (!res.ok) throw new Error(`Board save failed (${res.status})`);
  return id;
}

/**
 * A kit (e.g. one read from a taste) as its own Board file: the kit's variable collections and text
 * styles installed, plus one page with the given screens as editable frames. Re-running replaces the
 * kit page and the variables; pages you added stay.
 */
export async function kitToBoard(opts: { id: string; name: string; kit: (typeof KITS)[number]; screens: { name: string; C: (p: { k: (typeof KITS)[number] }) => ReactNode }[] }): Promise<string> {
  const { id, kit } = opts;
  const now = new Date().toISOString();
  const existing: BoardDoc | null = await fetch(`/api/boards/${id}`)
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);
  const pageId = 'taste-pg-system';
  const page: BPage = { id: pageId, name: `Taste · ${opts.name}`, children: [], bg: '#1e1e1e' };
  const nodes: Record<string, BNode> = {};
  const styles = new Styles();
  for (const [i, s] of opts.screens.entries()) {
    const { frame, nodes: ns } = await screenToNodes(s.C as FinalDesign['screens'][number]['C'], kit, pageId, { x: i * (SCREEN_W + GAP), y: 0 }, s.name, {}, styles);
    nodes[frame.id] = frame;
    for (const n of ns) nodes[n.id] = n;
    page.children.push(frame.id);
  }
  const keepPages = (existing?.pages ?? []).filter((pg) => pg.id !== pageId);
  const keepNodes = Object.fromEntries(Object.entries(existing?.nodes ?? {}).filter(([, n]) => keepPages.some((pg) => isUnder(existing!, n.id, pg.id))));
  const doc: BoardDoc = {
    ...(existing ?? {}),
    id,
    name: existing?.name ?? `${opts.name} · Taste`,
    pages: [page, ...keepPages],
    nodes: { ...keepNodes, ...nodes },
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
  installKit(doc, kit);
  doc.system = { ...doc.system!, text: [...doc.system!.text, ...styles.list().map((t) => ({ ...t, group: 'From the taste sheet' }))] };
  const res = await fetch(`/api/boards/${id}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(doc) });
  if (!res.ok) throw new Error(`Board save failed (${res.status})`);
  return id;
}

function isUnder(doc: BoardDoc, id: string, pageId: string): boolean {
  let cur = doc.nodes[id];
  for (let i = 0; cur && i < 200; i++) {
    if (cur.parent === pageId) return true;
    cur = doc.nodes[cur.parent];
  }
  return false;
}

/* ---------- text styles: one per distinct family/size/weight, so the Board loads the fonts and you get named styles ---------- */
class Styles {
  private map = new Map<string, TextStyle>();
  add(n: BNode) {
    if (n.type !== 'TEXT' || !n.fontFamily) return;
    const key = [n.fontFamily, n.fontSize, n.fontWeight, n.lineHeight ?? 'auto', n.letterSpacing ?? 0].join('|');
    let st = this.map.get(key);
    if (!st) {
      const size = n.fontSize ?? 14;
      const role = size >= 40 ? 'Display' : size >= 24 ? 'Title' : size >= 16 ? 'Body large' : size >= 13 ? 'Body' : 'Caption';
      st = { id: `st-${this.map.size}-${Date.now().toString(36)}`, group: 'Studio', name: `${role} ${size}${(n.fontWeight ?? 400) >= 600 ? ' · Bold' : (n.fontWeight ?? 400) >= 500 ? ' · Medium' : ''} · ${n.fontFamily}`, fontFamily: n.fontFamily, fontSize: size, fontWeight: n.fontWeight ?? 400, lineHeight: n.lineHeight ?? Math.round(size * 1.3), letterSpacing: n.letterSpacing ?? 0 };
      this.map.set(key, st);
    }
    n.textStyle = st.id;
  }
  list() {
    return [...this.map.values()].sort((a, b) => b.fontSize - a.fontSize);
  }
}

/** the most used solid colours become colour styles */
function topColours(nodes: BNode[]) {
  const count = new Map<string, number>();
  for (const n of nodes) for (const f of n.fills) if (f.type === 'SOLID' && f.opacity === 1) count.set(f.color, (count.get(f.color) ?? 0) + 1);
  return [...count.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([color], i) => ({ id: `sc-col-${i}`, name: `Studio / ${color}`, color }));
}

/* ---------- the prototype: Elena's links become Board reactions, so Play walks the flow ---------- */

const TRANSITION: Record<ProtoLink['animation']['type'], Transition['type']> = { instant: 'INSTANT', dissolve: 'DISSOLVE', smart: 'SMART_ANIMATE', 'move-in': 'MOVE_IN', push: 'PUSH', 'slide-in': 'SLIDE_IN' };
const EASE: Record<ProtoLink['animation']['easing'], Transition['easing']> = { 'ease-out': 'EASE_OUT', 'ease-in-out': 'EASE_IN_AND_OUT', 'ease-in': 'EASE_IN', linear: 'LINEAR', gentle: 'GENTLE' };
const FROM: Record<NonNullable<ProtoLink['animation']['from']>, Transition['direction']> = { left: 'LEFT', right: 'RIGHT', top: 'TOP', bottom: 'BOTTOM' };

export function wirePrototype(proto: Prototype, built: Record<string, { frame: BNode; layers: BNode[] }>): string[] {
  const missing: string[] = [];
  const start = built[proto.start];
  if (start) start.frame.flow = proto.flowName;
  else missing.push(`start screen ${proto.start}`);
  for (const f of proto.flows ?? []) {
    if (built[f.start]) built[f.start].frame.flow = f.name;
    else missing.push(`start screen ${f.start}`);
  }
  proto.links.forEach((l, i) => {
    const src = built[l.from.screen];
    const layer = src?.layers.find((n) => n.name === l.from.layer) ?? (src?.frame.name === l.from.layer ? src.frame : undefined);
    if (!layer) return void missing.push(`${l.from.screen} › ${l.from.layer}`);
    const transition: Transition = { type: TRANSITION[l.animation.type], duration: l.animation.ms / 1000, easing: EASE[l.animation.easing], ...(l.animation.from ? { direction: FROM[l.animation.from] } : {}) };
    const dest = l.to ? built[l.to]?.frame.id : undefined;
    if ((l.action === 'navigate' || l.action === 'overlay') && !dest) return void missing.push(`destination ${l.to}`);
    const action: PAction = l.action === 'back' ? { type: 'BACK', transition } : l.action === 'close' ? { type: 'CLOSE', transition } : { type: 'NODE', navigation: l.action === 'overlay' ? 'OVERLAY' : 'NAVIGATE', destination: dest!, transition };
    const trigger: Reaction['trigger'] = l.trigger === 'hover' ? { type: 'ON_HOVER' } : l.trigger === 'key' ? { type: 'ON_KEY_DOWN', keys: l.key ? [l.key] : [] } : { type: 'ON_CLICK' };
    layer.reactions = [...(layer.reactions ?? []), { id: `sp-${l.from.screen}-${i}`, trigger, actions: [action] }];
  });
  return missing;
}
