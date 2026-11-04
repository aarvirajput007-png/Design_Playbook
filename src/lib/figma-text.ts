/**
 * Shaped text for the Figma clipboard. Figma draws pasted text from the glyph outlines sent with it
 * (derivedTextData), even when it has the font; without them it draws the text blank unless an
 * auto-layout resize makes it lay the text out itself. With glyphs, every text keeps its true sizing
 * (Hug / Fill / Fixed) — no stretch tricks, no wrapper frames.
 *
 * Positions and line breaks come from the browser (the same layout the Board draws), outlines from
 * the font file (static TTF from Google Fonts via /api/board-fonts), in the format Figma reads:
 * em units, y up, origin on the baseline; advances in em; one baseline record per line.
 */
import type { TextNode } from './figma-tree';

type OTFont = {
  unitsPerEm: number;
  charToGlyph(c: string): { index: number; advanceWidth: number; getPath(x: number, y: number, size: number): { commands: { type: string; x?: number; y?: number; x1?: number; y1?: number; x2?: number; y2?: number }[] } };
  hasChar(c: string): boolean;
};

const fonts = new Map<string, Promise<{ font: OTFont; digest: Uint8Array; weight: number } | null>>();
/** CSS font matching: the weight asked for, else the nearest that exists (bolder first above 500, lighter first below). */
async function loadFont(family: string, weight: number, italic: boolean, text = '') {
  const w = Math.round(weight / 100) * 100;
  const up = [...Array(9)].map((_, i) => (i + 1) * 100).filter((x) => x > w);
  const down = [...Array(9)].map((_, i) => (i + 1) * 100).filter((x) => x < w).reverse();
  for (const cand of [w, ...(w > 500 ? [...up, ...down] : [...down, ...up])]) {
    const f = await loadExact(family, cand, italic, text);
    if (f) return f;
  }
  return null;
}
function loadExact(family: string, weight: number, italic: boolean, text = '') {
  const key = `${family}|${weight}|${italic}|${text}`;
  let p = fonts.get(key);
  if (!p) {
    p = (async () => {
      try {
        const url = `/api/board-fonts?family=${encodeURIComponent(family)}&weight=${weight}&italic=${italic ? 1 : 0}${text ? `&text=${encodeURIComponent(text)}` : ''}`;
        let r = await fetch(url).catch(() => null);
        if (!r || r.status >= 500) r = await fetch(url).catch(() => null); // one retry: Google can blip
        // the hosted site has no font service: the fonts the project uses ship as static files
        if ((!r || !r.ok || !/font|octet/.test(r.headers.get('content-type') ?? '')) && !text) r = await fetch(`/static-api/fonts/${family.replace(/ /g, '_')}-${weight}${italic ? 'i' : ''}.ttf`).catch(() => null);
        if (r?.ok && !/font|octet/.test(r.headers.get('content-type') ?? '')) r = null; // an HTML page is not a font
        if (!r?.ok) {
          if (!r || r.status >= 500) fonts.delete(key); // a network failure isn't remembered; a missing weight is
          return null;
        }
        const buf = await r.arrayBuffer();
        const { parse } = await import('opentype.js');
        const font = parse(buf) as unknown as OTFont;
        const digest = new Uint8Array(await crypto.subtle.digest('SHA-1', buf));
        return { font, digest, weight };
      } catch {
        return null;
      }
    })();
    fonts.set(key, p);
  }
  return p;
}

const STYLE_NAMES: Record<number, string> = { 100: 'Thin', 200: 'Extra Light', 300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'Semi Bold', 700: 'Bold', 800: 'Extra Bold', 900: 'Black' };
export const styleName = (weight: number, italic: boolean) => {
  const w = STYLE_NAMES[Math.round(weight / 100) * 100] ?? 'Regular';
  return italic ? (w === 'Regular' ? 'Italic' : `${w} Italic`) : w;
};

/** Figma path commands blob: 0 close, 1 move, 2 line, 4 cubic; float32 LE; em units, y up. */
type Cmd = { type: string; x?: number; y?: number; x1?: number; y1?: number; x2?: number; y2?: number };
function glyphBlob(cmds: Cmd[], size: number): Uint8Array {
  const out: number[][] = [];
  let cx = 0;
  let cy = 0;
  const pt = (x = 0, y = 0) => [x / size, -y / size];
  for (const c of cmds) {
    if (c.type === 'M') (out.push([1, ...pt(c.x, c.y)]), (cx = c.x ?? 0), (cy = c.y ?? 0));
    else if (c.type === 'L') (out.push([2, ...pt(c.x, c.y)]), (cx = c.x ?? 0), (cy = c.y ?? 0));
    else if (c.type === 'C') (out.push([4, ...pt(c.x1, c.y1), ...pt(c.x2, c.y2), ...pt(c.x, c.y)]), (cx = c.x ?? 0), (cy = c.y ?? 0));
    else if (c.type === 'Q') {
      const qx1 = c.x1 ?? 0;
      const qy1 = c.y1 ?? 0;
      const qx = c.x ?? 0;
      const qy = c.y ?? 0;
      out.push([4, ...pt(cx + (2 / 3) * (qx1 - cx), cy + (2 / 3) * (qy1 - cy)), ...pt(qx + (2 / 3) * (qx1 - qx), qy + (2 / 3) * (qy1 - qy)), ...pt(qx, qy)]);
      cx = qx;
      cy = qy;
    } else if (c.type === 'Z') out.push([0]);
  }
  if (!out.length) out.push([0]); // whitespace: a lone close, as Figma stores it
  const len = out.reduce((s, o) => s + 1 + (o.length - 1) * 4, 0);
  const bytes = new Uint8Array(len);
  const dv = new DataView(bytes.buffer);
  let at = 0;
  for (const o of out) {
    bytes[at++] = o[0];
    for (let i = 1; i < o.length; i++) (dv.setFloat32(at, o[i], true), (at += 4));
  }
  return bytes;
}

export interface ShapedGlyph {
  blob: Uint8Array;
  x: number;
  y: number;
  fontSize: number;
  firstCharacter: number;
  advance: number;
  styleID: number;
}
export interface Shaped {
  glyphs: ShapedGlyph[];
  baselines: { firstCharacter: number; endCharacter: number; position: { x: number; y: number }; width: number; lineY: number; lineHeight: number; lineAscent: number }[];
  offsets: number[];
  fonts: { key: { family: string; style: string; postscript: string }; fontLineHeight: number; fontDigest: Uint8Array; fontStyle: 'NORMAL' | 'ITALIC'; fontWeight: number }[];
  decorations: { rects: { x: number; y: number; w: number; h: number }[]; styleID: number }[];
  size: { x: number; y: number };
  /** Truncate: glyphs from this index on are hidden (an ellipsis glyph sits just before it) */
  truncationStartIndex: number;
  truncatedHeight: number;
}

/** Lay a text out exactly as the Board draws it and shape it. null when a font or a glyph is missing. */
export async function shapeText(n: TextNode): Promise<Shaped | null> {
  const chars = n.runs.map((r) => r.text).join('');
  if (!chars.trim()) return null;
  const faces = await Promise.all(n.runs.map((r) => loadFont(n.family, r.weight, r.italic)));
  if (faces.some((f) => !f)) return null;
  // every character needs a real glyph (not the font's placeholder): the run's font first, then the
  // fallbacks a browser would reach for; a character none of them has leaves the text to Figma
  const shownAll = n.upper ? chars.toUpperCase() : chars;
  if (shownAll.length !== chars.length) return null;
  const real = (f: OTFont, ch: string) => f.hasChar(ch) && f.charToGlyph(ch).index !== 0;
  const pick: (Awaited<ReturnType<typeof loadFont>>)[][] = [];
  for (const [i, r] of n.runs.entries()) {
    const per: (Awaited<ReturnType<typeof loadFont>>)[] = [];
    for (const ch of n.upper ? r.text.toUpperCase() : r.text) {
      if (ch === '\n' || ch === ' ' || real(faces[i]!.font, ch)) {
        per.push(faces[i]);
        continue;
      }
      let found: Awaited<ReturnType<typeof loadFont>> = null;
      const need = [...new Set([...(n.upper ? r.text.toUpperCase() : r.text)].filter((x) => x !== '\n' && x !== ' ' && !real(faces[i]!.font, x)))].join('');
      for (const [fam, w, it] of [[n.family, r.weight, r.italic], ['Noto Sans Symbols 2', 400, false], ['Noto Sans Symbols', 400, false], ['Noto Sans', r.weight, false]] as const) {
        const f = await loadFont(fam, w, it, need);
        if (f && real(f.font, ch)) {
          found = { ...f, family: fam } as typeof f & { family: string };
          break;
        }
      }
      if (!found) return null;
      per.push(found);
    }
    pick.push(per);
  }

  // the Board's own layout of this text (line breaks, kerning, spacing), measured character by character
  const box = document.createElement('div');
  const wrap = n.sizeH !== 'HUG' && !n.truncate; // a truncated text is laid out whole on one line, then cut
  box.style.cssText = `position:fixed;left:-40000px;top:0;width:${wrap ? `${n.w}px` : 'max-content'};white-space:${wrap ? 'pre-wrap' : 'pre'};overflow-wrap:break-word;font-family:${JSON.stringify(n.family)},ui-sans-serif,system-ui,sans-serif;line-height:${n.line ? `${n.line}px` : 'normal'};letter-spacing:${n.tracking || 0}px;text-align:${n.align.toLowerCase()};text-transform:${n.upper ? 'uppercase' : 'none'};font-variant-ligatures:none;font-optical-sizing:none;font-kerning:normal;font-size:${n.runs[0].size}px;font-weight:${n.runs[0].weight};font-style:${n.runs[0].italic ? 'italic' : 'normal'}`; // the line's strut uses the text's own size, as the Board's text element does
  // a zero-size marker on the baseline: where the browser really puts it (no font-metric guessing)
  const probe = document.createElement('span');
  probe.style.cssText = `display:inline-block;width:0;height:0;vertical-align:baseline;font-size:${n.runs[0].size}px;font-weight:${n.runs[0].weight}`;
  box.appendChild(probe);
  const spans: HTMLSpanElement[] = [];
  for (const r of n.runs) {
    const s = document.createElement('span');
    s.textContent = r.text;
    s.style.cssText = `font-size:${r.size}px;font-weight:${r.weight};font-style:${r.italic ? 'italic' : 'normal'}`;
    box.appendChild(s);
    spans.push(s);
  }
  document.body.appendChild(box);
  try {
    const o = box.getBoundingClientRect();
    const rg = document.createRange();
    type C = { i: number; ch: string; run: number; x: number; top: number; w: number; h: number };
    const cs: C[] = [];
    let idx = 0;
    spans.forEach((s, ri) => {
      const t = s.firstChild as Text | null;
      const len = t?.length ?? 0;
      for (let k = 0; k < len; k++) {
        rg.setStart(t!, k);
        rg.setEnd(t!, k + 1);
        const q = [...rg.getClientRects()].find((x) => x.width > 0 || x.height > 0);
        cs.push({ i: idx + k, ch: t!.data[k], run: ri, x: q ? q.left - o.left : 0, top: q ? q.top - o.top : 0, w: q?.width ?? 0, h: q?.height ?? 0 });
      }
      idx += len;
    });
    // lines: by the top of each character's box
    const lines: C[][] = [];
    for (const c of cs) {
      if (c.ch === '\n') continue;
      const line = lines.find((l) => Math.abs(l[0].top - c.top) < 2);
      if (line) line.push(c);
      else lines.push([c]);
    }
    lines.sort((a, b) => a[0].top - b[0].top);
    const probeTop = probe.getBoundingClientRect().top - o.top;
    const firstContentTop = lines[0] ? Math.min(...lines[0].map((c) => c.top)) : 0;
    const baseFromContent = probeTop - firstContentTop; // baseline below the top of a character's box
    const g2d = document.createElement('canvas').getContext('2d')!;
    const metrics = (ri: number) => {
      const r = n.runs[ri];
      g2d.font = `${r.italic ? 'italic ' : ''}${r.weight} ${r.size}px ${JSON.stringify(n.family)}, ui-sans-serif, system-ui, sans-serif`;
      const m = g2d.measureText('Hg');
      return { asc: m.fontBoundingBoxAscent, desc: m.fontBoundingBoxDescent };
    };
    const glyphs: ShapedGlyph[] = [];
    const widths: number[] = [];
    const usedFallback = new Set<NonNullable<Awaited<ReturnType<typeof loadFont>>>>();
    const offsets = new Array(chars.length).fill(0);
    const baselines: Shaped['baselines'] = [];
    const deco = new Map<number, Shaped['decorations'][number]['rects']>();
    // the same style ids the encoder gives runs (first run 0, each new look the next number)
    const ids = new Map<string, number>();
    const runStyle = n.runs.map((r) => {
      const k = `${r.weight}|${r.italic}|${r.size}|${r.color.r},${r.color.g},${r.color.b},${r.color.a}|${r.underline}|${r.strike}`;
      if (!ids.has(k)) ids.set(k, ids.size);
      return ids.get(k)!;
    });
    const styleOf = (ri: number) => runStyle[ri];
    for (const line of lines) {
      line.sort((a, b) => a.i - b.i);
      const contentTop = Math.min(...line.map((c) => c.top));
      const lineH = n.line ?? Math.max(...line.map((c) => c.h));
      const baseY = contentTop + baseFromContent;
      const lineTop = lines.indexOf(line) * lineH;
      void metrics;
      const startX = Math.min(...line.map((c) => c.x));
      for (const c of line) {
        const r = n.runs[c.run];
        const runStart = n.runs.slice(0, c.run).reduce((t, x) => t + x.text.length, 0);
        const face = pick[c.run][c.i - runStart] ?? faces[c.run]!;
        if (face !== faces[c.run]) usedFallback.add(face as NonNullable<typeof face>);
        const shown = n.upper ? c.ch.toUpperCase() : c.ch;
        const gl = face.font.charToGlyph(shown);
        const blob = glyphBlob(c.ch === ' ' ? [] : gl.getPath(0, 0, r.size).commands, r.size);
        glyphs.push({ blob, x: c.x, y: baseY, fontSize: r.size, firstCharacter: c.i, advance: gl.advanceWidth / face.font.unitsPerEm, styleID: styleOf(c.run) });
        widths.push(c.w);
        offsets[c.i] = c.x - startX;
        if (r.underline || r.strike) {
          const list = deco.get(styleOf(c.run)) ?? [];
          const y = r.underline ? baseY + r.size * 0.1 : baseY - r.size * 0.3;
          list.push({ x: c.x, y, w: c.w, h: Math.max(1, r.size / 14) });
          deco.set(styleOf(c.run), list);
        }
      }
      const first = line[0].i;
      const last = line[line.length - 1].i;
      baselines.push({ firstCharacter: first, endCharacter: last + 1, position: { x: startX, y: baseY }, width: n.w, lineY: lineTop, lineHeight: lineH, lineAscent: baseY - lineTop });
    }
    // Truncate (Figma's way): the whole line is laid out, an ellipsis glyph goes where it is cut, and
    // Figma hides every glyph from truncationStartIndex on
    let truncationStartIndex = -1;
    let truncatedHeight = -1;
    if (n.truncate && lines.length === 1 && glyphs.length) {
      const right = Math.max(...glyphs.map((g, k) => g.x + widths[k]));
      const r0 = n.runs[0];
      const f0 = faces[0]!.font;
      const ell = f0.charToGlyph('…');
      if (right > n.w + 0.5 && ell.index !== 0) {
        const ellW = (ell.advanceWidth / f0.unitsPerEm) * r0.size + (n.tracking || 0);
        let cut = glyphs.findIndex((g, k) => g.x + widths[k] > n.w - ellW);
        if (cut < 0) cut = glyphs.length;
        // no trailing space before the ellipsis
        while (cut > 0 && chars[glyphs[cut - 1].firstCharacter] === ' ') cut--;
        const ellX = cut > 0 ? glyphs[cut - 1].x + widths[cut - 1] : 0;
        glyphs.splice(cut, 0, { blob: glyphBlob(ell.getPath(0, 0, r0.size).commands, r0.size), x: ellX, y: glyphs[0].y, fontSize: r0.size, firstCharacter: glyphs[Math.min(cut, glyphs.length - 1)].firstCharacter, advance: ell.advanceWidth / f0.unitsPerEm, styleID: glyphs[0].styleID });
        truncationStartIndex = cut + 1;
        truncatedHeight = baselines[0]?.lineHeight ?? n.h;
      }
    }
    const seen = new Set<string>();
    const fontsMeta: Shaped['fonts'] = [];
    n.runs.forEach((r, ri) => {
      const k = `${r.weight}|${r.italic}`;
      if (seen.has(k)) return;
      seen.add(k);
      fontsMeta.push({ key: { family: n.family, style: styleName(faces[ri]!.weight, r.italic), postscript: '' }, fontLineHeight: 1.2, fontDigest: faces[ri]!.digest, fontStyle: r.italic ? 'ITALIC' : 'NORMAL', fontWeight: faces[ri]!.weight });
    });
    for (const f of usedFallback) {
      const fam = (f as typeof f & { family?: string }).family ?? n.family;
      fontsMeta.push({ key: { family: fam, style: styleName(f.weight, false), postscript: '' }, fontLineHeight: 1.2, fontDigest: f.digest, fontStyle: 'NORMAL', fontWeight: f.weight });
    }
    return { truncationStartIndex, truncatedHeight, glyphs, baselines, offsets, fonts: fontsMeta, decorations: [...deco].map(([styleID, rects]) => ({ styleID, rects })), size: { x: n.w, y: n.h } };
  } finally {
    box.remove();
  }
}
