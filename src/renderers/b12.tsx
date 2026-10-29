/**
 * Batch 12 — India news & markets patterns (Network18-flavoured): market ticker ribbon, stock/watchlist
 * rows, breaking-news strip, live-blog timeline and a script-aware language picker. Conventions follow
 * docs/research/research-network18.md: NIFTY/SENSEX index formats with ▲/▼ and green-up/red-down,
 * lakh/crore digit grouping (₹1,23,456), IST market hours (pre-open 9:00–9:15, live 9:15–15:30),
 * 12 app languages in native scripts. All products and headlines are fictional.
 * Figma-clean: flexbox + gap everywhere, every text run in its own element, absolute positioning only
 * for true overlays (video lower-thirds, pulses, scrims).
 *
 * kinds:
 *  ticker-ribbon  web-strip · web-tv · web-closed · ios-glass · ios-header · ios-preopen · m3-bar · m3-pills · m3-tv
 *  stock-row      web-watchlist · web-fo · web-portfolio · ios-watchlist · ios-closed · ios-holding · m3-watchlist · m3-fo · m3-portfolio
 *  breaking-strip web-breaking · web-chips · web-developing · ios-breaking · ios-chips · ios-developing · m3-breaking · m3-chips · m3-developing
 *  live-blog      web-live · web-election · web-cricket · ios-live · ios-election · ios-cricket · m3-live · m3-election · m3-cricket
 *  language-picker web-grid · web-switcher · web-translate · ios-grid · ios-switcher · ios-translate · m3-grid · m3-switcher · m3-translate
 */
import type { ComponentType, CSSProperties, ReactNode } from 'react';
import { PLATFORM_FONT } from '../lib/platform';
import type { ComponentSpec, Platform } from '../types';
import { Icon, alpha, num, str, type RenderProps } from './util';

/** `|`-separated list that keeps empty entries so position i always belongs to item i. */
const pipes = (spec: ComponentSpec, key: string): string[] => {
  const raw = str(spec, key);
  return raw ? raw.split('|').map((s) => s.trim()) : [];
};
/** `a::b::c` records inside a pipe list. */
const recs = (spec: ComponentSpec, key: string) => pipes(spec, key).map((s) => s.split('::').map((x) => x.trim()));
const at = (a: string[], i: number, d = '') => a[i] ?? d;

const NW: CSSProperties = { whiteSpace: 'nowrap' };
const TRUNC: CSSProperties = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 };
const TNUM: CSSProperties = { fontVariantNumeric: 'tabular-nums' };
const row = (gap = 0, extra: CSSProperties = {}): CSSProperties => ({ display: 'flex', flexDirection: 'row', alignItems: 'center', gap, ...extra });
const col = (gap = 0, extra: CSSProperties = {}): CSSProperties => ({ display: 'flex', flexDirection: 'column', gap, ...extra });

const IOS_SEP = 'rgba(60,60,67,0.18)';
const IOS_SUB = 'rgba(60,60,67,0.6)';
const M = {
  primary: '#6750a4',
  onSurface: '#1d1b20',
  onVar: '#49454f',
  surface: '#fef7ff',
  sc: '#f3edf7',
  scl: '#f7f2fa',
  sch: '#ece6f0',
  sec: '#e8def8',
  outline: '#79747e',
  outlineVar: '#cac4d0',
  error: '#b3261e',
  errCont: '#f9dedc',
  onErrCont: '#410e0b',
};
/** Gain/loss semantics, Indian convention green = up / red = down, per platform. */
const UP: Record<Platform, string> = { web: '#079455', ios: '#34c759', android: '#146c2e' };
const DOWN: Record<Platform, string> = { web: '#d92d20', ios: '#ff3b30', android: '#b3261e' };
const dirColor = (p: Platform, dir: string) => (dir === 'down' ? DOWN[p] : dir === 'flat' ? '#98a2b3' : UP[p]);
const NEWS_RED = '#e02a2f'; // News18-informed breaking red (logo red ≈ #ec2027)
const NAVY = '#0b1f3a'; // news navy chrome

/** Icon centred in a fixed-size box (Figma: fixed frame, centre alignment). */
function IB({ name, box = 24, size = 16, color, stroke = 2, style }: { name: string; box?: number; size?: number; color?: string; stroke?: number; style?: CSSProperties }) {
  return (
    <div data-m="icon" style={{ width: box, height: box, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color, ...style }}>
      <Icon name={name} size={size} strokeWidth={stroke} />
    </div>
  );
}

/** Text in its own element. */
function T({ children, size = 13, w = 400, color, trunc, tnum, style, m }: { children: ReactNode; size?: number; w?: number; color?: string; trunc?: boolean; tnum?: boolean; style?: CSSProperties; m?: string }) {
  return (
    <span data-m={m} style={{ fontSize: size, fontWeight: w, color, lineHeight: 1.3, ...(trunc ? { ...TRUNC, flex: '1 1 auto' } : NW), ...(tnum ? TNUM : {}), ...style }}>
      {children}
    </span>
  );
}

/** ▲ / ▼ direction glyph in its own span (ticker convention from the dossier). */
function Tri({ dir, color, size = 9 }: { dir: string; color: string; size?: number }) {
  return (
    <span data-m="tri" style={{ ...NW, fontSize: size, color, lineHeight: 1 }}>
      {dir === 'down' ? '▼' : dir === 'flat' ? '•' : '▲'}
    </span>
  );
}

/** Pulsing live dot (static picture: solid dot + soft halo ring). */
function LiveDot({ color = NEWS_RED, size = 7 }: { color?: string; size?: number }) {
  return (
    <div data-m="live-dot" style={{ width: size + 6, height: size + 6, borderRadius: size + 6, flexShrink: 0, background: alpha(color, 0.22), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: size, height: size, borderRadius: size, background: color }} />
    </div>
  );
}

/** Inline SVG sparkline from comma-separated numbers. */
function Spark({ data, w = 56, h = 20, color, fill }: { data: string; w?: number; h?: number; color: string; fill?: boolean }) {
  const nums = data.split(',').map((s) => +s.trim()).filter((n) => !Number.isNaN(n));
  if (nums.length < 2) return null;
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  const span = max - min || 1;
  const pts = nums.map((n, i) => [(i / (nums.length - 1)) * (w - 2) + 1, h - 2 - ((n - min) / span) * (h - 4)] as const);
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  return (
    <div data-m="sparkline" style={{ width: w, height: h, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={w} height={h} aria-hidden>
        {fill && <polygon points={`1,${h - 1} ${line} ${w - 1},${h - 1}`} fill={alpha(color, 0.12)} />}
        <polyline points={line} fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

const glass = (a = 0.62): CSSProperties => ({
  background: `rgba(255,255,255,${a})`,
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  border: '1px solid rgba(255,255,255,0.7)',
  boxShadow: '0 12px 32px rgba(15,23,42,0.14), inset 0 1px 0 rgba(255,255,255,0.6)',
});

/* ================================================================================ 1 · Market ticker ribbon */

/** One index entry in a ribbon: name, value, ▲/▼, % — all separate spans. */
function TickerItem({ r, p, dark, size = 13 }: { r: string[]; p: Platform; dark?: boolean; size?: number }) {
  const dir = at(r, 4, 'up');
  const c = dirColor(p, dir);
  const ink = dark ? '#f3f5f8' : '#101828';
  return (
    <div data-m="ticker-item" style={row(5, { flexShrink: 0 })}>
      <T size={size} w={600} color={dark ? '#aab4c4' : '#475467'} style={{ letterSpacing: '-0.005em' }}>{at(r, 0)}</T>
      <T size={size} w={600} color={ink} tnum>{at(r, 1)}</T>
      <Tri dir={dir} color={c} />
      <T size={size} w={600} color={c} tnum>{at(r, 3)}</T>
    </div>
  );
}

function TickerWebStrip({ spec }: { spec: ComponentSpec }) {
  const items = recs(spec, 'items');
  const status = str(spec, 'status', 'LIVE::14:22 IST').split('::');
  const w = num(spec, 'width', 480);
  return (
    <div data-m="ticker-strip" style={{ ...row(0), width: w, height: 44, background: '#ffffff', borderTop: '1px solid #eaecf0', borderBottom: '1px solid #eaecf0', overflow: 'hidden' }}>
      <div data-m="status" style={row(6, { padding: '0 12px', height: '100%', borderRight: '1px solid #eaecf0', flexShrink: 0 })}>
        <LiveDot color={UP.web} size={6} />
        <div style={col(1)}>
          <T size={11} w={700} color="#079455" style={{ letterSpacing: '0.04em' }}>{at(status, 0, 'LIVE')}</T>
          <T size={10} w={500} color="#667085" tnum>{at(status, 1)}</T>
        </div>
      </div>
      <div data-m="ticker-track" style={row(18, { padding: '0 14px', flex: '1 1 auto', minWidth: 0, overflow: 'hidden' })}>
        {items.map((r, i) => (
          <TickerItem key={i} r={r} p="web" />
        ))}
      </div>
      <div data-m="more" style={row(0, { width: 28, height: '100%', justifyContent: 'center', flexShrink: 0, borderLeft: '1px solid #eaecf0', background: '#fcfcfd' })}>
        <IB name="ChevronRight" box={16} size={14} color="#98a2b3" />
      </div>
    </div>
  );
}

function TickerWebTv({ spec }: { spec: ComponentSpec }) {
  const w = num(spec, 'width', 480);
  const stocks = recs(spec, 'stocks');
  const headline = str(spec, 'headline');
  const bug = str(spec, 'bug', 'BHARAT BIZ');
  return (
    <div data-m="tv-frame" style={{ ...col(0), width: w, height: 280, borderRadius: 12, overflow: 'hidden', position: 'relative', background: 'linear-gradient(135deg, #10233f 0%, #1d3a5f 42%, #0d1b2e 100%)', boxShadow: '0 12px 32px rgba(15,23,42,0.3)' }}>
      {/* studio glow — decorative overlay */}
      <div style={{ position: 'absolute', top: -40, left: 90, width: 300, height: 170, background: 'radial-gradient(ellipse at center, rgba(64,140,255,0.3), transparent 70%)' }} />
      <div data-m="tv-top" style={row(0, { padding: '12px 14px', justifyContent: 'space-between', position: 'relative' })}>
        <div data-m="channel-bug" style={row(7)}>
          <div style={{ ...row(0, { justifyContent: 'center' }), width: 26, height: 26, borderRadius: 6, background: '#1e63d0', flexShrink: 0 }}>
            <IB name="TrendingUp" box={16} size={14} color="#ffffff" stroke={2.6} />
          </div>
          <T size={11} w={700} color="#dbe4f0" style={{ letterSpacing: '0.1em' }}>{bug}</T>
        </div>
        <div data-m="live-badge" style={row(5, { padding: '3px 8px 3px 5px', borderRadius: 5, background: 'rgba(224,42,47,0.92)' })}>
          <div style={{ width: 6, height: 6, borderRadius: 6, background: '#fff', flexShrink: 0 }} />
          <T size={10} w={700} color="#ffffff" style={{ letterSpacing: '0.08em' }}>LIVE</T>
        </div>
      </div>
      <div style={{ flex: '1 1 auto' }} />
      <div data-m="lower-third" style={col(0, { position: 'relative' })}>
        <div data-m="headline-band" style={row(8, { padding: '8px 14px', background: 'linear-gradient(90deg, rgba(224,42,47,0.96), rgba(176,22,27,0.96))' })}>
          <T size={10} w={800} color="#ffd9da" style={{ letterSpacing: '0.1em' }}>CLOSING BELL</T>
          <T size={13} w={700} color="#ffffff" trunc>{headline}</T>
        </div>
        <div data-m="ticker-band" style={row(16, { padding: '0 14px', height: 34, background: 'rgba(7,14,26,0.88)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', overflow: 'hidden' })}>
          {stocks.map((r, i) => (
            <div key={i} data-m="tv-stock" style={row(5, { flexShrink: 0 })}>
              <T size={12} w={700} color="#cfd8e6" style={{ letterSpacing: '0.02em' }}>{at(r, 0)}</T>
              <T size={12} w={600} color="#f3f5f8" tnum>{at(r, 1)}</T>
              <Tri dir={at(r, 4, 'up')} color={at(r, 4) === 'down' ? '#ff6b61' : '#3fd68f'} size={8} />
              <T size={12} w={600} color={at(r, 4) === 'down' ? '#ff6b61' : '#3fd68f'} tnum>{at(r, 3)}</T>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TickerWebClosed({ spec }: { spec: ComponentSpec }) {
  const items = recs(spec, 'items');
  const gift = str(spec, 'gift', 'GIFT NIFTY::26,210.50::+68.00::+0.26%::up').split('::');
  const w = num(spec, 'width', 480);
  return (
    <div data-m="ticker-closed" style={{ ...row(0), width: w, height: 48, background: '#f9fafb', borderTop: '1px solid #eaecf0', borderBottom: '1px solid #eaecf0', overflow: 'hidden' }}>
      <div data-m="status" style={row(7, { padding: '0 12px', height: '100%', borderRight: '1px solid #eaecf0', flexShrink: 0 })}>
        <IB name="Moon" box={16} size={13} color="#667085" stroke={2.2} />
        <div style={col(1)}>
          <T size={11} w={700} color="#475467" style={{ letterSpacing: '0.03em' }}>CLOSED</T>
          <T size={10} w={500} color="#98a2b3">Reopens Mon 9:15 IST</T>
        </div>
      </div>
      <div data-m="ticker-track" style={row(14, { padding: '0 12px', flex: '1 1 auto', minWidth: 0, overflow: 'hidden' })}>
        {items.map((r, i) => (
          <div key={i} data-m="ticker-item" style={row(5, { flexShrink: 0 })}>
            <T size={12} w={600} color="#98a2b3">{at(r, 0)}</T>
            <T size={12} w={600} color="#667085" tnum>{at(r, 1)}</T>
            <T size={11} w={500} color="#98a2b3" tnum>{at(r, 3)}</T>
          </div>
        ))}
      </div>
      <div data-m="gift-live" style={row(5, { padding: '0 10px', height: '100%', flexShrink: 0, background: alpha(UP.web, 0.07), borderLeft: '1px solid #eaecf0' })}>
        <LiveDot color={UP.web} size={5} />
        <T size={11.5} w={700} color="#475467">{at(gift, 0)}</T>
        <Tri dir={at(gift, 4, 'up')} color={UP.web} size={8} />
        <T size={11.5} w={600} color={UP.web} tnum>{at(gift, 3)}</T>
      </div>
    </div>
  );
}

function TickerIosGlass({ spec }: { spec: ComponentSpec }) {
  const items = recs(spec, 'items');
  const w = num(spec, 'width', 375);
  return (
    <div data-m="ios-glass-header" style={{ ...col(0), width: w, height: 190, overflow: 'hidden', background: 'linear-gradient(160deg, #dfe9ff 0%, #f5e9ff 45%, #ffe9ec 100%)', position: 'relative' }}>
      <div style={{ position: 'absolute', top: 70, left: -50, width: 240, height: 170, background: 'radial-gradient(ellipse at center, rgba(94,132,255,0.35), transparent 70%)' }} />
      <div style={{ position: 'absolute', top: 40, right: -40, width: 220, height: 160, background: 'radial-gradient(ellipse at center, rgba(255,128,148,0.3), transparent 70%)' }} />
      <div data-m="nav" style={row(0, { padding: '18px 16px 10px', justifyContent: 'space-between', position: 'relative' })}>
        <T size={28} w={700} color="#0b1526" style={{ letterSpacing: '-0.02em' }}>Markets</T>
        <div style={{ ...row(0, { justifyContent: 'center' }), width: 34, height: 34, borderRadius: 34, ...glass(0.55) }}>
          <IB name="Search" box={18} size={16} color="#1d2939" stroke={2.2} />
        </div>
      </div>
      <div data-m="glass-ribbon" style={row(0, { padding: '0 16px', position: 'relative' })}>
        <div style={{ ...row(14, { padding: '10px 14px', flex: '1 1 auto', minWidth: 0, overflow: 'hidden', borderRadius: 22 }), ...glass(0.58) }}>
          {items.map((r, i) => (
            <div key={i} data-m="glass-index" style={row(0, { gap: 10, flexShrink: 0 })}>
              {i > 0 && <div style={{ width: 1, height: 24, background: 'rgba(11,21,38,0.12)', flexShrink: 0 }} />}
              <div style={col(2)}>
                <T size={11} w={600} color="rgba(11,21,38,0.55)">{at(r, 0)}</T>
                <div style={row(5)}>
                  <T size={14} w={700} color="#0b1526" tnum style={{ letterSpacing: '-0.01em' }}>{at(r, 1)}</T>
                  <Tri dir={at(r, 4, 'up')} color={dirColor('ios', at(r, 4, 'up'))} size={8} />
                  <T size={12} w={600} color={dirColor('ios', at(r, 4, 'up'))} tnum>{at(r, 3)}</T>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div data-m="session" style={row(5, { padding: '10px 18px', position: 'relative' })}>
        <LiveDot color={UP.ios} size={5} />
        <T size={12} w={500} color="rgba(11,21,38,0.55)">Market live · closes 3:30 PM IST</T>
      </div>
    </div>
  );
}

function TickerIosHeader({ spec }: { spec: ComponentSpec }) {
  const items = recs(spec, 'items');
  const w = num(spec, 'width', 375);
  return (
    <div data-m="ios-header-ribbon" style={{ ...col(0), width: w, background: '#ffffff' }}>
      <div data-m="nav" style={row(0, { height: 44, padding: '0 16px', justifyContent: 'space-between' })}>
        <T size={17} w={600} color="#000000">Markets</T>
        <div style={row(14)}>
          <IB name="Bell" box={22} size={19} color="#007aff" stroke={1.9} />
          <IB name="Search" box={22} size={19} color="#007aff" stroke={2} />
        </div>
      </div>
      <div data-m="chips-ribbon" style={row(8, { padding: '2px 16px 12px', overflow: 'hidden' })}>
        {items.map((r, i) => {
          const dir = at(r, 4, 'up');
          const c = dirColor('ios', dir);
          return (
            <div key={i} data-m="index-chip" style={row(6, { padding: '6px 10px', borderRadius: 10, background: alpha(c, 0.1), flexShrink: 0 })}>
              <T size={12} w={600} color="rgba(60,60,67,0.7)">{at(r, 0)}</T>
              <T size={13} w={600} color="#000000" tnum>{at(r, 1)}</T>
              <Tri dir={dir} color={c} size={8} />
              <T size={12} w={600} color={c} tnum>{at(r, 3)}</T>
            </div>
          );
        })}
      </div>
      <div style={{ height: 1, background: IOS_SEP }} />
    </div>
  );
}

function TickerIosPreopen({ spec }: { spec: ComponentSpec }) {
  const items = recs(spec, 'items');
  const w = num(spec, 'width', 375);
  return (
    <div data-m="ios-preopen" style={{ ...col(0), width: w, background: '#0d1522' }}>
      <div data-m="session-row" style={row(7, { padding: '12px 16px 8px' })}>
        <div style={row(5, { padding: '3px 9px', borderRadius: 20, background: 'rgba(90,160,255,0.16)' })}>
          <div style={{ width: 6, height: 6, borderRadius: 6, background: '#5aa0ff', flexShrink: 0 }} />
          <T size={11} w={700} color="#8fbcff" style={{ letterSpacing: '0.06em' }}>PRE-OPEN</T>
        </div>
        <T size={12} w={500} color="rgba(235,240,248,0.55)" tnum>9:07 AM IST · opens 9:15</T>
      </div>
      <div data-m="ticker-track" style={row(18, { padding: '4px 16px 14px', overflow: 'hidden' })}>
        {items.map((r, i) => {
          const dir = at(r, 4, 'up');
          const c = dir === 'down' ? '#ff6b61' : '#3fd68f';
          return (
            <div key={i} data-m="ticker-item" style={col(2, { flexShrink: 0 })}>
              <T size={11} w={600} color="rgba(235,240,248,0.5)">{at(r, 0)}</T>
              <div style={row(5)}>
                <T size={14} w={600} color="#f3f6fb" tnum>{at(r, 1)}</T>
                <Tri dir={dir} color={c} size={8} />
                <T size={12} w={600} color={c} tnum>{at(r, 3)}</T>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ height: 1, background: 'rgba(255,255,255,0.08)' }} />
    </div>
  );
}

function TickerM3Bar({ spec }: { spec: ComponentSpec }) {
  const items = recs(spec, 'items');
  const w = num(spec, 'width', 360);
  return (
    <div data-m="m3-bar" style={{ ...col(0), width: w, background: M.surface }}>
      <div data-m="top-bar" style={row(0, { height: 56, padding: '0 8px 0 16px', justifyContent: 'space-between' })}>
        <T size={22} w={500} color={M.onSurface}>Markets</T>
        <div style={row(2)}>
          <IB name="Search" box={40} size={22} color={M.onVar} stroke={1.9} />
          <IB name="Bell" box={40} size={22} color={M.onVar} stroke={1.9} />
        </div>
      </div>
      <div data-m="chips-ribbon" style={row(8, { padding: '0 16px 12px', overflow: 'hidden' })}>
        <div data-m="live-chip" style={row(5, { height: 32, padding: '0 12px', borderRadius: 8, background: M.sec, flexShrink: 0 })}>
          <LiveDot color={UP.android} size={5} />
          <T size={12} w={600} color="#1d192b">LIVE</T>
        </div>
        {items.map((r, i) => {
          const dir = at(r, 4, 'up');
          const c = dirColor('android', dir);
          return (
            <div key={i} data-m="index-chip" style={row(6, { height: 32, padding: '0 12px', borderRadius: 8, border: `1px solid ${M.outlineVar}`, background: '#ffffff', flexShrink: 0 })}>
              <T size={12} w={500} color={M.onVar}>{at(r, 0)}</T>
              <T size={12.5} w={600} color={M.onSurface} tnum>{at(r, 1)}</T>
              <Tri dir={dir} color={c} size={8} />
              <T size={12} w={600} color={c} tnum>{at(r, 3)}</T>
            </div>
          );
        })}
      </div>
      <div style={{ height: 1, background: M.outlineVar }} />
    </div>
  );
}

function TickerM3Pills({ spec }: { spec: ComponentSpec }) {
  const big = recs(spec, 'big');
  const small = recs(spec, 'items');
  const w = num(spec, 'width', 360);
  return (
    <div data-m="m3-pills" style={{ ...col(12), width: w, padding: 16, background: M.surface }}>
      <div style={row(0, { justifyContent: 'space-between' })}>
        <T size={16} w={600} color={M.onSurface}>Indices</T>
        <div style={row(5)}>
          <LiveDot color={UP.android} size={5} />
          <T size={12} w={500} color={M.onVar} tnum>Live · 14:22 IST</T>
        </div>
      </div>
      <div style={row(10)}>
        {big.map((r, i) => {
          const dir = at(r, 4, 'up');
          const c = dirColor('android', dir);
          return (
            <div key={i} data-m="index-card" style={{ ...col(8), flex: '1 1 0', minWidth: 0, padding: '14px 16px', borderRadius: i === 0 ? 28 : 16, background: i === 0 ? M.sec : M.sc }}>
              <T size={12} w={600} color={M.onVar}>{at(r, 0)}</T>
              <T size={20} w={700} color={M.onSurface} tnum style={{ letterSpacing: '-0.01em' }}>{at(r, 1)}</T>
              <div style={row(5)}>
                <Tri dir={dir} color={c} size={9} />
                <T size={13} w={600} color={c} tnum>{at(r, 2)} ({at(r, 3)})</T>
              </div>
              <Spark data={at(r, 5, '4,6,5,8,7,10,9,12')} w={96} h={24} color={c} fill />
            </div>
          );
        })}
      </div>
      <div data-m="small-ribbon" style={row(8, { overflow: 'hidden' })}>
        {small.map((r, i) => {
          const dir = at(r, 4, 'up');
          const c = dirColor('android', dir);
          return (
            <div key={i} data-m="index-pill" style={row(6, { height: 32, padding: '0 14px', borderRadius: 20, background: M.scl, flexShrink: 0 })}>
              <T size={12} w={600} color={M.onVar}>{at(r, 0)}</T>
              <Tri dir={dir} color={c} size={8} />
              <T size={12} w={600} color={c} tnum>{at(r, 3)}</T>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TickerM3Tv({ spec }: { spec: ComponentSpec }) {
  const w = num(spec, 'width', 360);
  const stocks = recs(spec, 'stocks');
  const show = str(spec, 'show', 'Closing Bell');
  return (
    <div data-m="m3-tv" style={{ ...col(0), width: w, background: M.surface }}>
      <div data-m="player" style={{ ...col(0), height: 202, position: 'relative', overflow: 'hidden', background: 'linear-gradient(140deg, #14273f 0%, #23436b 50%, #101d30 100%)' }}>
        <div style={{ position: 'absolute', top: -30, left: 70, width: 260, height: 150, background: 'radial-gradient(ellipse at center, rgba(70,150,255,0.28), transparent 70%)' }} />
        <div data-m="player-top" style={row(0, { padding: '10px 12px', justifyContent: 'space-between', position: 'relative' })}>
          <div data-m="live-badge" style={row(5, { padding: '3px 8px 3px 5px', borderRadius: 6, background: 'rgba(224,42,47,0.94)' })}>
            <div style={{ width: 6, height: 6, borderRadius: 6, background: '#fff', flexShrink: 0 }} />
            <T size={10} w={700} color="#ffffff" style={{ letterSpacing: '0.08em' }}>LIVE TV</T>
          </div>
          <div style={row(6)}>
            <IB name="Volume2" box={28} size={16} color="rgba(255,255,255,0.85)" stroke={2} />
            <IB name="Maximize" box={28} size={15} color="rgba(255,255,255,0.85)" stroke={2} />
          </div>
        </div>
        <div style={{ ...row(0, { justifyContent: 'center' }), flex: '1 1 auto', position: 'relative' }}>
          <div style={{ ...row(0, { justifyContent: 'center' }), width: 48, height: 48, borderRadius: 48, background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)' }}>
            <IB name="Play" box={22} size={20} color="#ffffff" stroke={2.2} />
          </div>
        </div>
        <div data-m="ticker-band" style={row(14, { height: 32, padding: '0 12px', background: 'rgba(7,14,26,0.86)', overflow: 'hidden', position: 'relative' })}>
          {stocks.map((r, i) => (
            <div key={i} data-m="tv-stock" style={row(5, { flexShrink: 0 })}>
              <T size={11.5} w={700} color="#cfd8e6">{at(r, 0)}</T>
              <T size={11.5} w={600} color="#f3f5f8" tnum>{at(r, 1)}</T>
              <Tri dir={at(r, 4, 'up')} color={at(r, 4) === 'down' ? '#ff6b61' : '#3fd68f'} size={7} />
              <T size={11.5} w={600} color={at(r, 4) === 'down' ? '#ff6b61' : '#3fd68f'} tnum>{at(r, 3)}</T>
            </div>
          ))}
        </div>
      </div>
      <div data-m="show-row" style={row(10, { padding: '12px 16px' })}>
        <div style={col(2, { flex: '1 1 auto', minWidth: 0 })}>
          <T size={14} w={600} color={M.onSurface} trunc>{show}</T>
          <T size={12} w={400} color={M.onVar} trunc>{str(spec, 'showSub', 'Markets wrap with the trading desk · 1080p')}</T>
        </div>
        <div data-m="pip" style={row(6, { height: 32, padding: '0 14px', borderRadius: 20, background: M.sec, flexShrink: 0 })}>
          <IB name="Tv" box={16} size={14} color="#1d192b" stroke={2} />
          <T size={12} w={600} color="#1d192b">PiP</T>
        </div>
      </div>
    </div>
  );
}

/**
 * Market ticker ribbon — index strips, live-TV overlay ribbons and compact app header ribbons.
 * Index conventions per the Network18 dossier: value with Indian grouping, ▲/▼ glyph, % change,
 * green up / red down; market-status chip (pre-open 9:00–9:15, live 9:15–15:30 IST, closed).
 */
export function TickerRibbonR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'web-strip');
  const body =
    kind === 'web-tv' ? <TickerWebTv spec={spec} />
    : kind === 'web-closed' ? <TickerWebClosed spec={spec} />
    : kind === 'ios-glass' ? <TickerIosGlass spec={spec} />
    : kind === 'ios-header' ? <TickerIosHeader spec={spec} />
    : kind === 'ios-preopen' ? <TickerIosPreopen spec={spec} />
    : kind === 'm3-bar' ? <TickerM3Bar spec={spec} />
    : kind === 'm3-pills' ? <TickerM3Pills spec={spec} />
    : kind === 'm3-tv' ? <TickerM3Tv spec={spec} />
    : <TickerWebStrip spec={spec} />;
  return (
    <div data-m-root style={{ display: 'flex', flexDirection: 'column', width: num(spec, 'width', platform === 'web' ? 480 : 360), fontFamily: PLATFORM_FONT[platform] }}>
      {body}
    </div>
  );
}

/* ================================================================================ 2 · Stock & watchlist rows */

/** Exchange tag (NSE/BSE) lozenge. */
function Exch({ tag, dark }: { tag: string; dark?: boolean }) {
  if (!tag) return null;
  return (
    <span data-m="exchange" style={{ ...NW, fontSize: 9.5, fontWeight: 700, letterSpacing: '0.05em', color: dark ? '#8d98aa' : '#98a2b3', padding: '1px 4px', borderRadius: 4, border: `1px solid ${dark ? 'rgba(255,255,255,0.14)' : '#eaecf0'}`, lineHeight: 1.4 }}>
      {tag}
    </span>
  );
}

function StockWebWatchlist({ spec }: { spec: ComponentSpec }) {
  const rows = recs(spec, 'rows');
  const w = num(spec, 'width', 420);
  return (
    <div data-m="watchlist" style={{ ...col(0), width: w, background: '#ffffff', borderRadius: 12, border: '1px solid #eaecf0', boxShadow: '0 1px 2px rgba(16,24,40,0.05)', overflow: 'hidden' }}>
      <div data-m="header" style={row(8, { padding: '12px 16px', borderBottom: '1px solid #eaecf0' })}>
        <T size={14} w={600} color="#101828" style={{ letterSpacing: '-0.005em' }}>Watchlist</T>
        <T size={12} w={500} color="#98a2b3" tnum>12 stocks</T>
        <div style={{ flex: '1 1 auto' }} />
        <div style={row(4, { padding: '4px 8px', borderRadius: 6, border: '1px solid #eaecf0' })}>
          <IB name="ArrowUpDown" box={14} size={12} color="#667085" stroke={2} />
          <T size={11.5} w={500} color="#475467">% change</T>
        </div>
        <IB name="Plus" box={24} size={16} color="#475467" stroke={2.2} />
      </div>
      {rows.map((r, i) => {
        const dir = at(r, 6, 'up');
        const c = dirColor('web', dir);
        return (
          <div key={i} data-m="stock-row" style={row(10, { padding: '10px 16px', borderBottom: i < rows.length - 1 ? '1px solid #f2f4f7' : 'none', background: at(r, 8) === 'hover' ? '#f9fafb' : '#ffffff' })}>
            <div style={col(2, { flex: '1 1 auto', minWidth: 0 })}>
              <div style={row(6)}>
                <T size={13.5} w={600} color="#101828" style={{ letterSpacing: '-0.005em' }}>{at(r, 0)}</T>
                <Exch tag={at(r, 1)} />
              </div>
              <T size={11.5} w={400} color="#667085" trunc>{at(r, 2)}</T>
            </div>
            <Spark data={at(r, 7, '5,6,4,7,6,8')} w={56} h={22} color={c} fill />
            <div style={col(2, { alignItems: 'flex-end', flexShrink: 0, width: 92 })}>
              <T size={13.5} w={600} color="#101828" tnum>{at(r, 3)}</T>
              <div style={row(4)}>
                <Tri dir={dir} color={c} size={8} />
                <T size={11.5} w={600} color={c} tnum>{at(r, 4)} ({at(r, 5)})</T>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function StockWebFo({ spec }: { spec: ComponentSpec }) {
  const rows = recs(spec, 'rows');
  const w = num(spec, 'width', 440);
  return (
    <div data-m="fo-list" style={{ ...col(0), width: w, background: '#ffffff', borderRadius: 12, border: '1px solid #eaecf0', boxShadow: '0 1px 2px rgba(16,24,40,0.05)', overflow: 'hidden' }}>
      <div data-m="header" style={row(8, { padding: '12px 16px', borderBottom: '1px solid #eaecf0' })}>
        <T size={14} w={600} color="#101828">F&amp;O watch</T>
        <div style={row(4, { padding: '3px 8px', borderRadius: 20, background: alpha('#3b5bdb', 0.08) })}>
          <T size={11} w={600} color="#3b5bdb">NOV series</T>
        </div>
        <div style={{ flex: '1 1 auto' }} />
        <T size={11.5} w={500} color="#98a2b3" tnum>Expiry 28 Nov · 14:22 IST</T>
      </div>
      <div data-m="cols" style={row(10, { padding: '7px 16px', background: '#f9fafb', borderBottom: '1px solid #f2f4f7' })}>
        <T size={10.5} w={600} color="#98a2b3" style={{ flex: '1 1 auto', letterSpacing: '0.04em' }}>CONTRACT</T>
        <T size={10.5} w={600} color="#98a2b3" style={{ width: 72, textAlign: 'right', letterSpacing: '0.04em' }}>LTP</T>
        <T size={10.5} w={600} color="#98a2b3" style={{ width: 76, textAlign: 'right', letterSpacing: '0.04em' }}>OI CHG</T>
        <T size={10.5} w={600} color="#98a2b3" style={{ width: 70, textAlign: 'right', letterSpacing: '0.04em' }}>VOLUME</T>
      </div>
      {rows.map((r, i) => {
        const dir = at(r, 6, 'up');
        const c = dirColor('web', dir);
        const oiUp = !at(r, 4).startsWith('−');
        return (
          <div key={i} data-m="fo-row" style={row(10, { padding: '10px 16px', borderBottom: i < rows.length - 1 ? '1px solid #f2f4f7' : 'none' })}>
            <div style={col(2, { flex: '1 1 auto', minWidth: 0 })}>
              <T size={13} w={600} color="#101828" trunc style={{ letterSpacing: '-0.005em' }}>{at(r, 0)}</T>
              <div style={row(4)}>
                <T size={11} w={500} color="#667085">{at(r, 1)}</T>
                <Tri dir={dir} color={c} size={7} />
                <T size={11} w={600} color={c} tnum>{at(r, 3)}</T>
              </div>
            </div>
            <T size={13} w={600} color="#101828" tnum style={{ width: 72, textAlign: 'right', flexShrink: 0 }}>{at(r, 2)}</T>
            <T size={12} w={600} color={oiUp ? UP.web : DOWN.web} tnum style={{ width: 76, textAlign: 'right', flexShrink: 0 }}>{at(r, 4)}</T>
            <T size={12} w={500} color="#475467" tnum style={{ width: 70, textAlign: 'right', flexShrink: 0 }}>{at(r, 5)}</T>
          </div>
        );
      })}
      <div data-m="footnote" style={row(6, { padding: '8px 16px', background: '#f9fafb', borderTop: '1px solid #f2f4f7' })}>
        <IB name="Info" box={14} size={12} color="#98a2b3" stroke={2} />
        <T size={10.5} w={400} color="#98a2b3">OI in contracts · volume in shares (L = lakh, Cr = crore)</T>
      </div>
    </div>
  );
}

function StockWebPortfolio({ spec }: { spec: ComponentSpec }) {
  const rows = recs(spec, 'rows');
  const w = num(spec, 'width', 440);
  const INK = '#f2f5fa';
  const SUB = '#93a0b4';
  return (
    <div data-m="portfolio" style={{ ...col(0), width: w, borderRadius: 16, overflow: 'hidden', background: 'linear-gradient(170deg, #121a28 0%, #0d1420 100%)', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 16px 40px rgba(5,10,20,0.45)' }}>
      <div data-m="summary" style={col(10, { padding: '16px 18px 14px', background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.07)' })}>
        <div style={row(0, { justifyContent: 'space-between' })}>
          <T size={12} w={500} color={SUB}>Current value</T>
          <div style={row(5)}>
            <IB name="EyeOff" box={16} size={13} color={SUB} stroke={2} />
            <T size={11} w={500} color={SUB}>Hide</T>
          </div>
        </div>
        <div style={row(10, { alignItems: 'flex-end' })}>
          <T size={26} w={700} color={INK} tnum style={{ letterSpacing: '-0.02em' }}>{str(spec, 'current', '₹5,10,482')}</T>
          <div style={row(4, { padding: '3px 8px', borderRadius: 14, background: alpha('#2ecb8a', 0.14) })}>
            <Tri dir="up" color="#2ecb8a" size={8} />
            <T size={12} w={600} color="#2ecb8a" tnum>{str(spec, 'overall', '+₹58,182 (+12.86%)')}</T>
          </div>
        </div>
        <div style={row(14)}>
          <div style={row(5)}>
            <T size={11.5} w={400} color={SUB}>Invested</T>
            <T size={11.5} w={600} color={INK} tnum>{str(spec, 'invested', '₹4,52,300')}</T>
          </div>
          <div style={{ width: 1, height: 12, background: 'rgba(255,255,255,0.12)' }} />
          <div style={row(5)}>
            <T size={11.5} w={400} color={SUB}>Day&rsquo;s P&amp;L</T>
            <T size={11.5} w={600} color="#2ecb8a" tnum>{str(spec, 'day', '+₹4,218 (+0.83%)')}</T>
          </div>
        </div>
      </div>
      {rows.map((r, i) => {
        const dir = at(r, 6, 'up');
        const c = dir === 'down' ? '#ff7a70' : '#2ecb8a';
        return (
          <div key={i} data-m="holding-row" style={row(10, { padding: '11px 18px', borderBottom: i < rows.length - 1 ? '1px solid rgba(255,255,255,0.06)' : 'none' })}>
            <div style={col(2, { flex: '1 1 auto', minWidth: 0 })}>
              <div style={row(6)}>
                <T size={13} w={600} color={INK}>{at(r, 0)}</T>
                <Exch tag={at(r, 1)} dark />
              </div>
              <T size={11} w={400} color={SUB} tnum>{at(r, 2)}</T>
            </div>
            <div style={col(2, { alignItems: 'flex-end', flexShrink: 0 })}>
              <T size={13} w={600} color={INK} tnum>{at(r, 3)}</T>
              <div style={row(4)}>
                <Tri dir={dir} color={c} size={7} />
                <T size={11} w={600} color={c} tnum>{at(r, 4)} ({at(r, 5)})</T>
              </div>
            </div>
          </div>
        );
      })}
      <div data-m="footer" style={row(6, { padding: '10px 18px', background: 'rgba(255,255,255,0.03)', borderTop: '1px solid rgba(255,255,255,0.07)', justifyContent: 'center' })}>
        <IB name="Plus" box={15} size={13} color="#7aa5ff" stroke={2.2} />
        <T size={12} w={600} color="#7aa5ff">Add or import holdings</T>
      </div>
    </div>
  );
}

function StockIosWatchlist({ spec, closed }: { spec: ComponentSpec; closed?: boolean }) {
  const rows = recs(spec, 'rows');
  const w = num(spec, 'width', 375);
  return (
    <div data-m="ios-watchlist" style={{ ...col(0), width: w, background: '#f2f2f7', padding: '14px 16px 16px' }}>
      <div data-m="header" style={row(0, { justifyContent: 'space-between', padding: '0 0 10px' })}>
        <T size={22} w={700} color="#000000" style={{ letterSpacing: '-0.02em' }}>Watchlist</T>
        {closed ? (
          <div style={row(5, { padding: '4px 10px', borderRadius: 20, background: 'rgba(120,120,128,0.12)' })}>
            <IB name="Moon" box={13} size={11} color={IOS_SUB} stroke={2.2} />
            <T size={12} w={600} color={IOS_SUB}>Market closed</T>
          </div>
        ) : (
          <div style={row(5, { padding: '4px 10px', borderRadius: 20, background: alpha(UP.ios, 0.12) })}>
            <LiveDot color={UP.ios} size={5} />
            <T size={12} w={600} color="#1d7a3c">Live</T>
          </div>
        )}
      </div>
      <div data-m="list" style={{ ...col(0), background: '#ffffff', borderRadius: 10, overflow: 'hidden' }}>
        {rows.map((r, i) => {
          const dir = at(r, 6, 'up');
          const c = closed ? 'rgba(120,120,128,0.9)' : dirColor('ios', dir);
          const pill = closed ? 'rgba(120,120,128,0.16)' : alpha(c, dir === 'flat' ? 0.14 : 1);
          const pillText = closed ? 'rgba(60,60,67,0.6)' : '#ffffff';
          return (
            <div key={i} data-m="stock-row" style={row(10, { minHeight: 52, padding: '8px 14px', borderBottom: i < rows.length - 1 ? `0.5px solid ${IOS_SEP}` : 'none' })}>
              <div style={col(2, { flex: '1 1 auto', minWidth: 0 })}>
                <T size={16} w={600} color={closed ? 'rgba(60,60,67,0.75)' : '#000000'}>{at(r, 0)}</T>
                <T size={12} w={400} color={IOS_SUB} trunc>{at(r, 2)}</T>
              </div>
              {!closed && <Spark data={at(r, 7, '5,6,4,7,6,8')} w={52} h={22} color={c} />}
              <div style={col(3, { alignItems: 'flex-end', flexShrink: 0 })}>
                <T size={16} w={600} color={closed ? 'rgba(60,60,67,0.75)' : '#000000'} tnum>{at(r, 3)}</T>
                <div data-m="change-pill" style={{ ...row(0, { justifyContent: 'flex-end' }), minWidth: 68, padding: '2px 7px', borderRadius: 6, background: pill }}>
                  <T size={12.5} w={600} color={pillText} tnum>{at(r, 5)}</T>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div data-m="footnote" style={row(5, { padding: '10px 4px 0', justifyContent: 'center' })}>
        <IB name="Clock" box={13} size={11} color={IOS_SUB} stroke={2} />
        <T size={12} w={400} color={IOS_SUB} tnum>{closed ? str(spec, 'asof', 'As of 24 Oct, 3:30 PM IST · reopens Mon 9:15 AM') : 'NSE real-time · BSE delayed 15 min'}</T>
      </div>
    </div>
  );
}

function StockIosHolding({ spec }: { spec: ComponentSpec }) {
  const rows = recs(spec, 'rows');
  const w = num(spec, 'width', 375);
  return (
    <div data-m="ios-holdings" style={{ ...col(0), width: w, padding: '14px 16px 16px', background: 'linear-gradient(165deg, #e8efff 0%, #f4ecff 55%, #fdeef2 100%)' }}>
      <div data-m="glass-summary" style={{ ...col(8), padding: '14px 16px', borderRadius: 18, ...glass(0.6) }}>
        <div style={row(0, { justifyContent: 'space-between' })}>
          <T size={12} w={600} color="rgba(11,21,38,0.55)">Portfolio</T>
          <div style={row(5)}>
            <IB name="Eye" box={15} size={13} color="rgba(11,21,38,0.55)" stroke={2} />
            <T size={11.5} w={600} color="rgba(11,21,38,0.55)">Shown</T>
          </div>
        </div>
        <div style={row(10, { alignItems: 'flex-end' })}>
          <T size={24} w={700} color="#0b1526" tnum style={{ letterSpacing: '-0.02em' }}>{str(spec, 'current', '₹12,48,360')}</T>
          <div style={row(4)}>
            <Tri dir="up" color="#1d7a3c" size={8} />
            <T size={13} w={600} color="#1d7a3c" tnum>{str(spec, 'overall', '+₹1,86,420 (+17.5%)')}</T>
          </div>
        </div>
        <T size={12} w={500} color="rgba(11,21,38,0.55)" tnum>Invested {str(spec, 'invested', '₹10,61,940')} · Day&rsquo;s P&amp;L {str(spec, 'day', '+₹9,804')}</T>
      </div>
      <div style={{ height: 12 }} />
      <div data-m="list" style={{ ...col(0), borderRadius: 14, overflow: 'hidden', ...glass(0.55) }}>
        {rows.map((r, i) => {
          const dir = at(r, 6, 'up');
          const c = dirColor('ios', dir);
          return (
            <div key={i} data-m="holding-row" style={row(10, { minHeight: 52, padding: '8px 14px', borderBottom: i < rows.length - 1 ? '0.5px solid rgba(11,21,38,0.1)' : 'none' })}>
              <div style={col(2, { flex: '1 1 auto', minWidth: 0 })}>
                <T size={15} w={600} color="#0b1526">{at(r, 0)}</T>
                <T size={11.5} w={400} color="rgba(11,21,38,0.5)" tnum>{at(r, 2)}</T>
              </div>
              <div style={col(3, { alignItems: 'flex-end', flexShrink: 0 })}>
                <T size={15} w={600} color="#0b1526" tnum>{at(r, 3)}</T>
                <div style={row(4)}>
                  <Tri dir={dir} color={c} size={7} />
                  <T size={12} w={600} color={dir === 'down' ? '#c2342a' : '#1d7a3c'} tnum>{at(r, 4)} ({at(r, 5)})</T>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StockM3Watchlist({ spec }: { spec: ComponentSpec }) {
  const rows = recs(spec, 'rows');
  const w = num(spec, 'width', 360);
  return (
    <div data-m="m3-watchlist" style={{ ...col(0), width: w, background: M.surface }}>
      <div data-m="header" style={row(8, { padding: '14px 16px 10px' })}>
        <T size={16} w={600} color={M.onSurface}>Watchlist</T>
        <div style={row(4, { padding: '2px 8px', borderRadius: 20, background: M.sec })}>
          <T size={11} w={600} color="#1d192b" tnum>12</T>
        </div>
        <div style={{ flex: '1 1 auto' }} />
        <IB name="ListFilter" box={24} size={18} color={M.onVar} stroke={2} />
        <IB name="Plus" box={24} size={18} color={M.primary} stroke={2.2} />
      </div>
      {rows.map((r, i) => {
        const dir = at(r, 6, 'up');
        const c = dirColor('android', dir);
        return (
          <div key={i} data-m="stock-row" style={row(12, { minHeight: 64, padding: '8px 16px', borderBottom: `1px solid ${M.sch}` })}>
            <div style={col(2, { flex: '1 1 auto', minWidth: 0 })}>
              <div style={row(6)}>
                <T size={14} w={600} color={M.onSurface}>{at(r, 0)}</T>
                <Exch tag={at(r, 1)} />
              </div>
              <T size={12} w={400} color={M.onVar} trunc>{at(r, 2)}</T>
            </div>
            <Spark data={at(r, 7, '5,6,4,7,6,8')} w={52} h={22} color={c} />
            <div style={col(3, { alignItems: 'flex-end', flexShrink: 0 })}>
              <T size={14} w={600} color={M.onSurface} tnum>{at(r, 3)}</T>
              <div data-m="change-chip" style={row(4, { padding: '2px 8px', borderRadius: 14, background: alpha(c, 0.1) })}>
                <Tri dir={dir} color={c} size={7} />
                <T size={11.5} w={600} color={c} tnum>{at(r, 5)}</T>
              </div>
            </div>
          </div>
        );
      })}
      <div data-m="footnote" style={row(5, { padding: '10px 16px' })}>
        <IB name="Clock" box={14} size={12} color={M.onVar} stroke={2} />
        <T size={11.5} w={400} color={M.onVar} tnum>Live · NSE real-time, BSE delayed 15 min</T>
      </div>
    </div>
  );
}

function StockM3Fo({ spec }: { spec: ComponentSpec }) {
  const rows = recs(spec, 'rows');
  const w = num(spec, 'width', 360);
  return (
    <div data-m="m3-fo" style={{ ...col(0), width: w, background: M.surface }}>
      <div data-m="header" style={row(8, { padding: '14px 16px 10px' })}>
        <T size={16} w={600} color={M.onSurface}>F&amp;O watch</T>
        <div style={row(4, { padding: '3px 10px', borderRadius: 20, background: M.sec })}>
          <T size={11} w={600} color="#1d192b">NOV series</T>
        </div>
        <div style={{ flex: '1 1 auto' }} />
        <T size={11.5} w={500} color={M.onVar} tnum>14:22 IST</T>
      </div>
      {rows.map((r, i) => {
        const dir = at(r, 6, 'up');
        const c = dirColor('android', dir);
        const oiUp = !at(r, 4).startsWith('−');
        return (
          <div key={i} data-m="fo-row" style={row(12, { minHeight: 68, padding: '10px 16px', borderBottom: `1px solid ${M.sch}` })}>
            <div style={col(3, { flex: '1 1 auto', minWidth: 0 })}>
              <T size={14} w={600} color={M.onSurface} trunc>{at(r, 0)}</T>
              <div style={row(8)}>
                <div style={row(3)}>
                  <T size={11.5} w={500} color={M.onVar}>OI</T>
                  <T size={11.5} w={600} color={oiUp ? UP.android : DOWN.android} tnum>{at(r, 4)}</T>
                </div>
                <div style={row(3)}>
                  <T size={11.5} w={500} color={M.onVar}>Vol</T>
                  <T size={11.5} w={500} color={M.onVar} tnum>{at(r, 5)}</T>
                </div>
              </div>
            </div>
            <div style={col(3, { alignItems: 'flex-end', flexShrink: 0 })}>
              <T size={14} w={600} color={M.onSurface} tnum>{at(r, 2)}</T>
              <div style={row(4)}>
                <Tri dir={dir} color={c} size={7} />
                <T size={11.5} w={600} color={c} tnum>{at(r, 3)}</T>
              </div>
            </div>
          </div>
        );
      })}
      <div data-m="footnote" style={row(5, { padding: '10px 16px' })}>
        <IB name="Info" box={14} size={12} color={M.onVar} stroke={2} />
        <T size={11.5} w={400} color={M.onVar}>L = lakh (1,00,000) · Cr = crore (1,00,00,000)</T>
      </div>
    </div>
  );
}

function StockM3Portfolio({ spec }: { spec: ComponentSpec }) {
  const rows = recs(spec, 'rows');
  const w = num(spec, 'width', 360);
  return (
    <div data-m="m3-portfolio" style={{ ...col(0), width: w, background: M.surface, padding: '14px 16px 16px' }}>
      <div data-m="summary-card" style={{ ...col(8), padding: '16px 18px', borderRadius: 28, background: M.sec }}>
        <div style={row(0, { justifyContent: 'space-between' })}>
          <T size={12} w={600} color="#4a4458">Current value</T>
          <IB name="EyeOff" box={18} size={15} color="#4a4458" stroke={2} />
        </div>
        <T size={24} w={700} color="#1d192b" tnum style={{ letterSpacing: '-0.01em' }}>{str(spec, 'current', '₹8,74,512')}</T>
        <div style={row(8)}>
          <div style={row(4, { padding: '3px 10px', borderRadius: 14, background: '#ffffff' })}>
            <Tri dir="up" color={UP.android} size={8} />
            <T size={12} w={600} color={UP.android} tnum>{str(spec, 'overall', '+₹1,02,330 (+13.2%)')}</T>
          </div>
          <T size={12} w={500} color="#4a4458" tnum>1D {str(spec, 'day', '+0.9%')}</T>
        </div>
      </div>
      <div style={{ height: 12 }} />
      {rows.map((r, i) => {
        const dir = at(r, 6, 'up');
        const c = dirColor('android', dir);
        return (
          <div key={i} data-m="holding-row" style={row(12, { minHeight: 60, padding: '8px 2px', borderBottom: i < rows.length - 1 ? `1px solid ${M.sch}` : 'none' })}>
            <div style={col(2, { flex: '1 1 auto', minWidth: 0 })}>
              <T size={14} w={600} color={M.onSurface}>{at(r, 0)}</T>
              <T size={11.5} w={400} color={M.onVar} tnum>{at(r, 2)}</T>
            </div>
            <div style={col(3, { alignItems: 'flex-end', flexShrink: 0 })}>
              <T size={14} w={600} color={M.onSurface} tnum>{at(r, 3)}</T>
              <div style={row(4)}>
                <Tri dir={dir} color={c} size={7} />
                <T size={11.5} w={600} color={c} tnum>{at(r, 4)} ({at(r, 5)})</T>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Stock & watchlist rows — price + day change with gain/loss semantics, sparkline, F&O/volume
 * details, portfolio holdings with lakh/crore grouping, and the market-closed/stale state.
 */
export function StockRowR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'web-watchlist');
  const body =
    kind === 'web-fo' ? <StockWebFo spec={spec} />
    : kind === 'web-portfolio' ? <StockWebPortfolio spec={spec} />
    : kind === 'ios-watchlist' ? <StockIosWatchlist spec={spec} />
    : kind === 'ios-closed' ? <StockIosWatchlist spec={spec} closed />
    : kind === 'ios-holding' ? <StockIosHolding spec={spec} />
    : kind === 'm3-watchlist' ? <StockM3Watchlist spec={spec} />
    : kind === 'm3-fo' ? <StockM3Fo spec={spec} />
    : kind === 'm3-portfolio' ? <StockM3Portfolio spec={spec} />
    : <StockWebWatchlist spec={spec} />;
  return (
    <div data-m-root style={{ display: 'flex', flexDirection: 'column', width: num(spec, 'width', platform === 'web' ? 420 : 360), fontFamily: PLATFORM_FONT[platform] }}>
      {body}
    </div>
  );
}

/* ================================================================================ 3 · Breaking-news strip */

const DEVA = "'Noto Sans Devanagari','Devanagari Sangam MN','Kohinoor Devanagari','Mangal',sans-serif";

/** Reserved, labelled ad slot — fixed height so rotation/refresh never shifts the layout. */
function AdSlot({ w = '100%', h = 64, dark }: { w?: number | string; h?: number; dark?: boolean }) {
  return (
    <div data-m="ad-slot" style={{ ...col(3), width: w, height: h, flexShrink: 0, alignItems: 'center', justifyContent: 'center', borderRadius: 8, background: dark ? 'rgba(255,255,255,0.05)' : '#f4f5f7', border: `1px dashed ${dark ? 'rgba(255,255,255,0.14)' : '#d7dbe0'}` }}>
      <T size={9.5} w={700} color={dark ? '#7d8899' : '#98a2b3'} style={{ letterSpacing: '0.14em' }}>ADVERTISEMENT</T>
      <T size={10.5} w={400} color={dark ? '#5d6878' : '#b4bbc6'} tnum>Reserved slot · {typeof h === 'number' ? `${h}px` : h} fixed</T>
    </div>
  );
}

function BreakingWebTicker({ spec }: { spec: ComponentSpec }) {
  const w = num(spec, 'width', 480);
  const headline = str(spec, 'headline');
  const idx = str(spec, 'index', '2/5');
  return (
    <div data-m="breaking-ticker" style={{ ...row(0), width: w, height: 44, background: `linear-gradient(90deg, ${NEWS_RED}, #b7181d)`, overflow: 'hidden', boxShadow: '0 2px 8px rgba(224,42,47,0.3)' }}>
      <div data-m="label" style={row(6, { padding: '0 12px', height: '100%', background: 'rgba(0,0,0,0.22)', flexShrink: 0 })}>
        <div style={{ width: 7, height: 7, borderRadius: 7, background: '#ffffff', flexShrink: 0 }} />
        <T size={11.5} w={800} color="#ffffff" style={{ letterSpacing: '0.1em' }}>BREAKING</T>
      </div>
      <div data-m="headline" style={row(8, { padding: '0 14px', flex: '1 1 auto', minWidth: 0 })}>
        <T size={13.5} w={600} color="#ffffff" trunc style={{ letterSpacing: '-0.005em' }}>{headline}</T>
      </div>
      <div data-m="rotation" style={row(8, { padding: '0 12px', height: '100%', flexShrink: 0 })}>
        <T size={11} w={600} color="rgba(255,255,255,0.75)" tnum>{idx}</T>
        <div style={row(5)}>
          <IB name="Pause" box={16} size={12} color="rgba(255,255,255,0.8)" stroke={2.4} />
          <IB name="ChevronRight" box={16} size={14} color="#ffffff" stroke={2.4} />
        </div>
      </div>
    </div>
  );
}

function BreakingWebChips({ spec }: { spec: ComponentSpec }) {
  const w = num(spec, 'width', 480);
  const chips = recs(spec, 'chips');
  return (
    <div data-m="live-chips" style={{ ...row(8), width: w, padding: '10px 16px', background: '#ffffff', borderTop: '1px solid #eaecf0', borderBottom: '1px solid #eaecf0', overflow: 'hidden' }}>
      <T size={11} w={700} color="#98a2b3" style={{ letterSpacing: '0.08em', flexShrink: 0 }}>LIVE NOW</T>
      {chips.map((r, i) => {
        const live = at(r, 1) !== 'ended';
        return (
          <div key={i} data-m="event-chip" style={row(6, { height: 30, padding: '0 12px 0 9px', borderRadius: 20, flexShrink: 0, background: live ? alpha(NEWS_RED, 0.07) : '#f4f5f7', border: `1px solid ${live ? alpha(NEWS_RED, 0.25) : '#eaecf0'}` })}>
            {live ? <LiveDot color={NEWS_RED} size={5} /> : <IB name="Clock" box={13} size={11} color="#98a2b3" stroke={2.2} />}
            <T size={12.5} w={600} color={live ? '#9b1c20' : '#667085'}>{at(r, 0)}</T>
            {at(r, 2) && <T size={11} w={600} color={live ? NEWS_RED : '#98a2b3'} tnum>{at(r, 2)}</T>}
          </div>
        );
      })}
    </div>
  );
}

function BreakingWebDeveloping({ spec }: { spec: ComponentSpec }) {
  const w = num(spec, 'width', 460);
  return (
    <div data-m="developing" style={{ ...col(0), width: w, background: '#ffffff', borderRadius: 12, border: '1px solid #eaecf0', boxShadow: '0 1px 3px rgba(16,24,40,0.07)', overflow: 'hidden' }}>
      <div data-m="banner" style={{ ...col(8), padding: '14px 16px', borderLeft: `3px solid ${NEWS_RED}` }}>
        <div style={row(8)}>
          <div style={row(4, { padding: '2px 8px', borderRadius: 4, background: alpha(NEWS_RED, 0.1) })}>
            <T size={10.5} w={800} color={NEWS_RED} style={{ letterSpacing: '0.08em' }}>DEVELOPING</T>
          </div>
          <T size={11.5} w={500} color="#667085" tnum>Updated 14:36 IST</T>
          <div style={row(3)}>
            <IB name="RefreshCw" box={13} size={11} color="#98a2b3" stroke={2.2} />
            <T size={11} w={500} color="#98a2b3" tnum>8 updates</T>
          </div>
        </div>
        <T size={15.5} w={700} color="#101828" style={{ letterSpacing: '-0.01em', whiteSpace: 'normal', lineHeight: 1.35 }}>{str(spec, 'headline')}</T>
        <T size={13} w={400} color="#475467" style={{ whiteSpace: 'normal', lineHeight: 1.5 }}>{str(spec, 'dek')}</T>
        <div style={row(10)}>
          <div style={row(4)}>
            <T size={12.5} w={600} color={NEWS_RED}>Follow live updates</T>
            <IB name="ChevronRight" box={14} size={13} color={NEWS_RED} stroke={2.4} />
          </div>
          <div style={row(4)}>
            <IB name="Bell" box={14} size={12} color="#667085" stroke={2} />
            <T size={12} w={500} color="#667085">Notify me</T>
          </div>
        </div>
      </div>
      <div data-m="ad-wrap" style={col(0, { padding: '0 16px 14px' })}>
        <AdSlot h={64} />
      </div>
    </div>
  );
}

function BreakingIosHindi({ spec }: { spec: ComponentSpec }) {
  const w = num(spec, 'width', 375);
  return (
    <div data-m="ios-breaking" style={{ ...col(0), width: w, background: '#f2f2f7', padding: '12px 16px' }}>
      <div data-m="banner" style={{ ...col(0), borderRadius: 14, overflow: 'hidden', boxShadow: '0 4px 14px rgba(224,42,47,0.25)' }}>
        <div style={row(8, { padding: '8px 14px', background: `linear-gradient(90deg, ${NEWS_RED}, #c01b20)` })}>
          <div style={{ width: 7, height: 7, borderRadius: 7, background: '#ffffff', flexShrink: 0 }} />
          <T size={13} w={800} color="#ffffff" style={{ fontFamily: DEVA, lineHeight: 1.5 }}>बड़ी खबर</T>
          <div style={{ flex: '1 1 auto' }} />
          <T size={11} w={600} color="rgba(255,255,255,0.8)" tnum>{str(spec, 'time', 'अभी · 2:36 PM')}</T>
        </div>
        <div style={col(6, { padding: '12px 14px', background: '#ffffff' })}>
          <T size={16} w={700} color="#1c1c1e" style={{ fontFamily: DEVA, whiteSpace: 'normal', lineHeight: 1.55, letterSpacing: 0 }}>{str(spec, 'headline')}</T>
          <div style={row(8)}>
            <T size={12.5} w={600} color="#007aff" style={{ fontFamily: DEVA, lineHeight: 1.5 }}>पूरी खबर पढ़ें</T>
            <IB name="ChevronRight" box={14} size={13} color="#007aff" stroke={2.4} />
          </div>
        </div>
      </div>
    </div>
  );
}

function BreakingIosChips({ spec }: { spec: ComponentSpec }) {
  const w = num(spec, 'width', 375);
  const chips = recs(spec, 'chips');
  return (
    <div data-m="ios-chips" style={{ ...col(0), width: w, height: 150, overflow: 'hidden', position: 'relative', background: 'linear-gradient(160deg, #1b2740 0%, #3a2b52 55%, #4b2340 100%)' }}>
      <div style={{ position: 'absolute', top: -30, right: -20, width: 220, height: 140, background: 'radial-gradient(ellipse at center, rgba(255,110,130,0.35), transparent 70%)' }} />
      <div data-m="header" style={row(8, { padding: '16px 16px 10px', position: 'relative' })}>
        <T size={17} w={700} color="#ffffff" style={{ letterSpacing: '-0.01em' }}>Happening now</T>
        <div style={{ flex: '1 1 auto' }} />
        <T size={12} w={500} color="rgba(255,255,255,0.6)" tnum>2:36 PM IST</T>
      </div>
      <div data-m="chips-row" style={row(8, { padding: '0 16px', overflow: 'hidden', position: 'relative' })}>
        {chips.map((r, i) => {
          const live = at(r, 1) !== 'ended';
          return (
            <div key={i} data-m="event-chip" style={{ ...row(6, { height: 34, padding: '0 13px 0 10px', flexShrink: 0, borderRadius: 20 }), background: 'rgba(255,255,255,0.14)', backdropFilter: 'blur(20px) saturate(180%)', WebkitBackdropFilter: 'blur(20px) saturate(180%)', border: '1px solid rgba(255,255,255,0.22)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.25)' }}>
              {live ? <LiveDot color="#ff5c54" size={5} /> : <IB name="Clock" box={13} size={11} color="rgba(255,255,255,0.6)" stroke={2.2} />}
              <T size={13} w={600} color="#ffffff">{at(r, 0)}</T>
              {at(r, 2) && <T size={11.5} w={600} color="rgba(255,255,255,0.7)" tnum>{at(r, 2)}</T>}
            </div>
          );
        })}
      </div>
      <div data-m="hint" style={row(5, { padding: '12px 18px', position: 'relative' })}>
        <IB name="ChevronRight" box={13} size={12} color="rgba(255,255,255,0.55)" stroke={2.2} />
        <T size={11.5} w={500} color="rgba(255,255,255,0.55)">Swipe for all live events</T>
      </div>
    </div>
  );
}

function BreakingIosDeveloping({ spec }: { spec: ComponentSpec }) {
  const w = num(spec, 'width', 375);
  return (
    <div data-m="ios-developing" style={{ ...col(0), width: w, background: '#f2f2f7', padding: '12px 16px' }}>
      <div data-m="card" style={{ ...col(8), padding: '14px 16px', borderRadius: 14, background: '#ffffff' }}>
        <div style={row(8)}>
          <div style={row(4, { padding: '3px 9px', borderRadius: 6, background: alpha('#ff9500', 0.14) })}>
            <T size={11} w={700} color="#c93400" style={{ letterSpacing: '0.06em' }}>DEVELOPING</T>
          </div>
          <T size={12} w={500} color={IOS_SUB} tnum>Updated 2:36 PM IST</T>
        </div>
        <T size={16} w={700} color="#000000" style={{ whiteSpace: 'normal', lineHeight: 1.35, letterSpacing: '-0.01em' }}>{str(spec, 'headline')}</T>
        <div style={row(8)}>
          <div style={row(4)}>
            <IB name="RefreshCw" box={14} size={12} color={IOS_SUB} stroke={2.2} />
            <T size={12.5} w={500} color={IOS_SUB} tnum>{str(spec, 'updates', '6 updates in the last hour')}</T>
          </div>
        </div>
        <div style={{ height: 1, background: IOS_SEP }} />
        <div style={row(0, { justifyContent: 'space-between' })}>
          <div style={row(5)}>
            <LiveDot color={NEWS_RED} size={5} />
            <T size={13.5} w={600} color="#007aff">Follow this story</T>
          </div>
          <div style={row(12)}>
            <IB name="Share2" box={18} size={16} color="#007aff" stroke={2} />
            <IB name="Bookmark" box={18} size={16} color="#007aff" stroke={2} />
          </div>
        </div>
      </div>
    </div>
  );
}

function BreakingM3Ticker({ spec }: { spec: ComponentSpec }) {
  const w = num(spec, 'width', 360);
  return (
    <div data-m="m3-breaking" style={{ ...col(0), width: w, background: M.surface, padding: '10px 16px' }}>
      <div data-m="strip" style={{ ...row(0), borderRadius: 12, overflow: 'hidden', background: NEWS_RED }}>
        <div data-m="label" style={row(5, { padding: '0 10px', alignSelf: 'stretch', background: 'rgba(0,0,0,0.2)', flexShrink: 0 })}>
          <div style={{ width: 6, height: 6, borderRadius: 6, background: '#ffffff', flexShrink: 0 }} />
          <T size={11} w={800} color="#ffffff" style={{ letterSpacing: '0.08em' }}>BREAKING</T>
        </div>
        <div style={col(2, { padding: '8px 12px', flex: '1 1 auto', minWidth: 0 })}>
          <T size={13} w={600} color="#ffffff" trunc>{str(spec, 'headline')}</T>
          <T size={10.5} w={500} color="rgba(255,255,255,0.75)" tnum>{str(spec, 'index', '2 of 5')} · auto-rotates every 6s</T>
        </div>
        <div style={row(0, { padding: '0 6px', flexShrink: 0 })}>
          <IB name="ChevronRight" box={28} size={16} color="#ffffff" stroke={2.4} />
        </div>
      </div>
    </div>
  );
}

function BreakingM3Chips({ spec }: { spec: ComponentSpec }) {
  const w = num(spec, 'width', 360);
  const chips = recs(spec, 'chips');
  return (
    <div data-m="m3-chips" style={{ ...col(8), width: w, background: M.surface, padding: '12px 16px' }}>
      <div style={row(6)}>
        <T size={14} w={600} color={M.onSurface}>Live events</T>
        <div style={row(3, { padding: '2px 8px', borderRadius: 14, background: M.errCont })}>
          <T size={10.5} w={700} color={M.onErrCont} tnum>3 LIVE</T>
        </div>
      </div>
      <div data-m="chips-row" style={row(8, { overflow: 'hidden' })}>
        {chips.map((r, i) => {
          const live = at(r, 1) !== 'ended';
          return (
            <div key={i} data-m="event-chip" style={row(6, { height: 34, padding: '0 14px 0 10px', flexShrink: 0, borderRadius: live ? 20 : 10, background: live ? M.errCont : M.sc, border: live ? 'none' : `1px solid ${M.outlineVar}` })}>
              {live ? <LiveDot color={M.error} size={5} /> : <IB name="Clock" box={13} size={11} color={M.onVar} stroke={2.2} />}
              <T size={12.5} w={600} color={live ? M.onErrCont : M.onVar}>{at(r, 0)}</T>
              {at(r, 2) && <T size={11} w={600} color={live ? M.error : M.onVar} tnum>{at(r, 2)}</T>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function BreakingM3Developing({ spec }: { spec: ComponentSpec }) {
  const w = num(spec, 'width', 360);
  return (
    <div data-m="m3-developing" style={{ ...col(10), width: w, background: M.surface, padding: '12px 16px' }}>
      <div data-m="card" style={{ ...col(8), padding: '14px 16px', borderRadius: 16, background: M.sc }}>
        <div style={row(8)}>
          <div style={row(4, { padding: '3px 10px', borderRadius: 14, background: M.errCont })}>
            <T size={10.5} w={700} color={M.onErrCont} style={{ letterSpacing: '0.05em' }}>DEVELOPING</T>
          </div>
          <T size={11.5} w={500} color={M.onVar} tnum>Updated 14:36 IST</T>
        </div>
        <T size={15} w={600} color={M.onSurface} style={{ whiteSpace: 'normal', lineHeight: 1.4 }}>{str(spec, 'headline')}</T>
        <div style={row(10)}>
          <div style={row(4, { height: 32, padding: '0 14px', borderRadius: 20, background: M.primary })}>
            <T size={12.5} w={600} color="#ffffff">Follow updates</T>
          </div>
          <div style={row(4, { height: 32, padding: '0 12px', borderRadius: 20, border: `1px solid ${M.outline}` })}>
            <IB name="Bell" box={14} size={13} color={M.primary} stroke={2} />
            <T size={12.5} w={600} color={M.primary}>Alerts</T>
          </div>
        </div>
      </div>
      <AdSlot h={56} />
    </div>
  );
}

/**
 * Breaking-news strip — red rotating ticker, live-event chip strip and developing-story banner,
 * with the "ad-dense done tolerably" lesson: reserved fixed ad slots, labelled, never between a
 * headline and its lede.
 */
export function BreakingStripR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'web-breaking');
  const body =
    kind === 'web-chips' ? <BreakingWebChips spec={spec} />
    : kind === 'web-developing' ? <BreakingWebDeveloping spec={spec} />
    : kind === 'ios-breaking' ? <BreakingIosHindi spec={spec} />
    : kind === 'ios-chips' ? <BreakingIosChips spec={spec} />
    : kind === 'ios-developing' ? <BreakingIosDeveloping spec={spec} />
    : kind === 'm3-breaking' ? <BreakingM3Ticker spec={spec} />
    : kind === 'm3-chips' ? <BreakingM3Chips spec={spec} />
    : kind === 'm3-developing' ? <BreakingM3Developing spec={spec} />
    : <BreakingWebTicker spec={spec} />;
  return (
    <div data-m-root style={{ display: 'flex', flexDirection: 'column', width: num(spec, 'width', platform === 'web' ? 480 : 360), fontFamily: PLATFORM_FONT[platform] }}>
      {body}
    </div>
  );
}

/* ================================================================================ 4 · Live blog timeline */

interface BlogTheme { ink: string; sub: string; line: string; soft: string; accent: string; keyBg: string }
const BLOG_THEME: Record<Platform, BlogTheme> = {
  web: { ink: '#101828', sub: '#667085', line: '#eaecf0', soft: '#f9fafb', accent: '#3b5bdb', keyBg: alpha('#e02a2f', 0.05) },
  ios: { ink: '#000000', sub: IOS_SUB, line: IOS_SEP, soft: '#f2f2f7', accent: '#007aff', keyBg: alpha('#e02a2f', 0.06) },
  android: { ink: M.onSurface, sub: M.onVar, line: M.sch, soft: M.sc, accent: M.primary, keyBg: M.errCont },
};

/** Ball-result badge for cricket entries: 4 / 6 / W / dot ball. */
function Ball({ tag }: { tag: string }) {
  const c = tag === 'W' ? '#d92d20' : tag === '6' ? '#7a5af8' : tag === '4' ? '#1570ef' : '#98a2b3';
  const label = tag === '.' ? '·' : tag;
  return (
    <div data-m="ball" style={{ ...row(0, { justifyContent: 'center' }), width: 22, height: 22, borderRadius: 22, flexShrink: 0, background: tag === '.' ? '#f2f4f7' : alpha(c, 0.12), border: `1px solid ${tag === '.' ? '#eaecf0' : alpha(c, 0.3)}` }}>
      <T size={11} w={700} color={tag === '.' ? '#98a2b3' : c} tnum>{label}</T>
    </div>
  );
}

/** One timeline entry: HH:MM IST rail + dot/line + content; key moments get a pinned tinted card. */
function BlogEntry({ r, t, last, cricket }: { r: string[]; t: BlogTheme; last: boolean; cricket?: boolean }) {
  const tag = at(r, 1);
  const key = tag === 'key';
  return (
    <div data-m="entry" style={row(10, { alignItems: 'stretch' })}>
      <div data-m="time" style={col(0, { width: 46, flexShrink: 0, paddingTop: key ? 12 : 2 })}>
        <T size={11} w={600} color={key ? NEWS_RED : t.sub} tnum>{at(r, 0)}</T>
      </div>
      <div data-m="rail" style={col(0, { width: 10, flexShrink: 0, alignItems: 'center', paddingTop: key ? 14 : 4 })}>
        <div style={{ width: key ? 10 : 8, height: key ? 10 : 8, borderRadius: 10, flexShrink: 0, background: key ? NEWS_RED : '#ffffff', border: `2px solid ${key ? NEWS_RED : t.sub}` }} />
        {!last && <div style={{ width: 2, flex: '1 1 auto', background: t.line, borderRadius: 2 }} />}
      </div>
      {key ? (
        <div data-m="key-card" style={{ ...col(5), flex: '1 1 auto', minWidth: 0, padding: '10px 12px', borderRadius: 10, background: t.keyBg, border: `1px solid ${alpha(NEWS_RED, 0.18)}`, marginBottom: 14 }}>
          <div style={row(5)}>
            <IB name="Pin" box={13} size={11} color={NEWS_RED} stroke={2.2} />
            <T size={10} w={800} color={NEWS_RED} style={{ letterSpacing: '0.1em' }}>KEY EVENT</T>
          </div>
          <T size={13.5} w={600} color={t.ink} style={{ whiteSpace: 'normal', lineHeight: 1.45 }}>{at(r, 2)}</T>
        </div>
      ) : (
        <div data-m="entry-body" style={row(8, { flex: '1 1 auto', minWidth: 0, alignItems: 'flex-start', paddingBottom: last ? 0 : 14 })}>
          {cricket && tag && <Ball tag={tag} />}
          <T size={13} w={400} color={t.ink} style={{ whiteSpace: 'normal', lineHeight: 1.5, flex: '1 1 auto', minWidth: 0 }}>{at(r, 2)}</T>
        </div>
      )}
    </div>
  );
}

/** Red LIVE pulse + title + updated time + auto-refresh pill. */
function BlogHeader({ spec, t, p }: { spec: ComponentSpec; t: BlogTheme; p: Platform }) {
  const fresh = str(spec, 'fresh', '3 new updates');
  const glassPill = p === 'ios';
  return (
    <div data-m="blog-header" style={col(8)}>
      <div style={row(7)}>
        <div data-m="live-badge" style={row(5, { padding: '3px 9px 3px 6px', borderRadius: 5, background: NEWS_RED, flexShrink: 0 })}>
          <div style={{ width: 6, height: 6, borderRadius: 6, background: '#ffffff', flexShrink: 0 }} />
          <T size={10} w={800} color="#ffffff" style={{ letterSpacing: '0.1em' }}>LIVE</T>
        </div>
        <T size={11.5} w={500} color={t.sub} tnum>{str(spec, 'updated', 'Updated 2 min ago')}</T>
        <div style={{ flex: '1 1 auto' }} />
        <div
          data-m="refresh-pill"
          style={
            glassPill
              ? { ...row(5, { padding: '5px 11px', borderRadius: 20, flexShrink: 0 }), ...glass(0.6) }
              : row(5, { padding: '4px 10px', borderRadius: 20, flexShrink: 0, background: alpha(t.accent, 0.1) })
          }
        >
          <IB name="ChevronUp" box={13} size={12} color={glassPill ? '#0b1526' : t.accent} stroke={2.4} />
          <T size={11.5} w={600} color={glassPill ? '#0b1526' : t.accent} tnum>{fresh}</T>
        </div>
      </div>
      <T size={p === 'web' ? 17 : 18} w={700} color={t.ink} style={{ whiteSpace: 'normal', lineHeight: 1.3, letterSpacing: '-0.015em' }}>{str(spec, 'title')}</T>
    </div>
  );
}

/** Election mini tally: party seat bar with majority mark + legend rows (won + leading). */
function Tally({ spec, t }: { spec: ComponentSpec; t: BlogTheme }) {
  const parties = recs(spec, 'tally');
  const total = num(spec, 'seats', 543);
  const majority = num(spec, 'majority', 272);
  const declared = parties.reduce((s, r) => s + (+at(r, 1, '0') || 0), 0);
  return (
    <div data-m="tally" style={col(8, { padding: '12px 14px', borderRadius: 12, background: t.soft, border: `1px solid ${t.line}` })}>
      <div style={row(0, { justifyContent: 'space-between' })}>
        <T size={11} w={700} color={t.sub} style={{ letterSpacing: '0.06em' }}>RESULTS · {String(total)} SEATS</T>
        <T size={11} w={500} color={t.sub} tnum>{String(declared)} declared</T>
      </div>
      <div data-m="tally-bar" style={{ position: 'relative', display: 'flex', flexDirection: 'column' }}>
        <div style={row(0, { height: 14, borderRadius: 7, overflow: 'hidden', background: '#e5e8ee' })}>
          {parties.map((r, i) => (
            <div key={i} data-m="tally-seg" style={{ width: `${((+at(r, 1, '0') || 0) / total) * 100}%`, alignSelf: 'stretch', background: at(r, 3, '#9aa3af'), flexShrink: 0 }} />
          ))}
        </div>
        <div data-m="majority-mark" style={{ position: 'absolute', left: `${(majority / total) * 100}%`, top: -3, width: 2, height: 20, background: t.ink, borderRadius: 2 }} />
      </div>
      <div style={row(0, { justifyContent: 'flex-end' })}>
        <T size={10} w={600} color={t.sub} tnum>Majority {String(majority)}</T>
      </div>
      <div data-m="legend" style={col(5)}>
        {parties.map((r, i) => (
          <div key={i} data-m="party-row" style={row(8)}>
            <div style={{ width: 10, height: 10, borderRadius: 3, background: at(r, 3, '#9aa3af'), flexShrink: 0 }} />
            <T size={12.5} w={600} color={t.ink} style={{ width: 52 }}>{at(r, 0)}</T>
            <T size={12.5} w={700} color={t.ink} tnum style={{ width: 36, textAlign: 'right' }}>{at(r, 1)}</T>
            <T size={11.5} w={500} color={t.sub} tnum>leading {at(r, 2)}</T>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Cricket score chip: IND 287/4 (42.3) · CRR · batters. */
function ScoreChip({ spec }: { spec: ComponentSpec }) {
  return (
    <div data-m="score-chip" style={{ ...col(6), padding: '12px 14px', borderRadius: 12, background: NAVY }}>
      <div style={row(8)}>
        <T size={11} w={700} color="#8da4c4" style={{ letterSpacing: '0.06em' }}>{str(spec, 'match', '3RD TEST · DAY 2')}</T>
        <div style={{ flex: '1 1 auto' }} />
        <div style={row(4)}>
          <LiveDot color="#ff5c54" size={5} />
          <T size={10.5} w={700} color="#ffb3af" style={{ letterSpacing: '0.06em' }}>LIVE</T>
        </div>
      </div>
      <div style={row(10, { alignItems: 'flex-end' })}>
        <T size={20} w={800} color="#ffffff" tnum style={{ letterSpacing: '-0.01em' }}>{str(spec, 'score', 'IND 287/4')}</T>
        <T size={13} w={600} color="#aebdd6" tnum>({str(spec, 'overs', '42.3 ov')})</T>
        <div style={{ flex: '1 1 auto' }} />
        <T size={12} w={600} color="#aebdd6" tnum>CRR {str(spec, 'crr', '6.78')}</T>
      </div>
      <T size={11.5} w={500} color="#8da4c4" tnum>{str(spec, 'batters', 'Sharma 84* (96) · Rao 41* (52) · vs AUS 312')}</T>
    </div>
  );
}

/** AI recap block (AI-native: News18-style AI Summary layer, with disclosure). */
function AiRecap({ spec, t }: { spec: ComponentSpec; t: BlogTheme }) {
  const lines = pipes(spec, 'recap');
  if (!lines.length) return null;
  return (
    <div data-m="ai-recap" style={{ ...col(6), padding: '10px 12px', borderRadius: 10, background: alpha('#7a5af8', 0.06), border: `1px solid ${alpha('#7a5af8', 0.16)}` }}>
      <div style={row(5)}>
        <IB name="Sparkles" box={14} size={12} color="#7a5af8" stroke={2} />
        <T size={11} w={700} color="#6241e0" style={{ letterSpacing: '0.04em' }}>AI RECAP</T>
        <T size={10.5} w={500} color={t.sub} tnum>· from {str(spec, 'recapCount', '28')} updates</T>
      </div>
      {lines.map((l, i) => (
        <div key={i} style={row(6, { alignItems: 'flex-start' })}>
          <div style={{ width: 4, height: 4, borderRadius: 4, background: '#7a5af8', flexShrink: 0, marginTop: 6 }} />
          <T size={12} w={400} color={t.ink} style={{ whiteSpace: 'normal', lineHeight: 1.45, flex: '1 1 auto', minWidth: 0 }}>{l}</T>
        </div>
      ))}
      <T size={10} w={500} color={t.sub}>Generated by AI · may miss context</T>
    </div>
  );
}

/**
 * Live blog timeline — reverse-chron HH:MM IST updates with a pinned key moment and auto-refresh
 * pill; election variant adds a mini seat tally with majority mark, cricket variant adds a score
 * chip and over-by-over ball badges.
 */
export function LiveBlogR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'web-live');
  const variant = kind.endsWith('election') ? 'election' : kind.endsWith('cricket') ? 'cricket' : 'live';
  const t = BLOG_THEME[platform];
  const entries = recs(spec, 'entries');
  const w = num(spec, 'width', platform === 'web' ? 440 : 360);
  const chrome: CSSProperties =
    platform === 'web'
      ? { background: '#ffffff', borderRadius: 12, border: '1px solid #eaecf0', boxShadow: '0 1px 3px rgba(16,24,40,0.07)' }
      : platform === 'ios'
        ? { background: '#ffffff', borderRadius: 14 }
        : { background: M.surface, borderRadius: 16, border: `1px solid ${M.outlineVar}` };
  const pad = platform === 'web' ? '16px 18px' : '14px 16px';
  return (
    <div data-m-root style={{ display: 'flex', flexDirection: 'column', width: w, fontFamily: PLATFORM_FONT[platform], ...(platform === 'ios' ? { background: '#f2f2f7', padding: 12 } : {}) }}>
      <div data-m="live-blog" style={{ ...col(12), padding: pad, ...chrome, overflow: 'hidden' }}>
        <BlogHeader spec={spec} t={t} p={platform} />
        {variant === 'election' && <Tally spec={spec} t={t} />}
        {variant === 'cricket' && <ScoreChip spec={spec} />}
        {variant === 'live' && <AiRecap spec={spec} t={t} />}
        <div data-m="timeline" style={col(0)}>
          {entries.map((r, i) => (
            <BlogEntry key={i} r={r} t={t} last={i === entries.length - 1} cricket={variant === 'cricket'} />
          ))}
        </div>
        <div data-m="load-more" style={row(5, { justifyContent: 'center', paddingTop: 2 })}>
          <IB name="History" box={14} size={12} color={t.sub} stroke={2} />
          <T size={12} w={600} color={platform === 'android' ? M.primary : t.accent}>{str(spec, 'more', 'Show earlier updates')}</T>
        </div>
      </div>
    </div>
  );
}

/* ================================================================================ 5 · Script-aware language picker */

/** Script-capable stacks: never render Indic labels through a Latin-only font's fallback.
 *  Indic scripts also get +15–25% line-height vs Latin (shirorekha hang, deep descenders). */
const SCRIPT_FONT: Record<string, string> = {
  deva: DEVA,
  beng: "'Noto Sans Bengali','Bangla Sangam MN','Kohinoor Bangla',sans-serif",
  gujr: "'Noto Sans Gujarati','Gujarati Sangam MN','Kohinoor Gujarati',sans-serif",
  knda: "'Noto Sans Kannada','Kannada Sangam MN',sans-serif",
  taml: "'Noto Sans Tamil','Tamil Sangam MN','InaiMathi',sans-serif",
  mlym: "'Noto Sans Malayalam','Malayalam Sangam MN',sans-serif",
  telu: "'Noto Sans Telugu','Telugu Sangam MN',sans-serif",
  guru: "'Noto Sans Gurmukhi','Gurmukhi Sangam MN','Gurmukhi MN',sans-serif",
  orya: "'Noto Sans Oriya','Oriya Sangam MN',sans-serif",
};
const scriptFont = (s: string) => SCRIPT_FONT[s] ?? 'inherit';
/** Native label in its own span with a script-capable stack and Indic line-height. */
function Native({ text, script, size, w = 600, color }: { text: string; script: string; size: number; w?: number; color: string }) {
  return (
    <span data-m="native-label" style={{ ...NW, fontSize: size, fontWeight: w, color, fontFamily: scriptFont(script), lineHeight: script === 'latin' ? 1.3 : 1.6 }}>
      {text}
    </span>
  );
}

function LangGrid({ spec, p }: { spec: ComponentSpec; p: Platform }) {
  const langs = recs(spec, 'langs');
  const selected = str(spec, 'selected', 'English');
  const w = num(spec, 'width', p === 'web' ? 460 : 375);
  const ios = p === 'ios';
  const android = p === 'android';
  const accent = ios ? '#007aff' : android ? M.primary : str(spec, 'accent', NEWS_RED);
  const ink = android ? M.onSurface : ios ? '#000000' : '#101828';
  const sub = android ? M.onVar : ios ? IOS_SUB : '#667085';
  return (
    <div data-m="lang-grid" style={{ ...col(0), width: w, background: android ? M.surface : ios ? '#f2f2f7' : '#ffffff', padding: p === 'web' ? '22px 22px 18px' : '20px 16px 16px', ...(p === 'web' ? { borderRadius: 16, border: '1px solid #eaecf0', boxShadow: '0 4px 16px rgba(16,24,40,0.06)' } : {}) }}>
      <div data-m="header" style={col(4)}>
        <T size={ios ? 24 : 22} w={700} color={ink} style={{ letterSpacing: '-0.02em' }}>Choose your language</T>
        <span data-m="header-hi" style={{ ...NW, fontSize: 14, fontWeight: 500, color: sub, fontFamily: DEVA, lineHeight: 1.6 }}>अपनी भाषा चुनें</span>
      </div>
      <div style={{ height: 16 }} />
      <div data-m="grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
        {langs.map((r, i) => {
          const on = at(r, 1) === selected || at(r, 0) === selected;
          const radius = android ? (on ? 24 : 12) : ios ? 12 : 10;
          return (
            <div
              key={i}
              data-m="lang-tile"
              style={{
                ...col(2, { alignItems: 'center', justifyContent: 'center' }),
                minHeight: 62,
                padding: '8px 4px',
                borderRadius: radius,
                background: on ? (android ? M.sec : alpha(accent, ios ? 0.1 : 0.06)) : android ? M.scl : ios ? '#ffffff' : '#ffffff',
                border: on ? `1.5px solid ${android ? 'transparent' : accent}` : `1px solid ${android ? 'transparent' : ios ? 'rgba(60,60,67,0.12)' : '#eaecf0'}`,
                position: 'relative',
              }}
            >
              {on && (
                <div data-m="check" style={{ position: 'absolute', top: 6, right: 6, width: 16, height: 16, borderRadius: 16, background: android ? M.primary : accent, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="Check" size={10} strokeWidth={3} color="#ffffff" />
                </div>
              )}
              <Native text={at(r, 0)} script={at(r, 2, 'latin')} size={16} color={on ? (android ? '#1d192b' : ink) : ink} />
              <T size={10.5} w={500} color={sub}>{at(r, 1)}</T>
            </div>
          );
        })}
      </div>
      <div style={{ height: 16 }} />
      <div data-m="reassure" style={row(5, { justifyContent: 'center' })}>
        <IB name="Info" box={13} size={11} color={sub} stroke={2.2} />
        <T size={11.5} w={400} color={sub}>You can change this anytime in Settings</T>
      </div>
      <div style={{ height: 10 }} />
      <div data-m="actions" style={col(8)}>
        <div
          data-m="continue"
          style={
            ios
              ? { ...row(0, { justifyContent: 'center' }), height: 50, borderRadius: 25, background: alpha('#007aff', 0.88), backdropFilter: 'blur(20px) saturate(180%)', WebkitBackdropFilter: 'blur(20px) saturate(180%)', boxShadow: '0 8px 24px rgba(0,122,255,0.35), inset 0 1px 0 rgba(255,255,255,0.4)' }
              : { ...row(0, { justifyContent: 'center' }), height: android ? 48 : 44, borderRadius: android ? 24 : 8, background: android ? M.primary : accent }
          }
        >
          <T size={android ? 14 : 15} w={600} color="#ffffff">Continue</T>
        </div>
        <div style={row(0, { justifyContent: 'center', height: 28 })}>
          <T size={13} w={500} color={android ? M.primary : ios ? '#007aff' : sub}>Skip for now</T>
        </div>
      </div>
    </div>
  );
}

function LangSwitcherWeb({ spec }: { spec: ComponentSpec }) {
  const langs = recs(spec, 'langs');
  const selected = str(spec, 'selected', 'हिंदी');
  const w = num(spec, 'width', 340);
  return (
    <div data-m="lang-popover" style={{ ...col(0), width: w, background: '#ffffff', borderRadius: 12, border: '1px solid #eaecf0', boxShadow: '0 12px 32px rgba(16,24,40,0.14)', overflow: 'hidden' }}>
      <div data-m="header" style={row(8, { padding: '12px 14px', borderBottom: '1px solid #f2f4f7' })}>
        <IB name="Languages" box={18} size={16} color="#475467" stroke={2} />
        <T size={13.5} w={600} color="#101828">Edition language</T>
        <div style={{ flex: '1 1 auto' }} />
        <IB name="X" box={18} size={14} color="#98a2b3" stroke={2.2} />
      </div>
      <div data-m="list" style={col(0, { padding: '6px 6px' })}>
        {langs.map((r, i) => {
          const on = at(r, 0) === selected || at(r, 1) === selected;
          return (
            <div key={i} data-m="lang-row" style={row(10, { minHeight: 40, padding: '5px 10px', borderRadius: 8, background: on ? alpha('#3b5bdb', 0.07) : '#ffffff' })}>
              <Native text={at(r, 0)} script={at(r, 2, 'latin')} size={14} color={on ? '#24357f' : '#101828'} />
              <T size={11.5} w={400} color="#98a2b3">{at(r, 1)}</T>
              <div style={{ flex: '1 1 auto' }} />
              {at(r, 3) && <T size={10.5} w={500} color="#98a2b3">{at(r, 3)}</T>}
              {on && <IB name="Check" box={16} size={14} color="#3b5bdb" stroke={2.6} />}
            </div>
          );
        })}
      </div>
      <div data-m="footer" style={row(5, { padding: '9px 14px', borderTop: '1px solid #f2f4f7', background: '#fcfcfd' })}>
        <IB name="Globe" box={13} size={11} color="#98a2b3" stroke={2} />
        <T size={11} w={400} color="#98a2b3">Changes the edition, not just the UI — stories reload</T>
      </div>
    </div>
  );
}

function LangSwitcherIos({ spec }: { spec: ComponentSpec }) {
  const langs = recs(spec, 'langs');
  const selected = str(spec, 'selected', 'हिंदी');
  const w = num(spec, 'width', 375);
  return (
    <div data-m="ios-switcher" style={{ ...col(0), width: w, background: '#f2f2f7', padding: '14px 16px 16px' }}>
      <T size={13} w={400} color={IOS_SUB} style={{ padding: '0 16px 6px', textTransform: 'uppercase', letterSpacing: '0.03em', fontSize: 13 }}>App language</T>
      <div data-m="group" style={{ ...col(0), background: '#ffffff', borderRadius: 10, overflow: 'hidden' }}>
        {langs.map((r, i) => {
          const on = at(r, 0) === selected || at(r, 1) === selected;
          return (
            <div key={i} data-m="lang-row" style={row(10, { minHeight: 44, padding: '6px 16px', borderBottom: i < langs.length - 1 ? `0.5px solid ${IOS_SEP}` : 'none' })}>
              <div style={col(0, { flex: '1 1 auto', minWidth: 0 })}>
                <Native text={at(r, 0)} script={at(r, 2, 'latin')} size={16} w={on ? 600 : 400} color="#000000" />
              </div>
              <T size={13} w={400} color={IOS_SUB}>{at(r, 1)}</T>
              {on && <IB name="Check" box={20} size={17} color="#007aff" stroke={2.4} />}
            </div>
          );
        })}
      </div>
      <T size={12} w={400} color={IOS_SUB} style={{ padding: '8px 16px 0', whiteSpace: 'normal', lineHeight: 1.45 }}>Breaking alerts arrive in this language too.</T>
    </div>
  );
}

function LangSwitcherM3({ spec }: { spec: ComponentSpec }) {
  const langs = recs(spec, 'langs');
  const selected = str(spec, 'selected', 'ಕನ್ನಡ');
  const w = num(spec, 'width', 340);
  return (
    <div data-m="m3-dialog" style={{ ...col(0), width: w, background: '#ece6f0', borderRadius: 28, padding: '22px 0 14px', boxShadow: '0 16px 40px rgba(29,27,32,0.3)' }}>
      <div style={col(4, { padding: '0 24px' })}>
        <T size={22} w={500} color={M.onSurface}>Edition language</T>
        <T size={13} w={400} color={M.onVar} style={{ whiteSpace: 'normal', lineHeight: 1.45 }}>Stories, alerts and live TV switch to this edition.</T>
      </div>
      <div style={{ height: 12 }} />
      <div data-m="list" style={col(0, { padding: '0 8px' })}>
        {langs.map((r, i) => {
          const on = at(r, 0) === selected || at(r, 1) === selected;
          return (
            <div key={i} data-m="lang-row" style={row(14, { minHeight: 48, padding: '4px 16px', borderRadius: 24, background: on ? M.sec : 'transparent' })}>
              <div data-m="radio" style={{ ...row(0, { justifyContent: 'center' }), width: 20, height: 20, borderRadius: 20, flexShrink: 0, border: `2px solid ${on ? M.primary : M.outline}` }}>
                {on && <div style={{ width: 10, height: 10, borderRadius: 10, background: M.primary }} />}
              </div>
              <Native text={at(r, 0)} script={at(r, 2, 'latin')} size={15} w={on ? 600 : 500} color={M.onSurface} />
              <div style={{ flex: '1 1 auto' }} />
              <T size={12} w={400} color={M.onVar}>{at(r, 1)}</T>
            </div>
          );
        })}
      </div>
      <div style={{ height: 10 }} />
      <div data-m="actions" style={row(8, { padding: '0 24px', justifyContent: 'flex-end' })}>
        <div style={row(0, { height: 40, padding: '0 12px' })}>
          <T size={14} w={600} color={M.primary}>Cancel</T>
        </div>
        <div style={row(0, { height: 40, padding: '0 12px' })}>
          <T size={14} w={600} color={M.primary}>Apply</T>
        </div>
      </div>
    </div>
  );
}

function LangTranslate({ spec, p }: { spec: ComponentSpec; p: Platform }) {
  const chips = recs(spec, 'chips');
  const w = num(spec, 'width', p === 'web' ? 460 : 360);
  const android = p === 'android';
  const ios = p === 'ios';
  const ink = android ? M.onSurface : ios ? '#000000' : '#101828';
  const sub = android ? M.onVar : ios ? IOS_SUB : '#667085';
  const accent = android ? M.primary : ios ? '#007aff' : str(spec, 'accent', '#3b5bdb');
  return (
    <div data-m="translate" style={{ ...col(0), width: w, background: android ? M.surface : '#ffffff', ...(p === 'web' ? { borderRadius: 12, border: '1px solid #eaecf0', boxShadow: '0 1px 3px rgba(16,24,40,0.07)' } : android ? { borderRadius: 16, border: `1px solid ${M.outlineVar}` } : { borderRadius: 14 }), overflow: 'hidden', ...(ios ? { boxShadow: '0 2px 10px rgba(0,0,0,0.06)' } : {}) }}>
      <div data-m="article-head" style={col(6, { padding: p === 'web' ? '16px 18px 12px' : '14px 16px 10px' })}>
        <T size={10.5} w={700} color={NEWS_RED} style={{ letterSpacing: '0.1em' }}>{str(spec, 'kicker', 'EXCLUSIVE')}</T>
        <T size={p === 'web' ? 17 : 16} w={700} color={ink} style={{ whiteSpace: 'normal', lineHeight: 1.35, letterSpacing: '-0.015em' }}>{str(spec, 'headline')}</T>
        <T size={11.5} w={400} color={sub} tnum>{str(spec, 'byline', 'Desk report · 29 Oct 2026, 14:36 IST')}</T>
      </div>
      <div data-m="translate-bar" style={{ ...col(8), padding: p === 'web' ? '12px 18px 14px' : '10px 16px 12px', background: android ? M.scl : alpha(accent, 0.04), borderTop: `1px solid ${android ? M.sch : alpha(accent, 0.12)}` }}>
        <div style={row(6)}>
          <IB name="Languages" box={16} size={14} color={accent} stroke={2} />
          <T size={12.5} w={600} color={ink}>Read this story in</T>
          <div style={{ flex: '1 1 auto' }} />
          <div style={row(3)}>
            <IB name="Sparkles" box={13} size={11} color="#7a5af8" stroke={2} />
            <T size={10.5} w={600} color="#6241e0">AI translation</T>
          </div>
        </div>
        <div data-m="chips" style={row(6, { overflow: 'hidden' })}>
          {chips.map((r, i) => {
            const on = at(r, 3) === 'on';
            return (
              <div key={i} data-m="lang-chip" style={row(5, { height: 32, padding: '0 13px', borderRadius: android ? (on ? 16 : 8) : 16, flexShrink: 0, background: on ? (android ? M.sec : accent) : android ? '#ffffff' : '#ffffff', border: on ? (android ? 'none' : `1px solid ${accent}`) : `1px solid ${android ? M.outlineVar : '#e4e7ec'}` })}>
                {on && <IB name="Check" box={13} size={11} color={android ? '#1d192b' : '#ffffff'} stroke={2.8} />}
                <Native text={at(r, 0)} script={at(r, 2, 'latin')} size={13} w={600} color={on ? (android ? '#1d192b' : '#ffffff') : ink} />
              </div>
            );
          })}
          <div data-m="more-chip" style={row(4, { height: 32, padding: '0 11px', borderRadius: 16, flexShrink: 0, border: `1px dashed ${android ? M.outline : '#d0d5dd'}` })}>
            <T size={12} w={500} color={sub}>+7 more</T>
          </div>
        </div>
        <T size={10.5} w={400} color={sub}>Translated by AI from English · original phrasing may differ</T>
      </div>
    </div>
  );
}

/**
 * Script-aware language picker — onboarding grid with 12 languages in native scripts (per-script
 * font stacks, +15–25% line-height for Indic), compact in-app switcher, and article-level
 * AI-translate bar.
 */
export function LanguagePickerR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'web-grid');
  const body = kind.endsWith('grid') ? (
    <LangGrid spec={spec} p={platform} />
  ) : kind === 'web-switcher' ? (
    <LangSwitcherWeb spec={spec} />
  ) : kind === 'ios-switcher' ? (
    <LangSwitcherIos spec={spec} />
  ) : kind === 'm3-switcher' ? (
    <LangSwitcherM3 spec={spec} />
  ) : (
    <LangTranslate spec={spec} p={platform} />
  );
  return (
    <div data-m-root style={{ display: 'flex', flexDirection: 'column', width: num(spec, 'width', platform === 'web' ? 460 : 375), fontFamily: PLATFORM_FONT[platform] }}>
      {body}
    </div>
  );
}

export const RENDERERS_B12: Record<string, ComponentType<RenderProps>> = {
  'ticker-ribbon': TickerRibbonR,
  'stock-row': StockRowR,
  'breaking-strip': BreakingStripR,
  'live-blog': LiveBlogR,
  'language-picker': LanguagePickerR,
};
