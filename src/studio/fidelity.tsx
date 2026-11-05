/**
 * Fidelity check for Studio → Board exports (dev tool). A Studio export stores every layer at the
 * position and size the browser measured on the source screen, so the saved file is the ground
 * truth. This renders a Board frame at 1:1 with the Board's own renderer and reports every layer
 * whose rendered box differs from that truth: as opened, and after the Board re-runs auto layout
 * (which it does on the first edit). Zero mismatches means the Board shows the design exactly.
 */
import { TECHNIQUES } from '../iris/taxonomy';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { NodeView } from '../board/render';
import { Draft, absPos, normalize } from '../board/doc';
import type { BoardDoc } from '../board/types';

export interface Mismatch {
  id: string;
  name: string;
  type: string;
  parent: string;
  want: { x: number; y: number; w: number; h: number };
  got: { x: number; y: number; w: number; h: number };
}

const absOf = (doc: BoardDoc, id: string, frame: string) => {
  let x = 0;
  let y = 0;
  let cur = doc.nodes[id];
  while (cur && cur.id !== frame) {
    x += cur.x;
    y += cur.y;
    cur = doc.nodes[cur.parent];
  }
  return { x, y };
};

function descendants(doc: BoardDoc, id: string): string[] {
  const out: string[] = [];
  const walk = (i: string) => doc.nodes[i]?.children.forEach((c) => (out.push(c), walk(c)));
  walk(id);
  return out;
}

async function render(doc: BoardDoc, frame: string) {
  const f = doc.nodes[frame];
  const host = document.createElement('div');
  host.style.cssText = `position:fixed;left:-30000px;top:0;width:${f.w}px;height:${f.h}px;overflow:hidden;font-optical-sizing:none;`;
  document.body.appendChild(host);
  const root = createRoot(host);
  flushSync(() =>
    root.render(
      <div style={{ position: 'absolute', left: -f.x, top: -f.y }}>
        <NodeView id={frame} doc={doc} />
      </div>,
    ),
  );
  await document.fonts?.ready;
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  return { host, root };
}

/** Compare the Board's rendering of `frame` with the geometry stored in `truth`. */
async function measure(view: BoardDoc, truth: BoardDoc, frame: string, tol: number): Promise<Mismatch[]> {
  const { host, root } = await render(view, frame);
  const fr = host.querySelector(`[data-node="${frame}"]`)!.getBoundingClientRect();
  const out: Mismatch[] = [];
  for (const id of descendants(truth, frame)) {
    const n = truth.nodes[id];
    if (!n.visible) continue;
    const el = host.querySelector(`[data-node="${id}"]`);
    const a = absOf(truth, id, frame);
    const want = { x: a.x, y: a.y, w: n.w, h: n.h };
    const r = el?.getBoundingClientRect();
    const got = r ? { x: r.left - fr.left, y: r.top - fr.top, w: r.width, h: r.height } : { x: NaN, y: NaN, w: NaN, h: NaN };
    // text: what matters is where it starts and that it doesn't wrap onto extra lines
    const textOk = n.type === 'TEXT' && r && Math.abs(got.x - want.x) <= tol && Math.abs(got.y - want.y) <= tol && got.h <= want.h + tol + 1;
    const ok = r && (textOk || (Math.abs(got.x - want.x) <= tol && Math.abs(got.y - want.y) <= tol && Math.abs(got.w - want.w) <= tol && Math.abs(got.h - want.h) <= tol));
    if (!ok) out.push({ id, name: n.name, type: n.type, parent: truth.nodes[n.parent]?.name ?? '', want, got });
  }
  root.unmount();
  host.remove();
  return out;
}

export async function checkFidelity(doc: BoardDoc, frames: string[], tol = 1.5) {
  const relaid = new Draft(structuredClone(doc));
  normalize(relaid);
  const report = [];
  for (const f of frames) {
    const asOpened = await measure(doc, doc, f, tol);
    const afterRelayout = await measure(relaid.doc, doc, f, tol);
    report.push({ frame: doc.nodes[f].name, layers: descendants(doc, f).length, asOpened, afterRelayout });
  }
  return report;
}

/* ---------- Board → Figma: decode our own paste and match it layer by layer ---------- */

export interface FigmaMiss {
  id: string;
  name: string;
  type: string;
  why: string;
}

export async function checkFigma(doc: BoardDoc, frames: string[], tol = 1) {
  const { boardToFigma } = await import('../board/toFigma');
  const { figmaClipboardHtml, decodeFigmaClipboard } = await import('../lib/figma-native');
  const report = [];
  for (const f of frames) {
    const html = await figmaClipboardHtml(boardToFigma(doc, f));
    const { nodeChanges, blobs } = await decodeFigmaClipboard(html);
    const key = (g: { sessionID: number; localID: number }) => `${g.sessionID}:${g.localID}`;
    const byKey = new Map(nodeChanges.map((c) => [key(c.guid), c]));
    const absF = (c: (typeof nodeChanges)[number]) => {
      let x = 0;
      let y = 0;
      let cur: typeof c | undefined = c;
      while (cur && cur.type !== 'CANVAS' && cur.type !== 'DOCUMENT') {
        const parent: typeof c | undefined = cur.parentIndex ? byKey.get(key(cur.parentIndex.guid)) : undefined;
        if (parent?.type === 'CANVAS') break; // the pasted root sits at 0,0 like the Board frame
        x += cur.transform?.m02 ?? 0;
        y += cur.transform?.m12 ?? 0;
        cur = parent;
      }
      return { x, y, w: cur ? c.size?.x ?? 0 : 0, h: c.size?.y ?? 0 };
    };
    // the pasted root is the Board frame itself; only its descendants are matched
    const isRoot = (c: (typeof nodeChanges)[number]) => c.parentIndex && byKey.get(key(c.parentIndex.guid))?.type === 'CANVAS';
    const figma = nodeChanges.filter((c) => c.type !== 'DOCUMENT' && c.type !== 'CANVAS' && !isRoot(c)).map((c) => ({ c, b: absF(c) }));
    const used = new Set<(typeof nodeChanges)[number]>();
    const misses: FigmaMiss[] = [];
    let images = 0;
    // layers inside a linked instance are Figma's to derive from the component: the paste carries the
    // instance and its overrides, not those layers
    const derived = (id: string): boolean => {
      for (let p = doc.nodes[id]?.parent; p && doc.nodes[p]; p = doc.nodes[p].parent) {
        const a = doc.nodes[p];
        if (a.type === 'INSTANCE' && a.componentId && doc.nodes[a.componentId]?.type === 'COMPONENT') return true;
      }
      return false;
    };
    const hiddenAbove = (id: string): boolean => {
      for (let p = doc.nodes[id]?.parent; p && doc.nodes[p] && p !== f; p = doc.nodes[p].parent) if (!doc.nodes[p].visible) return true;
      return false;
    };
    for (const id of descendants(doc, f)) {
      const n = doc.nodes[id];
      if (!n.visible || hiddenAbove(id) || derived(id)) continue;
      const a = absOf(doc, id, f);
      const want = { x: a.x, y: a.y, w: n.w, h: n.h };
      // text: Figma measures pasted text itself (the encoder ships a placeholder size on purpose), so
      // a text layer is right when the same characters start at the same spot
      const hit =
        n.type === 'TEXT'
          ? figma.find(({ c, b }) => !used.has(c) && c.type === 'TEXT' && c.textData?.characters === n.text && Math.abs(b.x - want.x) <= tol + 0.5 && Math.abs(b.y - want.y) <= tol + 0.5)
          : figma.find(({ c, b }) => !used.has(c) && Math.abs(b.x - want.x) <= tol && Math.abs(b.y - want.y) <= tol && Math.abs(b.w - want.w) <= tol && Math.abs(b.h - want.h) <= tol);
      if (!hit) {
        const near = n.type === 'TEXT' ? figma.find(({ c }) => c.type === 'TEXT' && !used.has(c) && c.textData?.characters === n.text) : undefined;
        misses.push({ id, name: n.name, type: n.type, why: `no Figma layer at ${Math.round(want.x)},${Math.round(want.y)} ${Math.round(want.w)}×${Math.round(want.h)}${near ? ` · same text is at ${near.b.x.toFixed(1)},${near.b.y.toFixed(1)} ${near.b.w.toFixed(1)}×${near.b.h.toFixed(1)}` : ''}` });
        continue;
      }
      used.add(hit.c);
      if (n.type !== 'TEXT' && n.layout !== 'NONE' && ['FRAME', 'COMPONENT', 'INSTANCE'].includes(n.type)) {
        const mode = hit.c.stackMode;
        const wantMode = n.layout === 'H' ? 'HORIZONTAL' : n.layout === 'V' ? 'VERTICAL' : n.layout;
        if (mode !== wantMode) misses.push({ id, name: n.name, type: n.type, why: `auto layout ${n.layout} became ${mode ?? 'none'}` });
        else if (Math.abs((hit.c.stackSpacing ?? 0) - n.gap) > 0.5) misses.push({ id, name: n.name, type: n.type, why: `gap ${n.gap} became ${hit.c.stackSpacing ?? 0}` });
      }
      const wantImg = n.fills.filter((p) => p.visible && p.type === 'IMAGE' && p.src).length;
      if (wantImg) {
        const got = (hit.c.fillPaints ?? []).filter((p: { type: string; image?: { dataBlob?: number } }) => p.type === 'IMAGE' && p.image?.dataBlob !== undefined && blobs[p.image.dataBlob]?.bytes.length).length;
        images += got;
        if (got < wantImg) misses.push({ id, name: n.name, type: n.type, why: `image missing in Figma (${got}/${wantImg})` });
      }
    }
    report.push({ frame: doc.nodes[f].name, layers: descendants(doc, f).filter((i) => doc.nodes[i].visible).length, figmaLayers: figma.length, images, misses, bytes: html.length });
  }
  return report;
}

/* ---------- design lint: craft problems in a rendered screen (before it ever reaches the Board) ---------- */

export interface LintIssue {
  rule: 'edge' | 'overflow' | 'overlap' | 'wrap' | 'clip' | 'tiny';
  text: string;
  box: { x: number; y: number; w: number; h: number };
  detail: string;
}

const solidBg = (cs: CSSStyleDeclaration) => {
  const m = cs.backgroundColor.match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
  return (p[3] ?? 1) > 0.05 ? cs.backgroundColor : null;
};
const textOf = (el: Element) => ((el as HTMLElement).innerText ?? '').replace(/\s+/g, ' ').trim().slice(0, 48);

/** Rect of the actual glyphs of an element's own text (not its box). */
function glyphRects(el: Element): DOMRect[] {
  const out: DOMRect[] = [];
  el.childNodes.forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE && n.textContent!.trim()) {
      const r = document.createRange();
      r.selectNodeContents(n);
      for (const q of r.getClientRects()) if (q.width > 0) out.push(q);
    }
  });
  return out;
}

export function lintDesign(root: HTMLElement): LintIssue[] {
  const o = root.getBoundingClientRect();
  const rel = (r: DOMRect) => ({ x: Math.round(r.left - o.left), y: Math.round(r.top - o.top), w: Math.round(r.width), h: Math.round(r.height) });
  const issues: LintIssue[] = [];
  const all = [root, ...root.querySelectorAll<HTMLElement>('*')].filter((e) => !(e instanceof SVGElement) && getComputedStyle(e).display !== 'none');
  for (const el of all) {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const bw = parseFloat(cs.borderLeftWidth) || 0;
    const boxed = (bw > 0 && cs.borderLeftStyle !== 'none') || (solidBg(cs) && solidBg(cs) !== solidBg(getComputedStyle(el.parentElement ?? el)));
    // 1. text pressed against the edge of a bordered or filled container
    if (boxed && el !== root && r.width > 40) {
      const glyphs = [...el.querySelectorAll('*'), el].flatMap((d) => glyphRects(d));
      const minInset = 6;
      for (const g of glyphs) {
        const dl = g.left - r.left - bw;
        const dr = r.right - bw - g.right;
        const dt = g.top - r.top - bw;
        const db = r.bottom - bw - g.bottom;
        // left/right only: a line box's top/bottom is not where the ink is, so vertical insets lie
        void dt; void db;
        const side = dl < minInset ? `left ${dl.toFixed(0)}px` : dr < minInset && dr > -50 ? `right ${dr.toFixed(0)}px` : null;
        if (side) {
          issues.push({ rule: 'edge', text: textOf(el), box: rel(r), detail: `text sits ${side} from the container edge (needs ≥${minInset}px inside a bordered/filled box)` });
          break;
        }
      }
    }
    // 2. text overflowing its own box (not deliberate ellipsis)
    if (el.scrollWidth > el.clientWidth + 1 && cs.textOverflow !== 'ellipsis' && cs.overflowX !== 'auto' && cs.overflowX !== 'scroll' && glyphRects(el).length)
      issues.push({ rule: 'overflow', text: textOf(el), box: rel(r), detail: `content is ${el.scrollWidth - el.clientWidth}px wider than its box` });
    // 3. clipped: a child sticks out of an overflow:hidden parent (images excluded)
    if ((cs.overflow === 'hidden' || cs.overflowX === 'hidden') && el !== root)
      for (const c of el.children) {
        const cr = c.getBoundingClientRect();
        if (c.tagName === 'IMG' || /url\(/.test(getComputedStyle(c).backgroundImage) || cr.width < 1) continue;
        if (cr.right > r.right + 1 || cr.bottom > r.bottom + 1)
          if (glyphRects(c).length || c.querySelector('*') && textOf(c)) {
            issues.push({ rule: 'clip', text: textOf(c), box: rel(cr), detail: `cut off by its container (${Math.round(Math.max(cr.right - r.right, cr.bottom - r.bottom))}px hidden)` });
            break;
          }
      }
    // 4. a control whose label wraps onto two lines
    const lines = new Set(glyphRects(el).map((g) => Math.round(g.top)));
    if (lines.size > 1 && r.height <= 56 && (boxed || el.tagName === 'BUTTON') && r.width < 400) issues.push({ rule: 'wrap', text: textOf(el), box: rel(r), detail: `label wraps onto ${lines.size} lines` });
    if (lines.size > 1 && boxed === false && el.parentElement && getComputedStyle(el.parentElement).borderLeftStyle !== 'none' && el.parentElement.getBoundingClientRect().height <= 56)
      issues.push({ rule: 'wrap', text: textOf(el.parentElement), box: rel(el.parentElement.getBoundingClientRect()), detail: `label wraps onto ${lines.size} lines` });
    // 5. text too small to read
    if (glyphRects(el).length && parseFloat(cs.fontSize) < 10) issues.push({ rule: 'tiny', text: textOf(el), box: rel(r), detail: `${cs.fontSize} text` });
    // 6. siblings overlapping inside a flex/flow container
    if (el.children.length > 1 && cs.position !== 'absolute') {
      const kids = [...el.children].filter((c) => getComputedStyle(c).position !== 'absolute' && getComputedStyle(c).display !== 'none').map((c) => ({ c, b: c.getBoundingClientRect() }));
      outer: for (let i = 0; i < kids.length; i++)
        for (let j = i + 1; j < kids.length; j++) {
          const a = kids[i].b;
          const b = kids[j].b;
          const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (ox > 2 && oy > 2 && a.width > 2 && b.width > 2) {
            issues.push({ rule: 'overlap', text: `${textOf(kids[i].c)} ↔ ${textOf(kids[j].c)}`, box: rel(a), detail: `${Math.round(ox)}×${Math.round(oy)}px overlap` });
            break outer;
          }
        }
    }
  }
  // one issue per element/rule
  const seen = new Set<string>();
  return issues.filter((i) => {
    const k = `${i.rule}|${i.box.x},${i.box.y},${i.box.w},${i.box.h}`;
    return !seen.has(k) && seen.add(k);
  });
}

/* ---------- craft gate: measurable traits shared by the reference-level screens ---------- */

export type Craft = { metric: string; value: number | string; target: string; pass: boolean; where?: string[] }[];

const lum = (c: [number, number, number]) => {
  const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
};
const rgbOf = (s: string): [number, number, number, number] | null => {
  const m = s.match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
  return [p[0], p[1], p[2], p[3] ?? 1];
};
/** the solid colour behind a text, or null when it sits on an image/gradient (judged by eye, not by numbers) */
function bgBehind(el: Element): [number, number, number] | null {
  for (let e: Element | null = el; e; e = e.parentElement) {
    const k = getComputedStyle(e);
    const c = rgbOf(k.backgroundColor);
    if (c && c[3] > 0.5) return [c[0], c[1], c[2]]; // a scrim counts as its own colour
    if (/url\(|gradient/.test(k.backgroundImage)) return null;
    // a positioned sibling image underneath (overlay text on a photo)
    if (e.parentElement && [...e.parentElement.children].some((s) => s !== e && (s.tagName === 'IMG' || /url\(/.test(getComputedStyle(s).backgroundImage)) && k.position === 'absolute')) return null;
  }
  return [255, 255, 255];
}
const chroma = (c: [number, number, number, number]) => Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2]);

/** Score one rendered screen against the reference bar (Banani-level product UI, good real-world sites). */
/** Visible at all: inside the screen and not clipped away by an overflow-hidden ancestor (a drawer parked off
 *  the edge, a sheet below the phone, the hidden step of a sliding row). Geometry, not aria-hidden: a dimmed page
 *  behind a dialog is still visible and still counts. */
function inView(el: Element, root: Element): boolean {
  const r = el.getBoundingClientRect();
  const hit = (b: DOMRect) => r.right > b.left + 0.5 && r.left < b.right - 0.5 && r.bottom > b.top + 0.5 && r.top < b.bottom - 0.5;
  if (!hit(root.getBoundingClientRect())) return false;
  for (let a: Element | null = el; a && a !== root.parentElement; a = a.parentElement) {
    const o = getComputedStyle(a);
    // a parked layer at opacity 0 (a dialog waiting to fade in) isn't on screen either
    if (parseFloat(o.opacity) === 0) return false;
    if (a !== el && (o.overflowX !== 'visible' || o.overflowY !== 'visible') && !hit(a.getBoundingClientRect())) return false;
  }
  return true;
}

/** Covered by something painted above it (an open drawer, a scrim, a dialog). Only knowable when the
 *  screen is mounted on-screen; off-screen nothing counts as covered. */
function covered(el: Element): boolean {
  const r = el.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return false;
  const top = document.elementFromPoint(x, y);
  return !!top && !el.contains(top) && !top.contains(el);
}

export function craftCheck(root: HTMLElement): Craft {
  const texts: { el: HTMLElement; fs: number; words: number; text: string }[] = [];
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n: Node | null;
  while ((n = tw.nextNode())) {
    const t = n.textContent!.trim();
    const el = n.parentElement!;
    if (!t || !el || el.closest('[aria-hidden="true"]')) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || getComputedStyle(el).visibility === 'hidden' || covered(el) || !inView(el, root)) continue;
    texts.push({ el, fs: parseFloat(getComputedStyle(el).fontSize), words: t.split(/\s+/).length, text: t });
  }
  const words = texts.reduce((s, t) => s + t.words, 0);
  const small = texts.filter((t) => t.fs < 12);
  const meta = texts.filter((t) => t.fs <= 12).reduce((s, t) => s + t.words, 0);
  const biggest = Math.max(0, ...texts.map((t) => t.fs));
  const lowC: string[] = [];
  for (const t of texts) {
    const c = rgbOf(getComputedStyle(t.el).color);
    const bg = bgBehind(t.el);
    if (!c || !bg || !/[\p{L}\p{N}]/u.test(t.text)) continue;
    const fg: [number, number, number] = [c[0] * c[3] + bg[0] * (1 - c[3]), c[1] * c[3] + bg[1] * (1 - c[3]), c[2] * c[3] + bg[2] * (1 - c[3])];
    const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
    const ratio = (a + 0.05) / (b + 0.05);
    const large = t.fs >= 18 || (t.fs >= 14 && parseInt(getComputedStyle(t.el).fontWeight) >= 700);
    if (ratio < (large ? 3 : 4.5) && !t.el.closest('[aria-disabled="true"],:disabled')) lowC.push(`${t.text.slice(0, 30)} (${ratio.toFixed(1)})`);
  }
  // filled, saturated controls carrying text: the primaries
  const prim = new Map<string, string[]>();
  root.querySelectorAll<HTMLElement>('*').forEach((e) => {
    const c = rgbOf(getComputedStyle(e).backgroundColor);
    const r = e.getBoundingClientRect();
    if (!c || c[3] < 0.9 || chroma(c) < 90 || r.height < 28 || r.height > 64 || r.width < 60 || !e.textContent?.trim()) return;
    if (e.closest('[aria-hidden="true"]') || covered(e)) return;
    const k = `rgb(${c[0]},${c[1]},${c[2]})`;
    prim.set(k, [...(prim.get(k) ?? []), e.textContent.trim().slice(0, 30)]);
  });
  const prims = [...prim.values()].flat();
  const noise = texts.filter((t) => (/\*|\bq\d+\b/.test(t.text) || /\bPM\b|placeholder|TBD|lorem/i.test(t.text))).map((t) => t.text.slice(0, 40));
  // bordered/filled boxes holding text with tight inner padding
  const tight: string[] = [];
  root.querySelectorAll<HTMLElement>('*').forEach((e) => {
    const cs = getComputedStyle(e);
    const r = e.getBoundingClientRect();
    if (r.width < 160 || r.height < 56) return;
    const boxed = (parseFloat(cs.borderLeftWidth) > 0 && cs.borderLeftStyle !== 'none' && parseFloat(cs.borderTopWidth) > 0) || (rgbOf(cs.backgroundColor)?.[3] ?? 0) > 0.9 && cs.backgroundColor !== getComputedStyle(e.parentElement ?? e).backgroundColor;
    if (!boxed || !e.textContent?.trim()) return;
    // inset measured to the ink: the nearest glyph to the left and top edges
    const g = [e, ...e.querySelectorAll('*')].flatMap((d) => glyphRects(d)).filter((q) => q.right > r.left && q.left < r.right && q.bottom > r.top && q.top < r.bottom);
    if (!g.length) return;
    const bw = parseFloat(cs.borderLeftWidth) || 0;
    const il = Math.min(...g.map((q) => q.left)) - r.left - bw;
    const it = Math.min(...g.map((q) => q.top)) - r.top - bw;
    if (il < 14 || it < 8) tight.push(`${e.textContent.trim().slice(0, 30)} (inset ${Math.round(it)}/${Math.round(il)})`);
  });
  return [
    { metric: 'words on screen', value: words, target: '≤ 160 (refs: 60–140)', pass: words <= 160 },
    { metric: 'share of words at ≤12px', value: `${Math.round((meta / Math.max(1, words)) * 100)}%`, target: '≤ 25%', pass: meta / Math.max(1, words) <= 0.25 },
    { metric: 'text under 12px', value: small.length, target: '0', pass: small.length === 0, where: small.map((t) => t.text.slice(0, 30)) },
    { metric: 'largest text', value: biggest, target: '≥ 24px (a clear heading)', pass: biggest >= 24 },
    { metric: 'low-contrast text', value: lowC.length, target: '0 (WCAG AA)', pass: lowC.length === 0, where: lowC.slice(0, 8) },
    { metric: 'filled primaries', value: prims.length, target: '≤ 1 colour, ≤ 2 controls', pass: prim.size <= 1 && prims.length <= 2, where: prims },
    { metric: 'process noise in UI', value: noise.length, target: '0 (no *, q5, PM, placeholder)', pass: noise.length === 0, where: noise.slice(0, 8) },
    { metric: 'tight boxes', value: tight.length, target: '0 (text ≥14px from the side, ≥8px line-box from the top)', pass: tight.length === 0, where: tight.slice(0, 8) },
  ];
}

/** Render every screen at 1:1 and run the craft gate. */
export async function craftScreens(screens: { name: string; C: (p: { k: never }) => unknown }[], kit: unknown, w = 1280, h = 800) {
  const out = [];
  for (const s of screens) {
    const host = document.createElement('div');
    host.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;opacity:0.001;z-index:2147483646;font-optical-sizing:none;`;
    document.body.appendChild(host);
    const root = createRoot(host);
    const C = s.C as unknown as (p: { k: unknown }) => React.ReactNode;
    flushSync(() => root.render(<C k={kit} />));
    await document.fonts?.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const checks = craftCheck(host.firstElementChild as HTMLElement);
    out.push({ screen: s.name, passed: checks.filter((c) => c.pass).length, of: checks.length, checks });
    root.unmount();
    host.remove();
  }
  return out;
}

/* ---------- continuity: the same page must not dance between its states ---------- */

export interface Shift {
  /** the two screens (names) that show the same page */
  a: string;
  b: string;
  /** the text of the element that changed */
  text: string;
  change: string;
}

/** Leaf text on a rendered screen, keyed by its text (repeats numbered), with size, weight and place. */
function textMap(root: HTMLElement): Map<string, { x: number; y: number; size: number; weight: string }> {
  const box = root.getBoundingClientRect();
  const out = new Map<string, { x: number; y: number; size: number; weight: string }>();
  const seen = new Map<string, number>();
  root.querySelectorAll<HTMLElement>('*').forEach((el) => {
    if (el.children.length) return;
    const raw = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
    if (!raw || raw.length > 80) return;
    // the same text in two different named layers is two elements (a hint title and a question bubble)
    const own = el.closest('[data-name]');
    const parent = own?.parentElement?.closest('[data-name]');
    const owner = [own, parent].filter(Boolean).map((e) => e!.getAttribute('data-name')).join(' < ');
    const t = owner ? `${raw} ‹${owner}›` : raw;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || !inView(el, root)) return;
    const n = (seen.get(t) ?? 0) + 1;
    seen.set(t, n);
    out.set(n > 1 ? `${t} #${n}` : t, { x: Math.round(r.left - box.left), y: Math.round(r.top - box.top), size: parseFloat(cs.fontSize), weight: cs.fontWeight });
  });
  return out;
}

/**
 * Render every screen, find pairs that show the same page (most of their text is shared), and report
 * every shared element whose size, weight or position changed between them. A drawer, sheet or dialog
 * opening may collapse things; what stays must not move or resize. `allowShift` lists the exceptions.
 */
export async function continuityCheck(screens: { name: string; page?: string; C: (p: { k: never }) => unknown }[], kit: unknown, allow: { text: string }[] = [], w = 1280, h = 800): Promise<{ pairs: [string, string][]; shifts: Shift[] }> {
  const maps: { name: string; page?: string; m: ReturnType<typeof textMap> }[] = [];
  const declared = screens.some((s) => s.page);
  for (const s of screens) {
    const host = document.createElement('div');
    host.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;opacity:0.001;z-index:2147483646;font-optical-sizing:none;`;
    document.body.appendChild(host);
    const root = createRoot(host);
    const C = s.C as unknown as (p: { k: unknown }) => React.ReactNode;
    flushSync(() => root.render(<C k={kit} />));
    await document.fonts?.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    maps.push({ name: s.name, page: s.page, m: textMap(host.firstElementChild as HTMLElement) });
    root.unmount();
    host.remove();
  }
  const allowed = (t: string) => allow.some((a) => t === a.text || t.startsWith(a.text + ' #'));
  const pairs: [string, string][] = [];
  const shifts: Shift[] = [];
  for (let i = 0; i < maps.length; i++)
    for (let j = i + 1; j < maps.length; j++) {
      const A = maps[i];
      const B = maps[j];
      const shared = [...A.m.keys()].filter((k) => B.m.has(k));
      // the same page: declared by the design, or (when nothing is declared) most of the text is shared
      if (declared ? !A.page || A.page !== B.page : shared.length < 15 || shared.length < Math.min(A.m.size, B.m.size) * 0.5) continue;
      pairs.push([A.name, B.name]);
      for (const k of shared) {
        if (allowed(k)) continue;
        const a = A.m.get(k)!;
        const b = B.m.get(k)!;
        const bits: string[] = [];
        if (Math.abs(a.size - b.size) > 0.5) bits.push(`size ${a.size}→${b.size}px`);
        if (a.weight !== b.weight) bits.push(`weight ${a.weight}→${b.weight}`);
        if (Math.abs(a.x - b.x) > 1 || Math.abs(a.y - b.y) > 1) bits.push(`moved ${a.x},${a.y}→${b.x},${b.y}`);
        if (bits.length) shifts.push({ a: A.name, b: B.name, text: k, change: bits.join(', ') });
      }
    }
  return { pairs, shifts };
}

/** Render every screen of a design at 1:1 and lint it. */
export async function lintScreens(screens: { name: string; C: (p: { k: never }) => unknown }[], kit: unknown) {
  const out = [];
  for (const s of screens) {
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-30000px;top:0;width:1280px;height:800px;font-optical-sizing:none;';
    document.body.appendChild(host);
    const root = createRoot(host);
    const C = s.C as unknown as (p: { k: unknown }) => React.ReactNode;
    flushSync(() => root.render(<C k={kit} />));
    await document.fonts?.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    out.push({ screen: s.name, issues: lintDesign(host.firstElementChild as HTMLElement) });
    root.unmount();
    host.remove();
  }
  return out;
}

/* ---------- pixel diff: source screen vs its Board copy, both at 1:1 ---------- */

let mounted: { root: ReturnType<typeof createRoot>; host: HTMLElement } | null = null;
function mountVisible(node: React.ReactNode) {
  unmount();
  const host = document.createElement('div');
  host.id = 'fidelity-stage';
  host.style.cssText = 'position:fixed;left:0;top:0;width:1280px;height:800px;overflow:hidden;z-index:2147483647;background:#fff;font-optical-sizing:none;';
  document.body.appendChild(host);
  const root = createRoot(host);
  flushSync(() => root.render(node));
  mounted = { root, host };
}
export function unmount() {
  mounted?.root.unmount();
  mounted?.host.remove();
  mounted = null;
}
export async function showSource(C: (p: { k: unknown }) => React.ReactNode, kit: unknown) {
  mountVisible(<C k={kit} />);
  await document.fonts?.ready;
  await new Promise((r) => setTimeout(r, 300));
}
export async function showBoard(doc: BoardDoc, frame: string) {
  const f = doc.nodes[frame];
  mountVisible(
    <div style={{ position: 'absolute', left: -f.x, top: -f.y }}>
      <NodeView id={frame} doc={doc} />
    </div>,
  );
  await document.fonts?.ready;
  await new Promise((r) => setTimeout(r, 300));
}

/** Compare two PNGs (base64) in 16px cells; returns the differing regions and a marked-up image. */
export async function diffPngs(a64: string, b64: string, cell = 16, pxTol = 48, cellTol = 0.04) {
  const load = async (s: string) => {
    const bmp = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob());
    const c = document.createElement('canvas');
    c.width = bmp.width;
    c.height = bmp.height;
    const g = c.getContext('2d')!;
    g.drawImage(bmp, 0, 0);
    return { c, g, d: g.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height };
  };
  const A = await load(a64);
  const B = await load(b64);
  const cols = Math.ceil(A.w / cell);
  const rows = Math.ceil(A.h / cell);
  const bad: boolean[] = [];
  let total = 0;
  for (let cy = 0; cy < rows; cy++)
    for (let cx = 0; cx < cols; cx++) {
      let diff = 0;
      let n = 0;
      for (let y = cy * cell; y < Math.min(A.h, (cy + 1) * cell); y++)
        for (let x = cx * cell; x < Math.min(A.w, (cx + 1) * cell); x++) {
          const i = (y * A.w + x) * 4;
          n++;
          // shift-tolerant: a pixel matches if any neighbour within 1px matches (sub-pixel antialiasing)
          let best = 255;
          for (let dy = -1; dy <= 1 && best > pxTol; dy++)
            for (let dx = -1; dx <= 1 && best > pxTol; dx++) {
              const xx = x + dx;
              const yy = y + dy;
              if (xx < 0 || yy < 0 || xx >= A.w || yy >= A.h) continue;
              const j = (yy * A.w + xx) * 4;
              best = Math.min(best, Math.max(Math.abs(A.d[i] - B.d[j]), Math.abs(A.d[i + 1] - B.d[j + 1]), Math.abs(A.d[i + 2] - B.d[j + 2])));
            }
          if (best > pxTol) diff++;
        }
      const isBad = diff / n > cellTol;
      bad.push(isBad);
      if (isBad) total++;
    }
  // merge bad cells into rectangles (row runs, then stacked)
  const rects: { x: number; y: number; w: number; h: number }[] = [];
  const done = new Set<number>();
  for (let i = 0; i < bad.length; i++) {
    if (!bad[i] || done.has(i)) continue;
    const cx = i % cols;
    const cy = Math.floor(i / cols);
    let w = 1;
    while (cx + w < cols && bad[i + w] && !done.has(i + w)) w++;
    let h = 1;
    while (cy + h < rows && [...Array(w)].every((_, k) => bad[(cy + h) * cols + cx + k] && !done.has((cy + h) * cols + cx + k))) h++;
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) done.add((cy + yy) * cols + cx + xx);
    rects.push({ x: cx * cell, y: cy * cell, w: w * cell, h: h * cell });
  }
  // marked image: the Board render with red boxes where it differs from the source
  const g = B.g;
  g.strokeStyle = '#ff0033';
  g.lineWidth = 2;
  for (const r of rects) g.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
  return { cells: total, of: cols * rows, rects, marked: B.c.toDataURL('image/png').split(',')[1] };
}


/* ---------- behaviour: change content in the design and in its Board copy, compare how everything responds ---------- */

type Box = { x: number; y: number; w: number; h: number };
export type BehaviourResult = { frame: string; pairs: number; samples: number; failed: number; shrinkWrap: number; examples: string[]; details?: string[] };

/**
 * Lengthen sample texts in the live design and in its Board copy, re-lay both out, and compare
 * how every mapped box moves and resizes (Hug, Fill, Fixed, wrapping). Movement is compared, not
 * absolute position, so static offsets don't count; a failure means the layout *behaves* differently.
 */
export async function behaviourCheck(C: (p: { k: unknown }) => React.ReactNode, kit: unknown, doc: BoardDoc, frameId: string, opts: { samples?: number; add?: string; tol?: number; mode?: 'grow' | 'wrap'; detail?: boolean } = {}): Promise<BehaviourResult> {
  const details: string[] = [];
  const add = opts.add ?? ' and several more words';
  const tol = opts.tol ?? 1.5;
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-30000px;top:0;width:1280px;height:800px;font-optical-sizing:none;';
  document.body.appendChild(host);
  const root = createRoot(host);
  flushSync(() => root.render(<C k={kit} />));
  host.normalize();
  await document.fonts?.ready;
  await new Promise((r) => setTimeout(r, 200));
  const o = host.getBoundingClientRect();
  const rect = (e: Element): Box => {
    const r = e.getBoundingClientRect();
    return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
  };
  const inkRect = (t: Text): Box => {
    const rg = document.createRange();
    rg.selectNodeContents(t);
    const r = rg.getBoundingClientRect();
    return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
  };
  const measure = (p: { el: Element; text?: Text; ink?: boolean }) => (p.ink && p.text ? inkRect(p.text) : rect(p.el));
  const base = new Draft(doc);
  normalize(base);
  const f0 = absPos(base.doc, frameId);
  const bbox = (D: BoardDoc, id: string): Box => {
    const p = absPos(D, id);
    const n = D.nodes[id];
    return { x: p.x - f0.x, y: p.y - f0.y, w: n.w, h: n.h };
  };
  // Board layers under the frame
  const ids: string[] = [];
  const walk = (id: string) => {
    const n = base.doc.nodes[id];
    if (!n || n.visible === false) return;
    ids.push(id);
    n.children.forEach(walk);
  };
  base.doc.nodes[frameId].children.forEach(walk);
  // source text nodes and elements
  const texts: { t: Text; el: HTMLElement; s: string }[] = [];
  const tw = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
  for (let t = tw.nextNode() as Text | null; t; t = tw.nextNode() as Text | null) {
    const s = (t.textContent ?? '').replace(/\s+/g, ' ').trim();
    if (s && t.parentElement) texts.push({ t, el: t.parentElement, s });
  }
  const els = [...host.querySelectorAll<HTMLElement>('*')].filter((e) => !(e instanceof SVGElement));
  const near = (a: Box, b: Box, k: number) => Math.abs(a.x - b.x) <= k && Math.abs(a.y - b.y) <= k && Math.abs(a.w - b.w) <= k && Math.abs(a.h - b.h) <= k;
  type Pair = { id: string; el: Element; text?: Text; name: string; ink?: boolean };
  const pairs: Pair[] = [];
  for (const id of ids) {
    const n = base.doc.nodes[id];
    const b = bbox(base.doc, id);
    if (n.type === 'TEXT') {
      const want = (n.text ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
      const c = texts.filter((x) => x.s.toLowerCase() === want && x.el.childNodes.length === 1).sort((p, q) => Math.hypot(rect(p.el).x - b.x, rect(p.el).y - b.y) - Math.hypot(rect(q.el).x - b.x, rect(q.el).y - b.y))[0];
      // a hugging text is its glyphs: compare it with the design's glyph extent, not the CSS box around them
      // (a hugging text that shrinks is its box, like the CSS flex item it came from — not its glyphs)
      // (a hugging text that shrinks in a row, or wraps at a max width, is its box — like the CSS item it came from)
      if (c && Math.hypot(rect(c.el).x - b.x, rect(c.el).y - b.y) < 8) pairs.push({ id, el: c.el, text: c.t, name: `TEXT "${want.slice(0, 20)}"`, ink: n.sizeH === 'HUG' && n.maxW == null && !(n.shrink && base.doc.nodes[n.parent]?.layout === 'H') });
    } else if (n.type === 'FRAME' && !['Paint', 'Dim', 'Underline', 'Spacer'].includes(n.name) && !n.name.startsWith('Border ')) {
      const e = els.find((x) => near(rect(x), b, 0.6));
      if (e) pairs.push({ id, el: e, name: `FRAME "${n.name.slice(0, 24)}"` });
    }
  }
  // grow: a short addition that fits the space around it; wrap: a long addition, only on texts that already wrap
  const lineCount = (p: Pair) => {
    const rg = document.createRange();
    rg.selectNodeContents(p.text!);
    return new Set([...rg.getClientRects()].filter((q) => q.width > 0).map((q) => Math.round(q.top))).size;
  };
  const textPairs = pairs.filter((p) => p.text && (opts.mode === 'wrap' ? lineCount(p) > 1 : true));
  const want = Math.min(opts.samples ?? 24, textPairs.length);
  const step = textPairs.length / Math.max(1, want);
  const samples = Array.from({ length: want }, (_, i) => textPairs[Math.floor(i * step)]);
  let failed = 0;
  let shrinkWrap = 0;
  const examples: string[] = [];
  for (const sp of samples) {
    const sBefore = pairs.map(measure);
    const bBefore = pairs.map((p) => bbox(base.doc, p.id));
    const orig = sp.text!.textContent ?? '';
    sp.text!.textContent = orig + add;
    const sAfter = pairs.map(measure);
    sp.text!.textContent = orig;
    const d = new Draft(base.doc);
    const m = d.mut(sp.id);
    m.text = (m.text ?? '') + (m.textCase === 'UPPER' ? add.toUpperCase() : add);
    normalize(d);
    const bAfter = pairs.map((p) => bbox(d.doc, p.id));
    const bad: string[] = [];
    pairs.forEach((p, i) => {
      const ds = { x: sAfter[i].x - sBefore[i].x, y: sAfter[i].y - sBefore[i].y, w: sAfter[i].w - sBefore[i].w, h: sAfter[i].h - sBefore[i].h };
      const db = { x: bAfter[i].x - bBefore[i].x, y: bAfter[i].y - bBefore[i].y, w: bAfter[i].w - bBefore[i].w, h: bAfter[i].h - bBefore[i].h };
      const off = (['x', 'y', 'w', 'h'] as const).filter((k) => Math.abs(ds[k] - db[k]) > tol);
      if (off.length) bad.push(`${p.name}: ${off.map((k) => `${k} design ${ds[k].toFixed(1)} board ${db[k].toFixed(1)}`).join(', ')}`);
    });
    // CSS shrinks a hugging text and wraps it at the space left; Figma (and the Board) need a max width for that
    const i0 = pairs.indexOf(sp);
    const designWrapped = sAfter[i0].h - sBefore[i0].h > 1 && lineCount(sp) === 1 && base.doc.nodes[sp.id].sizeH === 'HUG';
    if (bad.length && designWrapped) {
      shrinkWrap++;
      if (opts.detail) {
        const c0 = getComputedStyle(sp.el);
        const s0 = (sp.el as HTMLElement).style;
        const p0 = sp.el.parentElement ? getComputedStyle(sp.el.parentElement) : null;
        const bnode = base.doc.nodes[sp.id];
        const bp = base.doc.nodes[bnode.parent];
        details.push(`#MAXW ${sp.name} self Δ design w${(sAfter[i0].w - sBefore[i0].w).toFixed(1)} h${(sAfter[i0].h - sBefore[i0].h).toFixed(1)} board w${(bAfter[i0].w - bBefore[i0].w).toFixed(1)} h${(bAfter[i0].h - bBefore[i0].h).toFixed(1)} css{w:${s0.width || 'auto'} minW:${c0.minWidth} maxW:${c0.maxWidth} shrink:${c0.flexShrink} ws:${c0.whiteSpace} ta:${c0.textAlign} | parent ${p0?.display} ${p0?.flexDirection} ai:${p0?.alignItems} w:${sp.el.parentElement?.getBoundingClientRect().width.toFixed(0)}} board{${bnode.sizeH}/${bnode.sizeV} ${bnode.w.toFixed(0)}×${bnode.h.toFixed(0)}${bnode.shrink ? ' shrink' : ''}${bnode.maxW != null ? ` maxW:${bnode.maxW}` : ''} | parent ${bp?.layout} ${bp?.sizeH}/${bp?.sizeV} ${bp?.w.toFixed(0)}×${bp?.h.toFixed(0)}} | ${bad.slice(0, 3).map((l) => l.slice(0, 80)).join(' | ')}`);
      }
      continue;
    }
    if (bad.length) {
      failed++;
      if (examples.length < 6) examples.push(`lengthen ${sp.name} → ${bad.length} differ, e.g. ${bad.slice(0, 2).join(' | ')}`);
      if (opts.detail) {
        // why: the design element's sizing CSS next to the Board layer's sizing, for the changed text and each layer that differs
        const css = (e: Element) => {
          const c = getComputedStyle(e);
          const s = (e as HTMLElement).style;
          const p = e.parentElement;
          const pc = p ? getComputedStyle(p) : null;
          return `css{w:${s.width || 'auto'} minW:${c.minWidth} maxW:${c.maxWidth} grow:${c.flexGrow} shrink:${c.flexShrink} basis:${s.flexBasis || 'auto'} self:${c.alignSelf} ws:${c.whiteSpace} ov:${c.overflow} clamp:${(c as unknown as Record<string, string>).webkitLineClamp} | parent ${pc?.display} ${pc?.flexDirection} jc:${pc?.justifyContent} ai:${pc?.alignItems} wrap:${pc?.flexWrap}}`;
        };
        const bn = (id: string) => {
          const n = base.doc.nodes[id];
          const p = base.doc.nodes[n.parent];
          const x = [n.layout !== 'NONE' ? n.layout : '', n.absolute ? 'abs' : '', n.truncate ? 'trunc' : '', n.shrink ? 'shrink' : '', n.alignSelf ? `self:${n.alignSelf}` : '', n.minW != null ? `minW:${n.minW}` : '', n.maxW != null ? `maxW:${n.maxW}` : '', n.type === 'TEXT' ? `lh:${n.lineHeight ?? 'auto'}` : ''].filter(Boolean).join(' ');
          return `board{${n.type} ${n.sizeH}/${n.sizeV} ${n.w.toFixed(0)}×${n.h.toFixed(0)} ${x} | parent ${p?.layout} ${p?.sizeH}/${p?.sizeV} main:${p?.mainAlign} cross:${p?.crossAlign}}`;
        };
        const chain: string[] = [];
        for (let p = base.doc.nodes[sp.id]?.parent; base.doc.nodes[p] && chain.length < 5; p = base.doc.nodes[p].parent) {
          const a = base.doc.nodes[p];
          chain.push(`${a.name.slice(0, 14)}[${a.layout} ${a.sizeH}/${a.sizeV} ${a.w.toFixed(0)}×${a.h.toFixed(0)}${a.wrap ? ' wrap' : ''}]`);
        }
        const i0b = pairs.indexOf(sp);
        const selfD = `self Δ design w${(sAfter[i0b].w - sBefore[i0b].w).toFixed(1)} h${(sAfter[i0b].h - sBefore[i0b].h).toFixed(1)} board w${(bAfter[i0b].w - bBefore[i0b].w).toFixed(1)} h${(bAfter[i0b].h - bBefore[i0b].h).toFixed(1)}`;
        details.push(`#${sp.name} ${selfD} ${css(sp.el)} ${bn(sp.id)} chain: ${chain.join(' > ')}`);
        for (const line of bad.slice(0, 8)) {
          const name = line.slice(0, line.indexOf(':'));
          const p = pairs.find((x) => x.name === name);
          if (p) details.push(`   ↳ ${line.slice(0, 90)} ${css(p.el)} ${bn(p.id)}`);
        }
      }
    }
  }
  root.unmount();
  host.remove();
  return { frame: base.doc.nodes[frameId].name, pairs: pairs.length, samples: samples.length, failed, shrinkWrap, examples, details };
}

/* ---------- the basics gate: everything a design must pass before anyone looks at it ---------- */

export type BasicsCheck = 'craft' | 'lint' | 'continuity' | 'grid' | 'component' | 'type' | 'iris';
export interface BasicsResult {
  pass: boolean;
  sections: { key: BasicsCheck; name: string; pass: boolean; findings: string[]; waived: string[] }[];
}

/** a standard type ramp: anything off it is an odd size */
const RAMP = [11, 12, 13, 14, 15, 16, 18, 20, 22, 24, 28, 32, 36, 40, 48, 56, 64, 72];

/** px values a design may use off the 4px grid: hairlines and borders */
const offGrid = (v: number) => v > 2 && Math.abs(v / 4 - Math.round(v / 4)) > 0.01;

/**
 * Craft + lint on every screen, continuity across states of a page, spacing on the 4px grid, the same
 * component at the same size on every screen, and one type scale. Any failure blocks the handover.
 */
export async function basicsCheck(d: { intents?: { op: string; text: string }[]; iris?: { op: string; technique: string; why: string; example?: string }[]; screens: { name: string; page?: string; pins?: { tech: string }[]; C: (p: { k: never }) => unknown }[]; allowShift?: { text: string }[]; waivers?: { check: BasicsCheck; match: string; why: string }[] }, kit: unknown, w = 1280, h = 800): Promise<BasicsResult> {
  const allow = d.allowShift ?? [];
  const allowed = (k: string) => allow.some((a) => k === a.text || k.startsWith(a.text + ' #'));
  const craftF: string[] = [];
  const lintF: string[] = [];
  const gridF = new Map<string, string>();
  const comp = new Map<string, { screen: string; h: number; fs: number }[]>();
  const sizes = new Map<number, string[]>();
  for (const s of d.screens) {
    const host = document.createElement('div');
    host.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;opacity:0.001;z-index:2147483646;font-optical-sizing:none;`;
    document.body.appendChild(host);
    const root = createRoot(host);
    const C = s.C as unknown as (p: { k: unknown }) => React.ReactNode;
    flushSync(() => root.render(<C k={kit} />));
    await document.fonts?.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const el = host.firstElementChild as HTMLElement;
    const tag = s.name.slice(0, 2);
    for (const c of craftCheck(el)) if (!c.pass) craftF.push(`${tag} ${c.metric}: ${c.value} (target ${c.target})${c.where?.length ? ' — ' + c.where.slice(0, 3).join('; ') : ''}`);
    for (const i of lintDesign(el)) if (['overflow', 'clip', 'overlap', 'tiny'].includes(i.rule)) lintF.push(`${tag} ${i.rule}: "${i.text}" ${i.detail}`);
    el.querySelectorAll<HTMLElement>('*').forEach((e) => {
      if (e.closest('[aria-hidden="true"]')) return;
      const cs = getComputedStyle(e);
      const name = e.getAttribute('data-name') ?? e.tagName.toLowerCase();
      for (const [k, v] of [
        ['gap', cs.rowGap],
        ['gap', cs.columnGap],
        ['padding', cs.paddingTop],
        ['padding', cs.paddingRight],
        ['padding', cs.paddingBottom],
        ['padding', cs.paddingLeft],
      ] as const) {
        const n = parseFloat(v);
        if (cs.display.includes('flex') || cs.display.includes('grid') || k === 'padding') if (offGrid(n)) gridF.set(`${tag} ${name} ${k} ${n}`, `${tag} ${name}: ${k} ${n}px`);
      }
      const dn = e.getAttribute('data-name');
      const eh = e.getBoundingClientRect().height;
      if (dn && eh > 0 && eh <= 64 && !covered(e)) {
        const t = [...e.querySelectorAll<HTMLElement>('*')].find((x) => !x.children.length && x.textContent?.trim());
        comp.set(dn, [...(comp.get(dn) ?? []), { screen: tag, h: Math.round(e.getBoundingClientRect().height), fs: t ? parseFloat(getComputedStyle(t).fontSize) : 0 }]);
      }
      if (!e.children.length && e.textContent?.trim() && !covered(e)) {
        const fs = parseFloat(cs.fontSize);
        sizes.set(fs, [...(sizes.get(fs) ?? []), e.textContent.trim().slice(0, 24)]);
      }
    });
    root.unmount();
    host.remove();
  }
  const cont = await continuityCheck(d.screens, kit, allow, w, h);
  // the same named component: same height and type size wherever it appears
  const compF: string[] = [];
  for (const [name, uses] of comp) {
    if (allowed(name) || uses.length < 2) continue;
    const hs = new Set(uses.map((u) => u.h));
    const fss = new Set(uses.map((u) => u.fs));
    if (fss.size > 1) compF.push(`${name}: type ${[...fss].join(' / ')}px across ${[...new Set(uses.map((u) => u.screen))].join(', ')}`);
    else if (hs.size > 1 && Math.max(...hs) - Math.min(...hs) > 1) compF.push(`${name}: height ${[...hs].join(' / ')}px across ${[...new Set(uses.map((u) => u.screen))].join(', ')}`);
  }
  // one type scale: sizes on a standard ramp, and not too many of them
  const odd = [...sizes].filter(([fs]) => !RAMP.includes(fs)).map(([fs, t]) => `${fs}px is off the type ramp ("${t.slice(0, 2).join('", "')}")`);
  const typeF = sizes.size > 10 ? [`${sizes.size} different type sizes (${[...sizes.keys()].sort((a, b) => a - b).join(', ')}); a product uses 10 or fewer`, ...odd] : odd;
  const waive = d.waivers ?? [];
  const sections = (
    [
      { key: 'craft', name: 'Craft gate (each screen)', findings: craftF },
      { key: 'lint', name: 'Layout lint: overflow, clipping, overlap, tiny text', findings: lintF },
      { key: 'continuity', name: 'Continuity between states of a page', findings: cont.shifts.map((x) => `${x.a.slice(0, 2)}↔${x.b.slice(0, 2)} "${x.text}" ${x.change}`) },
      { key: 'grid', name: 'Spacing on the 4px grid', findings: [...gridF.values()] },
      { key: 'component', name: 'Same control, same size everywhere', findings: compF },
      { key: 'type', name: 'One type scale', findings: typeF },
      { key: 'iris', name: 'Iris: every intent carried by real techniques', findings: irisFindings(d) },
    ] as { key: BasicsCheck; name: string; findings: string[] }[]
  ).map((x) => {
    // a waiver names the check, a phrase in the finding and the reason; waived findings are still reported
    const w = (f: string) => waive.find((v) => v.check === x.key && f.includes(v.match));
    const waived = x.findings.filter((f) => w(f)).map((f) => `${f}  [waived: ${w(f)!.why}]`);
    const findings = x.findings.filter((f) => !w(f));
    return { ...x, findings, waived, pass: findings.length === 0 };
  });
  return { pass: sections.every((x) => x.pass), sections };
}

/* ---------- the prototype gate: every link real, every screen reachable and leavable, one motion scale ---------- */

/** the motion scale a prototype may use */
export const MOTION_MS = [100, 150, 200, 250, 300, 400];

interface ProtoSpec {
  start: string;
  flows?: { start: string; name: string }[];
  links: { from: { screen: string; layer: string }; action: 'navigate' | 'overlay' | 'back' | 'close'; to?: string; animation: { ms: number; easing: string } }[];
  static?: { layer: string; why: string }[];
  offFlow?: { screen: string; why: string }[];
}

export async function prototypeCheck(d: { screens: { id: string; name: string; C: (p: { k: never }) => unknown }[]; prototype?: ProtoSpec }, kit: unknown, w = 1280, h = 800): Promise<BasicsResult['sections']> {
  const p = d.prototype;
  if (!p) return [{ key: 'craft', name: 'Prototype', pass: false, findings: ['No prototype: Elena has not wired the flow (FinalDesign.prototype)'], waived: [] }];
  // every layer name, and every control that looks clickable, per screen
  const layers: Record<string, Set<string>> = {};
  const counts: Record<string, Map<string, number>> = {};
  const clickable: Record<string, string[]> = {};
  for (const s of d.screens) {
    const host = document.createElement('div');
    host.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;opacity:0.001;z-index:2147483646;font-optical-sizing:none;`;
    document.body.appendChild(host);
    const root = createRoot(host);
    const C = s.C as unknown as (p: { k: unknown }) => React.ReactNode;
    flushSync(() => root.render(<C k={kit} />));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const el = host.firstElementChild as HTMLElement;
    const named = [...el.querySelectorAll('[data-name]')].map((e) => e.getAttribute('data-name')!);
    layers[s.id] = new Set(named);
    counts[s.id] = named.reduce((m, n) => m.set(n, (m.get(n) ?? 0) + 1), new Map<string, number>());
    clickable[s.id] = [
      ...new Set(
        [...el.querySelectorAll<HTMLElement>('button,a[href],[role="button"],[role="tab"],[role="link"]')]
          .filter((e) => !e.closest('[aria-hidden="true"]') && !covered(e))
          .map((e) => e.closest('[data-name]')?.getAttribute('data-name'))
          .filter((n): n is string => !!n),
      ),
    ];
    root.unmount();
    host.remove();
  }
  const ids = new Set(d.screens.map((s) => s.id));
  const name = (id: string) => d.screens.find((s) => s.id === id)?.name.slice(0, 2) ?? id;
  const wiring: string[] = [];
  for (const st of [p.start, ...(p.flows ?? []).map((f) => f.start)]) if (!ids.has(st)) wiring.push(`start screen "${st}" doesn't exist`);
  for (const l of p.links) {
    if (!ids.has(l.from.screen)) wiring.push(`link from unknown screen "${l.from.screen}"`);
    else if (!layers[l.from.screen].has(l.from.layer)) wiring.push(`${name(l.from.screen)}: no layer named "${l.from.layer}"`);
    // the Board wires the first layer with that name: a linked name must be unique on its screen
    else if ((counts[l.from.screen].get(l.from.layer) ?? 0) > 1) wiring.push(`${name(l.from.screen)}: "${l.from.layer}" is used by ${counts[l.from.screen].get(l.from.layer)} layers; a linked layer needs a unique name`);
    if ((l.action === 'navigate' || l.action === 'overlay') && (!l.to || !ids.has(l.to))) wiring.push(`${name(l.from.screen)} › ${l.from.layer}: destination "${l.to}" doesn't exist`);
  }
  // reachable from the start, and every reached screen can be left
  const off = new Set((p.offFlow ?? []).map((o) => o.screen));
  const starts = [p.start, ...(p.flows ?? []).map((f) => f.start)];
  const reach = new Set(starts);
  for (let grew = true; grew; ) {
    grew = false;
    for (const l of p.links) if (reach.has(l.from.screen) && l.to && !reach.has(l.to)) (reach.add(l.to), (grew = true));
  }
  const flow: string[] = [];
  for (const s of d.screens) if (!off.has(s.id) && !reach.has(s.id)) flow.push(`${name(s.id)} can't be reached from the start`);
  for (const id of reach) if (!starts.includes(id) && !p.links.some((l) => l.from.screen === id && (l.action === 'back' || l.action === 'close' || (l.to && l.to !== id)))) flow.push(`${name(id)} has no way back or out`);
  // one motion scale
  const EASES = ['ease-out', 'ease-in-out', 'ease-in', 'linear', 'gentle'];
  const motion = p.links.filter((l) => !MOTION_MS.includes(l.animation.ms) || !EASES.includes(l.animation.easing)).map((l) => `${name(l.from.screen)} › ${l.from.layer}: ${l.animation.ms}ms ${l.animation.easing} is off the motion scale (${MOTION_MS.join('/')}ms)`);
  // looks clickable, goes nowhere
  const stat = new Set((p.static ?? []).map((s) => s.layer));
  const dead: string[] = [];
  for (const s of d.screens) {
    if (off.has(s.id) || !reach.has(s.id)) continue;
    for (const c of clickable[s.id]) if (!stat.has(c) && !p.links.some((l) => l.from.screen === s.id && l.from.layer === c)) dead.push(`${name(s.id)}: "${c}" looks clickable but goes nowhere (link it, or list it as static with why)`);
  }
  return [
    { key: 'craft', name: 'Prototype: every link real', findings: wiring },
    { key: 'craft', name: 'Prototype: every screen reachable and leavable', findings: flow },
    { key: 'craft', name: 'Prototype: one motion scale', findings: motion },
    { key: 'craft', name: 'Prototype: nothing clickable goes nowhere', findings: dead },
  ].map((x) => ({ ...x, key: x.key as BasicsCheck, waived: [], pass: x.findings.length === 0 }));
}

/** The Iris plan is a design input, not a label: every intent has techniques chosen for it before designing,
 *  each chosen technique is pinned where a screen applies it, and every pin names a real Iris technique. */
/** Iris as a lens: at most this many techniques in a design's plan, and per screen. */
const IRIS_MAX_PLAN = 8;
const IRIS_MAX_SCREEN = 5;

function irisFindings(d: { intents?: { op: string; text: string }[]; iris?: { op: string; technique: string; why: string; example?: string }[]; screens: { name: string; pins?: { tech: string }[] }[] }): string[] {
  const out: string[] = [];
  const ids = new Map(TECHNIQUES.map((t) => [t.id, t]));
  const plan = d.iris ?? [];
  if (!plan.length) return ['No Iris plan: choose techniques for each intent (with why and the real example followed) before designing'];
  for (const it of d.intents ?? []) if (!plan.some((p) => p.op === it.op)) out.push(`intent "${it.op}: ${it.text.slice(0, 50)}" has no Iris technique chosen`);
  const pinned = new Set(d.screens.flatMap((s) => (s.pins ?? []).map((p) => p.tech)));
  for (const p of plan) {
    const t = ids.get(p.technique);
    if (!t) out.push(`"${p.technique}" is not an Iris technique`);
    else if (t.op !== p.op) out.push(`"${t.name}" is a ${t.op} technique, planned under ${p.op}`);
    if (!p.why?.trim()) out.push(`"${p.technique}" has no reason`);
    if (!pinned.has(p.technique)) out.push(`"${t?.name ?? p.technique}" was planned but no screen pins where it's applied`);
  }
  for (const s of d.screens) for (const p of s.pins ?? []) if (!ids.has(p.tech)) out.push(`${s.name.slice(0, 3)} pin "${p.tech}" is not an Iris technique`);
  // Iris is a lens, not a quota (lesson L7): a few techniques that replace clutter, never one element per technique
  if (plan.length > IRIS_MAX_PLAN) out.push(`${plan.length} techniques planned: choose at most ${IRIS_MAX_PLAN}, the few that let the screen drop something`);
  for (const s of d.screens) {
    const used = new Set((s.pins ?? []).map((p) => p.tech));
    if (used.size > IRIS_MAX_SCREEN) out.push(`${s.name.slice(0, 3)} carries ${used.size} techniques: at most ${IRIS_MAX_SCREEN} per screen`);
  }
  return out;
}
