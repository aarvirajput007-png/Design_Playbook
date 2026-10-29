/**
 * The Margin kit screens: one quiet long-read world — Naomi Hale's crossing of the Rub' al Khali
 * (Issue No. 42), the archive it lives in, her author page, and a patron page that asks once and
 * politely. Every surface is 1280×800, drawn only from the kit's tokens, flexbox + gap/padding
 * (no margins), inline styles.
 */
import type { CSSProperties } from 'react';
import { ArrowRight, Feather, Search } from 'lucide-react';
import type { Kit } from './kits';
import { KButton } from './KitHero';
import { SCREEN_W, SCREEN_H, type KitScreenDef } from './KitScreens';

/* ---------- type helpers ---------- */

const display = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'${k.fonts.display.family}', Georgia, serif`,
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
  lineHeight: 1.5,
  ...extra,
});
/** Letterspaced small caps — folios, kickers, section labels. */
const caps = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties =>
  body(k, size, { fontWeight: 600, letterSpacing: '0.16em', lineHeight: 1.2, ...extra });
/** Serif italic — standfirsts, pull quotes, asides. */
const ital = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties =>
  display(k, size, { fontStyle: 'italic', lineHeight: 1.35, ...extra });

/** Thin rule, horizontal. */
function Rule({ k, strong, accent, w }: { k: Kit; strong?: boolean; accent?: boolean; w?: number }) {
  const c = k.colors;
  return <span style={{ display: 'block', height: accent ? 2 : 1, background: accent ? c.accent : strong ? c.ink : c.border, width: w ?? '100%', flexShrink: 0 }} />;
}

/* ---------- shared chrome: the masthead ---------- */

/**
 * The Margin masthead: the kit's single red rule across the very top, then sections at left,
 * the serif wordmark centred, search and Subscribe at right. One line, one border, no noise.
 */
function MMast({ k, note }: { k: Kit; note?: string }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', background: c.bg, flexShrink: 0 }}>
      <Rule k={k} accent />
      <div style={{ display: 'flex', alignItems: 'center', height: 74, padding: '0 64px', borderBottom: `1px solid ${c.border}` }}>
        <span data-goto="archive" style={{ width: 320, display: 'inline-flex', alignItems: 'baseline', gap: 14 }}>
          <span style={caps(k, 11.5, { color: c.ink })}>ESSAYS</span>
          <span style={caps(k, 11.5, { color: c.muted })}>·</span>
          <span style={caps(k, 11.5, { color: c.ink })}>TRAVEL</span>
        </span>
        <span style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
          <span data-goto="landing" style={display(k, 33, { color: c.ink, lineHeight: 1 })}>The Margin</span>
        </span>
        <span style={{ width: 320, display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', gap: 18 }}>
          {note ? <span style={caps(k, 10, { color: c.muted })}>{note}</span> : <span style={caps(k, 10, { color: c.muted })}>ISSUE NO. 42</span>}
          <Search size={16} color={c.ink} strokeWidth={1.75} />
          <span data-goto="membership" style={{ display: 'inline-flex' }}>
            <KButton k={k} size="sm">Subscribe</KButton>
          </span>
        </span>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 1 · ESSAY — the long read, continued from the landing                    */
/* ======================================================================== */

/** Superscript footnote marker, in the kit's one red. */
function Fn({ k, n }: { k: Kit; n: number }) {
  return <span style={body(k, 9.5, { color: k.colors.accent, fontWeight: 700, verticalAlign: 'super', lineHeight: 1 })}>{n}</span>;
}

function EPara({ k, children, drop }: { k: Kit; children: React.ReactNode; drop?: string }) {
  const c = k.colors;
  return (
    <div style={body(k, 13, { color: c.ink, lineHeight: 1.72 })}>
      {drop && (
        <span style={display(k, 56, { color: c.ink, float: 'left', lineHeight: 0.78, paddingRight: 9, paddingTop: 5 })}>{drop}</span>
      )}
      {children}
    </div>
  );
}

/** A numbered margin note, hung in the rail beside the text. */
function MarginNote({ k, n, text }: { k: Kit; n: number; text: string }) {
  const c = k.colors;
  return (
    <span style={{ display: 'flex', gap: 9, alignItems: 'flex-start' }}>
      <span style={body(k, 10.5, { color: c.accent, fontWeight: 700, lineHeight: 1.55, flexShrink: 0 })}>{n}.</span>
      <span style={body(k, 11, { color: c.muted, lineHeight: 1.55 })}>{text}</span>
    </span>
  );
}

function EssayScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <MMast k={k} note="8 OF 22 MIN" />
      <div style={{ flex: 1, display: 'flex', gap: 48, padding: '26px 64px 30px', minHeight: 0 }}>
        {/* the essay */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
          <span style={caps(k, 10.5, { color: c.accent })}>THE LONG READ · TRAVEL · DISPATCH II OF III</span>
          <span style={display(k, 42, { color: c.ink, lineHeight: 1.04 })}>Forty days in the empty quarter</span>
          <span style={{ ...ital(k, 19, { color: c.muted }), maxWidth: 640 }}>
            Crossing the Rub’ al Khali on foot, and what the sand teaches about patience.
          </span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, paddingTop: 2 }}>
            <span data-goto="author" style={body(k, 12.5, { color: c.ink, fontWeight: 600 })}>By Naomi Hale</span>
            <span style={body(k, 11.5, { color: c.muted })}>Shisr to Liwa · Issue No. 42 · 22 min read</span>
          </div>
          <Rule k={k} strong />
          {/* two-column text */}
          <div style={{ flex: 1, display: 'flex', gap: 38, minHeight: 0, overflow: 'hidden', paddingTop: 4 }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 13, minWidth: 0 }}>
              <EPara k={k} drop="W">
                e left Shisr before light, when the dunes still held the night’s cold and the camels’ breath hung
                like smoke. Mubarak walked ahead without once looking back, reading the sand the way other men read
                a newspaper<Fn k={k} n={1} /> — yesterday’s wind in the ripples, last month’s rain in a stain of
                green no wider than a prayer rug.
              </EPara>
              <EPara k={k}>
                The Empty Quarter is badly named. It is not empty; it is edited. Everything inessential has been
                taken out, and what remains — rock, star, thorn, track — carries the whole weight of meaning. By the
                fourth day I had stopped photographing sunsets. By the ninth I had stopped counting days.
              </EPara>
              <EPara k={k}>
                Patience here is not a virtue but a technique. You walk in the hours the sand allows and sit out the
                hours it doesn’t, and the ratio is not yours to negotiate.
              </EPara>
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 13, minWidth: 0 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, borderTop: `2px solid ${c.accent}`, paddingTop: 12, paddingBottom: 2 }}>
                <span style={ital(k, 21, { color: c.ink, lineHeight: 1.3 })}>
                  “The desert does not test your strength. It tests your idea of how long things ought to take.”
                </span>
              </div>
              <EPara k={k}>
                On the seventeenth day we reached the well at Bir Hadi<Fn k={k} n={2} />, which gives a litre an
                hour and has done so, as far as anyone can tell, for five hundred years. We stayed two days,
                filling skins at the pace the ground permitted. It was the most instructive appointment of my life.
              </EPara>
              <EPara k={k}>
                Somewhere past the salt flats the question of why I had come stopped presenting itself. There was
                only the next dune, and the one after, and Mubarak’s track unspooling ahead of us like a sentence
                that knew where it was going.
              </EPara>
            </div>
          </div>
          {/* end-of-excerpt affordance */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <span style={{ flex: 1, height: 1, background: c.border, display: 'block' }} />
            <span style={caps(k, 9.5, { color: c.muted })}>THE DISPATCH CONTINUES · 14 MIN REMAIN</span>
            <span style={{ flex: 1, height: 1, background: c.border, display: 'block' }} />
          </div>
        </div>
        {/* the margin rail */}
        <div style={{ width: 268, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 16, minHeight: 0, paddingTop: 8 }}>
          <span style={caps(k, 10, { color: c.muted })}>NOTES IN THE MARGIN</span>
          <Rule k={k} />
          <MarginNote k={k} n={1} text="Mubarak al-Rashidi, our guide, first crossed this route in 1986 with his father. He has never carried a GPS." />
          <MarginNote k={k} n={2} text="Bir Hadi — ‘the quiet well’. Thesiger watered here in 1947; the masonry is unchanged." />
          <span style={{ flex: 1 }} />
          <span style={caps(k, 10, { color: c.muted })}>IN THIS SERIES</span>
          <Rule k={k} />
          <span data-goto="essay" style={{ display: 'flex', flexDirection: 'column', gap: 3, borderBottom: `1px solid ${c.border}`, paddingBottom: 12 }}>
            <span style={display(k, 16, { color: c.ink, lineHeight: 1.25 })}>I · The road to Shisr</span>
            <span style={body(k, 10.5, { color: c.muted })}>Issue No. 41 · 18 min · read</span>
          </span>
          <span data-goto="archive" style={{ display: 'flex', flexDirection: 'column', gap: 3, borderBottom: `1px solid ${c.border}`, paddingBottom: 12 }}>
            <span style={display(k, 16, { color: c.muted, lineHeight: 1.25 })}>III · Liwa, and after</span>
            <span style={body(k, 10.5, { color: c.muted })}>Arrives 14 November · in the Archive</span>
          </span>
          <span data-goto="membership" style={{ display: 'flex', flexDirection: 'column', gap: 4, paddingTop: 2 }}>
            <span style={body(k, 11, { color: c.muted, lineHeight: 1.5 })}>The Margin is funded by its readers, not by advertising.</span>
            <span style={body(k, 11.5, { color: c.ink, fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 3 })}>Become a patron →</span>
          </span>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 2 · ARCHIVE — essays by volume and season                                */
/* ======================================================================== */

interface ArcRow { title: string; stand: string; by: string; tag: string; min: number }
interface ArcVol { vol: string; season: string; issues: string; rows: ArcRow[] }

const VOLUMES: ArcVol[] = [
  {
    vol: 'VOLUME IV', season: 'Autumn 2026', issues: 'Issues No. 40–42',
    rows: [
      { title: 'Forty days in the empty quarter', stand: 'Crossing the Rub’ al Khali on foot, and what the sand teaches about patience.', by: 'Naomi Hale', tag: 'TRAVEL', min: 22 },
      { title: 'The night shift', stand: 'Who keeps a city of fourteen million running after midnight.', by: 'Samir Haddad', tag: 'ESSAYS', min: 12 },
      { title: 'A short history of the window seat', stand: 'How the view from a train invented the modern traveller.', by: 'Priya Menon', tag: 'TRAVEL', min: 9 },
    ],
  },
  {
    vol: 'VOLUME III', season: 'Summer 2026', issues: 'Issues No. 36–39',
    rows: [
      { title: 'Salt roads', stand: 'Following the old caravan lines from Kutch down to the sea.', by: 'Naomi Hale', tag: 'TRAVEL', min: 16 },
      { title: 'On keeping a commonplace book', stand: 'A defence of writing things down slowly, in ink, out of order.', by: 'Thomas Verghese', tag: 'ESSAYS', min: 7 },
      { title: 'The slowest ferry in Europe', stand: 'Eleven hours across the Adriatic, and not one of them wasted.', by: 'Ines Martí', tag: 'TRAVEL', min: 11 },
    ],
  },
];

const FILTERS = ['ALL', 'ESSAYS', 'TRAVEL', 'CULTURE'];

function ArchiveScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <MMast k={k} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18, padding: '28px 96px 24px', minHeight: 0 }}>
        {/* header + quiet filters */}
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 18 }}>
          <span style={display(k, 36, { color: c.ink, lineHeight: 1 })}>The Archive</span>
          <span style={{ paddingBottom: 3, ...body(k, 12, { color: c.muted }) }}>128 essays since 2019 · every one open to read</span>
          <span style={{ flex: 1 }} />
          <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 22, paddingBottom: 3 }}>
            {FILTERS.map((f) => (
              <span key={f} data-goto="archive" style={{ display: 'inline-flex', flexDirection: 'column', gap: 4, alignItems: 'center' }}>
                <span style={caps(k, 10.5, { color: f === 'ALL' ? c.ink : c.muted, fontWeight: f === 'ALL' ? 700 : 600 })}>{f}</span>
                <span style={{ display: 'block', width: '100%', height: 2, background: f === 'ALL' ? c.accent : 'transparent' }} />
              </span>
            ))}
          </span>
        </div>
        <Rule k={k} strong />
        {/* volumes */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 20, minHeight: 0, overflow: 'hidden' }}>
          {VOLUMES.map((v) => (
            <div key={v.vol} style={{ display: 'flex', gap: 48 }}>
              {/* season folio */}
              <div style={{ width: 170, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 5, paddingTop: 16 }}>
                <span style={caps(k, 10, { color: c.accent })}>{v.vol}</span>
                <span style={display(k, 22, { color: c.ink, lineHeight: 1.1 })}>{v.season}</span>
                <span style={body(k, 10.5, { color: c.muted })}>{v.issues}</span>
              </div>
              {/* its essays */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                {v.rows.map((r) => (
                  <div key={r.title} style={{ display: 'flex', alignItems: 'center', gap: 20, borderBottom: `1px solid ${c.border}`, padding: '14px 2px' }}>
                    <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
                      <span data-goto="essay" style={display(k, 19, { color: c.ink, lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>{r.title}</span>
                      <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 10 }}>
                        <span style={body(k, 11.5, { color: c.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>{r.stand}</span>
                      </span>
                    </span>
                    <span data-goto="author" style={{ width: 118, flexShrink: 0, textAlign: 'right', ...body(k, 11.5, { color: c.ink, fontWeight: 500 }) }}>{r.by}</span>
                    <span style={{ width: 62, flexShrink: 0, textAlign: 'right', ...caps(k, 9.5, { color: c.accent }) }}>{r.tag}</span>
                    <span style={{ width: 52, flexShrink: 0, textAlign: 'right', ...body(k, 11, { color: c.muted, fontVariantNumeric: 'tabular-nums' }) }}>{r.min} min</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 10 }}>
          <span style={body(k, 11.5, { color: c.muted })}>Volumes I and II rest below the fold —</span>
          <span data-goto="archive" style={body(k, 11.5, { color: c.ink, fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 3 })}>continue into 2019</span>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 3 · AUTHOR — Naomi Hale                                                  */
/* ======================================================================== */

interface AEssay { title: string; meta: string }

const HALE_ESSAYS: AEssay[] = [
  { title: 'Forty days in the empty quarter', meta: 'Issue No. 42 · Travel · 22 min' },
  { title: 'The road to Shisr', meta: 'Issue No. 41 · Travel · 18 min' },
  { title: 'Salt roads', meta: 'Issue No. 38 · Travel · 16 min' },
  { title: 'Letters from the monsoon', meta: 'Issue No. 31 · Essays · 13 min' },
  { title: 'One slow winter, the length of the Norte', meta: 'Issue No. 24 · Travel · 19 min' },
];

/** Portrait made of shapes: a dune horizon, a low sun, a figure in ink — no photograph needed. */
function PortraitBlock({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ height: 356, borderRadius: k.radius.lg, border: `1px solid ${c.border}`, background: `linear-gradient(180deg, ${c.glow}, ${c.raised} 70%)`, position: 'relative', overflow: 'hidden', flexShrink: 0 }}>
      {/* low sun */}
      <span style={{ position: 'absolute', left: '26%', top: '30%', width: 72, height: 72, borderRadius: 36, background: c.surface, border: `1px solid ${c.border}`, display: 'block' }} />
      {/* dune lines */}
      <svg viewBox="0 0 320 304" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <path d="M0 196 C70 170 130 212 200 188 C260 168 290 190 320 180 L320 304 L0 304 Z" fill={c.border} />
        <path d="M0 236 C90 216 170 252 240 232 C280 222 300 232 320 226 L320 304 L0 304 Z" fill={c.muted} opacity={0.5} />
        {/* the walker: head, body, staff */}
        <circle cx={208} cy={158} r={9} fill={c.ink} />
        <path d="M200 168 C198 186 198 198 201 212 L215 212 C218 198 218 186 216 168 Z" fill={c.ink} />
        <rect x={224} y={150} width={2.5} height={64} fill={c.ink} transform="rotate(8 225 150)" />
      </svg>
      {/* folio corner */}
      <span style={{ position: 'absolute', left: 14, top: 12, ...caps(k, 9.5, { color: c.muted }) }}>CONTRIBUTOR · NO. 7—</span>
    </div>
  );
}

function AuthorScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <MMast k={k} />
      <div style={{ flex: 1, display: 'flex', gap: 64, padding: '32px 112px 28px', minHeight: 0 }}>
        {/* portrait + name */}
        <div style={{ width: 320, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <PortraitBlock k={k} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={display(k, 32, { color: c.ink, lineHeight: 1 })}>Naomi Hale</span>
            <span style={caps(k, 10, { color: c.accent })}>CONTRIBUTING WRITER · TRAVEL</span>
            <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.5 })}>Muscat & London · at The Margin since Issue No. 7</span>
          </div>
          <span style={{ flex: 1 }} />
          <span data-goto="archive" style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <span style={body(k, 12, { color: c.ink, fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 3 })}>All contributors, in the Archive</span>
            <ArrowRight size={13} color={c.ink} />
          </span>
        </div>
        {/* bio + essays + letters */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
          <span style={ital(k, 20, { color: c.ink, lineHeight: 1.45 })}>
            Naomi Hale walks, mostly: the Rub’ al Khali, the salt roads of Kutch, one slow winter the length of
            the Camino del Norte. She files her essays by post when she can, and apologises when she can’t.
          </span>
          <span style={body(k, 12.5, { color: c.muted, lineHeight: 1.6, maxWidth: 620 })}>
            Before The Margin she spent nine years as a cartographer, which she describes as “writing with the
            words removed”. Her dispatches from the empty quarter won the 2025 Wayfarer Prize for travel writing.
          </span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, paddingTop: 4 }}>
            <span style={caps(k, 10.5, { color: c.muted })}>HER ESSAYS</span>
            <span style={body(k, 10.5, { color: c.muted })}>five of twelve</span>
          </div>
          <Rule k={k} strong />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {HALE_ESSAYS.map((e) => (
              <span key={e.title} data-goto="essay" style={{ display: 'flex', alignItems: 'baseline', gap: 18, borderBottom: `1px solid ${c.border}`, padding: '11px 2px' }}>
                <span style={{ flex: 1, ...display(k, 17.5, { color: c.ink, lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }) }}>{e.title}</span>
                <span style={body(k, 11, { color: c.muted, fontVariantNumeric: 'tabular-nums', flexShrink: 0 })}>{e.meta}</span>
              </span>
            ))}
          </div>
          <span style={{ flex: 1 }} />
          {/* letters nudge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, background: c.surface, border: `1px solid ${c.border}`, borderRadius: k.radius.md, padding: '16px 20px' }}>
            <Feather size={18} color={c.accent} strokeWidth={1.75} />
            <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
              <span style={display(k, 16.5, { color: c.ink, lineHeight: 1.2 })}>Letters from the Margin</span>
              <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.4 })}>Naomi writes a short letter most Sundays. Patrons receive it first, on paper if they like.</span>
            </span>
            <span data-goto="membership" style={{ display: 'inline-flex', flexShrink: 0 }}>
              <KButton k={k} size="sm">Receive the letters</KButton>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 4 · MEMBERSHIP — the patron page                                         */
/* ======================================================================== */

interface FundRow { n: string; title: string; text: string }

const FUNDS: FundRow[] = [
  { n: '01', title: 'Writers first', text: 'Sixty paise of every rupee goes to commissions, travel and time — the slow kind.' },
  { n: '02', title: 'The print edition', text: 'Four cloth-bound volumes a year, set in the same type, posted to your door.' },
  { n: '03', title: 'The archive, open', text: 'Every essay back to Issue No. 1 stays free for everyone to read. Patrons keep it that way.' },
];

function MembershipScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <MMast k={k} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '36px 0 26px', minHeight: 0, gap: 20 }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <span style={caps(k, 10.5, { color: c.accent })}>PATRONAGE</span>
          <span style={display(k, 46, { color: c.ink, lineHeight: 1 })}>Keep the margins wide.</span>
          <span style={{ width: 540, textAlign: 'center', ...body(k, 13.5, { color: c.muted, lineHeight: 1.55 }) }}>
            The Margin carries no advertising and answers to no feed. There is one way to support it,
            and one honest price — everything else is the writing.
          </span>
        </div>
        <Rule k={k} accent w={56} />
        {/* the single tier */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
            <span style={display(k, 48, { color: c.ink, lineHeight: 1, fontVariantNumeric: 'tabular-nums' })}>₹2,400</span>
            <span style={body(k, 13, { color: c.muted })}>a year · the print edition included</span>
          </div>
          <span style={body(k, 11.5, { color: c.muted })}>One tier. Nothing is held back from readers who can’t pay.</span>
        </div>
        {/* what it funds */}
        <div style={{ display: 'flex', gap: 0, width: 880 }}>
          {FUNDS.map((f, i) => (
            <div key={f.n} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 7, padding: '4px 26px', borderLeft: i > 0 ? `1px solid ${c.border}` : 'none' }}>
              <span style={display(k, 24, { color: c.accent, lineHeight: 1 })}>{f.n}</span>
              <span style={display(k, 17.5, { color: c.ink, lineHeight: 1.15 })}>{f.title}</span>
              <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.55 })}>{f.text}</span>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, paddingTop: 2 }}>
          <span data-goto="membership" style={{ display: 'inline-flex' }}>
            <KButton k={k} size="lg" icon={<ArrowRight size={17} />}>Become a patron</KButton>
          </span>
          <span style={body(k, 11, { color: c.muted })}>Cancel by replying to any letter. Students read free — write to us.</span>
        </div>
        <span style={{ flex: 1 }} />
        <span style={ital(k, 17, { color: c.muted, textAlign: 'center' })}>
          Four thousand, one hundred and eighty-one readers keep The Margin in print.
        </span>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 26 }}>
          <span data-goto="essay" style={body(k, 11.5, { color: c.ink, fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 3 })}>Prefer to read first? Start in the empty quarter</span>
          <span style={body(k, 11.5, { color: c.muted })}>·</span>
          <span data-goto="archive" style={body(k, 11.5, { color: c.ink, fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 3 })}>Browse the archive</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- registration ---------- */

export const MARGIN_SCREENS: KitScreenDef[] = [
  { id: 'essay', name: 'Essay', C: EssayScreen },
  { id: 'archive', name: 'Archive', C: ArchiveScreen },
  { id: 'author', name: 'Author', C: AuthorScreen },
  { id: 'membership', name: 'Membership', C: MembershipScreen },
];
