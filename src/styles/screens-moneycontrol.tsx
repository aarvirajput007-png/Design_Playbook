/**
 * Moneycontrol kit screens: one investor's NIFTY trading day — watchlist at noon, a RELIANCE
 * detail check, the portfolio tally, and the Pro paywall he finally hits. Every surface is
 * 1280×800, drawn only from the kit's tokens, flexbox + gap/padding (no margins), inline styles.
 */
import type { CSSProperties, ReactNode } from 'react';
import { Bell, Check, Crown, Plus, Search, Zap } from 'lucide-react';
import type { Kit } from './kits';
import { KButton, KBadge, KCard } from './KitHero';
import { SCREEN_W, SCREEN_H, type KitScreenDef } from './KitScreens';

/* ---------- type helpers ---------- */

const display = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'${k.fonts.display.family}', system-ui, sans-serif`,
  fontWeight: k.fonts.display.weight,
  letterSpacing: `${k.fonts.display.tracking}em`,
  fontSize: size,
  lineHeight: 1.1,
  ...extra,
});
const body = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'${k.fonts.body.family}', system-ui, sans-serif`,
  fontWeight: k.fonts.body.weight,
  fontSize: size,
  lineHeight: 1.45,
  ...extra,
});
const num = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'${k.fonts.mono ?? k.fonts.body.family}', ui-monospace, monospace`,
  fontSize: size,
  fontVariantNumeric: 'tabular-nums',
  lineHeight: 1.2,
  ...extra,
});

const gainOf = (k: Kit) => k.colors.gain ?? k.colors.success;
const lossOf = (k: Kit) => k.colors.loss ?? k.colors.danger;

/** ▲ +1.24% / ▼ −0.62%, coloured by direction. */
function Tri({ k, up, text, size = 13 }: { k: Kit; up: boolean; text: string; size?: number }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 4, color: up ? gainOf(k) : lossOf(k) }}>
      <span style={{ fontSize: size - 3, lineHeight: 1 }}>{up ? '▲' : '▼'}</span>
      <span style={num(k, size, { fontWeight: 600 })}>{text}</span>
    </span>
  );
}

/** Polyline path for a sparkline / chart from raw values. */
function lineD(vals: number[], w: number, h: number, pad = 2, lo?: number, hi?: number): string {
  const min = lo ?? Math.min(...vals);
  const max = hi ?? Math.max(...vals);
  const r = max - min || 1;
  return vals
    .map((v, i) => `${i === 0 ? 'M' : 'L'}${(pad + (i * (w - pad * 2)) / (vals.length - 1)).toFixed(1)} ${(h - pad - ((v - min) / r) * (h - pad * 2)).toFixed(1)}`)
    .join(' ');
}

function Spark({ vals, color }: { vals: number[]; color: string }) {
  return (
    <svg width={64} height={24} viewBox="0 0 64 24" fill="none" style={{ flexShrink: 0, display: 'block' }}>
      <path d={lineD(vals, 64, 24, 2)} stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------- shared chrome: nav + index strip ---------- */

const NAV_GOTO: Record<string, string> = { Markets: 'landing', Watchlist: 'watchlist', Portfolio: 'portfolio', Pro: 'paywall' };

function MCNav({ k, active }: { k: Kit; active: string }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 26, height: 62, padding: '0 32px', background: c.surface, borderBottom: `1px solid ${c.border}`, flexShrink: 0 }}>
      <span style={{ display: 'flex', alignItems: 'baseline', gap: 7 }}>
        <span style={display(k, 23, { color: c.primary, letterSpacing: '-0.03em' })}>moneycontrol</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', borderRadius: 4, background: c.accent, padding: '2px 5px' }}>
          <span style={body(k, 9.5, { color: c.onPrimary, fontWeight: 800, letterSpacing: '0.1em', lineHeight: 1 })}>PRO</span>
        </span>
      </span>
      <span style={{ display: 'flex', gap: 22, alignItems: 'center', height: '100%' }}>
        {k.hero.nav.map((n) => (
          <span key={n} data-goto={NAV_GOTO[n]} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 0, height: '100%', boxSizing: 'border-box', borderBottom: n === active ? `2.5px solid ${c.primary}` : '2.5px solid transparent', paddingTop: 2.5 }}>
            <span style={body(k, 14, { color: n === active ? c.primary : c.muted, fontWeight: n === active ? 700 : 500 })}>{n}</span>
          </span>
        ))}
      </span>
      <span style={{ flex: 1 }} />
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9, height: 36, width: 250, padding: '0 13px', borderRadius: 999, border: `1px solid ${c.border}`, background: c.raised }}>
        <Search size={15} color={c.muted} />
        <span style={body(k, 13, { color: c.muted })}>Search quotes, news, MFs</span>
      </span>
      <span style={{ width: 36, height: 36, borderRadius: 18, border: `1px solid ${c.border}`, background: c.surface, display: 'grid', placeItems: 'center', color: c.ink }}>
        <Bell size={16} />
      </span>
      <span style={{ width: 36, height: 36, borderRadius: 18, background: c.primary, display: 'grid', placeItems: 'center' }}>
        <span style={body(k, 12.5, { color: c.onPrimary, fontWeight: 700, lineHeight: 1 })}>AM</span>
      </span>
    </div>
  );
}

const INDICES: [string, string, string, boolean][] = [
  ['NIFTY 50', '26,142.65', '+0.42%', true],
  ['SENSEX', '85,910.20', '+0.38%', true],
  ['NIFTY BANK', '58,340.15', '−0.21%', false],
  ['GIFT NIFTY', '26,210.50', '+0.11%', true],
];

function IndexStrip({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 26, height: 46, padding: '0 32px', background: c.surface, borderBottom: `1px solid ${c.border}`, overflow: 'hidden', flexShrink: 0 }}>
      {INDICES.map(([n, v, p, up]) => (
        <span key={n} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>
          <span style={body(k, 11.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.04em' })}>{n}</span>
          <span style={num(k, 13, { color: c.ink, fontWeight: 600 })}>{v}</span>
          <Tri k={k} up={up} text={p} size={12} />
        </span>
      ))}
      <span style={{ flex: 1 }} />
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, whiteSpace: 'nowrap' }}>
        <span style={{ width: 7, height: 7, borderRadius: 4, background: gainOf(k) }} />
        <span style={body(k, 11.5, { color: c.muted })}>Market open · 29 Oct 2026, 12:42 IST</span>
      </span>
    </div>
  );
}

/* ---------- shared data: Arjun's day ---------- */

interface Row { s: string; name: string; x: 'NSE' | 'BSE'; ltp: string; chg: string; pct: string; up: boolean; spark: number[] }

const WATCHLIST: Row[] = [
  { s: 'RELIANCE', name: 'Reliance Industries', x: 'NSE', ltp: '2,912.40', chg: '+35.65', pct: '+1.24%', up: true, spark: [2876, 2871, 2880, 2874, 2886, 2893, 2889, 2901, 2898, 2908, 2912] },
  { s: 'INFY', name: 'Infosys', x: 'NSE', ltp: '1,931.55', chg: '+39.70', pct: '+2.10%', up: true, spark: [1892, 1896, 1890, 1902, 1908, 1905, 1914, 1921, 1918, 1927, 1932] },
  { s: 'HDFCBANK', name: 'HDFC Bank', x: 'NSE', ltp: '1,742.85', chg: '+15.20', pct: '+0.88%', up: true, spark: [1728, 1724, 1731, 1727, 1735, 1733, 1739, 1736, 1741, 1740, 1743] },
  { s: 'SBIN', name: 'State Bank of India', x: 'NSE', ltp: '802.45', chg: '+6.10', pct: '+0.77%', up: true, spark: [796, 794, 798, 795, 799, 801, 798, 802, 800, 803, 802] },
  { s: 'LT', name: 'Larsen & Toubro', x: 'NSE', ltp: '3,845.60', chg: '+22.35', pct: '+0.58%', up: true, spark: [3823, 3818, 3828, 3824, 3834, 3830, 3839, 3836, 3843, 3841, 3846] },
  { s: 'ITC', name: 'ITC Ltd', x: 'BSE', ltp: '512.30', chg: '−1.75', pct: '−0.34%', up: false, spark: [514, 515, 513, 514.5, 512.5, 513.5, 511.8, 512.8, 511.5, 512.6, 512.3] },
  { s: 'TCS', name: 'Tata Consultancy Services', x: 'NSE', ltp: '4,186.10', chg: '−26.10', pct: '−0.62%', up: false, spark: [4212, 4218, 4206, 4211, 4196, 4202, 4188, 4194, 4182, 4190, 4186] },
  { s: 'TATAMOTORS', name: 'Tata Motors', x: 'NSE', ltp: '1,104.95', chg: '−12.40', pct: '−1.11%', up: false, spark: [1117, 1120, 1113, 1116, 1109, 1112, 1105, 1108, 1102, 1107, 1105] },
];

/* ======================================================================== */
/* 1 · WATCHLIST                                                            */
/* ======================================================================== */

function WatchlistScreen({ k }: { k: Kit }) {
  const c = k.colors;
  const gain = gainOf(k);
  const loss = lossOf(k);
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <MCNav k={k} active="Watchlist" />
      <IndexStrip k={k} />
      <div style={{ flex: 1, display: 'flex', gap: k.spacing.gap + 8, padding: '20px 32px 24px', minHeight: 0 }}>
        {/* watchlist table */}
        <KCard k={k} pad={0} style={{ flex: 2.1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px', borderBottom: `1px solid ${c.border}` }}>
            <span style={display(k, 20, { color: c.ink })}>My Watchlist</span>
            <KBadge k={k} tone="neutral">8 stocks</KBadge>
            <span style={{ flex: 1 }} />
            <span style={{ display: 'flex', gap: 6 }}>
              {['All', 'Gainers', 'Losers', 'F&O'].map((t, i) => (
                <span key={t} style={{ display: 'inline-flex', alignItems: 'center', height: 28, padding: '0 12px', borderRadius: 999, background: i === 0 ? c.primary : c.raised, border: `1px solid ${i === 0 ? c.primary : c.border}` }}>
                  <span style={body(k, 12.5, { color: i === 0 ? c.onPrimary : c.muted, fontWeight: 600, lineHeight: 1 })}>{t}</span>
                </span>
              ))}
            </span>
            <KButton k={k} size="sm" icon={<Plus size={15} />}>Add stock</KButton>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 20px', borderBottom: `1px solid ${c.border}`, background: c.raised }}>
            <span style={{ flex: 1, ...body(k, 11, { color: c.muted, fontWeight: 700, letterSpacing: '0.07em' }) }}>COMPANY</span>
            <span style={{ width: 64, ...body(k, 11, { color: c.muted, fontWeight: 700, letterSpacing: '0.07em' }) }}>TREND</span>
            <span style={{ width: 96, textAlign: 'right', ...body(k, 11, { color: c.muted, fontWeight: 700, letterSpacing: '0.07em' }) }}>LTP (₹)</span>
            <span style={{ width: 80, textAlign: 'right', ...body(k, 11, { color: c.muted, fontWeight: 700, letterSpacing: '0.07em' }) }}>CHG</span>
            <span style={{ width: 92, textAlign: 'right', ...body(k, 11, { color: c.muted, fontWeight: 700, letterSpacing: '0.07em' }) }}>CHG %</span>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            {WATCHLIST.map((r, i) => (
              <div key={r.s} data-goto="stock" style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 12, padding: '0 20px', borderTop: i ? `1px solid ${c.border}` : undefined, minHeight: 0 }}>
                <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                  <span style={body(k, 14.5, { color: c.ink, fontWeight: 700, lineHeight: 1.15 })}>{r.s}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', borderRadius: 3, border: `1px solid ${c.border}`, padding: '1px 4px' }}>
                      <span style={body(k, 9.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.06em', lineHeight: 1.2 })}>{r.x}</span>
                    </span>
                    <span style={body(k, 11.5, { color: c.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>{r.name}</span>
                  </span>
                </span>
                <Spark vals={r.spark} color={r.up ? gain : loss} />
                <span style={{ width: 96, textAlign: 'right', ...num(k, 14.5, { color: c.ink, fontWeight: 600 }) }}>{r.ltp}</span>
                <span style={{ width: 80, textAlign: 'right', ...num(k, 13, { color: r.up ? gain : loss, fontWeight: 600 }) }}>{r.chg}</span>
                <span style={{ width: 92, display: 'flex', justifyContent: 'flex-end' }}>
                  <Tri k={k} up={r.up} text={r.pct} />
                </span>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 20px', borderTop: `1px solid ${c.border}`, background: c.raised }}>
            <span style={body(k, 11.5, { color: c.muted })}>Prices delayed by up to 3 seconds · Updated 12:42:08 IST</span>
            <span style={{ flex: 1 }} />
            <span style={body(k, 11.5, { color: c.primary, fontWeight: 600 })}>Create new watchlist</span>
          </div>
        </KCard>
        {/* right rail */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: k.spacing.gap, minWidth: 0 }}>
          <KCard k={k} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span style={body(k, 11.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.07em' })}>TODAY IN YOUR LIST</span>
            <span style={{ display: 'flex', gap: 10 }}>
              <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, borderRadius: k.radius.sm, background: c.raised, padding: '10px 12px' }}>
                <span style={num(k, 19, { color: gain, fontWeight: 700 })}>5</span>
                <span style={body(k, 11.5, { color: c.muted })}>Advancing</span>
              </span>
              <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, borderRadius: k.radius.sm, background: c.raised, padding: '10px 12px' }}>
                <span style={num(k, 19, { color: loss, fontWeight: 700 })}>3</span>
                <span style={body(k, 11.5, { color: c.muted })}>Declining</span>
              </span>
            </span>
            <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={body(k, 13, { color: c.muted })}>Top gainer</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <span style={body(k, 13, { color: c.ink, fontWeight: 700 })}>INFY</span>
                <Tri k={k} up text="+2.10%" size={12.5} />
              </span>
            </span>
            <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={body(k, 13, { color: c.muted })}>Top loser</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <span style={body(k, 13, { color: c.ink, fontWeight: 700 })}>TATAMOTORS</span>
                <Tri k={k} up={false} text="−1.11%" size={12.5} />
              </span>
            </span>
          </KCard>
          <KCard k={k} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, minHeight: 0 }}>
            <span style={body(k, 11.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.07em' })}>ADD TO WATCHLIST</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9, height: 38, padding: '0 13px', borderRadius: k.radius.sm, border: `1px solid ${c.border}`, background: c.raised }}>
              <Search size={15} color={c.muted} />
              <span style={body(k, 13, { color: c.muted })}>Search NSE / BSE scrips</span>
            </span>
            <span style={body(k, 11.5, { color: c.muted })}>Suggested from today's movers</span>
            {([
              ['WIPRO', 'NSE', '298.45', '+0.41%', true],
              ['BAJFINANCE', 'NSE', '7,642.10', '−0.28%', false],
              ['ADANIENT', 'NSE', '2,486.95', '+1.02%', true],
              ['DMART', 'NSE', '4,118.60', '+0.66%', true],
              ['MARUTI', 'NSE', '13,482.55', '−0.19%', false],
            ] as [string, string, string, string, boolean][]).map(([s, x, v, p, up]) => (
              <span key={s} style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <span style={{ display: 'flex', flexDirection: 'column', gap: 1, flex: 1, minWidth: 0 }}>
                  <span style={body(k, 13, { color: c.ink, fontWeight: 700, lineHeight: 1.2 })}>{s}</span>
                  <span style={body(k, 10.5, { color: c.muted, lineHeight: 1.2 })}>{x}</span>
                </span>
                <span style={num(k, 13, { color: c.ink, fontWeight: 600 })}>{v}</span>
                <span style={{ width: 70, display: 'flex', justifyContent: 'flex-end' }}>
                  <Tri k={k} up={up} text={p} size={12} />
                </span>
                <span style={{ width: 28, height: 28, borderRadius: 14, border: `1px solid ${c.border}`, display: 'grid', placeItems: 'center', color: c.primary, flexShrink: 0 }}>
                  <Plus size={14} />
                </span>
              </span>
            ))}
          </KCard>
          <KCard k={k} pad={14} style={{ display: 'flex', alignItems: 'center', gap: 12, background: c.glow, border: `1px solid ${c.border}` }}>
            <span style={{ width: 36, height: 36, borderRadius: 10, background: c.surface, display: 'grid', placeItems: 'center', color: c.accent, flexShrink: 0 }}>
              <Crown size={17} />
            </span>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
              <span style={body(k, 13, { color: c.ink, fontWeight: 700, lineHeight: 1.25 })}>Pro screeners on this list</span>
              <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.3 })}>RSI, breakouts and F&O cues · ₹99/mo</span>
            </span>
          </KCard>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 2 · STOCK DETAIL — RELIANCE                                              */
/* ======================================================================== */

const RIL_1D = [2884, 2881, 2876.5, 2871, 2869.1, 2873.4, 2878.2, 2875.1, 2882, 2887.3, 2884.6, 2890.2, 2896, 2893.4, 2899.1, 2905, 2902.3, 2908.4, 2913.2, 2918.75, 2915.3, 2910.1, 2906.4, 2909.8, 2912.4];
const RIL_LO = 2866;
const RIL_HI = 2922;

function StatCell({ k, label, value, sub }: { k: Kit; label: string; value: string; sub?: ReactNode }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <span style={body(k, 11, { color: c.muted, fontWeight: 600, letterSpacing: '0.03em' })}>{label}</span>
      <span style={num(k, 14.5, { color: c.ink, fontWeight: 600 })}>{value}</span>
      {sub}
    </div>
  );
}

function RangeBar({ k, lo, hi, pos }: { k: Kit; lo: string; hi: string; pos: number }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5, width: '100%' }}>
      <div style={{ position: 'relative', height: 5, borderRadius: 3, background: c.raised, border: `1px solid ${c.border}` }}>
        <span style={{ position: 'absolute', left: `${pos}%`, top: -4, width: 11, height: 11, borderRadius: 6, background: c.primary, border: `2px solid ${c.surface}`, transform: 'translateX(-50%)', boxSizing: 'border-box' }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span style={num(k, 11.5, { color: c.muted })}>{lo}</span>
        <span style={num(k, 11.5, { color: c.muted })}>{hi}</span>
      </div>
    </div>
  );
}

function StockScreen({ k }: { k: Kit }) {
  const c = k.colors;
  const gain = gainOf(k);
  const w = 760;
  const h = 300;
  const y = (v: number) => h - 6 - ((v - RIL_LO) / (RIL_HI - RIL_LO)) * (h - 12);
  const d = lineD(RIL_1D, w, h, 6, RIL_LO, RIL_HI);
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <MCNav k={k} active="Markets" />
      <IndexStrip k={k} />
      {/* header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '16px 32px 0' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
            <span style={display(k, 25, { color: c.ink })}>RELIANCE</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', borderRadius: 4, border: `1px solid ${c.border}`, background: c.surface, padding: '2px 7px' }}>
              <span style={body(k, 10.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.06em' })}>NSE</span>
            </span>
            <KBadge k={k} tone="neutral">NIFTY 50 constituent</KBadge>
          </span>
          <span style={body(k, 12.5, { color: c.muted })}>Reliance Industries Ltd · Refineries & Oil · ISIN INE002A01018</span>
        </div>
        <span style={{ flex: 1 }} />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3 }}>
          <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 10 }}>
            <span style={num(k, 30, { color: c.ink, fontWeight: 700 })}>₹2,912.40</span>
            <Tri k={k} up text="+35.65 (+1.24%)" size={15} />
          </span>
          <span style={body(k, 11.5, { color: c.muted })}>As on 29 Oct 2026, 12:42 IST · Prev close ₹2,876.75</span>
        </div>
        <span style={{ display: 'flex', gap: 8 }}>
          <KButton k={k} kind="secondary" size="sm" icon={<Plus size={14} />}>Watchlist</KButton>
          <KButton k={k} size="sm" style={{ background: gain }}>Buy</KButton>
          <KButton k={k} kind="secondary" size="sm" style={{ color: lossOf(k), borderColor: lossOf(k) }}>Sell</KButton>
        </span>
      </div>
      {/* tabs */}
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 26, padding: '10px 32px 0', borderBottom: `1px solid ${c.border}` }}>
        {['Overview', 'Forum', 'Technicals', 'F&O'].map((t) => (
          <span key={t} style={{ display: 'flex', flexDirection: 'column', gap: 0, paddingBottom: 0 }}>
            <span style={{ padding: '6px 2px 9px', borderBottom: t === 'Overview' ? `2.5px solid ${c.primary}` : '2.5px solid transparent', ...body(k, 14, { color: t === 'Overview' ? c.primary : c.muted, fontWeight: t === 'Overview' ? 700 : 500, lineHeight: 1 }) }}>{t}</span>
          </span>
        ))}
        <span style={{ flex: 1 }} />
        <span style={{ paddingBottom: 9, ...body(k, 12, { color: c.muted }) }}>Earnings on 7 Nov · Q2 FY27</span>
      </div>
      {/* content */}
      <div style={{ flex: 1, display: 'flex', gap: k.spacing.gap + 4, padding: '16px 32px 22px', minHeight: 0 }}>
        {/* chart card */}
        <KCard k={k} pad={16} style={{ flex: 1.65, display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {['1D', '5D', '1M', '6M', '1Y', '5Y', 'MAX'].map((t, i) => (
              <span key={t} style={{ display: 'inline-flex', alignItems: 'center', height: 26, padding: '0 11px', borderRadius: 999, background: i === 0 ? c.primary : 'transparent', border: `1px solid ${i === 0 ? c.primary : c.border}` }}>
                <span style={num(k, 11.5, { color: i === 0 ? c.onPrimary : c.muted, fontWeight: 700 })}>{t}</span>
              </span>
            ))}
            <span style={{ flex: 1 }} />
            <span style={body(k, 11.5, { color: c.muted })}>NSE · intraday · auto-refresh</span>
          </div>
          <div style={{ flex: 1, position: 'relative', minHeight: 0 }}>
            <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
              <defs>
                <linearGradient id="mcFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={gain} stopOpacity="0.22" />
                  <stop offset="100%" stopColor={gain} stopOpacity="0" />
                </linearGradient>
              </defs>
              {[2880, 2900, 2920].map((v) => (
                <line key={v} x1="0" x2={w} y1={y(v)} y2={y(v)} stroke={c.border} strokeWidth="1" />
              ))}
              <line x1="0" x2={w} y1={y(2876.75)} y2={y(2876.75)} stroke={c.muted} strokeWidth="1" strokeDasharray="5 4" />
              <path d={`${d} L${w - 6} ${h} L6 ${h} Z`} fill="url(#mcFill)" stroke="none" />
              <path d={d} fill="none" stroke={gain} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx={w - 6} cy={y(2912.4)} r="4" fill={gain} stroke={c.surface} strokeWidth="1.5" />
            </svg>
            <span style={{ position: 'absolute', right: 8, top: y(2876.75) / h * 100 + '%', transform: 'translateY(-110%)', ...num(k, 10.5, { color: c.muted }) }}>Prev close 2,876.75</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            {['9:15', '10:00', '11:00', '12:00', '12:42'].map((t) => (
              <span key={t} style={num(k, 11, { color: c.muted })}>{t}</span>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 18, borderTop: `1px solid ${c.border}`, paddingTop: 10 }}>
            {([
              ['Open', '2,884.00'],
              ['High', '2,918.75'],
              ['Low', '2,869.10'],
              ['VWAP', '2,898.36'],
              ['Volume', '48.2L'],
            ] as [string, string][]).map(([l, v]) => (
              <span key={l} style={{ display: 'inline-flex', alignItems: 'baseline', gap: 6 }}>
                <span style={body(k, 11.5, { color: c.muted, fontWeight: 600 })}>{l}</span>
                <span style={num(k, 12.5, { color: c.ink, fontWeight: 600 })}>{v}</span>
              </span>
            ))}
          </div>
        </KCard>
        {/* right rail */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: k.spacing.gap, minWidth: 0 }}>
          <KCard k={k} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span style={body(k, 11.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.07em' })}>DAY & VALUATION</span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <StatCell k={k} label="Open" value="2,884.00" />
              <StatCell k={k} label="Prev close" value="2,876.75" />
              <StatCell k={k} label="Volume" value="48.2L" />
              <StatCell k={k} label="Mkt cap" value="₹19.71L cr" />
              <StatCell k={k} label="P/E (TTM)" value="27.4" />
              <StatCell k={k} label="Div yield" value="0.34%" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, borderTop: `1px solid ${c.border}`, paddingTop: 10 }}>
              <span style={body(k, 11, { color: c.muted, fontWeight: 600 })}>Day range</span>
              <RangeBar k={k} lo="2,869.10" hi="2,918.75" pos={87} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={body(k, 11, { color: c.muted, fontWeight: 600 })}>52-week range</span>
              <RangeBar k={k} lo="2,221.05" hi="3,024.90" pos={86} />
            </div>
          </KCard>
          <KCard k={k} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 9, background: c.glow, minHeight: 0 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 30, height: 30, borderRadius: 8, background: c.surface, display: 'grid', placeItems: 'center', color: c.accent }}>
                <Crown size={15} />
              </span>
              <span style={body(k, 13.5, { color: c.ink, fontWeight: 800, letterSpacing: '0.02em' })}>MONEYCONTROL PRO</span>
            </span>
            <span style={display(k, 17.5, { color: c.ink, lineHeight: 1.25 })}>RIL earnings decoded: what the street missed in retail and Jio ARPU</span>
            <span style={body(k, 12.5, { color: c.muted, lineHeight: 1.45 })}>14-page deep dive with segment models, capex math and a 12-month price scenario grid.</span>
            <span style={{ flex: 1 }} />
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span data-goto="paywall" style={{ display: 'inline-flex' }}>
                <KButton k={k} size="sm" icon={<Zap size={14} />}>Go Pro · ₹99/mo</KButton>
              </span>
              <span style={body(k, 11.5, { color: c.muted })}>Already Pro? Sign in</span>
            </span>
          </KCard>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 3 · PORTFOLIO                                                            */
/* ======================================================================== */

interface Holding { s: string; name: string; qty: string; avg: string; ltp: string; inv: string; cur: string; pnl: string; pnlPct: string; up: boolean; day: string; dayUp: boolean }

const HOLDINGS: Holding[] = [
  { s: 'RELIANCE', name: 'Reliance Industries', qty: '120', avg: '2,486.20', ltp: '2,912.40', inv: '₹2,98,344', cur: '₹3,49,488', pnl: '+₹51,144', pnlPct: '+17.14%', up: true, day: '+1.24%', dayUp: true },
  { s: 'HDFCBANK', name: 'HDFC Bank', qty: '220', avg: '1,528.40', ltp: '1,742.85', inv: '₹3,36,248', cur: '₹3,83,427', pnl: '+₹47,179', pnlPct: '+14.03%', up: true, day: '+0.88%', dayUp: true },
  { s: 'INFY', name: 'Infosys', qty: '160', avg: '1,604.30', ltp: '1,931.55', inv: '₹2,56,688', cur: '₹3,09,048', pnl: '+₹52,360', pnlPct: '+20.40%', up: true, day: '+2.10%', dayUp: true },
  { s: 'ITC', name: 'ITC Ltd', qty: '600', avg: '448.75', ltp: '512.30', inv: '₹2,69,250', cur: '₹3,07,380', pnl: '+₹38,130', pnlPct: '+14.16%', up: true, day: '−0.34%', dayUp: false },
  { s: 'SBIN', name: 'State Bank of India', qty: '320', avg: '744.10', ltp: '802.45', inv: '₹2,38,112', cur: '₹2,56,784', pnl: '+₹18,672', pnlPct: '+7.84%', up: true, day: '+0.77%', dayUp: true },
  { s: 'TCS', name: 'Tata Consultancy Services', qty: '60', avg: '3,912.75', ltp: '4,186.10', inv: '₹2,34,765', cur: '₹2,51,166', pnl: '+₹16,401', pnlPct: '+6.99%', up: true, day: '−0.62%', dayUp: false },
  { s: 'TATAMOTORS', name: 'Tata Motors', qty: '180', avg: '1,186.50', ltp: '1,104.95', inv: '₹2,13,570', cur: '₹1,98,891', pnl: '−₹14,679', pnlPct: '−6.87%', up: false, day: '−1.11%', dayUp: false },
];

const PCOLS: [string, number][] = [['QTY', 56], ['AVG COST (₹)', 96], ['LTP (₹)', 86], ['INVESTED', 96], ['CURRENT', 96], ['OVERALL P&L', 128], ["DAY'S CHG", 82]];

function PortfolioScreen({ k }: { k: Kit }) {
  const c = k.colors;
  const gain = gainOf(k);
  const loss = lossOf(k);
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <MCNav k={k} active="Portfolio" />
      <IndexStrip k={k} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: k.spacing.gap, padding: '18px 32px 22px', minHeight: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={display(k, 23, { color: c.ink })}>My Portfolio</span>
          <span style={body(k, 12.5, { color: c.muted })}>Equity · 7 holdings · Updated 29 Oct, 12:42 IST</span>
          <span style={{ flex: 1 }} />
          <KButton k={k} kind="secondary" size="sm">Import from broker</KButton>
          <KButton k={k} size="sm" icon={<Plus size={15} />}>Add transaction</KButton>
        </div>
        {/* summary cards */}
        <div style={{ display: 'flex', gap: k.spacing.gap }}>
          <KCard k={k} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={body(k, 11.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.06em' })}>CURRENT VALUE</span>
            <span style={num(k, 23, { color: c.ink, fontWeight: 700 })}>₹20,56,184</span>
            <span style={body(k, 11.5, { color: c.muted })}>across NSE & BSE</span>
          </KCard>
          <KCard k={k} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={body(k, 11.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.06em' })}>INVESTED</span>
            <span style={num(k, 23, { color: c.ink, fontWeight: 700 })}>₹18,46,977</span>
            <span style={body(k, 11.5, { color: c.muted })}>avg holding 2.1 yrs</span>
          </KCard>
          <KCard k={k} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={body(k, 11.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.06em' })}>OVERALL RETURNS</span>
            <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 8 }}>
              <span style={num(k, 23, { color: gain, fontWeight: 700 })}>+₹2,09,207</span>
            </span>
            <Tri k={k} up text="+11.33%" size={12.5} />
          </KCard>
          <KCard k={k} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={body(k, 11.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.06em' })}>TODAY'S P&L</span>
            <span style={num(k, 23, { color: gain, fontWeight: 700 })}>+₹11,078</span>
            <Tri k={k} up text="+0.54%" size={12.5} />
          </KCard>
        </div>
        {/* holdings table */}
        <KCard k={k} pad={0} style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '7px 18px', borderBottom: `1px solid ${c.border}`, background: c.raised }}>
            <span style={{ flex: 1, ...body(k, 10.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.07em' }) }}>STOCK</span>
            {PCOLS.map(([l, wd]) => (
              <span key={l} style={{ width: wd, textAlign: 'right', ...body(k, 10.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.07em' }) }}>{l}</span>
            ))}
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            {HOLDINGS.map((r, i) => (
              <div key={r.s} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 12, padding: '0 18px', borderTop: i ? `1px solid ${c.border}` : undefined, minHeight: 0 }}>
                <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                  <span style={body(k, 13.5, { color: c.ink, fontWeight: 700, lineHeight: 1.2 })}>{r.s}</span>
                  <span style={body(k, 11, { color: c.muted, lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>{r.name}</span>
                </span>
                <span style={{ width: 56, textAlign: 'right', ...num(k, 13, { color: c.ink }) }}>{r.qty}</span>
                <span style={{ width: 96, textAlign: 'right', ...num(k, 13, { color: c.ink }) }}>{r.avg}</span>
                <span style={{ width: 86, textAlign: 'right', ...num(k, 13, { color: c.ink, fontWeight: 600 }) }}>{r.ltp}</span>
                <span style={{ width: 96, textAlign: 'right', ...num(k, 13, { color: c.muted }) }}>{r.inv}</span>
                <span style={{ width: 96, textAlign: 'right', ...num(k, 13, { color: c.ink, fontWeight: 600 }) }}>{r.cur}</span>
                <span style={{ width: 128, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1 }}>
                  <span style={num(k, 13, { color: r.up ? gain : loss, fontWeight: 700 })}>{r.pnl}</span>
                  <span style={num(k, 10.5, { color: r.up ? gain : loss })}>{r.pnlPct}</span>
                </span>
                <span style={{ width: 82, display: 'flex', justifyContent: 'flex-end' }}>
                  <Tri k={k} up={r.dayUp} text={r.day} size={12} />
                </span>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 18px', borderTop: `1.5px solid ${c.border}`, background: c.raised }}>
            <span style={{ flex: 1, ...body(k, 12.5, { color: c.ink, fontWeight: 700 }) }}>Total · 7 holdings</span>
            <span style={{ width: 56 }} />
            <span style={{ width: 96 }} />
            <span style={{ width: 86 }} />
            <span style={{ width: 96, textAlign: 'right', ...num(k, 12.5, { color: c.ink, fontWeight: 700 }) }}>₹18,46,977</span>
            <span style={{ width: 96, textAlign: 'right', ...num(k, 12.5, { color: c.ink, fontWeight: 700 }) }}>₹20,56,184</span>
            <span style={{ width: 128, textAlign: 'right', ...num(k, 12.5, { color: gain, fontWeight: 700 }) }}>+₹2,09,207</span>
            <span style={{ width: 82, display: 'flex', justifyContent: 'flex-end' }}>
              <Tri k={k} up text="+0.54%" size={12} />
            </span>
          </div>
        </KCard>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 4 · PRO PAYWALL                                                          */
/* ======================================================================== */

function FeatRow({ k, text, dim }: { k: Kit; text: string; dim?: boolean }) {
  const c = k.colors;
  return (
    <span style={{ display: 'flex', alignItems: 'flex-start', gap: 9 }}>
      <span style={{ width: 17, height: 17, borderRadius: 9, background: dim ? c.raised : `color-mix(in srgb, ${c.success} 15%, transparent)`, display: 'grid', placeItems: 'center', color: dim ? c.muted : c.success, flexShrink: 0 }}>
        <Check size={11} strokeWidth={3} />
      </span>
      <span style={body(k, 12.5, { color: dim ? c.muted : c.ink, lineHeight: 1.35 })}>{text}</span>
    </span>
  );
}

function PaywallScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: `linear-gradient(180deg, ${c.glow} 0%, ${c.bg} 42%)`, display: 'flex', flexDirection: 'column' }}>
      <MCNav k={k} active="Pro" />
      <div style={{ flex: 1, display: 'flex', gap: 44, padding: '34px 56px 30px', minHeight: 0 }}>
        {/* left: pitch */}
        <div style={{ width: 430, display: 'flex', flexDirection: 'column', gap: 16, flexShrink: 0 }}>
          <KBadge k={k}>
            <Crown size={13} /> MONEYCONTROL PRO
          </KBadge>
          <span style={display(k, 42, { color: c.ink, lineHeight: 1.05 })}>You've read your 3 free Pro stories this month</span>
          <span style={body(k, 15.5, { color: c.muted })}>Go Pro to finish “RIL earnings decoded” — and get the research desk 1M+ investors trade with, from pre-open to closing bell.</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 2 }}>
            <FeatRow k={k} text="Ad-free Moneycontrol across app and web" />
            <FeatRow k={k} text="25+ Pro analysts · 120+ actionable ideas a year" />
            <FeatRow k={k} text="Deep-dive stock research, earnings decodes & IPO notes" />
            <FeatRow k={k} text="Pro screeners: RSI, breakouts, bulk-deal radar" />
            <FeatRow k={k} text="Model portfolios & rebalancing alerts (SuperPro)" />
            <FeatRow k={k} text="Pro Masters live webinars with the F&O desk (SuperPro)" />
          </div>
          <span style={{ flex: 1 }} />
          <KCard k={k} pad={16} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ display: 'flex', gap: 2 }}>
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} style={{ fontSize: 13, lineHeight: 1, color: c.accent }}>★</span>
              ))}
            </span>
            <span style={body(k, 13, { color: c.ink, lineHeight: 1.5, fontStyle: 'italic' })}>“The earnings decodes land the same evening the numbers do. I stopped paying for two other terminals.”</span>
            <span style={body(k, 11.5, { color: c.muted })}>Nandini R · SuperPro member since 2023 · Pune</span>
          </KCard>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, borderTop: `1px solid ${c.border}`, paddingTop: 14 }}>
            <span style={{ display: 'flex' }}>
              {['#f59e0b', '#10b981', '#6366f1'].map((col, i) => (
                <span key={col} style={{ width: 26, height: 26, borderRadius: 13, background: col, border: `2px solid ${c.surface}`, transform: i ? `translateX(${-8 * i}px)` : undefined }} />
              ))}
            </span>
            <span style={body(k, 12, { color: c.muted })}>Trusted by 1M+ subscribers · Cancel anytime · GST invoice for business</span>
          </div>
        </div>
        {/* right: plans */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: 4, borderRadius: 999, background: c.raised, border: `1px solid ${c.border}` }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', height: 30, padding: '0 16px', borderRadius: 999 }}>
                <span style={body(k, 12.5, { color: c.muted, fontWeight: 600, lineHeight: 1 })}>Monthly</span>
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 30, padding: '0 16px', borderRadius: 999, background: c.primary }}>
                <span style={body(k, 12.5, { color: c.onPrimary, fontWeight: 700, lineHeight: 1 })}>Yearly</span>
                <span style={body(k, 10.5, { color: c.onPrimary, fontWeight: 700, lineHeight: 1, opacity: 0.85 })}>save up to 58%</span>
              </span>
            </span>
          </div>
          <div style={{ flex: 1, display: 'flex', gap: 18, minHeight: 0 }}>
            {/* Pro */}
            <KCard k={k} pad={22} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 11, minWidth: 0 }}>
              <span style={display(k, 20, { color: c.ink })}>Pro</span>
              <span style={body(k, 12.5, { color: c.muted })}>For the serious reader who wants the research, minus the ads.</span>
              <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 7 }}>
                <span style={body(k, 34, { color: c.ink, fontWeight: 800, lineHeight: 1, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' })}>₹999</span>
                <span style={body(k, 13, { color: c.muted })}>/year</span>
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 8 }}>
                <span style={num(k, 12, { color: c.muted, textDecoration: 'line-through' })}>₹1,188</span>
                <span style={body(k, 12, { color: c.success, fontWeight: 700 })}>Save ₹189 (16%)</span>
                <span style={body(k, 11.5, { color: c.muted })}>· ≈ ₹84/mo</span>
              </span>
              <span style={body(k, 11.5, { color: c.muted })}>or ₹99/mo billed monthly</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, borderTop: `1px solid ${c.border}`, paddingTop: 12 }}>
                <FeatRow k={k} text="Ad-free experience" />
                <FeatRow k={k} text="All Pro stories & newsletters" />
                <FeatRow k={k} text="Stock scans & earnings decodes" />
                <FeatRow k={k} text="Model portfolios" dim />
                <FeatRow k={k} text="Pro Masters webinars" dim />
                <FeatRow k={k} text="F&O research desk" dim />
              </div>
              <span style={{ flex: 1 }} />
              <span style={body(k, 11.5, { color: c.muted })}>Best for readers who follow 5–10 stocks.</span>
              <KButton k={k} kind="secondary" style={{ width: '100%' }}>Start Pro</KButton>
            </KCard>
            {/* SuperPro */}
            <KCard k={k} pad={22} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 11, minWidth: 0, border: `2px solid ${c.primary}`, boxShadow: `0 18px 40px -18px color-mix(in srgb, ${c.primary} 45%, transparent)`, position: 'relative' }}>
              <span style={{ position: 'absolute', top: -12, left: 22, display: 'inline-flex', alignItems: 'center', gap: 5, height: 24, padding: '0 11px', borderRadius: 999, background: c.primary }}>
                <Crown size={12} color={c.onPrimary} />
                <span style={body(k, 10.5, { color: c.onPrimary, fontWeight: 800, letterSpacing: '0.07em', lineHeight: 1 })}>RECOMMENDED</span>
              </span>
              <span style={display(k, 20, { color: c.primary })}>SuperPro</span>
              <span style={body(k, 12.5, { color: c.muted })}>For the active investor who trades the desk's calls.</span>
              <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 7 }}>
                <span style={body(k, 34, { color: c.ink, fontWeight: 800, lineHeight: 1, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' })}>₹2,999</span>
                <span style={body(k, 13, { color: c.muted })}>/year</span>
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 8 }}>
                <span style={num(k, 12, { color: c.muted, textDecoration: 'line-through' })}>₹7,188</span>
                <span style={body(k, 12, { color: c.success, fontWeight: 700 })}>Save ₹4,189 (58%)</span>
                <span style={body(k, 11.5, { color: c.muted })}>· ≈ ₹250/mo</span>
              </span>
              <span style={body(k, 11.5, { color: c.muted })}>or ₹599/mo billed monthly</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, borderTop: `1px solid ${c.border}`, paddingTop: 12 }}>
                <FeatRow k={k} text="Everything in Pro" />
                <FeatRow k={k} text="Model portfolios & rebalancing alerts" />
                <FeatRow k={k} text="Technical & F&O research desk" />
                <FeatRow k={k} text="Pro Masters live webinars" />
                <FeatRow k={k} text="Priority support · early features" />
                <FeatRow k={k} text="Moneycontrol ad-free bundle for 1 family member" />
              </div>
              <span style={{ flex: 1 }} />
              <span style={body(k, 11.5, { color: c.muted })}>Chosen by 7 of 10 new subscribers this quarter.</span>
              <KButton k={k} style={{ width: '100%' }}>Go SuperPro</KButton>
            </KCard>
          </div>
          <span style={{ textAlign: 'center', ...body(k, 11, { color: c.muted }) }}>Prices include GST · Auto-renews, cancel anytime · 7-day refund on yearly plans · Secured by Razorpay</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- registration ---------- */

export const MC_SCREENS: KitScreenDef[] = [
  { id: 'watchlist', name: 'Watchlist', C: WatchlistScreen },
  { id: 'stock', name: 'Stock detail', C: StockScreen },
  { id: 'portfolio', name: 'Portfolio', C: PortfolioScreen },
  { id: 'paywall', name: 'Pro paywall', C: PaywallScreen },
];

/* shared with Studio final designs built on this kit */
export { StockScreen, MCNav, IndexStrip, display, body, num, Tri, gainOf, lossOf, lineD, StatCell, RangeBar, RIL_1D, RIL_LO, RIL_HI };
