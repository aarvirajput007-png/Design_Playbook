/** Figma's on-canvas shape handles: a polygon's / star's corner radius and count, a star's ratio, and an
 *  ellipse's arc (sweep end, start, inner ratio). Each drag is one undo step. */
import { useRef } from 'react';
import type { EditorCtx } from './actions';
import { absPos, setProps } from './doc';
import { arcOf, ellipsePt, polyVerts } from './shapes';
import type { BNode } from './types';

type Pt = [number, number];
type Kind = 'radius' | 'count' | 'ratio' | 'arc-end' | 'arc-start' | 'arc-inner';

export function ShapeHandles({ ctx, n, sx, sy, zoom }: { ctx: EditorCtx; n: BNode; sx: (x: number) => number; sy: (y: number) => number; zoom: number }) {
  const st = ctx.store;
  const drag = useRef<{ kind: Kind; id: string; end?: number } | null>(null);
  if (!['POLYGON', 'STAR', 'ELLIPSE'].includes(n.type) || n.locked) return null;
  if (n.w * zoom < 24 || n.h * zoom < 24) return null;
  const doc = st.doc;
  const p0 = absPos(doc, n.id);
  const cx = p0.x + n.w / 2;
  const cy = p0.y + n.h / 2;
  const rad = ((n.rotation || 0) * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const fx = n.flipX ? -1 : 1;
  const fy = n.flipY ? -1 : 1;
  // the layer's own box → page → screen, and back
  const toPage = ([x, y]: Pt): Pt => {
    const dx = (x - n.w / 2) * fx;
    const dy = (y - n.h / 2) * fy;
    return [cx + dx * cos - dy * sin, cy + dx * sin + dy * cos];
  };
  const toLocal = (px: number, py: number): Pt => {
    const dx = px - cx;
    const dy = py - cy;
    return [(dx * cos + dy * sin) * fx + n.w / 2, (-dx * sin + dy * cos) * fy + n.h / 2];
  };
  const scr = (p: Pt): Pt => {
    const q = toPage(p);
    return [sx(q[0]), sy(q[1])];
  };

  const handles: { kind: Kind; at: Pt; title: string }[] = [];
  if (n.type === 'POLYGON' || n.type === 'STAR') {
    const v = polyVerts(n);
    const count = n.points ?? (n.type === 'STAR' ? 5 : 3);
    // radius: just inside the top point, moving in as the corners round
    const off = 10 / zoom + (n.radius || 0) * 0.9;
    handles.push({ kind: 'radius', at: [v[0][0], Math.min(n.h / 2, v[0][1] + off)], title: 'Corner radius' });
    // count: on the next outer point
    handles.push({ kind: 'count', at: n.type === 'STAR' ? v[2] : v[1], title: `Count ${count}` });
    if (n.type === 'STAR') handles.push({ kind: 'ratio', at: v[1], title: `Ratio ${Math.round((n.innerRadius ?? 0.382) * 1000) / 10}%` });
  } else {
    const a = arcOf(n);
    const full = Math.abs(a.sweep) >= 1;
    const k = 0.8;
    handles.push({ kind: 'arc-end', at: ellipsePt(n.w, n.h, a.start + (full ? 0 : a.sweep * 360), k), title: full ? 'Arc' : `Sweep ${Math.round(Math.abs(a.sweep) * 1000) / 10}%` });
    if (!full) handles.push({ kind: 'arc-start', at: ellipsePt(n.w, n.h, a.start, k), title: `Start ${Math.round(a.start * 10) / 10}°` });
    if (!full || a.inner > 0) handles.push({ kind: 'arc-inner', at: ellipsePt(n.w, n.h, a.start + a.sweep * 180, a.inner), title: `Ratio ${Math.round(a.inner * 1000) / 10}%` });
  }

  const pageAt = (e: React.PointerEvent): Pt => {
    const host = (e.currentTarget as HTMLElement).offsetParent as HTMLElement | null;
    const r = host?.getBoundingClientRect() ?? { left: 0, top: 0 };
    const lx = e.clientX - r.left;
    const ly = e.clientY - r.top;
    return [(lx - sx(0)) / zoom, (ly - sy(0)) / zoom];
  };
  /** angle in degrees, clockwise from 3 o'clock, in the ellipse's normalised space */
  const angleAt = (l: Pt) => {
    const a = (Math.atan2((l[1] - n.h / 2) / (n.h / 2 || 1), (l[0] - n.w / 2) / (n.w / 2 || 1)) * 180) / Math.PI;
    return (a + 360) % 360;
  };
  const move = (e: React.PointerEvent) => {
    const dr = drag.current;
    if (!dr) return;
    const [px, py] = pageAt(e);
    const l = toLocal(px, py);
    const cur = st.docRef.current.nodes[dr.id];
    if (!cur) return;
    let patch: Partial<BNode> = {};
    if (dr.kind === 'radius') {
      const top = polyVerts(cur)[0][1];
      patch = { radius: Math.max(0, Math.round(Math.min(cur.h / 2, (l[1] - top - 10 / zoom) / 0.9))) };
    } else if (dr.kind === 'count') {
      // the angle from the top point to the pointer is one step of the shape
      let a = (Math.atan2(l[1] - cur.h / 2, l[0] - cur.w / 2) * 180) / Math.PI + 90;
      a = ((a % 360) + 360) % 360;
      if (a > 180) a = 360 - a;
      patch = { points: Math.max(3, Math.min(60, Math.round(360 / Math.max(6, a)))) };
    } else if (dr.kind === 'ratio') {
      const d = Math.hypot((l[0] - cur.w / 2) / (cur.w / 2 || 1), (l[1] - cur.h / 2) / (cur.h / 2 || 1));
      patch = { innerRadius: Math.round(Math.max(0.01, Math.min(1, d)) * 1000) / 1000 };
    } else {
      const a = arcOf(cur);
      const ang = angleAt(l);
      if (dr.kind === 'arc-end') {
        let sw = (((ang - a.start) % 360) + 360) % 360 / 360;
        if (sw < 0.005) sw = 1;
        patch = { arc: { ...a, sweep: Math.round(sw * 10000) / 10000 } };
      } else if (dr.kind === 'arc-start') {
        const end = dr.end ?? a.start + a.sweep * 360;
        const sw = (((end - ang) % 360) + 360) % 360 / 360;
        patch = { arc: { ...a, start: Math.round(ang * 100) / 100, sweep: Math.round((sw < 0.005 ? 1 : sw) * 10000) / 10000 } };
      } else {
        const d = Math.hypot((l[0] - cur.w / 2) / (cur.w / 2 || 1), (l[1] - cur.h / 2) / (cur.h / 2 || 1));
        patch = { arc: { ...a, inner: Math.round(Math.max(0, Math.min(0.99, d)) * 1000) / 1000 } };
      }
    }
    st.live((d) => setProps(d, dr.id, patch));
  };

  return (
    <>
      {handles.map((h) => {
        const [x, y] = scr(h.at);
        return (
          <div
            key={h.kind}
            data-overlay-ui
            data-shape-handle={h.kind}
            title={h.title}
            className="absolute size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] bg-white"
            style={{ left: x, top: y, borderColor: '#0D99FF', cursor: 'default', zIndex: 2 }}
            onPointerDown={(e) => {
              e.stopPropagation();
              e.preventDefault();
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              const a = arcOf(n);
              drag.current = { kind: h.kind, id: n.id, end: a.start + a.sweep * 360 };
              st.begin();
              if (h.kind === 'arc-end' && !n.arc) st.live((d) => setProps(d, n.id, { arc: { start: 0, sweep: 1, inner: 0 } }));
            }}
            onPointerMove={move}
            onPointerUp={(e) => {
              if (!drag.current) return;
              (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
              drag.current = null;
              st.end(true);
            }}
          />
        );
      })}
    </>
  );
}
