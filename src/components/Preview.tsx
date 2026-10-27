import { forwardRef, useCallback, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { RENDERERS } from '../renderers';
import type { Variation } from '../types';
import { SpacingOverlay } from './SpacingOverlay';
import { ContextScene } from './ContextScene';

export interface PreviewHandle {
  /** The element passed to the SVG serialiser, plus the scale it is displayed at. */
  target: () => { el: HTMLElement; scale: number } | null;
}

const PAD = 24;
/** Extra room at the top for controls the card overlays on the preview. */
const TOP = 40;

/**
 * Renders a variation at a fixed height, scaled down to fit both dimensions so switching
 * variations never changes the size of the surrounding card. `context` wraps it in a sample screen.
 */
export const Preview = forwardRef<PreviewHandle, { variation: Variation; eye: boolean; grid: number; height?: number | string; context?: boolean; maxScale?: number; crop?: boolean; bare?: boolean }>(
  function Preview({ variation, eye, grid, height = 300, context = false, maxScale = 1, crop = false, bare = false }, ref) {
    const outer = useRef<HTMLDivElement>(null);
    const frame = useRef<HTMLDivElement>(null);
    const [size, setSize] = useState({ scale: 1, w: 0, h: 0, x: 0, y: 0 });
    const [frameEl, setFrameEl] = useState<HTMLDivElement | null>(null);
    const [specs, setSpecs] = useState<string[]>([]);
    const frameRef = useCallback((el: HTMLDivElement | null) => {
      frame.current = el;
      setFrameEl(el);
    }, []);

    useImperativeHandle(ref, () => ({
      target: () => {
        const el = frame.current?.querySelector<HTMLElement>('[data-m-root]');
        return el ? { el, scale: size.scale } : null;
      },
    }));

    // `bare` (thumbnails): no space reserved for overlaid controls, just a small margin
    const pad = bare ? 12 : PAD, top = bare ? 12 : TOP;

    useLayoutEffect(() => {
      const o = outer.current, f = frame.current;
      if (!o || !f) return;
      const fit = () => {
        // scroll* includes absolutely positioned children such as an open dropdown menu.
        const w = Math.max(f.offsetWidth, f.scrollWidth), h = Math.max(f.offsetHeight, f.scrollHeight);
        if (!w || !h) return;
        // thumbnails fit width only and crop the bottom, so tall components stay legible
        if (bare) return setSize({ scale: Math.min(maxScale, (o.clientWidth - pad * 2) / w), w, h, x: 0, y: 0 });
        if (!crop) return setSize({ scale: Math.min(maxScale, (o.clientWidth - pad * 2) / w, (o.clientHeight - pad - top) / h), w, h, x: 0, y: 0 });
        // Crop mode (cards): zoom to the component with a margin of its screen around it so text stays
        // readable. Phones keep their full width; browser scenes crop horizontally too.
        const root = f.querySelector<HTMLElement>('[data-m-root]');
        const fr = f.getBoundingClientRect();
        const cur = fr.width / w || 1; // scale currently applied, to convert back to unscaled px
        const rr = root?.getBoundingClientRect();
        const box = rr
          ? { l: (rr.left - fr.left) / cur, t: (rr.top - fr.top) / cur, r: (rr.right - fr.left) / cur, b: (rr.bottom - fr.top) / cur }
          : { l: 0, t: 0, r: w, b: h };
        const phone = w <= 400;
        const M = 56;
        let left = phone ? 0 : Math.max(0, box.l - M);
        const right = phone ? w : Math.min(w, box.r + M);
        // never cut through an app sidebar: start at its edge instead of showing a sliver of it
        const side = f.querySelector<HTMLElement>('[data-ctx-side]')?.getBoundingClientRect();
        if (side && !phone) {
          const sr = (side.right - fr.left) / cur;
          if (left < sr && box.l >= sr) left = sr + 1;
        }
        const availW = o.clientWidth - PAD * 2, viewH = o.clientHeight - TOP;
        // when cropping horizontally, butt the crop to the card edge rather than leaving padding
        const scale = Math.min(phone ? 0.75 : 0.9, availW / (right - left));
        const sw = w * scale;
        const x = sw <= o.clientWidth ? (o.clientWidth - sw) / 2 : left === 0 ? Math.max(o.clientWidth - sw, PAD) : Math.min(0, Math.max(o.clientWidth - sw, -left * scale));
        // vertical: show from just above the component (or the top of the screen if it fits)
        let y = 0;
        if (box.b * scale > viewH - 12) y = Math.min(box.t * scale - 28, box.b * scale - viewH + 28);
        y = Math.max(0, Math.min(y, h * scale - viewH));
        setSize({ scale, w, h, x, y });
      };
      fit();
      const ro = new ResizeObserver(fit);
      ro.observe(o);
      ro.observe(f);
      return () => ro.disconnect();
    }, [variation, context, maxScale, crop, bare, pad, top]);

    const Cmp = RENDERERS[variation.render];
    const body = Cmp ? <Cmp spec={variation.spec} platform={variation.platform} /> : <div className="text-sm text-muted">Unknown renderer “{variation.render}”</div>;
    return (
      <div ref={outer} className={`relative flex overflow-hidden ${crop ? 'items-start justify-start' : bare && size.h * size.scale > (typeof height === 'number' ? height : 0) - pad * 2 ? 'items-start justify-center' : 'items-center justify-center'}`} style={{ height, paddingTop: crop ? TOP : top - pad, clipPath: crop ? `inset(${TOP}px 0 0 0 round 8px)` : undefined }}>
        <div key={`${variation.id}-${context}`} className="fade-in" style={{ width: size.w * size.scale || undefined, height: size.h * size.scale || undefined, transform: crop ? `translate(${size.x}px, ${-size.y}px)` : undefined, flexShrink: 0 }}>
          <div ref={frameRef} className="relative inline-block w-max" style={{ transform: `scale(${size.scale})`, transformOrigin: 'top left' }}>
            {context ? (
              <ContextScene variation={variation}>
                {body}
              </ContextScene>
            ) : (
              body
            )}
            {eye && <SpacingOverlay frame={frameEl} scale={size.scale} grid={grid} version={variation} onSpecs={setSpecs} />}
          </div>
        </div>
        {/* soft fade where a cropped scene runs past the card edge */}
        {(crop || bare) && <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#f2f1ed] to-transparent" />}
        {eye && specs.length > 1 && (
          <div className="absolute inset-x-3 bottom-2 flex flex-wrap justify-center gap-1">
            {specs.slice(1).map((s, i) => (
              <span key={i} className="rounded border border-[#f5c2da] bg-white px-1.5 py-0.5 font-mono text-[10.5px] text-[#be185d]">
                {s}
              </span>
            ))}
          </div>
        )}
      </div>
    );
  },
);
