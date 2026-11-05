/**
 * Figma's prototype controls, copied for muscle memory: the dropdown menus (trigger, action, position, collection,
 * mode, device), the Easing popover with its curve graph and preview, the overlay settings an interaction owns,
 * the expression builder (Set variable / Conditional), the variable target search, the device settings and the
 * flow starting point row. Used by the Interaction card and the Prototype tab.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Ban,
  Bold,
  Check,
  ChevronDown,
  Clock,
  Copy,
  FileText,
  FlipHorizontal,
  Gamepad2,
  Hand,
  Hash,
  Link,
  List,
  ListOrdered,
  LogIn,
  LogOut,
  Minus,
  MousePointerClick,
  Move,
  Pointer,
  RectangleHorizontal,
  RectangleVertical,
  Search,
  Timer,
  ToggleRight,
  Type,
  X,
  Spline,
} from 'lucide-react';
import { DEVICES, EASINGS, TRIGGERS, deviceOf, exprError, springFrames, springOf } from './proto';
import type { BPage, Easing, OverlaySettings, Spring, Transition, TriggerType } from './types';
import { groupOf, isColor, leafOf, type VarStore, type VarType, type VarValue, type Variable } from './vars';
import { SwatchPopover } from './ColorPicker';
import { C, HexField, NumField, TextField } from './ui';

/* ---------- a floating surface: portalled, fixed, Escape closes it before the card or canvas hear it ---------- */

function useEscape(open: boolean, close: () => void) {
  const ref = useRef(close);
  ref.current = close;
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopImmediatePropagation();
      ref.current();
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, [open]);
}

/** Where a surface of `w`×`h` opens for a trigger rect: below it (or above when there's no room), kept on screen. */
function place(r: DOMRect, w: number, h: number, side: 'below' | 'left' = 'below') {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  if (side === 'left') {
    const x = Math.max(8, r.left - w - 8);
    const y = Math.max(8, Math.min(vh - h - 8, r.top - 12));
    return { x, y };
  }
  let x = Math.min(r.left, vw - w - 8);
  let y = r.bottom + 4;
  if (y + h > vh - 8) y = r.top - h - 4;
  y = Math.max(8, Math.min(y, vh - h - 8));
  x = Math.max(8, x);
  return { x, y };
}

export function Floating({ anchor, close, width, children, side = 'below', title, label }: { anchor: DOMRect; close: () => void; width: number; children: ReactNode; side?: 'below' | 'left'; title?: string; label?: string }) {
  useEscape(true, close);
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(() => place(anchor, width, 200, side));
  useLayoutEffect(() => {
    const h = ref.current?.offsetHeight ?? 200;
    setPos(place(anchor, width, h, side));
  }, [anchor, width, side]);
  return createPortal(
    <>
      <div className="fixed inset-0 z-[200]" data-overlay-ui onPointerDown={(e) => (e.stopPropagation(), close())} />
      <div
        ref={ref}
        data-overlay-ui
        data-key-capture
        data-proto-pop={label ?? ''}
        className="fixed z-[201] max-h-[min(560px,calc(100vh-16px))] overflow-auto rounded-[12px] bg-[#1e1e1e] text-[11px] text-[#e6e6e6] shadow-[0_8px_30px_rgba(0,0,0,0.5)] ring-1 ring-white/10"
        style={{ left: pos.x, top: pos.y, width }}
        onPointerDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        {title && (
          <div className="flex h-10 items-center justify-between border-b border-white/10 pl-4 pr-2 text-[11px] font-semibold text-white">
            {title}
            <button type="button" aria-label="Close" className="grid size-6 place-items-center rounded-[5px] text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white" onClick={close}>
              <X size={13} />
            </button>
          </div>
        )}
        {children}
      </div>
    </>,
    document.body,
  );
}

/* ---------- Figma's dropdown: a field showing the value, a dark menu with groups, a check on the current item ---------- */

export interface PItem<T> {
  value: T;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  title?: string;
  hint?: string;
}
export function PMenu<T extends string>({
  value,
  groups,
  onPick,
  icon,
  label,
  placeholder = 'Choose…',
  width = 220,
  name,
  autoOpen,
}: {
  value: T | null | undefined;
  groups: { header?: string; items: PItem<T>[] }[];
  onPick: (v: T) => void;
  icon?: ReactNode;
  label?: string;
  placeholder?: string;
  width?: number;
  /** data-pmenu-trigger value, so tests and the card can find this field */
  name?: string;
  autoOpen?: boolean;
}) {
  const btn = useRef<HTMLButtonElement>(null);
  const [at, setAt] = useState<DOMRect | null>(null);
  const all = groups.flatMap((g) => g.items);
  const cur = all.find((i) => i.value === value);
  const [hi, setHi] = useState(-1);
  useEffect(() => {
    if (autoOpen && btn.current) (btn.current.scrollIntoView({ block: 'nearest' }), setAt(btn.current.getBoundingClientRect()));
  }, [autoOpen]);
  useEffect(() => {
    if (!at) return;
    setHi(all.findIndex((i) => i.value === value));
    const k = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopImmediatePropagation();
        setHi((h) => {
          let n = h;
          for (let i = 0; i < all.length; i++) {
            n = (n + (e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length;
            if (!all[n].disabled) return n;
          }
          return h;
        });
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        e.stopImmediatePropagation();
        setHi((h) => {
          if (h >= 0 && !all[h].disabled) (setAt(null), onPick(all[h].value));
          return h;
        });
      }
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at]);
  let idx = -1;
  return (
    <>
      <button
        ref={btn}
        type="button"
        data-pmenu-trigger={name ?? ''}
        className="flex h-7 w-full min-w-0 items-center gap-1.5 rounded-[5px] border border-transparent px-2 text-left text-[11px] text-white hover:border-[#4a4a4a]"
        style={{ background: C.field, borderColor: at ? '#0D99FF' : undefined }}
        onClick={() => setAt(at ? null : btn.current!.getBoundingClientRect())}
      >
        {(icon ?? cur?.icon) && <span className="grid shrink-0 place-items-center text-[#b3b3b3]">{icon ?? cur?.icon}</span>}
        <span className={`min-w-0 flex-1 truncate ${cur || label ? '' : 'text-[#8c8c8c]'}`}>{label ?? cur?.label ?? placeholder}</span>
        <ChevronDown size={11} className="shrink-0 text-[#b3b3b3]" />
      </button>
      {at && (
        <Floating anchor={at} close={() => setAt(null)} width={Math.max(width, at.width)} label={name}>
          <div data-pmenu={name ?? ''} className="py-1.5">
            {groups.map((g, gi) => (
              <div key={gi} className={gi ? 'mt-1.5 border-t border-white/10 pt-1.5' : ''}>
                {g.header && <div className="flex h-6 items-center px-3 pl-8 text-[11px] text-[#8c8c8c]">{g.header}</div>}
                {g.items.map((it) => {
                  idx++;
                  const me = idx;
                  const on = it.value === value;
                  return (
                    <button
                      key={it.value}
                      type="button"
                      role="menuitemradio"
                      aria-checked={on}
                      disabled={it.disabled}
                      title={it.title}
                      className={`mx-1.5 flex h-6 w-[calc(100%-12px)] items-center gap-2 rounded-[5px] pl-1.5 pr-2 text-left disabled:cursor-default disabled:text-[#6b6b6b] ${hi === me && !it.disabled ? 'bg-[#0d99ff] text-white' : ''}`}
                      onPointerEnter={() => setHi(me)}
                      onClick={() => !it.disabled && (setAt(null), onPick(it.value))}
                    >
                      <span className="grid w-3 shrink-0 place-items-center">{on && <Check size={11} />}</span>
                      {it.icon && <span className="grid w-4 shrink-0 place-items-center">{it.icon}</span>}
                      <span className="min-w-0 flex-1 truncate">{it.label}</span>
                      {it.hint && <span className="text-[10.5px] opacity-60">{it.hint}</span>}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </Floating>
      )}
    </>
  );
}

/* ---------- trigger ---------- */

const TRIGGER_ICON: Record<TriggerType, ReactNode> = {
  NONE: <Ban size={12} />,
  ON_CLICK: <MousePointerClick size={12} />,
  ON_DRAG: <Move size={12} />,
  ON_HOVER: <Pointer size={12} />,
  ON_PRESS: <Hand size={12} />,
  ON_KEY_DOWN: <Gamepad2 size={12} />,
  MOUSE_ENTER: <LogIn size={12} />,
  MOUSE_LEAVE: <LogOut size={12} />,
  MOUSE_DOWN: <ArrowDownToLine size={12} />,
  MOUSE_UP: <ArrowUpFromLine size={12} />,
  AFTER_TIMEOUT: <Timer size={12} />,
};
export const triggerIcon = (t: TriggerType) => TRIGGER_ICON[t];

export function TriggerField({ value, onPick }: { value: TriggerType; onPick: (t: TriggerType) => void }) {
  const groups = [0, 1, 2, 3].map((g) => ({ items: TRIGGERS.filter((t) => t.group === g).map((t) => ({ value: t.type, label: t.label, icon: TRIGGER_ICON[t.type] })) }));
  return <PMenu name="trigger" value={value} groups={groups} onPick={onPick} />;
}

/* ---------- easing: Figma's Easing popover, curve graph, spring fields and preview ---------- */

const EASE_GROUPS: Easing[][] = [['LINEAR'], ['EASE_IN', 'EASE_OUT', 'EASE_IN_AND_OUT', 'EASE_IN_BACK', 'EASE_OUT_BACK', 'EASE_IN_AND_OUT_BACK', 'CUSTOM_BEZIER'], ['GENTLE', 'QUICK', 'BOUNCY', 'SLOW', 'CUSTOM_SPRING']];

const bezierOf = (t: Transition): [number, number, number, number] => (t.easing === 'CUSTOM_BEZIER' && t.bezier ? t.bezier : (EASINGS.find((e) => e.id === t.easing)?.bezier ?? [0, 0, 0.58, 1]));

/** progress samples of a curve, for drawing: cubic-bezier solved along x, or the spring's own samples */
function curvePoints(t: Transition, n = 48): [number, number][] {
  const sp = springOf(t);
  if (sp) {
    const f = springFrames(sp).frames;
    return f.map((y, i) => [i / Math.max(1, f.length - 1), y]);
  }
  const [x1, y1, x2, y2] = bezierOf(t);
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    const u = 1 - s;
    pts.push([3 * u * u * s * x1 + 3 * u * s * s * x2 + s * s * s, 3 * u * u * s * y1 + 3 * u * s * s * y2 + s * s * s]);
  }
  return pts;
}

function MiniCurve({ id }: { id: Easing }) {
  const pts = curvePoints({ type: 'DISSOLVE', duration: 0.3, easing: id }, 16);
  const ys = pts.map((p) => p[1]);
  const lo = Math.min(0, ...ys);
  const hi = Math.max(1, ...ys);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${(1 + x * 10).toFixed(2)},${(11 - ((y - lo) / (hi - lo)) * 10).toFixed(2)}`).join(' ');
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" className="shrink-0">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function EasingField({ t, onChange }: { t: Transition; onChange: (t: Transition) => void }) {
  const btn = useRef<HTMLButtonElement>(null);
  const [at, setAt] = useState<DOMRect | null>(null);
  const label = EASINGS.find((e) => e.id === t.easing)?.label ?? 'Ease out';
  const pick = (id: Easing) => {
    const e = EASINGS.find((x) => x.id === id)!;
    // Custom bezier starts from the curve in use; Custom spring from the spring in use (Figma)
    if (id === 'CUSTOM_BEZIER') onChange({ ...t, easing: id, bezier: t.bezier ?? bezierOf(t) });
    else if (id === 'CUSTOM_SPRING') onChange({ ...t, easing: id, spring: t.spring ?? springOf(t) ?? e.spring });
    else onChange({ ...t, easing: id });
  };
  return (
    <>
      <button ref={btn} type="button" data-easing-field className="flex h-7 w-full min-w-0 items-center gap-1.5 rounded-[5px] border border-transparent px-2 text-left text-[11px] text-white hover:border-[#4a4a4a]" style={{ background: C.field, borderColor: at ? '#0D99FF' : undefined }} onClick={() => setAt(at ? null : btn.current!.getBoundingClientRect())}>
        <span className="text-[#b3b3b3]">
          <MiniCurve id={t.easing} />
        </span>
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <ChevronDown size={11} className="shrink-0 text-[#b3b3b3]" />
      </button>
      {at && (
        <Floating anchor={at} close={() => setAt(null)} width={232} title="Easing" label="easing">
          <div data-easing-menu className="py-1.5">
            {EASE_GROUPS.map((g, gi) => (
              <div key={gi} className={gi ? 'mt-1.5 border-t border-white/10 pt-1.5' : ''}>
                {g.map((id) => (
                  <button key={id} type="button" aria-checked={t.easing === id} role="menuitemradio" className={`mx-1.5 flex h-7 w-[calc(100%-12px)] items-center gap-2.5 rounded-[5px] px-2 text-left hover:bg-[#2c2c2c] ${t.easing === id ? 'bg-[#0d99ff]/25 text-white' : ''}`} onClick={() => (pick(id), setAt(null))}>
                    <span className="text-[#b3b3b3]">
                      <MiniCurve id={id} />
                    </span>
                    <span className="flex-1">{EASINGS.find((e) => e.id === id)!.label}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </Floating>
      )}
    </>
  );
}

const SPRING_FIELDS: { k: keyof Spring; label: string; min: number; max: number; step: number; decimals: number }[] = [
  { k: 'stiffness', label: 'Stiffness', min: 1, max: 2000, step: 5, decimals: 0 },
  { k: 'damping', label: 'Damping', min: 0, max: 200, step: 1, decimals: 0 },
  { k: 'mass', label: 'Mass', min: 0.1, max: 20, step: 0.1, decimals: 2 },
];

/** The graph under Duration (Figma): the curve, with handles to drag on a bezier; spring fields; a preview square. */
export function CurveEditor({ t, onChange }: { t: Transition; onChange: (t: Transition) => void }) {
  const W = 208;
  const H = 128;
  const spring = springOf(t);
  const [live, setLive] = useState<[number, number, number, number] | null>(null);
  const shown: Transition = live ? { ...t, easing: 'CUSTOM_BEZIER', bezier: live } : t;
  const pts = curvePoints(shown);
  const b = bezierOf(shown);
  const ys = [...pts.map((p) => p[1]), ...(spring ? [] : [b[1], b[3]])];
  const lo = Math.min(-0.1, ...ys);
  const hi = Math.max(1.1, ...ys);
  const pad = 22;
  const X = (x: number) => pad + x * (W - pad * 2);
  const Y = (y: number) => H - pad - ((y - lo) / (hi - lo)) * (H - pad * 2);
  const unX = (px: number) => (px - pad) / (W - pad * 2);
  const unY = (py: number) => lo + ((H - pad - py) / (H - pad * 2)) * (hi - lo);
  const path = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ');
  const svg = useRef<SVGSVGElement>(null);
  const drag = (which: 0 | 1) => (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const el = svg.current!;
    const r = el.getBoundingClientRect();
    const start = [...b] as [number, number, number, number];
    let cur = start;
    (e.target as Element).setPointerCapture(e.pointerId);
    const mv = (ev: PointerEvent) => {
      const x = Math.max(0, Math.min(1, unX(((ev.clientX - r.left) / r.width) * W)));
      const y = Math.max(-2, Math.min(3, unY(((ev.clientY - r.top) / r.height) * H)));
      const r2 = (v: number) => Math.round(v * 100) / 100;
      cur = which === 0 ? [r2(x), r2(y), start[2], start[3]] : [start[0], start[1], r2(x), r2(y)];
      setLive(cur);
    };
    const up = () => {
      window.removeEventListener('pointermove', mv);
      window.removeEventListener('pointerup', up);
      setLive(null);
      if (cur !== start) onChange({ ...t, easing: 'CUSTOM_BEZIER', bezier: cur });
    };
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerup', up);
  };
  // the preview square runs the curve, again after every change
  const box = useRef<HTMLDivElement>(null);
  const sig = JSON.stringify([t.easing, t.bezier, t.spring, t.duration]);
  useEffect(() => {
    const el = box.current;
    if (!el || !el.animate) return;
    const sf = spring ? springFrames(spring) : null;
    const ms = sf ? sf.ms : Math.max(100, t.duration * 1000);
    const frames = sf ? sf.frames.map((p, i) => ({ transform: `translateX(${p * 120}px)`, offset: i / (sf.frames.length - 1) })) : [{ transform: 'translateX(0)' }, { transform: 'translateX(120px)' }];
    const [x1, y1, x2, y2] = bezierOf(t);
    const a = el.animate(frames, { duration: ms, easing: sf ? 'linear' : `cubic-bezier(${x1},${y1},${x2},${y2})`, fill: 'both', iterations: Infinity, endDelay: 500, delay: 200 });
    return () => a.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig]);
  const custom = t.easing === 'CUSTOM_BEZIER';
  return (
    <div className="flex flex-col gap-1.5" data-curve-editor>
      <svg ref={svg} data-curve-graph width="100%" viewBox={`0 0 ${W} ${H}`} className="rounded-[6px] bg-[#1e1e1e]" style={{ touchAction: 'none' }}>
        <line x1={X(0)} x2={X(1)} y1={Y(1)} y2={Y(1)} stroke="#555" strokeWidth="1" />
        <line x1={X(0)} x2={X(1)} y1={Y(0)} y2={Y(0)} stroke="#3a3a3a" strokeWidth="1" />
        <path d={path} fill="none" stroke="#fff" strokeWidth="2" />
        {!spring && (
          <>
            <line x1={X(0)} y1={Y(0)} x2={X(b[0])} y2={Y(b[1])} stroke="#0D99FF" strokeWidth="1" />
            <line x1={X(1)} y1={Y(1)} x2={X(b[2])} y2={Y(b[3])} stroke="#0D99FF" strokeWidth="1" />
            <circle data-curve-handle="1" cx={X(b[0])} cy={Y(b[1])} r="5" fill="#1e1e1e" stroke="#0D99FF" strokeWidth="2" style={{ cursor: 'grab' }} onPointerDown={drag(0)} />
            <circle data-curve-handle="2" cx={X(b[2])} cy={Y(b[3])} r="5" fill="#1e1e1e" stroke="#0D99FF" strokeWidth="2" style={{ cursor: 'grab' }} onPointerDown={drag(1)} />
          </>
        )}
      </svg>
      {custom && (
        <div className="flex items-center gap-1">
          <div className="grid flex-1 grid-cols-4 gap-1">
            {b.map((v, i) => (
              <NumField key={i} value={v} decimals={2} step={0.05} min={i % 2 ? -2 : 0} max={i % 2 ? 3 : 1} onChange={(nv) => onChange({ ...t, easing: 'CUSTOM_BEZIER', bezier: b.map((x, j) => (j === i ? nv : x)) as Transition['bezier'] })} />
            ))}
          </div>
          <button type="button" title="Flip curve" aria-label="Flip curve" className="grid size-7 place-items-center rounded-[5px] text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white" onClick={() => onChange({ ...t, bezier: [Math.round((1 - b[2]) * 100) / 100, Math.round((1 - b[3]) * 100) / 100, Math.round((1 - b[0]) * 100) / 100, Math.round((1 - b[1]) * 100) / 100] })}>
            <FlipHorizontal size={13} />
          </button>
        </div>
      )}
      {spring &&
        SPRING_FIELDS.map((f) => (
          <NumField
            key={f.k}
            label={f.label[0]}
            title={f.label}
            value={spring[f.k]}
            decimals={f.decimals}
            step={f.step}
            min={f.min}
            max={f.max}
            onChange={(v) => onChange({ ...t, easing: 'CUSTOM_SPRING', spring: { ...spring, [f.k]: v } })}
          />
        ))}
      <div className="relative h-14 overflow-hidden rounded-[6px] bg-[#1e1e1e]" data-curve-preview>
        <div ref={box} className="absolute left-4 top-1/2 size-7 -translate-y-1/2 rounded-[3px] border border-[#0b7fd6] bg-[#0D99FF]" style={{ marginTop: -14, transform: 'none' }} />
      </div>
    </div>
  );
}

/** Duration: editable for a curve; a spring runs until it settles, so Figma shows its settle time. */
export function DurationField({ t, onChange }: { t: Transition; onChange: (t: Transition) => void }) {
  const sp = springOf(t);
  if (sp) return <NumField label={<Clock size={11} />} value={springFrames(sp).ms} suffix="ms" decimals={0} disabled title="A spring runs until it settles" onChange={() => {}} />;
  return <NumField label={<Clock size={11} />} value={Math.round(t.duration * 1000)} suffix="ms" decimals={0} step={10} min={1} max={10000} onChange={(v) => onChange({ ...t, duration: v / 1000 })} />;
}

/* ---------- overlay settings, owned by the interaction (Figma): the position type, close-outside and background
   live on the overlay frame (shared, as in Figma's file format); a Manual position lives on this action ---------- */

const POSITIONS: { id: OverlaySettings['position']; label: string }[] = [
  { id: 'CENTER', label: 'Centered' },
  { id: 'TOP_LEFT', label: 'Top left' },
  { id: 'TOP_CENTER', label: 'Top center' },
  { id: 'TOP_RIGHT', label: 'Top right' },
  { id: 'BOTTOM_LEFT', label: 'Bottom left' },
  { id: 'BOTTOM_CENTER', label: 'Bottom center' },
  { id: 'BOTTOM_RIGHT', label: 'Bottom right' },
  { id: 'MANUAL', label: 'Manual' },
];

/** The overlay settings the player uses: the frame's, with Figma's defaults (no close-outside, no background) when it has none. */
export function overlayOf(o: OverlaySettings | undefined): Required<Pick<OverlaySettings, 'position' | 'closeOutside' | 'background' | 'bgColor' | 'bgOpacity'>> & { x: number; y: number } {
  if (!o) return { position: 'CENTER', closeOutside: false, background: false, bgColor: '#000000', bgOpacity: 0.25, x: 0, y: 0 };
  // settings written before the interaction owned them read "unset" as on, as they always played
  return { position: o.position ?? 'CENTER', closeOutside: o.closeOutside !== false, background: o.background !== false, bgColor: o.bgColor ?? '#000000', bgOpacity: o.bgOpacity ?? 0.25, x: o.x ?? 0, y: o.y ?? 0 };
}

export function OverlayFields({
  settings,
  onSettings,
  manual,
  onManual,
  row,
  swatches,
}: {
  settings: OverlaySettings | undefined;
  onSettings: (s: OverlaySettings) => void;
  manual: { x: number; y: number } | undefined;
  onManual: (p: { x: number; y: number }) => void;
  row: (label: string, control: ReactNode) => ReactNode;
  swatches: string[];
}) {
  const s = overlayOf(settings);
  const write = (p: Partial<OverlaySettings>) => onSettings({ position: s.position, closeOutside: s.closeOutside, background: s.background, bgColor: s.bgColor, bgOpacity: s.bgOpacity, ...p });
  const m = manual ?? { x: s.x, y: s.y };
  return (
    <div className="flex flex-col gap-1.5" data-overlay-settings>
      {row('Position', <PMenu name="overlay-position" value={s.position} groups={[{ items: POSITIONS.slice(0, 1).map((p) => ({ value: p.id, label: p.label })) }, { items: POSITIONS.slice(1, 7).map((p) => ({ value: p.id, label: p.label })) }, { items: POSITIONS.slice(7).map((p) => ({ value: p.id, label: p.label })) }]} onPick={(v) => write({ position: v })} />)}
      {s.position === 'MANUAL' &&
        row(
          'Offset',
          <div className="grid grid-cols-2 gap-1">
            <NumField label="X" value={m.x} decimals={0} onChange={(v) => onManual({ ...m, x: v })} />
            <NumField label="Y" value={m.y} decimals={0} onChange={(v) => onManual({ ...m, y: v })} />
          </div>,
        )}
      <label className="flex h-6 items-center gap-2 text-[11px] text-[#e6e6e6]">
        <input type="checkbox" className="size-3.5 accent-[#0D99FF]" checked={s.closeOutside} onChange={(e) => write({ closeOutside: e.target.checked })} /> Close when clicking outside
      </label>
      <label className="flex h-6 items-center gap-2 text-[11px] text-[#e6e6e6]">
        <input type="checkbox" className="size-3.5 accent-[#0D99FF]" checked={s.background} onChange={(e) => write({ background: e.target.checked })} /> Background
      </label>
      {s.background &&
        row(
          'Background',
          <div className="flex h-7 items-center gap-1.5 rounded-[5px] px-2" style={{ background: C.field }} data-overlay-bg>
            <SwatchPopover color={s.bgColor} opacity={s.bgOpacity} swatches={swatches} onPick={(hex) => write({ bgColor: hex })} onOpacity={(o) => write({ bgOpacity: Math.round(o * 100) / 100 })} />
            <HexField color={s.bgColor} onChange={(hex) => write({ bgColor: hex })} />
            <span className="w-[52px] shrink-0">
              <NumField value={Math.round(s.bgOpacity * 100)} suffix="%" decimals={0} min={0} max={100} onChange={(v) => write({ bgOpacity: v / 100 })} />
            </span>
          </div>,
        )}
    </div>
  );
}

/* ---------- variables: Figma's target search and expression builder ---------- */

export function TypeIcon({ type, size = 12, color }: { type: VarType; size?: number; color?: string }) {
  if (type === 'COLOR') return <span className="inline-block shrink-0 rounded-[3px] ring-1 ring-white/25" style={{ width: size, height: size, background: color ?? '#fff' }} />;
  const I = type === 'FLOAT' ? Hash : type === 'STRING' ? Type : type === 'TIMING' ? Clock : type === 'EASING' ? Spline : ToggleRight;
  return <I size={size} className="shrink-0" />;
}

const firstColour = (v: Variable): string => {
  const x = Object.values(v.values)[0];
  return isColor(x) ? x.c : '#888888';
};

/** Variables grouped as Figma lists them: by collection, then slash group ("QA", "QA/QA"). */
function grouped(store: VarStore, filter: (v: Variable) => boolean, q: string) {
  const out: { header: string; vars: Variable[] }[] = [];
  const ql = q.trim().toLowerCase();
  for (const c of store.collections) {
    const vs = store.vars.filter((v) => v.collection === c.id && filter(v) && (!ql || v.name.toLowerCase().includes(ql)));
    const groups = new Map<string, Variable[]>();
    for (const v of vs) groups.set(groupOf(v.name), [...(groups.get(groupOf(v.name)) ?? []), v]);
    for (const [g, list] of groups) out.push({ header: g ? `${c.name}/${g}` : c.name, vars: list });
  }
  return out;
}

export function VarTargetField({ store, value, onPick, filter, autoOpen }: { store: VarStore; value: string; onPick: (v: Variable) => void; filter?: (v: Variable) => boolean; autoOpen?: boolean }) {
  const btn = useRef<HTMLButtonElement>(null);
  const [at, setAt] = useState<DOMRect | null>(null);
  const [q, setQ] = useState('');
  const cur = store.vars.find((v) => v.id === value);
  useEffect(() => {
    if (autoOpen && btn.current) (btn.current.scrollIntoView({ block: 'nearest' }), setAt(btn.current.getBoundingClientRect()));
  }, [autoOpen]);
  const groups = grouped(store, filter ?? (() => true), q);
  return (
    <>
      <button ref={btn} type="button" data-var-target className="flex h-7 w-full min-w-0 items-center gap-1.5 rounded-[5px] border border-transparent px-2 text-left text-[11px] text-white hover:border-[#4a4a4a]" style={{ background: C.field, borderColor: at ? '#0D99FF' : undefined }} onClick={() => setAt(at ? null : btn.current!.getBoundingClientRect())}>
        {cur ? (
          <span className="flex min-w-0 items-center gap-1.5 rounded-[4px] bg-[#4a4a4a] px-1.5 py-0.5">
            <TypeIcon type={cur.type} size={10} color={firstColour(cur)} />
            <span className="truncate">{cur.name}</span>
          </span>
        ) : (
          <span className="flex-1 text-[#8c8c8c]">Select variable</span>
        )}
        <span className="flex-1" />
        <ChevronDown size={11} className="shrink-0 text-[#b3b3b3]" />
      </button>
      {at && (
        <Floating anchor={at} close={() => (setAt(null), setQ(''))} width={232} label="var-target">
          <div data-var-target-menu>
            <div className="flex h-10 items-center gap-2 border-b border-white/10 px-3">
              <Search size={12} className="text-[#8c8c8c]" />
              <input autoFocus className="min-w-0 flex-1 bg-transparent text-[11px] text-white outline-none placeholder:text-[#8c8c8c]" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div className="py-1.5">
              {!groups.length && <div className="px-4 py-2 text-[#8c8c8c]">{store.vars.length ? 'No matching variables' : 'No variables in this file yet'}</div>}
              {groups.map((g) => (
                <div key={g.header}>
                  <div className="flex h-7 items-center px-4 text-[11px] text-[#8c8c8c]">{g.header}</div>
                  {g.vars.map((v) => (
                    <button key={v.id} type="button" className={`mx-1.5 flex h-7 w-[calc(100%-12px)] items-center gap-2 rounded-[5px] px-2.5 text-left hover:bg-[#2c2c2c] ${v.id === value ? 'bg-[#0d99ff]/25' : ''}`} onClick={() => (setAt(null), setQ(''), onPick(v))}>
                      <TypeIcon type={v.type} size={12} color={firstColour(v)} />
                      <span className="flex-1 truncate">{leafOf(v.name)}</span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </Floating>
      )}
    </>
  );
}

/** {id} → {Name} for editing, and back; a name may be the full slash path or a unique leaf. */
export function exprToText(expr: string, store: VarStore | undefined): string {
  return expr.replace(/\{([^}]+)\}/g, (m, id) => {
    const v = store?.vars.find((x) => x.id === id.trim());
    return v ? `{${v.name}}` : m;
  });
}
export function textToExpr(text: string, store: VarStore | undefined): string {
  return text.replace(/\{([^}]+)\}/g, (m, name) => {
    const n = name.trim();
    const vs = store?.vars ?? [];
    const v = vs.find((x) => x.id === n) ?? vs.find((x) => x.name === n) ?? (vs.filter((x) => leafOf(x.name) === n).length === 1 ? vs.find((x) => leafOf(x.name) === n) : undefined);
    return v ? `{${v.id}}` : m;
  });
}

const OPERATORS: { label: string; op: string }[] = [
  { label: 'Equal to', op: '==' },
  { label: 'Not equal to', op: '!=' },
  { label: 'Less than', op: '<' },
  { label: 'Less than or equal', op: '<=' },
  { label: 'Greater than', op: '>' },
  { label: 'Greater than or equal', op: '>=' },
  { label: 'And', op: '&&' },
  { label: 'Or', op: '||' },
  { label: 'Not', op: '!' },
];
const MATHS: { label: string; op: string }[] = [
  { label: 'Add', op: '+' },
  { label: 'Subtract', op: '-' },
  { label: 'Multiply', op: '*' },
  { label: 'Divide', op: '/' },
];

/** The expression as Figma shows it: variable tokens as pills, operators tinted, literals as typed. */
export function ExprTokens({ expr, store }: { expr: string; store: VarStore | undefined }) {
  const parts = expr.split(/(\{[^}]+\}|&&|\|\||==|!=|<=|>=|[<>+\-*/!()])/).filter((p) => p && p.trim());
  return (
    <span className="flex min-w-0 flex-wrap items-center gap-1">
      {parts.map((p, i) => {
        const m = /^\{([^}]+)\}$/.exec(p);
        if (m) {
          const v = store?.vars.find((x) => x.id === m[1].trim());
          return (
            <span key={i} className="flex items-center gap-1 rounded-[4px] bg-[#4a4a4a] px-1.5 py-0.5 text-white">
              {v && <TypeIcon type={v.type} size={10} color={firstColour(v)} />}
              {v ? leafOf(v.name) : m[1]}
            </span>
          );
        }
        if (/^(&&|\|\||==|!=|<=|>=|[<>+\-*/!()])$/.test(p)) return <span key={i} className="text-[#f24eb8]">{p}</span>;
        return <span key={i}>{p.trim()}</span>;
      })}
    </span>
  );
}

/** Figma's expression builder: click the value to write an expression; variables and operators insert at the caret. */
export function ExprField({
  store,
  expr,
  onCommit,
  prefix,
  type,
  placeholder = 'Write expression',
  autoOpen,
  name,
}: {
  store: VarStore | undefined;
  /** stored form, variables as {id} */
  expr: string;
  onCommit: (expr: string) => void;
  /** "to" (Set variable) or "if" (Conditional) */
  prefix: string;
  /** Set variable: the target's type (maths operators for numbers); Conditional: undefined */
  type?: VarType;
  placeholder?: string;
  autoOpen?: boolean;
  name?: string;
}) {
  const btn = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [at, setAt] = useState<DOMRect | null>(null);
  const [text, setText] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const open = () => {
    setText(exprToText(expr, store));
    setErr(null);
    btn.current!.scrollIntoView({ block: 'nearest' });
    setAt(btn.current!.getBoundingClientRect());
  };
  useEffect(() => {
    if (autoOpen && btn.current) open();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoOpen]);
  const known = useMemo(() => new Set(store?.vars.map((v) => v.id) ?? []), [store]);
  const commit = () => {
    const e = textToExpr(text, store);
    if (!text.trim()) {
      setAt(null);
      return;
    }
    const why = exprError(e, (id) => known.has(id));
    if (why) return setErr(why);
    setAt(null);
    if (e !== expr) onCommit(e);
  };
  const insert = (s: string) => {
    const el = input.current;
    const a = el?.selectionStart ?? text.length;
    const b = el?.selectionEnd ?? text.length;
    const pre = text.slice(0, a);
    const ins = `${pre && !pre.endsWith(' ') ? ' ' : ''}${s} `;
    const next = pre + ins + text.slice(b);
    setText(next);
    setErr(null);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(a + ins.length, a + ins.length);
    });
  };
  const vars = (store?.vars ?? []).filter((v) => !type || type === 'STRING' || v.type === type || (type === 'BOOLEAN' && v.type === 'BOOLEAN'));
  const groups = store ? grouped(store, (v) => vars.includes(v), '') : [];
  const ops = type === 'FLOAT' ? MATHS : type === 'STRING' ? [{ label: 'Join', op: '+' }] : type === 'BOOLEAN' ? OPERATORS : OPERATORS;
  return (
    <>
      <button ref={btn} type="button" data-expr-field={name ?? ''} className="flex min-h-7 w-full min-w-0 items-center gap-1.5 rounded-[5px] border border-transparent px-2 py-1 text-left text-[11px] text-white hover:border-[#4a4a4a]" style={{ background: C.field, borderColor: at ? '#0D99FF' : undefined }} onClick={() => (at ? setAt(null) : open())}>
        {expr.trim() ? <ExprTokens expr={expr} store={store} /> : <span className="text-[#8c8c8c]">{placeholder}</span>}
      </button>
      {at && (
        <Floating anchor={at} close={() => setAt(null)} width={260} label="expression">
          <div data-expr-builder>
            <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2">
              <span className="text-[#8c8c8c]">{prefix}</span>
              <input
                ref={input}
                autoFocus
                data-expr-input
                className="min-w-0 flex-1 bg-transparent font-mono text-[11px] text-white outline-none placeholder:text-[#8c8c8c]"
                placeholder={placeholder}
                value={text}
                onChange={(e) => (setText(e.target.value), setErr(null))}
                onKeyDown={(e) => {
                  e.stopPropagation();
                  if (e.key === 'Enter') commit();
                }}
              />
            </div>
            {err && <div data-expr-error className="border-b border-white/10 px-3 py-1.5 text-[#f24822]">{err}</div>}
            <div className="flex flex-wrap gap-1 border-b border-white/10 px-3 py-2">
              {ops.map((o) => (
                <button key={o.op} type="button" title={o.label} className="flex h-6 items-center gap-1 rounded-[5px] bg-[#2c2c2c] px-2 hover:bg-[#3a3a3a]" onClick={() => insert(o.op)}>
                  <span>{o.label}</span>
                  <span className="text-[#f24eb8]">{o.op}</span>
                </button>
              ))}
            </div>
            <div className="max-h-[220px] overflow-auto py-1.5">
              {groups.map((g) => (
                <div key={g.header}>
                  <div className="flex h-6 items-center px-4 text-[#8c8c8c]">{g.header}</div>
                  {g.vars.map((v) => (
                    <button key={v.id} type="button" className="mx-1.5 flex h-7 w-[calc(100%-12px)] items-center gap-2 rounded-[5px] px-2.5 text-left hover:bg-[#2c2c2c]" onClick={() => insert(`{${v.name}}`)}>
                      <TypeIcon type={v.type} size={12} color={firstColour(v)} />
                      <span className="flex-1 truncate">{leafOf(v.name)}</span>
                    </button>
                  ))}
                </div>
              ))}
              {!groups.length && <div className="px-4 py-1 text-[#8c8c8c]">Type a value, or {'{Name}'} for a variable</div>}
            </div>
            <div className="flex justify-end gap-1.5 border-t border-white/10 px-3 py-2">
              <button type="button" className="h-6 rounded-[5px] px-2.5 text-[#e6e6e6] hover:bg-[#2c2c2c]" onClick={() => setAt(null)}>
                Cancel
              </button>
              <button type="button" data-expr-done className="h-6 rounded-[5px] bg-[#0D99FF] px-2.5 font-medium text-white" onClick={commit}>
                Done
              </button>
            </div>
          </div>
        </Floating>
      )}
    </>
  );
}

/** Colour value of a Set variable: swatch (Figma's nested Custom picker) + hex + opacity. */
export function ColourValueField({ value, onChange, swatches }: { value: VarValue; onChange: (v: VarValue) => void; swatches: string[] }) {
  const c = isColor(value) ? value : { c: typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : '#000000', a: 1 };
  return (
    <div className="flex h-7 items-center gap-1.5 rounded-[5px] px-2" style={{ background: C.field }} data-colour-value>
      <SwatchPopover color={c.c} opacity={c.a} swatches={swatches} onPick={(hex) => onChange({ c: hex, a: c.a })} onOpacity={(o) => onChange({ c: c.c, a: Math.round(o * 100) / 100 })} />
      <HexField color={c.c} onChange={(hex) => onChange({ c: hex, a: c.a })} />
      <span className="w-[52px] shrink-0">
        <NumField value={Math.round(c.a * 100)} suffix="%" decimals={0} min={0} max={100} onChange={(v) => onChange({ c: c.c, a: v / 100 })} />
      </span>
    </div>
  );
}

/* ---------- Prototype settings › Device ---------- */

type Proto = NonNullable<BPage['proto']>;
const GROUP_LABEL: Record<string, string> = { phone: 'Phone', tablet: 'Tablet', desktop: 'Desktop', watch: 'Watch' };

export function DeviceSettings({ proto, setProto }: { proto: Proto; setProto: (p: Proto) => void }) {
  const id = proto.device ?? 'none';
  const dev = DEVICES.find((d) => d.id === id && d.w > 0);
  const groups = [
    { items: [{ value: 'none', label: 'No device' }] },
    { items: [{ value: 'custom', label: 'Custom size' }, { value: 'presentation', label: 'Presentation' }] },
    ...(['phone', 'tablet', 'desktop', 'watch'] as const).map((g) => ({ header: GROUP_LABEL[g], items: DEVICES.filter((d) => d.group === g).map((d) => ({ value: d.id, label: d.label, hint: `${d.w}×${d.h}` })) })),
  ];
  const custom = id === 'custom';
  const view = deviceOf(proto);
  const landscape = custom ? (proto.w ?? 800) > (proto.h ?? 600) : !!proto.landscape;
  const orient = (l: boolean) => {
    if (custom) {
      const w = proto.w ?? 800;
      const h = proto.h ?? 600;
      if (l !== w > h) setProto({ w: h, h: w });
    } else setProto({ landscape: l || undefined });
  };
  const bg = proto.bg ?? '#000000';
  return (
    <div className="flex flex-col gap-2" data-device-settings>
      <span className="sr-only">Device</span>
      <PMenu
        name="device"
        value={id}
        width={240}
        groups={groups}
        onPick={(v) => {
          if (v === 'custom') setProto({ device: 'custom', w: proto.w ?? 800, h: proto.h ?? 600, model: undefined, landscape: undefined });
          else setProto({ device: v === 'none' ? undefined : v, model: undefined, landscape: undefined });
        }}
      />
      {(dev || custom) && (
        <div className="grid grid-cols-[1fr_auto] items-center gap-2">
          {custom ? (
            <div className="grid grid-cols-2 gap-1">
              <NumField label="W" value={proto.w ?? 800} decimals={0} min={1} max={10000} onChange={(v) => setProto({ w: Math.max(1, Math.round(v)) })} />
              <NumField label="H" value={proto.h ?? 600} decimals={0} min={1} max={10000} onChange={(v) => setProto({ h: Math.max(1, Math.round(v)) })} />
            </div>
          ) : dev?.models?.length ? (
            <PMenu name="device-model" value={proto.model ?? dev.models[0].id} groups={[{ items: dev.models.map((m) => ({ value: m.id, label: m.label })) }]} onPick={(v) => setProto({ model: v })} />
          ) : (
            <span />
          )}
          <div className="flex h-7 overflow-hidden rounded-[5px] bg-[#383838]" data-orientation>
            {[false, true].map((l) => (
              <button key={String(l)} type="button" aria-pressed={landscape === l} title={l ? 'Landscape' : 'Portrait'} aria-label={l ? 'Landscape' : 'Portrait'} className="grid w-9 place-items-center text-[#e6e6e6]" style={landscape === l ? { background: '#1E1E1E', boxShadow: 'inset 0 0 0 1px #555', borderRadius: 5 } : undefined} onClick={() => orient(l)}>
                {l ? <RectangleHorizontal size={13} /> : <RectangleVertical size={13} />}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="flex h-7 items-center gap-1.5 rounded-[5px] px-2" style={{ background: C.field }}>
        <SwatchPopover color={bg} opacity={1} onPick={(c) => setProto({ bg: c })} />
        <HexField color={bg} onChange={(c) => setProto({ bg: c })} />
      </div>
      {view && view.bezel && (
        <div data-device-preview className="grid h-[130px] place-items-center rounded-[6px]" style={{ background: bg }}>
          {(() => {
            const k = Math.min(110 / view.h, 180 / view.w);
            return <div style={{ width: view.w * k + 6, height: view.h * k + 6, borderRadius: (view.radius + 10) * k, background: view.bezel, padding: 3 }}>
              <div style={{ width: view.w * k, height: view.h * k, borderRadius: view.radius * k, background: '#22252b' }} />
            </div>;
          })()}
        </div>
      )}
    </div>
  );
}

/* ---------- Flow starting point row: title, starting frame, description ---------- */

export function FlowRow({
  name,
  start,
  description,
  screens,
  onRename,
  onMove,
  onDescribe,
}: {
  name: string;
  start: string;
  description?: string;
  screens: { value: string; label: string }[];
  onRename: (v: string) => void;
  onMove: (id: string) => void;
  onDescribe: (v: string) => void;
}) {
  const btn = useRef<HTMLButtonElement>(null);
  const [at, setAt] = useState<DOMRect | null>(null);
  const [text, setText] = useState(description ?? '');
  const ta = useRef<HTMLTextAreaElement>(null);
  const close = () => {
    setAt(null);
    if (text !== (description ?? '')) onDescribe(text);
  };
  const wrap = (pre: string, post = '') => {
    const el = ta.current;
    if (!el) return;
    const a = el.selectionStart;
    const b = el.selectionEnd;
    const next = text.slice(0, a) + pre + text.slice(a, b) + post + text.slice(b);
    setText(next);
    requestAnimationFrame(() => (el.focus(), el.setSelectionRange(a + pre.length, b + pre.length)));
  };
  /** a list marker at the start of the caret's line (Figma's list buttons) */
  const listLine = (mark: string) => {
    const el = ta.current;
    if (!el) return;
    const a = el.selectionStart;
    const ls = text.lastIndexOf('\n', a - 1) + 1;
    const next = text.slice(0, ls) + mark + text.slice(ls);
    setText(next);
    requestAnimationFrame(() => (el.focus(), el.setSelectionRange(a + mark.length, a + mark.length)));
  };
  return (
    <div data-flow-row={start} className="grid grid-cols-[1fr_1fr_auto] items-center gap-1.5">
      <TextField value={name} onCommit={(v) => onRename(v || name)} />
      <PMenu name="flow-start" value={start} groups={[{ items: screens }]} onPick={onMove} />
      <button ref={btn} type="button" title="Edit flow description" aria-label="Edit flow description" className={`grid size-7 place-items-center rounded-[5px] hover:bg-[#3a3a3a] ${description ? 'text-white' : 'text-[#b3b3b3]'}`} style={at ? { background: '#3a3a3a' } : undefined} onClick={() => (setText(description ?? ''), setAt(btn.current!.getBoundingClientRect()))}>
        <FileText size={13} />
      </button>
      {at && (
        <Floating anchor={at} close={close} width={264} side="left" title="Description" label="flow-description">
          <div className="p-3">
            <div className="rounded-[6px] border border-[#0D99FF] bg-[#2c2c2c]">
              <textarea ref={ta} autoFocus data-flow-description className="block h-16 w-full resize-none bg-transparent px-2 py-1.5 text-[11px] text-white outline-none placeholder:text-[#8c8c8c]" placeholder="Enter a description for your starting point" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.stopPropagation()} />
              <div className="flex gap-0.5 border-t border-white/10 px-1.5 py-1 text-[#b3b3b3]">
                <button type="button" title="Bold" className="grid size-6 place-items-center rounded hover:bg-[#3a3a3a]" onMouseDown={(e) => e.preventDefault()} onClick={() => wrap('**', '**')}>
                  <Bold size={12} />
                </button>
                <button type="button" title="Bulleted list" className="grid size-6 place-items-center rounded hover:bg-[#3a3a3a]" onMouseDown={(e) => e.preventDefault()} onClick={() => listLine('- ')}>
                  <List size={12} />
                </button>
                <button type="button" title="Numbered list" className="grid size-6 place-items-center rounded hover:bg-[#3a3a3a]" onMouseDown={(e) => e.preventDefault()} onClick={() => listLine('1. ')}>
                  <ListOrdered size={12} />
                </button>
                <button type="button" title="Link" className="grid size-6 place-items-center rounded hover:bg-[#3a3a3a]" onMouseDown={(e) => e.preventDefault()} onClick={() => wrap('[', '](https://)')}>
                  <Link size={12} />
                </button>
              </div>
            </div>
          </div>
        </Floating>
      )}
    </div>
  );
}

/** Copy flow link + remove, for the Flow starting point heading. */
export function FlowHeadingActions({ onCopy, onRemove }: { onCopy: () => void; onRemove: () => void }) {
  return (
    <>
      <button type="button" title="Copy flow link" aria-label="Copy flow link" className="grid size-6 place-items-center rounded-[5px] text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white" onClick={onCopy}>
        <Copy size={12} />
      </button>
      <button type="button" title="Remove flow starting point" aria-label="Remove flow starting point" className="grid size-6 place-items-center rounded-[5px] text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white" onClick={onRemove}>
        <Minus size={14} />
      </button>
    </>
  );
}

/** A little markdown (bold, bullet and numbered lines, links) for a flow description in the player. */
export function FlowDescription({ text }: { text: string }) {
  const inline = (s: string, k: number) => {
    const parts = s.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).filter(Boolean);
    return (
      <span key={k}>
        {parts.map((p, i) => {
          const b = /^\*\*(.+)\*\*$/.exec(p);
          if (b) return <strong key={i}>{b[1]}</strong>;
          const l = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(p);
          if (l) return <a key={i} href={l[2]} target="_blank" rel="noopener noreferrer" className="underline">{l[1]}</a>;
          return <span key={i}>{p}</span>;
        })}
      </span>
    );
  };
  return (
    <div className="flex flex-col gap-0.5">
      {text.split('\n').filter((l) => l.trim()).map((l, i) => {
        const bullet = /^\s*-\s+(.*)$/.exec(l);
        const num = /^\s*(\d+)\.\s+(.*)$/.exec(l);
        if (bullet) return <div key={i} className="pl-3">• {inline(bullet[1], i)}</div>;
        if (num) return <div key={i} className="pl-3">{num[1]}. {inline(num[2], i)}</div>;
        return <div key={i}>{inline(l, i)}</div>;
      })}
    </div>
  );
}

/* ---------- Manual overlay: the ghost Figma draws on the canvas, dragged to place the overlay ---------- */

/** A ghost of the overlay (its size, a diagonal cross, a centre handle) at its Manual position; dragging it moves
 *  the position, snapping to the screen's edges and centre. Screen px in, page-unit offset out. */
export function OverlayGhost({ box, zoom, snapX, snapY, onCommit }: { box: { x: number; y: number; w: number; h: number }; zoom: number; snapX: number[]; snapY: number[]; onCommit: (dx: number, dy: number) => void }) {
  const [d, setD] = useState<{ x: number; y: number } | null>(null);
  const x = box.x + (d?.x ?? 0);
  const y = box.y + (d?.y ?? 0);
  const start = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const sx = e.clientX;
    const sy = e.clientY;
    let cur = { x: 0, y: 0 };
    const snap = (v: number, size: number, lines: number[]) => {
      for (const l of lines) for (const off of [0, size / 2, size]) if (Math.abs(v + off - l) < 6) return l - off;
      return v;
    };
    const mv = (ev: PointerEvent) => {
      const nx = snap(box.x + ev.clientX - sx, box.w, snapX) - box.x;
      const ny = snap(box.y + ev.clientY - sy, box.h, snapY) - box.y;
      cur = { x: nx, y: ny };
      setD(cur);
    };
    const up = () => {
      window.removeEventListener('pointermove', mv);
      window.removeEventListener('pointerup', up);
      setD(null);
      if (Math.abs(cur.x) > 0.5 || Math.abs(cur.y) > 0.5) onCommit(Math.round(cur.x / zoom), Math.round(cur.y / zoom));
    };
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerup', up);
  };
  return (
    <div data-overlay-ui data-overlay-ghost className="absolute z-[15]" style={{ left: x, top: y, width: box.w, height: box.h, cursor: 'move' }} onPointerDown={start}>
      <svg className="pointer-events-none absolute inset-0 overflow-visible" width={box.w} height={box.h}>
        <rect x={0.5} y={0.5} width={Math.max(0, box.w - 1)} height={Math.max(0, box.h - 1)} fill="rgba(13,153,255,0.04)" stroke="#0D99FF" strokeWidth={1} />
        <line x1={0} y1={0} x2={box.w} y2={box.h} stroke="#0D99FF" strokeWidth={1} />
        <line x1={box.w} y1={0} x2={0} y2={box.h} stroke="#0D99FF" strokeWidth={1} />
      </svg>
      <span data-overlay-ghost-handle className="absolute size-[10px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#0D99FF]" style={{ left: box.w / 2, top: box.h / 2 }} />
    </div>
  );
}
