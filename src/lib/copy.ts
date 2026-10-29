/**
 * Serialises a rendered preview into plain SVG markup. Figma turns pasted SVG text into
 * editable vector layers (frames, rectangles, text), so this is the "Copy for Figma" path.
 */

interface Ctx {
  originX: number;
  originY: number;
  scale: number;
  defs: string[];
  uid: number;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const r2 = (n: number) => Math.round(n * 100) / 100;

/** "rgba(1, 2, 3, 0.5)" -> { color: "rgb(1,2,3)", opacity: 0.5 } ; null when fully transparent. */
function paint(css: string): { color: string; opacity: number } | null {
  const m = css.match(/rgba?\(([^)]+)\)/);
  if (!m) return css && css !== 'transparent' && css !== 'none' ? { color: css, opacity: 1 } : null;
  const parts = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
  const a = parts.length > 3 ? parts[3] : 1;
  if (a === 0) return null;
  return { color: `rgb(${parts[0]},${parts[1]},${parts[2]})`, opacity: a };
}
const fillAttr = (p: { color: string; opacity: number }, kind = 'fill') =>
  `${kind}="${p.color}"${p.opacity < 1 ? ` ${kind}-opacity="${r2(p.opacity)}"` : ''}`;

function rectPath(x: number, y: number, w: number, h: number, [tl, tr, br, bl]: number[]): string {
  const c = (r: number) => Math.min(r, w / 2, h / 2);
  const [a, b, cc, d] = [c(tl), c(tr), c(br), c(bl)];
  return `M${r2(x + a)},${r2(y)}H${r2(x + w - b)}${b ? `A${r2(b)},${r2(b)} 0 0 1 ${r2(x + w)},${r2(y + b)}` : ''}V${r2(y + h - cc)}${cc ? `A${r2(cc)},${r2(cc)} 0 0 1 ${r2(x + w - cc)},${r2(y + h)}` : ''}H${r2(x + d)}${d ? `A${r2(d)},${r2(d)} 0 0 1 ${r2(x)},${r2(y + h - d)}` : ''}V${r2(y + a)}${a ? `A${r2(a)},${r2(a)} 0 0 1 ${r2(x + a)},${r2(y)}` : ''}Z`;
}

function gradient(bgImage: string, ctx: Ctx): string | null {
  const m = bgImage.match(/linear-gradient\((.*)\)/);
  if (!m) return null;
  const angleMatch = m[1].match(/^\s*(-?[\d.]+)deg/);
  const angle = angleMatch ? +angleMatch[1] : 180;
  const colors = [...m[1].matchAll(/rgba?\([^)]+\)/g)].map((c) => paint(c[0])).filter(Boolean) as { color: string; opacity: number }[];
  if (colors.length < 2) return null;
  const rad = ((angle - 90) * Math.PI) / 180;
  const [x, y] = [Math.cos(rad) / 2, Math.sin(rad) / 2];
  const id = `g${ctx.uid++}`;
  const stops = colors
    .map((c, i) => `<stop offset="${r2(i / (colors.length - 1))}" stop-color="${c.color}"${c.opacity < 1 ? ` stop-opacity="${c.opacity}"` : ''}/>`)
    .join('');
  ctx.defs.push(`<linearGradient id="${id}" x1="${r2(0.5 - x)}" y1="${r2(0.5 - y)}" x2="${r2(0.5 + x)}" y2="${r2(0.5 + y)}">${stops}</linearGradient>`);
  return `url(#${id})`;
}

function shadowFilter(boxShadow: string, ctx: Ctx): string | null {
  if (!boxShadow || boxShadow === 'none') return null;
  const shadows = boxShadow.split(/,(?![^(]*\))/).map((s) => s.trim());
  const prims = shadows
    .filter((s) => !s.includes('inset'))
    .map((s) => {
      const col = paint(s.match(/rgba?\([^)]+\)/)?.[0] ?? '');
      const nums = s.replace(/rgba?\([^)]+\)/, '').trim().split(/\s+/).map(parseFloat);
      const [dx = 0, dy = 0, blur = 0, spread = 0] = nums;
      if (!col || spread > 0) return '';
      return `<feDropShadow dx="${dx}" dy="${dy}" stdDeviation="${r2(blur / 2)}" flood-color="${col.color}" flood-opacity="${r2(col.opacity)}"/>`;
    })
    .filter(Boolean);
  if (!prims.length) return null;
  const id = `s${ctx.uid++}`;
  ctx.defs.push(`<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%">${prims.join('')}</filter>`);
  return `url(#${id})`;
}

function box(el: Element, ctx: Ctx) {
  const r = el.getBoundingClientRect();
  return {
    x: (r.left - ctx.originX) / ctx.scale,
    y: (r.top - ctx.originY) / ctx.scale,
    w: r.width / ctx.scale,
    h: r.height / ctx.scale,
  };
}

function textLines(node: Text, ctx: Ctx): string {
  const raw = node.textContent ?? '';
  if (!raw.trim()) return '';
  const parent = node.parentElement!;
  const cs = getComputedStyle(parent);
  const p = paint(cs.color);
  if (!p) return '';
  const upper = cs.textTransform === 'uppercase';
  const fontSize = parseFloat(cs.fontSize);
  const family = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim();
  const ls = cs.letterSpacing === 'normal' ? 0 : parseFloat(cs.letterSpacing);

  // Group words by their rendered line so wrapped text keeps its line breaks.
  const lines: { x: number; top: number; h: number; text: string }[] = [];
  const range = document.createRange();
  const re = /\S+\s*/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw))) {
    range.setStart(node, m.index);
    range.setEnd(node, m.index + m[0].trimEnd().length);
    const rr = range.getBoundingClientRect();
    if (!rr.width) continue;
    const top = (rr.top - ctx.originY) / ctx.scale;
    const last = lines[lines.length - 1];
    if (last && Math.abs(last.top - top) < fontSize * 0.5) last.text += m[0];
    else lines.push({ x: (rr.left - ctx.originX) / ctx.scale, top, h: rr.height / ctx.scale, text: m[0] });
  }

  if (!lines.length) return '';
  // one <text> per paragraph (Figma imports it as one text layer), whole-pixel positions so it renders crisp
  const spans = lines
    .map((l) => {
      const t = upper ? l.text.trimEnd().toUpperCase() : l.text.trimEnd();
      return `<tspan x="${Math.round(l.x)}" y="${Math.round(l.top + l.h / 2 + fontSize * 0.35)}">${esc(t)}</tspan>`;
    })
    .join('');
  return `<text font-family="${esc(family)}" font-size="${fontSize}" font-weight="${cs.fontWeight}"${ls ? ` letter-spacing="${ls}"` : ''} ${fillAttr(p)}>${spans}</text>`;
}

function walk(el: Element, ctx: Ctx): string {
  const cs = getComputedStyle(el);
  if (cs.display === 'none' || cs.visibility === 'hidden') return '';
  const b = box(el, ctx);

  if (el instanceof SVGSVGElement) {
    const clone = el.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('x', String(r2(b.x)));
    clone.setAttribute('y', String(r2(b.y)));
    clone.setAttribute('width', String(r2(b.w)));
    clone.setAttribute('height', String(r2(b.h)));
    clone.removeAttribute('class');
    return clone.outerHTML.replace(/currentColor/g, paint(cs.color)?.color ?? '#000');
  }

  const radii = [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius].map((v) =>
    v.endsWith('%') ? (parseFloat(v) / 100) * Math.min(b.w, b.h) : parseFloat(v) || 0,
  );
  const d = rectPath(b.x, b.y, b.w, b.h, radii);
  const out: string[] = [];

  const bg = paint(cs.backgroundColor);
  const grad = cs.backgroundImage !== 'none' ? gradient(cs.backgroundImage, ctx) : null;
  const filter = shadowFilter(cs.boxShadow, ctx);
  if (bg || grad || filter) {
    const fill = grad ? `fill="${grad}"` : bg ? fillAttr(bg) : 'fill="#ffffff" fill-opacity="0.001"';
    out.push(`<path d="${d}" ${fill}${filter ? ` filter="${filter}"` : ''}/>`);
  }

  const sides = (['Top', 'Right', 'Bottom', 'Left'] as const).map((s) => ({
    w: parseFloat(cs.getPropertyValue(`border-${s.toLowerCase()}-width`)) || 0,
    p: cs.getPropertyValue(`border-${s.toLowerCase()}-style`) === 'none' ? null : paint(cs.getPropertyValue(`border-${s.toLowerCase()}-color`)),
  }));
  const uniform = sides.every((s) => s.w === sides[0].w && s.p?.color === sides[0].p?.color);
  if (uniform && sides[0].w > 0 && sides[0].p) {
    const w = sides[0].w;
    out.push(`<path d="${rectPath(b.x + w / 2, b.y + w / 2, b.w - w, b.h - w, radii.map((r) => Math.max(0, r - w / 2)))}" fill="none" ${fillAttr(sides[0].p, 'stroke')} stroke-width="${w}"/>`);
  } else {
    const [t, rgt, btm, lft] = sides;
    if (t.w && t.p) out.push(`<rect x="${r2(b.x)}" y="${r2(b.y)}" width="${r2(b.w)}" height="${t.w}" ${fillAttr(t.p)}/>`);
    if (btm.w && btm.p) out.push(`<rect x="${r2(b.x)}" y="${r2(b.y + b.h - btm.w)}" width="${r2(b.w)}" height="${btm.w}" ${fillAttr(btm.p)}/>`);
    if (lft.w && lft.p) out.push(`<rect x="${r2(b.x)}" y="${r2(b.y)}" width="${lft.w}" height="${r2(b.h)}" ${fillAttr(lft.p)}/>`);
    if (rgt.w && rgt.p) out.push(`<rect x="${r2(b.x + b.w - rgt.w)}" y="${r2(b.y)}" width="${rgt.w}" height="${r2(b.h)}" ${fillAttr(rgt.p)}/>`);
  }

  const children: string[] = [];
  el.childNodes.forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE) children.push(textLines(n as Text, ctx));
    else if (n instanceof Element) children.push(walk(n, ctx));
  });
  const inner = children.join('');

  const clip = cs.overflow === 'hidden' || cs.overflowX === 'hidden';
  if (clip && inner && radii.some(Boolean)) {
    const id = `c${ctx.uid++}`;
    ctx.defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
    out.push(`<g clip-path="url(#${id})">${inner}</g>`);
  } else out.push(inner);

  const op = parseFloat(cs.opacity);
  const body = out.join('');
  return op < 1 ? `<g opacity="${op}">${body}</g>` : body;
}

export function elementToSvg(root: HTMLElement, scale = 1): string {
  const r = root.getBoundingClientRect();
  const ctx: Ctx = { originX: r.left, originY: r.top, scale, defs: [], uid: 0 };
  const body = walk(root, ctx);
  const w = Math.ceil(r.width / scale);
  const h = Math.ceil(r.height / scale);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none">${
    ctx.defs.length ? `<defs>${ctx.defs.join('')}</defs>` : ''
  }${body}</svg>`;
}

export async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
}

/**
 * Copies an uploaded asset so it pastes into Figma, Slack or docs.
 * SVG goes as markup (Figma turns it into editable vectors); raster images go as PNG,
 * the one image type every browser clipboard accepts.
 */
export async function copyAsset(url: string, type: string): Promise<'svg' | 'image' | 'link'> {
  if (type === 'image/svg+xml') {
    await copyText(await (await fetch(url)).text());
    return 'svg';
  }
  if (type.startsWith('image/') && 'ClipboardItem' in window) {
    const png = (async () => {
      const blob = await (await fetch(url)).blob();
      if (blob.type === 'image/png') return blob;
      const bmp = await createImageBitmap(blob);
      const c = document.createElement('canvas');
      c.width = bmp.width;
      c.height = bmp.height;
      c.getContext('2d')!.drawImage(bmp, 0, 0);
      return await new Promise<Blob>((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(new Error('Could not encode PNG'))), 'image/png'));
    })();
    // pass the promise so Safari keeps the user-gesture
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
    return 'image';
  }
  await copyText(new URL(url, location.href).href);
  return 'link';
}

/**
 * "Copy for Figma": an auto-layout layer tree for the Design Playbook Figma plugin. Goes on the
 * clipboard (paste into the plugin) and to the local API (the plugin picks it up when it opens).
 */
export async function copyForFigma(root: HTMLElement, scale: number, name: string, platform: string): Promise<void> {
  const { figmaTree } = await import('./figma-tree');
  const payload = figmaTree(root, scale, name, platform);
  await writeFigmaClipboard(payload, elementToSvg(root, scale));
}

/** Several DOM sections, each captured at its own scale, stacked into one Figma paste. */
export async function copyForFigmaParts(parts: { el: HTMLElement; scale?: number; name: string }[], name: string, platform: string): Promise<void> {
  const { figmaTree } = await import('./figma-tree');
  const GAP = 48;
  const PAD = 48;
  const roots = parts.map((p) => {
    const r = figmaTree(p.el, p.scale ?? 1, p.name, platform).root;
    r.abs = false;
    r.sizeH = 'FIXED';
    r.sizeV = 'FIXED';
    return r;
  });
  const w = Math.max(...roots.map((r) => r.w)) + PAD * 2;
  const h = roots.reduce((s, r) => s + r.h, 0) + GAP * (roots.length - 1) + PAD * 2;
  const payload = {
    kind: 'playbook-figma' as const,
    version: 1 as const,
    name,
    platform,
    root: {
      t: 'frame' as const, name, w, h, x: 0, y: 0, sizeH: 'HUG' as const, sizeV: 'HUG' as const,
      layout: 'V' as const, gap: GAP, main: 'MIN' as const, cross: 'MIN' as const,
      pad: [PAD, PAD, PAD, PAD] as [number, number, number, number],
      fills: [{ type: 'SOLID' as const, color: { r: 0.082, g: 0.094, b: 0.098, a: 1 } }],
      strokes: [], strokeW: 0, radius: [24, 24, 24, 24] as [number, number, number, number],
      effects: [], clip: false, children: roots,
    },
  };
  await writeFigmaClipboard(payload, `<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1">`);
}

/** Copy a ready-made payload (built from numbers, not DOM) as a Figma paste. */
export async function copyFigmaPayload(payload: import('./figma-tree').FigmaPayload): Promise<void> {
  await writeFigmaClipboard(payload, `<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1">`);
}

async function writeFigmaClipboard(payload: import('./figma-tree').FigmaPayload, svgMarkup: string): Promise<void> {
  const { FIGMA_PREFIX } = await import('./figma-tree');
  // ⌘V on the Figma canvas reads the SVG (instant layers); the plugin reads the comment (auto layout)
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  const svg = svgMarkup.replace('>', `><!--${FIGMA_PREFIX}${btoa(bin)}-->`);
  // text/html is Figma's own clipboard format (⌘V pastes auto layout); text/plain keeps the plugin path
  try {
    const { figmaClipboardHtml } = await import('./figma-native');
    const html = await figmaClipboardHtml(payload);
    // a copy event writes the HTML byte-for-byte; the async API may re-serialise it
    let written = false;
    const onCopy = (e: ClipboardEvent) => {
      e.clipboardData?.setData('text/html', html);
      e.clipboardData?.setData('text/plain', svg);
      e.preventDefault();
      written = !!e.clipboardData;
    };
    document.addEventListener('copy', onCopy);
    try {
      document.execCommand('copy');
    } finally {
      document.removeEventListener('copy', onCopy);
    }
    if (!written)
      await navigator.clipboard.write([
        new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([svg], { type: 'text/plain' }) }),
      ]);
  } catch {
    await copyText(svg);
  }
  await fetch('/api/figma/last', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) }).catch(() => {});
}
