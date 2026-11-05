/**
 * Final design · AI on the Moneycontrol website · Direction A (hybrid), built by Jules.
 * Composed from intent first (what each region must do, as an Iris technique), then the
 * Moneycontrol kit's tokens and components. Every pin marks a region with data-pin and says, in
 * plain words, what you see, why it works for this brief, and where it could go wrong.
 * Example content (prices, filings, headlines) is illustrative, like the kit's own screens.
 */
import type { ReactNode } from 'react';
import { BookOpen, Clock, CornerDownLeft, ExternalLink, Lock, Minus, RefreshCw, Sparkles, X } from 'lucide-react';
import type { Kit } from '../../styles/kits';
import { KButton } from '../../styles/KitHero';
import { SCREEN_H, SCREEN_W } from '../../styles/KitScreens';
import { StockScreen, RIL_1D, RIL_HI, RIL_LO, Tri, body, display, gainOf, lineD, lossOf, num } from '../../styles/screens-moneycontrol';
import type { FinalDesign } from './types';

/* ---------- the AI card, in every state ---------- */

type CardState = 'ready' | 'loading' | 'stale' | 'empty' | 'advice' | 'locked' | 'error';

const BULLETS: [string, number][] = [
  ['Q2 refining margins beat estimates in yesterday’s BSE filing.', 1],
  ['Jio’s prepaid tariff rise of ~10% takes effect from 1 Nov.', 2],
  ['Part of the move is the market: NIFTY 50 is up 0.9% today.', 3],
];

/** the three sources behind BULLETS, by citation number: what the sources dialog lists */
const SOURCES: { n: number; title: string; publisher: string; date: string }[] = [
  { n: 1, title: 'Q2 FY27 results: refining margins ahead of estimates', publisher: 'BSE filing', date: 'Yesterday, 18:05' },
  { n: 2, title: 'Jio raises prepaid tariffs by about 10% from 1 November', publisher: 'Reliance Jio · press release', date: '28 Oct, 10:30' },
  { n: 3, title: 'Markets live: NIFTY 50 up 0.9% at noon', publisher: 'Moneycontrol', date: 'Today, 12:40' },
];

/** a kit hex at an opacity, as rgba so the Board export keeps it (it reads rgba, not color-mix) */
const tint = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1, 7), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

function Cite({ k, n, big }: { k: Kit; n: number; /** the row marker in the sources dialog: 24px, 12px type, kit radius */ big?: boolean }) {
  if (big) return <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, minWidth: 24, height: 24, borderRadius: k.radius.sm, border: `1px solid ${k.colors.border}`, background: k.colors.raised, ...num(k, 12, { color: k.colors.primary, fontWeight: 700 }) }}>{n}</span>;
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
          <span {...p(7)} style={{ alignSelf: 'flex-start' }}>
            <KButton k={k} kind="secondary" size="sm" icon={<BookOpen size={13} />} style={{ background: c.surface }}>
              View sources
            </KButton>
          </span>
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

/* ---------- 1 · stock page, untouched, with a floating Ask AI ---------- */

/** the floating entry point: bottom-right, out of the trade row, with a one-time hint */
function Fab({ k, hint }: { k: Kit; hint?: boolean }) {
  const c = k.colors;
  return (
    <div style={{ position: 'absolute', right: 28, bottom: 28, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
      {hint && (
        <div data-pin={2} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, maxWidth: 300, background: c.surface, border: `1px solid ${c.border}`, borderRadius: 12, padding: '11px 12px 11px 14px', boxShadow: '0 12px 30px -12px rgba(19,34,46,0.35)' }}>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <span style={body(k, 13, { color: c.ink, fontWeight: 600, lineHeight: 1.35 })}>Why is RELIANCE up 1.24% today?</span>
            <span style={body(k, 11.5, { color: c.muted })}>Ask AI, with sources from filings and news.</span>
          </span>
          <X size={14} color={c.muted} style={{ flexShrink: 0, marginTop: 2 }} />
        </div>
      )}
      <span data-pin={1} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 46, padding: '0 18px 0 14px', borderRadius: 999, background: c.primary, color: c.onPrimary, boxShadow: '0 14px 30px -10px rgba(11,90,165,0.55)' }}>
        <Sparkles size={17} />
        <span style={body(k, 14, { color: c.onPrimary, fontWeight: 700 })}>Ask AI</span>
      </span>
    </div>
  );
}

function StockFab({ k }: { k: Kit }) {
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, position: 'relative', overflow: 'hidden' }}>
      <div data-pin={3} style={{ position: 'absolute', inset: 0 }}>
        <StockScreen k={k} />
      </div>
      <Fab k={k} hint />
    </div>
  );
}

/* ---------- 2 · the side drawer chat ---------- */

function Chip({ k, children }: { k: Kit; children: ReactNode }) {
  return <span style={{ height: 28, display: 'inline-flex', alignItems: 'center', whiteSpace: 'nowrap', padding: '0 11px', borderRadius: 999, border: `1px solid ${k.colors.border}`, ...body(k, 12, { color: k.colors.ink, fontWeight: 600 }) }}>{children}</span>;
}

function Drawer({ k }: { k: Kit }) {
  const c = k.colors;
  const src: [number, string, string][] = [
    [1, 'BSE filing · Q2 FY27 results', 'Yesterday, 18:05'],
    [2, 'Reliance Jio · press release', '28 Oct, 10:30'],
    [3, 'Moneycontrol · Markets live', 'Today, 12:40'],
  ];
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, position: 'relative', overflow: 'hidden' }}>
      <div data-pin={6} style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: SCREEN_W - 430 }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          <StockScreen k={k} />
        </div>
      </div>
      <div data-pin={1} style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 430, background: c.surface, borderLeft: `1px solid ${c.border}`, boxShadow: '-24px 0 50px -30px rgba(19,34,46,0.45)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '16px 18px', borderBottom: `1px solid ${c.border}` }}>
          <AiLabel k={k} title="ASK MONEYCONTROL" />
          <span data-pin={2} style={{ display: 'inline-flex', alignItems: 'center', height: 24, padding: '0 9px', borderRadius: 6, background: c.raised, ...body(k, 11.5, { color: c.ink, fontWeight: 700 }) }}>RELIANCE</span>
          <span style={{ flex: 1 }} />
          <Minus size={17} color={c.muted} />
          <X size={17} color={c.muted} />
        </div>
        <div data-pin={3} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, padding: '18px 18px 0', minHeight: 0 }}>
          <span style={{ alignSelf: 'flex-end', background: c.raised, borderRadius: '14px 14px 4px 14px', padding: '8px 12px', ...body(k, 13, { color: c.ink }) }}>Why is RELIANCE up today?</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={display(k, 16, { color: c.ink, lineHeight: 1.3 })}>Up 1.24%, mostly on results and tariffs</span>
            {BULLETS.map(([t, n]) => (
              <span key={n} style={{ display: 'flex', gap: 8, ...body(k, 13, { color: c.ink, lineHeight: 1.5 }) }}>
                <span style={{ color: c.muted }}>•</span>
                <span>
                  {t}
                  <Cite k={k} n={n} />
                </span>
              </span>
            ))}
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, ...body(k, 11, { color: c.muted }) }}>
              <Clock size={11} /> As of 12:42 IST
            </span>
          </div>
          <div data-pin={4} style={{ display: 'flex', flexDirection: 'column', border: `1px solid ${c.border}`, borderRadius: 10 }}>
            {src.map(([n, t, d], i) => (
              <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 11px', borderTop: i ? `1px solid ${c.border}` : 'none' }}>
                <Cite k={k} n={n} />
                <span style={body(k, 12, { color: c.ink })}>{t}</span>
                <span style={{ flex: 1 }} />
                <span style={body(k, 10.5, { color: c.muted })}>{d}</span>
              </div>
            ))}
          </div>
          <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <Chip k={k}>What did Q2 say about Jio?</Chip>
            <Chip k={k}>Compare with peers</Chip>
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 18 }}>
          <span data-pin={5} style={{ display: 'flex', alignItems: 'center', gap: 8, height: 44, padding: '0 8px 0 12px', borderRadius: k.radius.button, border: `1.5px solid ${c.primary}` }}>
            <Sparkles size={14} color={c.primary} />
            <span style={body(k, 13, { color: c.muted })}>Ask about RELIANCE</span>
            <span style={{ flex: 1 }} />
            <span style={{ width: 30, height: 30, borderRadius: 7, background: c.primary, display: 'grid', placeItems: 'center', color: c.onPrimary }}>
              <CornerDownLeft size={14} />
            </span>
          </span>
          <span style={body(k, 10.5, { color: c.muted })}>Not investment advice. Answers use Moneycontrol news and exchange filings · Report an error</span>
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
      <Phone k={k} label="Stock page as today · Ask AI above the trade bar">
        <MobileTop k={k} />
        <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Line k={k} w="70%" />
          <Line k={k} w="90%" />
          <Line k={k} w="60%" />
        </div>
        <span data-pin={1} style={{ position: 'absolute', right: 14, bottom: 74, display: 'inline-flex', alignItems: 'center', gap: 6, height: 40, padding: '0 14px 0 12px', borderRadius: 999, background: c.primary, color: c.onPrimary, boxShadow: '0 10px 24px -8px rgba(11,90,165,0.55)' }}>
          <Sparkles size={15} />
          <span style={body(k, 13, { color: c.onPrimary, fontWeight: 700 })}>Ask AI</span>
        </span>
        <TradeBar k={k} />
      </Phone>
      <Phone k={k} label="Chat as a tall sheet · the stock peeks above">
        <MobileTop k={k} />
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(19,34,46,0.4)' }} />
        <div data-pin={3} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 560, background: c.surface, borderRadius: '18px 18px 0 0', display: 'flex', flexDirection: 'column', gap: 10, padding: '8px 16px 16px' }}>
          <span data-pin={4} style={{ alignSelf: 'center', width: 40, height: 4, borderRadius: 4, background: c.border, margin: '2px 0 6px' }} />
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AiLabel k={k} title="ASK MONEYCONTROL" />
            <span style={{ flex: 1 }} />
            <X size={16} color={c.muted} />
          </span>
          <span style={{ alignSelf: 'flex-end', background: c.raised, borderRadius: 12, padding: '6px 10px', ...body(k, 12, { color: c.ink }) }}>Why is RELIANCE up today?</span>
          <span style={body(k, 13, { color: c.ink, lineHeight: 1.55 })}>
            Q2 refining margins beat estimates<Cite k={k} n={1} />, and Jio’s ~10% tariff rise starts on 1 Nov<Cite k={k} n={2} />. Part of it is the market: NIFTY 50 is up 0.9%<Cite k={k} n={3} />.
          </span>
          <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <Chip k={k}>What did Q2 say?</Chip>
            <Chip k={k}>Peers</Chip>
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


/* ---------- 5 · the sources dialog over the stock page ---------- */

/** a 20px publisher mark on the meta line: typographic, from kit tokens only (no logos, no new colours) */
function PublisherMark({ k, text }: { k: Kit; text: string }) {
  const c = k.colors;
  return <span aria-hidden="true" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, height: 20, padding: '0 6px', borderRadius: k.radius.sm, border: `1px solid ${c.border}`, background: c.raised, ...body(k, 12, { color: c.ink, fontWeight: 700, lineHeight: 1, letterSpacing: '0.02em' }) }}>{text}</span>;
}

/** the three publishers' marks, by citation number */
const MARKS: Record<number, string> = { 1: 'BSE', 2: 'Jio', 3: 'mc' };

function SourcesDialog({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0 }}>
        <StockScreen k={k} />
      </div>
      <div data-pin={1} data-name="Scrim · Sources" style={{ position: 'absolute', inset: 0, background: tint(c.ink, 0.45), display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
        <div data-pin={2} role="dialog" aria-modal="true" aria-labelledby="mc-sources-title" style={{ width: 640, display: 'flex', flexDirection: 'column', gap: 20, background: c.surface, border: `1px solid ${c.border}`, borderRadius: k.radius.md, padding: 28, boxShadow: k.shadow }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span id="mc-sources-title" style={display(k, 24, { color: c.ink })}>Sources</span>
              <span style={body(k, 16, { color: c.ink, lineHeight: 1.35 })}>Why RELIANCE is up 1.24% today</span>
              <span style={body(k, 14, { color: c.muted })}>As of 12:42 IST</span>
            </div>
            <button type="button" data-pin={5} data-name="Button · Close" aria-label="Close" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 20, height: 20, padding: 0, border: 'none', background: 'transparent', color: c.muted, cursor: 'pointer' }}>
              <X size={20} />
            </button>
          </div>
          <div data-pin={3} style={{ display: 'flex', flexDirection: 'column', border: `1px solid ${c.border}`, borderRadius: k.radius.md }}>
            {SOURCES.map((s, i) => (
              <a key={s.n} href="#" data-name={`Link · ${s.publisher}`} {...(i === 0 ? { 'data-pin': 4 } : {})} style={{ display: 'flex', alignItems: 'center', gap: 16, minHeight: 72, padding: '16px 24px', borderTop: i ? `1px solid ${c.border}` : 'none', textDecoration: 'none', color: c.ink }}>
                <Cite k={k} n={s.n} big />
                <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={body(k, 16, { color: c.ink, fontWeight: 600, lineHeight: 1.35 })}>{s.title}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, ...body(k, 14, { color: c.muted }) }}>
                    <PublisherMark k={k} text={MARKS[s.n]} />
                    {s.publisher} · {s.date}
                  </span>
                </span>
                <ExternalLink size={16} color={c.muted} style={{ flexShrink: 0 }} />
              </a>
            ))}
          </div>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, ...body(k, 12, { color: c.muted }) }}>
            <Clock size={12} /> As of 12:42 IST · Not investment advice
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------- the design record ---------- */

export const MC_AI_DESIGN: FinalDesign = {
  kit: 'moneycontrol',
  direction: 'A',
  by: 'jules',
  intents: [
    { op: 'differentiate', text: 'The stock page stays exactly as it is today. The AI lives off the page, in its own surface, so it can never be mistaken for Pro research or for advice next to Buy and Sell.' },
    { op: 'sequence', text: 'Notice → open → why it moved → sources → next question → close. Every step reachable, none forced.' },
    { op: 'infer', text: 'People should understand without being told that this is AI, which stock it’s about, how fresh it is and where it came from.' },
  ],
  screens: [
    {
      id: 'stock',
      name: 'Stock page as today, with a floating Ask AI',
      short: 'Stock page',
      C: StockFab,
      before: StockScreen,
      changes: {
        added: ['A floating “Ask AI” button, bottom-right.', 'A one-time hint above it with the obvious question: “Why is RELIANCE up 1.24% today?”, dismissable.'],
        changed: [],
        kept: ['The whole page: header, price, Buy / Sell, chart, valuation and the Pro card are untouched.'],
      },
      pins: [
        { n: 1, tech: 'isolation', what: 'One blue “Ask AI” pill floats bottom-right, on its own, away from every other control.', why: 'Alone in a corner it’s easy to find and can’t be confused with Buy, Sell or Pro.', against: 'Floating buttons can cover content at the bottom; it sits over empty card padding and the page scrolls under it.' },
        { n: 2, tech: 'empty-guidance', what: 'A one-time hint asks the question people already have, with a close button.', why: 'People ignore unexplained floating buttons; showing the actual question once turns it into an invitation.', against: 'If it reappears on every visit it becomes nagging; show it once per user, then never.' },
        { n: 3, tech: 'familiar-convention', what: 'Everything else is today’s page, unchanged.', why: 'Regular users find everything where it was, and the only verified complaint (clutter) isn’t made worse.', against: 'People who never open it get nothing; the pilot should measure how many find the button.' },
      ],
    },
    {
      id: 'drawer',
      name: 'Side drawer chat, scoped to the stock',
      short: 'Drawer chat',
      C: Drawer,
      changes: { added: ['A right-side drawer chat for this stock: the answer with sources, follow-up questions and a field to ask more. Minimise or close.'], changed: [], kept: ['The stock page stays visible on the left, live, and comes back in full on close.'] },
      pins: [
        { n: 1, tech: 'common-region', what: 'The whole conversation lives in one drawer on the right edge.', why: 'All the AI lives in one place; the page stays the page. Close it and nothing is left behind.', against: 'It covers the right rail, including the Pro card and any ads there (q8); it only opens when someone asks.' },
        { n: 2, tech: 'signifier', what: 'A “RELIANCE” scope chip in the header.', why: 'You can see what the AI is talking about without being told, and that it won’t drift into other stocks.', against: 'Switching stocks needs a clear rule: the chat follows the page, or starts fresh.' },
        { n: 3, tech: 'reading-path', what: 'Your question, then a one-line answer, three cited points and the as-of time.', why: 'The answer comes first and short; detail and proof follow in reading order.', against: 'Long answers push the sources and field out of view; answers are kept short by design.' },
        { n: 4, tech: 'aesthetic-trust', what: 'Each source with its publisher and exact time.', why: 'A BSE filing from yesterday evening tells you how current and how official the answer is.', against: 'Missing or old sources must be shown as such, never hidden.' },
        { n: 5, tech: 'peak-end', what: 'The drawer always ends in suggested questions and an open field.', why: 'Every exchange ends with a next step, never a dead end.', against: 'It’s open-ended input, so compliance has to test refusals here at full coverage.' },
        { n: 6, tech: 'peek', what: 'The price, chart and Buy / Sell stay visible and live beside the drawer.', why: 'You haven’t left the stock, so reading the answer next to the chart feels safe and connected.', against: 'Buy and Sell are still on screen next to an AI answer; the answer never recommends, and says so.' },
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
      changes: { added: ['An “Ask AI” button floating above the trade bar.', 'The chat as a tall bottom sheet with a grab handle.'], changed: [], kept: ['The stock page and the Buy / Sell bar.'] },
      pins: [
        { n: 1, tech: 'isolation', what: 'The Ask AI pill floats above the sticky Buy / Sell bar, on its own.', why: 'It’s always reachable with a thumb and never mixed in with the trade buttons.', against: 'Two floating layers at the bottom crowd small screens; it hides while scrolling down.' },
        { n: 3, tech: 'peek', what: 'The chat opens as a tall sheet with the stock still visible above it.', why: 'You can see you haven’t left the page, so closing it is obviously safe.', against: 'A tall sheet hides most of the page; it stops below the price.' },
        { n: 4, tech: 'signifier', what: 'A grab handle at the top of the sheet.', why: 'The handle says “drag me down to close” without words.', against: 'Some people don’t know the gesture; there’s also a close button and Back works.' },
      ],
    },
    {
      id: 'sources',
      name: 'The sources dialog, opened from “View sources” on the card',
      short: 'Sources',
      C: SourcesDialog,
      changes: {
        added: ['A quiet “View sources” button under the card’s three points.', 'A dialog over the page listing the three cited sources, each row a link out with its publisher mark, title and date, with a close.'],
        changed: [],
        kept: ['The stock page beneath, dimmed and unchanged; close and it is exactly where it was.'],
      },
      pins: [
        { n: 1, tech: 'isolation', what: 'A dark scrim dims the page and the dialog is the only lit thing on it.', why: 'With everything else dimmed there is nothing to confuse the sources with, and the page is visibly still there behind.', against: 'A modal hides the live price and chart while it is open; it closes on the X, on Esc and on a click outside.' },
        { n: 2, tech: 'progressive-disclosure', what: 'A 640px dialog on white: a 24px “Sources” title, the question it answers on its own line, and the as-of time.', why: 'Sources are the card’s proof; one level down they get the room a 16px marker cannot give them.', against: 'If people rarely open it the card has no visible proof; the numbered markers stay on the card as the short route.' },
        { n: 3, tech: 'aesthetic-trust', what: 'Three rows, one per citation number: the headline, then a publisher mark with the publisher and exact time.', why: 'A BSE filing from yesterday evening next to a press release from last week tells you how current and how official each point is.', against: 'A source list is only as honest as its feed; a missing or stale source is shown as such, never dropped.' },
        { n: 4, tech: 'signifier', what: 'The whole row is the link; a grey outward-arrow icon sits at its right edge and turns blue on hover.', why: 'One big target per source instead of a small label, and the arrow says it leads out without adding a second blue to the dialog.', against: 'Leaving the page loses the AI context; sources open in a new tab.' },
        { n: 5, tech: 'familiar-convention', what: 'A plain 20px × top-right, the same close the drawer uses.', why: 'Where every dialog on the web puts it, so no one has to look for it.', against: 'A close that only works on the X is a trap for keyboard users; Esc and the scrim close it too.' },
      ],
    },
  ],
  handover: {
    served: [
      'Differentiate: the page is untouched; the AI lives only in its own button and drawer, so it can’t read as Pro research or as advice in the trade row.',
      'Sequence: hint → button → drawer → answer → sources → next question → close; every state ends with a next step.',
      'Infer: AI label, stock scope chip, as-of time and numbered sources.',
      'Revised on the owner’s call: the in-page card (the team’s hybrid A) became a floating button and side drawer, closer to B’s module but without B’s change to the main search bar.',
      'Sequence, on the owner’s request: the card’s three points → “View sources” → one dialog with each source’s title, publisher, date and a link out → close.',
    ],
    open: [
      'Discoverability: the pilot must measure how many people find the button; the one-time hint is the bet.',
      'The drawer covers the right rail, including Pro and ad slots (q8); the PM and ad sales need to accept that.',
      'q1 still decides what the pilot measures; no metric or kill rule yet.',
      'Data rights and freshness (q4), and compliance review of open-ended chat with refusal tests at full coverage.',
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
    { component: 'modal', verdict: 'adapt', reason: 'The library Dialog carrying the ai-citations source list instead of a confirmation: a title, three row-links of publisher mark, title and date, a close and the as-of line, over a scrim on the stock page.' },
  ],
};
