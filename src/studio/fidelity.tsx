/**
 * Fidelity check for Studio → Board exports (dev tool). A Studio export stores every layer at the
 * position and size the browser measured on the source screen, so the saved file is the ground
 * truth. This renders a Board frame at 1:1 with the Board's own renderer and reports every layer
 * whose rendered box differs from that truth: as opened, and after the Board re-runs auto layout
 * (which it does on the first edit). Zero mismatches means the Board shows the design exactly.
 */
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { NodeView } from '../board/render';
import { Draft, normalize } from '../board/doc';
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
  host.style.cssText = `position:fixed;left:-30000px;top:0;width:${f.w}px;height:${f.h}px;overflow:hidden;`;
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
    for (const id of descendants(doc, f)) {
      const n = doc.nodes[id];
      if (!n.visible) continue;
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
