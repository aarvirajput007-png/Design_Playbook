// Figma's colour popover, as close to it as the Board can be, so muscle memory carries over:
// Custom / Libraries tabs; the paint type row (Solid, Gradient, Image); for a gradient the kind menu, the
// gradient bar with draggable stops, flip and rotate; the colour area, hue and opacity sliders, eyedropper;
// the colour model (Hex, RGB, HSL, HSB) with its fields; and the colours used on this page.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowLeftRight, Image as ImageIcon, Pipette, RotateCw, Square, X } from 'lucide-react';
import type { Paint } from './types';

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
function ColorArea({ hsv, onChange, onEnd }: { hsv: HSV; onChange: (v: HSV) => void; onEnd: () => void }) {
  const down = useDrag((x, y) => onChange({ h: hsv.h, s: x, v: 1 - y }), onEnd);
  const [r, g, b] = hsvToRgb(hsv);
  return (
    <div data-color-area className="relative h-[208px] cursor-crosshair rounded-[6px]" style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv.h} 100% 50%))` }} onPointerDown={down}>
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

function Field({ value, onCommit, width, suffix, label }: { value: string | number; onCommit: (v: string) => void; width?: number; suffix?: string; label?: string }) {
  const [v, setV] = useState(String(value));
  const cancelled = useRef(false);
  useEffect(() => setV(String(value)), [value]);
  return (
    <label className="flex h-6 min-w-0 items-center rounded-[5px] bg-[#383838] px-1.5 text-[11px] text-white" style={{ width }}>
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
export function ColorEditor({ color, opacity, onChange, onEnd }: { color: string; opacity: number; onChange: (hex: string, opacity: number) => void; onEnd: () => void }) {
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
      <ColorArea hsv={hsv} onChange={setFromHsv} onEnd={onEnd} />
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
type Stop = { pos: number; color: string; opacity: number };
function GradientBar({ stops, selected, onSelect, onChange, onEnd }: { stops: Stop[]; selected: number; onSelect: (i: number) => void; onChange: (s: Stop[]) => void; onEnd: () => void }) {
  const bar = useRef<HTMLDivElement>(null);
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
            const box = bar.current!.getBoundingClientRect();
            const move = (ev: PointerEvent) => onChange(stops.map((x, j) => (j === i ? { ...x, pos: Math.round(clamp((ev.clientX - box.left) / box.width) * 100) / 100 } : x)));
            const up = () => {
              window.removeEventListener('pointermove', move);
              window.removeEventListener('pointerup', up);
              onEnd();
            };
            window.addEventListener('pointermove', move);
            window.addEventListener('pointerup', up);
          }}
        >
          <div className="mx-auto h-full w-[14px] rounded-[4px] border-2 shadow-[0_1px_3px_rgba(0,0,0,.4)]" style={{ borderColor: i === selected ? '#0D99FF' : '#ffffff', background: rgba(s.color, 1) }} />
        </div>
      ))}
    </div>
  );
}

/* ---------- the popover ---------- */
export type PaintKind = 'SOLID' | 'GRADIENT' | 'IMAGE';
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
  kind: 'style' | 'variable';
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
  allowTypes = true,
  title,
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
  /** Solid / Gradient / Image (fills and strokes); off for a plain colour such as a shadow */
  allowTypes?: boolean;
  title?: string;
}) {
  const [tab, setTab] = useState<'custom' | 'libraries'>('custom');
  const [sel, setSel] = useState(0);
  const W = 240;
  const ref = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(anchor.y - 12);
  useEffect(() => {
    // keep the whole card on screen
    const h = ref.current?.offsetHeight ?? 560;
    setTop(Math.max(8, Math.min(anchor.y - 12, window.innerHeight - h - 8)));
  }, [anchor.y, tab, paint.type, paint.gradient]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        // an unfinished edit in one of the picker's fields: Escape cancels that edit (the field reverts) and
        // the picker stays open, as in Figma; with nothing pending, Escape closes the picker
        const t = e.target as HTMLElement | null;
        if (t instanceof HTMLInputElement && ref.current?.contains(t) && t.dataset.dirty === '1') return;
        e.stopImmediatePropagation();
        onEnd();
        close();
      }
      // Delete / Backspace removes the selected gradient stop (not the layer), as in Figma
      if ((e.key === 'Delete' || e.key === 'Backspace') && paint.type === 'LINEAR' && !(e.target instanceof HTMLInputElement)) {
        const st = stopsOfPaint(paint);
        if (st.length > 1) {
          e.preventDefault();
          e.stopImmediatePropagation();
          const next = st.filter((_, j) => j !== sel);
          onChange({ stops: next, color: next[0].color, to: next[next.length - 1].color }, false);
          setSel(0);
        }
      }
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, [close, onEnd, onChange, paint, sel]);
  const type: PaintKind = paint.type === 'LINEAR' ? 'GRADIENT' : paint.type === 'IMAGE' ? 'IMAGE' : 'SOLID';
  const stops = stopsOfPaint(paint);
  const cur = stops[Math.min(sel, stops.length - 1)];
  // stops keep their own alpha; the paint's opacity (the row's %) is left as it is
  const setStops = (next: Stop[], live: boolean) => onChange({ stops: next, color: [...next].sort((a, b) => a.pos - b.pos)[0].color, to: [...next].sort((a, b) => a.pos - b.pos)[next.length - 1].color }, live);
  const setType = (t: PaintKind) => {
    if (t === type) return;
    if (t === 'IMAGE') return onPickImage?.();
    if (t === 'SOLID') onChange({ type: 'SOLID', color: cur?.color ?? paint.color, opacity: cur?.opacity ?? paint.opacity }, false);
    else onChange({ type: 'LINEAR', gradient: 'LINEAR', angle: 180, stops: [{ pos: 0, color: paint.color, opacity: 1 }, { pos: 1, color: shade(paint.color, 0.6), opacity: 1 }], opacity: paint.opacity }, false);
    setSel(0);
  };
  const box: CSSProperties = { left: Math.max(8, anchor.x - W - 16), top, width: W };
  const TypeBtn = ({ t, label, children }: { t: PaintKind; label: string; children: ReactNode }) => (
    <button type="button" data-paint-type={t} title={label} aria-label={label} aria-pressed={type === t} className={`grid size-6 place-items-center rounded-[5px] ${type === t ? 'bg-[#4a4a4a] text-white' : 'text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white'}`} onClick={() => setType(t)}>
      {children}
    </button>
  );
  return (
    <>
      <div className="fixed inset-0 z-[80]" onPointerDown={() => (onEnd(), close())} />
      <div ref={ref} data-paint-popover className="fixed z-[81] flex flex-col rounded-[13px] bg-[#2c2c2c] text-white shadow-[0_10px_30px_rgba(0,0,0,0.5)] ring-1 ring-black/40" style={box} onPointerDown={(e) => e.stopPropagation()}>
        {/* header: Custom / Libraries, close */}
        <div className="flex h-11 items-center gap-1 border-b border-[#3a3a3a] px-2">
          {(['custom', 'libraries'] as const).map((t) => (
            <button key={t} type="button" className={`h-7 rounded-[6px] px-2 text-[11.5px] font-medium ${tab === t ? 'bg-[#3a3a3a] text-white' : 'text-[#9a9a9a] hover:text-white'}`} onClick={() => setTab(t)}>
              {t === 'custom' ? 'Custom' : 'Libraries'}
            </button>
          ))}
          {title && <span className="ml-1 truncate text-[11px] text-[#8c8c8c]">{title}</span>}
          <button type="button" aria-label="Close" className="ml-auto grid size-6 place-items-center rounded-[5px] text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white" onClick={() => (onEnd(), close())}>
            <X size={14} />
          </button>
        </div>
        {tab === 'libraries' ? (
          <div data-paint-library className="max-h-[360px] overflow-y-auto p-2">
            {!library?.length && <div className="px-1 py-3 text-[11px] leading-relaxed text-[#8c8c8c]">This file has no colour styles or colour variables yet.</div>}
            {library?.map((c) => (
              <button key={c.id} type="button" className="flex h-6 w-full items-center gap-2 rounded-[5px] px-1.5 text-left text-[11.5px] hover:bg-[#3a3a3a]" onClick={() => (onLibrary?.(c), close())}>
                <span className="size-4 shrink-0 rounded-[4px] ring-1 ring-white/15" style={{ background: c.color }} />
                <span className="min-w-0 flex-1 truncate">{c.name}</span>
                <span className="text-[10px] text-[#8c8c8c]">{c.kind === 'style' ? 'Style' : 'Variable'}</span>
              </button>
            ))}
          </div>
        ) : (
          <>
            {allowTypes && (
              <div className="flex items-center gap-1 border-b border-[#3a3a3a] px-2 py-1.5">
                <TypeBtn t="SOLID" label="Solid">
                  <Square size={14} fill="currentColor" />
                </TypeBtn>
                <TypeBtn t="GRADIENT" label="Gradient">
                  <span className="size-[14px] rounded-[3px]" style={{ background: 'linear-gradient(135deg, currentColor, transparent)', border: '1.5px solid currentColor' }} />
                </TypeBtn>
                {onPickImage && (
                  <TypeBtn t="IMAGE" label="Image">
                    <ImageIcon size={15} />
                  </TypeBtn>
                )}
              </div>
            )}
            <div className="flex flex-col gap-3 p-4">
              {type === 'GRADIENT' && (
                <>
                  <div className="flex items-center gap-1">
                    <select data-gradient-kind aria-label="Gradient type" className="h-6 flex-1 cursor-pointer rounded-[5px] border border-transparent bg-[#383838] px-1.5 text-[11.5px] text-white outline-none hover:border-[#4a4a4a]" value={paint.gradient ?? 'LINEAR'} onChange={(e) => onChange({ gradient: e.target.value as Paint['gradient'], ...(e.target.value !== 'LINEAR' && !paint.center ? { center: { x: 0.5, y: 0.5 }, radius: { x: 0.5, y: 0.5 } } : {}) }, false)} onKeyDown={(e) => e.stopPropagation()}>
                      {GRAD_KINDS.map((k) => (
                        <option key={k.id} value={k.id}>
                          {k.label}
                        </option>
                      ))}
                    </select>
                    <button type="button" title="Flip" aria-label="Flip gradient" className="grid size-6 place-items-center rounded-[5px] text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white" onClick={() => setStops(stops.map((s) => ({ ...s, pos: Math.round((1 - s.pos) * 100) / 100 })), false)}>
                      <ArrowLeftRight size={14} />
                    </button>
                    <button type="button" title="Rotate 90°" aria-label="Rotate gradient" className="grid size-6 place-items-center rounded-[5px] text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white" onClick={() => onChange({ angle: (((paint.angle ?? (paint.gradient === 'LINEAR' || !paint.gradient ? 180 : 0)) + 90) % 360) }, false)}>
                      <RotateCw size={14} />
                    </button>
                  </div>
                  <GradientBar stops={stops} selected={Math.min(sel, stops.length - 1)} onSelect={setSel} onChange={(s) => setStops(s, true)} onEnd={onEnd} />
                </>
              )}
              {type === 'IMAGE' ? (
                <div className="flex flex-col gap-2">
                  <div className="h-[140px] rounded-[6px] bg-cover bg-center ring-1 ring-black/30" style={{ background: paint.src ? `center / cover no-repeat url("${paint.src}")` : CHECKER }} />
                  <div className="flex items-center gap-1.5">
                    <select aria-label="Image fit" className="h-6 flex-1 cursor-pointer rounded-[5px] bg-[#383838] px-1.5 text-[11.5px] text-white outline-none" value={paint.fit ?? 'FILL'} onChange={(e) => onChange({ fit: e.target.value as Paint['fit'] }, false)} onKeyDown={(e) => e.stopPropagation()}>
                      <option value="FILL">Fill</option>
                      <option value="FIT">Fit</option>
                    </select>
                    <button type="button" className="h-6 rounded-[5px] bg-[#383838] px-2.5 text-[11.5px] hover:bg-[#444]" onClick={onPickImage}>
                      Choose image…
                    </button>
                  </div>
                </div>
              ) : (
                <ColorEditor
                  color={type === 'GRADIENT' ? cur.color : paint.color}
                  opacity={type === 'GRADIENT' ? cur.opacity : paint.opacity}
                  onChange={(hex, op) => (type === 'GRADIENT' ? setStops(stops.map((s, j) => (j === Math.min(sel, stops.length - 1) ? { ...s, color: hex, opacity: op } : s)), true) : onChange({ color: hex, opacity: op, var: undefined }, true))}
                  onEnd={onEnd}
                />
              )}
            </div>
            {swatches.length > 0 && type !== 'IMAGE' && (
              <div className="border-t border-[#3a3a3a] p-4">
                <div className="mb-2 text-[11px] text-[#9a9a9a]">On this page</div>
                <div data-swatches className="grid grid-cols-8 gap-1.5">
                  {swatches.slice(0, 32).map((c) => (
                    <button
                      key={c}
                      type="button"
                      title={c}
                      className="aspect-square rounded-[4px] ring-1 ring-white/10 hover:ring-2 hover:ring-[#0D99FF]"
                      style={{ background: c }}
                      onClick={() => {
                        if (type === 'GRADIENT') setStops(stops.map((s, j) => (j === Math.min(sel, stops.length - 1) ? { ...s, color: c } : s)), false);
                        else onChange({ color: c, var: undefined }, false);
                        onEnd();
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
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

/** A swatch that opens the colour popover (solid colour) — used for every colour on the panel that isn't a fill list. */
export function SwatchPopover({ color, opacity, onPick, onOpacity, onCommit, swatches, size = 16 }: { color: string; opacity: number; onPick: (hex: string) => void; onOpacity?: (o: number) => void; onCommit?: () => void; swatches?: string[]; size?: number }) {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const paint: Paint = { id: 'swatch', type: 'SOLID', color, opacity, visible: true };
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
