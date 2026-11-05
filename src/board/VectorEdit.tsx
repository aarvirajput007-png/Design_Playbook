/**
 * Figma's vector edit mode: double-click a vector, then drag its points and curve handles.
 * Points move with their handles; a smooth point keeps its handles in line (Alt breaks them);
 * Delete removes the selected point; Enter, Escape or a click on the canvas leaves. Each drag is
 * one undo step, and the layer's box refits to the new outline when it ends.
 */
import { useEffect, useRef, useState } from 'react';
import { absBox } from './doc';
import type { Store } from './store';
import { bounds, parsePath, serialize, transformSegs, type Seg } from './pathdata';

const BLUE = '#0d99ff';
type C = Extract<Seg, { c: 'C' }>;
type Part = 'anchor' | 'in' | 'out';

/** The vector's path in its own pixel space (viewBox = w × h), so screen deltas map 1:1. */
export function toPixelSpace(path: string, w: number, h: number, vb?: [number, number]): Seg[] {
  const [vw, vh] = vb ?? [w, h];
  return transformSegs(parsePath(path), [w / (vw || 1), 0, 0, h / (vh || 1), 0, 0]);
}

/** Anchors: every segment end, except a closing point that sits on its subpath's start (they move as one). */
function anchorsOf(segs: Seg[]): { i: number; twin?: number; start: number }[] {
  const out: { i: number; twin?: number; start: number }[] = [];
  let start = -1;
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i];
    if (s.c === 'Z') continue;
    if (s.c === 'M') start = i;
    const next = segs[i + 1];
    const st = segs[start] as Extract<Seg, { c: 'M' }>;
    const closing = s.c !== 'M' && (!next || next.c === 'Z' || next.c === 'M') && next?.c === 'Z' && Math.hypot(s.x - st.x, s.y - st.y) < 0.01;
    if (closing) {
      const a = out.find((x) => x.i === start);
      if (a) a.twin = i;
      continue;
    }
    out.push({ i, start });
  }
  return out;
}

/** the segment whose first control is this anchor's outgoing handle */
function outSeg(segs: Seg[], i: number, start: number): number | null {
  const n = segs[i + 1];
  if (n && n.c === 'C') return i + 1;
  // the start of a closed subpath: its out handle is the first segment after M
  void start;
  return null;
}

export function VectorEdit({ st, id, sx, sy, zoom, onExit }: { st: Store; id: string; sx: (x: number) => number; sy: (y: number) => number; zoom: number; onExit: () => void }) {
  const n = st.doc.nodes[id];
  const [sel, setSel] = useState<number | null>(null);
  const drag = useRef<{ seg: number; part: Part; segs: Seg[]; px: number; py: number; smooth: boolean } | null>(null);
  const exit = useRef(onExit);
  exit.current = onExit;

  // keys: Enter / Escape leave, Delete / Backspace remove the selected point
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        exit.current();
        return;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && sel != null) {
        e.preventDefault();
        e.stopPropagation();
        const node = st.docRef.current.nodes[id];
        if (!node?.path) return;
        const segs = parsePath(node.path);
        const next = removeAnchor(segs, sel);
        if (next.filter((s) => s.c !== 'M' && s.c !== 'Z').length === 0) return; // keep at least one segment
        st.edit((d) => refit(d.mut(id), next));
        setSel(null);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [sel, id, st]);

  if (!n || n.type !== 'VECTOR' || !n.path) return null;
  const b = absBox(st.doc, id);
  const segs = parsePath(n.path);
  const anchors = anchorsOf(segs);
  const X = (x: number) => sx(b.x + x);
  const Y = (y: number) => sy(b.y + y);

  const down = (e: React.PointerEvent, seg: number, part: Part) => {
    e.stopPropagation();
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    if (part === 'anchor') setSel(seg);
    const cur = parsePath(st.docRef.current.nodes[id].path!);
    st.begin();
    drag.current = { seg, part, segs: cur, px: e.clientX, py: e.clientY, smooth: isSmooth(cur, seg, anchors) };
  };
  const move = (e: React.PointerEvent) => {
    const dr = drag.current;
    if (!dr) return;
    const dx = (e.clientX - dr.px) / zoom;
    const dy = (e.clientY - dr.py) / zoom;
    const next = structuredClone(dr.segs);
    const a = anchors.find((x) => x.i === dr.seg);
    if (dr.part === 'anchor') {
      shiftAnchor(next, dr.seg, dx, dy);
      if (a?.twin != null) shiftAnchor(next, a.twin, dx, dy, true);
    } else {
      const own = dr.part === 'in' ? inPoint(next, dr.seg, a) : outPoint(next, dr.seg);
      if (own) {
        own.set(own.x + dx, own.y + dy);
        // a smooth point keeps the opposite handle in line, at its own length (Alt breaks the pair)
        if (dr.smooth && !e.altKey) {
          const other = dr.part === 'in' ? outPoint(next, dr.seg) : inPoint(next, dr.seg, a);
          const p = pointOf(next[dr.seg]);
          if (other && p) {
            const len = Math.hypot(other.x - p.x, other.y - p.y);
            const vx = p.x - (own.x + dx);
            const vy = p.y - (own.y + dy);
            const vl = Math.hypot(vx, vy) || 1;
            other.set(p.x + (vx / vl) * len, p.y + (vy / vl) * len);
          }
        }
      }
    }
    st.live((d) => {
      d.mut(id).path = serialize(next);
    });
  };
  const up = () => {
    if (!drag.current) return;
    drag.current = null;
    // refit the box to the outline, keeping the art where it is on the canvas
    // live edits apply to the drag's starting doc, so refit the outline as dragged, not as it began
    const dragged = parsePath(st.docRef.current.nodes[id].path!);
    st.live((d) => refit(d.mut(id), dragged));
    st.end(true);
  };

  const sa = sel != null ? anchors.find((x) => x.i === sel) : undefined;
  const sp = sel != null ? pointOf(segs[sel]) : null;
  const hin = sel != null ? inPoint(segs, sel, sa) : null;
  const hout = sel != null ? outPoint(segs, sel) : null;

  return (
    <div data-vector-edit data-overlay-ui className="pointer-events-none absolute inset-0" onPointerMove={move} onPointerUp={up}>
      <svg className="absolute inset-0 overflow-visible" width="100%" height="100%">
        <path d={serialize(transformSegs(segs, [zoom, 0, 0, zoom, X(0), Y(0)]))} fill="none" stroke={BLUE} strokeWidth={1} />
        {sp &&
          [hin, hout].map((h, k) =>
            h ? <line key={k} x1={X(sp.x)} y1={Y(sp.y)} x2={X(h.x)} y2={Y(h.y)} stroke={BLUE} strokeWidth={1} /> : null,
          )}
      </svg>
      {sp &&
        ([
          ['in', hin],
          ['out', hout],
        ] as const).map(([part, h]) =>
          h ? (
            <div
              key={part}
              data-vector-handle={part}
              className="pointer-events-auto absolute size-[9px] -translate-x-1/2 -translate-y-1/2 cursor-move rounded-full border border-[#0d99ff] bg-white"
              style={{ left: X(h.x), top: Y(h.y) }}
              onPointerDown={(e) => down(e, sel!, part)}
              onPointerMove={move}
              onPointerUp={up}
            />
          ) : null,
        )}
      {anchors.map((a) => {
        const p = pointOf(segs[a.i])!;
        return (
          <div
            key={a.i}
            data-vector-anchor={a.i}
            className="pointer-events-auto absolute size-[8px] -translate-x-1/2 -translate-y-1/2 cursor-move border border-[#0d99ff]"
            style={{ left: X(p.x), top: Y(p.y), background: sel === a.i ? BLUE : '#fff' }}
            onPointerDown={(e) => down(e, a.i, 'anchor')}
            onPointerMove={move}
            onPointerUp={up}
          />
        );
      })}
    </div>
  );
}

const pointOf = (s: Seg | undefined) => (s && s.c !== 'Z' ? { x: s.x, y: s.y } : null);

interface Handle {
  x: number;
  y: number;
  set: (x: number, y: number) => void;
}
/** incoming handle: this segment's second control, or for a closed start, the closing segment's */
function inPoint(segs: Seg[], i: number, a?: { twin?: number }): Handle | null {
  const s = segs[i];
  const src = s.c === 'C' ? s : a?.twin != null && segs[a.twin].c === 'C' ? (segs[a.twin] as C) : null;
  return src ? { x: src.x2, y: src.y2, set: (x, y) => ((src.x2 = x), (src.y2 = y)) } : null;
}
function outPoint(segs: Seg[], i: number): Handle | null {
  const k = outSeg(segs, i, 0);
  if (k == null) return null;
  const s = segs[k] as C;
  return { x: s.x1, y: s.y1, set: (x, y) => ((s.x1 = x), (s.y1 = y)) };
}
function isSmooth(segs: Seg[], i: number, anchors: { i: number; twin?: number }[]): boolean {
  const a = anchors.find((x) => x.i === i);
  const p = pointOf(segs[i]);
  const hi = inPoint(segs, i, a);
  const ho = outPoint(segs, i);
  if (!p || !hi || !ho) return false;
  const v1 = Math.atan2(p.y - hi.y, p.x - hi.x);
  const v2 = Math.atan2(ho.y - p.y, ho.x - p.x);
  const diff = Math.abs(Math.atan2(Math.sin(v1 - v2), Math.cos(v1 - v2)));
  return diff < 0.12 && Math.hypot(p.x - hi.x, p.y - hi.y) > 0.5 && Math.hypot(ho.x - p.x, ho.y - p.y) > 0.5;
}
/** move a point with its own handles */
function shiftAnchor(segs: Seg[], i: number, dx: number, dy: number, inOnly = false) {
  const s = segs[i];
  if (s.c === 'Z') return;
  s.x += dx;
  s.y += dy;
  if (s.c === 'C') {
    s.x2 += dx;
    s.y2 += dy;
  }
  if (inOnly) return;
  const k = outSeg(segs, i, 0);
  if (k != null) {
    const o = segs[k] as C;
    o.x1 += dx;
    o.y1 += dy;
  }
}
/** remove one point; its neighbours join with the curve that leaves it */
function removeAnchor(segs: Seg[], i: number): Seg[] {
  const out = segs.map((s) => ({ ...s })) as Seg[];
  const s = out[i];
  if (s.c === 'M') {
    const n = out[i + 1];
    if (!n || n.c === 'Z' || n.c === 'M') return out.filter((_, k) => k !== i);
    out[i] = { c: 'M', x: n.x, y: n.y };
    out.splice(i + 1, 1);
    return out;
  }
  const n = out[i + 1];
  if (n && n.c === 'C' && s.c === 'C') {
    // keep the incoming curve's first control and the outgoing curve's second
    out[i + 1] = { ...n, x1: s.x1, y1: s.y1 };
  }
  out.splice(i, 1);
  return out;
}
/** move the node so its box hugs the outline again; the art stays put on the canvas */
function refit(m: { x: number; y: number; w: number; h: number; path?: string; viewBox?: [number, number] }, segs: Seg[]) {
  const bb = bounds(segs);
  const w = Math.max(bb.w, 0.01);
  const h = Math.max(bb.h, 0.01);
  m.x = Math.round((m.x + bb.x) * 100) / 100;
  m.y = Math.round((m.y + bb.y) * 100) / 100;
  m.w = Math.round(w * 100) / 100;
  m.h = Math.round(h * 100) / 100;
  m.path = serialize(transformSegs(segs, [1, 0, 0, 1, -bb.x, -bb.y]));
  m.viewBox = [m.w, m.h];
}
