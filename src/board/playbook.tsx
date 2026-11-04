/**
 * Bring the rest of the Playbook into Board: Library components become real layers (auto layout,
 * text, vectors) through the same DOM → layer-tree reader that powers "Copy for Figma"; Lucide icons
 * become recolourable vectors; colour combinations become colour styles.
 */
import { createRoot } from 'react-dom/client';
import { icons as LUCIDE } from 'lucide';
import { RENDERERS } from '../renderers';
import type { FrameNode, Paint as FPaint, TreeNode } from '../lib/figma-tree';
import type { Variation } from '../types';
import { makeNode, nextName, solid, uid, type Draft } from './doc';
import type { BNode, Effect, Paint } from './types';

/* ---------- Library components ---------- */

const hex2 = (v: number) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0');
const toHex = (c: { r: number; g: number; b: number }) => `#${hex2(c.r)}${hex2(c.g)}${hex2(c.b)}`.toUpperCase();

function paints(ps: FPaint[]): Paint[] {
  return ps.map((p) =>
    p.type === 'SOLID'
      ? { id: uid(), type: 'SOLID', color: toHex(p.color), opacity: p.color.a, visible: true }
      : p.type === 'IMAGE'
        ? { id: uid(), type: 'IMAGE', color: '#000000', opacity: p.opacity ?? 1, visible: true, src: p.src, fit: p.fit }
        : { id: uid(), type: 'LINEAR', color: toHex(p.stops[0]?.color ?? { r: 0, g: 0, b: 0 }), to: toHex(p.stops[p.stops.length - 1]?.color ?? { r: 1, g: 1, b: 1 }), opacity: p.stops[0]?.color.a ?? 1, visible: true },
  );
}

/** One layer from the Figma reader's tree → Board nodes (returns the root; all nodes pushed to `out`). */
function convert(t: TreeNode, parent: string, out: BNode[]): BNode {
  const base: Partial<BNode> = {
    name: t.name,
    sizeH: t.sizeH,
    sizeV: t.sizeV,
    absolute: t.abs || undefined,
    opacity: t.opacity ?? 1,
  };
  if (t.t === 'text') {
    const run = t.runs[0];
    const n = makeNode('TEXT', parent, { x: t.x, y: t.y, w: t.w, h: t.h }, {
      ...base,
      text: t.runs.map((r) => r.text).join(''),
      fontFamily: t.family.replace(/['"]/g, '').split(',')[0].trim() || 'Inter',
      fontSize: run?.size ?? 14,
      fontWeight: run?.weight ?? 400,
      italic: run?.italic,
      underline: run?.underline,
      strike: run?.strike,
      lineHeight: t.line,
      letterSpacing: run?.size ? (t.tracking / run.size) * 100 : 0,
      textAlign: t.align,
      textCase: t.upper ? 'UPPER' : 'NONE',
      fills: [{ id: uid(), type: 'SOLID', color: toHex(run?.color ?? { r: 0, g: 0, b: 0 }), opacity: run?.color.a ?? 1, visible: true }],
    });
    // the reader reports text as Hug / Fill / Fixed; Board texts hug both axes or wrap at a width
    if (n.sizeH !== 'HUG') n.sizeV = n.sizeV === 'FIXED' ? 'FIXED' : 'HUG';
    out.push(n);
    return n;
  }
  if (t.t === 'svg') {
    const n = makeNode('VECTOR', parent, { x: t.x, y: t.y, w: t.w, h: t.h }, { ...base, svg: t.svg, fills: [], strokes: [], radius: t.radius?.[0] ?? 0 });
    out.push(n);
    return n;
  }
  const f = t as FrameNode;
  const n = makeNode('FRAME', parent, { x: f.x, y: f.y, w: f.w, h: f.h }, {
    ...base,
    layout: f.layout,
    wrap: f.wrap,
    gap: f.gap,
    rowGap: f.crossGap,
    pad: f.pad,
    mainAlign: f.main,
    crossAlign: f.cross === 'BASELINE' ? 'CENTER' : f.cross,
    fills: paints(f.fills),
    strokes: paints(f.strokes),
    strokeWeight: f.strokeW || 1,
    strokeAlign: 'INSIDE',
    radius: f.radius[0],
    radii: new Set(f.radius).size > 1 ? f.radius : undefined,
    effects: f.effects.map(
      (e): Effect => ({ id: uid(), type: e.type, visible: true, x: e.x ?? 0, y: e.y ?? 0, blur: e.blur, spread: e.spread ?? 0, color: e.color ? toHex(e.color) : '#000000', opacity: e.color?.a ?? 0.25 }),
    ),
    clip: f.clip,
  });
  out.push(n);
  n.children = f.children.map((c) => convert(c, n.id, out).id);
  return n;
}

/** Render a Library variation offscreen, read it as layers, and hand back Board nodes (root first). */
export async function variationToNodes(v: Variation, name: string): Promise<BNode[]> {
  const Cmp = RENDERERS[v.render];
  if (!Cmp) throw new Error(`No renderer for “${v.render}”`);
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-20000px;top:0;pointer-events:none;';
  document.body.appendChild(host);
  const root = createRoot(host);
  try {
    root.render(<Cmp spec={v.spec} platform={v.platform} />);
    // two frames: React commits, then fonts and layout settle
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await document.fonts?.ready;
    const el = host.querySelector<HTMLElement>('[data-m-root]') ?? (host.firstElementChild as HTMLElement | null);
    if (!el) throw new Error('The component rendered nothing');
    const { figmaTree } = await import('../lib/figma-tree');
    const tree = figmaTree(el, 1, name, v.platform).root;
    const out: BNode[] = [];
    const top = convert(tree, '__', out);
    top.x = 0;
    top.y = 0;
    // a component whose root hugs content keeps that; the outer size is what was rendered
    return [top, ...out.filter((n) => n !== top)];
  } finally {
    root.unmount();
    host.remove();
  }
}

/** Put converted nodes on the page (or into a frame) at a page position. */
export function placeNodes(d: Draft, nodes: BNode[], parent: string, x: number, y: number): string {
  const [root, ...rest] = nodes;
  root.parent = parent;
  root.x = Math.round(x);
  root.y = Math.round(y);
  d.add(root);
  for (const n of rest) d.doc.nodes[n.id] = n;
  return root.id;
}

/* ---------- icons ---------- */

type IconNode = [string, Record<string, string>][];
const LUCIDE_ICONS = LUCIDE as unknown as Record<string, IconNode>;

export function iconSvg(name: string, stroke = 2): string | null {
  const node = LUCIDE_ICONS[name];
  if (!node) return null;
  const body = node.map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

export function iconNode(d: Draft, name: string, parent: string, x: number, y: number, size = 24): string | null {
  const svg = iconSvg(name);
  if (!svg) return null;
  const n = makeNode('VECTOR', parent, { x, y, w: size, h: size }, { name: `Icon / ${name}`, svg, fills: [solid('#1E1E1E')], strokes: [] });
  d.add(n);
  return n.id;
}

export const allIconNames = () => Object.keys(LUCIDE_ICONS);
export { nextName };
