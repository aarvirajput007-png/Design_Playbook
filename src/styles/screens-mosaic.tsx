/**
 * Mosaic (Neo-Brutal kit) screens: Riot Studio tearing down the Brightloop homepage v3. Round 2
 * of the board has 14 pins (9 open, 5 resolved) and a Ship-it vote of 8 to 4; the board started
 * from the "Landing page teardown" template (14 prompts); the round 1 → round 2 before/after is
 * the top community post; and the pricing page sells the round 3 the Free plan won't allow.
 * Every surface is 1280×800, drawn only from the kit's tokens, flexbox + gap/padding (no
 * margins), inline styles.
 */
import type { CSSProperties, ReactNode } from 'react';
import { ArrowBigUp, ArrowRight, ArrowUpRight, Check, CornerDownRight, Crown, Flame, Hand, Lock, MessageCircle, MessageSquarePlus, Minus, MousePointer2, Search, Send, Share2, Smile, Sticker, ThumbsUp, Timer, Trophy, Type } from 'lucide-react';
import type { Kit } from './kits';
import { KButton, KCard } from './KitHero';
import { SCREEN_W, SCREEN_H, type KitScreenDef } from './KitScreens';

/* ---------- type + line helpers ---------- */

const display = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'${k.fonts.display.family}', system-ui, sans-serif`,
  fontWeight: k.fonts.display.weight,
  letterSpacing: `${k.fonts.display.tracking}em`,
  textTransform: k.fonts.display.upper ? 'uppercase' : undefined,
  fontSize: size,
  lineHeight: 1,
  ...extra,
});
const body = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'${k.fonts.body.family}', system-ui, sans-serif`,
  fontWeight: k.fonts.body.weight,
  fontSize: size,
  lineHeight: 1.4,
  ...extra,
});
const num = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  ...body(k, size, { fontWeight: 700, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }),
  ...extra,
});
/** The brutal line: 2px of ink. */
const line = (k: Kit, w = 2) => `${w}px solid ${k.colors.ink}`;

const screen = (k: Kit, extra: CSSProperties = {}): CSSProperties => ({
  width: SCREEN_W,
  height: SCREEN_H,
  overflow: 'hidden',
  position: 'relative',
  background: k.colors.bg,
  display: 'flex',
  flexDirection: 'column',
  boxSizing: 'border-box',
  ...extra,
});

/* ---------- shared cast: Riot Studio ---------- */

type Member = { ini: string; name: string; tint: string };
const TEAM = (k: Kit): Record<string, Member> => ({
  ZP: { ini: 'ZP', name: 'Zoe Park', tint: k.colors.primary },
  DM: { ini: 'DM', name: 'Dev Malhotra', tint: k.colors.accent },
  ID: { ini: 'ID', name: 'Ines Duarte', tint: k.colors.glow },
  KM: { ini: 'KM', name: 'Kofi Mensah', tint: k.colors.raised },
  LB: { ini: 'LB', name: 'Lena Brandt', tint: k.colors.surface },
});

function Av({ k, who, size = 28 }: { k: Kit; who: Member; size?: number }) {
  return (
    <span style={{ width: size, height: size, borderRadius: size / 2, background: who.tint, border: line(k), boxSizing: 'border-box', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
      <span style={body(k, size * 0.36, { color: k.colors.ink, fontWeight: 700, lineHeight: 1 })}>{who.ini}</span>
    </span>
  );
}

function Stack({ k, ids, size = 30 }: { k: Kit; ids: string[]; size?: number }) {
  const team = TEAM(k);
  return (
    <span style={{ display: 'flex', width: size + (ids.length - 1) * (size - 9) }}>
      {ids.map((w, i) => (
        <span key={w} style={{ display: 'inline-flex', transform: `translateX(${-9 * i}px)` }}>
          <Av k={k} who={team[w]} size={size} />
        </span>
      ))}
    </span>
  );
}

/** Flat sticker chip with an ink outline. */
function Chip({ k, children, bg, fg, h = 28, shadow, style }: { k: Kit; children: ReactNode; bg?: string; fg?: string; h?: number; shadow?: boolean; style?: CSSProperties }) {
  const c = k.colors;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: h, padding: `0 ${h > 30 ? 14 : 10}px`, borderRadius: 999, border: line(k), boxSizing: 'border-box', background: bg ?? c.surface, color: fg ?? c.ink, boxShadow: shadow ? k.shadow : undefined, flexShrink: 0, whiteSpace: 'nowrap', ...body(k, h > 30 ? 14 : 12.5, { fontWeight: 700, lineHeight: 1 }), ...style }}>
      {children}
    </span>
  );
}

/** Mosaic logomark: four flat tiles in the kit's loud fills. */
function Mark({ k, size = 30 }: { k: Kit; size?: number }) {
  const c = k.colors;
  const t = (size - 2) / 2;
  return (
    <span style={{ display: 'grid', gridTemplateColumns: `${t}px ${t}px`, gap: 2, width: size, height: size, flexShrink: 0 }}>
      {[c.primary, c.accent, c.glow, c.raised].map((f) => (
        <span key={f} style={{ background: f, border: line(k), boxSizing: 'border-box', borderRadius: 3 }} />
      ))}
    </span>
  );
}

/** A numbered critique pin. */
function Pin({ k, n, state, size = 30 }: { k: Kit; n: number; state: 'open' | 'done' | 'active'; size?: number }) {
  const c = k.colors;
  const s = state === 'active' ? size + 8 : size;
  return (
    <span style={{ width: s, height: s, borderRadius: `${s / 2}px ${s / 2}px ${s / 2}px 3px`, background: state === 'done' ? c.success : state === 'active' ? c.raised : c.primary, border: line(k), boxSizing: 'border-box', boxShadow: k.shadow, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
      {state === 'done' ? <Check size={s * 0.5} strokeWidth={3.5} color={c.ink} /> : <span style={display(k, s * 0.42, { color: c.ink, letterSpacing: 0 })}>{n}</span>}
    </span>
  );
}

/* ---------- shared chrome ---------- */

const NAV_GOTO: Record<string, string> = { Features: 'landing', Templates: 'templates', Community: 'community', Pricing: 'pricing' };

function MosaicNav({ k, active }: { k: Kit; active?: string }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 28, height: 72, padding: '0 32px', background: c.surface, borderBottom: line(k), boxSizing: 'border-box', flexShrink: 0 }}>
      <span data-goto="landing" style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
        <Mark k={k} />
        <span style={display(k, 25, { color: c.ink, textTransform: 'none', letterSpacing: '-0.03em' })}>{k.hero.brand}</span>
      </span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {k.hero.nav.map((n) => {
          const on = n === active;
          return (
            <span key={n} data-goto={NAV_GOTO[n]} style={{ display: 'inline-flex', alignItems: 'center', height: 38, padding: '0 14px', borderRadius: k.radius.button, background: on ? c.raised : 'transparent', border: on ? line(k) : '2px solid transparent', boxSizing: 'border-box', boxShadow: on ? k.shadow : undefined }}>
              <span style={body(k, 15, { color: c.ink, fontWeight: on ? 700 : 600, lineHeight: 1 })}>{n}</span>
            </span>
          );
        })}
      </span>
      <span style={{ flex: 1 }} />
      <span data-goto="board" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, height: 42, padding: '0 14px 0 6px', borderRadius: 999, border: line(k), boxSizing: 'border-box', background: c.bg }}>
        <Stack k={k} ids={['ZP', 'DM', 'ID']} size={28} />
        <span style={body(k, 14, { color: c.ink, fontWeight: 700, lineHeight: 1 })}>Riot Studio</span>
      </span>
      <span data-goto="pricing" style={{ display: 'inline-flex' }}>
        <KButton k={k} size="sm" icon={<ArrowRight size={15} strokeWidth={2.6} />} style={{ height: 42, padding: '0 18px', fontWeight: 700 }}>{k.hero.cta}</KButton>
      </span>
    </div>
  );
}

/* ======================================================================== */
/* 1 · BOARD — Brightloop homepage v3, round 2                              */
/* ======================================================================== */

/** Pin placements on the canvas frames: [n, state, left, top] in frame-local px. */
type PinAt = [number, 'open' | 'done' | 'active', number, number];
const DESK_PINS: PinAt[] = [
  [1, 'done', 96, 4],
  [2, 'done', 420, 4],
  [3, 'active', 250, 58],
  [4, 'open', 183, 170],
  [5, 'done', -14, 96],
  [6, 'open', 474, 112],
  [7, 'open', 94, 262],
  [8, 'done', 288, 262],
  [9, 'open', 470, 300],
  [10, 'open', 240, 388],
];
const MOB_PINS: PinAt[] = [
  [11, 'done', 150, 30],
  [12, 'open', 10, 132],
  [13, 'open', 142, 222],
  [14, 'open', 150, 350],
];

/** Grey placeholder bar for wireframe text. */
const bar = (k: Kit, w: number | string, h = 8, tone?: string): CSSProperties => ({ display: 'block', width: w, height: h, borderRadius: 2, background: tone ?? `color-mix(in srgb, ${k.colors.ink} 16%, transparent)`, flexShrink: 0 });

function DesktopFrame({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ position: 'relative', width: 520, height: 520, flexShrink: 0 }}>
      <div style={{ position: 'absolute', inset: '18px 0 0 0', display: 'flex', flexDirection: 'column', background: c.surface, border: line(k), borderRadius: k.radius.sm, boxShadow: k.shadow, overflow: 'hidden' }}>
        {/* site nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, height: 38, padding: '0 16px', borderBottom: `1px solid color-mix(in srgb, ${c.ink} 14%, transparent)` }}>
          <span style={body(k, 13, { color: c.ink, fontWeight: 700 })}>Brightloop</span>
          <span style={{ display: 'flex', gap: 10 }}>
            {[34, 40, 30].map((w) => <span key={w} style={bar(k, w, 6)} />)}
          </span>
          <span style={{ flex: 1 }} />
          <span style={{ ...bar(k, 56, 18, c.ink), borderRadius: 4 }} />
        </div>
        {/* hero */}
        <div style={{ display: 'flex', gap: 18, padding: '30px 22px 28px' }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span style={body(k, 25, { color: c.ink, fontWeight: 700, lineHeight: 1.05, letterSpacing: '-0.02em' })}>Money that loops back to you</span>
            <span style={body(k, 11, { color: c.muted, lineHeight: 1.35 })}>Round up every purchase and watch the spare change grow on its own.</span>
            <span style={{ display: 'flex', gap: 8, paddingTop: 4 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', height: 26, padding: '0 12px', borderRadius: 5, background: c.accent, ...body(k, 11, { color: c.ink, fontWeight: 700, lineHeight: 1 }) }}>Start saving</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', height: 26, padding: '0 12px', borderRadius: 5, background: c.accent, ...body(k, 11, { color: c.ink, fontWeight: 700, lineHeight: 1 }) }}>See how</span>
            </span>
          </div>
          <div style={{ width: 196, height: 128, borderRadius: 6, background: `color-mix(in srgb, ${c.glow} 55%, ${c.surface})`, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
            <span style={{ width: 62, height: 62, borderRadius: 31, border: `8px solid color-mix(in srgb, ${c.ink} 20%, transparent)` }} />
          </div>
        </div>
        {/* feature cards */}
        <div style={{ display: 'flex', gap: 12, padding: '4px 22px 22px' }}>
          {['Smart', 'Simple', 'Safe'].map((f) => (
            <div key={f} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 9, padding: 14, borderRadius: 6, background: `color-mix(in srgb, ${c.ink} 5%, transparent)` }}>
              <span style={{ width: 22, height: 22, borderRadius: 5, background: `color-mix(in srgb, ${c.accent} 55%, ${c.surface})` }} />
              <span style={body(k, 12, { color: c.ink, fontWeight: 700, lineHeight: 1 })}>{f}</span>
              <span style={bar(k, '90%', 5)} />
              <span style={bar(k, '64%', 5)} />
              <span style={bar(k, '78%', 5)} />
            </div>
          ))}
        </div>
        {/* testimonial + logos */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '18px 22px', borderTop: `1px solid color-mix(in srgb, ${c.ink} 14%, transparent)` }}>
          <span style={{ width: 30, height: 30, borderRadius: 15, background: `color-mix(in srgb, ${c.primary} 45%, ${c.surface})`, flexShrink: 0 }} />
          <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 5 }}>
            <span style={bar(k, '86%', 6)} />
            <span style={bar(k, '52%', 6)} />
          </span>
        </div>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 22px', background: `color-mix(in srgb, ${c.ink} 4%, transparent)` }}>
          {[54, 40, 62, 46, 52].map((w, i) => <span key={i} style={bar(k, w, 10)} />)}
        </div>
      </div>
      {DESK_PINS.map(([n, s, x, y]) => (
        <span key={n} data-goto="board" style={{ position: 'absolute', left: x, top: y, display: 'inline-flex' }}>
          <Pin k={k} n={n} state={s} />
        </span>
      ))}
    </div>
  );
}

function MobileFrame({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ position: 'relative', width: 200, height: 520, flexShrink: 0 }}>
      <div style={{ position: 'absolute', inset: '18px 0 0 0', display: 'flex', flexDirection: 'column', gap: 12, padding: '14px 14px', background: c.surface, border: line(k), borderRadius: k.radius.lg, boxShadow: k.shadow, overflow: 'hidden', boxSizing: 'border-box' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={body(k, 11, { color: c.ink, fontWeight: 700 })}>Brightloop</span>
          <span style={{ flex: 1 }} />
          <span style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {[0, 1, 2].map((i) => <span key={i} style={bar(k, 14, 2, c.ink)} />)}
          </span>
        </span>
        <span style={body(k, 18, { color: c.ink, fontWeight: 700, lineHeight: 1.05, letterSpacing: '-0.02em' })}>Money that loops back to you</span>
        <span style={bar(k, '92%', 5)} />
        <span style={bar(k, '70%', 5)} />
        <span style={{ height: 150, borderRadius: 6, background: `color-mix(in srgb, ${c.glow} 55%, ${c.surface})`, flexShrink: 0 }} />
        {['Smart', 'Simple'].map((f) => (
          <span key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 8, borderRadius: 6, background: `color-mix(in srgb, ${c.ink} 5%, transparent)` }}>
            <span style={{ width: 18, height: 18, borderRadius: 4, background: `color-mix(in srgb, ${c.accent} 55%, ${c.surface})`, flexShrink: 0 }} />
            <span style={body(k, 10.5, { color: c.ink, fontWeight: 700, lineHeight: 1 })}>{f}</span>
          </span>
        ))}
        <span style={{ flex: 1 }} />
        <span style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ display: 'grid', placeItems: 'center', height: 30, borderRadius: 5, background: c.accent, ...body(k, 11, { color: c.ink, fontWeight: 700, lineHeight: 1 }) }}>Start saving</span>
          <span style={{ display: 'grid', placeItems: 'center', height: 30, borderRadius: 5, background: c.accent, ...body(k, 11, { color: c.ink, fontWeight: 700, lineHeight: 1 }) }}>See how</span>
        </span>
      </div>
      {MOB_PINS.map(([n, s, x, y]) => (
        <span key={n} data-goto="board" style={{ position: 'absolute', left: x, top: y, display: 'inline-flex' }}>
          <Pin k={k} n={n} state={s} />
        </span>
      ))}
    </div>
  );
}

interface Reply { who: string; text: string; ago: string }
interface Thread { pin: number; who: string; ago: string; text: string; reacts: [typeof Flame, number][]; replies?: Reply[]; active?: boolean }

const THREADS: Thread[] = [
  {
    pin: 3, who: 'ZP', ago: '2h', active: true,
    text: '“Loops back” is the promise, but the hero never shows the loop. Lead with the round-up.',
    reacts: [[Flame, 6], [ThumbsUp, 4]],
    replies: [
      { who: 'DM', ago: '1h', text: 'Agree. Swap the blob for the 3-step diagram.' },
      { who: 'ID', ago: '24m', text: 'Mocked in round 2. Reads in 4 seconds.' },
    ],
  },
  {
    pin: 4, who: 'KM', ago: '3h',
    text: 'Two equal CTAs. Make “See how” a text link.',
    reacts: [[ThumbsUp, 5]],
  },
  {
    pin: 7, who: 'LB', ago: '5h',
    text: '“Smart, Simple, Safe” could sell anything. Name the actual features.',
    reacts: [[Flame, 3], [ThumbsUp, 2]],
  },
];

function ThreadCard({ k, t }: { k: Kit; t: Thread }) {
  const c = k.colors;
  const team = TEAM(k);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 9, padding: '13px 14px', borderRadius: k.radius.md, background: t.active ? c.raised : c.surface, border: line(k), boxShadow: t.active ? k.shadow : undefined, flexShrink: 0 }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
        <Pin k={k} n={t.pin} state="open" size={24} />
        <Av k={k} who={team[t.who]} size={24} />
        <span style={body(k, 13.5, { color: c.ink, fontWeight: 700, lineHeight: 1 })}>{team[t.who].name}</span>
        <span style={body(k, 12, { color: c.muted, lineHeight: 1 })}>{t.ago}</span>
        <span style={{ flex: 1 }} />
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, height: 26, padding: '0 10px', borderRadius: 999, border: line(k), boxSizing: 'border-box', background: c.surface }}>
          <Check size={12} strokeWidth={3} color={c.ink} />
          <span style={body(k, 12, { color: c.ink, fontWeight: 700, lineHeight: 1 })}>Resolve</span>
        </span>
      </span>
      <span style={body(k, 13.5, { color: c.ink, lineHeight: 1.38 })}>{t.text}</span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {t.reacts.map(([I, n], i) => (
          <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, height: 24, padding: '0 8px', borderRadius: 999, border: line(k), boxSizing: 'border-box', background: i === 0 ? c.glow : c.surface }}>
            <I size={12} strokeWidth={2.5} color={c.ink} />
            <span style={num(k, 11.5, { color: c.ink })}>{n}</span>
          </span>
        ))}
        <span style={{ display: 'inline-flex', alignItems: 'center', height: 24, padding: '0 6px' }}>
          <Smile size={15} color={c.muted} />
        </span>
        <span style={{ flex: 1 }} />
        <span style={body(k, 12, { color: c.muted, fontWeight: 600, lineHeight: 1 })}>{t.replies ? `${t.replies.length} replies` : 'Reply'}</span>
      </span>
      {t.replies && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '9px 0 0 12px', borderTop: line(k) }}>
          {t.replies.map((r) => (
            <span key={r.who} style={{ display: 'flex', gap: 8 }}>
              <CornerDownRight size={14} color={c.ink} style={{ flexShrink: 0 }} />
              <Av k={k} who={team[r.who]} size={22} />
              <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                <span style={{ display: 'flex', gap: 6, alignItems: 'baseline' }}>
                  <span style={body(k, 12.5, { color: c.ink, fontWeight: 700, lineHeight: 1.2 })}>{team[r.who].name}</span>
                  <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.2 })}>{r.ago}</span>
                </span>
                <span style={body(k, 12.5, { color: c.ink, lineHeight: 1.35 })}>{r.text}</span>
              </span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function BoardScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={screen(k)}>
      <MosaicNav k={k} />
      {/* board header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, height: 70, padding: '0 24px 0 28px', background: c.bg, borderBottom: line(k), boxSizing: 'border-box', flexShrink: 0 }}>
        <span style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <span style={body(k, 12, { color: c.muted, fontWeight: 600, lineHeight: 1 })}>Riot Studio / Brightloop</span>
          <span style={display(k, 22, { color: c.ink })}>Homepage v3</span>
        </span>
        <Chip k={k} bg={c.ink} fg={c.surface} h={30}>Round 2</Chip>
        <span style={body(k, 13.5, { color: c.ink, fontWeight: 600 })}>
          <b style={{ fontWeight: 700 }}>9</b> open · <b style={{ fontWeight: 700 }}>5</b> resolved
        </span>
        <span style={{ flex: 1 }} />
        <span style={body(k, 12.5, { color: c.muted, fontWeight: 600 })}>12 votes</span>
        <Chip k={k} bg={c.success} h={34}>
          <ThumbsUp size={14} strokeWidth={2.6} /> Ship it · 8
        </Chip>
        <Chip k={k} bg={c.raised} h={34}>
          <Hand size={14} strokeWidth={2.6} /> Tweak · 4
        </Chip>
        <Stack k={k} ids={['ZP', 'DM', 'ID', 'KM', 'LB']} size={32} />
        <KButton k={k} kind="secondary" size="sm" icon={<Share2 size={14} />} style={{ background: c.surface }}>Share</KButton>
        <span data-goto="pricing" style={{ display: 'inline-flex' }}>
          <KButton k={k} size="sm" icon={<Lock size={14} strokeWidth={2.6} />} style={{ fontWeight: 700 }}>Start round 3</KButton>
        </span>
      </div>
      {/* workspace */}
      <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
        {/* tool rail */}
        <div style={{ width: 64, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '16px 0', background: c.surface, borderRight: line(k), boxSizing: 'border-box', flexShrink: 0 }}>
          {([MousePointer2, MessageSquarePlus, Sticker, Type, Hand] as typeof Hand[]).map((I, i) => (
            <span key={i} style={{ width: 40, height: 40, borderRadius: k.radius.sm, display: 'grid', placeItems: 'center', background: i === 1 ? c.primary : 'transparent', border: i === 1 ? line(k) : '2px solid transparent', boxShadow: i === 1 ? k.shadow : undefined, boxSizing: 'border-box' }}>
              <I size={19} strokeWidth={2.4} color={c.ink} />
            </span>
          ))}
          <span style={{ flex: 1 }} />
          <span style={num(k, 12, { color: c.ink })}>62%</span>
        </div>
        {/* canvas */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18, padding: '20px 28px', minWidth: 0, background: c.bg, boxSizing: 'border-box' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Chip k={k} bg={c.surface}>
              <MessageSquarePlus size={13} strokeWidth={2.5} /> Pin mode · click to critique
            </Chip>
            <span style={{ flex: 1 }} />
            <span style={body(k, 12.5, { color: c.muted, fontWeight: 600 })}>Template: Landing page teardown · 14 prompts</span>
          </span>
          <div style={{ flex: 1, display: 'flex', gap: 32, alignItems: 'flex-start', minHeight: 0 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              <span style={body(k, 12, { color: c.ink, fontWeight: 700, lineHeight: 1 })}>Desktop · 1440</span>
              <DesktopFrame k={k} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              <span style={body(k, 12, { color: c.ink, fontWeight: 700, lineHeight: 1 })}>Mobile · 390</span>
              <MobileFrame k={k} />
            </div>
          </div>
          <span style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {([[c.primary, 'Open', 9], [c.success, 'Resolved', 5], [c.raised, 'Selected', 1]] as [string, string, number][]).map(([f, l, n]) => (
              <span key={l} style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                <span style={{ width: 14, height: 14, borderRadius: 7, background: f, border: line(k), boxSizing: 'border-box' }} />
                <span style={body(k, 12.5, { color: c.ink, fontWeight: 600, lineHeight: 1 })}>{l} · {n}</span>
              </span>
            ))}
            <span style={{ flex: 1 }} />
            <span data-goto="community" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, ...body(k, 12.5, { color: c.ink, fontWeight: 700, lineHeight: 1, textDecoration: 'underline', textUnderlineOffset: 3 }) }}>
              Round 1 → 2 is trending in Community <ArrowUpRight size={14} strokeWidth={2.6} />
            </span>
          </span>
        </div>
        {/* comments rail */}
        <div style={{ width: 392, display: 'flex', flexDirection: 'column', background: c.surface, borderLeft: line(k), boxSizing: 'border-box', flexShrink: 0, minHeight: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 54, padding: '0 14px', borderBottom: line(k), boxSizing: 'border-box', flexShrink: 0 }}>
            <Chip k={k} bg={c.raised} h={32} shadow>Open · 9</Chip>
            <Chip k={k} h={32}>Resolved · 5</Chip>
            <span style={{ flex: 1 }} />
            <span style={body(k, 12, { color: c.muted, fontWeight: 600 })}>Newest first</span>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, padding: 12, overflow: 'hidden', minHeight: 0, background: c.bg }}>
            {THREADS.map((t) => (
              <ThreadCard key={t.pin} k={k} t={t} />
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 10, borderTop: line(k), flexShrink: 0 }}>
            <span style={{ flex: 1, display: 'flex', alignItems: 'center', height: 40, padding: '0 12px', borderRadius: k.radius.sm, border: line(k), boxSizing: 'border-box', ...body(k, 13, { color: c.muted }) }}>Reply to pin 3…</span>
            <span style={{ width: 40, height: 40, borderRadius: k.radius.sm, display: 'grid', placeItems: 'center', background: c.accent, border: line(k), boxShadow: k.shadow, boxSizing: 'border-box' }}>
              <Send size={16} strokeWidth={2.5} color={c.ink} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 2 · TEMPLATES                                                            */
/* ======================================================================== */

interface Tpl { name: string; cat: string; prompts: number; uses: string; fill: (k: Kit) => string; shape: 'landing' | 'phone' | 'table' | 'steps' | 'empty' | 'thumb' | 'logo' | 'voice'; pick?: boolean }

const TEMPLATES: Tpl[] = [
  { name: 'Landing page teardown', cat: 'Landing', prompts: 14, uses: '12.4k', fill: (k) => k.colors.primary, shape: 'landing', pick: true },
  { name: 'Onboarding audit', cat: 'Onboarding', prompts: 11, uses: '8.9k', fill: (k) => k.colors.accent, shape: 'steps' },
  { name: 'Pricing page roast', cat: 'Landing', prompts: 9, uses: '7.2k', fill: (k) => k.colors.glow, shape: 'table' },
  { name: 'Checkout friction hunt', cat: 'Checkout', prompts: 12, uses: '5.6k', fill: (k) => k.colors.raised, shape: 'phone' },
  { name: 'First-run empty states', cat: 'Onboarding', prompts: 8, uses: '4.1k', fill: (k) => k.colors.raised, shape: 'empty' },
  { name: 'Mobile thumb-zone check', cat: 'Mobile', prompts: 10, uses: '3.8k', fill: (k) => k.colors.glow, shape: 'thumb' },
  { name: 'Logo & wordmark crit', cat: 'Brand', prompts: 6, uses: '3.3k', fill: (k) => k.colors.accent, shape: 'logo' },
  { name: 'Brand voice gut-check', cat: 'Brand', prompts: 7, uses: '2.7k', fill: (k) => k.colors.primary, shape: 'voice' },
];

const CATS: [string, number][] = [
  ['All', 8],
  ['Landing', 2],
  ['Onboarding', 2],
  ['Checkout', 1],
  ['Mobile', 1],
  ['Brand', 2],
];

/** Flat wireframe thumbnail per template. */
function TplArt({ k, t }: { k: Kit; t: Tpl }) {
  const c = k.colors;
  const box = (extra: CSSProperties): CSSProperties => ({ background: c.surface, border: line(k), boxSizing: 'border-box', borderRadius: 4, ...extra });
  const ink = (w: number | string, h = 6): CSSProperties => ({ display: 'block', width: w, height: h, borderRadius: 2, background: c.ink, flexShrink: 0 });
  switch (t.shape) {
    case 'landing':
      return (
        <div style={box({ width: 168, height: 92, display: 'flex', flexDirection: 'column', gap: 6, padding: 10 })}>
          <span style={ink(54, 5)} />
          <span style={ink(120, 10)} />
          <span style={ink(90, 10)} />
          <span style={{ display: 'flex', gap: 6, paddingTop: 4 }}>
            <span style={{ ...ink(40, 14), background: c.accent, border: line(k, 1.5) }} />
            <span style={{ ...ink(40, 14), background: c.surface, border: line(k, 1.5) }} />
          </span>
        </div>
      );
    case 'steps':
      return (
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {[1, 2, 3].map((n) => (
            <span key={n} style={box({ width: 46, height: 62, display: 'grid', placeItems: 'center', background: n === 1 ? c.raised : c.surface })}>
              <span style={display(k, 20, { color: c.ink })}>{n}</span>
            </span>
          ))}
        </span>
      );
    case 'table':
      return (
        <span style={{ display: 'flex', alignItems: 'flex-end', gap: 6 }}>
          {[56, 76, 56].map((h, i) => (
            <span key={i} style={box({ width: 46, height: h, display: 'flex', flexDirection: 'column', gap: 5, padding: 7, background: i === 1 ? c.primary : c.surface })}>
              <span style={ink(22, 6)} />
              <span style={ink(30, 3)} />
              <span style={ink(26, 3)} />
            </span>
          ))}
        </span>
      );
    case 'phone':
      return (
        <div style={box({ width: 64, height: 96, borderRadius: 10, display: 'flex', flexDirection: 'column', gap: 5, padding: 8, justifyContent: 'flex-end' })}>
          <span style={ink(40, 4)} />
          <span style={ink(30, 4)} />
          <span style={{ ...ink('100%', 14), background: c.success, border: line(k, 1.5) }} />
        </div>
      );
    case 'empty':
      return (
        <div style={box({ width: 150, height: 86, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, borderStyle: 'dashed' })}>
          <span style={{ width: 26, height: 26, borderRadius: 13, border: line(k), boxSizing: 'border-box', background: c.glow }} />
          <span style={ink(70, 5)} />
          <span style={ink(46, 4)} />
        </div>
      );
    case 'thumb':
      return (
        <div style={box({ width: 64, height: 96, borderRadius: 10, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: 0, overflow: 'hidden' })}>
          <span style={{ height: 40, background: c.success, borderTop: line(k) }} />
        </div>
      );
    case 'logo':
      return (
        <span style={{ display: 'flex', gap: 8 }}>
          {[c.surface, c.ink].map((f) => (
            <span key={f} style={box({ width: 66, height: 66, display: 'grid', placeItems: 'center', background: f })}>
              <span style={display(k, 30, { color: f === c.ink ? c.surface : c.ink, textTransform: 'none' })}>Aa</span>
            </span>
          ))}
        </span>
      );
    case 'voice':
      return (
        <div style={box({ display: 'flex', alignItems: 'center', padding: '8px 12px', borderRadius: 14 })}>
          <span style={body(k, 15, { color: c.ink, fontWeight: 700, lineHeight: 1.1 })}>“Hey there,{'\n'}friend!”</span>
        </div>
      );
  }
}

function TemplatesScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={screen(k)}>
      <MosaicNav k={k} active="Templates" />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18, padding: '26px 48px 30px', minHeight: 0 }}>
        {/* header */}
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 24 }}>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span style={display(k, 46, { color: c.ink })}>Steal a template.</span>
            <span style={body(k, 16, { color: c.muted })}>8 critique boards with the pins, prompts and Ship-it vote already set up.</span>
          </span>
          <span style={{ flex: 1 }} />
          <span style={{ display: 'flex', alignItems: 'center', gap: 10, width: 320, height: 46, padding: '0 14px', borderRadius: k.radius.md, border: line(k), boxSizing: 'border-box', background: c.surface, boxShadow: k.shadow }}>
            <Search size={17} strokeWidth={2.5} color={c.ink} />
            <span style={body(k, 14.5, { color: c.muted })}>Search 8 templates</span>
          </span>
        </div>
        {/* filter chips */}
        <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {CATS.map(([cat, n], i) => (
            <Chip key={cat} k={k} h={36} bg={i === 0 ? c.ink : c.surface} fg={i === 0 ? c.surface : c.ink} shadow={i !== 0}>
              {cat} <span style={{ opacity: 0.6 }}>{n}</span>
            </Chip>
          ))}
          <span style={{ flex: 1 }} />
          <span style={body(k, 13.5, { color: c.ink, fontWeight: 600 })}>Sort: Most used</span>
        </span>
        {/* grid */}
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gridTemplateRows: '1fr 1fr', gap: 22, minHeight: 0 }}>
          {TEMPLATES.map((t) => (
            <KCard key={t.name} k={k} pad={0} style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', minHeight: 0, position: 'relative' }}>
              <div style={{ height: 118, display: 'grid', placeItems: 'center', background: t.fill(k), borderBottom: line(k), flexShrink: 0, position: 'relative' }}>
                <TplArt k={k} t={t} />
                {t.pick && (
                  <span style={{ position: 'absolute', top: 10, right: 10, display: 'inline-flex' }}>
                    <Chip k={k} bg={c.raised} h={24} style={{ transform: 'rotate(3deg)' }}>Riot Studio uses this</Chip>
                  </span>
                )}
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, padding: '12px 14px 12px', minHeight: 0 }}>
                <span style={body(k, 11.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', lineHeight: 1 })}>{t.cat}</span>
                <span style={display(k, 16, { color: c.ink, lineHeight: 1.1 })}>{t.name}</span>
                <span style={{ flex: 1 }} />
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={num(k, 13, { color: c.ink })}>{t.uses} uses</span>
                  <span style={body(k, 12.5, { color: c.muted, lineHeight: 1 })}>· {t.prompts} prompts</span>
                  <span style={{ flex: 1 }} />
                  <span data-goto="board" style={{ width: 34, height: 34, borderRadius: k.radius.sm, display: 'grid', placeItems: 'center', background: t.pick ? c.primary : c.surface, border: line(k), boxShadow: k.shadow, boxSizing: 'border-box', flexShrink: 0 }}>
                    <ArrowRight size={16} strokeWidth={2.6} color={c.ink} />
                  </span>
                </span>
              </div>
            </KCard>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 3 · COMMUNITY                                                            */
/* ======================================================================== */

const LEADERS: [string, string, string, number, string][] = [
  ['MO', 'Maya Okafor', 'Northpaw', 2140, 'accent'],
  ['ZP', 'Zoe Park', 'Riot Studio', 1986, 'primary'],
  ['TR', 'Tomás Reyes', 'Halfmoon', 1702, 'glow'],
  ['AS', 'Aiko Sato', 'Northpaw', 1455, 'raised'],
  ['DM', 'Dev Malhotra', 'Riot Studio', 1310, 'accent'],
  ['PS', 'Priya Shah', 'Coldbrew', 1128, 'surface'],
];

/** Mini before/after landing frames for a post. */
function BeforeAfter({ k, kind }: { k: Kit; kind: 'brightloop' | 'fernway' }) {
  const c = k.colors;
  const g = (w: number | string, h = 5): CSSProperties => ({ display: 'block', width: w, height: h, borderRadius: 2, background: `color-mix(in srgb, ${c.ink} 18%, transparent)`, flexShrink: 0 });
  const panel = (label: string, after: boolean, inner: ReactNode) => (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, background: c.surface, border: line(k), borderRadius: k.radius.sm, overflow: 'hidden' }}>
      <span style={{ display: 'flex', alignItems: 'center', height: 26, padding: '0 10px', background: after ? c.success : c.danger, borderBottom: line(k), ...display(k, 11, { color: c.ink, letterSpacing: '0.04em' }) }}>{label}</span>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 7, padding: 10, minHeight: 0 }}>{inner}</div>
    </div>
  );
  if (kind === 'brightloop')
    return (
      <div style={{ display: 'flex', gap: 10, height: 212 }}>
        {panel(
          'Round 1',
          false,
          <>
            <span style={body(k, 12.5, { color: c.ink, fontWeight: 700, lineHeight: 1.05 })}>Money that loops back to you</span>
            <span style={g('80%')} />
            <span style={{ display: 'flex', gap: 5 }}>
              <span style={{ ...g(40, 14), background: c.accent }} />
              <span style={{ ...g(40, 14), background: c.accent }} />
            </span>
            <span style={{ flex: 1, borderRadius: 4, background: `color-mix(in srgb, ${c.glow} 55%, ${c.surface})` }} />
          </>,
        )}
        {panel(
          'Round 2',
          true,
          <>
            <span style={body(k, 12.5, { color: c.ink, fontWeight: 700, lineHeight: 1.05 })}>Money that loops back to you</span>
            <span style={g('80%')} />
            <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <span style={{ ...g(52, 14), background: c.accent }} />
              <span style={{ ...g(30, 3), background: c.ink }} />
            </span>
            <span style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, borderRadius: 4, background: `color-mix(in srgb, ${c.glow} 55%, ${c.surface})` }}>
              {['1', '2', '3'].map((n, i) => (
                <span key={n} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 20, height: 20, borderRadius: 10, background: c.surface, border: line(k, 1.5), boxSizing: 'border-box', display: 'grid', placeItems: 'center', ...body(k, 10, { color: c.ink, fontWeight: 700, lineHeight: 1 }) }}>{n}</span>
                  {i < 2 && <ArrowRight size={10} strokeWidth={3} color={c.ink} />}
                </span>
              ))}
            </span>
          </>,
        )}
      </div>
    );
  return (
    <div style={{ display: 'flex', gap: 10, height: 212 }}>
      {panel(
        'Before',
        false,
        <>
          <span style={{ display: 'flex', gap: 4 }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <span key={n} style={{ flex: 1, height: 6, borderRadius: 2, background: n === 1 ? c.ink : `color-mix(in srgb, ${c.ink} 18%, transparent)` }} />
            ))}
          </span>
          <span style={body(k, 11.5, { color: c.ink, fontWeight: 700, lineHeight: 1 })}>Step 1 of 5</span>
          {[0, 1, 2, 3].map((i) => <span key={i} style={{ ...g('100%', 14), background: 'transparent', border: `1.5px solid color-mix(in srgb, ${c.ink} 30%, transparent)` }} />)}
        </>,
      )}
      {panel(
        'After',
        true,
        <>
          <span style={{ display: 'flex', gap: 4 }}>
            {[1, 2].map((n) => (
              <span key={n} style={{ flex: 1, height: 6, borderRadius: 2, background: n === 1 ? c.ink : `color-mix(in srgb, ${c.ink} 18%, transparent)` }} />
            ))}
          </span>
          <span style={body(k, 11.5, { color: c.ink, fontWeight: 700, lineHeight: 1 })}>Step 1 of 2</span>
          <span style={{ ...g('100%', 14), background: 'transparent', border: `1.5px solid color-mix(in srgb, ${c.ink} 30%, transparent)` }} />
          <span style={{ flex: 1 }} />
          <span style={{ ...g('100%', 18), background: c.success, border: line(k, 1.5) }} />
        </>,
      )}
    </div>
  );
}

function Post({ k, kind }: { k: Kit; kind: 'brightloop' | 'fernway' }) {
  const c = k.colors;
  const riot = kind === 'brightloop';
  return (
    <KCard k={k} pad={16} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {riot ? <Stack k={k} ids={['ZP', 'DM', 'ID']} size={30} /> : <span style={{ width: 30, height: 30, borderRadius: 15, background: c.accent, border: line(k), boxSizing: 'border-box', display: 'grid', placeItems: 'center', ...body(k, 11, { color: c.ink, fontWeight: 700, lineHeight: 1 }) }}>NP</span>}
        <span style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <span style={body(k, 14, { color: c.ink, fontWeight: 700, lineHeight: 1 })}>{riot ? 'Riot Studio' : 'Northpaw'}</span>
          <span style={body(k, 12, { color: c.muted, lineHeight: 1 })}>{riot ? '14 pins · 2 rounds · 6h ago' : '11 pins · 3 rounds · 1d ago'}</span>
        </span>
        <span style={{ flex: 1 }} />
        {riot && <Chip k={k} bg={c.raised} h={26}><Flame size={12} strokeWidth={2.6} /> Hot</Chip>}
      </span>
      <BeforeAfter k={k} kind={kind} />
      <span style={display(k, 19, { color: c.ink, lineHeight: 1.1 })}>{riot ? 'Brightloop homepage: one CTA, loop above the fold' : 'Fernway checkout: 5 steps down to 2'}</span>
      <span style={body(k, 13.5, { color: c.muted, lineHeight: 1.4 })}>{riot ? 'Pins 3 and 4 did the heavy lifting. Second CTA demoted, round-up diagram moved into the hero.' : 'Merged address + delivery, killed the account wall. Pin 6 found the dead step.'}</span>
      <span style={{ flex: 1 }} />
      <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 38, padding: '0 14px 0 10px', borderRadius: k.radius.button, background: riot ? c.primary : c.surface, border: line(k), boxShadow: k.shadow, boxSizing: 'border-box' }}>
          <ArrowBigUp size={19} strokeWidth={2.4} color={c.ink} fill={riot ? c.ink : 'none'} />
          <span style={num(k, 15, { color: c.ink })}>{riot ? '1,284' : '962'}</span>
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <MessageCircle size={16} strokeWidth={2.4} color={c.ink} />
          <span style={num(k, 13.5, { color: c.ink })}>{riot ? '86' : '41'}</span>
        </span>
        <span style={{ flex: 1 }} />
        <span data-goto="board" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, ...body(k, 13.5, { color: c.ink, fontWeight: 700, lineHeight: 1, textDecoration: 'underline', textUnderlineOffset: 3 }) }}>
          Open board <ArrowUpRight size={15} strokeWidth={2.6} />
        </span>
      </span>
    </KCard>
  );
}

function CommunityScreen({ k }: { k: Kit }) {
  const c = k.colors;
  const tone: Record<string, string> = { accent: c.accent, primary: c.primary, glow: c.glow, raised: c.raised, surface: c.surface };
  return (
    <div style={screen(k)}>
      <MosaicNav k={k} active="Community" />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 20, padding: '24px 48px 30px', minHeight: 0 }}>
        {/* weekly challenge */}
        <KCard k={k} pad={0} style={{ display: 'flex', alignItems: 'stretch', background: c.primary, overflow: 'hidden', flexShrink: 0 }}>
          <div style={{ width: 128, display: 'grid', placeItems: 'center', background: c.ink, flexShrink: 0 }}>
            <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <Trophy size={26} strokeWidth={2.4} color={c.raised} />
              <span style={display(k, 34, { color: c.raised })}>#47</span>
            </span>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, padding: '18px 24px' }}>
            <span style={body(k, 12.5, { color: c.ink, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', lineHeight: 1 })}>Weekly challenge</span>
            <span style={display(k, 32, { color: c.ink })}>Roast this pricing page</span>
            <span style={body(k, 14, { color: c.ink, fontWeight: 600 })}>
              Halfmoon’s 4-tier table hides the cheapest plan. Best teardown wins <span data-goto="pricing" style={{ textDecoration: 'underline', textUnderlineOffset: 3, fontWeight: 700 }}>a year of Studio</span>.
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0 24px' }}>
            {([['312', 'entries'], ['2d 14h', 'left']] as [string, string][]).map(([v, l]) => (
              <span key={l} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 5, width: 96, height: 72, background: c.surface, border: line(k), borderRadius: k.radius.md, boxSizing: 'border-box' }}>
                <span style={display(k, 20, { color: c.ink, letterSpacing: 0 })}>{v}</span>
                <span style={body(k, 12, { color: c.muted, fontWeight: 600, lineHeight: 1 })}>{l}</span>
              </span>
            ))}
            <span data-goto="board" style={{ display: 'inline-flex' }}>
              <KButton k={k} kind="secondary" style={{ background: c.raised, fontWeight: 700 }} icon={<Timer size={16} strokeWidth={2.5} />}>Enter challenge</KButton>
            </span>
          </div>
        </KCard>
        {/* feed + leaderboard */}
        <div style={{ flex: 1, display: 'flex', gap: 24, minHeight: 0 }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={display(k, 22, { color: c.ink })}>Before / after</span>
              <span style={{ flex: 1 }} />
              {['Hot', 'New', 'Top this week'].map((t, i) => (
                <Chip key={t} k={k} bg={i === 0 ? c.ink : c.surface} fg={i === 0 ? c.surface : c.ink} h={32}>{t}</Chip>
              ))}
            </span>
            <div style={{ flex: 1, display: 'flex', gap: 20, minHeight: 0 }}>
              <Post k={k} kind="brightloop" />
              <Post k={k} kind="fernway" />
            </div>
          </div>
          <KCard k={k} pad={0} style={{ width: 330, display: 'flex', flexDirection: 'column', flexShrink: 0, overflow: 'hidden', background: c.glow }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '16px 18px', borderBottom: line(k) }}>
              <Crown size={20} strokeWidth={2.5} color={c.ink} />
              <span style={display(k, 18, { color: c.ink })}>Top critics</span>
              <span style={{ flex: 1 }} />
              <span style={body(k, 12, { color: c.ink, fontWeight: 600 })}>This week</span>
            </span>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: c.surface }}>
              {LEADERS.map(([ini, name, team, pts, t], i) => {
                const riot = team === 'Riot Studio';
                return (
                  <span key={ini} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, padding: '0 18px', borderBottom: i < LEADERS.length - 1 ? line(k) : undefined, background: riot ? `color-mix(in srgb, ${c.raised} 60%, ${c.surface})` : c.surface }}>
                    <span style={display(k, 18, { color: c.ink, width: 22, letterSpacing: 0 })}>{i + 1}</span>
                    <span style={{ width: 32, height: 32, borderRadius: 16, background: tone[t], border: line(k), boxSizing: 'border-box', display: 'grid', placeItems: 'center', flexShrink: 0, ...body(k, 11.5, { color: c.ink, fontWeight: 700, lineHeight: 1 }) }}>{ini}</span>
                    <span style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1, minWidth: 0 }}>
                      <span style={body(k, 14, { color: c.ink, fontWeight: 700, lineHeight: 1 })}>{name}</span>
                      <span style={body(k, 12, { color: c.muted, lineHeight: 1 })}>{team}</span>
                    </span>
                    <span style={num(k, 14, { color: c.ink })}>{pts.toLocaleString('en-US')}</span>
                  </span>
                );
              })}
            </div>
            <span data-goto="pricing" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '14px 18px', borderTop: line(k), background: c.ink }}>
              <span style={body(k, 13, { color: c.surface, fontWeight: 600, lineHeight: 1.3, flex: 1 })}>Points = upvoted pins. Pro gets critic badges.</span>
              <ArrowRight size={16} strokeWidth={2.6} color={c.raised} />
            </span>
          </KCard>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 4 · PRICING                                                              */
/* ======================================================================== */

/** Per-editor list prices. Yearly = 12 × monthly × 0.8. */
const PRO_MO = 15;
const STUDIO_MO = 30;
const yearly = (mo: number) => mo * 12 * 0.8; // 144, 288
const perMo = (mo: number) => yearly(mo) / 12; // 12, 24
const saved = (mo: number) => mo * 12 - yearly(mo); // 36, 72
const savePct = (mo: number) => Math.round((saved(mo) / (mo * 12)) * 100); // 20

interface Tier { name: string; blurb: string; price: string; was?: string; unit: string; note: string; cta: string; goto: string; fill: (k: Kit) => string; feats: string[]; flag?: string }

const TIERS: Tier[] = [
  {
    name: 'Free', blurb: 'One team, one board at a time.', price: '$0', unit: 'forever', note: 'No card. Riot Studio is here now.', cta: 'Current plan', goto: 'board', fill: (k) => k.colors.surface, flag: 'Your plan',
    feats: ['3 active boards', '2 critique rounds per board', 'Unlimited commenters & voters', 'All 8 templates'],
  },
  {
    name: 'Pro', blurb: 'For teams critiquing every week.', price: `$${perMo(PRO_MO)}`, was: `$${PRO_MO}`, unit: 'per editor / mo, billed yearly', note: `$${yearly(PRO_MO)}/yr · save $${saved(PRO_MO)} (${savePct(PRO_MO)}%)`, cta: 'Upgrade to Pro', goto: 'board', fill: (k) => k.colors.primary, flag: 'Most loud',
    feats: ['Unlimited boards & rounds', 'Before / after compare', 'Sticker & vote packs', 'Critic badges in Community'],
  },
  {
    name: 'Studio', blurb: 'For agencies running client crits.', price: `$${perMo(STUDIO_MO)}`, was: `$${STUDIO_MO}`, unit: 'per editor / mo, billed yearly', note: `$${yearly(STUDIO_MO)}/yr · save $${saved(STUDIO_MO)} (${savePct(STUDIO_MO)}%)`, cta: 'Talk to us', goto: 'pricing', fill: (k) => k.colors.accent,
    feats: ['Everything in Pro', 'Client guest links', 'Private team challenges', 'SSO & audit log'],
  },
];

const MATRIX: [string, string, string, string][] = [
  ['Active boards', '3', 'Unlimited', 'Unlimited'],
  ['Critique rounds per board', '2', 'Unlimited', 'Unlimited'],
  ['Commenters & voters', 'Unlimited', 'Unlimited', 'Unlimited'],
  ['Before / after compare', '—', '✓', '✓'],
  ['Client guest links', '—', '—', '✓'],
  ['SSO & audit log', '—', '—', '✓'],
];

const RIOT_EDITORS = 5;

function Cell({ k, v }: { k: Kit; v: string }) {
  const c = k.colors;
  if (v === '✓')
    return (
      <span style={{ width: 22, height: 22, borderRadius: 11, background: c.success, border: line(k), boxSizing: 'border-box', display: 'grid', placeItems: 'center' }}>
        <Check size={12} strokeWidth={3.5} color={c.ink} />
      </span>
    );
  if (v === '—') return <Minus size={16} strokeWidth={2.5} color={c.muted} />;
  return <span style={body(k, 13, { color: c.ink, fontWeight: 700, lineHeight: 1 })}>{v}</span>;
}

function PricingScreen({ k }: { k: Kit }) {
  const c = k.colors;
  const riotYear = RIOT_EDITORS * yearly(PRO_MO); // 720
  const riotMonthly = RIOT_EDITORS * PRO_MO * 12; // 900
  return (
    <div style={screen(k)}>
      <MosaicNav k={k} active="Pricing" />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18, padding: '20px 48px 24px', minHeight: 0 }}>
        {/* header + toggle */}
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 24 }}>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span style={display(k, 38, { color: c.ink })}>Pay for loud. Not for lurkers.</span>
            <span style={body(k, 15.5, { color: c.muted })}>You pay per editor. Commenters and voters are free on every plan.</span>
          </span>
          <span style={{ flex: 1 }} />
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: 4, borderRadius: 999, background: c.surface, border: line(k), boxShadow: k.shadow }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', height: 34, padding: '0 16px', ...body(k, 14, { color: c.ink, fontWeight: 600, lineHeight: 1 }) }}>Monthly</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 34, padding: '0 8px 0 16px', borderRadius: 999, background: c.ink, ...body(k, 14, { color: c.surface, fontWeight: 700, lineHeight: 1 }) }}>
              Yearly
              <span style={{ display: 'inline-flex', alignItems: 'center', height: 22, padding: '0 8px', borderRadius: 999, background: c.glow, ...body(k, 11.5, { color: c.ink, fontWeight: 700, lineHeight: 1 }) }}>−{savePct(PRO_MO)}%</span>
            </span>
          </span>
        </div>
        {/* tiers */}
        <div style={{ display: 'flex', gap: 24, flexShrink: 0 }}>
          {TIERS.map((t) => {
            const pro = t.name === 'Pro';
            return (
              <KCard key={t.name} k={k} pad={18} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0, position: 'relative', background: t.fill(k) }}>
                {t.flag && (
                  <span style={{ position: 'absolute', top: -13, right: 18, display: 'inline-flex' }}>
                    <Chip k={k} bg={pro ? c.raised : c.ink} fg={pro ? c.ink : c.surface} h={26} shadow={pro} style={{ transform: pro ? 'rotate(4deg)' : undefined, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{t.flag}</Chip>
                  </span>
                )}
                <span style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                  <span style={display(k, 24, { color: c.ink })}>{t.name}</span>
                  <span style={body(k, 13, { color: c.ink, fontWeight: 600 })}>{t.blurb}</span>
                </span>
                <span style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                  <span style={display(k, 46, { color: c.ink, letterSpacing: '-0.03em' })}>{t.price}</span>
                  {t.was && <span style={num(k, 18, { color: c.ink, textDecoration: 'line-through', opacity: 0.55 })}>{t.was}</span>}
                  <span style={body(k, 13, { color: c.ink, fontWeight: 600, lineHeight: 1.2 })}>{t.unit}</span>
                </span>
                <span style={{ display: 'inline-flex', alignSelf: 'flex-start', alignItems: 'center', height: 26, padding: '0 10px', borderRadius: k.radius.sm, background: pro || t.name === 'Studio' ? c.surface : c.bg, border: line(k), boxSizing: 'border-box', ...body(k, 12.5, { color: c.ink, fontWeight: 700, lineHeight: 1 }) }}>{t.note}</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5, paddingTop: 10, borderTop: line(k) }}>
                  {t.feats.map((f) => (
                    <span key={f} style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                      <span style={{ width: 18, height: 18, borderRadius: 4, background: c.surface, border: line(k), boxSizing: 'border-box', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                        <Check size={11} strokeWidth={3.5} color={c.ink} />
                      </span>
                      <span style={body(k, 14, { color: c.ink, fontWeight: 600, lineHeight: 1.2 })}>{f}</span>
                    </span>
                  ))}
                </div>
                <span data-goto={t.goto} style={{ display: 'flex', paddingTop: 4 }}>
                  <KButton k={k} kind={pro ? 'primary' : 'secondary'} style={{ flex: 1, fontWeight: 700, background: pro ? c.ink : c.surface, color: pro ? c.surface : c.ink }} icon={pro ? <ArrowRight size={16} strokeWidth={2.6} /> : undefined}>
                    {t.cta}
                  </KButton>
                </span>
              </KCard>
            );
          })}
        </div>
        {/* matrix + faq */}
        <div style={{ flex: 1, display: 'flex', gap: 24, minHeight: 0 }}>
          <KCard k={k} pad={0} style={{ flex: 1.3, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
            {[['Compare', 'Free', 'Pro', 'Studio'] as [string, string, string, string], ...MATRIX].map((row, ri) => (
              <span key={row[0]} style={{ flex: 1, display: 'flex', alignItems: 'center', padding: '0 18px', background: ri === 0 ? c.ink : ri % 2 ? c.surface : c.bg, borderBottom: ri < MATRIX.length ? `1px solid ${c.ink}` : undefined }}>
                <span style={ri === 0 ? display(k, 13, { color: c.surface, flex: 1.6 }) : body(k, 13.5, { color: c.ink, fontWeight: 600, lineHeight: 1, flex: 1.6 })}>{row[0]}</span>
                {row.slice(1).map((v, i) => (
                  <span key={i} style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
                    {ri === 0 ? <span style={display(k, 13, { color: i === 1 ? c.primary : c.surface })}>{v}</span> : <Cell k={k} v={v} />}
                  </span>
                ))}
              </span>
            ))}
          </KCard>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
            <KCard k={k} pad={14} style={{ display: 'flex', alignItems: 'center', gap: 12, background: c.raised }}>
              <Stack k={k} ids={['ZP', 'DM', 'ID', 'KM', 'LB']} size={28} />
              <span style={body(k, 13, { color: c.ink, fontWeight: 600, lineHeight: 1.3, flex: 1 })}>
                Riot Studio on Pro: {RIOT_EDITORS} editors × ${yearly(PRO_MO)} = <b style={{ fontWeight: 700 }}>${riotYear}/yr</b>, not ${riotMonthly}.
              </span>
            </KCard>
            {([
              ['Who counts as an editor?', 'Anyone who drops pins or starts a round. Commenters never cost a seat.'],
              ['What happens after round 2 on Free?', 'The board locks to comments. Go Pro and round 3 opens, pins carried over.'],
            ] as [string, string][]).map(([q, a]) => (
              <KCard key={q} k={k} pad={14} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, minHeight: 0 }}>
                <span style={body(k, 14.5, { color: c.ink, fontWeight: 700, lineHeight: 1.2 })}>{q}</span>
                <span style={body(k, 13, { color: c.muted, lineHeight: 1.38 })}>{a}</span>
              </KCard>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- registration ---------- */

export const MOSAIC_SCREENS: KitScreenDef[] = [
  { id: 'board', name: 'Board', C: BoardScreen },
  { id: 'templates', name: 'Templates', C: TemplatesScreen },
  { id: 'community', name: 'Community', C: CommunityScreen },
  { id: 'pricing', name: 'Pricing', C: PricingScreen },
];
