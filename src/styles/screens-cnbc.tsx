/**
 * CNBC-TV18 kit screens: one market-hours broadcast day — 29 Oct 2026, pre-open to the closing
 * bell. Clock frozen at 3:04 PM IST, four minutes into Closing Bell: the live player, the day's
 * programming grid, the market wrap the desk files at the close, and the ACCESS membership pitch.
 * Every surface is 1280×800, drawn only from the kit's tokens, flexbox + gap/padding, inline styles.
 */
import type { CSSProperties, ReactNode } from 'react';
import { Bell, Calendar, Check, ChevronRight, Maximize, Play, Settings, Ticket, Users, Volume2 } from 'lucide-react';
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

/** ▲ +0.58% / ▼ −0.21%, coloured by direction. */
function Tri({ k, up, text, size = 13 }: { k: Kit; up: boolean; text: string; size?: number }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 4, color: up ? gainOf(k) : lossOf(k) }}>
      <span style={{ fontSize: size - 3, lineHeight: 1 }}>{up ? '▲' : '▼'}</span>
      <span style={num(k, size, { fontWeight: 600 })}>{text}</span>
    </span>
  );
}

/** Pulsing red live dot — the broadcast primitive. */
function LiveDot({ k, size = 7 }: { k: Kit; size?: number }) {
  return <span style={{ width: size, height: size, borderRadius: size, background: k.colors.danger, boxShadow: `0 0 0 ${Math.round(size / 2.2)}px color-mix(in srgb, ${k.colors.danger} 25%, transparent)`, flexShrink: 0 }} />;
}

function lineD(vals: number[], w: number, h: number, pad = 2): string {
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const r = max - min || 1;
  return vals
    .map((v, i) => `${i === 0 ? 'M' : 'L'}${(pad + (i * (w - pad * 2)) / (vals.length - 1)).toFixed(1)} ${(h - pad - ((v - min) / r) * (h - pad * 2)).toFixed(1)}`)
    .join(' ');
}

function Spark({ vals, color, w = 66, h = 24 }: { vals: number[]; color: string; w?: number; h?: number }) {
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" style={{ flexShrink: 0, display: 'block' }}>
      <path d={lineD(vals, w, h, 2)} stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------- shared chrome: broadcast nav + market ticker ---------- */

const NAV_GOTO: Record<string, string> = { 'Live TV': 'live', Markets: 'markets', Shows: 'schedule', Videos: 'live', ACCESS: 'access' };

/** New-identity wordmark: the blue upward arrow of the March-2026 mark, then CNBC, then a TV18 block. */
function Wordmark({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <span data-goto="landing" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      <svg width={20} height={20} viewBox="0 0 20 20" fill="none" style={{ display: 'block', flexShrink: 0 }}>
        <path d="M10 2 L17 9 H13 V18 H7 V9 H3 Z" fill={c.primary} />
      </svg>
      <span style={display(k, 21, { color: c.ink, letterSpacing: '-0.015em', lineHeight: 1 })}>CNBC</span>
      <span style={{ display: 'inline-flex', alignItems: 'center', borderRadius: 4, background: c.primary, padding: '3px 6px' }}>
        <span style={body(k, 10, { color: c.onPrimary, fontWeight: 800, letterSpacing: '0.09em', lineHeight: 1 })}>TV18</span>
      </span>
    </span>
  );
}

function TVNav({ k, active }: { k: Kit; active: string }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 24, height: 62, padding: '0 32px', background: c.surface, borderBottom: `1px solid ${c.border}`, flexShrink: 0 }}>
      <Wordmark k={k} />
      <span style={{ display: 'flex', gap: 22, alignItems: 'center', height: '100%' }}>
        {k.hero.nav.map((n) => (
          <span key={n} data-goto={NAV_GOTO[n]} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%', boxSizing: 'border-box', borderBottom: n === active ? `2.5px solid ${c.primary}` : '2.5px solid transparent', paddingTop: 2.5 }}>
            <span style={body(k, 14, { color: n === active ? c.ink : c.muted, fontWeight: n === active ? 700 : 500 })}>{n}</span>
          </span>
        ))}
      </span>
      <span style={{ flex: 1 }} />
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 32, padding: '0 12px', borderRadius: 999, border: `1px solid ${c.border}`, background: c.raised }}>
        <LiveDot k={k} size={7} />
        <span style={body(k, 12, { color: c.ink, fontWeight: 700, letterSpacing: '0.06em', lineHeight: 1 })}>ON AIR</span>
        <span style={body(k, 12, { color: c.muted, lineHeight: 1 })}>Closing Bell</span>
      </span>
      <span data-goto="live" style={{ display: 'inline-flex' }}>
        <KButton k={k} size="sm" icon={<Play size={14} fill={c.onPrimary} />}>Watch live</KButton>
      </span>
      <span style={{ width: 36, height: 36, borderRadius: 18, border: `1px solid ${c.border}`, background: c.raised, display: 'grid', placeItems: 'center', color: c.ink }}>
        <Bell size={16} />
      </span>
      <span style={{ width: 36, height: 36, borderRadius: 18, background: c.primary, display: 'grid', placeItems: 'center' }}>
        <span style={body(k, 12.5, { color: c.onPrimary, fontWeight: 700, lineHeight: 1 })}>RS</span>
      </span>
    </div>
  );
}

/** The 3:04 PM tape — Nifty Bank's record close day, rupee steady at 86.40. */
const TICKER: [string, string, string, boolean][] = [
  ['NIFTY 50', '26,184.30', '+0.58%', true],
  ['SENSEX', '86,062.75', '+0.56%', true],
  ['NIFTY BANK', '58,920.45', '+0.64%', true],
  ['INDIA VIX', '12.84', '−3.09%', false],
  ['USD/INR', '86.40', '−0.01%', false],
];

function TickerStrip({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, height: 44, padding: '0 32px', background: c.bg, borderBottom: `1px solid ${c.border}`, overflow: 'hidden', flexShrink: 0 }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', height: 20, padding: '0 8px', borderRadius: 4, background: c.primary, flexShrink: 0 }}>
        <span style={body(k, 9.5, { color: c.onPrimary, fontWeight: 800, letterSpacing: '0.1em', lineHeight: 1 })}>MARKET LIVE</span>
      </span>
      <span style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 16, minWidth: 0, overflow: 'hidden' }}>
        {TICKER.map(([n, v, p, up]) => (
          <span key={n} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, whiteSpace: 'nowrap' }}>
            <span style={body(k, 10.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.04em' })}>{n}</span>
            <span style={num(k, 12, { color: c.ink, fontWeight: 600 })}>{v}</span>
            <Tri k={k} up={up} text={p} size={11} />
          </span>
        ))}
      </span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, whiteSpace: 'nowrap', flexShrink: 0 }}>
        <LiveDot k={k} size={6} />
        <span style={body(k, 11.5, { color: c.muted })}>Open · 3:04 PM IST</span>
      </span>
    </div>
  );
}

/* ======================================================================== */
/* 1 · LIVE TV                                                              */
/* ======================================================================== */

const UP_NEXT: [string, string, string][] = [
  ['3:30 PM', 'Market Wrap', 'Mangalam Maloo'],
  ['4:00 PM', 'Earnings Central', 'Surabhi Upadhyay'],
  ['7:00 PM', 'India Business Hour', 'Shereen Bhan'],
  ['8:00 PM', 'The Startup Street', 'Prashant Nair'],
];

function LiveScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <TVNav k={k} active="Live TV" />
      <TickerStrip k={k} />
      <div style={{ flex: 1, display: 'flex', gap: 18, padding: '16px 32px 20px', minHeight: 0 }}>
        {/* left: player + segment card */}
        <div style={{ flex: 2.35, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
          {/* 16:9 video stage */}
          <div style={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', borderRadius: k.radius.lg, overflow: 'hidden', border: `1px solid ${c.border}`, background: `radial-gradient(ellipse 90% 70% at 28% 18%, color-mix(in srgb, ${c.primary} 26%, transparent), transparent 62%), radial-gradient(ellipse 70% 60% at 82% 88%, color-mix(in srgb, ${c.glow} 70%, transparent), transparent 70%), linear-gradient(155deg, ${c.raised} 0%, ${c.bg} 58%, #050b16 100%)`, flexShrink: 0 }}>
            {/* studio glow floor line */}
            <span style={{ position: 'absolute', left: 0, right: 0, bottom: '26%', height: 1, background: `linear-gradient(90deg, transparent, color-mix(in srgb, ${c.accent} 40%, transparent), transparent)` }} />
            {/* top-left: LIVE + quality */}
            <span style={{ position: 'absolute', top: 14, left: 14, display: 'inline-flex', gap: 8 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 24, padding: '0 10px', borderRadius: 5, background: c.danger }}>
                <span style={{ width: 6, height: 6, borderRadius: 3, background: c.onPrimary }} />
                <span style={body(k, 11, { color: c.onPrimary, fontWeight: 800, letterSpacing: '0.1em', lineHeight: 1 })}>LIVE</span>
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', height: 24, padding: '0 9px', borderRadius: 5, background: 'rgba(0,0,0,0.55)', border: '1px solid rgba(255,255,255,0.14)' }}>
                <span style={num(k, 10.5, { color: c.ink, fontWeight: 700, lineHeight: 1 })}>1080p</span>
              </span>
            </span>
            {/* top-right: viewers */}
            <span style={{ position: 'absolute', top: 14, right: 14, display: 'inline-flex', alignItems: 'center', gap: 7, height: 24, padding: '0 10px', borderRadius: 5, background: 'rgba(0,0,0,0.55)', border: '1px solid rgba(255,255,255,0.14)' }}>
              <Users size={12} color={c.muted} />
              <span style={num(k, 11, { color: c.ink, fontWeight: 600, lineHeight: 1 })}>41.2K watching</span>
            </span>
            {/* lower-third strap */}
            <span style={{ position: 'absolute', left: 18, bottom: 54, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', maxWidth: '78%' }}>
              <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 9, background: c.primary, padding: '7px 14px', borderRadius: `${k.radius.sm}px ${k.radius.sm}px 0 0` }}>
                <span style={body(k, 14, { color: c.onPrimary, fontWeight: 800, letterSpacing: '0.04em', lineHeight: 1 })}>NIKUNJ DALMIA</span>
                <span style={body(k, 11.5, { color: 'rgba(255,255,255,0.78)', fontWeight: 500, lineHeight: 1 })}>Managing Editor</span>
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9, background: 'rgba(3,8,18,0.82)', border: '1px solid rgba(255,255,255,0.1)', padding: '7px 14px', borderRadius: `0 ${k.radius.sm}px ${k.radius.sm}px ${k.radius.sm}px` }}>
                <span style={body(k, 10.5, { color: c.accent, fontWeight: 800, letterSpacing: '0.09em', lineHeight: 1 })}>CLOSING BELL</span>
                <span style={body(k, 12.5, { color: c.ink, fontWeight: 600, lineHeight: 1.2 })}>Nifty Bank's record close: how long can financials lead?</span>
              </span>
            </span>
            {/* channel bug */}
            <span style={{ position: 'absolute', right: 18, bottom: 56, display: 'inline-flex', alignItems: 'center', gap: 5, opacity: 0.5 }}>
              <svg width={13} height={13} viewBox="0 0 20 20" fill="none" style={{ display: 'block' }}>
                <path d="M10 2 L17 9 H13 V18 H7 V9 H3 Z" fill={c.accent} />
              </svg>
              <span style={display(k, 12.5, { color: c.ink, letterSpacing: '0.02em', lineHeight: 1 })}>CNBC TV18</span>
            </span>
            {/* player control bar */}
            <span style={{ position: 'absolute', left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', gap: 14, padding: '26px 16px 11px', background: 'linear-gradient(180deg, transparent, rgba(2,6,14,0.85))' }}>
              <LiveDot k={k} size={7} />
              <span style={body(k, 11.5, { color: c.ink, fontWeight: 700, letterSpacing: '0.07em', lineHeight: 1 })}>LIVE</span>
              <span style={body(k, 11.5, { color: c.muted, lineHeight: 1 })}>Started 3:00 PM IST</span>
              <span style={{ flex: 1 }} />
              <Volume2 size={16} color={c.muted} />
              <Settings size={16} color={c.muted} />
              <Maximize size={16} color={c.muted} />
            </span>
          </div>
          {/* segment card */}
          <KCard k={k} pad={16} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 18, minHeight: 0 }}>
            <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 5, minWidth: 0 }}>
              <span style={body(k, 10.5, { color: c.accent, fontWeight: 800, letterSpacing: '0.1em' })}>NOW PLAYING · CLOSING BELL · 3:00–3:30 PM IST</span>
              <span style={display(k, 17.5, { color: c.ink, lineHeight: 1.22 })}>Nifty Bank hits record high; rupee steady at 86.40</span>
              <span style={body(k, 12, { color: c.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>With Nikunj Dalmia & Sonia Shenoy · guests from the bank research desks</span>
            </span>
            <span style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
              <span data-goto="markets" style={{ display: 'inline-flex' }}>
                <KButton k={k} kind="secondary" size="sm">Market wrap</KButton>
              </span>
              <span data-goto="schedule" style={{ display: 'inline-flex' }}>
                <KButton k={k} kind="secondary" size="sm" icon={<ChevronRight size={14} />}>Full schedule</KButton>
              </span>
            </span>
          </KCard>
        </div>
        {/* right rail */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
          <KCard k={k} pad={0} style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '13px 16px', borderBottom: `1px solid ${c.border}` }}>
              <span style={body(k, 11.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.08em' })}>UP NEXT ON CNBC-TV18</span>
              <span style={{ flex: 1 }} />
              <span style={body(k, 11, { color: c.muted })}>All times IST</span>
            </span>
            <span style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              {UP_NEXT.map(([t, show, anchor], i) => (
                <span key={show} data-goto="schedule" style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', borderTop: i ? `1px solid ${c.border}` : undefined, minHeight: 0 }}>
                  <span style={{ width: 58, ...num(k, 12, { color: c.accent, fontWeight: 600 }) }}>{t}</span>
                  <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                    <span style={body(k, 13.5, { color: c.ink, fontWeight: 700, lineHeight: 1.2 })}>{show}</span>
                    <span style={body(k, 11, { color: c.muted, lineHeight: 1.2 })}>{anchor}</span>
                  </span>
                  <ChevronRight size={14} color={c.muted} />
                </span>
              ))}
            </span>
            <span data-goto="schedule" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '11px 16px', borderTop: `1px solid ${c.border}`, background: c.raised }}>
              <span style={body(k, 12, { color: c.accent, fontWeight: 600 })}>See the full day's programming</span>
              <ChevronRight size={13} color={c.accent} />
            </span>
          </KCard>
          <KCard k={k} pad={16} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span style={body(k, 11.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.08em' })}>ALSO STREAMING</span>
            <span style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
              {(['CNBC-TV18', 'CNBC Awaaz', 'CNBC Bajar', 'Prime HD'] as string[]).map((ch, i) => (
                <span key={ch} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 28, padding: '0 11px', borderRadius: 999, background: i === 0 ? c.primary : c.raised, border: `1px solid ${i === 0 ? c.primary : c.border}` }}>
                  {i === 0 && <span style={{ width: 5, height: 5, borderRadius: 3, background: c.onPrimary }} />}
                  <span style={body(k, 12, { color: i === 0 ? c.onPrimary : c.muted, fontWeight: 600, lineHeight: 1 })}>{ch}</span>
                </span>
              ))}
            </span>
          </KCard>
          <KCard k={k} pad={16} style={{ display: 'flex', flexDirection: 'column', gap: 8, background: `linear-gradient(135deg, color-mix(in srgb, ${c.glow} 60%, ${c.surface}), ${c.surface} 70%)` }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 28, height: 28, borderRadius: 8, background: c.raised, display: 'grid', placeItems: 'center', color: c.accent, flexShrink: 0 }}>
                <Ticket size={14} />
              </span>
              <span style={body(k, 12.5, { color: c.ink, fontWeight: 800, letterSpacing: '0.05em' })}>CNBC-TV18 ACCESS</span>
            </span>
            <span style={body(k, 12.5, { color: c.muted, lineHeight: 1.4 })}>Watch Closing Bell from the studio floor — member tours, summits and webinars with the anchors.</span>
            <span data-goto="access" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span style={body(k, 12.5, { color: c.accent, fontWeight: 700 })}>Join ACCESS · ₹5,900/yr</span>
              <ChevronRight size={13} color={c.accent} />
            </span>
          </KCard>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 2 · SCHEDULE                                                             */
/* ======================================================================== */

interface Slot { time: string; show: string; desc: string; anchors: string; tag: string; now?: boolean }

const SLOTS: Slot[] = [
  { time: '8:00 AM', show: 'Bazaar Morning Call', desc: 'GIFT Nifty cues, global markets and the pre-open setup', anchors: 'Prashant Nair · Sonia Shenoy', tag: 'PRE-OPEN' },
  { time: '9:00 AM', show: 'Opening Bell', desc: 'First prints, opening trades and the day’s big levels', anchors: 'Nigel D’Souza · Mangalam Maloo', tag: 'MARKETS' },
  { time: '10:00 AM', show: 'Bazaar Corporate Radar', desc: 'Earnings scorecards and management interviews', anchors: 'Surabhi Upadhyay', tag: 'EARNINGS' },
  { time: '11:00 AM', show: 'Midcap Radar', desc: 'The broader market: midcap movers and smallcap screens', anchors: 'Nigel D’Souza', tag: 'MARKETS' },
  { time: '12:00 PM', show: 'Halftime Report', desc: 'The morning’s trade, called at the half', anchors: 'Latha Venkatesh · Sonia Shenoy', tag: 'MARKETS' },
  { time: '1:00 PM', show: 'Street Smart', desc: 'Stock-specific ideas from the analyst desk', anchors: 'Surabhi Upadhyay', tag: 'ANALYSIS' },
  { time: '2:00 PM', show: 'Final Hour Trade', desc: 'Positioning into the close with the F&O desk', anchors: 'Mangalam Maloo', tag: 'F&O' },
  { time: '3:00 PM', show: 'Closing Bell', desc: 'The last half hour of trade — every print into the close', anchors: 'Nikunj Dalmia · Sonia Shenoy', tag: 'LIVE', now: true },
  { time: '3:30 PM', show: 'Market Wrap', desc: 'The day’s tape in thirty minutes: closers, laggards, flows', anchors: 'Mangalam Maloo', tag: 'WRAP' },
  { time: '7:00 PM', show: 'India Business Hour', desc: 'The business day beyond the tape, with the newsmakers', anchors: 'Shereen Bhan', tag: 'PRIME TIME' },
];

function ScheduleScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <TVNav k={k} active="Shows" />
      <TickerStrip k={k} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, padding: '18px 32px 22px', minHeight: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={display(k, 23, { color: c.ink })}>Today on CNBC-TV18</span>
          <span style={body(k, 12.5, { color: c.muted })}>Wednesday, 29 Oct 2026 · All times IST</span>
          <span style={{ flex: 1 }} />
          <span style={{ display: 'flex', gap: 6 }}>
            {['Full day', 'Market hours', 'Prime time'].map((t, i) => (
              <span key={t} style={{ display: 'inline-flex', alignItems: 'center', height: 28, padding: '0 12px', borderRadius: 999, background: i === 0 ? c.primary : c.raised, border: `1px solid ${i === 0 ? c.primary : c.border}` }}>
                <span style={body(k, 12, { color: i === 0 ? c.onPrimary : c.muted, fontWeight: 600, lineHeight: 1 })}>{t}</span>
              </span>
            ))}
          </span>
          <KButton k={k} kind="secondary" size="sm" icon={<Bell size={14} />}>Remind me</KButton>
        </div>
        <KCard k={k} pad={0} style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '8px 20px', borderBottom: `1px solid ${c.border}`, background: c.raised }}>
            <span style={{ width: 88, ...body(k, 10.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.08em' }) }}>TIME (IST)</span>
            <span style={{ flex: 1, ...body(k, 10.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.08em' }) }}>SHOW</span>
            <span style={{ width: 230, ...body(k, 10.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.08em' }) }}>ANCHORS</span>
            <span style={{ width: 96, textAlign: 'right', ...body(k, 10.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.08em' }) }}>SEGMENT</span>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            {SLOTS.map((s, i) => (
              <div
                key={s.show}
                data-goto={s.now ? 'live' : undefined}
                style={{
                  flex: s.now ? 1.35 : 1,
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '0 20px',
                  borderTop: i ? `1px solid ${c.border}` : undefined,
                  borderLeft: s.now ? `3px solid ${c.danger}` : '3px solid transparent',
                  background: s.now ? `color-mix(in srgb, ${c.primary} 11%, transparent)` : undefined,
                  minHeight: 0,
                }}
              >
                <span style={{ width: 88, display: 'flex', alignItems: 'center', gap: 7 }}>
                  {s.now && <LiveDot k={k} size={6} />}
                  <span style={num(k, 13, { color: s.now ? c.ink : c.muted, fontWeight: s.now ? 700 : 500 })}>{s.time}</span>
                </span>
                <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                  <span style={body(k, 14, { color: c.ink, fontWeight: 700, lineHeight: 1.2 })}>{s.show}</span>
                  <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.25, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>{s.desc}</span>
                </span>
                <span style={{ width: 230, ...body(k, 12, { color: c.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }) }}>{s.anchors}</span>
                <span style={{ width: 96, display: 'flex', justifyContent: 'flex-end' }}>
                  {s.now ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, height: 22, padding: '0 9px', borderRadius: 4, background: c.danger }}>
                      <span style={{ width: 5, height: 5, borderRadius: 3, background: c.onPrimary }} />
                      <span style={body(k, 10, { color: c.onPrimary, fontWeight: 800, letterSpacing: '0.09em', lineHeight: 1 })}>ON AIR</span>
                    </span>
                  ) : (
                    <span style={{ display: 'inline-flex', alignItems: 'center', height: 22, padding: '0 9px', borderRadius: 4, border: `1px solid ${c.border}`, background: c.raised }}>
                      <span style={body(k, 9.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.08em', lineHeight: 1 })}>{s.tag}</span>
                    </span>
                  )}
                </span>
                {s.now && (
                  <span style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, background: `color-mix(in srgb, ${c.primary} 25%, transparent)` }}>
                    <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '13%', background: c.danger }} />
                  </span>
                )}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 20px', borderTop: `1px solid ${c.border}`, background: c.raised }}>
            <span style={body(k, 11.5, { color: c.muted })}>Closing Bell is 4 min in · ends 3:30 PM IST</span>
            <span style={{ flex: 1 }} />
            <span data-goto="live" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <span style={body(k, 11.5, { color: c.accent, fontWeight: 600 })}>Jump to the live player</span>
              <ChevronRight size={12} color={c.accent} />
            </span>
          </div>
        </KCard>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 3 · MARKET WRAP                                                          */
/* ======================================================================== */

interface IndexCard { name: string; value: string; chg: string; pct: string; up: boolean; spark: number[]; badge?: string }

const INDEX_BOARD: IndexCard[] = [
  { name: 'NIFTY 50', value: '26,184.30', chg: '+151.65', pct: '+0.58%', up: true, spark: [26033, 26012, 26048, 26031, 26072, 26059, 26104, 26088, 26131, 26152, 26143, 26170, 26184] },
  { name: 'SENSEX', value: '86,062.75', chg: '+478.10', pct: '+0.56%', up: true, spark: [85585, 85520, 85648, 85601, 85722, 85690, 85810, 85768, 85902, 85961, 85930, 86012, 86063] },
  { name: 'NIFTY BANK', value: '58,920.45', chg: '+374.90', pct: '+0.64%', up: true, spark: [58546, 58502, 58590, 58561, 58672, 58640, 58731, 58702, 58804, 58861, 58838, 58893, 58920], badge: 'RECORD HIGH' },
  { name: 'INDIA VIX', value: '12.84', chg: '−0.41', pct: '−3.09%', up: false, spark: [13.25, 13.31, 13.18, 13.22, 13.07, 13.12, 12.98, 13.04, 12.92, 12.88, 12.94, 12.86, 12.84] },
];

const GAINERS: [string, string, string][] = [
  ['AXISBANK', '1,284.55', '+3.12%'],
  ['SBIN', '818.90', '+2.06%'],
  ['HDFCBANK', '1,764.20', '+1.84%'],
  ['ICICIBANK', '1,392.75', '+1.61%'],
  ['LT', '3,872.40', '+1.28%'],
];
const LOSERS: [string, string, string][] = [
  ['TCS', '4,139.25', '−1.12%'],
  ['HCLTECH', '1,688.50', '−0.96%'],
  ['TATAMOTORS', '1,096.30', '−0.88%'],
  ['SUNPHARMA', '1,742.15', '−0.54%'],
  ['ITC', '510.15', '−0.42%'],
];

const WRAP_BULLETS: string[] = [
  'Nifty Bank closed at a record 58,920.45, up 0.64%, as Axis Bank, SBI and HDFC Bank led a financials-first session from the opening print.',
  'The Nifty 50 added 152 points to 26,184.30; market breadth stayed with the bulls at 34 advances to 16 declines on the index.',
  'The rupee held steady at 86.40 against the dollar through the session as crude cooled and dollar-index pressure eased into the close.',
  'IT was the drag: TCS and HCLTech slipped about 1% ahead of tonight’s US Fed commentary, keeping the Nifty IT index in the red.',
  'Provisional flows: FIIs net buyers at ₹1,842 crore, DIIs added ₹960 crore — the fourth straight session both sides of the tape bought.',
];

function TwinList({ k, title, rows, up }: { k: Kit; title: string; rows: [string, string, string][]; up: boolean }) {
  const c = k.colors;
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0 }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '0 0 8px' }}>
        <span style={{ width: 8, height: 8, borderRadius: 2, background: up ? gainOf(k) : lossOf(k) }} />
        <span style={body(k, 11.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.08em' })}>{title}</span>
      </span>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        {rows.map(([s, v, p], i) => (
          <span key={s} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, borderTop: i ? `1px solid ${c.border}` : undefined, minHeight: 0 }}>
            <span style={{ width: 14, flexShrink: 0, ...num(k, 11, { color: c.muted }) }}>{i + 1}</span>
            <span style={{ flex: 1, ...body(k, 13, { color: c.ink, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }) }}>{s}</span>
            <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1, flexShrink: 0 }}>
              <span style={num(k, 12.5, { color: c.ink, fontWeight: 600 })}>{v}</span>
              <Tri k={k} up={up} text={p} size={11} />
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

function MarketsScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <TVNav k={k} active="Markets" />
      <TickerStrip k={k} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, padding: '18px 32px 22px', minHeight: 0 }}>
        {/* headline */}
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 20 }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
            <span style={body(k, 10.5, { color: c.accent, fontWeight: 800, letterSpacing: '0.11em' })}>MARKET WRAP · 29 OCT 2026 · UPDATED 3:04 PM IST</span>
            <span style={display(k, 26, { color: c.ink, lineHeight: 1.12 })}>Closing Bell: Nifty Bank hits record high; rupee steady at 86.40</span>
            <span style={body(k, 12.5, { color: c.muted })}>By the CNBC-TV18 Markets Desk · filing live through the close</span>
          </div>
          <span data-goto="live" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 36, padding: '0 14px', borderRadius: 999, border: `1px solid ${c.border}`, background: c.surface, flexShrink: 0 }}>
            <LiveDot k={k} size={6} />
            <span style={body(k, 12.5, { color: c.ink, fontWeight: 600, lineHeight: 1 })}>Closing Bell is on air — watch</span>
            <ChevronRight size={13} color={c.accent} />
          </span>
        </div>
        {/* index board */}
        <div style={{ display: 'flex', gap: k.spacing.gap }}>
          {INDEX_BOARD.map((ix) => (
            <KCard k={k} pad={14} key={ix.name} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <span style={body(k, 11, { color: c.muted, fontWeight: 700, letterSpacing: '0.06em' })}>{ix.name}</span>
                {ix.badge && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', height: 17, padding: '0 6px', borderRadius: 3, background: `color-mix(in srgb, ${gainOf(k)} 18%, transparent)` }}>
                    <span style={body(k, 8.5, { color: gainOf(k), fontWeight: 800, letterSpacing: '0.08em', lineHeight: 1 })}>{ix.badge}</span>
                  </span>
                )}
              </span>
              <span style={num(k, 21, { color: c.ink, fontWeight: 700 })}>{ix.value}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Tri k={k} up={ix.up} text={`${ix.chg} (${ix.pct})`} size={12} />
                <span style={{ flex: 1 }} />
                <Spark vals={ix.spark} color={ix.up ? gainOf(k) : lossOf(k)} w={60} h={20} />
              </span>
            </KCard>
          ))}
        </div>
        {/* editorial + twin lists */}
        <div style={{ flex: 1, display: 'flex', gap: k.spacing.gap, minHeight: 0 }}>
          <KCard k={k} pad={18} style={{ flex: 1.35, display: 'flex', flexDirection: 'column', gap: 11, minWidth: 0, minHeight: 0 }}>
            <span style={body(k, 11.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.08em' })}>AT THE CLOSE</span>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, justifyContent: 'space-evenly', minHeight: 0 }}>
              {WRAP_BULLETS.map((b, i) => (
                <span key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <span style={{ width: 20, height: 20, borderRadius: 10, background: c.raised, border: `1px solid ${c.border}`, display: 'grid', placeItems: 'center', flexShrink: 0, ...num(k, 10.5, { color: c.accent, fontWeight: 700 }) }}>{i + 1}</span>
                  <span style={body(k, 12.5, { color: c.ink, lineHeight: 1.5 })}>{b}</span>
                </span>
              ))}
            </div>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, borderTop: `1px solid ${c.border}`, paddingTop: 10 }}>
              <span style={body(k, 11.5, { color: c.muted })}>Settlement prices at 3:45 PM IST · F&O expiry Thursday</span>
              <span style={{ flex: 1 }} />
              <span data-goto="schedule" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <span style={body(k, 11.5, { color: c.accent, fontWeight: 600 })}>Market Wrap airs 3:30 PM</span>
                <ChevronRight size={12} color={c.accent} />
              </span>
            </span>
          </KCard>
          <KCard k={k} pad={18} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0, minHeight: 0 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={body(k, 11.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.08em' })}>NIFTY 50 MOVERS</span>
              <span style={{ flex: 1 }} />
              <span style={body(k, 11, { color: c.muted })}>LTP in ₹ · 3:04 PM</span>
            </span>
            <div style={{ flex: 1, display: 'flex', gap: 20, minHeight: 0 }}>
              <TwinList k={k} title="TOP GAINERS" rows={GAINERS} up />
              <span style={{ width: 1, background: c.border, flexShrink: 0 }} />
              <TwinList k={k} title="TOP LOSERS" rows={LOSERS} up={false} />
            </div>
          </KCard>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 4 · ACCESS MEMBERSHIP                                                    */
/* ======================================================================== */

function Benefit({ k, text }: { k: Kit; text: string }) {
  const c = k.colors;
  return (
    <span style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
      <span style={{ width: 18, height: 18, borderRadius: 9, background: `color-mix(in srgb, ${c.primary} 24%, transparent)`, display: 'grid', placeItems: 'center', color: c.accent, flexShrink: 0 }}>
        <Check size={11} strokeWidth={3} />
      </span>
      <span style={body(k, 13, { color: c.ink, lineHeight: 1.4 })}>{text}</span>
    </span>
  );
}

interface AccessEvent { d: string; m: string; title: string; meta: string; chip: string; open: boolean }

const EVENTS: AccessEvent[] = [
  { d: '14', m: 'NOV', title: 'CNBC-TV18 Global Leadership Summit', meta: 'Jio World Centre, Mumbai · member passes', chip: 'RSVP open', open: true },
  { d: '21', m: 'NOV', title: 'Newsroom tour + Closing Bell from the floor', meta: 'CNBC-TV18 studios, Mumbai · 20 seats', chip: 'RSVP open', open: true },
  { d: '03', m: 'DEC', title: 'Webinar: Reading FII flows, with Latha Venkatesh', meta: 'Online · members only · 7:30 PM IST', chip: 'RSVP open', open: true },
  { d: '12', m: 'DEC', title: 'Market Outlook 2027 with the research desk', meta: 'Online · members only · 6:00 PM IST', chip: 'Soon', open: false },
  { d: '09', m: 'JAN', title: 'Davos debrief: an evening with Shereen Bhan', meta: 'The Lalit, New Delhi · member passes', chip: 'Soon', open: false },
];

function AccessScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: `linear-gradient(180deg, color-mix(in srgb, ${c.glow} 45%, ${c.bg}) 0%, ${c.bg} 48%)`, display: 'flex', flexDirection: 'column' }}>
      <TVNav k={k} active="ACCESS" />
      <TickerStrip k={k} />
      <div style={{ flex: 1, display: 'flex', gap: 42, padding: '28px 56px 26px', minHeight: 0 }}>
        {/* left: the pitch */}
        <div style={{ width: 470, display: 'flex', flexDirection: 'column', gap: 14, flexShrink: 0, minHeight: 0 }}>
          <KBadge k={k}>
            <Ticket size={13} /> CNBC-TV18 ACCESS
          </KBadge>
          <span style={display(k, 36, { color: c.ink, lineHeight: 1.08 })}>The newsroom, with you inside it</span>
          <span style={body(k, 14.5, { color: c.muted, lineHeight: 1.5 })}>ACCESS is a membership, not a paywall — the journalism stays free. Members get the room: summits, studio floors and the anchors you watch from pre-open to the closing bell.</span>
          <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 10 }}>
            <span style={body(k, 34, { color: c.ink, fontWeight: 800, lineHeight: 1, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' })}>₹5,900</span>
            <span style={body(k, 13.5, { color: c.muted })}>/year</span>
            <span style={num(k, 13, { color: c.muted, textDecoration: 'line-through' })}>₹10,000</span>
            <span style={body(k, 12.5, { color: gainOf(k), fontWeight: 700 })}>Save 41%</span>
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            <Benefit k={k} text="Member passes to CNBC-TV18 summits and town halls" />
            <Benefit k={k} text="Studio tours — watch Closing Bell live from the floor" />
            <Benefit k={k} text="Members-only webinars with anchors and the research desk" />
            <Benefit k={k} text="Priority Q&A seats when the newsmakers come to the studio" />
            <Benefit k={k} text="The ACCESS network: CXOs, fund managers, founders, members in 14 cities" />
          </div>
          <span style={{ flex: 1 }} />
          <KCard k={k} pad={14} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={body(k, 12.5, { color: c.ink, lineHeight: 1.5, fontStyle: 'italic' })}>“Watched the closing bell from the gallery, then asked the fund manager my own question on air. Worth the year on its own.”</span>
            <span style={body(k, 11, { color: c.muted })}>Rohan S · ACCESS member since 2025 · Mumbai</span>
          </KCard>
          <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span data-goto="access" style={{ display: 'inline-flex' }}>
              <KButton k={k} icon={<ChevronRight size={16} />}>Join ACCESS · ₹5,900/yr</KButton>
            </span>
            <span style={body(k, 12.5, { color: c.muted })}>or try a week at ₹29</span>
          </span>
          <span style={body(k, 11, { color: c.muted })}>Billed annually · GST invoice · membership, not a content subscription · cancel anytime</span>
        </div>
        {/* right: member events */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0, minHeight: 0 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Calendar size={15} color={c.accent} />
            <span style={body(k, 11.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.08em' })}>UPCOMING MEMBER EVENTS</span>
            <span style={{ flex: 1 }} />
            <span style={body(k, 11.5, { color: c.muted })}>Nov 2026 – Jan 2027</span>
          </span>
          <KCard k={k} pad={0} style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
            {EVENTS.map((e, i) => (
              <span key={e.title} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 14, padding: '0 18px', borderTop: i ? `1px solid ${c.border}` : undefined, minHeight: 0 }}>
                <span style={{ width: 46, height: 46, borderRadius: k.radius.sm, background: c.raised, border: `1px solid ${c.border}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 0, flexShrink: 0 }}>
                  <span style={num(k, 15, { color: c.ink, fontWeight: 700, lineHeight: 1.1 })}>{e.d}</span>
                  <span style={body(k, 8.5, { color: c.accent, fontWeight: 800, letterSpacing: '0.1em', lineHeight: 1.1 })}>{e.m}</span>
                </span>
                <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                  <span style={body(k, 13.5, { color: c.ink, fontWeight: 700, lineHeight: 1.25, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>{e.title}</span>
                  <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.25, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>{e.meta}</span>
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', height: 24, padding: '0 10px', borderRadius: 999, background: e.open ? `color-mix(in srgb, ${c.primary} 20%, transparent)` : c.raised, border: `1px solid ${e.open ? 'transparent' : c.border}`, flexShrink: 0 }}>
                  <span style={body(k, 10.5, { color: e.open ? c.accent : c.muted, fontWeight: 700, letterSpacing: '0.04em', lineHeight: 1 })}>{e.chip}</span>
                </span>
              </span>
            ))}
          </KCard>
          <div style={{ display: 'flex', gap: k.spacing.gap }}>
            <KCard k={k} pad={14} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <span style={num(k, 18, { color: c.ink, fontWeight: 700 })}>4.7★</span>
              <span style={body(k, 11, { color: c.muted })}>App Store · 3.1K ratings</span>
            </KCard>
            <KCard k={k} pad={14} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <span style={num(k, 18, { color: c.ink, fontWeight: 700 })}>22</span>
              <span style={body(k, 11, { color: c.muted })}>Member events a year</span>
            </KCard>
            <KCard k={k} pad={14} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <span style={num(k, 18, { color: c.ink, fontWeight: 700 })}>14</span>
              <span style={body(k, 11, { color: c.muted })}>Cities with ACCESS circles</span>
            </KCard>
          </div>
          <span data-goto="live" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <LiveDot k={k} size={6} />
            <span style={body(k, 12, { color: c.muted })}>Members are watching Closing Bell from the studio floor right now —</span>
            <span style={body(k, 12, { color: c.accent, fontWeight: 600 })}>watch the stream</span>
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------- registration ---------- */

export const CNBC_SCREENS: KitScreenDef[] = [
  { id: 'live', name: 'Live TV', C: LiveScreen },
  { id: 'schedule', name: 'Schedule', C: ScheduleScreen },
  { id: 'markets', name: 'Market wrap', C: MarketsScreen },
  { id: 'access', name: 'ACCESS', C: AccessScreen },
];
