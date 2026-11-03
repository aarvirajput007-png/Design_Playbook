/**
 * Final design · AI on the Moneycontrol website · Direction A (hybrid), built by Jules.
 * Composed from intent first (what each region must do, as an Iris technique), then the
 * Moneycontrol kit's tokens and components. Every pin marks a region with data-pin and says, in
 * plain words, what you see, why it works for this brief, and where it could go wrong.
 * Example content (prices, filings, headlines) is illustrative, like the kit's own screens.
 */
import type { ReactNode } from 'react';
import { Clock, CornerDownLeft, Crown, Lock, Plus, RefreshCw, Sparkles, Zap } from 'lucide-react';
import type { Kit } from '../../styles/kits';
import { KBadge, KButton, KCard } from '../../styles/KitHero';
import { SCREEN_H, SCREEN_W } from '../../styles/KitScreens';
import { IndexStrip, MCNav, StockScreen, RIL_1D, RIL_HI, RIL_LO, RangeBar, StatCell, Tri, body, display, gainOf, lineD, lossOf, num } from '../../styles/screens-moneycontrol';
import type { FinalDesign } from './types';

/* ---------- the AI card, in every state ---------- */

type CardState = 'ready' | 'loading' | 'stale' | 'empty' | 'advice' | 'locked' | 'error';

const BULLETS: [string, number][] = [
  ['Q2 refining margins beat estimates in yesterday’s BSE filing.', 1],
  ['Jio’s prepaid tariff rise of ~10% takes effect from 1 Nov.', 2],
  ['Part of the move is the market: NIFTY 50 is up 0.9% today.', 3],
];

function Cite({ k, n }: { k: Kit; n: number }) {
  return <span style={{ display: 'inline-grid', placeItems: 'center', minWidth: 16, height: 16, borderRadius: 4, border: `1px solid ${k.colors.border}`, background: k.colors.raised, ...num(k, 9.5, { color: k.colors.primary, fontWeight: 700 }), marginLeft: 5, verticalAlign: 2 }}>{n}</span>;
}

function AiLabel({ k, title }: { k: Kit; title: string }) {
  const c = k.colors;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, height: 20, padding: '0 7px', borderRadius: 5, border: `1px solid ${c.primary}`, color: c.primary }}>
        <Sparkles size={11} />
        <span style={body(k, 10, { fontWeight: 700, letterSpacing: '0.08em', color: c.primary })}>AI</span>
      </span>
      <span style={body(k, 11.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.06em' })}>{title}</span>
    </span>
  );
}

function Line({ k, w }: { k: Kit; w: string }) {
  return <span style={{ display: 'block', width: w, height: 10, borderRadius: 4, background: k.colors.raised }} />;
}

export function AiCard({ k, state = 'ready', compact, pins = true }: { k: Kit; state?: CardState; compact?: boolean; pins?: boolean }) {
  const c = k.colors;
  const p = (n: number) => (pins ? { 'data-pin': n } : {});
  const asOf = (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, ...body(k, 11, { color: c.muted }) }}>
      <Clock size={11} /> As of 12:42 IST · 3 sources
    </span>
  );
  return (
    <div {...p(2)} style={{ display: 'flex', flexDirection: 'column', gap: compact ? 9 : 11, background: c.surface, border: `1px solid ${c.border}`, borderLeft: `3px solid ${c.primary}`, borderRadius: k.radius.md, padding: compact ? '13px 14px' : '15px 18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <AiLabel k={k} title="WHY IT’S MOVING" />
        <span style={{ flex: 1 }} />
        {state === 'stale' ? (
          <span {...p(31)} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, ...body(k, 11, { color: c.ink, fontWeight: 600 }) }}>
            <Clock size={12} color={c.accent} /> Prices may have moved since 12:42
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: c.primary }}>
              <RefreshCw size={11} /> Refresh
            </span>
          </span>
        ) : (
          !compact && (
            <span style={{ display: 'inline-flex', gap: 12, whiteSpace: 'nowrap' }}>
              {asOf}
              <span style={body(k, 11, { color: c.muted })}>Not investment advice · Report an error</span>
            </span>
          )
        )}
      </div>
      {state === 'loading' ? (
        <div {...p(30)} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={body(k, 12.5, { color: c.muted })}>Reading today’s filings and news…</span>
          <Line k={k} w="92%" />
          <Line k={k} w="80%" />
          <Line k={k} w="64%" />
        </div>
      ) : state === 'empty' ? (
        <div {...p(32)} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={display(k, 15.5, { color: c.ink, lineHeight: 1.3 })}>No single driver today.</span>
          <span style={body(k, 12.5, { color: c.muted, lineHeight: 1.5 })}>RELIANCE moved with the market: NIFTY 50 is up 0.9%. We’ll explain here when there’s company news.</span>
        </div>
      ) : state === 'error' ? (
        <div {...p(35)} style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          <span style={body(k, 13, { color: c.ink, lineHeight: 1.45 })}>Couldn’t load the summary. The price and chart are live and unaffected.</span>
          <span style={{ alignSelf: 'flex-start' }}>
            <KButton k={k} kind="secondary" size="sm" icon={<RefreshCw size={13} />}>
              Try again
            </KButton>
          </span>
        </div>
      ) : state === 'advice' ? (
        <div {...p(33)} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ alignSelf: 'flex-end', background: c.raised, borderRadius: 10, padding: '6px 10px', ...body(k, 12, { color: c.ink }) }}>Should I buy more?</span>
          <span style={body(k, 12.5, { color: c.ink, lineHeight: 1.5 })}>I can’t recommend buying or selling. What’s known today: margins beat estimates<Cite k={k} n={1} /> and tariffs rise from 1 Nov<Cite k={k} n={2} />.</span>
          <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {['Compare with peers', 'Analyst targets · Pro'].map((t) => (
              <span key={t} style={{ height: 26, display: 'inline-flex', alignItems: 'center', padding: '0 10px', borderRadius: 999, border: `1px solid ${c.border}`, ...body(k, 11.5, { color: c.primary, fontWeight: 600 }) }}>{t}</span>
            ))}
          </span>
        </div>
      ) : (
        <>
          <span {...p(4)} style={display(k, compact ? 15 : 17, { color: c.ink, lineHeight: 1.25 })}>Why RELIANCE is up 1.24% today</span>
          <ul {...p(6)} style={{ display: 'flex', flexDirection: 'column', gap: 6, margin: 0, padding: 0, listStyle: 'none' }}>
            {BULLETS.slice(0, compact ? 2 : 3).map(([t, n], i) => (
              <li key={n} style={{ display: 'flex', gap: 8, ...body(k, compact ? 12 : 13, { color: c.ink, lineHeight: 1.45 }) }}>
                <span style={{ color: c.muted }}>•</span>
                {state === 'locked' && i === 2 ? (
                  <span {...p(34)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: c.muted }}>
                    <Lock size={12} /> Segment model view: retail vs O2C contribution
                    <span style={{ color: c.primary, fontWeight: 600 }}>Unlock with Pro</span>
                  </span>
                ) : (
                  <span>
                    {t}
                    <Cite k={k} n={n} />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      {!compact && state !== 'loading' && state !== 'error' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, borderTop: `1px solid ${c.border}`, paddingTop: 10 }}>
          <span {...p(5)} style={{ flex: 1, maxWidth: 340, minWidth: 220, whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: 7, height: 32, padding: '0 11px', borderRadius: k.radius.button, border: `1px solid ${c.border}`, background: c.bg }}>
            <Sparkles size={13} color={c.primary} />
            <span style={body(k, 12.5, { color: c.muted })}>Ask about RELIANCE…</span>
          </span>
          {['What did Q2 say?', 'Compare with peers'].map((t) => (
            <span key={t} style={{ height: 28, whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', padding: '0 10px', borderRadius: 999, border: `1px solid ${c.border}`, ...body(k, 11.5, { color: c.ink, fontWeight: 600 }) }}>{t}</span>
          ))}
        </div>
      )}
      {compact && <span style={body(k, 10, { color: c.muted })}>12:42 IST · Not investment advice</span>}
    </div>
  );
}

/* ---------- 1 · stock page ---------- */

function StockHeader({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '16px 32px 0' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
          <span style={display(k, 25, { color: c.ink })}>RELIANCE</span>
          <KBadge k={k} tone="neutral">NSE</KBadge>
        </span>
        <span style={body(k, 12.5, { color: c.muted })}>Reliance Industries Ltd · Refineries & Oil</span>
      </div>
      <span style={{ flex: 1 }} />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3 }}>
        <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 10 }}>
          <span style={num(k, 30, { color: c.ink, fontWeight: 700 })}>₹2,912.40</span>
          <Tri k={k} up text="+35.65 (+1.24%)" size={15} />
        </span>
        <span style={body(k, 11.5, { color: c.muted })}>As on 29 Oct 2026, 12:42 IST</span>
      </div>
      <span data-pin={1} style={{ display: 'flex', gap: 8 }}>
        <KButton k={k} kind="secondary" size="sm" icon={<Plus size={14} />}>
          Watchlist
        </KButton>
        <KButton k={k} size="sm" style={{ background: gainOf(k) }}>
          Buy
        </KButton>
        <KButton k={k} kind="secondary" size="sm" style={{ color: lossOf(k), borderColor: lossOf(k) }}>
          Sell
        </KButton>
      </span>
    </div>
  );
}

function Tabs({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', gap: 26, padding: '10px 32px 0', borderBottom: `1px solid ${c.border}` }}>
      {['Overview', 'Forum', 'Technicals', 'F&O'].map((t) => (
        <span key={t} style={{ padding: '6px 2px 9px', borderBottom: `2.5px solid ${t === 'Overview' ? c.primary : 'transparent'}`, ...body(k, 14, { color: t === 'Overview' ? c.primary : c.muted, fontWeight: t === 'Overview' ? 700 : 500, lineHeight: 1 }) }}>{t}</span>
      ))}
    </div>
  );
}

function Chart({ k, h }: { k: Kit; h: number }) {
  const c = k.colors;
  const w = 760;
  const d = lineD(RIL_1D, w, h, 6, RIL_LO, RIL_HI);
  return (
    <KCard k={k} pad={14} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, minHeight: 0 }}>
      <div style={{ display: 'flex', gap: 6 }}>
        {['1D', '5D', '1M', '6M', '1Y', '5Y'].map((t, i) => (
          <span key={t} style={{ display: 'inline-flex', alignItems: 'center', height: 24, padding: '0 10px', borderRadius: 999, background: i === 0 ? c.primary : 'transparent', border: `1px solid ${i === 0 ? c.primary : c.border}`, ...num(k, 11, { color: i === 0 ? c.onPrimary : c.muted, fontWeight: 700 }) }}>{t}</span>
        ))}
      </div>
      <div style={{ flex: 1, position: 'relative', minHeight: 0 }}>
        <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <path d={d} fill="none" stroke={gainOf(k)} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      </div>
    </KCard>
  );
}

function ProCard({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <KCard k={k} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 9, background: c.glow, minHeight: 0 }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        <span style={{ width: 28, height: 28, borderRadius: 8, background: c.surface, display: 'grid', placeItems: 'center', color: c.accent }}>
          <Crown size={14} />
        </span>
        <span style={body(k, 13, { color: c.ink, fontWeight: 800 })}>MONEYCONTROL PRO</span>
      </span>
      <span style={display(k, 16.5, { color: c.ink, lineHeight: 1.25 })}>RIL earnings decoded: what the street missed in retail and Jio ARPU</span>
      <span style={body(k, 12.5, { color: c.muted, lineHeight: 1.45 })}>14-page deep dive with segment models, capex math and a 12-month price scenario grid. Written by our research desk, not AI.</span>
      <span style={{ flex: 1 }} />
      <span style={{ display: 'inline-flex' }}>
        <KButton k={k} size="sm" icon={<Zap size={13} />}>
          Go Pro · ₹99/mo
        </KButton>
      </span>
    </KCard>
  );
}

function StockAi({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <MCNav k={k} active="Markets" />
      <IndexStrip k={k} />
      <StockHeader k={k} />
      <Tabs k={k} />
      <div style={{ flex: 1, display: 'flex', gap: 16, padding: '20px 32px 22px', minHeight: 0 }}>
        <div style={{ flex: 1.65, display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
          <AiCard k={k} />
          <Chart k={k} h={200} />
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
          <KCard k={k} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span style={body(k, 11.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.07em' })}>DAY & VALUATION</span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <StatCell k={k} label="Open" value="2,884.00" />
              <StatCell k={k} label="Prev close" value="2,876.75" />
              <StatCell k={k} label="Volume" value="48.2L" />
              <StatCell k={k} label="Mkt cap" value="₹19.71L cr" />
              <StatCell k={k} label="P/E" value="27.4" />
              <StatCell k={k} label="Div yield" value="0.34%" />
            </div>
            <RangeBar k={k} lo="2,869.10" hi="2,918.75" pos={87} />
          </KCard>
          <div data-pin={3} style={{ flex: 1, display: 'flex', minHeight: 0 }}>
            <ProCard k={k} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 2 · follow-up answer ---------- */

function Followup({ k }: { k: Kit }) {
  const c = k.colors;
  const src = [
    ['1', 'BSE filing · Q2 FY27 results', 'Yesterday, 18:05'],
    ['2', 'Reliance Jio · press release', '28 Oct, 10:30'],
    ['3', 'Moneycontrol · Markets live', 'Today, 12:40'],
  ];
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, filter: 'saturate(0.6)' }}>
        <StockAiStatic k={k} />
      </div>
      <div data-pin={5} style={{ position: 'absolute', inset: 0, background: 'rgba(19,34,46,0.42)' }} />
      <div data-pin={1} style={{ position: 'absolute', left: 280, top: 92, width: 720, background: c.surface, borderRadius: 14, boxShadow: '0 30px 70px -20px rgba(19,34,46,0.55)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 18px', borderBottom: `1px solid ${c.border}` }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', height: 24, padding: '0 9px', borderRadius: 6, background: c.raised, ...body(k, 11.5, { color: c.ink, fontWeight: 700 }) }}>RELIANCE</span>
          <span style={body(k, 15, { color: c.ink, fontWeight: 600 })}>What did Q2 say about Jio?</span>
          <span style={{ flex: 1 }} />
          <span style={{ ...body(k, 10.5, { color: c.muted }), border: `1px solid ${c.border}`, borderRadius: 4, padding: '1px 5px' }}>Esc</span>
        </div>
        <div data-pin={2} style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '16px 18px' }}>
          <AiLabel k={k} title="ANSWER · AS OF 12:42 IST" />
          <span style={body(k, 14, { color: c.ink, lineHeight: 1.6 })}>
            Jio’s average revenue per user rose to ₹212, up 4% on the quarter<Cite k={k} n={1} />, helped by more 5G users moving to higher plans. The ~10% prepaid tariff rise announced on 28 Oct takes effect from 1 Nov, so it isn’t in these numbers yet<Cite k={k} n={2} />. Subscriber additions slowed to 4.1 million<Cite k={k} n={1} />.
          </span>
        </div>
        <div data-pin={3} style={{ display: 'flex', flexDirection: 'column', gap: 0, margin: '0 18px', border: `1px solid ${c.border}`, borderRadius: 10 }}>
          {src.map(([n, t, d], i) => (
            <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderTop: i ? `1px solid ${c.border}` : 'none' }}>
              <Cite k={k} n={Number(n)} />
              <span style={body(k, 12.5, { color: c.ink })}>{t}</span>
              <span style={{ flex: 1 }} />
              <span style={body(k, 11, { color: c.muted })}>{d}</span>
            </div>
          ))}
        </div>
        <div data-pin={4} style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '14px 18px 16px' }}>
          <span style={{ display: 'flex', gap: 6 }}>
            {['How did refining do?', 'Who are the peers?', 'What changes on 1 Nov?'].map((t) => (
              <span key={t} style={{ height: 28, display: 'inline-flex', alignItems: 'center', padding: '0 11px', borderRadius: 999, border: `1px solid ${c.border}`, ...body(k, 12, { color: c.ink, fontWeight: 600 }) }}>{t}</span>
            ))}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, height: 40, padding: '0 8px 0 12px', borderRadius: k.radius.button, border: `1.5px solid ${c.primary}` }}>
            <Sparkles size={14} color={c.primary} />
            <span style={body(k, 13, { color: c.muted })}>Ask something else about RELIANCE</span>
            <span style={{ flex: 1 }} />
            <span style={{ width: 28, height: 28, borderRadius: 7, background: c.primary, display: 'grid', placeItems: 'center', color: c.onPrimary }}>
              <CornerDownLeft size={14} />
            </span>
          </span>
          <span style={body(k, 10.5, { color: c.muted })}>Not investment advice. Answers use Moneycontrol news and exchange filings · Report an error</span>
        </div>
      </div>
    </div>
  );
}

/** the stock page without its own pins, as a backdrop */
function StockAiStatic({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <MCNav k={k} active="Markets" />
      <IndexStrip k={k} />
      <div style={{ padding: '16px 32px 0', ...display(k, 25, { color: c.ink }) }}>RELIANCE</div>
      <Tabs k={k} />
      <div style={{ display: 'flex', gap: 16, padding: '20px 32px' }}>
        <div style={{ flex: 1.65 }}>
          <AiCard k={k} pins={false} />
        </div>
        <div style={{ flex: 1, height: 300 }}>
          <ProCard k={k} />
        </div>
      </div>
    </div>
  );
}

/* ---------- 3 · states ---------- */

function States({ k }: { k: Kit }) {
  const c = k.colors;
  const cells: [CardState, string, number][] = [
    ['loading', 'Loading', 30],
    ['stale', 'Stale data', 31],
    ['empty', 'Nothing notable', 32],
    ['advice', 'Asked for advice', 33],
    ['locked', 'Pro content in a bullet', 34],
    ['error', 'Couldn’t load', 35],
  ];
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, background: c.bg, padding: '34px 40px', display: 'flex', flexDirection: 'column', gap: 22, overflow: 'hidden' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={display(k, 24, { color: c.ink })}>Every state of the AI card</span>
        <span style={body(k, 13, { color: c.muted })}>Same card, same place, same size. The page around it never waits on the AI.</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 22 }}>
        {cells.map(([s, label, n]) => (
          <div key={s} data-pin={n - 29} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={body(k, 11.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.07em' })}>{label.toUpperCase()}</span>
            <AiCard k={k} state={s} compact pins={false} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- 4 · mobile web ---------- */

function Phone({ k, children, label }: { k: Kit; children: ReactNode; label: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <div style={{ width: 340, height: 690, borderRadius: 38, background: '#0f1720', padding: 10, boxShadow: '0 24px 50px -24px rgba(19,34,46,0.5)' }}>
        <div style={{ width: '100%', height: '100%', borderRadius: 29, overflow: 'hidden', position: 'relative', background: k.colors.bg, display: 'flex', flexDirection: 'column' }}>{children}</div>
      </div>
      <span style={body(k, 12, { color: k.colors.muted, fontWeight: 600 })}>{label}</span>
    </div>
  );
}

function MobileTop({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <>
      <div style={{ height: 44, display: 'flex', alignItems: 'center', padding: '0 14px', background: c.primary }}>
        <span style={body(k, 15, { color: c.onPrimary, fontWeight: 800 })}>moneycontrol</span>
      </div>
      <div style={{ padding: '12px 14px 8px', display: 'flex', flexDirection: 'column', gap: 3 }}>
        <span style={display(k, 19, { color: c.ink })}>RELIANCE</span>
        <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 8 }}>
          <span style={num(k, 22, { color: c.ink, fontWeight: 700 })}>₹2,912.40</span>
          <Tri k={k} up text="+1.24%" size={12} />
        </span>
      </div>
      <div style={{ height: 92, margin: '0 14px', position: 'relative' }}>
        <svg viewBox="0 0 300 92" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <path d={lineD(RIL_1D, 300, 92, 4, RIL_LO, RIL_HI)} fill="none" stroke={gainOf(k)} strokeWidth="2" />
        </svg>
      </div>
    </>
  );
}

function TradeBar({ k }: { k: Kit }) {
  return (
    <div data-pin={2} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, display: 'flex', gap: 8, padding: 12, background: k.colors.surface, borderTop: `1px solid ${k.colors.border}` }}>
      <span style={{ flex: 1, display: 'flex' }}>
        <KButton k={k} size="sm" style={{ background: gainOf(k), width: '100%', justifyContent: 'center' }}>
          Buy
        </KButton>
      </span>
      <span style={{ flex: 1, display: 'flex' }}>
        <KButton k={k} kind="secondary" size="sm" style={{ color: lossOf(k), borderColor: lossOf(k), width: '100%', justifyContent: 'center' }}>
          Sell
        </KButton>
      </span>
    </div>
  );
}

function Mobile({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, background: c.raised, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 80 }}>
      <Phone k={k} label="Stock page · the card under the chart">
        <MobileTop k={k} />
        <div data-pin={1} style={{ padding: '12px 14px' }}>
          <AiCard k={k} compact pins={false} />
        </div>
        <TradeBar k={k} />
      </Phone>
      <Phone k={k} label="Follow-up · a bottom sheet, page still visible">
        <MobileTop k={k} />
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(19,34,46,0.4)' }} />
        <div data-pin={3} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 470, background: c.surface, borderRadius: '18px 18px 0 0', display: 'flex', flexDirection: 'column', gap: 10, padding: '8px 16px 16px' }}>
          <span data-pin={4} style={{ alignSelf: 'center', width: 40, height: 4, borderRadius: 4, background: c.border, margin: '2px 0 6px' }} />
          <AiLabel k={k} title="RELIANCE · Q2 AND JIO" />
          <span style={body(k, 13, { color: c.ink, lineHeight: 1.55 })}>
            Jio’s revenue per user rose to ₹212, up 4% on the quarter<Cite k={k} n={1} />. The ~10% tariff rise starts on 1 Nov, so it isn’t in these numbers yet<Cite k={k} n={2} />.
          </span>
          <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {['How did refining do?', 'Who are the peers?'].map((t) => (
              <span key={t} style={{ height: 28, display: 'inline-flex', alignItems: 'center', padding: '0 10px', borderRadius: 999, border: `1px solid ${c.border}`, ...body(k, 11.5, { color: c.ink, fontWeight: 600 }) }}>{t}</span>
            ))}
          </span>
          <span style={{ flex: 1 }} />
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, height: 42, padding: '0 8px 0 12px', borderRadius: k.radius.button, border: `1.5px solid ${c.primary}` }}>
            <Sparkles size={14} color={c.primary} />
            <span style={body(k, 12.5, { color: c.muted })}>Ask about RELIANCE</span>
          </span>
          <span style={body(k, 10, { color: c.muted })}>Not investment advice · Report an error</span>
        </div>
      </Phone>
    </div>
  );
}

/* ---------- the design record ---------- */

export const MC_AI_DESIGN: FinalDesign = {
  kit: 'moneycontrol',
  direction: 'A',
  by: 'jules',
  intents: [
    { op: 'differentiate', text: 'The AI explanation must stand out on the stock page, and must never be mistaken for Pro research or for advice next to Buy and Sell.' },
    { op: 'sequence', text: 'Price → why it moved → ask a follow-up → sources → next question. No step ends in a dead end.' },
    { op: 'infer', text: 'People should understand without being told that this is AI, how fresh it is, where it came from, and that they can ask more.' },
  ],
  screens: [
    {
      id: 'stock',
      name: 'Stock page with “Why it’s moving”',
      short: 'Stock page',
      C: StockAi,
      before: StockScreen,
      changes: {
        added: ['The AI card “Why it’s moving” at the top of the left column: headline, three cited points, as-of time and sources.', 'An “Ask about RELIANCE” field and two factual suggested questions.', 'An outlined AI label and “Not investment advice · Report an error”.'],
        changed: ['The chart is shorter to make room for the card, so the page doesn’t get longer.', 'The Pro card says “Written by our research desk, not AI” to keep the two apart.'],
        kept: ['Header, price, Watchlist / Buy / Sell row and tabs.', 'Day & valuation card.', 'The Pro card’s look and position.'],
      },
      pins: [
        { n: 1, tech: 'proximity', what: 'Watchlist, Buy and Sell stay in the header row; the AI card starts below the tabs, a full band away.', why: 'Things close together read as one group. Kept apart, the explanation can’t read as a reason to press Buy.', against: 'Too far and people may not connect the card to the price at all; it still sits directly under it.' },
        { n: 2, tech: 'common-region', what: 'The AI content lives in one bordered card with a blue left rule and its own label.', why: 'One region says “all of this is one thing, the AI summary”, and keeps it separate from the chart and the data.', against: 'Another card on a page already full of cards adds weight; this one replaces chart height instead of adding to the page.' },
        { n: 3, tech: 'similarity', what: 'The Pro card keeps its tinted glow background; the AI card is plain white with a blue rule.', why: 'Things that look alike are assumed to be alike. Looking different, free AI and paid research can’t be confused.', against: 'If the brand later restyles Pro, this distinction has to be kept on purpose.' },
        { n: 4, tech: 'size-hierarchy', what: 'One plain-language headline states the move, the bullets are smaller, and the time and sources are smallest.', why: 'You get the answer in one line before deciding whether to read the detail.', against: 'The headline has to stay factual; a dramatic headline would read as advice.' },
        { n: 5, tech: 'signifier', what: '“Ask about RELIANCE…” is drawn as an input with a cursor-style placeholder, next to two suggested questions.', why: 'It looks like something you can type into, so nobody needs to be told follow-ups exist.', against: 'Suggested questions shape what people ask; they’re factual on purpose, and “Should I buy?” is gone.' },
        { n: 6, tech: 'familiar-convention', what: 'Each bullet ends with a small numbered source marker.', why: 'Numbered citations are how news and AI search already show sources, so people know to check them.', against: 'Citations only build trust if they open the real source; a dead link does the opposite.' },
      ],
    },
    {
      id: 'followup',
      name: 'Follow-up answer, scoped to the stock',
      short: 'Follow-up',
      C: Followup,
      changes: { added: ['A command-bar answer panel for one stock: answer, sources with times, next questions, a field to ask more.'], changed: [], kept: ['The stock page stays behind it and comes back on Esc.'] },
      pins: [
        { n: 1, tech: 'familiar-convention', what: 'The answer opens in a command-bar panel: the question on top with the stock as a scope chip, Esc to close.', why: 'It behaves like the search and command palettes people already use, so there’s nothing new to learn.', against: 'It covers the page; that’s fine for a question, but it must never open by itself.' },
        { n: 2, tech: 'reading-path', what: 'Question, then the answer as one paragraph with source numbers, then the sources, then what to ask next.', why: 'The panel reads top to bottom in the order you need it: answer first, proof second, next step last.', against: 'A long answer pushes the sources down; answers are kept short by design.' },
        { n: 3, tech: 'aesthetic-trust', what: 'Each source has its name and the exact time it was published.', why: 'Seeing a BSE filing from yesterday evening tells you how current and how official the answer is.', against: 'If sources are missing or old, the panel must say so instead of hiding it.' },
        { n: 4, tech: 'peak-end', what: 'The panel ends with follow-up questions and an open field, plus “Report an error”.', why: 'The end of an exchange is what people remember. Here it always offers a next step, never “that’s all”.', against: 'Every follow-up is open-ended input; compliance has to test refusals here at full coverage.' },
        { n: 5, tech: 'elevation', what: 'The stock page dims and desaturates behind the raised panel.', why: 'The panel is clearly on top and temporary; the page is still there when you close it.', against: 'Dimming hides the live price while you read; the answer states its own as-of time for that reason.' },
      ],
    },
    {
      id: 'states',
      name: 'Every state of the AI card',
      short: 'States',
      C: States,
      changes: { added: ['Loading, stale, quiet-day, advice-asked, Pro-locked and error versions of the card, all the same size and place.'], changed: [], kept: [] },
      pins: [
        { n: 1, tech: 'instant-feedback', what: 'While loading, the card says what it’s doing (“Reading today’s filings and news…”) over skeleton lines.', why: 'Immediate feedback tells people it’s working, so they don’t wonder whether the card is broken.', against: 'If it takes more than a few seconds, show the price-driven fallback instead of waiting forever.' },
        { n: 2, tech: 'status-colour', what: 'Stale data shows an amber clock icon and the words “Prices may have moved since 12:42”, with Refresh.', why: 'Icon plus words: the warning works without colour, and amber is never the only signal.', against: 'If it’s shown too often, people stop noticing it; one stale threshold everywhere.' },
        { n: 3, tech: 'empty-guidance', what: 'On a quiet day: “No single driver today. RELIANCE moved with the market.”', why: 'An honest empty state still answers the question, instead of inventing a reason.', against: 'If it appears most days, the card isn’t earning its space and the pilot should say so.' },
        { n: 4, tech: 'peak-end', what: 'Asked “Should I buy more?”, it declines, gives what’s known with sources, and offers two next steps.', why: 'A refusal that offers a way forward doesn’t become the worst moment of the visit.', against: 'Next steps must stay factual; “Analyst targets” is Pro and labelled as such.' },
        { n: 5, tech: 'progressive-disclosure', what: 'A Pro-only bullet shows its title with a lock and “Unlock with Pro”, never its content.', why: 'Free users see that depth exists without Pro research leaking into the free card.', against: 'Too many locked lines turn a helpful card into an ad; at most one per card.' },
        { n: 6, tech: 'signifier', what: 'If the summary fails, it says so plainly and shows a Try again button; the price is unaffected.', why: 'A visible button says exactly what you can do; the reassurance keeps trust in the rest of the page.', against: 'Retrying a failing service repeatedly costs money; back off after two tries.' },
      ],
    },
    {
      id: 'mobile',
      name: 'Mobile web',
      short: 'Mobile web',
      C: Mobile,
      changes: { added: ['The compact card (two points) under the chart.', 'The follow-up as a bottom sheet with a grab handle.'], changed: [], kept: ['Buy / Sell in the sticky bottom bar.'] },
      pins: [
        { n: 1, tech: 'proximity', what: 'The card sits under the chart, and Buy / Sell live in the sticky bar at the very bottom.', why: 'On a small screen the explanation and the trade buttons are as far apart as the screen allows.', against: 'The card pushes news further down; it’s the compact version, two bullets only.' },
        { n: 2, tech: 'one-primary', what: 'The sticky bar holds only Buy and Sell, the page’s own primary actions.', why: 'The AI never competes with the trade actions for the bottom of the screen.', against: 'When the sheet opens, the bar is covered; that’s intended while you read.' },
        { n: 3, tech: 'peek', what: 'The follow-up opens as a bottom sheet with the stock still visible above it.', why: 'You can see you haven’t left the page, so closing it is obviously safe.', against: 'A tall sheet hides most of the page; it stops at about two thirds of the screen.' },
        { n: 4, tech: 'signifier', what: 'A grab handle at the top of the sheet.', why: 'The handle says “drag me down to close” without words.', against: 'Some people don’t know the gesture; the sheet also closes on tapping outside or Back.' },
      ],
    },
  ],
  handover: {
    served: [
      'Differentiate: the card is its own region (common region), looks unlike Pro (similarity) and sits away from the trade row (proximity).',
      'Sequence: headline → bullets → ask; question → answer → sources → next question; no state ends without a next step.',
      'Infer: AI label, as-of time, numbered sources and an input that looks typeable.',
    ],
    open: [
      'q1 still decides what the pilot measures; nothing here is success-tested until the PM sets a metric and kill rule.',
      'Q4 data rights and freshness: citations and as-of times assume licensed, timely feeds.',
      'Compliance has to review the follow-up field as open-ended input, with refusal tests at full coverage.',
      'Pilot scope is the stock page only; watchlist, portfolio and article stay as they are.',
    ],
  },
  components: [
    { component: 'ai-summary', verdict: 'adapt', reason: 'Adds the as-of time, numbered sources, stale, empty, locked-bullet and error states the library variants don’t have.' },
    { component: 'ai-command-bar', verdict: 'adapt', reason: 'Variant 3 scoped to one stock: scope chip, no history, Esc closes.' },
    { component: 'ai-citations', verdict: 'reuse', reason: 'Numbered markers and a source list with publisher and time.' },
    { component: 'ai-suggestions', verdict: 'reuse', reason: 'Factual follow-ups only; the advice chip is removed.' },
    { component: 'ai-composer', verdict: 'reuse', reason: 'Single-line, stock-scoped; unscripted questions are logged for the pilot.' },
    { component: 'bottom-sheet', verdict: 'reuse', reason: 'Mobile follow-up, stops at two thirds of the screen.' },
    { component: 'skeleton', verdict: 'reuse', reason: 'Loading state of the card.' },
    { component: 'badge', verdict: 'adapt', reason: 'The outlined “AI” label, kept unlike the Pro badge.' },
  ],
};
