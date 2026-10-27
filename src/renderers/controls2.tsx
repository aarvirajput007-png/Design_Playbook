/**
 * Control elements, batch 2: colour picker, date picker, FAB, radio, rating, slider, stepper,
 * tabs, tile and time picker. Each renderer switches on `spec.kind`; web kinds are plain names,
 * iOS kinds start with `ios-`, Android kinds with `m3-`. Modelled on Linear, Figma, Notion,
 * Airbnb, Calendly, Google Calendar/Flights/Play/Home, Apple Maps/Music/Health/Clock and the
 * Material 3 + HIG kits.
 */
import type { ComponentType, CSSProperties, ReactNode } from 'react';
import { PLATFORM_FONT } from '../lib/platform';
import type { ComponentSpec, Platform } from '../types';
import { Icon, alpha, bool, list, num, shadow, str, type RenderProps } from './util';

/** `|`-separated list that keeps empty entries so position i belongs to item i. */
const pipes = (spec: ComponentSpec, key: string): string[] => {
  const raw = str(spec, key);
  return raw ? raw.split('|').map((s) => s.trim()) : [];
};
/** Comma-separated numbers, e.g. "0,2". */
const nums = (spec: ComponentSpec, key: string): number[] => list(spec, key).map(Number).filter((n) => !Number.isNaN(n));

/* Web */
const INK = '#101828';
const SUB = '#667085';
/* iOS */
const IB = '#007aff';
const IBG = '#f2f2f7';
const ISEP = 'rgba(60,60,67,0.18)';
const ISUB = 'rgba(60,60,67,0.6)';
const IFILL = 'rgba(118,118,128,0.12)';
/* Material 3 baseline */
const P = '#6750a4';
const ON = '#1d1b20';
const ONV = '#49454f';
const SURF = '#fef7ff';
const SC = '#f3edf7';
const SCH = '#ece6f0';
const SCHH = '#e6e0e9';
const SCL = '#f7f2fa';
const SEC = '#e8def8';
const OUT = '#79747e';
const OUTV = '#cac4d0';
const PC = '#eaddff';
const ONPC = '#21005d';

const root = (platform: Platform, width: number, extra: CSSProperties = {}): CSSProperties => ({ width, fontFamily: PLATFORM_FONT[platform], ...extra });
const CHECKER = 'repeating-conic-gradient(#d1d1d6 0% 25%, #ffffff 0% 50%) 0 0 / 10px 10px';
const HUES = 'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)';

/* ---------- shared platform parts ---------- */

function IosGroup({ header, footer, children, dark }: { header?: string; footer?: string; children: ReactNode; dark?: boolean }) {
  return (
    <div className="flex flex-col" style={{ gap: 6 }}>
      {header && <span style={{ fontSize: 13, color: dark ? 'rgba(235,235,245,0.6)' : ISUB, padding: '0 16px', textTransform: 'uppercase' }}>{header}</span>}
      <div className="flex flex-col overflow-hidden" style={{ borderRadius: 10, background: dark ? '#1c1c1e' : '#fff' }}>
        {children}
      </div>
      {footer && <span style={{ fontSize: 13, lineHeight: 1.35, color: dark ? 'rgba(235,235,245,0.6)' : ISUB, padding: '0 16px' }}>{footer}</span>}
    </div>
  );
}

function IosRow({ children, last, m, dark, inset = 16 }: { children: ReactNode; last?: boolean; m?: string; dark?: boolean; inset?: number }) {
  return (
    <div data-m={m} className="relative flex items-center" style={{ minHeight: 44, padding: '0 16px', gap: 12, fontSize: 17, color: dark ? '#fff' : '#000' }}>
      {children}
      {!last && <span className="absolute" style={{ left: inset, right: 0, bottom: 0, height: 0.5, background: dark ? 'rgba(84,84,88,0.65)' : ISEP }} />}
    </div>
  );
}

function IosToggle({ on, color = '#34c759' }: { on: boolean; color?: string }) {
  return (
    <span className="relative shrink-0" style={{ width: 51, height: 31, borderRadius: 16, background: on ? color : 'rgba(120,120,128,0.16)' }}>
      <span className="absolute" style={{ top: 2, left: on ? 22 : 2, width: 27, height: 27, borderRadius: 14, background: '#fff', boxShadow: '0 3px 8px rgba(0,0,0,0.15), 0 3px 1px rgba(0,0,0,0.06)' }} />
    </span>
  );
}

function IosIconBox({ icon, color }: { icon: string; color: string }) {
  return (
    <span className="flex shrink-0 items-center justify-center" style={{ width: 29, height: 29, borderRadius: 7, background: color, color: '#fff' }}>
      <Icon name={icon} size={17} strokeWidth={2.2} />
    </span>
  );
}

function M3Radio({ on, color = P, halo }: { on: boolean; color?: string; halo?: boolean }) {
  return (
    <span className="flex shrink-0 items-center justify-center" style={{ width: 40, height: 40, borderRadius: 20, background: halo ? alpha(color, 0.1) : undefined }}>
      <span className="flex items-center justify-center" style={{ width: 20, height: 20, borderRadius: 10, boxShadow: `inset 0 0 0 2px ${on ? color : ONV}` }}>
        {on && <span style={{ width: 10, height: 10, borderRadius: 5, background: color }} />}
      </span>
    </span>
  );
}

function WebRadio({ on, accent }: { on: boolean; accent: string }) {
  return (
    <span className="flex shrink-0 items-center justify-center" style={{ width: 18, height: 18, borderRadius: 9, background: on ? accent : '#fff', boxShadow: on ? `0 1px 2px ${alpha(accent, 0.35)}` : `inset 0 0 0 1px ${'rgba(16,24,40,0.2)'}, 0 1px 2px rgba(16,24,40,0.05)` }}>
      {on && <span style={{ width: 6, height: 6, borderRadius: 3, background: '#fff' }} />}
    </span>
  );
}

function M3Btn({ children, color = P }: { children: ReactNode; color?: string }) {
  return <span style={{ height: 40, padding: '0 12px', display: 'inline-flex', alignItems: 'center', fontSize: 14, fontWeight: 500, color, letterSpacing: 0.1 }}>{children}</span>;
}

/* ---------- premium web primitives ---------- */

const HAIR = 'rgba(16,24,40,0.08)';
const HAIR2 = 'rgba(16,24,40,0.12)';
const INK2 = '#344054';
const MUTE = '#98a2b3';
const SURF_W = '#f9fafb';
/** Raised web surface: hairline ring + soft layered shadow. */
const wCard = (extra: CSSProperties = {}, lift: 'pop' | 'card' = 'card'): CSSProperties => ({
  background: '#fff',
  borderRadius: 12,
  boxShadow:
    lift === 'pop'
      ? `0 0 0 1px ${HAIR}, 0 1px 2px rgba(16,24,40,0.04), 0 12px 32px -8px rgba(16,24,40,0.18), 0 4px 8px -4px rgba(16,24,40,0.06)`
      : `0 0 0 1px ${HAIR}, 0 1px 2px rgba(16,24,40,0.05), 0 4px 12px -4px rgba(16,24,40,0.06)`,
  ...extra,
});
/** Focus treatment: 1px accent + 3px ring at 16%. */
const focusRing = (c: string) => `0 0 0 1px ${c}, 0 0 0 4px ${alpha(c, 0.16)}`;
const UI: CSSProperties = { letterSpacing: '-0.006em' };
const HEAD: CSSProperties = { letterSpacing: '-0.018em' };
const TAB: CSSProperties = { fontVariantNumeric: 'tabular-nums' };

/** Single-line text node (Figma: hug, no wrap). */
function T({ children, s, m }: { children: ReactNode; s?: CSSProperties; m?: string }) {
  return <span data-m={m} style={{ whiteSpace: 'nowrap', ...s }}>{children}</span>;
}
/** Multi-line paragraph text. */
function Pg({ children, s }: { children: ReactNode; s?: CSSProperties }) {
  return <span style={{ display: 'block', ...s }}>{children}</span>;
}
/** Fixed-size flex box holding an icon. */
function IB_({ name, size = 16, box, color, bg, r, sw, s }: { name: string; size?: number; box?: number; color?: string; bg?: string; r?: number; sw?: number; s?: CSSProperties }) {
  const b = box ?? size;
  return (
    <span className="flex shrink-0 items-center justify-center" style={{ width: b, height: b, borderRadius: r, background: bg, color, ...s }}>
      <Icon name={name} size={size} strokeWidth={sw ?? 2} />
    </span>
  );
}
function WBtn({ children, kind = 'secondary', accent = INK, h = 32, icon, s }: { children: ReactNode; kind?: 'primary' | 'secondary' | 'ghost'; accent?: string; h?: number; icon?: string; s?: CSSProperties }) {
  const prim = kind === 'primary';
  return (
    <span
      className="flex shrink-0 items-center justify-center"
      style={{
        height: h,
        gap: 6,
        padding: `0 ${h >= 36 ? 14 : 12}px`,
        borderRadius: 8,
        fontSize: 13,
        fontWeight: 500,
        whiteSpace: 'nowrap',
        ...UI,
        color: prim ? '#fff' : INK2,
        background: prim ? accent : kind === 'ghost' ? 'transparent' : '#fff',
        boxShadow: prim ? `inset 0 1px 0 rgba(255,255,255,0.16), 0 0 0 1px ${accent}, 0 1px 2px rgba(16,24,40,0.12)` : kind === 'ghost' ? undefined : `0 0 0 1px ${HAIR2}, 0 1px 2px rgba(16,24,40,0.05)`,
        ...s,
      }}
    >
      {icon && <IB_ name={icon} size={14} />}
      <T>{children}</T>
    </span>
  );
}
function Kbd({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return (
    <span className="flex shrink-0 items-center justify-center" style={{ minWidth: 18, height: 18, padding: '0 4px', borderRadius: 4, fontSize: 11, fontWeight: 500, color: dark ? 'rgba(255,255,255,0.7)' : SUB, background: dark ? 'rgba(255,255,255,0.08)' : '#fff', boxShadow: dark ? 'inset 0 0 0 1px rgba(255,255,255,0.12)' : `0 0 0 1px ${HAIR2}, 0 1px 0 ${HAIR2}`, whiteSpace: 'nowrap' }}>
      {children}
    </span>
  );
}
/** Small sparkle used for AI-native affordances. */
function Spark({ c = '#7a5af8', size = 14 }: { c?: string; size?: number }) {
  return <IB_ name="Sparkles" size={size} color={c} />;
}

/* ---------- calendar maths ---------- */

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MON3 = MONTHS.map((m) => m.slice(0, 3));
const DOW3 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function monthCells(y: number, m: number, weekStart = 0): (number | null)[] {
  const lead = (new Date(y, m, 1).getDay() - weekStart + 7) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  const cells: (number | null)[] = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= days; d++) cells.push(d);
  while (cells.length % 7) cells.push(null);
  return cells;
}
const dowLabels = (weekStart: number, len: 1 | 2 | 3, upper = false) =>
  Array.from({ length: 7 }, (_, i) => {
    const s = DOW3[(i + weekStart) % 7].slice(0, len);
    return upper ? s.toUpperCase() : s;
  });

interface CalOpts {
  y: number;
  m: number;
  ws?: number;
  sel?: number;
  start?: number;
  end?: number;
  today?: number;
  cell: number;
  rowH?: number;
  fs: number;
  fw?: number;
  ink: string;
  muted?: string;
  accent: string;
  onAccent?: string;
  band?: string;
  dot?: number;
  dotRadius?: number;
  todayMode?: 'ring' | 'text' | 'none';
  tintSelected?: boolean;
  strikeBefore?: number;
  maxRows?: number;
  gapY?: number;
  selShadow?: string;
  strike?: boolean;
  dots?: number[];
  dotColor?: string;
}

/** Month grid with single selection or a start/end range band. Built as flex week rows (Figma auto layout). */
function Cal(o: CalOpts) {
  const cells = monthCells(o.y, o.m, o.ws ?? 0);
  const all = o.maxRows ? cells.slice(0, o.maxRows * 7) : cells;
  const dot = o.dot ?? o.cell - 4;
  const rowH = o.rowH ?? o.cell;
  const r = o.dotRadius ?? dot / 2;
  const range = o.start !== undefined && o.end !== undefined;
  const weeks: (number | null)[][] = [];
  for (let i = 0; i < all.length; i += 7) weeks.push(all.slice(i, i + 7));
  return (
    <div data-m="grid" className="flex flex-col" style={{ gap: o.gapY ?? 0 }}>
      {weeks.map((wk, wi) => (
        <div key={wi} className="flex">
          {wk.map((d, col) => {
            if (d === null) return <span key={col} style={{ width: o.cell, height: rowH, flexShrink: 0 }} />;
            const isEnd = range && (d === o.start || d === o.end);
            const inBand = range && d >= o.start! && d <= o.end! && o.start !== o.end;
            const isSel = d === o.sel || isEnd;
            const isToday = d === o.today;
            const past = o.strikeBefore !== undefined && d < o.strikeBefore;
            const tint = isSel && o.tintSelected && !isToday;
            const rowStart = col === 0 || d === 1;
            const rowEnd = col === 6;
            let bandBg: string | undefined;
            if (inBand) {
              if (d === o.start && !rowEnd) bandBg = `linear-gradient(to right, transparent 50%, ${o.band} 50%)`;
              else if (d === o.end && !rowStart) bandBg = `linear-gradient(to right, ${o.band} 50%, transparent 50%)`;
              else if (d !== o.start && d !== o.end) bandBg = o.band;
            }
            return (
              <span key={col} className="flex shrink-0 items-center justify-center" style={{ width: o.cell, height: rowH }}>
                <span
                  className="flex items-center justify-center"
                  style={{
                    width: o.cell,
                    height: dot,
                    background: bandBg,
                    borderTopLeftRadius: rowStart && d !== o.start ? dot / 2 : 0,
                    borderBottomLeftRadius: rowStart && d !== o.start ? dot / 2 : 0,
                    borderTopRightRadius: (rowEnd || d === o.end) && d !== o.end ? dot / 2 : 0,
                    borderBottomRightRadius: (rowEnd || d === o.end) && d !== o.end ? dot / 2 : 0,
                  }}
                >
                  <span
                    data-m={isSel ? 'selected' : undefined}
                    className="flex items-center justify-center"
                    style={{
                      width: dot,
                      height: dot,
                      borderRadius: r,
                      fontSize: o.fs,
                      fontVariantNumeric: 'tabular-nums',
                      fontWeight: isSel ? Math.max(600, o.fw ?? 400) : isToday && o.todayMode === 'text' ? 600 : o.fw ?? 400,
                      background: isSel ? (tint ? alpha(o.accent, 0.12) : o.accent) : undefined,
                      color: isSel ? (tint ? o.accent : o.onAccent ?? '#fff') : past ? o.muted ?? '#b0b0b0' : isToday && o.todayMode !== 'none' ? o.accent : o.ink,
                      boxShadow: isSel && o.selShadow ? o.selShadow : isToday && !isSel && o.todayMode === 'ring' ? `inset 0 0 0 1px ${o.accent}` : undefined,
                      textDecoration: past && o.strike !== false ? 'line-through' : undefined,
                      position: 'relative',
                    }}
                  >
                    <T>{d}</T>
                    {o.dots?.includes(d) && <span className="absolute" style={{ bottom: Math.max(3, dot / 2 - 13), width: 4, height: 4, borderRadius: 2, background: isSel && !tint ? (o.onAccent ?? '#fff') : o.dotColor ?? o.accent }} />}
                  </span>
                </span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/** Weekday header row with fixed-width flex cells. */
function DowRow({ ws, len, upper, cell, s }: { ws: number; len: 1 | 2 | 3; upper?: boolean; cell: number; s?: CSSProperties }) {
  return (
    <div className="flex">
      {dowLabels(ws, len, upper).map((d, i) => (
        <span key={i} className="flex shrink-0 items-center justify-center" style={{ width: cell, height: 28, ...s }}>
          <T>{d}</T>
        </span>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Colour picker                                                       */
/* ------------------------------------------------------------------ */

// #region ColorPickerR
/**
 * kind: swatches (Linear label colour) · figma (SV square + hue/opacity) · menu (Notion text/background)
 *       ios-grid · ios-spectrum (UIColorPickerViewController) · ios-well (ColorPicker rows)
 *       m3-styles (Pixel wallpaper colour chips) · m3-basic (dialog grid) · m3-sheet (Keep note colour)
 */
export function ColorPickerR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'swatches');
  const colors = list(spec, 'colors');
  const names = pipes(spec, 'names');
  const sel = num(spec, 'selected', 0);
  const accent = str(spec, 'accent', '#5e6ad2');
  const value = str(spec, 'value', colors[sel] ?? '#5e6ad2');
  const title = str(spec, 'title');

  if (kind === 'swatches') {
    const w = num(spec, 'width', 300);
    const cols = num(spec, 'columns', 8);
    const pad = 14;
    const sw = 22;
    const gap = Math.floor((w - pad * 2 - cols * sw) / (cols - 1));
    const recent = list(spec, 'recent');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { ...wCard({}, 'pop'), padding: 0, color: INK, ...UI })}>
        <div className="flex items-center" style={{ gap: 8, padding: `12px ${pad}px 10px` }}>
          <T s={{ fontSize: 13, fontWeight: 600, flex: 1 }}>{title || 'Label colour'}</T>
          {str(spec, 'chip') && (
            <span data-m="preview" className="flex items-center" style={{ gap: 6, height: 22, padding: '0 8px', borderRadius: 11, background: alpha(value, 0.1), boxShadow: `inset 0 0 0 1px ${alpha(value, 0.28)}` }}>
              <span style={{ width: 8, height: 8, borderRadius: 4, background: value }} />
              <T s={{ fontSize: 12, fontWeight: 500, color: INK }}>{str(spec, 'chip')}</T>
            </span>
          )}
        </div>
        <div data-m="swatches" className="flex flex-wrap" style={{ gap: `10px ${gap}px`, padding: `0 ${pad}px 14px` }}>
          {colors.map((c, i) => (
            <span key={c + i} className="flex shrink-0 items-center justify-center" style={{ width: sw, height: sw, borderRadius: sw / 2, background: c, color: '#fff', boxShadow: i === sel ? `0 0 0 2px #fff, 0 0 0 3.5px ${c}` : 'inset 0 0 0 1px rgba(16,24,40,0.1)' }}>
              {i === sel && <Icon name="Check" size={12} strokeWidth={3.2} />}
            </span>
          ))}
        </div>
        {recent.length > 0 && (
          <div className="flex items-center" style={{ gap: 8, padding: `0 ${pad}px 12px` }}>
            <T s={{ fontSize: 12, color: SUB, width: 46 }}>Recent</T>
            {recent.map((c, i) => <span key={c + i} style={{ width: 16, height: 16, borderRadius: 4, background: c, boxShadow: 'inset 0 0 0 1px rgba(16,24,40,0.1)' }} />)}
          </div>
        )}
        <div className="flex flex-col" style={{ gap: 6, padding: `12px ${pad}px`, borderTop: `1px solid ${HAIR}` }}>
          <div className="flex items-center" style={{ gap: 8 }}>
            <div data-m="hex" className="flex flex-1 items-center" style={{ height: 32, gap: 8, padding: '0 10px', borderRadius: 8, background: '#fff', boxShadow: focusRing(accent) }}>
              <span style={{ width: 16, height: 16, borderRadius: 4, background: value, boxShadow: 'inset 0 0 0 1px rgba(16,24,40,0.12)' }} />
              <T s={{ fontSize: 13, color: MUTE }}>#</T>
              <T s={{ fontSize: 13, fontWeight: 500, color: INK, flex: 1, ...TAB, letterSpacing: '0.02em', fontFamily: "'JetBrains Mono', ui-monospace, monospace" }}>{value.replace('#', '').toUpperCase()}</T>
              <span style={{ width: 1, height: 16, background: accent }} />
            </div>
            <span className="flex shrink-0 items-center justify-center" style={{ width: 32, height: 32, borderRadius: 8, color: INK2, boxShadow: `0 0 0 1px ${HAIR2}, 0 1px 2px rgba(16,24,40,0.05)` }}>
              <Icon name="Pipette" size={15} />
            </span>
          </div>
          <div className="flex items-center" style={{ gap: 5, color: '#079455' }}>
            <IB_ name="CircleCheck" size={13} />
            <T s={{ fontSize: 12, color: SUB }}>{str(spec, 'contrast', 'Readable on light and dark · AA 4.6:1')}</T>
          </div>
        </div>
        <div className="flex items-center" style={{ gap: 8, padding: `10px ${pad}px`, borderTop: `1px solid ${HAIR}`, background: SURF_W, borderRadius: '0 0 12px 12px' }}>
          <span className="flex flex-1 items-center" style={{ gap: 4 }}>
            <Kbd>esc</Kbd>
            <T s={{ fontSize: 12, color: SUB }}>to cancel</T>
          </span>
          <WBtn h={28}>Cancel</WBtn>
          <WBtn h={28} kind="primary" accent={accent}>Save</WBtn>
        </div>
      </div>
    );
  }

  if (kind === 'figma') {
    const w = num(spec, 'width', 260);
    const inner = w - 24;
    const areaH = num(spec, 'areaHeight', 172);
    const hue = num(spec, 'hue', 228), s = num(spec, 'sat', 0.73), v = num(spec, 'val', 0.86);
    const opacity = num(spec, 'opacity', 100);
    const FG = '#1e1e1e', FS = 11;
    const field: CSSProperties = { height: 24, padding: '0 8px', borderRadius: 5, background: '#f5f5f5', fontSize: FS, display: 'flex', alignItems: 'center' };
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { borderRadius: 13, background: '#fff', boxShadow: '0 0 0 0.5px rgba(0,0,0,0.15), 0 2px 5px rgba(0,0,0,0.15), 0 10px 16px -4px rgba(0,0,0,0.12)', fontSize: FS, color: FG, letterSpacing: '0.005em' })}>
        <div className="flex items-center" style={{ height: 40, gap: 4, padding: '0 8px 0 12px', borderBottom: '1px solid #e6e6e6' }}>
          <span className="flex items-center" style={{ height: 24, padding: '0 8px', borderRadius: 5, background: '#f5f5f5' }}><T s={{ fontWeight: 550 }}>Custom</T></span>
          <span className="flex items-center" style={{ height: 24, padding: '0 8px' }}><T s={{ color: '#8a8a8a', fontWeight: 500 }}>Libraries</T></span>
          <span className="flex-1" />
          <IB_ name="Plus" size={14} box={24} color={FG} />
          <IB_ name="X" size={14} box={24} color={FG} />
        </div>
        <div className="flex items-center" style={{ height: 36, gap: 2, padding: '0 8px' }}>
          {['Square', 'Blend', 'CircleDot', 'Image', 'Film'].map((ic, i) => (
            <IB_ key={ic} name={ic} size={14} box={24} r={5} color={i === 0 ? FG : '#8a8a8a'} bg={i === 0 ? '#f0f0f0' : undefined} s={i === 0 ? { boxShadow: 'inset 0 0 0 1px #e6e6e6' } : undefined} />
          ))}
          <span className="flex-1" />
          <T s={{ color: '#8a8a8a' }}>Solid</T>
        </div>
        <div className="flex flex-col" style={{ gap: 10, padding: '0 12px 12px' }}>
          <div data-m="area" className="relative" style={{ height: areaH, borderRadius: 4, background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent), hsl(${hue} 100% 50%)`, boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.08)' }}>
            <span className="absolute" style={{ left: s * inner - 7, top: (1 - v) * areaH - 7, width: 14, height: 14, borderRadius: 7, border: '2px solid #fff', background: value, boxShadow: '0 0 0 1px rgba(0,0,0,0.25), 0 1px 3px rgba(0,0,0,0.3)' }} />
          </div>
          <div className="flex items-center" style={{ gap: 10 }}>
            <IB_ name="Pipette" size={14} box={24} r={5} color={FG} />
            <div className="flex flex-1 flex-col" style={{ gap: 8 }}>
              <span data-m="hue" className="relative" style={{ height: 10, borderRadius: 5, background: HUES }}>
                <span className="absolute" style={{ left: `calc(${(hue / 360) * 100}% - 6px)`, top: -1, width: 12, height: 12, borderRadius: 6, border: '2px solid #fff', background: `hsl(${hue} 100% 50%)`, boxShadow: '0 0 0 1px rgba(0,0,0,0.2), 0 1px 2px rgba(0,0,0,0.2)' }} />
              </span>
              <span className="relative" style={{ height: 10, borderRadius: 5, background: `linear-gradient(to right, transparent, ${value}), ${CHECKER}` }}>
                <span className="absolute" style={{ left: `calc(${opacity}% - 6px)`, top: -1, width: 12, height: 12, borderRadius: 6, border: '2px solid #fff', background: value, boxShadow: '0 0 0 1px rgba(0,0,0,0.2), 0 1px 2px rgba(0,0,0,0.2)' }} />
              </span>
            </div>
          </div>
          <div className="flex items-center" style={{ gap: 4 }}>
            <span className="flex items-center" style={{ ...field, background: 'transparent', padding: '0 4px', gap: 2 }}>
              <T>Hex</T>
              <Icon name="ChevronDown" size={11} />
            </span>
            <span className="flex flex-1 items-center" style={{ ...field, boxShadow: 'inset 0 0 0 1px #0d99ff', background: '#fff' }}><T s={{ ...TAB, letterSpacing: '0.03em' }}>{value.replace('#', '').toUpperCase()}</T></span>
            <span className="flex items-center" style={{ ...field, width: 52, gap: 2 }}>
              <T s={{ ...TAB, flex: 1 }}>{opacity}</T>
              <T s={{ color: '#8a8a8a' }}>%</T>
            </span>
          </div>
        </div>
        <div className="flex flex-col" style={{ gap: 8, padding: '10px 12px 12px', borderTop: '1px solid #e6e6e6' }}>
          <div className="flex items-center">
            <T s={{ fontWeight: 550, flex: 1 }}>{str(spec, 'docTitle', 'On this page')}</T>
            <Icon name="ChevronDown" size={12} color="#8a8a8a" />
          </div>
          <div className="flex flex-wrap" style={{ gap: 8 }}>
            {colors.map((c, i) => (
              <span key={c + i} style={{ width: 18, height: 18, borderRadius: 3, background: c, flexShrink: 0, boxShadow: c.toLowerCase() === value.toLowerCase() ? `0 0 0 2px #fff, 0 0 0 3px #0d99ff` : 'inset 0 0 0 1px rgba(0,0,0,0.1)' }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'menu') {
    const bgs = list(spec, 'bgs');
    const selBg = num(spec, 'selectedBg', -1);
    const NI = '#37352f', NS = 'rgba(55,53,47,0.5)';
    const last = num(spec, 'lastUsed', -1);
    const row = (n: string, i: number, mode: 'text' | 'bg', key?: string) => {
      const on = mode === 'text' ? i === sel : i === selBg;
      const hover = key === undefined && mode === 'text' && i === num(spec, 'hover', -1);
      return (
        <div key={key ?? mode + n} data-m={on ? 'option' : undefined} className="flex items-center" style={{ height: 28, gap: 8, padding: '0 8px', borderRadius: 6, background: on || hover ? 'rgba(55,53,47,0.06)' : undefined }}>
          <span className="flex shrink-0 items-center justify-center" style={{ width: 20, height: 20, borderRadius: 4, fontSize: 13, fontWeight: 500, color: mode === 'text' ? colors[i] : NI, background: mode === 'bg' ? bgs[i] : '#fff', boxShadow: 'inset 0 0 0 1px rgba(55,53,47,0.16)' }}>
            <T>A</T>
          </span>
          <T s={{ fontSize: 14, color: NI, flex: 1 }}>{mode === 'text' ? `${n} text` : `${n} background`}</T>
          {on && <IB_ name="Check" size={14} color={NI} />}
        </div>
      );
    };
    const label = (t: string) => <T s={{ fontSize: 12, fontWeight: 500, color: NS, padding: '8px 8px 4px' }}>{t}</T>;
    return (
      <div data-m-root className="flex flex-col" style={root(platform, num(spec, 'width', 260), { padding: '6px 4px', borderRadius: 10, background: '#fff', boxShadow: '0 0 0 1px rgba(15,15,15,0.05), 0 3px 6px rgba(15,15,15,0.1), 0 9px 24px rgba(15,15,15,0.2)', ...UI })}>
        <div className="flex items-center" style={{ gap: 6, height: 28, margin: '0 4px 4px', padding: '0 6px', borderRadius: 6, background: 'rgba(242,241,238,0.6)', boxShadow: 'inset 0 0 0 1px rgba(15,15,15,0.1)' }}>
          <IB_ name="Search" size={13} color={NS} />
          <T s={{ fontSize: 13, color: NS }}>Search colours…</T>
        </div>
        {last >= 0 && label('Last used')}
        {last >= 0 && row(names[last], last, 'bg', 'last')}
        {label('Text colour')}
        {names.map((n, i) => row(n, i, 'text'))}
        {bgs.length > 0 && label('Background colour')}
        {bgs.length > 0 && names.map((n, i) => (bgs[i] ? row(n, i, 'bg') : null))}
      </div>
    );
  }

  if (kind === 'ios-grid' || kind === 'ios-spectrum') {
    const w = num(spec, 'width', 340);
    const grid = kind === 'ios-grid';
    const hues = [200, 215, 235, 262, 292, 330, 0, 15, 30, 42, 54, 75];
    const selCell = num(spec, 'cell', 37);
    const opacity = num(spec, 'opacity', 100);
    const segs = ['Grid', 'Spectrum', 'Sliders'];
    const saved = list(spec, 'saved');
    const inner = w - 32;
    const cw = inner / 12;
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '6px 16px 24px', gap: 16, borderRadius: '38px 38px 0 0', background: 'rgba(250,250,252,0.94)', boxShadow: '0 0 0 0.5px rgba(0,0,0,0.08), 0 -10px 40px rgba(0,0,0,0.12)' })}>
        <span style={{ width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)', alignSelf: 'center' }} />
        <div className="flex items-center" style={{ height: 36, gap: 8 }}>
          <IB_ name="Pipette" size={18} box={36} r={18} color="#000" bg="rgba(255,255,255,0.8)" s={{ boxShadow: '0 0 0 0.5px rgba(0,0,0,0.06), 0 2px 8px rgba(0,0,0,0.08)' }} />
          <span className="flex flex-1 justify-center"><T s={{ fontSize: 17, fontWeight: 600, letterSpacing: '-0.43px' }}>{title || 'Colours'}</T></span>
          <IB_ name="X" size={16} sw={2.6} box={36} r={18} color="#000" bg="rgba(255,255,255,0.8)" s={{ boxShadow: '0 0 0 0.5px rgba(0,0,0,0.06), 0 2px 8px rgba(0,0,0,0.08)' }} />
        </div>
        <div className="flex" style={{ height: 32, padding: 2, borderRadius: 16, background: IFILL }}>
          {segs.map((sg, i) => {
            const on = (grid && i === 0) || (!grid && i === 1);
            return (
              <span key={sg} className="flex flex-1 items-center justify-center" style={{ borderRadius: 14, background: on ? '#fff' : undefined, boxShadow: on ? '0 3px 8px rgba(0,0,0,0.12), 0 0 0 0.5px rgba(0,0,0,0.04)' : undefined }}>
                <T s={{ fontSize: 13, fontWeight: on ? 600 : 500, letterSpacing: '-0.08px' }}>{sg}</T>
              </span>
            );
          })}
        </div>
        {grid ? (
          <div data-m="grid" className="flex flex-col overflow-hidden" style={{ borderRadius: 10 }}>
            {Array.from({ length: 10 }, (_, r) => (
              <div key={r} className="flex">
                {Array.from({ length: 12 }, (__, c) => {
                  const i = r * 12 + c;
                  const bg = r === 0 ? `hsl(0 0% ${100 - (c / 11) * 100}%)` : `hsl(${hues[c]} ${r < 8 ? 100 : 90}% ${14 + (r - 1) * 8.6}%)`;
                  const on = i === selCell;
                  return <span key={c} style={{ width: cw, height: cw, flexShrink: 0, background: bg, boxShadow: on ? 'inset 0 0 0 3px #fff, 0 0 0 1px rgba(0,0,0,0.2)' : undefined, position: 'relative', zIndex: on ? 1 : 0, borderRadius: on ? 4 : 0 }} />;
                })}
              </div>
            ))}
          </div>
        ) : (
          <div data-m="spectrum" className="relative" style={{ height: 196, borderRadius: 10, background: `linear-gradient(to bottom, #fff 0%, rgba(255,255,255,0) 50%, rgba(0,0,0,0) 50%, #000 100%), ${HUES}` }}>
            <span className="absolute" style={{ left: `calc(${num(spec, 'x', 0.62) * 100}% - 15px)`, top: `calc(${num(spec, 'y', 0.42) * 100}% - 15px)`, width: 30, height: 30, borderRadius: 15, border: '3px solid #fff', background: value, boxShadow: '0 2px 8px rgba(0,0,0,0.3)' }} />
          </div>
        )}
        <div className="flex flex-col" style={{ gap: 8 }}>
          <T s={{ fontSize: 13, fontWeight: 600, color: ISUB, letterSpacing: '-0.08px' }}>OPACITY</T>
          <div className="flex items-center" style={{ gap: 12 }}>
            <span data-m="opacity" className="relative flex-1" style={{ height: 36, borderRadius: 18, background: `linear-gradient(to right, transparent, ${value}), ${CHECKER}`, boxShadow: 'inset 0 0 0 0.5px rgba(0,0,0,0.1)' }}>
              <span className="absolute" style={{ top: 2, left: `calc(${opacity}% - ${opacity > 50 ? 34 : 0}px)`, width: 32, height: 32, borderRadius: 16, border: '3px solid #fff', background: value, boxShadow: '0 2px 6px rgba(0,0,0,0.25)' }} />
            </span>
            <span className="flex items-center justify-center" style={{ width: 66, height: 36, borderRadius: 10, background: '#fff', boxShadow: '0 0 0 0.5px rgba(0,0,0,0.1)' }}>
              <T s={{ fontSize: 17, ...TAB, letterSpacing: '-0.43px' }}>{opacity}%</T>
            </span>
          </div>
        </div>
        <span style={{ height: 0.5, background: ISEP }} />
        <div className="flex items-center" style={{ gap: 12 }}>
          <span style={{ width: 58, height: 58, borderRadius: 12, flexShrink: 0, background: `linear-gradient(135deg, ${value} 50%, ${alpha(value.length === 7 ? value : '#007aff', opacity / 100)} 50%), ${CHECKER}`, boxShadow: 'inset 0 0 0 0.5px rgba(0,0,0,0.1)' }} />
          <span style={{ width: 0.5, height: 40, background: ISEP }} />
          {saved.map((c, i) => (
            <span key={c + i} style={{ width: 30, height: 30, borderRadius: 15, background: c, flexShrink: 0 }} />
          ))}
          <IB_ name="Plus" size={16} sw={2.6} box={30} r={15} color="#8e8e93" bg={IFILL} />
        </div>
      </div>
    );
  }

  if (kind === 'ios-well') {
    const icons = list(spec, 'icons');
    const iconColors = list(spec, 'iconColors');
    const counts = pipes(spec, 'counts');
    const well = (c: string) => (
      <span className="flex shrink-0 items-center justify-center" style={{ width: 28, height: 28, borderRadius: 14, background: 'conic-gradient(#ff3b30, #ff9500, #ffcc00, #34c759, #5ac8fa, #007aff, #af52de, #ff2d55, #ff3b30)' }}>
        <span className="flex items-center justify-center" style={{ width: 23, height: 23, borderRadius: 12, background: '#fff' }}>
          <span style={{ width: 19, height: 19, borderRadius: 10, background: c }} />
        </span>
      </span>
    );
    const ev = colors[0] ?? IB;
    return (
      <div data-m-root className="flex flex-col" style={root(platform, num(spec, 'width', 360), { padding: '0 0 24px', gap: 0, background: IBG, letterSpacing: '-0.43px' })}>
        <div className="flex items-center" style={{ height: 52, padding: '0 16px', gap: 8 }}>
          <IB_ name="ChevronLeft" size={20} sw={2.4} box={36} r={18} color="#000" bg="rgba(255,255,255,0.75)" s={{ boxShadow: '0 0 0 0.5px rgba(0,0,0,0.06), 0 2px 6px rgba(0,0,0,0.06)' }} />
          <span className="flex flex-1 justify-center"><T s={{ fontSize: 17, fontWeight: 600 }}>{str(spec, 'navTitle', 'Calendars')}</T></span>
          <span className="flex items-center justify-center" style={{ height: 36, padding: '0 14px', borderRadius: 18, background: IB, boxShadow: '0 2px 6px rgba(0,122,255,0.3)' }}><T s={{ fontSize: 17, fontWeight: 600, color: '#fff' }}>Done</T></span>
        </div>
        <div className="flex flex-col" style={{ padding: '8px 16px 0', gap: 24 }}>
          <div data-m="preview" className="flex items-center" style={{ gap: 10, padding: 12, borderRadius: 14, background: '#fff' }}>
            <span style={{ width: 4, alignSelf: 'stretch', borderRadius: 2, background: ev }} />
            <div className="flex flex-1 flex-col" style={{ gap: 1 }}>
              <T s={{ fontSize: 15, fontWeight: 600, color: ev }}>{str(spec, 'eventTitle', 'Sprint planning')}</T>
              <T s={{ fontSize: 13, color: ISUB, letterSpacing: '-0.08px' }}>{str(spec, 'eventMeta', '10:00 – 11:00 · Studio 3')}</T>
            </div>
            <span className="flex items-center" style={{ height: 22, padding: '0 8px', borderRadius: 11, background: alpha(ev, 0.12) }}><T s={{ fontSize: 12, fontWeight: 600, color: ev, letterSpacing: 0 }}>{names[0]}</T></span>
          </div>
          <IosGroup header={str(spec, 'header')} footer={str(spec, 'footer')}>
            {names.map((n, i) => (
              <IosRow key={n} last={i === names.length - 1} m={i === 0 ? 'row' : undefined} inset={icons[i] ? 57 : 16}>
                {icons[i] && <IosIconBox icon={icons[i]} color={iconColors[i] ?? IB} />}
                <T s={{ flex: 1 }}>{n}</T>
                {counts[i] && <T s={{ color: ISUB }}>{counts[i]}</T>}
                {well(colors[i] ?? IB)}
              </IosRow>
            ))}
          </IosGroup>
        </div>
      </div>
    );
  }

  if (kind === 'm3-styles') {
    const chips = pipes(spec, 'chips').map((c) => c.split(',').map((x) => x.trim()));
    const basic = num(spec, 'tab', 0) === 1;
    const cur = chips[sel] ?? ['#6750a4', '#e8def8', '#7d5260'];
    const chip = (c: string[], i: number) => {
      const on = i === sel;
      return (
        <span key={i} data-m={on ? 'chip' : undefined} className="relative flex shrink-0 items-center justify-center" style={{ width: 70, height: 70, borderRadius: on ? 22 : 35, background: on ? SCHH : 'transparent' }}>
          <span style={{ width: 50, height: 50, borderRadius: 25, background: c.length > 1 ? `conic-gradient(from 270deg, ${c[0]} 0 50%, ${c[2] ?? c[1]} 50% 75%, ${c[1]} 75% 100%)` : c[0] }} />
          {on && (
            <span className="absolute flex items-center justify-center" style={{ right: 2, bottom: 2, width: 22, height: 22, borderRadius: 11, background: cur[0], color: '#fff', border: `2px solid ${SCHH}` }}>
              <Icon name="Check" size={12} strokeWidth={3} />
            </span>
          )}
        </span>
      );
    };
    const phone = (lock: boolean) => (
      <div className="flex flex-col items-center" style={{ width: 112, height: 216, borderRadius: 20, padding: lock ? '22px 10px 12px' : '14px 10px 12px', gap: lock ? 2 : 8, background: `radial-gradient(120% 80% at 20% 10%, ${cur[1]} 0%, ${alpha(cur[0], 0.85)} 55%, ${cur[2] ?? cur[0]} 100%)`, boxShadow: '0 0 0 4px #1d1b20, 0 6px 16px rgba(0,0,0,0.18)' }}>
        {lock ? (
          <>
            <T s={{ fontSize: 40, lineHeight: '42px', fontWeight: 400, color: cur[1], letterSpacing: '-1px' }}>9:41</T>
            <T s={{ fontSize: 9, color: cur[1] }}>Tue, Oct 27</T>
          </>
        ) : (
          <>
            <span style={{ height: 34 }} />
            {[0, 1].map((r) => (
              <div key={r} className="flex" style={{ gap: 8 }}>
                {[0, 1, 2].map((c) => <span key={c} style={{ width: 22, height: 22, borderRadius: 11, background: (r + c) % 2 ? cur[1] : alpha(cur[1], 0.75), boxShadow: `inset 0 0 0 5px ${alpha(cur[0], 0.5)}` }} />)}
              </div>
            ))}
            <span className="flex-1" />
            <span style={{ width: 88, height: 18, borderRadius: 9, background: alpha(cur[1], 0.9) }} />
          </>
        )}
      </div>
    );
    return (
      <div data-m-root className="flex flex-col" style={root(platform, num(spec, 'width', 340), { padding: '0 0 16px', background: SURF, color: ON })}>
        <div className="flex items-center" style={{ height: 56, padding: '0 4px', gap: 4 }}>
          <IB_ name="ArrowLeft" size={22} box={48} color={ON} />
          <T s={{ fontSize: 22, lineHeight: '28px' }}>Wallpaper &amp; style</T>
        </div>
        <div data-m="preview" className="flex justify-center" style={{ gap: 16, padding: '8px 0 20px' }}>
          {phone(true)}
          {phone(false)}
        </div>
        <div className="flex" style={{ borderBottom: `1px solid ${SCHH}` }}>
          {['Wallpaper colours', 'Basic colours'].map((t, i) => {
            const on = (i === 1) === basic;
            return (
              <span key={t} className="relative flex flex-1 items-center justify-center" style={{ height: 48 }}>
                <T s={{ fontSize: 14, fontWeight: 500, letterSpacing: '0.1px', color: on ? cur[0] : ONV }}>{t}</T>
                {on && <span className="absolute" style={{ bottom: 0, width: 120, height: 3, borderRadius: '3px 3px 0 0', background: cur[0] }} />}
              </span>
            );
          })}
        </div>
        <div data-m="chips" className="flex flex-wrap justify-center" style={{ gap: '8px 10px', padding: '16px 12px 8px' }}>
          {chips.map(chip)}
        </div>
        <div className="flex items-center" style={{ gap: 16, padding: '8px 24px 0', minHeight: 64 }}>
          <div className="flex flex-1 flex-col" style={{ gap: 2 }}>
            <T s={{ fontSize: 16, letterSpacing: '0.5px' }}>Themed icons</T>
            <T s={{ fontSize: 14, color: ONV, letterSpacing: '0.25px' }}>Match app icons to your colours</T>
          </div>
          <span className="flex items-center justify-end" style={{ width: 52, height: 32, borderRadius: 16, background: cur[0], padding: 4, flexShrink: 0 }}>
            <span className="flex items-center justify-center" style={{ width: 24, height: 24, borderRadius: 12, background: '#fff', color: cur[0] }}>
              <Icon name="Check" size={14} strokeWidth={3} />
            </span>
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'm3-basic') {
    const w = num(spec, 'width', 312);
    const c = colors[sel] ?? P;
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '24px 0 16px', borderRadius: 28, background: SCHH, color: ON, boxShadow: shadow(spec) })}>
        <div className="flex flex-col" style={{ gap: 16, padding: '0 24px' }}>
          <T s={{ fontSize: 24, lineHeight: '32px' }}>{title || 'Calendar colour'}</T>
          <Pg s={{ fontSize: 14, lineHeight: '20px', color: ONV, letterSpacing: '0.25px' }}>{str(spec, 'supporting', 'Applies to every event in “Work”, on all your devices.')}</Pg>
        </div>
        <div data-m="grid" className="flex flex-wrap" style={{ gap: '8px 4px', padding: '20px 18px 16px' }}>
          {colors.map((cc, i) => {
            const on = i === sel;
            return (
              <span key={cc + i} className="flex shrink-0 items-center justify-center" style={{ width: 52, height: 52 }}>
                <span className="flex items-center justify-center" style={{ width: on ? 48 : 40, height: on ? 48 : 40, borderRadius: on ? 16 : 20, background: cc, color: '#fff', boxShadow: on ? `0 0 0 3px ${SCHH}, 0 0 0 5px ${cc}` : undefined }}>
                  {on && <Icon name="Check" size={20} strokeWidth={3} />}
                </span>
              </span>
            );
          })}
        </div>
        <div className="flex items-center" style={{ gap: 10, margin: '0 24px', padding: '10px 12px', borderRadius: 12, background: SURF }}>
          <span style={{ width: 4, height: 32, borderRadius: 2, background: c }} />
          <div className="flex flex-1 flex-col">
            <T s={{ fontSize: 14, fontWeight: 500 }}>{str(spec, 'eventTitle', 'Design crit')}</T>
            <T s={{ fontSize: 12, color: ONV, letterSpacing: '0.4px' }}>{names[sel]} · {str(spec, 'eventMeta', '2:00 – 3:00 PM')}</T>
          </div>
        </div>
        <div className="flex justify-end" style={{ padding: '20px 12px 0', gap: 4 }}>
          <M3Btn>Cancel</M3Btn>
          <M3Btn>OK</M3Btn>
        </div>
      </div>
    );
  }

  // m3-sheet: Keep-style note colour sheet under a live preview
  const selColor = colors[sel] ?? '#fff';
  const bgArt = pipes(spec, 'backgrounds');
  return (
    <div data-m-root className="flex flex-col" style={root(platform, num(spec, 'width', 360), { background: selColor === 'none' ? '#fff' : selColor, color: ON, borderRadius: 20, overflow: 'hidden', boxShadow: `0 0 0 1px ${alpha('#000000', 0.06)}` })}>
      <div className="flex items-center" style={{ height: 56, padding: '0 4px', gap: 0 }}>
        <IB_ name="ArrowLeft" size={22} box={48} color={ON} />
        <span className="flex-1" />
        <IB_ name="Pin" size={20} box={48} color={ONV} />
        <IB_ name="BellPlus" size={20} box={48} color={ONV} />
        <IB_ name="Archive" size={20} box={48} color={ONV} />
      </div>
      <div className="flex flex-col" style={{ gap: 10, padding: '4px 20px 22px' }}>
        <T s={{ fontSize: 22, lineHeight: '28px' }}>{str(spec, 'noteTitle')}</T>
        <Pg s={{ fontSize: 16, lineHeight: '24px', color: '#3c4043', letterSpacing: '0.2px' }}>{str(spec, 'noteBody')}</Pg>
        <div className="flex" style={{ gap: 8, paddingTop: 4 }}>
          {pipes(spec, 'labels').map((l) => (
            <span key={l} className="flex items-center" style={{ height: 24, padding: '0 10px', borderRadius: 12, background: 'rgba(0,0,0,0.06)' }}><T s={{ fontSize: 12, fontWeight: 500, color: '#3c4043' }}>{l}</T></span>
          ))}
        </div>
      </div>
      <div className="flex flex-col" style={{ padding: '0 0 20px', borderRadius: '28px 28px 0 0', background: SCHH, gap: 10, boxShadow: '0 -1px 3px rgba(0,0,0,0.08)' }}>
        <span style={{ width: 32, height: 4, borderRadius: 2, background: OUT, alignSelf: 'center', margin: '14px 0 8px' }} />
        <div className="flex items-center" style={{ padding: '0 20px' }}>
          <T s={{ fontSize: 14, fontWeight: 500, color: ON, flex: 1, letterSpacing: '0.1px' }}>Colour</T>
          <T s={{ fontSize: 12, color: ONV, letterSpacing: '0.4px' }}>{names[sel]}</T>
        </div>
        <div data-m="swatches" className="flex" style={{ gap: 10, padding: '0 20px', overflow: 'hidden' }}>
          {colors.map((c, i) => {
            const on = i === sel;
            return (
              <span key={c + i} className="flex shrink-0 items-center justify-center" style={{ width: 44, height: 44, borderRadius: 22, background: c === 'none' ? SCHH : c, boxShadow: on ? `inset 0 0 0 2px ${ONPC}` : c === 'none' ? `inset 0 0 0 1px ${OUT}` : 'inset 0 0 0 1px rgba(0,0,0,0.06)', color: on ? ONPC : ONV }}>
                {c === 'none' && <Icon name="DropletOff" size={18} />}
                {on && c !== 'none' && <Icon name="Check" size={20} strokeWidth={2.6} />}
              </span>
            );
          })}
        </div>
        {bgArt.length > 0 && (
          <>
            <T s={{ fontSize: 14, fontWeight: 500, color: ON, padding: '8px 20px 0', letterSpacing: '0.1px' }}>Background</T>
            <div className="flex" style={{ gap: 10, padding: '0 20px', overflow: 'hidden' }}>
              <IB_ name="ImageOff" size={18} box={44} r={22} color={ONV} s={{ boxShadow: `inset 0 0 0 1px ${OUT}` }} />
              {bgArt.map((g, i) => <span key={i} style={{ width: 44, height: 44, borderRadius: 22, flexShrink: 0, background: g }} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
// #endregion ColorPickerR

/* ------------------------------------------------------------------ */
/* Date picker                                                         */
/* ------------------------------------------------------------------ */

// #region DatePickerR
/**
 * kind: range (Airbnb check-in/out) · popover (field + popover) · presets (analytics range)
 *       ios-graphical (time:true adds a Time row; dark:true = glass popover) · ios-compact (Calendar event rows)
 *       m3-dialog · m3-range (full-screen range) · m3-docked (under a text field)
 */
export function DatePickerR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'range');
  const y = num(spec, 'year', 2026), m = num(spec, 'month', 9);
  const sel = num(spec, 'selected', 27);
  const start = num(spec, 'start', 0), end = num(spec, 'end', 0);
  const today = num(spec, 'today', 27);
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#222222');
  const ws = num(spec, 'weekStart', 0);
  const monthLabel = `${MONTHS[m]} ${y}`;
  const dow = (d: number, yy = y, mm = m) => DOW3[new Date(yy, mm, d).getDay()];
  const headline = (d: number) => `${dow(d)}, ${MON3[m]} ${d}`;
  const dots = nums(spec, 'dots');

  if (kind === 'range') {
    const cell = 46;
    const nights = end - start;
    const AB = '#222222', AS = '#6a6a6a';
    const field = (k: string, v: string, on: boolean) => (
      <div className="flex flex-1 flex-col" style={{ gap: 2, padding: '10px 14px', borderRadius: on ? 12 : 0, background: '#fff', boxShadow: on ? `0 0 0 2px ${AB}, 0 6px 16px rgba(0,0,0,0.12)` : undefined, position: 'relative', zIndex: on ? 1 : 0 }}>
        <T s={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.04em', color: AB }}>{k}</T>
        <T s={{ fontSize: 14, color: on ? AB : AS, ...TAB }}>{v}</T>
      </div>
    );
    return (
      <div data-m-root className="flex flex-col" style={root(platform, cell * 7 + 48, { padding: 24, gap: 18, borderRadius: 24, background: '#fff', boxShadow: `0 0 0 1px rgba(0,0,0,0.04), 0 6px 20px rgba(0,0,0,0.2)`, color: AB })}>
        <div className="flex items-start" style={{ gap: 12 }}>
          <div className="flex flex-1 flex-col" style={{ gap: 4 }}>
            <T s={{ fontSize: 22, fontWeight: 600, ...HEAD }}>{`${nights} nights in ${str(spec, 'place', 'Lisbon')}`}</T>
            <T s={{ fontSize: 14, color: AS }}>{`${MON3[m]} ${start}, ${y} – ${MON3[m]} ${end}, ${y}`}</T>
          </div>
        </div>
        <div className="flex" style={{ borderRadius: 12, boxShadow: 'inset 0 0 0 1px #b0b0b0' }}>
          {field('CHECK-IN', `${m + 1}/${start}/${y}`, false)}
          <span style={{ width: 1, background: '#b0b0b0' }} />
          {field('CHECKOUT', `${m + 1}/${end}/${y}`, true)}
        </div>
        <div className="flex items-center justify-between">
          <IB_ name="ChevronLeft" size={16} box={32} r={16} color="#c4c4c4" />
          <T s={{ fontSize: 16, fontWeight: 600, ...HEAD }}>{monthLabel}</T>
          <IB_ name="ChevronRight" size={16} box={32} r={16} color={AB} s={{ boxShadow: 'inset 0 0 0 1px #ebebeb' }} />
        </div>
        <div className="flex flex-col" style={{ gap: 4 }}>
          <DowRow ws={ws} len={2} cell={cell} s={{ fontSize: 12, fontWeight: 600, color: AS }} />
          <Cal y={y} m={m} ws={ws} start={start} end={end} today={today} strikeBefore={today} cell={cell} dot={44} fs={14} fw={600} ink={AB} muted="#c4c4c4" accent={accent} band="#f2f2f2" todayMode="none" />
        </div>
        <div className="flex items-center" style={{ gap: 12, paddingTop: 2 }}>
          <T s={{ fontSize: 14, fontWeight: 600, textDecoration: 'underline', flex: 1 }}>Clear dates</T>
          <span className="flex items-center justify-center" style={{ height: 48, padding: '0 24px', borderRadius: 8, background: 'linear-gradient(90deg,#e61e4d 0%,#e31c5f 50%,#d70466 100%)' }}>
            <T s={{ color: '#fff', fontSize: 16, fontWeight: 600 }}>{str(spec, 'cta', 'Reserve')}</T>
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'popover') {
    const cell = 36;
    const quick = pipes(spec, 'quick');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, cell * 7 + 58, { gap: 8, padding: 16, borderRadius: 14, background: SURF_W, boxShadow: `inset 0 0 0 1px ${HAIR}`, color: INK, ...UI })}>
        <div className="flex items-center" style={{ gap: 6 }}>
          <T s={{ fontSize: 13, fontWeight: 500, color: INK2, flex: 1 }}>{str(spec, 'label', 'Due date')}</T>
          <T s={{ fontSize: 12, color: SUB }}>{str(spec, 'hint', 'Optional')}</T>
        </div>
        <div data-m="field" className="flex items-center" style={{ height: 36, gap: 8, padding: '0 10px', borderRadius: 8, background: '#fff', boxShadow: `${focusRing(accent)}, inset 0 1px 2px rgba(16,24,40,0.04)` }}>
          <IB_ name="CalendarDays" size={15} color={accent} />
          <T s={{ fontSize: 13.5, fontWeight: 500, flex: 1, ...TAB }}>{`${dow(sel)}, ${MON3[m]} ${sel}, ${y}`}</T>
          <T s={{ fontSize: 12, color: SUB }}>{str(spec, 'relative', 'in 3 days')}</T>
        </div>
        <div data-m="popover" className="flex flex-col" style={{ ...wCard({}, 'pop'), padding: 0, marginTop: 2 }}>
          <div className="flex items-center" style={{ gap: 8, height: 40, padding: '0 12px', borderBottom: `1px solid ${HAIR}` }}>
            <Spark c={accent} size={13} />
            <T s={{ fontSize: 13, color: MUTE, flex: 1 }}>{str(spec, 'placeholder', 'Try “next Fri” or “end of month”')}</T>
            <Kbd>D</Kbd>
          </div>
          {quick.length > 0 && (
            <div className="flex flex-wrap" style={{ gap: 6, padding: '10px 12px 0' }}>
              {quick.map((q, i) => (
                <span key={q} className="flex items-center" style={{ height: 24, padding: '0 9px', borderRadius: 6, background: i === num(spec, 'quickOn', -1) ? alpha(accent, 0.1) : '#fff', boxShadow: i === num(spec, 'quickOn', -1) ? `inset 0 0 0 1px ${alpha(accent, 0.3)}` : `inset 0 0 0 1px ${HAIR2}` }}>
                  <T s={{ fontSize: 12, fontWeight: 500, color: i === num(spec, 'quickOn', -1) ? accent : INK2 }}>{q}</T>
                </span>
              ))}
            </div>
          )}
          <div className="flex flex-col" style={{ padding: '10px 12px 8px', gap: 4 }}>
            <div className="flex items-center" style={{ height: 32, gap: 4 }}>
              <T s={{ fontSize: 13, fontWeight: 600, flex: 1, paddingLeft: 4, ...HEAD }}>{monthLabel}</T>
              <IB_ name="ChevronLeft" size={14} box={26} r={6} color={INK2} s={{ boxShadow: `inset 0 0 0 1px ${HAIR2}` }} />
              <IB_ name="ChevronRight" size={14} box={26} r={6} color={INK2} s={{ boxShadow: `inset 0 0 0 1px ${HAIR2}` }} />
            </div>
            <DowRow ws={ws} len={2} cell={cell} s={{ fontSize: 11, fontWeight: 500, color: MUTE, height: 24 }} />
            <Cal y={y} m={m} ws={ws} sel={sel} today={today} cell={cell} rowH={34} dot={32} dotRadius={8} fs={13} ink={INK} accent={accent} todayMode="ring" dots={dots} dotColor={MUTE} selShadow={`0 1px 2px ${alpha(accent, 0.4)}, inset 0 1px 0 rgba(255,255,255,0.18)`} />
          </div>
          <div className="flex items-center" style={{ gap: 6, padding: '8px 12px', borderTop: `1px solid ${HAIR}`, background: SURF_W, borderRadius: '0 0 12px 12px' }}>
            <span style={{ width: 4, height: 4, borderRadius: 2, background: MUTE }} />
            <T s={{ fontSize: 12, color: SUB, flex: 1 }}>{str(spec, 'footer', '2 other issues due that week')}</T>
            <T s={{ fontSize: 12, fontWeight: 500, color: SUB }}>Clear</T>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'presets') {
    const presets = pipes(spec, 'presets');
    const pi = num(spec, 'preset', 1);
    const cell = 36;
    const field = (k: string, t: string, on: boolean) => (
      <div className="flex flex-1 flex-col" style={{ gap: 4 }}>
        <T s={{ fontSize: 11, fontWeight: 500, color: SUB }}>{k}</T>
        <span className="flex items-center" style={{ height: 32, padding: '0 10px', borderRadius: 8, background: '#fff', boxShadow: on ? focusRing(accent) : `0 0 0 1px ${HAIR2}, inset 0 1px 2px rgba(16,24,40,0.04)` }}>
          <T s={{ fontSize: 13, color: INK, ...TAB }}>{t}</T>
        </span>
      </div>
    );
    const days = end - start + 1;
    return (
      <div data-m-root className="flex flex-col" style={root(platform, 152 + cell * 7 + 32, { ...wCard({}, 'pop'), color: INK, ...UI })}>
        <div className="flex">
          <div data-m="presets" className="flex flex-col" style={{ width: 152, padding: 8, gap: 1, borderRight: `1px solid ${HAIR}`, background: SURF_W, borderRadius: '12px 0 0 0' }}>
            {presets.map((p, i) => {
              const on = i === pi;
              return (
                <span key={p} className="flex items-center" style={{ height: 30, padding: '0 10px', gap: 8, borderRadius: 6, background: on ? '#fff' : undefined, boxShadow: on ? `0 0 0 1px ${HAIR}, 0 1px 2px rgba(16,24,40,0.06)` : undefined }}>
                  <T s={{ fontSize: 13, fontWeight: on ? 600 : 450, color: on ? INK : INK2, flex: 1 }}>{p}</T>
                  {on && <IB_ name="Check" size={13} color={accent} sw={2.4} />}
                </span>
              );
            })}
          </div>
          <div className="flex flex-1 flex-col" style={{ padding: '12px 16px', gap: 6 }}>
            <div className="flex items-center" style={{ height: 28 }}>
              <IB_ name="ChevronLeft" size={15} box={24} color={SUB} />
              <span className="flex flex-1 justify-center"><T s={{ fontSize: 13, fontWeight: 600, ...HEAD }}>{monthLabel}</T></span>
              <IB_ name="ChevronRight" size={15} box={24} color={SUB} />
            </div>
            <DowRow ws={ws} len={2} cell={cell} s={{ fontSize: 11, fontWeight: 500, color: MUTE, height: 24 }} />
            <Cal y={y} m={m} ws={ws} start={start} end={end} today={today} cell={cell} rowH={36} dot={34} fs={13} ink={INK} accent={accent} band={alpha(accent, 0.1)} todayMode="text" />
            <div className="flex items-end" style={{ gap: 8, paddingTop: 8 }}>
              {field('Start', `${MON3[m]} ${start}, ${y}`, false)}
              {field('End', `${MON3[m]} ${end}, ${y}`, true)}
            </div>
          </div>
        </div>
        <div className="flex items-center" style={{ gap: 10, padding: '10px 16px', borderTop: `1px solid ${HAIR}` }}>
          <span className="flex items-center" style={{ width: 28, height: 16, borderRadius: 8, padding: 2, background: accent, justifyContent: 'flex-end' }}>
            <span style={{ width: 12, height: 12, borderRadius: 6, background: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,0.2)' }} />
          </span>
          <T s={{ fontSize: 13, color: INK2 }}>Compare to previous period</T>
          <span className="flex-1" />
          <T s={{ fontSize: 12, color: SUB, ...TAB }}>{`${days} days`}</T>
          <WBtn h={30}>Cancel</WBtn>
          <WBtn h={30} kind="primary" accent={accent}>Apply</WBtn>
        </div>
      </div>
    );
  }

  if (kind === 'ios-graphical') {
    const cell = 44;
    const dark = bool(spec, 'dark');
    const ink = dark ? '#fff' : '#000';
    const sub = dark ? 'rgba(235,235,245,0.3)' : 'rgba(60,60,67,0.3)';
    const sep = dark ? 'rgba(84,84,88,0.6)' : ISEP;
    const calBlock = (
      <div className="flex flex-col" style={{ padding: '6px 0 6px' }}>
        <div className="flex items-center" style={{ padding: '0 16px', height: 40, gap: 4 }}>
          <T s={{ fontSize: 17, fontWeight: 600, color: ink, letterSpacing: '-0.43px' }}>{monthLabel}</T>
          <IB_ name="ChevronRight" size={17} sw={2.8} color={accent} />
          <span className="flex-1" />
          <span className="flex items-center" style={{ gap: 26, color: accent }}>
            <IB_ name="ChevronLeft" size={22} sw={2.4} />
            <IB_ name="ChevronRight" size={22} sw={2.4} />
          </span>
        </div>
        <div style={{ padding: '2px 10px 0' }}>
          <DowRow ws={ws} len={3} upper cell={cell - 4} s={{ fontSize: 13, fontWeight: 600, color: sub, height: 24, letterSpacing: '-0.08px' }} />
          <Cal y={y} m={m} ws={ws} sel={sel} today={today} cell={cell - 4} rowH={44} dot={40} fs={20} ink={ink} accent={accent} todayMode="text" tintSelected={!dark} dots={dots} dotColor={dark ? 'rgba(235,235,245,0.5)' : 'rgba(60,60,67,0.35)'} />
        </div>
        {bool(spec, 'time') && (
          <div className="flex items-center" style={{ margin: '6px 16px 0', paddingTop: 10, gap: 8, borderTop: `0.5px solid ${sep}` }}>
            <T s={{ fontSize: 17, color: ink, flex: 1, letterSpacing: '-0.43px' }}>Time</T>
            <span className="flex items-center" style={{ height: 34, padding: '0 11px', borderRadius: 8, background: dark ? 'rgba(118,118,128,0.24)' : IFILL }}>
              <T s={{ fontSize: 17, color: accent, ...TAB, letterSpacing: '-0.43px' }}>{str(spec, 'timeValue', '9:41 AM')}</T>
            </span>
          </div>
        )}
      </div>
    );
    if (dark) {
      return (
        <div data-m-root className="flex flex-col" style={root(platform, cell * 7 + 52, { padding: 16, gap: 10, background: 'radial-gradient(120% 70% at 20% 0%, #3a2a5c 0%, #15121f 55%, #0b0b10 100%)' })}>
          <div className="flex items-center" style={{ gap: 10, padding: '4px 4px 0' }}>
            <T s={{ fontSize: 15, color: 'rgba(235,235,245,0.6)', flex: 1, letterSpacing: '-0.23px' }}>{str(spec, 'context', 'Dinner at Taberna · 4 guests')}</T>
            <span className="flex items-center" style={{ height: 30, padding: '0 12px', borderRadius: 15, background: alpha(accent, 0.22) }}>
              <T s={{ fontSize: 15, fontWeight: 600, color: accent }}>{`${MON3[m]} ${sel} · ${str(spec, 'timeValue', '7:30 PM')}`}</T>
            </span>
          </div>
          <div data-m="card" className="flex flex-col" style={{ borderRadius: 26, background: 'rgba(44,44,48,0.62)', backdropFilter: 'blur(30px) saturate(1.6)', boxShadow: 'inset 0 0.5px 0 rgba(255,255,255,0.25), 0 0 0 0.5px rgba(255,255,255,0.08), 0 20px 50px rgba(0,0,0,0.5)' }}>
            {calBlock}
          </div>
        </div>
      );
    }
    return (
      <div data-m-root className="flex flex-col" style={root(platform, cell * 7 + 52, { padding: '8px 16px 20px', gap: 10, background: IBG, letterSpacing: '-0.43px' })}>
        <div className="flex items-center" style={{ height: 44, gap: 8 }}>
          <T s={{ fontSize: 17, color: accent }}>Cancel</T>
          <span className="flex flex-1 justify-center"><T s={{ fontSize: 17, fontWeight: 600 }}>{str(spec, 'navTitle', 'Details')}</T></span>
          <T s={{ fontSize: 17, fontWeight: 600, color: accent }}>Done</T>
        </div>
        <div data-m="card" className="flex flex-col overflow-hidden" style={{ borderRadius: 12, background: '#fff' }}>
          <IosRow inset={57}>
            <IosIconBox icon="Calendar" color="#ff3b30" />
            <div className="flex flex-1 flex-col" style={{ padding: '7px 0' }}>
              <T s={{ fontSize: 17 }}>Date</T>
              <T s={{ fontSize: 13, color: accent, letterSpacing: '-0.08px' }}>{`${DOW3[new Date(y, m, sel).getDay()] === 'Fri' ? 'Friday' : dow(sel)}, ${MONTHS[m]} ${sel}, ${y}`}</T>
            </div>
            <IosToggle on />
          </IosRow>
          {calBlock}
          <span style={{ height: 0.5, background: ISEP, marginLeft: 57 }} />
          <IosRow last inset={57}>
            <IosIconBox icon="Clock" color={IB} />
            <T s={{ fontSize: 17, flex: 1 }}>Time</T>
            <IosToggle on={false} />
          </IosRow>
        </div>
      </div>
    );
  }

  if (kind === 'ios-compact') {
    const pill = (t: string, active = false) => (
      <span className="flex items-center" style={{ height: 34, padding: '0 11px', borderRadius: 8, background: IFILL }}>
        <T s={{ fontSize: 17, color: active ? accent : '#000', ...TAB, letterSpacing: '-0.43px' }}>{t}</T>
      </span>
    );
    const activeRow = num(spec, 'activeRow', 1);
    return (
      <div data-m-root className="flex flex-col" style={root(platform, num(spec, 'width', 350), { padding: '0 16px 20px', gap: 20, background: IBG, letterSpacing: '-0.43px' })}>
        <div className="flex items-center" style={{ height: 56, gap: 8 }}>
          <IB_ name="X" size={17} sw={2.4} box={36} r={18} color="#000" bg="rgba(255,255,255,0.8)" s={{ boxShadow: '0 0 0 0.5px rgba(0,0,0,0.06), 0 2px 6px rgba(0,0,0,0.06)' }} />
          <span className="flex flex-1 justify-center"><T s={{ fontSize: 17, fontWeight: 600 }}>New Event</T></span>
          <IB_ name="Check" size={18} sw={2.6} box={36} r={18} color="#fff" bg={accent} s={{ boxShadow: `0 2px 8px ${alpha(accent, 0.35)}` }} />
        </div>
        <IosGroup>
          <IosRow><T s={{ fontWeight: 400 }}>{str(spec, 'eventTitle', 'Design review')}</T></IosRow>
          <IosRow last><T s={{ color: ISUB }}>{str(spec, 'location', 'Location or Video Call')}</T></IosRow>
        </IosGroup>
        <IosGroup footer={str(spec, 'footer')}>
          <IosRow>
            <T s={{ flex: 1 }}>All-day</T>
            <IosToggle on={false} />
          </IosRow>
          <IosRow m="row">
            <T s={{ flex: 1 }}>Starts</T>
            {pill(str(spec, 'startDate', 'Oct 27, 2026'))}
            {pill(str(spec, 'startTime', '9:00 AM'), activeRow === 0)}
          </IosRow>
          <IosRow>
            <T s={{ flex: 1 }}>Ends</T>
            {pill(str(spec, 'endDate', 'Oct 27, 2026'))}
            {pill(str(spec, 'endTime', '10:00 AM'), activeRow === 1)}
          </IosRow>
          <IosRow last>
            <T s={{ flex: 1 }}>Travel Time</T>
            <T s={{ color: ISUB }}>{str(spec, 'travel', 'None')}</T>
            <IB_ name="ChevronRight" size={15} color="rgba(60,60,67,0.3)" sw={2.8} />
          </IosRow>
        </IosGroup>
        <IosGroup>
          <IosRow>
            <T s={{ flex: 1 }}>Repeat</T>
            <T s={{ color: ISUB }}>Never</T>
            <IB_ name="ChevronsUpDown" size={15} color="rgba(60,60,67,0.3)" sw={2.4} />
          </IosRow>
          <IosRow last>
            <T s={{ flex: 1 }}>Alert</T>
            <T s={{ color: ISUB }}>15 minutes before</T>
            <IB_ name="ChevronsUpDown" size={15} color="rgba(60,60,67,0.3)" sw={2.4} />
          </IosRow>
        </IosGroup>
      </div>
    );
  }

  if (kind === 'm3-dialog' || kind === 'm3-docked') {
    const cell = 48;
    const docked = kind === 'm3-docked';
    const chev = (n: string) => <IB_ name={n} size={20} box={40} r={20} color={ONV} />;
    return (
      <div data-m-root className="flex flex-col" style={root(platform, 360, { gap: 8, color: ON, padding: docked ? '12px 0 0' : 0, background: docked ? SURF : undefined })}>
        {docked && (
          <div className="flex flex-col" style={{ gap: 4, padding: '0 0 4px' }}>
            <div data-m="field" className="relative flex items-center" style={{ height: 56, padding: '0 4px 0 16px', borderRadius: 4, boxShadow: `inset 0 0 0 2px ${P}` }}>
              <T s={{ position: 'absolute', top: -8, left: 12, padding: '0 4px', fontSize: 12, lineHeight: '16px', color: P, background: SURF, letterSpacing: '0.4px' }}>{str(spec, 'label', 'Date of birth')}</T>
              <T s={{ fontSize: 16, flex: 1, letterSpacing: '0.5px', ...TAB }}>{`${String(m + 1).padStart(2, '0')}/${String(sel).padStart(2, '0')}/${y}`}</T>
              <IB_ name="CalendarDays" size={22} box={48} color={P} />
            </div>
            <T s={{ fontSize: 12, color: ONV, padding: '0 16px', letterSpacing: '0.4px' }}>{str(spec, 'helper', 'MM/DD/YYYY')}</T>
          </div>
        )}
        <div className="flex flex-col" style={{ padding: docked ? '4px 12px 8px' : '24px 12px 8px', borderRadius: docked ? 16 : 28, background: SCHH, boxShadow: docked ? '0 2px 6px 2px rgba(0,0,0,0.15), 0 1px 2px rgba(0,0,0,0.3)' : shadow(spec) }}>
          {!docked && (
            <>
              <T s={{ fontSize: 14, fontWeight: 500, color: ONV, padding: '0 12px', letterSpacing: '0.1px' }}>Select date</T>
              <div className="flex items-end" style={{ padding: '28px 12px 12px', gap: 8 }}>
                <T m="headline" s={{ fontSize: 32, lineHeight: '40px', flex: 1 }}>{headline(sel)}</T>
                <IB_ name="Pencil" size={22} box={40} color={ONV} />
              </div>
              <span style={{ height: 1, background: OUTV, margin: '0 -12px' }} />
            </>
          )}
          <div className="flex items-center" style={{ height: 56, padding: docked ? 0 : '0 0 0 12px' }}>
            {docked ? (
              <>
                <span className="flex flex-1 items-center">
                  {chev('ChevronLeft')}
                  <span className="flex items-center" style={{ gap: 4, padding: '0 6px' }}><T s={{ fontSize: 14, fontWeight: 500, color: ONV }}>{MON3[m]}</T><Icon name="ChevronDown" size={16} color={ONV} /></span>
                  {chev('ChevronRight')}
                </span>
                <span className="flex items-center">
                  {chev('ChevronLeft')}
                  <span className="flex items-center" style={{ gap: 4, padding: '0 6px' }}><T s={{ fontSize: 14, fontWeight: 500, color: ONV }}>{y}</T><Icon name="ChevronDown" size={16} color={ONV} /></span>
                  {chev('ChevronRight')}
                </span>
              </>
            ) : (
              <>
                <span className="flex flex-1 items-center" style={{ gap: 6 }}>
                  <T s={{ fontSize: 14, fontWeight: 500, color: ONV, letterSpacing: '0.1px' }}>{monthLabel}</T>
                  <Icon name="ChevronDown" size={18} color={ONV} />
                </span>
                {chev('ChevronLeft')}
                {chev('ChevronRight')}
              </>
            )}
          </div>
          <DowRow ws={ws} len={1} cell={cell} s={{ fontSize: 16, height: 40, color: ON }} />
          <Cal y={y} m={m} ws={ws} sel={sel} today={today} cell={cell} dot={40} fs={16} ink={ON} accent={P} onAccent="#fff" todayMode="ring" />
          <div className="flex items-center" style={{ padding: '8px 0 0', gap: 4 }}>
            <span className="flex-1">{docked && <M3Btn>Clear</M3Btn>}</span>
            <M3Btn>Cancel</M3Btn>
            <M3Btn>OK</M3Btn>
          </div>
        </div>
      </div>
    );
  }

  // m3-range: full-screen range picker
  const cell = 48;
  const nm = (m + 1) % 12, ny = m === 11 ? y + 1 : y;
  return (
    <div data-m-root className="flex flex-col" style={root(platform, cell * 7 + 24, { background: SURF, color: ON, paddingBottom: 8, borderRadius: 16, overflow: 'hidden', boxShadow: `0 0 0 1px ${OUTV}` })}>
      <div className="flex items-center" style={{ height: 56, padding: '0 12px 0 4px' }}>
        <IB_ name="X" size={24} box={48} color={ON} />
        <span className="flex-1" />
        <span className="flex items-center justify-center" style={{ height: 40, padding: '0 20px', borderRadius: 20, background: P }}><T s={{ fontSize: 14, fontWeight: 500, color: '#fff', letterSpacing: '0.1px' }}>Save</T></span>
      </div>
      <div className="flex flex-col" style={{ padding: '0 16px 16px 56px', gap: 24 }}>
        <T s={{ fontSize: 14, fontWeight: 500, color: ONV, letterSpacing: '0.1px' }}>Select dates</T>
        <div className="flex items-center" style={{ gap: 8 }}>
          <T m="headline" s={{ fontSize: 30, lineHeight: '36px', flex: 1 }}>{`${MON3[m]} ${start} – ${MON3[m]} ${end}`}</T>
          <IB_ name="Pencil" size={22} box={40} color={ONV} />
        </div>
      </div>
      <div style={{ padding: '0 12px', borderTop: `1px solid ${OUTV}`, borderBottom: `1px solid ${OUTV}` }}>
        <DowRow ws={ws} len={1} cell={cell} s={{ fontSize: 14, height: 44, color: ON }} />
      </div>
      <div className="flex flex-col" style={{ padding: '0 12px' }}>
        <T s={{ fontSize: 14, fontWeight: 500, color: ONV, padding: '20px 12px 8px', letterSpacing: '0.1px' }}>{monthLabel}</T>
        <Cal y={y} m={m} ws={ws} start={start} end={end} today={today} cell={cell} dot={40} fs={14} fw={500} ink={ON} accent={P} band={SEC} todayMode="ring" />
        <T s={{ fontSize: 14, fontWeight: 500, color: ONV, padding: '20px 12px 8px', letterSpacing: '0.1px' }}>{`${MONTHS[nm]} ${ny}`}</T>
        <Cal y={ny} m={nm} ws={ws} cell={cell} dot={40} fs={14} fw={500} ink={ON} accent={P} maxRows={2} />
      </div>
    </div>
  );
}
// #endregion DatePickerR

/* ------------------------------------------------------------------ */
/* Floating action button                                              */
/* ------------------------------------------------------------------ */

// #region FabR
/**
 * kind: chat (Intercom launcher + preview) · speeddial · compose (Gmail web extended)
 *       ios-toolbar (Mail compose in toolbar) · ios-capsule (Maps floating controls + Directions)
 *       ios-reminders (New Reminder toolbar button)
 *       m3-sizes · m3-extended · m3-menu (expressive FAB menu)
 */
export function FabR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'chat');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#3b5bdb');
  const labels = pipes(spec, 'labels');
  const icons = list(spec, 'icons');
  const rows = pipes(spec, 'rows');
  const sk = (w: number | string, h = 8, c = '#eaecf0') => <span style={{ width: w, height: h, borderRadius: h / 2, background: c, flexShrink: 0 }} />;

  if (kind === 'chat') {
    const w = num(spec, 'width', 360);
    const replies = pipes(spec, 'replies');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { height: 420, padding: 16, gap: 12, borderRadius: 14, background: SURF_W, boxShadow: `inset 0 0 0 1px ${HAIR}`, ...UI })}>
        <div className="flex flex-col" style={{ gap: 10, padding: 14, borderRadius: 10, background: '#fff', boxShadow: `0 0 0 1px ${HAIR}` }}>
          <div className="flex items-center" style={{ gap: 8 }}>{sk(90, 10, '#d0d5dd')}<span className="flex-1" />{sk(48, 18, '#f2f4f7')}</div>
          {sk('100%')}{sk('72%')}
        </div>
        <span className="flex-1" />
        <div data-m="preview" className="flex flex-col" style={{ alignSelf: 'flex-end', width: 296, ...wCard({ borderRadius: 16 }, 'pop'), padding: 14, gap: 10 }}>
          <div className="flex items-center" style={{ gap: 10 }}>
            <span className="relative flex shrink-0 items-center justify-center" style={{ width: 32, height: 32, borderRadius: 16, background: 'linear-gradient(135deg,#f6d365,#fda085)' }}>
              <T s={{ color: '#fff', fontSize: 12, fontWeight: 600 }}>{str(spec, 'initials', 'MR')}</T>
              <span className="absolute" style={{ right: -1, bottom: -1, width: 10, height: 10, borderRadius: 5, background: '#17b26a', border: '2px solid #fff' }} />
            </span>
            <div className="flex flex-1 flex-col">
              <T s={{ fontSize: 13, fontWeight: 600, color: INK }}>{str(spec, 'agent', 'Maya from Ledger')}</T>
              <span className="flex items-center" style={{ gap: 4 }}>
                <Spark c="#7a5af8" size={11} />
                <T s={{ fontSize: 12, color: SUB }}>{str(spec, 'status', 'AI agent · replies instantly')}</T>
              </span>
            </div>
            <IB_ name="X" size={14} box={24} r={6} color={MUTE} />
          </div>
          <Pg s={{ fontSize: 13.5, lineHeight: '20px', color: INK2 }}>{str(spec, 'message')}</Pg>
          {replies.length > 0 && (
            <div className="flex flex-wrap" style={{ gap: 6 }}>
              {replies.map((r, i) => (
                <span key={r} className="flex items-center" style={{ height: 28, padding: '0 10px', borderRadius: 14, background: i === 0 ? alpha(accent, 0.08) : '#fff', boxShadow: `inset 0 0 0 1px ${i === 0 ? alpha(accent, 0.3) : HAIR2}` }}>
                  <T s={{ fontSize: 12.5, fontWeight: 500, color: i === 0 ? accent : INK2 }}>{r}</T>
                </span>
              ))}
            </div>
          )}
        </div>
        <span data-m="fab" className="relative flex items-center justify-center" style={{ alignSelf: 'flex-end', width: num(spec, 'size', 56), height: num(spec, 'size', 56), borderRadius: 28, background: `linear-gradient(180deg, ${alpha(accent, 0.9)}, ${accent})`, color: '#fff', boxShadow: `inset 0 1px 0 rgba(255,255,255,0.25), 0 8px 24px ${alpha(accent, 0.35)}, 0 2px 4px rgba(16,24,40,0.12)` }}>
          <Icon name="MessageCircle" size={26} fill="#fff" />
          <span className="absolute flex items-center justify-center" style={{ top: -2, right: -2, width: 20, height: 20, borderRadius: 10, background: '#f04438', border: '2px solid #fff' }}><T s={{ fontSize: 11, fontWeight: 700 }}>1</T></span>
        </span>
      </div>
    );
  }

  if (kind === 'speeddial') {
    const w = num(spec, 'width', 360);
    const keys = pipes(spec, 'keys');
    const files = pipes(spec, 'files');
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, w, { height: 400, ...wCard({ borderRadius: 14 }), ...UI })}>
        <div className="flex items-center" style={{ height: 52, padding: '0 16px', gap: 8, borderBottom: `1px solid ${HAIR}` }}>
          <T s={{ fontSize: 15, fontWeight: 600, color: INK, flex: 1, ...HEAD }}>{str(spec, 'title', 'Q4 launch')}</T>
          {sk(64, 24, '#f2f4f7')}
        </div>
        {files.map((f, i) => (
          <div key={f} className="flex items-center" style={{ gap: 10, height: 48, padding: '0 16px', borderBottom: `1px solid ${HAIR}` }}>
            <IB_ name={['FileText', 'Sheet', 'Image', 'Folder'][i % 4]} size={15} box={28} r={7} color={SUB} bg="#f2f4f7" />
            <T s={{ fontSize: 13, color: INK, flex: 1 }}>{f}</T>
            <T s={{ fontSize: 12, color: SUB }}>{['2m ago', 'Yesterday', 'Oct 21', 'Oct 18'][i % 4]}</T>
          </div>
        ))}
        <span className="absolute" style={{ inset: 0, background: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(2px)' }} />
        <div data-m="dial" className="absolute flex flex-col items-end" style={{ right: 16, bottom: 16, gap: 10 }}>
          {labels.map((l, i) => (
            <div key={l} className="flex items-center" style={{ gap: 10 }}>
              <span className="flex items-center" style={{ height: 30, gap: 8, padding: '0 6px 0 12px', borderRadius: 8, ...wCard({ borderRadius: 8 }) }}>
                <T s={{ fontSize: 13, fontWeight: 500, color: INK }}>{l}</T>
                {keys[i] && <Kbd>{keys[i]}</Kbd>}
              </span>
              <IB_ name={icons[i] ?? 'Plus'} size={17} box={40} r={20} color={INK2} bg="#fff" s={{ boxShadow: `0 0 0 1px ${HAIR}, 0 4px 12px rgba(16,24,40,0.12)`, marginRight: 8 }} />
            </div>
          ))}
          <span data-m="fab" className="flex items-center justify-center" style={{ width: 56, height: 56, borderRadius: 18, background: accent, color: '#fff', boxShadow: `inset 0 1px 0 rgba(255,255,255,0.2), 0 10px 24px ${alpha(accent, 0.4)}` }}>
            <Icon name="Plus" size={24} style={{ transform: 'rotate(45deg)' }} />
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'compose') {
    const counts = pipes(spec, 'counts');
    const tags = pipes(spec, 'tags');
    const tagC = ['#1a73e8', '#e37400', '#188038'];
    return (
      <div data-m-root className="flex flex-col" style={root(platform, num(spec, 'width', 256), { padding: '12px 8px 16px 0', gap: 12, background: '#f8fafd', borderRadius: 14, fontFamily: "'Google Sans', 'Roboto', system-ui, sans-serif" })}>
        <div className="flex items-center" style={{ gap: 6, padding: '0 0 0 12px', height: 40 }}>
          <IB_ name="Menu" size={20} box={40} r={20} color="#444746" />
          <T s={{ fontSize: 20, color: '#1f1f1f', letterSpacing: '-0.01em' }}>{str(spec, 'app', 'Mail')}</T>
        </div>
        <span data-m="fab" className="flex items-center self-start" style={{ height: 56, padding: '0 24px 0 18px', gap: 14, marginLeft: 8, borderRadius: 16, background: str(spec, 'bg', '#c2e7ff'), color: '#001d35', boxShadow: '0 1px 2px rgba(0,0,0,0.12), 0 1px 3px 1px rgba(0,0,0,0.08)' }}>
          <IB_ name="Pencil" size={20} />
          <T s={{ fontSize: 14, fontWeight: 500, letterSpacing: '0.01em' }}>{str(spec, 'label', 'Compose')}</T>
        </span>
        <div className="flex flex-col">
          {labels.map((l, i) => (
            <span key={l} className="flex items-center" style={{ height: 32, padding: '0 12px 0 26px', gap: 18, borderRadius: '0 16px 16px 0', background: i === 0 ? '#d3e3fd' : undefined, color: i === 0 ? '#001d35' : '#1f1f1f' }}>
              <IB_ name={icons[i] ?? 'Inbox'} size={18} />
              <T s={{ fontSize: 14, fontWeight: i === 0 ? 700 : 400, flex: 1 }}>{l}</T>
              {counts[i] && <T s={{ fontSize: 12, fontWeight: i === 0 ? 700 : 500, ...TAB }}>{counts[i]}</T>}
            </span>
          ))}
        </div>
        {tags.length > 0 && (
          <div className="flex flex-col">
            <div className="flex items-center" style={{ height: 36, padding: '0 12px 0 26px' }}>
              <T s={{ fontSize: 14, fontWeight: 500, color: '#1f1f1f', flex: 1 }}>Labels</T>
              <IB_ name="Plus" size={18} color="#444746" />
            </div>
            {tags.map((t, i) => (
              <span key={t} className="flex items-center" style={{ height: 32, padding: '0 12px 0 26px', gap: 18 }}>
                <IB_ name="Tag" size={18} color={tagC[i % 3]} />
                <T s={{ fontSize: 14, color: '#1f1f1f' }}>{t}</T>
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }

  const glassBtn = (ic: string, color = '#000', size = 20, box = 44): ReactNode => (
    <IB_ name={ic} size={size} box={box} r={box / 2} color={color} bg="rgba(255,255,255,0.72)" s={{ backdropFilter: 'blur(20px) saturate(1.8)', boxShadow: 'inset 0 0.5px 0 rgba(255,255,255,0.9), 0 0 0 0.5px rgba(0,0,0,0.08), 0 4px 16px rgba(0,0,0,0.12)' }} />
  );

  if (kind === 'ios-toolbar' || kind === 'ios-reminders') {
    const rem = kind === 'ios-reminders';
    const metas = pipes(spec, 'metas');
    const done = num(spec, 'done', 0);
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, num(spec, 'width', 350), { background: '#fff', borderRadius: 20, boxShadow: `0 0 0 0.5px ${ISEP}`, paddingBottom: 84, letterSpacing: '-0.43px' })}>
        <div className="flex items-center" style={{ height: 52, padding: '0 16px', gap: 8 }}>
          {glassBtn('ChevronLeft', rem ? accent : IB, 20, 36)}
          <span className="flex-1" />
          {glassBtn('Ellipsis', rem ? accent : IB, 20, 36)}
        </div>
        <div className="flex items-center" style={{ padding: '0 16px 6px', gap: 8 }}>
          <T s={{ fontSize: 34, fontWeight: 700, color: rem ? accent : '#000', letterSpacing: '0.4px', flex: 1 }}>{str(spec, 'title', rem ? 'Groceries' : 'Inbox')}</T>
          {rem && <T s={{ fontSize: 34, fontWeight: 600, color: accent, ...TAB }}>{rows.length - done}</T>}
        </div>
        {rows.map((r, i) => {
          const [a, b, c] = r.split('~').map((s) => s.trim());
          return rem ? (
            <div key={r} className="flex items-start" style={{ padding: '10px 0 0 16px', gap: 12 }}>
              <span className="flex shrink-0 items-center justify-center" style={{ width: 22, height: 22, borderRadius: 11, boxShadow: `inset 0 0 0 1.5px ${i < done ? accent : '#c7c7cc'}`, marginTop: 1 }}>
                {i < done && <span style={{ width: 14, height: 14, borderRadius: 7, background: accent }} />}
              </span>
              <div className="flex flex-1 flex-col" style={{ gap: 2, paddingBottom: 10, paddingRight: 16, borderBottom: `0.5px solid ${ISEP}` }}>
                <T s={{ fontSize: 17, color: i < done ? '#8e8e93' : '#000' }}>{a}</T>
                {b && <T s={{ fontSize: 15, color: '#8e8e93', letterSpacing: '-0.23px' }}>{b}</T>}
              </div>
            </div>
          ) : (
            <div key={r} className="flex items-start" style={{ padding: '10px 0 0 10px', gap: 10 }}>
              <span style={{ width: 10, height: 10, borderRadius: 5, marginTop: 7, flexShrink: 0, background: i < num(spec, 'unread', 1) ? IB : 'transparent' }} />
              <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 1, paddingBottom: 10, paddingRight: 16, borderBottom: `0.5px solid ${ISEP}` }}>
                <div className="flex items-center" style={{ gap: 8 }}>
                  <T s={{ fontSize: 17, fontWeight: 600, flex: 1 }}>{a}</T>
                  <T s={{ fontSize: 15, color: '#8e8e93', letterSpacing: '-0.23px' }}>{metas[i]}</T>
                  <IB_ name="ChevronRight" size={14} sw={2.6} color="#c7c7cc" />
                </div>
                <T s={{ fontSize: 15, letterSpacing: '-0.23px' }}>{b}</T>
                <T s={{ fontSize: 15, color: '#8e8e93', overflow: 'hidden', textOverflow: 'ellipsis', letterSpacing: '-0.23px' }}>{c}</T>
              </div>
            </div>
          );
        })}
        <div data-m="toolbar" className="absolute flex items-center" style={{ left: 16, right: 16, bottom: 20, gap: 10 }}>
          {rem ? (
            <>
              <span data-m="fab" className="flex items-center" style={{ height: 48, padding: '0 18px 0 12px', gap: 8, borderRadius: 24, background: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(20px) saturate(1.8)', boxShadow: 'inset 0 0.5px 0 rgba(255,255,255,0.9), 0 0 0 0.5px rgba(0,0,0,0.08), 0 4px 16px rgba(0,0,0,0.12)' }}>
                <span className="flex items-center justify-center" style={{ width: 26, height: 26, borderRadius: 13, background: accent, color: '#fff' }}><Icon name="Plus" size={17} strokeWidth={3} /></span>
                <T s={{ fontSize: 17, fontWeight: 600, color: accent }}>New Reminder</T>
              </span>
              <span className="flex-1" />
              {glassBtn('ListChecks', accent, 20, 48)}
            </>
          ) : (
            <>
              {glassBtn('ListFilter', IB, 20, 48)}
              <span className="flex flex-1 items-center" style={{ height: 48, padding: '0 16px', gap: 8, borderRadius: 24, background: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(20px) saturate(1.8)', boxShadow: 'inset 0 0.5px 0 rgba(255,255,255,0.9), 0 0 0 0.5px rgba(0,0,0,0.08), 0 4px 16px rgba(0,0,0,0.12)' }}>
                <IB_ name="Search" size={17} color="#8e8e93" />
                <T s={{ fontSize: 17, color: '#8e8e93', flex: 1 }}>Search</T>
                <IB_ name="Mic" size={17} color="#8e8e93" />
              </span>
              <span data-m="fab">{glassBtn('SquarePen', IB, 21, 48)}</span>
            </>
          )}
        </div>
      </div>
    );
  }

  if (kind === 'ios-capsule') {
    return (
      <div
        data-m-root
        className="relative flex flex-col justify-end overflow-hidden"
        style={root(platform, num(spec, 'width', 350), {
          height: 400,
          borderRadius: 20,
          letterSpacing: '-0.43px',
          background: 'linear-gradient(90deg, transparent 47%, #fff 47%, #fff 50%, transparent 50%), linear-gradient(0deg, transparent 38%, #fff 38%, #fff 41%, transparent 41%), linear-gradient(120deg, transparent 60%, #fde9a9 60%, #fde9a9 63%, transparent 63%), radial-gradient(circle at 20% 20%, #cfe8c5 0 18%, transparent 19%), radial-gradient(circle at 85% 70%, #cfe3f7 0 14%, transparent 15%), #eef0e8',
        })}
      >
        <div className="absolute flex flex-col overflow-hidden" style={{ top: 14, right: 12, borderRadius: 22, background: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(20px) saturate(1.8)', boxShadow: 'inset 0 0.5px 0 rgba(255,255,255,0.9), 0 0 0 0.5px rgba(0,0,0,0.08), 0 4px 16px rgba(0,0,0,0.12)' }}>
          {['Map', 'LocateFixed'].map((ic, i) => (
            <IB_ key={ic} name={ic} size={19} box={44} color="#3c3c43" s={{ borderTop: i ? `0.5px solid ${ISEP}` : undefined }} />
          ))}
        </div>
        <span className="absolute flex items-center justify-center" style={{ left: '46%', top: 120, width: 32, height: 32, borderRadius: 16, background: '#ff9500', border: '3px solid #fff', color: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,0.25)' }}>
          <Icon name="Coffee" size={15} />
        </span>
        <div className="flex flex-col" style={{ margin: 8, padding: '8px 16px 16px', gap: 12, borderRadius: 32, background: 'rgba(255,255,255,0.86)', backdropFilter: 'blur(24px) saturate(1.8)', boxShadow: 'inset 0 0.5px 0 rgba(255,255,255,0.9), 0 0 0 0.5px rgba(0,0,0,0.06), 0 10px 34px rgba(0,0,0,0.18)' }}>
          <span style={{ width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)', alignSelf: 'center' }} />
          <div className="flex items-start" style={{ gap: 8 }}>
            <div className="flex flex-1 flex-col" style={{ gap: 2 }}>
              <T s={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.26px' }}>{str(spec, 'place', 'Blue Bottle Coffee')}</T>
              <T s={{ fontSize: 15, color: '#8e8e93', letterSpacing: '-0.23px' }}>{str(spec, 'meta', 'Café · 0.4 mi · Open until 6 PM')}</T>
            </div>
            <IB_ name="X" size={14} sw={2.8} box={30} r={15} color="#8e8e93" bg={IFILL} />
          </div>
          <div className="flex" style={{ gap: 8 }}>
            <span data-m="fab" className="flex flex-1 flex-col items-center justify-center" style={{ height: 58, borderRadius: 16, background: accent, color: '#fff', gap: 3, boxShadow: `0 4px 12px ${alpha(accent, 0.35)}` }}>
              <Icon name="Car" size={20} />
              <T s={{ fontSize: 13, fontWeight: 600, letterSpacing: '-0.08px' }}>{str(spec, 'eta', '12 min')}</T>
            </span>
            {['Phone', 'Globe', 'Ellipsis'].map((ic, i) => (
              <span key={ic} className="flex flex-1 flex-col items-center justify-center" style={{ height: 58, borderRadius: 16, background: IFILL, color: accent, gap: 3 }}>
                <Icon name={ic} size={19} />
                <T s={{ fontSize: 13, fontWeight: 500, letterSpacing: '-0.08px' }}>{['Call', 'Website', 'More'][i]}</T>
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'm3-sizes') {
    const notes = pipes(spec, 'notes');
    const tints = ['#fff8b8', '#e2f6d3', '#d4e4ed', '#f6e2dd', '#efeff1', '#e9e3d4'];
    const cont = str(spec, 'container', PC), onc = str(spec, 'onContainer', ONPC);
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, num(spec, 'width', 360), { height: 520, background: SURF, color: ON, borderRadius: 20, boxShadow: `0 0 0 1px ${OUTV}` })}>
        <div className="flex items-center" style={{ height: 56, margin: '8px 16px', padding: '0 4px 0 16px', gap: 12, borderRadius: 28, background: SCHH }}>
          <IB_ name="Menu" size={22} color={ONV} />
          <T s={{ fontSize: 16, color: ONV, flex: 1, letterSpacing: '0.5px' }}>Search your notes</T>
          <IB_ name="LayoutGrid" size={20} box={40} color={ONV} />
        </div>
        <div className="flex" style={{ gap: 8, padding: '4px 16px' }}>
          {[0, 1].map((col) => (
            <div key={col} className="flex flex-1 flex-col" style={{ gap: 8 }}>
              {notes.filter((_, i) => i % 2 === col).map((n, j) => {
                const [t, b] = n.split('~');
                const idx = j * 2 + col;
                return (
                  <div key={n} className="flex flex-col" style={{ gap: 6, padding: 14, borderRadius: 16, background: tints[idx % tints.length], minHeight: idx % 3 === 0 ? 132 : 92 }}>
                    <T s={{ fontSize: 16, fontWeight: 500 }}>{t}</T>
                    <Pg s={{ fontSize: 14, lineHeight: '20px', color: ONV }}>{b}</Pg>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <div className="absolute flex flex-col items-end" style={{ right: 16, bottom: 16, gap: 16 }}>
          <span data-m="fab-small" className="flex items-center justify-center" style={{ width: 40, height: 40, marginRight: 28, borderRadius: 12, background: SEC, color: '#1d192b', boxShadow: '0 1px 3px 1px rgba(0,0,0,0.15), 0 1px 2px rgba(0,0,0,0.3)' }}>
            <Icon name="Camera" size={20} />
          </span>
          <span data-m="fab" className="flex items-center justify-center" style={{ width: 96, height: 96, borderRadius: 28, background: cont, color: onc, boxShadow: '0 4px 8px 3px rgba(0,0,0,0.15), 0 1px 3px rgba(0,0,0,0.3)' }}>
            <Icon name={str(spec, 'icon', 'Pencil')} size={36} />
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'm3-extended') {
    const metas = pipes(spec, 'metas');
    const avatars = ['#f9ab00', '#1e8e3e', '#d93025', '#1a73e8'];
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, num(spec, 'width', 360), { background: SURF, color: ON, borderRadius: 20, boxShadow: `0 0 0 1px ${OUTV}` })}>
        <div className="flex items-center" style={{ height: 56, margin: '8px 16px', padding: '0 12px 0 16px', gap: 16, borderRadius: 28, background: SCHH, color: ONV }}>
          <IB_ name="Menu" size={22} />
          <T s={{ fontSize: 16, flex: 1, letterSpacing: '0.5px' }}>Search in mail</T>
          <span className="flex items-center justify-center" style={{ width: 32, height: 32, borderRadius: 16, background: '#7c4dff' }}><T s={{ color: '#fff', fontSize: 13, fontWeight: 500 }}>KS</T></span>
        </div>
        <T s={{ fontSize: 12, fontWeight: 500, color: ONV, padding: '4px 16px 4px', letterSpacing: '0.5px' }}>Primary</T>
        {rows.map((r, i) => {
          const [a, b, c] = r.split('~').map((s) => s.trim());
          const unread = i === 0;
          return (
            <div key={r} className="flex items-start" style={{ padding: '10px 16px', gap: 14 }}>
              <span className="flex shrink-0 items-center justify-center" style={{ width: 40, height: 40, borderRadius: 20, background: avatars[i % 4] }}><T s={{ color: '#fff', fontSize: 16, fontWeight: 500 }}>{a[0]}</T></span>
              <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 1 }}>
                <div className="flex items-center" style={{ gap: 8 }}>
                  <T s={{ fontSize: 16, fontWeight: unread ? 700 : 400, flex: 1 }}>{a}</T>
                  <T s={{ fontSize: 12, color: unread ? ON : ONV, fontWeight: unread ? 700 : 400 }}>{metas[i]}</T>
                </div>
                <T s={{ fontSize: 14, fontWeight: unread ? 700 : 400, overflow: 'hidden', textOverflow: 'ellipsis' }}>{b}</T>
                <div className="flex items-center" style={{ gap: 8 }}>
                  <T s={{ fontSize: 14, color: ONV, overflow: 'hidden', textOverflow: 'ellipsis', flex: 1 }}>{c}</T>
                  <IB_ name="Star" size={18} color={i === 0 ? '#f9ab00' : ONV} s={i === 0 ? { fill: '#f9ab00' } : undefined} />
                </div>
              </div>
            </div>
          );
        })}
        <div className="flex items-end justify-end" style={{ padding: '12px 16px 16px' }}>
          <span data-m="fab" className="flex items-center" style={{ height: 56, padding: '0 20px 0 16px', gap: 12, borderRadius: 16, background: str(spec, 'container', PC), color: str(spec, 'onContainer', ONPC), boxShadow: '0 4px 8px 3px rgba(0,0,0,0.15), 0 1px 3px rgba(0,0,0,0.3)' }}>
            <IB_ name="Pencil" size={22} />
            <T s={{ fontSize: 16, fontWeight: 500, letterSpacing: '0.15px' }}>{str(spec, 'label', 'Compose')}</T>
          </span>
        </div>
        <div className="flex" style={{ height: 80, background: SC, padding: '12px 0 16px' }}>
          {[['Mail', 'Mail', '99+'], ['Video', 'Meet', '']].map(([ic, l, b], i) => (
            <div key={l} className="flex flex-1 flex-col items-center" style={{ gap: 4 }}>
              <span className="relative flex items-center justify-center" style={{ width: 64, height: 32, borderRadius: 16, background: i === 0 ? SEC : undefined, color: i === 0 ? '#1d192b' : ONV }}>
                <Icon name={ic} size={22} />
                {b && <span className="absolute flex items-center justify-center" style={{ top: -2, left: 34, height: 16, padding: '0 4px', borderRadius: 8, background: '#b3261e' }}><T s={{ fontSize: 11, color: '#fff', fontWeight: 500 }}>{b}</T></span>}
              </span>
              <T s={{ fontSize: 12, fontWeight: i === 0 ? 600 : 500, color: i === 0 ? ON : ONV, letterSpacing: '0.5px' }}>{l}</T>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // m3-menu: expressive FAB menu (open) over a dimmed screen
  const notes = pipes(spec, 'notes');
  return (
    <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, num(spec, 'width', 360), { height: 520, background: SURF, color: ON, borderRadius: 20, boxShadow: `0 0 0 1px ${OUTV}` })}>
      <div className="flex items-center" style={{ height: 64, padding: '0 16px', gap: 12 }}>
        <T s={{ fontSize: 22, flex: 1 }}>{str(spec, 'title', 'Notes')}</T>
        <IB_ name="Search" size={22} box={40} color={ONV} />
      </div>
      {notes.map((n) => {
        const [t, b] = n.split('~');
        return (
          <div key={n} className="flex flex-col" style={{ gap: 4, margin: '0 16px 8px', padding: 16, borderRadius: 16, background: SC }}>
            <T s={{ fontSize: 16, fontWeight: 500 }}>{t}</T>
            <T s={{ fontSize: 14, color: ONV }}>{b}</T>
          </div>
        );
      })}
      <span className="absolute" style={{ inset: 0, background: 'rgba(29,27,32,0.32)' }} />
      <div data-m="menu" className="absolute flex flex-col items-end" style={{ right: 16, bottom: 16, gap: 4 }}>
        {labels.map((l, i) => (
          <span key={l} data-m={i === 0 ? 'item' : undefined} className="flex items-center" style={{ height: 56, padding: '0 24px 0 20px', gap: 12, borderRadius: 28, background: str(spec, 'container', PC), color: str(spec, 'onContainer', ONPC), boxShadow: '0 1px 3px 1px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.2)' }}>
            <IB_ name={icons[i] ?? 'Plus'} size={22} />
            <T s={{ fontSize: 16, fontWeight: 500, letterSpacing: '0.15px' }}>{l}</T>
          </span>
        ))}
        <span data-m="fab" className="flex items-center justify-center" style={{ width: 56, height: 56, marginTop: 4, borderRadius: 28, background: accent, color: '#fff', boxShadow: '0 4px 8px 3px rgba(0,0,0,0.15), 0 1px 3px rgba(0,0,0,0.3)' }}>
          <Icon name="X" size={24} />
        </span>
      </div>
    </div>
  );
}
// #endregion FabR

/* ------------------------------------------------------------------ */
/* Radio button                                                        */
/* ------------------------------------------------------------------ */

// #region RadioR
/**
 * kind: list (shipping cards with price) · plans (side-by-side cards) · simple (fieldset)
 *       ios-check (checkmark list) · ios-icons (checkmark list with icons) · ios-menu (pull-down menu)
 *       m3-list · m3-dialog · m3-trailing
 */
export function RadioR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'list');
  const titles = pipes(spec, 'titles');
  const descs = pipes(spec, 'descs');
  const meta = pipes(spec, 'meta');
  const icons = list(spec, 'icons');
  const iconColors = list(spec, 'iconColors');
  const sel = num(spec, 'selected', 0);
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#3b5bdb');
  const title = str(spec, 'title');
  const w = num(spec, 'width', kind.startsWith('ios') || kind.startsWith('m3') ? 360 : 420);
  const badges = pipes(spec, 'badges');

  if (kind === 'list') {
    const notes = pipes(spec, 'notes');
    return (
      <div data-m-root role="radiogroup" className="flex flex-col" style={root(platform, w, { ...wCard({ borderRadius: 14 }), color: INK, ...UI })}>
        <div className="flex items-center" style={{ gap: 10, padding: '16px 20px 12px' }}>
          <span className="flex items-center justify-center" style={{ width: 22, height: 22, borderRadius: 11, background: INK }}><T s={{ fontSize: 11, fontWeight: 600, color: '#fff' }}>{str(spec, 'step', '2')}</T></span>
          <T s={{ fontSize: 15, fontWeight: 600, flex: 1, ...HEAD }}>{title}</T>
          <T s={{ fontSize: 12, color: SUB }}>{str(spec, 'shipTo', 'To 221 Mission St, SF')}</T>
        </div>
        <div className="flex flex-col" style={{ gap: 8, padding: '0 16px 16px' }}>
          {titles.map((t, i) => {
            const on = i === sel;
            return (
              <div key={t} data-m={on ? 'option' : undefined} className="flex items-start" style={{ gap: 12, padding: '12px 14px', borderRadius: 10, background: on ? alpha(accent, 0.04) : '#fff', boxShadow: on ? focusRing(accent) : `0 0 0 1px ${HAIR2}, 0 1px 2px rgba(16,24,40,0.04)` }}>
                <span style={{ paddingTop: 1 }}><WebRadio on={on} accent={accent} /></span>
                <div className="flex flex-1 flex-col" style={{ gap: 3 }}>
                  <div className="flex items-center" style={{ gap: 8 }}>
                    <T s={{ fontSize: 14, fontWeight: 500 }}>{t}</T>
                    {badges[i] && <span className="flex items-center" style={{ height: 20, padding: '0 7px', borderRadius: 10, background: on ? alpha(accent, 0.1) : '#f2f4f7' }}><T s={{ fontSize: 11.5, fontWeight: 500, color: on ? accent : INK2 }}>{badges[i]}</T></span>}
                    <span className="flex-1" />
                    <T s={{ fontSize: 14, fontWeight: 500, ...TAB, color: meta[i] === 'Free' ? '#079455' : INK }}>{meta[i]}</T>
                  </div>
                  <T s={{ fontSize: 13, color: SUB }}>{descs[i]}</T>
                  {notes[i] && (
                    <span className="flex items-center" style={{ gap: 5, paddingTop: 2, color: '#b54708' }}>
                      <IB_ name="Clock3" size={12} />
                      <T s={{ fontSize: 12, fontWeight: 500 }}>{notes[i]}</T>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex items-center" style={{ gap: 12, padding: '12px 16px', borderTop: `1px solid ${HAIR}`, background: SURF_W, borderRadius: '0 0 14px 14px' }}>
          <div className="flex flex-1 flex-col">
            <T s={{ fontSize: 12, color: SUB }}>Order total</T>
            <T s={{ fontSize: 15, fontWeight: 600, ...TAB, ...HEAD }}>{str(spec, 'total', '$174.00')}</T>
          </div>
          <WBtn h={36} kind="primary" accent={INK}>Continue to payment</WBtn>
        </div>
      </div>
    );
  }

  if (kind === 'simple') {
    const icos = list(spec, 'icons');
    const focus = num(spec, 'focus', -1);
    return (
      <div data-m-root role="radiogroup" className="flex flex-col" style={root(platform, w, { ...wCard({ borderRadius: 12 }), color: INK, ...UI })}>
        <div className="flex flex-col" style={{ gap: 4, padding: '18px 20px 14px', borderBottom: `1px solid ${HAIR}` }}>
          <T s={{ fontSize: 15, fontWeight: 600, ...HEAD }}>{title}</T>
          <T s={{ fontSize: 13, color: SUB }}>{str(spec, 'subtitle')}</T>
        </div>
        <div className="flex flex-col" style={{ padding: '14px 20px 16px', gap: 16 }}>
          {titles.map((t, i) => {
            const on = i === sel;
            return (
              <div key={t} data-m={on ? 'option' : undefined} className="flex items-start" style={{ gap: 12 }}>
                <span className="flex shrink-0 items-center justify-center" style={{ width: 20, height: 20, marginTop: 1, borderRadius: 10, boxShadow: i === focus ? `0 0 0 3px ${alpha(accent, 0.2)}` : undefined }}>
                  <WebRadio on={on} accent={accent} />
                </span>
                <div className="flex flex-1 flex-col" style={{ gap: 2 }}>
                  <span className="flex items-center" style={{ gap: 6 }}>
                    {icos[i] && <IB_ name={icos[i]} size={14} color={on ? INK : SUB} />}
                    <T s={{ fontSize: 14, fontWeight: 500 }}>{t}</T>
                    {badges[i] && <span className="flex items-center" style={{ height: 18, padding: '0 6px', borderRadius: 9, boxShadow: `inset 0 0 0 1px ${HAIR2}` }}><T s={{ fontSize: 11, fontWeight: 500, color: SUB }}>{badges[i]}</T></span>}
                  </span>
                  <Pg s={{ fontSize: 13, lineHeight: '18px', color: SUB }}>{descs[i]}</Pg>
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex items-center" style={{ gap: 8, padding: '12px 20px', borderTop: `1px solid ${HAIR}`, background: SURF_W, borderRadius: '0 0 12px 12px' }}>
          <span className="flex flex-1 items-center" style={{ gap: 6, color: SUB }}>
            <IB_ name="Info" size={13} />
            <T s={{ fontSize: 12, color: SUB }}>{str(spec, 'footnote', 'Applies to your profile, posts and stars.')}</T>
          </span>
          <WBtn h={32} kind="primary" accent={accent}>Save</WBtn>
        </div>
      </div>
    );
  }

  if (kind === 'plans') {
    const feats = pipes(spec, 'features');
    const bi = num(spec, 'badgeIndex', 1);
    return (
      <div data-m-root role="radiogroup" className="flex flex-col" style={root(platform, w, { ...wCard({ borderRadius: 14 }), padding: 20, gap: 14, color: INK, ...UI })}>
        <div className="flex items-center" style={{ gap: 8 }}>
          <div className="flex flex-1 flex-col" style={{ gap: 2 }}>
            <T s={{ fontSize: 15, fontWeight: 600, ...HEAD }}>{title}</T>
            <T s={{ fontSize: 13, color: SUB }}>{str(spec, 'subtitle', 'Pro plan · 1 seat')}</T>
          </div>
        </div>
        <div className="flex" style={{ gap: 10 }}>
          {titles.map((t, i) => {
            const on = i === sel;
            return (
              <div key={t} data-m={on ? 'option' : undefined} className="flex flex-1 flex-col" style={{ gap: 10, padding: 14, borderRadius: 12, background: on ? alpha(accent, 0.04) : '#fff', boxShadow: on ? focusRing(accent) : `0 0 0 1px ${HAIR2}, 0 1px 2px rgba(16,24,40,0.04)` }}>
                <div className="flex items-center" style={{ gap: 8 }}>
                  <WebRadio on={on} accent={accent} />
                  <T s={{ fontSize: 14, fontWeight: 500, flex: 1 }}>{t}</T>
                  {i === bi && str(spec, 'badge') && (
                    <span className="flex items-center" style={{ height: 20, padding: '0 7px', borderRadius: 10, background: '#ecfdf3', boxShadow: 'inset 0 0 0 1px #abefc6' }}><T s={{ fontSize: 11.5, fontWeight: 600, color: '#067647' }}>{str(spec, 'badge')}</T></span>
                  )}
                </div>
                <span className="flex items-end" style={{ gap: 3 }}>
                  <T s={{ fontSize: 26, lineHeight: '30px', fontWeight: 600, ...TAB, letterSpacing: '-0.03em' }}>{meta[i]}</T>
                  <T s={{ fontSize: 13, color: SUB, paddingBottom: 3 }}>/ month</T>
                </span>
                <T s={{ fontSize: 12.5, color: SUB }}>{descs[i]}</T>
              </div>
            );
          })}
        </div>
        {feats.length > 0 && (
          <div className="flex flex-col" style={{ gap: 7, padding: '12px 14px', borderRadius: 10, background: SURF_W, boxShadow: `inset 0 0 0 1px ${HAIR}` }}>
            {feats.map((f) => (
              <span key={f} className="flex items-center" style={{ gap: 8 }}>
                <IB_ name="Check" size={13} sw={2.6} color={accent} />
                <T s={{ fontSize: 13, color: INK2 }}>{f}</T>
              </span>
            ))}
          </div>
        )}
        <div className="flex items-center" style={{ gap: 10 }}>
          <T s={{ fontSize: 12.5, color: SUB, flex: 1 }}>{str(spec, 'charge', 'Charged $108 today · renews Oct 27, 2027')}</T>
          <WBtn h={34} kind="primary" accent={accent}>Upgrade</WBtn>
        </div>
      </div>
    );
  }

  const iosNav = (back: string, t: string) => (
    <div className="flex items-center" style={{ height: 52, gap: 8 }}>
      <span className="flex items-center" style={{ height: 36, padding: '0 12px 0 6px', gap: 2, borderRadius: 18, background: 'rgba(255,255,255,0.8)', boxShadow: '0 0 0 0.5px rgba(0,0,0,0.06), 0 2px 8px rgba(0,0,0,0.06)', color: '#000' }}>
        <Icon name="ChevronLeft" size={22} strokeWidth={2.4} />
        <T s={{ fontSize: 17 }}>{back}</T>
      </span>
      <span className="flex flex-1 justify-center" style={{ paddingRight: 70 }}><T s={{ fontSize: 17, fontWeight: 600 }}>{t}</T></span>
    </div>
  );

  if (kind === 'ios-check' || kind === 'ios-icons') {
    const withIcons = kind === 'ios-icons';
    return (
      <div data-m-root role="radiogroup" className="flex flex-col" style={root(platform, w, { padding: '0 16px 24px', gap: 12, background: IBG, letterSpacing: '-0.43px' })}>
        {iosNav(str(spec, 'back', 'Settings'), str(spec, 'navTitle', title))}
        <IosGroup header={str(spec, 'header')} footer={str(spec, 'footer')}>
          {titles.map((t, i) => (
            <IosRow key={t} last={i === titles.length - 1} m={i === sel ? 'option' : undefined} inset={withIcons ? 57 : 16}>
              {withIcons && icons[i] && <IosIconBox icon={icons[i]} color={iconColors[i] ?? IB} />}
              <div className="flex flex-1 flex-col" style={{ padding: descs[i] ? '6px 0' : 0 }}>
                <T s={{ fontSize: 17 }}>{t}</T>
                {descs[i] && <T s={{ fontSize: 13, color: ISUB, letterSpacing: '-0.08px' }}>{descs[i]}</T>}
              </div>
              {i === sel && <IB_ name="Check" size={18} sw={2.8} color={accent} />}
            </IosRow>
          ))}
        </IosGroup>
        {str(spec, 'extra') && (
          <IosGroup>
            <IosRow last>
              <T s={{ flex: 1 }}>{str(spec, 'extra')}</T>
              <IosToggle on />
            </IosRow>
          </IosGroup>
        )}
      </div>
    );
  }

  if (kind === 'ios-menu') {
    const groups = pipes(spec, 'groups');
    const sel2 = num(spec, 'selected2', 0);
    const files = pipes(spec, 'files');
    const mrow = (t: string, on: boolean, ic?: string, top?: boolean) => (
      <div key={t} className="flex items-center" style={{ height: 44, padding: '0 18px 0 14px', gap: 8, borderTop: top ? `0.5px solid ${ISEP}` : undefined }}>
        <span className="flex shrink-0 items-center justify-center" style={{ width: 20 }}>{on && <Icon name="Check" size={16} strokeWidth={2.8} />}</span>
        <T s={{ fontSize: 17, flex: 1 }}>{t}</T>
        {ic && <IB_ name={ic} size={18} />}
      </div>
    );
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, w, { height: 440, padding: '0 16px', background: '#fff', borderRadius: 20, boxShadow: `0 0 0 0.5px ${ISEP}`, letterSpacing: '-0.43px' })}>
        <div className="flex items-center" style={{ height: 52, gap: 8 }}>
          <span className="flex-1" />
          <span className="flex items-center" style={{ height: 36, padding: '0 14px', gap: 6, borderRadius: 18, background: 'rgba(255,255,255,0.8)', boxShadow: '0 0 0 0.5px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.08)', color: accent }}>
            <T s={{ fontSize: 17 }}>{str(spec, 'button', 'Sort')}</T>
            <Icon name="ChevronDown" size={15} strokeWidth={2.6} />
          </span>
        </div>
        <T s={{ fontSize: 34, fontWeight: 700, letterSpacing: '0.4px', padding: '0 0 12px' }}>{str(spec, 'navTitle', 'Recents')}</T>
        <div className="flex flex-wrap" style={{ gap: 16 }}>
          {files.map((f, i) => (
            <div key={f} className="flex flex-col items-center" style={{ width: 94, gap: 6 }}>
              <span className="flex items-center justify-center" style={{ width: 70, height: 84, borderRadius: 8, background: ['#e8f0fe', '#fef3c7', '#fde2e1', '#e0f2f1', '#ede9fe', '#f3f4f6'][i % 6], color: ['#1a73e8', '#d97706', '#dc2626', '#0f766e', '#7c3aed', '#6b7280'][i % 6] }}><Icon name={['FileText', 'Image', 'FileVideo', 'FileSpreadsheet', 'Folder', 'FileArchive'][i % 6]} size={26} /></span>
              <T s={{ fontSize: 12, letterSpacing: '0', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 94 }}>{f}</T>
              <T s={{ fontSize: 11, color: '#8e8e93', letterSpacing: '0' }}>{['Today', 'Yesterday', 'Oct 24', 'Oct 22', 'Oct 19', 'Oct 12'][i % 6]}</T>
            </div>
          ))}
        </div>
        <span className="absolute" style={{ inset: 0, background: 'rgba(0,0,0,0.12)' }} />
        <div data-m="menu" className="absolute flex flex-col overflow-hidden" style={{ top: 56, right: 16, width: 250, borderRadius: 26, background: 'rgba(250,250,250,0.78)', backdropFilter: 'blur(40px) saturate(1.8)', boxShadow: 'inset 0 0.5px 0 rgba(255,255,255,0.9), 0 0 0 0.5px rgba(0,0,0,0.06), 0 16px 48px rgba(0,0,0,0.22)', padding: '6px 0' }}>
          <T s={{ fontSize: 13, color: '#8e8e93', padding: '6px 18px 4px 42px', letterSpacing: '-0.08px' }}>Sort By</T>
          {titles.map((t, i) => mrow(t, i === sel, icons[i]))}
          <span style={{ height: 8, background: 'rgba(0,0,0,0.05)', margin: '4px 0' }} />
          {groups.map((t, i) => mrow(t, i === sel2, i === 0 ? 'ArrowUpNarrowWide' : 'ArrowDownWideNarrow', i > 0))}
        </div>
      </div>
    );
  }

  if (kind === 'm3-dialog') {
    const dw = num(spec, 'width', 312);
    return (
      <div data-m-root className="flex flex-col items-center justify-center" style={root(platform, dw + 48, { padding: '40px 24px', background: 'rgba(29,27,32,0.32)', borderRadius: 20 })}>
        <div role="radiogroup" className="flex flex-col" style={{ width: dw, padding: '24px 0 16px', borderRadius: 28, background: SCHH, color: ON, boxShadow: shadow(spec) }}>
          <div className="flex flex-col" style={{ gap: 16, padding: '0 24px 16px' }}>
            <IB_ name="BellRing" size={24} color={P} s={{ alignSelf: 'center' }} />
            <span className="flex justify-center"><T s={{ fontSize: 24, lineHeight: '32px' }}>{title}</T></span>
            <Pg s={{ fontSize: 14, lineHeight: '20px', color: ONV, letterSpacing: '0.25px' }}>{str(spec, 'supporting', 'Plays for calls from everyone except favourites.')}</Pg>
          </div>
          <div className="flex flex-col" style={{ borderTop: `1px solid ${OUTV}`, borderBottom: `1px solid ${OUTV}`, padding: '8px 0' }}>
            {titles.map((t, i) => (
              <div key={t} data-m={i === sel ? 'option' : undefined} className="flex items-center" style={{ height: 56, padding: '0 24px 0 12px', gap: 8 }}>
                <M3Radio on={i === sel} color={accent} halo={i === sel} />
                <T s={{ fontSize: 16, flex: 1, letterSpacing: '0.5px' }}>{t}</T>
                {i === sel && <IB_ name="Volume2" size={18} color={accent} />}
              </div>
            ))}
          </div>
          <div className="flex justify-end" style={{ padding: '16px 12px 0', gap: 4 }}>
            <M3Btn color={accent}>Cancel</M3Btn>
            <M3Btn color={accent}>OK</M3Btn>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'm3-list') {
    const pv = (i: number) => {
      const dark = i === 2 || (i === 0 && false);
      const bg = i === 0 ? 'linear-gradient(90deg,#fef7ff 50%,#1d1b20 50%)' : dark ? '#1d1b20' : '#fef7ff';
      return (
        <div key={i} className="flex flex-1 flex-col items-center" style={{ gap: 8 }}>
          <span className="flex flex-col" style={{ width: '100%', height: 96, padding: 10, gap: 6, borderRadius: 16, background: bg, boxShadow: i === sel ? `0 0 0 3px ${accent}` : `0 0 0 1px ${OUTV}` }}>
            <span style={{ width: '70%', height: 8, borderRadius: 4, background: i === 2 ? '#4a4458' : i === 0 ? '#e8def8' : '#e8def8' }} />
            <span style={{ width: '45%', height: 8, borderRadius: 4, background: i === 2 ? '#4a4458' : '#e8def8' }} />
            <span className="flex-1" />
            <span style={{ width: 28, height: 16, borderRadius: 8, alignSelf: 'flex-end', background: accent }} />
          </span>
        </div>
      );
    };
    return (
      <div data-m-root role="radiogroup" className="flex flex-col" style={root(platform, w, { padding: '0 0 12px', background: SURF, color: ON, borderRadius: 20, boxShadow: `0 0 0 1px ${OUTV}` })}>
        <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 4 }}>
          <IB_ name="ArrowLeft" size={22} box={48} color={ON} />
          <T s={{ fontSize: 22 }}>{str(spec, 'navTitle', 'Display')}</T>
        </div>
        <div className="flex" style={{ gap: 12, padding: '4px 24px 16px' }}>{titles.map((_, i) => pv(i))}</div>
        <T s={{ fontSize: 14, fontWeight: 500, color: accent, padding: '8px 24px', letterSpacing: '0.1px' }}>{title}</T>
        {titles.map((t, i) => (
          <div key={t} data-m={i === sel ? 'option' : undefined} className="flex items-center" style={{ height: 56, padding: '0 24px 0 12px', gap: 8, margin: '0 12px', borderRadius: 28, background: i === sel ? alpha(accent, 0.08) : undefined }}>
            <M3Radio on={i === sel} color={accent} halo={bool(spec, 'halo') && i === sel} />
            <div className="flex flex-1 flex-col">
              <T s={{ fontSize: 16, letterSpacing: '0.5px' }}>{t}</T>
              {descs[i] && <T s={{ fontSize: 14, color: ONV, letterSpacing: '0.25px' }}>{descs[i]}</T>}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // m3-trailing: YouTube-style quality bottom sheet
  return (
    <div data-m-root role="radiogroup" className="flex flex-col" style={root(platform, w, { padding: '0 0 16px', background: SCL, color: ON, borderRadius: '28px 28px 0 0', boxShadow: '0 -2px 12px rgba(0,0,0,0.12)' })}>
      <span style={{ width: 32, height: 4, borderRadius: 2, background: OUT, alignSelf: 'center', margin: '16px 0 12px' }} />
      <div className="flex items-center" style={{ padding: '0 16px 0 24px', gap: 8 }}>
        <div className="flex flex-1 flex-col" style={{ gap: 2 }}>
          <T s={{ fontSize: 22, lineHeight: '28px' }}>{str(spec, 'title', 'Video quality')}</T>
          <T s={{ fontSize: 14, color: ONV, letterSpacing: '0.25px' }}>{str(spec, 'subtitle', 'Current video · 1080p60')}</T>
        </div>
        <IB_ name="X" size={22} box={48} color={ONV} />
      </div>
      <div className="flex flex-col" style={{ padding: '12px 0 4px' }}>
        {titles.map((t, i) => (
          <div key={t} data-m={i === sel ? 'option' : undefined} className="flex items-center" style={{ minHeight: 72, padding: '8px 12px 8px 24px', gap: 16 }}>
            {icons[i] && <IB_ name={icons[i]} size={24} color={i === sel ? accent : ONV} />}
            <div className="flex flex-1 flex-col" style={{ gap: 2 }}>
              <T s={{ fontSize: 16, letterSpacing: '0.5px', fontWeight: i === sel ? 500 : 400 }}>{t}</T>
              <Pg s={{ fontSize: 14, lineHeight: '20px', color: ONV, letterSpacing: '0.25px' }}>{descs[i]}</Pg>
            </div>
            <M3Radio on={i === sel} color={accent} />
          </div>
        ))}
      </div>
      <div className="flex items-center" style={{ gap: 12, margin: '4px 24px 0', padding: '12px 16px', borderRadius: 16, background: SCH }}>
        <IB_ name="Info" size={18} color={ONV} />
        <Pg s={{ fontSize: 12, lineHeight: '16px', color: ONV, letterSpacing: '0.4px', flex: 1 }}>{str(spec, 'footnote', 'Applies to all videos on this device. Change per video from the player settings.')}</Pg>
      </div>
    </div>
  );
}
// #endregion RadioR

/* ------------------------------------------------------------------ */
/* Rating                                                              */
/* ------------------------------------------------------------------ */


// #region RatingR
function StarRow({ n, value, size, color, empty, gap = 4, outline }: { n?: number; value: number; size: number; color: string; empty: string; gap?: number; outline?: boolean }) {
  return (
    <span className="flex items-center" style={{ gap }}>
      {Array.from({ length: n ?? 5 }, (_, i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        return (
          <span key={i} className="relative flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
            <Icon name="Star" size={size} color={outline && fill === 0 ? color : 'transparent'} fill={outline ? 'transparent' : empty} strokeWidth={outline ? 1.6 : 0} />
            {fill > 0 && (
              <span className="absolute overflow-hidden" style={{ left: 0, top: 0, width: size * fill, height: size }}>
                <Icon name="Star" size={size} color={color} fill={color} strokeWidth={0} />
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

/**
 * kind: nps · emoji (CSAT faces) · stars (with sub-ratings)
 *       ios-tap (App Store Ratings & Reviews) · ios-sheet (Write a Review) · ios-thumbs (two-thumbs)
 *       m3-play (Play Store Rate this app) · m3-summary (rating histogram) · m3-thumbs (Helpful?)
 */
export function RatingR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'stars');
  const value = num(spec, 'value', 0);
  const labels = pipes(spec, 'labels');
  const title = str(spec, 'title');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? '#01875f' : '#3b5bdb');
  const w = num(spec, 'width', kind.startsWith('ios') || kind.startsWith('m3') ? 360 : 420);
  const dist = nums(spec, 'dist');
  const chips = pipes(spec, 'chips');
  const chipsOn = nums(spec, 'chipsOn');

  if (kind === 'nps') {
    const answer = str(spec, 'answer');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { ...wCard({ borderRadius: 14 }, 'pop'), color: INK, ...UI })}>
        <div className="flex flex-col" style={{ gap: 14, padding: 20 }}>
          <div className="flex items-start" style={{ gap: 12 }}>
            <Pg s={{ fontSize: 15, lineHeight: '21px', fontWeight: 600, flex: 1, ...HEAD }}>{title}</Pg>
            <IB_ name="X" size={15} box={24} r={6} color={MUTE} />
          </div>
          <div className="flex flex-col" style={{ gap: 6 }}>
            <div data-m="scale" className="flex" style={{ gap: 4 }}>
              {Array.from({ length: 11 }, (_, i) => {
                const on = i === value;
                return (
                  <span key={i} className="flex flex-1 items-center justify-center" style={{ height: 36, borderRadius: 8, background: on ? accent : '#fff', color: on ? '#fff' : INK2, boxShadow: on ? `0 1px 2px ${alpha(accent, 0.4)}, inset 0 1px 0 rgba(255,255,255,0.18)` : `0 0 0 1px ${HAIR2}, 0 1px 2px rgba(16,24,40,0.04)` }}>
                    <T s={{ fontSize: 13, fontWeight: on ? 600 : 500, ...TAB }}>{i}</T>
                  </span>
                );
              })}
            </div>
            <div className="flex">
              <T s={{ fontSize: 12, color: SUB, flex: 1 }}>{labels[0]}</T>
              <T s={{ fontSize: 12, color: SUB }}>{labels[1]}</T>
            </div>
          </div>
          {answer && (
            <div className="flex flex-col" style={{ gap: 6 }}>
              <T s={{ fontSize: 13, fontWeight: 500, color: INK2 }}>{str(spec, 'followUp', 'What’s the main reason for your score?')}</T>
              <div className="flex flex-col" style={{ gap: 6, padding: '10px 12px', borderRadius: 8, background: '#fff', boxShadow: focusRing(accent) }}>
                <span style={{ display: 'block', fontSize: 13.5, lineHeight: '20px', color: INK }}>
                  {answer}
                  <span style={{ display: 'inline-block', width: 1.5, height: 15, marginLeft: 1, background: accent, verticalAlign: '-2px' }} />
                </span>
                <span className="flex justify-end"><T s={{ fontSize: 11.5, color: MUTE, ...TAB }}>{`${answer.length}/500`}</T></span>
              </div>
            </div>
          )}
        </div>
        <div className="flex items-center" style={{ gap: 8, padding: '12px 20px', borderTop: `1px solid ${HAIR}`, background: SURF_W, borderRadius: '0 0 14px 14px' }}>
          <T s={{ fontSize: 12, color: SUB, flex: 1, ...TAB }}>{str(spec, 'progress', 'Question 1 of 2')}</T>
          <WBtn h={32} kind="ghost">Skip</WBtn>
          <WBtn h={32} kind="primary" accent={accent}>Submit</WBtn>
        </div>
      </div>
    );
  }

  if (kind === 'emoji') {
    const faces = ['Angry', 'Frown', 'Meh', 'Smile', 'Laugh'];
    const tones = ['#f04438', '#f79009', '#98a2b3', '#17b26a', '#12b76a'];
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { ...wCard({ borderRadius: 16 }, 'pop'), color: INK, overflow: 'hidden', ...UI })}>
        <div className="flex items-center" style={{ gap: 10, padding: '12px 16px', background: str(spec, 'brand', '#101828') }}>
          <span className="flex items-center justify-center" style={{ width: 28, height: 28, borderRadius: 14, background: 'linear-gradient(135deg,#a5b4fc,#f0abfc)' }}><T s={{ fontSize: 11, fontWeight: 600, color: '#fff' }}>PS</T></span>
          <div className="flex flex-1 flex-col">
            <T s={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>{str(spec, 'agent', 'Priya · Support')}</T>
            <T s={{ fontSize: 11.5, color: 'rgba(255,255,255,0.6)' }}>Conversation ended · 4 min</T>
          </div>
          <IB_ name="X" size={15} color="rgba(255,255,255,0.6)" />
        </div>
        <div className="flex flex-col items-center" style={{ gap: 16, padding: '20px 20px 18px' }}>
          <div className="flex flex-col items-center" style={{ gap: 4 }}>
            <T s={{ fontSize: 15, fontWeight: 600, ...HEAD }}>{title}</T>
            <T s={{ fontSize: 13, color: SUB }}>{str(spec, 'subtitle')}</T>
          </div>
          <div data-m="faces" className="flex" style={{ gap: 6 }}>
            {faces.map((f, i) => {
              const on = i === value - 1 || (value === 0 && false);
              const idx = i + 1 === value;
              return (
                <div key={f} className="flex flex-col items-center" style={{ width: 60, gap: 6 }}>
                  <span className="flex items-center justify-center" style={{ width: idx ? 48 : 44, height: idx ? 48 : 44, borderRadius: 24, background: idx ? alpha(tones[i], 0.12) : '#fff', color: idx ? tones[i] : MUTE, boxShadow: idx ? `0 0 0 1.5px ${tones[i]}, 0 4px 12px ${alpha(tones[i], 0.25)}` : `0 0 0 1px ${HAIR2}` }}>
                    <Icon name={f} size={idx ? 26 : 22} strokeWidth={1.8} />
                  </span>
                  <T s={{ fontSize: 12, fontWeight: idx || on ? 600 : 400, color: idx ? INK : SUB }}>{labels[i]}</T>
                </div>
              );
            })}
          </div>
          {chips.length > 0 && (
            <div className="flex flex-col items-center" style={{ gap: 8, paddingTop: 2, alignSelf: 'stretch', borderTop: `1px solid ${HAIR}` }}>
              <T s={{ fontSize: 12.5, fontWeight: 500, color: INK2, paddingTop: 12 }}>{str(spec, 'chipsTitle', 'What went well?')}</T>
              <div className="flex flex-wrap justify-center" style={{ gap: 6 }}>
                {chips.map((c, i) => {
                  const on = chipsOn.includes(i);
                  return (
                    <span key={c} className="flex items-center" style={{ height: 28, gap: 5, padding: '0 10px', borderRadius: 14, background: on ? alpha('#17b26a', 0.1) : '#fff', boxShadow: `inset 0 0 0 1px ${on ? alpha('#17b26a', 0.35) : HAIR2}` }}>
                      {on && <IB_ name="Check" size={12} sw={2.8} color="#079455" />}
                      <T s={{ fontSize: 12.5, fontWeight: 500, color: on ? '#067647' : INK2 }}>{c}</T>
                    </span>
                  );
                })}
              </div>
            </div>
          )}
          <WBtn h={36} kind="primary" accent={INK} s={{ alignSelf: 'stretch' }}>Send feedback</WBtn>
        </div>
      </div>
    );
  }

  if (kind === 'stars') {
    const subs = pipes(spec, 'subs');
    const sv = nums(spec, 'subValues');
    const sc = str(spec, 'starColor', '#f59e0b');
    const review = str(spec, 'review');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { ...wCard({ borderRadius: 16 }, 'pop'), padding: 20, gap: 16, color: INK, ...UI })}>
        <div className="flex items-center" style={{ gap: 12 }}>
          <span style={{ width: 44, height: 44, borderRadius: 10, flexShrink: 0, background: 'linear-gradient(135deg,#fcd9bd 0%,#e9a178 45%,#8c5a3c 100%)' }} />
          <div className="flex flex-1 flex-col" style={{ gap: 1 }}>
            <T s={{ fontSize: 15, fontWeight: 600, ...HEAD }}>{title}</T>
            <T s={{ fontSize: 12.5, color: SUB }}>{str(spec, 'stay', 'Oct 24 – 29 · Hosted by Inês')}</T>
          </div>
        </div>
        <div className="flex items-center" style={{ gap: 12 }}>
          <StarRow value={value} size={30} color={sc} empty="#e4e7ec" gap={6} />
          <T s={{ fontSize: 14, fontWeight: 600 }}>{labels[value - 1] ?? ''}</T>
        </div>
        <div className="flex flex-col" style={{ gap: 10, padding: '14px 0', borderTop: `1px solid ${HAIR}`, borderBottom: review ? undefined : `1px solid ${HAIR}` }}>
          {subs.map((s, i) => (
            <div key={s} className="flex items-center" style={{ gap: 10 }}>
              <T s={{ fontSize: 13, color: INK2, flex: 1 }}>{s}</T>
              <StarRow value={sv[i] ?? 0} size={16} color={sc} empty="#e4e7ec" gap={3} />
            </div>
          ))}
        </div>
        {review && (
          <div className="flex flex-col" style={{ gap: 8, padding: '12px', borderRadius: 10, background: SURF_W, boxShadow: `inset 0 0 0 1px ${HAIR}` }}>
            <Pg s={{ fontSize: 13.5, lineHeight: '20px', color: INK }}>{review}</Pg>
            <div className="flex items-center" style={{ gap: 6 }}>
              <span className="flex items-center" style={{ height: 24, gap: 5, padding: '0 8px', borderRadius: 6, background: '#fff', boxShadow: `0 0 0 1px ${HAIR2}` }}>
                <Spark c="#7a5af8" size={12} />
                <T s={{ fontSize: 12, fontWeight: 500, color: INK2 }}>Polish wording</T>
              </span>
              <span className="flex-1" />
              <T s={{ fontSize: 11.5, color: MUTE, ...TAB }}>{`${review.length}/1000`}</T>
            </div>
          </div>
        )}
        <div className="flex items-center" style={{ gap: 8 }}>
          <T s={{ fontSize: 12.5, color: SUB, flex: 1 }}>Reviews are public after both sides submit</T>
          <WBtn h={36} kind="primary" accent="#222222">Submit</WBtn>
        </div>
      </div>
    );
  }

  if (kind === 'ios-tap') {
    const avg = str(spec, 'average', '4.8');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '16px 20px 20px', gap: 14, background: '#fff', borderRadius: 20, boxShadow: `0 0 0 0.5px ${ISEP}`, letterSpacing: '-0.43px' })}>
        <div className="flex items-center">
          <T s={{ fontSize: 22, fontWeight: 700, flex: 1, letterSpacing: '-0.26px' }}>Ratings &amp; Reviews</T>
          <T s={{ fontSize: 17, color: accent }}>See All</T>
        </div>
        <div className="flex items-end" style={{ gap: 16 }}>
          <div className="flex flex-col items-center">
            <T s={{ fontSize: 60, lineHeight: '60px', fontWeight: 700, letterSpacing: '-1.5px', color: '#3c3c43', ...TAB }}>{avg}</T>
            <T s={{ fontSize: 15, fontWeight: 600, color: '#8e8e93', letterSpacing: '-0.23px' }}>out of 5</T>
          </div>
          <div className="flex flex-1 flex-col" style={{ gap: 3, paddingBottom: 2 }}>
            {[5, 4, 3, 2, 1].map((s, i) => (
              <div key={s} className="flex items-center" style={{ gap: 6 }}>
                <span className="flex justify-end" style={{ width: 46 }}>
                  <StarRow n={s} value={s} size={7} color="#8e8e93" empty="#8e8e93" gap={1} />
                </span>
                <span className="flex flex-1" style={{ height: 3, borderRadius: 2, background: 'rgba(118,118,128,0.18)' }}>
                  <span style={{ width: `${dist[i] ?? 0}%`, borderRadius: 2, background: '#8e8e93' }} />
                </span>
              </div>
            ))}
            <span className="flex justify-end" style={{ paddingTop: 4 }}><T s={{ fontSize: 15, color: '#8e8e93', letterSpacing: '-0.23px' }}>{str(spec, 'count', '12.4K Ratings')}</T></span>
          </div>
        </div>
        <span style={{ height: 0.5, background: ISEP }} />
        <div className="flex items-center" style={{ gap: 12 }}>
          <T s={{ fontSize: 15, color: '#8e8e93', flex: 1, letterSpacing: '-0.23px' }}>Tap to Rate:</T>
          <StarRow value={value} size={30} color={accent} empty="transparent" outline gap={8} />
        </div>
        <div data-m="review" className="flex flex-col" style={{ gap: 6, padding: 16, borderRadius: 14, background: IBG }}>
          <div className="flex items-center" style={{ gap: 8 }}>
            <T s={{ fontSize: 15, fontWeight: 600, flex: 1, letterSpacing: '-0.23px' }}>{str(spec, 'reviewTitle', 'Replaced three apps for me')}</T>
            <T s={{ fontSize: 15, color: '#8e8e93', letterSpacing: '-0.23px' }}>2d ago</T>
          </div>
          <span className="flex items-center" style={{ gap: 8 }}>
            <StarRow value={5} size={11} color="#ff9500" empty="#ff9500" gap={1} />
            <T s={{ fontSize: 13, color: '#8e8e93', letterSpacing: '-0.08px' }}>{str(spec, 'reviewer', 'mira.k')}</T>
          </span>
          <Pg s={{ fontSize: 15, lineHeight: '20px', color: '#3c3c43', letterSpacing: '-0.23px' }}>{str(spec, 'review', 'Natural-language entry is spot on and the widgets are gorgeous on the Lock Screen.')}</Pg>
        </div>
        <div className="flex items-center" style={{ gap: 10 }}>
          {[['SquarePen', 'Write a Review'], ['CircleHelp', 'App Support']].map(([ic, l]) => (
            <span key={l} className="flex flex-1 items-center justify-center" style={{ height: 44, gap: 6, borderRadius: 22, background: IFILL, color: accent }}>
              <Icon name={ic} size={18} />
              <T s={{ fontSize: 15, fontWeight: 600, letterSpacing: '-0.23px' }}>{l}</T>
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'ios-sheet') {
    const rt = str(spec, 'reviewTitle');
    const rv = str(spec, 'review');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '6px 0 0', background: IBG, borderRadius: '38px 38px 0 0', letterSpacing: '-0.43px', boxShadow: '0 -8px 30px rgba(0,0,0,0.12)' })}>
        <span style={{ width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)', alignSelf: 'center' }} />
        <div className="flex items-center" style={{ height: 56, padding: '0 16px', gap: 8 }}>
          <IB_ name="X" size={17} sw={2.4} box={36} r={18} color="#000" bg="rgba(255,255,255,0.85)" s={{ boxShadow: '0 0 0 0.5px rgba(0,0,0,0.06), 0 2px 6px rgba(0,0,0,0.06)' }} />
          <span className="flex flex-1 justify-center"><T s={{ fontSize: 17, fontWeight: 600 }}>Write a Review</T></span>
          <span className="flex items-center justify-center" style={{ height: 36, padding: '0 14px', borderRadius: 18, background: accent, boxShadow: `0 2px 8px ${alpha(accent, 0.35)}` }}><T s={{ fontSize: 17, fontWeight: 600, color: '#fff' }}>Send</T></span>
        </div>
        <div className="flex flex-col items-center" style={{ gap: 6, padding: '8px 0 18px' }}>
          <StarRow value={value} size={34} color={accent} empty="transparent" outline gap={10} />
          <T s={{ fontSize: 13, color: '#8e8e93', letterSpacing: '-0.08px' }}>{labels[value - 1] ?? 'Tap a Star to Rate'}</T>
        </div>
        <div className="flex flex-col" style={{ margin: '0 16px', borderRadius: 12, background: '#fff', overflow: 'hidden' }}>
          <div className="flex items-center" style={{ minHeight: 48, padding: '0 16px', gap: 8, borderBottom: `0.5px solid ${ISEP}` }}>
            <T s={{ fontSize: 17, flex: 1 }}>{rt}</T>
            <T s={{ fontSize: 13, color: '#8e8e93', ...TAB }}>{`${rt.length}/50`}</T>
          </div>
          <div className="flex flex-col" style={{ padding: '12px 16px 16px', minHeight: 132 }}>
            <span style={{ display: 'block', fontSize: 17, lineHeight: '23px' }}>
              {rv}
              <span style={{ display: 'inline-block', width: 2, height: 20, marginLeft: 1, background: accent, verticalAlign: '-4px', borderRadius: 1 }} />
            </span>
          </div>
        </div>
        <T s={{ fontSize: 13, color: '#8e8e93', padding: '8px 32px 0', letterSpacing: '-0.08px' }}>{`Posting as ${str(spec, 'nickname', 'kapil.s')} · Edit nickname`}</T>
        <div className="flex" style={{ gap: 6, padding: '18px 8px 8px', marginTop: 16, background: 'rgba(209,211,217,0.9)' }}>
          {['the', 'and', 'it’s'].map((s, i) => (
            <span key={s} className="flex flex-1 items-center justify-center" style={{ height: 36, borderLeft: i ? '1px solid rgba(60,60,67,0.2)' : undefined }}><T s={{ fontSize: 17 }}>{s}</T></span>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'ios-thumbs') {
    const icons2 = ['ThumbsDown', 'ThumbsUp', 'Heart'];
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 20, gap: 20, borderRadius: 24, background: 'radial-gradient(120% 90% at 0% 0%, #12372e 0%, #0b0b0d 60%)', color: '#fff', letterSpacing: '-0.43px' })}>
        <div className="flex items-center" style={{ gap: 14 }}>
          <span className="flex flex-col justify-end" style={{ width: 64, height: 92, padding: 8, borderRadius: 8, flexShrink: 0, background: 'linear-gradient(160deg,#0f766e,#34d399 60%,#064e3b)', boxShadow: '0 8px 20px rgba(0,0,0,0.5)' }}>
            <Pg s={{ fontSize: 10, lineHeight: '11px', fontWeight: 800, letterSpacing: '0.04em' }}>{str(spec, 'showTitle', 'The Night Shift').toUpperCase()}</Pg>
          </span>
          <div className="flex flex-1 flex-col" style={{ gap: 4 }}>
            <T s={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.45px' }}>{title}</T>
            <T s={{ fontSize: 15, color: 'rgba(235,235,245,0.6)', letterSpacing: '-0.23px' }}>{str(spec, 'subtitle')}</T>
          </div>
        </div>
        <div data-m="thumbs" className="flex" style={{ gap: 10, padding: 8, borderRadius: 40, background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(30px)', boxShadow: 'inset 0 0.5px 0 rgba(255,255,255,0.2)' }}>
          {labels.map((l, i) => {
            const on = i + 1 === value;
            return (
              <div key={l} className="flex flex-1 flex-col items-center" style={{ gap: 6, padding: '10px 0 8px', borderRadius: 32, background: on ? '#fff' : undefined }}>
                <span className="flex items-center justify-center" style={{ height: 30, color: on ? '#000' : '#fff' }}>
                  <Icon name={icons2[i]} size={24} fill={on ? '#000' : 'none'} strokeWidth={1.8} />
                </span>
                <T s={{ fontSize: 13, fontWeight: on ? 700 : 500, color: on ? '#000' : 'rgba(235,235,245,0.7)', letterSpacing: '-0.08px' }}>{l}</T>
              </div>
            );
          })}
        </div>
        <T s={{ fontSize: 13, color: 'rgba(235,235,245,0.5)', letterSpacing: '-0.08px' }}>{str(spec, 'caption', 'Thanks! We’ll recommend more like this.')}</T>
      </div>
    );
  }

  if (kind === 'm3-play') {
    const G = accent;
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '20px 24px', gap: 16, background: '#fff', color: '#1f1f1f', borderRadius: 20, boxShadow: `0 0 0 1px ${OUTV}`, fontFamily: "'Google Sans', 'Roboto', system-ui, sans-serif" })}>
        <div className="flex items-center" style={{ gap: 12 }}>
          <span className="flex items-center justify-center" style={{ width: 48, height: 48, borderRadius: 12, background: 'linear-gradient(135deg,#4285f4,#7c4dff)', color: '#fff', flexShrink: 0 }}><Icon name="CalendarCheck" size={24} /></span>
          <div className="flex flex-1 flex-col" style={{ gap: 2 }}>
            <T s={{ fontSize: 18, fontWeight: 500 }}>{str(spec, 'title', 'Rate this app')}</T>
            <T s={{ fontSize: 14, color: '#444746' }}>{str(spec, 'subtitle', 'Tell others what you think')}</T>
          </div>
        </div>
        <div className="flex justify-between" style={{ padding: '0 8px' }}>
          {Array.from({ length: 5 }, (_, i) => (
            <span key={i} className="flex items-center justify-center" style={{ width: 48, height: 48, borderRadius: 24, background: i === value - 1 ? alpha(G, 0.1) : undefined }}>
              <Icon name="Star" size={34} color={i < value ? G : '#444746'} fill={i < value ? G : 'none'} strokeWidth={1.4} />
            </span>
          ))}
        </div>
        {value > 0 && (
          <div className="flex flex-col" style={{ gap: 4 }}>
            <div className="relative flex flex-col" style={{ minHeight: 88, padding: '14px 16px', borderRadius: 4, boxShadow: `inset 0 0 0 2px ${G}` }}>
              <T s={{ position: 'absolute', top: -8, left: 12, padding: '0 4px', fontSize: 12, color: G, background: '#fff' }}>Describe your experience (optional)</T>
              <span style={{ display: 'block', fontSize: 16, lineHeight: '24px' }}>
                {str(spec, 'draft', 'Widgets are great, sync is fast')}
                <span style={{ display: 'inline-block', width: 2, height: 18, marginLeft: 1, background: G, verticalAlign: '-3px' }} />
              </span>
            </div>
            <span className="flex"><T s={{ fontSize: 12, color: '#444746', flex: 1 }}>Public · linked to your Google account</T><T s={{ fontSize: 12, color: '#444746', ...TAB }}>{`${str(spec, 'draft', 'Widgets are great, sync is fast').length}/500`}</T></span>
          </div>
        )}
        <div className="flex items-center justify-end" style={{ gap: 8 }}>
          <span className="flex items-center" style={{ height: 40, padding: '0 16px' }}><T s={{ fontSize: 14, fontWeight: 500, color: G }}>Cancel</T></span>
          <span className="flex items-center" style={{ height: 40, padding: '0 24px', borderRadius: 20, background: G }}><T s={{ fontSize: 14, fontWeight: 500, color: '#fff' }}>Post</T></span>
        </div>
      </div>
    );
  }

  if (kind === 'm3-summary') {
    const G = accent;
    const tags = pipes(spec, 'tags');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '20px 24px', gap: 16, background: '#fff', color: '#1f1f1f', borderRadius: 20, boxShadow: `0 0 0 1px ${OUTV}`, fontFamily: "'Google Sans', 'Roboto', system-ui, sans-serif" })}>
        <div className="flex items-center">
          <T s={{ fontSize: 18, fontWeight: 500, flex: 1 }}>Ratings and reviews</T>
          <IB_ name="ArrowRight" size={22} color="#444746" />
        </div>
        <div className="flex" style={{ gap: 8 }}>
          {['Phone', 'Tablet', 'Watch'].map((d, i) => (
            <span key={d} className="flex items-center" style={{ height: 32, gap: 6, padding: i === 0 ? '0 12px 0 8px' : '0 12px', borderRadius: 8, background: i === 0 ? '#c4eed0' : undefined, boxShadow: i === 0 ? undefined : 'inset 0 0 0 1px #747775' }}>
              {i === 0 && <IB_ name="Check" size={16} color="#072711" />}
              <T s={{ fontSize: 14, fontWeight: 500, color: i === 0 ? '#072711' : '#444746' }}>{d}</T>
            </span>
          ))}
        </div>
        <div className="flex items-center" style={{ gap: 20 }}>
          <div className="flex flex-col" style={{ gap: 4 }}>
            <T s={{ fontSize: 56, lineHeight: '60px', ...TAB }}>{str(spec, 'average', '4.6')}</T>
            <StarRow value={num(spec, 'avgValue', 4.6)} size={14} color={G} empty="#dadce0" gap={1} />
            <T s={{ fontSize: 12, color: '#444746' }}>{str(spec, 'count', '2.14M reviews')}</T>
          </div>
          <div className="flex flex-1 flex-col" style={{ gap: 6 }}>
            {[5, 4, 3, 2, 1].map((s, i) => (
              <div key={s} className="flex items-center" style={{ gap: 10 }}>
                <T s={{ fontSize: 12, width: 8, color: '#444746' }}>{s}</T>
                <span className="flex flex-1" style={{ height: 10, borderRadius: 5, background: '#e8eaed' }}>
                  <span style={{ width: `${Math.max(dist[i] ?? 0, 3)}%`, borderRadius: 5, background: G }} />
                </span>
              </div>
            ))}
          </div>
        </div>
        {tags.length > 0 && (
          <div className="flex flex-wrap" style={{ gap: 8 }}>
            {tags.map((t) => (
              <span key={t} className="flex items-center" style={{ height: 32, padding: '0 12px', borderRadius: 8, boxShadow: 'inset 0 0 0 1px #c4c7c5' }}><T s={{ fontSize: 14, color: '#444746' }}>{t}</T></span>
            ))}
          </div>
        )}
      </div>
    );
  }

  // m3-thumbs: Helpful? on a help article
  const up = value === 1, down = value === 2;
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '0 0 16px', background: SURF, color: ON, borderRadius: 20, boxShadow: `0 0 0 1px ${OUTV}`, overflow: 'hidden' })}>
      <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 4 }}>
        <IB_ name="ArrowLeft" size={22} box={48} color={ON} />
        <T s={{ fontSize: 22, flex: 1 }}>{str(spec, 'navTitle', 'Help')}</T>
        <IB_ name="EllipsisVertical" size={22} box={48} color={ONV} />
      </div>
      <div className="flex flex-col" style={{ gap: 10, padding: '4px 24px 20px' }}>
        <T s={{ fontSize: 24, lineHeight: '32px' }}>{str(spec, 'article', 'Use Battery Saver')}</T>
        <Pg s={{ fontSize: 16, lineHeight: '24px', color: ONV, letterSpacing: '0.5px' }}>{str(spec, 'context')}</Pg>
      </div>
      <div data-m="helpful" className="flex flex-col" style={{ gap: 12, margin: '0 16px', padding: '16px 16px 16px 20px', borderRadius: 24, background: SCH }}>
        <div className="flex items-center" style={{ gap: 12 }}>
          <T s={{ fontSize: 16, fontWeight: 500, flex: 1, letterSpacing: '0.15px' }}>{title}</T>
          <span className="flex" style={{ gap: 2 }}>
            <span className="flex items-center justify-center" style={{ width: 56, height: 40, borderRadius: up ? 12 : '20px 4px 4px 20px', background: up ? P : SURF, color: up ? '#fff' : ONV, boxShadow: up ? undefined : `inset 0 0 0 1px ${OUTV}` }}>
              <Icon name="ThumbsUp" size={20} fill={up ? '#fff' : 'none'} />
            </span>
            <span className="flex items-center justify-center" style={{ width: 56, height: 40, borderRadius: down ? 12 : '4px 20px 20px 4px', background: down ? P : SURF, color: down ? '#fff' : ONV, boxShadow: down ? undefined : `inset 0 0 0 1px ${OUTV}` }}>
              <Icon name="ThumbsDown" size={20} fill={down ? '#fff' : 'none'} />
            </span>
          </span>
        </div>
        {value > 0 && (
          <span className="flex items-center" style={{ gap: 8, color: ONV }}>
            <IB_ name="CircleCheck" size={16} color={P} />
            <T s={{ fontSize: 14, color: ONV, letterSpacing: '0.25px' }}>{str(spec, 'thanks', 'Thanks for the feedback')}</T>
          </span>
        )}
      </div>
    </div>
  );
}
// #endregion RatingR

/* ------------------------------------------------------------------ */
/* Slider                                                              */
/* ------------------------------------------------------------------ */

/** M3 Expressive track: 16dp track, 4×44dp handle with a 6dp gap, stop indicator at the end. */
function M3Track({ w, values, steps = 0, color = P, inactive = SEC, h = 16, label }: { w: number; values: number[]; steps?: number; color?: string; inactive?: string; h?: number; label?: string[] }) {
  const gap = 6, hw = 4;
  const xs = values.map((v) => v * w);
  const range = xs.length === 2;
  const seg = (l: number, r: number, active: boolean, roundL: boolean, roundR: boolean, k: string) =>
    r > l ? (
      <span
        key={k}
        className="absolute"
        style={{ left: l, width: r - l, top: (44 - h) / 2, height: h, background: active ? color : inactive, borderTopLeftRadius: roundL ? h / 2 : 2, borderBottomLeftRadius: roundL ? h / 2 : 2, borderTopRightRadius: roundR ? h / 2 : 2, borderBottomRightRadius: roundR ? h / 2 : 2 }}
      />
    ) : null;
  const segs = range
    ? [seg(0, xs[0] - gap - hw / 2, false, true, false, 'a'), seg(xs[0] + gap + hw / 2, xs[1] - gap - hw / 2, true, false, false, 'b'), seg(xs[1] + gap + hw / 2, w, false, false, true, 'c')]
    : [seg(0, xs[0] - gap - hw / 2, true, true, false, 'a'), seg(xs[0] + gap + hw / 2, w, false, false, true, 'b')];
  const isActive = (x: number) => (range ? x > xs[0] && x < xs[1] : x < xs[0]);
  const stops = steps > 0 ? Array.from({ length: steps + 1 }, (_, i) => (i / steps) * w) : [w];
  return (
    <span data-m="track" className="relative block" style={{ width: w, height: 44 }}>
      {segs}
      {stops
        .filter((x) => xs.every((hx) => Math.abs(hx - x) > gap + 2))
        .map((x, i) => {
          const cx = Math.min(Math.max(x, h / 2), w - h / 2);
          return <span key={i} className="absolute" style={{ left: cx - 2, top: 20, width: 4, height: 4, borderRadius: 2, background: isActive(x) ? inactive : color }} />;
        })}
      {xs.map((x, i) => (
        <span key={i}>
          <span data-m={i === 0 ? 'handle' : undefined} className="absolute" style={{ left: x - hw / 2, top: 0, width: hw, height: 44, borderRadius: 2, background: color }} />
          {label?.[i] && (
            <span className="absolute flex items-center justify-center" style={{ left: x, top: -48, transform: 'translateX(-50%)', height: 40, minWidth: 48, padding: '0 14px', borderRadius: 20, background: '#322f35', color: '#f5eff7', fontSize: 14, fontWeight: 500, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}><span>{label[i]}</span></span>
          )}
        </span>
      ))}
    </span>
  );
}

function IosSlider({ w, value, accent = IB, track = '#e5e5ea', thumb = true, h = 4 }: { w: number; value: number; accent?: string; track?: string; thumb?: boolean; h?: number }) {
  return (
    <span data-m="track" className="relative block" style={{ width: w, height: 28 }}>
      <span className="absolute" style={{ left: 0, right: 0, top: (28 - h) / 2, height: h, borderRadius: h / 2, background: track }} />
      <span className="absolute" style={{ left: 0, width: value * w, top: (28 - h) / 2, height: h, borderRadius: h / 2, background: accent }} />
      {thumb && <span className="absolute" style={{ left: value * (w - 28), top: 0, width: 28, height: 28, borderRadius: 14, background: '#fff', boxShadow: '0 0.5px 4px rgba(0,0,0,0.12), 0 6px 13px rgba(0,0,0,0.12)' }} />}
    </span>
  );
}

// #region SliderR
/**
 * kind: range (Airbnb price + histogram) · tooltip (single, value bubble) · steps (discrete, labelled ticks)
 *       ios-player (Music volume, no thumb) · ios-cc (Control Center pills) · ios-settings (brightness + text size)
 *       m3 (expressive, value label) · m3-range · m3-discrete
 */
export function SliderR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'range');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#3b5bdb');
  const value = num(spec, 'value', 0.5);
  const lo = num(spec, 'low', 0.2), hi = num(spec, 'high', 0.7);
  const title = str(spec, 'title');
  const labels = pipes(spec, 'labels');
  const w = num(spec, 'width', kind.startsWith('ios') || kind.startsWith('m3') ? 360 : 420);

  if (kind === 'range') {
    const bars = num(spec, 'bars', 44);
    const inner = w - 48;
    const AB = '#222222';
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { borderRadius: 16, background: '#fff', boxShadow: `0 0 0 1px rgba(0,0,0,0.04), 0 8px 28px rgba(0,0,0,0.16)`, color: AB })}>
        <div className="flex items-center" style={{ height: 56, padding: '0 16px', borderBottom: '1px solid #ebebeb' }}>
          <IB_ name="X" size={16} box={32} r={16} color={AB} />
          <span className="flex flex-1 justify-center" style={{ paddingRight: 32 }}><T s={{ fontSize: 16, fontWeight: 600 }}>Filters</T></span>
        </div>
        <div className="flex flex-col" style={{ padding: 24, gap: 4 }}>
          <T s={{ fontSize: 22, fontWeight: 600, ...HEAD }}>{title || 'Price range'}</T>
          <T s={{ fontSize: 14, color: '#6a6a6a' }}>{str(spec, 'subtitle', 'Trip price, includes all fees')}</T>
          <div data-m="histogram" className="flex items-end" style={{ height: 64, gap: 2, marginTop: 24, padding: '0 16px' }}>
            {Array.from({ length: bars }, (_, i) => {
              const t = i / bars;
              const hgt = 6 + Math.round(58 * Math.max(0.05, Math.exp(-((t - 0.3) ** 2) / 0.03) * 0.9 + Math.abs(Math.sin(i * 1.7)) * 0.18 + (t > 0.85 ? 0.25 : 0)));
              return <span key={i} className="flex-1" style={{ height: Math.min(64, hgt), borderRadius: '2px 2px 0 0', background: t >= lo && t <= hi ? accent : '#dddddd' }} />;
            })}
          </div>
          <span className="relative block" style={{ height: 32, margin: '-16px 0 0' }}>
            <span className="absolute" style={{ left: 16, right: 16, top: 15, height: 2, background: '#dddddd' }} />
            <span className="absolute" style={{ left: 16 + lo * (inner - 32), width: (hi - lo) * (inner - 32), top: 15, height: 2, background: AB }} />
            {[lo, hi].map((v, i) => (
              <span key={i} data-m={i === 0 ? 'thumb' : undefined} className="absolute" style={{ left: v * (inner - 32), top: 0, width: 32, height: 32, borderRadius: 16, background: '#fff', boxShadow: i === 1 ? `0 0 0 1px #b0b0b0, 0 0 0 4px rgba(0,0,0,0.08), 0 2px 6px rgba(0,0,0,0.18)` : '0 0 0 1px #b0b0b0, 0 2px 4px rgba(0,0,0,0.18)' }} />
            ))}
          </span>
          <div className="flex items-center" style={{ gap: 16, marginTop: 20 }}>
            {['Minimum', 'Maximum'].map((l, i) => (
              <span key={l} className="flex flex-1 flex-col" style={{ gap: 2, padding: '8px 16px', borderRadius: 12, boxShadow: i === 1 ? `inset 0 0 0 2px ${AB}` : 'inset 0 0 0 1px #b0b0b0' }}>
                <T s={{ fontSize: 12, color: '#6a6a6a' }}>{l}</T>
                <T s={{ fontSize: 16, ...TAB }}>{labels[i]}</T>
              </span>
            ))}
          </div>
        </div>
        <div className="flex items-center" style={{ padding: '16px 24px', borderTop: '1px solid #ebebeb', gap: 12 }}>
          <T s={{ fontSize: 16, fontWeight: 600, textDecoration: 'underline', flex: 1 }}>Clear all</T>
          <span className="flex items-center justify-center" style={{ height: 48, padding: '0 24px', borderRadius: 8, background: AB }}><T s={{ fontSize: 16, fontWeight: 600, color: '#fff' }}>{str(spec, 'cta', 'Show 312 places')}</T></span>
        </div>
      </div>
    );
  }

  if (kind === 'tooltip') {
    const inner = w - 48;
    const ticks = pipes(spec, 'ticks');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { ...wCard({ borderRadius: 16 }, 'pop'), padding: 24, gap: 6, color: INK, ...UI })}>
        <div className="flex items-center" style={{ gap: 10 }}>
          <IB_ name="PiggyBank" size={18} box={36} r={10} color={accent} bg={alpha(accent, 0.1)} />
          <div className="flex flex-1 flex-col">
            <T s={{ fontSize: 14, fontWeight: 600, ...HEAD }}>{title}</T>
            <T s={{ fontSize: 12.5, color: SUB }}>{str(spec, 'hint')}</T>
          </div>
        </div>
        <span className="flex items-end" style={{ gap: 4, marginTop: 14 }}>
          <T s={{ fontSize: 32, lineHeight: '36px', fontWeight: 600, letterSpacing: '-0.03em', ...TAB }}>{str(spec, 'valueLabel')}</T>
          <T s={{ fontSize: 14, color: SUB, paddingBottom: 4 }}>/ month</T>
        </span>
        <span className="relative block" style={{ height: 24, marginTop: 44 }}>
          <span className="absolute" style={{ left: 0, right: 0, top: 9, height: 6, borderRadius: 3, background: '#eaecf0' }} />
          <span className="absolute" style={{ left: 0, width: value * inner, top: 9, height: 6, borderRadius: 3, background: accent }} />
          <span className="absolute" style={{ left: value * inner - 11, top: 1, width: 22, height: 22, borderRadius: 11, background: '#fff', boxShadow: `0 0 0 1px ${HAIR2}, 0 0 0 5px ${alpha(accent, 0.16)}, 0 2px 4px rgba(16,24,40,0.16)` }} />
          <span data-m="tooltip" className="absolute flex flex-col items-center" style={{ left: value * inner, top: -40, transform: 'translateX(-50%)' }}>
            <span className="flex items-center" style={{ height: 26, padding: '0 8px', borderRadius: 6, background: INK, boxShadow: '0 4px 8px rgba(16,24,40,0.16)' }}><T s={{ color: '#fff', fontSize: 12, fontWeight: 600, ...TAB }}>{str(spec, 'tip', '25%')}</T></span>
            <span style={{ width: 8, height: 8, marginTop: -4, background: INK, transform: 'rotate(45deg)' }} />
          </span>
        </span>
        <div className="flex" style={{ marginTop: 6 }}>
          {(ticks.length ? ticks : labels).map((l, i, a) => (
            <span key={l} className="flex flex-1" style={{ justifyContent: i === 0 ? 'flex-start' : i === a.length - 1 ? 'flex-end' : 'center' }}><T s={{ fontSize: 12, color: SUB, ...TAB }}>{l}</T></span>
          ))}
        </div>
        {str(spec, 'suggestion') && (
          <div className="flex items-center" style={{ gap: 8, marginTop: 16, padding: '10px 12px', borderRadius: 10, background: alpha('#7a5af8', 0.06), boxShadow: `inset 0 0 0 1px ${alpha('#7a5af8', 0.18)}` }}>
            <Spark c="#7a5af8" size={14} />
            <T s={{ fontSize: 12.5, color: INK2, flex: 1 }}>{str(spec, 'suggestion')}</T>
            <T s={{ fontSize: 12.5, fontWeight: 600, color: '#6941c6' }}>Apply</T>
          </div>
        )}
        <div className="flex items-center" style={{ gap: 6, marginTop: 14, paddingTop: 14, borderTop: `1px solid ${HAIR}` }}>
          <T s={{ fontSize: 13, color: SUB, flex: 1 }}>{str(spec, 'projectionLabel', 'Projected by Oct 2027')}</T>
          <T s={{ fontSize: 13, fontWeight: 600, ...TAB }}>{str(spec, 'projection', '$15,000')}</T>
        </div>
      </div>
    );
  }

  if (kind === 'steps') {
    const n = labels.length;
    const idx = num(spec, 'step', 2);
    const inner = w - 48;
    const prices = pipes(spec, 'prices');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { ...wCard({ borderRadius: 16 }), padding: 24, gap: 16, color: INK, ...UI })}>
        <div className="flex items-start" style={{ gap: 12 }}>
          <div className="flex flex-1 flex-col" style={{ gap: 2 }}>
            <T s={{ fontSize: 13, fontWeight: 500, color: SUB }}>{title}</T>
            <T s={{ fontSize: 20, fontWeight: 600, ...HEAD, ...TAB }}>{str(spec, 'valueLabel')}</T>
          </div>
          <div className="flex flex-col items-end" style={{ gap: 2 }}>
            <T s={{ fontSize: 13, fontWeight: 500, color: SUB }}>{str(spec, 'plan', 'Business')}</T>
            <span className="flex items-end" style={{ gap: 2 }}>
              <T s={{ fontSize: 20, fontWeight: 600, color: accent, ...TAB, ...HEAD }}>{prices[idx] ?? '$480'}</T>
              <T s={{ fontSize: 13, color: SUB, paddingBottom: 2 }}>/mo</T>
            </span>
          </div>
        </div>
        <span className="relative block" style={{ height: 24, marginTop: 4 }}>
          <span className="absolute" style={{ left: 0, right: 0, top: 10, height: 4, borderRadius: 2, background: '#eaecf0' }} />
          <span className="absolute" style={{ left: 0, width: (idx / (n - 1)) * inner, top: 10, height: 4, borderRadius: 2, background: accent }} />
          {labels.map((_, i) => (
            <span key={i} className="absolute" style={{ left: (i / (n - 1)) * inner - 4, top: 8, width: 8, height: 8, borderRadius: 4, background: i <= idx ? accent : '#d0d5dd', boxShadow: '0 0 0 2px #fff' }} />
          ))}
          <span data-m="thumb" className="absolute" style={{ left: (idx / (n - 1)) * inner - 11, top: 1, width: 22, height: 22, borderRadius: 11, background: '#fff', boxShadow: `0 0 0 1px ${HAIR2}, 0 0 0 5px ${alpha(accent, 0.16)}, 0 2px 4px rgba(16,24,40,0.16)` }} />
        </span>
        <div className="flex">
          {labels.map((l, i) => (
            <span key={l} className="flex flex-1" style={{ justifyContent: i === 0 ? 'flex-start' : i === n - 1 ? 'flex-end' : 'center' }}>
              <T s={{ fontSize: 12, fontWeight: i === idx ? 600 : 450, color: i === idx ? INK : SUB, ...TAB }}>{l}</T>
            </span>
          ))}
        </div>
        {str(spec, 'caption') && (
          <div className="flex items-center" style={{ gap: 8, paddingTop: 14, borderTop: `1px solid ${HAIR}` }}>
            <IB_ name="CircleCheck" size={14} color="#079455" />
            <T s={{ fontSize: 13, color: INK2, flex: 1 }}>{str(spec, 'caption')}</T>
            <WBtn h={30} kind="primary" accent={accent}>Continue</WBtn>
          </div>
        )}
      </div>
    );
  }

  if (kind === 'ios-player') {
    const prog = num(spec, 'progress', 0.4);
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '24px 28px 28px', gap: 20, borderRadius: 28, background: str(spec, 'bg', 'linear-gradient(170deg,#5b2a86 0%,#8b2f5c 55%,#b8453a 100%)'), color: '#fff', letterSpacing: '-0.43px' })}>
        <span className="flex items-end justify-center" style={{ height: 240, borderRadius: 14, padding: 16, background: 'radial-gradient(90% 70% at 30% 20%, #ff9a8b 0%, #c2185b 45%, #3b0a45 100%)', boxShadow: '0 20px 40px rgba(0,0,0,0.35)' }}>
          <T s={{ fontSize: 13, fontWeight: 800, letterSpacing: '0.2em', color: 'rgba(255,255,255,0.85)' }}>{title.toUpperCase()}</T>
        </span>
        <div className="flex items-center" style={{ gap: 12 }}>
          <div className="flex flex-1 flex-col" style={{ gap: 1 }}>
            <T s={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.45px' }}>{title}</T>
            <T s={{ fontSize: 17, color: 'rgba(255,255,255,0.6)' }}>{str(spec, 'artist')}</T>
          </div>
          <IB_ name="Star" size={18} box={30} r={15} color="#fff" bg="rgba(255,255,255,0.14)" />
          <IB_ name="Ellipsis" size={18} box={30} r={15} color="#fff" bg="rgba(255,255,255,0.14)" />
        </div>
        <div className="flex flex-col" style={{ gap: 7 }}>
          <span className="flex" style={{ height: 7, borderRadius: 4, background: 'rgba(255,255,255,0.2)' }}>
            <span style={{ width: `${prog * 100}%`, borderRadius: 4, background: 'rgba(255,255,255,0.78)' }} />
          </span>
          <div className="flex items-center">
            <T s={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.5)', flex: 1, ...TAB }}>{labels[0]}</T>
            <span className="flex items-center" style={{ height: 18, padding: '0 6px', borderRadius: 4, background: 'rgba(255,255,255,0.14)' }}><T s={{ fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.7)', letterSpacing: '0.04em' }}>LOSSLESS</T></span>
            <span className="flex flex-1 justify-end"><T s={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.5)', ...TAB }}>{labels[1]}</T></span>
          </div>
        </div>
        <div className="flex items-center justify-around">
          <Icon name="SkipBack" size={30} fill="#fff" />
          <Icon name="Pause" size={42} fill="#fff" />
          <Icon name="SkipForward" size={30} fill="#fff" />
        </div>
        <div data-m="volume" className="flex items-center" style={{ gap: 12, color: 'rgba(255,255,255,0.6)' }}>
          <IB_ name="Volume1" size={16} />
          <span className="flex flex-1" style={{ height: 7, borderRadius: 4, background: 'rgba(255,255,255,0.2)' }}>
            <span style={{ width: `${value * 100}%`, borderRadius: 4, background: '#fff' }} />
          </span>
          <IB_ name="Volume2" size={18} />
        </div>
      </div>
    );
  }

  if (kind === 'ios-cc') {
    const vals = [num(spec, 'brightness', 0.7), num(spec, 'volume', 0.45)];
    const ics = ['Sun', 'Volume2'];
    const glass: CSSProperties = { background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(30px) saturate(1.6)', boxShadow: 'inset 0 0.5px 0 rgba(255,255,255,0.35), inset 0 0 0 0.5px rgba(255,255,255,0.12)' };
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 22, gap: 14, borderRadius: 32, background: 'radial-gradient(120% 80% at 20% 0%, #4b5d86 0%, #252c3d 50%, #12141b 100%)', color: '#fff', letterSpacing: '-0.23px' })}>
        <div className="flex" style={{ gap: 14 }}>
          <div className="flex flex-col" style={{ width: 150, height: 150, padding: 14, gap: 8, borderRadius: 30, flexShrink: 0, ...glass }}>
            <span style={{ width: 40, height: 40, borderRadius: 8, background: 'radial-gradient(90% 70% at 30% 20%, #ff9a8b 0%, #c2185b 45%, #3b0a45 100%)' }} />
            <T s={{ fontSize: 15, fontWeight: 600 }}>{str(spec, 'track', 'Midnight Drive')}</T>
            <T s={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: -6 }}>{str(spec, 'artist', 'The Night Owls')}</T>
            <span className="flex flex-1 items-end justify-between" style={{ padding: '0 6px' }}>
              <Icon name="SkipBack" size={18} fill="#fff" />
              <Icon name="Play" size={22} fill="#fff" />
              <Icon name="SkipForward" size={18} fill="#fff" />
            </span>
          </div>
          {vals.map((v, i) => (
            <span key={i} data-m={i === 0 ? 'slider' : undefined} className="flex flex-col justify-end overflow-hidden" style={{ width: 68, height: 150, borderRadius: 30, flexShrink: 0, ...glass }}>
              <span className="flex items-end justify-center" style={{ height: `${v * 100}%`, paddingBottom: 14, background: '#fff', color: '#8e8e93' }}>
                <Icon name={ics[i]} size={24} fill={i === 1 ? '#8e8e93' : 'none'} strokeWidth={2.2} />
              </span>
            </span>
          ))}
        </div>
        <div className="flex" style={{ gap: 14 }}>
          <span className="flex items-center" style={{ width: 150, height: 68, padding: '0 14px', gap: 10, borderRadius: 34, flexShrink: 0, ...glass }}>
            <span className="flex items-center justify-center" style={{ width: 40, height: 40, borderRadius: 20, background: '#5e5ce6' }}><Icon name="Moon" size={20} fill="#fff" /></span>
            <span className="flex flex-col"><T s={{ fontSize: 15, fontWeight: 600 }}>Focus</T><T s={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>Sleep</T></span>
          </span>
          {['Flashlight', 'Timer'].map((ic, i) => (
            <span key={ic} className="flex items-center justify-center" style={{ width: 68, height: 68, borderRadius: 34, flexShrink: 0, ...(i === 0 ? { background: '#fff', color: '#000' } : glass) }}>
              <Icon name={ic} size={24} />
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'ios-settings') {
    const ticks = num(spec, 'ticks', 7);
    const step = num(spec, 'step', 3);
    const tw = w - 32 - 32 - 64;
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '0 16px 24px', gap: 24, background: IBG, letterSpacing: '-0.43px' })}>
        <div className="flex items-center" style={{ height: 52, gap: 8 }}>
          <IB_ name="ChevronLeft" size={20} sw={2.4} box={36} r={18} color="#000" bg="rgba(255,255,255,0.8)" s={{ boxShadow: '0 0 0 0.5px rgba(0,0,0,0.06), 0 2px 6px rgba(0,0,0,0.06)' }} />
          <span className="flex flex-1 justify-center" style={{ paddingRight: 44 }}><T s={{ fontSize: 17, fontWeight: 600 }}>Display &amp; Brightness</T></span>
        </div>
        <IosGroup header="Brightness">
          <IosRow m="row">
            <IB_ name="SunDim" size={18} color="#8e8e93" />
            <IosSlider w={tw} value={value} accent={accent} />
            <IB_ name="Sun" size={24} color="#8e8e93" />
          </IosRow>
          <IosRow last>
            <div className="flex flex-1 flex-col" style={{ padding: '7px 0' }}>
              <T>True Tone</T>
              <T s={{ fontSize: 13, color: ISUB, letterSpacing: '-0.08px' }}>Adapts to ambient light</T>
            </div>
            <IosToggle on />
          </IosRow>
        </IosGroup>
        <IosGroup header="Text Size" footer={str(spec, 'footer', 'Apps that support Dynamic Type will adjust to your preferred reading size.')}>
          <IosRow>
            <T s={{ fontSize: 13 }}>A</T>
            <span className="relative block" style={{ width: tw, height: 28 }}>
              <span className="absolute" style={{ left: 0, right: 0, top: 12, height: 4, borderRadius: 2, background: '#e5e5ea' }} />
              {Array.from({ length: ticks }, (_, i) => (
                <span key={i} className="absolute" style={{ left: 14 + (i / (ticks - 1)) * (tw - 28) - 1, top: 7, width: 2, height: 14, borderRadius: 1, background: '#c7c7cc' }} />
              ))}
              <span className="absolute" style={{ left: (step / (ticks - 1)) * (tw - 28), top: 0, width: 28, height: 28, borderRadius: 14, background: '#fff', boxShadow: '0 0.5px 4px rgba(0,0,0,0.12), 0 6px 13px rgba(0,0,0,0.12)' }} />
            </span>
            <T s={{ fontSize: 24 }}>A</T>
          </IosRow>
          <IosRow last>
            <Pg s={{ fontSize: 17, lineHeight: '22px', padding: '10px 0', color: '#3c3c43' }}>{str(spec, 'preview', 'Preview: Lunch with Ana moved to 1:30 PM at Taberna.')}</Pg>
          </IosRow>
        </IosGroup>
      </div>
    );
  }

  // Material 3 expressive
  const inner = w - 48;
  const range = kind === 'm3-range';
  const discrete = kind === 'm3-discrete';
  const steps = num(spec, 'steps', discrete ? 5 : 0);
  const showLabel = bool(spec, 'showLabel', true);
  const chips = pipes(spec, 'chips');
  const extra = str(spec, 'extra');
  const sheet = range;
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { background: sheet ? SCL : SURF, color: ON, borderRadius: sheet ? '28px 28px 0 0' : 20, boxShadow: sheet ? '0 -2px 12px rgba(0,0,0,0.12)' : `0 0 0 1px ${OUTV}` })}>
      {sheet ? (
        <>
          <span style={{ width: 32, height: 4, borderRadius: 2, background: OUT, alignSelf: 'center', margin: '16px 0 8px' }} />
          <div className="flex items-center" style={{ height: 48, padding: '0 12px 0 24px' }}>
            <T s={{ fontSize: 22, flex: 1 }}>{str(spec, 'sheetTitle', 'Filters')}</T>
            <T s={{ fontSize: 14, fontWeight: 500, color: accent, padding: '0 12px' }}>Reset</T>
          </div>
        </>
      ) : (
        <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 4 }}>
          <IB_ name="ArrowLeft" size={22} box={48} color={ON} />
          <T s={{ fontSize: 22 }}>{str(spec, 'navTitle', 'Display')}</T>
        </div>
      )}
      <div className="flex flex-col" style={{ padding: '8px 24px 16px', gap: 4 }}>
        <div className="flex items-center" style={{ gap: 12 }}>
          {str(spec, 'icon') && <IB_ name={str(spec, 'icon')} size={22} color={ONV} />}
          <T s={{ fontSize: 16, flex: 1, letterSpacing: '0.15px' }}>{title}</T>
          <T s={{ fontSize: 14, fontWeight: 500, color: accent, ...TAB }}>{str(spec, 'valueText')}</T>
        </div>
        <div style={{ paddingTop: showLabel ? 52 : 12 }}>
          <M3Track w={inner} values={range ? [lo, hi] : [value]} steps={steps} color={accent} inactive={str(spec, 'inactive', SEC)} h={num(spec, 'trackHeight', 16)} label={showLabel ? labels : undefined} />
        </div>
        {(str(spec, 'min') || str(spec, 'max')) && (
          <div className="flex">
            <T s={{ fontSize: 12, fontWeight: 500, color: ONV, flex: 1 }}>{str(spec, 'min')}</T>
            <T s={{ fontSize: 12, fontWeight: 500, color: ONV }}>{str(spec, 'max')}</T>
          </div>
        )}
      </div>
      {chips.length > 0 && (
        <div className="flex flex-col" style={{ gap: 10, padding: '4px 24px 16px' }}>
          <T s={{ fontSize: 14, fontWeight: 500, color: ONV, letterSpacing: '0.1px' }}>{str(spec, 'chipsTitle', 'Property type')}</T>
          <div className="flex flex-wrap" style={{ gap: 8 }}>
            {chips.map((c, i) => (
              <span key={c} className="flex items-center" style={{ height: 32, gap: 8, padding: i < 1 ? '0 16px 0 8px' : '0 16px', borderRadius: 8, background: i < 1 ? SEC : undefined, boxShadow: i < 1 ? undefined : `inset 0 0 0 1px ${OUT}` }}>
                {i < 1 && <IB_ name="Check" size={18} color="#1d192b" />}
                <T s={{ fontSize: 14, fontWeight: 500, color: i < 1 ? '#1d192b' : ONV, letterSpacing: '0.1px' }}>{c}</T>
              </span>
            ))}
          </div>
        </div>
      )}
      {extra && (
        <div className="flex items-center" style={{ gap: 16, padding: '8px 24px 20px', borderTop: `1px solid ${SCHH}` }}>
          <div className="flex flex-1 flex-col" style={{ gap: 2, paddingTop: 12 }}>
            <T s={{ fontSize: 16, letterSpacing: '0.5px' }}>{extra}</T>
            <T s={{ fontSize: 14, color: ONV, letterSpacing: '0.25px' }}>{str(spec, 'extraSub')}</T>
          </div>
          <span className="flex items-center justify-end" style={{ width: 52, height: 32, borderRadius: 16, background: accent, padding: 4, flexShrink: 0, marginTop: 12 }}>
            <span className="flex items-center justify-center" style={{ width: 24, height: 24, borderRadius: 12, background: '#fff', color: accent }}><Icon name="Check" size={14} strokeWidth={3} /></span>
          </span>
        </div>
      )}
      {str(spec, 'cta') && (
        <div className="flex" style={{ padding: '8px 24px 24px' }}>
          <span className="flex flex-1 items-center justify-center" style={{ height: 56, borderRadius: 28, background: accent }}><T s={{ fontSize: 16, fontWeight: 500, color: '#fff', letterSpacing: '0.15px' }}>{str(spec, 'cta')}</T></span>
        </div>
      )}
    </div>
  );
}
// #endregion SliderR

/* ------------------------------------------------------------------ */
/* Stepper (numeric)                                                   */
/* ------------------------------------------------------------------ */

// #region StepperR
/**
 * kind: cart (bordered group) · guests (Airbnb circle buttons) · field (seats input with helper)
 *       ios-print (UIStepper rows) · ios-servings (recipe scaling) · ios-capsule (food cart, trash at 1)
 *       m3-passengers (Flights dialog, outlined icon buttons) · m3-tonal (cart capsule) · m3-add (grocery ADD → stepper)
 */
export function StepperR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'cart');
  const titles = pipes(spec, 'titles');
  const descs = pipes(spec, 'descs');
  const meta = pipes(spec, 'meta');
  const values = nums(spec, 'values');
  const icons = list(spec, 'icons');
  const tints = list(spec, 'tints');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#3b5bdb');
  const title = str(spec, 'title');
  const w = num(spec, 'width', kind.startsWith('ios') || kind.startsWith('m3') ? 360 : 420);

  if (kind === 'cart') {
    const prog = num(spec, 'shipProgress', 0.87);
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { ...wCard({ borderRadius: 14 }, 'pop'), color: INK, ...UI })}>
        <div className="flex items-center" style={{ height: 56, padding: '0 20px', gap: 8, borderBottom: `1px solid ${HAIR}` }}>
          <T s={{ fontSize: 15, fontWeight: 600, ...HEAD }}>Your cart</T>
          <span className="flex items-center" style={{ height: 20, padding: '0 7px', borderRadius: 10, background: '#f2f4f7' }}><T s={{ fontSize: 12, fontWeight: 500, color: INK2, ...TAB }}>{`${values.reduce((a, b) => a + b, 0)} items`}</T></span>
          <span className="flex-1" />
          <IB_ name="X" size={15} box={28} r={7} color={SUB} />
        </div>
        <div className="flex flex-col" style={{ gap: 8, padding: '14px 20px 4px' }}>
          <span className="flex items-center" style={{ gap: 6 }}>
            <IB_ name="Truck" size={14} color="#079455" />
            <T s={{ fontSize: 12.5, color: INK2 }}>{str(spec, 'shipNote', 'You’re $39 away from free shipping')}</T>
          </span>
          <span className="flex" style={{ height: 4, borderRadius: 2, background: '#eaecf0' }}><span style={{ width: `${prog * 100}%`, borderRadius: 2, background: '#17b26a' }} /></span>
        </div>
        <div className="flex flex-col" style={{ padding: '0 20px' }}>
          {titles.map((t, i) => {
            const v = values[i] ?? 1;
            return (
              <div key={t} className="flex items-center" style={{ gap: 14, padding: '16px 0', borderBottom: `1px solid ${HAIR}` }}>
                <IB_ name={icons[i] ?? 'Package'} size={24} box={64} r={10} color={tints[i] ?? accent} bg={alpha(tints[i] ?? accent, 0.08)} s={{ boxShadow: `inset 0 0 0 1px ${HAIR}` }} />
                <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
                  <T s={{ fontSize: 14, fontWeight: 500 }}>{t}</T>
                  <T s={{ fontSize: 13, color: SUB }}>{descs[i]}</T>
                  <div className="flex items-center" style={{ gap: 10, marginTop: 8 }}>
                    <span data-m={i === 0 ? 'stepper' : undefined} role="group" className="flex items-center" style={{ height: 30, borderRadius: 8, background: '#fff', boxShadow: `0 0 0 1px ${HAIR2}, 0 1px 2px rgba(16,24,40,0.05)` }}>
                      <IB_ name={v <= 1 ? 'Trash2' : 'Minus'} size={13} box={30} color={v <= 1 ? SUB : INK2} />
                      <span className="flex items-center justify-center" style={{ width: 30, height: 30, borderLeft: `1px solid ${HAIR}`, borderRight: `1px solid ${HAIR}` }}><T s={{ fontSize: 13, fontWeight: 600, ...TAB }}>{v}</T></span>
                      <IB_ name="Plus" size={13} box={30} color={INK2} />
                    </span>
                    {v > 1 && <T s={{ fontSize: 12, color: SUB, ...TAB }}>{`${meta[i]} each`}</T>}
                  </div>
                </div>
                <T s={{ fontSize: 14, fontWeight: 600, ...TAB, alignSelf: 'flex-start' }}>{str(spec, 'lineTotals') ? pipes(spec, 'lineTotals')[i] : meta[i]}</T>
              </div>
            );
          })}
        </div>
        <div className="flex flex-col" style={{ gap: 12, padding: '14px 20px 18px' }}>
          <div className="flex items-center">
            <T s={{ fontSize: 13, color: SUB, flex: 1 }}>Subtotal · taxes at checkout</T>
            <T s={{ fontSize: 16, fontWeight: 600, ...TAB, ...HEAD }}>{str(spec, 'subtotal')}</T>
          </div>
          <WBtn h={40} kind="primary" accent={INK} icon="Lock" s={{ fontSize: 14 }}>Checkout</WBtn>
        </div>
      </div>
    );
  }

  if (kind === 'guests') {
    const max = nums(spec, 'max');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '20px 24px 16px', borderRadius: 24, background: '#fff', boxShadow: `0 0 0 1px rgba(0,0,0,0.04), 0 6px 20px rgba(0,0,0,0.2)`, color: '#222' })}>
        {titles.map((t, i) => {
          const v = values[i] ?? 0;
          const minOff = v <= (i === 0 ? 1 : 0);
          const maxOff = max[i] !== undefined && v >= max[i];
          const circle = (ic: string, off: boolean) => (
            <IB_ name={ic} size={14} sw={2.4} box={32} r={16} color={off ? '#ebebeb' : '#6a6a6a'} s={{ boxShadow: `inset 0 0 0 1px ${off ? '#ebebeb' : '#b0b0b0'}` }} />
          );
          const link = i === titles.length - 1 && bool(spec, 'linkLast');
          return (
            <div key={t} data-m={i === 0 ? 'row' : undefined} className="flex items-center" style={{ padding: '16px 0', gap: 12, borderBottom: i < titles.length - 1 ? '1px solid #ebebeb' : undefined }}>
              <div className="flex flex-1 flex-col" style={{ gap: 2 }}>
                <T s={{ fontSize: 16, fontWeight: 600 }}>{t}</T>
                <T s={{ fontSize: 14, color: '#6a6a6a', textDecoration: link ? 'underline' : undefined, fontWeight: link ? 600 : 400 }}>{descs[i]}</T>
              </div>
              <span data-m={i === 0 ? 'stepper' : undefined} className="flex items-center">
                {circle('Minus', minOff)}
                <span className="flex justify-center" style={{ width: 40 }}><T s={{ fontSize: 16, ...TAB }}>{v}</T></span>
                {circle('Plus', maxOff)}
              </span>
            </div>
          );
        })}
        <Pg s={{ fontSize: 12, lineHeight: '16px', color: '#6a6a6a', padding: '4px 0 12px' }}>{str(spec, 'footnote', 'This place has a maximum of 6 guests, not including infants.')}</Pg>
        <div className="flex justify-end"><T s={{ fontSize: 16, fontWeight: 600, textDecoration: 'underline', padding: '8px 0' }}>Close</T></div>
      </div>
    );
  }

  if (kind === 'field') {
    const v = num(spec, 'value', 8);
    const used = num(spec, 'used', 6);
    const av = ['#f6d365,#fda085', '#a1c4fd,#c2e9fb', '#d4fc79,#96e6a1', '#fbc2eb,#a6c1ee', '#ffecd2,#fcb69f'];
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { ...wCard({ borderRadius: 12 }), color: INK, ...UI })}>
        <div className="flex flex-col" style={{ gap: 2, padding: '16px 20px 0' }}>
          <T s={{ fontSize: 15, fontWeight: 600, ...HEAD }}>{str(spec, 'card', 'Team plan')}</T>
          <span className="flex items-center" style={{ gap: 8, paddingTop: 6 }}>
            <span className="flex">
              {av.slice(0, 4).map((g, i) => <span key={g} style={{ width: 22, height: 22, borderRadius: 11, marginLeft: i ? -6 : 0, background: `linear-gradient(135deg,${g})`, boxShadow: '0 0 0 2px #fff' }} />)}
            </span>
            <T s={{ fontSize: 12.5, color: SUB, ...TAB }}>{`${used} of ${v} seats in use`}</T>
          </span>
        </div>
        <div className="flex flex-col" style={{ gap: 6, padding: '16px 20px' }}>
          <T s={{ fontSize: 13, fontWeight: 500, color: INK2 }}>{title || 'Seats'}</T>
          <div data-m="stepper" role="spinbutton" className="flex items-center" style={{ height: 40, borderRadius: 8, boxShadow: `${focusRing(accent)}, inset 0 1px 2px rgba(16,24,40,0.04)`, background: '#fff' }}>
            <IB_ name="Minus" size={15} box={40} color={INK2} s={{ borderRight: `1px solid ${HAIR}` }} />
            <span className="flex flex-1 items-center justify-center" style={{ gap: 6 }}>
              {icons[0] && <IB_ name={icons[0]} size={15} color={SUB} />}
              <T s={{ fontSize: 15, fontWeight: 600, ...TAB }}>{v}</T>
              <T s={{ fontSize: 14, color: SUB }}>{str(spec, 'unit')}</T>
            </span>
            <IB_ name="Plus" size={15} box={40} color={INK2} s={{ borderLeft: `1px solid ${HAIR}` }} />
          </div>
          <div className="flex items-center">
            <T s={{ fontSize: 12.5, color: SUB, flex: 1 }}>{str(spec, 'helper')}</T>
            <T s={{ fontSize: 12.5, fontWeight: 600, ...TAB }}>{str(spec, 'total')}</T>
          </div>
        </div>
        <div className="flex items-center" style={{ gap: 8, padding: '12px 20px', borderTop: `1px solid ${HAIR}`, background: SURF_W, borderRadius: '0 0 12px 12px' }}>
          <T s={{ fontSize: 12.5, color: SUB, flex: 1 }}>{str(spec, 'prorate', '+$24 prorated today')}</T>
          <WBtn h={30}>Cancel</WBtn>
          <WBtn h={30} kind="primary" accent={accent}>Update seats</WBtn>
        </div>
      </div>
    );
  }

  const iosUIStepper = (minusOff: boolean) => (
    <span data-m="stepper" className="flex shrink-0 items-center" style={{ width: 94, height: 32, borderRadius: 8, background: IFILL }}>
      <span className="flex flex-1 items-center justify-center" style={{ color: minusOff ? 'rgba(60,60,67,0.3)' : '#000' }}><Icon name="Minus" size={18} strokeWidth={2.4} /></span>
      <span style={{ width: 1, height: 18, background: 'rgba(60,60,67,0.29)' }} />
      <span className="flex flex-1 items-center justify-center"><Icon name="Plus" size={18} strokeWidth={2.4} /></span>
    </span>
  );

  if (kind === 'ios-print') {
    const c = values[0] ?? 2;
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '0 16px 20px', gap: 16, background: IBG, letterSpacing: '-0.43px' })}>
        <div className="flex items-center" style={{ height: 56, gap: 8 }}>
          <IB_ name="X" size={17} sw={2.4} box={36} r={18} color="#000" bg="rgba(255,255,255,0.85)" s={{ boxShadow: '0 0 0 0.5px rgba(0,0,0,0.06), 0 2px 6px rgba(0,0,0,0.06)' }} />
          <span className="flex flex-1 justify-center"><T s={{ fontSize: 17, fontWeight: 600 }}>Print Options</T></span>
          <span className="flex items-center justify-center" style={{ height: 36, padding: '0 14px', borderRadius: 18, background: IB, boxShadow: '0 2px 8px rgba(0,122,255,0.3)' }}><T s={{ fontSize: 17, fontWeight: 600, color: '#fff' }}>Print</T></span>
        </div>
        <div className="flex justify-center" style={{ gap: 12 }}>
          {[0, 1, 2].map((p) => (
            <div key={p} className="flex flex-col items-center" style={{ gap: 6 }}>
              <span className="flex flex-col" style={{ width: 84, height: 108, padding: 10, gap: 5, background: '#fff', borderRadius: 3, boxShadow: p === 0 ? `0 0 0 2.5px ${IB}, 0 4px 10px rgba(0,0,0,0.12)` : '0 0 0 0.5px rgba(0,0,0,0.1), 0 4px 10px rgba(0,0,0,0.08)' }}>
                <span style={{ width: '70%', height: 5, borderRadius: 2, background: '#3c3c43' }} />
                {[90, 100, 80, 95, 60].map((x, i) => <span key={i} style={{ width: `${x}%`, height: 3, borderRadius: 2, background: '#d1d1d6' }} />)}
                <span style={{ height: 26, borderRadius: 2, background: p === 1 ? '#c7c7cc' : '#e5e5ea', marginTop: 2 }} />
              </span>
              <T s={{ fontSize: 12, color: ISUB, letterSpacing: 0 }}>{`Page ${p + 1}`}</T>
            </div>
          ))}
        </div>
        <IosGroup>
          <IosRow>
            <T s={{ flex: 1 }}>Printer</T>
            <T s={{ color: ISUB }}>{str(spec, 'printer', 'HP LaserJet M209')}</T>
            <IB_ name="ChevronRight" size={15} color="rgba(60,60,67,0.3)" sw={2.8} />
          </IosRow>
          <IosRow m="row">
            <T s={{ flex: 1, ...TAB }}>{c === 1 ? '1 Copy' : `${c} Copies`}</T>
            {iosUIStepper(c <= 1)}
          </IosRow>
          <IosRow>
            <T s={{ flex: 1 }}>Range</T>
            <T s={{ color: ISUB }}>{str(spec, 'range', 'All Pages')}</T>
            <IB_ name="ChevronRight" size={15} color="rgba(60,60,67,0.3)" sw={2.8} />
          </IosRow>
          <IosRow last>
            <T s={{ flex: 1 }}>Black &amp; White</T>
            <IosToggle on={bool(spec, 'bw')} />
          </IosRow>
        </IosGroup>
      </div>
    );
  }

  if (kind === 'ios-servings') {
    const qty = pipes(spec, 'qty');
    const v = num(spec, 'value', 4);
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 20, gap: 16, background: '#fff', borderRadius: 20, boxShadow: `0 0 0 0.5px ${ISEP}`, letterSpacing: '-0.43px' })}>
        <div className="flex flex-col" style={{ gap: 2 }}>
          <T s={{ fontSize: 13, fontWeight: 600, color: accent, textTransform: 'uppercase', letterSpacing: '0.02em' }}>{str(spec, 'kicker', 'Ingredients')}</T>
          <T s={{ fontSize: 28, fontWeight: 700, letterSpacing: '0.36px' }}>{title}</T>
          <span className="flex items-center" style={{ gap: 6, paddingTop: 2 }}>
            <IB_ name="Clock" size={13} color="#8e8e93" />
            <T s={{ fontSize: 15, color: '#8e8e93', letterSpacing: '-0.23px' }}>{str(spec, 'meta', '35 min · Easy')}</T>
          </span>
        </div>
        <div className="flex items-center" style={{ padding: '10px 10px 10px 16px', gap: 12, borderRadius: 14, background: alpha(accent, 0.08) }}>
          <span className="flex flex-1 items-center" style={{ gap: 6 }}>
            <IB_ name="Users" size={17} color={accent} />
            <T s={{ fontSize: 17, fontWeight: 600, ...TAB }}>{v}</T>
            <T s={{ fontSize: 17 }}>servings</T>
          </span>
          {iosUIStepper(v <= 1)}
        </div>
        <div className="flex flex-col">
          {titles.map((t, i) => (
            <div key={t} className="flex items-center" style={{ gap: 12, padding: '11px 0', borderBottom: i < titles.length - 1 ? `0.5px solid ${ISEP}` : undefined }}>
              <T s={{ width: 72, fontSize: 17, fontWeight: 600, color: accent, ...TAB }}>{qty[i]}</T>
              <T s={{ fontSize: 17 }}>{t}</T>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'ios-capsule') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '4px 16px 16px', background: '#fff', borderRadius: 20, boxShadow: `0 0 0 0.5px ${ISEP}`, letterSpacing: '-0.43px' })}>
        <div className="flex items-center" style={{ height: 52 }}>
          <T s={{ fontSize: 22, fontWeight: 700, flex: 1, letterSpacing: '-0.26px' }}>{str(spec, 'title', 'Your order')}</T>
          <T s={{ fontSize: 15, color: '#8e8e93', letterSpacing: '-0.23px' }}>{str(spec, 'restaurant', 'Umami Kitchen')}</T>
        </div>
        {titles.map((t, i) => {
          const v = values[i] ?? 1;
          return (
            <div key={t} className="flex items-center" style={{ gap: 12, padding: '12px 0', borderBottom: `0.5px solid ${ISEP}` }}>
              <IB_ name={icons[i] ?? 'Utensils'} size={24} box={56} r={14} color={tints[i] ?? '#ff9500'} bg={alpha(tints[i] ?? '#ff9500', 0.13)} />
              <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
                <T s={{ fontSize: 17, fontWeight: 600 }}>{t}</T>
                <T s={{ fontSize: 15, color: '#8e8e93', letterSpacing: '-0.23px', ...TAB }}>{meta[i]}</T>
              </div>
              <span data-m={i === 0 ? 'stepper' : undefined} className="flex items-center" style={{ height: 36, borderRadius: 18, background: IFILL, padding: '0 3px' }}>
                <IB_ name={v <= 1 ? 'Trash2' : 'Minus'} size={v <= 1 ? 15 : 17} sw={2.3} box={32} r={16} color={v <= 1 ? '#ff3b30' : '#000'} />
                <span className="flex justify-center" style={{ width: 22 }}><T s={{ fontSize: 17, fontWeight: 600, ...TAB }}>{v}</T></span>
                <IB_ name="Plus" size={17} sw={2.4} box={32} r={16} color="#000" />
              </span>
            </div>
          );
        })}
        <div className="flex items-center" style={{ gap: 8, padding: '12px 0 4px' }}>
          <IB_ name="Bike" size={16} color="#8e8e93" />
          <T s={{ fontSize: 15, color: '#8e8e93', flex: 1, letterSpacing: '-0.23px' }}>{str(spec, 'eta', 'Delivery in 25–35 min')}</T>
          <T s={{ fontSize: 15, color: '#8e8e93', letterSpacing: '-0.23px' }}>$2.99</T>
        </div>
        <span className="flex items-center justify-center" style={{ height: 52, marginTop: 12, borderRadius: 26, background: accent, boxShadow: '0 6px 16px rgba(0,0,0,0.2)' }}><T s={{ color: '#fff', fontSize: 17, fontWeight: 600 }}>{str(spec, 'cta', 'Go to Checkout')}</T></span>
      </div>
    );
  }

  if (kind === 'm3-passengers') {
    const max = nums(spec, 'max');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, num(spec, 'width', 320), { padding: '24px 0 12px', borderRadius: 28, background: SCHH, color: ON, boxShadow: shadow(spec) })}>
        <T s={{ fontSize: 24, lineHeight: '32px', padding: '0 24px 8px' }}>{str(spec, 'dialogTitle', 'Passengers')}</T>
        {titles.map((t, i) => {
          const v = values[i] ?? 0;
          const minOff = v <= (i === 0 ? 1 : 0);
          const maxOff = max[i] !== undefined && v >= max[i];
          const b = (ic: string, off: boolean, filled?: boolean) => (
            <IB_ name={ic} size={20} box={40} r={filled ? 12 : 20} color={off ? 'rgba(29,27,32,0.38)' : filled ? '#fff' : accent} bg={filled && !off ? accent : undefined} s={{ boxShadow: filled && !off ? undefined : `inset 0 0 0 1px ${off ? 'rgba(29,27,32,0.12)' : OUT}` }} />
          );
          return (
            <div key={t} data-m={i === 0 ? 'row' : undefined} className="flex items-center" style={{ minHeight: 64, padding: '0 20px 0 24px', gap: 8 }}>
              <div className="flex flex-1 flex-col">
                <T s={{ fontSize: 16, letterSpacing: '0.5px' }}>{t}</T>
                {descs[i] && <T s={{ fontSize: 14, color: ONV, letterSpacing: '0.25px' }}>{descs[i]}</T>}
              </div>
              {b('Minus', minOff)}
              <span className="flex justify-center" style={{ width: 28 }}><T s={{ fontSize: 16, fontWeight: 500, ...TAB }}>{v}</T></span>
              {b('Plus', maxOff, i === 0)}
            </div>
          );
        })}
        <div className="flex justify-end" style={{ padding: '12px 12px 0', gap: 4 }}>
          <M3Btn color={accent}>Cancel</M3Btn>
          <M3Btn color={accent}>Done</M3Btn>
        </div>
      </div>
    );
  }

  if (kind === 'm3-tonal') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '0 0 16px', background: SURF, color: ON, borderRadius: 20, boxShadow: `0 0 0 1px ${OUTV}` })}>
        <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 4 }}>
          <IB_ name="ArrowLeft" size={22} box={48} color={ON} />
          <T s={{ fontSize: 22, flex: 1 }}>Cart</T>
          <IB_ name="EllipsisVertical" size={22} box={48} color={ONV} />
        </div>
        {titles.map((t, i) => (
          <div key={t} className="flex items-center" style={{ gap: 16, padding: '12px 16px' }}>
            <IB_ name={icons[i] ?? 'Package'} size={26} box={64} r={16} color={tints[i] ?? accent} bg={alpha(tints[i] ?? accent, 0.12)} />
            <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
              <T s={{ fontSize: 16, letterSpacing: '0.5px' }}>{t}</T>
              <T s={{ fontSize: 14, color: ONV, letterSpacing: '0.25px' }}>{meta[i]}</T>
            </div>
            <span data-m={i === 0 ? 'stepper' : undefined} className="flex items-center" style={{ height: 40, borderRadius: 20, background: SEC, color: '#1d192b', padding: '0 4px' }}>
              <IB_ name={(values[i] ?? 1) <= 1 ? 'Trash2' : 'Minus'} size={18} box={32} r={16} />
              <span className="flex justify-center" style={{ width: 24 }}><T s={{ fontSize: 14, fontWeight: 500, ...TAB }}>{values[i] ?? 1}</T></span>
              <IB_ name="Plus" size={18} box={32} r={16} />
            </span>
          </div>
        ))}
        <div className="flex flex-col" style={{ gap: 14, margin: '8px 16px 0', padding: 16, borderRadius: 20, background: SC }}>
          <div className="flex items-center">
            <T s={{ fontSize: 14, color: ONV, flex: 1, letterSpacing: '0.25px' }}>Subtotal</T>
            <T s={{ fontSize: 16, fontWeight: 500, ...TAB }}>{str(spec, 'subtotal')}</T>
          </div>
          <span className="flex items-center justify-center" style={{ height: 48, borderRadius: 24, background: accent }}><T s={{ fontSize: 14, fontWeight: 500, color: '#fff', letterSpacing: '0.1px' }}>Checkout</T></span>
        </div>
      </div>
    );
  }

  // m3-add: grocery grid, ADD button turns into a filled stepper
  const green = str(spec, 'accent', '#0c831f');
  const cw = (w - 24 - 12) / 2;
  const count = values.reduce((a, b) => a + b, 0);
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#f4f6fb', borderRadius: 20, overflow: 'hidden' })}>
      <div className="flex items-center" style={{ height: 56, padding: '0 16px', gap: 10, background: '#fff' }}>
        <IB_ name="ArrowLeft" size={22} color="#1f1f1f" />
        <div className="flex flex-1 flex-col">
          <T s={{ fontSize: 16, fontWeight: 700, color: '#1f1f1f' }}>{str(spec, 'title', 'Dairy & breakfast')}</T>
          <T s={{ fontSize: 12, color: '#666' }}>{str(spec, 'subtitle', 'Delivery in 9 minutes')}</T>
        </div>
        <IB_ name="Search" size={20} color="#1f1f1f" />
      </div>
      <div className="flex flex-wrap" style={{ gap: 12, padding: 12 }}>
        {titles.map((t, i) => {
          const v = values[i] ?? 0;
          return (
            <div key={t} className="flex flex-col" style={{ width: cw, padding: 10, gap: 6, borderRadius: 14, background: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,0.06)' }}>
              <IB_ name={icons[i] ?? 'Package'} size={34} box={76} r={10} color={tints[i] ?? green} bg={alpha(tints[i] ?? green, 0.1)} s={{ width: '100%' }} />
              <span className="flex items-center" style={{ gap: 4 }}>
                <IB_ name="Timer" size={11} color="#666" />
                <T s={{ fontSize: 10.5, fontWeight: 700, color: '#666', letterSpacing: '0.02em' }}>9 MINS</T>
              </span>
              <T s={{ fontSize: 14, fontWeight: 600, color: '#1f1f1f', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t}</T>
              <T s={{ fontSize: 12.5, color: '#666' }}>{descs[i]}</T>
              <div className="flex items-center" style={{ marginTop: 2 }}>
                <T s={{ fontSize: 14, fontWeight: 700, color: '#1f1f1f', flex: 1, ...TAB }}>{meta[i]}</T>
                {v === 0 ? (
                  <span className="flex items-center justify-center" style={{ width: 72, height: 34, borderRadius: 8, boxShadow: `inset 0 0 0 1px ${green}`, background: alpha(green, 0.05) }}><T s={{ color: green, fontSize: 13, fontWeight: 800, letterSpacing: '0.02em' }}>ADD</T></span>
                ) : (
                  <span data-m="stepper" className="flex items-center justify-between" style={{ width: 72, height: 34, borderRadius: 8, background: green, color: '#fff', padding: '0 6px' }}>
                    <Icon name="Minus" size={15} strokeWidth={2.6} />
                    <T s={{ fontSize: 14, fontWeight: 700, ...TAB }}>{v}</T>
                    <Icon name="Plus" size={15} strokeWidth={2.6} />
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex items-center" style={{ margin: '0 12px 12px', height: 56, padding: '0 8px 0 12px', gap: 10, borderRadius: 14, background: green, boxShadow: '0 6px 16px rgba(12,131,31,0.3)' }}>
        <IB_ name="ShoppingBag" size={20} box={36} r={8} color="#fff" bg="rgba(255,255,255,0.18)" />
        <div className="flex flex-1 flex-col">
          <T s={{ fontSize: 14, fontWeight: 700, color: '#fff', ...TAB }}>{`${count} items · ${str(spec, 'total', '₹106')}`}</T>
          <T s={{ fontSize: 11.5, color: 'rgba(255,255,255,0.8)' }}>Free delivery unlocked</T>
        </div>
        <T s={{ fontSize: 15, fontWeight: 700, color: '#fff' }}>View cart</T>
        <IB_ name="ChevronRight" size={18} color="#fff" />
      </div>
    </div>
  );
}
// #endregion StepperR

/* ------------------------------------------------------------------ */
/* Tabs                                                                */
/* ------------------------------------------------------------------ */

// #region TabsR
/**
 * kind: underline (GitHub repo, icons + counts) · pills-card (KPI card with pill tabs) · vertical (settings nav)
 *       ios-chips (Music library chips) · ios-underline (custom top tabs) · ios-segmented (Health range)
 *       m3-primary (icon above label) · m3-secondary (full-width indicator) · m3-scroll (scrollable primary)
 */
export function TabsR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'underline');
  const items = pipes(spec, 'items');
  const icons = list(spec, 'icons');
  const counts = pipes(spec, 'counts');
  const sel = num(spec, 'selected', 0);
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#fd8c73');
  const w = num(spec, 'width', kind.startsWith('ios') || kind.startsWith('m3') ? 360 : 460);
  const title = str(spec, 'title');
  const rows = pipes(spec, 'rows').map((r) => r.split('~').map((x) => x.trim()));

  if (kind === 'underline') {
    const GH = '#1f2328', GS = '#59636e';
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#fff', borderRadius: 12, boxShadow: `0 0 0 1px #d1d9e0`, overflow: 'hidden', color: GH, ...UI })}>
        <div className="flex items-center" style={{ gap: 8, padding: '14px 16px 4px' }}>
          <IB_ name="BookMarked" size={16} color={GS} />
          <T s={{ fontSize: 15, color: '#0969da' }}>{str(spec, 'owner', 'fieldwork')}</T>
          <T s={{ fontSize: 15, color: GS }}>/</T>
          <T s={{ fontSize: 15, fontWeight: 600, color: '#0969da' }}>{str(spec, 'repo', 'ledger-web')}</T>
          <span className="flex items-center" style={{ height: 20, padding: '0 7px', borderRadius: 10, boxShadow: 'inset 0 0 0 1px #d1d9e0' }}><T s={{ fontSize: 12, fontWeight: 500, color: GS }}>Public</T></span>
          <span className="flex-1" />
          <span className="flex items-center" style={{ height: 28, gap: 6, padding: '0 10px', borderRadius: 6, background: '#f6f8fa', boxShadow: 'inset 0 0 0 1px #d1d9e0' }}>
            <Icon name="Star" size={14} color={GS} />
            <T s={{ fontSize: 12, fontWeight: 500 }}>Star</T>
            <span className="flex items-center" style={{ height: 18, padding: '0 6px', borderRadius: 9, background: 'rgba(129,139,152,0.18)' }}><T s={{ fontSize: 11, fontWeight: 500, ...TAB }}>1.2k</T></span>
          </span>
        </div>
        <div role="tablist" className="flex" style={{ gap: 2, padding: '4px 8px 0', borderBottom: '1px solid #d1d9e0' }}>
          {items.map((t, i) => {
            const on = i === sel;
            return (
              <span key={t} role="tab" aria-selected={on} data-m={on ? 'tab' : undefined} className="relative flex shrink-0 flex-col" style={{ height: 46 }}>
                <span className="flex flex-1 items-center" style={{ gap: 7, padding: '0 8px', margin: '6px 0', borderRadius: 6, background: i === num(spec, 'hover', -1) ? 'rgba(129,139,152,0.12)' : undefined }}>
                  {icons[i] && <IB_ name={icons[i]} size={15} color={GS} />}
                  <T s={{ fontSize: 14, fontWeight: on ? 600 : 400 }}>{t}</T>
                  {counts[i] && <span className="flex items-center" style={{ height: 18, minWidth: 20, padding: '0 6px', borderRadius: 9, background: 'rgba(129,139,152,0.18)', justifyContent: 'center' }}><T s={{ fontSize: 12, fontWeight: 500, ...TAB }}>{counts[i]}</T></span>}
                </span>
                <span style={{ height: 2, borderRadius: 2, background: on ? accent : 'transparent', marginBottom: -1 }} />
              </span>
            );
          })}
        </div>
        <div className="flex items-center" style={{ gap: 12, padding: '10px 16px', background: '#f6f8fa', borderBottom: '1px solid #d1d9e0' }}>
          <span className="flex items-center" style={{ gap: 6 }}><IB_ name="CircleDot" size={15} color={GS} /><T s={{ fontSize: 13, fontWeight: 600, ...TAB }}>{`${counts[sel] || 24} Open`}</T></span>
          <span className="flex items-center" style={{ gap: 6 }}><IB_ name="Check" size={15} color={GS} /><T s={{ fontSize: 13, color: GS, ...TAB }}>318 Closed</T></span>
        </div>
        {rows.map(([a, b, l], i) => (
          <div key={a} className="flex items-start" style={{ gap: 10, padding: '10px 16px', borderBottom: i < rows.length - 1 ? '1px solid #d1d9e0' : undefined }}>
            <IB_ name="CircleDot" size={15} color="#1a7f37" s={{ marginTop: 2 }} />
            <div className="flex flex-1 flex-col" style={{ gap: 3 }}>
              <span className="flex items-center" style={{ gap: 6 }}>
                <T s={{ fontSize: 14, fontWeight: 600 }}>{a}</T>
                {l && <span className="flex items-center" style={{ height: 18, padding: '0 7px', borderRadius: 9, background: i % 2 ? '#ddf4ff' : '#fff1e5', boxShadow: `inset 0 0 0 1px ${i % 2 ? '#54aeff66' : '#ffb77c66'}` }}><T s={{ fontSize: 11.5, fontWeight: 500, color: i % 2 ? '#0969da' : '#bc4c00' }}>{l}</T></span>}
              </span>
              <T s={{ fontSize: 12, color: GS }}>{b}</T>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (kind === 'pills-card') {
    const bars = nums(spec, 'bars');
    const maxBar = Math.max(1, ...bars);
    const chart = str(spec, 'chart', '#3b5bdb');
    const ax = pipes(spec, 'axis');
    const hi = bars.length - 1;
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { ...wCard({ borderRadius: 14 }), padding: 20, gap: 14, color: INK, ...UI })}>
        <div className="flex items-center" style={{ gap: 8 }}>
          <T s={{ fontSize: 13, fontWeight: 500, color: SUB, flex: 1 }}>{title}</T>
          <div role="tablist" className="flex" style={{ padding: 2, gap: 2, borderRadius: 8, background: '#f2f4f7', boxShadow: `inset 0 0 0 1px ${HAIR}` }}>
            {items.map((t, i) => {
              const on = i === sel;
              return (
                <span key={t} role="tab" data-m={on ? 'tab' : undefined} className="flex items-center justify-center" style={{ height: 24, padding: '0 9px', borderRadius: 6, background: on ? '#fff' : undefined, boxShadow: on ? `0 0 0 1px ${HAIR}, 0 1px 2px rgba(16,24,40,0.08)` : undefined }}>
                  <T s={{ fontSize: 12, fontWeight: on ? 600 : 500, color: on ? INK : SUB, ...TAB }}>{t}</T>
                </span>
              );
            })}
          </div>
        </div>
        <div className="flex items-center" style={{ gap: 8 }}>
          <T s={{ fontSize: 30, lineHeight: '34px', fontWeight: 600, letterSpacing: '-0.03em', ...TAB }}>{str(spec, 'value')}</T>
          <span className="flex items-center" style={{ height: 22, gap: 2, padding: '0 6px', borderRadius: 6, background: '#ecfdf3', color: '#067647' }}>
            <IB_ name="ArrowUpRight" size={12} sw={2.4} />
            <T s={{ fontSize: 12, fontWeight: 600, ...TAB }}>{str(spec, 'delta')}</T>
          </span>
          <T s={{ fontSize: 12.5, color: SUB }}>{str(spec, 'compare', 'vs previous 30 days')}</T>
        </div>
        <div className="relative flex items-end" style={{ height: 96, gap: 6, paddingTop: 22 }}>
          {bars.map((b, i) => (
            <span key={i} className="flex-1" style={{ height: `${(b / maxBar) * 100}%`, borderRadius: '4px 4px 2px 2px', background: i === hi ? chart : alpha(chart, 0.16) }} />
          ))}
          <span className="absolute flex items-center" style={{ right: 0, top: -6, height: 22, padding: '0 7px', borderRadius: 6, background: INK, boxShadow: '0 4px 8px rgba(16,24,40,0.16)' }}><T s={{ fontSize: 11.5, fontWeight: 600, color: '#fff', ...TAB }}>{str(spec, 'tip', '$5,210 · Oct 27')}</T></span>
        </div>
        <div className="flex">
          {(ax.length ? ax : ['Sep 28', 'Oct 12', 'Oct 27']).map((a, i, arr) => (
            <span key={a} className="flex flex-1" style={{ justifyContent: i === 0 ? 'flex-start' : i === arr.length - 1 ? 'flex-end' : 'center' }}><T s={{ fontSize: 11.5, color: MUTE, ...TAB }}>{a}</T></span>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'vertical') {
    const sections = pipes(spec, 'sections');
    const split = num(spec, 'split', 4);
    const prefs = pipes(spec, 'prefs').map((r) => r.split('~'));
    const navW = num(spec, 'navWidth', 196);
    const row = (t: string, i: number) => {
      const on = i === sel;
      return (
        <span key={t} role="tab" data-m={on ? 'tab' : undefined} className="flex items-center" style={{ height: 30, padding: '0 8px', gap: 9, borderRadius: 6, background: on ? '#fff' : undefined, boxShadow: on ? `0 0 0 1px ${HAIR}, 0 1px 2px rgba(16,24,40,0.06)` : undefined }}>
          <IB_ name={icons[i] ?? 'Circle'} size={15} color={on ? INK : SUB} />
          <T s={{ fontSize: 13, fontWeight: on ? 600 : 450, color: on ? INK : INK2, flex: 1 }}>{t}</T>
          {counts[i] && <T s={{ fontSize: 12, color: SUB, ...TAB }}>{counts[i]}</T>}
        </span>
      );
    };
    return (
      <div data-m-root className="flex" style={root(platform, num(spec, 'width', 520), { ...wCard({ borderRadius: 12 }), overflow: 'hidden', color: INK, ...UI })}>
        <div role="tablist" aria-orientation="vertical" className="flex flex-col" style={{ width: navW, padding: 8, gap: 1, background: SURF_W, borderRight: `1px solid ${HAIR}`, flexShrink: 0 }}>
          {sections.map((s, si) => {
            const from = si === 0 ? 0 : split;
            const to = si === 0 ? split : items.length;
            return (
              <div key={s} className="flex flex-col" style={{ gap: 1, paddingTop: si ? 10 : 2 }}>
                <T s={{ fontSize: 11.5, fontWeight: 500, color: MUTE, padding: '4px 8px' }}>{s}</T>
                {items.slice(from, to).map((t, k) => row(t, from + k))}
              </div>
            );
          })}
        </div>
        <div role="tabpanel" className="flex flex-1 flex-col" style={{ padding: '18px 20px', gap: 4 }}>
          <T s={{ fontSize: 15, fontWeight: 600, ...HEAD }}>{items[sel]}</T>
          <T s={{ fontSize: 12.5, color: SUB, paddingBottom: 8 }}>{str(spec, 'panelSub', 'Choose what reaches you, and where.')}</T>
          {prefs.map(([a, b, on], i) => (
            <div key={a} className="flex items-center" style={{ gap: 12, padding: '10px 0', borderTop: `1px solid ${HAIR}` }}>
              <div className="flex flex-1 flex-col" style={{ gap: 1 }}>
                <T s={{ fontSize: 13, fontWeight: 500 }}>{a}</T>
                <T s={{ fontSize: 12, color: SUB }}>{b}</T>
              </div>
              <span className="flex items-center" style={{ width: 30, height: 18, borderRadius: 9, padding: 2, background: on === '1' ? '#3b5bdb' : '#e4e7ec', justifyContent: on === '1' ? 'flex-end' : 'flex-start', flexShrink: 0 }}>
                <span style={{ width: 14, height: 14, borderRadius: 7, background: '#fff', boxShadow: '0 1px 2px rgba(16,24,40,0.2)' }} />
              </span>
              {i < 0 && null}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'ios-chips') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '0 0 8px', background: '#fff', borderRadius: 20, boxShadow: `0 0 0 0.5px ${ISEP}`, overflow: 'hidden', letterSpacing: '-0.43px' })}>
        <div className="flex items-center" style={{ padding: '14px 16px 10px', gap: 8 }}>
          <T s={{ fontSize: 34, fontWeight: 700, letterSpacing: '0.4px', flex: 1 }}>{title}</T>
          <span className="flex items-center justify-center" style={{ width: 34, height: 34, borderRadius: 17, background: 'linear-gradient(135deg,#ffb199,#ff0844)' }}><T s={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>KS</T></span>
        </div>
        <div role="tablist" className="flex" style={{ gap: 8, padding: '0 16px 12px', overflow: 'hidden' }}>
          {items.map((t, i) => {
            const on = i === sel;
            return (
              <span key={t} role="tab" data-m={on ? 'tab' : undefined} className="flex shrink-0 items-center" style={{ height: 34, padding: '0 15px', gap: 6, borderRadius: 17, background: on ? accent : IFILL, boxShadow: on ? `0 2px 8px ${alpha(accent, 0.3)}` : undefined }}>
                {on && <Icon name="X" size={13} strokeWidth={3} color="#fff" />}
                <T s={{ fontSize: 15, fontWeight: 600, color: on ? '#fff' : '#000', letterSpacing: '-0.23px' }}>{t}</T>
              </span>
            );
          })}
        </div>
        <div className="flex items-center" style={{ padding: '4px 16px 6px', gap: 6 }}>
          <IB_ name="ArrowUpDown" size={14} color={accent} />
          <T s={{ fontSize: 15, color: accent, letterSpacing: '-0.23px' }}>Recently Added</T>
        </div>
        {rows.map(([a, b], i) => (
          <div key={a} className="flex items-center" style={{ gap: 12, padding: '6px 0 0 16px' }}>
            <span className="flex items-center justify-center" style={{ width: 56, height: 56, borderRadius: 8, flexShrink: 0, background: ['linear-gradient(135deg,#ff5f6d,#ffc371)', 'linear-gradient(135deg,#7f5af0,#c471ed)', 'linear-gradient(135deg,#11998e,#38ef7d)'][i % 3], color: '#fff' }}><Icon name="Music2" size={22} /></span>
            <div className="flex flex-1 flex-col" style={{ gap: 2, paddingBottom: 6, borderBottom: `0.5px solid ${ISEP}`, minHeight: 56, justifyContent: 'center' }}>
              <T s={{ fontSize: 17 }}>{a}</T>
              <T s={{ fontSize: 15, color: '#8e8e93', letterSpacing: '-0.23px' }}>{b}</T>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (kind === 'ios-underline') {
    const posts = pipes(spec, 'posts').map((r) => r.split('~'));
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#fff', borderRadius: 20, boxShadow: `0 0 0 0.5px ${ISEP}`, overflow: 'hidden', letterSpacing: '-0.43px' })}>
        <div className="flex items-center" style={{ height: 52, padding: '0 16px', gap: 8 }}>
          <span className="flex items-center justify-center" style={{ width: 32, height: 32, borderRadius: 16, background: 'linear-gradient(135deg,#a18cd1,#7c4dff)' }}><T s={{ fontSize: 12, fontWeight: 600, color: '#fff' }}>KS</T></span>
          <span className="flex flex-1 justify-center"><T s={{ fontSize: 17, fontWeight: 700 }}>{title}</T></span>
          <IB_ name="Settings" size={20} color="#000" box={32} />
        </div>
        <div role="tablist" className="flex" style={{ borderBottom: `0.5px solid ${ISEP}` }}>
          {items.map((t, i) => {
            const on = i === sel;
            return (
              <span key={t} role="tab" data-m={on ? 'tab' : undefined} className="flex flex-1 flex-col items-center" style={{ gap: 9, paddingTop: 10 }}>
                <T s={{ fontSize: 15, fontWeight: on ? 700 : 500, color: on ? '#000' : '#8e8e93', letterSpacing: '-0.23px' }}>{t}</T>
                <span style={{ width: 64, height: 3, borderRadius: 2, background: on ? accent : 'transparent' }} />
              </span>
            );
          })}
        </div>
        {posts.map(([n, h, body, meta], i) => (
          <div key={n} className="flex items-start" style={{ gap: 10, padding: '12px 16px', borderBottom: i < posts.length - 1 ? `0.5px solid ${ISEP}` : undefined }}>
            <span style={{ width: 36, height: 36, borderRadius: 18, flexShrink: 0, background: ['linear-gradient(135deg,#f6d365,#fda085)', 'linear-gradient(135deg,#84fab0,#8fd3f4)'][i % 2] }} />
            <div className="flex flex-1 flex-col" style={{ gap: 3 }}>
              <span className="flex items-center" style={{ gap: 5 }}>
                <T s={{ fontSize: 15, fontWeight: 700, letterSpacing: '-0.23px' }}>{n}</T>
                <T s={{ fontSize: 15, color: '#8e8e93', letterSpacing: '-0.23px' }}>{h}</T>
              </span>
              <Pg s={{ fontSize: 15, lineHeight: '20px', letterSpacing: '-0.23px' }}>{body}</Pg>
              <span className="flex items-center" style={{ gap: 22, paddingTop: 6, color: '#8e8e93' }}>
                {['MessageCircle', 'Repeat2', 'Heart', 'Share'].map((ic) => <Icon key={ic} name={ic} size={17} />)}
                <T s={{ fontSize: 13, color: '#8e8e93', letterSpacing: '-0.08px' }}>{meta}</T>
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (kind === 'ios-segmented') {
    const bars = nums(spec, 'bars');
    const mx = Math.max(1, ...bars);
    const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '0 16px 20px', gap: 14, background: IBG, letterSpacing: '-0.43px' })}>
        <div className="flex items-center" style={{ height: 52, gap: 8 }}>
          <span className="flex items-center" style={{ height: 36, padding: '0 12px 0 6px', gap: 2, borderRadius: 18, background: 'rgba(255,255,255,0.8)', boxShadow: '0 0 0 0.5px rgba(0,0,0,0.06), 0 2px 8px rgba(0,0,0,0.06)', color: '#000' }}>
            <Icon name="ChevronLeft" size={22} strokeWidth={2.4} />
            <T s={{ fontSize: 17 }}>{str(spec, 'back', 'Summary')}</T>
          </span>
          <span className="flex-1" />
          <IB_ name="Plus" size={20} sw={2.4} box={36} r={18} color="#000" bg="rgba(255,255,255,0.8)" s={{ boxShadow: '0 0 0 0.5px rgba(0,0,0,0.06), 0 2px 8px rgba(0,0,0,0.06)' }} />
        </div>
        <T s={{ fontSize: 34, fontWeight: 700, letterSpacing: '0.4px' }}>{title}</T>
        <div role="tablist" className="flex" style={{ height: 32, padding: 2, borderRadius: 16, background: IFILL }}>
          {items.map((t, i) => {
            const on = i === sel;
            return (
              <span key={t} role="tab" data-m={on ? 'tab' : undefined} className="flex flex-1 items-center justify-center" style={{ borderRadius: 14, background: on ? '#fff' : undefined, boxShadow: on ? '0 3px 8px rgba(0,0,0,0.12), 0 0 0 0.5px rgba(0,0,0,0.04)' : undefined }}>
                <T s={{ fontSize: 13, fontWeight: on ? 600 : 500, letterSpacing: '-0.08px' }}>{t}</T>
              </span>
            );
          })}
        </div>
        <div className="flex flex-col" style={{ padding: 16, gap: 4, borderRadius: 14, background: '#fff' }}>
          <T s={{ fontSize: 13, fontWeight: 600, color: '#8e8e93', letterSpacing: '-0.08px' }}>{str(spec, 'kicker', 'DAILY AVERAGE')}</T>
          <span className="flex items-end" style={{ gap: 4 }}>
            <T s={{ fontSize: 34, lineHeight: '38px', fontWeight: 700, ...TAB, letterSpacing: '0.4px' }}>{str(spec, 'value', '8,412').replace(/ steps$/, '')}</T>
            <T s={{ fontSize: 17, fontWeight: 600, color: '#8e8e93', paddingBottom: 4 }}>steps</T>
          </span>
          <T s={{ fontSize: 15, color: '#8e8e93', letterSpacing: '-0.23px' }}>{str(spec, 'caption')}</T>
          {bars.length > 0 && (
            <div className="flex flex-col" style={{ gap: 6, paddingTop: 14 }}>
              <div className="flex items-end" style={{ height: 120, gap: 14, borderBottom: `0.5px solid ${ISEP}` }}>
                {bars.map((b, i) => (
                  <span key={i} className="flex-1" style={{ height: `${(b / mx) * 100}%`, borderRadius: '5px 5px 0 0', background: i === bars.length - 1 ? '#ff2d55' : alpha('#ff2d55', 0.75) }} />
                ))}
              </div>
              <div className="flex" style={{ gap: 14 }}>
                {bars.map((_, i) => <span key={i} className="flex flex-1 justify-center"><T s={{ fontSize: 11, color: '#8e8e93', letterSpacing: 0 }}>{days[(i + 3) % 7]}</T></span>)}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  const appBar = (t: string, extra?: ReactNode) => (
    <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 4 }}>
      <IB_ name="ArrowLeft" size={22} box={48} color={ON} />
      <T s={{ fontSize: 22, flex: 1 }}>{t}</T>
      {extra}
    </div>
  );

  if (kind === 'm3-primary') {
    const badges = pipes(spec, 'badges');
    const cards = pipes(spec, 'cards').map((r) => r.split('~'));
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, color: ON, borderRadius: 20, boxShadow: `0 0 0 1px ${OUTV}`, overflow: 'hidden', paddingBottom: 12 })}>
        {appBar(title, <IB_ name="Search" size={22} box={48} color={ONV} />)}
        <div role="tablist" className="flex" style={{ borderBottom: `1px solid ${SCHH}` }}>
          {items.map((t, i) => {
            const on = i === sel;
            return (
              <span key={t} role="tab" data-m={on ? 'tab' : undefined} className="flex flex-1 flex-col items-center" style={{ height: 64, justifyContent: 'flex-end' }}>
                <span className="relative flex items-center justify-center" style={{ width: 24, height: 24, color: on ? accent : ONV }}>
                  <Icon name={icons[i] ?? 'Circle'} size={22} />
                  {badges[i] && <span className="absolute flex items-center justify-center" style={{ top: -4, left: 14, minWidth: 16, height: 16, padding: '0 4px', borderRadius: 8, background: '#b3261e' }}><T s={{ fontSize: 11, color: '#fff', fontWeight: 500 }}>{badges[i]}</T></span>}
                </span>
                <T s={{ fontSize: 14, fontWeight: 500, color: on ? accent : ONV, letterSpacing: '0.1px', padding: '4px 0 10px' }}>{t}</T>
                <span style={{ width: 40, height: 3, borderRadius: '3px 3px 0 0', background: on ? accent : 'transparent' }} />
              </span>
            );
          })}
        </div>
        {cards.map(([route, time, price, tag], i) => (
          <div key={route + i} className="flex items-center" style={{ gap: 14, margin: '12px 16px 0', padding: 16, borderRadius: 16, background: i === 0 ? SC : '#fff', boxShadow: i === 0 ? undefined : `inset 0 0 0 1px ${OUTV}` }}>
            <IB_ name="Plane" size={20} box={40} r={20} color={accent} bg={SEC} />
            <div className="flex flex-1 flex-col" style={{ gap: 2 }}>
              <T s={{ fontSize: 16, fontWeight: 500 }}>{route}</T>
              <T s={{ fontSize: 14, color: ONV, letterSpacing: '0.25px' }}>{time}</T>
            </div>
            <div className="flex flex-col items-end" style={{ gap: 4 }}>
              <T s={{ fontSize: 16, fontWeight: 500, ...TAB }}>{price}</T>
              {tag && <span className="flex items-center" style={{ height: 20, padding: '0 8px', borderRadius: 6, background: '#c4eed0' }}><T s={{ fontSize: 11, fontWeight: 500, color: '#072711' }}>{tag}</T></span>}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (kind === 'm3-secondary') {
    const reviews = pipes(spec, 'reviews').map((r) => r.split('~'));
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, color: ON, borderRadius: 20, boxShadow: `0 0 0 1px ${OUTV}`, overflow: 'hidden', paddingBottom: 8 })}>
        {appBar(title, <IB_ name="ShoppingCart" size={22} box={48} color={ONV} />)}
        <div role="tablist" className="flex" style={{ borderBottom: `1px solid ${SCHH}` }}>
          {items.map((t, i) => {
            const on = i === sel;
            return (
              <span key={t} role="tab" data-m={on ? 'tab' : undefined} className="flex flex-1 flex-col" style={{ height: 48 }}>
                <span className="flex flex-1 items-center justify-center"><T s={{ fontSize: 14, fontWeight: 500, color: on ? ON : ONV, letterSpacing: '0.1px' }}>{t}</T></span>
                <span style={{ height: 2, background: on ? accent : 'transparent' }} />
              </span>
            );
          })}
        </div>
        <div className="flex items-center" style={{ gap: 12, padding: '16px 16px 8px' }}>
          <T s={{ fontSize: 45, lineHeight: '52px', ...TAB }}>{str(spec, 'score', '4.6')}</T>
          <div className="flex flex-col" style={{ gap: 2 }}>
            <span className="flex" style={{ gap: 1 }}>{[0, 1, 2, 3, 4].map((s) => <Icon key={s} name="Star" size={14} fill={s < 4 ? accent : 'none'} color={accent} />)}</span>
            <T s={{ fontSize: 14, color: ONV, letterSpacing: '0.25px' }}>{str(spec, 'count', '2,481 reviews')}</T>
          </div>
        </div>
        {reviews.map(([n, d, body], i) => (
          <div key={n} className="flex flex-col" style={{ gap: 6, padding: '12px 16px', borderTop: i ? `1px solid ${SCHH}` : undefined }}>
            <span className="flex items-center" style={{ gap: 10 }}>
              <span className="flex items-center justify-center" style={{ width: 28, height: 28, borderRadius: 14, background: ['#d7e3ff', '#ffd8e4'][i % 2] }}><T s={{ fontSize: 12, fontWeight: 500 }}>{n[0]}</T></span>
              <T s={{ fontSize: 14, fontWeight: 500, flex: 1 }}>{n}</T>
              <T s={{ fontSize: 12, color: ONV }}>{d}</T>
            </span>
            <Pg s={{ fontSize: 14, lineHeight: '20px', color: ONV, letterSpacing: '0.25px' }}>{body}</Pg>
          </div>
        ))}
      </div>
    );
  }

  // m3-scroll: Play Store scrollable tabs
  const apps = pipes(spec, 'apps').map((r) => r.split('~'));
  const G = accent;
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#fff', color: '#1f1f1f', borderRadius: 20, boxShadow: `0 0 0 1px ${OUTV}`, overflow: 'hidden', fontFamily: "'Google Sans', 'Roboto', system-ui, sans-serif" })}>
      <div className="flex items-center" style={{ height: 48, margin: '12px 16px 4px', padding: '0 6px 0 16px', gap: 12, borderRadius: 24, background: '#f0f4f9' }}>
        <IB_ name="Search" size={20} color="#444746" />
        <T s={{ fontSize: 16, color: '#444746', flex: 1 }}>Search apps &amp; games</T>
        <IB_ name="Mic" size={20} box={36} color="#444746" />
        <span className="flex items-center justify-center" style={{ width: 32, height: 32, borderRadius: 16, background: '#7c4dff' }}><T s={{ fontSize: 12, fontWeight: 500, color: '#fff' }}>KS</T></span>
      </div>
      <div role="tablist" className="flex" style={{ padding: '0 0 0 16px', borderBottom: '1px solid #e1e3e1', overflow: 'hidden' }}>
        {items.map((t, i) => {
          const on = i === sel;
          return (
            <span key={t} role="tab" data-m={on ? 'tab' : undefined} className="flex shrink-0 flex-col items-center" style={{ height: 48, padding: '0 14px' }}>
              <span className="flex flex-1 items-center"><T s={{ fontSize: 14, fontWeight: 500, color: on ? G : '#444746' }}>{t}</T></span>
              <span style={{ width: '100%', height: 3, borderRadius: '3px 3px 0 0', background: on ? G : 'transparent' }} />
            </span>
          );
        })}
      </div>
      <div className="flex" style={{ gap: 8, padding: '12px 16px 4px' }}>
        {['Top free', 'Top grossing', 'Top paid'].map((c, i) => (
          <span key={c} className="flex items-center" style={{ height: 32, padding: '0 12px', borderRadius: 8, background: i === 0 ? '#c4eed0' : undefined, boxShadow: i === 0 ? undefined : 'inset 0 0 0 1px #747775' }}><T s={{ fontSize: 14, fontWeight: 500, color: i === 0 ? '#072711' : '#444746' }}>{c}</T></span>
        ))}
      </div>
      {apps.map(([n, cat, r], i) => (
        <div key={n} className="flex items-center" style={{ gap: 14, padding: '10px 16px' }}>
          <T s={{ width: 14, fontSize: 14, color: '#444746', ...TAB }}>{i + 1}</T>
          <span className="flex items-center justify-center" style={{ width: 56, height: 56, borderRadius: 14, flexShrink: 0, background: ['linear-gradient(135deg,#ff9a9e,#fad0c4)', 'linear-gradient(135deg,#a1c4fd,#c2e9fb)', 'linear-gradient(135deg,#d4fc79,#96e6a1)'][i % 3], color: '#fff' }}><Icon name={['Camera', 'Wallet', 'Leaf'][i % 3]} size={24} /></span>
          <div className="flex flex-1 flex-col" style={{ gap: 2 }}>
            <T s={{ fontSize: 16 }}>{n}</T>
            <T s={{ fontSize: 14, color: '#444746' }}>{cat}</T>
            <span className="flex items-center" style={{ gap: 3 }}><T s={{ fontSize: 12, color: '#444746', ...TAB }}>{r}</T><Icon name="Star" size={10} fill="#444746" color="#444746" /></span>
          </div>
        </div>
      ))}
    </div>
  );
}
// #endregion TabsR

/* ------------------------------------------------------------------ */
/* Tile                                                                */
/* ------------------------------------------------------------------ */

// #region TileR
/**
 * kind: quick (Stripe quick actions) · select (multi-select feature tiles) · bento (dashboard bento)
 *       ios-shortcuts (Shortcuts gradient tiles) · ios-cc (Control Center) · ios-home (Home accessories)
 *       m3-qs (Quick Settings tiles) · m3-qqs (collapsed QS row) · m3-home (Google Home devices)
 */
export function TileR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'quick');
  const titles = pipes(spec, 'titles');
  const subs = pipes(spec, 'subs');
  const icons = list(spec, 'icons');
  const tints = list(spec, 'tints');
  const on = nums(spec, 'on');
  const title = str(spec, 'title');
  const accent = str(spec, 'accent', '#635bff');
  const w = num(spec, 'width', kind.startsWith('ios') || kind.startsWith('m3') ? 360 : 440);
  const keys = pipes(spec, 'keys');

  if (kind === 'quick') {
    const pad = 16, gap = 10;
    const tw = (w - pad * 2 - gap) / 2;
    const hov = num(spec, 'hover', 0);
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { ...wCard({ borderRadius: 14 }), color: INK, ...UI })}>
        <div className="flex items-center" style={{ padding: `14px ${pad}px 12px`, gap: 8 }}>
          <T s={{ fontSize: 14, fontWeight: 600, flex: 1, ...HEAD }}>{title || 'Quick actions'}</T>
          <T s={{ fontSize: 12.5, color: SUB }}>Customize</T>
        </div>
        <div className="flex flex-wrap" style={{ gap, padding: `0 ${pad}px ${pad}px` }}>
          {titles.map((t, i) => {
            const c = tints[i] ?? accent;
            const h = i === hov;
            return (
              <div key={t} data-m={i === 0 ? 'tile' : undefined} className="flex flex-col" style={{ width: tw, padding: 14, gap: 10, borderRadius: 12, background: h ? '#fff' : SURF_W, boxShadow: h ? `0 0 0 1px ${HAIR2}, 0 4px 12px -2px rgba(16,24,40,0.10)` : `inset 0 0 0 1px ${HAIR}` }}>
                <div className="flex items-center">
                  <IB_ name={icons[i] ?? 'Zap'} size={16} box={30} r={8} color={c} bg={alpha(c, 0.1)} s={{ boxShadow: `inset 0 0 0 1px ${alpha(c, 0.16)}` }} />
                  <span className="flex-1" />
                  {keys[i] ? <Kbd>{keys[i]}</Kbd> : <IB_ name="ArrowUpRight" size={14} color={h ? INK2 : MUTE} />}
                </div>
                <div className="flex flex-col" style={{ gap: 2 }}>
                  <T s={{ fontSize: 13.5, fontWeight: 600 }}>{t}</T>
                  <T s={{ fontSize: 12.5, color: SUB, overflow: 'hidden', textOverflow: 'ellipsis' }}>{subs[i]}</T>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (kind === 'select') {
    const cols = num(spec, 'columns', 3);
    const pad = 20, gap = 10;
    const tw = (w - pad * 2 - gap * (cols - 1)) / cols;
    const sug = num(spec, 'suggested', -1);
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { ...wCard({ borderRadius: 16 }, 'pop'), color: INK, ...UI })}>
        <div className="flex flex-col" style={{ gap: 4, padding: `20px ${pad}px 16px` }}>
          <T s={{ fontSize: 12, fontWeight: 500, color: accent }}>{str(spec, 'step', 'Step 2 of 4')}</T>
          <T s={{ fontSize: 17, fontWeight: 600, ...HEAD }}>{title}</T>
          <T s={{ fontSize: 13, color: SUB }}>{str(spec, 'subtitle')}</T>
        </div>
        <div className="flex flex-wrap" style={{ gap, padding: `0 ${pad}px ${pad}px` }}>
          {titles.map((t, i) => {
            const isOn = on.includes(i);
            return (
              <div key={t} data-m={i === 0 ? 'tile' : undefined} className="flex flex-col" style={{ width: tw, padding: 12, gap: 14, borderRadius: 12, background: isOn ? alpha(accent, 0.05) : '#fff', boxShadow: isOn ? focusRing(accent) : `0 0 0 1px ${HAIR2}, 0 1px 2px rgba(16,24,40,0.04)` }}>
                <div className="flex items-start">
                  <IB_ name={icons[i] ?? 'Box'} size={17} box={32} r={9} color={isOn ? accent : INK2} bg={isOn ? alpha(accent, 0.12) : '#f2f4f7'} />
                  <span className="flex-1" />
                  <span className="flex items-center justify-center" style={{ width: 16, height: 16, borderRadius: 5, background: isOn ? accent : '#fff', boxShadow: isOn ? undefined : `inset 0 0 0 1px ${HAIR2}`, color: '#fff' }}>
                    {isOn && <Icon name="Check" size={11} strokeWidth={3.2} />}
                  </span>
                </div>
                <div className="flex flex-col" style={{ gap: 2 }}>
                  <T s={{ fontSize: 13.5, fontWeight: 600 }}>{t}</T>
                  {i === sug ? (
                    <span className="flex items-center" style={{ gap: 4 }}><Spark c="#7a5af8" size={11} /><T s={{ fontSize: 11.5, fontWeight: 500, color: '#6941c6' }}>Suggested</T></span>
                  ) : (
                    <T s={{ fontSize: 11.5, color: SUB }}>{subs[i] ?? ''}</T>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex items-center" style={{ gap: 8, padding: `12px ${pad}px`, borderTop: `1px solid ${HAIR}`, background: SURF_W, borderRadius: '0 0 16px 16px' }}>
          <T s={{ fontSize: 12.5, color: SUB, flex: 1, ...TAB }}>{`${on.length} selected`}</T>
          <WBtn h={32} kind="ghost">Back</WBtn>
          <WBtn h={32} kind="primary" accent={accent}>Continue</WBtn>
        </div>
      </div>
    );
  }

  if (kind === 'bento') {
    const pad = 12, gap = 10;
    const half = (w - pad * 2 - gap) / 2;
    const hero = tints[0] ?? '#4338ca';
    const tile = (i: number, width: number, extra?: ReactNode) => (
      <div key={i} className="flex flex-col" style={{ width, padding: 14, gap: 10, borderRadius: 16, background: '#fff', boxShadow: `0 0 0 1px ${HAIR}, 0 1px 2px rgba(16,24,40,0.04)` }}>
        <div className="flex items-center" style={{ gap: 8 }}>
          <IB_ name={icons[i] ?? 'Circle'} size={14} box={26} r={7} color={tints[i]} bg={alpha(tints[i] ?? accent, 0.1)} />
          <T s={{ fontSize: 12.5, fontWeight: 500, color: SUB, flex: 1 }}>{titles[i]}</T>
        </div>
        <T s={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.02em', ...TAB }}>{subs[i]}</T>
        {extra}
      </div>
    );
    const steps = nums(spec, 'spark');
    const mx = Math.max(1, ...steps);
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: pad, gap, borderRadius: 20, background: '#f2f4f7', color: INK, ...UI })}>
        <div data-m="hero" className="flex flex-col" style={{ padding: 18, gap: 12, borderRadius: 16, background: `radial-gradient(120% 120% at 100% 0%, ${alpha('#a5b4fc', 0.55)} 0%, transparent 50%), linear-gradient(160deg, ${hero}, #1e1b4b)`, color: '#fff', boxShadow: '0 8px 24px -8px rgba(67,56,202,0.5)' }}>
          <div className="flex items-center" style={{ gap: 8 }}>
            <IB_ name={icons[0] ?? 'Timer'} size={15} color="rgba(255,255,255,0.8)" />
            <T s={{ fontSize: 13, fontWeight: 500, color: 'rgba(255,255,255,0.8)', flex: 1 }}>{titles[0]}</T>
            <span className="flex items-center" style={{ height: 22, padding: '0 8px', borderRadius: 11, background: 'rgba(255,255,255,0.14)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.18)' }}><T s={{ fontSize: 11.5, fontWeight: 500 }}>{str(spec, 'heroTag')}</T></span>
          </div>
          <div className="flex items-end" style={{ gap: 12 }}>
            <T s={{ fontSize: 44, lineHeight: '46px', fontWeight: 600, letterSpacing: '-0.04em', flex: 1, ...TAB }}>{subs[0]}</T>
            <span className="flex items-center" style={{ height: 36, gap: 6, padding: '0 14px', borderRadius: 18, background: '#fff', color: hero }}>
              <Icon name="Play" size={13} fill={hero} />
              <T s={{ fontSize: 13, fontWeight: 600 }}>Start</T>
            </span>
          </div>
          <span className="flex" style={{ gap: 4 }}>{[1, 1, 1, 0].map((d, i) => <span key={i} className="flex-1" style={{ height: 4, borderRadius: 2, background: d ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.2)' }} />)}</span>
        </div>
        <div className="flex" style={{ gap }}>
          {tile(1, half, <T s={{ fontSize: 12, color: SUB }}>{str(spec, 'note1', '3 need a reply today')}</T>)}
          {tile(2, half, <T s={{ fontSize: 12, color: SUB }}>{str(spec, 'note2', 'Design crit · Studio 3')}</T>)}
        </div>
        {titles[3] && (
          <div className="flex items-center" style={{ padding: 14, gap: 14, borderRadius: 16, background: '#fff', boxShadow: `0 0 0 1px ${HAIR}, 0 1px 2px rgba(16,24,40,0.04)` }}>
            <div className="flex flex-col" style={{ gap: 8 }}>
              <div className="flex items-center" style={{ gap: 8 }}>
                <IB_ name={icons[3] ?? 'Footprints'} size={14} box={26} r={7} color={tints[3]} bg={alpha(tints[3] ?? accent, 0.1)} />
                <T s={{ fontSize: 12.5, fontWeight: 500, color: SUB }}>{titles[3]}</T>
              </div>
              <T s={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.02em', ...TAB }}>{subs[3]}</T>
            </div>
            <div className="flex flex-1 items-end" style={{ height: 48, gap: 4 }}>
              {steps.map((s, i) => <span key={i} className="flex-1" style={{ height: `${(s / mx) * 100}%`, borderRadius: 3, background: i === steps.length - 1 ? tints[3] : alpha(tints[3] ?? accent, 0.25) }} />)}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (kind === 'ios-shortcuts') {
    const grads = pipes(spec, 'gradients');
    const pad = 16, gap = 12;
    const tw = (w - pad * 2 - gap) / 2;
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: `0 ${pad}px 20px`, gap: 10, background: IBG, letterSpacing: '-0.43px' })}>
        <div className="flex items-center" style={{ height: 52, gap: 8 }}>
          <span className="flex-1" />
          <IB_ name="Plus" size={20} sw={2.4} box={36} r={18} color={IB} bg="rgba(255,255,255,0.85)" s={{ boxShadow: '0 0 0 0.5px rgba(0,0,0,0.06), 0 2px 6px rgba(0,0,0,0.06)' }} />
        </div>
        <T s={{ fontSize: 34, fontWeight: 700, letterSpacing: '0.4px' }}>{str(spec, 'navTitle', 'All Shortcuts')}</T>
        <div className="flex flex-wrap" style={{ gap, paddingTop: 6 }}>
          {titles.map((t, i) => (
            <div key={t} data-m={i === 0 ? 'tile' : undefined} className="flex flex-col" style={{ width: tw, height: 104, padding: 12, borderRadius: 20, background: grads[i] ?? 'linear-gradient(160deg,#5ac8fa,#007aff)', color: '#fff', boxShadow: 'inset 0 0.5px 0 rgba(255,255,255,0.4), 0 4px 12px rgba(0,0,0,0.08)' }}>
              <div className="flex items-start">
                <IB_ name={icons[i] ?? 'Zap'} size={24} sw={2.2} />
                <span className="flex-1" />
                <IB_ name="Ellipsis" size={16} sw={2.6} box={26} r={13} bg="rgba(255,255,255,0.24)" />
              </div>
              <span className="flex-1" />
              <T s={{ fontSize: 15, fontWeight: 600, letterSpacing: '-0.23px' }}>{t}</T>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'ios-cc') {
    const small = list(spec, 'small');
    const glass: CSSProperties = { background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(30px) saturate(1.6)', boxShadow: 'inset 0 0.5px 0 rgba(255,255,255,0.35), inset 0 0 0 0.5px rgba(255,255,255,0.12)' };
    const conn: [string, string][] = [['Plane', '#ff9500'], ['Antenna', '#34c759'], ['Wifi', '#007aff'], ['Bluetooth', '#007aff']];
    const s = 68;
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 20, gap: 14, borderRadius: 32, background: 'radial-gradient(120% 80% at 80% 0%, #5b4a86 0%, #262238 50%, #111018 100%)', color: '#fff', letterSpacing: '-0.23px' })}>
        <div className="flex" style={{ gap: 14 }}>
          <div className="flex flex-wrap" style={{ width: s * 2 + 14 + 0, padding: 0, gap: 0, borderRadius: 30, ...glass }}>
            {conn.map(([ic, c], i) => (
              <span key={ic} className="flex items-center justify-center" style={{ width: (s * 2 + 14) / 2, height: (s * 2 + 14) / 2 }}>
                <span className="flex items-center justify-center" style={{ width: 52, height: 52, borderRadius: 26, background: on.includes(i) || i > 1 ? c : 'rgba(255,255,255,0.18)' }}><Icon name={ic} size={22} /></span>
              </span>
            ))}
          </div>
          <div className="flex flex-col" style={{ width: s * 2 + 14, height: s * 2 + 14, padding: 14, gap: 4, borderRadius: 30, ...glass }}>
            <span style={{ width: 36, height: 36, borderRadius: 8, background: 'radial-gradient(90% 70% at 30% 20%, #ff9a8b 0%, #c2185b 45%, #3b0a45 100%)' }} />
            <T s={{ fontSize: 15, fontWeight: 600, paddingTop: 4 }}>{str(spec, 'nowPlaying', 'Midnight Drive')}</T>
            <T s={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>{str(spec, 'artist', 'The Night Owls')}</T>
            <span className="flex flex-1 items-end justify-between" style={{ padding: '0 6px' }}>
              <Icon name="SkipBack" size={18} fill="#fff" />
              <Icon name="Pause" size={22} fill="#fff" />
              <Icon name="SkipForward" size={18} fill="#fff" />
            </span>
          </div>
        </div>
        <div className="flex" style={{ gap: 14 }}>
          <span data-m="tile" className="flex items-center" style={{ width: s * 2 + 14, height: s, padding: '0 12px', gap: 10, borderRadius: 34, background: 'rgba(255,255,255,0.92)', color: '#000' }}>
            <span className="flex items-center justify-center" style={{ width: 40, height: 40, borderRadius: 20, background: '#5e5ce6', color: '#fff' }}><Icon name="Moon" size={20} fill="#fff" /></span>
            <span className="flex flex-col"><T s={{ fontSize: 15, fontWeight: 600 }}>{titles[0] ?? 'Focus'}</T><T s={{ fontSize: 12, color: 'rgba(0,0,0,0.55)' }}>{subs[0] ?? 'Do Not Disturb'}</T></span>
          </span>
          {small.slice(0, 2).map((ic, i) => (
            <span key={ic} className="flex items-center justify-center" style={{ width: s, height: s, borderRadius: s / 2, ...(i === 1 ? { background: '#fff', color: '#000' } : glass) }}><Icon name={ic} size={24} /></span>
          ))}
        </div>
        <div className="flex" style={{ gap: 14 }}>
          {small.slice(2).map((ic) => (
            <span key={ic} className="flex items-center justify-center" style={{ width: s, height: s, borderRadius: s / 2, ...glass }}><Icon name={ic} size={24} /></span>
          ))}
          <span className="flex flex-col justify-end overflow-hidden" style={{ width: s * 2 + 14, height: s, borderRadius: 34, ...glass }}>
            <span className="flex items-center" style={{ height: s, width: '62%', paddingLeft: 18, background: '#fff', color: '#8e8e93', borderRadius: 34 }}><Icon name="Sun" size={22} /></span>
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-home') {
    const pad = 16, gap = 10;
    const tw = (w - pad * 2 - gap) / 2;
    const scenes = pipes(spec, 'scenes');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: `0 ${pad}px 20px`, gap: 12, borderRadius: 28, background: 'radial-gradient(120% 70% at 20% 0%, #c78b5e 0%, #7b4a6b 45%, #2e2747 100%)', color: '#fff', letterSpacing: '-0.43px' })}>
        <div className="flex items-center" style={{ height: 52, gap: 8 }}>
          <span className="flex-1" />
          {['Mic', 'Plus', 'Ellipsis'].map((ic) => <IB_ key={ic} name={ic} size={18} sw={2.2} box={36} r={18} color="#fff" bg="rgba(255,255,255,0.16)" s={{ backdropFilter: 'blur(20px)', boxShadow: 'inset 0 0.5px 0 rgba(255,255,255,0.35)' }} />)}
        </div>
        <T s={{ fontSize: 28, fontWeight: 700, letterSpacing: '0.36px' }}>{title || 'Living Room'}</T>
        {scenes.length > 0 && (
          <div className="flex" style={{ gap: 8 }}>
            {scenes.map((sc, i) => (
              <span key={sc} className="flex items-center" style={{ height: 36, gap: 6, padding: '0 12px', borderRadius: 18, background: i === 0 ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.16)', color: i === 0 ? '#000' : '#fff', backdropFilter: 'blur(20px)' }}>
                <Icon name={['Sunset', 'Film', 'Moon'][i % 3]} size={15} color={i === 0 ? '#ff9500' : '#fff'} />
                <T s={{ fontSize: 15, fontWeight: 600, letterSpacing: '-0.23px' }}>{sc}</T>
              </span>
            ))}
          </div>
        )}
        <div className="flex flex-wrap" style={{ gap }}>
          {titles.map((t, i) => {
            const isOn = on.includes(i);
            const c = tints[i] ?? '#ffcc00';
            return (
              <div key={t} data-m={i === 0 ? 'tile' : undefined} className="flex items-center" style={{ width: tw, height: 64, padding: '0 12px', gap: 10, borderRadius: 20, background: isOn ? 'rgba(255,255,255,0.94)' : 'rgba(255,255,255,0.14)', backdropFilter: 'blur(30px) saturate(1.6)', boxShadow: isOn ? '0 4px 14px rgba(0,0,0,0.12)' : 'inset 0 0.5px 0 rgba(255,255,255,0.3)' }}>
                <IB_ name={icons[i] ?? 'Lightbulb'} size={20} box={38} r={19} color={isOn ? c : '#fff'} bg={isOn ? alpha(c, 0.18) : 'rgba(255,255,255,0.14)'} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <T s={{ fontSize: 15, fontWeight: 600, color: isOn ? '#000' : '#fff', letterSpacing: '-0.23px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t}</T>
                  <T s={{ fontSize: 13, color: isOn ? 'rgba(60,60,67,0.6)' : 'rgba(255,255,255,0.65)', letterSpacing: '-0.08px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{subs[i]}</T>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (kind === 'm3-qs' || kind === 'm3-qqs') {
    const compact = kind === 'm3-qqs';
    const onBg = str(spec, 'onBg', '#d0bcff'), onFg = str(spec, 'onFg', '#381e72');
    const pad = 16, gap = 8;
    const tw = (w - pad * 2 - gap) / 2;
    const notif = pipes(spec, 'notif');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: pad, gap: 12, borderRadius: 28, background: '#141218', color: '#e6e0e9' })}>
        <div className="flex items-end" style={{ padding: '0 4px', gap: 8 }}>
          <T s={{ fontSize: compact ? 36 : 20, lineHeight: compact ? '40px' : '24px', flex: 1, ...TAB }}>{str(spec, 'time', '9:41')}</T>
          <T s={{ fontSize: 14, color: '#cac4d0' }}>{str(spec, 'date', 'Tue, Oct 27')}</T>
          {!compact && <IB_ name="Settings" size={18} color="#cac4d0" />}
        </div>
        {compact ? (
          <div data-m="tiles" className="flex" style={{ gap: 6 }}>
            {icons.map((ic, i) => (
              <span key={ic} className="flex flex-1 items-center justify-center" style={{ height: 56, borderRadius: on.includes(i) ? 18 : 28, background: on.includes(i) ? onBg : '#2b2930', color: on.includes(i) ? onFg : '#e6e0e9' }}><Icon name={ic} size={22} /></span>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap" style={{ gap }}>
            {titles.map((t, i) => {
              const isOn = on.includes(i);
              return (
                <div key={t} data-m={i === 0 ? 'tile' : undefined} className="flex items-center" style={{ width: tw, height: 72, padding: '0 12px', gap: 10, borderRadius: isOn ? 24 : 36, background: isOn ? onBg : '#2b2930', color: isOn ? onFg : '#e6e0e9' }}>
                  <IB_ name={icons[i] ?? 'Wifi'} size={20} box={40} r={isOn ? 14 : 20} bg={isOn ? 'rgba(56,30,114,0.12)' : 'rgba(255,255,255,0.06)'} />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <T s={{ fontSize: 15, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis' }}>{t}</T>
                    <T s={{ fontSize: 13, opacity: 0.8, overflow: 'hidden', textOverflow: 'ellipsis' }}>{subs[i]}</T>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <span className="flex items-center overflow-hidden" style={{ height: 48, borderRadius: 24, background: '#2b2930' }}>
          <span className="flex items-center" style={{ height: 48, width: `${num(spec, 'brightness', 0.62) * 100}%`, borderRadius: 24, background: onBg, color: onFg, paddingLeft: 16 }}><Icon name="SunDim" size={22} /></span>
        </span>
        {compact && notif.length > 0 && (
          <div className="flex flex-col" style={{ gap: 2 }}>
            {notif.map((n, i) => {
              const [app, h, b] = n.split('~');
              return (
                <div key={n} className="flex items-start" style={{ gap: 12, padding: 14, background: '#211f26', borderRadius: i === 0 ? '20px 20px 4px 4px' : '4px 4px 20px 20px' }}>
                  <IB_ name={['MessageSquare', 'Calendar'][i % 2]} size={16} box={32} r={16} color="#381e72" bg={onBg} />
                  <div className="flex flex-1 flex-col" style={{ gap: 2 }}>
                    <span className="flex items-center" style={{ gap: 6 }}><T s={{ fontSize: 12, color: '#cac4d0' }}>{app}</T></span>
                    <T s={{ fontSize: 15, fontWeight: 500 }}>{h}</T>
                    <T s={{ fontSize: 14, color: '#cac4d0', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b}</T>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // m3-home: Google Home device tiles
  const pad = 16, gap = 8;
  const tw = (w - pad * 2 - gap) / 2;
  const rooms = pipes(spec, 'rooms');
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { padding: `8px ${pad}px ${pad}px`, gap: 14, borderRadius: 28, background: '#f8f9ff', color: '#191c20', fontFamily: "'Google Sans', 'Roboto', system-ui, sans-serif" })}>
      <div className="flex items-center" style={{ height: 48, gap: 8 }}>
        <T s={{ fontSize: 22, flex: 1 }}>{str(spec, 'home', 'Home')}</T>
        <IB_ name="Plus" size={22} box={40} color="#44474e" />
        <span className="flex items-center justify-center" style={{ width: 32, height: 32, borderRadius: 16, background: '#7c4dff' }}><T s={{ fontSize: 12, fontWeight: 500, color: '#fff' }}>KS</T></span>
      </div>
      {rooms.length > 0 && (
        <div className="flex" style={{ gap: 8, overflow: 'hidden' }}>
          {rooms.map((r, i) => (
            <span key={r} className="flex shrink-0 items-center" style={{ height: 32, padding: '0 14px', borderRadius: 16, background: i === 1 ? '#d7e3ff' : undefined, boxShadow: i === 1 ? undefined : 'inset 0 0 0 1px #c4c6d0' }}><T s={{ fontSize: 14, fontWeight: 500, color: i === 1 ? '#001b3e' : '#44474e' }}>{r}</T></span>
          ))}
        </div>
      )}
      <T s={{ fontSize: 16, fontWeight: 500, color: '#44474e' }}>{title || 'Living room'}</T>
      <div className="flex flex-wrap" style={{ gap }}>
        {titles.map((t, i) => {
          const isOn = on.includes(i);
          const tint = tints[i] ?? '#ffdea8';
          return (
            <div key={t} data-m={i === 0 ? 'tile' : undefined} className="flex flex-col" style={{ width: tw, height: 104, padding: 14, borderRadius: isOn ? 28 : 20, background: isOn ? tint : '#e7e8ee' }}>
              <div className="flex items-center">
                <IB_ name={icons[i] ?? 'Lightbulb'} size={22} color={isOn ? '#2c1600' : '#44474e'} />
                <span className="flex-1" />
                {isOn && i === 0 && <T s={{ fontSize: 12, fontWeight: 500, color: '#2c1600' }}>80%</T>}
              </div>
              <span className="flex-1" />
              <T s={{ fontSize: 15, fontWeight: 500 }}>{t}</T>
              <T s={{ fontSize: 13, color: isOn ? '#3e2e00' : '#44474e' }}>{subs[i]}</T>
              {isOn && i === 0 && <span className="flex" style={{ height: 4, borderRadius: 2, marginTop: 6, background: 'rgba(44,22,0,0.15)' }}><span style={{ width: '80%', borderRadius: 2, background: '#2c1600' }} /></span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
// #endregion TileR

/* ------------------------------------------------------------------ */
/* Time picker                                                         */
/* ------------------------------------------------------------------ */

function Wheel({ cols, dark, w }: { cols: { items: string[]; sel: number; width: number; wrap?: boolean; align?: 'left' | 'right' | 'center' }[]; dark?: boolean; w: number }) {
  const ih = 34;
  return (
    <div data-m="wheel" className="relative flex justify-center" style={{ width: w, height: ih * 7, overflow: 'hidden' }}>
      <span className="absolute" style={{ left: 8, right: 8, top: ih * 3, height: ih, borderRadius: 8, background: dark ? 'rgba(118,118,128,0.24)' : IFILL }} />
      {cols.map((c, ci) => (
        <div key={ci} className="relative flex flex-col" style={{ width: c.width }}>
          {Array.from({ length: 7 }, (_, r) => {
            const d = r - 3;
            let idx = c.sel + d;
            if (c.wrap) idx = (idx + c.items.length) % c.items.length;
            const t = idx >= 0 && idx < c.items.length ? c.items[idx] : '';
            const a = Math.abs(d);
            return (
              <span key={r} style={{ height: ih, lineHeight: `${ih}px`, textAlign: c.align ?? 'center', fontSize: a === 0 ? 23 : 21, color: dark ? '#fff' : '#000', opacity: [1, 0.45, 0.28, 0.15][a], transform: `perspective(300px) rotateX(${-d * 16}deg) scaleY(${1 - a * 0.06})`, padding: '0 6px', fontVariantNumeric: 'tabular-nums' }}>
                {t}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function Dial({ sel, size = 256, ring24, color = P, face = SCHH, sel24 }: { sel: number; size?: number; ring24?: boolean; color?: string; face?: string; sel24?: boolean }) {
  const c = size / 2;
  const outer = c - 24;
  const inner = c - 60;
  const pos = (i: number, r: number) => ({ x: c + r * Math.sin((i * Math.PI) / 6), y: c - r * Math.cos((i * Math.PI) / 6) });
  const idx = sel % 12;
  const selR = sel24 ? inner : outer;
  const p = pos(idx, selR);
  const outerLabels = Array.from({ length: 12 }, (_, i) => (i === 0 ? '12' : String(i)));
  const innerLabels = Array.from({ length: 12 }, (_, i) => (i === 0 ? '00' : String(i + 12)));
  return (
    <span data-m="dial" className="relative block shrink-0" style={{ width: size, height: size, borderRadius: c, background: face }}>
      <svg className="absolute" width={size} height={size} style={{ left: 0, top: 0 }}>
        <line x1={c} y1={c} x2={p.x} y2={p.y} stroke={color} strokeWidth={2} />
        <circle cx={c} cy={c} r={4} fill={color} />
        <circle cx={p.x} cy={p.y} r={24} fill={color} />
      </svg>
      {outerLabels.map((l, i) => {
        const q = pos(i, outer);
        const isSel = !sel24 && i === idx;
        return <span key={'o' + i} className="absolute flex items-center justify-center" style={{ left: q.x - 24, top: q.y - 24, width: 48, height: 48, fontSize: 16, color: isSel ? '#fff' : ON }}>{l}</span>;
      })}
      {ring24 &&
        innerLabels.map((l, i) => {
          const q = pos(i, inner);
          const isSel = sel24 && i === idx;
          return <span key={'i' + i} className="absolute flex items-center justify-center" style={{ left: q.x - 24, top: q.y - 24, width: 48, height: 48, fontSize: 14, color: isSel ? '#fff' : ONV }}>{l}</span>;
        })}
    </span>
  );
}

// #region TimePickerR
/**
 * kind: slots (Calendly grid) · dropdown (Google Calendar end-time list) · segments (typed hh:mm field)
 *       ios-wheel · ios-compact (Health sleep schedule pills) · ios-alarm (Clock “Add Alarm”, dark)
 *       m3-dial (12h dial dialog) · m3-input (keyboard entry) · m3-24 (24h dial with inner ring)
 */
export function TimePickerR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'slots');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#0069ff');
  const hour = num(spec, 'hour', 7), minute = num(spec, 'minute', 30);
  const pm = bool(spec, 'pm');
  const slots = pipes(spec, 'slots');
  const sel = num(spec, 'selected', 0);
  const disabled = nums(spec, 'disabled');
  const title = str(spec, 'title');
  const mm = String(minute).padStart(2, '0');

  if (kind === 'slots') {
    const w = num(spec, 'width', 420);
    const pad = 20, gap = 8;
    const sw = (w - pad * 2 - gap * 2) / 3;
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { ...wCard({ borderRadius: 14 }, 'pop'), color: '#1a1a1a', ...UI })}>
        <div className="flex items-center" style={{ gap: 12, padding: `16px ${pad}px`, borderBottom: `1px solid ${HAIR}` }}>
          <span className="flex items-center justify-center" style={{ width: 40, height: 40, borderRadius: 20, background: 'linear-gradient(135deg,#f6d365,#fda085)', flexShrink: 0 }}><T s={{ fontSize: 14, fontWeight: 600, color: '#fff' }}>MR</T></span>
          <div className="flex flex-1 flex-col" style={{ gap: 2 }}>
            <T s={{ fontSize: 12.5, color: SUB }}>{str(spec, 'host', 'Maya Rao · Ledger')}</T>
            <T s={{ fontSize: 15, fontWeight: 600, ...HEAD }}>{str(spec, 'event', 'Product walkthrough')}</T>
          </div>
          <div className="flex flex-col items-end" style={{ gap: 3 }}>
            <span className="flex items-center" style={{ gap: 4, color: SUB }}><IB_ name="Clock" size={12} /><T s={{ fontSize: 12, color: SUB }}>30 min</T></span>
            <span className="flex items-center" style={{ gap: 4, color: SUB }}><IB_ name="Video" size={12} /><T s={{ fontSize: 12, color: SUB }}>Google Meet</T></span>
          </div>
        </div>
        <div className="flex flex-col" style={{ gap: 4, padding: `16px ${pad}px 12px` }}>
          <T s={{ fontSize: 15, fontWeight: 600, ...HEAD }}>{title}</T>
          <span className="flex items-center" style={{ gap: 5, color: SUB }}>
            <IB_ name="Globe" size={13} />
            <T s={{ fontSize: 12.5, color: INK2 }}>{str(spec, 'tz')}</T>
            <IB_ name="ChevronDown" size={13} />
          </span>
        </div>
        <div data-m="slots" className="flex flex-wrap" style={{ gap, padding: `0 ${pad}px 16px` }}>
          {slots.map((s, i) => {
            const off = disabled.includes(i);
            if (i === sel) {
              return (
                <div key={s} data-m="selected" className="flex" style={{ width: sw * 2 + gap, gap: 6 }}>
                  <span className="flex flex-1 items-center justify-center" style={{ height: 44, borderRadius: 8, background: '#5c5c5c' }}><T s={{ fontSize: 14, fontWeight: 600, color: '#fff', ...TAB }}>{s}</T></span>
                  <span className="flex flex-1 items-center justify-center" style={{ height: 44, borderRadius: 8, background: accent, boxShadow: `0 4px 10px ${alpha(accent, 0.3)}` }}><T s={{ fontSize: 14, fontWeight: 600, color: '#fff' }}>Next</T></span>
                </div>
              );
            }
            return (
              <span key={s} className="flex items-center justify-center" style={{ width: sw, height: 44, borderRadius: 8, background: off ? '#f2f4f7' : '#fff', boxShadow: off ? undefined : `inset 0 0 0 1px ${alpha(accent, 0.45)}` }}>
                <T s={{ fontSize: 14, fontWeight: 600, color: off ? MUTE : accent, textDecoration: off ? 'line-through' : undefined, ...TAB }}>{s}</T>
              </span>
            );
          })}
        </div>
        <div className="flex items-center" style={{ gap: 8, padding: `12px ${pad}px`, borderTop: `1px solid ${HAIR}`, background: SURF_W, borderRadius: '0 0 14px 14px' }}>
          <IB_ name="CalendarCheck" size={14} color="#079455" />
          <T s={{ fontSize: 12.5, color: INK2, flex: 1, ...TAB }}>{str(spec, 'summary')}</T>
          <T s={{ fontSize: 12.5, color: SUB }}>No conflicts</T>
        </div>
      </div>
    );
  }

  if (kind === 'dropdown') {
    const w = num(spec, 'width', 400);
    const durs = pipes(spec, 'durations');
    const GT = '#1f1f1f', GS = '#444746';
    const chip = (t: string, on?: boolean) => (
      <span className="flex items-center" style={{ height: 36, padding: '0 10px', borderRadius: 4, background: on ? '#fff' : '#f1f3f4', boxShadow: on ? `inset 0 0 0 2px ${accent}` : undefined }}>
        <T s={{ fontSize: 14, color: GT, ...TAB }}>{t}</T>
      </span>
    );
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '16px 16px 20px', gap: 10, borderRadius: 14, background: '#fff', boxShadow: `0 0 0 1px ${HAIR}, 0 4px 12px -4px rgba(16,24,40,0.08)`, color: GT, fontFamily: "'Google Sans', 'Roboto', system-ui, sans-serif" })}>
        <div className="flex items-center" style={{ gap: 12, paddingBottom: 6, borderBottom: `2px solid ${accent}` }}>
          <T s={{ fontSize: 22, flex: 1 }}>{str(spec, 'event', 'Design review')}</T>
        </div>
        <div className="flex items-center" style={{ gap: 6, paddingTop: 4 }}>
          <IB_ name="Clock" size={18} color={GS} s={{ marginRight: 6 }} />
          {chip(str(spec, 'date'))}
          {chip(str(spec, 'start'))}
          <T s={{ fontSize: 14, color: GS }}>–</T>
          {chip(slots[sel] ?? '', true)}
        </div>
        <div className="relative flex" style={{ paddingLeft: 30 }}>
          <div className="flex flex-col" style={{ width: 230, marginLeft: 'auto', padding: '8px 0', borderRadius: 4, background: '#fff', boxShadow: '0 1px 3px rgba(60,64,67,0.3), 0 4px 8px 3px rgba(60,64,67,0.15)' }}>
            {slots.map((s, i) => {
              const on = i === sel;
              return (
                <span key={s} data-m={on ? 'option' : undefined} className="flex items-center" style={{ height: 36, padding: '0 16px', gap: 8, background: on ? '#e8f0fe' : undefined }}>
                  <T s={{ fontSize: 14, color: on ? '#174ea6' : GT, fontWeight: on ? 500 : 400, ...TAB }}>{s}</T>
                  <T s={{ fontSize: 13, color: on ? '#174ea6' : GS, ...TAB }}>{durs[i]}</T>
                </span>
              );
            })}
          </div>
        </div>
        <div className="flex items-center" style={{ gap: 12, paddingLeft: 30 }}>
          <span className="flex items-center" style={{ gap: 6 }}><span style={{ width: 16, height: 16, borderRadius: 2, boxShadow: `inset 0 0 0 2px ${GS}` }} /><T s={{ fontSize: 14, color: GS }}>All day</T></span>
          <T s={{ fontSize: 14, color: accent, fontWeight: 500 }}>Time zone</T>
          <span className="flex-1" />
          <T s={{ fontSize: 13, color: GS }}>{str(spec, 'freeHint', 'Everyone is free')}</T>
        </div>
      </div>
    );
  }

  if (kind === 'segments') {
    const w = num(spec, 'width', 380);
    const chips = pipes(spec, 'chips');
    const seg = (t: string, on: boolean) => (
      <span className="flex items-center justify-center" style={{ minWidth: 26, height: 24, padding: '0 3px', borderRadius: 5, background: on ? alpha(accent, 0.14) : undefined }}>
        <T s={{ fontSize: 15, fontWeight: 500, color: on ? accent : INK, ...TAB }}>{t}</T>
      </span>
    );
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { ...wCard({ borderRadius: 12 }), color: INK, ...UI })}>
        <div className="flex items-center" style={{ gap: 12, padding: '16px 20px', borderBottom: `1px solid ${HAIR}` }}>
          <IB_ name="BellRing" size={16} box={32} r={8} color={accent} bg={alpha(accent, 0.1)} />
          <div className="flex flex-1 flex-col">
            <T s={{ fontSize: 14, fontWeight: 600, ...HEAD }}>{title}</T>
            <T s={{ fontSize: 12.5, color: SUB }}>{str(spec, 'subtitle', 'Nudges you to log the day’s expenses')}</T>
          </div>
          <span className="flex items-center" style={{ width: 30, height: 18, borderRadius: 9, padding: 2, background: accent, justifyContent: 'flex-end' }}><span style={{ width: 14, height: 14, borderRadius: 7, background: '#fff', boxShadow: '0 1px 2px rgba(16,24,40,0.2)' }} /></span>
        </div>
        <div className="flex flex-col" style={{ gap: 8, padding: '16px 20px' }}>
          <T s={{ fontSize: 13, fontWeight: 500, color: INK2 }}>Time</T>
          <div className="flex items-center" style={{ gap: 8 }}>
            <div data-m="field" className="flex flex-1 items-center" style={{ height: 40, gap: 6, padding: '0 10px', borderRadius: 8, background: '#fff', boxShadow: `${focusRing(accent)}, inset 0 1px 2px rgba(16,24,40,0.04)` }}>
              <IB_ name="Clock" size={15} color={SUB} />
              {seg(String(hour).padStart(2, '0'), true)}
              <T s={{ fontSize: 15, color: MUTE }}>:</T>
              {seg(mm, false)}
              {seg(pm ? 'PM' : 'AM', false)}
              <span className="flex-1" />
              <span className="flex flex-col" style={{ color: MUTE }}><Icon name="ChevronUp" size={11} /><Icon name="ChevronDown" size={11} /></span>
            </div>
            <span className="flex items-center" style={{ height: 40, gap: 6, padding: '0 10px', borderRadius: 8, boxShadow: `0 0 0 1px ${HAIR2}, 0 1px 2px rgba(16,24,40,0.05)` }}>
              <T s={{ fontSize: 13.5, fontWeight: 500, color: INK2 }}>{str(spec, 'tz', 'IST')}</T>
              <IB_ name="ChevronDown" size={14} color={SUB} />
            </span>
          </div>
          <span className="flex items-center" style={{ gap: 5 }}>
            <T s={{ fontSize: 12, color: SUB }}>Type, or use</T>
            <Kbd>↑</Kbd><Kbd>↓</Kbd>
            <T s={{ fontSize: 12, color: SUB }}>to adjust ·</T>
            <Kbd>tab</Kbd>
            <T s={{ fontSize: 12, color: SUB }}>next part</T>
          </span>
          <div className="flex flex-wrap" style={{ gap: 6, paddingTop: 4 }}>
            {chips.map((c, i) => (
              <span key={c} className="flex items-center" style={{ height: 26, padding: '0 10px', borderRadius: 13, background: i === 0 ? alpha(accent, 0.08) : '#fff', boxShadow: `inset 0 0 0 1px ${i === 0 ? alpha(accent, 0.3) : HAIR2}` }}>
                <T s={{ fontSize: 12, fontWeight: 500, color: i === 0 ? accent : INK2, ...TAB }}>{c}</T>
              </span>
            ))}
          </div>
        </div>
        <div className="flex items-center" style={{ gap: 6, padding: '12px 20px', borderTop: `1px solid ${HAIR}`, background: SURF_W, borderRadius: '0 0 12px 12px' }}>
          <IB_ name="CalendarClock" size={14} color={SUB} />
          <T s={{ fontSize: 12.5, color: INK2, ...TAB }}>{str(spec, 'next', 'Next: tomorrow at 9:30 AM')}</T>
        </div>
      </div>
    );
  }

  if (kind === 'ios-wheel' || kind === 'ios-alarm') {
    const dark = kind === 'ios-alarm';
    const w = num(spec, 'width', 360);
    const hours = Array.from({ length: 12 }, (_, i) => String(i + 1));
    const mins = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));
    const wheel = (
      <Wheel
        w={w - 32}
        dark={dark}
        cols={[
          { items: hours, sel: hour - 1, width: 64, wrap: true, align: 'right' },
          { items: mins, sel: minute, width: 64, wrap: true },
          { items: ['AM', 'PM'], sel: pm ? 1 : 0, width: 64, align: 'left' },
        ]}
      />
    );
    if (dark) {
      const rows = pipes(spec, 'rows');
      return (
        <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '6px 16px 24px', gap: 12, background: '#1c1c1e', color: '#fff', borderRadius: '38px 38px 0 0', letterSpacing: '-0.43px' })}>
          <span style={{ width: 36, height: 5, borderRadius: 3, background: 'rgba(235,235,245,0.3)', alignSelf: 'center' }} />
          <div className="flex items-center" style={{ height: 48, gap: 8 }}>
            <IB_ name="X" size={17} sw={2.4} box={36} r={18} color="#fff" bg="rgba(118,118,128,0.24)" />
            <span className="flex flex-1 justify-center"><T s={{ fontSize: 17, fontWeight: 600 }}>Add Alarm</T></span>
            <IB_ name="Check" size={18} sw={2.6} box={36} r={18} color="#000" bg={accent} s={{ boxShadow: `0 2px 10px ${alpha(accent, 0.4)}` }} />
          </div>
          <div className="flex justify-center">{wheel}</div>
          <IosGroup dark>
            {rows.map((r) => {
              const [a, b] = r.split('~').map((s) => s.trim());
              return (
                <IosRow key={r} dark>
                  <T s={{ flex: 1 }}>{a}</T>
                  <T s={{ color: 'rgba(235,235,245,0.6)' }}>{b}</T>
                  <IB_ name="ChevronRight" size={15} color="rgba(235,235,245,0.3)" sw={2.8} />
                </IosRow>
              );
            })}
            <IosRow dark last>
              <T s={{ flex: 1 }}>Snooze</T>
              <IosToggle on />
            </IosRow>
          </IosGroup>
          <T s={{ fontSize: 13, color: 'rgba(235,235,245,0.6)', padding: '0 16px', letterSpacing: '-0.08px' }}>{str(spec, 'footer', 'Alarm in 8 hours 52 minutes')}</T>
        </div>
      );
    }
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '0 16px 20px', gap: 14, background: IBG, letterSpacing: '-0.43px' })}>
        <div className="flex items-center" style={{ height: 52, gap: 8 }}>
          <T s={{ fontSize: 17, color: accent }}>Cancel</T>
          <span className="flex flex-1 justify-center"><T s={{ fontSize: 17, fontWeight: 600 }}>Details</T></span>
          <T s={{ fontSize: 17, fontWeight: 600, color: accent }}>Done</T>
        </div>
        <div className="flex flex-col overflow-hidden" style={{ borderRadius: 12, background: '#fff' }}>
          <IosRow inset={57}>
            <IosIconBox icon="Calendar" color="#ff3b30" />
            <div className="flex flex-1 flex-col" style={{ padding: '7px 0' }}>
              <T>Date</T>
              <T s={{ fontSize: 13, color: accent, letterSpacing: '-0.08px' }}>{str(spec, 'dateLabel', 'Tomorrow')}</T>
            </div>
            <IosToggle on />
          </IosRow>
          <IosRow inset={57}>
            <IosIconBox icon="Clock" color={IB} />
            <div className="flex flex-1 flex-col" style={{ padding: '7px 0' }}>
              <T>{title || 'Time'}</T>
              <T s={{ fontSize: 13, color: accent, letterSpacing: '-0.08px', ...TAB }}>{`${hour}:${mm} ${pm ? 'PM' : 'AM'}`}</T>
            </div>
            <IosToggle on />
          </IosRow>
          <div className="flex justify-center" style={{ padding: '4px 0 8px' }}>{wheel}</div>
          <span style={{ height: 0.5, background: ISEP, marginLeft: 57 }} />
          <IosRow last inset={57}>
            <IosIconBox icon="Repeat" color="#8e8e93" />
            <T s={{ flex: 1 }}>Repeat</T>
            <T s={{ color: ISUB }}>Weekdays</T>
            <IB_ name="ChevronsUpDown" size={15} color="rgba(60,60,67,0.3)" sw={2.4} />
          </IosRow>
        </div>
      </div>
    );
  }

  if (kind === 'ios-compact') {
    const rows = pipes(spec, 'rows');
    const active = num(spec, 'active', 0);
    const icons = list(spec, 'icons');
    const w = num(spec, 'width', 360);
    const bars = 24;
    const from = num(spec, 'bedHour', 22.5), to = num(spec, 'wakeHour', 6.5);
    const startH = 18;
    const x = (h: number) => ((((h - startH) + 24) % 24) / 16) * 100;
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '0 16px 20px', gap: 14, background: IBG, letterSpacing: '-0.43px' })}>
        <div className="flex items-center" style={{ height: 52, gap: 8 }}>
          <span className="flex items-center" style={{ height: 36, padding: '0 12px 0 6px', gap: 2, borderRadius: 18, background: 'rgba(255,255,255,0.8)', boxShadow: '0 0 0 0.5px rgba(0,0,0,0.06), 0 2px 8px rgba(0,0,0,0.06)' }}>
            <Icon name="ChevronLeft" size={22} strokeWidth={2.4} />
            <T s={{ fontSize: 17 }}>Sleep</T>
          </span>
        </div>
        <div className="flex flex-col" style={{ padding: 16, gap: 10, borderRadius: 14, background: '#fff' }}>
          <div className="flex items-center" style={{ gap: 6 }}>
            <IB_ name="BedDouble" size={16} color={accent} />
            <T s={{ fontSize: 15, fontWeight: 600, color: accent, flex: 1, letterSpacing: '-0.23px' }}>Every Weekday</T>
            <T s={{ fontSize: 15, color: '#8e8e93', letterSpacing: '-0.23px', ...TAB }}>8 hr</T>
          </div>
          <div className="relative flex" style={{ height: 28, borderRadius: 14, background: IFILL }}>
            <span className="absolute flex items-center justify-between" style={{ left: `${x(from)}%`, width: `${x(to) - x(from)}%`, top: 0, bottom: 0, padding: '0 3px', borderRadius: 14, background: accent }}>
              <span className="flex items-center justify-center" style={{ width: 22, height: 22, borderRadius: 11, background: '#fff', color: accent }}><Icon name="Bed" size={13} /></span>
              <span className="flex items-center justify-center" style={{ width: 22, height: 22, borderRadius: 11, background: '#fff', color: accent }}><Icon name="AlarmClock" size={13} /></span>
            </span>
          </div>
          <div className="flex">
            {['6 PM', '10 PM', '2 AM', '6 AM', '10 AM'].map((l, i, a) => <span key={l} className="flex flex-1" style={{ justifyContent: i === 0 ? 'flex-start' : i === a.length - 1 ? 'flex-end' : 'center' }}><T s={{ fontSize: 11, color: '#8e8e93', letterSpacing: 0 }}>{l}</T></span>)}
          </div>
          {bars < 0 && null}
        </div>
        <IosGroup header={str(spec, 'header', 'Schedule')} footer={str(spec, 'footer')}>
          {rows.map((r, i) => {
            const [a, b] = r.split('~').map((s) => s.trim());
            return (
              <IosRow key={r} m={i === active ? 'row' : undefined} inset={icons[i] ? 52 : 16}>
                {icons[i] && <IB_ name={icons[i]} size={20} color={accent} box={24} />}
                <T s={{ flex: 1 }}>{a}</T>
                <span className="flex items-center" style={{ height: 34, padding: '0 11px', borderRadius: 8, background: i === active ? alpha(accent, 0.12) : IFILL }}><T s={{ fontSize: 17, color: i === active ? accent : '#000', ...TAB }}>{b}</T></span>
              </IosRow>
            );
          })}
          <IosRow last>
            <T s={{ flex: 1 }}>Wake Up Alarm</T>
            <IosToggle on />
          </IosRow>
        </IosGroup>
      </div>
    );
  }

  // Material 3 dial / input
  const input = kind === 'm3-input';
  const h24 = kind === 'm3-24';
  const hh = h24 ? String(hour).padStart(2, '0') : String(hour);
  const box = (t: string, on: boolean, lbl?: string, lblColor?: string) => (
    <span className="flex flex-col" style={{ gap: 7 }}>
      <span className="flex items-center justify-center" style={{ width: h24 ? 114 : 96, height: input ? 72 : 80, borderRadius: 8, background: on ? PC : SCHH, color: on ? ONPC : ON, boxShadow: on && input ? `inset 0 0 0 2px ${accent}` : undefined }}>
        <T s={{ fontSize: input ? 45 : 57, lineHeight: '64px', ...TAB }}>{t}</T>
        {on && input && <span style={{ width: 2, height: 44, marginLeft: 2, background: accent }} />}
      </span>
      {lbl && <T s={{ fontSize: 12, color: lblColor ?? ONV, letterSpacing: '0.4px' }}>{lbl}</T>}
    </span>
  );
  return (
    <div data-m-root className="flex flex-col items-center justify-center" style={root(platform, 376, { padding: '28px 24px', background: 'rgba(29,27,32,0.32)', borderRadius: 20 })}>
      <div className="flex flex-col" style={{ width: 328, padding: 24, gap: input ? 20 : 24, borderRadius: 28, background: SCHH, color: ON, boxShadow: shadow(spec) }}>
        <T s={{ fontSize: 12, fontWeight: 500, color: ONV, letterSpacing: '0.5px' }}>{input ? 'Enter time' : 'Select time'}</T>
        <div data-m="display" className="flex items-start">
          {box(hh, true, input ? 'Hour' : undefined, input ? accent : undefined)}
          <span className="flex items-center justify-center" style={{ width: 24, height: input ? 72 : 80 }}><T s={{ fontSize: 57, lineHeight: '64px' }}>:</T></span>
          {box(mm, false, input ? 'Minute' : undefined)}
          {!h24 && (
            <span className="flex flex-col overflow-hidden" style={{ marginLeft: 12, width: 52, height: input ? 72 : 80, borderRadius: 8, boxShadow: `inset 0 0 0 1px ${OUT}` }}>
              {['AM', 'PM'].map((p, i) => {
                const onp = (i === 1) === pm;
                return (
                  <span key={p} className="flex flex-1 items-center justify-center" style={{ background: onp ? '#ffd8e4' : undefined, borderTop: i ? `1px solid ${OUT}` : undefined }}>
                    <T s={{ fontSize: 16, fontWeight: 500, color: onp ? '#633b48' : ONV }}>{p}</T>
                  </span>
                );
              })}
            </span>
          )}
        </div>
        {!input && (
          <div className="flex justify-center">
            <Dial sel={hour} ring24={h24} sel24={h24 && (hour === 0 || hour > 12)} color={accent} face={SCH} />
          </div>
        )}
        <div className="flex items-center" style={{ margin: '0 -12px -8px' }}>
          <IB_ name={input ? 'Clock' : 'Keyboard'} size={24} box={48} color={ONV} />
          <span className="flex-1" />
          <M3Btn color={accent}>Cancel</M3Btn>
          <M3Btn color={accent}>OK</M3Btn>
        </div>
      </div>
    </div>
  );
}
// #endregion TimePickerR

/* ------------------------------------------------------------------ */

export const RENDERERS_CONTROLS2: Record<string, ComponentType<RenderProps>> = {
  'color-picker': ColorPickerR,
  'date-picker': DatePickerR,
  fab: FabR,
  radio: RadioR,
  rating: RatingR,
  slider: SliderR,
  stepper: StepperR,
  tabs: TabsR,
  tile: TileR,
  'time-picker': TimePickerR,
};
