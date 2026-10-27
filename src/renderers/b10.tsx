/**
 * Batch 10 — overlays: popover, context menu, hover card, inspector panel, modal wizard, cookie
 * consent, paywall, review prompt, permission prompt and share menu. Every overlay is drawn on top
 * of the screen it belongs to (dimmed or not, as the platform does it). Brands, people, products and
 * domains are fictional.
 */
import type { ComponentType, CSSProperties, ReactNode } from 'react';
import { PLATFORM_FONT } from '../lib/platform';
import type { ComponentSpec, Platform } from '../types';
import { Icon, alpha, bool, num, str, type RenderProps } from './util';

/** `|`-separated list that keeps empty entries so position i always belongs to item i. */
const pipes = (spec: ComponentSpec, key: string): string[] => {
  const raw = str(spec, key);
  return raw ? raw.split('|').map((s) => s.trim()) : [];
};
/** `a::b::c` record inside a pipe list. */
const parts = (s: string): string[] => s.split('::').map((x) => x.trim());
const recs = (spec: ComponentSpec, key: string) => pipes(spec, key).map(parts);

const INK = '#101828';
const SUB = '#667085';
const LINE = '#eaecf0';
const FAINT = '#98a2b3';
const IOS_BLUE = '#007aff';
const IOS_BG = '#f2f2f7';
const IOS_SEP = 'rgba(60,60,67,0.18)';
const IOS_SUB = 'rgba(60,60,67,0.6)';
const IOS_RED = '#ff3b30';
const M = {
  primary: '#6750a4',
  onSurface: '#1d1b20',
  onVar: '#49454f',
  surface: '#fef7ff',
  sc: '#f3edf7',
  scl: '#f7f2fa',
  sch: '#ece6f0',
  schh: '#e6e0e9',
  sec: '#e8def8',
  onSec: '#1d192b',
  outline: '#79747e',
  outlineVar: '#cac4d0',
  primCont: '#eaddff',
  onPrimCont: '#21005d',
  tert: '#7d5260',
  tertCont: '#ffd8e4',
  onTertCont: '#31111d',
  error: '#b3261e',
};

const glass = (dark = false, a = 0.62): CSSProperties =>
  dark
    ? { background: `rgba(30,30,34,${a * 0.9})`, backdropFilter: 'blur(20px) saturate(180%)', WebkitBackdropFilter: 'blur(20px) saturate(180%)', border: '1px solid rgba(255,255,255,0.12)', boxShadow: '0 18px 40px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.16)' }
    : { background: `rgba(255,255,255,${a})`, backdropFilter: 'blur(20px) saturate(180%)', WebkitBackdropFilter: 'blur(20px) saturate(180%)', border: '1px solid rgba(255,255,255,0.7)', boxShadow: '0 18px 40px rgba(15,23,42,0.18), inset 0 1px 0 rgba(255,255,255,0.6)' };

const AURORA = 'radial-gradient(120% 80% at 10% 0%, #c7d2fe 0%, transparent 55%), radial-gradient(90% 70% at 100% 20%, #fbcfe8 0%, transparent 55%), radial-gradient(100% 80% at 50% 110%, #a7f3d0 0%, transparent 60%), #f8fafc';
const AURORA_DARK = 'radial-gradient(110% 70% at 0% 0%, rgba(99,102,241,0.55) 0%, transparent 55%), radial-gradient(90% 70% at 100% 30%, rgba(236,72,153,0.38) 0%, transparent 55%), radial-gradient(100% 70% at 50% 110%, rgba(20,184,166,0.35) 0%, transparent 60%), #07080d';
const mesh = (a: string, b: string, c: string, base: string) =>
  `radial-gradient(110% 80% at 0% 0%, ${a} 0%, transparent 60%), radial-gradient(90% 80% at 100% 10%, ${b} 0%, transparent 60%), radial-gradient(120% 80% at 50% 110%, ${c} 0%, transparent 60%), ${base}`;

const one: CSSProperties = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 };

/* ------------------------------------------------------------------ */
/* Frames                                                              */
/* ------------------------------------------------------------------ */

function StatusBar({ p, ink = '#000' }: { p: Platform; ink?: string }) {
  if (p === 'android')
    return (
      <div className="relative z-10 flex shrink-0 items-center justify-between" style={{ height: 28, padding: '0 18px', fontSize: 13, fontWeight: 500, color: ink }}>
        <span>9:30</span>
        <span className="flex items-center" style={{ gap: 5 }}>
          <Icon name="Wifi" size={14} strokeWidth={2.4} />
          <Icon name="Signal" size={14} strokeWidth={2.4} />
          <Icon name="BatteryFull" size={16} strokeWidth={2} />
        </span>
      </div>
    );
  return (
    <div className="relative z-10 flex shrink-0 items-center justify-between" style={{ height: 46, padding: '4px 28px 0 34px', fontSize: 16, fontWeight: 600, color: ink, letterSpacing: -0.2 }}>
      <span>9:41</span>
      <span className="flex items-center" style={{ gap: 6 }}>
        <Icon name="Signal" size={16} strokeWidth={2.6} />
        <Icon name="Wifi" size={16} strokeWidth={2.6} />
        <Icon name="BatteryFull" size={22} strokeWidth={1.8} />
      </span>
    </div>
  );
}

/** Phone screen root. `ink` colours the status bar and home indicator. */
function Phone({ p, w = 360, h = 700, bg, ink, children, status = true, style }: { p: Platform; w?: number; h?: number; bg?: string; ink?: string; children: ReactNode; status?: boolean; style?: CSSProperties }) {
  const c = ink ?? (p === 'ios' ? '#000' : M.onSurface);
  return (
    <div data-m-root className="relative flex flex-col overflow-hidden" style={{ width: w, height: h, borderRadius: p === 'ios' ? 44 : 28, background: bg ?? (p === 'ios' ? '#fff' : M.surface), fontFamily: PLATFORM_FONT[p], color: p === 'ios' ? '#000' : M.onSurface, border: '1px solid #e4e4e7', ...style }}>
      {status && <StatusBar p={p} ink={c} />}
      {children}
      <div className="absolute left-1/2 z-40" style={{ bottom: 8, width: p === 'ios' ? 134 : 108, height: p === 'ios' ? 5 : 4, borderRadius: 3, transform: 'translateX(-50%)', background: c, opacity: p === 'ios' ? 1 : 0.4 }} />
    </div>
  );
}

/** Web root: a cropped app window. */
function WebRoot({ w = 460, h = 420, bg = '#fff', children, dark, style }: { w?: number; h?: number; bg?: string; children: ReactNode; dark?: boolean; style?: CSSProperties }) {
  return (
    <div data-m-root className="relative overflow-hidden" style={{ width: w, height: h, borderRadius: 14, background: bg, fontFamily: PLATFORM_FONT.web, color: dark ? '#f5f6f8' : INK, border: `1px solid ${dark ? '#1f2330' : LINE}`, ...style }}>
      {children}
    </div>
  );
}

function Scrim({ o = 0.4, color = '#0c111d', blur = 0, z = 20 }: { o?: number; color?: string; blur?: number; z?: number }) {
  return <div aria-hidden className="absolute inset-0" style={{ zIndex: z, background: alpha(color, o), backdropFilter: blur ? `blur(${blur}px)` : undefined, WebkitBackdropFilter: blur ? `blur(${blur}px)` : undefined }} />;
}

/** Popover arrow: a rotated square sharing the panel's fill and border. */
function Arrow({ side = 'top', at, bg, border = 'transparent', size = 12 }: { side?: 'top' | 'bottom' | 'left' | 'right'; at: number; bg: string; border?: string; size?: number }) {
  const s: CSSProperties = { position: 'absolute', width: size, height: size, background: bg, transform: 'rotate(45deg)', zIndex: 1 };
  const off = -size / 2;
  if (side === 'top') Object.assign(s, { top: off, left: at - size / 2, borderLeft: `1px solid ${border}`, borderTop: `1px solid ${border}` });
  if (side === 'bottom') Object.assign(s, { bottom: off, left: at - size / 2, borderRight: `1px solid ${border}`, borderBottom: `1px solid ${border}` });
  if (side === 'left') Object.assign(s, { left: off, top: at - size / 2, borderLeft: `1px solid ${border}`, borderBottom: `1px solid ${border}` });
  if (side === 'right') Object.assign(s, { right: off, top: at - size / 2, borderRight: `1px solid ${border}`, borderTop: `1px solid ${border}` });
  return <span aria-hidden style={s} />;
}

const HUES = ['#f97316', '#8b5cf6', '#06b6d4', '#22c55e', '#ec4899', '#eab308', '#3b82f6', '#ef4444', '#14b8a6'];
const hueOf = (n: string) => HUES[[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % HUES.length];
const initials = (n: string) =>
  n
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((x) => x[0])
    .join('')
    .toUpperCase();

/** Initials avatar on a soft two-stop gradient (no photos). */
function Av({ n, s = 32, ring, style }: { n: string; s?: number; ring?: string; style?: CSSProperties }) {
  const h = hueOf(n);
  return (
    <span aria-hidden className="grid shrink-0 place-items-center" style={{ width: s, height: s, borderRadius: '50%', background: `linear-gradient(135deg, ${alpha(h, 0.55)}, ${h})`, color: '#fff', fontSize: Math.round(s * 0.38), fontWeight: 600, boxShadow: ring ? `0 0 0 2px ${ring}` : undefined, ...style }}>
      {initials(n)}
    </span>
  );
}

/** App tile: a rounded square with a glyph (fictional apps). */
function AppTile({ icon, c, s = 52, r, fg = '#fff', style }: { icon: string; c: string; s?: number; r?: number; fg?: string; style?: CSSProperties }) {
  return (
    <span aria-hidden className="grid shrink-0 place-items-center" style={{ width: s, height: s, borderRadius: r ?? Math.round(s * 0.24), background: c.startsWith('#') ? `linear-gradient(160deg, ${alpha(c, 0.82)}, ${c})` : c, color: fg, ...style }}>
      <Icon name={icon} size={Math.round(s * 0.48)} strokeWidth={2} />
    </span>
  );
}

function IosSwitch({ on, c = '#34c759', disabled }: { on: boolean; c?: string; disabled?: boolean }) {
  return (
    <span aria-hidden className="relative inline-block shrink-0" style={{ width: 51, height: 31, borderRadius: 16, background: on ? c : 'rgba(120,120,128,0.16)', opacity: disabled ? 0.5 : 1 }}>
      <span className="absolute" style={{ top: 2, left: on ? 22 : 2, width: 27, height: 27, borderRadius: '50%', background: '#fff', boxShadow: '0 3px 8px rgba(0,0,0,0.15), 0 1px 1px rgba(0,0,0,0.16)' }} />
    </span>
  );
}
function M3Switch({ on, c = M.primary, disabled }: { on: boolean; c?: string; disabled?: boolean }) {
  return (
    <span aria-hidden className="relative inline-flex shrink-0 items-center" style={{ width: 52, height: 32, borderRadius: 16, background: on ? c : M.schh, border: on ? 'none' : `2px solid ${M.outline}`, boxSizing: 'border-box', opacity: disabled ? 0.38 : 1 }}>
      <span className="absolute grid place-items-center" style={{ left: on ? 22 : 6, width: on ? 24 : 16, height: on ? 24 : 16, borderRadius: '50%', background: on ? '#fff' : M.outline, color: c }}>
        {on && <Icon name={disabled ? 'Lock' : 'Check'} size={14} strokeWidth={3} />}
      </span>
    </span>
  );
}
function WebSwitch({ on, c = INK, disabled }: { on: boolean; c?: string; disabled?: boolean }) {
  return (
    <span aria-hidden className="relative inline-block shrink-0" style={{ width: 36, height: 20, borderRadius: 10, background: on ? c : '#e4e7ec', opacity: disabled ? 0.55 : 1 }}>
      <span className="absolute" style={{ top: 2, left: on ? 18 : 2, width: 16, height: 16, borderRadius: '50%', background: '#fff', boxShadow: '0 1px 2px rgba(16,24,40,0.2)' }} />
    </span>
  );
}

/** Generic web button. */
function Btn({ children, v = 'secondary', c = INK, h = 36, style, icon }: { children?: ReactNode; v?: 'primary' | 'secondary' | 'ghost' | 'danger'; c?: string; h?: number; style?: CSSProperties; icon?: string }) {
  const base: CSSProperties = { height: h, padding: '0 14px', borderRadius: 8, fontSize: 14, fontWeight: 600, gap: 6, whiteSpace: 'nowrap' };
  const look: CSSProperties =
    v === 'primary'
      ? { background: c, color: '#fff', boxShadow: `0 1px 2px ${alpha('#101828', 0.1)}` }
      : v === 'danger'
        ? { background: '#d92d20', color: '#fff' }
        : v === 'ghost'
          ? { color: SUB }
          : { background: '#fff', color: '#344054', border: '1px solid #d0d5dd', boxShadow: '0 1px 2px rgba(16,24,40,0.05)' };
  return (
    <span className="inline-flex shrink-0 items-center justify-center" style={{ ...base, ...look, ...style }}>
      {icon && <Icon name={icon} size={16} />}
      {children}
    </span>
  );
}

/** Muted text line used to sketch the underlying screen (real words, low contrast). */
function Ghost({ children, c = SUB, s = 13, w, style }: { children: ReactNode; c?: string; s?: number; w?: number | string; style?: CSSProperties }) {
  return <div style={{ fontSize: s, color: c, width: w, ...one, ...style }}>{children}</div>;
}

/** Web app chrome behind an overlay: slim sidebar + top bar + table rows. */
function WebApp({ title, accent = INK, rows = [], actions, dark, side = true, crumb }: { title: string; accent?: string; rows?: string[][]; actions?: ReactNode; dark?: boolean; side?: boolean; crumb?: string }) {
  const ink = dark ? '#e4e7ec' : INK;
  const sub = dark ? '#8b93a3' : SUB;
  const line = dark ? 'rgba(255,255,255,0.08)' : LINE;
  return (
    <div className="absolute inset-0 flex" style={{ background: dark ? '#0d0f14' : '#fff' }}>
      {side && (
        <div className="flex shrink-0 flex-col items-center" style={{ width: 52, borderRight: `1px solid ${line}`, background: dark ? '#0a0b0f' : '#fcfcfd', paddingTop: 14, gap: 16, color: sub }}>
          <span className="grid place-items-center" style={{ width: 28, height: 28, borderRadius: 8, background: accent, color: '#fff' }}>
            <Icon name="Hexagon" size={15} strokeWidth={2.4} />
          </span>
          {['House', 'Inbox', 'LayoutGrid', 'ChartColumn', 'Settings'].map((i) => (
            <Icon key={i} name={i} size={18} />
          ))}
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center justify-between" style={{ height: 52, padding: '0 16px', borderBottom: `1px solid ${line}`, gap: 8 }}>
          <div className="flex min-w-0 items-center" style={{ gap: 6, fontSize: 14 }}>
            {crumb && <span style={{ color: sub, ...one }}>{crumb} /</span>}
            <b style={{ color: ink, fontWeight: 600, ...one }}>{title}</b>
          </div>
          <div className="flex shrink-0 items-center" style={{ gap: 8 }}>{actions}</div>
        </div>
        <div className="flex flex-col" style={{ padding: '6px 16px' }}>
          {rows.map((r, i) => (
            <div key={i} className="grid items-center" style={{ gridTemplateColumns: `minmax(0, 2fr) ${r.slice(1).map(() => 'minmax(0, 1fr)').join(' ')}`, gap: 10, height: 40, borderBottom: `1px solid ${line}`, fontSize: 13 }}>
              {r.map((c, j) => (
                <span key={j} style={{ color: j ? sub : ink, ...one }}>
                  {c}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** iOS large-title list screen behind an overlay. */
function IosScreen({ title, rows = [], back, right = 'Ellipsis', dark }: { title: string; rows?: string[][]; back?: string; right?: string; dark?: boolean }) {
  const ink = dark ? '#fff' : '#000';
  const sub = dark ? 'rgba(235,235,245,0.6)' : IOS_SUB;
  return (
    <div className="flex flex-col" style={{ padding: '0 16px' }}>
      <div className="flex items-center justify-between" style={{ height: 44, color: IOS_BLUE, fontSize: 17 }}>
        <span className="flex items-center" style={{ gap: 2 }}>{back && <><Icon name="ChevronLeft" size={24} strokeWidth={2.4} />{back}</>}</span>
        <Icon name={right} size={22} />
      </div>
      <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: 0.3, color: ink, margin: '2px 0 10px' }}>{title}</div>
      <div style={{ borderRadius: 12, background: dark ? '#1c1c1e' : '#fff', overflow: 'hidden' }}>
        {rows.map((r, i) => (
          <div key={i} className="flex items-center" style={{ gap: 12, padding: '0 14px', minHeight: 58, borderTop: i ? `0.5px solid ${IOS_SEP}` : undefined }}>
            {r[2] && <AppTile icon={r[2]} c={r[3] || IOS_BLUE} s={34} r={8} />}
            <div className="flex min-w-0 flex-1 flex-col">
              <span style={{ fontSize: 17, color: ink, ...one }}>{r[0]}</span>
              {r[1] && <span style={{ fontSize: 14, color: sub, ...one }}>{r[1]}</span>}
            </div>
            <Icon name="ChevronRight" size={16} style={{ color: 'rgba(60,60,67,0.3)' }} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** M3 small top app bar + two-line list behind an overlay. */
function M3Screen({ title, rows = [], nav = 'Menu', actions = ['Search', 'EllipsisVertical'] }: { title: string; rows?: string[][]; nav?: string; actions?: string[] }) {
  return (
    <div className="flex flex-col">
      <div className="flex items-center" style={{ height: 64, padding: '0 8px 0 4px', gap: 4 }}>
        <span className="grid place-items-center" style={{ width: 48, height: 48, color: M.onSurface }}>
          <Icon name={nav} size={24} />
        </span>
        <span className="flex-1" style={{ fontSize: 22, color: M.onSurface, ...one }}>{title}</span>
        {actions.map((a) => (
          <span key={a} className="grid place-items-center" style={{ width: 48, height: 48, color: M.onVar }}>
            <Icon name={a} size={24} />
          </span>
        ))}
      </div>
      {rows.map((r, i) => (
        <div key={i} className="flex items-center" style={{ gap: 16, padding: '0 16px', height: 72 }}>
          <Av n={r[0]} s={40} />
          <div className="flex min-w-0 flex-1 flex-col">
            <span style={{ fontSize: 16, color: M.onSurface, ...one }}>{r[0]}</span>
            <span style={{ fontSize: 14, color: M.onVar, ...one }}>{r[1]}</span>
          </div>
          {r[2] && <span style={{ fontSize: 11, color: M.onVar }}>{r[2]}</span>}
        </div>
      ))}
    </div>
  );
}

/** Mouse pointer. */
function Cursor({ x, y, hand }: { x: number; y: number; hand?: boolean }) {
  return (
    <svg aria-hidden className="absolute" style={{ left: x, top: y, zIndex: 60 }} width="18" height="22" viewBox="0 0 18 22">
      {hand ? (
        <path d="M6 1.5c.9 0 1.6.7 1.6 1.6v6.2l1-.1c.8 0 1.4.5 1.6 1.2l.9-.1c.8 0 1.4.4 1.6 1.1l.6-.1c1 0 1.7.8 1.7 1.7v4.2c0 2.4-1.9 4.3-4.3 4.3H8.6c-1.3 0-2.5-.6-3.3-1.6L1.6 15c-.5-.7-.4-1.6.3-2.1.6-.5 1.5-.4 2 .2l.5.6V3.1c0-.9.7-1.6 1.6-1.6z" fill="#fff" stroke="#111" strokeWidth="1.1" />
      ) : (
        <path d="M2 1.5v16.2l4.1-3.9 2.7 6.3 2.6-1.1-2.7-6.2h5.6z" fill="#111" stroke="#fff" strokeWidth="1.3" strokeLinejoin="round" />
      )}
    </svg>
  );
}

/** Keyboard shortcut text, right-aligned. */
function Kbd({ k, c = FAINT }: { k: string; c?: string }) {
  return <span style={{ marginLeft: 'auto', paddingLeft: 12, fontSize: 12, color: c, letterSpacing: 0.4, whiteSpace: 'nowrap' }}>{k}</span>;
}

/* ------------------------------------------------------------------ */
/* 1. Popover                                                          */
/* ------------------------------------------------------------------ */

/**
 * Popover. kinds: web-date | web-share | web-quick-edit (glassy dark) | ios-ipad | ios-glass | ios-tip |
 * m3-menu | m3-expressive | m3-tooltip
 */
export function PopoverR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-ipad' : platform === 'android' ? 'm3-menu' : 'web-date');
  const accent = str(spec, 'accent', platform === 'ios' ? IOS_BLUE : platform === 'android' ? M.primary : '#3b5bdb');
  const title = str(spec, 'title');
  const items = recs(spec, 'items');
  const selected = str(spec, 'selected');

  if (kind === 'web-date') {
    const start = num(spec, 'rangeStart', 1);
    const end = num(spec, 'rangeEnd', 27);
    const offset = num(spec, 'offset', 3);
    const days = num(spec, 'days', 31);
    const cells = [...Array(offset).fill(0), ...Array.from({ length: days }, (_, i) => i + 1)];
    return (
      <WebRoot w={num(spec, 'width', 470)} h={430}>
        <WebApp title="Revenue" crumb="Analytics" accent={accent} rows={[['Pro annual', '€48,210', '+12.4%'], ['Team monthly', '€21,904', '+3.1%'], ['Starter', '€6,330', '−1.8%'], ['Add-ons', '€4,112', '+22.0%']]} actions={<Btn h={32} icon="Download">Export</Btn>} />
        <div className="absolute" style={{ left: 68, top: 62, zIndex: 5 }}>
          <span data-m="anchor" className="inline-flex items-center" style={{ height: 32, padding: '0 10px', gap: 6, borderRadius: 8, border: `1px solid ${accent}`, boxShadow: `0 0 0 3px ${alpha(accent, 0.15)}`, background: '#fff', fontSize: 13, fontWeight: 600 }}>
            <Icon name="Calendar" size={15} style={{ color: SUB }} />
            {selected || 'Month to date'}
            <Icon name="ChevronDown" size={14} style={{ color: SUB }} />
          </span>
        </div>
        <div data-m="popover" role="dialog" className="absolute flex" style={{ left: 60, top: 104, zIndex: 30, background: '#fff', border: `1px solid ${LINE}`, borderRadius: 12, boxShadow: '0 20px 32px -8px rgba(16,24,40,0.18), 0 4px 8px -2px rgba(16,24,40,0.06)' }}>
          <Arrow at={44} bg="#fff" border={LINE} />
          <div className="flex flex-col" style={{ width: 132, padding: 6, borderRight: `1px solid ${LINE}`, gap: 1, position: 'relative', zIndex: 2, background: '#fff', borderRadius: '12px 0 0 12px' }}>
            {items.map(([p]) => (
              <span key={p} style={{ padding: '7px 10px', borderRadius: 6, fontSize: 13, fontWeight: p === selected ? 600 : 400, background: p === selected ? alpha(accent, 0.1) : undefined, color: p === selected ? accent : '#344054', ...one }}>
                {p}
              </span>
            ))}
          </div>
          <div className="flex flex-col" style={{ width: 236, padding: 12, gap: 8, position: 'relative', zIndex: 2 }}>
            <div className="flex items-center justify-between" style={{ fontSize: 14, fontWeight: 600 }}>
              <Icon name="ChevronLeft" size={16} style={{ color: SUB }} />
              {str(spec, 'month', 'October 2026')}
              <Icon name="ChevronRight" size={16} style={{ color: SUB }} />
            </div>
            <div className="grid" style={{ gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', rowGap: 2, fontSize: 12, textAlign: 'center' }}>
              {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => (
                <span key={d} style={{ color: FAINT, height: 22, lineHeight: '22px' }}>{d}</span>
              ))}
              {cells.map((d, i) => {
                const inR = d >= start && d <= end && d > 0;
                const edge = d === start || d === end;
                return (
                  <span key={i} style={{ height: 30, lineHeight: '30px', background: inR && !edge ? alpha(accent, 0.08) : undefined, borderRadius: d === start ? '15px 0 0 15px' : d === end ? '0 15px 15px 0' : 0, position: 'relative' }}>
                    {d > 0 && (
                      <span className="inline-grid place-items-center" style={{ width: 30, height: 30, borderRadius: 15, background: edge ? accent : undefined, color: edge ? '#fff' : d > end ? FAINT : '#344054', fontWeight: edge ? 600 : 400 }}>
                        {d}
                      </span>
                    )}
                  </span>
                );
              })}
            </div>
            <div className="flex items-center justify-between" style={{ borderTop: `1px solid ${LINE}`, paddingTop: 10, gap: 6 }}>
              <span style={{ fontSize: 12, color: SUB, ...one }}>{str(spec, 'summary', 'Oct 1 – Oct 27')}</span>
              <span className="flex" style={{ gap: 6 }}>
                <Btn h={30} style={{ fontSize: 13, padding: '0 10px' }}>Cancel</Btn>
                <Btn h={30} v="primary" c={accent} style={{ fontSize: 13, padding: '0 10px' }}>Apply</Btn>
              </span>
            </div>
          </div>
        </div>
      </WebRoot>
    );
  }

  if (kind === 'web-share') {
    return (
      <WebRoot w={num(spec, 'width', 470)} h={430} bg="#fbfbfa">
        <div className="absolute inset-0 flex flex-col">
          <div className="flex items-center justify-between" style={{ height: 52, padding: '0 16px', borderBottom: `1px solid ${LINE}`, background: '#fff' }}>
            <span className="flex items-center" style={{ gap: 8, fontSize: 14 }}><Icon name="FileText" size={16} style={{ color: SUB }} /><b style={{ fontWeight: 600 }}>{str(spec, 'doc', 'Q4 launch brief')}</b></span>
            <span className="flex items-center" style={{ gap: 8 }}>
              <span className="flex" style={{ marginRight: 4 }}>{['Maya Chen', 'Leo Park'].map((n, i) => <Av key={n} n={n} s={26} ring="#fff" style={{ marginLeft: i ? -6 : 0 }} />)}</span>
              <Btn h={32} v="primary" c={accent} icon="Lock" style={{ fontSize: 13, boxShadow: `0 0 0 3px ${alpha(accent, 0.2)}` }}>Share</Btn>
            </span>
          </div>
          <div style={{ padding: '28px 40px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: -0.5, color: '#d0d5dd' }}>{str(spec, 'doc', 'Q4 launch brief')}</div>
            {['Goal: move 30% of Team plans to annual billing by Dec 15.', 'Audience: admins on monthly plans with 5+ seats.', 'Channels: in-app banner, lifecycle email, CSM outreach.'].map((t) => <Ghost key={t} c="#c4c9d2" s={14}>{t}</Ghost>)}
          </div>
        </div>
        <div data-m="popover" role="dialog" aria-label="Share" className="absolute flex flex-col" style={{ right: 12, top: 60, width: 340, zIndex: 30, background: '#fff', border: `1px solid ${LINE}`, borderRadius: 12, boxShadow: '0 20px 32px -8px rgba(16,24,40,0.2)', padding: 14, gap: 12 }}>
          <Arrow at={300} bg="#fff" border={LINE} />
          <div className="flex items-center" style={{ gap: 8, position: 'relative', zIndex: 2 }}>
            <span className="flex flex-1 items-center" style={{ height: 36, padding: '0 10px', border: '1px solid #d0d5dd', borderRadius: 8, fontSize: 13, color: FAINT, gap: 6 }}><Icon name="UserPlus" size={15} />Add people or emails</span>
            <Btn h={36} v="primary" c={accent} style={{ fontSize: 13 }}>Invite</Btn>
          </div>
          {recs(spec, 'people').map(([n, e, r]) => (
            <div key={n} className="flex items-center" style={{ gap: 10 }}>
              <Av n={n} s={30} />
              <div className="flex min-w-0 flex-1 flex-col"><span style={{ fontSize: 13, fontWeight: 600, ...one }}>{n}</span><span style={{ fontSize: 12, color: SUB, ...one }}>{e}</span></div>
              <span className="flex items-center" style={{ fontSize: 13, color: r === 'Owner' ? FAINT : '#344054', gap: 2 }}>{r}{r !== 'Owner' && <Icon name="ChevronDown" size={14} />}</span>
            </div>
          ))}
          <div className="flex items-center" style={{ gap: 10, paddingTop: 12, borderTop: `1px solid ${LINE}` }}>
            <span className="grid place-items-center" style={{ width: 30, height: 30, borderRadius: 8, background: '#ecfdf3', color: '#067647' }}><Icon name="Building2" size={16} /></span>
            <div className="flex min-w-0 flex-1 flex-col"><span style={{ fontSize: 13, fontWeight: 600, ...one }}>{str(spec, 'access', 'Anyone at Northwind')}</span><span style={{ fontSize: 12, color: SUB }}>with the link</span></div>
            <span className="flex items-center" style={{ fontSize: 13, color: '#344054', gap: 2 }}>can view<Icon name="ChevronDown" size={14} /></span>
          </div>
          <div className="flex items-center justify-between">
            <Btn h={32} icon="Link" style={{ fontSize: 13 }}>Copy link</Btn>
            <span style={{ fontSize: 12, color: SUB }}>Esc to close</span>
          </div>
        </div>
      </WebRoot>
    );
  }

  if (kind === 'web-quick-edit') {
    const sc: Record<string, string> = { Backlog: '#6b7280', Todo: '#d1d5db', 'In progress': '#f2c94c', 'In review': '#5e6ad2', Done: '#4cb782', Canceled: '#6b7280' };
    return (
      <WebRoot w={num(spec, 'width', 470)} h={420} dark bg="#0d0f14">
        <WebApp dark title="Active issues" crumb="Orbit" accent={accent} rows={[['ORB-412 Billing webhooks retry', 'In progress', 'Oct 30'], ['ORB-409 SSO for EU tenants', 'In review', 'Nov 2'], ['ORB-401 Export to Parquet', 'Todo', 'Nov 8'], ['ORB-398 Rate-limit dashboard', 'Backlog', '—'], ['ORB-390 Mobile deep links', 'Done', 'Oct 21']]} />
        <div className="absolute" style={{ left: 68, top: 100, right: 16, height: 40, zIndex: 3, borderRadius: 6, background: 'rgba(255,255,255,0.05)', boxShadow: `inset 2px 0 0 ${accent}` }} />
        <div className="absolute" style={{ inset: 0, zIndex: 2, background: AURORA_DARK, opacity: 0.35, pointerEvents: 'none' }} />
        <div data-m="popover" role="listbox" className="absolute flex flex-col" style={{ left: 190, top: 146, width: 240, zIndex: 30, borderRadius: 12, padding: 6, color: '#e4e7ec', ...glass(true, 0.7) }}>
          <div className="flex items-center" style={{ height: 34, padding: '0 8px', gap: 8, fontSize: 13, color: '#8b93a3', borderBottom: '1px solid rgba(255,255,255,0.08)', marginBottom: 4 }}>
            {str(spec, 'placeholder', 'Change status…')}<Kbd k="S" c="#6b7280" />
          </div>
          {items.map(([label, key], i) => (
            <div key={label} className="flex items-center" style={{ height: 32, padding: '0 8px', gap: 10, borderRadius: 7, fontSize: 13, background: label === selected ? 'rgba(255,255,255,0.08)' : undefined }}>
              <span style={{ width: 14, height: 14, borderRadius: '50%', border: `2px solid ${sc[label] ?? '#9ca3af'}`, background: label === 'Done' ? sc.Done : `conic-gradient(${sc[label] ?? '#9ca3af'} 0 ${label === 'In progress' ? 50 : label === 'In review' ? 75 : 0}%, transparent 0)`, boxSizing: 'border-box' }} />
              <span className="flex-1" style={one}>{label}</span>
              {label === selected && <Icon name="Check" size={14} />}
              <span style={{ fontSize: 12, color: '#6b7280', width: 10 }}>{key || i + 1}</span>
            </div>
          ))}
        </div>
        <Cursor x={300} y={128} />
      </WebRoot>
    );
  }

  if (kind === 'ios-ipad') {
    return (
      <div data-m-root className="relative overflow-hidden" style={{ width: num(spec, 'width', 380), height: 460, borderRadius: 18, background: IOS_BG, fontFamily: PLATFORM_FONT.ios, border: '1px solid #e4e4e7' }}>
        <div className="flex items-center justify-between" style={{ height: 52, padding: '0 16px', color: IOS_BLUE }}>
          <span className="flex items-center" style={{ gap: 2, fontSize: 17 }}><Icon name="ChevronLeft" size={22} strokeWidth={2.4} />Projects</span>
          <span className="flex items-center" style={{ gap: 18 }}>
            <Icon name="FolderPlus" size={21} />
            <span className="grid place-items-center" style={{ width: 32, height: 32, borderRadius: 16, background: 'rgba(0,122,255,0.12)' }}><Icon name="ArrowUpDown" size={18} /></span>
            <Icon name="Ellipsis" size={21} />
          </span>
        </div>
        <div style={{ padding: '0 16px', fontSize: 28, fontWeight: 700 }}>{str(spec, 'screen', 'Kiln Studio')}</div>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 16, padding: 16 }}>
          {[['Brand refresh', 'Folder', '#5ac8fa'], ['Moodboard.key', 'Presentation', '#ff9500'], ['Pricing v4.numbers', 'Table', '#34c759'], ['Interview notes', 'FileText', '#8e8e93'], ['Hero render.png', 'Image', '#af52de'], ['Launch.mov', 'Film', '#ff2d55']].map(([n, i, c]) => (
            <div key={n} className="flex flex-col items-center" style={{ gap: 6 }}>
              <AppTile icon={i} c={c} s={64} r={14} />
              <span style={{ fontSize: 12, textAlign: 'center', width: '100%', ...one }}>{n}</span>
            </div>
          ))}
        </div>
        <div data-m="popover" role="menu" className="absolute" style={{ right: 52, top: 60, width: 250, zIndex: 30, background: '#fff', borderRadius: 13, boxShadow: '0 12px 40px rgba(0,0,0,0.18), 0 0 0 0.5px rgba(0,0,0,0.06)' }}>
          <Arrow at={186} bg="#fff" size={16} />
          <div className="relative" style={{ zIndex: 2, padding: '10px 16px 6px', fontSize: 13, color: IOS_SUB }}>{title || 'Sort by'}</div>
          {items.map(([label, icon], i) => (
            <div key={label} className="relative flex items-center" style={{ zIndex: 2, height: 44, padding: '0 16px', gap: 10, fontSize: 17, borderTop: i ? `0.5px solid ${IOS_SEP}` : undefined }}>
              <span style={{ width: 18, color: IOS_BLUE }}>{label === selected && <Icon name="Check" size={17} strokeWidth={2.6} />}</span>
              <span className="flex-1" style={one}>{label}</span>
              {icon && <Icon name={icon} size={19} style={{ color: '#000' }} />}
            </div>
          ))}
          <div style={{ height: 8, background: IOS_BG }} />
          <div className="flex" style={{ padding: 8, gap: 8 }}>
            {[['LayoutGrid', 'Icons', true], ['List', 'List', false], ['Columns3', 'Columns', false]].map(([i, l, on]) => (
              <span key={String(l)} className="flex flex-1 flex-col items-center" style={{ gap: 3, padding: '8px 0', borderRadius: 9, background: on ? 'rgba(0,122,255,0.12)' : undefined, color: on ? IOS_BLUE : '#000', fontSize: 12 }}>
                <Icon name={String(i)} size={20} />
                {l}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-glass') {
    return (
      <Phone p="ios" w={360} h={num(spec, 'height', 560)} ink="#fff" bg={mesh('#ffb88c', '#7f7fd5', '#2c3e50', '#1d2b3a')}>
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.15), transparent 30%, rgba(0,0,0,0.35))' }} />
        <svg aria-hidden className="absolute" style={{ left: 0, bottom: 0 }} width="360" height="240" viewBox="0 0 360 240"><path d="M0 170 L70 110 L120 150 L190 70 L260 140 L310 105 L360 140 V240 H0Z" fill="rgba(20,24,40,0.55)" /><path d="M0 200 L90 150 L170 195 L250 150 L360 195 V240 H0Z" fill="rgba(10,12,22,0.7)" /></svg>
        <div className="relative z-10 flex items-center justify-between" style={{ padding: '6px 16px' }}>
          <span className="grid place-items-center" style={{ width: 44, height: 44, borderRadius: 22, color: '#000', ...glass(false, 0.55) }}><Icon name="ChevronLeft" size={22} strokeWidth={2.4} /></span>
          <span className="flex items-center" style={{ height: 44, borderRadius: 22, padding: '0 6px', gap: 4, color: '#000', ...glass(false, 0.55) }}>
            <span className="grid place-items-center" style={{ width: 36, height: 36 }}><Icon name="Heart" size={20} /></span>
            <span className="grid place-items-center" style={{ width: 36, height: 36, borderRadius: 18, background: 'rgba(255,255,255,0.7)' }}><Icon name="Ellipsis" size={20} /></span>
          </span>
        </div>
        <div data-m="popover" role="menu" className="absolute z-30 flex flex-col" style={{ right: 14, top: 104, width: 236, borderRadius: 26, padding: '6px 0', color: '#000', ...glass(false, 0.6) }}>
          {items.map(([label, icon, flag], i) =>
            label === '-' ? (
              <div key={i} style={{ height: 0.5, background: 'rgba(0,0,0,0.12)', margin: '5px 18px' }} />
            ) : (
              <div key={label} className="flex items-center" style={{ height: 44, padding: '0 18px', gap: 12, fontSize: 17, color: flag === 'danger' ? IOS_RED : '#000' }}>
                <span className="flex-1" style={one}>{label}</span>
                {flag === 'more' ? <Icon name="ChevronRight" size={16} style={{ opacity: 0.5 }} /> : null}
                <Icon name={icon || 'Circle'} size={19} />
              </div>
            ),
          )}
        </div>
        <div className="absolute z-10" style={{ left: 20, bottom: 40, color: '#fff' }}>
          <div style={{ fontSize: 13, opacity: 0.8 }}>{str(spec, 'meta', 'Dolomites · 14 Sep 2026')}</div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{str(spec, 'screen', 'Seceda ridge at dusk')}</div>
        </div>
      </Phone>
    );
  }

  if (kind === 'ios-tip') {
    return (
      <Phone p="ios" w={360} h={num(spec, 'height', 560)} bg="#fff">
        <div className="flex items-center justify-between" style={{ height: 44, padding: '0 16px', color: '#e6a100', fontSize: 17 }}>
          <span className="flex items-center" style={{ gap: 2 }}><Icon name="ChevronLeft" size={24} strokeWidth={2.4} />Folders</span>
          <Icon name="Ellipsis" size={22} />
        </div>
        <div style={{ padding: '0 16px', fontSize: 34, fontWeight: 700 }}>{str(spec, 'screen', 'Groceries')}</div>
        <div className="flex flex-col" style={{ padding: '10px 16px', gap: 14 }}>
          {['Sourdough from Panificio', 'Oat milk ×2', 'Lemons', 'Basil (big bunch)', 'Parmigiano'].map((t) => (
            <div key={t} className="flex items-center" style={{ gap: 10, fontSize: 17, color: '#b0b0b5' }}><span style={{ width: 22, height: 22, borderRadius: 11, border: '1.5px solid #c7c7cc' }} />{t}</div>
          ))}
        </div>
        <div data-m="popover" role="dialog" className="absolute z-30 flex" style={{ left: 16, right: 16, bottom: 92, borderRadius: 16, background: '#fff', padding: '14px 14px 14px 12px', gap: 12, boxShadow: '0 10px 36px rgba(0,0,0,0.18), 0 0 0 0.5px rgba(0,0,0,0.06)' }}>
          <Arrow side="bottom" at={44} bg="#fff" size={16} />
          <span className="relative z-10 grid shrink-0 place-items-center" style={{ width: 40, height: 40, color: accent }}><Icon name={str(spec, 'icon', 'ListChecks')} size={30} /></span>
          <div className="relative z-10 flex min-w-0 flex-1 flex-col" style={{ gap: 3 }}>
            <span style={{ fontSize: 17, fontWeight: 600 }}>{title || 'Turn lines into a checklist'}</span>
            <span style={{ fontSize: 15, color: IOS_SUB, lineHeight: 1.3 }}>{str(spec, 'body', 'Tap here to add a checkbox to every line you select.')}</span>
            <span style={{ fontSize: 17, color: accent, marginTop: 4 }}>{str(spec, 'action', 'Try it')}</span>
          </div>
          <Icon name="X" size={18} className="relative z-10 shrink-0" style={{ color: '#aeaeb2' }} />
        </div>
        <div className="absolute flex items-center justify-between" style={{ left: 0, right: 0, bottom: 28, padding: '0 28px', color: '#e6a100' }}>
          <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, background: alpha('#e6a100', 0.14) }}><Icon name="ListChecks" size={22} /></span>
          <Icon name="Camera" size={22} />
          <Icon name="PenTool" size={22} />
          <Icon name="SquarePen" size={22} />
        </div>
      </Phone>
    );
  }

  if (kind === 'm3-tooltip') {
    return (
      <Phone p="android" w={360} h={num(spec, 'height', 520)}>
        <M3Screen title="Network & internet" nav="ArrowLeft" actions={['Search']} />
        {[['Wi-Fi', 'Home-5G'], ['Mobile data', 'Fennec Mobile'], ['Data Saver', 'On'], ['Hotspot & tethering', 'Off']].map(([a, b], i) => (
          <div key={a} className="flex items-center" style={{ height: 72, padding: '0 24px', gap: 16 }}>
            <div className="flex flex-1 flex-col"><span className="flex items-center" style={{ fontSize: 16, gap: 6 }}>{a}{i === 2 && <span className="grid place-items-center" style={{ width: 28, height: 28, borderRadius: 14, background: M.sec, color: M.onSec }}><Icon name="Info" size={16} /></span>}</span><span style={{ fontSize: 14, color: M.onVar }}>{b}</span></div>
            {i === 2 && <M3Switch on c={accent} />}
          </div>
        ))}
        <div data-m="popover" role="tooltip" className="absolute z-30 flex flex-col" style={{ left: 40, top: 324, width: 280, borderRadius: 12, background: M.sc, padding: '12px 16px 8px', gap: 4, boxShadow: '0 2px 6px rgba(0,0,0,0.15), 0 1px 2px rgba(0,0,0,0.3)' }}>
          <span style={{ fontSize: 14, fontWeight: 500, color: M.onVar }}>{title || 'What Data Saver does'}</span>
          <span style={{ fontSize: 14, color: M.onVar, lineHeight: 1.4 }}>{str(spec, 'body', 'Apps in the background can’t use mobile data, and images load at lower quality until you’re on Wi-Fi.')}</span>
          <span className="flex" style={{ gap: 8, marginTop: 4, marginLeft: -12 }}>
            {pipes(spec, 'actions').map((a) => (
              <span key={a} style={{ height: 40, padding: '0 12px', lineHeight: '40px', fontSize: 14, fontWeight: 500, color: accent }}>{a}</span>
            ))}
          </span>
        </div>
      </Phone>
    );
  }

  /* m3-menu / m3-expressive */
  const ex = kind === 'm3-expressive';
  const groups: string[][][] = [[]];
  items.forEach((it) => (it[0] === '-' ? groups.push([]) : groups[groups.length - 1].push(it)));
  return (
    <Phone p="android" w={360} h={num(spec, 'height', 560)}>
      <M3Screen title={str(spec, 'screen', 'Inbox')} rows={[['Iris Nakamura', 'Offsite agenda — draft 2', '9:12'], ['Tidepool Bank', 'Your October statement is ready', '8:40'], ['Rafael Ortiz', 'Re: lens rental for Saturday', 'Mon'], ['Wayfare', 'Gate change: LIS → AMS now B14', 'Sun'], ['Ana Duarte', 'Toast ideas 🥂', 'Sun']]} />
      {ex && (
        <span className="absolute z-10 inline-flex items-center" style={{ right: 16, top: 34, height: 40, padding: '0 16px', gap: 8, borderRadius: 20, background: M.sec, color: M.onSec, fontSize: 14, fontWeight: 500 }}>
          <Icon name="ArrowDownUp" size={18} />Sort
        </span>
      )}
      <div data-m="popover" role="menu" className="absolute z-30 flex flex-col" style={{ right: ex ? 12 : 8, top: ex ? 82 : 84, width: ex ? 244 : 248, gap: ex ? 2 : 0 }}>
        {groups.map((g, gi) => (
          <div key={gi} className="flex flex-col" style={{ background: ex ? M.scl : M.sc, borderRadius: ex ? (gi === 0 ? '20px 20px 6px 6px' : gi === groups.length - 1 ? '6px 6px 20px 20px' : 6) : gi === 0 ? '4px 4px 0 0' : gi === groups.length - 1 ? '0 0 4px 4px' : 0, padding: ex ? 6 : '8px 0', borderTop: !ex && gi ? `1px solid ${M.outlineVar}` : undefined, boxShadow: '0 2px 6px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.2)' }}>
            {g.map(([label, icon, trail]) => {
              const on = label === selected;
              return (
                <div key={label} className="flex items-center" style={{ height: ex ? 44 : 48, padding: ex ? '0 12px' : '0 12px', gap: 12, fontSize: ex ? 15 : 14, fontWeight: on && ex ? 600 : 400, borderRadius: ex ? (on ? 22 : 12) : 0, background: on ? (ex ? M.tertCont : M.sec) : undefined, color: on && ex ? M.onTertCont : M.onSurface }}>
                  {icon && <Icon name={on && ex ? 'Check' : icon} size={20} style={{ color: on ? undefined : M.onVar }} />}
                  <span className="flex-1" style={one}>{label}</span>
                  {trail && <span style={{ fontSize: 14, color: M.onVar }}>{trail === '>' ? <Icon name="ChevronRight" size={18} /> : trail}</span>}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </Phone>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Context menu                                                     */
/* ------------------------------------------------------------------ */

type MenuRec = string[]; // label::icon::shortcut::flag (danger | sub | check | ai), '-' = divider

/** Desktop-style menu panel (light or dark). */
function WebMenu({ items, dark, w = 232, accent = '#3b5bdb', hi, style }: { items: MenuRec[]; dark?: boolean; w?: number; accent?: string; hi?: string; style?: CSSProperties }) {
  const ink = dark ? '#e6e7ea' : '#1d2433';
  const faint = dark ? '#7a8190' : FAINT;
  return (
    <div role="menu" className="flex flex-col" style={{ width: w, padding: 5, borderRadius: 10, background: dark ? '#1e2028' : '#fff', border: `1px solid ${dark ? 'rgba(255,255,255,0.09)' : LINE}`, boxShadow: dark ? '0 16px 36px rgba(0,0,0,0.5)' : '0 16px 32px -6px rgba(16,24,40,0.18), 0 4px 8px -2px rgba(16,24,40,0.06)', ...style }}>
      {items.map(([label, icon, kbd, flag], i) => {
        if (label === '-') return <div key={i} style={{ height: 1, background: dark ? 'rgba(255,255,255,0.08)' : LINE, margin: '4px 6px' }} />;
        if (flag === 'head') return <div key={i} style={{ fontSize: 11, fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase', color: faint, padding: '6px 8px 4px' }}>{label}</div>;
        const on = label === hi;
        const danger = flag === 'danger';
        return (
          <div key={i} role="menuitem" className="flex items-center" style={{ height: 32, padding: '0 8px', gap: 9, borderRadius: 6, fontSize: 13, background: on ? (dark ? accent : alpha(accent, 0.1)) : undefined, color: on && dark ? '#fff' : danger ? '#d92d20' : ink }}>
            <span style={{ width: 16, display: 'grid', placeItems: 'center', color: on && dark ? '#fff' : danger ? '#d92d20' : flag === 'ai' ? '#8b5cf6' : faint }}>{icon && <Icon name={flag === 'check' ? 'Check' : icon} size={15} />}</span>
            <span className="flex-1" style={one}>{label}</span>
            {flag === 'sub' ? <Icon name="ChevronRight" size={14} style={{ color: on && dark ? '#fff' : faint }} /> : kbd ? <Kbd k={kbd} c={on && dark ? 'rgba(255,255,255,0.8)' : faint} /> : null}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Context menu. kinds: web-files | web-canvas | web-ai | ios-preview | ios-message (Liquid Glass) |
 * ios-compact | m3-longpress | m3-text | m3-expressive
 */
export function ContextMenuR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-preview' : platform === 'android' ? 'm3-longpress' : 'web-files');
  const accent = str(spec, 'accent', platform === 'ios' ? IOS_BLUE : platform === 'android' ? M.primary : '#3b5bdb');
  const items = recs(spec, 'items');
  const sub = recs(spec, 'submenu');
  const hi = str(spec, 'highlight');

  if (kind === 'web-files') {
    return (
      <WebRoot w={num(spec, 'width', 470)} h={400}>
        <WebApp title="Design reviews" crumb="Drive" accent={accent} rows={[['Name', 'Owner', 'Modified'], ['Checkout v3 flows.fig', 'Maya Chen', '2h ago'], ['Onboarding audit.pdf', 'Leo Park', 'Yesterday'], ['Q4 research synthesis', 'You', 'Oct 22'], ['Icon set 2026.zip', 'Iris N.', 'Oct 19'], ['Brand voice.docx', 'You', 'Oct 12']]} />
        <div className="absolute" style={{ left: 68, right: 16, top: 98, height: 40, zIndex: 2, background: alpha(accent, 0.08), borderRadius: 6, boxShadow: `inset 0 0 0 1px ${alpha(accent, 0.3)}` }} />
        <Cursor x={96} y={116} />
        <div data-m="menu" className="absolute z-30" style={{ left: 100, top: 128 }}>
          <WebMenu items={items} accent={accent} hi={hi} w={214} />
        </div>
        {sub.length > 0 && (
          <div data-m="submenu" className="absolute z-40" style={{ left: 308, top: 128 + items.slice(0, Math.max(0, items.findIndex((r) => r[3] === 'sub'))).reduce((a, r) => a + (r[0] === '-' ? 9 : r[3] === 'head' ? 25 : 32), 0) }}>
            <WebMenu items={sub} accent={accent} w={150} />
          </div>
        )}
      </WebRoot>
    );
  }

  if (kind === 'web-canvas') {
    return (
      <WebRoot w={num(spec, 'width', 470)} h={num(spec, 'height', 480)} dark bg="#1a1b1f">
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)', backgroundSize: '16px 16px' }} />
        <div className="absolute flex flex-col" style={{ left: 28, top: 40, width: 170, height: 300, borderRadius: 10, background: '#fff', overflow: 'hidden', boxShadow: `0 0 0 1.5px ${accent}` }}>
          <div style={{ height: 110, background: mesh('#fde68a', '#f9a8d4', '#a5b4fc', '#fef3c7') }} />
          <div style={{ padding: 12, color: INK }}><div style={{ fontSize: 15, fontWeight: 700 }}>Weekend in Porto</div><div style={{ fontSize: 11, color: SUB, marginTop: 4 }}>3 nights · from €312</div><div style={{ marginTop: 14, height: 30, borderRadius: 8, background: '#111', color: '#fff', fontSize: 12, display: 'grid', placeItems: 'center' }}>Book stay</div></div>
        </div>
        <span className="absolute" style={{ left: 28, top: 22, fontSize: 11, color: accent, zIndex: 3 }}>Card / Trip</span>
        {[[28, 40], [198, 40], [28, 340], [198, 340]].map(([x, y], i) => <span key={i} className="absolute" style={{ left: x - 4, top: y - 4, width: 8, height: 8, background: '#fff', border: `1.5px solid ${accent}`, zIndex: 3 }} />)}
        <Cursor x={150} y={100} />
        <div data-m="menu" className="absolute z-30" style={{ left: 156, top: 110 }}>
          <WebMenu dark items={items} accent={accent} hi={hi} w={228} style={{ background: '#2c2d33' }} />
        </div>
      </WebRoot>
    );
  }

  if (kind === 'web-ai') {
    return (
      <WebRoot w={num(spec, 'width', 470)} h={num(spec, 'height', 480)} bg="#fff">
        <div className="absolute inset-0 flex flex-col" style={{ padding: '26px 36px', gap: 12, fontSize: 15, lineHeight: 1.6, color: '#344054' }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: INK, letterSpacing: -0.3 }}>Release notes — 4.12</div>
          <p style={{ margin: 0 }}>
            This release focuses on reliability.{' '}
            <span style={{ background: alpha(accent, 0.18), borderRadius: 2 }}>We have made a large number of improvements to the way that sync works, which should hopefully mean that you will see fewer conflicts.</span>{' '}
            Offline edits now merge automatically.
          </p>
          <p style={{ margin: 0, color: '#98a2b3' }}>Exports to Parquet and Arrow are now available on Team plans.</p>
        </div>
        <Cursor x={300} y={196} />
        <div data-m="menu" className="absolute z-30" style={{ left: 120, top: 210 }}>
          <WebMenu items={items} accent={accent} hi={hi} w={250} />
        </div>
      </WebRoot>
    );
  }

  if (kind === 'ios-preview' || kind === 'ios-message') {
    const msg = kind === 'ios-message';
    return (
      <Phone p="ios" w={360} h={num(spec, 'height', 640)} bg={msg ? '#fff' : '#000'} ink={msg ? '#000' : '#fff'}>
        {msg ? (
          <div className="flex flex-col" style={{ padding: '6px 14px', gap: 8 }}>
            {[['l', 'Are we still on for the climb Saturday?'], ['r', 'Yes! 9am at Vertigo Gym'], ['l', 'Bringing the new rope 🧗']].map(([s, t], i) => (
              <span key={i} style={{ alignSelf: s === 'r' ? 'flex-end' : 'flex-start', background: s === 'r' ? IOS_BLUE : '#e9e9eb', color: s === 'r' ? '#fff' : '#000', padding: '8px 13px', borderRadius: 18, fontSize: 17, maxWidth: 250 }}>{t}</span>
            ))}
          </div>
        ) : (
          <div className="grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 2, padding: '50px 0 0' }}>
            {Array.from({ length: 18 }, (_, i) => <span key={i} style={{ aspectRatio: '1', background: mesh(HUES[i % 9], HUES[(i + 3) % 9], HUES[(i + 6) % 9], '#333') }} />)}
          </div>
        )}
        <div className="absolute inset-0 z-20" style={{ background: msg ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.35)', backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)' }} />
        <div className="absolute z-30 flex flex-col" style={{ left: msg ? 14 : 20, right: msg ? undefined : 20, top: msg ? 180 : 70, gap: 10 }}>
          {msg && (
            <span data-m="tapbacks" className="flex items-center" style={{ height: 48, padding: '0 10px', gap: 12, borderRadius: 24, fontSize: 24, ...glass(false, 0.65) }}>
              {pipes(spec, 'reactions').map((r) => <span key={r}>{r}</span>)}
            </span>
          )}
          {msg ? (
            <span data-m="preview" style={{ alignSelf: 'flex-start', background: '#e9e9eb', padding: '8px 13px', borderRadius: 18, fontSize: 17, boxShadow: '0 10px 30px rgba(0,0,0,0.12)' }}>{str(spec, 'preview', 'Bringing the new rope 🧗')}</span>
          ) : (
            <div data-m="preview" style={{ height: 170, borderRadius: 14, background: mesh('#ffb88c', '#7f7fd5', '#2c3e50', '#1d2b3a'), boxShadow: '0 20px 40px rgba(0,0,0,0.4)' }} />
          )}
          <div data-m="menu" role="menu" className="flex flex-col" style={{ width: 250, borderRadius: msg ? 22 : 14, overflow: 'hidden', ...(msg ? glass(false, 0.62) : { background: 'rgba(37,37,40,0.82)', backdropFilter: 'blur(30px)' }), color: msg ? '#000' : '#fff', padding: msg ? '4px 0' : 0 }}>
            {items.map(([label, icon, , flag], i) =>
              label === '-' ? (
                <div key={i} style={{ height: 8, background: msg ? 'rgba(0,0,0,0.06)' : 'rgba(0,0,0,0.3)' }} />
              ) : (
                <div key={i} className="flex items-center" style={{ height: 44, padding: '0 16px', gap: 10, fontSize: 17, color: flag === 'danger' ? IOS_RED : undefined, borderTop: i && items[i - 1][0] !== '-' ? `0.5px solid ${msg ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.12)'}` : undefined }}>
                  <span className="flex-1" style={one}>{label}</span>
                  {flag === 'sub' && <Icon name="ChevronRight" size={15} style={{ opacity: 0.5 }} />}
                  <Icon name={icon || 'Circle'} size={19} />
                </div>
              ),
            )}
          </div>
        </div>
      </Phone>
    );
  }

  if (kind === 'ios-compact') {
    const top = items.slice(0, 3);
    const rest = items.slice(3);
    return (
      <Phone p="ios" w={360} h={num(spec, 'height', 600)} bg={IOS_BG}>
        <IosScreen title="Recents" rows={[['Lease agreement.pdf', 'Today · 2.1 MB', 'FileText', '#ff3b30'], ['Portfolio 2026.key', 'Yesterday · 48 MB', 'Presentation', '#ff9500'], ['Budget.numbers', 'Mon · 312 KB', 'Table', '#34c759'], ['Kyoto itinerary', 'Sun · 88 KB', 'Map', '#5856d6']]} right="ArrowUpDown" />
        <div className="absolute inset-0 z-20" style={{ background: 'rgba(242,242,247,0.4)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)' }} />
        <div className="absolute z-30 flex items-center" style={{ left: 16, right: 16, top: 160, height: 58, gap: 12, padding: '0 14px', borderRadius: 12, background: '#fff', boxShadow: '0 12px 30px rgba(0,0,0,0.14)' }}>
          <AppTile icon="FileText" c="#ff3b30" s={34} r={8} />
          <div className="flex flex-col"><span style={{ fontSize: 17 }}>{str(spec, 'preview', 'Lease agreement.pdf')}</span><span style={{ fontSize: 14, color: IOS_SUB }}>Today · 2.1 MB</span></div>
        </div>
        <div data-m="menu" role="menu" className="absolute z-30 flex flex-col" style={{ left: 16, top: 228, width: 260, borderRadius: 14, overflow: 'hidden', background: 'rgba(249,249,249,0.85)', backdropFilter: 'blur(30px)', boxShadow: '0 12px 40px rgba(0,0,0,0.16)' }}>
          <div className="flex" style={{ borderBottom: '8px solid rgba(0,0,0,0.06)' }}>
            {top.map(([l, ic, , f], i) => (
              <span key={l} className="flex flex-1 flex-col items-center justify-center" style={{ height: 66, gap: 5, fontSize: 12, color: f === 'danger' ? IOS_RED : '#000', borderLeft: i ? `0.5px solid ${IOS_SEP}` : undefined }}><Icon name={ic || 'Circle'} size={21} />{l}</span>
            ))}
          </div>
          {rest.map(([label, icon, , flag], i) => (
            <div key={i} className="flex items-center" style={{ height: 44, padding: '0 16px', fontSize: 17, color: flag === 'danger' ? IOS_RED : '#000', borderTop: i ? `0.5px solid ${IOS_SEP}` : undefined }}>
              <span className="flex-1" style={one}>{label}</span>
              {flag === 'sub' && <Icon name="ChevronRight" size={15} style={{ opacity: 0.4, marginRight: 8 }} />}
              <Icon name={icon || 'Circle'} size={19} />
            </div>
          ))}
        </div>
      </Phone>
    );
  }

  if (kind === 'm3-text') {
    return (
      <Phone p="android" w={360} h={num(spec, 'height', 480)}>
        <M3Screen title="Note" nav="ArrowLeft" actions={['Pin', 'EllipsisVertical']} />
        <div style={{ padding: '4px 24px', fontSize: 16, lineHeight: 1.6, color: M.onSurface }}>
          <div style={{ fontSize: 24, marginBottom: 8 }}>Kitchen reno</div>
          Quote from Ferro & Sons:{' '}
          <span style={{ background: alpha(accent, 0.28) }}>€14,200 incl. worktops, 6-week lead time, start after Jan 12</span>. Ask about the oak shelving option.
        </div>
        <div data-m="menu" role="menu" className="absolute z-30 flex items-center" style={{ left: 18, top: 214, height: 48, borderRadius: 24, background: M.sc, padding: '0 6px', boxShadow: '0 3px 8px rgba(0,0,0,0.18)' }}>
          {items.map(([l, ic, , f]) => (
            <span key={l} className="flex items-center" style={{ height: 40, padding: '0 12px', gap: 6, fontSize: 14, fontWeight: 500, color: f === 'ai' ? accent : M.onSurface, whiteSpace: 'nowrap', borderRadius: 20, background: f === 'ai' ? M.primCont : undefined }}>
              {ic && <Icon name={ic} size={16} />}{l}
            </span>
          ))}
          <span className="grid place-items-center" style={{ width: 36, height: 40, color: M.onVar }}><Icon name="EllipsisVertical" size={18} /></span>
        </div>
      </Phone>
    );
  }

  /* m3-longpress / m3-expressive */
  const ex = kind === 'm3-expressive';
  return (
    <Phone p="android" w={360} h={num(spec, 'height', 600)}>
      {ex ? (
        <>
          <M3Screen title="Photos" nav="Menu" actions={['Search', 'CircleUserRound']} />
          <div className="grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 3, padding: '0 3px' }}>
            {Array.from({ length: 12 }, (_, i) => <span key={i} style={{ aspectRatio: '1', borderRadius: i === 4 ? 28 : 4, background: mesh(HUES[(i + 2) % 9], HUES[(i + 5) % 9], HUES[i % 9], '#444'), transform: i === 4 ? 'scale(0.86)' : undefined, boxShadow: i === 4 ? `0 0 0 3px ${accent}` : undefined }} />)}
          </div>
        </>
      ) : (
        <M3Screen title="Inbox" rows={[['Iris Nakamura', 'Offsite agenda — draft 2', '9:12'], ['Tidepool Bank', 'Your October statement is ready', '8:40'], ['Rafael Ortiz', 'Re: lens rental for Saturday', 'Mon'], ['Wayfare', 'Gate change: LIS → AMS now B14', 'Sun'], ['Ana Duarte', 'Toast ideas', 'Sun']]} />
      )}
      {!ex && <div className="absolute" style={{ left: 0, right: 0, top: 164, height: 72, background: alpha(accent, 0.1) }} />}
      <div data-m="menu" role="menu" className="absolute z-30 flex flex-col" style={{ left: ex ? 130 : 120, top: ex ? 300 : 222, width: ex ? 214 : 210, background: ex ? M.scl : M.sc, borderRadius: ex ? 20 : 4, padding: ex ? 6 : '8px 0', boxShadow: '0 2px 6px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.25)' }}>
        {items.map(([label, icon, trail, flag], i) =>
          label === '-' ? (
            <div key={i} style={{ height: ex ? 6 : 1, background: ex ? M.surface : M.outlineVar, margin: ex ? '4px -6px' : '8px 0' }} />
          ) : (
            <div key={i} role="menuitem" className="flex items-center" style={{ height: ex ? 44 : 48, padding: '0 12px', gap: 12, fontSize: ex ? 15 : 14, borderRadius: ex ? 14 : 0, background: label === hi ? (ex ? M.tertCont : M.sec) : undefined, color: flag === 'danger' ? M.error : M.onSurface }}>
              {icon && <Icon name={icon} size={20} style={{ color: flag === 'danger' ? M.error : M.onVar }} />}
              <span className="flex-1" style={one}>{label}</span>
              {flag === 'sub' ? <Icon name="ChevronRight" size={18} style={{ color: M.onVar }} /> : trail ? <span style={{ fontSize: 13, color: M.onVar }}>{trail}</span> : null}
            </div>
          ),
        )}
      </div>
    </Phone>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Hover card                                                       */
/* ------------------------------------------------------------------ */

/**
 * Hover card. kinds: web-profile | web-social (glassy dark) | web-link (AI summary) | ios-peek |
 * ios-pointer (iPad, Liquid Glass) | ios-link | m3-peek | m3-pointer | m3-expressive
 */
export function HoverCardR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-peek' : platform === 'android' ? 'm3-peek' : 'web-profile');
  const accent = str(spec, 'accent', platform === 'ios' ? IOS_BLUE : platform === 'android' ? M.primary : '#1f883d');
  const name = str(spec, 'name', 'Maya Chen');
  const handle = str(spec, 'handle', 'mayachen');
  const bio = str(spec, 'bio');
  const stats = recs(spec, 'stats');
  const meta = recs(spec, 'meta');
  const cta = str(spec, 'cta', 'Follow');
  const verified = bool(spec, 'verified');
  const title = str(spec, 'title');
  const domain = str(spec, 'domain');

  const Stats = ({ c, s = 13, ink }: { c: string; s?: number; ink: string }) => (
    <div className="flex flex-wrap" style={{ gap: 14, fontSize: s, color: c }}>
      {stats.map(([l, v]) => (
        <span key={l}><b style={{ color: ink, fontWeight: 700 }}>{v}</b> {l}</span>
      ))}
    </div>
  );

  if (kind === 'web-profile') {
    return (
      <WebRoot w={num(spec, 'width', 470)} h={num(spec, 'height', 480)} bg="#fff">
        <div className="absolute inset-0 flex flex-col" style={{ padding: 16, gap: 12 }}>
          <div style={{ fontSize: 15, fontWeight: 600 }}>Add retry with jitter to webhook sender <span style={{ color: SUB, fontWeight: 400 }}>#2184</span></div>
          <div style={{ border: `1px solid #d0d7de`, borderRadius: 8, overflow: 'hidden' }}>
            <div className="flex items-center" style={{ gap: 8, padding: '8px 12px', background: '#f6f8fa', borderBottom: '1px solid #d0d7de', fontSize: 13 }}><Av n="Leo Park" s={20} /><b>leopark</b><span style={{ color: SUB }}>commented 2 hours ago</span></div>
            <div style={{ padding: 12, fontSize: 14, lineHeight: 1.55, color: '#1f2328' }}>
              Looks good. <span style={{ color: '#0969da', fontWeight: 600, background: '#ddf4ff', borderRadius: 4, padding: '0 2px' }}>@{handle}</span> can you confirm the backoff cap matches the gateway timeout? Otherwise LGTM.
            </div>
          </div>
        </div>
        <Cursor x={136} y={112} hand />
        <div data-m="card" role="dialog" className="absolute z-30 flex flex-col" style={{ left: 40, top: 134, width: 320, padding: 16, gap: 10, background: '#fff', border: '1px solid #d0d7de', borderRadius: 12, boxShadow: '0 8px 24px rgba(140,149,159,0.3)' }}>
          <Arrow at={96} bg="#fff" border="#d0d7de" />
          <div className="relative z-10 flex items-start justify-between">
            <Av n={name} s={56} />
            <Btn h={30} icon="UserPlus" style={{ fontSize: 13, background: '#f6f8fa', border: '1px solid #d0d7de', borderRadius: 6 }}>{cta}</Btn>
          </div>
          <div className="flex flex-col"><span style={{ fontSize: 16, fontWeight: 600 }}>{name}</span><span style={{ fontSize: 14, color: SUB }}>{handle}</span></div>
          {bio && <div style={{ fontSize: 14, color: '#1f2328', lineHeight: 1.45 }}>{bio}</div>}
          <div className="flex flex-col" style={{ gap: 4 }}>
            {meta.map(([ic, t]) => <span key={t} className="flex items-center" style={{ gap: 6, fontSize: 13, color: SUB }}><Icon name={ic} size={14} />{t}</span>)}
          </div>
          <Stats c={SUB} ink={INK} />
        </div>
      </WebRoot>
    );
  }

  if (kind === 'web-social') {
    return (
      <WebRoot w={num(spec, 'width', 460)} h={430} dark bg={AURORA_DARK}>
        <div className="absolute inset-0 flex flex-col" style={{ padding: 18, gap: 14, background: 'rgba(7,8,13,0.55)' }}>
          {[[name, `@${handle}`, 'Shipping a tiny thing every day this month. Day 27: a menubar timer that rounds to the nearest focus block.'], ['Theo Brandt', '@theob', 'Hot take: most dashboards should be emails.']].map(([n, h, t]) => (
            <div key={n} className="flex" style={{ gap: 10 }}>
              <Av n={n} s={40} />
              <div className="flex min-w-0 flex-col" style={{ gap: 3 }}>
                <span style={{ fontSize: 14 }}><b style={{ textDecoration: n === name ? 'underline' : undefined }}>{n}</b> <span style={{ color: '#8b93a3' }}>{h} · 2h</span></span>
                <span style={{ fontSize: 14, color: '#c9ced8', lineHeight: 1.45 }}>{t}</span>
              </div>
            </div>
          ))}
        </div>
        <Cursor x={96} y={24} hand />
        <div data-m="card" role="dialog" className="absolute z-30 flex flex-col" style={{ left: 30, top: 48, width: 300, padding: 16, gap: 10, borderRadius: 18, color: '#f5f6f8', ...glass(true, 0.75) }}>
          <div className="flex items-start justify-between">
            <Av n={name} s={60} ring="rgba(255,255,255,0.25)" />
            <span style={{ height: 34, padding: '0 16px', lineHeight: '34px', borderRadius: 17, background: '#fff', color: '#0b0d12', fontSize: 14, fontWeight: 700 }}>{cta}</span>
          </div>
          <div className="flex flex-col">
            <span className="flex items-center" style={{ fontSize: 17, fontWeight: 700, gap: 4 }}>{name}{verified && <Icon name="BadgeCheck" size={17} style={{ color: accent }} />}</span>
            <span style={{ fontSize: 14, color: '#8b93a3' }}>@{handle}</span>
          </div>
          {bio && <div style={{ fontSize: 14, lineHeight: 1.45, color: '#dfe3ea' }}>{bio}</div>}
          <Stats c="#8b93a3" ink="#fff" s={14} />
          {str(spec, 'followedBy') && (
            <div className="flex items-center" style={{ gap: 8, fontSize: 12, color: '#8b93a3' }}>
              <span className="flex">{['Leo Park', 'Iris N', 'Ana D'].map((n, i) => <Av key={n} n={n} s={20} ring="#1e1e22" style={{ marginLeft: i ? -6 : 0 }} />)}</span>
              <span style={one}>{str(spec, 'followedBy')}</span>
            </div>
          )}
        </div>
      </WebRoot>
    );
  }

  if (kind === 'web-link') {
    return (
      <WebRoot w={num(spec, 'width', 470)} h={num(spec, 'height', 480)}>
        <div className="absolute inset-0 flex flex-col" style={{ padding: '24px 34px', gap: 10, fontSize: 15, lineHeight: 1.6, color: '#344054' }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: INK }}>Pricing research — notes</div>
          <p style={{ margin: 0 }}>
            Usage-based plans keep growing; see <span style={{ color: accent, textDecoration: 'underline', textUnderlineOffset: 3 }}>{domain || 'meterline.io/blog/usage-pricing-2026'}</span> for the benchmark data we cited in the deck.
          </p>
        </div>
        <Cursor x={250} y={102} hand />
        <div data-m="card" role="dialog" className="absolute z-30 flex flex-col overflow-hidden" style={{ left: 120, top: 126, width: 320, background: '#fff', border: `1px solid ${LINE}`, borderRadius: 14, boxShadow: '0 20px 32px -8px rgba(16,24,40,0.2)' }}>
          <div className="relative" style={{ height: 110, background: mesh('#99f6e4', '#a5b4fc', '#fde68a', '#ecfeff') }}>
            <svg aria-hidden className="absolute" style={{ left: 18, bottom: 14 }} width="140" height="60" viewBox="0 0 140 60"><polyline points="0,52 25,44 50,46 75,30 100,24 125,10 140,6" fill="none" stroke="#0f766e" strokeWidth="3" strokeLinecap="round" /></svg>
          </div>
          <div className="flex flex-col" style={{ padding: 14, gap: 6 }}>
            <span className="flex items-center" style={{ gap: 6, fontSize: 12, color: SUB }}><span style={{ width: 14, height: 14, borderRadius: 4, background: '#0f766e' }} />{str(spec, 'site', 'meterline.io')}</span>
            <span style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.3 }}>{title || 'The state of usage-based pricing, 2026'}</span>
            <div className="flex" style={{ gap: 8, padding: 10, borderRadius: 10, background: '#f5f3ff', marginTop: 2 }}>
              <Icon name="Sparkles" size={14} style={{ color: '#7c3aed', flexShrink: 0, marginTop: 2 }} />
              <span style={{ fontSize: 13, lineHeight: 1.45, color: '#3b2a63' }}>{bio || 'Summary'}</span>
            </div>
            <span style={{ fontSize: 11, color: FAINT }}>AI summary · may contain mistakes</span>
          </div>
        </div>
      </WebRoot>
    );
  }

  if (kind === 'ios-peek' || kind === 'ios-link') {
    const link = kind === 'ios-link';
    return (
      <Phone p="ios" w={360} h={num(spec, 'height', 640)}>
        <div className="flex flex-col" style={{ padding: '6px 14px', gap: 8 }}>
          {[['l', 'Who’s running the design crit?'], ['r', link ? `Notes are here ${domain}` : `@${name} is! She has the Figma ready`], ['l', 'Perfect, thanks']].map(([s, t], i) => (
            <span key={i} style={{ alignSelf: s === 'r' ? 'flex-end' : 'flex-start', background: s === 'r' ? IOS_BLUE : '#e9e9eb', color: s === 'r' ? '#fff' : '#000', padding: '8px 13px', borderRadius: 18, fontSize: 17, maxWidth: 260 }}>{t}</span>
          ))}
        </div>
        <div className="absolute inset-0 z-20" style={{ background: 'rgba(0,0,0,0.12)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' }} />
        <div className="absolute z-30 flex flex-col" style={{ left: 20, right: 20, top: 96, gap: 10 }}>
          <div data-m="card" className="flex flex-col overflow-hidden" style={{ borderRadius: 16, background: '#fff', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
            {link ? (
              <>
                <div style={{ height: 150, background: mesh('#fecaca', '#fde68a', '#bfdbfe', '#fff7ed') }} />
                <div style={{ padding: 14 }}><div style={{ fontSize: 17, fontWeight: 600 }}>{title}</div><div style={{ fontSize: 14, color: IOS_SUB, marginTop: 2 }}>{domain}</div></div>
              </>
            ) : (
              <div className="flex flex-col items-center" style={{ padding: '22px 16px 16px', gap: 6, background: `linear-gradient(180deg, ${alpha(hueOf(name), 0.25)}, #fff 60%)` }}>
                <Av n={name} s={80} />
                <span style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>{name}</span>
                <span style={{ fontSize: 15, color: IOS_SUB, textAlign: 'center' }}>{bio}</span>
                <div className="flex w-full" style={{ gap: 8, marginTop: 10 }}>
                  {[['MessageCircle', 'message'], ['Phone', 'call'], ['Video', 'video'], ['Mail', 'mail']].map(([i, l]) => (
                    <span key={l} className="flex flex-1 flex-col items-center" style={{ gap: 3, padding: '8px 0', borderRadius: 10, background: IOS_BG, color: accent, fontSize: 12 }}><Icon name={i} size={20} />{l}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div data-m="menu" role="menu" className="flex flex-col" style={{ width: 250, borderRadius: 14, overflow: 'hidden', background: 'rgba(249,249,249,0.86)', backdropFilter: 'blur(30px)' }}>
            {recs(spec, 'items').map(([l, ic], i) => (
              <div key={l} className="flex items-center" style={{ height: 44, padding: '0 16px', fontSize: 17, borderTop: i ? `0.5px solid ${IOS_SEP}` : undefined }}>
                <span className="flex-1" style={one}>{l}</span><Icon name={ic || 'Circle'} size={19} />
              </div>
            ))}
          </div>
        </div>
      </Phone>
    );
  }

  if (kind === 'ios-pointer') {
    return (
      <div data-m-root className="relative overflow-hidden" style={{ width: num(spec, 'width', 380), height: 440, borderRadius: 18, background: mesh('#dbeafe', '#fce7f3', '#dcfce7', '#f8fafc'), fontFamily: PLATFORM_FONT.ios, border: '1px solid #e4e4e7' }}>
        <div style={{ padding: '18px 18px 8px', fontSize: 28, fontWeight: 700 }}>Team</div>
        {[[name, 'Product design · Lisbon'], ['Leo Park', 'iOS engineering · Seoul'], ['Iris Nakamura', 'Research · Tokyo'], ['Rafael Ortiz', 'Brand · Mexico City']].map(([n, r], i) => (
          <div key={n} className="flex items-center" style={{ margin: '0 14px', padding: '10px 8px', gap: 12, borderRadius: 12, background: i === 0 ? 'rgba(255,255,255,0.6)' : undefined }}>
            <Av n={n} s={40} />
            <div className="flex flex-col"><span style={{ fontSize: 17 }}>{n}</span><span style={{ fontSize: 14, color: IOS_SUB }}>{r}</span></div>
          </div>
        ))}
        <span className="absolute z-40" style={{ left: 40, top: 92, width: 18, height: 18, borderRadius: 9, background: 'rgba(80,80,90,0.45)', border: '1px solid rgba(255,255,255,0.7)' }} />
        <div data-m="card" role="dialog" className="absolute z-30 flex flex-col" style={{ left: 70, top: 112, width: 280, padding: 16, gap: 10, borderRadius: 26, ...glass(false, 0.62) }}>
          <div className="flex items-center" style={{ gap: 12 }}>
            <Av n={name} s={52} />
            <div className="flex min-w-0 flex-col"><span style={{ fontSize: 17, fontWeight: 600 }}>{name}</span><span style={{ fontSize: 13, color: IOS_SUB, ...one }}>@{handle}</span></div>
          </div>
          {bio && <span style={{ fontSize: 15, lineHeight: 1.35 }}>{bio}</span>}
          <div className="flex flex-col" style={{ gap: 4 }}>{meta.map(([ic, t]) => <span key={t} className="flex items-center" style={{ gap: 6, fontSize: 13, color: IOS_SUB }}><Icon name={ic} size={14} />{t}</span>)}</div>
          <div className="flex" style={{ gap: 8 }}>
            <span className="flex flex-1 items-center justify-center" style={{ height: 38, borderRadius: 19, background: accent, color: '#fff', fontSize: 15, fontWeight: 600, gap: 6 }}><Icon name="MessageCircle" size={16} />{cta}</span>
            <span className="grid place-items-center" style={{ width: 38, height: 38, borderRadius: 19, background: 'rgba(255,255,255,0.7)', color: accent }}><Icon name="Video" size={18} /></span>
          </div>
        </div>
      </div>
    );
  }

  /* Android: m3-peek | m3-pointer | m3-expressive */
  const ex = kind === 'm3-expressive';
  const ptr = kind === 'm3-pointer';
  return (
    <Phone p="android" w={ptr ? 380 : 360} h={num(spec, 'height', 600)} status={!ptr} style={ptr ? { borderRadius: 16 } : undefined}>
      <M3Screen title={ptr ? 'Members' : 'Following'} nav={ptr ? 'ArrowLeft' : 'Menu'} rows={[[name, `@${handle}`], ['Leo Park', '@leopark'], ['Iris Nakamura', '@irisn'], ['Rafael Ortiz', '@rafa.o'], ['Ana Duarte', '@anad']]} />
      {!ptr && <div className="absolute inset-0 z-20" style={{ background: alpha(M.onSurface, 0.32) }} />}
      {ptr && <Cursor x={36} y={ptr ? 98 : 0} />}
      <div data-m="card" role="dialog" className="absolute z-30 flex flex-col" style={{ left: ptr ? 56 : 24, right: ptr ? undefined : 24, top: ptr ? 110 : 120, width: ptr ? 300 : undefined, padding: ex ? 0 : 20, gap: 12, overflow: 'hidden', borderRadius: ex ? 28 : ptr ? 12 : 28, background: ex ? M.scl : ptr ? M.sc : M.schh, boxShadow: '0 4px 12px rgba(0,0,0,0.18), 0 1px 3px rgba(0,0,0,0.2)' }}>
        {ex && (
          <div className="flex flex-col items-center" style={{ padding: '24px 20px 0', gap: 10, background: `linear-gradient(180deg, ${M.primCont}, ${M.scl})` }}>
            <span style={{ width: 96, height: 96, display: 'grid', placeItems: 'center', background: hueOf(name), color: '#fff', fontSize: 34, fontWeight: 600, clipPath: 'polygon(50% 0%, 61% 8%, 75% 5%, 81% 19%, 95% 25%, 92% 39%, 100% 50%, 92% 61%, 95% 75%, 81% 81%, 75% 95%, 61% 92%, 50% 100%, 39% 92%, 25% 95%, 19% 81%, 5% 75%, 8% 61%, 0% 50%, 8% 39%, 5% 25%, 19% 19%, 25% 5%, 39% 8%)' }}>{initials(name)}</span>
            <span style={{ fontSize: 28, fontWeight: 500, letterSpacing: -0.4, textAlign: 'center' }}>{name}</span>
          </div>
        )}
        <div className="flex flex-col" style={{ gap: 10, padding: ex ? '0 20px 20px' : 0 }}>
          {!ex && (
            <div className="flex items-center" style={{ gap: 14 }}>
              <Av n={name} s={ptr ? 44 : 56} />
              <div className="flex min-w-0 flex-col"><span style={{ fontSize: ptr ? 16 : 22, fontWeight: ptr ? 500 : 400 }}>{name}</span><span style={{ fontSize: 14, color: M.onVar }}>@{handle}</span></div>
            </div>
          )}
          {bio && <span style={{ fontSize: 14, lineHeight: 1.45, color: M.onVar, textAlign: ex ? 'center' : undefined }}>{bio}</span>}
          <div className="flex" style={{ gap: 8, justifyContent: ex ? 'center' : undefined }}>
            {stats.map(([l, v]) => (
              <span key={l} className="flex flex-col" style={{ flex: ex ? 1 : undefined, alignItems: ex ? 'center' : undefined, padding: ex ? '10px 0' : '0 12px 0 0', borderRadius: 16, background: ex ? M.sc : undefined }}>
                <b style={{ fontSize: ex ? 20 : 16, fontWeight: 600 }}>{v}</b><span style={{ fontSize: 12, color: M.onVar }}>{l}</span>
              </span>
            ))}
          </div>
          <div className="flex" style={{ gap: 8 }}>
            <span className="flex flex-1 items-center justify-center" style={{ height: ex ? 56 : 40, borderRadius: ex ? 28 : 20, background: accent, color: '#fff', fontSize: ex ? 16 : 14, fontWeight: 500, gap: 8 }}><Icon name="UserPlus" size={18} />{cta}</span>
            <span className="grid place-items-center" style={{ width: ex ? 56 : 40, height: ex ? 56 : 40, borderRadius: ex ? 16 : 20, background: M.sec, color: M.onSec }}><Icon name="MessageCircle" size={20} /></span>
          </div>
        </div>
      </div>
    </Phone>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Inspector panel                                                  */
/* ------------------------------------------------------------------ */

/** fields: `Section::Label::value::type::extra` — type num | color | select | toggle | seg | slider | text. */
type Field = { sec: string; label: string; value: string; type: string; extra: string };
const fieldsOf = (spec: ComponentSpec): Field[] => recs(spec, 'fields').map(([sec, label, value, type, extra]) => ({ sec: sec ?? '', label: label ?? '', value: value ?? '', type: type || 'num', extra: extra ?? '' }));
const bySection = (fs: Field[]) => {
  const out: [string, Field[]][] = [];
  fs.forEach((f) => {
    const last = out[out.length - 1];
    if (last && last[0] === f.sec) last[1].push(f);
    else out.push([f.sec, [f]]);
  });
  return out;
};
const swatch = (v: string) => (/^#[0-9a-f]{6}$/i.test(v) ? v : v.startsWith('linear') ? v : '#d0d5dd');

function WebField({ f, dark, accent }: { f: Field; dark?: boolean; accent: string }) {
  const showLabel = f.label && f.label !== f.sec;
  const box: CSSProperties = { height: 28, borderRadius: 6, background: dark ? 'rgba(255,255,255,0.06)' : '#f5f5f6', display: 'flex', alignItems: 'center', gap: 6, padding: '0 8px', fontSize: 12, color: dark ? '#e6e7ea' : INK, minWidth: 0 };
  const lab = dark ? '#7a8190' : FAINT;
  const wide = ['color', 'select', 'toggle', 'seg', 'slider', 'text'].includes(f.type);
  let body: ReactNode;
  if (f.type === 'color')
    body = (
      <span style={box}>
        <span style={{ width: 14, height: 14, borderRadius: 3, background: swatch(f.value), boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.1)', flexShrink: 0 }} />
        <span className="flex-1" style={{ ...one, fontFamily: 'ui-monospace, SFMono-Regular, monospace', textTransform: 'uppercase' }}>{f.value.replace('#', '')}</span>
        <span style={{ color: lab }}>{f.extra || '100%'}</span>
        <Icon name="Eye" size={13} style={{ color: lab }} />
      </span>
    );
  else if (f.type === 'toggle')
    body = (
      <span className="flex items-center justify-between" style={{ fontSize: 12, height: 28 }}>
        <span style={{ color: dark ? '#c9ced8' : '#344054' }}>{f.label}</span>
        <WebSwitch on={f.value === 'on'} c={accent} />
      </span>
    );
  else if (f.type === 'seg') {
    const icons = f.extra.split(',').map((x) => x.trim()).filter(Boolean);
    body = (
      <span className="flex" style={{ ...box, padding: 2, gap: 2 }}>
        {icons.map((ic, i) => (
          <span key={ic + i} className="grid flex-1 place-items-center" style={{ height: 24, borderRadius: 5, background: String(i) === f.value ? (dark ? 'rgba(255,255,255,0.14)' : '#fff') : undefined, boxShadow: String(i) === f.value && !dark ? '0 1px 2px rgba(16,24,40,0.12)' : undefined, color: String(i) === f.value ? (dark ? '#fff' : INK) : lab }}>
            <Icon name={ic} size={14} />
          </span>
        ))}
      </span>
    );
  } else if (f.type === 'slider')
    body = (
      <span className="flex items-center" style={{ gap: 8, height: 28 }}>
        <span className="relative flex-1" style={{ height: 4, borderRadius: 2, background: dark ? 'rgba(255,255,255,0.12)' : '#e4e7ec' }}>
          <span className="absolute" style={{ left: 0, top: 0, bottom: 0, width: `${Math.min(100, +f.value || 0)}%`, borderRadius: 2, background: accent }} />
          <span className="absolute" style={{ left: `calc(${Math.min(100, +f.value || 0)}% - 7px)`, top: -5, width: 14, height: 14, borderRadius: 7, background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.3)' }} />
        </span>
        <span style={{ ...box, width: 48, justifyContent: 'flex-end' }}>{f.value}{f.extra}</span>
      </span>
    );
  else if (f.type === 'select' || f.type === 'text')
    body = (
      <span style={box}>
        <span className="flex-1" style={one}>{f.value}</span>
        {f.type === 'select' && <Icon name="ChevronDown" size={13} style={{ color: lab }} />}
      </span>
    );
  else
    body = (
      <span style={box}>
        <span style={{ color: lab, minWidth: 10 }}>{f.extra ? <Icon name={f.extra} size={12} /> : f.label}</span>
        <span className="flex-1" style={one}>{f.value}</span>
      </span>
    );
  return (
    <div style={{ gridColumn: wide ? '1 / -1' : undefined }}>
      {wide && f.type !== 'toggle' && showLabel && <div style={{ fontSize: 11, color: lab, marginBottom: 4 }}>{f.label}</div>}
      {body}
    </div>
  );
}

function WebInspector({ fields, dark, accent, header, w = 240, style }: { fields: Field[]; dark?: boolean; accent: string; header: ReactNode; w?: number; style?: CSSProperties }) {
  const line = dark ? 'rgba(255,255,255,0.08)' : LINE;
  return (
    <aside data-m="inspector" aria-label="Inspector" className="absolute flex flex-col" style={{ right: 0, top: 0, bottom: 0, width: w, borderLeft: `1px solid ${line}`, background: dark ? '#14161c' : '#fff', zIndex: 10, overflow: 'hidden', ...style }}>
      {header}
      {bySection(fields).map(([sec, fs]) => (
        <section key={sec} style={{ padding: '10px 12px', borderBottom: `1px solid ${line}` }}>
          <div className="flex items-center justify-between" style={{ fontSize: 12, fontWeight: 600, marginBottom: 8, color: dark ? '#e6e7ea' : INK }}>
            {sec}
            <Icon name="Plus" size={14} style={{ color: dark ? '#7a8190' : FAINT }} />
          </div>
          <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 6 }}>
            {fs.map((f, i) => <WebField key={i} f={f} dark={dark} accent={accent} />)}
          </div>
        </section>
      ))}
    </aside>
  );
}

/** Mobile inspector rows (iOS grouped / M3 list). */
function MobileField({ f, p, accent }: { f: Field; p: Platform; accent: string }) {
  const ios = p === 'ios';
  const sub = ios ? IOS_SUB : M.onVar;
  if (f.type === 'color') {
    const cols = (f.extra || f.value).split(',').map((x) => x.trim());
    return (
      <div className="flex flex-col" style={{ gap: 8, padding: '10px 0' }}>
        <span style={{ fontSize: ios ? 15 : 14, color: sub }}>{f.label}</span>
        <div className="flex" style={{ gap: 10 }}>
          {cols.map((c) => (
            <span key={c} style={{ width: 30, height: 30, borderRadius: 15, background: swatch(c), boxShadow: c === f.value ? `0 0 0 2px #fff, 0 0 0 4px ${accent}` : 'inset 0 0 0 1px rgba(0,0,0,0.1)' }} />
          ))}
          <span style={{ width: 30, height: 30, borderRadius: 15, background: 'conic-gradient(#f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)' }} />
        </div>
      </div>
    );
  }
  if (f.type === 'slider')
    return (
      <div className="flex flex-col" style={{ gap: 8, padding: '10px 0' }}>
        <span className="flex justify-between" style={{ fontSize: ios ? 15 : 14, color: sub }}>{f.label}<span style={{ color: ios ? '#000' : M.onSurface }}>{f.value}{f.extra}</span></span>
        <span className="relative" style={{ height: ios ? 4 : 16, borderRadius: 8, background: ios ? 'rgba(120,120,128,0.2)' : M.sec }}>
          <span className="absolute" style={{ left: 0, top: 0, bottom: 0, width: `${Math.min(100, +f.value || 0)}%`, borderRadius: 8, background: accent }} />
          <span className="absolute" style={ios ? { left: `calc(${Math.min(100, +f.value || 0)}% - 14px)`, top: -12, width: 28, height: 28, borderRadius: 14, background: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,0.2)' } : { left: `calc(${Math.min(100, +f.value || 0)}% + 4px)`, top: -12, width: 4, height: 40, borderRadius: 2, background: accent }} />
        </span>
      </div>
    );
  if (f.type === 'seg') {
    const opts = f.extra.split(',').map((x) => x.trim());
    return (
      <div className="flex" style={{ gap: ios ? 0 : 2, padding: ios ? 2 : 0, borderRadius: ios ? 9 : 20, background: ios ? 'rgba(118,118,128,0.12)' : undefined, margin: '8px 0' }}>
        {opts.map((o, i) => {
          const on = String(i) === f.value;
          return (
            <span key={o} className="flex flex-1 items-center justify-center" style={{ height: ios ? 30 : 40, fontSize: 13, fontWeight: on ? 600 : 500, gap: 4, borderRadius: ios ? 7 : i === 0 ? '20px 4px 4px 20px' : i === opts.length - 1 ? '4px 20px 20px 4px' : 4, background: on ? (ios ? '#fff' : M.sec) : ios ? undefined : M.sc, boxShadow: on && ios ? '0 3px 8px rgba(0,0,0,0.12)' : undefined, color: on && !ios ? M.onSec : undefined }}>
              {on && !ios && <Icon name="Check" size={16} />}{o}
            </span>
          );
        })}
      </div>
    );
  }
  return (
    <div className="flex items-center justify-between" style={{ minHeight: ios ? 44 : 52, gap: 10 }}>
      <span style={{ fontSize: ios ? 17 : 16 }}>{f.label}</span>
      {f.type === 'toggle' ? (
        ios ? <IosSwitch on={f.value === 'on'} c="#34c759" /> : <M3Switch on={f.value === 'on'} c={accent} />
      ) : f.type === 'num' ? (
        <span className="flex items-center" style={{ gap: 10 }}>
          <span style={{ fontSize: ios ? 17 : 16, color: sub }}>{f.value}</span>
          <span className="flex" style={{ borderRadius: ios ? 8 : 18, overflow: 'hidden', background: ios ? 'rgba(118,118,128,0.12)' : undefined, border: ios ? undefined : `1px solid ${M.outlineVar}` }}>
            <span className="grid place-items-center" style={{ width: 44, height: 32 }}><Icon name="Minus" size={16} /></span>
            <span style={{ width: 1, background: ios ? 'rgba(60,60,67,0.2)' : M.outlineVar }} />
            <span className="grid place-items-center" style={{ width: 44, height: 32 }}><Icon name="Plus" size={16} /></span>
          </span>
        </span>
      ) : (
        <span className="flex items-center" style={{ gap: 4, fontSize: ios ? 17 : 14, color: ios ? sub : M.onVar }}>{f.value}<Icon name={ios ? 'ChevronsUpDown' : 'ChevronDown'} size={15} /></span>
      )}
    </div>
  );
}

/** Small canvas sketch with a selected shape. */
function CanvasArt({ accent, dark, label }: { accent: string; dark?: boolean; label: string }) {
  return (
    <div className="absolute inset-0" style={{ background: dark ? '#101115' : '#f4f4f5', backgroundImage: `radial-gradient(${dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.07)'} 1px, transparent 1px)`, backgroundSize: '14px 14px' }}>
      <div className="absolute flex flex-col" style={{ left: 24, top: 70, width: 150, borderRadius: 16, padding: 14, gap: 8, background: '#fff', color: INK, boxShadow: `0 0 0 1.5px ${accent}, 0 8px 20px rgba(0,0,0,0.08)` }}>
        <span style={{ width: 32, height: 32, borderRadius: 9, background: mesh('#a5b4fc', '#f9a8d4', '#fde68a', '#eef2ff') }} />
        <span style={{ fontSize: 14, fontWeight: 700 }}>Savings goal</span>
        <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.5 }}>€3,420</span>
        <span style={{ height: 6, borderRadius: 3, background: '#eef2ff' }}><span style={{ display: 'block', width: '68%', height: 6, borderRadius: 3, background: accent }} /></span>
      </div>
      <span className="absolute" style={{ left: 24, top: 52, fontSize: 11, color: accent, fontWeight: 500 }}>{label}</span>
      <span className="absolute" style={{ left: 74, top: 244, fontSize: 10, color: '#fff', background: accent, padding: '1px 5px', borderRadius: 3 }}>150 × 168</span>
    </div>
  );
}

/**
 * Inspector panel. kinds: web-design | web-dark (glassy) | web-issue (AI) | ios-ipad | ios-sheet |
 * ios-glass (Liquid Glass) | m3-side | m3-sheet | m3-expressive
 */
export function InspectorR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-ipad' : platform === 'android' ? 'm3-side' : 'web-design');
  const accent = str(spec, 'accent', platform === 'ios' ? IOS_BLUE : platform === 'android' ? M.primary : '#0d99ff');
  const fields = fieldsOf(spec);
  const title = str(spec, 'title', 'Card / Savings');

  if (kind === 'web-design' || kind === 'web-dark') {
    const dark = kind === 'web-dark';
    const tabs = pipes(spec, 'tabs');
    return (
      <WebRoot w={num(spec, 'width', 480)} h={num(spec, 'height', 470)} dark={dark}>
        <CanvasArt accent={accent} dark={dark} label={title} />
        <WebInspector
          fields={fields}
          dark={dark}
          accent={accent}
          w={250}
          style={dark ? { ...glass(true, 0.8), borderRadius: 0, borderLeft: '1px solid rgba(255,255,255,0.1)', borderTop: 'none', borderRight: 'none', borderBottom: 'none' } : undefined}
          header={
            <div className="flex items-center" style={{ height: 40, padding: '0 12px', gap: 14, fontSize: 12, borderBottom: `1px solid ${dark ? 'rgba(255,255,255,0.08)' : LINE}` }}>
              {tabs.map((t, i) => <span key={t} style={{ fontWeight: i === 0 ? 600 : 500, color: i === 0 ? (dark ? '#fff' : INK) : dark ? '#7a8190' : FAINT }}>{t}</span>)}
              <span className="flex-1" />
              <span style={{ color: dark ? '#7a8190' : FAINT }}>100%</span>
            </div>
          }
        />
      </WebRoot>
    );
  }

  if (kind === 'web-issue') {
    return (
      <WebRoot w={num(spec, 'width', 480)} h={num(spec, 'height', 470)}>
        <div className="absolute flex flex-col" style={{ left: 0, top: 0, bottom: 0, right: 230, padding: 20, gap: 10 }}>
          <span style={{ fontSize: 12, color: SUB }}>ORB-412</span>
          <span style={{ fontSize: 19, fontWeight: 600, letterSpacing: -0.3 }}>{title}</span>
          <span style={{ fontSize: 14, color: '#475467', lineHeight: 1.55 }}>Stripe-style retries fail for merchants whose endpoints time out at 10s. We should back off with jitter and cap at 6 attempts.</span>
          <div className="flex flex-col" style={{ gap: 8, padding: 12, borderRadius: 12, background: 'linear-gradient(135deg, #f5f3ff, #eef2ff)', border: '1px solid #e9e3ff' }}>
            <span className="flex items-center" style={{ gap: 6, fontSize: 12, fontWeight: 600, color: '#6d28d9' }}><Icon name="Sparkles" size={13} />Suggested by AI</span>
            <span style={{ fontSize: 13, color: '#3b2a63', lineHeight: 1.45 }}>{str(spec, 'aiNote', 'Similar to ORB-377. Set Priority to High and add the “payments” label?')}</span>
            <span className="flex" style={{ gap: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 600, padding: '4px 10px', borderRadius: 6, background: '#7c3aed', color: '#fff' }}>Apply</span>
              <span style={{ fontSize: 12, fontWeight: 600, padding: '4px 10px', borderRadius: 6, color: '#6d28d9' }}>Dismiss</span>
            </span>
          </div>
        </div>
        <aside data-m="inspector" className="absolute flex flex-col" style={{ right: 0, top: 0, bottom: 0, width: 230, borderLeft: `1px solid ${LINE}`, background: '#fcfcfd', padding: '14px 14px', gap: 2 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: SUB, marginBottom: 6 }}>Properties</span>
          {fields.map((f) => (
            <div key={f.label} className="grid items-center" style={{ gridTemplateColumns: '78px minmax(0, 1fr)', height: 34, fontSize: 13 }}>
              <span style={{ color: SUB }}>{f.label}</span>
              <span className="flex items-center" style={{ gap: 6, padding: '4px 6px', borderRadius: 6, color: INK, ...one, background: f.extra === 'ai' ? '#f5f3ff' : undefined, boxShadow: f.extra === 'ai' ? 'inset 0 0 0 1px #ddd6fe' : undefined }}>
                {f.type === 'person' ? <Av n={f.value} s={18} /> : f.type === 'color' ? <span style={{ width: 8, height: 8, borderRadius: 4, background: '#f79009', flexShrink: 0 }} /> : f.extra && f.extra !== 'ai' ? <Icon name={f.extra} size={14} style={{ color: SUB, flexShrink: 0 }} /> : null}
                <span style={one}>{f.value}</span>
                {f.extra === 'ai' && <Icon name="Sparkles" size={12} style={{ color: '#7c3aed', marginLeft: 'auto', flexShrink: 0 }} />}
              </span>
            </div>
          ))}
        </aside>
      </WebRoot>
    );
  }

  if (kind === 'ios-ipad') {
    const segs = pipes(spec, 'tabs');
    return (
      <div data-m-root className="relative overflow-hidden" style={{ width: num(spec, 'width', 380), height: num(spec, 'height', 500), borderRadius: 18, fontFamily: PLATFORM_FONT.ios, border: '1px solid #e4e4e7' }}>
        <CanvasArt accent={accent} label={title} />
        <aside data-m="inspector" className="absolute flex flex-col" style={{ right: 10, top: 10, bottom: 10, width: 200, borderRadius: 16, background: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,0.14)', padding: '10px 12px', overflow: 'hidden' }}>
          <div className="flex" style={{ padding: 2, borderRadius: 9, background: 'rgba(118,118,128,0.12)', marginBottom: 6 }}>
            {segs.map((t, i) => <span key={t} className="flex-1 text-center" style={{ fontSize: 13, fontWeight: i === 0 ? 600 : 500, padding: '5px 0', borderRadius: 7, background: i === 0 ? '#fff' : undefined, boxShadow: i === 0 ? '0 3px 8px rgba(0,0,0,0.12)' : undefined }}>{t}</span>)}
          </div>
          {fields.map((f, i) => (
            <div key={i} style={{ borderTop: i ? `0.5px solid ${IOS_SEP}` : undefined }}>
              <div style={{ transform: 'scale(0.9)', transformOrigin: 'left center', width: '111%' }}><MobileField f={f} p="ios" accent={accent} /></div>
            </div>
          ))}
        </aside>
      </div>
    );
  }

  if (kind === 'ios-sheet' || kind === 'ios-glass') {
    const g = kind === 'ios-glass';
    return (
      <Phone p="ios" w={360} h={num(spec, 'height', 680)} bg={g ? '#111' : '#f4f4f5'} ink={g ? '#fff' : '#000'}>
        {g ? (
          <div className="absolute inset-0" style={{ background: mesh('#f59e0b', '#ec4899', '#1e3a8a', '#0f172a') }} />
        ) : (
          <div className="absolute" style={{ inset: '46px 0 0 0' }}><CanvasArt accent={accent} label={title} /></div>
        )}
        <div className="absolute z-30 flex flex-col" style={{ left: g ? 12 : 0, right: g ? 12 : 0, bottom: g ? 30 : 0, padding: g ? '12px 18px 14px' : '8px 18px 34px', borderRadius: g ? 32 : '22px 22px 0 0', ...(g ? glass(false, 0.6) : { background: '#fff', boxShadow: '0 -8px 30px rgba(0,0,0,0.12)' }) }}>
          <span style={{ alignSelf: 'center', width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)', marginBottom: 8 }} />
          <div className="flex items-center justify-between" style={{ marginBottom: 4 }}>
            <span style={{ fontSize: 17, fontWeight: 600 }}>{str(spec, 'sheetTitle', 'Format')}</span>
            <span className="grid place-items-center" style={{ width: 30, height: 30, borderRadius: 15, background: 'rgba(118,118,128,0.14)', color: IOS_SUB }}><Icon name="X" size={16} strokeWidth={2.6} /></span>
          </div>
          {fields.map((f, i) => (
            <div key={i} style={{ borderTop: i && f.type !== 'seg' ? `0.5px solid ${IOS_SEP}` : undefined }}>
              <MobileField f={f} p="ios" accent={accent} />
            </div>
          ))}
        </div>
      </Phone>
    );
  }

  /* Android */
  if (kind === 'm3-side') {
    return (
      <div data-m-root className="relative overflow-hidden" style={{ width: num(spec, 'width', 380), height: num(spec, 'height', 520), borderRadius: 16, fontFamily: PLATFORM_FONT.android, color: M.onSurface, border: '1px solid #e4e4e7' }}>
        <CanvasArt accent={accent} label={title} />
        <aside data-m="inspector" className="absolute flex flex-col" style={{ right: 0, top: 0, bottom: 0, width: 216, background: M.scl, borderRadius: '16px 0 0 16px', padding: '12px 16px', boxShadow: '-2px 0 8px rgba(0,0,0,0.08)' }}>
          <div className="flex items-center justify-between" style={{ height: 44 }}>
            <span style={{ fontSize: 20 }}>{str(spec, 'sheetTitle', 'Properties')}</span>
            <Icon name="X" size={22} style={{ color: M.onVar }} />
          </div>
          {bySection(fields).map(([sec, fs]) => (
            <div key={sec} style={{ borderTop: `1px solid ${M.outlineVar}`, paddingTop: 8, marginTop: 4 }}>
              <span style={{ fontSize: 13, fontWeight: 500, color: accent }}>{sec}</span>
              {fs.map((f, i) => <div key={i} style={{ transform: 'scale(0.9)', transformOrigin: 'left center', width: '111%' }}><MobileField f={f} p="android" accent={accent} /></div>)}
            </div>
          ))}
        </aside>
      </div>
    );
  }
  const ex = kind === 'm3-expressive';
  return (
    <Phone p="android" w={360} h={num(spec, 'height', 680)}>
      <div className="absolute" style={{ inset: '28px 0 0 0' }}><CanvasArt accent={accent} label={title} /></div>
      <div className="absolute inset-0 z-20" style={{ background: alpha(M.onSurface, 0.2) }} />
      <div className="absolute z-30 flex flex-col" style={{ left: ex ? 8 : 0, right: ex ? 8 : 0, bottom: ex ? 8 : 0, padding: '8px 20px 30px', borderRadius: ex ? 36 : '28px 28px 0 0', background: M.scl }}>
        <span style={{ alignSelf: 'center', width: 32, height: 4, borderRadius: 2, background: M.outline, margin: '8px 0 14px', opacity: 0.5 }} />
        <span style={{ fontSize: ex ? 28 : 22, fontWeight: ex ? 500 : 400, letterSpacing: ex ? -0.4 : 0, marginBottom: 6 }}>{str(spec, 'sheetTitle', 'Edit style')}</span>
        {fields.map((f, i) => <MobileField key={i} f={f} p="android" accent={accent} />)}
        <div className="flex justify-end" style={{ gap: 8, marginTop: 10 }}>
          <span style={{ height: ex ? 56 : 40, padding: '0 24px', lineHeight: ex ? '56px' : '40px', borderRadius: ex ? 28 : 20, color: accent, fontSize: ex ? 16 : 14, fontWeight: 500 }}>Reset</span>
          <span style={{ height: ex ? 56 : 40, padding: '0 28px', lineHeight: ex ? '56px' : '40px', borderRadius: ex ? 16 : 20, background: accent, color: '#fff', fontSize: ex ? 16 : 14, fontWeight: 500 }}>Apply</span>
        </div>
      </div>
    </Phone>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Modal wizard                                                     */
/* ------------------------------------------------------------------ */

/** M3 Expressive wavy progress indicator. */
function Wavy({ pct, c, w = 300 }: { pct: number; c: string; w?: number }) {
  const done = (w * pct) / 100;
  let d = 'M2 8';
  for (let x = 2; x < done; x += 4) d += ` L${x.toFixed(1)} ${(8 + 3 * Math.sin(x / 6)).toFixed(2)}`;
  return (
    <svg aria-hidden width={w} height="16" viewBox={`0 0 ${w} 16`}>
      <path d={d} fill="none" stroke={c} strokeWidth="4" strokeLinecap="round" />
      <line x1={done + 8} y1="8" x2={w - 2} y2="8" stroke={alpha(c, 0.24)} strokeWidth="4" strokeLinecap="round" />
      <circle cx={w - 2} cy="8" r="2" fill={c} />
    </svg>
  );
}

/**
 * Modal wizard. kinds: web-stepper | web-rail | web-ai (aurora + AI) | ios-sheet | ios-glass (Liquid Glass) |
 * ios-list | m3-fullscreen | m3-dialog | m3-expressive (wavy progress)
 */
export function ModalWizardR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-sheet' : platform === 'android' ? 'm3-fullscreen' : 'web-stepper');
  const accent = str(spec, 'accent', platform === 'ios' ? IOS_BLUE : platform === 'android' ? M.primary : '#3b5bdb');
  const title = str(spec, 'title', 'Create project');
  const steps = pipes(spec, 'steps');
  const cur = num(spec, 'current', 1);
  const heading = str(spec, 'heading');
  const body = str(spec, 'body');
  const options = recs(spec, 'options');
  const sel = str(spec, 'selected');
  const fields = recs(spec, 'fields');
  const cta = str(spec, 'cta', 'Continue');
  const pct = Math.round(((cur + 1) / Math.max(1, steps.length)) * 100);

  if (kind === 'web-stepper' || kind === 'web-rail' || kind === 'web-ai') {
    const ai = kind === 'web-ai';
    const rail = kind === 'web-rail';
    return (
      <WebRoot w={num(spec, 'width', 480)} h={num(spec, 'height', 470)}>
        <WebApp title="Projects" accent={accent} rows={[['Atlas mobile app', '12 members', 'Active'], ['Brand refresh 2026', '5 members', 'Active'], ['Pricing experiments', '3 members', 'Paused'], ['Help centre IA', '4 members', 'Done']]} actions={<Btn h={32} v="primary" c={accent} icon="Plus">New</Btn>} />
        <Scrim o={0.45} blur={2} />
        <div data-m="dialog" role="dialog" aria-modal className="absolute z-30 flex overflow-hidden" style={{ left: 20, right: 20, top: 26, bottom: 26, borderRadius: 16, background: ai ? AURORA : '#fff', boxShadow: '0 24px 48px -12px rgba(16,24,40,0.3)' }}>
          {rail && (
            <div className="flex shrink-0 flex-col" style={{ width: 150, padding: '20px 14px', background: '#f9fafb', borderRight: `1px solid ${LINE}`, gap: 4 }}>
              <span style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>{title}</span>
              {steps.map((s, i) => (
                <span key={s} className="flex items-center" style={{ gap: 8, height: 32, fontSize: 13, fontWeight: i === cur ? 600 : 500, color: i <= cur ? INK : FAINT }}>
                  <span className="grid place-items-center" style={{ width: 20, height: 20, borderRadius: 10, fontSize: 11, background: i < cur ? accent : '#fff', color: i < cur ? '#fff' : i === cur ? accent : FAINT, border: i < cur ? 'none' : `1.5px solid ${i === cur ? accent : '#d0d5dd'}` }}>{i < cur ? <Icon name="Check" size={12} strokeWidth={3} /> : i + 1}</span>
                  <span style={one}>{s}</span>
                </span>
              ))}
            </div>
          )}
          <div className="flex min-w-0 flex-1 flex-col" style={{ padding: 20, gap: 14 }}>
            {!rail && (
              <div className="flex items-center justify-between">
                <span className="flex items-center" style={{ gap: 8, fontSize: 16, fontWeight: 700 }}>{ai && <Icon name="Sparkles" size={16} style={{ color: '#7c3aed' }} />}{title}</span>
                <Icon name="X" size={18} style={{ color: SUB }} />
              </div>
            )}
            {!rail && !ai && (
              <div className="flex items-center" style={{ gap: 8 }}>
                {steps.map((s, i) => (
                  <span key={s} className="flex min-w-0 flex-1 items-center" style={{ gap: 6 }}>
                    <span className="grid shrink-0 place-items-center" style={{ width: 22, height: 22, borderRadius: 11, fontSize: 11, fontWeight: 600, background: i < cur ? accent : i === cur ? alpha(accent, 0.12) : '#f2f4f7', color: i < cur ? '#fff' : i === cur ? accent : FAINT, boxShadow: i === cur ? `0 0 0 1.5px ${accent}` : undefined }}>{i < cur ? <Icon name="Check" size={12} strokeWidth={3} /> : i + 1}</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: i <= cur ? INK : FAINT, ...one }}>{s}</span>
                    {i < steps.length - 1 && <span className="flex-1" style={{ height: 2, minWidth: 8, borderRadius: 1, background: i < cur ? accent : LINE }} />}
                  </span>
                ))}
              </div>
            )}
            {ai && (
              <div className="flex" style={{ gap: 4 }}>{steps.map((s, i) => <span key={s} className="flex-1" style={{ height: 4, borderRadius: 2, background: i <= cur ? '#7c3aed' : 'rgba(124,58,237,0.15)' }} />)}</div>
            )}
            <div className="flex flex-col" style={{ gap: 4 }}>
              <span style={{ fontSize: ai ? 20 : 15, fontWeight: 700, letterSpacing: ai ? -0.4 : 0 }}>{heading}</span>
              {body && <span style={{ fontSize: 13, color: SUB, lineHeight: 1.45 }}>{body}</span>}
            </div>
            {ai ? (
              <div className="flex flex-col" style={{ gap: 10 }}>
                <div style={{ padding: 12, borderRadius: 12, background: 'rgba(255,255,255,0.75)', border: '1px solid rgba(255,255,255,0.9)', fontSize: 13, lineHeight: 1.5, color: '#344054' }}>
                  {str(spec, 'prompt', 'A 6-week launch for our budgeting app’s family plan')}
                </div>
                <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 8 }}>
                  {options.map(([l, d, ic], i) => (
                    <div key={l} className="flex flex-col" style={{ gridColumn: i === 0 ? '1 / -1' : undefined, padding: 10, gap: 4, borderRadius: 12, background: 'rgba(255,255,255,0.8)', border: '1px solid #ede9fe' }}>
                      <span className="flex items-center" style={{ gap: 6, fontSize: 13, fontWeight: 600 }}><Icon name={ic || 'Sparkles'} size={14} style={{ color: '#7c3aed' }} />{l}</span>
                      <span style={{ fontSize: 12, color: SUB, lineHeight: 1.4 }}>{d}{i === options.length - 1 && <span style={{ display: 'inline-block', width: 2, height: 12, marginLeft: 2, background: '#7c3aed', verticalAlign: -2 }} />}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : rail ? (
              <div className="flex flex-col" style={{ gap: 10 }}>
                {fields.map(([l, v, hint]) => (
                  <label key={l} className="flex flex-col" style={{ gap: 5 }}>
                    <span style={{ fontSize: 13, fontWeight: 500, color: '#344054' }}>{l}</span>
                    <span style={{ height: 38, borderRadius: 8, border: `1px solid ${v ? '#d0d5dd' : accent}`, boxShadow: v ? '0 1px 2px rgba(16,24,40,0.05)' : `0 0 0 3px ${alpha(accent, 0.15)}`, padding: '0 12px', lineHeight: '38px', fontSize: 14, color: v ? INK : FAINT, ...one }}>{v || hint}</span>
                  </label>
                ))}
              </div>
            ) : (
              <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 8 }}>
                {options.map(([l, d, ic]) => {
                  const on = l === sel;
                  return (
                    <div key={l} className="relative flex flex-col" style={{ padding: 10, gap: 6, borderRadius: 10, border: `1.5px solid ${on ? accent : LINE}`, background: on ? alpha(accent, 0.04) : '#fff' }}>
                      <span className="grid place-items-center" style={{ width: 28, height: 28, borderRadius: 7, background: on ? accent : '#f2f4f7', color: on ? '#fff' : SUB }}><Icon name={ic || 'Square'} size={15} /></span>
                      <span style={{ fontSize: 13, fontWeight: 600 }}>{l}</span>
                      <span style={{ fontSize: 12, color: SUB, lineHeight: 1.35 }}>{d}</span>
                      {on && <Icon name="CircleCheck" size={16} className="absolute" style={{ right: 8, top: 8, color: accent }} />}
                    </div>
                  );
                })}
              </div>
            )}
            <div className="mt-auto flex items-center justify-between" style={{ borderTop: ai ? undefined : `1px solid ${LINE}`, paddingTop: 12, marginLeft: rail ? 0 : -20, marginRight: -20, padding: '12px 20px 0' }}>
              <span style={{ fontSize: 12, color: SUB }}>Step {cur + 1} of {steps.length}</span>
              <span className="flex" style={{ gap: 8 }}>
                <Btn h={34}>{str(spec, 'back', 'Back')}</Btn>
                <Btn h={34} v="primary" c={ai ? '#7c3aed' : accent}>{cta}</Btn>
              </span>
            </div>
          </div>
        </div>
      </WebRoot>
    );
  }

  if (kind === 'ios-sheet' || kind === 'ios-list' || kind === 'ios-glass') {
    const g = kind === 'ios-glass';
    const listy = kind === 'ios-list';
    return (
      <Phone p="ios" w={360} h={num(spec, 'height', 700)} bg={g ? mesh('#93c5fd', '#c4b5fd', '#fbcfe8', '#eef2ff') : '#000'} ink={g ? '#000' : '#fff'}>
        {!g && (
          <div className="absolute" style={{ left: 18, right: 18, top: 50, height: 60, borderRadius: '12px 12px 0 0', background: 'rgba(255,255,255,0.35)' }} />
        )}
        <div data-m="sheet" role="dialog" className="absolute z-30 flex flex-col" style={{ left: g ? 12 : 0, right: g ? 12 : 0, top: g ? 90 : 60, bottom: g ? 26 : 0, borderRadius: g ? 34 : '12px 12px 0 0', padding: '0 16px 30px', ...(g ? glass(false, 0.58) : { background: IOS_BG }) }}>
          <div className="flex items-center justify-between" style={{ height: 56, fontSize: 17 }}>
            {g ? <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, background: 'rgba(255,255,255,0.7)' }}><Icon name="ChevronLeft" size={20} strokeWidth={2.4} /></span> : <span style={{ color: accent }}>{cur > 0 ? 'Back' : 'Cancel'}</span>}
            <span style={{ fontWeight: 600 }}>{title}</span>
            {g ? <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, background: 'rgba(255,255,255,0.7)' }}><Icon name="X" size={18} strokeWidth={2.4} /></span> : <span style={{ color: accent, opacity: listy ? 1 : 0 }}>Skip</span>}
          </div>
          <div className="flex" style={{ gap: 6, marginBottom: 18 }}>{steps.map((s, i) => <span key={s} className="flex-1" style={{ height: 4, borderRadius: 2, background: i <= cur ? accent : 'rgba(120,120,128,0.2)' }} />)}</div>
          <span style={{ fontSize: g ? 30 : 28, fontWeight: 700, letterSpacing: 0.2, lineHeight: 1.15 }}>{heading}</span>
          {body && <span style={{ fontSize: 15, color: IOS_SUB, marginTop: 6, lineHeight: 1.35 }}>{body}</span>}
          <div className="flex flex-col" style={{ marginTop: 18, borderRadius: g ? 22 : 12, overflow: 'hidden', background: g ? 'rgba(255,255,255,0.6)' : '#fff', gap: 0 }}>
            {listy || g
              ? options.map(([l, d, ic], i) => (
                  <div key={l} className="flex items-center" style={{ gap: 12, padding: '10px 14px', minHeight: 56, borderTop: i ? `0.5px solid ${IOS_SEP}` : undefined }}>
                    <AppTile icon={ic || 'Circle'} c={l === sel ? accent : '#8e8e93'} s={32} r={8} />
                    <div className="flex min-w-0 flex-1 flex-col"><span style={{ fontSize: 17 }}>{l}</span><span style={{ fontSize: 13, color: IOS_SUB, ...one }}>{d}</span></div>
                    {l === sel ? <Icon name="CircleCheck" size={22} style={{ color: accent }} /> : <span style={{ width: 22, height: 22, borderRadius: 11, border: '1.5px solid #c7c7cc' }} />}
                  </div>
                ))
              : fields.map(([l, v, hint], i) => (
                  <div key={l} className="flex items-center" style={{ gap: 12, padding: '0 16px', height: 44, borderTop: i ? `0.5px solid ${IOS_SEP}` : undefined, fontSize: 17 }}>
                    <span style={{ width: 92, flexShrink: 0 }}>{l}</span>
                    <span className="flex-1" style={{ color: v ? '#000' : 'rgba(60,60,67,0.3)', ...one }}>{v || hint}</span>
                  </div>
                ))}
          </div>
          <div className="mt-auto flex flex-col items-center" style={{ gap: 12 }}>
            <span className="flex w-full items-center justify-center" style={{ height: 52, borderRadius: g ? 26 : 14, background: accent, color: '#fff', fontSize: 17, fontWeight: 600 }}>{cta}</span>
            <span style={{ fontSize: 15, color: IOS_SUB }}>Step {cur + 1} of {steps.length}</span>
          </div>
        </div>
      </Phone>
    );
  }

  if (kind === 'm3-dialog') {
    return (
      <Phone p="android" w={360} h={num(spec, 'height', 640)}>
        <M3Screen title="Home" rows={[['Living room lamp', 'On · 60%'], ['Thermostat', '21.5° · Heating'], ['Front door', 'Locked'], ['Garden lights', 'Scheduled 18:30']]} />
        <div className="absolute inset-0 z-20" style={{ background: alpha(M.onSurface, 0.32) }} />
        <div data-m="dialog" role="dialog" className="absolute z-30 flex flex-col" style={{ left: 24, right: 24, top: 120, borderRadius: 28, background: M.schh, padding: 24, gap: 14 }}>
          <div className="flex" style={{ gap: 6 }}>{steps.map((s, i) => <span key={s} style={{ width: i === cur ? 24 : 8, height: 8, borderRadius: 4, background: i <= cur ? accent : M.outlineVar }} />)}</div>
          <span style={{ fontSize: 24, color: M.onSurface }}>{heading}</span>
          {body && <span style={{ fontSize: 14, color: M.onVar, lineHeight: 1.45 }}>{body}</span>}
          <div className="flex flex-col">
            {options.map(([l, d]) => (
              <div key={l} className="flex items-center" style={{ gap: 14, minHeight: 56 }}>
                <span className="grid place-items-center" style={{ width: 20, height: 20, borderRadius: 10, border: `2px solid ${l === sel ? accent : M.onVar}` }}>{l === sel && <span style={{ width: 10, height: 10, borderRadius: 5, background: accent }} />}</span>
                <div className="flex min-w-0 flex-col"><span style={{ fontSize: 16 }}>{l}</span><span style={{ fontSize: 13, color: M.onVar }}>{d}</span></div>
              </div>
            ))}
          </div>
          <div className="flex justify-end" style={{ gap: 8 }}>
            <span style={{ height: 40, padding: '0 12px', lineHeight: '40px', color: accent, fontSize: 14, fontWeight: 500 }}>{str(spec, 'back', 'Back')}</span>
            <span style={{ height: 40, padding: '0 12px', lineHeight: '40px', color: accent, fontSize: 14, fontWeight: 500 }}>{cta}</span>
          </div>
        </div>
      </Phone>
    );
  }

  const ex = kind === 'm3-expressive';
  return (
    <Phone p="android" w={360} h={num(spec, 'height', 700)} bg={ex ? M.surface : M.surface}>
      <div data-m="dialog" role="dialog" className="flex flex-1 flex-col" style={{ padding: '0 0 24px' }}>
        <div className="flex items-center" style={{ height: 56, padding: '0 8px 0 4px', gap: 4 }}>
          <span className="grid place-items-center" style={{ width: 48, height: 48 }}><Icon name={ex ? 'ArrowLeft' : 'X'} size={24} /></span>
          <span className="flex-1" style={{ fontSize: 22, ...one }}>{ex ? '' : title}</span>
          {!ex && <span style={{ fontSize: 14, fontWeight: 500, color: accent, padding: '0 12px' }}>{cta}</span>}
        </div>
        <div style={{ padding: '0 16px' }}>
          {ex ? <Wavy pct={pct} c={accent} w={326} /> : <div style={{ height: 4, borderRadius: 2, background: M.sec }}><div style={{ width: `${pct}%`, height: 4, borderRadius: 2, background: accent }} /></div>}
        </div>
        <div className="flex flex-col" style={{ padding: '20px 24px 0', gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 500, letterSpacing: 0.5, color: accent, textTransform: 'uppercase' }}>Step {cur + 1} of {steps.length} · {steps[cur] ?? ''}</span>
          <span style={{ fontSize: ex ? 36 : 24, lineHeight: 1.12, fontWeight: ex ? 500 : 400, letterSpacing: ex ? -0.6 : 0 }}>{heading}</span>
          {body && <span style={{ fontSize: 14, color: M.onVar, lineHeight: 1.45 }}>{body}</span>}
        </div>
        <div className="flex flex-col" style={{ padding: '18px 16px 0', gap: ex ? 8 : 16 }}>
          {ex
            ? options.map(([l, d, ic]) => {
                const on = l === sel;
                return (
                  <div key={l} className="flex items-center" style={{ gap: 14, padding: '14px 16px', borderRadius: on ? 28 : 16, background: on ? M.primCont : M.sc, boxShadow: on ? `inset 0 0 0 2px ${accent}` : undefined }}>
                    <span className="grid place-items-center" style={{ width: 44, height: 44, borderRadius: on ? 14 : 22, background: on ? accent : M.sec, color: on ? '#fff' : M.onSec }}><Icon name={ic || 'Circle'} size={22} /></span>
                    <div className="flex min-w-0 flex-col"><span style={{ fontSize: 16, fontWeight: 500 }}>{l}</span><span style={{ fontSize: 13, color: M.onVar }}>{d}</span></div>
                  </div>
                );
              })
            : fields.map(([l, v, hint]) => (
                <div key={l} className="relative" style={{ height: 56, borderRadius: 4, border: `${v ? 1 : 2}px solid ${v ? M.outline : accent}`, padding: '0 16px', display: 'flex', alignItems: 'center', fontSize: 16, color: v ? M.onSurface : M.onVar }}>
                  <span className="absolute" style={{ left: 12, top: -9, padding: '0 4px', background: M.surface, fontSize: 12, color: v ? M.onVar : accent }}>{l}</span>
                  <span style={one}>{v || hint}</span>
                </div>
              ))}
        </div>
        {ex && (
          <div className="mt-auto flex" style={{ padding: '0 16px', gap: 8 }}>
            <span className="grid place-items-center" style={{ height: 56, padding: '0 24px', borderRadius: 28, border: `1px solid ${M.outlineVar}`, fontSize: 16, fontWeight: 500, color: M.onVar }}>{str(spec, 'back', 'Back')}</span>
            <span className="flex flex-1 items-center justify-center" style={{ height: 56, borderRadius: 28, background: accent, color: '#fff', fontSize: 16, fontWeight: 500, gap: 8 }}>{cta}<Icon name="ArrowRight" size={20} /></span>
          </div>
        )}
      </div>
    </Phone>
  );
}

/* ------------------------------------------------------------------ */
/* 6. Cookie consent                                                   */
/* ------------------------------------------------------------------ */

/** A marketing site behind consent UI. */
function SiteBg({ brand = 'Wayfare', accent = '#0e7490', dark }: { brand?: string; accent?: string; dark?: boolean }) {
  return (
    <div className="absolute inset-0 flex flex-col" style={{ background: dark ? AURORA_DARK : '#fff' }}>
      <div className="flex items-center justify-between" style={{ height: 52, padding: '0 20px', fontSize: 13, color: dark ? '#c9ced8' : '#475467' }}>
        <b className="flex items-center" style={{ gap: 6, fontSize: 15, color: dark ? '#fff' : INK }}><span style={{ width: 18, height: 18, borderRadius: 5, background: accent }} />{brand}</b>
        <span className="flex" style={{ gap: 16 }}><span>Stays</span><span>Flights</span><span>Deals</span></span>
      </div>
      <div style={{ margin: '6px 20px', height: 150, borderRadius: 16, background: mesh('#fde68a', '#67e8f9', '#0e7490', '#164e63'), position: 'relative' }}>
        <div className="absolute" style={{ left: 18, bottom: 16, color: '#fff' }}><div style={{ fontSize: 24, fontWeight: 800, letterSpacing: -0.6 }}>Autumn in the Azores</div><div style={{ fontSize: 13, opacity: 0.9 }}>Flights + 4 nights from €389</div></div>
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, padding: '6px 20px' }}>
        {[['Porto', '#fca5a5'], ['Seville', '#fcd34d'], ['Ljubljana', '#86efac']].map(([c, h]) => (
          <div key={c} className="flex flex-col" style={{ gap: 4 }}><span style={{ height: 70, borderRadius: 10, background: mesh(h, '#e0f2fe', '#fff', h) }} /><span style={{ fontSize: 13, fontWeight: 600, color: dark ? '#fff' : INK }}>{c}</span></div>
        ))}
      </div>
    </div>
  );
}

/**
 * Cookie consent. kinds: web-banner | web-prefs | web-floating (Liquid Glass on aurora) | ios-sheet | ios-prefs |
 * ios-glass | m3-sheet | m3-prefs | m3-expressive
 */
export function CookieConsentR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-sheet' : platform === 'android' ? 'm3-sheet' : 'web-banner');
  const accent = str(spec, 'accent', platform === 'ios' ? IOS_BLUE : platform === 'android' ? M.primary : '#0e7490');
  const title = str(spec, 'title', 'We value your privacy');
  const body = str(spec, 'body');
  const cats = recs(spec, 'categories');
  const buttons = pipes(spec, 'buttons');
  const link = str(spec, 'link', 'Cookie policy');
  const brand = str(spec, 'brand', 'Wayfare');

  if (kind === 'web-banner' || kind === 'web-floating') {
    const fl = kind === 'web-floating';
    return (
      <WebRoot w={num(spec, 'width', 480)} h={num(spec, 'height', 420)}>
        <SiteBg brand={brand} accent={accent} dark={fl} />
        <div data-m="banner" role="dialog" aria-label="Cookie consent" className="absolute z-30 flex flex-col" style={fl ? { left: 16, bottom: 16, width: 300, padding: 16, gap: 10, borderRadius: 20, color: '#fff', ...glass(true, 0.62) } : { left: 0, right: 0, bottom: 0, padding: '16px 20px', gap: 12, background: '#fff', borderTop: `1px solid ${LINE}`, boxShadow: '0 -12px 24px -8px rgba(16,24,40,0.12)' }}>
          <div className="flex items-start" style={{ gap: 10 }}>
            <span className="grid shrink-0 place-items-center" style={{ width: 32, height: 32, borderRadius: 10, background: fl ? 'rgba(255,255,255,0.12)' : alpha(accent, 0.1), color: fl ? '#fff' : accent }}><Icon name="Cookie" size={18} /></span>
            <div className="flex flex-col" style={{ gap: 3 }}>
              <span style={{ fontSize: 14, fontWeight: 700 }}>{title}</span>
              <span style={{ fontSize: 13, lineHeight: 1.45, color: fl ? '#c9ced8' : '#475467' }}>{body} <u style={{ color: fl ? '#fff' : accent }}>{link}</u></span>
            </div>
          </div>
          <div className="grid" style={{ gridTemplateColumns: `repeat(${fl ? 2 : buttons.length}, minmax(0, 1fr))`, gap: 8 }}>
            {buttons.map((b, i) => {
              const custom = i === 1 && buttons.length > 2;
              return (
                <span key={b} className="flex items-center justify-center" style={{ gridColumn: fl && custom ? '1 / -1' : undefined, order: fl && custom ? 3 : i, height: 38, borderRadius: fl ? 19 : 8, fontSize: 13, fontWeight: 600, background: custom ? 'transparent' : fl ? '#fff' : INK, color: custom ? (fl ? '#fff' : '#344054') : fl ? '#0b0d12' : '#fff', border: custom ? `1px solid ${fl ? 'rgba(255,255,255,0.3)' : '#d0d5dd'}` : 'none' }}>
                  {b}
                </span>
              );
            })}
          </div>
        </div>
      </WebRoot>
    );
  }

  if (kind === 'web-prefs') {
    return (
      <WebRoot w={num(spec, 'width', 480)} h={num(spec, 'height', 500)}>
        <SiteBg brand={brand} accent={accent} />
        <Scrim o={0.5} />
        <div data-m="dialog" role="dialog" aria-modal className="absolute z-30 flex flex-col" style={{ left: 24, right: 24, top: 22, bottom: 22, borderRadius: 16, background: '#fff', boxShadow: '0 24px 48px -12px rgba(16,24,40,0.3)' }}>
          <div className="flex items-center justify-between" style={{ padding: '16px 18px 10px' }}>
            <span style={{ fontSize: 16, fontWeight: 700 }}>{title}</span>
            <Icon name="X" size={18} style={{ color: SUB }} />
          </div>
          <span style={{ padding: '0 18px 10px', fontSize: 13, color: SUB, lineHeight: 1.45 }}>{body}</span>
          <div className="flex flex-col" style={{ padding: '0 18px', overflow: 'hidden' }}>
            {cats.map(([n, d, st]) => (
              <div key={n} className="flex items-start" style={{ gap: 12, padding: '10px 0', borderTop: `1px solid ${LINE}` }}>
                <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
                  <span className="flex items-center" style={{ gap: 6, fontSize: 14, fontWeight: 600 }}>{n}{st === 'locked' && <span style={{ fontSize: 11, fontWeight: 600, padding: '1px 6px', borderRadius: 10, background: '#ecfdf3', color: '#067647' }}>Always on</span>}</span>
                  <span style={{ fontSize: 12, color: SUB, lineHeight: 1.4 }}>{d}</span>
                </div>
                <WebSwitch on={st !== 'off'} c={accent} disabled={st === 'locked'} />
              </div>
            ))}
          </div>
          <div className="mt-auto grid" style={{ gridTemplateColumns: `repeat(${buttons.length}, minmax(0, 1fr))`, gap: 8, padding: '12px 18px', borderTop: `1px solid ${LINE}` }}>
            {buttons.map((b, i) => <Btn key={b} h={36} v={i === 1 ? 'secondary' : 'primary'} c={INK} style={{ fontSize: 13, padding: '0 8px' }}>{b}</Btn>)}
          </div>
        </div>
      </WebRoot>
    );
  }

  if (kind === 'ios-sheet' || kind === 'ios-glass') {
    const g = kind === 'ios-glass';
    return (
      <Phone p="ios" w={360} h={num(spec, 'height', 680)} bg={IOS_BG}>
        <IosScreen title={brand} rows={[['Morning brief', '7 stories · 6 min', 'Newspaper', '#ff9500'], ['Saved', '12 articles', 'Bookmark', '#5856d6'], ['Podcasts', 'New episode', 'Podcast', '#af52de']]} right="CircleUserRound" />
        {!g && <div className="absolute inset-0 z-20" style={{ background: 'rgba(0,0,0,0.3)' }} />}
        <div data-m="sheet" role="dialog" className="absolute z-30 flex flex-col" style={{ left: g ? 12 : 0, right: g ? 12 : 0, bottom: g ? 26 : 0, padding: g ? '20px 18px 18px' : '10px 20px 40px', gap: 12, borderRadius: g ? 32 : '14px 14px 0 0', ...(g ? glass(false, 0.66) : { background: '#fff' }) }}>
          {!g && <span style={{ alignSelf: 'center', width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)' }} />}
          <span className="grid place-items-center" style={{ width: 48, height: 48, borderRadius: 14, background: alpha(accent, 0.14), color: accent }}><Icon name="ShieldCheck" size={26} /></span>
          <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: 0.2 }}>{title}</span>
          <span style={{ fontSize: 15, lineHeight: 1.4, color: IOS_SUB }}>{body}</span>
          <div className="flex flex-col" style={{ gap: 8, marginTop: 4 }}>
            {buttons.slice(0, 2).map((b) => <span key={b} className="flex items-center justify-center" style={{ height: 50, borderRadius: g ? 25 : 12, background: alpha(accent, 0.14), color: accent, fontSize: 17, fontWeight: 600 }}>{b}</span>)}
            {buttons[2] && <span className="text-center" style={{ fontSize: 15, color: accent, paddingTop: 4 }}>{buttons[2]}</span>}
          </div>
        </div>
      </Phone>
    );
  }

  if (kind === 'ios-prefs') {
    return (
      <Phone p="ios" w={360} h={num(spec, 'height', 700)} bg={IOS_BG}>
        <div className="flex items-center justify-between" style={{ height: 44, padding: '0 16px', fontSize: 17 }}>
          <span style={{ color: accent }}>Cancel</span><b style={{ fontWeight: 600 }}>{title}</b><span style={{ color: accent, fontWeight: 600 }}>Save</span>
        </div>
        <span style={{ padding: '14px 20px 8px', fontSize: 13, color: IOS_SUB, lineHeight: 1.35 }}>{body}</span>
        <div style={{ margin: '0 16px', borderRadius: 12, background: '#fff', overflow: 'hidden' }}>
          {cats.map(([n, d, st], i) => (
            <div key={n} className="flex items-center" style={{ gap: 12, padding: '10px 16px', borderTop: i ? `0.5px solid ${IOS_SEP}` : undefined }}>
              <div className="flex min-w-0 flex-1 flex-col"><span style={{ fontSize: 17 }}>{n}</span><span style={{ fontSize: 13, color: IOS_SUB, lineHeight: 1.3 }}>{d}</span></div>
              <IosSwitch on={st !== 'off'} disabled={st === 'locked'} />
            </div>
          ))}
        </div>
        <span style={{ padding: '8px 32px', fontSize: 13, color: IOS_SUB }}>Strictly necessary data keeps you signed in and can’t be turned off. <span style={{ color: accent }}>{link}</span></span>
        <div className="mt-auto flex" style={{ gap: 10, padding: '0 16px 40px' }}>
          {buttons.slice(0, 2).map((b) => <span key={b} className="flex flex-1 items-center justify-center" style={{ height: 50, borderRadius: 12, background: '#fff', color: accent, fontSize: 17, fontWeight: 600 }}>{b}</span>)}
        </div>
      </Phone>
    );
  }

  if (kind === 'm3-prefs') {
    return (
      <Phone p="android" w={360} h={num(spec, 'height', 700)}>
        <M3Screen title={title} nav="ArrowLeft" actions={[]} />
        <span style={{ padding: '0 24px 8px', fontSize: 14, color: M.onVar, lineHeight: 1.45 }}>{body}</span>
        {cats.map(([n, d, st]) => (
          <div key={n} className="flex items-center" style={{ gap: 16, padding: '12px 24px' }}>
            <div className="flex min-w-0 flex-1 flex-col"><span style={{ fontSize: 16 }}>{n}</span><span style={{ fontSize: 14, color: M.onVar, lineHeight: 1.35 }}>{d}</span></div>
            <M3Switch on={st !== 'off'} c={accent} disabled={st === 'locked'} />
          </div>
        ))}
        <div className="mt-auto flex" style={{ gap: 8, padding: '0 24px 32px' }}>
          {buttons.slice(0, 2).map((b) => <span key={b} className="flex flex-1 items-center justify-center" style={{ height: 40, borderRadius: 20, background: M.sec, color: M.onSec, fontSize: 14, fontWeight: 500 }}>{b}</span>)}
        </div>
      </Phone>
    );
  }

  const ex = kind === 'm3-expressive';
  return (
    <Phone p="android" w={360} h={num(spec, 'height', 680)}>
      <M3Screen title={brand} rows={[['Morning brief', '7 stories · 6 min'], ['Saved for later', '12 articles'], ['Audio editions', 'New episode']]} />
      <div className="absolute inset-0 z-20" style={{ background: alpha(M.onSurface, 0.32) }} />
      <div data-m="sheet" role="dialog" className="absolute z-30 flex flex-col" style={{ left: ex ? 10 : 0, right: ex ? 10 : 0, bottom: ex ? 12 : 0, padding: '8px 24px 32px', gap: 12, borderRadius: ex ? 40 : '28px 28px 0 0', background: ex ? M.scl : M.sc }}>
        <span style={{ alignSelf: 'center', width: 32, height: 4, borderRadius: 2, background: M.outline, opacity: 0.5, margin: '8px 0' }} />
        {ex && <span className="grid place-items-center" style={{ width: 64, height: 64, background: M.tertCont, color: M.onTertCont, clipPath: 'polygon(50% 0%, 63% 12%, 80% 8%, 84% 25%, 100% 33%, 92% 50%, 100% 67%, 84% 75%, 80% 92%, 63% 88%, 50% 100%, 37% 88%, 20% 92%, 16% 75%, 0% 67%, 8% 50%, 0% 33%, 16% 25%, 20% 8%, 37% 12%)' }}><Icon name="Cookie" size={28} /></span>}
        <span style={{ fontSize: ex ? 32 : 22, lineHeight: 1.15, fontWeight: ex ? 500 : 400, letterSpacing: ex ? -0.5 : 0 }}>{title}</span>
        <span style={{ fontSize: 14, color: M.onVar, lineHeight: 1.45 }}>{body} <u style={{ color: accent }}>{link}</u></span>
        <div className="flex" style={{ gap: 8, marginTop: 6 }}>
          {buttons.slice(0, 2).map((b) => <span key={b} className="flex flex-1 items-center justify-center" style={{ height: ex ? 56 : 40, borderRadius: ex ? 28 : 20, background: accent, color: '#fff', fontSize: ex ? 16 : 14, fontWeight: 500 }}>{b}</span>)}
        </div>
        {buttons[2] && <span className="flex items-center justify-center" style={{ height: ex ? 48 : 40, borderRadius: 24, border: `1px solid ${M.outline}`, color: accent, fontSize: 14, fontWeight: 500 }}>{buttons[2]}</span>}
      </div>
    </Phone>
  );
}

/* ------------------------------------------------------------------ */
/* 7. Paywall                                                          */
/* ------------------------------------------------------------------ */

/**
 * Paywall. kinds: web-modal | web-split (aurora, oversized type) | web-credits (AI usage limit) | ios-full |
 * ios-glass (Liquid Glass) | ios-store | m3-full | m3-expressive | m3-sheet
 */
export function PaywallR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-full' : platform === 'android' ? 'm3-full' : 'web-modal');
  const accent = str(spec, 'accent', platform === 'ios' ? IOS_BLUE : platform === 'android' ? M.primary : '#4f46e5');
  const brand = str(spec, 'brand', 'Fieldnote');
  const title = str(spec, 'title');
  const subtitle = str(spec, 'subtitle');
  const benefits = recs(spec, 'benefits');
  const plans = recs(spec, 'plans');
  const sel = str(spec, 'selected');
  const cta = str(spec, 'cta', 'Start free trial');
  const fine = str(spec, 'fine');

  const Benefit = ({ b, c, ink, s = 14 }: { b: string[]; c: string; ink: string; s?: number }) => (
    <span className="flex items-start" style={{ gap: 10, fontSize: s, color: ink, lineHeight: 1.35 }}>
      <span className="grid shrink-0 place-items-center" style={{ width: 22, height: 22, borderRadius: 7, background: alpha(c.startsWith('#') ? c : '#4f46e5', 0.14), color: c }}><Icon name={b[1] || 'Check'} size={13} strokeWidth={2.6} /></span>
      <span>{b[0]}</span>
    </span>
  );

  if (kind === 'web-modal' || kind === 'web-credits' || kind === 'web-split') {
    const credits = kind === 'web-credits';
    const split = kind === 'web-split';
    return (
      <WebRoot w={num(spec, 'width', 480)} h={num(spec, 'height', 500)}>
        <WebApp title={credits ? 'Assistant' : 'Library'} accent={accent} rows={[['Interview — Ana D.', '42 min', 'Transcribed'], ['Standup Oct 26', '15 min', 'Summarised'], ['Customer call — Tidepool', '31 min', 'Transcribed'], ['Podcast ep. 18 raw', '58 min', 'Processing']]} />
        <Scrim o={0.5} blur={2} />
        <div data-m="dialog" role="dialog" aria-modal className="absolute z-30 flex overflow-hidden" style={{ left: 18, right: 18, top: 20, bottom: 20, borderRadius: 18, background: '#fff', boxShadow: '0 24px 48px -12px rgba(16,24,40,0.35)' }}>
          {split && (
            <div className="flex shrink-0 flex-col justify-between" style={{ width: 170, padding: 18, background: AURORA }}>
              <span className="flex items-center" style={{ gap: 6, fontSize: 13, fontWeight: 700 }}><span style={{ width: 18, height: 18, borderRadius: 5, background: accent }} />{brand}</span>
              <span style={{ fontSize: 34, fontWeight: 800, letterSpacing: -1.2, lineHeight: 1 }}>{title}</span>
              <div className="flex flex-col" style={{ gap: 8 }}>{benefits.slice(0, 3).map((b) => <Benefit key={b[0]} b={b} c={accent} ink="#344054" s={12} />)}</div>
            </div>
          )}
          <div className="flex min-w-0 flex-1 flex-col" style={{ padding: 18, gap: 12 }}>
            <div className="flex items-start justify-between">
              {credits ? (
                <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 12, background: 'conic-gradient(from 210deg, #6366f1, #a855f7, #ec4899, #f59e0b, #6366f1)', color: '#fff' }}><Icon name="Sparkles" size={20} /></span>
              ) : split ? (
                <span style={{ fontSize: 15, fontWeight: 700 }}>Choose your plan</span>
              ) : (
                <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.6, padding: '3px 8px', borderRadius: 10, background: alpha(accent, 0.1), color: accent }}>{brand.toUpperCase()} PRO</span>
              )}
              <Icon name="X" size={18} style={{ color: SUB }} />
            </div>
            {!split && (
              <div className="flex flex-col" style={{ gap: 4 }}>
                <span style={{ fontSize: 19, fontWeight: 700, letterSpacing: -0.3 }}>{title}</span>
                <span style={{ fontSize: 13, color: SUB, lineHeight: 1.45 }}>{subtitle}</span>
              </div>
            )}
            {credits && (
              <div className="flex flex-col" style={{ gap: 6 }}>
                <div className="flex justify-between" style={{ fontSize: 12, color: SUB }}><span>{str(spec, 'usage', 'AI credits this month')}</span><b style={{ color: '#d92d20' }}>{str(spec, 'used', '50 / 50')}</b></div>
                <span style={{ height: 6, borderRadius: 3, background: 'linear-gradient(90deg, #6366f1, #a855f7, #ec4899)' }} />
                <span style={{ fontSize: 12, color: SUB }}>{str(spec, 'resets', 'Resets on Nov 1')}</span>
              </div>
            )}
            {!credits && !split && (
              <div className="flex self-start" style={{ padding: 3, borderRadius: 8, background: '#f2f4f7', fontSize: 12, fontWeight: 600 }}>
                <span style={{ padding: '5px 10px', color: SUB }}>Monthly</span>
                <span style={{ padding: '5px 10px', borderRadius: 6, background: '#fff', boxShadow: '0 1px 2px rgba(16,24,40,0.1)' }}>Yearly <span style={{ color: '#067647' }}>−40%</span></span>
              </div>
            )}
            <div className="grid" style={{ gridTemplateColumns: split ? 'minmax(0, 1fr)' : 'minmax(0, 1fr) minmax(0, 1fr)', gap: 8 }}>
              {plans.map(([n, price, per, badge, note]) => {
                const on = n === sel;
                return (
                  <div key={n} className="relative flex flex-col" style={{ padding: 12, gap: 2, borderRadius: 12, border: `1.5px solid ${on ? accent : LINE}`, background: on ? alpha(accent, 0.04) : '#fff' }}>
                    <span className="flex items-center justify-between" style={{ fontSize: 13, fontWeight: 600 }}>{n}{badge && <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 8, background: accent, color: '#fff' }}>{badge}</span>}</span>
                    <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.5 }}>{price}<span style={{ fontSize: 12, fontWeight: 500, color: SUB }}> {per}</span></span>
                    {note && <span style={{ fontSize: 11, color: SUB }}>{note}</span>}
                  </div>
                );
              })}
            </div>
            {!split && <div className="flex flex-col" style={{ gap: 7 }}>{benefits.slice(0, credits ? 3 : 4).map((b) => <Benefit key={b[0]} b={b} c={accent} ink="#344054" s={13} />)}</div>}
            <div className="mt-auto flex flex-col" style={{ gap: 6 }}>
              <span className="flex items-center justify-center" style={{ height: 40, borderRadius: 10, background: credits ? INK : accent, color: '#fff', fontSize: 14, fontWeight: 600 }}>{cta}</span>
              {fine && <span className="text-center" style={{ fontSize: 11, color: FAINT }}>{fine}</span>}
            </div>
          </div>
        </div>
      </WebRoot>
    );
  }

  if (kind === 'ios-full' || kind === 'ios-glass') {
    const g = kind === 'ios-glass';
    const ink = g ? '#fff' : '#000';
    const sub = g ? 'rgba(255,255,255,0.72)' : IOS_SUB;
    return (
      <Phone p="ios" w={360} h={num(spec, 'height', 740)} bg={g ? mesh('#f97316', '#db2777', '#1e1b4b', '#0f0a1e') : '#fff'} ink={ink}>
        <div className="relative z-10 flex flex-1 flex-col" style={{ padding: '0 20px 30px', color: ink }}>
          <div className="flex justify-end" style={{ marginBottom: 4 }}><span className="grid place-items-center" style={{ width: 30, height: 30, borderRadius: 15, ...(g ? glass(false, 0.25) : { background: 'rgba(118,118,128,0.12)' }), color: g ? '#fff' : IOS_SUB }}><Icon name="X" size={16} strokeWidth={2.6} /></span></div>
          {!g && <div style={{ height: 120, borderRadius: 24, background: mesh(alpha(accent, 0.55), '#fbcfe8', '#a7f3d0', '#eef2ff'), display: 'grid', placeItems: 'center', marginBottom: 14 }}><AppTile icon={str(spec, 'icon', 'AudioLines')} c={accent} s={68} r={16} /></div>}
          {g && <div className="flex justify-center" style={{ margin: '8px 0 16px' }}><AppTile icon={str(spec, 'icon', 'AudioLines')} c="rgba(255,255,255,0.22)" s={76} r={20} style={{ ...glass(false, 0.25) }} /></div>}
          <span style={{ fontSize: 28, fontWeight: 800, letterSpacing: 0.2, textAlign: 'center', lineHeight: 1.12 }}>{title}</span>
          <span style={{ fontSize: 15, color: sub, textAlign: 'center', marginTop: 6 }}>{subtitle}</span>
          <div className="flex flex-col" style={{ gap: 10, margin: '16px 4px' }}>{benefits.map((b) => <Benefit key={b[0]} b={b} c={g ? '#ffffff' : accent} ink={ink} s={15} />)}</div>
          <div className="flex flex-col" style={{ gap: 8 }}>
            {plans.map(([n, price, per, badge, note]) => {
              const on = n === sel;
              return (
                <div key={n} className="relative flex items-center" style={{ gap: 12, padding: '12px 14px', borderRadius: g ? 22 : 14, ...(g ? { ...glass(false, on ? 0.32 : 0.14), border: on ? '2px solid #fff' : '1px solid rgba(255,255,255,0.3)' } : { border: `2px solid ${on ? accent : 'rgba(60,60,67,0.15)'}` }) }}>
                  {on ? <Icon name="CircleCheck" size={22} style={{ color: g ? '#fff' : accent }} /> : <span style={{ width: 22, height: 22, borderRadius: 11, border: `1.5px solid ${g ? 'rgba(255,255,255,0.6)' : '#c7c7cc'}` }} />}
                  <div className="flex min-w-0 flex-1 flex-col"><span style={{ fontSize: 17, fontWeight: 600 }}>{n}</span>{note && <span style={{ fontSize: 13, color: sub }}>{note}</span>}</div>
                  <span style={{ fontSize: 17, fontWeight: 600 }}>{price}<span style={{ fontSize: 13, fontWeight: 400, color: sub }}>{per}</span></span>
                  {badge && <span className="absolute" style={{ right: 12, top: -10, fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 10, background: g ? '#fff' : accent, color: g ? '#db2777' : '#fff' }}>{badge}</span>}
                </div>
              );
            })}
          </div>
          <div className="mt-auto flex flex-col items-center" style={{ gap: 8 }}>
            <span className="flex w-full items-center justify-center" style={{ height: 54, borderRadius: g ? 27 : 14, background: g ? '#fff' : accent, color: g ? '#0f0a1e' : '#fff', fontSize: 17, fontWeight: 700 }}>{cta}</span>
            <span style={{ fontSize: 12, color: sub, textAlign: 'center' }}>{fine}</span>
            <span className="flex" style={{ gap: 14, fontSize: 13, color: g ? '#fff' : accent }}><span>Restore Purchases</span><span>Terms</span><span>Privacy</span></span>
          </div>
        </div>
      </Phone>
    );
  }

  if (kind === 'ios-store' || kind === 'm3-sheet') {
    const ios = kind === 'ios-store';
    return (
      <Phone p={ios ? 'ios' : 'android'} w={360} h={num(spec, 'height', 680)} bg={ios ? IOS_BG : M.surface}>
        {ios ? <IosScreen title={brand} rows={[['Today’s session', '12 min · Breathwork', 'Wind', '#34c759'], ['Sleep stories', 'Locked · Pro', 'Moon', '#5856d6'], ['Streak', '9 days', 'Flame', '#ff9500']]} right="CircleUserRound" /> : <M3Screen title={brand} rows={[['Today’s session', '12 min · Breathwork'], ['Sleep stories', 'Locked · Pro'], ['Streak', '9 days']]} />}
        <div className="absolute inset-0 z-20" style={{ background: 'rgba(0,0,0,0.35)' }} />
        <div data-m="sheet" role="dialog" className="absolute z-30 flex flex-col" style={{ left: 0, right: 0, bottom: 0, padding: ios ? '16px 20px 40px' : '8px 24px 32px', gap: 12, borderRadius: ios ? '14px 14px 0 0' : '28px 28px 0 0', background: ios ? '#fff' : M.sc }}>
          {!ios && <span style={{ alignSelf: 'center', width: 32, height: 4, borderRadius: 2, background: M.outline, opacity: 0.5, margin: '8px 0' }} />}
          <div className="flex items-center" style={{ gap: 12 }}>
            <AppTile icon={str(spec, 'icon', 'Wind')} c={accent} s={48} r={ios ? 11 : 14} />
            <div className="flex min-w-0 flex-1 flex-col"><span style={{ fontSize: ios ? 17 : 16, fontWeight: 600 }}>{title}</span><span style={{ fontSize: 13, color: ios ? IOS_SUB : M.onVar }}>{subtitle}</span></div>
            {ios && <span className="grid place-items-center" style={{ width: 30, height: 30, borderRadius: 15, background: 'rgba(118,118,128,0.12)', color: IOS_SUB }}><Icon name="X" size={16} strokeWidth={2.6} /></span>}
          </div>
          <div className="flex flex-col" style={{ borderRadius: ios ? 12 : 16, overflow: 'hidden', background: ios ? IOS_BG : M.surface }}>
            {plans.map(([n, price, per, badge, note], i) => {
              const on = n === sel;
              return (
                <div key={n} className="flex items-center" style={{ gap: 12, padding: '12px 14px', borderTop: i ? `0.5px solid ${ios ? IOS_SEP : M.outlineVar}` : undefined }}>
                  {ios ? (on ? <Icon name="CircleCheck" size={22} style={{ color: accent }} /> : <span style={{ width: 22, height: 22, borderRadius: 11, border: '1.5px solid #c7c7cc' }} />) : <span className="grid place-items-center" style={{ width: 20, height: 20, borderRadius: 10, border: `2px solid ${on ? accent : M.onVar}` }}>{on && <span style={{ width: 10, height: 10, borderRadius: 5, background: accent }} />}</span>}
                  <div className="flex min-w-0 flex-1 flex-col"><span className="flex items-center" style={{ fontSize: 16, gap: 6 }}>{n}{badge && <span style={{ fontSize: 11, fontWeight: 600, padding: '1px 6px', borderRadius: 6, background: ios ? alpha(accent, 0.14) : M.tertCont, color: ios ? accent : M.onTertCont }}>{badge}</span>}</span>{note && <span style={{ fontSize: 13, color: ios ? IOS_SUB : M.onVar }}>{note}</span>}</div>
                  <span style={{ fontSize: 16, fontWeight: 600 }}>{price}<span style={{ fontSize: 12, fontWeight: 400, color: ios ? IOS_SUB : M.onVar }}>{per}</span></span>
                </div>
              );
            })}
          </div>
          <span className="flex items-center justify-center" style={{ height: ios ? 50 : 48, borderRadius: ios ? 12 : 24, background: accent, color: '#fff', fontSize: ios ? 17 : 14, fontWeight: 600 }}>{cta}</span>
          <span style={{ fontSize: 12, color: ios ? IOS_SUB : M.onVar, lineHeight: 1.4, textAlign: 'center' }}>{fine}</span>
          <span className="flex justify-center" style={{ gap: 16, fontSize: 13, color: accent }}><span>Restore purchases</span><span>Terms</span></span>
        </div>
      </Phone>
    );
  }

  const ex = kind === 'm3-expressive';
  return (
    <Phone p="android" w={360} h={num(spec, 'height', 740)} bg={ex ? M.primCont : M.surface}>
      <div className="flex flex-1 flex-col" style={{ padding: '0 20px 30px' }}>
        <div className="flex justify-between" style={{ height: 48, alignItems: 'center' }}><Icon name="X" size={24} /><span style={{ fontSize: 14, fontWeight: 500, color: accent }}>Restore</span></div>
        {ex ? (
          <span style={{ fontSize: 44, lineHeight: 1.02, fontWeight: 500, letterSpacing: -1.4, color: M.onPrimCont, margin: '8px 0 10px' }}>{title}</span>
        ) : (
          <>
            <AppTile icon={str(spec, 'icon', 'AudioLines')} c={accent} s={64} r={20} style={{ marginBottom: 14 }} />
            <span style={{ fontSize: 28, lineHeight: 1.2 }}>{title}</span>
          </>
        )}
        <span style={{ fontSize: 14, color: ex ? M.onPrimCont : M.onVar, opacity: ex ? 0.8 : 1, marginTop: 4 }}>{subtitle}</span>
        <div className={ex ? 'grid' : 'flex flex-col'} style={{ gap: ex ? 8 : 12, margin: '16px 0', gridTemplateColumns: ex ? 'minmax(0, 1fr) minmax(0, 1fr)' : undefined }}>
          {benefits.map((b, i) =>
            ex ? (
              <div key={b[0]} className="flex flex-col" style={{ padding: 14, gap: 8, borderRadius: i % 3 === 0 ? 28 : 16, background: M.surface, gridColumn: i === 0 ? '1 / -1' : undefined }}>
                <span className="grid place-items-center" style={{ width: 36, height: 36, borderRadius: 18, background: M.tertCont, color: M.onTertCont }}><Icon name={b[1] || 'Check'} size={18} /></span>
                <span style={{ fontSize: 14, lineHeight: 1.3 }}>{b[0]}</span>
              </div>
            ) : (
              <span key={b[0]} className="flex items-center" style={{ gap: 14, fontSize: 15 }}><Icon name={b[1] || 'Check'} size={22} style={{ color: accent }} />{b[0]}</span>
            ),
          )}
        </div>
        <div className="flex flex-col" style={{ gap: 8 }}>
          {plans.map(([n, price, per, badge]) => {
            const on = n === sel;
            return (
              <div key={n} className="flex items-center" style={{ gap: 12, padding: '0 16px', height: 60, borderRadius: ex ? 30 : 16, background: on ? (ex ? accent : M.sec) : ex ? M.surface : 'transparent', color: on && ex ? '#fff' : M.onSurface, border: on || ex ? 'none' : `1px solid ${M.outlineVar}` }}>
                <span className="grid place-items-center" style={{ width: 20, height: 20, borderRadius: 10, border: `2px solid ${on ? (ex ? '#fff' : accent) : M.onVar}` }}>{on && <span style={{ width: 10, height: 10, borderRadius: 5, background: ex ? '#fff' : accent }} />}</span>
                <span className="flex-1" style={{ fontSize: 16, fontWeight: 500 }}>{n}</span>
                {badge && <span style={{ fontSize: 12, fontWeight: 500, padding: '2px 8px', borderRadius: 8, background: on && ex ? 'rgba(255,255,255,0.2)' : M.tertCont, color: on && ex ? '#fff' : M.onTertCont }}>{badge}</span>}
                <span style={{ fontSize: 15, fontWeight: 500 }}>{price}{per}</span>
              </div>
            );
          })}
        </div>
        <div className="mt-auto flex flex-col" style={{ gap: 8 }}>
          <span className="flex items-center justify-center" style={{ height: 56, borderRadius: ex ? 16 : 28, background: ex ? M.onPrimCont : accent, color: '#fff', fontSize: 16, fontWeight: 500 }}>{cta}</span>
          <span style={{ fontSize: 12, color: M.onVar, textAlign: 'center' }}>{fine}</span>
        </div>
      </div>
    </Phone>
  );
}

/* ------------------------------------------------------------------ */
/* 8. Review prompt                                                    */
/* ------------------------------------------------------------------ */

function Stars({ n, of = 5, size = 28, c = IOS_BLUE, empty = 'rgba(60,60,67,0.3)', gap = 8 }: { n: number; of?: number; size?: number; c?: string; empty?: string; gap?: number }) {
  return (
    <span className="flex items-center justify-center" style={{ gap }}>
      {Array.from({ length: of }, (_, i) => (
        <Icon key={i} name="Star" size={size} strokeWidth={1.6} style={{ color: i < n ? c : empty, fill: i < n ? c : 'transparent' }} />
      ))}
    </span>
  );
}

/**
 * Review prompt. kinds: web-nps | web-csat | web-glass (glassy dark) | ios-alert | ios-glass (Liquid Glass) |
 * ios-prefilter | m3-inapp | m3-dialog | m3-expressive
 */
export function ReviewPromptR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-alert' : platform === 'android' ? 'm3-inapp' : 'web-nps');
  const accent = str(spec, 'accent', platform === 'ios' ? IOS_BLUE : platform === 'android' ? M.primary : '#0f766e');
  const app = str(spec, 'app', 'Tidepool');
  const icon = str(spec, 'icon', 'Waves');
  const iconColor = str(spec, 'iconColor', '#0ea5e9');
  const title = str(spec, 'title', `Enjoying ${app}?`);
  const body = str(spec, 'body');
  const stars = num(spec, 'stars', 0);
  const selected = num(spec, 'selected', -1);
  const cta = str(spec, 'cta', 'Submit');
  const dismiss = str(spec, 'dismiss', 'Not Now');

  if (kind === 'web-nps' || kind === 'web-glass' || kind === 'web-csat') {
    const g = kind === 'web-glass';
    const csat = kind === 'web-csat';
    const faces = [['Angry', '#f04438'], ['Frown', '#f79009'], ['Meh', '#eab308'], ['Smile', '#66c61c'], ['Laugh', '#12b76a']];
    return (
      <WebRoot w={num(spec, 'width', 480)} h={num(spec, 'height', 420)} dark={g}>
        <WebApp dark={g} title={csat ? 'Exports' : 'Dashboard'} accent={accent} rows={[['Monthly revenue report', 'PDF', 'Ready'], ['Churn cohort — Q3', 'CSV', 'Ready'], ['Invoices Oct 2026', 'XLSX', 'Ready'], ['Board KPIs', 'PDF', 'Queued']]} />
        {g && <div className="absolute inset-0" style={{ background: AURORA_DARK, opacity: 0.5, zIndex: 1 }} />}
        {csat && <Scrim o={0.45} />}
        <div data-m="prompt" role="dialog" aria-label="Feedback" className="absolute z-30 flex flex-col" style={csat ? { left: 60, right: 60, top: 56, padding: 20, gap: 12, borderRadius: 16, background: '#fff', boxShadow: '0 24px 48px -12px rgba(16,24,40,0.3)', alignItems: 'center', textAlign: 'center' } : { right: 16, bottom: 16, width: 316, padding: 16, gap: 12, borderRadius: g ? 20 : 14, ...(g ? { ...glass(true, 0.7), color: '#f5f6f8' } : { background: '#fff', border: `1px solid ${LINE}`, boxShadow: '0 20px 32px -8px rgba(16,24,40,0.22)' }) }}>
          <div className="flex w-full items-start justify-between" style={{ gap: 10 }}>
            <span style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.4, textAlign: 'left', flex: 1 }}>{title}</span>
            <Icon name="X" size={16} style={{ color: g ? '#8b93a3' : SUB, flexShrink: 0 }} />
          </div>
          {kind === 'web-nps' && (
            <>
              <div className="grid" style={{ gridTemplateColumns: 'repeat(11, minmax(0, 1fr))', gap: 3 }}>
                {Array.from({ length: 11 }, (_, i) => (
                  <span key={i} className="grid place-items-center" style={{ height: 30, borderRadius: 6, fontSize: 12, fontWeight: 600, border: `1px solid ${i === selected ? accent : '#d0d5dd'}`, background: i === selected ? accent : '#fff', color: i === selected ? '#fff' : '#344054' }}>{i}</span>
                ))}
              </div>
              <div className="flex justify-between" style={{ fontSize: 11, color: SUB, marginTop: -6 }}><span>Not likely</span><span>Very likely</span></div>
              {selected >= 0 && <span style={{ height: 60, borderRadius: 8, border: `1px solid ${accent}`, boxShadow: `0 0 0 3px ${alpha(accent, 0.15)}`, padding: '8px 10px', fontSize: 13, color: FAINT }}>{body || 'What’s the main reason for your score?'}</span>}
              <div className="flex items-center justify-between"><span style={{ fontSize: 12, color: SUB }}>1 of 2</span><Btn h={32} v="primary" c={accent} style={{ fontSize: 13 }}>{cta}</Btn></div>
            </>
          )}
          {csat && (
            <>
              <span style={{ fontSize: 13, color: SUB, marginTop: -6 }}>{body}</span>
              <div className="flex" style={{ gap: 8 }}>
                {faces.map(([f, c], i) => (
                  <span key={f} className="grid place-items-center" style={{ width: 46, height: 46, borderRadius: 23, background: i === selected ? alpha(c, 0.14) : '#f9fafb', color: i === selected ? c : FAINT, boxShadow: i === selected ? `0 0 0 2px ${c}` : undefined, transform: i === selected ? 'scale(1.08)' : undefined }}><Icon name={f} size={26} /></span>
                ))}
              </div>
              <span className="flex w-full flex-wrap justify-center" style={{ gap: 6 }}>
                {pipes(spec, 'chips').map((c, i) => <span key={c} style={{ fontSize: 12, fontWeight: 500, padding: '5px 10px', borderRadius: 14, border: `1px solid ${i === 0 ? accent : '#d0d5dd'}`, background: i === 0 ? alpha(accent, 0.08) : '#fff', color: i === 0 ? accent : '#344054' }}>{c}</span>)}
              </span>
              <div className="flex w-full" style={{ gap: 8 }}><Btn h={36} style={{ flex: 1 }}>{dismiss}</Btn><Btn h={36} v="primary" c={accent} style={{ flex: 1 }}>{cta}</Btn></div>
            </>
          )}
          {g && (
            <>
              <span style={{ fontSize: 13, color: '#9aa3b2', marginTop: -6 }}>{body}</span>
              <span className="self-start"><Stars n={stars} c="#fbbf24" empty="rgba(255,255,255,0.25)" size={26} gap={6} /></span>
              <span style={{ height: 56, borderRadius: 12, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', padding: '8px 10px', fontSize: 13, color: '#e4e7ec' }}>{str(spec, 'comment', 'Love the new filters. Saved views would make it perfect.')}</span>
              <div className="flex justify-end" style={{ gap: 8 }}><span style={{ fontSize: 13, fontWeight: 600, padding: '8px 12px', color: '#9aa3b2' }}>{dismiss}</span><span style={{ fontSize: 13, fontWeight: 700, padding: '8px 14px', borderRadius: 18, background: '#fff', color: '#0b0d12' }}>{cta}</span></div>
            </>
          )}
        </div>
      </WebRoot>
    );
  }

  if (kind === 'ios-alert' || kind === 'ios-glass') {
    const g = kind === 'ios-glass';
    return (
      <Phone p="ios" w={360} h={num(spec, 'height', 640)} bg={g ? mesh('#bae6fd', '#c7d2fe', '#a7f3d0', '#f0f9ff') : IOS_BG}>
        <IosScreen title={str(spec, 'screen', 'Accounts')} rows={[['Everyday', '€2,418.20', 'Wallet', '#0ea5e9'], ['Savings · Lisbon trip', '€1,150.00', 'PiggyBank', '#34c759'], ['Joint', '€932.75', 'Users', '#ff9500']]} right="Plus" />
        <div className="absolute inset-0 z-20" style={{ background: g ? 'rgba(0,0,0,0.12)' : 'rgba(0,0,0,0.2)' }} />
        <div data-m="alert" role="alertdialog" className="absolute z-30 flex flex-col items-center" style={{ left: '50%', top: '50%', transform: 'translate(-50%, -50%)', width: g ? 300 : 270, borderRadius: g ? 34 : 14, overflow: 'hidden', textAlign: 'center', ...(g ? glass(false, 0.7) : { background: 'rgba(242,242,247,0.94)', backdropFilter: 'blur(30px)' }) }}>
          <div className="flex flex-col items-center" style={{ padding: g ? '22px 20px 14px' : '18px 16px 12px', gap: 6 }}>
            <AppTile icon={icon} c={iconColor} s={60} r={14} />
            <span style={{ fontSize: 17, fontWeight: 600, marginTop: 4 }}>{title}</span>
            <span style={{ fontSize: 13, lineHeight: 1.35 }}>{body || 'Tap a star to rate it on the App Store.'}</span>
          </div>
          <div style={{ width: '100%', borderTop: g ? undefined : `0.5px solid ${IOS_SEP}`, padding: '10px 0' }}><Stars n={stars} c={accent} empty={accent} size={28} gap={10} /></div>
          {g ? (
            <div className="flex w-full" style={{ gap: 8, padding: '6px 14px 16px' }}>
              <span className="flex flex-1 items-center justify-center" style={{ height: 48, borderRadius: 24, background: 'rgba(120,120,128,0.16)', fontSize: 17, fontWeight: 500 }}>{dismiss}</span>
              <span className="flex flex-1 items-center justify-center" style={{ height: 48, borderRadius: 24, background: accent, color: '#fff', fontSize: 17, fontWeight: 600 }}>{cta}</span>
            </div>
          ) : (
            <span className="w-full" style={{ height: 44, lineHeight: '44px', fontSize: 17, color: accent, borderTop: `0.5px solid ${IOS_SEP}` }}>{dismiss}</span>
          )}
        </div>
      </Phone>
    );
  }

  if (kind === 'ios-prefilter') {
    return (
      <Phone p="ios" w={360} h={num(spec, 'height', 640)} bg={IOS_BG}>
        <IosScreen title={str(spec, 'screen', 'Workouts')} rows={[['Morning run', '5.2 km · 27:41', 'Footprints', '#ff9500'], ['Strength', '45 min', 'Dumbbell', '#5856d6'], ['Yoga flow', '30 min', 'Leaf', '#34c759']]} right="Plus" />
        <div className="absolute inset-0 z-20" style={{ background: 'rgba(0,0,0,0.3)' }} />
        <div data-m="sheet" role="dialog" className="absolute z-30 flex flex-col items-center" style={{ left: 0, right: 0, bottom: 0, padding: '10px 20px 40px', gap: 12, borderRadius: '14px 14px 0 0', background: '#fff', textAlign: 'center' }}>
          <span style={{ width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)' }} />
          <span style={{ fontSize: 44, marginTop: 6 }} aria-hidden>🏁</span>
          <span style={{ fontSize: 22, fontWeight: 700 }}>{title}</span>
          <span style={{ fontSize: 15, color: IOS_SUB, lineHeight: 1.4 }}>{body}</span>
          <div className="flex w-full" style={{ gap: 10, marginTop: 6 }}>
            {[['ThumbsDown', str(spec, 'negative', 'Not really')], ['ThumbsUp', str(spec, 'positive', 'Love it')]].map(([ic, l], i) => (
              <span key={l} className="flex flex-1 flex-col items-center justify-center" style={{ height: 84, gap: 6, borderRadius: 16, background: i ? alpha(accent, 0.12) : IOS_BG, color: i ? accent : '#000', fontSize: 15, fontWeight: 600 }}><Icon name={ic} size={26} />{l}</span>
            ))}
          </div>
          <span style={{ fontSize: 15, color: accent }}>{dismiss}</span>
        </div>
      </Phone>
    );
  }

  const ex = kind === 'm3-expressive';
  const dlg = kind === 'm3-dialog';
  return (
    <Phone p="android" w={360} h={num(spec, 'height', 640)}>
      <M3Screen title={str(spec, 'screen', 'Trips')} rows={[['Lisbon → Amsterdam', 'Fri 31 Oct · 07:05', 'Upcoming'], ['Porto weekend', '14–16 Nov', 'Booked'], ['Azores', 'Mar 2027', 'Idea']]} />
      <div className="absolute inset-0 z-20" style={{ background: alpha(M.onSurface, dlg || ex ? 0.32 : 0.4) }} />
      {dlg ? (
        <div data-m="dialog" role="dialog" className="absolute z-30 flex flex-col items-center" style={{ left: 24, right: 24, top: 170, padding: 24, gap: 14, borderRadius: 28, background: M.schh, textAlign: 'center' }}>
          <AppTile icon={icon} c={iconColor} s={48} r={14} />
          <span style={{ fontSize: 24 }}>{title}</span>
          <span style={{ fontSize: 14, color: M.onVar, lineHeight: 1.45 }}>{body}</span>
          <Stars n={stars} c={accent} empty={M.outline} size={32} gap={8} />
          <div className="flex w-full justify-end" style={{ gap: 8 }}><span style={{ fontSize: 14, fontWeight: 500, color: accent, padding: '10px 12px' }}>{dismiss}</span><span style={{ fontSize: 14, fontWeight: 500, color: accent, padding: '10px 12px' }}>{cta}</span></div>
        </div>
      ) : (
        <div data-m="sheet" role="dialog" className="absolute z-30 flex flex-col" style={{ left: ex ? 10 : 0, right: ex ? 10 : 0, bottom: ex ? 12 : 0, padding: ex ? '22px 24px 26px' : '20px 24px 30px', gap: 14, borderRadius: ex ? 40 : '28px 28px 0 0', background: ex ? M.scl : '#fff', alignItems: ex ? 'center' : undefined, textAlign: ex ? 'center' : undefined }}>
          {!ex && (
            <div className="flex items-center" style={{ gap: 12 }}>
              <AppTile icon={icon} c={iconColor} s={40} r={10} />
              <div className="flex flex-col"><span style={{ fontSize: 16, fontWeight: 500 }}>{app}</span><span style={{ fontSize: 13, color: M.onVar }}>{str(spec, 'publisher', 'Fennec Labs')}</span></div>
            </div>
          )}
          {ex && <span className="grid place-items-center" style={{ width: 72, height: 72, borderRadius: 24, background: M.tertCont, color: M.onTertCont, transform: 'rotate(-8deg)' }}><Icon name={icon} size={34} /></span>}
          <span style={{ fontSize: ex ? 30 : 22, fontWeight: ex ? 500 : 400, lineHeight: 1.15, letterSpacing: ex ? -0.4 : 0 }}>{title}</span>
          <span style={{ fontSize: 14, color: M.onVar, lineHeight: 1.45, marginTop: -6 }}>{body}</span>
          <span className={ex ? undefined : 'self-start'}><Stars n={stars} c={ex ? M.tert : '#01875f'} empty={M.outline} size={ex ? 40 : 36} gap={ex ? 6 : 14} /></span>
          {!ex && stars > 0 && <span style={{ height: 52, borderRadius: 4, border: `1px solid ${M.outline}`, padding: '14px 16px', fontSize: 15, color: M.onVar }}>{str(spec, 'comment', 'Describe your experience (optional)')}</span>}
          <div className="flex w-full" style={{ gap: 8, justifyContent: 'flex-end' }}>
            <span className="flex items-center justify-center" style={{ height: ex ? 56 : 40, padding: '0 20px', flex: ex ? 1 : undefined, borderRadius: ex ? 28 : 20, fontSize: ex ? 16 : 14, fontWeight: 500, color: accent, border: ex ? `1px solid ${M.outlineVar}` : undefined }}>{dismiss}</span>
            <span className="flex items-center justify-center" style={{ height: ex ? 56 : 40, padding: '0 24px', flex: ex ? 1 : undefined, borderRadius: ex ? 28 : 20, fontSize: ex ? 16 : 14, fontWeight: 500, background: ex ? accent : '#01875f', color: '#fff' }}>{cta}</span>
          </div>
        </div>
      )}
    </Phone>
  );
}

/* ------------------------------------------------------------------ */
/* 9. Permission prompt                                                */
/* ------------------------------------------------------------------ */

/** Lock-screen style notification preview used on priming screens. */
function NotifPreview({ icon, c, title, text, time, p, op = 1, scale = 1 }: { icon: string; c: string; title: string; text: string; time: string; p: Platform; op?: number; scale?: number }) {
  return (
    <div className="flex items-start" style={{ gap: 10, padding: 12, borderRadius: p === 'ios' ? 20 : 24, background: p === 'ios' ? 'rgba(255,255,255,0.85)' : M.sc, boxShadow: '0 8px 20px rgba(0,0,0,0.08)', opacity: op, transform: `scale(${scale})` }}>
      <AppTile icon={icon} c={c} s={34} r={p === 'ios' ? 8 : 17} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="flex justify-between" style={{ fontSize: 13, gap: 6 }}><b style={{ fontWeight: 600, ...one }}>{title}</b><span style={{ color: p === 'ios' ? IOS_SUB : M.onVar, flexShrink: 0 }}>{time}</span></span>
        <span style={{ fontSize: 13, color: p === 'ios' ? '#3c3c43' : M.onVar, lineHeight: 1.3 }}>{text}</span>
      </div>
    </div>
  );
}

/**
 * Permission prompt. kinds: web-browser | web-soft | web-camera (glassy dark) | ios-notif | ios-location |
 * ios-camera (Liquid Glass) | m3-notif | m3-location | m3-camera (Expressive)
 */
export function PermissionPromptR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-notif' : platform === 'android' ? 'm3-notif' : 'web-browser');
  const accent = str(spec, 'accent', platform === 'ios' ? IOS_BLUE : platform === 'android' ? M.primary : '#0e7490');
  const app = str(spec, 'app', 'Wayfare');
  const icon = str(spec, 'icon', 'Plane');
  const iconColor = str(spec, 'iconColor', '#0e7490');
  const title = str(spec, 'title');
  const body = str(spec, 'body');
  const points = recs(spec, 'points');
  const cta = str(spec, 'cta', 'Allow');
  const secondary = str(spec, 'secondary', 'Not now');
  const domain = str(spec, 'domain', 'app.wayfare.travel');
  const sysTitle = str(spec, 'systemTitle');

  if (kind === 'web-browser' || kind === 'web-soft') {
    const soft = kind === 'web-soft';
    return (
      <WebRoot w={num(spec, 'width', 480)} h={num(spec, 'height', 420)} bg="#f2f4f7">
        <div className="absolute inset-x-0 top-0 flex items-center" style={{ height: 44, padding: '0 10px', gap: 8, background: '#e9ebef', borderBottom: '1px solid #d8dbe1' }}>
          <span className="flex" style={{ gap: 6 }}>{['#ff5f57', '#febc2e', '#28c840'].map((c) => <span key={c} style={{ width: 11, height: 11, borderRadius: 6, background: c }} />)}</span>
          <span className="flex flex-1 items-center" style={{ height: 28, borderRadius: 14, background: '#fff', padding: '0 10px', gap: 6, fontSize: 12, color: '#475467' }}>
            <span className="grid place-items-center" style={{ width: 20, height: 20, borderRadius: 10, background: soft ? undefined : alpha(accent, 0.12), color: soft ? SUB : accent }}><Icon name={soft ? 'Lock' : 'BellRing'} size={12} /></span>
            {domain}/trips/lis-ams
          </span>
        </div>
        <div className="absolute flex flex-col" style={{ left: 0, right: 0, top: 44, bottom: 0, background: '#fff', padding: 18, gap: 10 }}>
          <span style={{ fontSize: 12, color: SUB }}>Fri 31 Oct · Flight WF 214</span>
          <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.4 }}>Lisbon → Amsterdam</span>
          <div className="flex" style={{ gap: 8 }}>{[['Departs', '07:05'], ['Gate', 'B14'], ['Seat', '17C']].map(([a, b]) => <div key={a} className="flex flex-1 flex-col" style={{ padding: 10, borderRadius: 10, background: '#f9fafb' }}><span style={{ fontSize: 11, color: SUB }}>{a}</span><b style={{ fontSize: 16 }}>{b}</b></div>)}</div>
          {soft && (
            <div data-m="prompt" className="flex items-start" style={{ gap: 12, padding: 14, borderRadius: 14, border: `1px solid ${alpha(accent, 0.3)}`, background: alpha(accent, 0.05), marginTop: 4 }}>
              <span className="grid shrink-0 place-items-center" style={{ width: 36, height: 36, borderRadius: 10, background: accent, color: '#fff' }}><Icon name="BellRing" size={18} /></span>
              <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 4 }}>
                <span style={{ fontSize: 14, fontWeight: 600 }}>{title}</span>
                <span style={{ fontSize: 13, color: '#475467', lineHeight: 1.45 }}>{body}</span>
                <div className="flex" style={{ gap: 8, marginTop: 6 }}><Btn h={32} v="primary" c={accent} style={{ fontSize: 13 }}>{cta}</Btn><Btn h={32} v="ghost" style={{ fontSize: 13 }}>{secondary}</Btn></div>
              </div>
            </div>
          )}
        </div>
        {!soft && (
          <div data-m="prompt" role="dialog" className="absolute z-30 flex flex-col" style={{ left: 60, top: 48, width: 300, padding: 16, gap: 10, borderRadius: 12, background: '#fff', boxShadow: '0 12px 32px rgba(16,24,40,0.24), 0 0 0 1px rgba(16,24,40,0.06)' }}>
            <Arrow at={34} bg="#fff" />
            <div className="relative z-10 flex items-center justify-between"><span style={{ fontSize: 14 }}><b style={{ fontWeight: 600 }}>{domain}</b> wants to</span><Icon name="X" size={16} style={{ color: SUB }} /></div>
            {points.map(([ic, t]) => <span key={t} className="flex items-center" style={{ gap: 10, fontSize: 14, color: '#344054' }}><Icon name={ic} size={18} style={{ color: SUB }} />{t}</span>)}
            <div className="flex justify-end" style={{ gap: 8, marginTop: 4 }}>
              <span style={{ height: 32, padding: '0 16px', lineHeight: '32px', borderRadius: 16, border: '1px solid #d0d5dd', fontSize: 13, fontWeight: 600, color: accent }}>{secondary}</span>
              <span style={{ height: 32, padding: '0 16px', lineHeight: '32px', borderRadius: 16, border: '1px solid #d0d5dd', fontSize: 13, fontWeight: 600, color: accent }}>{cta}</span>
            </div>
          </div>
        )}
      </WebRoot>
    );
  }

  if (kind === 'web-camera') {
    return (
      <WebRoot w={num(spec, 'width', 480)} h={num(spec, 'height', 420)} dark bg={AURORA_DARK}>
        <div className="absolute flex flex-col items-center justify-center" style={{ left: 20, right: 20, top: 20, height: 230, borderRadius: 18, background: '#16181f', border: '1px solid rgba(255,255,255,0.08)', gap: 8, color: '#8b93a3' }}>
          <Av n="Kapil S" s={72} />
          <span style={{ fontSize: 13 }}>Camera is off</span>
          <span className="absolute flex" style={{ bottom: 12, gap: 8 }}>
            {['MicOff', 'VideoOff', 'Sparkles'].map((i) => <span key={i} className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, background: i === 'Sparkles' ? 'rgba(255,255,255,0.08)' : '#f04438', color: '#fff' }}><Icon name={i} size={18} /></span>)}
          </span>
        </div>
        <div className="absolute flex flex-col" style={{ left: 20, top: 266, gap: 4 }}><span style={{ fontSize: 17, fontWeight: 700 }}>{str(spec, 'screen', 'Design crit · Checkout v3')}</span><span style={{ fontSize: 13, color: '#8b93a3' }}>Maya, Leo and 3 others are in the call</span></div>
        <Scrim o={0.35} blur={4} color="#07080d" />
        <div data-m="prompt" role="dialog" className="absolute z-30 flex flex-col" style={{ left: 70, right: 70, top: 60, padding: 20, gap: 12, borderRadius: 24, color: '#f5f6f8', alignItems: 'center', textAlign: 'center', ...glass(true, 0.72) }}>
          <span className="flex" style={{ gap: 8 }}>{['Video', 'Mic'].map((i) => <span key={i} className="grid place-items-center" style={{ width: 44, height: 44, borderRadius: 14, background: alpha(accent, 0.25), color: '#fff' }}><Icon name={i} size={22} /></span>)}</span>
          <span style={{ fontSize: 17, fontWeight: 700 }}>{title}</span>
          <span style={{ fontSize: 13, color: '#c9ced8', lineHeight: 1.45 }}>{body}</span>
          <span className="flex w-full items-center justify-center" style={{ height: 40, borderRadius: 20, background: '#fff', color: '#0b0d12', fontSize: 14, fontWeight: 700 }}>{cta}</span>
          <span style={{ fontSize: 13, color: '#9aa3b2' }}>{secondary}</span>
        </div>
      </WebRoot>
    );
  }

  if (kind === 'ios-notif' || kind === 'ios-location') {
    const loc = kind === 'ios-location';
    return (
      <Phone p="ios" w={360} h={num(spec, 'height', 700)} bg={loc ? '#fff' : mesh(alpha(accent, 0.25), '#fde68a', '#e0f2fe', '#fff')}>
        <div className="flex flex-1 flex-col items-center" style={{ padding: '20px 24px 40px', textAlign: 'center' }}>
          {loc ? (
            <div style={{ width: '100%', height: 220, borderRadius: 20, background: 'linear-gradient(160deg,#e8f2e3,#d6e9f5)', position: 'relative', overflow: 'hidden' }}>
              <svg aria-hidden width="100%" height="100%" viewBox="0 0 312 220" preserveAspectRatio="none"><path d="M0 140 C80 120 120 170 200 130 S290 90 312 110" stroke="#fff" strokeWidth="10" fill="none" /><path d="M120 0 L150 220" stroke="#fff" strokeWidth="7" /><path d="M0 60 L312 80" stroke="#fde68a" strokeWidth="6" /></svg>
            </div>
          ) : (
            <div className="flex w-full flex-col" style={{ gap: 8, marginTop: 30 }}>
              {recs(spec, 'previews').map(([t, x, tm], i) => <NotifPreview key={t} icon={icon} c={iconColor} title={t} text={x} time={tm || 'now'} p="ios" op={1 - i * 0.25} scale={1 - i * 0.04} />)}
            </div>
          )}
          <span style={{ fontSize: 28, fontWeight: 700, marginTop: 24, lineHeight: 1.15 }}>{title}</span>
          <span style={{ fontSize: 17, color: IOS_SUB, marginTop: 8, lineHeight: 1.35 }}>{body}</span>
          <div className="mt-auto flex w-full flex-col" style={{ gap: 12 }}>
            <span className="flex items-center justify-center" style={{ height: 52, borderRadius: 14, background: accent, color: '#fff', fontSize: 17, fontWeight: 600 }}>{str(spec, 'primingCta', 'Continue')}</span>
            <span style={{ fontSize: 17, color: accent }}>{secondary}</span>
          </div>
        </div>
        <div className="absolute inset-0 z-20" style={{ background: 'rgba(0,0,0,0.2)' }} />
        <div data-m="alert" role="alertdialog" className="absolute z-30 flex flex-col overflow-hidden" style={{ left: '50%', top: loc ? 120 : '50%', transform: loc ? 'translateX(-50%)' : 'translate(-50%, -50%)', width: 270, borderRadius: 14, background: 'rgba(242,242,247,0.96)', backdropFilter: 'blur(30px)', textAlign: 'center' }}>
          <div className="flex flex-col" style={{ padding: '18px 16px 14px', gap: 4 }}>
            <span style={{ fontSize: 17, fontWeight: 600, lineHeight: 1.25 }}>{sysTitle}</span>
            <span style={{ fontSize: 13, lineHeight: 1.35 }}>{str(spec, 'systemBody')}</span>
          </div>
          {loc && (
            <div className="relative" style={{ height: 130, margin: '0 0 0', background: 'linear-gradient(160deg,#e8f2e3,#d6e9f5)', borderTop: `0.5px solid ${IOS_SEP}` }}>
              <span className="absolute" style={{ left: 120, top: 50, width: 22, height: 22, borderRadius: 11, background: IOS_BLUE, border: '3px solid #fff', boxShadow: `0 0 0 18px ${alpha(IOS_BLUE, 0.15)}` }} />
              <span className="absolute flex items-center" style={{ left: 8, top: 8, gap: 4, padding: '4px 8px', borderRadius: 12, background: 'rgba(255,255,255,0.9)', fontSize: 12, fontWeight: 600, color: IOS_BLUE }}><Icon name="Navigation" size={11} />Precise: On</span>
            </div>
          )}
          {loc &&
            ['Allow Once', 'Allow While Using App', 'Don’t Allow'].map((b) => (
              <span key={b} style={{ display: 'block', height: 44, lineHeight: '44px', fontSize: 17, color: IOS_BLUE, borderTop: `0.5px solid ${IOS_SEP}` }}>{b}</span>
            ))}
          {!loc && (
            <div className="flex" style={{ borderTop: `0.5px solid ${IOS_SEP}` }}>
              <span className="flex-1" style={{ height: 44, lineHeight: '44px', fontSize: 17, color: IOS_BLUE }}>Don’t Allow</span>
              <span className="flex-1" style={{ height: 44, lineHeight: '44px', fontSize: 17, color: IOS_BLUE, fontWeight: 600, borderLeft: `0.5px solid ${IOS_SEP}` }}>Allow</span>
            </div>
          )}
        </div>
      </Phone>
    );
  }

  if (kind === 'ios-camera') {
    return (
      <Phone p="ios" w={360} h={num(spec, 'height', 700)} bg="#0b0b0f" ink="#fff">
        <div className="absolute inset-0" style={{ background: 'radial-gradient(80% 60% at 50% 40%, #2a2f3a, #0b0b0f)' }} />
        <div className="absolute" style={{ left: 50, right: 50, top: 150, height: 250, borderRadius: 18, border: '3px solid rgba(255,255,255,0.5)', borderStyle: 'dashed' }} />
        <div data-m="prompt" role="dialog" className="absolute z-30 flex flex-col items-center" style={{ left: 14, right: 14, bottom: 30, padding: '24px 20px 18px', gap: 10, borderRadius: 34, textAlign: 'center', ...glass(false, 0.68) }}>
          <span className="grid place-items-center" style={{ width: 60, height: 60, borderRadius: 30, background: accent, color: '#fff' }}><Icon name={icon} size={28} /></span>
          <span style={{ fontSize: 22, fontWeight: 700, color: '#000' }}>{title}</span>
          <span style={{ fontSize: 15, color: '#3c3c43', lineHeight: 1.4 }}>{body}</span>
          <div className="flex w-full flex-col" style={{ gap: 6, margin: '4px 0', textAlign: 'left' }}>
            {points.map(([ic, t]) => <span key={t} className="flex items-center" style={{ gap: 10, fontSize: 15, color: '#000' }}><Icon name={ic} size={18} style={{ color: accent }} />{t}</span>)}
          </div>
          <span className="flex w-full items-center justify-center" style={{ height: 50, borderRadius: 25, background: accent, color: '#fff', fontSize: 17, fontWeight: 600 }}>{cta}</span>
          <span style={{ fontSize: 15, color: accent }}>{secondary}</span>
        </div>
      </Phone>
    );
  }

  if (kind === 'm3-notif' || kind === 'm3-location') {
    const loc = kind === 'm3-location';
    return (
      <Phone p="android" w={360} h={num(spec, 'height', 700)}>
        <div className="flex flex-1 flex-col" style={{ padding: '24px 24px 32px' }}>
          <AppTile icon={icon} c={iconColor} s={56} r={18} />
          <span style={{ fontSize: 32, lineHeight: 1.15, marginTop: 20 }}>{title}</span>
          <span style={{ fontSize: 16, color: M.onVar, marginTop: 10, lineHeight: 1.45 }}>{body}</span>
          <div className="flex flex-col" style={{ gap: 14, marginTop: 20 }}>{points.map(([ic, t]) => <span key={t} className="flex items-center" style={{ gap: 14, fontSize: 15 }}><Icon name={ic} size={22} style={{ color: accent }} />{t}</span>)}</div>
        </div>
        <div className="absolute inset-0 z-20" style={{ background: alpha(M.onSurface, 0.32) }} />
        <div data-m="dialog" role="alertdialog" className="absolute z-30 flex flex-col items-center" style={{ left: 24, right: 24, top: loc ? 110 : 200, padding: 24, gap: 16, borderRadius: 28, background: M.schh, textAlign: 'center' }}>
          <Icon name={loc ? 'MapPin' : 'Bell'} size={24} style={{ color: accent }} />
          <span style={{ fontSize: 20, lineHeight: 1.3 }}>{sysTitle}</span>
          {loc && (
            <div className="flex w-full justify-center" style={{ gap: 24 }}>
              {[['Precise', true], ['Approximate', false]].map(([l, on]) => (
                <span key={String(l)} className="flex flex-col items-center" style={{ gap: 6, fontSize: 14, fontWeight: on ? 500 : 400 }}>
                  <span className="grid place-items-center" style={{ width: 96, height: 96, borderRadius: 48, background: on ? '#d7e8d0' : '#e4ecef', boxShadow: on ? `0 0 0 3px ${accent}` : undefined, color: accent }}>
                    {on ? <Icon name="Navigation" size={22} /> : <span style={{ width: 56, height: 56, borderRadius: 28, background: alpha(accent, 0.25) }} />}
                  </span>
                  {String(l)}
                </span>
              ))}
            </div>
          )}
          <div className="flex w-full flex-col" style={{ gap: 4 }}>
            {(loc ? ['While using the app', 'Only this time', 'Don’t allow'] : ['Allow', 'Don’t allow']).map((b, i) => (
              <span key={b} className="flex items-center justify-center" style={{ height: 48, borderRadius: i === 0 ? '20px 20px 4px 4px' : i === (loc ? 2 : 1) ? '4px 4px 20px 20px' : 4, background: M.sec, color: M.onSec, fontSize: 14, fontWeight: 500 }}>{b}</span>
            ))}
          </div>
        </div>
      </Phone>
    );
  }

  /* m3-camera (Expressive) */
  return (
    <Phone p="android" w={360} h={num(spec, 'height', 700)} bg={M.tertCont} ink={M.onTertCont}>
      <div className="flex flex-1 flex-col" style={{ padding: '12px 24px 32px', color: M.onTertCont }}>
        <div className="flex justify-end"><span style={{ fontSize: 14, fontWeight: 500, padding: '10px 12px' }}>{secondary}</span></div>
        <div className="relative" style={{ height: 230, marginTop: 8 }}>
          <span className="absolute" style={{ left: 30, top: 10, width: 170, height: 170, background: M.tert, clipPath: 'polygon(50% 0%, 63% 12%, 80% 8%, 84% 25%, 100% 33%, 92% 50%, 100% 67%, 84% 75%, 80% 92%, 63% 88%, 50% 100%, 37% 88%, 20% 92%, 16% 75%, 0% 67%, 8% 50%, 0% 33%, 16% 25%, 20% 8%, 37% 12%)' }} />
          <span className="absolute grid place-items-center" style={{ left: 150, top: 80, width: 130, height: 130, borderRadius: 40, background: M.surface, color: accent, transform: 'rotate(10deg)', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}><Icon name={icon} size={56} /></span>
        </div>
        <span style={{ fontSize: 40, lineHeight: 1.05, fontWeight: 500, letterSpacing: -1.2, marginTop: 10 }}>{title}</span>
        <span style={{ fontSize: 16, lineHeight: 1.45, marginTop: 10, opacity: 0.85 }}>{body}</span>
        <div className="flex flex-col" style={{ gap: 10, marginTop: 16 }}>{points.map(([ic, t]) => <span key={t} className="flex items-center" style={{ gap: 12, fontSize: 15 }}><span className="grid place-items-center" style={{ width: 32, height: 32, borderRadius: 16, background: M.surface }}><Icon name={ic} size={16} /></span>{t}</span>)}</div>
        <span className="mt-auto flex items-center justify-center" style={{ height: 64, borderRadius: 32, background: M.onTertCont, color: '#fff', fontSize: 18, fontWeight: 500, gap: 10 }}><Icon name={icon} size={22} />{cta}</span>
      </div>
    </Phone>
  );
}

/* ------------------------------------------------------------------ */
/* 10. Share menu                                                      */
/* ------------------------------------------------------------------ */

/**
 * Share menu. kinds: web-dialog | web-popover | web-publish (glassy dark) | ios-sheet | ios-glass (Liquid Glass) |
 * ios-collab | m3-sharesheet | m3-nearby | m3-expressive
 */
export function ShareMenuR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-sheet' : platform === 'android' ? 'm3-sharesheet' : 'web-dialog');
  const accent = str(spec, 'accent', platform === 'ios' ? IOS_BLUE : platform === 'android' ? M.primary : '#3b5bdb');
  const title = str(spec, 'title', 'Q4 launch brief');
  const url = str(spec, 'url', 'northwind.app/d/q4-launch');
  const people = recs(spec, 'people');
  const apps = recs(spec, 'apps');
  const actions = recs(spec, 'actions');
  const access = str(spec, 'access', 'Anyone with the link');

  if (kind === 'web-dialog') {
    return (
      <WebRoot w={num(spec, 'width', 480)} h={num(spec, 'height', 470)} bg="#fbfbfa">
        <WebApp title={title} crumb="Docs" accent={accent} rows={[['Goal: 30% of Team plans on annual by Dec 15', '', ''], ['Audience: admins with 5+ seats', '', ''], ['Channels: in-app, lifecycle email, CSM', '', '']]} actions={<Btn h={32} v="primary" c={accent}>Share</Btn>} />
        <Scrim o={0.45} />
        <div data-m="dialog" role="dialog" aria-modal className="absolute z-30 flex flex-col" style={{ left: 30, right: 30, top: 34, padding: 20, gap: 14, borderRadius: 16, background: '#fff', boxShadow: '0 24px 48px -12px rgba(16,24,40,0.3)' }}>
          <div className="flex items-center justify-between"><span style={{ fontSize: 16, fontWeight: 700, ...one }}>Share “{title}”</span><Icon name="X" size={18} style={{ color: SUB }} /></div>
          <div className="flex" style={{ gap: 8 }}>
            <span className="flex flex-1 flex-wrap items-center" style={{ minHeight: 38, padding: '4px 8px', gap: 6, border: `1px solid ${accent}`, boxShadow: `0 0 0 3px ${alpha(accent, 0.15)}`, borderRadius: 8, fontSize: 13 }}>
              <span className="flex items-center" style={{ gap: 4, padding: '2px 6px 2px 2px', borderRadius: 12, background: '#f2f4f7' }}><Av n="Rafael Ortiz" s={20} />Rafael<Icon name="X" size={12} style={{ color: SUB }} /></span>
              <span style={{ color: FAINT }}>Add more…</span>
            </span>
            <Btn h={38} v="primary" c={accent}>Invite</Btn>
          </div>
          <span style={{ fontSize: 12, fontWeight: 600, color: SUB, marginBottom: -6 }}>People with access</span>
          {people.map(([n, e, r]) => (
            <div key={n} className="flex items-center" style={{ gap: 10 }}>
              <Av n={n} s={32} />
              <div className="flex min-w-0 flex-1 flex-col"><span style={{ fontSize: 13, fontWeight: 600, ...one }}>{n}</span><span style={{ fontSize: 12, color: SUB, ...one }}>{e}</span></div>
              <span className="flex items-center" style={{ fontSize: 13, color: r === 'Owner' ? FAINT : '#344054', gap: 2 }}>{r}{r !== 'Owner' && <Icon name="ChevronDown" size={14} />}</span>
            </div>
          ))}
          <span style={{ fontSize: 12, fontWeight: 600, color: SUB, marginBottom: -6 }}>General access</span>
          <div className="flex items-center" style={{ gap: 10 }}>
            <span className="grid place-items-center" style={{ width: 32, height: 32, borderRadius: 16, background: '#ecfdf3', color: '#067647' }}><Icon name="Globe" size={16} /></span>
            <div className="flex min-w-0 flex-1 flex-col"><span className="flex items-center" style={{ fontSize: 13, fontWeight: 600, gap: 2 }}>{access}<Icon name="ChevronDown" size={14} /></span><span style={{ fontSize: 12, color: SUB }}>Anyone on the internet with the link can view</span></div>
          </div>
          <div className="flex items-center justify-between" style={{ borderTop: `1px solid ${LINE}`, paddingTop: 12 }}>
            <Btn h={34} icon="Link" style={{ color: accent }}>Copy link</Btn>
            <Btn h={34} v="primary" c={INK}>Done</Btn>
          </div>
        </div>
      </WebRoot>
    );
  }

  if (kind === 'web-popover' || kind === 'web-publish') {
    const pub = kind === 'web-publish';
    return (
      <WebRoot w={num(spec, 'width', 480)} h={num(spec, 'height', 420)} dark={pub} bg={pub ? '#0d0f14' : '#fff'}>
        <WebApp dark={pub} title={title} crumb={pub ? 'Sites' : 'Recipes'} accent={accent} rows={pub ? [['index', 'Home', 'Edited 2m ago'], ['pricing', 'Pricing', 'Edited 1h ago'], ['changelog', 'Changelog', 'Yesterday']] : [['Serves 4 · 35 min', '', ''], ['400g rigatoni', '', ''], ['2 tbsp nduja', '', ''], ['150ml cream', '', '']]} actions={<Btn h={32} v={pub ? 'primary' : 'secondary'} c={accent} icon={pub ? 'Rocket' : 'Share'} style={pub ? { boxShadow: `0 0 0 3px ${alpha(accent, 0.3)}` } : { boxShadow: `0 0 0 3px ${alpha(accent, 0.15)}`, borderColor: accent }}>{pub ? 'Publish' : 'Share'}</Btn>} />
        {pub && <div className="absolute inset-0" style={{ background: AURORA_DARK, opacity: 0.4, zIndex: 1 }} />}
        <div data-m="popover" role="dialog" className="absolute z-30 flex flex-col" style={{ right: 12, top: 60, width: 320, padding: 16, gap: 12, borderRadius: pub ? 18 : 12, ...(pub ? { ...glass(true, 0.75), color: '#f5f6f8' } : { background: '#fff', border: `1px solid ${LINE}`, boxShadow: '0 20px 32px -8px rgba(16,24,40,0.2)' }) }}>
          <Arrow at={276} bg={pub ? 'rgba(40,40,46,0.9)' : '#fff'} border={pub ? 'transparent' : LINE} />
          {pub ? (
            <>
              <div className="relative z-10 flex items-center justify-between"><span style={{ fontSize: 14, fontWeight: 700 }}>Publish to the web</span><WebSwitch on c="#22c55e" /></div>
              <span className="flex items-center" style={{ gap: 8, height: 36, padding: '0 10px', borderRadius: 10, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', fontSize: 13 }}><span style={{ width: 8, height: 8, borderRadius: 4, background: '#22c55e', boxShadow: '0 0 0 3px rgba(34,197,94,0.25)' }} /><span className="flex-1" style={one}>{url}</span><Icon name="Copy" size={14} style={{ color: '#9aa3b2' }} /></span>
              {actions.map(([l, ic, v]) => (
                <div key={l} className="flex items-center" style={{ gap: 10, fontSize: 13 }}><Icon name={ic || 'Circle'} size={16} style={{ color: '#9aa3b2' }} /><span className="flex-1" style={{ color: '#c9ced8' }}>{l}</span>{v === 'on' || v === 'off' ? <WebSwitch on={v === 'on'} c={accent} /> : <span style={{ color: '#9aa3b2' }}>{v}</span>}</div>
              ))}
              <span className="flex items-center justify-center" style={{ height: 38, borderRadius: 19, background: '#fff', color: '#0b0d12', fontSize: 14, fontWeight: 700, gap: 6 }}><Icon name="Rocket" size={15} />{str(spec, 'cta', 'Publish changes')}</span>
            </>
          ) : (
            <>
              <span className="relative z-10" style={{ fontSize: 14, fontWeight: 700 }}>Share recipe</span>
              <div className="flex" style={{ gap: 6 }}>
                <span className="flex flex-1 items-center" style={{ height: 36, padding: '0 10px', borderRadius: 8, background: '#f9fafb', border: `1px solid ${LINE}`, fontSize: 13, color: '#475467', ...one }}>{url}</span>
                <Btn h={36} v="primary" c={accent} icon="Check" style={{ fontSize: 13 }}>Copied</Btn>
              </div>
              <div className="grid" style={{ gridTemplateColumns: `repeat(${Math.max(1, apps.length)}, minmax(0, 1fr))`, gap: 6 }}>
                {apps.map(([n, ic, c]) => (
                  <span key={n} className="flex flex-col items-center" style={{ gap: 5, fontSize: 11, color: SUB }}><span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, background: alpha(c || accent, 0.12), color: c || accent }}><Icon name={ic || 'Share'} size={18} /></span><span style={{ ...one, maxWidth: '100%' }}>{n}</span></span>
                ))}
              </div>
            </>
          )}
        </div>
      </WebRoot>
    );
  }

  if (kind === 'ios-sheet' || kind === 'ios-glass') {
    const g = kind === 'ios-glass';
    return (
      <Phone p="ios" w={360} h={num(spec, 'height', 720)} bg={g ? mesh('#fecaca', '#bfdbfe', '#fde68a', '#fff') : '#fff'}>
        <div style={{ margin: '4px 16px', height: 200, borderRadius: 20, background: mesh('#fca5a5', '#fde68a', '#93c5fd', '#fee2e2') }} />
        <div style={{ padding: '6px 16px', fontSize: 22, fontWeight: 700 }}>{title}</div>
        <div className="absolute inset-0 z-20" style={{ background: g ? 'rgba(0,0,0,0.08)' : 'rgba(0,0,0,0.25)' }} />
        <div data-m="sheet" role="dialog" className="absolute z-30 flex flex-col" style={{ left: g ? 8 : 0, right: g ? 8 : 0, bottom: g ? 8 : 0, top: 150, padding: '14px 0 30px', borderRadius: g ? 38 : '14px 14px 0 0', overflow: 'hidden', ...(g ? glass(false, 0.62) : { background: IOS_BG }) }}>
          <div className="flex items-center" style={{ gap: 12, padding: '0 16px 12px', borderBottom: g ? undefined : `0.5px solid ${IOS_SEP}` }}>
            <span style={{ width: 44, height: 44, borderRadius: 10, background: mesh('#fca5a5', '#fde68a', '#93c5fd', '#fee2e2'), flexShrink: 0 }} />
            <div className="flex min-w-0 flex-1 flex-col"><span style={{ fontSize: 15, fontWeight: 600, ...one }}>{title}</span><span style={{ fontSize: 13, color: IOS_SUB, ...one }}>{url}</span></div>
            <span className="grid place-items-center" style={{ width: 30, height: 30, borderRadius: 15, background: 'rgba(118,118,128,0.14)', color: IOS_SUB }}><Icon name="X" size={16} strokeWidth={2.6} /></span>
          </div>
          <div className="flex" style={{ gap: 14, padding: '14px 16px 10px', overflow: 'hidden' }}>
            {people.map(([n, appIcon, c]) => (
              <span key={n} className="flex shrink-0 flex-col items-center" style={{ width: 62, gap: 5 }}>
                <span className="relative"><Av n={n} s={60} /><span className="absolute" style={{ right: -2, bottom: -2 }}><AppTile icon={appIcon || 'MessageCircle'} c={c || '#34c759'} s={22} r={6} style={{ boxShadow: '0 0 0 2px #fff' }} /></span></span>
                <span style={{ fontSize: 11, textAlign: 'center', width: '100%', lineHeight: 1.2, ...one }}>{n}</span>
              </span>
            ))}
          </div>
          <div className="flex" style={{ gap: 14, padding: '6px 16px 14px', overflow: 'hidden', borderBottom: g ? undefined : `0.5px solid ${IOS_SEP}` }}>
            {apps.map(([n, ic, c]) => (
              <span key={n} className="flex shrink-0 flex-col items-center" style={{ width: 62, gap: 5 }}>
                <AppTile icon={ic || 'Share'} c={c || IOS_BLUE} s={60} r={14} />
                <span style={{ fontSize: 11, ...one, maxWidth: '100%' }}>{n}</span>
              </span>
            ))}
          </div>
          <div style={{ margin: '12px 16px 0', borderRadius: g ? 22 : 12, background: g ? 'rgba(255,255,255,0.6)' : '#fff', overflow: 'hidden' }}>
            {actions.map(([l, ic], i) => (
              <div key={l} className="flex items-center justify-between" style={{ height: 46, padding: '0 16px', fontSize: 17, borderTop: i ? `0.5px solid ${IOS_SEP}` : undefined }}><span style={one}>{l}</span><Icon name={ic || 'Circle'} size={20} /></div>
            ))}
          </div>
        </div>
      </Phone>
    );
  }

  if (kind === 'ios-collab') {
    return (
      <Phone p="ios" w={360} h={num(spec, 'height', 700)} bg={IOS_BG}>
        <div style={{ margin: '4px 16px', padding: 16, borderRadius: 16, background: '#fff', fontSize: 15, color: '#c7c7cc', lineHeight: 1.7 }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#d1d1d6' }}>{title}</div>Day 1 · Alfama walk, Tram 28<br />Day 2 · Sintra, Pena Palace 10:00<br />Day 3 · LX Factory, sunset at Miradouro
        </div>
        <div className="absolute inset-0 z-20" style={{ background: 'rgba(0,0,0,0.25)' }} />
        <div data-m="sheet" role="dialog" className="absolute z-30 flex flex-col" style={{ left: 0, right: 0, bottom: 0, top: 210, padding: '14px 16px 30px', borderRadius: '14px 14px 0 0', background: IOS_BG, gap: 12 }}>
          <div className="flex items-center" style={{ gap: 12 }}>
            <AppTile icon="NotebookPen" c="#ffcc00" s={44} r={10} fg="#000" />
            <div className="flex min-w-0 flex-1 flex-col">
              <span style={{ fontSize: 15, fontWeight: 600, ...one }}>{title}</span>
              <span className="flex items-center" style={{ fontSize: 13, color: accent, gap: 2 }}>Collaborate<Icon name="ChevronDown" size={13} /></span>
            </div>
            <span className="grid place-items-center" style={{ width: 30, height: 30, borderRadius: 15, background: 'rgba(118,118,128,0.14)', color: IOS_SUB }}><Icon name="X" size={16} strokeWidth={2.6} /></span>
          </div>
          <div data-m="menu" className="flex flex-col" style={{ borderRadius: 13, overflow: 'hidden', background: 'rgba(255,255,255,0.95)', boxShadow: '0 10px 30px rgba(0,0,0,0.12)' }}>
            {[['Collaborate', 'Users', true], ['Send Copy', 'Copy', false]].map(([l, ic, on], i) => (
              <div key={String(l)} className="flex items-center" style={{ height: 44, padding: '0 16px', gap: 10, fontSize: 17, borderTop: i ? `0.5px solid ${IOS_SEP}` : undefined }}>
                <span style={{ width: 18, color: accent }}>{on && <Icon name="Check" size={17} strokeWidth={2.6} />}</span><span className="flex-1">{String(l)}</span><Icon name={String(ic)} size={19} />
              </div>
            ))}
            <div style={{ height: 8, background: IOS_BG }} />
            <div className="flex flex-col" style={{ padding: '10px 16px', gap: 2 }}><span style={{ fontSize: 15 }}>{access}</span><span style={{ fontSize: 13, color: IOS_SUB }}>{str(spec, 'permission', 'can make changes')}</span></div>
          </div>
          <div className="flex" style={{ gap: 14, overflow: 'hidden' }}>
            {people.map(([n, appIcon, c]) => (
              <span key={n} className="flex shrink-0 flex-col items-center" style={{ width: 62, gap: 5 }}>
                <span className="relative"><Av n={n} s={60} /><span className="absolute" style={{ right: -2, bottom: -2 }}><AppTile icon={appIcon || 'MessageCircle'} c={c || '#34c759'} s={22} r={6} style={{ boxShadow: `0 0 0 2px ${IOS_BG}` }} /></span></span>
                <span style={{ fontSize: 11, ...one, maxWidth: '100%' }}>{n}</span>
              </span>
            ))}
          </div>
          <div className="flex" style={{ gap: 14, overflow: 'hidden' }}>
            {apps.map(([n, ic, c]) => (
              <span key={n} className="flex shrink-0 flex-col items-center" style={{ width: 62, gap: 5 }}><AppTile icon={ic || 'Share'} c={c || IOS_BLUE} s={60} r={14} /><span style={{ fontSize: 11, ...one, maxWidth: '100%' }}>{n}</span></span>
            ))}
          </div>
        </div>
      </Phone>
    );
  }

  if (kind === 'm3-nearby') {
    return (
      <Phone p="android" w={360} h={num(spec, 'height', 680)}>
        <M3Screen title="Photos" nav="ArrowLeft" actions={['Share2', 'EllipsisVertical']} />
        <div style={{ margin: '0 16px', height: 220, borderRadius: 16, background: mesh('#fdba74', '#f9a8d4', '#818cf8', '#1e1b4b') }} />
        <div className="absolute inset-0 z-20" style={{ background: alpha(M.onSurface, 0.32) }} />
        <div data-m="sheet" role="dialog" className="absolute z-30 flex flex-col items-center" style={{ left: 0, right: 0, bottom: 0, padding: '8px 24px 32px', gap: 12, borderRadius: '28px 28px 0 0', background: M.sc }}>
          <span style={{ width: 32, height: 4, borderRadius: 2, background: M.outline, opacity: 0.5, margin: '8px 0' }} />
          <span style={{ fontSize: 22 }}>{str(spec, 'heading', 'Nearby share')}</span>
          <span style={{ fontSize: 14, color: M.onVar, marginTop: -6 }}>{str(spec, 'sub', 'Visible to contacts · 3 photos')}</span>
          <div className="relative grid place-items-center" style={{ width: 240, height: 150 }}>
            {[150, 110, 70].map((d) => <span key={d} className="absolute" style={{ width: d, height: d, borderRadius: d / 2, border: `1.5px solid ${alpha(accent, 0.25)}` }} />)}
            <span className="absolute grid place-items-center" style={{ width: 44, height: 44, borderRadius: 22, background: accent, color: '#fff' }}><Icon name="Radar" size={22} /></span>
          </div>
          <div className="flex w-full justify-around">
            {people.map(([n, dev]) => (
              <span key={n} className="flex flex-col items-center" style={{ gap: 6, width: 90 }}>
                <span className="relative"><Av n={n} s={56} /><span className="absolute grid place-items-center" style={{ right: -4, bottom: -4, width: 24, height: 24, borderRadius: 12, background: M.surface, color: M.onVar }}><Icon name={dev || 'Smartphone'} size={14} /></span></span>
                <span style={{ fontSize: 13, ...one, maxWidth: '100%' }}>{n}</span>
              </span>
            ))}
          </div>
          <div className="flex w-full justify-end" style={{ gap: 8 }}><span style={{ height: 40, padding: '0 24px', lineHeight: '40px', borderRadius: 20, border: `1px solid ${M.outline}`, color: accent, fontSize: 14, fontWeight: 500 }}>Cancel</span></div>
        </div>
      </Phone>
    );
  }

  const ex = kind === 'm3-expressive';
  return (
    <Phone p="android" w={360} h={num(spec, 'height', 720)}>
      <M3Screen title="Article" nav="ArrowLeft" actions={['Bookmark', 'EllipsisVertical']} />
      <div style={{ padding: '0 20px', fontSize: 26, lineHeight: 1.2 }}>{title}</div>
      <div className="absolute inset-0 z-20" style={{ background: alpha(M.onSurface, 0.32) }} />
      <div data-m="sheet" role="dialog" className="absolute z-30 flex flex-col" style={{ left: ex ? 8 : 0, right: ex ? 8 : 0, bottom: ex ? 8 : 0, top: 140, padding: '8px 16px 28px', gap: 14, borderRadius: ex ? 36 : '28px 28px 0 0', background: ex ? M.scl : M.sc }}>
        <span style={{ alignSelf: 'center', width: 32, height: 4, borderRadius: 2, background: M.outline, opacity: 0.5, margin: '8px 0 0' }} />
        <div className="flex items-center" style={{ gap: 12, padding: 12, borderRadius: ex ? 24 : 16, background: M.surface }}>
          <span style={{ width: 48, height: 48, borderRadius: ex ? 16 : 8, background: mesh('#86efac', '#93c5fd', '#fde68a', '#ecfdf5'), flexShrink: 0 }} />
          <div className="flex min-w-0 flex-1 flex-col"><span style={{ fontSize: 15, fontWeight: 500, ...one }}>{title}</span><span style={{ fontSize: 13, color: M.onVar, ...one }}>{url}</span></div>
          <span className="flex items-center" style={{ height: 36, padding: '0 12px', gap: 6, borderRadius: 18, background: M.sec, color: M.onSec, fontSize: 13, fontWeight: 500 }}><Icon name="Copy" size={16} />Copy</span>
        </div>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', rowGap: 14 }}>
          {people.map(([n, appIcon, c]) => (
            <span key={n} className="flex flex-col items-center" style={{ gap: 6 }}>
              <span className="relative"><Av n={n} s={ex ? 60 : 56} style={ex ? { borderRadius: 20 } : undefined} /><span className="absolute" style={{ right: -3, bottom: -3 }}><AppTile icon={appIcon || 'MessageCircle'} c={c || M.primary} s={22} r={11} style={{ boxShadow: `0 0 0 2px ${ex ? M.scl : M.sc}` }} /></span></span>
              <span style={{ fontSize: 12, textAlign: 'center', ...one, maxWidth: '100%' }}>{n}</span>
            </span>
          ))}
        </div>
        <div style={{ height: 1, background: M.outlineVar, margin: '0 -16px' }} />
        <div className="grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', rowGap: 14 }}>
          {apps.map(([n, ic, c]) => (
            <span key={n} className="flex flex-col items-center" style={{ gap: 6 }}>
              <AppTile icon={ic || 'Share'} c={c || M.primary} s={ex ? 60 : 52} r={ex ? 20 : 26} />
              <span style={{ fontSize: 12, ...one, maxWidth: '100%' }}>{n}</span>
            </span>
          ))}
        </div>
        {ex && (
          <div className="flex" style={{ gap: 8, marginTop: 'auto' }}>
            {actions.map(([l, ic]) => <span key={l} className="flex flex-1 items-center justify-center" style={{ height: 56, borderRadius: 28, background: M.sec, color: M.onSec, fontSize: 14, fontWeight: 500, gap: 8 }}><Icon name={ic || 'Circle'} size={18} />{l}</span>)}
          </div>
        )}
      </div>
    </Phone>
  );
}

/* ------------------------------------------------------------------ */

export const RENDERERS_B10: Record<string, ComponentType<RenderProps>> = {
  popover: PopoverR,
  'context-menu': ContextMenuR,
  'hover-card': HoverCardR,
  inspector: InspectorR,
  'modal-wizard': ModalWizardR,
  'cookie-consent': CookieConsentR,
  paywall: PaywallR,
  'review-prompt': ReviewPromptR,
  'permission-prompt': PermissionPromptR,
  'share-menu': ShareMenuR,
};
