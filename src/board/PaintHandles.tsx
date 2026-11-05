// The paint's own handles on the canvas, as Figma draws them:
// - a gradient whose popover is open: its axis, its ends (and for radial / angular / diamond the second radius
//   handle) and a square per stop beside the axis; drag any of them, click the axis to add a stop;
// - an image in crop mode (Enter / double-click on an image layer, or Crop in its popover): the whole image's
//   boundary, drag inside to move the image, drag a corner to scale it, with a Crop / Cancel / Done toolbar.
// Drawn in a portal above the popover's backdrop, so the canvas handles work while the popover stays open.
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Crop as CropIcon } from 'lucide-react';
import { absPos, toLocal } from './doc';
import { cropFromFill, gradHandles, isRadialKind, type Pt } from './paintgeo';
import { isPanPress, paintUI, usePaintUI } from './paintui';
import type { Store } from './store';
import { stopsOf, type BoardDoc, type Paint } from './types';

const BLUE = '#0D99FF';
const r4 = (v: number) => Math.round(v * 10000) / 10000;

/** local (layer) pixels → page, through the layer's rotation */
function pageOf(doc: BoardDoc, id: string, lx: number, ly: number): Pt {
  const n = doc.nodes[id];
  const p = absPos(doc, id);
  if (!n.rotation) return { x: p.x + lx, y: p.y + ly };
  const a = (n.rotation * Math.PI) / 180;
  const dx = lx - n.w / 2;
  const dy = ly - n.h / 2;
  return { x: p.x + n.w / 2 + dx * Math.cos(a) - dy * Math.sin(a), y: p.y + n.h / 2 + dx * Math.sin(a) + dy * Math.cos(a) };
}

/** The image's own size: the paint's, else loaded. */
const sizes = new Map<string, { w: number; h: number }>();
export function imageSizeOf(p: Paint): Promise<{ w: number; h: number } | null> {
  if (p.imageSize) return Promise.resolve(p.imageSize);
  if (!p.src) return Promise.resolve(null);
  const known = sizes.get(p.src);
  if (known) return Promise.resolve(known);
  return new Promise((ok) => {
    const im = new Image();
    im.onload = () => {
      const s = { w: im.naturalWidth || 1, h: im.naturalHeight || 1 };
      sizes.set(p.src!, s);
      ok(s);
    };
    im.onerror = () => ok(null);
    im.src = p.src!;
  });
}

/** The image paint crop mode works on: the top visible image fill. */
export const imagePaintIndex = (doc: BoardDoc, id: string) => {
  const n = doc.nodes[id];
  if (!n) return -1;
  for (let i = n.fills.length - 1; i >= 0; i--) if (n.fills[i].visible && n.fills[i].type === 'IMAGE' && n.fills[i].src) return i;
  return -1;
};

/** Enter crop mode on a layer's image (Figma: Enter or double-click an image layer). Returns false when the
 *  layer has no image fill (the caller then does what Enter / double-click normally do). */
export function enterCrop(st: Store, id: string): boolean {
  const i = imagePaintIndex(st.docRef.current, id);
  if (i < 0) return false;
  const p = st.docRef.current.nodes[id].fills[i];
  void imageSizeOf(p).then((size) => {
    const n = st.docRef.current.nodes[id];
    if (!n || !size) return;
    const q = n.fills[i];
    if (q.fit !== 'CROP' || !q.crop) {
      st.edit((d) => {
        const m = d.mut(id);
        m.fills = m.fills.map((f, j) => (j === i ? { ...f, fit: 'CROP', imageSize: f.imageSize ?? size, crop: cropFromFill(f, n.w, n.h, size.w, size.h) } : f));
      });
    }
    paintUI.setCrop({ node: id, index: i });
  });
  return true;
}

export function PaintHandles({ st, host, sx, sy, zoom }: { st: Store; host: RefObject<HTMLElement | null>; sx: (x: number) => number; sy: (y: number) => number; zoom: number }) {
  const ui = usePaintUI();
  const [, force] = useState(0);
  // the host can move (panels open / close): measure each render and on resize
  useEffect(() => {
    const f = () => force((v) => v + 1);
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);
  const rect = host.current?.getBoundingClientRect();
  if (!rect) return null;
  const doc = st.doc;
  const out: ReactNode[] = [];
  if (ui.edit && ui.edit.kind === 'fills' && doc.nodes[ui.edit.node] && !ui.crop) {
    const p = doc.nodes[ui.edit.node].fills[ui.edit.index];
    if (p?.type === 'LINEAR' && p.visible) out.push(<GradientHandles key="g" st={st} id={ui.edit.node} index={ui.edit.index} paint={p} stop={ui.stop} rect={rect} sx={sx} sy={sy} zoom={zoom} />);
  }
  if (ui.crop && doc.nodes[ui.crop.node]) {
    const p = doc.nodes[ui.crop.node].fills[ui.crop.index];
    if (p?.type === 'IMAGE' && p.src) out.push(<CropMode key={`c-${ui.crop.node}`} st={st} id={ui.crop.node} index={ui.crop.index} paint={p} rect={rect} sx={sx} sy={sy} zoom={zoom} />);
  }
  if (!out.length) return null;
  // a portal's events still bubble to the canvas through React: they stop here
  return createPortal(
    <div data-paint-handles data-overlay-ui style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 80, clipPath: `inset(${rect.top}px ${window.innerWidth - rect.right}px ${window.innerHeight - rect.bottom}px ${rect.left}px)` }} onPointerDown={(e) => !isPanPress(e) && e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()} onContextMenu={(e) => e.stopPropagation()}>
      {out}
    </div>,
    document.body,
  );
}

type Common = { st: Store; id: string; index: number; paint: Paint; rect: DOMRect; sx: (x: number) => number; sy: (y: number) => number; zoom: number };

function GradientHandles({ st, id, index, paint, stop, rect, sx, sy, zoom }: Common & { stop: number }) {
  const doc = st.doc;
  const n = doc.nodes[id];
  const w = n.w;
  const h = n.h;
  const H = gradHandles(paint, w, h);
  const scr = (f: Pt) => {
    const pg = pageOf(doc, id, f.x * w, f.y * h);
    return { x: rect.left + sx(pg.x), y: rect.top + sy(pg.y) };
  };
  const toFrac = (cx: number, cy: number): Pt => {
    const px = (cx - rect.left - sx(0)) / zoom;
    const py = (cy - rect.top - sy(0)) / zoom;
    const l = toLocal(st.docRef.current, id, px, py);
    return { x: l.x / (w || 1), y: l.y / (h || 1) };
  };
  const radial = isRadialKind(paint);
  const [a, b, c] = H.map(scr);
  const ax = b.x - a.x;
  const ay = b.y - a.y;
  const len = Math.hypot(ax, ay) || 1;
  const ux = ax / len;
  const uy = ay / len;
  const angle = (Math.atan2(ay, ax) * 180) / Math.PI;
  const stops = stopsOf(paint);
  // Figma's blue readout while dragging: a stop's position in %, an end's angle in degrees
  const [label, setLabel] = useState<{ x: number; y: number; text: string } | null>(null);
  /** write handles (and the older fields that follow them) as one live step */
  const write = (hs: Pt[], extra: Partial<Paint> = {}) =>
    st.live((d) => {
      const m = d.mut(id);
      m.fills = m.fills.map((f, j) => {
        if (j !== index) return f;
        const q: Paint = { ...f, ...extra, handles: hs.map((v) => ({ x: r4(v.x), y: r4(v.y) })) };
        // keep angle / centre / radius in step, for anything that still reads them
        const sx0 = (hs[1].x - hs[0].x) * w;
        const sy0 = (hs[1].y - hs[0].y) * h;
        if (!radial) q.angle = Math.round(((Math.atan2(sx0, -sy0) * 180) / Math.PI + 360) % 360 * 10) / 10;
        else {
          q.center = { x: r4(hs[0].x), y: r4(hs[0].y) };
          q.radius = { x: r4(Math.hypot((hs[2].x - hs[0].x) * w, (hs[2].y - hs[0].y) * h) / (w || 1)), y: r4(Math.hypot(sx0, sy0) / (h || 1)) };
          if (paint.gradient === 'ANGULAR') q.angle = Math.round((Math.atan2(sy0, sx0) * 180) / Math.PI * 10) / 10;
        }
        return q;
      });
    });
  const begin = (e: React.PointerEvent, move: (f: Pt, ev: PointerEvent) => void, click?: () => void) => {
    // middle button / space held: the press pans the canvas (it bubbles on to it), as over any layer in Figma
    if (isPanPress(e) || e.button !== 0) return false;
    e.preventDefault();
    e.stopPropagation();
    st.begin();
    let moved = false;
    const x0 = e.clientX;
    const y0 = e.clientY;
    const mv = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 3) return;
      moved = true;
      move(toFrac(ev.clientX, ev.clientY), ev);
    };
    const up = () => {
      window.removeEventListener('pointermove', mv);
      window.removeEventListener('pointerup', up);
      st.end(true);
      setLabel(null);
      if (!moved) click?.();
    };
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerup', up);
    return true;
  };
  /** Figma's angle readout for a vector in layer pixels: 0° straight down, negative turning towards the right. */
  const degOf = (dx: number, dy: number) => {
    let d = (Math.atan2(dx, -dy) * 180) / Math.PI - 180;
    while (d <= -180) d += 360;
    while (d > 180) d -= 360;
    return `${Math.round(d) === 0 ? 0 : Math.round(d)}°`;
  };
  const scrPx = (q: Pt) => scr({ x: q.x / (w || 1), y: q.y / (h || 1) });
  // px helpers in layer space
  const P = (f: Pt) => ({ x: f.x * w, y: f.y * h });
  const F = (p: Pt) => ({ x: p.x / (w || 1), y: p.y / (h || 1) });
  const dragEnd = (which: 0 | 1 | 2) => (e: React.PointerEvent) =>
    begin(e, (f, ev) => {
      const [h0, h1, h2] = H.map(P);
      let q = P(f);
      if (ev.shiftKey && which !== 2) {
        // Shift: the axis snaps to 45° steps
        const o = which === 0 ? h1 : h0;
        const d = Math.hypot(q.x - o.x, q.y - o.y);
        const t = Math.round(Math.atan2(q.y - o.y, q.x - o.x) / (Math.PI / 4)) * (Math.PI / 4);
        q = { x: o.x + d * Math.cos(t), y: o.y + d * Math.sin(t) };
      }
      if (!radial) {
        // linear: the width handle stays square to the axis
        const s = which === 0 ? q : h0;
        const e2 = which === 1 ? q : h1;
        const L = Math.hypot(e2.x - s.x, e2.y - s.y) || 1;
        const k = { x: s.x - ((e2.y - s.y) / L) * (L / 2), y: s.y + ((e2.x - s.x) / L) * (L / 2) };
        write([F(s), F(e2), F(k)]);
        const at = scrPx(which === 0 ? s : e2);
        setLabel({ x: at.x + 16, y: at.y + 12, text: degOf(e2.x - s.x, e2.y - s.y) });
        return;
      }
      if (which === 0) {
        // the centre carries both radii with it
        const dx = q.x - h0.x;
        const dy = q.y - h0.y;
        write([F(q), F({ x: h1.x + dx, y: h1.y + dy }), F({ x: h2.x + dx, y: h2.y + dy })]);
      } else if (which === 1) {
        // the first radius turns the gradient; the second keeps its length, square to it
        const L2 = Math.hypot(h2.x - h0.x, h2.y - h0.y);
        const L1 = Math.hypot(q.x - h0.x, q.y - h0.y) || 1;
        const u = { x: (q.x - h0.x) / L1, y: (q.y - h0.y) / L1 };
        write([F(h0), F(q), F({ x: h0.x - u.y * L2, y: h0.y + u.x * L2 })]);
        const at = scrPx(q);
        setLabel({ x: at.x + 16, y: at.y + 12, text: degOf(q.x - h0.x, q.y - h0.y) });
      } else {
        // the second radius only changes its length
        const L1 = Math.hypot(h1.x - h0.x, h1.y - h0.y) || 1;
        const v = { x: -(h1.y - h0.y) / L1, y: (h1.x - h0.x) / L1 };
        const L2 = Math.max(1, (q.x - h0.x) * v.x + (q.y - h0.y) * v.y);
        write([F(h0), F(h1), F({ x: h0.x + v.x * L2, y: h0.y + v.y * L2 })]);
      }
    });
  const project = (cx: number, cy: number) => Math.max(0, Math.min(1, ((cx - a.x) * ux + (cy - a.y) * uy) / len));
  const dragStop = (i: number) => (e: React.PointerEvent) => {
    if (isPanPress(e) || e.button !== 0) return;
    paintUI.setStop(i);
    begin(e, (_f, ev) => {
      const t = r4(project(ev.clientX, ev.clientY));
      setLabel({ x: a.x + ux * len * t + uy * 17 + 22, y: a.y + uy * len * t - ux * 17 - 34, text: `${Math.round(t * 100)}%` });
      st.live((d) => {
        const m = d.mut(id);
        m.fills = m.fills.map((f, j) => (j === index ? { ...f, stops: stopsOf(f).map((s, k) => (k === i ? { ...s, pos: t } : s)) } : f));
      });
    });
  };
  const addOnAxis = (e: React.PointerEvent) => {
    if (isPanPress(e) || e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const t = r4(project(e.clientX, e.clientY));
    const sorted = [...stops].sort((x, y) => x.pos - y.pos);
    const lo = [...sorted].reverse().find((s) => s.pos <= t) ?? sorted[0];
    const hi = sorted.find((s) => s.pos >= t) ?? sorted[sorted.length - 1];
    const k = hi.pos === lo.pos ? 0 : (t - lo.pos) / (hi.pos - lo.pos);
    const mix = (u: string, v: string) => {
      const A = parseInt(u.slice(1), 16);
      const B = parseInt(v.slice(1), 16);
      return '#' + [16, 8, 0].map((sh) => Math.round(((A >> sh) & 255) + ((((B >> sh) & 255) - ((A >> sh) & 255)) * k)).toString(16).padStart(2, '0')).join('').toUpperCase();
    };
    const next = [...stops, { pos: t, color: mix(lo.color, hi.color), opacity: Math.round((lo.opacity + (hi.opacity - lo.opacity) * k) * 100) / 100 }];
    st.edit((d) => {
      const m = d.mut(id);
      m.fills = m.fills.map((f, j) => (j === index ? { ...f, stops: next } : f));
    });
    paintUI.setStop(next.length - 1);
  };
  const dot = (p: Pt, which: 0 | 1 | 2, title: string) => (
    <div
      key={`h${which}`}
      data-gradient-canvas-handle={which}
      title={title}
      className="pointer-events-auto fixed z-[84] size-[10px] -translate-x-1/2 -translate-y-1/2 cursor-move rounded-full border border-[#8c8c8c] bg-white shadow-[0_0_0_1px_rgba(255,255,255,.6),0_1px_3px_rgba(0,0,0,.35)]"
      style={{ left: p.x, top: p.y }}
      onPointerDown={dragEnd(which)}
    />
  );
  return (
    <div data-gradient-overlay data-overlay-ui className="pointer-events-none fixed inset-0 z-[83]">
      <svg className="pointer-events-none fixed inset-0" width={window.innerWidth} height={window.innerHeight}>
        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="rgba(0,0,0,.35)" strokeWidth={3} />
        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#fff" strokeWidth={1} />
        {radial && <line x1={a.x} y1={a.y} x2={c.x} y2={c.y} stroke="#fff" strokeWidth={1} strokeDasharray="3 3" />}
        <line data-gradient-axis x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="transparent" strokeWidth={9} style={{ pointerEvents: 'stroke', cursor: 'copy' }} onPointerDown={addOnAxis} />
      </svg>
      {dot(a, 0, radial ? 'Centre' : 'Start')}
      {dot(b, 1, radial ? 'Radius' : 'End')}
      {radial && dot(c, 2, 'Width')}
      {stops.map((s, i) => {
        // each stop's square sits beside the axis at its position, turned with it (Figma's stop handles)
        const px = a.x + ux * len * s.pos + uy * 17;
        const py = a.y + uy * len * s.pos - ux * 17;
        return (
          <div
            key={i}
            data-gradient-canvas-stop={i}
            aria-selected={i === stop}
            className="pointer-events-auto fixed z-[85] size-[22px] cursor-grab rounded-[3px] shadow-[0_1px_4px_rgba(0,0,0,.35)]"
            style={{ left: px - 11, top: py - 11, transform: `rotate(${angle - 90}deg)`, border: `2px solid ${i === stop ? BLUE : '#fff'}`, background: `repeating-conic-gradient(#d0d0d0 0% 25%, #fff 0% 50%) 50% / 6px 6px` }}
            onPointerDown={dragStop(i)}
          >
            <span className="absolute inset-0" style={{ background: s.color, opacity: s.opacity }} />
          </div>
        );
      })}
      {label && (
        <div data-gradient-drag-label className="pointer-events-none fixed z-[86] whitespace-nowrap rounded-[4px] px-[6px] py-[3px] text-[11px] font-medium leading-[14px] text-white tabular-nums" style={{ left: label.x, top: label.y, background: BLUE }}>
          {label.text}
        </div>
      )}
    </div>
  );
}

/** Figma's crop aspect-ratio menu: freeform, the image's own ratio, then the common ratios. */
const CROP_RATIOS: { id: string; label: string; r?: number }[] = [
  { id: 'free', label: 'Freeform' },
  { id: 'original', label: 'Original' },
  { id: '1:1', label: '1:1', r: 1 },
  { id: '4:5', label: '4:5', r: 4 / 5 },
  { id: '5:4', label: '5:4', r: 5 / 4 },
  { id: '2:3', label: '2:3', r: 2 / 3 },
  { id: '3:2', label: '3:2', r: 3 / 2 },
  { id: '3:4', label: '3:4', r: 3 / 4 },
  { id: '4:3', label: '4:3', r: 4 / 3 },
  { id: '9:16', label: '9:16', r: 9 / 16 },
  { id: '16:9', label: '16:9', r: 16 / 9 },
];

function CropMode({ st, id, index, paint, rect, sx, sy, zoom }: Common) {
  const doc = st.doc;
  const n = doc.nodes[id];
  const entry = useRef<Paint>(paint);
  const [size, setSize] = useState<{ w: number; h: number } | null>(paint.imageSize ?? null);
  const [ratioOpen, setRatioOpen] = useState(false);
  const [ratioPick, setRatioPick] = useState('free');
  useEffect(() => {
    if (!size) void imageSizeOf(paint).then(setSize);
  }, [size, paint]);
  const done = () => paintUI.setCrop(null);
  const cancel = () => {
    const was = entry.current;
    st.edit((d) => {
      const m = d.mut(id);
      m.fills = m.fills.map((f, j) => (j === index ? was : f));
    });
    paintUI.setCrop(null);
  };
  const live = useRef({ done, cancel });
  live.current = { done, cancel };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        // Escape and Enter leave crop mode keeping the crop (Figma); Cancel puts it back
        const t = e.target as HTMLElement | null;
        if (t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        live.current.done();
      }
    };
    // a click on the canvas outside the image ends crop mode
    const down = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('[data-crop-ui]') || t.closest('[data-paint-popover]') || t.closest('aside')) return;
      live.current.done();
    };
    window.addEventListener('keydown', k, true);
    window.addEventListener('pointerdown', down, true);
    return () => {
      window.removeEventListener('keydown', k, true);
      window.removeEventListener('pointerdown', down, true);
    };
  }, []);
  // leave crop mode when the layer is deselected or the paint stops being a cropped image
  useEffect(() => {
    if (!st.selection.includes(id)) paintUI.setCrop(null);
  }, [st.selection, id]);
  if (!size) return null;
  const crop = paint.fit === 'CROP' && paint.crop ? paint.crop : cropFromFill(paint, n.w, n.h, size.w, size.h);
  const tl = pageOf(doc, id, crop.x * n.w, crop.y * n.h);
  const box = { left: rect.left + sx(tl.x), top: rect.top + sy(tl.y), width: crop.w * n.w * zoom, height: crop.h * n.h * zoom };
  const lay = pageOf(doc, id, 0, 0);
  const layer = { left: rect.left + sx(lay.x), top: rect.top + sy(lay.y), width: n.w * zoom, height: n.h * zoom };
  const set = (c: { x: number; y: number; w: number; h: number }) =>
    st.live((d) => {
      const m = d.mut(id);
      m.fills = m.fills.map((f, j) => (j === index ? { ...f, fit: 'CROP', crop: { x: r4(c.x), y: r4(c.y), w: r4(c.w), h: r4(c.h) } } : f));
    });
  const drag = (e: React.PointerEvent, fn: (dx: number, dy: number) => void) => {
    e.preventDefault();
    e.stopPropagation();
    st.begin();
    const x0 = e.clientX;
    const y0 = e.clientY;
    const mv = (ev: PointerEvent) => fn((ev.clientX - x0) / zoom, (ev.clientY - y0) / zoom);
    const up = () => {
      window.removeEventListener('pointermove', mv);
      window.removeEventListener('pointerup', up);
      st.end(true);
    };
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerup', up);
  };
  const pan = (e: React.PointerEvent) => drag(e, (dx, dy) => set({ ...crop, x: crop.x + dx / n.w, y: crop.y + dy / n.h }));
  // a corner scales the image about the opposite corner, keeping its proportions
  const corner = (cx: 0 | 1, cy: 0 | 1) => (e: React.PointerEvent) =>
    drag(e, (dx, dy) => {
      const W0 = crop.w * n.w;
      const H0 = crop.h * n.h;
      const k = Math.max(0.05, Math.max((W0 + (cx ? dx : -dx)) / W0, (H0 + (cy ? dy : -dy)) / H0));
      const W1 = W0 * k;
      const H1 = H0 * k;
      const x = cx ? crop.x * n.w : crop.x * n.w + W0 - W1;
      const y = cy ? crop.y * n.h : crop.y * n.h + H0 - H1;
      set({ x: x / n.w, y: y / n.h, w: W1 / n.w, h: H1 / n.h });
    });
  const rot = (((paint.rotation ?? 0) % 360) + 360) % 360;
  const side = rot === 90 || rot === 270;
  // the toolbar's zoom: the image's size against the smallest size that still covers the layer (1 = covers it)
  const imgAR = (crop.w * n.w) / (crop.h * n.h);
  const coverW = Math.max(n.w, n.h * imgAR) / n.w;
  const zoomOf = crop.w / coverW;
  const setZoom = (z: number) => {
    const w = coverW * z;
    const h = (w * n.w) / imgAR / n.h;
    // about the layer's centre, then kept covering the layer
    let x = 0.5 - (0.5 - crop.x) * (w / crop.w);
    let y = 0.5 - (0.5 - crop.y) * (h / crop.h);
    x = Math.min(0, Math.max(1 - w, x));
    y = Math.min(0, Math.max(1 - h, y));
    set({ x, y, w, h });
  };
  // the aspect-ratio menu: the layer takes that ratio inside its current box (centred); the image stays where it is
  const setRatio = (id2: string) => {
    setRatioPick(id2);
    const opt = CROP_RATIOS.find((o) => o.id === id2);
    if (!opt || id2 === 'free') return;
    const r = id2 === 'original' ? (side ? size.h / size.w : size.w / size.h) : opt.r!;
    const w = r >= n.w / n.h ? n.w : n.h * r;
    const h = r >= n.w / n.h ? n.w / r : n.h;
    const dx = (n.w - w) / 2;
    const dy = (n.h - h) / 2;
    st.edit((d) => {
      const m = d.mut(id);
      m.x = Math.round((m.x + dx) * 100) / 100;
      m.y = Math.round((m.y + dy) * 100) / 100;
      m.w = Math.round(w * 100) / 100;
      m.h = Math.round(h * 100) / 100;
      m.fills = m.fills.map((f, j) => (j === index ? { ...f, fit: 'CROP', crop: { x: r4((crop.x * n.w - dx) / w), y: r4((crop.y * n.h - dy) / h), w: r4((crop.w * n.w) / w), h: r4((crop.h * n.h) / h) } } : f));
    });
  };
  return (
    <div data-crop-ui data-overlay-ui className="pointer-events-none fixed inset-0 z-[83]">
      {/* the part of the image outside the layer, dimmed */}
      <div data-crop-image className="pointer-events-auto fixed cursor-move" style={{ ...box }} onPointerDown={pan}>
        <div className="absolute" style={{ left: '50%', top: '50%', width: side ? box.height : box.width, height: side ? box.width : box.height, transform: `translate(-50%, -50%) rotate(${rot}deg)`, backgroundImage: `url("${paint.src}")`, backgroundSize: '100% 100%', opacity: 0.35 }} />
        <div className="absolute inset-0" style={{ boxShadow: `inset 0 0 0 1px ${BLUE}` }} />
      </div>
      {/* the layer's own box on top, so the visible part reads at full strength */}
      <div className="pointer-events-none fixed" style={{ ...layer, boxShadow: `0 0 0 1px ${BLUE}` }} />
      {([0, 1] as const).flatMap((cy) =>
        ([0, 1] as const).map((cx) => (
          <div key={`${cx}${cy}`} data-crop-corner={`${cx}${cy}`} className="pointer-events-auto fixed size-[8px] -translate-x-1/2 -translate-y-1/2 border border-[#0D99FF] bg-white" style={{ left: box.left + cx * box.width, top: box.top + cy * box.height, cursor: cx === cy ? 'nwse-resize' : 'nesw-resize' }} onPointerDown={corner(cx, cy)} />
        )),
      )}
      {/* Figma's image toolbar while cropping */}
      <div data-crop-toolbar className="pointer-events-auto fixed flex h-10 -translate-x-1/2 items-center gap-1 rounded-[13px] bg-white px-2 text-[11.5px] text-[#1e1e1e] shadow-[0_2px_10px_rgba(0,0,0,0.2)] ring-1 ring-black/10" style={{ left: rect.left + rect.width / 2, top: rect.bottom - 110 }}>
        <span className="px-2 font-medium">Crop</span>
        <span className="mx-1 h-5 w-px bg-[#e6e6e6]" />
        {/* Figma: a zoom slider for the image, then the aspect-ratio menu */}
        <input
          type="range"
          data-crop-zoom
          aria-label="Zoom image"
          min={1}
          max={5}
          step={0.01}
          value={Math.max(1, Math.min(5, zoomOf))}
          className="mx-1 h-1 w-[110px] cursor-pointer accent-[#0d99ff]"
          onPointerDown={() => st.begin()}
          onPointerUp={() => st.end(true)}
          onChange={(e) => setZoom(Number(e.target.value))}
          onKeyDown={() => st.begin()}
          onKeyUp={() => st.end(true)}
        />
        <div className="relative">
          <button type="button" data-crop-ratio aria-label="Aspect ratio" title="Aspect ratio" aria-expanded={ratioOpen} className={`flex h-7 items-center gap-0.5 rounded-[6px] px-1.5 ${ratioOpen ? 'bg-[#e5f4ff]' : 'hover:bg-[#f0f0f0]'}`} onClick={() => setRatioOpen(!ratioOpen)}>
            <CropIcon size={14} />
            <ChevronDown size={11} />
          </button>
          {ratioOpen && (
            <div data-crop-ratio-menu role="menu" className="absolute bottom-[calc(100%+8px)] left-1/2 w-[168px] -translate-x-1/2 rounded-[13px] bg-[#1e1e1e] py-2 text-[11.5px] text-white shadow-[0_5px_17px_rgba(0,0,0,0.3)]">
              {CROP_RATIOS.map((o, i) => (
                <div key={o.id}>
                  {(i === 2) && <div className="my-1.5 h-px bg-white/10" />}
                  <button type="button" role="menuitemradio" aria-checked={ratioPick === o.id} className="mx-2 flex h-6 w-[calc(100%-16px)] items-center gap-2 rounded-[5px] px-1.5 text-left hover:bg-[#0d99ff]" onClick={() => (setRatioOpen(false), setRatio(o.id))}>
                    <span className="grid w-3 place-items-center">{ratioPick === o.id && <Check size={11} />}</span>
                    {o.label}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        <span className="mx-1 h-5 w-px bg-[#e6e6e6]" />
        <button type="button" data-crop-cancel className="h-7 rounded-[6px] px-2.5 hover:bg-[#f0f0f0]" onClick={cancel}>
          Cancel
        </button>
        <button type="button" data-crop-done className="h-7 rounded-[6px] bg-[#0d99ff] px-2.5 text-white hover:bg-[#0b85e0]" onClick={done}>
          Done
        </button>
      </div>
    </div>
  );
}
