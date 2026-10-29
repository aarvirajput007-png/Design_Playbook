/**
 * NewsNext kit screens: one deliberate reader's morning edition — Wednesday 29 October 2026,
 * 07:00 IST. A long-read with an AI summary that knows when to stop, the daily Briefing, the
 * saved-for-tonight library, and a membership page with no SaaS-gradient energy. Every surface
 * is 1280×800, drawn only from the kit's tokens, flexbox + gap/padding (no margins), inline styles.
 */
import type { CSSProperties } from 'react';
import { Archive, Bookmark, Check, Download, Headphones, Play, Sparkles } from 'lucide-react';
import type { Kit } from './kits';
import { KButton, KCard } from './KitHero';
import { SCREEN_W, SCREEN_H, type KitScreenDef } from './KitScreens';

/* ---------- type helpers ---------- */

const display = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'${k.fonts.display.family}', Georgia, serif`,
  fontWeight: k.fonts.display.weight,
  letterSpacing: `${k.fonts.display.tracking}em`,
  fontSize: size,
  lineHeight: 1.15,
  ...extra,
});
const body = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'${k.fonts.body.family}', system-ui, sans-serif`,
  fontWeight: k.fonts.body.weight,
  fontSize: size,
  lineHeight: 1.5,
  ...extra,
});
/** Letterspaced small caps — section labels, kickers, card eyebrows. */
const caps = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties =>
  body(k, size, { fontWeight: 600, letterSpacing: '0.13em', lineHeight: 1.2, ...extra });

/* ---------- shared chrome: the masthead ---------- */

const SECTIONS = ['TODAY', 'WORLD', 'BUSINESS', 'IDEAS'];

/** Thin rule, horizontal. */
function Rule({ k, strong }: { k: Kit; strong?: boolean }) {
  return <span style={{ display: 'block', height: 1, background: strong ? k.colors.ink : k.colors.border, width: '100%' }} />;
}

/**
 * NewsNext masthead: navy band (reading progress on the article), dateline left, centred serif
 * wordmark, Start reading right; below, a ruled section row with The Briefing and Saved at the ends.
 */
function NNMast({ k, active = '', progress }: { k: Kit; active?: string; progress?: number }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', background: c.surface, borderBottom: `1px solid ${c.border}`, flexShrink: 0 }}>
      {/* top band — doubles as the reading-progress bar on the article */}
      <div style={{ height: 4, background: c.primary, display: 'flex' }}>
        {progress !== undefined && <span style={{ width: `${progress * 100}%`, height: '100%', background: c.accent, display: 'block' }} />}
      </div>
      {/* dateline · wordmark · actions */}
      <div style={{ display: 'flex', alignItems: 'center', height: 62, padding: '0 36px' }}>
        <div style={{ width: 330, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={body(k, 12, { color: c.ink, fontWeight: 600, lineHeight: 1.2 })}>Wednesday 29 October 2026</span>
          <span style={body(k, 11, { color: c.muted, lineHeight: 1.2 })}>Morning Edition · 07:00 IST · New Delhi</span>
        </div>
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
          <span data-goto="landing" style={display(k, 31, { color: c.primary, letterSpacing: '-0.01em', lineHeight: 1 })}>NewsNext</span>
        </div>
        <div style={{ width: 330, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 18 }}>
          <span style={body(k, 12.5, { color: c.muted, fontWeight: 500 })}>Sign in</span>
          <span data-goto="subscribe" style={body(k, 12.5, { color: c.primary, fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 3 })}>Subscribe</span>
          <span data-goto="article" style={{ display: 'inline-flex' }}>
            <KButton k={k} size="sm">Start reading</KButton>
          </span>
        </div>
      </div>
      {/* section row */}
      <div style={{ display: 'flex', alignItems: 'center', height: 38, padding: '0 36px', borderTop: `1px solid ${c.border}` }}>
        <span data-goto="briefing" style={{ width: 330, display: 'inline-flex', alignItems: 'center', gap: 7, color: c.primary }}>
          <Headphones size={13} />
          <span style={caps(k, 10.5, { color: c.primary })}>THE BRIEFING · 11 MIN</span>
        </span>
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 0 }}>
          {SECTIONS.map((s, i) => (
            <span key={s} style={{ display: 'flex', alignItems: 'center' }}>
              {i > 0 && <span style={{ width: 1, height: 14, background: c.border, display: 'block' }} />}
              <span data-goto="article" style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 3, padding: '0 22px' }}>
                <span style={caps(k, 11, { color: s === active ? c.ink : c.muted, fontWeight: s === active ? 700 : 600 })}>{s}</span>
                <span style={{ display: 'block', width: 26, height: 2, background: s === active ? c.accent : 'transparent' }} />
              </span>
            </span>
          ))}
        </div>
        <span data-goto="saved" style={{ width: 330, display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', gap: 7, color: c.muted }}>
          <Bookmark size={13} />
          <span style={caps(k, 10.5, { color: c.muted })}>SAVED · 6</span>
        </span>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 1 · ARTICLE — the long read                                              */
/* ======================================================================== */

function Para({ k, children, drop }: { k: Kit; children: string; drop?: boolean }) {
  const c = k.colors;
  return (
    <div style={body(k, 13.5, { color: c.ink, lineHeight: 1.62 })}>
      {drop && (
        <span style={display(k, 47, { color: c.primary, float: 'left', lineHeight: 0.82, paddingRight: 8, paddingTop: 4 })}>
          {children.charAt(0)}
        </span>
      )}
      {drop ? children.slice(1) : children}
    </div>
  );
}

function AiBullet({ k, text }: { k: Kit; text: string }) {
  const c = k.colors;
  return (
    <span style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
      <span style={{ width: 5, height: 5, background: c.primary, flexShrink: 0, display: 'block', borderRadius: 1, transform: 'translateY(7px)' }} />
      <span style={body(k, 12.5, { color: c.ink, lineHeight: 1.5 })}>{text}</span>
    </span>
  );
}

function ArticleScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <NNMast k={k} active="WORLD" progress={0.34} />
      <div style={{ flex: 1, display: 'flex', gap: 44, padding: '26px 64px 30px', minHeight: 0 }}>
        {/* the article */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 13, minWidth: 0 }}>
          <span style={caps(k, 11, { color: c.accent })}>WORLD · THE ARCTIC</span>
          <span style={display(k, 37, { color: c.ink, lineHeight: 1.12 })}>The quiet lapse of the accord that kept Arctic shipping honest</span>
          <span style={{ ...body(k, 15.5, { color: c.muted, lineHeight: 1.45 }), maxWidth: 720 }}>
            Seven governments skipped October's review of the Polar Navigation Accord. Nobody vetoed anything — and that, negotiators say, is precisely the problem.
          </span>
          <Rule k={k} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <span style={body(k, 12.5, { color: c.ink, fontWeight: 600, lineHeight: 1.25 })}>By Meera Krishnan · World desk</span>
              <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.25 })}>Tromsø · 29 Oct 2026, 05:40 IST · 8 min read</span>
            </span>
            <span style={{ flex: 1 }} />
            <span data-goto="briefing" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 30, padding: '0 12px', borderRadius: 999, border: `1px solid ${c.border}`, color: c.primary, background: c.surface }}>
              <Headphones size={13} />
              <span style={body(k, 12, { fontWeight: 600, lineHeight: 1 })}>Listen · 8 min</span>
            </span>
            <span data-goto="saved" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 30, padding: '0 12px', borderRadius: 999, border: `1px solid ${c.border}`, color: c.ink, background: c.surface }}>
              <Bookmark size={13} />
              <span style={body(k, 12, { fontWeight: 600, lineHeight: 1 })}>Save</span>
            </span>
          </div>
          {/* two-column body */}
          <div style={{ flex: 1, display: 'flex', gap: 30, minHeight: 0, overflow: 'hidden', paddingTop: 2 }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
              <Para k={k} drop>
                The ice did not give way all at once, and neither did the paperwork. The Polar Navigation Accord — nineteen pages agreed in Reykjavík in 2019 — rested on a modest promise: any vessel crossing above 70° north would carry ice-class certification, declare its fuel, and answer to a shared registry. For six years, broadly, it worked.
              </Para>
              <Para k={k}>
                Then the meetings began to thin. Moscow sent observers instead of ministers; Ottawa cited elections, Oslo cited scheduling. When the October review convened in Tromsø this week, seven of the ten signatories were absent, and the session closed in under forty minutes — without a quorum, and without a date.
              </Para>
              <Para k={k}>
                What lapses with it is not navigation but visibility. The registry's monthly bulletin — hull classes, fuel declarations, escort rosters — has quietly become the only shared picture of who is in the water. After March, nobody is obliged to file.
              </Para>
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, borderLeft: `3px solid ${c.primary}`, paddingLeft: 16, paddingTop: 2, paddingBottom: 2 }}>
                <span style={display(k, 19, { color: c.primary, lineHeight: 1.3, fontStyle: 'italic', fontWeight: 600 })}>
                  “The accord was never broken. It was allowed to lapse — meeting by missed meeting, until nobody was left to object.”
                </span>
                <span style={caps(k, 10, { color: c.muted })}>INGRID MAARUD · POLAR-LAW SCHOLAR, TROMSØ</span>
              </div>
              <Para k={k}>
                The traffic has not waited. Transits on the Northern Sea Route are up 38 per cent this year, and insurers estimate a third of the new tonnage now sails outside the registry entirely — heavy fuel, unrated hulls, no declared escort.
              </Para>
              <Para k={k}>
                In Brussels and New Delhi, officials have begun sketching a parallel code — stricter on fuel, silent on escorts. The shipping lines are unenthusiastic about both. “You don't get half an Arctic,” one operator said. “Two rulebooks is how you end up with none.”
              </Para>
            </div>
          </div>
        </div>
        {/* right rail */}
        <div style={{ width: 330, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 16, minHeight: 0 }}>
          {/* AI summary */}
          <KCard k={k} pad={18} style={{ background: c.glow, border: `1px solid ${c.border}`, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={14} color={c.primary} />
              <span style={caps(k, 11, { color: c.primary })}>AI SUMMARY</span>
              <span style={{ flex: 1 }} />
              <span style={{ display: 'inline-flex', alignItems: 'center', height: 20, padding: '0 8px', borderRadius: 999, background: c.surface, border: `1px solid ${c.border}` }}>
                <span style={body(k, 10.5, { color: c.ink, fontWeight: 600, lineHeight: 1 })}>2 min</span>
              </span>
            </div>
            <AiBullet k={k} text="Seven of ten signatories missed October's review; without a quorum, the accord lapses in March." />
            <AiBullet k={k} text="Northern Sea Route transits rose 38% this year; about a third now sail outside the registry." />
            <AiBullet k={k} text="The EU and India are drafting a parallel code that shipping lines fear will split the rules." />
            <Rule k={k} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={body(k, 11, { color: c.muted, lineHeight: 1.3 })}>4 sources · checked 06:48 IST</span>
              <span style={{ flex: 1 }} />
              <span data-goto="article" style={body(k, 12, { color: c.primary, fontWeight: 600, lineHeight: 1 })}>Open reader →</span>
            </div>
          </KCard>
          {/* related */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span style={caps(k, 10.5, { color: c.muted })}>MORE ON THIS STORY</span>
            <Rule k={k} strong />
            {([
              ['Mapped: who actually patrols the Northern Sea Route', 'WORLD', '6 min'],
              ['The insurance market that ice built', 'BUSINESS', '5 min'],
            ] as [string, string, string][]).map(([t, s, m]) => (
              <span key={t} data-goto="article" style={{ display: 'flex', flexDirection: 'column', gap: 4, borderBottom: `1px solid ${c.border}`, paddingBottom: 12 }}>
                <span style={display(k, 15.5, { color: c.ink, lineHeight: 1.3 })}>{t}</span>
                <span style={body(k, 10.5, { color: c.muted })}>
                  <span style={caps(k, 10, { color: c.accent })}>{s}</span>
                  {'  ·  '}
                  {m} read
                </span>
              </span>
            ))}
          </div>
          <span style={{ flex: 1 }} />
          {/* guest-pass nudge */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, borderTop: `1px solid ${c.border}`, paddingTop: 12 }}>
            <span style={body(k, 12, { color: c.muted, lineHeight: 1.45 })}>You're reading on a guest pass — 2 of 3 free articles left this week.</span>
            <span data-goto="subscribe" style={body(k, 12.5, { color: c.primary, fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 3 })}>Subscribe from ₹107 a month</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 2 · THE BRIEFING — the 07:00 daily digest                                */
/* ======================================================================== */

interface BriefRow { n: number; tag: string; title: string; len: string }

const BRIEF_ROWS: BriefRow[] = [
  { n: 1, tag: 'WORLD', title: 'The Arctic shipping accord is quietly lapsing', len: '2:10' },
  { n: 2, tag: 'WORLD', title: "Europe's rail renaissance reaches the Balkans", len: '1:45' },
  { n: 3, tag: 'BUSINESS', title: 'RBI holds rates as inflation cools to 3.1%', len: '1:50' },
  { n: 4, tag: 'BUSINESS', title: 'The chip subsidy race comes to Gujarat', len: '1:40' },
  { n: 5, tag: 'IDEAS', title: 'In praise of the single-task morning', len: '1:55' },
  { n: 6, tag: 'IDEAS', title: 'Why cities are finally measuring shade', len: '1:40' },
];

function BriefingScreen({ k }: { k: Kit }) {
  const c = k.colors;
  const bars = Array.from({ length: 64 }, (_, i) => 6 + ((i * 29) % 15));
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <NNMast k={k} active="TODAY" />
      <div style={{ flex: 1, display: 'flex', justifyContent: 'center', minHeight: 0, padding: '28px 0 26px' }}>
        <div style={{ width: 740, display: 'flex', flexDirection: 'column', gap: 16, minHeight: 0 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <span style={caps(k, 11, { color: c.accent })}>THE BRIEFING</span>
            <span style={display(k, 29, { color: c.ink })}>Wednesday, 29 October</span>
            <span style={body(k, 12.5, { color: c.muted })}>Six stories, edited to end · then the day is yours</span>
          </div>
          {/* edition card */}
          <KCard k={k} pad={20} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span data-goto="briefing" style={{ width: 54, height: 54, borderRadius: 27, background: c.primary, display: 'grid', placeItems: 'center', color: c.onPrimary, flexShrink: 0 }}>
                <Play size={21} fill={c.onPrimary} style={{ transform: 'translateX(2px)' }} />
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1, minWidth: 0 }}>
                <span style={caps(k, 10, { color: c.muted })}>07:00 DAILY EDITION · READ BY ASHA</span>
                <span style={display(k, 19, { color: c.ink, lineHeight: 1.2 })}>Six stories to start the day</span>
                <span style={body(k, 11.5, { color: c.muted })}>11 min listen · 7 min read · downloads overnight on Wi-Fi</span>
              </div>
              {/* listen / read toggle */}
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: 3, borderRadius: 999, border: `1px solid ${c.border}`, background: c.raised }}>
                <span data-goto="briefing" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 28, padding: '0 14px', borderRadius: 999, background: c.primary }}>
                  <Headphones size={12} color={c.onPrimary} />
                  <span style={body(k, 12, { color: c.onPrimary, fontWeight: 600, lineHeight: 1 })}>Listen</span>
                </span>
                <span data-goto="article" style={{ display: 'inline-flex', alignItems: 'center', height: 28, padding: '0 14px', borderRadius: 999 }}>
                  <span style={body(k, 12, { color: c.muted, fontWeight: 600, lineHeight: 1 })}>Read</span>
                </span>
              </span>
            </div>
            {/* waveform */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={body(k, 10.5, { color: c.muted, fontVariantNumeric: 'tabular-nums', lineHeight: 1 })}>0:40</span>
              <span style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 2, height: 22 }}>
                {bars.map((h, i) => (
                  <span key={i} style={{ flex: 1, height: h, background: i < 4 ? c.primary : c.border, display: 'block', borderRadius: 1 }} />
                ))}
              </span>
              <span style={body(k, 10.5, { color: c.muted, fontVariantNumeric: 'tabular-nums', lineHeight: 1 })}>11:00</span>
            </div>
          </KCard>
          {/* the six stories */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <Rule k={k} strong />
            {BRIEF_ROWS.map((r) => (
              <div key={r.n} data-goto="article" style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 16, borderBottom: `1px solid ${c.border}`, minHeight: 0, padding: '0 4px' }}>
                <span style={{ width: 30, ...display(k, 19, { color: c.muted, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }) }}>{r.n}</span>
                <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
                  <span style={caps(k, 9.5, { color: c.accent })}>{r.tag}</span>
                  <span style={display(k, 16.5, { color: c.ink, lineHeight: 1.25, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>{r.title}</span>
                </span>
                <span style={body(k, 11.5, { color: c.muted, fontVariantNumeric: 'tabular-nums' })}>{r.len}</span>
              </div>
            ))}
          </div>
          <span style={{ textAlign: 'center', ...body(k, 11.5, { color: c.muted }) }}>Tomorrow's edition arrives at 07:00 · delivered quietly, no alerts</span>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 3 · SAVED — the reader's library                                         */
/* ======================================================================== */

interface SavedRow { tag: string; title: string; by: string; pct: number; left: string; done?: boolean }

const SAVED_ROWS: SavedRow[] = [
  { tag: 'WORLD', title: 'The quiet lapse of the accord that kept Arctic shipping honest', by: 'Meera Krishnan', pct: 0.34, left: '5 min left' },
  { tag: 'BUSINESS', title: 'The chip subsidy race comes to Gujarat', by: 'Dhruv Sampat', pct: 0, left: '9 min left' },
  { tag: 'WORLD', title: "Europe's rail renaissance reaches the Balkans", by: 'Tomas Ilić', pct: 0.22, left: '7 min left' },
  { tag: 'IDEAS', title: 'In praise of the single-task morning', by: 'Alice Wren', pct: 0.62, left: '3 min left' },
  { tag: 'BUSINESS', title: 'RBI holds rates as inflation cools to 3.1%', by: 'Kavya Nair', pct: 1, left: 'Read · Tue', done: true },
  { tag: 'IDEAS', title: 'Why cities are finally measuring shade', by: 'Daniel Okafor', pct: 1, left: 'Read · Mon', done: true },
];

/** Small circular progress tick: ring with an arc, or a filled check when done. */
function ProgressTick({ k, pct, done }: { k: Kit; pct: number; done?: boolean }) {
  const c = k.colors;
  if (done) {
    return (
      <span style={{ width: 24, height: 24, borderRadius: 12, background: c.primary, display: 'grid', placeItems: 'center', color: c.onPrimary, flexShrink: 0 }}>
        <Check size={13} strokeWidth={3} />
      </span>
    );
  }
  const r = 9;
  const circ = 2 * Math.PI * r;
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" style={{ flexShrink: 0, display: 'block', transform: 'rotate(-90deg)' }}>
      <circle cx={12} cy={12} r={r} fill="none" stroke={c.border} strokeWidth={2.5} />
      <circle cx={12} cy={12} r={r} fill="none" stroke={c.primary} strokeWidth={2.5} strokeDasharray={`${(pct * circ).toFixed(1)} ${circ.toFixed(1)}`} strokeLinecap="round" />
    </svg>
  );
}

function SavedScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <NNMast k={k} />
      <div style={{ flex: 1, display: 'flex', justifyContent: 'center', minHeight: 0, padding: '30px 0 26px' }}>
        <div style={{ width: 820, display: 'flex', flexDirection: 'column', gap: 16, minHeight: 0 }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14 }}>
            <span style={display(k, 30, { color: c.ink, lineHeight: 1 })}>Saved</span>
            <span style={{ paddingBottom: 2, ...body(k, 12.5, { color: c.muted }) }}>6 stories · 4 unfinished</span>
            <span style={{ flex: 1 }} />
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 28, padding: '0 12px', borderRadius: 999, background: c.raised, border: `1px solid ${c.border}`, color: c.muted }}>
              <Download size={12} />
              <span style={body(k, 11.5, { fontWeight: 500, lineHeight: 1 })}>All 6 offline · synced 06:52</span>
            </span>
          </div>
          {/* finish-tonight summary */}
          <KCard k={k} pad={16} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3, width: 240, flexShrink: 0 }}>
              <span style={display(k, 17, { color: c.ink, lineHeight: 1.2 })}>Finish tonight · 24 min</span>
              <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.3 })}>Four unfinished stories, in reading order</span>
            </div>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 5 }}>
              {SAVED_ROWS.map((r, i) => (
                <span key={i} style={{ flex: 1, height: 5, borderRadius: 3, background: c.raised, border: `1px solid ${c.border}`, overflow: 'hidden', display: 'flex' }}>
                  <span style={{ width: `${r.pct * 100}%`, background: r.done ? c.success : c.primary, display: 'block' }} />
                </span>
              ))}
            </div>
            <span data-goto="briefing" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: c.primary, flexShrink: 0 }}>
              <Headphones size={13} />
              <span style={body(k, 12, { fontWeight: 600, lineHeight: 1 })}>Queue as audio</span>
            </span>
          </KCard>
          {/* the list */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <Rule k={k} strong />
            {SAVED_ROWS.map((r) => (
              <div key={r.title} data-goto="article" style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 16, borderBottom: `1px solid ${c.border}`, minHeight: 0, padding: '0 4px' }}>
                <ProgressTick k={k} pct={r.pct} done={r.done} />
                <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 10 }}>
                    <span style={caps(k, 9.5, { color: c.accent })}>{r.tag}</span>
                    <span style={body(k, 10.5, { color: c.muted })}>{r.by}</span>
                  </span>
                  <span style={display(k, 16.5, { color: r.done ? c.muted : c.ink, lineHeight: 1.25, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>{r.title}</span>
                </span>
                <span style={{ width: 82, textAlign: 'right', ...body(k, 11.5, { color: c.muted, fontVariantNumeric: 'tabular-nums' }) }}>{r.left}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: c.muted, flexShrink: 0 }}>
                  <Archive size={13} />
                  <span style={body(k, 11, { fontWeight: 500, lineHeight: 1 })}>Archive</span>
                </span>
              </div>
            ))}
          </div>
          <span style={{ textAlign: 'center', ...body(k, 11.5, { color: c.muted }) }}>Stories you save stay yours — archived pieces keep their highlights</span>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 4 · SUBSCRIBE — the membership page                                      */
/* ======================================================================== */

function GetRow({ k, text }: { k: Kit; text: string }) {
  const c = k.colors;
  return (
    <span style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
      <span style={{ width: 17, height: 17, borderRadius: 9, border: `1.5px solid ${c.primary}`, display: 'grid', placeItems: 'center', color: c.primary, flexShrink: 0, transform: 'translateY(1px)', boxSizing: 'border-box' }}>
        <Check size={10} strokeWidth={3} />
      </span>
      <span style={body(k, 13, { color: c.ink, lineHeight: 1.4 })}>{text}</span>
    </span>
  );
}

function SubscribeScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <NNMast k={k} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, padding: '34px 0 24px', minHeight: 0 }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <span style={display(k, 48, { color: c.primary, lineHeight: 1 })}>Read properly.</span>
          <span style={{ width: 560, textAlign: 'center', ...body(k, 14.5, { color: c.muted, lineHeight: 1.5 }) }}>
            No ads, no autoplay, no infinite feed. One edition a day, edited by people — and summarised by AI that knows when to stop.
          </span>
        </div>
        {/* the single plan */}
        <KCard k={k} pad={26} style={{ width: 520, display: 'flex', flexDirection: 'column', gap: 15 }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: 3, borderRadius: 999, border: `1px solid ${c.border}`, background: c.raised }}>
              <span data-goto="subscribe" style={{ display: 'inline-flex', alignItems: 'center', height: 27, padding: '0 16px', borderRadius: 999 }}>
                <span style={body(k, 12, { color: c.muted, fontWeight: 600, lineHeight: 1 })}>Monthly · ₹149</span>
              </span>
              <span data-goto="subscribe" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 27, padding: '0 16px', borderRadius: 999, background: c.primary }}>
                <span style={body(k, 12, { color: c.onPrimary, fontWeight: 600, lineHeight: 1 })}>Yearly · ₹1,290</span>
                <span style={body(k, 10.5, { color: c.onPrimary, fontWeight: 600, lineHeight: 1, opacity: 0.8 })}>save 28%</span>
              </span>
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 8 }}>
            <span style={display(k, 44, { color: c.ink, lineHeight: 1, fontVariantNumeric: 'tabular-nums' })}>₹1,290</span>
            <span style={body(k, 13.5, { color: c.muted })}>a year — ₹107.50 a month</span>
          </div>
          <Rule k={k} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <GetRow k={k} text="No advertising, anywhere — your attention isn't the product" />
            <GetRow k={k} text="The full archive, every edition back to our first" />
            <GetRow k={k} text="The Briefing — 11 minutes, every morning at 07:00" />
            <GetRow k={k} text="2 guest passes a month, to send any story past the meter" />
          </div>
          <span data-goto="subscribe" style={{ display: 'flex' }}>
            <KButton k={k} style={{ width: '100%' }}>Become a reader</KButton>
          </span>
          <span style={{ textAlign: 'center', ...body(k, 11.5, { color: c.muted, lineHeight: 1.5 }) }}>
            The price you see is the price you pay — no teaser rates, no retention maze. Cancel in one tap.
          </span>
        </KCard>
        <span style={{ flex: 1 }} />
        <span style={body(k, 11.5, { color: c.muted })}>Student rate ₹79/mo · UPI, cards & netbanking · GST invoice on request</span>
      </div>
    </div>
  );
}

/* ---------- registration ---------- */

export const NN_SCREENS: KitScreenDef[] = [
  { id: 'article', name: 'Article', C: ArticleScreen },
  { id: 'briefing', name: 'The Briefing', C: BriefingScreen },
  { id: 'saved', name: 'Saved', C: SavedScreen },
  { id: 'subscribe', name: 'Subscribe', C: SubscribeScreen },
];
