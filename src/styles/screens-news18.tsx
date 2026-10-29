/**
 * News18 kit screens: one bilingual reader's morning — 29 Oct 2026, counting day of the general
 * election and the morning after India sealed the ODI series. Article (cricket), election live
 * blog, the 12-language onboarding and the Shorts feed. Every surface is 1280×800, drawn only
 * from the kit's tokens (election party saffron is the one brief-mandated exception), flexbox +
 * gap/padding (no margins), inline styles.
 */
import type { CSSProperties, ReactNode } from 'react';
import { Bell, Bookmark, Check, ChevronDown, ChevronRight, Heart, MessageCircle, Pin, Play, RefreshCw, Search, Share2, Sparkles, Tv, Volume2 } from 'lucide-react';
import type { Kit } from './kits';
import { KButton, KBadge, KCard } from './KitHero';
import { SCREEN_W, SCREEN_H, type KitScreenDef } from './KitScreens';

/* ---------- type helpers ---------- */

const display = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'${k.fonts.display.family}', system-ui, sans-serif`,
  fontWeight: k.fonts.display.weight,
  letterSpacing: `${k.fonts.display.tracking}em`,
  fontSize: size,
  lineHeight: 1.12,
  ...extra,
});
const body = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'${k.fonts.body.family}', system-ui, sans-serif`,
  fontWeight: k.fonts.body.weight,
  fontSize: size,
  lineHeight: 1.45,
  ...extra,
});
/** Devanagari text — Noto stack, line-height ≥1.5 so the shirorekha and matras never clip. */
const deva = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'Noto Sans Devanagari', 'Noto Sans', system-ui, sans-serif`,
  fontWeight: k.fonts.body.weight,
  fontSize: size,
  lineHeight: 1.6,
  ...extra,
});

/* ---------- shared chrome: top nav + breaking strip ---------- */

const NAV_GOTO: Record<string, string | undefined> = {
  'For You': 'landing',
  India: 'landing',
  Elections: 'liveblog',
  Cricket: 'article',
  Movies: undefined,
  Video: 'video',
};

/** Red "News18" wordmark block + nav from the kit + हिंदी chip + search + Follow, on navy chrome. */
function N18Nav({ k, active }: { k: Kit; active?: string }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, height: 60, padding: '0 32px', background: c.primary, borderBottom: '1px solid rgba(255,255,255,0.08)', flexShrink: 0 }}>
      <span data-goto="landing" style={{ display: 'inline-flex', alignItems: 'center', borderRadius: k.radius.sm, background: c.accent, padding: '8px 11px' }}>
        <span style={display(k, 17, { color: c.onPrimary, letterSpacing: '-0.02em', lineHeight: 1 })}>News18</span>
      </span>
      <span style={{ display: 'flex', gap: 18, alignItems: 'center', height: '100%' }}>
        {k.hero.nav.map((n) => (
          <span key={n} data-goto={NAV_GOTO[n]} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%', boxSizing: 'border-box', borderBottom: n === active ? `2.5px solid ${c.accent}` : '2.5px solid transparent', paddingTop: 2.5 }}>
            <span style={body(k, 13.5, { color: n === active ? c.onPrimary : 'rgba(255,255,255,0.72)', fontWeight: n === active ? 700 : 500, whiteSpace: 'nowrap' })}>{n}</span>
          </span>
        ))}
      </span>
      <span style={{ flex: 1 }} />
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 32, padding: '0 11px', borderRadius: 999, border: '1px solid rgba(255,255,255,0.28)' }}>
        <span style={deva(k, 12.5, { color: c.onPrimary, fontWeight: 600, lineHeight: 1.4 })}>हिंदी</span>
        <ChevronDown size={13} color="rgba(255,255,255,0.72)" />
      </span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 34, width: 220, padding: '0 12px', borderRadius: 999, background: 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.14)' }}>
        <Search size={14} color="rgba(255,255,255,0.65)" />
        <span style={body(k, 12.5, { color: 'rgba(255,255,255,0.65)' })}>Search news, topics, videos</span>
      </span>
      <span style={{ width: 34, height: 34, borderRadius: 17, border: '1px solid rgba(255,255,255,0.22)', display: 'grid', placeItems: 'center', color: c.onPrimary }}>
        <Bell size={15} />
      </span>
      <span style={{ display: 'inline-flex', alignItems: 'center', height: 34, padding: '0 16px', borderRadius: k.radius.button, background: c.accent }}>
        <span style={body(k, 13, { color: c.onPrimary, fontWeight: 700, lineHeight: 1 })}>{k.hero.cta}</span>
      </span>
    </div>
  );
}

/** Red breaking band — the TV-DNA strip. Whole strip deep-links to the election live blog. */
function BreakingStrip({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div data-goto="liveblog" style={{ display: 'flex', alignItems: 'center', gap: 12, height: 40, padding: '0 32px', background: c.accent, flexShrink: 0, overflow: 'hidden' }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, borderRadius: 3, background: c.onPrimary, padding: '3px 8px', flexShrink: 0 }}>
        <span style={{ width: 7, height: 7, borderRadius: 4, background: c.accent }} />
        <span style={body(k, 10.5, { color: c.accent, fontWeight: 800, letterSpacing: '0.09em', lineHeight: 1.2 })}>BREAKING</span>
      </span>
      <span style={deva(k, 13.5, { color: c.onPrimary, fontWeight: 700, lineHeight: 1.5, whiteSpace: 'nowrap' })}>मतगणना LIVE: शुरुआती रुझानों में जेवीएम बहुमत के पार</span>
      <span style={{ width: 4, height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.6)', flexShrink: 0 }} />
      <span style={body(k, 13, { color: 'rgba(255,255,255,0.92)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>Counting under way in all 543 seats; first results expected by noon — follow the live blog</span>
      <span style={{ flex: 1 }} />
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
        <span style={body(k, 11.5, { color: 'rgba(255,255,255,0.85)', fontWeight: 600, whiteSpace: 'nowrap' })}>09:46 IST</span>
        <ChevronRight size={15} color={c.onPrimary} />
      </span>
    </div>
  );
}

/** Layered gradient "photo" placeholder — no external images, pure kit tones. */
function ArtFill({ k, seed = 0, style }: { k: Kit; seed?: number; style?: CSSProperties }) {
  const c = k.colors;
  const mixes = [
    `radial-gradient(130% 90% at 18% 12%, ${c.glow} 0%, transparent 55%), radial-gradient(100% 80% at 88% 90%, color-mix(in srgb, ${c.accent} 55%, ${c.primary}) 0%, transparent 52%), linear-gradient(145deg, ${c.primary} 10%, ${c.glow} 90%)`,
    `radial-gradient(110% 85% at 80% 10%, color-mix(in srgb, ${c.accent} 45%, ${c.glow}) 0%, transparent 50%), radial-gradient(120% 90% at 10% 95%, ${c.glow} 0%, transparent 58%), linear-gradient(200deg, ${c.primary} 0%, color-mix(in srgb, ${c.primary} 70%, black) 100%)`,
    `radial-gradient(95% 75% at 30% 85%, color-mix(in srgb, ${c.success} 40%, ${c.glow}) 0%, transparent 55%), radial-gradient(110% 80% at 85% 15%, ${c.glow} 0%, transparent 50%), linear-gradient(160deg, ${c.primary} 0%, ${c.glow} 100%)`,
    `radial-gradient(120% 95% at 75% 80%, color-mix(in srgb, ${c.accent} 60%, ${c.primary}) 0%, transparent 56%), radial-gradient(90% 70% at 15% 20%, color-mix(in srgb, ${c.glow} 80%, white) 0%, transparent 48%), linear-gradient(120deg, ${c.primary} 0%, ${c.glow} 100%)`,
  ];
  return <div style={{ background: mixes[seed % mixes.length], ...style }} />;
}

/* ======================================================================== */
/* 1 · ARTICLE — the morning-after cricket read                             */
/* ======================================================================== */

const RELATED: { title: string; meta: string; hindi?: boolean; seed: number; goto?: string }[] = [
  { title: 'आखिरी ओवर का रोमांच: गिल की पारी पर कप्तान बोले — ‘यह पारी खास है’', meta: 'News18 हिंदी · 32 मिनट पहले', hindi: true, seed: 1 },
  { title: "Kuldeep's Middle-Overs Squeeze Is Quietly Winning India These ODIs", meta: 'Analysis · CricketNext · 1 hr ago', seed: 2 },
  { title: "Guwahati Weather Watch: Rain Threat Looms Over Sunday's Series Finale", meta: 'CricketNext · 2 hrs ago', seed: 3 },
];

function ArticleScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <N18Nav k={k} active="Cricket" />
      <BreakingStrip k={k} />
      <div style={{ flex: 1, display: 'flex', gap: k.spacing.gap + 6, padding: '18px 32px 22px', minHeight: 0 }}>
        {/* story column */}
        <div style={{ flex: 1.85, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <span style={body(k, 11.5, { color: c.accent, fontWeight: 800, letterSpacing: '0.09em' })}>CRICKET</span>
            <span style={{ width: 3, height: 3, borderRadius: 2, background: c.border }} />
            <span style={body(k, 11.5, { color: c.muted, fontWeight: 600 })}>IND vs AUS · 3rd ODI · Visakhapatnam</span>
            <KBadge k={k} tone="success">India win by 4 wickets</KBadge>
          </span>
          <span style={display(k, 28, { color: c.ink, lineHeight: 1.16 })}>Gill's 142 Seals The Series: India Chase Down 312 With Four Balls To Spare</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 34, height: 34, borderRadius: 17, background: c.glow, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
              <span style={body(k, 12, { color: c.onPrimary, fontWeight: 700, lineHeight: 1 })}>AM</span>
            </span>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
              <span style={body(k, 12.5, { color: c.ink, fontWeight: 700, lineHeight: 1.25 })}>Aditya Menon · News18 Sports</span>
              <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.25 })}>Updated: 29 Oct 2026, 08:54 IST · Published 23:48 IST</span>
            </span>
            <span style={{ flex: 1 }} />
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 30, padding: '0 12px', borderRadius: 999, background: c.success }}>
              <Share2 size={13} color={c.onPrimary} />
              <span style={body(k, 12, { color: c.onPrimary, fontWeight: 700, lineHeight: 1 })}>WhatsApp</span>
            </span>
            <span style={{ width: 30, height: 30, borderRadius: 15, border: `1px solid ${c.border}`, background: c.surface, display: 'grid', placeItems: 'center', color: c.ink }}>
              <Bookmark size={14} />
            </span>
            <span style={{ width: 30, height: 30, borderRadius: 15, border: `1px solid ${c.border}`, background: c.surface, display: 'grid', placeItems: 'center' }}>
              <span style={body(k, 12, { color: c.ink, fontWeight: 700, lineHeight: 1 })}>Aa</span>
            </span>
          </div>
          {/* hero image area */}
          <div style={{ flex: 1, position: 'relative', borderRadius: k.radius.md, overflow: 'hidden', minHeight: 150 }}>
            <ArtFill k={k} seed={0} style={{ position: 'absolute', inset: 0 }} />
            <span style={{ position: 'absolute', top: 12, left: 12, display: 'inline-flex', alignItems: 'center', borderRadius: 3, background: c.accent, padding: '4px 7px' }}>
              <span style={display(k, 12, { color: c.onPrimary, lineHeight: 1 })}>18</span>
            </span>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.62) 100%)' }}>
              <span style={body(k, 11.5, { color: 'rgba(255,255,255,0.92)', lineHeight: 1.35 })}>India celebrate after sealing the series 2–1 at the ACA–VDCA Stadium, Visakhapatnam. (Image: PTI)</span>
            </div>
          </div>
          {/* AI summary / full story toggle */}
          <KCard k={k} pad={16} style={{ display: 'flex', flexDirection: 'column', gap: 10, flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: 3, borderRadius: 999, background: c.raised, border: `1px solid ${c.border}` }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 26, padding: '0 13px', borderRadius: 999, background: c.primary }}>
                  <Sparkles size={12} color={c.onPrimary} />
                  <span style={body(k, 12, { color: c.onPrimary, fontWeight: 700, lineHeight: 1 })}>AI Summary</span>
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', height: 26, padding: '0 13px', borderRadius: 999 }}>
                  <span style={body(k, 12, { color: c.muted, fontWeight: 600, lineHeight: 1 })}>Full story</span>
                </span>
              </span>
              <span style={body(k, 11, { color: c.muted })}>In brief · 40-second read</span>
              <span style={{ flex: 1 }} />
              <span style={body(k, 11, { color: c.muted })}>Was this helpful? 👍 👎</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {[
                'Shubman Gill hit an unbeaten 142 off 128 balls as India chased 312 — their highest successful ODI chase in Visakhapatnam.',
                "Australia's 311/8 was built on Marsh's 94; Kuldeep Yadav's 3/52 in the middle overs kept the target in reach.",
                'India lead the five-match series 3–1 with one to play — the finale is in Guwahati on Sunday, 1 Nov.',
              ].map((t) => (
                <span key={t} style={{ display: 'flex', alignItems: 'flex-start', gap: 9 }}>
                  <span style={{ width: 6, height: 6, borderRadius: 3, background: c.accent, flexShrink: 0, position: 'relative', top: 6 }} />
                  <span style={body(k, 13, { color: c.ink, lineHeight: 1.5 })}>{t}</span>
                </span>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, borderTop: `1px solid ${c.border}`, paddingTop: 9 }}>
              <span style={body(k, 11, { color: c.muted })}>AI-generated summary, editor-reviewed · Sources: PTI, ANI</span>
              <span style={{ flex: 1 }} />
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <span style={body(k, 12, { color: c.accent, fontWeight: 700 })}>Read full story</span>
                <ChevronRight size={14} color={c.accent} />
              </span>
            </div>
          </KCard>
        </div>
        {/* related rail */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: k.spacing.gap, minWidth: 0 }}>
          <KCard k={k} pad={16} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12, minHeight: 0 }}>
            <span style={body(k, 11.5, { color: c.muted, fontWeight: 700, letterSpacing: '0.08em' })}>RELATED STORIES</span>
            {RELATED.map((r) => (
              <span key={r.title} style={{ flex: 1, display: 'flex', gap: 11, alignItems: 'center', minHeight: 0 }}>
                <ArtFill k={k} seed={r.seed} style={{ width: 86, height: 58, borderRadius: k.radius.sm, flexShrink: 0 }} />
                <span style={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
                  <span style={r.hindi ? deva(k, 13, { color: c.ink, fontWeight: 600, lineHeight: 1.55 }) : body(k, 13, { color: c.ink, fontWeight: 650, lineHeight: 1.4 })}>{r.title}</span>
                  <span style={r.hindi ? deva(k, 10.5, { color: c.muted, lineHeight: 1.5 }) : body(k, 11, { color: c.muted })}>{r.meta}</span>
                </span>
              </span>
            ))}
            <span data-goto="video" style={{ display: 'flex', gap: 11, alignItems: 'center', borderRadius: k.radius.md, background: c.raised, padding: 10 }}>
              <span style={{ position: 'relative', width: 86, height: 58, borderRadius: k.radius.sm, overflow: 'hidden', flexShrink: 0 }}>
                <ArtFill k={k} seed={3} style={{ position: 'absolute', inset: 0 }} />
                <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
                  <span style={{ width: 24, height: 24, borderRadius: 12, background: 'rgba(255,255,255,0.92)', display: 'grid', placeItems: 'center', color: c.accent }}>
                    <Play size={12} fill="currentColor" />
                  </span>
                </span>
              </span>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
                <span style={body(k, 12.5, { color: c.ink, fontWeight: 700, lineHeight: 1.35 })}>Watch: Gill's six off Zampa that broke the chase open</span>
                <span style={body(k, 11, { color: c.accent, fontWeight: 700 })}>Shorts · 0:42</span>
              </span>
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, borderTop: `1px solid ${c.border}`, paddingTop: 10 }}>
              <span style={body(k, 12, { color: c.accent, fontWeight: 700 })}>More from CricketNext</span>
              <ChevronRight size={14} color={c.accent} />
              <span style={{ flex: 1 }} />
              <span style={body(k, 11, { color: c.muted })}>series schedule · points table</span>
            </span>
          </KCard>
          <div data-goto="liveblog" style={{ display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
          <KCard k={k} pad={14} style={{ display: 'flex', alignItems: 'center', gap: 12, border: `1.5px solid ${c.accent}` }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, borderRadius: 3, background: c.accent, padding: '4px 8px', flexShrink: 0 }}>
              <span style={{ width: 6, height: 6, borderRadius: 3, background: c.onPrimary }} />
              <span style={body(k, 10, { color: c.onPrimary, fontWeight: 800, letterSpacing: '0.09em', lineHeight: 1.2 })}>LIVE</span>
            </span>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
              <span style={body(k, 13, { color: c.ink, fontWeight: 750, lineHeight: 1.3 })}>Election Results 2026: JVM crosses the majority mark in trends</span>
              <span style={body(k, 11, { color: c.muted, lineHeight: 1.3 })}>Live blog · updated 09:46 IST · seat tally inside</span>
            </span>
            <span style={{ flex: 1 }} />
            <ChevronRight size={16} color={c.accent} />
          </KCard>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 2 · LIVE BLOG — counting day                                             */
/* ======================================================================== */

/** Fictional parties, conventional colours. Saffron is off-token by brief mandate. */
const SAFFRON = '#e8702a';
const partyRows = (k: Kit): { name: string; abbr: string; col: string; seats: number }[] => [
  { name: 'Jan Vikas Morcha', abbr: 'JVM', col: SAFFRON, seats: 281 },
  { name: 'Rashtriya Pragati Congress', abbr: 'RPC', col: k.colors.glow, seats: 174 },
  { name: 'Samyukta Samaj Dal', abbr: 'SSD', col: k.colors.success, seats: 52 },
  { name: 'Others', abbr: 'OTH', col: k.colors.muted, seats: 36 },
];

const UPDATES: { t: string; text: string; hindi?: boolean; src?: string }[] = [
  { t: '09:46', text: 'जेवीएम मुख्यालय के बाहर जश्न शुरू, कार्यकर्ताओं ने ढोल-नगाड़ों के साथ बांटी मिठाई', hindi: true, src: 'PTI' },
  { t: '09:41', text: "RPC's Meera Kulkarni trails by 18,400 votes in Nagpur East after the fourth round of counting", src: 'ANI' },
  { t: '09:28', text: 'Turnout-heavy seats in the west break for JVM; SSD holds its river-belt strongholds in early rounds' },
  { t: '09:15', text: 'Election Commission: postal ballots counted in all 543 seats; EVM rounds now under way', src: 'PTI' },
];

function LiveBlogScreen({ k }: { k: Kit }) {
  const c = k.colors;
  const parties = partyRows(k);
  const total = 543;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <N18Nav k={k} active="Elections" />
      <BreakingStrip k={k} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12, padding: '16px 32px 20px', minHeight: 0 }}>
        {/* header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, borderRadius: 4, background: c.accent, padding: '5px 10px', flexShrink: 0 }}>
            <span style={{ width: 7, height: 7, borderRadius: 4, background: c.onPrimary }} />
            <span style={body(k, 11, { color: c.onPrimary, fontWeight: 800, letterSpacing: '0.09em', lineHeight: 1.2 })}>LIVE</span>
          </span>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
            <span style={display(k, 21, { color: c.ink, lineHeight: 1.15 })}>Election Results 2026 LIVE: JVM Crosses Majority Mark In Early Trends</span>
            <span style={body(k, 11.5, { color: c.muted })}>General election · counting in 543 seats · 29 Oct 2026 · Reporting: PTI, ANI & News18 bureaus</span>
          </span>
          <span style={{ flex: 1 }} />
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 32, padding: '0 13px', borderRadius: 999, border: `1px solid ${c.border}`, background: c.surface, flexShrink: 0 }}>
            <RefreshCw size={13} color={c.success} />
            <span style={body(k, 11.5, { color: c.muted, fontWeight: 600, whiteSpace: 'nowrap' })}>Auto-refresh on · updated 12s ago</span>
          </span>
        </div>
        <div style={{ flex: 1, display: 'flex', gap: k.spacing.gap + 4, minHeight: 0 }}>
          {/* updates rail */}
          <KCard k={k} pad={0} style={{ flex: 1.7, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 18px', borderBottom: `1px solid ${c.border}` }}>
              <span style={body(k, 12, { color: c.ink, fontWeight: 800, letterSpacing: '0.07em' })}>LIVE UPDATES</span>
              <span style={body(k, 11.5, { color: c.muted })}>142 posts since 08:00 IST</span>
              <span style={{ flex: 1 }} />
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 26, padding: '0 12px', borderRadius: 999, background: c.accent }}>
                <span style={{ width: 0, height: 0, borderLeft: '4px solid transparent', borderRight: '4px solid transparent', borderBottom: `5px solid ${c.onPrimary}` }} />
                <span style={body(k, 11.5, { color: c.onPrimary, fontWeight: 700, lineHeight: 1 })}>3 new updates</span>
              </span>
            </div>
            {/* pinned key event */}
            <div style={{ display: 'flex', gap: 11, padding: '12px 18px', background: `color-mix(in srgb, ${c.accent} 7%, ${c.surface})`, borderBottom: `1px solid ${c.border}`, borderLeft: `3px solid ${c.accent}` }}>
              <span style={{ width: 26, height: 26, borderRadius: 13, background: c.accent, display: 'grid', placeItems: 'center', color: c.onPrimary, flexShrink: 0 }}>
                <Pin size={13} />
              </span>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
                <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 8 }}>
                  <span style={body(k, 10.5, { color: c.accent, fontWeight: 800, letterSpacing: '0.09em' })}>KEY EVENT</span>
                  <span style={body(k, 11, { color: c.muted, fontWeight: 600 })}>09:32 IST</span>
                </span>
                <span style={body(k, 13.5, { color: c.ink, fontWeight: 700, lineHeight: 1.4 })}>JVM alliance crosses the 272 majority mark in won + leading; RPC's campaign chief concedes "the trend is clear" in Bhopal Nagar</span>
              </span>
            </div>
            {/* timeline */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              {UPDATES.map((u, i) => (
                <div key={u.t} style={{ flex: 1, display: 'flex', gap: 12, padding: '10px 18px 0', borderTop: i ? `1px solid ${c.border}` : undefined, minHeight: 0 }}>
                  <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, width: 44, flexShrink: 0 }}>
                    <span style={body(k, 11.5, { color: c.ink, fontWeight: 750, lineHeight: 1.2 })}>{u.t}</span>
                    <span style={body(k, 9.5, { color: c.muted, lineHeight: 1 })}>IST</span>
                    <span style={{ width: 2, flex: 1, background: c.border, borderRadius: 1 }} />
                  </span>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, paddingBottom: 8 }}>
                    <span style={u.hindi ? deva(k, 13.5, { color: c.ink, fontWeight: 600, lineHeight: 1.6 }) : body(k, 13.5, { color: c.ink, fontWeight: 550, lineHeight: 1.45 })}>{u.text}</span>
                    {u.src ? <span style={body(k, 10.5, { color: c.muted, fontWeight: 600 })}>— {u.src}</span> : null}
                  </span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 18px', borderTop: `1px solid ${c.border}`, background: c.raised }}>
              <span style={body(k, 11.5, { color: c.accent, fontWeight: 700 })}>Load earlier updates</span>
              <span style={{ flex: 1 }} />
              <span style={body(k, 11, { color: c.muted })}>Counting began 08:00 IST · figures are EC trends, not final results</span>
            </div>
          </KCard>
          {/* right rail */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: k.spacing.gap, minWidth: 0 }}>
            {/* tally card */}
            <KCard k={k} pad={16} style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                <span style={body(k, 11.5, { color: c.muted, fontWeight: 800, letterSpacing: '0.08em' })}>SEAT TALLY</span>
                <span style={body(k, 11, { color: c.muted })}>won + leading · 543/543 seats</span>
                <span style={{ flex: 1 }} />
                <span style={body(k, 11, { color: c.success, fontWeight: 700 })}>● counting</span>
              </div>
              {/* stacked bar with majority marker */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ position: 'relative', height: 26 }}>
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', borderRadius: 5, overflow: 'hidden' }}>
                    {parties.map((p) => (
                      <span key={p.abbr} style={{ width: `${(p.seats / total) * 100}%`, background: p.col }} />
                    ))}
                  </div>
                  <span style={{ position: 'absolute', left: `${(272 / total) * 100}%`, top: -3, bottom: -3, width: 2.5, background: c.ink, borderRadius: 2, transform: 'translateX(-50%)' }} />
                </div>
                <div style={{ position: 'relative', height: 15 }}>
                  <span style={{ position: 'absolute', left: `${(272 / total) * 100}%`, transform: 'translateX(-50%)', whiteSpace: 'nowrap', ...body(k, 10.5, { color: c.ink, fontWeight: 800, lineHeight: 1.2 }) }}>272 · majority</span>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                {parties.map((p) => (
                  <span key={p.abbr} style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                    <span style={{ width: 11, height: 11, borderRadius: 3, background: p.col, flexShrink: 0 }} />
                    <span style={body(k, 12.5, { color: c.ink, fontWeight: 750 })}>{p.abbr}</span>
                    <span style={body(k, 11.5, { color: c.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>{p.name}</span>
                    <span style={{ flex: 1 }} />
                    <span style={body(k, 14, { color: c.ink, fontWeight: 800, fontVariantNumeric: 'tabular-nums' })}>{p.seats}</span>
                  </span>
                ))}
              </div>
              <span style={body(k, 10.5, { color: c.muted, borderTop: `1px solid ${c.border}`, paddingTop: 8 })}>Fictional parties for demo · colours follow broadcast convention · Source: EC trends via PTI</span>
            </KCard>
            {/* cricket cross-promo */}
            <div data-goto="article" style={{ display: 'flex', flexDirection: 'column' }}>
            <KCard k={k} pad={14} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <ArtFill k={k} seed={2} style={{ width: 58, height: 58, borderRadius: k.radius.sm, flexShrink: 0 }} />
              <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                <span style={body(k, 10.5, { color: c.accent, fontWeight: 800, letterSpacing: '0.08em' })}>CRICKET · LAST NIGHT</span>
                <span style={body(k, 12.5, { color: c.ink, fontWeight: 700, lineHeight: 1.35 })}>IND 312/6 (49.2) beat AUS 311/8 — Gill 142* seals the series</span>
              </span>
              <span style={{ flex: 1 }} />
              <ChevronRight size={16} color={c.muted} />
            </KCard>
            </div>
            {/* live TV */}
            <div data-goto="video" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 86 }}>
            <KCard k={k} pad={0} style={{ flex: 1, position: 'relative', overflow: 'hidden', display: 'flex' }}>
              <ArtFill k={k} seed={1} style={{ position: 'absolute', inset: 0 }} />
              <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 4, padding: 14, background: 'linear-gradient(180deg, transparent 20%, rgba(0,0,0,0.55) 100%)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, borderRadius: 3, background: c.accent, padding: '3px 7px' }}>
                    <Tv size={11} color={c.onPrimary} />
                    <span style={body(k, 10, { color: c.onPrimary, fontWeight: 800, letterSpacing: '0.08em', lineHeight: 1.2 })}>LIVE TV</span>
                  </span>
                  <span style={body(k, 10.5, { color: 'rgba(255,255,255,0.85)', fontWeight: 600 })}>News18 India · 15+ channels</span>
                </span>
                <span style={deva(k, 14, { color: 'rgba(255,255,255,0.97)', fontWeight: 700, lineHeight: 1.5 })}>मतगणना कवरेज: स्टूडियो से सीधा प्रसारण देखें</span>
              </div>
            </KCard>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 3 · LANGUAGES — 12-language onboarding                                   */
/* ======================================================================== */

const noto = (script: string) => `'Noto Sans ${script}', 'Noto Sans', system-ui, sans-serif`;

const LANGS: { native: string; en: string; font: string; selected?: boolean; rtl?: boolean }[] = [
  { native: 'हिन्दी', en: 'Hindi', font: noto('Devanagari'), selected: true },
  { native: 'বাংলা', en: 'Bengali', font: noto('Bengali') },
  { native: 'मराठी', en: 'Marathi', font: noto('Devanagari') },
  { native: 'ગુજરાતી', en: 'Gujarati', font: noto('Gujarati') },
  { native: 'ಕನ್ನಡ', en: 'Kannada', font: noto('Kannada') },
  { native: 'தமிழ்', en: 'Tamil', font: noto('Tamil') },
  { native: 'తెలుగు', en: 'Telugu', font: noto('Telugu') },
  { native: 'മലയാളം', en: 'Malayalam', font: noto('Malayalam') },
  { native: 'ਪੰਜਾਬੀ', en: 'Punjabi', font: noto('Gurmukhi') },
  { native: 'ଓଡ଼ିଆ', en: 'Odia', font: noto('Oriya') },
  { native: 'অসমীয়া', en: 'Assamese', font: noto('Bengali') },
  { native: 'اردو', en: 'Urdu', font: `'Noto Nastaliq Urdu', 'Noto Sans Arabic', 'Noto Sans', system-ui, sans-serif`, rtl: true },
];

const TOPICS: { label: string; hindi?: boolean; selected?: boolean }[] = [
  { label: 'चुनाव', hindi: true, selected: true },
  { label: 'Cricket', selected: true },
  { label: 'Business' },
  { label: 'मनोरंजन', hindi: true },
  { label: 'Tech' },
  { label: 'World' },
  { label: 'Astro' },
  { label: 'Auto' },
];

function LanguagesScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <N18Nav k={k} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', minHeight: 0, padding: '22px 32px 20px' }}>
        <div style={{ width: 1000, display: 'flex', flexDirection: 'column', gap: 14, flex: 1, minHeight: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', borderRadius: k.radius.sm, background: c.accent, padding: '9px 10px', flexShrink: 0 }}>
              <span style={display(k, 16, { color: c.onPrimary, lineHeight: 1 })}>18</span>
            </span>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
              <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 10 }}>
                <span style={{ ...display(k, 24, { color: c.ink }), fontFamily: `'Noto Sans Devanagari', '${k.fonts.display.family}', sans-serif`, lineHeight: 1.5 }}>अपनी भाषा चुनें</span>
                <span style={body(k, 15, { color: c.muted, fontWeight: 500 })}>Choose your language</span>
              </span>
              <span style={body(k, 12, { color: c.muted })}>News18 is published in 12 languages · you can change this anytime in Settings</span>
            </span>
            <span style={{ flex: 1 }} />
            <span style={body(k, 12.5, { color: c.muted, fontWeight: 600 })}>Step 1 of 2</span>
          </div>
          {/* language grid */}
          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gridTemplateRows: 'repeat(3, 1fr)', gap: 12, minHeight: 0 }}>
            {LANGS.map((l) => (
              <div key={l.en} style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: k.radius.md, background: l.selected ? `color-mix(in srgb, ${c.accent} 7%, ${c.surface})` : c.surface, border: l.selected ? `2px solid ${c.accent}` : `1px solid ${c.border}`, boxShadow: k.shadow, minHeight: 0, overflow: 'hidden' }}>
                {l.selected ? (
                  <span style={{ position: 'absolute', top: 9, right: 9, width: 21, height: 21, borderRadius: 11, background: c.accent, display: 'grid', placeItems: 'center', color: c.onPrimary }}>
                    <Check size={12} strokeWidth={3.5} />
                  </span>
                ) : null}
                <span style={{ fontFamily: l.font, fontWeight: 600, fontSize: 25, lineHeight: 1.7, color: l.selected ? c.accent : c.ink, direction: l.rtl ? 'rtl' : undefined }}>{l.native}</span>
                <span style={body(k, 11.5, { color: c.muted, fontWeight: 600, letterSpacing: '0.04em', lineHeight: 1.2 })}>{l.en}</span>
              </div>
            ))}
          </div>
          {/* topics */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'nowrap' }}>
            <span style={body(k, 12, { color: c.muted, fontWeight: 700, letterSpacing: '0.06em', whiteSpace: 'nowrap' })}>PICK YOUR TOPICS</span>
            {TOPICS.map((t) => (
              <span key={t.label} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 32, padding: '0 14px', borderRadius: 999, background: t.selected ? c.primary : c.surface, border: `1px solid ${t.selected ? c.primary : c.border}` }}>
                {t.selected ? <Check size={12} color={c.onPrimary} strokeWidth={3} /> : null}
                <span style={t.hindi ? deva(k, 12.5, { color: t.selected ? c.onPrimary : c.ink, fontWeight: 600, lineHeight: 1.4 }) : body(k, 12.5, { color: t.selected ? c.onPrimary : c.ink, fontWeight: 600, lineHeight: 1 })}>{t.label}</span>
              </span>
            ))}
            <span style={{ flex: 1 }} />
            <span style={body(k, 11.5, { color: c.muted })}>feeds your For You tab</span>
          </div>
          {/* footer */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, borderTop: `1px solid ${c.border}`, paddingTop: 13 }}>
            <span style={body(k, 11.5, { color: c.muted })}>Breaking alerts available in all 12 languages · no sign-in needed</span>
            <span style={{ flex: 1 }} />
            <span data-goto="landing" style={{ display: 'inline-flex' }}>
              <KButton k={k} kind="ghost" size="sm" style={{ color: c.muted }}>Skip for now</KButton>
            </span>
            <span data-goto="landing" style={{ display: 'inline-flex' }}>
              <KButton k={k} size="sm" style={{ background: c.accent, padding: '0 26px' }} icon={<ChevronRight size={15} />}>Continue in हिन्दी</KButton>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 4 · SHORTS — vertical video feed                                         */
/* ======================================================================== */

const UP_NEXT: { title: string; dur: string; seed: number; goto?: string; hindi?: boolean }[] = [
  { title: "Gill's last-over six, frame by frame", dur: '0:42', seed: 2, goto: 'article' },
  { title: 'मतगणना केंद्र के अंदर की तस्वीरें', dur: '0:58', seed: 0, goto: 'liveblog', hindi: true },
  { title: 'Sensex opens 400 pts higher on trends', dur: '0:36', seed: 3 },
  { title: 'Monsoon retreat: what changes now', dur: '0:51', seed: 1 },
];

const CHANNELS: { label: string; font?: string; active?: boolean }[] = [
  { label: 'News18 India', active: true },
  { label: 'CNN-News18' },
  { label: 'News18 বাংলা', font: noto('Bengali') },
  { label: 'News18 Lokmat' },
  { label: 'News18 ਪੰਜਾਬ', font: noto('Gurmukhi') },
];

function RailIcon({ k, icon, count }: { k: Kit; icon: ReactNode; count?: string }) {
  return (
    <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <span style={{ width: 44, height: 44, borderRadius: 22, background: 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.16)', display: 'grid', placeItems: 'center', color: k.colors.onPrimary }}>{icon}</span>
      {count ? <span style={body(k, 11, { color: 'rgba(255,255,255,0.8)', fontWeight: 600, lineHeight: 1 })}>{count}</span> : null}
    </span>
  );
}

function ShortsScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: `linear-gradient(180deg, ${c.primary} 0%, color-mix(in srgb, ${c.primary} 72%, black) 100%)`, display: 'flex', flexDirection: 'column' }}>
      <N18Nav k={k} active="Video" />
      <div style={{ flex: 1, display: 'flex', gap: 26, padding: '20px 32px 20px', minHeight: 0 }}>
        {/* active short */}
        <div style={{ display: 'flex', gap: 14, alignItems: 'flex-end', flexShrink: 0 }}>
          <div style={{ position: 'relative', width: 354, height: '100%', borderRadius: k.radius.lg, overflow: 'hidden', boxShadow: '0 28px 60px -24px rgba(0,0,0,0.75)' }}>
            <ArtFill k={k} seed={1} style={{ position: 'absolute', inset: 0 }} />
            {/* progress segments */}
            <div style={{ position: 'absolute', top: 10, left: 12, right: 12, display: 'flex', gap: 4 }}>
              {[1, 0.45, 0, 0, 0].map((p, i) => (
                <span key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: 'rgba(255,255,255,0.28)', overflow: 'hidden', display: 'flex' }}>
                  <span style={{ width: `${p * 100}%`, background: c.onPrimary, borderRadius: 2 }} />
                </span>
              ))}
            </div>
            {/* top chrome */}
            <div style={{ position: 'absolute', top: 24, left: 12, right: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, borderRadius: 3, background: c.accent, padding: '4px 8px' }}>
                <span style={{ width: 6, height: 6, borderRadius: 3, background: c.onPrimary }} />
                <span style={body(k, 10, { color: c.onPrimary, fontWeight: 800, letterSpacing: '0.09em', lineHeight: 1.2 })}>LIVE</span>
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 24, padding: '0 9px', borderRadius: 999, background: 'rgba(0,0,0,0.38)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', borderRadius: 2, background: c.accent, padding: '2px 4px' }}>
                  <span style={display(k, 9, { color: c.onPrimary, lineHeight: 1 })}>18</span>
                </span>
                <span style={body(k, 11, { color: c.onPrimary, fontWeight: 700, lineHeight: 1 })}>News18 India</span>
              </span>
              <span style={{ flex: 1 }} />
              <span style={body(k, 10.5, { color: 'rgba(255,255,255,0.85)', fontWeight: 600 })}>1.2L watching</span>
              <span style={{ width: 28, height: 28, borderRadius: 14, background: 'rgba(0,0,0,0.38)', display: 'grid', placeItems: 'center', color: c.onPrimary }}>
                <Volume2 size={14} />
              </span>
            </div>
            {/* headline overlay */}
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column', gap: 8, padding: '46px 16px 16px', background: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.72) 60%)' }}>
              <span style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', borderRadius: 3, background: c.accent, padding: '3px 8px' }}>
                <span style={deva(k, 10.5, { color: c.onPrimary, fontWeight: 800, letterSpacing: '0.05em', lineHeight: 1.4 })}>चुनाव नतीजे</span>
              </span>
              <span style={deva(k, 16.5, { color: c.onPrimary, fontWeight: 700, lineHeight: 1.55 })}>रुझानों में जेवीएम को बहुमत, दिल्ली में जश्न की तैयारी शुरू</span>
              <span data-goto="liveblog" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <span style={body(k, 12, { color: c.onPrimary, fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: 3 })}>Read the live blog</span>
                <ChevronRight size={14} color={c.onPrimary} />
              </span>
            </div>
          </div>
          {/* action rail */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingBottom: 8 }}>
            <RailIcon k={k} icon={<Heart size={19} />} count="12.4K" />
            <RailIcon k={k} icon={<MessageCircle size={19} />} count="482" />
            <RailIcon k={k} icon={<Share2 size={19} />} count="3.1K" />
            <RailIcon k={k} icon={<Bookmark size={18} />} />
          </div>
        </div>
        {/* right column */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={display(k, 24, { color: c.onPrimary })}>Shorts</span>
            <span style={body(k, 12, { color: 'rgba(255,255,255,0.65)' })}>Top stories of the morning, under a minute each · swipe ↑ for the next</span>
            <span style={{ flex: 1 }} />
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 30, padding: '0 12px', borderRadius: 999, border: '1px solid rgba(255,255,255,0.22)' }}>
              <span style={{ width: 7, height: 7, borderRadius: 4, background: c.success }} />
              <span style={body(k, 11.5, { color: 'rgba(255,255,255,0.8)', fontWeight: 600 })}>Auto-play on</span>
            </span>
          </div>
          {/* up next strip */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            <span style={body(k, 11.5, { color: 'rgba(255,255,255,0.55)', fontWeight: 800, letterSpacing: '0.09em' })}>UP NEXT</span>
            <div style={{ display: 'flex', gap: 12 }}>
              {UP_NEXT.map((s) => (
                <div key={s.title} data-goto={s.goto} style={{ position: 'relative', width: 128, height: 226, borderRadius: k.radius.md, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.14)', flexShrink: 0 }}>
                  <ArtFill k={k} seed={s.seed} style={{ position: 'absolute', inset: 0 }} />
                  <span style={{ position: 'absolute', top: 8, right: 8, display: 'inline-flex', alignItems: 'center', borderRadius: 3, background: 'rgba(0,0,0,0.48)', padding: '2px 6px' }}>
                    <span style={body(k, 10, { color: c.onPrimary, fontWeight: 700, lineHeight: 1.3, fontVariantNumeric: 'tabular-nums' })}>{s.dur}</span>
                  </span>
                  <span style={{ position: 'absolute', top: 8, left: 8, width: 24, height: 24, borderRadius: 12, background: 'rgba(0,0,0,0.42)', display: 'grid', placeItems: 'center', color: c.onPrimary }}>
                    <Play size={11} fill="currentColor" />
                  </span>
                  <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '28px 9px 9px', background: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.75) 70%)', display: 'flex' }}>
                    <span style={s.hindi ? deva(k, 11.5, { color: c.onPrimary, fontWeight: 650, lineHeight: 1.55 }) : body(k, 11.5, { color: c.onPrimary, fontWeight: 650, lineHeight: 1.4 })}>{s.title}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* channels */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            <span style={body(k, 11.5, { color: 'rgba(255,255,255,0.55)', fontWeight: 800, letterSpacing: '0.09em' })}>CHANNELS</span>
            <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap' }}>
              {CHANNELS.map((ch) => (
                <span key={ch.label} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 34, padding: '0 13px', borderRadius: 999, background: ch.active ? c.accent : 'rgba(255,255,255,0.08)', border: `1px solid ${ch.active ? c.accent : 'rgba(255,255,255,0.18)'}` }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', borderRadius: 2, background: ch.active ? c.onPrimary : c.accent, padding: '2px 4px' }}>
                    <span style={display(k, 9, { color: ch.active ? c.accent : c.onPrimary, lineHeight: 1 })}>18</span>
                  </span>
                  <span style={{ fontFamily: ch.font ?? `'${k.fonts.body.family}', system-ui, sans-serif`, fontWeight: 650, fontSize: 12.5, lineHeight: 1.4, color: c.onPrimary, whiteSpace: 'nowrap' }}>{ch.label}</span>
                </span>
              ))}
            </div>
          </div>
          {/* most watched */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 9, minHeight: 0 }}>
            <span style={body(k, 11.5, { color: 'rgba(255,255,255,0.55)', fontWeight: 800, letterSpacing: '0.09em' })}>MOST WATCHED THIS MORNING</span>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', borderRadius: k.radius.md, border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.04)', overflow: 'hidden', minHeight: 0 }}>
              {([
                ["Gill press conference: 'This one's for the dressing room'", 'CricketNext · 2.1M views', 'article'],
                ['EVM strongrooms open at 08:00 — the first visuals from counting centres', 'Elections · 1.6M views', 'liveblog'],
                ['Rupee and bond markets react to the early trends', 'Business · 9.4L views', undefined],
              ] as [string, string, string | undefined][]).map(([t, m, go], i) => (
                <div key={t} data-goto={go} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 12, padding: '0 14px', borderTop: i ? '1px solid rgba(255,255,255,0.10)' : undefined, minHeight: 0 }}>
                  <span style={display(k, 16, { color: 'rgba(255,255,255,0.35)', lineHeight: 1 })}>{i + 1}</span>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                    <span style={body(k, 12.5, { color: c.onPrimary, fontWeight: 650, lineHeight: 1.35, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>{t}</span>
                    <span style={body(k, 10.5, { color: 'rgba(255,255,255,0.55)', lineHeight: 1.3 })}>{m}</span>
                  </span>
                  <span style={{ flex: 1 }} />
                  <span style={{ width: 26, height: 26, borderRadius: 13, background: 'rgba(255,255,255,0.10)', display: 'grid', placeItems: 'center', color: c.onPrimary, flexShrink: 0 }}>
                    <Play size={11} fill="currentColor" />
                  </span>
                </div>
              ))}
            </div>
          </div>
          {/* live TV handoff */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, borderRadius: k.radius.lg, border: '1px solid rgba(255,255,255,0.14)', background: 'rgba(255,255,255,0.06)', padding: 16 }}>
            <span style={{ width: 44, height: 44, borderRadius: k.radius.md, background: c.accent, display: 'grid', placeItems: 'center', color: c.onPrimary, flexShrink: 0 }}>
              <Tv size={21} />
            </span>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
              <span style={body(k, 14, { color: c.onPrimary, fontWeight: 750, lineHeight: 1.3 })}>Counting day, live on TV</span>
              <span style={body(k, 12, { color: 'rgba(255,255,255,0.65)', lineHeight: 1.35 })}>15+ live channels in the app · picture-in-picture while you read</span>
            </span>
            <span style={{ flex: 1 }} />
            <span data-goto="liveblog" style={{ display: 'inline-flex' }}>
              <KButton k={k} size="sm" style={{ background: c.accent }} icon={<ChevronRight size={15} />}>Follow results</KButton>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- registration ---------- */

export const N18_SCREENS: KitScreenDef[] = [
  { id: 'article', name: 'Article', C: ArticleScreen },
  { id: 'liveblog', name: 'Live blog', C: LiveBlogScreen },
  { id: 'languages', name: 'Languages', C: LanguagesScreen },
  { id: 'video', name: 'Shorts', C: ShortsScreen },
];
