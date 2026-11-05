// Figma's colour popover, as close to it as the Board can be, so muscle memory carries over:
// Custom / Libraries tabs; the paint type row (Solid, Gradient, Image); for a gradient the kind menu, the
// gradient bar with draggable stops, flip and rotate; the colour area, hue and opacity sliders, eyedropper;
// the colour model (Hex, RGB, HSL, HSB) with its fields; and the colours used on this page.
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowDown, ArrowLeftRight, ArrowRight, Ban, Check, CircleCheck, Contrast, Droplet, Film, Grid2x2, Image as ImageIcon, Minus, Pause, Pipette, Play, Plus, RotateCw, SlidersHorizontal, Square, Target, Unlink, Volume2, VolumeX, X } from 'lucide-react';
import { clock } from './video';
import type { BoardDoc, Paint } from './types';
import { NodeCopy } from './render';
import { isPanPress, paintUI, usePaintUI, type PaintEdit } from './paintui';
import { ADJUSTMENTS, adjustFilter, cropFromFill, hasAdjust, type AdjustKey } from './paintgeo';

/* ---------- colour maths ---------- */
export type HSV = { h: number; s: number; v: number };
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.padEnd(6, '0').slice(0, 6);
  return [parseInt(full.slice(0, 2), 16) || 0, parseInt(full.slice(2, 4), 16) || 0, parseInt(full.slice(4, 6), 16) || 0];
}
export const rgbToHex = (r: number, g: number, b: number) => '#' + [r, g, b].map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('').toUpperCase();
export function rgbToHsv(r: number, g: number, b: number): HSV {
  const R = r / 255, G = g / 255, B = b / 255;
  const max = Math.max(R, G, B), min = Math.min(R, G, B), d = max - min;
  let h = 0;
  if (d) h = max === R ? ((G - B) / d) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
  return { h: ((h * 60) + 360) % 360, s: max ? d / max : 0, v: max };
}
export function hsvToRgb({ h, s, v }: HSV): [number, number, number] {
  const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}
function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const R = r / 255, G = g / 255, B = b / 255;
  const max = Math.max(R, G, B), min = Math.min(R, G, B), l = (max + min) / 2, d = max - min;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  return [Math.round(rgbToHsv(r, g, b).h), Math.round(s * 100), Math.round(l * 100)];
}
function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const S = s / 100, L = l / 100, c = (1 - Math.abs(2 * L - 1)) * S, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = L - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}
const rgba = (hex: string, a: number) => { const [r, g, b] = hexToRgb(hex); return `rgba(${r},${g},${b},${a})`; };
const CHECKER = 'repeating-conic-gradient(#d0d0d0 0% 25%, #ffffff 0% 50%) 50% / 8px 8px';

/* ---------- small pieces ---------- */
function useDrag(onMove: (x: number, y: number, box: DOMRect) => void, onEnd?: () => void) {
  return (e: React.PointerEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const el = e.currentTarget;
    const box = el.getBoundingClientRect();
    const move = (ev: PointerEvent) => onMove(clamp((ev.clientX - box.left) / box.width), clamp((ev.clientY - box.top) / box.height), box);
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      onEnd?.();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    move(e.nativeEvent);
  };
}

/** Saturation × brightness for the current hue, with a round handle (Figma's colour area). */
function ColorArea({ hsv, onChange, onEnd, overlay }: { hsv: HSV; onChange: (v: HSV) => void; onEnd: () => void; overlay?: ReactNode }) {
  const down = useDrag((x, y) => onChange({ h: hsv.h, s: x, v: 1 - y }), onEnd);
  const [r, g, b] = hsvToRgb(hsv);
  return (
    <div data-color-area className="relative h-[208px] cursor-crosshair rounded-[6px]" style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv.h} 100% 50%))` }} onPointerDown={down}>
      {overlay}
      <div className="pointer-events-none absolute size-[14px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgba(0,0,0,.25),0_1px_3px_rgba(0,0,0,.4)]" style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: `rgb(${r},${g},${b})` }} />
    </div>
  );
}

function Slider({ value, background, onChange, onEnd, color, label }: { value: number; background: string; onChange: (v: number) => void; onEnd: () => void; color: string; label: string }) {
  const down = useDrag((x) => onChange(x), onEnd);
  return (
    <div data-slider={label} aria-label={label} className="relative h-3 cursor-pointer rounded-full" style={{ background }} onPointerDown={down}>
      <div className="pointer-events-none absolute top-1/2 size-[14px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgba(0,0,0,.25),0_1px_3px_rgba(0,0,0,.4)]" style={{ left: `${value * 100}%`, background: color }} />
    </div>
  );
}

function Field({ value, onCommit, width, suffix, label, prefix }: { value: string | number; onCommit: (v: string) => void; width?: number; suffix?: string; label?: string; prefix?: string }) {
  const [v, setV] = useState(String(value));
  const cancelled = useRef(false);
  useEffect(() => setV(String(value)), [value]);
  return (
    <label className="flex h-6 min-w-0 items-center rounded-[5px] bg-[#383838] px-1.5 text-[11px] text-white" style={{ width }}>
      {prefix && <span className="w-4 shrink-0 text-[#8c8c8c]">{prefix}</span>}
      <input
        aria-label={label}
        className="w-full min-w-0 bg-transparent outline-none"
        value={v}
        data-dirty={v !== String(value) ? '1' : undefined}
        onChange={(e) => setV(e.target.value)}
        onFocus={(e) => ((cancelled.current = false), e.currentTarget.select())}
        onBlur={() => (cancelled.current ? (cancelled.current = false) : onCommit(v))}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
          if (e.key === 'Escape') {
            // cancel the edit: back to the stored value, focus stays in the field
            cancelled.current = v !== String(value);
            setV(String(value));
            if (cancelled.current) setTimeout(() => (cancelled.current = false));
          }
        }}
      />
      {suffix && <span className="pl-0.5 text-[#8c8c8c]">{suffix}</span>}
    </label>
  );
}

type Model = 'HEX' | 'RGB' | 'HSL' | 'HSB';

/** The colour picker body: area, sliders, eyedropper, model fields. Edits one hex colour and its opacity. */
export function ColorEditor({ color, opacity, onChange, onEnd, areaOverlay }: { color: string; opacity: number; onChange: (hex: string, opacity: number) => void; onEnd: () => void; /** drawn over the colour area (the contrast checker's boundary) */ areaOverlay?: (hsv: HSV) => ReactNode }) {
  // keep the hue while the colour is grey (Figma does: dragging into white doesn't lose the hue)
  const [hsv, setHsv] = useState<HSV>(() => rgbToHsv(...hexToRgb(color)));
  const last = useRef(color);
  useEffect(() => {
    if (color.toUpperCase() !== last.current.toUpperCase()) {
      const next = rgbToHsv(...hexToRgb(color));
      setHsv((h) => (next.s === 0 || next.v === 0 ? { ...next, h: h.h } : next));
      last.current = color;
    }
  }, [color]);
  const [model, setModel] = useState<Model>(() => {
    try {
      return (localStorage.getItem('board:colorModel') as Model) || 'HEX';
    } catch {
      return 'HEX';
    }
  });
  const pickModel = (m: Model) => {
    setModel(m);
    try {
      localStorage.setItem('board:colorModel', m);
    } catch {
      /* private mode */
    }
  };
  const setFromHsv = (v: HSV) => {
    setHsv(v);
    const hex = rgbToHex(...hsvToRgb(v));
    last.current = hex;
    onChange(hex, opacity);
  };
  const setHex = (hex: string, op = opacity) => {
    const clean = hex.replace(/[^0-9a-f]/gi, '');
    if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(clean)) return;
    const full = rgbToHex(...hexToRgb(clean));
    last.current = full;
    setHsv(rgbToHsv(...hexToRgb(full)));
    onChange(full, op);
    onEnd();
  };
  const [r, g, b] = hexToRgb(color);
  const eyedrop = async () => {
    const ED = (window as unknown as { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper;
    if (!ED) return;
    try {
      const res = await new ED().open();
      setHex(res.sRGBHex);
    } catch {
      /* cancelled */
    }
  };
  const fields = (): ReactNode => {
    const pct = <Field label="Opacity" value={Math.round(opacity * 100)} suffix="%" width={52} onCommit={(v) => { const n = parseFloat(v); if (!isNaN(n)) { onChange(color, clamp(n / 100)); onEnd(); } }} />;
    if (model === 'HEX') return <><Field label="Hex" value={color.replace('#', '')} onCommit={(v) => setHex(v)} />{pct}</>;
    if (model === 'RGB') return <>{[r, g, b].map((c, i) => <Field key={i} label={'RGB'[i]} value={c} onCommit={(v) => { const n = parseFloat(v); if (isNaN(n)) return; const arr: [number, number, number] = [r, g, b]; arr[i] = clamp(n, 0, 255); setHex(rgbToHex(...arr)); }} />)}{pct}</>;
    if (model === 'HSL') {
      const hsl = rgbToHsl(r, g, b);
      return <>{hsl.map((c, i) => <Field key={i} label={'HSL'[i]} value={c} onCommit={(v) => { const n = parseFloat(v); if (isNaN(n)) return; const arr = [...hsl] as [number, number, number]; arr[i] = n; setHex(rgbToHex(...hslToRgb(clamp(arr[0], 0, 359.9), clamp(arr[1], 0, 100), clamp(arr[2], 0, 100)))); }} />)}{pct}</>;
    }
    const hb = [Math.round(hsv.h), Math.round(hsv.s * 100), Math.round(hsv.v * 100)];
    return <>{hb.map((c, i) => <Field key={i} label={'HSB'[i]} value={c} onCommit={(v) => { const n = parseFloat(v); if (isNaN(n)) return; const next = { ...hsv }; if (i === 0) next.h = clamp(n, 0, 359.9); if (i === 1) next.s = clamp(n / 100); if (i === 2) next.v = clamp(n / 100); setFromHsv(next); onEnd(); }} />)}{pct}</>;
  };
  return (
    <div data-color-editor className="flex flex-col gap-3">
      <ColorArea hsv={hsv} onChange={setFromHsv} onEnd={onEnd} overlay={areaOverlay?.(hsv)} />
      <div className="grid grid-cols-[24px_1fr] items-center gap-x-3 gap-y-2.5">
        <button type="button" title="Pick a colour from the screen" aria-label="Eyedropper" className="row-span-2 grid size-6 place-items-center rounded-[5px] text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white" onClick={eyedrop}>
          <Pipette size={15} />
        </button>
        <Slider label="Hue" value={hsv.h / 360} background="linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)" color={`hsl(${hsv.h} 100% 50%)`} onChange={(x) => setFromHsv({ ...hsv, h: Math.min(359.9, x * 360) })} onEnd={onEnd} />
        <Slider label="Opacity" value={opacity} background={`linear-gradient(to right, ${rgba(color, 0)}, ${rgba(color, 1)}), ${CHECKER}`} color={rgba(color, opacity)} onChange={(x) => onChange(color, Math.round(x * 100) / 100)} onEnd={onEnd} />
      </div>
      <div className="flex items-center gap-1.5">
        <select data-color-model aria-label="Colour model" className="h-6 shrink-0 cursor-pointer rounded-[5px] border border-transparent bg-[#383838] px-1.5 text-[11px] text-white outline-none hover:border-[#4a4a4a]" value={model} onChange={(e) => pickModel(e.target.value as Model)} onKeyDown={(e) => e.stopPropagation()}>
          <option value="HEX">Hex</option>
          <option value="RGB">RGB</option>
          <option value="HSL">HSL</option>
          <option value="HSB">HSB</option>
        </select>
        <div className="flex min-w-0 flex-1 items-center gap-1">{fields()}</div>
      </div>
    </div>
  );
}

/* ---------- the gradient bar ---------- */
type Stop = { pos: number; color: string; opacity: number; /** bound colour variable */ var?: string };
function GradientBar({ stops, selected, onSelect, onChange, onEnd }: { stops: Stop[]; selected: number; onSelect: (i: number) => void; onChange: (s: Stop[]) => void; onEnd: () => void }) {
  const bar = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<number | null>(null); // the stop being dragged: its position shows above it
  const sorted = [...stops].map((s, i) => ({ ...s, i })).sort((a, b) => a.pos - b.pos);
  const css = `linear-gradient(to right, ${sorted.map((s) => `${rgba(s.color, s.opacity)} ${s.pos * 100}%`).join(', ')}), ${CHECKER}`;
  const addAt = (x: number) => {
    // a stop added on the bar takes the colour the gradient already has there
    const a = [...sorted].reverse().find((s) => s.pos <= x) ?? sorted[0];
    const b = sorted.find((s) => s.pos >= x) ?? sorted[sorted.length - 1];
    const t = b.pos === a.pos ? 0 : (x - a.pos) / (b.pos - a.pos);
    const [ar, ag, ab] = hexToRgb(a.color);
    const [br, bg, bb] = hexToRgb(b.color);
    const next = [...stops, { pos: Math.round(x * 100) / 100, color: rgbToHex(ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t), opacity: a.opacity + (b.opacity - a.opacity) * t }];
    onChange(next);
    onSelect(next.length - 1);
    onEnd();
  };
  return (
    <div className="relative px-2 pt-1">
      <div
        ref={bar}
        data-gradient-bar
        className="h-6 cursor-copy rounded-[5px] ring-1 ring-black/20"
        style={{ background: css }}
        onPointerDown={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          addAt(clamp((e.clientX - box.left) / box.width));
        }}
        title="Click to add a stop"
      />
      {stops.map((s, i) => (
        <div
          key={i}
          data-gradient-handle={i}
          className="absolute top-0 h-8 w-[14px] -translate-x-1/2 cursor-grab active:cursor-grabbing"
          style={{ left: `calc(8px + (100% - 16px) * ${s.pos})` }}
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onSelect(i);
            setDragging(i);
            const box = bar.current!.getBoundingClientRect();
            const move = (ev: PointerEvent) => onChange(stops.map((x, j) => (j === i ? { ...x, pos: Math.round(clamp((ev.clientX - box.left) / box.width) * 100) / 100 } : x)));
            const up = () => {
              window.removeEventListener('pointermove', move);
              window.removeEventListener('pointerup', up);
              setDragging(null);
              onEnd();
            };
            window.addEventListener('pointermove', move);
            window.addEventListener('pointerup', up);
          }}
        >
          {dragging === i && (
            <div data-gradient-drag-label className="pointer-events-none absolute z-10 bottom-[calc(100%+4px)] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[4px] bg-[#0D99FF] px-[6px] py-[3px] text-[11px] font-medium leading-[14px] text-white tabular-nums">
              {Math.round(s.pos * 100)}%
            </div>
          )}
          <div className="mx-auto h-full w-[14px] rounded-[4px] border-2 shadow-[0_1px_3px_rgba(0,0,0,.4)]" style={{ borderColor: i === selected ? '#0D99FF' : '#ffffff', background: rgba(s.color, 1) }} />
        </div>
      ))}
    </div>
  );
}

/* ---------- the popover ---------- */
export type PaintKind = 'SOLID' | 'GRADIENT' | 'PATTERN' | 'IMAGE' | 'VIDEO';
const GRAD_KINDS: { id: NonNullable<Paint['gradient']>; label: string }[] = [
  { id: 'LINEAR', label: 'Linear' },
  { id: 'RADIAL', label: 'Radial' },
  { id: 'ANGULAR', label: 'Angular' },
  { id: 'DIAMOND', label: 'Diamond' },
];

function stopsOfPaint(p: Paint): Stop[] {
  return p.stops?.length ? p.stops : [{ pos: 0, color: p.color, opacity: p.opacity }, { pos: 1, color: p.to ?? '#FFFFFF', opacity: p.opacity }];
}

export interface LibraryColor {
  id: string;
  name: string;
  color: string;
  /** a colour variable's alpha (absent = opaque) */
  opacity?: number;
  kind: 'style' | 'variable';
}

/** Figma's per-paint blend menu: its 18 modes in its groups (Plus darker / lighter are Figma's linear burn / dodge). */
export const PAINT_BLENDS: { value: string; label: string }[][] = [
  [{ value: 'normal', label: 'Normal' }],
  [
    { value: 'darken', label: 'Darken' },
    { value: 'multiply', label: 'Multiply' },
    { value: 'plus-darker', label: 'Plus darker' },
    { value: 'color-burn', label: 'Color burn' },
  ],
  [
    { value: 'lighten', label: 'Lighten' },
    { value: 'screen', label: 'Screen' },
    { value: 'plus-lighter', label: 'Plus lighter' },
    { value: 'color-dodge', label: 'Color dodge' },
  ],
  [
    { value: 'overlay', label: 'Overlay' },
    { value: 'soft-light', label: 'Soft light' },
    { value: 'hard-light', label: 'Hard light' },
  ],
  [
    { value: 'difference', label: 'Difference' },
    { value: 'exclusion', label: 'Exclusion' },
  ],
  [
    { value: 'hue', label: 'Hue' },
    { value: 'saturation', label: 'Saturation' },
    { value: 'color', label: 'Color' },
    { value: 'luminosity', label: 'Luminosity' },
  ],
];

/* ---------- contrast (WCAG 2) ---------- */
const lin = (c: number) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
};
const lumOf = (r: number, g: number, b: number) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
export const luminance = (hex: string) => lumOf(...hexToRgb(hex));
export const contrastRatio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
/** a colour at some opacity over a background, as one colour */
const over = (hex: string, a: number, bg: string): [number, number, number] => {
  const f = hexToRgb(hex);
  const k = hexToRgb(bg);
  return [f[0] * a + k[0] * (1 - a), f[1] * a + k[1] * (1 - a), f[2] * a + k[2] * (1 - a)];
};
export type ContrastCategory = 'AUTO' | 'LARGE' | 'NORMAL' | 'GRAPHICS';
export interface ContrastInfo {
  /** the colour behind the layer */
  background: string;
  /** a text layer: its size and weight (Figma's Auto picks large or normal text from them) */
  text?: { size: number; weight: number };
}
const thresholds = (cat: Exclude<ContrastCategory, 'AUTO'>) => (cat === 'NORMAL' ? { AA: 4.5, AAA: 7 } : cat === 'LARGE' ? { AA: 3, AAA: 4.5 } : { AA: 3, AAA: null as number | null });

/** v (brightness) at hue h, saturation s where the composited luminance reaches L, or null */
function vAt(h: number, s: number, a: number, bg: string, L: number): number | null {
  const lum = (v: number) => lumOf(...over(rgbToHex(...hsvToRgb({ h, s, v })), a, bg));
  const l0 = lum(0);
  const l1 = lum(1);
  if (L < Math.min(l0, l1) || L > Math.max(l0, l1)) return null;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 22; i++) {
    const m = (lo + hi) / 2;
    if (lum(m) < L) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}

function ContrastBoundary({ hsv, opacity, bg, need }: { hsv: HSV; opacity: number; bg: string; need: number }) {
  const Lb = luminance(bg);
  const Ldark = (Lb + 0.05) / need - 0.05; // darker colours pass below this
  const Llight = need * (Lb + 0.05) - 0.05; // lighter colours pass above this
  const N = 48;
  const lo: [number, number][] = [];
  const hi: [number, number][] = [];
  const dark: [number, number][] = [];
  const light: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const vd = Ldark >= 0 ? vAt(hsv.h, s, opacity, bg, Ldark) : null;
    const vl = Llight <= 1 ? vAt(hsv.h, s, opacity, bg, Llight) : null;
    const lum0 = lumOf(...over(rgbToHex(...hsvToRgb({ h: hsv.h, s, v: 0 })), opacity, bg));
    const lum1 = lumOf(...over(rgbToHex(...hsvToRgb({ h: hsv.h, s, v: 1 })), opacity, bg));
    const vLo = vd ?? (lum0 > Ldark ? 0 : 1);
    const vHi = vl ?? (lum1 < Llight ? 1 : 0);
    if (vd !== null) dark.push([s * 100, (1 - vd) * 100]);
    if (vl !== null) light.push([s * 100, (1 - vl) * 100]);
    lo.push([s * 100, (1 - Math.min(vLo, vHi)) * 100]);
    hi.push([s * 100, (1 - Math.max(vLo, vHi)) * 100]);
  }
  const poly = [...hi, ...lo.reverse()].map((p) => p.join(',')).join(' ');
  const line = (pts: [number, number][]) => pts.map((p) => p.join(',')).join(' ');
  return (
    <svg data-contrast-boundary className="pointer-events-none absolute inset-0 size-full overflow-hidden rounded-[6px]" viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs>
        <pattern id="contrast-dots" width="2.4" height="2.4" patternUnits="userSpaceOnUse">
          <circle cx="1.2" cy="1.2" r="0.35" fill="rgba(255,255,255,0.55)" />
        </pattern>
      </defs>
      <polygon points={poly} fill="url(#contrast-dots)" />
      {dark.length > 1 && <polyline points={line(dark)} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />}
      {light.length > 1 && <polyline points={line(light)} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />}
    </svg>
  );
}

/** the nearest colour (same hue and saturation) that meets the ratio, or null */
function correctColor(color: string, opacity: number, bg: string, need: number): string | null {
  const hsv = rgbToHsv(...hexToRgb(color));
  const Lb = luminance(bg);
  const passes = (hex: string) => contrastRatio(lumOf(...over(hex, opacity, bg)), Lb) >= need;
  const cands: string[] = [];
  for (const s of [hsv.s, 0]) {
    const vd = vAt(hsv.h, s, opacity, bg, (Lb + 0.05) / need - 0.05);
    const vl = vAt(hsv.h, s, opacity, bg, need * (Lb + 0.05) - 0.05);
    for (const [v, step] of [
      [vd, -1],
      [vl, 1],
    ] as [number | null, number][]) {
      if (v === null) continue;
      let vv = v;
      let hex = rgbToHex(...hsvToRgb({ h: hsv.h, s, v: vv }));
      for (let i = 0; i < 40 && !passes(hex); i++) {
        vv = clamp(vv + step * 0.002);
        hex = rgbToHex(...hsvToRgb({ h: hsv.h, s, v: vv }));
      }
      if (passes(hex)) cands.push(hex);
    }
    if (cands.length) break;
  }
  if (!cands.length) return null;
  const dist = (hex: string) => Math.abs(rgbToHsv(...hexToRgb(hex)).v - hsv.v);
  return cands.sort((a, b) => dist(a) - dist(b))[0];
}

/** A small dark menu (Figma's), anchored under a button. */
function Menu({ at, onClose, children }: { at: DOMRect; onClose: () => void; children: ReactNode }) {
  return (
    <>
      <div className="fixed inset-0 z-[90]" data-menu-scrim onPointerDown={(e) => (e.stopPropagation(), onClose())} />
      <div data-paint-menu className="fixed z-[91] min-w-[180px] rounded-[13px] bg-[#1e1e1e] py-2 text-[11.5px] text-white shadow-[0_10px_30px_rgba(0,0,0,0.5)] ring-1 ring-black/40" style={{ left: Math.min(at.left, window.innerWidth - 200), top: Math.min(at.bottom + 4, window.innerHeight - 420) }} onPointerDown={(e) => e.stopPropagation()}>
        {children}
      </div>
    </>
  );
}
function MenuItem({ on, disabled, onClick, children }: { on?: boolean; disabled?: boolean; onClick?: () => void; children: ReactNode }) {
  return (
    <button type="button" role="menuitemradio" aria-checked={!!on} disabled={disabled} className={`flex h-6 w-full items-center gap-1.5 px-2 text-left ${disabled ? 'text-[#6b6b6b]' : 'hover:bg-[#0d99ff]'}`} onClick={onClick}>
      <span className="grid w-4 place-items-center">{on && <Check size={12} />}</span>
      {children}
    </button>
  );
}

const ADJ_LABEL: Record<AdjustKey, string> = { exposure: 'Exposure', contrast: 'Contrast', saturation: 'Saturation', temperature: 'Temperature', tint: 'Tint', highlights: 'Highlights', shadows: 'Shadows' };

/** The pattern / gradient / image parts need the board: its document (for a pattern's source and the image size)
 *  and the layer being painted. */
export interface PaintBoard {
  doc: BoardDoc;
  node: string;
  /** select and zoom to a layer (Go to source) */
  goTo: (id: string) => void;
}

/** The popover itself, anchored beside the swatch that opened it (left of the panel, as Figma places it). */
export function PaintPopover({
  paint,
  anchor,
  close,
  onChange,
  onEnd,
  swatches,
  library,
  onLibrary,
  onPickImage,
  onPickVideo,
  allowTypes = true,
  title,
  target,
  board,
  contrast,
  initialTab = 'custom',
}: {
  paint: Paint;
  anchor: { x: number; y: number };
  close: () => void;
  onChange: (patch: Partial<Paint>, live: boolean) => void;
  onEnd: () => void;
  swatches: string[];
  library?: LibraryColor[];
  onLibrary?: (c: LibraryColor) => void;
  onPickImage?: () => void;
  /** Figma's video fill: choose a video file (fills only) */
  onPickVideo?: () => void;
  /** Solid / Gradient / Pattern / Image (fills and strokes); off for a plain colour such as a shadow */
  allowTypes?: boolean;
  title?: string;
  /** the paint being edited, so the canvas shows its handles (gradient) and crop mode (image) */
  target?: PaintEdit;
  board?: PaintBoard;
  /** the contrast checker's reference (Figma's contrast button); absent = no checker */
  contrast?: ContrastInfo;
  initialTab?: 'custom' | 'libraries';
}) {
  const [tab, setTab] = useState<'custom' | 'libraries'>(initialTab);
  const ui = usePaintUI();
  const sel = target && ui.edit?.node === target.node && ui.edit.kind === target.kind && ui.edit.index === target.index ? ui.stop : 0;
  const [selLocal, setSelLocal] = useState(0);
  const selIdx = target ? sel : selLocal;
  const setSel = (i: number) => (target ? paintUI.setStop(i) : setSelLocal(i));
  // the canvas draws this paint's handles while the popover is open
  useEffect(() => {
    if (!target) return;
    paintUI.setEdit(target);
    return () => {
      const e = paintUI.get().edit;
      if (e && e.node === target.node && e.kind === target.kind && e.index === target.index) paintUI.setEdit(null);
    };
  }, [target?.node, target?.kind, target?.index]); // eslint-disable-line react-hooks/exhaustive-deps
  const W = 240;
  const ref = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(anchor.y - 12);
  const [nested, setNested] = useState<number | null>(null); // the stop whose own colour picker is open
  const [nestedLib, setNestedLib] = useState(false); // …opened on Libraries (a bound stop's chip, Figma)
  const [picking, setPicking] = useState(false); // pattern: choosing the source on the canvas
  const [menu, setMenu] = useState<{ which: 'blend' | 'contrast'; at: DOMRect } | null>(null);
  const [checker, setChecker] = useState(false);
  const [cat, setCat] = useState<ContrastCategory>('AUTO');
  const [level, setLevel] = useState<'AA' | 'AAA'>('AA');
  const [details, setDetails] = useState(false);
  const layers = useRef({ nested, picking, menu, details });
  layers.current = { nested, picking, menu, details };
  useEffect(() => {
    // keep the whole card on screen, also as it grows (a pattern's source, more stops, the contrast row)
    const el = ref.current;
    const fit = () => setTop(Math.max(8, Math.min(anchor.y - 12, window.innerHeight - (el?.offsetHeight ?? 560) - 8)));
    fit();
    if (!el) return;
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [anchor.y, tab]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        // an unfinished edit in one of the picker's fields: Escape cancels that edit (the field reverts) and
        // the picker stays open, as in Figma; then the innermost surface closes first — a menu, the stop's own
        // picker, source picking — and with nothing else open, Escape closes the picker
        const t = e.target as HTMLElement | null;
        if (t instanceof HTMLInputElement && t.closest('[data-paint-popover], [data-stop-picker]') && t.dataset.dirty === '1') return;
        // image crop mode on the canvas takes Escape first (it ends crop mode, the picker stays)
        if (paintUI.get().crop) return;
        e.stopImmediatePropagation();
        const L = layers.current;
        if (L.menu) return setMenu(null);
        if (L.details) return setDetails(false);
        if (L.nested !== null) return (onEnd(), setNested(null));
        if (L.picking) return setPicking(false);
        onEnd();
        close();
      }
      // Delete / Backspace removes the selected gradient stop (not the layer), as in Figma; the last stop stays
      if ((e.key === 'Delete' || e.key === 'Backspace') && paint.type === 'LINEAR' && !(e.target instanceof HTMLInputElement)) {
        const st = stopsOfPaint(paint);
        e.preventDefault();
        e.stopImmediatePropagation();
        if (st.length > 1) {
          const next = st.filter((_, j) => j !== selIdx);
          onChange({ stops: next, color: next[0].color, to: next[next.length - 1].color }, false);
          setSel(0);
          setNested(null);
        }
      }
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }); // re-bound each render: it reads the latest paint and selection
  // Non-modal, as Figma's: the canvas keeps panning and zooming under the open popover (space-drag, middle mouse,
  // trackpad scroll all reach it) and the painted layer can still be dragged; any other press outside closes it
  // (that press is used up, so clicking the swatch that opened it doesn't reopen it).
  const closeRef = useRef({ close, onEnd, picking, node: target?.node ?? board?.node });
  closeRef.current = { close, onEnd, picking, node: target?.node ?? board?.node };
  useEffect(() => {
    const swallow = (e: Event) => (e.preventDefault(), e.stopPropagation());
    const down = (e: PointerEvent) => {
      const c = closeRef.current;
      if (c.picking) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest?.('[data-paint-popover], [data-stop-picker], [data-paint-menu], [data-menu-scrim], [data-hex-suggest], [data-paint-handles]')) return;
      if (isPanPress(e) || e.button === 2) return;
      // a press on the painted layer itself (or its selection handles) goes to the canvas: the layer moves, the popover stays
      if (c.node && t?.closest?.('[data-board-canvas]')) {
        const el = document.querySelector(`[data-board-canvas] [data-node="${CSS.escape(c.node)}"]`);
        const r = el?.getBoundingClientRect();
        if (r && e.clientX >= r.left - 6 && e.clientX <= r.right + 6 && e.clientY >= r.top - 6 && e.clientY <= r.bottom + 6) return;
      }
      swallow(e);
      const once = (ev: Event) => (swallow(ev), window.removeEventListener('click', once, true));
      window.addEventListener('click', once, true);
      window.addEventListener('pointerup', () => setTimeout(() => window.removeEventListener('click', once, true), 0), { once: true, capture: true });
      c.onEnd();
      c.close();
    };
    window.addEventListener('pointerdown', down, true);
    return () => window.removeEventListener('pointerdown', down, true);
  }, []);
  // pattern source picking: the next click on a layer on the canvas becomes the source
  useEffect(() => {
    if (!picking || !board) return;
    const down = (e: PointerEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest('[data-paint-popover]')) return;
      e.preventDefault();
      e.stopPropagation();
      const hit = document.elementsFromPoint(e.clientX, e.clientY).find((x) => x instanceof HTMLElement && x.dataset.node && board.doc.nodes[x.dataset.node]) as HTMLElement | undefined;
      if (!hit) return;
      // Figma picks the top-level layer under the pointer (never the painted layer or anything holding it)
      const chain: string[] = [];
      for (let id: string | undefined = hit.dataset.node; id && board.doc.nodes[id]; id = board.doc.nodes[id].parent) chain.unshift(id);
      const pick = chain.find((id) => id !== board.node && !isAncestorIn(board.doc, id, board.node));
      if (!pick) return;
      const src = board.doc.nodes[pick];
      const solid = src.fills.filter((f) => f.visible && f.type === 'SOLID').slice(-1)[0];
      onChange({ source: pick, ...(solid ? { color: solid.color } : {}) }, false);
      onEnd();
      setPicking(false);
    };
    const prevCursor = document.body.style.cursor;
    document.body.style.cursor = 'crosshair';
    window.addEventListener('pointerdown', down, true);
    return () => {
      window.removeEventListener('pointerdown', down, true);
      document.body.style.cursor = prevCursor;
    };
  }, [picking, board, onChange, onEnd]);
  const type: PaintKind = paint.type === 'LINEAR' ? 'GRADIENT' : paint.type === 'IMAGE' ? 'IMAGE' : paint.type === 'VIDEO' ? 'VIDEO' : paint.type === 'PATTERN' ? 'PATTERN' : 'SOLID';
  const stops = stopsOfPaint(paint);
  const cur = stops[Math.min(selIdx, stops.length - 1)];
  // stops keep their own alpha; the paint's opacity (the row's %) is left as it is
  const setStops = (next: Stop[], live: boolean) => onChange({ stops: next, color: [...next].sort((a, b) => a.pos - b.pos)[0].color, to: [...next].sort((a, b) => a.pos - b.pos)[next.length - 1].color }, live);
  const setStop = (i: number, patch: Partial<Stop>, live: boolean) => setStops(stops.map((s, j) => (j === i ? { ...s, ...patch } : s)), live);
  const setType = (t: PaintKind) => {
    if (t === type) return;
    setNested(null);
    setPicking(false);
    const keep = { blend: paint.blend };
    // image ↔ video keep the fit, rotation and adjustments; the file is chosen anew
    if (t === 'IMAGE') onChange({ type: 'IMAGE', ...keep, ...(paint.type === 'VIDEO' ? { src: undefined, imageSize: undefined, crop: undefined } : {}), fit: paint.fit ?? 'FILL', opacity: 1 }, false);
    else if (t === 'VIDEO') onChange({ type: 'VIDEO', ...keep, src: undefined, imageSize: undefined, crop: undefined, fit: paint.fit ?? 'FILL', opacity: 1 }, false);
    else if (t === 'PATTERN') onChange({ type: 'PATTERN', ...keep, tile: paint.tile ?? 'RECTANGULAR', scale: paint.scale ?? 1, spacing: paint.spacing ?? { x: 0, y: 0 }, align: paint.align ?? { h: 'START', v: 'START' } }, false);
    else if (t === 'SOLID') onChange({ type: 'SOLID', color: type === 'GRADIENT' ? (cur?.color ?? paint.color) : paint.color, opacity: type === 'GRADIENT' ? (cur?.opacity ?? paint.opacity) : 1 }, false);
    // Figma's default gradient: the colour to a mid grey, both opaque (white → #999999 on a white fill)
    else onChange({ type: 'LINEAR', gradient: 'LINEAR', angle: 180, handles: undefined, stops: [{ pos: 0, color: paint.color, opacity: 1 }, { pos: 1, color: shade(paint.color, 0.6), opacity: 1 }], opacity: 1 }, false);
    setSel(0);
    onEnd();
  };
  const box: CSSProperties = { left: Math.max(8, anchor.x - W - 16), top, width: W };
  const TypeBtn = ({ t, label, children }: { t: PaintKind; label: string; children: ReactNode }) => (
    <button type="button" data-paint-type={t} title={label} aria-label={label} aria-pressed={type === t} className={`grid size-6 place-items-center rounded-[5px] ${type === t ? 'bg-[#4a4a4a] text-white' : 'text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white'}`} onClick={() => setType(t)}>
      {children}
    </button>
  );
  const IconB = ({ label, onClick, on, children, ...rest }: { label: string; onClick: (e: React.MouseEvent<HTMLButtonElement>) => void; on?: boolean; children: ReactNode; [k: `data-${string}`]: string | undefined }) => (
    <button type="button" title={label} aria-label={label} aria-pressed={on} className={`grid size-6 shrink-0 place-items-center rounded-[5px] ${on ? 'bg-[#4a4a4a] text-white' : 'text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white'}`} onClick={onClick} {...rest}>
      {children}
    </button>
  );
  // contrast: the effective category and threshold
  const effCat: Exclude<ContrastCategory, 'AUTO'> = cat !== 'AUTO' ? cat : contrast?.text ? (contrast.text.size >= 24 || (contrast.text.size >= 18.66 && contrast.text.weight >= 700) ? 'LARGE' : 'NORMAL') : 'GRAPHICS';
  const th = thresholds(effCat);
  const lvl = level === 'AAA' && th.AAA ? 'AAA' : 'AA';
  const need = lvl === 'AAA' ? th.AAA! : th.AA;
  const ratio = contrast ? contrastRatio(lumOf(...over(paint.color, paint.opacity, contrast.background)), luminance(contrast.background)) : 0;
  const pass = ratio >= need;
  const fixed = contrast && !pass ? correctColor(paint.color, paint.opacity, contrast.background, need) : null;
  const imgFilterId = `pp-img-${paint.id.replace(/[^\w-]/g, '')}`;
  const adj = (paint.type === 'IMAGE' || paint.type === 'VIDEO') && hasAdjust(paint) ? adjustFilter(paint.adjust!) : null;
  const doc = board?.doc;
  const src = paint.type === 'PATTERN' && paint.source && doc ? doc.nodes[paint.source] : undefined;
  return (
    <>
      <div ref={ref} data-paint-popover className="fixed z-[81] flex max-h-[calc(100vh-16px)] flex-col overflow-y-auto rounded-[13px] bg-[#2c2c2c] text-white shadow-[0_10px_30px_rgba(0,0,0,0.5)] ring-1 ring-black/40" style={box} onPointerDown={(e) => e.stopPropagation()}>
        {/* header: Custom / Libraries, close */}
        <div className="flex h-11 shrink-0 items-center gap-1 border-b border-[#3a3a3a] px-2">
          {/* Libraries only where there is something to pick from (Figma's guide picker shows Custom alone) */}
          {(library?.length || onLibrary ? (['custom', 'libraries'] as const) : (['custom'] as const)).map((t) => (
            <button key={t} type="button" className={`h-6 rounded-[5px] px-2 text-[11.5px] font-medium ${tab === t ? 'bg-[#3a3a3a] text-white' : 'text-[#9a9a9a] hover:text-white'}`} onClick={() => setTab(t)}>
              {t === 'custom' ? 'Custom' : 'Libraries'}
            </button>
          ))}
          {title && <span className="ml-1 truncate text-[11px] text-[#8c8c8c]">{title}</span>}
          <button type="button" aria-label="Close" className="ml-auto grid size-6 place-items-center rounded-[5px] text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white" onClick={() => (onEnd(), close())}>
            <X size={14} />
          </button>
        </div>
        {tab === 'libraries' ? (
          <LibraryList library={library} onPick={(c) => (onLibrary?.(c), close())} />
        ) : (
          <>
            {allowTypes && (
              <div className="flex shrink-0 items-center gap-1 border-b border-[#3a3a3a] px-2 py-1.5">
                <TypeBtn t="SOLID" label="Solid">
                  <Square size={14} fill="currentColor" />
                </TypeBtn>
                <TypeBtn t="GRADIENT" label="Gradient">
                  <span className="size-[14px] rounded-[3px]" style={{ background: 'linear-gradient(135deg, currentColor, transparent)', border: '1.5px solid currentColor' }} />
                </TypeBtn>
                {board && (
                  <TypeBtn t="PATTERN" label="Pattern">
                    <Grid2x2 size={14} />
                  </TypeBtn>
                )}
                {onPickImage && (
                  <TypeBtn t="IMAGE" label="Image">
                    <ImageIcon size={15} />
                  </TypeBtn>
                )}
                {onPickVideo && (
                  <TypeBtn t="VIDEO" label="Video">
                    <Film size={14} />
                  </TypeBtn>
                )}
                <span className="flex-1" />
                {/* per-paint blend: fills (the Board draws stroke paints as one flat colour) */}
                {board && <IconB label="Blend mode" data-paint-blend={paint.blend ?? 'normal'} on={!!paint.blend && paint.blend !== 'normal'} onClick={(e) => setMenu({ which: 'blend', at: e.currentTarget.getBoundingClientRect() })}>
                  <Droplet size={14} />
                </IconB>}
                {contrast && type === 'SOLID' && (
                  <IconB label="Contrast" data-contrast-toggle="" on={checker} onClick={() => setChecker(!checker)}>
                    <Contrast size={14} />
                  </IconB>
                )}
              </div>
            )}
            <div className="flex flex-col gap-3 p-4">
              {type === 'SOLID' && checker && contrast && (
                <div data-contrast className="relative flex h-6 items-center gap-1 text-[11px]">
                  <button type="button" data-contrast-ratio className="flex h-6 items-center gap-1.5 rounded-[5px] px-1 hover:bg-[#3a3a3a]" title="Show details" onClick={() => setDetails(!details)}>
                    <span className="size-3 rounded-full ring-1 ring-white/30" style={{ background: `linear-gradient(90deg, ${paint.color} 50%, ${contrast.background} 50%)` }} />
                    <span className="tabular-nums">{(Math.floor(ratio * 100) / 100).toFixed(2)} : 1</span>
                  </button>
                  <span className="flex-1" />
                  <button
                    type="button"
                    data-contrast-level={pass ? 'pass' : 'fail'}
                    disabled={pass || !fixed}
                    title={pass ? `Passes ${lvl}` : `Fix to meet ${lvl}`}
                    className={`flex h-6 items-center gap-1 rounded-[5px] px-1 ${pass ? 'text-white' : 'text-white hover:bg-[#3a3a3a]'}`}
                    onClick={() => {
                      if (!fixed) return;
                      onChange({ color: fixed, var: undefined }, false);
                      onEnd();
                    }}
                  >
                    {pass ? <CircleCheck size={12} /> : <Ban size={12} />}
                    {lvl}
                  </button>
                  <IconB label="Contrast settings" data-contrast-settings="" on={menu?.which === 'contrast'} onClick={(e) => setMenu({ which: 'contrast', at: e.currentTarget.getBoundingClientRect() })}>
                    <SlidersHorizontal size={13} />
                  </IconB>
                  {details && (
                    <div data-contrast-details className="absolute left-0 top-7 z-10 w-[208px] rounded-[8px] bg-[#1e1e1e] p-2 text-[11px] shadow-lg ring-1 ring-black/40">
                      <div className="flex items-center justify-between py-0.5">
                        <span className="text-[#9a9a9a]">Foreground</span>
                        <span className="flex items-center gap-1.5">
                          <span className="size-3 rounded-[3px] ring-1 ring-white/20" style={{ background: paint.color }} />
                          {paint.color.replace('#', '')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-0.5">
                        <span className="text-[#9a9a9a]">Background</span>
                        <span className="flex items-center gap-1.5">
                          <span className="size-3 rounded-[3px] ring-1 ring-white/20" style={{ background: contrast.background }} />
                          {contrast.background.replace('#', '').toUpperCase()}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
              {type === 'GRADIENT' && (
                <>
                  <div className="flex items-center gap-1">
                    <select data-gradient-kind aria-label="Gradient type" className="h-6 w-[96px] cursor-pointer rounded-[5px] border border-transparent bg-[#383838] px-1.5 text-[11.5px] text-white outline-none hover:border-[#4a4a4a]" value={paint.gradient ?? 'LINEAR'} onChange={(e) => onChange({ gradient: e.target.value as Paint['gradient'], handles: undefined, ...(e.target.value !== 'LINEAR' && !paint.center ? { center: { x: 0.5, y: 0.5 }, radius: { x: 0.5, y: 0.5 } } : {}) }, false)} onKeyDown={(e) => e.stopPropagation()}>
                      {GRAD_KINDS.map((k) => (
                        <option key={k.id} value={k.id}>
                          {k.label}
                        </option>
                      ))}
                    </select>
                    <span className="flex-1" />
                    <IconB label="Flip gradient" onClick={() => setStops(stops.map((s) => ({ ...s, pos: Math.round((1 - s.pos) * 10000) / 10000 })), false)}>
                      <ArrowLeftRight size={14} />
                    </IconB>
                    <IconB
                      label="Rotate gradient"
                      onClick={() => {
                        // a quarter turn of the handles about the box centre (or the angle, for a gradient never moved on the canvas)
                        if (paint.handles?.length === 3) onChange({ handles: paint.handles.map((h) => ({ x: Math.round((1 - h.y) * 10000) / 10000, y: Math.round(h.x * 10000) / 10000 })) }, false);
                        else onChange({ angle: ((paint.angle ?? (paint.gradient === 'LINEAR' || !paint.gradient ? 180 : 0)) + 90) % 360 }, false);
                      }}
                    >
                      <RotateCw size={14} />
                    </IconB>
                  </div>
                  <GradientBar stops={stops} selected={Math.min(selIdx, stops.length - 1)} onSelect={setSel} onChange={(s) => setStops(s, true)} onEnd={onEnd} />
                  <div data-stops className="-mx-4 flex flex-col">
                    <div className="flex h-8 items-center px-4 text-[11px] font-medium">
                      <span className="flex-1">Stops</span>
                      <IconB
                        label="Add gradient stop"
                        onClick={() => {
                          // Figma adds the new stop halfway between the selected stop and the next one
                          const order = [...stops].map((s, i) => ({ ...s, i })).sort((a, b) => a.pos - b.pos);
                          const k = order.findIndex((s) => s.i === Math.min(selIdx, stops.length - 1));
                          const a = order[k];
                          const b = order[k + 1] ?? order[k - 1] ?? a;
                          const t = 0.5;
                          const [ar, ag, ab] = hexToRgb(a.color);
                          const [br, bg, bb] = hexToRgb(b.color);
                          const next = [...stops, { pos: Math.round(((a.pos + b.pos) / 2) * 10000) / 10000, color: rgbToHex(ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t), opacity: Math.round((a.opacity + (b.opacity - a.opacity) * t) * 100) / 100 }];
                          setStops(next, false);
                          setSel(next.length - 1);
                          onEnd();
                        }}
                      >
                        <Plus size={14} />
                      </IconB>
                    </div>
                    {[...stops]
                      .map((s, i) => ({ s, i }))
                      .sort((a, b) => a.s.pos - b.s.pos)
                      .map(({ s, i }) => (
                        <div key={i} data-stop-row={i} aria-selected={i === selIdx} className={`flex h-8 items-center gap-1 px-4 ${i === selIdx ? 'bg-[#0d99ff]/20' : ''}`} onPointerDown={() => setSel(i)}>
                          <Field label="Gradient stop position" width={48} value={`${Math.round(s.pos * 10000) / 100}%`} onCommit={(v) => { const n = parseFloat(v); if (!isNaN(n)) (setStop(i, { pos: clamp(Math.round(n * 100) / 10000) }, false), onEnd()); }} />
                          <label className="flex h-6 min-w-0 flex-1 items-center gap-1.5 rounded-[5px] bg-[#383838] pl-1 pr-1.5 text-[11px]">
                            <button type="button" data-stop-swatch={i} aria-label="Gradient stop colour" className="relative size-4 shrink-0 overflow-hidden rounded-[3px] ring-1 ring-white/15" style={{ background: CHECKER }} onClick={() => (setSel(i), setNestedLib(false), setNested(nested === i ? null : i))}>
                              <span className="absolute inset-0" style={{ background: rgba(s.color, s.opacity) }} />
                            </button>
                            {s.var ? (
                              // Figma: a bound stop shows its variable's name; clicking it reopens the stop's picker on Libraries
                              <button type="button" data-stop-var={s.var} className="min-w-0 flex-1 truncate text-left text-white" title="Change variable" onClick={() => (setSel(i), setNestedLib(true), setNested(i))}>
                                {library?.find((c) => c.id === s.var)?.name ?? 'Variable'}
                              </button>
                            ) : (
                              <>
                                <StopHex color={s.color} onCommit={(hex) => (setStop(i, { color: hex, var: undefined }, false), onEnd())} />
                                <StopPct value={s.opacity} onCommit={(o) => (setStop(i, { opacity: o, var: undefined }, false), onEnd())} />
                              </>
                            )}
                          </label>
                          {s.var && (
                            <IconB label="Detach variable" onClick={() => (setStop(i, { var: undefined }, false), onEnd())}>
                              <Unlink size={13} />
                            </IconB>
                          )}
                          <IconB label="Delete gradient stop" onClick={() => { if (stops.length <= 1) return; const next = stops.filter((_, j) => j !== i); setStops(next, false); setSel(0); setNested(null); onEnd(); }}>
                            <Minus size={14} />
                          </IconB>
                        </div>
                      ))}
                  </div>
                </>
              )}
              {type === 'PATTERN' && (
                <>
                  <div className="group relative grid h-[208px] place-items-center overflow-hidden rounded-[6px] bg-[#7a7a7a] ring-1 ring-black/30" data-pattern-preview>
                    {src && doc && <SourcePreview doc={doc} id={src.id} />}
                    <button type="button" data-pattern-select aria-pressed={picking} className={`absolute flex h-6 items-center gap-1.5 rounded-[5px] px-2 text-[11.5px] ${picking ? 'bg-[#0d99ff] text-white' : 'bg-white text-[#1e1e1e]'} ${src && !picking ? 'opacity-0 group-hover:opacity-100' : ''}`} onClick={() => setPicking(!picking)}>
                      <Target size={13} />
                      {picking ? 'Click a layer…' : 'Select source…'}
                    </button>
                  </div>
                  {paint.source && (
                    <div className="flex h-6 items-center gap-1.5 text-[11px]" data-pattern-source={paint.source}>
                      <Square size={11} className="text-[#9a9a9a]" />
                      <span className="min-w-0 flex-1 truncate">{src ? src.name : 'Source deleted'}</span>
                      {src && board && (
                        <IconB label="Go to source" onClick={() => board.goTo(src.id)}>
                          <Target size={14} />
                        </IconB>
                      )}
                    </div>
                  )}
                </>
              )}
              {(type === 'IMAGE' || type === 'VIDEO') && (
                <>
                  <div className="flex items-center gap-1.5">
                    <select data-image-fit aria-label="Image fit" className="h-6 w-[96px] cursor-pointer rounded-[5px] bg-[#383838] px-1.5 text-[11.5px] text-white outline-none" value={paint.fit ?? 'FILL'} onChange={(e) => {
                      const fit = e.target.value as Paint['fit'];
                      const iw = paint.imageSize?.w;
                      const ih = paint.imageSize?.h;
                      const n = board?.doc.nodes[board.node];
                      onChange({ fit, ...(fit === 'CROP' && !paint.crop && iw && ih && n ? { crop: cropFromFill(paint, n.w, n.h, iw, ih) } : {}), ...(fit === 'TILE' && !paint.scale ? { scale: 1 } : {}) }, false);
                      onEnd();
                      // Crop shows the image's boundary on the canvas to drag (Figma's crop mode)
                      if (fit === 'CROP' && target && type === 'IMAGE') paintUI.setCrop({ node: target.node, index: target.index });
                    }} onKeyDown={(e) => e.stopPropagation()}>
                      <option value="FILL">Fill</option>
                      <option value="FIT">Fit</option>
                      <option value="CROP">Crop</option>
                      <option value="TILE">Tile</option>
                    </select>
                    {paint.fit === 'TILE' && <Field label="Tile scale" width={64} value={`${Math.round((paint.scale ?? 1) * 100)}%`} onCommit={(v) => { const n = parseFloat(v); if (!isNaN(n) && n > 0) (onChange({ scale: Math.round(n * 100) / 10000 }, false), onEnd()); }} />}
                    <span className="flex-1" />
                    <IconB label="Rotate 90°" onClick={() => (onChange({ rotation: ((paint.rotation ?? 0) + 90) % 360 }, false), onEnd())}>
                      <RotateCw size={14} />
                    </IconB>
                  </div>
                  {type === 'VIDEO' ? (
                    <VideoPreview paint={paint} filter={adj ? `url(#${imgFilterId})` : undefined} onUpload={onPickVideo} />
                  ) : null}
                  {adj && type === 'VIDEO' && (
                    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
                      <filter id={imgFilterId} colorInterpolationFilters="sRGB">
                        <feComponentTransfer>
                          <feFuncR type="table" tableValues={adj.r} />
                          <feFuncG type="table" tableValues={adj.g} />
                          <feFuncB type="table" tableValues={adj.b} />
                        </feComponentTransfer>
                        <feColorMatrix type="saturate" values={String(adj.sat)} />
                      </filter>
                    </svg>
                  )}
                  {type === 'VIDEO' && (
                    <div data-video-playback className="flex flex-col gap-1.5 text-[11px]">
                      <span className="text-[#b3b3b3]">Playback</span>
                      {(
                        [
                          ['autoplay', 'Autoplay'],
                          ['loop', 'Loop'],
                          ['muted', 'Mute'],
                        ] as const
                      ).map(([k, label]) => {
                        const on = paint.playback?.[k] !== false;
                        return (
                          <label key={k} className="flex h-6 cursor-pointer items-center gap-2">
                            <input type="checkbox" data-playback={k} checked={on} className="size-3.5 cursor-pointer accent-[#0d99ff]" onChange={() => (onChange({ playback: { ...paint.playback, [k]: !on } }, false), onEnd())} onKeyDown={(e) => e.stopPropagation()} />
                            <span>{label}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                  {type === 'IMAGE' && <div className="group relative h-[208px] overflow-hidden rounded-[6px] ring-1 ring-black/30" data-image-preview style={{ background: CHECKER }}>
                    {adj && (
                      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
                        <filter id={imgFilterId} colorInterpolationFilters="sRGB">
                          <feComponentTransfer>
                            <feFuncR type="table" tableValues={adj.r} />
                            <feFuncG type="table" tableValues={adj.g} />
                            <feFuncB type="table" tableValues={adj.b} />
                          </feComponentTransfer>
                          <feColorMatrix type="saturate" values={String(adj.sat)} />
                        </filter>
                      </svg>
                    )}
                    {paint.src && <div data-image-preview-img className="absolute inset-0" style={{ background: `center / contain no-repeat url("${paint.src}")`, transform: paint.rotation ? `rotate(${paint.rotation}deg)` : undefined, filter: adj ? `url(#${imgFilterId})` : undefined }} />}
                    <div className={`absolute inset-0 grid place-items-center bg-black/30 ${paint.src ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'}`}>
                      <button type="button" data-image-upload className="h-6 rounded-[5px] bg-[#0d99ff] px-2.5 text-[11.5px] text-white hover:bg-[#0b85e0]" onClick={onPickImage}>
                        Upload from computer
                      </button>
                    </div>
                  </div>}
                  <div className="flex flex-col gap-1.5" data-image-adjust>
                    {ADJUSTMENTS.map((k) => (
                      <label key={k} className="flex h-6 items-center text-[11px]">
                        <span className="w-[88px] text-[#b3b3b3]">{ADJ_LABEL[k]}</span>
                        <input
                          type="range"
                          aria-label={ADJ_LABEL[k]}
                          data-adjust={k}
                          min={-1}
                          max={1}
                          step={0.01}
                          value={paint.adjust?.[k] ?? 0}
                          className="paint-adjust h-4 min-w-0 flex-1 cursor-pointer accent-white"
                          onChange={(e) => onChange({ adjust: { ...paint.adjust, [k]: Math.round(parseFloat(e.target.value) * 100) / 100 } }, true)}
                          onPointerUp={onEnd}
                          onKeyUp={onEnd}
                          onKeyDown={(e) => e.stopPropagation()}
                          onDoubleClick={() => (onChange({ adjust: { ...paint.adjust, [k]: 0 } }, false), onEnd())}
                        />
                      </label>
                    ))}
                  </div>
                </>
              )}
              {type === 'SOLID' && (
                <ColorEditor
                  color={paint.color}
                  opacity={paint.opacity}
                  onChange={(hex, op) => onChange({ color: hex, opacity: op, var: undefined }, true)}
                  onEnd={onEnd}
                  areaOverlay={checker && contrast ? (hsv) => <ContrastBoundary hsv={hsv} opacity={paint.opacity} bg={contrast.background} need={need} /> : undefined}
                />
              )}
            </div>
            {type === 'PATTERN' && (
              <div data-pattern-controls className="grid grid-cols-[72px_1fr] items-center gap-x-2 gap-y-2 border-t border-[#3a3a3a] p-4 text-[11px]">
                <span className="text-[#b3b3b3]">Tile type</span>
                <div className="flex h-6 rounded-[5px] bg-[#383838] p-px">
                  {(['RECTANGULAR', 'HEX'] as const).map((t) => {
                    const on = t === 'RECTANGULAR' ? (paint.tile ?? 'RECTANGULAR') === 'RECTANGULAR' : paint.tile !== undefined && paint.tile !== 'RECTANGULAR';
                    return (
                      <button key={t} type="button" data-tile={t} aria-pressed={on} title={t === 'RECTANGULAR' ? 'Rectangular grid' : 'Hexagonal'} className={`grid flex-1 place-items-center rounded-[4px] ${on ? 'bg-[#2c2c2c] ring-1 ring-[#4a4a4a]' : 'text-[#9a9a9a]'}`} onClick={() => (onChange({ tile: t === 'RECTANGULAR' ? 'RECTANGULAR' : paint.tile === 'VERTICAL_HEXAGONAL' ? 'VERTICAL_HEXAGONAL' : 'HORIZONTAL_HEXAGONAL' }, false), onEnd())}>
                        <span className="grid grid-cols-3 gap-[2px]">
                          {Array.from({ length: 9 }, (_, j) => (
                            <span key={j} className="size-[2px] rounded-full bg-current" style={t === 'HEX' && Math.floor(j / 3) === 1 ? { transform: 'translateX(2px)' } : undefined} />
                          ))}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {paint.tile && paint.tile !== 'RECTANGULAR' && (
                  <>
                    <span className="text-[#b3b3b3]">Direction</span>
                    <div className="flex h-6 rounded-[5px] bg-[#383838] p-px">
                      {(['HORIZONTAL_HEXAGONAL', 'VERTICAL_HEXAGONAL'] as const).map((t) => (
                        <button key={t} type="button" data-hex-dir={t === 'HORIZONTAL_HEXAGONAL' ? 'H' : 'V'} aria-pressed={paint.tile === t} title={t === 'HORIZONTAL_HEXAGONAL' ? 'Horizontal' : 'Vertical'} className={`grid flex-1 place-items-center rounded-[4px] ${paint.tile === t ? 'bg-[#2c2c2c] ring-1 ring-[#4a4a4a]' : 'text-[#9a9a9a]'}`} onClick={() => (onChange({ tile: t }, false), onEnd())}>
                          {t === 'HORIZONTAL_HEXAGONAL' ? <ArrowRight size={13} /> : <ArrowDown size={13} />}
                        </button>
                      ))}
                    </div>
                  </>
                )}
                <span className="text-[#b3b3b3]">Scale</span>
                <Field label="Pattern scale" value={`${Math.round((paint.scale ?? 1) * 10000) / 100}%`} onCommit={(v) => { const n = parseFloat(v); if (!isNaN(n) && n > 0) (onChange({ scale: Math.round(n * 100) / 10000 }, false), onEnd()); }} />
                <span className="self-start pt-1 text-[#b3b3b3]">Spacing</span>
                <div className="flex flex-col gap-2">
                  <Field label="Pattern spacing X" prefix="X" value={`${Math.round((paint.spacing?.x ?? 0) * 10000) / 100}%`} onCommit={(v) => { const n = parseFloat(v); if (!isNaN(n)) (onChange({ spacing: { x: Math.round(n * 100) / 10000, y: paint.spacing?.y ?? 0 } }, false), onEnd()); }} />
                  <Field label="Pattern spacing Y" prefix="Y" value={`${Math.round((paint.spacing?.y ?? 0) * 10000) / 100}%`} onCommit={(v) => { const n = parseFloat(v); if (!isNaN(n)) (onChange({ spacing: { x: paint.spacing?.x ?? 0, y: Math.round(n * 100) / 10000 } }, false), onEnd()); }} />
                </div>
                <span className="self-start pt-1 text-[#b3b3b3]">Alignment</span>
                <div className="grid h-[64px] grid-cols-3 grid-rows-3 rounded-[5px] bg-[#383838] p-1" data-pattern-align>
                  {(['START', 'CENTER', 'END'] as const).flatMap((v) =>
                    (['START', 'CENTER', 'END'] as const).map((h) => {
                      const on = (paint.align?.h ?? 'START') === h && (paint.align?.v ?? 'START') === v;
                      const name = `Align ${v === 'START' ? 'top' : v === 'END' ? 'bottom' : ''}${v !== 'CENTER' && h !== 'CENTER' ? ' ' : ''}${h === 'START' ? 'left' : h === 'END' ? 'right' : v === 'CENTER' ? 'center' : 'center'}`.replace('  ', ' ');
                      return (
                        <button key={h + v} type="button" title={name} aria-label={name} aria-pressed={on} data-align={`${h}-${v}`} className="grid place-items-center" onClick={() => (onChange({ align: { h, v } }, false), onEnd())}>
                          <span className={on ? 'size-[9px] rounded-[2px] bg-[#0d99ff]' : 'size-[3px] rounded-full bg-[#8c8c8c]'} />
                        </button>
                      );
                    }),
                  )}
                </div>
              </div>
            )}
            {swatches.length > 0 && type === 'SOLID' && (
              <SwatchGrid swatches={swatches} onPick={(c) => (onChange({ color: c, var: undefined }, false), onEnd())} />
            )}
          </>
        )}
      </div>
      {/* a gradient stop's own colour picker, beside the main one (Figma opens a second picker, without paint types) */}
      {nested !== null && stops[nested] && type === 'GRADIENT' && (
        <NestedPicker
          left={Math.max(8, (box.left as number) - W - 8)}
          top={top + 42}
          key={`${nested}-${nestedLib}`}
          stop={stops[nested]}
          swatches={swatches}
          library={library}
          initialTab={nestedLib ? 'libraries' : 'custom'}
          close={() => (onEnd(), setNested(null))}
          onChange={(hex, op, live) => setStop(nested, { color: hex, opacity: op, var: undefined }, live)}
          onLibrary={(c) => (setStop(nested, { color: c.color, opacity: c.opacity ?? 1, var: c.kind === 'variable' ? c.id : undefined }, false), onEnd(), setNested(null))}
          onEnd={onEnd}
        />
      )}
      {menu?.which === 'blend' && (
        <Menu at={menu.at} onClose={() => setMenu(null)}>
          <div data-blend-menu>
            {PAINT_BLENDS.map((g, gi) => (
              <div key={gi} className={gi ? 'mt-1 border-t border-[#383838] pt-1' : ''}>
                {g.map((m) => (
                  <MenuItem key={m.value} on={(paint.blend ?? 'normal') === m.value} onClick={() => (onChange({ blend: m.value === 'normal' ? undefined : m.value }, false), onEnd(), setMenu(null))}>
                    {m.label}
                  </MenuItem>
                ))}
              </div>
            ))}
          </div>
        </Menu>
      )}
      {menu?.which === 'contrast' && (
        <Menu at={menu.at} onClose={() => setMenu(null)}>
          <div data-contrast-menu>
            <div className="px-2 pb-1 pt-0.5 text-[11px] text-[#8c8c8c]">Category</div>
            {(['AUTO', 'LARGE', 'NORMAL', 'GRAPHICS'] as const).map((c) => (
              <MenuItem key={c} on={cat === c} onClick={() => (setCat(c), setMenu(null))}>
                {c === 'AUTO' ? `Auto (${effCatLabel(cat === 'AUTO' ? effCat : contrast?.text ? 'NORMAL' : 'GRAPHICS')})` : effCatLabel(c)}
              </MenuItem>
            ))}
            <div className="mt-1 border-t border-[#383838] px-2 pb-1 pt-2 text-[11px] text-[#8c8c8c]">Level</div>
            <MenuItem on={lvl === 'AA'} onClick={() => (setLevel('AA'), setMenu(null))}>
              AA · {effCat === 'GRAPHICS' ? 'Essential' : 'Minimum'} ({th.AA} : 1)
            </MenuItem>
            <MenuItem on={lvl === 'AAA'} disabled={!th.AAA} onClick={() => (setLevel('AAA'), setMenu(null))}>
              {th.AAA ? `AAA · Enhanced (${th.AAA} : 1)` : 'AAA · Only for text'}
            </MenuItem>
          </div>
        </Menu>
      )}
    </>
  );
}
const effCatLabel = (c: Exclude<ContrastCategory, 'AUTO'>) => (c === 'LARGE' ? 'Large text' : c === 'NORMAL' ? 'Normal text' : 'Graphics');

function isAncestorIn(doc: BoardDoc, anc: string, id: string): boolean {
  for (let cur = doc.nodes[id]?.parent, i = 0; cur && i < 200; cur = doc.nodes[cur]?.parent, i++) if (cur === anc) return true;
  return false;
}

/** The pattern's source, scaled to fit the preview. */
function SourcePreview({ doc, id }: { doc: BoardDoc; id: string }) {
  const n = doc.nodes[id];
  if (!n) return null;
  const k = Math.min(184 / Math.max(1, n.w), 184 / Math.max(1, n.h));
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center bg-white">
      <div style={{ width: n.w * k, height: n.h * k, position: 'relative' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: n.w, height: n.h, transform: `scale(${k})`, transformOrigin: '0 0' }}>
          <NodeCopy id={id} doc={doc} />
        </div>
      </div>
    </div>
  );
}

function LibraryList({ library, onPick }: { library?: LibraryColor[]; onPick: (c: LibraryColor) => void }) {
  return (
    <div data-paint-library className="max-h-[360px] overflow-y-auto p-2">
      {!library?.length && <div className="px-1 py-3 text-[11px] leading-relaxed text-[#8c8c8c]">This file has no colour styles or colour variables yet.</div>}
      {library?.map((c) => (
        <button key={c.id} type="button" className="flex h-6 w-full items-center gap-2 rounded-[5px] px-1.5 text-left text-[11.5px] hover:bg-[#3a3a3a]" onClick={() => onPick(c)}>
          <span className="size-4 shrink-0 rounded-[4px] ring-1 ring-white/15" style={{ background: c.color }} />
          <span className="min-w-0 flex-1 truncate">{c.name}</span>
          <span className="text-[10px] text-[#8c8c8c]">{c.kind === 'style' ? 'Style' : 'Variable'}</span>
        </button>
      ))}
    </div>
  );
}

function SwatchGrid({ swatches, onPick }: { swatches: string[]; onPick: (c: string) => void }) {
  return (
    <div className="border-t border-[#3a3a3a] p-4">
      <div className="mb-2 text-[11px] text-[#9a9a9a]">On this page</div>
      <div data-swatches className="grid grid-cols-8 gap-1.5">
        {swatches.slice(0, 32).map((c) => (
          <button key={c} type="button" title={c} className="aspect-square rounded-[4px] ring-1 ring-white/10 hover:ring-2 hover:ring-[#0D99FF]" style={{ background: c }} onClick={() => onPick(c)} />
        ))}
      </div>
    </div>
  );
}

/** A stop's hex, edited in its row (Enter commits, Escape reverts). */
function StopHex({ color, onCommit }: { color: string; onCommit: (hex: string) => void }) {
  const [t, setT] = useState(color.replace('#', '').toUpperCase());
  useEffect(() => setT(color.replace('#', '').toUpperCase()), [color]);
  const commit = () => {
    let h = t.replace('#', '').trim();
    if (/^[0-9a-f]{3}$/i.test(h)) h = h.split('').map((c) => c + c).join('');
    if (/^[0-9a-f]{6}$/i.test(h) && `#${h.toUpperCase()}` !== color.toUpperCase()) onCommit(`#${h.toUpperCase()}`);
    else setT(color.replace('#', '').toUpperCase());
  };
  return (
    <input
      aria-label="Gradient stop colour hex"
      className="w-full min-w-0 bg-transparent uppercase outline-none"
      value={t}
      data-dirty={t !== color.replace('#', '').toUpperCase() ? '1' : undefined}
      onChange={(e) => setT(e.target.value)}
      onFocus={(e) => e.currentTarget.select()}
      onBlur={commit}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Enter') e.currentTarget.blur();
        if (e.key === 'Escape') setT(color.replace('#', '').toUpperCase());
      }}
    />
  );
}
function StopPct({ value, onCommit }: { value: number; onCommit: (o: number) => void }) {
  const show = String(Math.round(value * 100));
  const [t, setT] = useState(show);
  useEffect(() => setT(show), [show]);
  return (
    <span className="flex w-[40px] shrink-0 items-center">
      <input
        aria-label="Gradient stop opacity"
        className="w-full min-w-0 bg-transparent text-right outline-none"
        value={t}
        data-dirty={t !== show ? '1' : undefined}
        onChange={(e) => setT(e.target.value)}
        onFocus={(e) => e.currentTarget.select()}
        onBlur={() => {
          const n = parseFloat(t);
          if (!isNaN(n) && Math.round(n) !== Math.round(value * 100)) onCommit(clamp(n / 100));
          else setT(show);
        }}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'Enter') e.currentTarget.blur();
          if (e.key === 'Escape') setT(show);
        }}
      />
      <span className="pl-0.5 text-[#8c8c8c]">%</span>
    </span>
  );
}

/** The stop's own picker: Custom / Libraries, the colour editor and the page's colours; no paint types. */
function NestedPicker({ left, top, stop, swatches, library, close, onChange, onLibrary, onEnd, initialTab = 'custom' }: { left: number; top: number; stop: Stop; swatches: string[]; library?: LibraryColor[]; close: () => void; onChange: (hex: string, op: number, live: boolean) => void; /** a library colour picked: a variable binds the stop */ onLibrary: (c: LibraryColor) => void; onEnd: () => void; initialTab?: 'custom' | 'libraries' }) {
  const [tab, setTab] = useState<'custom' | 'libraries'>(initialTab);
  const [q, setQ] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const [y, setY] = useState(top);
  useEffect(() => setY(Math.max(8, Math.min(top, window.innerHeight - (ref.current?.offsetHeight ?? 440) - 8))), [top, tab]);
  return (
    <div ref={ref} data-stop-picker className="fixed z-[82] flex w-[240px] flex-col rounded-[13px] bg-[#2c2c2c] text-white shadow-[0_10px_30px_rgba(0,0,0,0.5)] ring-1 ring-black/40" style={{ left, top: y }} onPointerDown={(e) => e.stopPropagation()}>
      <div className="flex h-11 items-center gap-1 border-b border-[#3a3a3a] px-2">
        {(['custom', 'libraries'] as const).map((t) => (
          <button key={t} type="button" className={`h-6 rounded-[5px] px-2 text-[11.5px] font-medium ${tab === t ? 'bg-[#3a3a3a] text-white' : 'text-[#9a9a9a] hover:text-white'}`} onClick={() => setTab(t)}>
            {t === 'custom' ? 'Custom' : 'Libraries'}
          </button>
        ))}
        <button type="button" aria-label="Close" className="ml-auto grid size-6 place-items-center rounded-[5px] text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white" onClick={close}>
          <X size={14} />
        </button>
      </div>
      {tab === 'libraries' ? (
        <>
          {/* Figma: the stop's Libraries lists colour variables (no paint styles here), search focused */}
          <div className="border-b border-[#3a3a3a] p-2">
            <input autoFocus data-stop-lib-search value={q} placeholder="Search" aria-label="Search variables" className="h-7 w-full rounded-[5px] bg-[#383838] px-2 text-[11.5px] text-white outline-none placeholder:text-[#8c8c8c] focus:ring-1 focus:ring-[#0d99ff]" onChange={(e) => setQ(e.target.value)} />
          </div>
          <LibraryList library={library?.filter((c) => c.kind === 'variable' && c.name.toLowerCase().includes(q.trim().toLowerCase()))} onPick={(c) => onLibrary(c)} />
        </>
      ) : (
        <>
          <div className="p-4">
            <ColorEditor color={stop.color} opacity={stop.opacity} onChange={(hex, op) => onChange(hex, op, true)} onEnd={onEnd} />
          </div>
          {swatches.length > 0 && <SwatchGrid swatches={swatches} onPick={(c) => (onChange(c, stop.opacity, false), onEnd())} />}
        </>
      )}
    </div>
  );
}

/** Figma's hex field in a fill row: typing edits the colour; while it is focused a list offers the typed colour,
 *  the file's colour styles that match, and "See more" (the picker on Libraries). */
export function HexCombo({ color, onChange, library, onLibrary, onSeeMore }: { color: string; onChange: (hex: string) => void; library: LibraryColor[]; onLibrary: (c: LibraryColor) => void; onSeeMore: () => void }) {
  const [t, setT] = useState(color.replace('#', '').toUpperCase());
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => setT(color.replace('#', '').toUpperCase()), [color]);
  const norm = (v: string) => {
    let h = v.replace('#', '').trim();
    if (/^[0-9a-f]{3}$/i.test(h)) h = h.split('').map((c) => c + c).join('');
    if (/^[0-9a-f]{1,2}$/i.test(h)) h = h.padStart(2, '0').repeat(3);
    return /^[0-9a-f]{6}$/i.test(h) ? `#${h.toUpperCase()}` : null;
  };
  const typed = norm(t);
  const q = t.replace('#', '').trim().toLowerCase();
  const matches = library.filter((c) => c.kind === 'style' && (!q || q === color.replace('#', '').toLowerCase() || c.name.toLowerCase().includes(q) || c.color.replace('#', '').toLowerCase().startsWith(q))).slice(0, 6);
  const items: ({ k: 'hex'; hex: string } | { k: 'lib'; c: LibraryColor } | { k: 'more' })[] = [...(typed ? [{ k: 'hex' as const, hex: typed }] : []), ...matches.map((c) => ({ k: 'lib' as const, c })), { k: 'more' as const }];
  const choose = (it: (typeof items)[number]) => {
    setOpen(false);
    if (it.k === 'hex') (it.hex !== color.toUpperCase() ? onChange(it.hex) : undefined, setT(it.hex.slice(1)));
    else if (it.k === 'lib') onLibrary(it.c);
    else onSeeMore();
    ref.current?.blur();
  };
  const r = ref.current?.closest('[data-paint-row]')?.getBoundingClientRect() ?? ref.current?.getBoundingClientRect();
  return (
    <>
      <input
        ref={ref}
        data-hex-combo
        role="combobox"
        aria-expanded={open}
        aria-label="Colour hex"
        className="w-full min-w-0 bg-transparent text-[11px] uppercase text-white outline-none"
        value={t}
        onChange={(e) => (setT(e.target.value), setOpen(true), setHi(0))}
        onFocus={(e) => (e.currentTarget.select(), setOpen(true), setHi(0))}
        onBlur={() => {
          // a click in the list commits through it (it keeps focus with preventDefault)
          setOpen(false);
          if (typed && typed !== color.toUpperCase()) onChange(typed);
          else setT(color.replace('#', '').toUpperCase());
        }}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'ArrowDown') (e.preventDefault(), setHi((hi + 1) % items.length));
          if (e.key === 'ArrowUp') (e.preventDefault(), setHi((hi - 1 + items.length) % items.length));
          if (e.key === 'Enter') {
            if (open && items[hi]) choose(items[hi]);
            else e.currentTarget.blur();
          }
          if (e.key === 'Escape') {
            // first Escape reverts the typing and closes the list; the field keeps focus
            setT(color.replace('#', '').toUpperCase());
            setOpen(false);
          }
        }}
      />
      {open && r && (
        <div data-hex-suggest className="fixed z-[85] w-[224px] rounded-[13px] bg-white py-1.5 text-[11.5px] text-[#1e1e1e] shadow-[0_6px_24px_rgba(0,0,0,0.25)] ring-1 ring-black/10" style={{ left: r.left - 8, top: r.bottom + 6 }} onPointerDown={(e) => e.preventDefault()}>
          {items.map((it, i) => (
            <div key={i}>
              {it.k === 'lib' && (i === 0 || items[i - 1].k === 'hex') && <div className="my-1.5 border-t border-[#e6e6e6]" />}
              <button type="button" data-suggest={it.k} className={`mx-1.5 flex h-7 w-[calc(100%-12px)] items-center gap-2 rounded-[6px] px-1.5 text-left ${hi === i ? 'bg-[#f0f0f0]' : ''}`} onPointerEnter={() => setHi(i)} onClick={() => choose(it)}>
                {it.k === 'hex' && <span className="size-3.5 rounded-[3px] ring-1 ring-black/15" style={{ background: it.hex }} />}
                {it.k === 'lib' && <span className="size-3.5 rounded-full ring-1 ring-black/15" style={{ background: it.c.color }} />}
                {it.k === 'more' && <span className="text-[#8c8c8c]">☰</span>}
                <span className={it.k === 'more' ? 'text-[#8c8c8c]' : ''}>{it.k === 'hex' ? it.hex : it.k === 'lib' ? it.c.name : 'See more'}</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

/** Every solid colour used on a page (fills and strokes), most used first — Figma's "On this page". */
export function pageSwatches(doc: { nodes: Record<string, { children: string[]; fills?: Paint[]; strokes?: Paint[] }>; pages: { id: string; children: string[] }[] }, pageId: string): string[] {
  const count = new Map<string, number>();
  const walk = (ids: string[]) => {
    for (const id of ids) {
      const n = doc.nodes[id];
      if (!n) continue;
      for (const p of [...(n.fills ?? []), ...(n.strokes ?? [])]) if (p.visible && p.type === 'SOLID') count.set(p.color.toUpperCase(), (count.get(p.color.toUpperCase()) ?? 0) + 1);
      walk(n.children);
    }
  };
  walk(doc.pages.find((p) => p.id === pageId)?.children ?? []);
  return [...count.entries()].sort((a, b) => b[1] - a[1]).map(([c]) => c);
}

/** The open file's colour styles and colour variables, for every simple swatch's Libraries tab. The board sets the
 *  source; with none (or an empty file) the tab is hidden rather than showing an empty branch. */
let librarySource: () => LibraryColor[] = () => [];
export function setLibrarySource(fn: () => LibraryColor[]) {
  librarySource = fn;
}

/** A swatch that opens the colour popover (solid colour) — used for every colour on the panel that isn't a fill list. */
export function SwatchPopover({ color, opacity, onPick, onOpacity, onCommit, swatches, size = 16 }: { color: string; opacity: number; onPick: (hex: string) => void; onOpacity?: (o: number) => void; onCommit?: () => void; swatches?: string[]; size?: number }) {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const paint: Paint = { id: 'swatch', type: 'SOLID', color, opacity, visible: true };
  const library = useMemo(() => (at ? librarySource() : []), [at]);
  return (
    <>
      <button
        type="button"
        data-swatch
        aria-label="Colour"
        className="relative inline-block shrink-0 cursor-pointer overflow-hidden rounded-[3px] border border-white/10"
        style={{ width: size, height: size, background: CHECKER }}
        onClick={(e) => {
          const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
          // Figma opens the picker beside the panel, level with the swatch
          const panel = (e.currentTarget as HTMLElement).closest('aside')?.getBoundingClientRect();
          setAt({ x: panel ? panel.left : r.left, y: r.top });
        }}
      >
        <span className="absolute inset-0" style={{ background: color, opacity }} />
      </button>
      {at && (
        <PaintPopover
          paint={paint}
          anchor={at}
          allowTypes={false}
          swatches={swatches ?? []}
          library={library}
          onLibrary={
            library.length
              ? (c) => {
                  if (c.color !== color) onPick(c.color);
                  if (c.opacity !== undefined && c.opacity !== opacity) onOpacity?.(c.opacity);
                  onCommit?.();
                }
              : undefined
          }
          close={() => setAt(null)}
          onEnd={() => onCommit?.()}
          onChange={(p) => {
            if (p.color && p.color !== color) onPick(p.color);
            if (p.opacity !== undefined && p.opacity !== opacity) onOpacity?.(p.opacity);
          }}
        />
      )}
    </>
  );
}


/** a darker shade of a #rrggbb colour (k = brightness kept) */
function shade(hex: string, k: number): string {
  const n = parseInt(hex.replace('#', '').slice(0, 6).padEnd(6, '0'), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * k));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
}

/** Figma's video fill preview: the video (first frame until played), play / pause in the middle, and a bar with
 *  the playhead, the time and sound; "Upload from computer" replaces the file. Playing here is a preview only:
 *  the canvas keeps showing the poster frame. */
function VideoPreview({ paint, filter, onUpload }: { paint: Paint; filter?: string; onUpload?: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const [dur, setDur] = useState(paint.duration ?? 0);
  const [muted, setMuted] = useState(true);
  useEffect(() => {
    setPlaying(false);
    setT(0);
    setDur(paint.duration ?? 0);
  }, [paint.src, paint.duration]);
  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) void v.play().then(() => setPlaying(true)).catch(() => {});
    else (v.pause(), setPlaying(false));
  };
  return (
    <div className="group relative h-[208px] overflow-hidden rounded-[6px] bg-black ring-1 ring-black/30" data-video-preview>
      {paint.src && (
        <video
          ref={ref}
          data-video-preview-el
          src={`${paint.src}#t=0.001`}
          muted={muted}
          playsInline
          preload="auto"
          loop={paint.playback?.loop !== false}
          className="absolute inset-0 size-full object-contain"
          style={{ transform: paint.rotation ? `rotate(${paint.rotation}deg)` : undefined, filter }}
          onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
          onDurationChange={(e) => isFinite(e.currentTarget.duration) && setDur(e.currentTarget.duration)}
          onPause={() => setPlaying(false)}
          onPlay={() => setPlaying(true)}
        />
      )}
      {paint.src ? (
        <>
          <button type="button" data-video-play aria-label={playing ? 'Pause' : 'Play'} aria-pressed={playing} className={`absolute left-1/2 top-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80 ${playing ? 'opacity-0 group-hover:opacity-100' : ''}`} onClick={toggle}>
            {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="translate-x-px" />}
          </button>
          <button type="button" data-video-upload className="absolute right-2 top-2 h-6 rounded-[5px] bg-[#0d99ff] px-2.5 text-[11.5px] text-white opacity-0 hover:bg-[#0b85e0] group-hover:opacity-100" onClick={onUpload}>
            Upload from computer
          </button>
          <div className="absolute inset-x-0 bottom-0 flex h-7 items-center gap-1.5 bg-gradient-to-t from-black/70 to-transparent px-2 text-[10.5px] text-white">
            <input
              type="range"
              aria-label="Playhead"
              data-video-scrub
              min={0}
              max={dur || 0}
              step={0.01}
              value={Math.min(t, dur || 0)}
              className="h-3 min-w-0 flex-1 cursor-pointer accent-white"
              onChange={(e) => {
                const v = ref.current;
                const x = parseFloat(e.target.value);
                if (v) v.currentTime = x;
                setT(x);
              }}
              onKeyDown={(e) => e.stopPropagation()}
            />
            <span data-video-time className="tabular-nums">{clock(t)} / {clock(dur)}</span>
            <button type="button" aria-label={muted ? 'Unmute' : 'Mute'} className="grid size-5 place-items-center" onClick={() => setMuted(!muted)}>
              {muted ? <VolumeX size={12} /> : <Volume2 size={12} />}
            </button>
          </div>
        </>
      ) : (
        <div className="absolute inset-0 grid place-items-center">
          <button type="button" data-video-upload className="h-6 rounded-[5px] bg-[#0d99ff] px-2.5 text-[11.5px] text-white hover:bg-[#0b85e0]" onClick={onUpload}>
            Upload from computer
          </button>
        </div>
      )}
    </div>
  );
}
