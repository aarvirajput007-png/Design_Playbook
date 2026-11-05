// Figma's stroke and effect controls that sit beside the panel: the dark dropdown menus (effect types,
// individual strokes, stroke style, width profiles, brushes) and the Stroke settings card (Basic / Dynamic / Brush).
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import { NumField, Seg, SegBtn, Select } from './ui';
import type { BNode, Effect } from './types';
import { BRUSHES, MITER_DEFAULT, PROFILES, brushOf, dashesOf, profileShape, sideMode, sidesCapable, sidesOf, type Profile, type SideMode } from './strokes';

/* ---------- menus ---------- */

/** Figma's dark dropdown, anchored to a control: below it when there is room, else lifted to fit the window. */
export function FigMenu({ at, onClose, children, align = 'left', width, label }: { at: DOMRect; onClose: () => void; children: ReactNode; align?: 'left' | 'right'; width?: number; label?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    let left = align === 'right' ? at.right + 4 - w : at.left;
    left = Math.max(8, Math.min(left, window.innerWidth - w - 8));
    let top = at.bottom + 4;
    // no room below: Figma lifts the menu so its bottom sits by the control
    if (top + h > window.innerHeight - 8) top = Math.max(8, Math.min(at.bottom + 8, window.innerHeight - 8) - h);
    setPos({ left, top });
  }, [at, align]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      e.preventDefault();
      onClose();
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, [onClose]);
  return (
    <>
      <div className="fixed inset-0 z-[95]" data-menu-scrim onPointerDown={(e) => (e.stopPropagation(), onClose())} />
      <div
        ref={ref}
        role="menu"
        aria-label={label}
        data-fig-menu={label}
        data-board-popover
        className="fixed z-[96] rounded-[13px] bg-[#1e1e1e] p-2 text-[11.5px] text-white shadow-[0_10px_30px_rgba(0,0,0,0.5)] ring-1 ring-black/40"
        style={{ left: pos?.left ?? at.left, top: pos?.top ?? at.bottom + 4, minWidth: width ?? 140, visibility: pos ? 'visible' : 'hidden' }}
        onPointerDown={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </>
  );
}
export function FigItem({ on, disabled, onClick, children, icon, check = true, title }: { on?: boolean; disabled?: boolean; onClick?: () => void; children: ReactNode; icon?: ReactNode; check?: boolean; title?: string }) {
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={!!on}
      title={title}
      disabled={disabled}
      className={`flex h-6 w-full items-center gap-2 rounded-[5px] pl-1.5 pr-2 text-left ${disabled ? 'cursor-default text-[#7a7a7a]' : 'hover:bg-[#0d99ff]'}`}
      onClick={onClick}
    >
      {check && <span className="grid w-3 shrink-0 place-items-center">{on && <Check size={12} />}</span>}
      {icon && <span className="grid w-4 shrink-0 place-items-center">{icon}</span>}
      <span className="flex flex-1 items-center gap-1.5 whitespace-nowrap">{children}</span>
    </button>
  );
}
export const FigSep = () => <div className="-mx-2 my-1.5 border-t border-[#383838]" />;

/* ---------- effects ---------- */

/** Figma's effect types, in its add-menu order (Shader is Figma's code effect; Beautiful shadow is Form's own). */
export const FX_MENU: { value: Effect['type'] | 'SHADER'; label: string }[] = [
  { value: 'INNER_SHADOW', label: 'Inner shadow' },
  { value: 'DROP_SHADOW', label: 'Drop shadow' },
  { value: 'LAYER_BLUR', label: 'Layer blur' },
  { value: 'BACKGROUND_BLUR', label: 'Background blur' },
  { value: 'NOISE', label: 'Noise' },
  { value: 'TEXTURE', label: 'Texture' },
  { value: 'GLASS', label: 'Glass' },
];
export const fxLabel = (t: Effect['type']) => (t === 'SMOOTH_SHADOW' ? 'Beautiful shadow' : (FX_MENU.find((x) => x.value === t)?.label ?? t));

/** The effect-type glyphs, as Figma draws them (white line art). */
export function FxIcon({ type }: { type: Effect['type'] | 'SHADER' }) {
  const s = { width: 14, height: 14, viewBox: '0 0 14 14', fill: 'none', stroke: 'currentColor', strokeWidth: 1 } as const;
  if (type === 'INNER_SHADOW')
    return (
      <svg {...s}>
        <rect x="1.5" y="1.5" width="11" height="11" rx="2" />
        <path d="M3 3.5h8M3.5 3v8" strokeWidth={1.6} />
      </svg>
    );
  if (type === 'DROP_SHADOW' || type === 'SMOOTH_SHADOW')
    return (
      <svg {...s}>
        <rect x="1.5" y="1.5" width="10" height="10" rx="2" />
        <path d="M4 12.5h7a1.5 1.5 0 0 0 1.5-1.5V4" strokeWidth={1.4} />
      </svg>
    );
  if (type === 'LAYER_BLUR' || type === 'BACKGROUND_BLUR')
    return (
      <svg {...s}>
        <rect x="1.5" y="1.5" width="11" height="11" rx="2" strokeDasharray={type === 'LAYER_BLUR' ? '1 1.5' : undefined} />
        {[4, 7, 10].flatMap((x) => [4, 7, 10].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r={0.6} fill="currentColor" stroke="none" />))}
      </svg>
    );
  if (type === 'NOISE')
    return (
      <svg {...s}>
        <rect x="1.5" y="1.5" width="11" height="11" rx="2" />
        {[
          [4, 4],
          [8, 5],
          [5, 8],
          [10, 9],
          [7, 10.5],
          [10, 3.5],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={0.75} fill="currentColor" stroke="none" />
        ))}
      </svg>
    );
  if (type === 'TEXTURE')
    return (
      <svg {...s}>
        {[2, 5, 8, 11].flatMap((x, i) => [2, 5, 8, 11].map((y, j) => <circle key={`${x}-${y}`} cx={x + ((i + j) % 2) * 0.6} cy={y} r={(i + j) % 3 ? 0.55 : 0.85} fill="currentColor" stroke="none" />))}
      </svg>
    );
  if (type === 'GLASS')
    return (
      <svg {...s}>
        <circle cx="7" cy="7" r="5.5" />
        <path d="M4 5.5a3.5 3.5 0 0 1 3-2.4" strokeWidth={1.3} />
      </svg>
    );
  return (
    <svg {...s}>
      <path d="M1.5 4.5c2-2 3.5 2 5.5 0s3.5 2 5.5 0M1.5 7.5c2-2 3.5 2 5.5 0s3.5 2 5.5 0M1.5 10.5c2-2 3.5 2 5.5 0s3.5 2 5.5 0" />
    </svg>
  );
}

/** Effects + : Figma's type menu. Nothing is added until a type is chosen. */
export function EffectTypeMenu({ at, current, onPick, close, align = 'right', showShader = true }: { at: DOMRect; current?: Effect['type']; onPick: (t: Effect['type']) => void; close: () => void; align?: 'left' | 'right'; showShader?: boolean }) {
  return (
    <FigMenu at={at} onClose={close} align={align} width={155} label="Effect types">
      {FX_MENU.map((x) => (
        <FigItem key={x.value} on={current === x.value} check={!!current} icon={<FxIcon type={x.value} />} onClick={() => (close(), onPick(x.value as Effect['type']))}>
          {x.label}
        </FigItem>
      ))}
      <FigItem on={current === 'SMOOTH_SHADOW'} check={!!current} icon={<FxIcon type="SMOOTH_SHADOW" />} onClick={() => (close(), onPick('SMOOTH_SHADOW'))} title="Form: a soft, layered shadow from one light">
        Beautiful shadow
      </FigItem>
      {showShader && (
        <>
          <FigSep />
          <FigItem disabled check={!!current} icon={<FxIcon type="SHADER" />} title="Figma's code shaders are not available in Form">
            Shader <span className="rounded-[4px] bg-[#3a3a3a] px-1 text-[10px] text-[#b3b3b3]">Beta</span>
          </FigItem>
        </>
      )}
    </FigMenu>
  );
}

/** Starting values for a new effect of each kind (Figma's defaults). */
export function newEffect(type: Effect['type'], id: string): Effect {
  const base: Effect = { id, type, visible: true, x: 0, y: 4, blur: 4, spread: 0, color: '#000000', opacity: 0.25 };
  if (type === 'INNER_SHADOW') return base;
  if (type === 'LAYER_BLUR' || type === 'BACKGROUND_BLUR') return { ...base, x: 0, y: 0, blur: 4 };
  if (type === 'NOISE') return { ...base, x: 0, y: 0, blur: 0, size: 0.5, amount: 1, noiseType: 'MONO' };
  if (type === 'TEXTURE') return { ...base, x: 0, y: 0, blur: 4, size: 0.5, clipToShape: false };
  if (type === 'GLASS') return { ...base, x: 0, y: 0, blur: 12, size: 0.5, opacity: 0.2 };
  if (type === 'SMOOTH_SHADOW') return { ...base, angle: 180, distance: 18, intensity: 0.1, softness: 0.15 };
  return base;
}

/** Figma disables a drop shadow's Spread where it can't draw it: shapes drawn as paths, text, groups, and frames
 *  without a visible fill (their shadow follows the content). */
export function spreadAllowed(n: BNode): boolean {
  if (['TEXT', 'VECTOR', 'POLYGON', 'STAR', 'LINE', 'ARROW', 'GROUP'].includes(n.type) || n.svg) return false;
  if (n.type === 'RECTANGLE' || n.type === 'ELLIPSE') return true;
  return n.fills.some((f) => f.visible && f.opacity > 0);
}

/* ---------- individual strokes ---------- */

export function SideIcon({ side, size = 14 }: { side: SideMode; size?: number }) {
  const on = (s: 'T' | 'R' | 'B' | 'L') => side === 'ALL' || (side === 'TOP' && s === 'T') || (side === 'RIGHT' && s === 'R') || (side === 'BOTTOM' && s === 'B') || (side === 'LEFT' && s === 'L');
  if (side === 'CUSTOM') return <SlidersHorizontal size={size - 2} />;
  const seg = (s: 'T' | 'R' | 'B' | 'L', d: string) => <path key={s} d={d} strokeWidth={on(s) ? 1.6 : 1} strokeDasharray={on(s) ? undefined : '1 1.4'} />;
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" stroke="currentColor">
      {seg('T', 'M2 2H12')}
      {seg('R', 'M12 2V12')}
      {seg('B', 'M12 12H2')}
      {seg('L', 'M2 12V2')}
    </svg>
  );
}
const SIDE_ITEMS: { v: SideMode; label: string }[] = [
  { v: 'ALL', label: 'All' },
  { v: 'TOP', label: 'Top' },
  { v: 'BOTTOM', label: 'Bottom' },
  { v: 'LEFT', label: 'Left' },
  { v: 'RIGHT', label: 'Right' },
];
export function SidesMenu({ at, mode, onPick, close }: { at: DOMRect; mode: SideMode; onPick: (m: SideMode) => void; close: () => void }) {
  return (
    <FigMenu at={at} onClose={close} align="right" width={116} label="Individual strokes">
      {SIDE_ITEMS.map((x) => (
        <FigItem key={x.v} on={mode === x.v} icon={<SideIcon side={x.v} />} onClick={() => (close(), onPick(x.v))}>
          {x.label}
        </FigItem>
      ))}
      <FigSep />
      <FigItem on={mode === 'CUSTOM'} icon={<SideIcon side="CUSTOM" />} onClick={() => (close(), onPick('CUSTOM'))}>
        Custom
      </FigItem>
    </FigMenu>
  );
}
/** The weights a side choice gives (Figma keeps the weight you see and moves it to the chosen side). */
export function sidesFor(m: SideMode, n: BNode): Partial<BNode> {
  const w = Math.max(...sidesOf(n));
  if (m === 'ALL') return { strokeSides: undefined, strokeWeight: w };
  if (m === 'CUSTOM') return { strokeSides: sidesOf(n), strokeWeight: w };
  const map = { TOP: [w, 0, 0, 0], RIGHT: [0, w, 0, 0], BOTTOM: [0, 0, w, 0], LEFT: [0, 0, 0, w] } as const;
  return { strokeSides: [...map[m]] as [number, number, number, number], strokeWeight: w };
}

/* ---------- stroke settings card ---------- */

function StyleGlyph({ style }: { style: 'SOLID' | 'DASHED' | 'CUSTOM' }) {
  if (style === 'CUSTOM') return null;
  return (
    <svg width="14" height="6" viewBox="0 0 14 6">
      <path d="M0 3H14" stroke="currentColor" strokeWidth={1.2} strokeDasharray={style === 'DASHED' ? '2.5 2' : undefined} />
    </svg>
  );
}
export function ProfileGlyph({ p, w = 64, h = 6, flip }: { p: Profile; w?: number; h?: number; flip?: boolean }) {
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <path d={profileShape(p, w, h, flip)} fill="currentColor" />
    </svg>
  );
}
function BrushGlyph({ id, w = 160, h = 18 }: { id: string; w?: number; h?: number }) {
  const b = brushOf(id);
  if (b.family === 'SCATTER') {
    const dots: ReactNode[] = [];
    let s = 7;
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let x = 4; x < w - 4; x += (b.gap ?? 1) * 5) {
      const y = h / 2 + Math.sin((x / w) * Math.PI * 2) * 3 + (b.spread ?? 0) * (r() * 2 - 1) * 4;
      const k = 1.8 * (1 + (b.sizeJitter ?? 0) * (r() * 2 - 1));
      dots.push(b.stamp === 'DASH' ? <path key={x} d={`M${x} ${y - 3}V${y + 3}`} stroke="currentColor" strokeWidth={1.2} /> : <circle key={x} cx={x} cy={y} r={b.stamp === 'SPECK' ? k * 0.45 : k} fill="currentColor" />);
    }
    return (
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        {dots}
      </svg>
    );
  }
  const N = 48;
  const top: string[] = [];
  const bot: string[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = 4 + t * (w - 8);
    const y = h / 2 + Math.sin(t * Math.PI * 2) * 2.5;
    const k = 4 * (b.width ? b.width(t) : 1);
    top.push(`${x.toFixed(1)},${(y - k).toFixed(1)}`);
    bot.unshift(`${x.toFixed(1)},${(y + k).toFixed(1)}`);
  }
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <path d={`M${top.join(' L')} L${bot.join(' L')} Z`} fill="currentColor" opacity={b.grain ? 0.85 : 1} />
    </svg>
  );
}

function CapIcon({ cap }: { cap: 'NONE' | 'SQUARE' | 'ROUND' }) {
  return (
    <svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor">
      <path d="M2 2V10" strokeWidth={1} />
      {cap === 'NONE' && <path d="M2 4H14M2 8H14" strokeDasharray="0" />}
      {cap === 'SQUARE' && <path d="M2 4H14M2 8H14M2 4" strokeDasharray="1.5 1.2" />}
      {cap === 'ROUND' && <path d="M14 4H6a2 2 0 0 0 0 4h8" />}
    </svg>
  );
}
function JoinIcon({ join }: { join: 'MITER' | 'BEVEL' | 'ROUND' }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor">
      {join === 'MITER' && <path d="M2 3H11V12" />}
      {join === 'BEVEL' && <path d="M2 3H8L11 6V12" />}
      {join === 'ROUND' && <path d="M2 3H7a4 4 0 0 1 4 4v5" />}
      <path d="M2 6.5H7.5V12" strokeDasharray="1 1.3" />
    </svg>
  );
}

/** Figma's Stroke settings card: Basic (style, dashes, cap, width profile, join, miter), Dynamic, Brush. */
export function StrokeSettings({ n, anchor, set, live, commit, close }: { n: BNode; anchor: { left: number; top: number; bottom: number }; set: (p: Partial<BNode>) => void; live: (p: Partial<BNode>) => void; commit: () => void; close: () => void }) {
  const W = 240;
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [auto, setAuto] = useState<number | null>(null);
  const [menu, setMenu] = useState<{ which: 'style' | 'profile' | 'brush'; at: DOMRect } | null>(null);
  const mode = n.strokeMode ?? 'BASIC';
  const style = n.strokeStyle ?? 'SOLID';
  const dashed = !!dashesOf(n) || style !== 'SOLID';
  const join = n.strokeJoin ?? 'MITER';
  const profile = n.strokeProfile ?? 'UNIFORM';
  // placed beside the panel at the button, and kept inside the window as its content grows (Figma's card does)
  useLayoutEffect(() => {
    const h = ref.current?.offsetHeight ?? 0;
    let top = anchor.top - 16;
    if (top + h > window.innerHeight - 16) top = window.innerHeight - 16 - h;
    setAuto(Math.max(8, top));
  }, [anchor.top, mode, style, join, n.strokeBrush?.id]);
  useEffect(() => {
    const k = (ev: KeyboardEvent) => {
      if (ev.key !== 'Escape') return;
      if (document.querySelector('[data-fig-menu]')) return;
      ev.stopImmediatePropagation();
      commit();
      close();
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, [commit, close]);
  const drag = (ev: React.PointerEvent) => {
    if ((ev.target as HTMLElement).closest('button')) return;
    const r = ref.current!.getBoundingClientRect();
    const sx = ev.clientX;
    const sy = ev.clientY;
    const move = (m: PointerEvent) => setPos({ x: r.left + m.clientX - sx, y: r.top + m.clientY - sy });
    const up = () => (window.removeEventListener('pointermove', move), window.removeEventListener('pointerup', up));
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  const left = pos ? pos.x : Math.max(8, anchor.left - W - 1);
  const top = pos ? pos.y : (auto ?? anchor.top - 16);
  const row = (label: string, control: ReactNode, key?: string) => (
    <div key={key ?? label} data-stroke-row={label} className="grid h-7 grid-cols-[80px_minmax(0,1fr)] items-center text-[11px]">
      <span className="text-[#b3b3b3]">{label}</span>
      {control}
    </div>
  );
  const dropBtn = (content: ReactNode, onClick: (r: DOMRect) => void, disabled?: boolean, attr?: string) => (
    <button
      type="button"
      data-stroke-drop={attr}
      disabled={disabled}
      className="flex h-6 min-w-0 flex-1 items-center gap-1.5 rounded-[5px] border border-[#444] px-2 text-left text-[11px] text-white hover:border-[#555] disabled:opacity-40"
      onClick={(e) => onClick(e.currentTarget.getBoundingClientRect())}
    >
      <span className="flex min-w-0 flex-1 items-center gap-1.5 truncate">{content}</span>
      <ChevronDown size={11} className="shrink-0 text-[#b3b3b3]" />
    </button>
  );
  const pct = (v: number) => Math.round(v * 100);
  const dyn = n.strokeDynamic ?? { frequency: 0.75, wiggle: 0.3, smoothen: 0.5 };
  const profileRow = (disabled: boolean) =>
    row(
      'Width profile',
      <div className="flex items-center gap-1.5">
        {dropBtn(<ProfileGlyph p={profile} flip={n.strokeProfileFlip} />, (at) => setMenu({ which: 'profile', at }), disabled, 'profile')}
        <button type="button" title="Flip width profile" aria-label="Flip width profile" data-profile-flip disabled={disabled || profile === 'UNIFORM'} className="grid size-6 place-items-center rounded-[5px] text-[#e6e6e6] hover:bg-[#3a3a3a] disabled:opacity-30 disabled:hover:bg-transparent" style={n.strokeProfileFlip ? { background: '#4a4a4a' } : undefined} onClick={() => set({ strokeProfileFlip: !n.strokeProfileFlip || undefined })}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor">
            <path d="M7 1.5V12.5" strokeDasharray="1 1.3" />
            <path d="M5 4L1.5 7L5 10Z M9 4L12.5 7L9 10Z" />
          </svg>
        </button>
      </div>,
    );
  return (
    <div ref={ref} data-stroke-settings data-board-popover className="fixed z-[72] rounded-[13px] bg-[#2c2c2c] text-white shadow-[0_8px_30px_rgba(0,0,0,0.5)] ring-1 ring-black/40" style={{ left, top, width: W }} onPointerDown={(e) => e.stopPropagation()}>
      <div className="flex h-10 cursor-grab items-center border-b border-[#3a3a3a] pl-4 pr-2 active:cursor-grabbing" onPointerDown={drag}>
        <span className="flex-1 text-[11px] font-semibold">Stroke settings</span>
        <button type="button" aria-label="Close" className="grid size-6 place-items-center rounded-[5px] text-[#b3b3b3] hover:bg-[#3a3a3a] hover:text-white" onClick={() => (commit(), close())}>
          <X size={14} />
        </button>
      </div>
      <div className="flex flex-col gap-2 p-4">
        <Seg>
          {(['BASIC', 'DYNAMIC', 'BRUSH'] as const).map((m) => (
            <SegBtn key={m} active={mode === m} onClick={() => set({ strokeMode: m === 'BASIC' ? undefined : m, ...(m === 'DYNAMIC' && !n.strokeDynamic ? { strokeDynamic: { frequency: 0.75, wiggle: 0.3, smoothen: 0.5 } } : {}), ...(m === 'BRUSH' && !n.strokeBrush ? { strokeBrush: { id: BRUSHES[0].id } } : {}) })}>
              <span className="text-[11px]" data-stroke-mode={m}>
                {m === 'BASIC' ? 'Basic' : m === 'DYNAMIC' ? 'Dynamic' : 'Brush'}
              </span>
            </SegBtn>
          ))}
        </Seg>
        {mode === 'BASIC' && (
          <>
            {row(
              'Style',
              dropBtn(
                <>
                  <StyleGlyph style={style} />
                  {style === 'SOLID' ? 'Solid' : style === 'DASHED' ? 'Dashed' : 'Custom'}
                </>,
                (at) => setMenu({ which: 'style', at }),
                false,
                'style',
              ),
            )}
            {style === 'DASHED' && (
              <>
                {row('Dash', <NumField value={n.strokeDashes?.[0] ?? Math.max(1, n.strokeWeight * 2)} min={0} decimals={2} onChange={(v) => live({ strokeDashes: [v, ...(n.strokeDashes?.length === 2 ? [n.strokeDashes[1]] : [])] })} onCommit={commit} />)}
                {row(
                  'Gap',
                  <div className={n.strokeDashes?.length === 2 ? '' : 'opacity-50'}>
                    <NumField value={n.strokeDashes?.[1] ?? n.strokeDashes?.[0] ?? Math.max(1, n.strokeWeight * 2)} min={0} decimals={2} onChange={(v) => live({ strokeDashes: [n.strokeDashes?.[0] ?? Math.max(1, n.strokeWeight * 2), v] })} onCommit={commit} />
                  </div>,
                )}
              </>
            )}
            {style === 'CUSTOM' && row('Dashes', <DashList value={n.strokeDashes ?? []} onCommit={(v) => set({ strokeDashes: v })} />)}
            {dashed &&
              row(
                'Dash cap',
                <Seg>
                  {(['NONE', 'SQUARE', 'ROUND'] as const).map((c) => (
                    <SegBtn key={c} title={c === 'NONE' ? 'None' : c === 'SQUARE' ? 'Square' : 'Round'} active={(n.strokeCap ?? 'NONE') === c} onClick={() => set({ strokeCap: c === 'NONE' ? undefined : c })}>
                      <CapIcon cap={c} />
                    </SegBtn>
                  ))}
                </Seg>,
              )}
            {profileRow(dashed)}
            {row(
              'Join',
              <Seg>
                {(['MITER', 'BEVEL', 'ROUND'] as const).map((j) => (
                  <SegBtn key={j} title={j === 'MITER' ? 'Miter' : j === 'BEVEL' ? 'Bevel' : 'Round'} active={join === j} onClick={() => set({ strokeJoin: j === 'MITER' ? undefined : j })}>
                    <JoinIcon join={j} />
                  </SegBtn>
                ))}
              </Seg>,
            )}
            {join === 'MITER' && row('Miter angle', <NumField label="∟" value={n.strokeMiter ?? MITER_DEFAULT} suffix="°" decimals={2} min={1} max={180} onChange={(v) => live({ strokeMiter: v })} onCommit={commit} />)}
          </>
        )}
        {mode === 'DYNAMIC' && (
          <>
            {row('Frequency', <NumField label="≈" value={pct(dyn.frequency)} suffix="%" decimals={0} min={0} max={100} onChange={(v) => live({ strokeDynamic: { ...dyn, frequency: v / 100 } })} onCommit={commit} />)}
            {row('Wiggle', <NumField label="∿" value={pct(dyn.wiggle)} suffix="%" decimals={0} min={0} max={100} onChange={(v) => live({ strokeDynamic: { ...dyn, wiggle: v / 100 } })} onCommit={commit} />)}
            {row('Smoothen', <NumField label="⌒" value={pct(dyn.smoothen)} suffix="%" decimals={0} min={0} max={100} onChange={(v) => live({ strokeDynamic: { ...dyn, smoothen: v / 100 } })} onCommit={commit} />)}
          </>
        )}
        {mode === 'BRUSH' && (
          <>
            <button type="button" data-stroke-drop="brush" className="flex h-9 items-center gap-2 rounded-[5px] border border-[#444] px-2 text-white hover:border-[#555]" title={brushOf(n.strokeBrush?.id).name} onClick={(e) => setMenu({ which: 'brush', at: e.currentTarget.getBoundingClientRect() })}>
              <span className="min-w-0 flex-1 overflow-hidden">
                <BrushGlyph id={brushOf(n.strokeBrush?.id).id} />
              </span>
              <ChevronDown size={11} className="shrink-0 text-[#b3b3b3]" />
            </button>
            {row(
              'Direction',
              <Seg>
                <SegBtn title="Backward" active={!!n.strokeBrush?.reverse} onClick={() => set({ strokeBrush: { id: brushOf(n.strokeBrush?.id).id, reverse: true } })}>
                  <ArrowLeft size={12} />
                </SegBtn>
                <SegBtn title="Forward" active={!n.strokeBrush?.reverse} onClick={() => set({ strokeBrush: { id: brushOf(n.strokeBrush?.id).id } })}>
                  <ArrowRight size={12} />
                </SegBtn>
              </Seg>,
            )}
            <div className="-mx-4 border-t border-[#3a3a3a]" />
            {profileRow(false)}
          </>
        )}
      </div>
      {menu?.which === 'style' && (
        <FigMenu at={menu.at} onClose={() => setMenu(null)} label="Stroke style" width={128}>
          {(['SOLID', 'DASHED'] as const).map((s) => (
            <FigItem key={s} on={style === s} icon={<StyleGlyph style={s} />} onClick={() => (setMenu(null), set({ strokeStyle: s === 'SOLID' ? undefined : s, ...(s === 'DASHED' ? { strokeDashes: n.strokeDashes?.length ? n.strokeDashes.slice(0, 2) : [Math.max(1, n.strokeWeight * 2)] } : {}) }))}>
              {s === 'SOLID' ? 'Solid' : 'Dashed'}
            </FigItem>
          ))}
          <FigSep />
          <FigItem on={style === 'CUSTOM'} icon={<span />} onClick={() => (setMenu(null), set({ strokeStyle: 'CUSTOM', strokeDashes: n.strokeDashes?.length ? n.strokeDashes : [Math.max(1, n.strokeWeight * 2), Math.max(1, n.strokeWeight * 4)] }))}>
            Custom
          </FigItem>
        </FigMenu>
      )}
      {menu?.which === 'profile' && (
        <FigMenu at={menu.at} onClose={() => setMenu(null)} label="Width profile" width={128}>
          {PROFILES.map((p) => (
            <FigItem key={p} on={profile === p} onClick={() => (setMenu(null), set({ strokeProfile: p === 'UNIFORM' ? undefined : p, ...(p === 'UNIFORM' ? { strokeProfileFlip: undefined } : {}) }))} title={p.charAt(0) + p.slice(1).toLowerCase()}>
              <span data-profile-item={p}>
                <ProfileGlyph p={p} w={80} h={6} />
              </span>
            </FigItem>
          ))}
        </FigMenu>
      )}
      {menu?.which === 'brush' && (
        <FigMenu at={menu.at} onClose={() => setMenu(null)} label="Brushes" width={208}>
          {(['STRETCH', 'SCATTER'] as const).map((fam, i) => (
            <div key={fam}>
              {i > 0 && <FigSep />}
              <div className="px-2 pb-1 pt-0.5 text-[10.5px] text-[#8c8c8c]">{fam === 'STRETCH' ? 'Stretch' : 'Scatter'}</div>
              {BRUSHES.filter((b) => b.family === fam).map((b) => (
                <FigItem key={b.id} on={brushOf(n.strokeBrush?.id).id === b.id} onClick={() => (setMenu(null), set({ strokeBrush: { id: b.id, reverse: n.strokeBrush?.reverse } }))} title={b.name}>
                  <span data-brush-item={b.id} className="flex items-center gap-2">
                    <BrushGlyph id={b.id} w={110} h={14} />
                    <span className="text-[10.5px] text-[#b3b3b3]">{b.name}</span>
                  </span>
                </FigItem>
              ))}
            </div>
          ))}
        </FigMenu>
      )}
    </div>
  );
}

/** Figma's Custom dashes field: "16, 32, 48, 64" — dash, gap, dash, gap. */
function DashList({ value, onCommit }: { value: number[]; onCommit: (v: number[]) => void }) {
  const [text, setText] = useState(value.join(', '));
  useEffect(() => setText(value.join(', ')), [value]);
  const done = () => {
    const v = text
      .split(/[\s,]+/)
      .map(parseFloat)
      .filter((x) => Number.isFinite(x) && x >= 0);
    onCommit(v);
    setText(v.join(', '));
  };
  return (
    <input
      data-dash-list
      className="h-6 min-w-0 rounded-[5px] bg-[#383838] px-2 text-[11px] text-white outline-none focus:ring-1 focus:ring-[#0d99ff]"
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={done}
      onFocus={(e) => e.currentTarget.select()}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Enter') (e.currentTarget as HTMLInputElement).blur();
      }}
    />
  );
}

/** Figma's Custom individual-stroke fields: Left, Top / Right, Bottom. */
export function SideFields({ n, live, commit }: { n: BNode; live: (p: Partial<BNode>) => void; commit: () => void }) {
  const s = sidesOf(n);
  const setSide = (i: number, v: number) => {
    const next = [...s] as [number, number, number, number];
    next[i] = Math.max(0, v);
    live({ strokeSides: next, strokeWeight: Math.max(...next) });
  };
  const order: { i: number; side: SideMode; title: string }[] = [
    { i: 3, side: 'LEFT', title: 'Left stroke' },
    { i: 0, side: 'TOP', title: 'Top stroke' },
    { i: 1, side: 'RIGHT', title: 'Right stroke' },
    { i: 2, side: 'BOTTOM', title: 'Bottom stroke' },
  ];
  return (
    <div data-stroke-sides className="grid grid-cols-2 gap-2 pr-[60px]">
      {order.map((o) => (
        <NumField key={o.i} label={<SideIcon side={o.side} size={12} />} title={o.title} value={s[o.i]} min={0} onChange={(v) => setSide(o.i, v)} onCommit={commit} />
      ))}
    </div>
  );
}

/** The stroke row under the stroke paints, as Figma lays it out: alignment, weight, Stroke settings and individual
 *  strokes, with the four side fields under it for Custom. */
export function StrokeRow({ nodes, set, setLive, commit }: { nodes: BNode[]; set: (p: Partial<BNode> | ((n: BNode) => Partial<BNode>)) => void; setLive: (p: Partial<BNode> | ((n: BNode) => Partial<BNode>)) => void; commit: () => void }) {
  const n = nodes[0];
  const [card, setCard] = useState<{ left: number; top: number; bottom: number } | null>(null);
  const [menu, setMenu] = useState<DOMRect | null>(null);
  // Custom stays chosen (its four fields showing) even while only one side has weight, as in Figma
  const [custom, setCustom] = useState(false);
  useEffect(() => (setCard(null), setCustom(false)), [n.id]);
  const capable = nodes.every(sidesCapable);
  const mode: SideMode = capable ? (custom && n.strokeSides ? 'CUSTOM' : sideMode(n)) : 'ALL';
  const sides = sidesOf(n);
  const idx = { TOP: 0, RIGHT: 1, BOTTOM: 2, LEFT: 3 } as const;
  const weight = mode === 'ALL' ? n.strokeWeight : mode === 'CUSTOM' ? Math.max(...sides) : sides[idx[mode]];
  const mixedW = mode === 'CUSTOM' ? sides.some((v) => v !== sides[0]) : nodes.some((x) => x.strokeWeight !== n.strokeWeight);
  const setWeight = (v: number) =>
    setLive((x) => {
      const m = sidesCapable(x) ? sideMode(x) : 'ALL';
      if (m === 'ALL') return { strokeWeight: v };
      if (m === 'CUSTOM' || custom) return { strokeSides: [v, v, v, v], strokeWeight: v };
      const s = [...sidesOf(x)] as [number, number, number, number];
      s[idx[m]] = v;
      return { strokeSides: s, strokeWeight: Math.max(...s) };
    });
  const fancy = n.strokeMode === 'DYNAMIC' || n.strokeMode === 'BRUSH';
  const advanced = !!(n.strokeMode || n.strokeStyle || n.strokeJoin || n.strokeProfile || n.strokeCap || n.strokeMiter != null);
  return (
    <>
      <div className="flex items-center gap-1" data-stroke-row-main>
        <div className={`w-[76px] shrink-0 ${fancy ? 'pointer-events-none opacity-40' : ''}`} title={fancy ? 'Dynamic and brush strokes are centred' : undefined} data-stroke-align>
          <Select
            value={fancy ? 'CENTER' : n.strokeAlign}
            options={[
              { value: 'INSIDE', label: 'Inside' },
              { value: 'CENTER', label: 'Center' },
              { value: 'OUTSIDE', label: 'Outside' },
            ]}
            onChange={(v) => set({ strokeAlign: v })}
            width="100%"
          />
        </div>
        <div className="min-w-0 flex-1">
          <NumField label="≡" title="Stroke weight" value={weight} mixed={mixedW} min={0} onChange={setWeight} onCommit={commit} />
        </div>
        <button
          type="button"
          title="Advanced stroke settings"
          aria-label="Advanced stroke settings"
          data-stroke-settings-open
          className="grid size-7 shrink-0 place-items-center rounded-[5px] text-[#e6e6e6] hover:bg-[#3a3a3a]"
          style={card ? { background: '#4a4a4a', color: '#fff' } : advanced ? { color: '#0d99ff' } : undefined}
          onClick={(e) => {
            if (card) return setCard(null);
            const r = e.currentTarget.getBoundingClientRect();
            const panel = e.currentTarget.closest('aside')?.getBoundingClientRect();
            setCard({ left: panel ? panel.left : r.left - 16, top: r.top, bottom: r.bottom });
          }}
        >
          <SlidersHorizontal size={13} />
        </button>
        {capable && (
          <button type="button" title="Individual strokes" aria-label="Individual strokes" data-stroke-sides-open={mode} className="grid size-7 shrink-0 place-items-center rounded-[5px] text-[#e6e6e6] hover:bg-[#3a3a3a]" style={menu || mode !== 'ALL' ? { background: menu ? '#4a4a4a' : undefined, color: mode !== 'ALL' ? '#0d99ff' : '#fff' } : undefined} onClick={(e) => setMenu(e.currentTarget.getBoundingClientRect())}>
            <SideIcon side={mode} />
          </button>
        )}
      </div>
      {capable && mode === 'CUSTOM' && <SideFields n={n} live={(p) => setLive(p)} commit={commit} />}
      {menu && <SidesMenu at={menu} mode={mode} close={() => setMenu(null)} onPick={(m) => (setCustom(m === 'CUSTOM'), set((x) => sidesFor(m, x)))} />}
      {card && <StrokeSettings n={n} anchor={card} set={(p) => set(p)} live={(p) => setLive(p)} commit={commit} close={() => setCard(null)} />}
    </>
  );
}
