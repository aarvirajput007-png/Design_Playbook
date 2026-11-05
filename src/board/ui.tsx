import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { SwatchPopover } from './ColorPicker';
import { Minus, Plus } from 'lucide-react';

/* Figma-dark panel primitives */

/** Only real text entry should swallow shortcuts — a focused checkbox, select or button must not. */
export function isTextEntry(t: EventTarget | null): boolean {
  const el = t as HTMLElement | null;
  if (!el || !el.tagName) return false;
  if (el.isContentEditable || el.tagName === 'TEXTAREA') return true;
  if (el.tagName !== 'INPUT') return false;
  const type = (el as HTMLInputElement).type;
  return ['text', 'number', 'search', 'email', 'url', 'password', 'tel', ''].includes(type);
}

export const C = {
  panel: '#2C2C2C',
  panel2: '#383838',
  line: '#444444',
  text: '#FFFFFF',
  sub: '#B3B3B3',
  faint: '#8C8C8C',
  blue: '#0D99FF',
  purple: '#9747FF',
  hover: '#3A3A3A',
  field: '#383838',
};

/** "100*2", "50+12" — Figma lets you type maths into any number field. */
export function evalNumber(raw: string): number | null {
  const s = raw.replace(/,/g, '.').replace(/%/g, '').trim();
  if (!s) return null;
  if (!/^[\d+\-*/().\s]+$/.test(s)) return null;
  try {
    const v = Function(`"use strict"; return (${s});`)();
    return typeof v === 'number' && isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

const fmt = (v: number, decimals = 2) => {
  const k = 10 ** decimals;
  return String(Math.round(v * k) / k);
};

export function NumField({
  label,
  value,
  onChange,
  onCommit,
  min,
  max,
  step = 1,
  suffix,
  width,
  title,
  disabled,
  decimals = 2,
  mixed,
  right,
  onEquals,
}: {
  label?: ReactNode;
  value: number;
  onChange: (v: number) => void; // live (scrub)
  onCommit?: () => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  width?: number | string;
  title?: string;
  disabled?: boolean;
  decimals?: number;
  mixed?: boolean;
  /** extra control inside the field, e.g. the Hug / Fill menu */
  right?: ReactNode;
  /** Figma: pressing = in a number field opens the variable picker */
  onEquals?: () => void;
}) {
  const [text, setText] = useState(mixed ? '' : fmt(value, decimals));
  const [focus, setFocus] = useState(false);
  // sync before paint so a value changed elsewhere (find & replace, undo) never shows stale
  useLayoutEffect(() => {
    if (!focus) setText(mixed ? '' : fmt(value, decimals));
  }, [value, focus, mixed, decimals]);
  const clamp = (v: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, v));
  const scrub = useRef<{ x: number; v: number } | null>(null);
  const commit = () => {
    const v = evalNumber(text);
    if (v !== null) onChange(clamp(v));
    else setText(mixed ? '' : fmt(value, decimals));
    onCommit?.();
  };
  return (
    <label
      className="group flex h-7 min-w-0 items-center gap-1 rounded-[5px] border border-transparent px-1.5 text-[11px] hover:border-[#4a4a4a] focus-within:!border-[#0D99FF]"
      style={{ background: C.field, width, opacity: disabled ? 0.4 : 1 }}
      title={title}
    >
      {label !== undefined && (
        <span
          className="flex w-4 shrink-0 cursor-ew-resize select-none items-center justify-center text-[11px]"
          style={{ color: C.faint }}
          onPointerDown={(e) => {
            if (disabled) return;
            e.preventDefault();
            (e.target as HTMLElement).setPointerCapture(e.pointerId);
            scrub.current = { x: e.clientX, v: mixed ? 0 : value };
          }}
          onPointerMove={(e) => {
            if (!scrub.current) return;
            const dv = Math.round((e.clientX - scrub.current.x) / 2) * step * (e.shiftKey ? 10 : 1);
            onChange(clamp(scrub.current.v + dv));
          }}
          onPointerUp={() => {
            if (scrub.current) onCommit?.();
            scrub.current = null;
          }}
        >
          {label}
        </span>
      )}
      <input
        className="w-full min-w-[30px] flex-1 bg-transparent text-[11px] text-white outline-none placeholder:text-[#8C8C8C]"
        value={text}
        placeholder={mixed ? 'Mixed' : undefined}
        disabled={disabled}
        onChange={(e) => setText(e.target.value)}
        onFocus={(e) => {
          setFocus(true);
          e.currentTarget.select();
        }}
        onBlur={() => {
          setFocus(false);
          commit();
        }}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === '=' && onEquals) {
            e.preventDefault();
            onEquals();
            return;
          }
          if (e.key === 'Enter') (e.currentTarget as HTMLInputElement).blur();
          if (e.key === 'Escape') {
            setText(fmt(value, decimals));
            (e.currentTarget as HTMLInputElement).blur();
          }
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            const base = evalNumber(text) ?? value;
            const nv = clamp(base + (e.key === 'ArrowUp' ? 1 : -1) * step * (e.shiftKey ? 10 : 1));
            setText(fmt(nv, decimals));
            onChange(nv);
            onCommit?.();
          }
        }}
      />
      {suffix && <span style={{ color: C.faint }}>{suffix}</span>}
      {right}
    </label>
  );
}

export function TextField({ value, onCommit, placeholder, className }: { value: string; onCommit: (v: string) => void; placeholder?: string; className?: string }) {
  const [t, setT] = useState(value);
  useEffect(() => setT(value), [value]);
  return (
    <input
      className={`h-7 w-full min-w-0 rounded-[5px] border border-transparent px-2 text-[11px] text-white outline-none hover:border-[#4a4a4a] focus:!border-[#0D99FF] ${className ?? ''}`}
      style={{ background: C.field }}
      value={t}
      placeholder={placeholder}
      onChange={(e) => setT(e.target.value)}
      onBlur={() => t !== value && onCommit(t)}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Enter') (e.currentTarget as HTMLInputElement).blur();
        if (e.key === 'Escape') setT(value);
      }}
    />
  );
}

export function HexField({ color, onChange }: { color: string; onChange: (hex: string) => void }) {
  const [t, setT] = useState(color.replace('#', '').toUpperCase());
  useEffect(() => setT(color.replace('#', '').toUpperCase()), [color]);
  const commit = () => {
    let h = t.replace('#', '').trim();
    if (/^[0-9a-f]{3}$/i.test(h)) h = h.split('').map((c) => c + c).join('');
    if (/^[0-9a-f]{1,2}$/i.test(h)) h = h.padStart(2, '0').repeat(3);
    if (/^[0-9a-f]{6}$/i.test(h)) onChange(`#${h.toUpperCase()}`);
    else setT(color.replace('#', '').toUpperCase());
  };
  return (
    <input
      className="w-full min-w-0 bg-transparent text-[11px] uppercase text-white outline-none"
      value={t}
      onChange={(e) => setT(e.target.value)}
      onFocus={(e) => e.currentTarget.select()}
      onBlur={commit}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Enter') (e.currentTarget as HTMLInputElement).blur();
        // Escape cancels the edit: back to the stored colour
        if (e.key === 'Escape') setT(color.replace('#', '').toUpperCase());
      }}
    />
  );
}

export function Swatch({ color, opacity = 1, image, onPick, onCommit, onOpacity }: { color: string; opacity?: number; image?: string; onPick?: (hex: string) => void; /** the picker closed: a live pick becomes one undoable edit */ onCommit?: () => void; onOpacity?: (o: number) => void }) {
  // Figma's colour popover, not the browser's colour input
  if (onPick && !image) return <SwatchPopover color={color.length === 7 ? color : '#000000'} opacity={opacity} onPick={onPick} onOpacity={onOpacity} onCommit={onCommit} />;
  return <SwatchStatic color={color} opacity={opacity} image={image} />;
}

function SwatchStatic({ color, opacity = 1, image, onPick, onCommit }: { color: string; opacity?: number; image?: string; onPick?: (hex: string) => void; onCommit?: () => void }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    // React's onChange is the picker's every move; the native change event is the picker closing
    const el = ref.current;
    if (!el || !onCommit) return;
    const done = () => onCommit();
    el.addEventListener('change', done);
    el.addEventListener('blur', done);
    return () => {
      el.removeEventListener('change', done);
      el.removeEventListener('blur', done);
    };
  }, [onCommit]);
  return (
    <label className="relative inline-block size-4 shrink-0 cursor-pointer overflow-hidden rounded-[3px] border border-white/10" style={{ background: 'repeating-conic-gradient(#666 0% 25%, #999 0% 50%) 50% / 6px 6px' }}>
      <span className="absolute inset-0" style={{ background: image ? `center / cover url("${image}")` : color, opacity: image ? 1 : opacity }} />
      {onPick && !image && <input ref={ref} type="color" className="absolute inset-0 cursor-pointer opacity-0" value={color.length === 7 ? color : '#000000'} onChange={(e) => onPick(e.target.value.toUpperCase())} />}
    </label>
  );
}

export function Section({ title, children, actions, onTitleClick, onAdd }: { title: string; children?: ReactNode; actions?: ReactNode; onTitleClick?: () => void; onAdd?: () => void }) {
  // an empty section (no fill, no stroke…) adds one when you click anywhere on its row, like Figma
  return (
    <div className="border-b px-4 pb-3 pt-3" style={{ borderColor: C.line }}>
      <div
        className={`flex h-6 items-center justify-between ${onAdd ? '-mx-2 cursor-pointer rounded-[5px] px-2 hover:bg-[#333]' : ''}`}
        onClick={onAdd ? (e) => ((e.target as HTMLElement).closest('button:not([data-section-title])') ? undefined : onAdd()) : undefined}
      >
        <button data-section-title className="text-[11px] font-semibold text-white" onClick={onTitleClick} style={{ cursor: onTitleClick ? 'pointer' : 'default' }}>
          {title}
        </button>
        <div className="flex items-center gap-0.5">{actions}</div>
      </div>
      {children && <div className="mt-2 flex flex-col gap-2">{children}</div>}
    </div>
  );
}

export function IconBtn({ children, onClick, active, title, disabled, className }: { children: ReactNode; onClick?: () => void; active?: boolean; title?: string; disabled?: boolean; className?: string }) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={`grid h-7 min-w-7 place-items-center rounded-[5px] px-1 text-[#e6e6e6] transition-colors hover:bg-[#3a3a3a] disabled:opacity-30 disabled:hover:bg-transparent ${className ?? ''}`}
      style={active ? { background: '#4a4a4a', color: '#fff' } : undefined}
    >
      {children}
    </button>
  );
}

export const AddBtn = ({ onClick, title }: { onClick: () => void; title: string }) => (
  <IconBtn onClick={onClick} title={title}>
    <Plus size={14} />
  </IconBtn>
);
export const RemoveBtn = ({ onClick, title }: { onClick: () => void; title: string }) => (
  <IconBtn onClick={onClick} title={title}>
    <Minus size={14} />
  </IconBtn>
);

export function Select<T extends string | number>({ value, options, onChange, width, mixed }: { value: T; options: { value: T; label: string; disabled?: boolean }[]; onChange: (v: T) => void; width?: number | string; mixed?: boolean }) {
  return (
    <select
      className="h-7 min-w-0 cursor-pointer appearance-none rounded-[5px] border border-transparent px-2 text-[11px] text-white outline-none hover:border-[#4a4a4a] focus:!border-[#0D99FF]"
      style={{ background: `${C.field} url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='%23b3b3b3' stroke-width='2.5'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 6px center`, width, paddingRight: 18 }}
      value={mixed ? '__mixed' : String(value)}
      onChange={(e) => {
        const o = options.find((x) => String(x.value) === e.target.value);
        if (o) onChange(o.value);
      }}
      onKeyDown={(e) => e.stopPropagation()}
    >
      {mixed && <option value="__mixed">Mixed</option>}
      {options.map((o) => (
        <option key={String(o.value)} value={String(o.value)} disabled={o.disabled}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return <span className="ml-auto pl-6 text-[11px] tracking-wide text-[#8C8C8C]">{children}</span>;
}

/** Small grey label above a group of fields (UI3: "Alignment", "Position", "Rotation"…). */
export function Sub({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="-mb-1 flex items-center text-[11px] text-[#9a9a9a]">
      {children}
      {right && <span className="ml-auto">{right}</span>}
    </div>
  );
}

/** Joined button group on a shared field background. */
export function Seg({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={`flex h-7 items-stretch overflow-hidden rounded-[5px] bg-[#383838] ${className ?? ''}`}>{children}</div>;
}

export function SegBtn({ children, onClick, active, title, disabled }: { children: ReactNode; onClick?: () => void; active?: boolean; title?: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className="grid flex-1 place-items-center px-1.5 text-[#e6e6e6] transition-colors hover:bg-[#444] disabled:opacity-30 disabled:hover:bg-transparent"
      style={active ? { background: '#1E1E1E', boxShadow: 'inset 0 0 0 1px #555', borderRadius: 5, color: '#fff' } : undefined}
    >
      {children}
    </button>
  );
}
