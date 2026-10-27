import { useLayoutEffect, useState } from 'react';

interface Box { x: number; y: number; w: number; h: number }
interface Mark { kind: 'pad' | 'gap'; box: Box; label: string; vertical: boolean }
interface Outline { box: Box; name: string; radius: number }

const PAD = 'rgba(236, 72, 153, 0.22)';
const PAD_INK = '#be185d';
const GAP = 'rgba(59, 91, 219, 0.22)';
const GAP_INK = '#3b5bdb';

function measure(root: HTMLElement, frame: HTMLElement, scale: number) {
  const f = frame.getBoundingClientRect();
  const local = (r: DOMRect): Box => ({ x: (r.left - f.left) / scale, y: (r.top - f.top) / scale, w: r.width / scale, h: r.height / scale });
  const marks: Mark[] = [];
  const outlines: Outline[] = [];
  const els = [root, ...Array.from(root.querySelectorAll<HTMLElement>('[data-m]'))];

  for (const el of els) {
    const cs = getComputedStyle(el);
    const b = local(el.getBoundingClientRect());
    const bw = { t: parseFloat(cs.borderTopWidth), r: parseFloat(cs.borderRightWidth), b: parseFloat(cs.borderBottomWidth), l: parseFloat(cs.borderLeftWidth) };
    const p = { t: parseFloat(cs.paddingTop), r: parseFloat(cs.paddingRight), b: parseFloat(cs.paddingBottom), l: parseFloat(cs.paddingLeft) };
    outlines.push({ box: b, name: el === root ? 'root' : el.dataset.m!, radius: parseFloat(cs.borderTopLeftRadius) || 0 });

    const ix = b.x + bw.l, iy = b.y + bw.t, iw = b.w - bw.l - bw.r, ih = b.h - bw.t - bw.b;
    if (p.t > 0.5) marks.push({ kind: 'pad', box: { x: ix, y: iy, w: iw, h: p.t }, label: `${+p.t.toFixed(1)}`, vertical: true });
    if (p.b > 0.5) marks.push({ kind: 'pad', box: { x: ix, y: iy + ih - p.b, w: iw, h: p.b }, label: `${+p.b.toFixed(1)}`, vertical: true });
    if (p.l > 0.5) marks.push({ kind: 'pad', box: { x: ix, y: iy + p.t, w: p.l, h: ih - p.t - p.b }, label: `${+p.l.toFixed(1)}`, vertical: false });
    if (p.r > 0.5) marks.push({ kind: 'pad', box: { x: ix + iw - p.r, y: iy + p.t, w: p.r, h: ih - p.t - p.b }, label: `${+p.r.toFixed(1)}`, vertical: false });

    // Gaps between consecutive in-flow children.
    const kids = Array.from(el.children)
      .filter((k) => {
        const kcs = getComputedStyle(k);
        return kcs.position !== 'absolute' && kcs.display !== 'none';
      })
      .map((k) => local(k.getBoundingClientRect()))
      .filter((k) => k.w > 0 && k.h > 0);
    for (let i = 1; i < kids.length; i++) {
      const a = kids[i - 1], c = kids[i];
      const dx = c.x - (a.x + a.w);
      const dy = c.y - (a.y + a.h);
      if (dx > 0.5 && Math.abs(c.y - a.y) < Math.max(a.h, c.h)) {
        const top = Math.max(a.y, c.y), bottom = Math.min(a.y + a.h, c.y + c.h);
        marks.push({ kind: 'gap', box: { x: a.x + a.w, y: top, w: dx, h: Math.max(bottom - top, 8) }, label: `${+dx.toFixed(1)}`, vertical: false });
      } else if (dy > 0.5) {
        const left = Math.max(a.x, c.x), right = Math.min(a.x + a.w, c.x + c.w);
        marks.push({ kind: 'gap', box: { x: left, y: a.y + a.h, w: Math.max(right - left, 8), h: dy }, label: `${+dy.toFixed(1)}`, vertical: true });
      }
    }
  }
  return { marks, outlines, rootBox: local(root.getBoundingClientRect()) };
}

/**
 * Figma-style redlines over a rendered preview. `frame` is the positioned container the overlay
 * is drawn into; `scale` is any CSS transform applied to that container so labels show real px.
 */
export function SpacingOverlay({
  frame,
  scale,
  grid,
  version,
  onSpecs,
}: {
  frame: HTMLElement | null;
  scale: number;
  grid: number;
  version: unknown;
  onSpecs?: (specs: string[]) => void;
}) {
  const [data, setData] = useState<ReturnType<typeof measure> | null>(null);

  useLayoutEffect(() => {
    if (!frame) return;
    const root = frame.querySelector<HTMLElement>('[data-m-root]');
    if (!root) return;
    const run = () => {
      const d = measure(root, frame, scale);
      setData(d);
      onSpecs?.(
        d.outlines.map((o) => `${o.name} ${Math.round(o.box.w)}×${Math.round(o.box.h)}${o.radius > 0 ? ` · r${+o.radius.toFixed(1)}` : ''}`),
      );
    };
    run();
    const ro = new ResizeObserver(run);
    ro.observe(root);
    return () => ro.disconnect();
  }, [frame, scale, version]);

  if (!data) return null;
  const fs = 10 / scale;
  const { rootBox: rb } = data;

  return (
    <div className="pointer-events-none absolute inset-0" style={{ zIndex: 20 }}>
      {grid > 0 && (
        <div
          className="absolute"
          style={{
            left: rb.x,
            top: rb.y,
            width: rb.w,
            height: rb.h,
            backgroundImage: `linear-gradient(to right, rgba(239,68,68,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(239,68,68,0.18) 1px, transparent 1px)`,
            backgroundSize: `${grid}px ${grid}px`,
          }}
        />
      )}
      {data.marks.map((m, i) => (
        <div
          key={i}
          className="absolute grid place-items-center"
          style={{
            left: m.box.x,
            top: m.box.y,
            width: m.box.w,
            height: m.box.h,
            background: m.kind === 'pad' ? PAD : GAP,
          }}
        >
          <span
            className="rounded-sm px-[3px] font-mono font-semibold leading-none text-white"
            style={{ fontSize: fs, padding: `${2 / scale}px ${3 / scale}px`, background: m.kind === 'pad' ? PAD_INK : GAP_INK }}
          >
            {m.label}
          </span>
        </div>
      ))}
      {data.outlines.map((o, i) => (
        <div
          key={i}
          className="absolute"
          style={{ left: o.box.x, top: o.box.y, width: o.box.w, height: o.box.h, outline: `${1 / scale}px dashed rgba(190,24,93,0.55)`, borderRadius: o.radius }}
        >
          {i === 0 && (
            <span className="absolute whitespace-nowrap font-mono leading-none text-[#be185d]" style={{ fontSize: fs, top: -(fs + 4 / scale), left: 0 }}>
              {Math.round(o.box.w)}×{Math.round(o.box.h)}
              {o.radius > 0 ? ` · r${+o.radius.toFixed(1)}` : ''}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

export function OverlayLegend() {
  return (
    <div className="flex items-center gap-3 text-[11px] text-muted">
      <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm" style={{ background: PAD_INK }} />Padding</span>
      <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm" style={{ background: GAP_INK }} />Gap</span>
      <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm border border-dashed border-[#be185d]" />Size · radius</span>
    </div>
  );
}
