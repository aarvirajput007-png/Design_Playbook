/**
 * Maison Noir kit screens (Midnight Luxe): one guest, one stay. Inès Moreau and Julien Moreau take
 * the River Suite (No. 402) for four nights, Thursday 10 to Monday 14 December 2026, at €640 a
 * night, with a table at Sala 1924 on the Saturday. Rooms, the suite itself, the restaurant and
 * the reservation all agree on those facts. Every surface is 1280×800, drawn only from the kit's
 * tokens, flexbox + gap/padding (no margins), inline styles.
 */
import type { CSSProperties, ReactNode } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { Kit } from './kits';
import { KButton } from './KitHero';
import { SCREEN_W, SCREEN_H, type KitScreenDef } from './KitScreens';

/* ---------- the stay (single source of truth) ---------- */

const STAY = {
  guest: 'Inès Moreau',
  guest2: 'Julien Moreau',
  arrive: 'Thu 10 Dec',
  depart: 'Mon 14 Dec',
  arriveLong: 'Thursday 10 December 2026',
  departLong: 'Monday 14 December 2026',
  nights: 4,
  guests: '2 adults',
  suite: 'River Suite',
  suiteNo: 'No. 402',
  rate: 640,
  vat: 0.06,
  freeCancelUntil: 'Thursday 3 December, 14:00 Lisbon time',
};
const SUBTOTAL = STAY.nights * STAY.rate; // 2,560
const TAX = Math.round(SUBTOTAL * STAY.vat * 100) / 100; // 153.60
const TOTAL = SUBTOTAL + TAX; // 2,713.60

/** €2,560 or €153.60 — cents shown only when there are any. */
const eur = (n: number, cents?: boolean) =>
  '€' + n.toLocaleString('en-GB', { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });

/* ---------- type helpers ---------- */

const display = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'${k.fonts.display.family}', Georgia, serif`,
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
  lineHeight: 1.55,
  ...extra,
});
/** Wide-tracked small caps — the house voice for labels. */
const caps = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties =>
  body(k, size, { fontWeight: 500, letterSpacing: '0.22em', textTransform: 'uppercase', lineHeight: 1.2, ...extra });
const ital = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties =>
  display(k, size, { fontStyle: 'italic', fontWeight: 500, lineHeight: 1.4, ...extra });
const num: CSSProperties = { fontVariantNumeric: 'tabular-nums lining-nums' };

/** Tone a kit colour toward another without inventing a hex. */
const mix = (a: string, pct: number, b: string) => `color-mix(in srgb, ${a} ${pct}%, ${b})`;

function Rule({ k, gold, w }: { k: Kit; gold?: boolean; w?: number }) {
  return <span style={{ display: 'block', height: 1, width: w ?? '100%', flexShrink: 0, background: gold ? k.colors.accent : k.colors.border }} />;
}

/** A quiet text link with a hairline underline. */
function TLink({ k, children, goto, muted }: { k: Kit; children: ReactNode; goto?: string; muted?: boolean }) {
  const c = k.colors;
  return (
    <span data-goto={goto} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, paddingBottom: 4, borderBottom: `1px solid ${muted ? c.border : c.accent}`, ...caps(k, 10.5, { color: muted ? c.muted : c.ink }) }}>
      {children}
    </span>
  );
}

/* ---------- shared chrome: the masthead ---------- */

/**
 * The landing's masthead, carried through: tracked caps nav at left, the spaced wordmark centred,
 * the stay in small caps and "Reserve a stay" at right. One hairline beneath, nothing else.
 */
function Mast({ k, active, note }: { k: Kit; active?: string; note?: string }) {
  const c = k.colors;
  const go: Record<string, string | undefined> = { Rooms: 'rooms', Dining: 'dining' };
  return (
    <div style={{ display: 'flex', alignItems: 'center', height: 84, padding: '0 64px', borderBottom: `1px solid ${c.border}`, background: c.bg, flexShrink: 0 }}>
      <span style={{ width: 360, display: 'inline-flex', alignItems: 'center', gap: 26 }}>
        {k.hero.nav.map((n) => (
          <span key={n} data-goto={go[n]} style={{ display: 'inline-flex', flexDirection: 'column', gap: 6, paddingTop: 7 }}>
            <span style={caps(k, 11, { color: n === active ? c.ink : c.muted, fontWeight: n === active ? 600 : 500 })}>{n}</span>
            <span style={{ display: 'block', height: 1, background: n === active ? c.accent : 'transparent' }} />
          </span>
        ))}
      </span>
      <span style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
        <span data-goto="landing" style={display(k, 30, { color: c.ink, letterSpacing: '0.16em', textTransform: 'uppercase', lineHeight: 1 })}>{k.hero.brand}</span>
      </span>
      <span style={{ width: 360, display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', gap: 22 }}>
        <span style={caps(k, 10, { color: c.muted, whiteSpace: 'nowrap' })}>{note ?? `${STAY.arrive} — ${STAY.depart}`}</span>
        <span data-goto="reserve" style={{ display: 'inline-flex' }}>
          <KButton k={k} size="sm" style={{ letterSpacing: '0.08em' }}>{k.hero.cta}</KButton>
        </span>
      </span>
    </div>
  );
}

function Screen({ k, children, active, note }: { k: Kit; children: ReactNode; active?: string; note?: string }) {
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: k.colors.bg, display: 'flex', flexDirection: 'column' }}>
      <Mast k={k} active={active} note={note} />
      {children}
    </div>
  );
}

/* ---------- room art: windows onto Lisbon, made of layered shapes ---------- */

type ArtKind = 'courtyard' | 'alfama' | 'river' | 'maison';

function RoomArt({ k, kind, h, label }: { k: Kit; kind: ArtKind; h: number | string; label?: string }) {
  const c = k.colors;
  const sky = `linear-gradient(180deg, ${mix(c.glow, 70, c.bg)} 0%, ${mix(c.glow, 35, c.bg)} 55%, ${c.bg} 100%)`;
  const wall = mix(c.raised, 80, c.bg);
  const gold = c.primary;
  const base: CSSProperties = { position: 'absolute', display: 'block' };
  return (
    <div style={{ height: h, flexShrink: 0, position: 'relative', overflow: 'hidden', borderRadius: k.radius.sm, background: sky, border: `1px solid ${c.border}` }}>
      {kind === 'courtyard' && (
        <>
          {/* moon over the cloister */}
          <span style={{ ...base, left: '62%', top: '16%', width: 34, height: 34, borderRadius: 17, background: mix(c.ink, 85, c.primary), opacity: 0.8, boxShadow: `0 0 40px ${mix(c.ink, 30, 'transparent')}` }} />
          {/* olive canopy */}
          <span style={{ ...base, left: '20%', top: '34%', width: '46%', height: '34%', borderRadius: '50%', background: `radial-gradient(circle at 40% 35%, ${mix(c.success, 35, c.bg)}, ${mix(c.success, 12, c.bg)} 70%)` }} />
          <span style={{ ...base, left: '41%', top: '60%', width: 4, height: '22%', background: mix(c.ink, 20, c.bg) }} />
          {/* cloister arches */}
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '30%', display: 'flex', gap: 10, padding: '0 10px', background: wall }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} style={{ flex: 1, height: '72%', alignSelf: 'flex-end', borderRadius: '60px 60px 0 0', background: mix(c.bg, 80, c.glow) }} />
            ))}
          </div>
        </>
      )}
      {kind === 'alfama' && (
        <>
          <span style={{ ...base, left: '18%', top: '14%', width: 26, height: 26, borderRadius: 13, background: mix(c.ink, 80, c.primary), opacity: 0.75 }} />
          <svg viewBox="0 0 300 200" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            {/* the castle ridge, then three bands of rooftops */}
            <path d="M0 96 L40 90 L46 78 L58 78 L62 88 L120 84 L126 70 L140 70 L146 82 L210 86 L300 80 L300 200 L0 200 Z" fill={mix(c.raised, 60, c.glow)} />
            <path d="M0 122 L24 108 L48 122 L70 104 L96 122 L118 110 L144 124 L170 100 L196 120 L222 106 L250 122 L276 110 L300 120 L300 200 L0 200 Z" fill={wall} />
            <path d="M0 150 L30 134 L60 150 L88 132 L120 150 L150 136 L182 152 L214 130 L246 150 L272 138 L300 148 L300 200 L0 200 Z" fill={mix(c.surface, 85, c.bg)} />
            {/* lit windows */}
            {[[40, 160], [104, 158], [196, 162], [262, 158], [150, 130], [72, 128]].map(([x, y]) => (
              <rect key={`${x}-${y}`} x={x} y={y} width={5} height={7} fill={gold} opacity={0.7} />
            ))}
          </svg>
        </>
      )}
      {kind === 'river' && (
        <>
          {/* low winter sun over the Tagus */}
          <span style={{ ...base, left: '50%', top: '40%', width: 76, height: 76, borderRadius: 38, transform: 'translate(-50%,-50%)', background: gold, opacity: 0.8, boxShadow: `0 0 70px ${gold}` }} />
          {/* far bank */}
          <span style={{ ...base, left: 0, right: 0, top: '50%', height: '6%', background: mix(c.raised, 70, c.glow) }} />
          {/* water: hairline reflections */}
          <div style={{ position: 'absolute', left: 0, right: 0, top: '56%', bottom: 0, background: `linear-gradient(180deg, ${mix(c.glow, 45, c.bg)}, ${c.bg})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7, paddingTop: 8 }}>
            {[46, 34, 26, 18, 12].map((w) => (
              <span key={w} style={{ display: 'block', width: `${w}%`, height: 1, background: gold, opacity: 0.45 }} />
            ))}
          </div>
          {/* balcony rail */}
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '20%', display: 'flex', flexDirection: 'column' }}>
            <span style={{ display: 'block', height: 3, background: mix(c.ink, 18, c.bg) }} />
            <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', padding: '0 6%' }}>
              {Array.from({ length: 14 }, (_, i) => (
                <span key={i} style={{ display: 'block', width: 2, background: mix(c.ink, 14, c.bg) }} />
              ))}
            </div>
          </div>
        </>
      )}
      {kind === 'maison' && (
        <>
          <span style={{ ...base, left: '70%', top: '22%', width: 50, height: 50, borderRadius: 25, background: gold, opacity: 0.7, boxShadow: `0 0 60px ${gold}` }} />
          <span style={{ ...base, left: 0, right: 0, top: '52%', height: 1, background: gold, opacity: 0.5 }} />
          <span style={{ ...base, left: 0, right: 0, top: '52%', bottom: 0, background: `linear-gradient(180deg, ${mix(c.glow, 40, c.bg)}, ${c.bg})` }} />
          {/* the 25 de Abril bridge, drawn in two lines */}
          <svg viewBox="0 0 300 200" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <path d="M0 98 L300 92" stroke={mix(c.ink, 35, c.bg)} strokeWidth={1.5} />
            <path d="M70 60 L70 104 M210 56 L210 100" stroke={mix(c.ink, 35, c.bg)} strokeWidth={2} />
            <path d="M0 96 Q70 56 140 94 Q210 52 300 92" stroke={mix(c.ink, 25, c.bg)} strokeWidth={1} fill="none" />
          </svg>
          {/* terrace: two tall arches framing the view */}
          <div style={{ position: 'absolute', inset: 0, display: 'flex', gap: '6%', padding: '8% 8% 0', pointerEvents: 'none' }}>
            {[0, 1].map((i) => (
              <span key={i} style={{ flex: 1, borderRadius: '200px 200px 0 0', border: `1px solid ${mix(c.primary, 40, 'transparent')}`, borderBottom: 'none' }} />
            ))}
          </div>
          <span style={{ ...base, left: 0, right: 0, bottom: 0, height: '12%', background: wall }} />
        </>
      )}
      {label && <span style={{ position: 'absolute', left: 14, top: 12, ...caps(k, 9, { color: mix(c.ink, 70, 'transparent') }) }}>{label}</span>}
    </div>
  );
}

/* ======================================================================== */
/* 1 · ROOMS — four ways to stay                                            */
/* ======================================================================== */

interface RoomDef { name: string; kind: ArtKind; size: number; view: string; line: string; rate: number; goto: string }

const ROOMS: RoomDef[] = [
  { name: 'Courtyard Room', kind: 'courtyard', size: 28, view: 'Cloister garden', line: 'Limewashed walls, a reading chair, the olive tree at the window.', rate: 420, goto: 'suite' },
  { name: 'Alfama Room', kind: 'alfama', size: 34, view: 'Rooftops & castle', line: 'Terracotta and lamplight; the castle walls at eye level.', rate: 510, goto: 'suite' },
  { name: 'River Suite', kind: 'river', size: 52, view: 'The Tagus, balcony', line: 'A balcony over the river and a deep tub beside the window.', rate: 640, goto: 'suite' },
  { name: 'Maison Suite', kind: 'maison', size: 96, view: 'Terrace, river & bridge', line: 'A private terrace, a library, the bridge lit at dusk.', rate: 1280, goto: 'suite' },
];

function BarField({ k, label, value, last }: { k: Kit; label: string; value: string; last?: boolean }) {
  const c = k.colors;
  return (
    <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, padding: '0 28px', borderRight: last ? 'none' : `1px solid ${c.border}` }}>
      <span style={caps(k, 9.5, { color: c.muted })}>{label}</span>
      <span style={display(k, 21, { color: c.ink, lineHeight: 1.1, ...num })}>{value}</span>
    </span>
  );
}

function RoomsScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <Screen k={k} active="Rooms">
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 26, padding: '34px 64px 32px', minHeight: 0 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 32 }}>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span style={caps(k, 10.5, { color: c.accent })}>Rooms & suites · forty-two in all</span>
            <span style={display(k, 46, { color: c.ink, lineHeight: 1 })}>Four ways to stay above the Tagus</span>
          </span>
          <span style={{ flex: 1 }} />
          <span style={{ width: 300, ...body(k, 12.5, { color: c.muted, lineHeight: 1.6 }) }}>
            Every room faces either the river or the cloister. None faces the street.
          </span>
        </div>

        {/* date + guests bar */}
        <div style={{ display: 'flex', alignItems: 'center', border: `1px solid ${c.border}`, borderRadius: k.radius.sm, background: c.surface, padding: '16px 16px 16px 0' }}>
          <BarField k={k} label="Arrival" value={STAY.arriveLong.replace(' 2026', '')} />
          <BarField k={k} label="Departure" value={STAY.departLong.replace(' 2026', '')} />
          <BarField k={k} label="Stay" value={`${STAY.nights} nights`} />
          <BarField k={k} label="Guests" value="Two adults" last />
          <span data-goto="suite" style={{ display: 'inline-flex' }}>
            <KButton k={k} kind="secondary" size="md" style={{ letterSpacing: '0.08em' }}>Update stay</KButton>
          </span>
        </div>

        {/* the four rooms */}
        <div style={{ flex: 1, display: 'flex', gap: 28, minHeight: 0 }}>
          {ROOMS.map((r) => {
            const sel = r.name === STAY.suite;
            return (
              <div key={r.name} data-goto={r.goto} style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <RoomArt k={k} kind={r.kind} h={232} label={sel ? 'Held for your dates' : undefined} />
                <span style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span style={display(k, 25, { color: c.ink, lineHeight: 1 })}>{r.name}</span>
                  <span style={caps(k, 9.5, { color: c.muted, ...num })}>{r.size} m² · {r.view}</span>
                </span>
                <span style={body(k, 12, { color: c.muted, lineHeight: 1.6 })}>{r.line}</span>
                <span style={{ flex: 1 }} />
                <Rule k={k} gold={sel} />
                <span style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                  <span style={display(k, 24, { color: c.ink, lineHeight: 1, ...num })}>{eur(r.rate)}</span>
                  <span style={body(k, 11, { color: c.muted })}>a night</span>
                  <span style={{ flex: 1 }} />
                  <span style={body(k, 11, { color: c.muted, ...num })}>{eur(r.rate * STAY.nights)} for {STAY.nights} nights</span>
                </span>
                <span style={{ display: 'flex' }}>
                  <TLink k={k} goto="suite" muted={!sel}>
                    {sel ? 'View the suite' : 'View the room'} <ArrowRight size={12} />
                  </TLink>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </Screen>
  );
}

/* ======================================================================== */
/* 2 · SUITE — the River Suite, No. 402                                     */
/* ======================================================================== */

const AMENITIES: [string, string][] = [
  ['Balcony over the Tagus', 'Freestanding stone tub'],
  ['King bed, Portuguese linen', 'Rain shower, Claus Porto'],
  ['Sitting room with fireplace', 'Bang & Olufsen, no television'],
  ['Writing desk in walnut', 'Nespresso & a tea library'],
  ['Turndown with a pastel', 'Butler on call, day and night'],
];

/** Floor plan in hairlines: absolute rooms inside a relative frame, door gaps as bg-coloured breaks. */
function FloorPlan({ k }: { k: Kit }) {
  const c = k.colors;
  const wall = mix(c.ink, 55, c.bg);
  const room = (l: string, t: string, w: string, h: string, name: string, m2: string, extra: CSSProperties = {}) => (
    <div style={{ position: 'absolute', left: l, top: t, width: w, height: h, border: `1.5px solid ${wall}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3, ...extra }}>
      <span style={caps(k, 8.5, { color: c.ink })}>{name}</span>
      <span style={body(k, 10, { color: c.muted, ...num })}>{m2}</span>
    </div>
  );
  return (
    <div style={{ position: 'relative', flex: 1, minHeight: 0 }}>
      {/* balcony across the river side */}
      {room('0%', '0%', '100%', '16%', 'Balcony', '8 m²', { borderStyle: 'dashed', borderColor: c.accent, background: mix(c.glow, 25, 'transparent') })}
      {room('0%', '16%', '44%', '84%', 'Bedroom', '22 m²', { justifyContent: 'flex-end', paddingBottom: 18 })}
      {room('44%', '16%', '36%', '58%', 'Sitting room', '18 m²')}
      {room('80%', '16%', '20%', '58%', 'Bath', '8 m²', { justifyContent: 'flex-end', paddingBottom: 14 })}
      {room('44%', '74%', '56%', '26%', 'Entrance & dressing', '4 m²')}
      {/* door gaps */}
      <span style={{ position: 'absolute', left: '14%', top: 'calc(16% - 1px)', width: '14%', height: 3, background: c.bg, display: 'block' }} />
      <span style={{ position: 'absolute', left: '52%', top: 'calc(16% - 1px)', width: '18%', height: 3, background: c.bg, display: 'block' }} />
      <span style={{ position: 'absolute', left: 'calc(44% - 1px)', top: '34%', width: 3, height: '16%', background: c.bg, display: 'block' }} />
      <span style={{ position: 'absolute', left: 'calc(80% - 1px)', top: '34%', width: 3, height: '14%', background: c.bg, display: 'block' }} />
      <span style={{ position: 'absolute', left: '56%', top: 'calc(74% - 1px)', width: '14%', height: 3, background: c.bg, display: 'block' }} />
      {/* bed and tub, as quiet outlines */}
      <span style={{ position: 'absolute', left: '1%', top: '36%', width: '22%', height: '30%', border: `1px solid ${mix(c.ink, 30, c.bg)}`, borderRadius: k.radius.sm, display: 'block' }} />
      <span style={{ position: 'absolute', left: '1%', top: '36%', width: '4%', height: '30%', background: mix(c.ink, 12, c.bg), display: 'block' }} />
      <span style={{ position: 'absolute', left: '83%', top: '22%', width: '14%', height: '20%', border: `1px solid ${mix(c.ink, 30, c.bg)}`, borderRadius: 20, display: 'block' }} />
    </div>
  );
}

function RateLine({ k, label, value, strong }: { k: Kit; label: string; value: string; strong?: boolean }) {
  const c = k.colors;
  return (
    <span style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
      <span style={body(k, strong ? 13 : 12, { color: strong ? c.ink : c.muted, fontWeight: strong ? 600 : 400 })}>{label}</span>
      <span style={{ flex: 1 }} />
      <span style={strong ? display(k, 24, { color: c.ink, lineHeight: 1, ...num }) : body(k, 12.5, { color: c.ink, ...num })}>{value}</span>
    </span>
  );
}

function SuiteScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <Screen k={k} active="Rooms">
      <div style={{ flex: 1, display: 'flex', gap: 56, padding: '30px 64px 30px', minHeight: 0 }}>
        {/* left: the view, and the plan */}
        <div style={{ width: 560, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 18, minHeight: 0 }}>
          <RoomArt k={k} kind="river" h={356} label={`${STAY.suiteNo} · fourth floor · facing south-west`} />
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
            <span style={caps(k, 9.5, { color: c.muted })}>The plan</span>
            <span style={body(k, 11, { color: c.muted, ...num })}>52 m² within · balcony 8 m² · river to the south</span>
            <span style={{ flex: 1 }} />
            <TLink k={k} goto="rooms" muted>All rooms</TLink>
          </div>
          <FloorPlan k={k} />
        </div>

        {/* right: the story, the details, the dates */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 13 }}>
          <span style={caps(k, 10.5, { color: c.accent })}>Suite {STAY.suiteNo} · River side</span>
          <span style={display(k, 54, { color: c.ink, lineHeight: 0.95 })}>{STAY.suite}</span>
          <span style={ital(k, 18, { color: c.ink, lineHeight: 1.42, ...num })}>
            In 1924 this was the harbourmaster’s study, chosen for the one window that saw every ship come
            up the Tagus. The window is now a balcony; the habit of watching the river has stayed.
          </span>
          <Rule k={k} />
          <div style={{ display: 'flex', gap: 28 }}>
            {[0, 1].map((col) => (
              <div key={col} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 9 }}>
                {AMENITIES.map((row) => (
                  <span key={row[col]} style={body(k, 12, { color: c.muted, lineHeight: 1.35 })}>{row[col]}</span>
                ))}
              </div>
            ))}
          </div>
          <Rule k={k} />
          <span style={{ display: 'flex', gap: 28 }}>
            {[['Sleeps', 'Two'], ['Arrival', 'From 15:00'], ['Departure', 'By 12:00'], ['Floor', 'Fourth, river side']].map(([a, b]) => (
              <span key={a} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <span style={caps(k, 9, { color: c.muted })}>{a}</span>
                <span style={body(k, 12.5, { color: c.ink, ...num })}>{b}</span>
              </span>
            ))}
          </span>
          <span style={{ flex: 1 }} />

          {/* rate for the guest's dates */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, background: c.surface, border: `1px solid ${c.border}`, borderRadius: k.radius.sm, padding: '18px 24px' }}>
            <span style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
              <span style={caps(k, 9.5, { color: c.muted })}>Your dates</span>
              <span style={{ flex: 1 }} />
              <span data-goto="rooms" style={body(k, 12, { color: c.ink, ...num })}>{STAY.arrive} — {STAY.depart} · {STAY.guests}</span>
            </span>
            <Rule k={k} />
            <RateLine k={k} label={`${STAY.nights} nights × ${eur(STAY.rate)}`} value={eur(SUBTOTAL, true)} />
            <RateLine k={k} label={`IVA at ${STAY.vat * 100}%`} value={eur(TAX, true)} />
            <RateLine k={k} label="Breakfast on the terrace, for two" value="Included" />
            <Rule k={k} />
            <RateLine k={k} label="Total for the stay" value={eur(TOTAL, true)} strong />
            <span style={{ display: 'flex', alignItems: 'center', gap: 18, paddingTop: 6 }}>
              <span data-goto="reserve" style={{ display: 'inline-flex' }}>
                <KButton k={k} size="md" icon={<ArrowRight size={15} />} style={{ letterSpacing: '0.08em' }}>Reserve this suite</KButton>
              </span>
              <span style={body(k, 11, { color: c.muted, lineHeight: 1.45 })}>Free cancellation until 3 December.<br />Nothing is charged today.</span>
            </span>
          </div>
        </div>
      </div>
    </Screen>
  );
}

/* ======================================================================== */
/* 3 · DINING — Sala 1924                                                   */
/* ======================================================================== */

const COURSES: [string, string, string][] = [
  ['I', 'Oyster from the Sado', 'green apple, sea fennel, cold buttermilk'],
  ['II', 'Carabineiro', 'saffron, smoked butter, the head pressed for its juice'],
  ['III', 'Bread from our oven', 'Alentejo olive oil, cured lardo'],
  ['IV', 'Line-caught turbot', 'clams, coriander, bulhão pato'],
  ['V', 'Bísaro pork', 'quince, black garlic, chestnut'],
  ['VI', 'Serra da Estrela', 'aged six weeks, chestnut honey'],
  ['VII', 'Pastel, burnt orange', 'twenty-year tawny, poured at the table'],
];

const SITTINGS = ['19:00', '19:30', '20:30', '21:00', '21:30'];
const FULL = ['19:30'];
const CHOSEN = '21:00';

function DiningScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <Screen k={k} active="Dining">
      <div style={{ flex: 1, display: 'flex', gap: 72, padding: '32px 64px 30px', minHeight: 0 }}>
        {/* the menu */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <span style={caps(k, 10.5, { color: c.accent })}>Sala 1924 · ground floor, facing the river</span>
          <span style={{ display: 'flex', alignItems: 'baseline', gap: 22 }}>
            <span style={display(k, 48, { color: c.ink, lineHeight: 1 })}>Menu do Rio</span>
            <span style={ital(k, 19, { color: c.muted })}>seven courses, Chef Teresa Vaz</span>
          </span>
          <span style={{ maxWidth: 560, ...body(k, 12.5, { color: c.muted, lineHeight: 1.6 }) }}>
            Fish from the morning boats at Sesimbra, vegetables from our farm in Sintra, and nothing that has
            travelled further than the wine.
          </span>
          <Rule k={k} />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {COURSES.map(([n, dish, notes]) => (
              <span key={n} style={{ display: 'flex', alignItems: 'baseline', gap: 22, padding: '15px 0', borderBottom: `1px solid ${c.border}` }}>
                <span style={{ width: 34, flexShrink: 0, ...display(k, 15, { color: c.accent, lineHeight: 1.2 }) }}>{n}</span>
                <span style={{ width: 240, flexShrink: 0, ...display(k, 21, { color: c.ink, lineHeight: 1.2 }) }}>{dish}</span>
                <span style={body(k, 12, { color: c.muted, lineHeight: 1.4 })}>{notes}</span>
              </span>
            ))}
          </div>
          <span style={{ flex: 1 }} />
          <span style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
            <span style={ital(k, 18, { color: c.muted })}>“The menu is written at four, once the boats are in.”</span>
            <span style={caps(k, 9, { color: c.muted })}>Teresa Vaz</span>
          </span>
          <Rule k={k} />
          <span style={{ display: 'flex', alignItems: 'baseline', gap: 26 }}>
            <span style={body(k, 12, { color: c.ink, ...num })}>€165 a guest</span>
            <span style={body(k, 12, { color: c.muted, ...num })}>Wine pairing €95</span>
            <span style={body(k, 12, { color: c.muted })}>Tuesday to Saturday, evenings only</span>
          </span>
        </div>

        {/* the table */}
        <div style={{ width: 400, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 15, background: c.surface, border: `1px solid ${c.border}`, borderRadius: k.radius.sm, padding: '28px 30px' }}>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={caps(k, 9.5, { color: c.muted })}>Reserve a table</span>
            <span style={display(k, 26, { color: c.ink, lineHeight: 1.1, ...num })}>Saturday 12 December</span>
            <span style={body(k, 11.5, { color: c.muted })}>The third evening of your stay in the {STAY.suite}.</span>
          </span>
          <Rule k={k} />
          {/* party size */}
          <span style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={caps(k, 9.5, { color: c.muted })}>Party</span>
            <span style={{ flex: 1 }} />
            {[1, 2, 3, 4, 5, 6].map((p) => (
              <span key={p} style={{ width: 32, height: 32, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: 16, border: `1px solid ${p === 2 ? c.accent : c.border}`, ...display(k, 16, { color: p === 2 ? c.ink : c.muted, lineHeight: 1, ...num }) }}>
                {p}
              </span>
            ))}
          </span>
          {/* sitting times */}
          <span style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span style={caps(k, 9.5, { color: c.muted })}>Sittings</span>
            <span style={{ display: 'flex', gap: 8 }}>
              {SITTINGS.map((t) => {
                const on = t === CHOSEN;
                const full = FULL.includes(t);
                return (
                  <span key={t} style={{ flex: 1, height: 38, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: k.radius.button, background: on ? c.primary : 'transparent', border: `1px solid ${on ? c.primary : c.border}`, ...body(k, 12.5, { color: on ? c.onPrimary : full ? mix(c.muted, 55, 'transparent') : c.ink, fontWeight: on ? 600 : 400, textDecoration: full ? 'line-through' : 'none', ...num }) }}>
                    {t}
                  </span>
                );
              })}
            </span>
            <span style={body(k, 11, { color: c.muted })}>19:30 is taken. The 21:00 sitting has the window table.</span>
          </span>
          {/* where you sit */}
          <span style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span style={caps(k, 9.5, { color: c.muted })}>The table</span>
            <span style={{ display: 'flex', flexDirection: 'column', borderTop: `1px solid ${c.border}` }}>
              {[['By the window', 'the river, the bridge lit after nine', true], ['The banquette', 'velvet, under the 1924 mirrors', false], ['Chef’s counter', 'six seats, facing the pass', false]].map(([t, d, on]) => (
                <span key={t as string} style={{ display: 'flex', alignItems: 'baseline', gap: 12, padding: '9px 0', borderBottom: `1px solid ${c.border}` }}>
                  <span style={{ width: 8, height: 8, flexShrink: 0, borderRadius: 4, border: `1px solid ${on ? c.accent : c.border}`, background: on ? c.accent : 'transparent', display: 'inline-block' }} />
                  <span style={display(k, 16.5, { color: on ? c.ink : c.muted, lineHeight: 1.2, flexShrink: 0 })}>{t}</span>
                  <span style={body(k, 11, { color: c.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>{d}</span>
                </span>
              ))}
            </span>
          </span>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={caps(k, 9.5, { color: c.muted })}>A note for the kitchen</span>
            <span style={{ padding: '10px 0', borderBottom: `1px solid ${c.border}`, ...ital(k, 16, { color: c.ink }) }}>No shellfish for Julien, please.</span>
          </span>
          <span style={{ flex: 1 }} />
          <span data-goto="reserve" style={{ display: 'flex' }}>
            <KButton k={k} size="md" style={{ flex: 1, letterSpacing: '0.08em' }}>Hold the table for two · 21:00</KButton>
          </span>
          <span style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <span style={body(k, 11, { color: c.muted })}>Settled at the table, or to Suite 402.</span>
            <TLink k={k} goto="suite" muted>The suite</TLink>
          </span>
        </div>
      </div>
    </Screen>
  );
}

/* ======================================================================== */
/* 4 · RESERVE — confirm the stay                                           */
/* ======================================================================== */

function Field({ k, label, value, w }: { k: Kit; label: string; value: string; w?: number }) {
  const c = k.colors;
  return (
    <span style={{ flex: w ? undefined : 1, width: w, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <span style={caps(k, 9, { color: c.muted })}>{label}</span>
      <span style={{ paddingBottom: 9, borderBottom: `1px solid ${c.border}`, ...body(k, 14, { color: c.ink, lineHeight: 1.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }) }}>{value}</span>
    </span>
  );
}

function Pref({ k, title, detail, on, price }: { k: Kit; title: string; detail: string; on: boolean; price: string }) {
  const c = k.colors;
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '14px 0', borderBottom: `1px solid ${c.border}` }}>
      <span style={{ width: 18, height: 18, flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: k.radius.sm, border: `1px solid ${on ? c.accent : c.border}`, background: on ? c.accent : 'transparent' }}>
        {on && <Check size={12} color={c.onPrimary} strokeWidth={2.5} />}
      </span>
      <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
        <span style={display(k, 18, { color: c.ink, lineHeight: 1.2 })}>{title}</span>
        <span style={body(k, 11.5, { color: c.muted })}>{detail}</span>
      </span>
      <span style={caps(k, 9.5, { color: on ? c.accent : c.muted })}>{price}</span>
    </span>
  );
}

function ReserveScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <Screen k={k} note={`For ${STAY.guest}`}>
      <div style={{ flex: 1, display: 'flex', gap: 64, padding: '30px 64px 30px', minHeight: 0 }}>
        {/* guest + preferences */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <span style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
            <span style={caps(k, 10.5, { color: c.accent })}>Reservation</span>
            <span style={caps(k, 9.5, { color: c.muted })}>I · The suite ✓</span>
            <span style={caps(k, 9.5, { color: c.ink })}>II · Your details</span>
            <span style={caps(k, 9.5, { color: c.muted })}>III · Confirmed</span>
          </span>
          <span style={display(k, 44, { color: c.ink, lineHeight: 1 })}>We look forward to receiving you.</span>

          <span style={caps(k, 9.5, { color: c.muted })}>The guest</span>
          <span style={{ display: 'flex', gap: 28 }}>
            <Field k={k} label="Name" value={STAY.guest} />
            <Field k={k} label="Travelling with" value={STAY.guest2} />
          </span>
          <span style={{ display: 'flex', gap: 28 }}>
            <Field k={k} label="Email" value="ines.moreau@atelier-moreau.fr" />
            <Field k={k} label="Telephone" value="+33 6 14 27 80 52" w={210} />
          </span>

          <span style={{ display: 'flex', alignItems: 'baseline', gap: 12, paddingTop: 8 }}>
            <span style={caps(k, 9.5, { color: c.muted })}>Arrival</span>
            <span style={body(k, 11, { color: c.muted })}>Tell us once; the concierge will see to the rest.</span>
          </span>
          <span style={{ display: 'flex', flexDirection: 'column', borderTop: `1px solid ${c.border}` }}>
            <Pref k={k} title="Airport transfer" detail="TP 433 from Paris-Orly, landing 13:40. A driver at arrivals with your name." on price="With the suite" />
            <Pref k={k} title="Early check-in" detail="The suite ready from 11:00 rather than 15:00, if the night before allows." on price="Complimentary" />
            <Pref k={k} title="Table at Sala 1924" detail="Saturday 12 December, 21:00, for two. Settled at the table." on price="Held" />
          </span>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 6 }}>
            <span style={caps(k, 9, { color: c.muted })}>A word for the concierge</span>
            <span style={{ paddingBottom: 9, borderBottom: `1px solid ${c.border}`, ...ital(k, 17, { color: c.ink }) }}>
              Ten years married on the Saturday. A quiet acknowledgement, nothing more.
            </span>
          </span>
          <span style={{ flex: 1 }} />
          <span style={{ display: 'flex', gap: 28 }}>
            <TLink k={k} goto="dining" muted>Change the table</TLink>
            <TLink k={k} goto="rooms" muted>Change dates or room</TLink>
          </span>
        </div>

        {/* the summary */}
        <div style={{ width: 420, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 14, background: c.surface, border: `1px solid ${c.border}`, borderRadius: k.radius.sm, padding: '24px 28px' }}>
          <span data-goto="suite" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <RoomArt k={k} kind="river" h={150} />
            <span style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
              <span style={display(k, 26, { color: c.ink, lineHeight: 1 })}>{STAY.suite}</span>
              <span style={{ flex: 1 }} />
              <span style={caps(k, 9, { color: c.muted })}>{STAY.suiteNo} · 52 m² · balcony</span>
            </span>
          </span>
          <Rule k={k} />
          <span style={{ display: 'flex', gap: 16 }}>
            <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={caps(k, 9, { color: c.muted })}>Arrive</span>
              <span style={body(k, 13, { color: c.ink })}>{STAY.arrive} 2026</span>
            </span>
            <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={caps(k, 9, { color: c.muted })}>Depart</span>
              <span style={body(k, 13, { color: c.ink })}>{STAY.depart} 2026</span>
            </span>
            <span style={{ width: 70, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={caps(k, 9, { color: c.muted })}>Guests</span>
              <span style={body(k, 13, { color: c.ink })}>2 adults</span>
            </span>
          </span>
          <Rule k={k} />
          <RateLine k={k} label={`${STAY.nights} nights × ${eur(STAY.rate)}`} value={eur(SUBTOTAL, true)} />
          <RateLine k={k} label="Airport transfer · early check-in" value="Included" />
          <RateLine k={k} label={`IVA at ${STAY.vat * 100}% on ${eur(SUBTOTAL)}`} value={eur(TAX, true)} />
          <Rule k={k} gold />
          <RateLine k={k} label="Total, in euros" value={eur(TOTAL, true)} strong />
          <span style={body(k, 11, { color: c.muted, lineHeight: 1.5 })}>
            Due on departure. Today we only hold your card, Visa ending 4417.
          </span>
          <span style={{ flex: 1 }} />
          <span style={{ ...body(k, 11, { color: c.muted, lineHeight: 1.5 }), borderLeft: `1px solid ${c.accent}`, paddingLeft: 12 }}>
            Cancel free of charge until {STAY.freeCancelUntil}; after that, the first night ({eur(STAY.rate)}) is charged.
          </span>
          <span data-goto="landing" style={{ display: 'flex' }}>
            <KButton k={k} size="lg" style={{ flex: 1, letterSpacing: '0.1em' }}>Confirm the stay</KButton>
          </span>
        </div>
      </div>
    </Screen>
  );
}

/* ---------- registration ---------- */

export const MAISON_SCREENS: KitScreenDef[] = [
  { id: 'rooms', name: 'Rooms', C: RoomsScreen },
  { id: 'suite', name: 'Suite', C: SuiteScreen },
  { id: 'dining', name: 'Dining', C: DiningScreen },
  { id: 'reserve', name: 'Reserve', C: ReserveScreen },
];
