import { absPos } from './doc';
import type { BComment, BoardDoc } from './types';

/** Where a comment is drawn: pinned to its layer (moves with it), or at its page position. */
export function commentPos(doc: BoardDoc, c: BComment): { x: number; y: number } {
  const n = c.node ? doc.nodes[c.node] : undefined;
  if (!n) return { x: c.x, y: c.y };
  const p = absPos(doc, n.id);
  return { x: p.x + (c.nx ?? 0), y: p.y + (c.ny ?? 0) };
}

/** The top-level frame under a page point, as Figma pins a comment to the frame it was left on. */
export function anchorAt(doc: BoardDoc, page: string, x: number, y: number): Pick<BComment, 'node' | 'nx' | 'ny'> {
  const pg = doc.pages.find((p) => p.id === page);
  for (const id of [...(pg?.children ?? [])].reverse()) {
    const n = doc.nodes[id];
    if (!n || n.visible === false) continue;
    const p = absPos(doc, id);
    if (x >= p.x && y >= p.y && x <= p.x + n.w && y <= p.y + n.h) return { node: id, nx: x - p.x, ny: y - p.y };
  }
  return {};
}

/** Comments saved before they were pinned: pin each to the frame it sits on (once, on load). */
export function anchorComments(doc: BoardDoc): BoardDoc {
  if (!doc.comments?.some((c) => !c.node)) return doc;
  return { ...doc, comments: doc.comments.map((c) => (c.node ? c : { ...c, ...anchorAt(doc, c.page, c.x, c.y) })) };
}
