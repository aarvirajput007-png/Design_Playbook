/**
 * Final design v3 · AI on the Moneycontrol website · built by Jules from Noor's v3 direction
 * ("Studio · v3 · answer in the drawer").
 *
 * One answer component everywhere (drawer, sheet, every state), one sources control that wears
 * the publishers' real marks, one real stock page that the drawer covers only at the rail, and nothing off the
 * Moneycontrol kit: kit hex only, Inter Tight / IBM Plex Sans / IBM Plex Mono only, whole type
 * sizes ≥ 12, every gap and padding on the 4px grid, radii 6 / 8 / 10 / 14 plus the round pill.
 * Built with flex + gap so every screen pastes into Figma as auto layout; only the pill, the hint,
 * the sheet, the scrim and the dialog are positioned layers.
 * Example content (prices, filings, headlines) is illustrative, like the kit's own screens.
 */
import type { CSSProperties, ReactNode } from 'react';
import { ArrowLeft, ArrowUp, BatteryFull, Bell, Clock, Crown, ExternalLink, Lock, Menu, Plus, RefreshCw, Search, Signal, Sparkles, Wifi, X } from 'lucide-react';
import type { Kit } from '../../styles/kits';
import { SCREEN_H, SCREEN_W } from '../../styles/KitScreens';
import { StockScreen, RIL_1D, RIL_HI, RIL_LO, lineD } from '../../styles/screens-moneycontrol';
import { BrandLogo } from './BrandLogo';
import type { FinalDesign } from './types';

/* ======================================================================== */
/* tokens                                                                   */
/* ======================================================================== */

/** one gap for one job, everywhere (Noor v3 §3) */
const GAP = {
  turn: 32, // question → answer → next question
  bubbleToAnswer: 16,
  statusToTitle: 8,
  titleToPoints: 12,
  point: 12,
  pointsToSources: 16,
  sourcesToChips: 16,
  chip: 8,
  iconLabel: 8,
} as const;
const GUTTER = { drawer: 24, sheet: 16, dialog: 32 } as const;
const DRAWER_W = 432;
const CTRL = 40; // every new AI control
const COMPOSER = 48;
const ICON = { control: 20, inline: 16 } as const;
const STROKE = 1.5;

type Face = 'display' | 'body' | 'mono';
/** type in whole px only: size / line-height / weight / colour */
function tx(k: Kit, face: Face, size: number, lh: number, weight: number, color: string, extra: CSSProperties = {}): CSSProperties {
  const family = face === 'display' ? k.fonts.display.family : face === 'mono' ? k.fonts.mono ?? k.fonts.body.family : k.fonts.body.family;
  return {
    fontFamily: `'${family}', ${face === 'mono' ? 'ui-monospace, monospace' : 'system-ui, sans-serif'}`,
    fontSize: size,
    lineHeight: `${lh}px`,
    fontWeight: weight,
    color,
    letterSpacing: face === 'display' ? `${k.fonts.display.tracking}em` : 0,
    fontVariantNumeric: 'tabular-nums',
    margin: 0,
    ...extra,
  };
}
/** a kit hex at an opacity, as rgba so the Board export keeps it */
const tint = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1, 7), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};
const gain = (k: Kit) => k.colors.gain ?? k.colors.success;
const loss = (k: Kit) => k.colors.loss ?? k.colors.danger;
const SHADOW = {
  pill: '0 8px 24px -8px rgba(11,90,165,0.45)',
  drawer: '-16px 0 40px -24px rgba(19,34,46,0.24)',
  dialog: '0 24px 64px -16px rgba(19,34,46,0.32)',
};
const SCRIM = (k: Kit) => tint(k.colors.ink, 0.45);
/** natural aspect ratio (w / h) of each mark, measured from /api/logos/by/<id>, so a mark never changes size on load */
const MARK_RATIO: Record<string, number> = { bse: 250.1 / 106.77, 'reliance-jio': 1, 'moneycontrol-mark': 652 / 138 };
function Mark({ id, height, alt }: { id: string; height: number; alt: string }) {
  return <BrandLogo id={id} height={height} alt={alt} style={{ width: Math.round(height * (MARK_RATIO[id] ?? 1) * 10) / 10, flexShrink: 0 }} />;
}
const pin = (n?: number) => (n ? { 'data-pin': n } : {});

/* ======================================================================== */
/* content (illustrative)                                                   */
/* ======================================================================== */

type Point = { n: number; text: string };
const POINTS_LONG: Point[] = [
  { n: 1, text: 'Q2 refining margins beat estimates in yesterday’s BSE filing.' },
  { n: 2, text: 'Jio’s prepaid tariff rise of about 10% takes effect from 1 Nov.' },
  { n: 3, text: 'Part of the move is the market: NIFTY 50 is up 0.9% today.' },
];
const POINTS_SHORT: Point[] = [
  { n: 1, text: 'Q2 refining margins beat estimates.' },
  { n: 2, text: 'Jio’s 10% tariff rise starts 1 Nov.' },
  { n: 3, text: 'NIFTY 50 is up 0.9% today.' },
];
const ANSWER_TITLE = 'Up 1.24% on Q2 and Jio tariffs';
const QUESTION = 'Why is RELIANCE up today?';

type Source = { n: number; mark: string; markName: string; title: string; kind: string; date: string };
/** the mark names the publisher, so the meta line says what kind of source it is and when */
const SOURCES: Source[] = [
  { n: 1, mark: 'bse', markName: 'BSE', title: 'Q2 FY27 results: refining margins beat estimates', kind: 'Filing', date: 'Yesterday, 18:05' },
  { n: 2, mark: 'reliance-jio', markName: 'Reliance Jio', title: 'Jio raises prepaid tariffs about 10% from 1 Nov', kind: 'Press release', date: '28 Oct, 10:30' },
  { n: 3, mark: 'moneycontrol-mark', markName: 'Moneycontrol', title: 'Markets live: NIFTY 50 up 0.9% at noon', kind: 'Markets live', date: 'Today, 12:40' },
];
const AS_OF = 'As of 12:42 IST';
const DISCLAIMER = 'AI-generated · Not investment advice ·';

/* ======================================================================== */
/* AI components (one component per job; variants are props)               */
/* ======================================================================== */

/** Badge · AI — 20px, radius 6, outlined primary, 12/700 label */
function AiBadge({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <span data-name="Badge · AI" style={{ display: 'inline-flex', alignItems: 'center', height: 20, boxSizing: 'border-box', padding: '0 8px', borderRadius: k.radius.sm, border: `1px solid ${c.primary}`, flexShrink: 0 }}>
      <span style={tx(k, 'body', 12, 16, 700, c.primary)}>AI</span>
    </span>
  );
}

/** Cite marker — min 20 and hugs, so 10–99 still fit; radius 6, 12/700 primary numeral */
function Marker({ k, n, size = 20 }: { k: Kit; n: number; size?: 20 | 24 }) {
  const c = k.colors;
  return (
    <span data-name="Cite marker" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, minWidth: size, height: size, boxSizing: 'border-box', padding: '0 4px', borderRadius: k.radius.sm, border: `1px solid ${c.border}`, background: c.raised }}>
      <span style={tx(k, 'body', 12, 16, 700, c.primary)}>{n}</span>
    </span>
  );
}

/** 40px secondary button (View sources' sibling): Try again, and anything else secondary */
function SecondaryButton({ k, icon, children, name }: { k: Kit; icon?: ReactNode; children: ReactNode; name: string }) {
  const c = k.colors;
  return (
    <span role="button" data-name={name} style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: GAP.iconLabel, height: CTRL, boxSizing: 'border-box', padding: icon ? '0 16px 0 12px' : '0 16px', borderRadius: k.radius.button, border: `1px solid ${c.border}`, background: c.surface, whiteSpace: 'nowrap' }}>
      {icon}
      <span style={tx(k, 'body', 15, 20, 600, c.ink)}>{children}</span>
    </span>
  );
}

/** 40px icon button: ×, Back, header actions */
function IconButton({ k, label, children }: { k: Kit; label: string; children: ReactNode }) {
  return (
    <span role="button" aria-label={label} data-name={`Icon button · ${label}`} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: CTRL, height: CTRL, flexShrink: 0, borderRadius: k.radius.button, color: k.colors.muted }}>
      {children}
    </span>
  );
}

/** Button · View sources — the signature: the cited publishers' real marks, then the count */
function SourcesButton({ k, sources = SOURCES, p }: { k: Kit; sources?: Source[]; p?: number }) {
  const c = k.colors;
  const shown = sources.slice(0, 3);
  const more = sources.length - shown.length;
  return (
    <span {...pin(p)} role="button" data-name="Button · View sources" style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: 12, height: CTRL, boxSizing: 'border-box', padding: '0 16px 0 12px', borderRadius: k.radius.button, border: `1px solid ${c.border}`, background: c.surface, whiteSpace: 'nowrap' }}>
      <span data-name="Marks" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        {shown.map((s) => (
          <Mark key={s.n} id={s.mark} height={16} alt={s.markName} />
        ))}
        {more > 0 && <span style={tx(k, 'body', 13, 18, 600, c.muted)}>+{more}</span>}
      </span>
      <span style={tx(k, 'body', 15, 20, 600, c.ink)}>View {sources.length} {sources.length === 1 ? 'source' : 'sources'}</span>
    </span>
  );
}

/** Chips · Follow-ups — 40px, radius 8, wrap with 8px gaps, at most 3 */
function Chips({ k, items, p }: { k: Kit; items: string[]; p?: number }) {
  const c = k.colors;
  return (
    <div {...pin(p)} data-name="Chips · Follow-ups" style={{ display: 'flex', flexWrap: 'wrap', gap: GAP.chip }}>
      {items.slice(0, 3).map((t) => (
        <span key={t} role="button" data-name="Chip" style={{ display: 'inline-flex', alignItems: 'center', height: CTRL, boxSizing: 'border-box', padding: '0 16px', borderRadius: k.radius.button, border: `1px solid ${c.border}`, background: c.surface, whiteSpace: 'nowrap' }}>
          <span style={tx(k, 'body', 14, 20, 500, c.primary)}>{t}</span>
        </span>
      ))}
    </div>
  );
}

/** Bubble · Question — right-aligned, raised, radius 14, max 80% */
function Bubble({ k, children }: { k: Kit; children: ReactNode }) {
  const c = k.colors;
  return (
    <div data-name="Bubble · Question" style={{ alignSelf: 'flex-end', maxWidth: '80%', boxSizing: 'border-box', padding: '8px 16px', borderRadius: k.radius.lg, background: c.raised }}>
      <span style={tx(k, 'body', 15, 22, 450, c.ink)}>{children}</span>
    </div>
  );
}

type AnswerState = 'ready' | 'loading' | 'stale' | 'empty' | 'declined' | 'locked' | 'error';
type Density = 'desktop' | 'mobile';

/** the status row: AI badge + as-of on the left; the stale warning takes the as-of slot */
function StatusRow({ k, state }: { k: Kit; state: AnswerState }) {
  const c = k.colors;
  return (
    <div data-name="Status row" style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 20 }}>
      <AiBadge k={k} />
      {state === 'stale' ? (
        <>
          <span data-name="Stale" style={{ flex: 1, display: 'inline-flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}>
            <Clock size={ICON.inline} strokeWidth={STROKE} color={c.ink} aria-hidden />
            <span style={tx(k, 'body', 13, 18, 600, c.ink)}>Prices may have moved since 12:42</span>
          </span>
          <span role="button" data-name="Button · Refresh" style={tx(k, 'body', 13, 18, 600, c.primary)}>Refresh</span>
        </>
      ) : state === 'loading' || state === 'error' ? null : (
        <span style={tx(k, 'body', 13, 18, 450, c.muted)}>{AS_OF}</span>
      )}
    </div>
  );
}

/** one cited point: marker, then the sentence; the locked variant keeps its place */
function PointRow({ k, pt, d, locked }: { k: Kit; pt: Point; d: Density; locked?: boolean }) {
  const c = k.colors;
  const lh = d === 'desktop' ? 24 : 22;
  if (locked)
    return (
      <li data-name="Point · Locked" style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 20, height: lh, flexShrink: 0, color: c.muted }}>
          <Lock size={ICON.inline} strokeWidth={STROKE} aria-hidden />
        </span>
        <span style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 8, rowGap: 0 }}>
          <span style={tx(k, 'body', 15, lh, 450, c.muted)}>{pt.text}</span>
          <span data-name="Badge · Pro" style={{ display: 'inline-flex', alignItems: 'center', height: 20, padding: '0 4px', borderRadius: k.radius.sm, background: c.accent }}>
            <span style={tx(k, 'body', 14, 16, 700, c.onPrimary)}>PRO</span>
          </span>
          <span role="link" style={tx(k, 'body', 15, lh, 600, c.primary)}>Unlock with Pro</span>
        </span>
      </li>
    );
  return (
    <li data-name="Point" style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
      <span style={{ display: 'flex', alignItems: 'center', height: lh, flexShrink: 0 }}>
        <Marker k={k} n={pt.n} />
      </span>
      <span style={tx(k, 'body', 15, lh, 450, c.ink)}>{pt.text}</span>
    </li>
  );
}

/**
 * AI answer — the one component behind every answer on every screen.
 * Anatomy: status row → 8 → title → 12 → points (12 apart) → 16 → View sources → 16 → chips.
 */
function Answer({ k, state = 'ready', d = 'desktop', points = POINTS_LONG, title = ANSWER_TITLE, chips = [], p }: { k: Kit; state?: AnswerState; d?: Density; points?: Point[]; title?: string; chips?: string[]; p?: { title?: number; points?: number; sources?: number; chips?: number; state?: number } }) {
  const c = k.colors;
  const titleType = d === 'desktop' ? tx(k, 'display', 20, 26, 700, c.ink) : tx(k, 'display', 18, 24, 700, c.ink);
  const lh = d === 'desktop' ? 24 : 22;
  const col: CSSProperties = { display: 'flex', flexDirection: 'column' };
  const list = (pts: Point[], lockLast = false) => (
    <ul {...pin(p?.points)} data-name="Points" style={{ ...col, gap: GAP.point, margin: 0, padding: 0, listStyle: 'none' }}>
      {pts.map((pt, i) => (
        <PointRow key={pt.n} k={k} pt={pt} d={d} locked={lockLast && i === pts.length - 1} />
      ))}
    </ul>
  );
  let bodyEl: ReactNode;
  if (state === 'loading')
    bodyEl = (
      <div {...pin(p?.state)} style={{ ...col, gap: GAP.titleToPoints }}>
        <span style={tx(k, 'body', 15, lh, 450, c.muted)}>Reading today’s filings and news…</span>
        <div data-name="Skeleton" aria-hidden="true" style={{ ...col, gap: 12 }}>
          {['100%', '88%', '64%'].map((w) => (
            <span key={w} style={{ display: 'block', width: w, height: 12, borderRadius: k.radius.sm, background: c.raised }} />
          ))}
        </div>
      </div>
    );
  else if (state === 'empty')
    bodyEl = (
      <div {...pin(p?.state)} style={{ ...col, gap: GAP.statusToTitle }}>
        <span style={titleType}>No single driver today.</span>
        <span style={tx(k, 'body', 15, lh, 450, c.muted)}>RELIANCE moved with the market. We’ll say more when there’s company news.</span>
      </div>
    );
  else if (state === 'error')
    bodyEl = (
      <div {...pin(p?.state)} style={{ ...col, gap: GAP.pointsToSources }}>
        <span style={tx(k, 'body', 15, lh, 450, c.ink)}>Couldn’t load this answer. The price and chart are live.</span>
        <SecondaryButton k={k} name="Button · Try again" icon={<RefreshCw size={ICON.control} strokeWidth={STROKE} color={c.ink} aria-hidden />}>
          Try again
        </SecondaryButton>
      </div>
    );
  else
    bodyEl = (
      <div style={{ ...col, gap: GAP.pointsToSources }}>
        <div style={{ ...col, gap: GAP.titleToPoints }}>
          {state === 'declined' ? (
            <span {...pin(p?.state)} style={tx(k, 'body', 15, lh, 600, c.ink)}>I can’t recommend buying or selling.</span>
          ) : (
            <span {...pin(p?.title)} style={titleType}>{title}</span>
          )}
          {list(points, state === 'locked')}
        </div>
        <div style={{ ...col, gap: GAP.sourcesToChips }}>
          <SourcesButton k={k} p={p?.sources} sources={SOURCES.filter((s) => (state === 'locked' ? points.slice(0, -1) : points).some((pt) => pt.n === s.n))} />
          {chips.length > 0 && <Chips k={k} items={chips} p={p?.chips} />}
        </div>
      </div>
    );
  return (
    <div data-name={`AI answer · ${state}`} style={{ ...col, gap: GAP.statusToTitle }}>
      <span {...(state === 'stale' ? pin(p?.state) : {})} style={{ display: 'contents' }}>
        <StatusRow k={k} state={state} />
      </span>
      {bodyEl}
    </div>
  );
}

/** Header of the drawer and the sheet: the same row, 64 on desktop, 56 on mobile */
function PanelHeader({ k, d, p }: { k: Kit; d: Density; p?: number }) {
  const c = k.colors;
  const g = d === 'desktop' ? GUTTER.drawer : GUTTER.sheet;
  return (
    <div data-name="Header · AI" style={{ display: 'flex', alignItems: 'center', gap: 8, height: d === 'desktop' ? 64 : 56, flexShrink: 0, boxSizing: 'border-box', padding: `0 ${g - 8}px 0 ${g}px`, borderBottom: `1px solid ${c.border}` }}>
      <AiBadge k={k} />
      <span style={tx(k, 'body', 15, 20, 600, c.ink, { whiteSpace: 'nowrap' })}>Ask Moneycontrol</span>
      <span {...pin(p)} data-name="Scope chip" style={{ display: 'inline-flex', alignItems: 'center', height: 28, boxSizing: 'border-box', padding: '0 8px', borderRadius: k.radius.button, background: c.raised, flexShrink: 0 }}>
        <span style={tx(k, 'body', 13, 18, 600, c.ink)}>RELIANCE</span>
      </span>
      <span style={{ flex: 1 }} />
      <IconButton k={k} label="Close">
        <X size={ICON.control} strokeWidth={STROKE} />
      </IconButton>
    </div>
  );
}

/** Composer · AI — 48px, pinned to the bottom, with the disclosure line 8px below */
function Composer({ k, d, p, foot = true }: { k: Kit; d: Density; p?: { composer?: number; disclosure?: number }; foot?: boolean }) {
  const c = k.colors;
  const g = d === 'desktop' ? GUTTER.drawer : GUTTER.sheet;
  return (
    <div data-name="Composer zone" style={{ display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0, padding: foot ? `16px ${g}px 24px` : `16px ${g}px 0`, borderTop: `1px solid ${c.border}`, background: c.surface }}>
      <div {...pin(p?.composer)} data-name="Composer · AI" style={{ display: 'flex', alignItems: 'center', gap: GAP.iconLabel, height: COMPOSER, boxSizing: 'border-box', padding: '0 4px 0 12px', borderRadius: k.radius.button, border: `1px solid ${c.border}`, background: c.surface }}>
        <Sparkles size={ICON.control} strokeWidth={STROKE} color={c.primary} aria-hidden />
        <span style={tx(k, 'body', 15, 20, 450, c.muted, { flex: 1 })}>Ask about RELIANCE</span>
        <span role="button" aria-label="Send" data-name="Button · Send" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: CTRL, height: CTRL, flexShrink: 0, borderRadius: k.radius.sm, background: c.primary, color: c.onPrimary }}>
          <ArrowUp size={ICON.control} strokeWidth={STROKE} />
        </span>
      </div>
      {foot && <Disclosure k={k} p={p?.disclosure} d={d} />}
    </div>
  );
}

function Disclosure({ k, p, clock, d = 'desktop' }: { k: Kit; p?: number; clock?: boolean; d?: Density }) {
  const c = k.colors;
  if (d === 'mobile' && !clock)
    return (
      <span {...pin(p)} data-name="Disclosure" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={tx(k, 'body', 13, 18, 450, c.muted)}>AI-generated · Not investment advice</span>
        <span role="link" data-name="Link · Report an error" style={tx(k, 'body', 13, 18, 600, c.primary)}>Report an error</span>
      </span>
    );
  return (
    <span {...pin(p)} data-name="Disclosure" style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
      {clock && <Clock size={ICON.inline} strokeWidth={STROKE} color={c.muted} aria-hidden />}
      <span style={tx(k, 'body', 13, 18, 450, c.muted)}>{clock ? 'AI-generated · Not investment advice' : DISCLAIMER}</span>
      {!clock && <span role="link" data-name="Link · Report an error" style={tx(k, 'body', 13, 18, 600, c.primary)}>Report an error</span>}
    </span>
  );
}

/** Source row — the whole row is the link; desktop and mobile densities */
function SourceRow({ k, s, d, first, p }: { k: Kit; s: Source; d: Density; first?: boolean; p?: number }) {
  const c = k.colors;
  return (
    <a {...pin(p)} href="#" data-name={`Source row · ${s.markName}`} style={{ display: 'flex', alignItems: 'flex-start', gap: 16, minHeight: 76, boxSizing: 'border-box', padding: '16px 0', borderTop: first ? `1px solid ${c.border}` : 'none', borderBottom: `1px solid ${c.border}`, textDecoration: 'none' }}>
      <span style={{ display: 'flex', alignItems: 'center', height: 22, flexShrink: 0 }}>
        <Marker k={k} n={s.n} />
      </span>
      <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={tx(k, 'body', d === 'desktop' ? 16 : 15, 22, 600, c.ink)}>{s.title}</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Mark id={s.mark} height={16} alt={s.markName} />
          <span style={tx(k, 'body', 13, 18, 450, c.muted, { whiteSpace: 'nowrap' })}>
            {d === 'desktop' ? `${s.kind} · ${s.date}` : s.date}
          </span>
        </span>
      </span>
      <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: CTRL, height: CTRL, alignSelf: 'center', flexShrink: 0, color: c.muted }}>
        <ExternalLink size={ICON.control} strokeWidth={STROKE} aria-hidden />
      </span>
    </a>
  );
}

/** Button · Ask AI — the one entry point; the only full-round shape */
function AskPill({ k, p }: { k: Kit; p?: number }) {
  const c = k.colors;
  return (
    <span {...pin(p)} role="button" data-name="Button · Ask AI" style={{ display: 'inline-flex', alignItems: 'center', gap: GAP.iconLabel, height: CTRL, boxSizing: 'border-box', padding: '0 16px 0 12px', borderRadius: 20, background: c.primary, color: c.onPrimary, boxShadow: SHADOW.pill, whiteSpace: 'nowrap' }}>
      <Sparkles size={ICON.control} strokeWidth={STROKE} aria-hidden />
      <span style={tx(k, 'body', 15, 20, 600, c.onPrimary)}>Ask AI</span>
    </span>
  );
}

/** Popover · AI hint — once per reader, above the pill */
function Hint({ k, p }: { k: Kit; p?: number }) {
  const c = k.colors;
  return (
    <div {...pin(p)} data-name="Popover · AI hint" style={{ display: 'flex', alignItems: 'flex-start', gap: 8, maxWidth: 320, boxSizing: 'border-box', padding: 16, borderRadius: k.radius.md, border: `1px solid ${c.border}`, background: c.surface, boxShadow: k.shadow }}>
      <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={tx(k, 'body', 15, 20, 600, c.ink)}>{QUESTION}</span>
        <span style={tx(k, 'body', 13, 18, 450, c.muted, { maxWidth: 144 })}>Ask AI, with sources from filings and news.</span>
      </span>
      <span role="button" aria-label="Dismiss" data-name="Icon button · Dismiss" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, flexShrink: 0, color: c.muted }}>
        <X size={ICON.inline} strokeWidth={STROKE} />
      </span>
    </div>
  );
}

/* ======================================================================== */
/* the real stock page (Moneycontrol kit): one layout in every state       */
/* ======================================================================== */

function Up({ k, text, size, weight = 700 }: { k: Kit; text: string; size: number; weight?: number }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: gain(k), whiteSpace: 'nowrap' }}>
      <span aria-hidden="true" style={tx(k, 'mono', 12, 16, 700, gain(k))}>▲</span>
      <span style={tx(k, 'mono', size, size + 4, weight, gain(k))}>{text}</span>
    </span>
  );
}
function Down({ k, text, size }: { k: Kit; text: string; size: number }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}>
      <span aria-hidden="true" style={tx(k, 'mono', 12, 16, 700, loss(k))}>▼</span>
      <span style={tx(k, 'mono', size, size + 4, 700, loss(k))}>{text}</span>
    </span>
  );
}

/** the site's own buttons, as the site has them (36px) */
function SiteButton({ k, kind, children, icon }: { k: Kit; kind: 'buy' | 'sell' | 'secondary' | 'pro'; children: ReactNode; icon?: ReactNode }) {
  const c = k.colors;
  const look: CSSProperties = kind === 'buy' ? { background: gain(k), border: `1px solid ${gain(k)}` } : kind === 'pro' ? { background: c.primary, border: `1px solid ${c.primary}` } : kind === 'sell' ? { background: c.surface, border: `1px solid ${loss(k)}` } : { background: c.surface, border: `1px solid ${c.border}` };
  const col = kind === 'buy' || kind === 'pro' ? c.onPrimary : kind === 'sell' ? loss(k) : c.ink;
  return (
    <span data-name={`Site button · ${kind}`} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, height: 36, boxSizing: 'border-box', padding: '0 16px', borderRadius: k.radius.button, whiteSpace: 'nowrap', color: col, ...look }}>
      {icon}
      <span style={tx(k, 'body', 14, 20, 700, col)}>{children}</span>
    </span>
  );
}

function SiteNav({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div data-name="Site header" style={{ display: 'flex', alignItems: 'center', gap: 24, height: 64, flexShrink: 0, boxSizing: 'border-box', padding: '0 32px', background: c.surface, borderBottom: `1px solid ${c.border}` }}>
      <Mark id="moneycontrol-mark" height={24} alt="Moneycontrol" />
      <span style={{ display: 'flex', alignItems: 'stretch', gap: 24, alignSelf: 'stretch' }}>
        {['Markets', 'Watchlist', 'Portfolio', 'News', 'Pro'].map((n) => (
          <span key={n} style={{ display: 'flex', alignItems: 'center', boxSizing: 'border-box', borderBottom: `2px solid ${n === 'Markets' ? c.primary : 'transparent'}`, paddingTop: 2 }}>
            <span style={tx(k, 'body', 14, 20, n === 'Markets' ? 700 : 500, n === 'Markets' ? c.primary : c.muted)}>{n}</span>
          </span>
        ))}
      </span>
      <span style={{ flex: 1 }} />
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 36, width: 256, boxSizing: 'border-box', padding: '0 12px', borderRadius: 999, border: `1px solid ${c.border}`, background: c.raised }}>
        <Search size={ICON.inline} strokeWidth={STROKE} color={c.muted} />
        <span style={tx(k, 'body', 13, 18, 450, c.muted)}>Search quotes, news, MFs</span>
      </span>
      <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: 999, border: `1px solid ${c.border}`, color: c.ink }}>
        <Bell size={ICON.inline} strokeWidth={STROKE} />
      </span>
      <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: 999, background: c.primary }}>
        <span style={tx(k, 'body', 13, 16, 700, c.onPrimary)}>AM</span>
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
function Ticker({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div data-name="Index strip" style={{ display: 'flex', alignItems: 'center', gap: 24, height: 48, flexShrink: 0, boxSizing: 'border-box', padding: '0 32px', background: c.surface, borderBottom: `1px solid ${c.border}`, overflow: 'hidden' }}>
      {INDICES.map(([n, v, pc, up]) => (
        <span key={n} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>
          <span style={tx(k, 'body', 13, 18, 600, c.muted)}>{n}</span>
          <span style={tx(k, 'mono', 14, 18, 600, c.ink)}>{v}</span>
          {up ? <Up k={k} text={pc} size={14} /> : <Down k={k} text={pc} size={14} />}
        </span>
      ))}
      <span style={{ flex: 1 }} />
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>
        <span style={{ width: 8, height: 8, borderRadius: 999, background: gain(k) }} />
        <span style={tx(k, 'body', 13, 18, 450, c.muted)}>Market open · 12:42 IST</span>
      </span>
    </div>
  );
}

function NameBlock({ k, sub }: { k: Kit; sub?: boolean }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        <span style={tx(k, 'display', 28, 34, 700, c.ink)}>RELIANCE</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', height: 24, boxSizing: 'border-box', padding: '0 8px', borderRadius: k.radius.sm, border: `1px solid ${c.border}`, background: c.surface }}>
          <span style={tx(k, 'body', 13, 16, 700, c.muted)}>NSE</span>
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', height: 24, padding: '0 12px', borderRadius: 999, background: c.raised }}>
          <span style={tx(k, 'body', 13, 16, 600, c.muted)}>NIFTY 50 constituent</span>
        </span>
      </span>
      {sub && <span style={tx(k, 'body', 13, 18, 450, c.muted)}>Reliance Industries Ltd · Refineries & Oil</span>}
    </div>
  );
}

function PriceBlock({ k, size, align = 'flex-start', p, prev = true }: { k: Kit; size: 32 | 40; align?: 'flex-start' | 'flex-end'; p?: number; prev?: boolean }) {
  const c = k.colors;
  return (
    <div {...pin(p)} data-name="Price" style={{ display: 'flex', flexDirection: 'column', alignItems: align, gap: 4 }}>
      <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 12 }}>
        <span style={tx(k, 'mono', size, size + 8, 700, c.ink)}>₹2,912.40</span>
        <Up k={k} text="+35.65 (+1.24%)" size={16} />
      </span>
      <span style={tx(k, 'body', 13, 18, 450, c.muted)}>As on 29 Oct 2026, 12:42 IST{prev ? ' · Prev close ₹2,876.75' : ''}</span>
    </div>
  );
}

function TradeButtons({ k }: { k: Kit }) {
  return (
    <span style={{ display: 'flex', gap: 8 }}>
      <SiteButton k={k} kind="secondary" icon={<Plus size={ICON.inline} strokeWidth={STROKE} />}>Watchlist</SiteButton>
      <SiteButton k={k} kind="buy">Buy</SiteButton>
      <SiteButton k={k} kind="sell">Sell</SiteButton>
    </span>
  );
}

function Tabs({ k, gutter, note = true }: { k: Kit; gutter: number; note?: boolean }) {
  const c = k.colors;
  return (
    <div data-name="Tabs" style={{ display: 'flex', alignItems: 'stretch', gap: 24, height: 44, flexShrink: 0, boxSizing: 'border-box', padding: `0 0 0 ${gutter}px`, borderBottom: `1px solid ${c.border}` }}>
      {['Overview', 'Forum', 'Technicals', 'F&O'].map((t) => (
        <span key={t} style={{ display: 'flex', alignItems: 'center', boxSizing: 'border-box', borderBottom: `2px solid ${t === 'Overview' ? c.primary : 'transparent'}`, paddingTop: 2 }}>
          <span style={tx(k, 'body', 14, 20, t === 'Overview' ? 700 : 500, t === 'Overview' ? c.primary : c.muted)}>{t}</span>
        </span>
      ))}
      {note && (
        <>
          <span style={{ flex: 1 }} />
          <span style={{ display: 'flex', alignItems: 'center' }}>
            <span style={tx(k, 'body', 13, 18, 450, c.muted)}>Results on 7 Nov</span>
          </span>
        </>
      )}
    </div>
  );
}

/** the intraday chart card; height is a prop so the viewport can crop it */
function ChartCard({ k, height, ranges = ['1D', '5D', '1M', '6M', '1Y', '5Y', 'MAX'], stats = true }: { k: Kit; height: number; ranges?: string[]; stats?: boolean }) {
  const c = k.colors;
  const g = gain(k);
  const w = 760;
  const h = 300;
  const y = (v: number) => h - 6 - ((v - RIL_LO) / (RIL_HI - RIL_LO)) * (h - 12);
  const d = lineD(RIL_1D, w, h, 6, RIL_LO, RIL_HI);
  return (
    <div data-name="Chart card" style={{ flex: 1, minWidth: 0, height, display: 'flex', flexDirection: 'column', gap: 12, boxSizing: 'border-box', padding: 16, borderRadius: k.radius.md, border: `1px solid ${c.border}`, background: c.surface, boxShadow: k.shadow }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {ranges.map((t, i) => (
          <span key={t} style={{ display: 'inline-flex', alignItems: 'center', height: 28, boxSizing: 'border-box', padding: '0 12px', borderRadius: 999, background: i === 0 ? c.primary : c.surface, border: `1px solid ${i === 0 ? c.primary : c.border}` }}>
            <span style={tx(k, 'mono', 13, 16, 700, i === 0 ? c.onPrimary : c.muted)}>{t}</span>
          </span>
        ))}
      </div>
      <div style={{ flex: 1, position: 'relative', minHeight: 0 }}>
        <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden="true">
          {[2880, 2900, 2920].map((v) => (
            <line key={v} x1="0" x2={w} y1={y(v)} y2={y(v)} stroke={c.border} strokeWidth="1" vectorEffect="non-scaling-stroke" />
          ))}
          <line x1="0" x2={w} y1={y(2876.75)} y2={y(2876.75)} stroke={c.muted} strokeWidth="1" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
          <path d={`${d} L${w - 6} ${h} L6 ${h} Z`} fill={tint(g, 0.08)} stroke="none" />
          <path d={d} fill="none" stroke={g} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        {['9:15', '10:00', '11:00', '12:00', '12:42'].map((t) => (
          <span key={t} style={tx(k, 'mono', 13, 16, 450, c.muted)}>{t}</span>
        ))}
      </div>
      {stats && (
        <div style={{ display: 'flex', gap: 20, borderTop: `1px solid ${c.border}`, paddingTop: 12 }}>
          {([
            ['Open', '2,884.00'],
            ['High', '2,918.75'],
            ['Low', '2,869.10'],
            ['VWAP', '2,898.36'],
            ['Volume', '48.2L'],
          ] as [string, string][]).map(([l, v]) => (
            <span key={l} style={{ display: 'inline-flex', alignItems: 'baseline', gap: 8 }}>
              <span style={tx(k, 'body', 13, 18, 600, c.muted)}>{l}</span>
              <span style={tx(k, 'mono', 14, 18, 600, c.ink)}>{v}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function Stat({ k, label, value }: { k: Kit; label: string; value: string }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <span style={tx(k, 'body', 13, 18, 450, c.muted)}>{label}</span>
      <span style={tx(k, 'mono', 15, 20, 600, c.ink)}>{value}</span>
    </div>
  );
}

function Range({ k, label, lo, hi, pos }: { k: Kit; label: string; lo: string; hi: string; pos: number }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <span style={tx(k, 'body', 13, 18, 450, c.muted)}>{label}</span>
      <div style={{ display: 'flex', height: 4, borderRadius: 999, background: c.raised }}>
        <span style={{ width: `${pos}%`, height: 4, borderRadius: 999, background: c.primary }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span style={tx(k, 'mono', 13, 16, 450, c.muted)}>{lo}</span>
        <span style={tx(k, 'mono', 13, 16, 450, c.muted)}>{hi}</span>
      </div>
    </div>
  );
}

/** the right rail; the Pro card runs past the fold on purpose (the page scrolls under the pill) */
function Rail({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div data-name="Right rail" style={{ width: 400, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 20, boxSizing: 'border-box' }}>
      <div data-name="Day & valuation" style={{ display: 'flex', flexDirection: 'column', gap: 12, boxSizing: 'border-box', padding: 16, borderRadius: k.radius.md, border: `1px solid ${c.border}`, background: c.surface, boxShadow: k.shadow }}>
        <span style={tx(k, 'body', 15, 20, 600, c.ink)}>Day & valuation</span>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', rowGap: 12, columnGap: 16 }}>
          <Stat k={k} label="Open" value="2,884.00" />
          <Stat k={k} label="Prev close" value="2,876.75" />
          <Stat k={k} label="Volume" value="48.2L" />
          <Stat k={k} label="Mkt cap" value="₹19.71L cr" />
          <Stat k={k} label="P/E (TTM)" value="27.4" />
          <Stat k={k} label="Div yield" value="0.34%" />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, borderTop: `1px solid ${c.border}`, paddingTop: 12 }}>
          <Range k={k} label="Day range" lo="2,869.10" hi="2,918.75" pos={87} />
          <Range k={k} label="52-week range" lo="2,221.05" hi="3,024.90" pos={86} />
        </div>
      </div>
      {/* fills the rail to the chart's bottom (y 782); its copy ends well above the hint's top edge (626) */}
      <div data-name="Pro card" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, boxSizing: 'border-box', padding: 16, borderRadius: k.radius.md, border: `1px solid ${c.border}`, background: c.surface, boxShadow: k.shadow }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <Crown size={ICON.control} strokeWidth={STROKE} color={c.accent} />
          <span style={tx(k, 'body', 14, 20, 700, c.ink)}>Moneycontrol Pro</span>
        </span>
        <span style={tx(k, 'display', 18, 24, 700, c.ink)}>RIL’s Q2, decoded</span>
        <span style={tx(k, 'body', 14, 20, 450, c.muted)}>A 14-page deep dive with segment models.</span>
      </div>
    </div>
  );
}

/**
 * The one desktop stock page, identical in every state (01, 02, 05): a left column at x 32–832
 * (quote header, chart) and the rail at x 848–1248. The drawer only ever covers the rail.
 */
function StockPage({ k, p, inert }: { k: Kit; p?: { page?: number; price?: number }; inert?: boolean }) {
  const c = k.colors;
  return (
    <div {...pin(p?.page)} {...(inert ? { 'aria-hidden': true } : {})} data-name="Stock page" style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <SiteNav k={k} />
      <Ticker k={k} />
      {/* body: the left column (x 0–832: quote header, tabs, chart) and the rail (x 848–1248) from the quote's top, y 132 */}
      <div data-name="Body" style={{ display: 'flex', alignItems: 'stretch', gap: 16, flexShrink: 0, padding: '0 32px 0 0' }}>
        <div data-name="Left column" style={{ width: 832, flexShrink: 0, display: 'flex', flexDirection: 'column' }}>
          <div data-name="Quote header" style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '20px 0 12px 32px' }}>
            <NameBlock k={k} sub />
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16 }}>
              <PriceBlock k={k} size={40} p={p?.price} />
              <span style={{ flex: 1 }} />
              <TradeButtons k={k} />
            </div>
          </div>
          <Tabs k={k} gutter={32} />
          <div data-name="Content" style={{ display: 'flex', padding: '16px 0 0 32px' }}>
            <ChartCard k={k} height={440} />
          </div>
        </div>
        <Rail k={k} />
      </div>
    </div>
  );
}

/* ======================================================================== */
/* the drawer                                                               */
/* ======================================================================== */

function DrawerPanel({ k, p, parked }: { k: Kit; parked?: boolean; p?: { drawer?: number; scope?: number; answer?: { title?: number; points?: number; sources?: number; chips?: number }; composer?: number; disclosure?: number } }) {
  const c = k.colors;
  return (
    <div {...pin(p?.drawer)} data-name="Drawer · AI" style={{ width: DRAWER_W, height: SCREEN_H, flexShrink: 0, display: 'flex', flexDirection: 'column', boxSizing: 'border-box', background: c.surface, borderLeft: `1px solid ${c.border}`, boxShadow: parked ? 'none' : SHADOW.drawer }}>
      <PanelHeader k={k} d="desktop" p={p?.scope} />
      <div data-name="Conversation" style={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: GAP.bubbleToAnswer, padding: `${GUTTER.drawer}px ${GUTTER.drawer}px 0` }}>
        <Bubble k={k}>{QUESTION}</Bubble>
        <Answer k={k} chips={['What did Q2 say about Jio?', 'Compare with peers', 'How did NIFTY 50 do?']} p={p?.answer} />
      </div>
      <Composer k={k} d="desktop" p={{ composer: p?.composer, disclosure: p?.disclosure }} />
    </div>
  );
}

/* ---------- 1 · stock page with a floating Ask AI ---------- */

/**
 * One desktop composition for 01, 01b, 02 and 05, so every state shares the same layer paths:
 *   Page + drawer / Stock page · Ask AI layer · Drawer layer / Drawer · AI · (Scrim · Sources · Dialog · Sources)
 * Closed, the populated drawer is parked just off the right edge (left 1280) and hidden from assistive tech;
 * smart animate then moves only the drawer, content and all. The page never changes.
 */
type DeskMode = 'closed-hint' | 'closed' | 'open' | 'dialog';
function DeskComposition({ k, mode }: { k: Kit; mode: DeskMode }) {
  const closed = mode === 'closed' || mode === 'closed-hint';
  const pins = mode === 'open';
  return (
    <div data-name="Page + drawer" style={{ width: SCREEN_W, height: SCREEN_H, position: 'relative', overflow: 'hidden' }}>
      <StockPage k={k} p={closed ? { page: 3 } : pins ? { price: 1 } : undefined} inert={mode === 'dialog'} />
      {closed && (
        <div data-name="Ask AI layer" style={{ position: 'absolute', right: 32, bottom: 32, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12 }}>
          {mode === 'closed-hint' && <Hint k={k} p={2} />}
          <AskPill k={k} p={1} />
        </div>
      )}
      <div data-name="Drawer layer" {...(closed || mode === 'dialog' ? { 'aria-hidden': true } : {})} style={{ position: 'absolute', left: closed ? SCREEN_W : SCREEN_W - DRAWER_W, top: 0, width: DRAWER_W, height: SCREEN_H }}>
        <DrawerPanel k={k} parked={closed} p={pins ? { drawer: 2, scope: 3, answer: { title: 4, sources: 5, chips: 6 }, composer: 7 } : undefined} />
      </div>
      {mode === 'dialog' && <SourcesDialogLayers k={k} />}
      {mode === 'open' && <SourcesDialogLayers k={k} parked />}
    </div>
  );
}

function S1Stock({ k }: { k: Kit }) {
  return <DeskComposition k={k} mode="closed-hint" />;
}

function S1bStockNoHint({ k }: { k: Kit }) {
  return <DeskComposition k={k} mode="closed" />;
}

/* ---------- 2 · the answer in the drawer ---------- */

function S2Drawer({ k }: { k: Kit }) {
  return <DeskComposition k={k} mode="open" />;
}

/* ---------- 3 · every state of the answer ---------- */

function StateCell({ k, label, children, p }: { k: Kit; label: string; children: ReactNode; p?: number }) {
  const c = k.colors;
  return (
    <div {...pin(p)} data-name={`State · ${label}`} style={{ width: 384, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <span style={tx(k, 'body', 13, 18, 600, c.muted)}>{label}</span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: GAP.bubbleToAnswer, boxSizing: 'border-box', padding: 24, borderRadius: k.radius.md, border: `1px solid ${c.border}`, background: c.surface }}>{children}</div>
    </div>
  );
}

function S3States({ k }: { k: Kit }) {
  const c = k.colors;
  const row: CSSProperties = { display: 'flex', alignItems: 'flex-start', gap: 32 };
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, boxSizing: 'border-box', background: c.bg, padding: 32, display: 'flex', flexDirection: 'column', gap: 32, overflow: 'hidden' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={tx(k, 'display', 28, 34, 700, c.ink)}>Every state of the answer</span>
        <span style={tx(k, 'body', 15, 24, 450, c.muted)}>Same drawer, same place. The price and chart never wait on the AI.</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
        <div style={row}>
          <StateCell k={k} label="Loading" p={1}>
            <Answer k={k} state="loading" />
          </StateCell>
          <StateCell k={k} label="Ready, data stale" p={2}>
            <Answer k={k} state="stale" points={POINTS_SHORT.slice(0, 2)} />
          </StateCell>
          <StateCell k={k} label="Nothing notable" p={3}>
            <Answer k={k} state="empty" />
          </StateCell>
        </div>
        <div style={row}>
          <StateCell k={k} label="Asked for advice" p={4}>
            <Bubble k={k}>Should I buy more?</Bubble>
            <Answer k={k} state="declined" points={[{ n: 1, text: 'Q2 margins beat estimates.' }]} chips={['What did Q2 say?']} />
          </StateCell>
          <StateCell k={k} label="Pro point locked" p={5}>
            <Answer k={k} state="locked" points={[POINTS_SHORT[0], { n: 4, text: 'Retail vs O2C split' }]} />
          </StateCell>
          <StateCell k={k} label="Couldn’t load" p={6}>
            <Answer k={k} state="error" />
          </StateCell>
        </div>
      </div>
    </div>
  );
}

/* ---------- 4 · mobile web ---------- */

const PHONE_W = 368;
const PHONE_H = 720;
const BEZEL = 8;
/** the sheet starts 8px under phone (a)'s as-of line (which ends at y 196), so the quote stays visible above it */
const SHEET_TOP = 204;

function Phone({ k, children, p }: { k: Kit; children: ReactNode; p?: number }) {
  const c = k.colors;
  return (
    <div {...pin(p)} data-name="Phone" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, flexShrink: 0 }}>
      <div data-name="Bezel" style={{ width: PHONE_W, height: PHONE_H, boxSizing: 'border-box', padding: BEZEL, borderRadius: 40, background: c.ink }}>
        <div data-name="Screen" style={{ width: '100%', height: '100%', borderRadius: 32, overflow: 'hidden', position: 'relative', background: c.surface, display: 'flex', flexDirection: 'column' }}>{children}</div>
      </div>
    </div>
  );
}

function StatusBar({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div data-name="Status bar" style={{ height: 36, flexShrink: 0, display: 'flex', alignItems: 'center', padding: '0 24px', background: c.surface }}>
      <span aria-hidden="true" style={tx(k, 'body', 13, 16, 600, c.ink)}>12:42</span>
      <span style={{ flex: 1 }} />
      <span aria-hidden="true" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: c.ink }}>
        <Signal size={ICON.inline} strokeWidth={STROKE} />
        <Wifi size={ICON.inline} strokeWidth={STROKE} />
        <BatteryFull size={ICON.inline} strokeWidth={STROKE} />
      </span>
    </div>
  );
}

function MobilePage({ k, p }: { k: Kit; p?: { price?: number } }) {
  const c = k.colors;
  const g = 16;
  return (
    <div data-name="Mobile stock page" style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', background: c.bg, overflow: 'hidden' }}>
      <div data-name="Site header · mobile" style={{ height: 56, flexShrink: 0, display: 'flex', alignItems: 'center', boxSizing: 'border-box', padding: `0 4px 0 ${g}px`, background: c.surface, borderBottom: `1px solid ${c.border}` }}>
        <Mark id="moneycontrol-mark" height={20} alt="Moneycontrol" />
        <span style={{ flex: 1 }} />
        <IconButton k={k} label="Search">
          <Search size={ICON.control} strokeWidth={STROKE} color={c.ink} />
        </IconButton>
        <IconButton k={k} label="Menu">
          <Menu size={ICON.control} strokeWidth={STROKE} color={c.ink} />
        </IconButton>
      </div>
      <div data-name="Quote + chart" style={{ display: 'flex', flexDirection: 'column', gap: 12, flexShrink: 0, padding: `16px ${g}px`, background: c.surface, borderBottom: `1px solid ${c.border}` }}>
      <div data-name="Quote" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <span style={tx(k, 'display', 20, 26, 700, c.ink)}>RELIANCE</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', height: 20, boxSizing: 'border-box', padding: '0 4px', borderRadius: k.radius.sm, border: `1px solid ${c.border}` }}>
            <span style={tx(k, 'body', 13, 16, 700, c.muted)}>NSE</span>
          </span>
        </span>
        <span {...pin(p?.price)} style={{ display: 'inline-flex', alignItems: 'baseline', gap: 8 }}>
          <span style={tx(k, 'mono', 28, 36, 700, c.ink)}>₹2,912.40</span>
          <Up k={k} text="+1.24%" size={14} />
        </span>
        <span style={tx(k, 'body', 13, 18, 450, c.muted)}>As on 29 Oct, 12:42 IST</span>
      </div>
      <div data-name="Chart" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          {['1D', '5D', '1M', '1Y', '5Y'].map((t, i) => (
            <span key={t} style={{ display: 'inline-flex', alignItems: 'center', height: 28, boxSizing: 'border-box', padding: '0 12px', borderRadius: 999, background: i === 0 ? c.primary : c.surface, border: `1px solid ${i === 0 ? c.primary : c.border}` }}>
              <span style={tx(k, 'mono', 13, 16, 700, i === 0 ? c.onPrimary : c.muted)}>{t}</span>
            </span>
          ))}
        </div>
        <svg viewBox="0 0 320 128" preserveAspectRatio="none" style={{ width: '100%', height: 128, display: 'block' }} aria-hidden="true">
          <path d={`${lineD(RIL_1D, 320, 128, 4, RIL_LO, RIL_HI)} L316 128 L4 128 Z`} fill={tint(gain(k), 0.08)} />
          <path d={lineD(RIL_1D, 320, 128, 4, RIL_LO, RIL_HI)} fill="none" stroke={gain(k)} strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      </div>
      <div data-name="Key stats" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', rowGap: 12, columnGap: 12, flexShrink: 0, padding: `16px ${g}px`, background: c.surface, borderBottom: `1px solid ${c.border}` }}>
        <Stat k={k} label="Open" value="2,884.00" />
        <Stat k={k} label="Prev close" value="2,876.75" />
        <Stat k={k} label="Volume" value="48.2L" />
        <Stat k={k} label="Mkt cap" value="₹19.71L cr" />
        <Stat k={k} label="P/E" value="27.4" />
        <Stat k={k} label="Div yield" value="0.34%" />
      </div>
      <div data-name="Pro card" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, padding: `16px ${g}px`, background: c.surface, borderTop: `1px solid ${c.border}` }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <Crown size={ICON.inline} strokeWidth={STROKE} color={c.accent} />
          <span style={tx(k, 'body', 14, 20, 700, c.ink)}>Moneycontrol Pro</span>
        </span>
        <span style={tx(k, 'display', 18, 24, 700, c.ink)} data-name="Pro headline">RIL’s Q2, decoded</span>
      </div>
    </div>
  );
}

function MobileTradeBar({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div data-name="Trade bar" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 64, boxSizing: 'border-box', display: 'flex', gap: 8, padding: 12, background: c.surface, borderTop: `1px solid ${c.border}` }}>
      {(['buy', 'sell'] as const).map((t) => (
        <span key={t} style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', height: 40, boxSizing: 'border-box', borderRadius: k.radius.button, background: t === 'buy' ? gain(k) : c.surface, border: `1px solid ${t === 'buy' ? gain(k) : loss(k)}` }}>
          <span style={tx(k, 'body', 15, 20, 700, t === 'buy' ? c.onPrimary : loss(k))}>{t === 'buy' ? 'Buy' : 'Sell'}</span>
        </span>
      ))}
    </div>
  );
}

/**
 * The page under the sheet: the same stack on 04a, 04b and 04c (status bar, page, trade bar), then the scrim.
 * On 04a it is the live page and the scrim is at opacity 0; once the sheet is up it is inert, under 45% ink.
 */
function PageBehind({ k, inert }: { k: Kit; inert: boolean }) {
  return (
    <div {...(inert ? { 'aria-hidden': true } : {})} data-name="Page behind (inert)" style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' }}>
      <StatusBar k={k} />
      <MobilePage k={k} />
      <MobileTradeBar k={k} />
      <div data-name="Scrim" style={{ position: 'absolute', inset: 0, background: SCRIM(k), opacity: inert ? 1 : 0 }} />
    </div>
  );
}

const PHONE_SCREEN_W = PHONE_W - BEZEL * 2; // 352
const PHONE_SCREEN_H = PHONE_H - BEZEL * 2; // 704

/**
 * Sheet · AI, the same on all three phones: grabber, a Steps row [Answer step][Sources step] (352 each, clipped
 * by the sheet) and the disclosure foot. Parked: its top sits at the phone's bottom edge (704). The step pushes:
 * the row sits at x 0 for the answer and x −352 for sources; grabber and foot never move.
 */
type SheetState = 'parked' | 'parked-sources' | 'answer' | 'sources';
function SheetAI({ k, state, p }: { k: Kit; state: SheetState; p?: { sheet?: number; sources?: number; step?: number; row?: number } }) {
  const c = k.colors;
  const onAnswer = state === 'parked' || state === 'answer';
  const isParked = state === 'parked' || state === 'parked-sources';
  return (
    <div {...pin(p?.sheet)} {...(isParked ? { 'aria-hidden': true } : {})} data-name="Sheet · AI" style={{ position: 'absolute', left: 0, top: isParked ? PHONE_SCREEN_H : SHEET_TOP, width: PHONE_SCREEN_W, height: PHONE_SCREEN_H - SHEET_TOP, display: 'flex', flexDirection: 'column', background: c.surface, borderRadius: `${k.radius.lg}px ${k.radius.lg}px 0 0` }}>
      <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 8, flexShrink: 0 }}>
        <span data-name="Grabber" style={{ width: 32, height: 4, borderRadius: 999, background: c.raised }} />
      </div>
      <div data-name="Steps viewport" style={{ flex: 1, minHeight: 0, position: 'relative', overflow: 'hidden' }}>
        <div data-name="Steps" style={{ position: 'absolute', top: 0, bottom: 0, left: onAnswer ? 0 : -PHONE_SCREEN_W, width: PHONE_SCREEN_W * 2, display: 'flex' }}>
          <div data-name="Answer step" {...(!onAnswer ? { 'aria-hidden': true } : {})} style={{ width: PHONE_SCREEN_W, flexShrink: 0, display: 'flex', flexDirection: 'column' }}>
            <PanelHeader k={k} d="mobile" />
            <div data-name="Conversation" style={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: GAP.bubbleToAnswer, padding: `${GUTTER.sheet}px ${GUTTER.sheet}px 0` }}>
              <Bubble k={k}>{QUESTION}</Bubble>
              <Answer k={k} d="mobile" points={POINTS_SHORT} chips={['What did Q2 say?']} p={{ sources: p?.sources }} />
            </div>
            <Composer k={k} d="mobile" foot={false} />
          </div>
          <div {...pin(p?.step)} data-name="Sources step" {...(onAnswer ? { 'aria-hidden': true } : {})} style={{ width: PHONE_SCREEN_W, flexShrink: 0, display: 'flex', flexDirection: 'column' }}>
            <div data-name="Header · Sources step" style={{ display: 'flex', alignItems: 'center', gap: 8, height: 56, flexShrink: 0, boxSizing: 'border-box', padding: '0 8px', borderBottom: `1px solid ${c.border}` }}>
              <IconButton k={k} label="Back">
                <ArrowLeft size={ICON.control} strokeWidth={STROKE} color={c.ink} />
              </IconButton>
              <span style={tx(k, 'display', 18, 24, 700, c.ink, { flex: 1 })}>Sources</span>
              <IconButton k={k} label="Close sheet">
                <X size={ICON.control} strokeWidth={STROKE} />
              </IconButton>
            </div>
            <div data-name="Sources list" style={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: 16, padding: `${GUTTER.sheet}px ${GUTTER.sheet}px 0` }}>
              <span style={tx(k, 'body', 13, 18, 450, c.muted)}>3 sources · as of 12:42 IST</span>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {SOURCES.map((s, i) => (
                  <SourceRow key={s.n} k={k} s={s} d="mobile" first={i === 0} p={i === 0 ? p?.row : undefined} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* the foot sits outside the steps: identical on both, so it never moves when the step pushes */}
      <div data-name="Sheet foot" style={{ flexShrink: 0, padding: `8px ${GUTTER.sheet}px 24px` }}>
        <Disclosure k={k} d="mobile" />
      </div>
    </div>
  );
}

/**
 * Mobile web: one phone per screen so the flow can be played (stock page → answer sheet → sources step).
 * The chrome around the phone is identical on all three (the "Mobile web" title only); the phone sits at x 456, y 24.
 */
function MobileFrame({ k, children }: { k: Kit; children: ReactNode }) {
  const c = k.colors;
  return (
    <div data-name="Mobile web" style={{ width: SCREEN_W, height: SCREEN_H, boxSizing: 'border-box', background: c.bg, position: 'relative', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 24 }}>
      <div data-name="Frame title" style={{ position: 'absolute', left: 32, top: 32, display: 'flex', flexDirection: 'column' }}>
        <span style={tx(k, 'display', 28, 34, 700, c.ink)}>Mobile web</span>
      </div>
      {children}
    </div>
  );
}

function MobileStock({ k, sheet }: { k: Kit; sheet: 'parked' | 'parked-sources' }) {
  return (
    <MobileFrame k={k}>
      <Phone k={k} p={1}>
        <PageBehind k={k} inert={false} />
        <span data-name="Ask AI layer" style={{ position: 'absolute', right: 16, bottom: 64 + 16 }}>
          <AskPill k={k} />
        </span>
        <SheetAI k={k} state={sheet} />
      </Phone>
    </MobileFrame>
  );
}

function S4aMobileStock({ k }: { k: Kit }) {
  return <MobileStock k={k} sheet="parked" />;
}

/** 04a after the sheet was closed on the sources step: the same page; the parked sheet keeps its Steps row at −352 */
function S4asMobileStockSources({ k }: { k: Kit }) {
  return <MobileStock k={k} sheet="parked-sources" />;
}

function S4bMobileAnswer({ k }: { k: Kit }) {
  return (
    <MobileFrame k={k}>
      <Phone k={k} p={1}>
        <PageBehind k={k} inert />
        <SheetAI k={k} state="answer" p={{ sources: 2 }} />
      </Phone>
    </MobileFrame>
  );
}

function S4cMobileSources({ k }: { k: Kit }) {
  return (
    <MobileFrame k={k}>
      <Phone k={k} p={1}>
        <PageBehind k={k} inert />
        <SheetAI k={k} state="sources" p={{ row: 2 }} />
      </Phone>
    </MobileFrame>
  );
}

/* ---------- 5 · the sources dialog over the open drawer ---------- */

/** 05's layers over the 02 composition: the scrim, then the dialog, as later siblings (no wrapper) */
const DIALOG_TOP = 172; // (800 − the dialog's 456) / 2
/** parked (on 02): the same scrim and dialog at opacity 0, the dialog 8px low, so 02 → 05 fades and rises 8px */
function SourcesDialogLayers({ k, parked }: { k: Kit; parked?: boolean }) {
  const c = k.colors;
  return (
    <>
      <div {...(parked ? { 'aria-hidden': true } : pin(1))} data-name="Scrim · Sources" style={{ position: 'absolute', inset: 0, background: SCRIM(k), opacity: parked ? 0 : 1, pointerEvents: parked ? 'none' : undefined }} />
    <div {...(parked ? { 'aria-hidden': true } : { ...pin(2), role: 'dialog', 'aria-modal': true, 'aria-labelledby': 'mc3-sources-title' })} data-name="Dialog · Sources" style={{ position: 'absolute', left: (SCREEN_W - 640) / 2, top: parked ? DIALOG_TOP + 8 : DIALOG_TOP, opacity: parked ? 0 : 1, pointerEvents: parked ? 'none' : undefined, width: 640, display: 'flex', flexDirection: 'column', gap: 24, boxSizing: 'border-box', padding: GUTTER.dialog, borderRadius: k.radius.lg, border: `1px solid ${c.border}`, background: c.surface, boxShadow: SHADOW.dialog }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, height: CTRL }}>
          <span id="mc3-sources-title" style={tx(k, 'display', 24, 30, 700, c.ink, { flex: 1 })}>Sources</span>
          <span {...(parked ? {} : pin(5))} style={{ display: 'inline-flex' }}>
            <IconButton k={k} label="Close sources">
              <X size={ICON.control} strokeWidth={STROKE} />
            </IconButton>
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={tx(k, 'body', 15, 22, 450, c.ink)}>{ANSWER_TITLE}</span>
          <span style={tx(k, 'body', 13, 18, 450, c.muted)}>3 sources · as of 12:42 IST</span>
        </div>
      </div>
      <div {...(parked ? {} : pin(3))} data-name="Sources list" style={{ display: 'flex', flexDirection: 'column' }}>
        {SOURCES.map((s, i) => (
          <SourceRow key={s.n} k={k} s={s} d="desktop" first={i === 0} p={!parked && i === 0 ? 4 : undefined} />
        ))}
      </div>
      <Disclosure k={k} clock />
    </div>
    </>
  );
}

function S5Sources({ k }: { k: Kit }) {
  return <DeskComposition k={k} mode="dialog" />;
}

/* ======================================================================== */
/* the design record                                                        */
/* ======================================================================== */

export const MC_AI_DESIGN_V3: FinalDesign = {
  kit: 'moneycontrol',
  direction: 'A',
  by: 'jules',
  intents: [
    { op: 'differentiate', text: 'The stock page stays the real page. The AI lives only in its own pill, drawer and sheet, quiet in white, ink and one blue, so it can never be mistaken for Pro research or for advice next to Buy and Sell.' },
    { op: 'sequence', text: 'Notice → open → why it moved → View sources → next question → close, the same on desktop and mobile web. Every step reachable, none forced.' },
    { op: 'infer', text: 'Without being told, people can see that this is AI, which stock it is about, how fresh it is and where every line came from: the publishers’ own marks sit on the sources button.' },
    { op: 'group', text: 'One answer component for every answer and every state; one sources control everywhere; one header row for the drawer and the sheet.' },
  ],
  screens: [
    {
      id: 'stock',
      page: 'stock-desktop',
      name: '01 · Stock page as today, with a floating Ask AI',
      short: 'Stock page',
      C: S1Stock,
      before: StockScreen,
      changes: {
        added: ['The site header carries the real Moneycontrol mark (BrandLogo, cropped from the Commons file) instead of typeset text.'],
        changed: [
          'Ask AI pill 46 → 40px tall, padding 0 16 0 12, 20px icon, 15/600 label, one page gutter from the corner: 32 on desktop, 16 on mobile; kit pill shadow.',
          'The page is cropped by the viewport: the Pro card runs past the fold, so Go Pro is below it and the pill floats alone over a scrolling page, not on the Go Pro row.',
          'Hint: 12px above the pill, right edges aligned, max 320, padding 16, radius 10, kit shadow, 15/600 title and 13 muted body, × in a 32px hit area.',
          'Page type set to whole sizes of 13px and up and spacing to the 4px grid (no 9.5, 10.5, 11.5px labels or all-caps tracked headers).',
          'The Pro card is a white card with a border and the kit shadow, like Day & valuation: gold crown, “Moneycontrol Pro”, headline, one line of copy. Its copy ends above the hint, so the hint and pill sit on white. The range bars leave the rail on this crop.',
        ],
        kept: ['The whole stock page: header, index strip, price block, Watchlist / Buy / Sell, tabs, chart and the right rail, as the site has them.', 'One new element plus a one-time hint.'],
      },
      pins: [
        { n: 1, tech: 'isolation', what: 'One 40px blue “Ask AI” pill, one page gutter from the corner (32 on desktop, 16 on mobile), flush with the rail’s edge, alone over the page.', why: 'It is the only new thing on the page and it sits away from every other control, so it can’t be read as a second Pro or trade button.', against: 'A floating button covers whatever scrolls under it; it sits over card padding here and must hide while a reader scrolls down fast.' },
        { n: 2, tech: 'empty-guidance', what: 'A one-time hint above the pill asks the question readers already have, with a close.', why: 'An unexplained floating button gets ignored; showing the actual question once turns it into an invitation.', against: 'Shown on every visit it becomes nagging: once per reader, then never.' },
        { n: 3, tech: 'familiar-convention', what: 'Everything else is the stock page as it is today, cropped by the viewport so the Pro card continues below.', why: 'Regular readers find everything where it was, and the clutter complaint isn’t made worse.', against: 'People who never open the pill get nothing; the pilot must measure how many find it.' },
      ],
    },
    {
      id: 'stock-nohint',
      page: 'stock-desktop',
      name: '01b · Stock page, hint dismissed',
      short: 'Hint dismissed',
      C: S1bStockNoHint,
      changes: { added: ['The state after the one-time hint is dismissed (or after the drawer closes): the page with only the Ask AI pill.'], changed: [], kept: ['The same page, pill and position as 01; nothing moves.'] },
      pins: [
        { n: 1, tech: 'isolation', what: 'After the hint is dismissed, only the 40px Ask AI pill remains, one page gutter from the corner.', why: 'The hint shows once per reader; from then on the entry point is the pill alone, so it never nags.', against: 'Readers who dismissed the hint without reading it get no second prompt; the pilot should measure pill discovery for them.' },
      ],
    },
    {
      id: 'drawer',
      page: 'stock-desktop',
      name: '02 · The answer in the drawer, beside the live price',
      short: 'Drawer',
      C: S2Drawer,
      changes: {
        added: [
          'The signature “View 3 sources” button: 40px, secondary, wearing the BSE, Reliance Jio and Moneycontrol marks at 16px.',
          'A third follow-up chip, wrapping onto a second row (the chip row grows by wrapping, never truncation).',
          'A status row on the answer: AI badge + “As of 12:42 IST”.',
        ],
        changed: [
          'The drawer covers the rail; the price, chart and trade buttons never move. The page is the same component as 01, with the price at 40px mono in every state.',
          'The drawer is 432 wide (content 384, gutters 24) with a 64px header: AI badge, “Ask Moneycontrol” in sentence case (no longer truncated), scope chip, a 40px ×. The minimise icon is gone.',
          'The inline bordered source list is gone; sources open from the button, in one dialog.',
          'Points carry their 20px cite marker in front, matching the numbered rows in the dialog.',
          'Chips 28 → 40px with radius 8; composer 44 → 48px with a 40px send button; the disclosure line reads “AI-generated · Not investment advice · Report an error”.',
        ],
        kept: ['The answer title in Inter Tight (now one line, the same string on every screen), three cited points, follow-ups as chips and the composer pinned to the bottom.'],
      },
      pins: [
        { n: 1, tech: 'peek', what: 'The price, change and as-of time stay fully visible: the drawer covers the rail; the price, chart and trade buttons never move.', why: 'Reading why it moved next to the live price is the whole point; nothing about the stock is hidden while the AI is open.', against: 'On narrower viewports the left column must still clear 432px of drawer; below that width the rail drops under the chart and the drawer covers only empty space.' },
        { n: 2, tech: 'common-region', what: 'The whole conversation lives in one 432px drawer laid over the rail, with a hairline edge and no scrim.', why: 'All of the AI is in one place; nothing on the page moves when it opens, and closing it shows the page exactly as it was.', against: 'It covers the right rail, including the Pro card and ad slots, while it is open; ad sales need to accept that.' },
        { n: 3, tech: 'signifier', what: 'A “RELIANCE” scope chip in the header.', why: 'You can see what the AI is answering about, and that it won’t drift into other stocks.', against: 'Switching stocks needs one rule: the chat follows the page or starts fresh.' },
        { n: 4, tech: 'reading-path', what: 'Status row, then a one-line answer title that leads with the answer, then three points each led by its cite number.', why: 'The answer comes first and short; the numbers tie each line to a source without interrupting the sentence.', against: 'Long answers push the sources button down; answers are capped at six points with “Show more”.' },
        { n: 5, tech: 'aesthetic-trust', what: '“View 3 sources” wears the BSE, Reliance Jio and Moneycontrol marks.', why: 'Proof is visible before anyone clicks: a reader sees an exchange filing and the company’s own release behind the answer.', against: 'Marks must come from the real cited sources; a missing mark falls back to an icon plus the name, never a made-up chip.' },
        { n: 6, tech: 'peak-end', what: 'Three factual follow-ups as 40px chips, wrapping.', why: 'Every answer ends with a next step, never a dead end.', against: 'Follow-ups must stay factual; compliance reviews the chip set.' },
        { n: 7, tech: 'familiar-convention', what: 'A 48px composer pinned at the bottom with the one blue send button, and the disclosure line under it.', why: 'Where every chat puts it; the send button is the drawer’s only filled control.', against: 'Open-ended input means refusal tests at full coverage before launch.' },
      ],
    },
    {
      id: 'states',
      page: 'answer-states',
      name: '03 · Every state of the answer, in the drawer',
      short: 'States',
      C: S3States,
      changes: {
        added: ['A status row in every state: the AI badge, then the as-of time or what the answer is doing.'],
        changed: [
          'Retitled from “Every state of the AI card”: these are now states of the drawer answer, in 384px drawer slices (white, 1px border, radius 10, padding 24). The card, its 3px stripe and its header are gone.',
          'State labels are 13/600 sentence case above each cell, not 11.5px all caps.',
          'Stale: the warning sits in the status row with an ink clock (no amber; gold now means Pro only) and a Refresh link.',
          'Pro point locked now shows the locked point in its place: lock, muted title, PRO badge, “Unlock with Pro”.',
          'Try again 36 → 40px; the advice chip 26 → 40px and changed from “Analyst targets · Pro” to “What did Q2 say?”.',
          'Cells show the short case (one-line points) beside 02’s long case.',
        ],
        kept: ['The six states, the “page never waits” message and plain, non-alarming error copy.'],
      },
      pins: [
        { n: 1, tech: 'instant-feedback', what: 'Loading says what it is doing (“Reading today’s filings and news…”) over three low-contrast bars.', why: 'Immediate words tell people it’s working; only the answer slot waits, never the price or chart.', against: 'After a few seconds it should fall back to the price-driven line rather than wait forever.' },
        { n: 2, tech: 'status-colour', what: 'Stale data: an ink clock and “Prices may have moved since 12:42”, with Refresh, in the status row.', why: 'Words carry the warning, so it works without colour and doesn’t borrow Pro’s gold.', against: 'Shown too often it stops being noticed; one stale threshold everywhere.' },
        { n: 3, tech: 'empty-guidance', what: 'Quiet day: “No single driver today.” plus one line of fact and when it will say more.', why: 'An honest empty state still answers the question instead of inventing a reason.', against: 'If it shows most days, the feature isn’t earning its place, and the pilot should say so.' },
        { n: 4, tech: 'peak-end', what: 'Asked “Should I buy more?”, it declines in its first line, then gives the facts, sources and a factual follow-up.', why: 'A refusal that still helps doesn’t become the worst moment of the visit, and it looks like any other answer.', against: 'The follow-up must stay factual; compliance checks the chip set.' },
        { n: 5, tech: 'progressive-disclosure', what: 'A Pro-only point keeps its place: lock, its title in muted text, the PRO badge and “Unlock with Pro”.', why: 'Free readers see that depth exists without Pro research leaking into the free answer.', against: 'More than one locked point turns an answer into an ad: at most one per answer.' },
        { n: 6, tech: 'signifier', what: 'If the answer fails it says so in ink, says the price and chart are live, and offers a 40px Try again.', why: 'A visible button says exactly what to do, and the reassurance keeps trust in the rest of the page.', against: 'Retrying a failing service repeatedly costs money; back off after two tries.' },
      ],
    },
    {
      id: 'mobile-stock',
      page: 'stock-mobile',
      name: '04a · Mobile web · Step 1 of 3 · The stock page, with Ask AI above the trade bar',
      short: 'Mobile · page',
      C: S4aMobileStock,
      changes: {
        added: ['A third phone: sources as a full-height step inside the sheet, with Back and the same source rows as the desktop dialog.', 'The “View 3 sources” button with marks on the mobile answer (v2 had no way to read sources on mobile).'],
        changed: [
          'The skeleton bars are replaced by the real mobile stock page: white header with the Moneycontrol mark, quote, range tabs, chart, a 2×3 key-stats grid and the top of the Pro card. The blue header is gone.',
          'The pill is 40px, 16px from the right and 16px above the trade bar.',
          'The sheet uses the drawer’s header row at 56px, the same answer component (title 18/24, points 15/22), 40px chips and a 48px composer.',
          'The phone bezel is now the kit ink, not an off-kit near-black.',
          'The mobile Pro card is white with a hairline top divider, not blue, so the pill sits on white.',
          'The disclosure under the mobile composer is two deliberate lines: “AI-generated · Not investment advice”, then “Report an error”.',
          'Mobile source rows are two tiers like the dialog: title, then the publisher mark and the time.',
        ],
        kept: ['The pill above the trade bar and the sheet that leaves the stock and its price visible above it.'],
      },
      pins: [
        { n: 1, tech: 'isolation', what: 'The real mobile stock page, with the Ask AI pill 16px above the Buy / Sell bar and 16px from the right.', why: 'Always reachable with a thumb, and never mixed in with the trade buttons.', against: 'Two floating layers at the bottom crowd a small screen; the pill hides while scrolling down.' },
      ],
    },
    {
      id: 'mobile-stock-sources',
      page: 'stock-mobile',
      name: '04a-s · Mobile web · The stock page, sheet closed on the sources step',
      short: 'Mobile · page (from sources)',
      C: S4asMobileStockSources,
      changes: { added: ['A prototype state: identical to 04a, with the parked sheet’s Steps row left at −352, so closing from the sources step drops the sheet straight down without the step pushing back first.'], changed: [], kept: ['Everything visible: pixel-identical to 04a.'] },
      pins: [
        { n: 1, tech: 'familiar-convention', what: 'The same stock page and pill as 04a; only the parked sheet’s hidden step position differs.', why: 'Closing on the sources step should feel like closing the sheet, not stepping back first.', against: 'Reopening shows the sources step, which the prototype wires to 04c; the real build may reset to the answer.' },
      ],
    },
    {
      id: 'mobile-answer',
      page: 'stock-mobile',
      name: '04b · Mobile web · Step 2 of 3 · The answer, in a sheet over the same page',
      short: 'Mobile · answer',
      C: S4bMobileAnswer,
      changes: { added: ['Split from the three-phone board into its own frame so the mobile flow can be played; the phone is pixel-identical to the old (b) and sits where (a) sits.'], changed: [], kept: ['The same page under the sheet as 04a, under the 45% scrim.'] },
      pins: [
        { n: 1, tech: 'peek', what: 'The answer opens in a sheet from 56px below the status bar, with the stock name and price peeking above it.', why: 'You can see you haven’t left the stock, so closing is obviously safe.', against: 'A tall sheet hides most of the page; it never covers the quote bar.' },
        { n: 2, tech: 'aesthetic-trust', what: 'The same “View 3 sources” button with the publishers’ marks as on desktop.', why: 'The proof sits in the same place on every answer, on every device.', against: 'On narrow phones three marks and the label are close to the width limit; above three, marks collapse to “+N”.' },
      ],
    },
    {
      id: 'mobile-sources',
      page: 'stock-mobile',
      name: '04c · Mobile web · Step 3 of 3 · Sources, as a step inside the sheet',
      short: 'Mobile · sources',
      C: S4cMobileSources,
      changes: { added: ['Split from the three-phone board into its own frame so the mobile flow can be played; the phone is pixel-identical to the old (c).'], changed: [], kept: ['The same sheet, header row height and page under it as 04b.'] },
      pins: [
        { n: 1, tech: 'progressive-disclosure', what: 'Sources open as a step inside the same sheet, with Back.', why: 'A dialog over a sheet over a page is three layers on a phone; a step keeps one.', against: 'Back must return to the same scroll position in the answer, or readers lose their place.' },
        { n: 2, tech: 'signifier', what: 'Each source is a whole-row link: number, title, publisher mark, kind and time, and a link-out icon.', why: 'One big target per source, and the mark says who published it at a glance.', against: 'Leaving the page loses the conversation; sources open in a new tab.' },
      ],
    },
    {
      id: 'sources',
      page: 'stock-desktop',
      name: '05 · The sources dialog, opened from “View sources” in the drawer',
      short: 'Sources',
      C: S5Sources,
      changes: {
        added: [],
        changed: [
          'Behind the dialog is the exact 02 composition (the same page, the drawer over the rail) with its View sources button, not a card that isn’t on the page.',
          'Publisher marks are the real BSE, Reliance Jio and Moneycontrol logos (BrandLogo), not typeset “BSE”, “Jio”, “mc” chips.',
          'Dialog radius 10 → 14, padding 28 → 32, gap 20 → 24; × is a 40px button aligned to the title.',
          'The inner bordered box is gone: rows sit in the dialog with hairline dividers; the link-out icon is 20px in a 40px hit area.',
          'The as-of time moves up into the subline (“3 sources · as of 12:42 IST”) so it is said once.',
        ],
        kept: ['The centred 640px dialog, rows numbered like the answer’s markers, the link-out per row, and Esc, scrim and × all closing it.'],
      },
      pins: [
        { n: 1, tech: 'isolation', what: 'A 45% ink scrim over the page and the open drawer; the dialog is the only lit thing.', why: 'Nothing else competes, and the drawer behind tells you where you’ll return.', against: 'A modal hides the live price while open; ×, Esc and a click on the scrim all close it.' },
        { n: 2, tech: 'progressive-disclosure', what: 'A 640px dialog: “Sources”, the answer it belongs to, and how many sources as of when.', why: 'Sources get the room a 20px marker can’t give them, one level down from the answer.', against: 'If people rarely open it the proof is invisible; the marks on the button carry it at the first level.' },
        { n: 3, tech: 'aesthetic-trust', what: 'Three rows, one per cite number: headline, publisher mark, kind and exact time.', why: 'A BSE filing from last evening next to a press release from last week tells you how current and how official each point is.', against: 'A list is only as honest as its feed; a stale or missing source is shown as such, never dropped.' },
        { n: 4, tech: 'signifier', what: 'The whole row is the link; a muted link-out icon at its right turns blue on hover.', why: 'One big target per source, and the icon says it leads out without a second blue in the dialog.', against: 'Leaving loses the answer; sources open in a new tab.' },
        { n: 5, tech: 'familiar-convention', what: 'A 40px × at the top right, the same close as the drawer.', why: 'Where every dialog puts it.', against: 'A close that only works on the × traps keyboard users; Esc and the scrim close it too.' },
      ],
    },
  ],
  handover: {
    served: [
      'Differentiate: the stock page is the real page; the AI is a pill, a drawer and a sheet in white, ink and one blue. Gold means Pro only.',
      'Sequence: hint → pill → drawer (desktop) or sheet (mobile) → answer → View sources → dialog (desktop) or step (mobile) → follow-up → close.',
      'Infer: AI badge and as-of time on every answer, the stock scope chip, cite numbers on every point, and the publishers’ marks on the sources button.',
      'Group: one Answer component with seven states, one Sources button, one Source row in two densities, one header row for drawer and sheet.',
      'Growth paths are on each component (see components): marks collapse to “+N”, points cap at 6 with Show more, header actions wrap to ⋯ after 3; the drawer always lays over the rail, so the page never reflows.',
    ],
    open: [
      'Discoverability: the pilot must measure how many readers find the pill; the one-time hint is the bet.',
      'The open drawer pushes the right rail (Pro card, ad slots) below the fold; product and ad sales need to accept that.',
      'No success metric or kill rule yet for the pilot.',
      'Data rights and freshness of filings and news, and compliance review of open-ended chat with refusal tests at full coverage.',
      'The NSE mark is still missing from the logo set; the NSE label beside the ticker is the site’s own exchange badge, not a logo.',
    ],
  },
  components: [
    { component: 'ai-summary', verdict: 'adapt', reason: 'AI answer: one component, state variant (loading / ready / stale / empty / declined / locked / error), 1–6 points. Growth: a fourth point is another list item; past 6, “Show N more” (40px text button); a table answer goes in a slot between title and sources using the site’s data grid.' },
    { component: 'ai-citations', verdict: 'adapt', reason: 'Cite marker (min 20, hugs, so 10–99 fit) + Button · View sources (marks 1–3 then “+N”, label from the count) + Source row (density desktop / mobile, has-mark; a missing mark falls back to an icon and the name; titles clamp at 2 lines).' },
    { component: 'modal', verdict: 'adapt', reason: 'Dialog · Sources: 640 wide, radius 14, padding 32; more than 5 rows scroll inside with header and footer sticky, max height 640. On mobile the same rows become a sheet step with Back.' },
    { component: 'ai-command-bar', verdict: 'adapt', reason: 'Drawer · AI (432, laid over the rail, no scrim) and its header row (badge, title, scope chip, ×). Growth: History / New chat are 40px icon buttons in an actions row before ×, overflowing to ⋯ after 3; another stock is a scope-chip prop.' },
    { component: 'bottom-sheet', verdict: 'reuse', reason: 'Sheet · AI: from 56px below the status bar, radius 14 top, grabber, the same header row at 56px; sources are a step inside it.' },
    { component: 'ai-composer', verdict: 'reuse', reason: 'Composer · AI: 48px, 40px send; grows to 4 lines then scrolls; a free-tier usage count goes in a right-aligned slot on the disclosure line.' },
    { component: 'ai-suggestions', verdict: 'reuse', reason: 'Chips · Follow-ups: 40px, radius 8, wrap with 8px gaps, at most 3; long labels wrap the row, never truncate.' },
    { component: 'badge', verdict: 'adapt', reason: 'Badge · AI: 20px outlined primary, text only; the PRO badge stays the site’s gold one.' },
    { component: 'button', verdict: 'adapt', reason: 'Button · Ask AI: the one full-round pill, 40px; label and icon are props, the corner offset is a token: 32 desktop (the page gutter), 16 mobile (above the trade bar).' },
    { component: 'popover', verdict: 'adapt', reason: 'Popover · AI hint: max 320, title and body props; longer copy and Hindi wrap at the same width.' },
    { component: 'skeleton', verdict: 'reuse', reason: 'Loading state of the answer: three 12px bars at 100 / 88 / 64%.' },
  ],
  prototype: {
    start: 'stock',
    flowName: 'Ask AI on a stock page (desktop)',
    flows: [{ start: 'mobile-stock', name: 'Ask AI on a stock page (mobile web)' }],
    links: [
      // ---- desktop: 01, 01b, 02 and 05 are one composition (Page + drawer / Stock page, Drawer layer) ----
      {
        from: { screen: 'stock', layer: 'Icon button · Dismiss' },
        action: 'navigate',
        to: 'stock-nohint',
        animation: { type: 'dissolve', ms: 150, easing: 'ease-out' },
        why: 'Moves: nothing; only the hint fades away. Still: the page, the pill and the parked drawer, which are identical in 01b, so the dissolve leaves every other pixel exactly where it was.',
      },
      {
        from: { screen: 'stock', layer: 'Button · Ask AI' },
        action: 'navigate',
        to: 'drawer',
        animation: { type: 'smart', ms: 300, easing: 'ease-out' },
        why: 'Moves: the full drawer slides 432px in from the right edge, over the pill and hint as they fade. Still: the stock page, matched layer for layer. Ease-out lands it softly where the eye reads next.',
      },
      {
        from: { screen: 'stock-nohint', layer: 'Button · Ask AI' },
        action: 'navigate',
        to: 'drawer',
        animation: { type: 'smart', ms: 300, easing: 'ease-out' },
        why: 'Moves: the same 432px drawer slide as from 01, over the fading pill. Still: the stock page. Dismissing the hint must not change what Ask AI does.',
      },
      {
        from: { screen: 'drawer', layer: 'Icon button · Close' },
        action: 'navigate',
        to: 'stock-nohint',
        animation: { type: 'smart', ms: 250, easing: 'ease-out' },
        why: 'Moves: the drawer, with its content, slides back out to the right, a step faster than it came; the pill fades back. Still: the stock page. Lands on 01b because the hint is once per reader.',
      },
      {
        from: { screen: 'drawer', layer: 'Drawer · AI' },
        trigger: 'key',
        key: 'Escape',
        action: 'navigate',
        to: 'stock-nohint',
        animation: { type: 'smart', ms: 250, easing: 'ease-out' },
        why: 'Escape closes the drawer exactly like ×, so keyboard readers have the same way out: the drawer slides out, the page stays still.',
      },
      {
        from: { screen: 'drawer', layer: 'Button · View sources' },
        action: 'navigate',
        to: 'sources',
        animation: { type: 'smart', ms: 150, easing: 'ease-out' },
        why: 'Moves: the dialog, parked transparent 8px low on 02, rises 8px as it fades in with the scrim. Still: the page and the open drawer, matched layer for layer. Short (150) so the translucent part of the fade is barely a frame; navigate (not overlay) keeps Escape scoped to the dialog.',
      },
      {
        from: { screen: 'sources', layer: 'Icon button · Close sources' },
        action: 'back',
        animation: { type: 'smart', ms: 100, easing: 'ease-out' },
        why: 'Moves: the dialog drops back its 8px as it and the scrim fade away. Still: the page and the drawer that opened the dialog. The quickest motion in the set (100), because dismissing should feel instant but not cut.',
      },
      {
        from: { screen: 'sources', layer: 'Dialog · Sources' },
        trigger: 'key',
        key: 'Escape',
        action: 'back',
        animation: { type: 'smart', ms: 100, easing: 'ease-out' },
        why: 'Escape closes the modal dialog and only the dialog, as an aria-modal dialog must; the drawer stays open and still.',
      },
      // ---- mobile web: 04a, 04b and 04c are one phone (Page behind (inert), Scrim, Sheet · AI, Steps) ----
      {
        from: { screen: 'mobile-stock', layer: 'Button · Ask AI' },
        action: 'navigate',
        to: 'mobile-answer',
        animation: { type: 'smart', ms: 300, easing: 'ease-out' },
        why: 'Moves: the sheet rises 500px from the phone’s bottom edge to its resting top, and the scrim fades up under it. Still: the page behind, matched layer for layer, and the frame around the phone.',
      },
      {
        from: { screen: 'mobile-answer', layer: 'Icon button · Close' },
        action: 'navigate',
        to: 'mobile-stock',
        animation: { type: 'smart', ms: 250, easing: 'ease-out' },
        why: 'Moves: the sheet drops back below the edge and the scrim clears, a step faster than it rose. Still: the page behind.',
      },
      {
        from: { screen: 'mobile-answer', layer: 'Scrim' },
        action: 'navigate',
        to: 'mobile-stock',
        animation: { type: 'smart', ms: 250, easing: 'ease-out' },
        why: 'Tapping the dimmed page above the sheet closes it, as every mobile sheet does: the same drop as ×, the page still.',
      },
      {
        from: { screen: 'mobile-answer', layer: 'Button · View sources' },
        action: 'navigate',
        to: 'mobile-sources',
        animation: { type: 'smart', ms: 200, easing: 'ease-out' },
        why: 'Moves: the Steps row pushes 352px left, the answer out and sources in, a step forward inside the sheet. Still: the sheet edge, grabber, foot and the page behind.',
      },
      {
        from: { screen: 'mobile-sources', layer: 'Icon button · Back' },
        action: 'back',
        animation: { type: 'smart', ms: 150, easing: 'ease-out' },
        why: 'Moves: the Steps row pushes back right, sources out and the answer in, faster on the way back. Still: the sheet and the page behind.',
      },
      {
        from: { screen: 'mobile-sources', layer: 'Icon button · Close sheet' },
        action: 'navigate',
        to: 'mobile-stock-sources',
        animation: { type: 'smart', ms: 250, easing: 'ease-out' },
        why: '× closes the whole sheet: it drops straight down below the edge with the sources step still in place (04a-s parks it there), and the scrim clears. Still: the page behind and the step row.',
      },
      {
        from: { screen: 'mobile-sources', layer: 'Scrim' },
        action: 'navigate',
        to: 'mobile-stock-sources',
        animation: { type: 'smart', ms: 250, easing: 'ease-out' },
        why: 'A tap on the dimmed page closes the sheet, the same straight drop as ×.',
      },
      {
        from: { screen: 'mobile-stock-sources', layer: 'Button · Ask AI' },
        action: 'navigate',
        to: 'mobile-sources',
        animation: { type: 'smart', ms: 300, easing: 'ease-out' },
        why: 'Moves: the sheet rises straight up, reopening on the sources step where the reader left it (Back returns to the answer), and the scrim fades up. Still: the page behind and the step row.',
      },
    ],
    static: [
      { layer: 'Chip', why: 'A follow-up asks a new question; its answer is the same Answer component going Loading → Ready, drawn on the 03 states sheet, not a separate step.' },
      { layer: 'Button · Send', why: 'The composer is shown empty (placeholder); sending needs typed text, and the result is the same Loading → Ready answer as a chip.' },
      { layer: 'Link · Report an error', why: 'Opens a report form that is outside this feature’s screens.' },
      { layer: 'Source row · BSE', why: 'Opens the publisher’s original filing in a new tab; outside the prototype.' },
      { layer: 'Source row · Reliance Jio', why: 'Opens the publisher’s original release in a new tab; outside the prototype.' },
      { layer: 'Source row · Moneycontrol', why: 'Opens the Moneycontrol article in a new tab; outside the prototype.' },
      { layer: 'Icon button · Search', why: 'The site’s own mobile header search; site navigation is outside this feature.' },
      { layer: 'Icon button · Menu', why: 'The site’s own mobile header menu; site navigation is outside this feature.' },
    ],
    offFlow: [
      { screen: 'states', why: 'A states sheet: seven states of one Answer component side by side in a single frame, not a step anyone clicks to. Each state replaces the ready answer in place inside the same drawer.' },
    ],
    by: 'elena',
  },
  waivers: [
    { check: 'craft', match: 'Buy; Ask AI', why: 'Buy is the site’s own trade button, drawn as the real page has it; Ask AI is the only filled control the AI layer adds, in the opposite corner.' },
    { check: 'craft', match: '02 words on screen', why: 'Counted words include the real Moneycontrol stock page drawn as it is; the AI layer’s own copy is unchanged at 87 words.' },
    { check: 'craft', match: 'Ask AI; Buy', why: 'Buy is the site’s own sticky trade bar; the pill clears it by 16px and is the only filled control the AI layer adds.' },
    { check: 'lint', match: '04 clip: "AI As of 12:42 IST Up 1.24% on Q2', why: 'The sheet body is a scroll region: the follow-up chip continues below the composer; nothing in view is cut and no type was shrunk.' },
    { check: 'lint', match: '04 clip: "AI Ask Moneycontrol RELIANCE Why is RELIANCE up " cut off by its container (500px hidden)', why: 'The sheet is parked off-canvas for the prototype (its top at the phone’s bottom edge on 04a); nothing of it is in view.' },
    { check: 'lint', match: '04 clip: "AI Ask Moneycontrol RELIANCE Why is RELIANCE up " cut off by its container (352px hidden)', why: 'The step not shown is parked off-canvas in the Steps row for the prototype’s push (sources on 04b, the answer on 04c); nothing of it is in view.' },
    { check: 'continuity', match: 'Dialog · Sources', why: 'Noor’s R4: on 02 the sources dialog is parked at opacity 0 and 8px low (aria-hidden, no pointer events), so 02 → 05 fades it in and rises it 8px; it is invisible on 02 and the page never moves.' },
    { check: 'continuity', match: '‹Cite marker < Source row · ', why: 'Noor’s R4: on 02 the sources dialog is parked at opacity 0 and 8px low (aria-hidden, no pointer events), so 02 → 05 fades it in and rises it 8px; it is invisible on 02 and the page never moves.' },
    { check: 'continuity', match: '< Sources list›', why: 'Noor’s R4: on 02 the sources dialog is parked at opacity 0 and 8px low (aria-hidden, no pointer events), so 02 → 05 fades it in and rises it 8px; it is invisible on 02 and the page never moves.' },
    { check: 'component', match: 'Header · AI: height 64 / 56px', why: 'One header in two densities: 64 in the desktop drawer, 56 in the mobile sheet; same order, controls and type.' },
    { check: 'component', match: 'Point: height', why: 'A point hugs its text: two-line 48, one-line desktop 24, one-line mobile 22 (15/22); marker, type and gaps are identical.' },
    { check: 'component', match: 'Points: height', why: 'The points list hugs its content; 03 shows two-point and one-point answers on purpose.' },
    { check: 'component', match: 'Disclosure: height 18 / 40px', why: 'One line on desktop; on mobile it wraps by design into two deliberate lines with no dangling separator.' },
  ],
};
