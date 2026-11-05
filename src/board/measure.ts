import type { BNode } from './types';

/** Text sizing: an offscreen DOM element measures with the browser's own line breaking. */
let el: HTMLDivElement | null = null;
const cache = new Map<string, { w: number; h: number; ink: number }>();

export function textCss(n: BNode): Record<string, string | number> {
  return {
    fontFamily: `${n.fontFamily ?? 'Inter'}, ui-sans-serif, system-ui, sans-serif`,
    fontSize: `${n.fontSize ?? 16}px`,
    fontWeight: n.fontWeight ?? 400,
    fontStyle: n.italic ? 'italic' : 'normal',
    lineHeight: n.lineHeight ? `${n.lineHeight}px` : 'normal',
    letterSpacing: `${((n.letterSpacing ?? 0) / 100) * (n.fontSize ?? 16)}px`,
    textAlign: (n.textAlign ?? 'LEFT').toLowerCase(),
    textTransform: n.textCase === 'UPPER' ? 'uppercase' : n.textCase === 'LOWER' ? 'lowercase' : n.textCase === 'TITLE' ? 'capitalize' : 'none',
    textDecoration: [n.underline ? 'underline' : '', n.strike ? 'line-through' : ''].filter(Boolean).join(' ') || 'none',
    whiteSpace: 'pre-wrap',
    // Figma breaks a word that is wider than the box; CSS lets it overflow unless the design asked otherwise
    overflowWrap: n.keepWords ? 'normal' : 'break-word',
    fontVariantNumeric: n.tnum ? 'tabular-nums' : 'normal',
    // variable-font axes set in the font picker ('wdth' 75, 'opsz' 24 …); weight stays font-weight
    fontVariationSettings: n.fontAxes && Object.keys(n.fontAxes).length ? Object.entries(n.fontAxes).map(([k, v]) => `"${k}" ${v}`).join(', ') : 'normal',
    fontOpticalSizing: n.fontAxes?.opsz != null ? 'none' : 'auto',
  };
}

/** A measurement taken before its web font arrives is the fallback font's size: never cache it; load the font
 *  and announce when it lands, so the board lays text out again with the real metrics. */
let fontsTimer = 0;
const loading = new Set<string>();
function whenFontReady(font: string, text: string) {
  if (loading.has(font)) return;
  loading.add(font);
  document.fonts
    .load(font, text || ' ')
    .catch(() => null)
    .finally(() => {
      loading.delete(font);
      clearTimeout(fontsTimer);
      fontsTimer = window.setTimeout(() => window.dispatchEvent(new Event('board:fonts-changed')), 30);
    });
}

let ctx2d: CanvasRenderingContext2D | null = null;
/** Distance from a text layer's top to its first baseline, as the Board draws it (px line height,
 *  glyphs centred in the line box the way CSS does). */
export function textBaseline(n: BNode): number {
  const fs = n.fontSize ?? 16;
  if (typeof document === 'undefined') return fs;
  ctx2d ??= document.createElement('canvas').getContext('2d');
  let asc = fs * 0.97;
  let desc = fs * 0.24;
  if (ctx2d) {
    ctx2d.font = `${n.italic ? 'italic ' : ''}${n.fontWeight ?? 400} ${fs}px ${n.fontFamily ?? 'Inter'}, ui-sans-serif, system-ui, sans-serif`;
    const m = ctx2d.measureText('Hg');
    asc = m.fontBoundingBoxAscent;
    desc = m.fontBoundingBoxDescent;
  }
  const lh = n.lineHeight ?? asc + desc;
  return (lh - (asc + desc)) / 2 + asc;
}

/** width = null → auto width (no wrapping); 'min' → the narrowest the text can get (its longest word). */
export function measureText(n: BNode, width: number | null | 'min'): { w: number; h: number; ink: number } {
  const key = JSON.stringify([n.text, n.fontFamily, n.fontSize, n.fontWeight, n.italic, n.lineHeight, n.letterSpacing, n.textCase, n.tnum, n.keepWords, n.fontAxes, width]);
  const hit = cache.get(key);
  if (hit) return hit;
  if (typeof document === 'undefined') return { w: n.w, h: n.h, ink: n.w };
  if (!el) {
    el = document.createElement('div');
    el.style.cssText = 'position:absolute;left:-99999px;top:0;visibility:hidden;pointer-events:none;';
    document.body.appendChild(el);
  }
  Object.assign(el.style, textCss(n) as Partial<CSSStyleDeclaration>);
  el.style.width = width === null ? 'max-content' : width === 'min' ? 'min-content' : `${width}px`;
  el.style.whiteSpace = width === null ? 'pre' : 'pre-wrap';
  // an empty line still has height
  el.textContent = (n.text ?? '') + ((n.text ?? '').endsWith('\n') || !n.text ? '​' : '');
  const r = el.getBoundingClientRect();
  // the glyphs' own extent (the longest line) — a wrapped text's box in CSS shrink-wraps to it
  let ink = r.width;
  if (typeof width === 'number') {
    const rg = document.createRange();
    rg.selectNodeContents(el);
    ink = rg.getBoundingClientRect().width;
  }
  const out = { w: Math.ceil(r.width * 100) / 100, h: Math.ceil(r.height * 100) / 100, ink: Math.ceil(ink * 100) / 100 };
  const font = `${n.italic ? 'italic ' : ''}${n.fontWeight ?? 400} ${n.fontSize ?? 16}px "${n.fontFamily ?? 'Inter'}"`;
  if (document.fonts && !document.fonts.check(font, n.text || ' ')) {
    whenFontReady(font, n.text ?? '');
    return out;
  }
  if (cache.size > 4000) cache.clear();
  cache.set(key, out);
  return out;
}
