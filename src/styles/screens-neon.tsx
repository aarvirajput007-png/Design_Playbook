/**
 * Neon Arcade (Lucky Block) kit screens: one player's hour — starz39 holds one 2-USDT ticket in
 * Block #239504 (numbers 04 11 17 23 29 34). He picks on Play, watches the live draw with two hits
 * so far, checks his wallet (148.20 USDT, a 39.60 win from #239488 waiting to be claimed), and the
 * winners board where NovaRex just took the #239488 jackpot. Every surface is 1280×800, drawn only
 * from the kit's tokens, flexbox + gap/padding (no margins), inline styles. Glow is reserved for
 * signal: the live moment, the selected numbers, the one primary CTA.
 */
import type { CSSProperties, ReactNode } from 'react';
import { ArrowDownToLine, ArrowUpRight, Check, ExternalLink, MessageCircle, Radio, Send, ShieldCheck, Shuffle, Sparkles, Ticket, Trophy, Users, Wallet } from 'lucide-react';
import type { Kit } from './kits';
import { KBadge, KCard } from './KitHero';
import { SCREEN_W, SCREEN_H, type KitScreenDef } from './KitScreens';

/* ---------- type helpers ---------- */

const display = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'${k.fonts.display.family}', system-ui, sans-serif`,
  fontWeight: k.fonts.display.weight,
  letterSpacing: `${k.fonts.display.tracking}em`,
  textTransform: k.fonts.display.upper ? 'uppercase' : undefined,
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
const mono = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'${k.fonts.mono ?? k.fonts.body.family}', ui-monospace, monospace`,
  fontSize: size,
  fontVariantNumeric: 'tabular-nums',
  lineHeight: 1.2,
  ...extra,
});

/* ---------- the storyline's shared numbers ---------- */

const USER = 'starz39';
const TICKET_PRICE = '2.00'; // USDT per ticket
const BALANCE = '148.20'; // after buying the #239504 ticket at 17:42 UTC
const MY_NUMBERS = [4, 11, 17, 23, 29, 34];
const DRAWN = [7, 11, 23, 31]; // balls 1–4 of Block #239504, two still to come
// Block #239504: 8,900 tickets × 2 USDT = 17,800 gross − 1% protocol fee 178 = 17,622 pool.
// Tiers: Match 6 → 70% (12,335.40) · Match 5 → 20% (3,524.40) · Match 4 → 10% (1,762.20).
// Block #239488: 9,000 × 2 = 18,000 − 180 = 17,820 pool → M6 12,474.00 (NovaRex),
// M5 3,564 ÷ 6 = 594.00, M4 1,782 ÷ 45 = 39.60 (starz39's pending claim).
// Block #239410: 8,000 × 2 = 16,000 − 160 = 15,840 pool → M4 1,584 ÷ 180 = 8.80 (paid).

/* ---------- shared chrome: Lucky Block top nav + footer ---------- */

const NAV_GOTO: Record<string, string> = { Play: 'play', 'How it works': 'draw', FAQ: 'landing', Verify: 'winners' };

function NeonNav({ k, active }: { k: Kit; active?: string }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 26, height: 64, padding: '0 28px', background: c.surface, borderBottom: `1px solid ${c.border}`, flexShrink: 0 }}>
      <span data-goto="landing" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ width: 32, height: 32, borderRadius: 10, background: `linear-gradient(135deg, ${c.primary}, ${c.glow})`, display: 'grid', placeItems: 'center', color: c.onPrimary }}>
          <Trophy size={16} />
        </span>
        <span style={display(k, 15, { color: c.ink, letterSpacing: '0em' })}>{k.hero.brand}</span>
      </span>
      <span style={{ display: 'flex', gap: 2, alignItems: 'center', height: '100%' }}>
        {k.hero.nav.map((n) => (
          <span key={n} data-goto={NAV_GOTO[n]} style={{ display: 'flex', alignItems: 'center', height: 34, padding: '0 13px', borderRadius: 999, background: n === active ? c.raised : 'transparent', border: `1px solid ${n === active ? c.border : 'transparent'}` }}>
            <span style={body(k, 13.5, { color: n === active ? c.accent : c.muted, fontWeight: n === active ? 700 : 600, lineHeight: 1 })}>{n}</span>
          </span>
        ))}
      </span>
      <span style={{ flex: 1 }} />
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 32, padding: '0 12px', borderRadius: 999, border: `1px solid ${c.border}`, background: c.raised }}>
        <span style={{ width: 7, height: 7, borderRadius: 4, background: c.success }} />
        <span style={mono(k, 12, { color: c.muted })}>Next draw</span>
        <span style={mono(k, 12.5, { color: c.ink, fontWeight: 700 })}>18:00 UTC</span>
      </span>
      <span data-goto="wallet" style={{ display: 'inline-flex', alignItems: 'center', gap: 9, height: 38, padding: '0 6px 0 13px', borderRadius: 999, border: `1px solid ${c.border}`, background: c.raised }}>
        <Wallet size={14} color={c.accent} />
        <span style={mono(k, 13.5, { color: c.ink, fontWeight: 700 })}>{BALANCE} USDT</span>
        <span style={{ width: 27, height: 27, borderRadius: 14, background: `linear-gradient(135deg, ${c.accent}, ${c.primary})`, display: 'grid', placeItems: 'center' }}>
          <span style={body(k, 11, { color: c.onPrimary, fontWeight: 800, lineHeight: 1 })}>S</span>
        </span>
      </span>
    </div>
  );
}

function NeonFooter({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, height: 34, padding: '0 28px', borderTop: `1px solid ${c.border}`, background: c.surface, flexShrink: 0 }}>
      <span style={body(k, 10.5, { color: c.muted })}>18+ only · Play responsibly — set deposit limits in your wallet. Lucky Block is entertainment, not an investment.</span>
      <span style={{ flex: 1 }} />
      <span style={body(k, 10.5, { color: c.muted })}>Provably fair · every draw verifiable on-chain</span>
      <span style={mono(k, 10.5, { color: c.muted })}>© 2026 Lucky Block</span>
    </div>
  );
}

function Shell({ k, active, children, glow }: { k: Kit; active?: string; children: ReactNode; glow?: boolean }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: glow ? `radial-gradient(55% 42% at 50% 0%, ${c.glow}36, transparent 62%), ${c.bg}` : c.bg, display: 'flex', flexDirection: 'column' }}>
      <NeonNav k={k} active={active} />
      <div style={{ flex: 1, display: 'flex', minHeight: 0, padding: '16px 28px', gap: k.spacing.gap }}>{children}</div>
      <NeonFooter k={k} />
    </div>
  );
}

/** Lottery ball: a number chip. Hit = drawn + on my ticket; sel = picked. */
function Ball({ k, n, size = 44, sel, hit, dim }: { k: Kit; n: number; size?: number; sel?: boolean; hit?: boolean; dim?: boolean }) {
  const c = k.colors;
  const bg = hit ? `linear-gradient(135deg, ${c.accent}, ${c.primary})` : sel ? `linear-gradient(135deg, ${c.primary}, ${c.glow})` : c.raised;
  return (
    <span style={{ width: size, height: size, borderRadius: size / 2, background: bg, border: `1px solid ${sel || hit ? 'transparent' : c.border}`, boxShadow: hit ? `0 0 16px ${c.accent}55` : sel ? `0 0 14px ${c.primary}55` : undefined, display: 'grid', placeItems: 'center', flexShrink: 0, opacity: dim ? 0.45 : 1 }}>
      <span style={mono(k, size * 0.36, { color: sel || hit ? c.onPrimary : c.ink, fontWeight: 700 })}>{String(n).padStart(2, '0')}</span>
    </span>
  );
}

function SectionLabel({ k, children }: { k: Kit; children: ReactNode }) {
  return <span style={body(k, 11, { color: k.colors.muted, fontWeight: 800, letterSpacing: '0.09em', textTransform: 'uppercase' })}>{children}</span>;
}

const TIERS: [string, string, string][] = [
  ['Match 6', '70% of pool', '12,335.40'],
  ['Match 5', '20% of pool', '3,524.40'],
  ['Match 4', '10% of pool', '1,762.20'],
];

/* ======================================================================== */
/* 1 · PLAY — ticket picker                                                 */
/* ======================================================================== */

function PlayScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <Shell k={k} active="Play">
      {/* picker */}
      <KCard k={k} pad={20} style={{ flex: 1.55, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <span style={display(k, 19, { color: c.ink })}>Pick 6 of 36</span>
            <span style={body(k, 12, { color: c.muted })}>Block #239504 · {TICKET_PRICE} USDT per ticket · odds of Match 6: 1 in 1,947,792</span>
          </span>
          <span style={{ flex: 1 }} />
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 34, padding: '0 14px', borderRadius: k.radius.button, border: `1px solid ${c.border}`, background: c.raised }}>
            <Shuffle size={14} color={c.accent} />
            <span style={body(k, 12.5, { color: c.ink, fontWeight: 700, lineHeight: 1 })}>Quick pick</span>
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', height: 34, padding: '0 12px', borderRadius: k.radius.button, border: `1px solid ${c.border}` }}>
            <span style={body(k, 12.5, { color: c.muted, fontWeight: 600, lineHeight: 1 })}>Clear</span>
          </span>
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, justifyContent: 'center' }}>
          {[0, 1, 2, 3, 4, 5].map((row) => (
            <div key={row} style={{ display: 'flex', gap: 10 }}>
              {[1, 2, 3, 4, 5, 6].map((col) => {
                const n = row * 6 + col;
                const sel = MY_NUMBERS.includes(n);
                return (
                  <span key={n} style={{ flex: 1, height: 56, borderRadius: k.radius.md, background: sel ? `linear-gradient(135deg, ${c.primary}, ${c.glow})` : c.raised, border: `1px solid ${sel ? 'transparent' : c.border}`, boxShadow: sel ? `0 0 18px ${c.primary}59` : undefined, display: 'grid', placeItems: 'center' }}>
                    <span style={mono(k, 17, { color: sel ? c.onPrimary : c.ink, fontWeight: 700 })}>{String(n).padStart(2, '0')}</span>
                  </span>
                );
              })}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, borderTop: `1px solid ${c.border}`, paddingTop: 12 }}>
          <SectionLabel k={k}>Your pick</SectionLabel>
          <span style={{ display: 'flex', gap: 7 }}>
            {MY_NUMBERS.map((n) => (
              <Ball key={n} k={k} n={n} size={32} sel />
            ))}
          </span>
          <span style={{ flex: 1 }} />
          <span style={body(k, 12, { color: c.success, fontWeight: 700 })}>
            <Check size={12} style={{ verticalAlign: '-1px' }} /> 6 of 6 picked
          </span>
        </div>
      </KCard>
      {/* right rail */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: k.spacing.gap, minWidth: 0 }}>
        <KCard k={k} pad={18} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <SectionLabel k={k}>Draw countdown · Block #239504</SectionLabel>
            <span style={{ flex: 1 }} />
            <span data-goto="winners" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <span style={body(k, 11.5, { color: c.accent, fontWeight: 700 })}>Last results</span>
              <ArrowUpRight size={12} color={c.accent} />
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
            <span style={mono(k, 40, { color: c.ink, fontWeight: 700, textShadow: `0 0 24px ${c.primary}66` })}>12:31</span>
            <span style={body(k, 12, { color: c.muted })}>until 18:00 UTC · sales close 17:55</span>
          </div>
          <div style={{ display: 'flex', gap: 14 }}>
            {([
              ['17,622', 'Pool · USDT'],
              ['8,900', 'Tickets sold'],
              ['22,458', 'Watching'],
            ] as [string, string][]).map(([v, l]) => (
              <span key={l} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, borderRadius: k.radius.sm, background: c.raised, border: `1px solid ${c.border}`, padding: '8px 10px' }}>
                <span style={mono(k, 15, { color: c.ink, fontWeight: 700 })}>{v}</span>
                <span style={body(k, 10.5, { color: c.muted })}>{l}</span>
              </span>
            ))}
          </div>
        </KCard>
        <KCard k={k} pad={18} style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <SectionLabel k={k}>Your ticket</SectionLabel>
            <span style={{ flex: 1 }} />
            <KBadge k={k} tone="success">
              <Check size={12} /> 1 in this draw
            </KBadge>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={body(k, 13, { color: c.muted })}>Ticket price</span>
            <span style={mono(k, 13.5, { color: c.ink, fontWeight: 700 })}>{TICKET_PRICE} USDT</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={body(k, 13, { color: c.muted })}>Protocol fee (in price)</span>
            <span style={mono(k, 13.5, { color: c.ink })}>1%</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={body(k, 13, { color: c.muted })}>Balance after purchase</span>
            <span style={mono(k, 13.5, { color: c.ink })}>146.20 USDT</span>
          </div>
          <span data-goto="draw" style={{ display: 'flex' }}>
            <span style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 9, height: 48, borderRadius: k.radius.button, background: `linear-gradient(135deg, ${c.primary}, ${c.glow})`, boxShadow: `0 0 26px ${c.primary}55`, ...body(k, 14.5, { color: c.onPrimary, fontWeight: 800, lineHeight: 1 }) }}>
              <Ticket size={16} /> Buy ticket · {TICKET_PRICE} USDT
            </span>
          </span>
          <span style={{ textAlign: 'center', ...body(k, 11, { color: c.muted }) }}>Numbers lock at sales close · refunds until 17:55 UTC</span>
        </KCard>
        <KCard k={k} pad={18} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 9, minHeight: 0 }}>
          <SectionLabel k={k}>Prize tiers · this pool</SectionLabel>
          {TIERS.map(([t, share, amt]) => (
            <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <span style={{ width: 70, ...body(k, 12.5, { color: c.ink, fontWeight: 700 }) }}>{t}</span>
              <span style={body(k, 11.5, { color: c.muted })}>{share}</span>
              <span style={{ flex: 1 }} />
              <span style={mono(k, 13, { color: t === 'Match 6' ? c.accent : c.ink, fontWeight: 700 })}>{amt} USDT</span>
            </div>
          ))}
          <span style={body(k, 10.5, { color: c.muted, lineHeight: 1.4 })}>Tier shares split equally between tickets in that tier. Unclaimed Match 6 rolls into the next block's pool.</span>
        </KCard>
      </div>
    </Shell>
  );
}

/* ======================================================================== */
/* 2 · LIVE DRAW — Block #239504 in progress                                */
/* ======================================================================== */

const CHAT: [string, string][] = [
  ['NovaRex', 'still shaking from last night 🏆'],
  ['pixelwitch', 'gg nova, my 594 landed too'],
  ['CryptoFox', 'gl everyone 🍀'],
  ['starz39', '11 and 23 already… come on 29'],
  ['ToxicBear', 'pot looks fat today'],
  ['Zero', 'verified #239488 myself, checks out'],
  ['LunaBets', 'ball 5 incoming 👀'],
  ['mori', 'quick pick carried me last week'],
];

function DrawScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <Shell k={k} active="Play" glow>
      {/* main column */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: k.spacing.gap, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 28, padding: '0 11px', borderRadius: 999, background: `color-mix(in srgb, ${c.danger} 18%, transparent)`, border: `1px solid ${c.danger}` }}>
            <Radio size={13} color={c.danger} />
            <span style={body(k, 11.5, { color: c.danger, fontWeight: 800, letterSpacing: '0.08em', lineHeight: 1 })}>LIVE</span>
          </span>
          <span style={display(k, 20, { color: c.ink })}>Block #239504</span>
          <span style={body(k, 12.5, { color: c.muted })}>Draw started 18:00:04 UTC · ball 5 of 6 revealing</span>
          <span style={{ flex: 1 }} />
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Users size={14} color={c.muted} />
            <span style={mono(k, 12.5, { color: c.muted })}>22,458 watching</span>
          </span>
        </div>
        {/* balls */}
        <KCard k={k} pad={20} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, minHeight: 0 }}>
          <span style={{ flex: 1 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, justifyContent: 'center' }}>
            {[0, 1, 2, 3, 4, 5].map((i) =>
              i < DRAWN.length ? (
                <Ball key={i} k={k} n={DRAWN[i]} size={84} hit={MY_NUMBERS.includes(DRAWN[i])} sel={!MY_NUMBERS.includes(DRAWN[i])} />
              ) : (
                <span key={i} style={{ width: 84, height: 84, borderRadius: 42, border: `1.5px dashed ${c.border}`, background: c.raised, display: 'grid', placeItems: 'center', boxShadow: i === DRAWN.length ? `0 0 26px ${c.glow}66` : undefined }}>
                  <span style={mono(k, 22, { color: c.muted })}>{i === DRAWN.length ? '· ·' : ''}</span>
                </span>
              )
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center' }}>
            <span style={body(k, 12, { color: c.muted })}>Drawn so far</span>
            <span style={mono(k, 12.5, { color: c.ink, fontWeight: 700 })}>07 · 11 · 23 · 31</span>
            <span style={body(k, 12, { color: c.muted })}>· cyan = on your ticket</span>
          </div>
          <span style={{ flex: 1 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 22, justifyContent: 'center', borderTop: `1px solid ${c.border}`, paddingTop: 13 }}>
            {([
              ['Pool', '17,622 USDT'],
              ['Match 6 pays', '12,335.40 USDT'],
              ['Tickets', '8,900'],
              ['Next block #239505', 'opens 18:05 UTC'],
            ] as [string, string][]).map(([l, v]) => (
              <span key={l} style={{ display: 'inline-flex', alignItems: 'baseline', gap: 7 }}>
                <span style={body(k, 11.5, { color: c.muted, fontWeight: 600 })}>{l}</span>
                <span style={mono(k, 12.5, { color: c.ink, fontWeight: 700 })}>{v}</span>
              </span>
            ))}
          </div>
        </KCard>
        {/* your ticket + hash */}
        <div style={{ display: 'flex', gap: k.spacing.gap }}>
          <KCard k={k} pad={16} style={{ flex: 1.1, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <SectionLabel k={k}>Your ticket · {USER}</SectionLabel>
              <span style={{ flex: 1 }} />
              <span data-goto="play" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <span style={body(k, 11.5, { color: c.accent, fontWeight: 700 })}>Play next block</span>
                <ArrowUpRight size={12} color={c.accent} />
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {MY_NUMBERS.map((n) => (
                <Ball key={n} k={k} n={n} size={38} hit={DRAWN.includes(n)} dim={!DRAWN.includes(n)} />
              ))}
              <span style={{ flex: 1 }} />
              <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1 }}>
                <span style={mono(k, 17, { color: c.accent, fontWeight: 700 })}>2 hits</span>
                <span style={body(k, 10.5, { color: c.muted })}>need 4 for Match 6</span>
              </span>
            </div>
          </KCard>
          <KCard k={k} pad={16} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 9 }}>
            <SectionLabel k={k}>Entropy · BTC block #915,204</SectionLabel>
            <span style={{ ...mono(k, 13, { color: c.ink }), background: c.bg, border: `1px solid ${c.border}`, borderRadius: k.radius.sm, padding: '10px 12px', whiteSpace: 'nowrap', overflow: 'hidden' }}>
              00000…0001A3C7F0B2<span style={{ color: c.accent }}>D91F22E0</span>
            </span>
            <span style={body(k, 11, { color: c.muted, lineHeight: 1.4 })}>First Bitcoin block mined after sales closed at 17:55 UTC. Nobody — including us — could know it in advance.</span>
          </KCard>
        </div>
        {/* provably fair strip */}
        <KCard k={k} pad={16} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ width: 38, height: 38, borderRadius: 12, background: c.raised, border: `1px solid ${c.border}`, display: 'grid', placeItems: 'center', color: c.success, flexShrink: 0 }}>
            <ShieldCheck size={19} />
          </span>
          {([
            ['1 · Commit', 'Server seed hash a94f…77b2 published before ticket sales opened.'],
            ['2 · Entropy', 'First BTC block after sales close supplies the public randomness.'],
            ['3 · Derive', 'SHA-256(seed ∥ block hash) → six values mod 36. Recompute it yourself.'],
          ] as [string, string][]).map(([t, b]) => (
            <span key={t} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
              <span style={body(k, 12, { color: c.ink, fontWeight: 800 })}>{t}</span>
              <span style={body(k, 11, { color: c.muted, lineHeight: 1.4 })}>{b}</span>
            </span>
          ))}
          <span data-goto="winners" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 36, padding: '0 15px', borderRadius: k.radius.button, border: `1px solid ${c.accent}`, flexShrink: 0 }}>
            <span style={body(k, 12.5, { color: c.accent, fontWeight: 700, lineHeight: 1 })}>Verify this draw</span>
            <ExternalLink size={13} color={c.accent} />
          </span>
        </KCard>
      </div>
      {/* chat rail */}
      <KCard k={k} pad={16} style={{ width: 288, display: 'flex', flexDirection: 'column', gap: 11, flexShrink: 0, minHeight: 0 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, ...body(k, 14, { color: c.ink, fontWeight: 800 }) }}>
          <MessageCircle size={16} /> Chat
          <span style={{ flex: 1 }} />
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, ...mono(k, 11.5, { color: c.muted }) }}>
            <span style={{ width: 7, height: 7, borderRadius: 4, background: c.success }} /> 22,458
          </span>
        </span>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, minHeight: 0, justifyContent: 'flex-end' }}>
          {CHAT.map(([a, b], i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span data-goto="winners" style={body(k, 11.5, { color: a === USER ? c.glow : c.accent, fontWeight: 800 })}>{a}</span>
              <span style={{ alignSelf: 'flex-start', background: c.raised, border: `1px solid ${c.border}`, borderRadius: 10, padding: '7px 11px', ...body(k, 12.5, { color: c.ink, lineHeight: 1.35 }) }}>{b}</span>
            </div>
          ))}
        </div>
        <span style={{ display: 'flex', alignItems: 'center', gap: 9, height: 40, padding: '0 13px', borderRadius: k.radius.button, border: `1px solid ${c.border}`, background: c.raised }}>
          <span style={{ flex: 1, ...body(k, 12.5, { color: c.muted }) }}>Say something…</span>
          <Send size={14} color={c.accent} />
        </span>
      </KCard>
    </Shell>
  );
}

/* ======================================================================== */
/* 3 · WALLET                                                               */
/* ======================================================================== */

interface Tx { date: string; type: string; detail: string; hash: string; amt: string; up: boolean; status: string }

const TXS: Tx[] = [
  { date: '29 Oct 17:42', type: 'Ticket', detail: 'Block #239504 · 1 ticket', hash: '0x9b4f…e21a', amt: '−2.00', up: false, status: 'Confirmed' },
  { date: '28 Oct 21:14', type: 'Deposit', detail: 'USDT · Polygon', hash: '0x5c88…07dd', amt: '+95.40', up: true, status: 'Confirmed' },
  { date: '28 Oct 18:03', type: 'Ticket', detail: 'Block #239488 · 1 ticket', hash: '0x3e1d…aa90', amt: '−2.00', up: false, status: 'Confirmed' },
  { date: '27 Oct 11:30', type: 'Withdraw', detail: 'USDT · Polygon', hash: '0xf4a1…c58b', amt: '−50.00', up: false, status: 'Confirmed' },
  { date: '25 Oct 20:15', type: 'Win', detail: 'Block #239410 · Match 4', hash: '0xd62b…9e07', amt: '+8.80', up: true, status: 'Paid' },
  { date: '25 Oct 19:02', type: 'Ticket', detail: 'Block #239410 · 1 ticket', hash: '0x08aa…41ce', amt: '−2.00', up: false, status: 'Confirmed' },
  { date: '24 Oct 13:20', type: 'Deposit', detail: 'USDT · Polygon', hash: '0x71c2…b3f4', amt: '+100.00', up: true, status: 'Confirmed' },
];

function WalletScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <Shell k={k}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: k.spacing.gap, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={display(k, 20, { color: c.ink })}>Wallet</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 28, padding: '0 11px', borderRadius: 999, border: `1px solid ${c.border}`, background: c.raised }}>
            <span style={mono(k, 11.5, { color: c.muted })}>{USER} · 0x7f3A…9c4E</span>
          </span>
          <span style={{ flex: 1 }} />
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 40, padding: '0 18px', borderRadius: k.radius.button, background: `linear-gradient(135deg, ${c.primary}, ${c.glow})`, boxShadow: `0 0 22px ${c.primary}50`, ...body(k, 13, { color: c.onPrimary, fontWeight: 800, lineHeight: 1 }) }}>
            <ArrowDownToLine size={15} /> Deposit
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 40, padding: '0 18px', borderRadius: k.radius.button, border: `1.5px solid ${c.border}`, ...body(k, 13, { color: c.ink, fontWeight: 700, lineHeight: 1 }) }}>
            <ArrowUpRight size={15} /> Withdraw
          </span>
        </div>
        {/* summary cards */}
        <div style={{ display: 'flex', gap: k.spacing.gap }}>
          <KCard k={k} pad={16} style={{ flex: 1.2, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <SectionLabel k={k}>Available balance</SectionLabel>
            <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 7 }}>
              <span style={mono(k, 27, { color: c.ink, fontWeight: 700 })}>{BALANCE}</span>
              <span style={body(k, 12.5, { color: c.muted })}>USDT</span>
            </span>
            <span style={body(k, 11, { color: c.muted })}>≈ $148.20 · USDT on Polygon</span>
          </KCard>
          <KCard k={k} pad={16} style={{ flex: 1.2, display: 'flex', flexDirection: 'column', gap: 4, border: `1px solid ${c.success}55` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <SectionLabel k={k}>Pending win</SectionLabel>
              <span style={{ flex: 1 }} />
              <span data-goto="winners" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <span style={body(k, 11, { color: c.accent, fontWeight: 700 })}>Verify</span>
                <ExternalLink size={11} color={c.accent} />
              </span>
            </div>
            <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 7 }}>
              <span style={mono(k, 27, { color: c.success, fontWeight: 700 })}>+39.60</span>
              <span style={body(k, 12.5, { color: c.muted })}>USDT</span>
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span style={body(k, 11, { color: c.muted })}>Block #239488 · Match 4 · 1,782 ÷ 45 winners</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', height: 20, padding: '0 8px', borderRadius: 999, background: `color-mix(in srgb, ${c.success} 16%, transparent)` }}>
                <span style={body(k, 10, { color: c.success, fontWeight: 800, lineHeight: 1 })}>CLAIM</span>
              </span>
            </span>
          </KCard>
          <KCard k={k} pad={16} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <SectionLabel k={k}>In play</SectionLabel>
              <span style={{ flex: 1 }} />
              <span data-goto="draw" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <span style={body(k, 11, { color: c.danger, fontWeight: 800 })}>LIVE</span>
                <Radio size={11} color={c.danger} />
              </span>
            </div>
            <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 7 }}>
              <span style={mono(k, 27, { color: c.ink, fontWeight: 700 })}>2.00</span>
              <span style={body(k, 12.5, { color: c.muted })}>USDT</span>
            </span>
            <span style={body(k, 11, { color: c.muted })}>1 ticket · Block #239504 · drawing now</span>
          </KCard>
        </div>
        {/* history */}
        <KCard k={k} pad={0} style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 18px', borderBottom: `1px solid ${c.border}` }}>
            <span style={body(k, 14, { color: c.ink, fontWeight: 800 })}>Transaction history</span>
            <span style={body(k, 11.5, { color: c.muted })}>last 6 days · all on Polygon</span>
            <span style={{ flex: 1 }} />
            <span data-goto="play" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Ticket size={13} color={c.accent} />
              <span style={body(k, 12, { color: c.accent, fontWeight: 700 })}>Play next draw</span>
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '7px 18px', borderBottom: `1px solid ${c.border}`, background: c.raised }}>
            <span style={{ width: 96, ...body(k, 10.5, { color: c.muted, fontWeight: 800, letterSpacing: '0.07em' }) }}>DATE (UTC)</span>
            <span style={{ width: 76, ...body(k, 10.5, { color: c.muted, fontWeight: 800, letterSpacing: '0.07em' }) }}>TYPE</span>
            <span style={{ flex: 1, ...body(k, 10.5, { color: c.muted, fontWeight: 800, letterSpacing: '0.07em' }) }}>DETAIL</span>
            <span style={{ width: 120, ...body(k, 10.5, { color: c.muted, fontWeight: 800, letterSpacing: '0.07em' }) }}>TX HASH</span>
            <span style={{ width: 90, textAlign: 'right', ...body(k, 10.5, { color: c.muted, fontWeight: 800, letterSpacing: '0.07em' }) }}>AMOUNT</span>
            <span style={{ width: 86, textAlign: 'right', ...body(k, 10.5, { color: c.muted, fontWeight: 800, letterSpacing: '0.07em' }) }}>STATUS</span>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            {TXS.map((t, i) => (
              <div key={t.hash} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 12, padding: '0 18px', borderTop: i ? `1px solid ${c.border}` : undefined, minHeight: 0 }}>
                <span style={{ width: 96, ...mono(k, 11.5, { color: c.muted }) }}>{t.date}</span>
                <span style={{ width: 76 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', height: 21, padding: '0 8px', borderRadius: 999, background: c.raised, border: `1px solid ${c.border}`, ...body(k, 10.5, { color: t.type === 'Win' ? c.success : c.ink, fontWeight: 700, lineHeight: 1 }) }}>{t.type}</span>
                </span>
                <span style={{ flex: 1, ...body(k, 12.5, { color: c.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }) }}>{t.detail}</span>
                <span style={{ width: 120, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <span style={mono(k, 11.5, { color: c.accent })}>{t.hash}</span>
                  <ExternalLink size={10} color={c.muted} />
                </span>
                <span style={{ width: 90, textAlign: 'right', ...mono(k, 12.5, { color: t.up ? c.success : c.ink, fontWeight: 700 }) }}>{t.amt}</span>
                <span style={{ width: 86, textAlign: 'right', ...body(k, 11, { color: t.status === 'Paid' ? c.success : c.muted, fontWeight: 600 }) }}>{t.status}</span>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 18px', borderTop: `1px solid ${c.border}`, background: c.raised }}>
            <span style={body(k, 11, { color: c.muted })}>Net last 6 days: +148.20 USDT (deposits 195.40 · tickets −6.00 · wins +8.80 · withdrawals −50.00)</span>
            <span style={{ flex: 1 }} />
            <span style={body(k, 11, { color: c.accent, fontWeight: 700 })}>Export CSV</span>
          </div>
        </KCard>
      </div>
    </Shell>
  );
}

/* ======================================================================== */
/* 4 · WINNERS                                                              */
/* ======================================================================== */

interface Win { rank: number; user: string; tier: string; block: string; amt: string; hash: string }

const BOARD: Win[] = [
  { rank: 1, user: 'NovaRex', tier: 'Match 6', block: '#239488', amt: '12,474.00', hash: '0x2fd1…8a4c' },
  { rank: 2, user: 'ToxicBear', tier: 'Match 5', block: '#239493', amt: '648.20', hash: '0x81be…3c55' },
  { rank: 3, user: 'pixelwitch', tier: 'Match 5', block: '#239488', amt: '594.00', hash: '0x4a07…d9e1' },
  { rank: 4, user: 'DegenKing', tier: 'Match 5', block: '#239488', amt: '594.00', hash: '0xcc30…72f8' },
  { rank: 5, user: 'LunaBets', tier: 'Match 5', block: '#239499', amt: '512.40', hash: '0x60d4…118b' },
  { rank: 6, user: 'CryptoFox', tier: 'Match 4', block: '#239501', amt: '41.80', hash: '0x9ae2…460c' },
  { rank: 7, user: 'Zero', tier: 'Match 4', block: '#239495', amt: '38.25', hash: '0x17f5…b0d3' },
];

function WinnersScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <Shell k={k} active="Verify">
      <div style={{ flex: 1.65, display: 'flex', flexDirection: 'column', gap: k.spacing.gap, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={display(k, 20, { color: c.ink })}>Winners</span>
          <span style={{ display: 'inline-flex', gap: 4, padding: 3, borderRadius: 999, background: c.raised, border: `1px solid ${c.border}` }}>
            {['Leaderboard · 24h', 'Biggest pots', 'Your history'].map((t, i) => (
              <span key={t} style={{ display: 'inline-flex', alignItems: 'center', height: 27, padding: '0 13px', borderRadius: 999, background: i === 0 ? `linear-gradient(135deg, ${c.primary}, ${c.glow})` : 'transparent' }}>
                <span style={body(k, 11.5, { color: i === 0 ? c.onPrimary : c.muted, fontWeight: 700, lineHeight: 1 })}>{t}</span>
              </span>
            ))}
          </span>
          <span style={{ flex: 1 }} />
          <span data-goto="play" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 38, padding: '0 17px', borderRadius: k.radius.button, background: `linear-gradient(135deg, ${c.primary}, ${c.glow})`, boxShadow: `0 0 22px ${c.primary}50`, ...body(k, 12.5, { color: c.onPrimary, fontWeight: 800, lineHeight: 1 }) }}>
            <Sparkles size={14} /> Play the next draw
          </span>
        </div>
        {/* leaderboard */}
        <KCard k={k} pad={0} style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '7px 18px', borderBottom: `1px solid ${c.border}`, background: c.raised }}>
            <span style={{ width: 30, ...body(k, 10.5, { color: c.muted, fontWeight: 800, letterSpacing: '0.07em' }) }}>#</span>
            <span style={{ flex: 1, ...body(k, 10.5, { color: c.muted, fontWeight: 800, letterSpacing: '0.07em' }) }}>PLAYER</span>
            <span style={{ width: 76, ...body(k, 10.5, { color: c.muted, fontWeight: 800, letterSpacing: '0.07em' }) }}>TIER</span>
            <span style={{ width: 82, ...body(k, 10.5, { color: c.muted, fontWeight: 800, letterSpacing: '0.07em' }) }}>DRAW</span>
            <span style={{ width: 110, textAlign: 'right', ...body(k, 10.5, { color: c.muted, fontWeight: 800, letterSpacing: '0.07em' }) }}>WON (USDT)</span>
            <span style={{ width: 128, textAlign: 'right', ...body(k, 10.5, { color: c.muted, fontWeight: 800, letterSpacing: '0.07em' }) }}>VERIFY</span>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            {BOARD.map((w, i) => (
              <div key={w.user} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 12, padding: '0 18px', borderTop: i ? `1px solid ${c.border}` : undefined, background: i === 0 ? `color-mix(in srgb, ${c.primary} 9%, transparent)` : undefined, minHeight: 0 }}>
                <span style={{ width: 30, ...mono(k, 12.5, { color: i === 0 ? c.accent : c.muted, fontWeight: 700 }) }}>{w.rank}</span>
                <span style={{ flex: 1, display: 'inline-flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                  <span style={{ width: 26, height: 26, borderRadius: 13, background: `linear-gradient(135deg, ${i % 2 ? c.accent : c.glow}, ${c.primary})`, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <span style={body(k, 10.5, { color: c.onPrimary, fontWeight: 800, lineHeight: 1 })}>{w.user[0].toUpperCase()}</span>
                  </span>
                  <span style={body(k, 13, { color: c.ink, fontWeight: 700 })}>{w.user}</span>
                  {i === 0 && (
                    <KBadge k={k}>
                      <Trophy size={11} /> Jackpot
                    </KBadge>
                  )}
                </span>
                <span style={{ width: 76, ...body(k, 12, { color: w.tier === 'Match 6' ? c.accent : c.ink, fontWeight: 700 }) }}>{w.tier}</span>
                <span style={{ width: 82, ...mono(k, 12, { color: c.muted }) }}>{w.block}</span>
                <span style={{ width: 110, textAlign: 'right', ...mono(k, 13.5, { color: i === 0 ? c.accent : c.success, fontWeight: 700 }) }}>{w.amt}</span>
                <span data-goto="draw" style={{ width: 128, display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', gap: 5 }}>
                  <span style={mono(k, 11, { color: c.accent })}>{w.hash}</span>
                  <ExternalLink size={11} color={c.accent} />
                </span>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 18px', borderTop: `1px solid ${c.border}`, background: c.raised }}>
            <span style={body(k, 11, { color: c.muted })}>Draws #239481–#239504 · every verify link recomputes the result from the public block hash</span>
            <span style={{ flex: 1 }} />
            <span style={body(k, 11, { color: c.accent, fontWeight: 700 })}>Full archive</span>
          </div>
        </KCard>
      </div>
      {/* right rail */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: k.spacing.gap, minWidth: 0 }}>
        <KCard k={k} pad={16} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <SectionLabel k={k}>Biggest pots · all time</SectionLabel>
          {([
            ['#221940', '96,418', '6× rollover · won by frostbyte'],
            ['#198230', '71,205', '4× rollover · won by kaiju'],
            ['#235611', '64,980', '3× rollover · won by 0xMara'],
          ] as [string, string, string][]).map(([b, amt, sub], i) => (
            <div key={b} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 30, height: 30, borderRadius: 9, background: i === 0 ? `linear-gradient(135deg, ${c.primary}, ${c.glow})` : c.raised, border: `1px solid ${i === 0 ? 'transparent' : c.border}`, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                <Trophy size={14} color={i === 0 ? c.onPrimary : c.muted} />
              </span>
              <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 7 }}>
                  <span style={mono(k, 14.5, { color: i === 0 ? c.accent : c.ink, fontWeight: 700 })}>{amt}</span>
                  <span style={body(k, 10.5, { color: c.muted })}>USDT · {b}</span>
                </span>
                <span style={body(k, 10.5, { color: c.muted })}>{sub}</span>
              </span>
            </div>
          ))}
        </KCard>
        <KCard k={k} pad={16} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, minHeight: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <SectionLabel k={k}>Your history · {USER}</SectionLabel>
            <span style={{ flex: 1 }} />
            <span data-goto="wallet" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <span style={body(k, 11, { color: c.accent, fontWeight: 700 })}>Wallet</span>
              <ArrowUpRight size={11} color={c.accent} />
            </span>
          </div>
          {([
            ['#239504', '1 ticket · drawing now', 'LIVE', c.danger, 'draw'],
            ['#239488', 'Match 4 · 1,782 ÷ 45 winners', '+39.60', c.success, 'wallet'],
            ['#239410', 'Match 4 · 1,584 ÷ 180 winners', '+8.80', c.success, 'wallet'],
          ] as [string, string, string, string, string][]).map(([b, sub, amt, col, goto]) => (
            <div key={b} data-goto={goto} style={{ display: 'flex', alignItems: 'center', gap: 10, borderRadius: k.radius.sm, background: c.raised, border: `1px solid ${c.border}`, padding: '9px 12px' }}>
              <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                <span style={mono(k, 12.5, { color: c.ink, fontWeight: 700 })}>{b}</span>
                <span style={body(k, 10.5, { color: c.muted })}>{sub}</span>
              </span>
              <span style={mono(k, 12.5, { color: col, fontWeight: 800 })}>{amt}</span>
            </div>
          ))}
          <span style={{ flex: 1 }} />
          <span style={body(k, 10.5, { color: c.muted, lineHeight: 1.45 })}>Lifetime: 3 draws entered · 2 wins · net +42.40 USDT after the pending claim settles (wins 48.40 − tickets 6.00).</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, borderTop: `1px solid ${c.border}`, paddingTop: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldCheck size={14} color={c.success} />
              <span style={body(k, 12, { color: c.ink, fontWeight: 800 })}>Verify any draw yourself</span>
            </div>
            <span style={{ display: 'flex', alignItems: 'center', gap: 9, height: 36, padding: '0 12px', borderRadius: k.radius.sm, border: `1px solid ${c.border}`, background: c.bg }}>
              <span style={{ flex: 1, ...mono(k, 11.5, { color: c.muted }) }}>Paste a block number or tx hash…</span>
              <ExternalLink size={12} color={c.accent} />
            </span>
            <span style={body(k, 10.5, { color: c.muted, lineHeight: 1.4 })}>Recomputes SHA-256(seed ∥ block hash) and checks it against the published result.</span>
          </div>
        </KCard>
      </div>
    </Shell>
  );
}

/* ---------- registration ---------- */

export const NEON_SCREENS: KitScreenDef[] = [
  { id: 'play', name: 'Play', C: PlayScreen },
  { id: 'draw', name: 'Live draw', C: DrawScreen },
  { id: 'wallet', name: 'Wallet', C: WalletScreen },
  { id: 'winners', name: 'Winners', C: WinnersScreen },
];
