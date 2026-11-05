// Figma's font browser and variable-font panel: a floating card beside the Design panel with search, a source
// filter, every family shown in its own face, and a check on the current one; the axes card edits each axis.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, Check, Search, X, XCircle } from 'lucide-react';
import { AXIS_NAME, FONT_CATALOG, fontEntry, loadFont, pushRecentFont, recentFonts, type FontEntry } from './fonts';

type Filter = 'all' | 'recent' | 'variable' | FontEntry['cat'];
const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All fonts' },
  { value: 'recent', label: 'Recently used' },
  { value: 'variable', label: 'Variable fonts' },
  { value: 'sans', label: 'Sans serif' },
  { value: 'serif', label: 'Serif' },
  { value: 'mono', label: 'Monospace' },
  { value: 'display', label: 'Display' },
  { value: 'hand', label: 'Handwriting' },
  { value: 'system', label: 'System fonts' },
];

/** The card's position: left of the panel, level with the field that opened it (Figma). */
function useCardPos(anchor: { x: number; y: number }, w: number, ref: React.RefObject<HTMLDivElement | null>) {
  const [top, setTop] = useState(anchor.y);
  useLayoutEffect(() => {
    const h = ref.current?.offsetHeight ?? 440;
    setTop(Math.max(8, Math.min(anchor.y - 40, window.innerHeight - h - 8)));
  }, [anchor.y, ref]);
  return { left: Math.max(8, anchor.x - w - 8), top };
}

export function FontPicker({ current, anchor, close, onPick }: { current: string; anchor: { x: number; y: number }; close: () => void; onPick: (family: string) => void }) {
  const W = 240;
  const ref = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState(current);
  const [touched, setTouched] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const pos = useCardPos(anchor, W, ref);
  const missing = !fontEntry(current);
  const list = useMemo(() => {
    const recent = recentFonts();
    let l = FONT_CATALOG;
    if (filter === 'recent') l = recent.map((f) => fontEntry(f)).filter((f): f is FontEntry => !!f);
    else if (filter === 'variable') l = l.filter((f) => f.variable || f.axes.length);
    else if (filter !== 'all') l = l.filter((f) => f.cat === filter);
    // the search starts as the current family (selected, like Figma) and doesn't filter until typed into
    const s = touched ? q.trim().toLowerCase() : '';
    return s ? l.filter((f) => f.family.toLowerCase().includes(s)) : l;
  }, [filter, q, touched]);
  const [hi, setHi] = useState(() => Math.max(0, FONT_CATALOG.findIndex((f) => f.family === current)));
  useEffect(() => {
    input.current?.focus();
    input.current?.select();
  }, []);
  // the current family scrolled into view on open
  useEffect(() => {
    listRef.current?.querySelector('[data-font-current]')?.scrollIntoView({ block: 'center' });
  }, []);
  useEffect(() => {
    if (touched) setHi(0);
  }, [q, filter, touched]);
  // load the faces of the rows in view so each name previews in its own font
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && loadFont((e.target as HTMLElement).dataset.fontRow!)), { root: el });
    el.querySelectorAll<HTMLElement>('[data-font-row]').forEach((r) => io.observe(r));
    return () => io.disconnect();
  }, [list]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      close();
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, [close]);
  const pick = (f: string) => {
    loadFont(f);
    pushRecentFont(f);
    onPick(f);
    close();
  };
  return createPortal(
    <>
      <div className="fixed inset-0 z-[79]" onPointerDown={close} />
      <div
        ref={ref}
        data-font-picker
        data-board-popover
        data-overlay-ui
        className="fixed z-[80] flex max-h-[min(470px,calc(100vh-16px))] flex-col rounded-[13px] bg-[#2c2c2c] text-white shadow-[0_10px_30px_rgba(0,0,0,0.5)] ring-1 ring-black/40"
        style={{ ...pos, width: W }}
        onPointerDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <div className="flex h-11 shrink-0 items-center border-b border-[#3a3a3a] pl-4 pr-2 text-[11px] font-semibold">
          Fonts
          <button aria-label="Close" className="ml-auto grid size-6 place-items-center rounded-[5px] text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white" onClick={close}>
            <X size={14} />
          </button>
        </div>
        <div className="flex shrink-0 flex-col gap-2 border-b border-[#3a3a3a] p-2">
          <label className="flex h-7 items-center gap-1.5 rounded-[5px] border border-[#0D99FF] px-2">
            <Search size={12} className="shrink-0 text-[#b3b3b3]" />
            <input
              ref={input}
              data-font-search
              className="min-w-0 flex-1 bg-transparent text-[11px] text-white outline-none placeholder:text-[#8c8c8c]"
              placeholder="Search fonts"
              value={q}
              onChange={(e) => (setQ(e.target.value), setTouched(true))}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') (e.preventDefault(), setHi((h) => Math.min(list.length - 1, h + 1)));
                if (e.key === 'ArrowUp') (e.preventDefault(), setHi((h) => Math.max(0, h - 1)));
                if (e.key === 'Enter' && list[hi]) pick(list[hi].family);
              }}
            />
            {q && (
              <button aria-label="Clear search" className="text-[#b3b3b3] hover:text-white" onClick={() => (setQ(''), setTouched(true), input.current?.focus())}>
                <XCircle size={12} />
              </button>
            )}
          </label>
          <select data-font-filter className="h-7 cursor-pointer rounded-[5px] border border-[#444] bg-transparent px-2 text-[11px] text-white outline-none" value={filter} onChange={(e) => setFilter(e.target.value as Filter)}>
            {FILTERS.map((f) => (
              <option key={f.value} value={f.value} className="bg-[#2c2c2c]">
                {f.label}
              </option>
            ))}
          </select>
        </div>
        <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto py-1">
          {missing && !touched && filter === 'all' && (
            <div data-font-missing className="flex h-8 items-center gap-2 px-3 text-[12px] text-[#FBC56B]" title="This font isn't available here; the canvas shows a fallback">
              <AlertTriangle size={12} /> {current} <span className="ml-auto text-[10.5px] text-[#8c8c8c]">Missing</span>
            </div>
          )}
          {list.length === 0 && (
            <div data-font-empty className="px-4 py-6 text-center text-[11px] leading-relaxed text-[#8c8c8c]">
              No fonts match “{q.trim()}”
            </div>
          )}
          {list.map((f, i) => (
            <button
              key={f.family}
              data-font-row={f.family}
              {...(f.family === current ? { 'data-font-current': '' } : {})}
              className="flex h-8 w-full items-center gap-2 pr-3 text-left"
              style={{ background: i === hi ? '#3a3a3a' : undefined }}
              onMouseEnter={() => setHi(i)}
              onClick={() => pick(f.family)}
            >
              <span className="grid w-7 shrink-0 place-items-center">{f.family === current && <Check size={12} />}</span>
              <span className="min-w-0 flex-1 truncate text-[15px]" style={{ fontFamily: `"${f.family}", ui-sans-serif` }}>
                {f.family}
              </span>
              {(f.variable || f.axes.length > 0) && <span className="shrink-0 text-[9.5px] uppercase tracking-wide text-[#8c8c8c]">var</span>}
            </button>
          ))}
        </div>
      </div>
    </>,
    document.body,
  );
}

/** Figma's variable-font card: a slider and value per axis; optical size can follow the font size (Auto). */
export function AxesCard({ family, weight, axes, fontSize, anchor, close, onChange, onCommit }: { family: string; weight: number; axes: Record<string, number> | undefined; fontSize: number; anchor: { x: number; y: number }; close: () => void; onChange: (patch: { fontWeight?: number; fontAxes?: Record<string, number> | undefined }) => void; onCommit: () => void }) {
  const W = 240;
  const ref = useRef<HTMLDivElement>(null);
  const pos = useCardPos(anchor, W, ref);
  const f = fontEntry(family);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      close();
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, [close]);
  if (!f) return null;
  const wr = f.variable ? { tag: 'wght', min: Math.min(...f.weights), max: Math.max(...f.weights), def: 400 } : null;
  const list = [...(wr ? [wr] : []), ...f.axes];
  const setAxis = (tag: string, v: number | undefined) => {
    if (tag === 'wght') return onChange({ fontWeight: v ?? 400 });
    const next = { ...(axes ?? {}) };
    if (v === undefined) delete next[tag];
    else next[tag] = v;
    onChange({ fontAxes: Object.keys(next).length ? next : undefined });
  };
  return createPortal(
    <>
      <div className="fixed inset-0 z-[79]" onPointerDown={() => (onCommit(), close())} />
      <div ref={ref} data-font-axes data-board-popover data-overlay-ui className="fixed z-[80] flex max-h-[min(560px,calc(100vh-16px))] flex-col overflow-hidden rounded-[13px] bg-[#2c2c2c] text-white shadow-[0_10px_30px_rgba(0,0,0,0.5)] ring-1 ring-black/40" style={{ ...pos, width: W }} onPointerDown={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
        <div className="flex h-11 shrink-0 items-center border-b border-[#3a3a3a] pl-4 pr-2 text-[11px] font-semibold">
          Variable font
          <button
            className="ml-auto mr-1 h-6 rounded-[5px] px-2 text-[10.5px] font-normal text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white"
            title="Reset every axis to the font's default"
            onClick={() => (onChange({ fontWeight: 400, fontAxes: undefined }), onCommit())}
          >
            Reset
          </button>
          <button aria-label="Close" className="grid size-6 place-items-center rounded-[5px] text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white" onClick={() => (onCommit(), close())}>
            <X size={14} />
          </button>
        </div>
        <div className="flex min-h-0 flex-col gap-3 overflow-y-auto px-4 py-3">
          {list.map((a) => {
            const auto = a.tag === 'opsz' && axes?.opsz == null;
            const v = a.tag === 'wght' ? weight : (axes?.[a.tag] ?? (a.tag === 'opsz' ? Math.min(a.max, Math.max(a.min, fontSize)) : a.def));
            const step = a.max - a.min <= 2 ? 0.01 : 1;
            return (
              <div key={a.tag} data-axis={a.tag} className="flex flex-col gap-1 text-[11px]">
                <div className="flex items-center">
                  <span className="text-[#e6e6e6]">{AXIS_NAME[a.tag] ?? a.tag}</span>
                  {a.tag === 'opsz' && (
                    <label className="ml-2 flex items-center gap-1 text-[10.5px] text-[#b3b3b3]" title="Optical size follows the font size">
                      <input type="checkbox" checked={auto} onChange={(e) => (setAxis('opsz', e.target.checked ? undefined : v), onCommit())} /> Auto
                    </label>
                  )}
                  <input
                    className="ml-auto h-6 w-[52px] rounded-[5px] bg-[#383838] px-1.5 text-right text-[11px] text-white outline-none focus:ring-1 focus:ring-[#0D99FF] disabled:opacity-50"
                    value={Math.round(v * 100) / 100}
                    disabled={auto}
                    onChange={(e) => {
                      const x = parseFloat(e.target.value);
                      if (!isNaN(x)) setAxis(a.tag, Math.min(a.max, Math.max(a.min, x)));
                    }}
                    onBlur={onCommit}
                    onKeyDown={(e) => e.key === 'Enter' && (e.currentTarget.blur())}
                  />
                </div>
                <input type="range" className="w-full accent-[#0D99FF] disabled:opacity-40" min={a.min} max={a.max} step={step} value={v} disabled={auto} onChange={(e) => setAxis(a.tag, parseFloat(e.target.value))} onPointerUp={onCommit} />
                <div className="flex justify-between text-[9.5px] text-[#8c8c8c]">
                  <span>{a.min}</span>
                  <span>{a.max}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>,
    document.body,
  );
}
