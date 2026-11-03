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
import { KITS } from '../styles/kits';
import { SCREEN_H, SCREEN_W } from '../styles/KitScreens';
import { TECHNIQUES } from '../iris/taxonomy';
import type { BComment, BNode, BoardDoc, BPage, Effect, Paint } from '../board/types';
import type { TextStyle } from '../board/system';
import type { FinalDesign } from './designs/types';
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
function lineBox(target: Node, cs: CSSStyleDeclaration, top: number, height: number) {
  const range = document.createRange();
  range.selectNodeContents(target);
  const tops = new Set<number>();
  for (const r of range.getClientRects()) if (r.width > 0) tops.add(Math.round(r.top));
  const lines = Math.max(1, tops.size);
  const lh = cs.lineHeight !== 'normal' ? parseFloat(cs.lineHeight) : Math.round((height / lines) * 100) / 100;
  const h = lh * lines;
  return { lh, y: top + (height - h) / 2, h };
}

/* ---------- the walk ---------- */
interface Ctx {
  origin: { x: number; y: number };
  nodes: BNode[];
  pins: Map<Element, string>;
  jobs: Promise<void>[];
  styles: Styles;
}

function walk(el: HTMLElement | SVGElement, parent: BNode, ctx: Ctx, pbox: { x: number; y: number }) {
  const cs = getComputedStyle(el);
  if (cs.display === 'none' || cs.visibility === 'hidden') return;
  const r = el.getBoundingClientRect();
  if (r.width < 0.5 || r.height < 0.5) return;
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
    ctx.nodes.push(n);
    parent.children.push(n.id);
    return;
  }
  if (!(el instanceof HTMLElement)) return;

  const elKids = [...el.children].filter((c) => getComputedStyle(c).display !== 'none');
  const ownText = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim());
  const bg = rgba(cs.backgroundColor);
  const borderW = parseFloat(cs.borderTopWidth) || 0;
  const border = borderW > 0 && cs.borderTopStyle !== 'none' ? rgba(cs.borderTopColor) : null;
  const hasImg = el instanceof HTMLImageElement || /url\(/.test(cs.backgroundImage);
  const grad = cs.backgroundImage.startsWith('linear-gradient') ? cs.backgroundImage.match(/rgba?\([^)]+\)/g)?.map((c) => rgba(c)).filter(Boolean) : null;

  // pure text, or a paragraph of inline runs (bold, links): one TEXT layer, so wrapped lines stay intact
  const inlineOnly = elKids.length > 0 && elKids.every((c) => {
    const k = getComputedStyle(c);
    return (k.display === 'inline' || k.display === 'inline-block') && !rgba(k.backgroundColor) && !(c instanceof SVGElement) && c.children.length === 0;
  });
  if ((ownText || inlineOnly) && (elKids.length === 0 || inlineOnly) && !bg && !border && !hasImg) {
    const n = base('TEXT', parent.id, rel, ctx.pins.get(el) ?? snippet(el));
    const col = rgba(cs.color) ?? { color: '#000000', opacity: 1 };
    const fs = parseFloat(cs.fontSize);
    Object.assign(n, {
      text: cs.textTransform === 'uppercase' ? el.innerText.toUpperCase() : el.innerText,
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
    {
      const lb = lineBox(el, cs, rel.y, r.height);
      n.y = Math.round(lb.y * 100) / 100;
      n.h = Math.max(1, Math.round(lb.h * 100) / 100);
    }
    // one line: hug the text so a slightly different font metric never wraps it
    const lh = n.lineHeight ?? fs * 1.25;
    // …unless the design truncates it on purpose (ellipsis): then keep the measured width
    const truncated = cs.textOverflow === 'ellipsis' || cs.overflow === 'hidden' || (el.parentElement && getComputedStyle(el.parentElement).overflow === 'hidden' && el.scrollWidth > el.clientWidth);
    if (r.height < lh * 1.6 && !truncated) n.sizeH = 'HUG';
    if (truncated) n.clip = true;
    else n.w += 2;
    ctx.styles.add(n);
    ctx.nodes.push(n);
    parent.children.push(n.id);
    return;
  }

  const n = base('FRAME', parent.id, rel, nameFor(el, cs, ctx.pins.get(el)));
  if (grad && grad.length >= 2) n.fills.push({ id: nid('p'), type: 'LINEAR', color: grad[0]!.color, to: grad[grad.length - 1]!.color, opacity: grad[0]!.opacity, visible: true });
  else if (bg) n.fills.push(paint(bg));
  if (hasImg) {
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
  if (border) {
    n.strokes = [paint(border)];
    n.strokeWeight = borderW;
  }
  n.radius = parseFloat(cs.borderTopLeftRadius) || 0;
  const radii = [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius].map((v) => parseFloat(v) || 0) as [number, number, number, number];
  if (radii.some((v) => v !== radii[0])) n.radii = radii;
  n.clip = cs.overflow === 'hidden' || cs.overflowX === 'hidden';
  n.opacity = parseFloat(cs.opacity);
  const sh = cs.boxShadow !== 'none' ? cs.boxShadow.match(/(rgba?\([^)]+\))\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px(?:\s+(-?[\d.]+)px)?/) : null;
  if (sh) {
    const c = rgba(sh[1]);
    if (c) n.effects = [{ id: nid('e'), type: cs.boxShadow.includes('inset') ? 'INNER_SHADOW' : 'DROP_SHADOW', visible: true, x: +sh[2], y: +sh[3], blur: +sh[4], spread: +(sh[5] ?? 0), color: c.color, opacity: c.opacity } satisfies Effect];
  }
  // flex → auto layout (sizes stay fixed so the Board reproduces the measured layout)
  if (cs.display.includes('flex') && cs.flexWrap !== 'wrap') {
    n.layout = cs.flexDirection.startsWith('column') ? 'V' : 'H';
    n.gap = parseFloat(n.layout === 'H' ? cs.columnGap : cs.rowGap) || parseFloat(cs.gap) || 0;
    // the Board measures padding from the frame edge; CSS content starts after border + padding
    n.pad = (['Top', 'Right', 'Bottom', 'Left'] as const).map((k) => (parseFloat(cs.getPropertyValue(`padding-${k.toLowerCase()}`)) || 0) + (parseFloat(cs.getPropertyValue(`border-${k.toLowerCase()}-width`)) || 0)) as BNode['pad'];
    const j = cs.justifyContent;
    n.mainAlign = j.includes('between') ? 'SPACE_BETWEEN' : j.includes('center') ? 'CENTER' : j.includes('end') ? 'MAX' : 'MIN';
    const a = cs.alignItems;
    n.crossAlign = a.includes('center') ? 'CENTER' : a.includes('end') ? 'MAX' : 'MIN';
  }
  ctx.nodes.push(n);
  parent.children.push(n.id);

  for (const c of el.childNodes) {
    if (c.nodeType === Node.TEXT_NODE && c.textContent!.trim()) {
      // text mixed with elements: a TEXT layer at the run's position
      const range = document.createRange();
      range.selectNodeContents(c);
      const rr = range.getBoundingClientRect();
      if (!rr.width) continue;
      const t = base('TEXT', n.id, { x: rr.left - ctx.origin.x - abs.x, y: rr.top - ctx.origin.y - abs.y, w: rr.width + 1, h: rr.height }, c.textContent!.trim().slice(0, 28));
      const col = rgba(cs.color) ?? { color: '#000000', opacity: 1 };
      Object.assign(t, { text: c.textContent!.replace(/\s+/g, ' ').trim(), fills: [paint(col)], fontFamily: cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(), fontSize: parseFloat(cs.fontSize), fontWeight: parseInt(cs.fontWeight) || 400, lineHeight: lineBox(c, cs, 0, rr.height).lh });
      {
        const lb = lineBox(c, cs, t.y, rr.height);
        t.y = Math.round(lb.y * 100) / 100;
        t.h = Math.max(1, Math.round(lb.h * 100) / 100);
      }
      if (rr.height < parseFloat(cs.fontSize) * 1.9) t.sizeH = 'HUG';
      ctx.styles.add(t);
      ctx.nodes.push(t);
      n.children.push(t.id);
    } else if (c instanceof HTMLElement || c instanceof SVGElement) {
      const before = n.children.length;
      walk(c, n, ctx, abs);
      // absolutely positioned children sit outside the auto layout flow
      if (n.children.length > before && getComputedStyle(c).position === 'absolute') ctx.nodes.find((x) => x.id === n.children[n.children.length - 1])!.absolute = true;
    }
  }
  if (n.layout !== 'NONE' && !layoutMatches(n, ctx)) n.layout = 'NONE';
}

/**
 * Keep auto layout only if the Board's own layout maths would put every child where the browser
 * did. Anything CSS does that auto layout doesn't model (stretch, margins, align-self, flex-grow)
 * would otherwise move layers when the Board relays the frame; those frames keep exact positions.
 */
function layoutMatches(n: BNode, ctx: Ctx): boolean {
  const kids = n.children.map((id) => ctx.nodes.find((x) => x.id === id)!).filter((k) => k && !k.absolute);
  if (!kids.length) return true;
  const hz = n.layout === 'H';
  const [pt, pr, pb, pl] = n.pad;
  const main = (k: BNode) => (hz ? k.x : k.y);
  const size = (k: BNode) => (hz ? k.w : k.h);
  const cross = (k: BNode) => (hz ? k.y : k.x);
  const csize = (k: BNode) => (hz ? k.h : k.w);
  const total = hz ? n.w : n.h;
  const ctotal = hz ? n.h : n.w;
  const sum = kids.reduce((a, k) => a + size(k), 0);
  const free = total - (hz ? pl + pr : pt + pb) - sum - n.gap * (kids.length - 1);
  let cur = (hz ? pl : pt) + (n.mainAlign === 'CENTER' ? free / 2 : n.mainAlign === 'MAX' ? free : 0);
  const step = n.mainAlign === 'SPACE_BETWEEN' && kids.length > 1 ? (free + n.gap * (kids.length - 1)) / (kids.length - 1) : n.gap;
  for (const k of kids) {
    if (Math.abs(main(k) - cur) > 0.75) return false;
    const cs0 = hz ? pt : pl;
    const cspace = ctotal - (hz ? pt + pb : pl + pr);
    const want = n.crossAlign === 'CENTER' ? cs0 + (cspace - csize(k)) / 2 : n.crossAlign === 'MAX' ? cs0 + cspace - csize(k) : cs0;
    if (Math.abs(cross(k) - want) > 0.75) return false;
    cur += size(k) + step;
  }
  return true;
}

/** Render one screen off-screen at 1:1 and convert it. */
async function screenToNodes(C: FinalDesign['screens'][number]['C'], kit: (typeof KITS)[number], pageId: string, at: { x: number; y: number }, name: string, pinNames: Record<number, string>, styles: Styles) {
  const host = document.createElement('div');
  host.style.cssText = `position:fixed;left:-20000px;top:0;width:${SCREEN_W}px;height:${SCREEN_H}px;pointer-events:none;`;
  document.body.appendChild(host);
  const root = createRoot(host);
  flushSync(() => root.render(<C k={kit} />));
  await document.fonts?.ready;
  await Promise.all([...host.querySelectorAll('img')].map((i) => (i.complete ? null : new Promise((ok) => ((i.onload = ok), (i.onerror = ok))))));
  await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
  const top = host.firstElementChild as HTMLElement;
  const hr = host.getBoundingClientRect();
  const frame = base('FRAME', pageId, { x: at.x, y: at.y, w: SCREEN_W, h: SCREEN_H }, name);
  frame.clip = true;
  const pins = new Map<Element, string>();
  host.querySelectorAll<HTMLElement>('[data-pin]').forEach((el) => pins.set(el, pinNames[Number(el.dataset.pin)] ?? `Pin ${el.dataset.pin}`));
  const pinBoxes: Record<number, { x: number; y: number }> = {};
  host.querySelectorAll<HTMLElement>('[data-pin]').forEach((el) => {
    const b = el.getBoundingClientRect();
    pinBoxes[Number(el.dataset.pin)] = { x: at.x + b.left - hr.left, y: at.y + b.top - hr.top };
  });
  const ctx: Ctx = { origin: { x: hr.left, y: hr.top }, nodes: [], pins, jobs: [], styles };
  if (top) walk(top, frame, ctx, { x: 0, y: 0 });
  await Promise.all(ctx.jobs);
  root.unmount();
  host.remove();
  return { frame, nodes: ctx.nodes, pinBoxes };
}

const GAP = 160;

/** Build (or refresh) the project's Board file and return its id. */
export async function exportToBoard(p: Project, versions: { label: string; d: FinalDesign }[]): Promise<string> {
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
    const page: BPage = { id: pageId, name: `Studio · ${v.label}`, children: [], bg: '#1e1e1e' };
    for (const [si, s] of v.d.screens.entries()) {
      const at = { x: si * (SCREEN_W + GAP), y: 0 };
      const pinNames = Object.fromEntries(s.pins.map((pin, i) => [pin.n, `${i + 1} · ${techName(pin.tech)}`]));
      const { frame, nodes: ns, pinBoxes } = await screenToNodes(s.C, kit, pageId, at, `${String(si + 1).padStart(2, '0')} · ${s.name}`, pinNames, styles);
      nodes[frame.id] = frame;
      for (const n of ns) nodes[n.id] = n;
      page.children.push(frame.id);
      // the design's own reasoning, as comments from the designer
      s.pins.forEach((pin, i) => {
        const b = pinBoxes[pin.n];
        if (!b) return;
        comments.push({ id: `sc-${vi}-${si}-${i}`, page: pageId, x: Math.round(b.x), y: Math.round(b.y), author: who(v.d.by), at: now, text: `${i + 1} · ${techName(pin.tech)}\n\nWhat you see: ${pin.what}\nWhy: ${pin.why}\nWatch out: ${pin.against}` });
      });
    }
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
      comments.push({ id: `sc-crit-${i}`, page: pageId, x: Math.round((x.box.x / 100) * w), y: Math.round((x.box.y / 100) * h), author: who(x.by), at: now, text: `${x.keep ? 'Keep' : x.severity} · ${x.area}\n\n${x.issue}\n\nBetter: ${x.fix}` });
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
        comments.push({ id: `sc-rv-${c.id}`, page: v1Page.id, x: Math.round(f.x + (c.box.x / 100) * f.w), y: Math.round(f.y + (c.box.y / 100) * f.h), author: who(r.by), at: now, resolved: c.status === 'resolved' || c.status === 'declined_accepted', text: `${c.severity} · ${c.element}\n\n${c.issue}\n\nChange: ${c.change}${c.status ? `\n\nRound 2: ${c.status.replace('_', ' ')}` : ''}` });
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
