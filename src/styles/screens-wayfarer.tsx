/**
 * Wayfarer (Coastal Glass) kit screens: Maya Lindqvist books one week at Casa das Falésias in Lagos,
 * on the Algarve, for 2 adults, Sat 12 – Sat 19 Jun 2027 — from the coastline results, through the
 * stay page and checkout, to the trip itinerary. Every surface is 1280×800, drawn only from the kit's
 * tokens (glass = translucent kit surface + backdrop blur), flexbox + gap/padding, inline styles.
 */
import { useId, type CSSProperties, type ReactNode } from 'react';
import {
  Bath, BedDouble, BookOpen, CalendarDays, Car, Check, ChevronDown, ChevronLeft, CloudSun, Compass, CreditCard, Heart, Home, KeyRound,
  Lock, MapPin, MessageCircle, Minus, Phone, Plus, Receipt, Sailboat, Search, Share2, ShieldCheck, SlidersHorizontal, Star, Sun, Sunset,
  Tv, Users, Utensils, WashingMachine, Wifi, Wind,
} from 'lucide-react';
import type { Kit } from './kits';
import { KButton, KBadge, KCard } from './KitHero';
import { SCREEN_W, SCREEN_H, type KitScreenDef } from './KitScreens';

/* ---------- type + colour helpers ---------- */

const display = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'${k.fonts.display.family}', system-ui, sans-serif`,
  fontWeight: k.fonts.display.weight,
  letterSpacing: `${k.fonts.display.tracking}em`,
  fontSize: size,
  lineHeight: 1.05,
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
  fontFamily: `'${k.fonts.body.family}', system-ui, sans-serif`,
  fontSize: size,
  fontVariantNumeric: 'tabular-nums',
  lineHeight: 1.2,
  ...extra,
});
/** color-mix shorthand: `a` at `p`% over `b` (default transparent). */
const mix = (a: string, p: number, b = 'transparent') => `color-mix(in srgb, ${a} ${p}%, ${b})`;
/** Hairline on white/glass, derived from the kit ink. */
const line = (k: Kit, p = 12) => mix(k.colors.ink, p);
/** Frosted glass panel on top of the ocean wash. */
const glass = (k: Kit, extra: CSSProperties = {}): CSSProperties => ({
  background: k.colors.surface,
  border: `1px solid ${k.colors.border}`,
  backdropFilter: 'blur(22px) saturate(160%)',
  WebkitBackdropFilter: 'blur(22px) saturate(160%)',
  boxShadow: k.shadow,
  ...extra,
});
const eyebrow = (k: Kit, extra: CSSProperties = {}): CSSProperties => body(k, 10.5, { color: k.colors.muted, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', lineHeight: 1.2, ...extra });

/* ---------- the booking: one stay, one week, maths in one place ---------- */

const eur = (n: number, cents = false) => '€' + n.toLocaleString('en-GB', { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });

const STAY = 'Casa das Falésias';
const TOWN = 'Lagos';
const RATE = 245;
const NIGHTS = 7;
const GUESTS = 2;
const NIGHTLY = RATE * NIGHTS; // 1,715.00
const CLEANING = 85; // 85.00
const SERVICE = Math.round(NIGHTLY * 0.12 * 100) / 100; // 12% of nightly subtotal = 205.80
const TOURIST_TAX = 2 * GUESTS * NIGHTS; // Lagos municipal tax €2 / guest / night = 28.00
const TOTAL = NIGHTLY + CLEANING + SERVICE + TOURIST_TAX; // 2,033.80
const DATES = 'Sat 12 – Sat 19 Jun';
const DATES_SHORT = 'Jun 12 – 19';
const FREE_CANCEL = 'Sat 29 May';
const CODE = 'WF-7K3Q9P';
const TRAVELLER = 'Maya Lindqvist';

const PRICE_LINES: [string, number][] = [
  [`${eur(RATE)} × ${NIGHTS} nights`, NIGHTLY],
  ['Cleaning fee', CLEANING],
  ['Wayfarer service fee', SERVICE],
  [`Tourist tax · €2 × ${GUESTS} guests × ${NIGHTS} nights`, TOURIST_TAX],
];

/* ---------- photo stand-ins: Algarve scenes from shapes + gradients ---------- */

interface SceneCfg { sky: 'noon' | 'gold' | 'morning' | 'sunset' | 'haze' | 'dusk'; sun: [number, number, number]; cliff?: 'left' | 'right'; house?: boolean; beach?: boolean; stack?: boolean; terrace?: boolean }

const SCENES: SceneCfg[] = [
  { sky: 'gold', sun: [236, 54, 22], cliff: 'left', stack: true },
  { sky: 'noon', sun: [120, 38, 16], house: true },
  { sky: 'morning', sun: [196, 40, 14], cliff: 'right', beach: true },
  { sky: 'sunset', sun: [150, 96, 30], beach: true },
  { sky: 'haze', sun: [80, 46, 15], house: true, beach: true },
  { sky: 'dusk', sun: [210, 92, 18], cliff: 'right', stack: true },
  { sky: 'noon', sun: [196, 46, 14], terrace: true },
];

function Scene({ k, v, style }: { k: Kit; v: number; style?: CSSProperties }) {
  const c = k.colors;
  const id = useId().replace(/:/g, '');
  const s = SCENES[v % SCENES.length];
  const sky: Record<SceneCfg['sky'], [string, string]> = {
    noon: [mix(c.glow, 70, c.bg), mix(c.glow, 30, c.raised)],
    gold: [mix(c.primary, 55, c.glow), mix(c.primary, 30, c.raised)],
    morning: [mix(c.bg, 70, c.glow), mix(c.glow, 45, c.raised)],
    sunset: [mix(c.danger, 55, c.primary), mix(c.primary, 55, c.raised)],
    haze: [mix(c.glow, 45, c.raised), c.raised],
    dusk: [mix(c.ink, 70, c.bg), mix(c.danger, 40, c.primary)],
  };
  const [top, bottom] = sky[s.sky];
  const sea = s.sky === 'dusk' ? mix(c.bg, 55, c.ink) : c.bg;
  const cliff = mix(c.primary, 62, c.danger);
  const cliffShade = mix(cliff, 72, c.ink);
  const sand = mix(c.primary, 30, c.raised);
  return (
    <svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" style={{ display: 'block', width: '100%', height: '100%', ...style }}>
      <defs>
        <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
        <linearGradient id={`sea${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(c.glow, 70, sea)} />
          <stop offset="1" stopColor={sea} />
        </linearGradient>
      </defs>
      <rect width="300" height="200" fill={`url(#sky${id})`} />
      <circle cx={s.sun[0]} cy={s.sun[1]} r={s.sun[2]} fill={s.sky === 'noon' || s.sky === 'haze' ? c.raised : mix(c.primary, 70, c.raised)} opacity="0.9" />
      <rect y={s.house ? 100 : 116} width="300" height="100" fill={`url(#sea${id})`} />
      <path d={`M0 ${s.house ? 112 : 132} C40 ${s.house ? 108 : 128} 70 ${s.house ? 114 : 136} 120 ${s.house ? 110 : 130} S220 ${s.house ? 114 : 134} 300 ${s.house ? 110 : 128}`} stroke={c.raised} strokeOpacity="0.45" strokeWidth="1.4" fill="none" />
      <path d="M0 154 C50 148 90 158 150 152 S250 146 300 152" stroke={c.raised} strokeOpacity="0.3" strokeWidth="1.2" fill="none" />
      {s.cliff === 'left' && (
        <>
          <path d="M0 66 C34 60 66 70 94 80 C108 86 116 100 120 118 L126 200 L0 200 Z" fill={cliff} />
          <path d="M0 96 C30 92 60 100 84 112 C98 120 104 140 106 200 L0 200 Z" fill={cliffShade} opacity="0.55" />
          <path d="M0 66 C34 60 66 70 94 80 L92 86 C64 76 34 68 0 72 Z" fill={mix(c.success, 55, c.primary)} opacity="0.85" />
        </>
      )}
      {s.cliff === 'right' && (
        <>
          <path d="M300 60 C264 56 236 68 212 82 C198 92 192 106 190 122 L184 200 L300 200 Z" fill={cliff} />
          <path d="M300 92 C272 92 246 104 228 120 C214 134 212 160 212 200 L300 200 Z" fill={cliffShade} opacity="0.55" />
          <path d="M300 60 C264 56 236 68 212 82 L216 88 C238 74 266 64 300 66 Z" fill={mix(c.success, 55, c.primary)} opacity="0.85" />
        </>
      )}
      {s.stack && (
        <path d={s.cliff === 'left' ? 'M150 124 C150 100 157 90 167 92 C176 94 179 106 178 124 Z' : 'M120 124 C120 104 126 96 134 97 C142 98 145 110 144 124 Z'} fill={cliff} />
      )}
      {s.beach && <path d="M0 172 C70 156 170 166 300 152 L300 200 L0 200 Z" fill={sand} />}
      {s.terrace && (
        <>
          <path d="M0 146 L300 136 L300 200 L0 200 Z" fill={mix(c.primary, 16, c.raised)} />
          <path d="M0 146 L300 136" stroke={mix(c.primary, 40, c.raised)} strokeWidth="2" />
          <path d="M0 116 L300 108" stroke={c.raised} strokeWidth="2.4" />
          {[20, 60, 100, 140, 180, 220, 260].map((x) => (
            <path key={x} d={`M${x} ${116 - x * 0.027} L${x} ${146 - x * 0.033}`} stroke={c.raised} strokeWidth="1.6" opacity="0.9" />
          ))}
          <rect x="82" y="164" width="62" height="9" rx="4" fill={c.raised} />
          <rect x="82" y="156" width="16" height="9" rx="3" fill={c.raised} transform="rotate(-24 88 161)" />
          <rect x="160" y="160" width="62" height="9" rx="4" fill={c.raised} />
          <rect x="160" y="152" width="16" height="9" rx="3" fill={c.raised} transform="rotate(-24 166 157)" />
          <path d="M152 184 L152 100" stroke={c.ink} strokeWidth="2" />
          <path d="M118 106 C128 82 176 82 186 106 Z" fill={c.primary} />
          <path d="M134 106 C140 90 164 90 170 106" stroke={mix(c.danger, 45, c.primary)} strokeWidth="1.2" fill="none" />
        </>
      )}
      {s.house && (
        <>
          <path d="M0 140 L300 126 L300 200 L0 200 Z" fill={mix(c.primary, 18, c.raised)} />
          <rect x="34" y="150" width="120" height="26" rx="4" fill={c.glow} />
          <rect x="34" y="150" width="120" height="6" rx="3" fill={c.raised} opacity="0.55" />
          <rect x="176" y="76" width="96" height="62" fill={c.raised} />
          <rect x="176" y="70" width="96" height="8" fill={mix(c.ink, 8, c.raised)} />
          <rect x="190" y="92" width="16" height="22" rx="2" fill={c.bg} />
          <rect x="216" y="92" width="16" height="22" rx="2" fill={c.bg} />
          <rect x="242" y="96" width="20" height="42" rx="2" fill={mix(c.bg, 70, c.ink)} />
          <rect x="160" y="128" width="30" height="5" rx="2" fill={c.primary} />
        </>
      )}
    </svg>
  );
}

/** Wide banner art: golden-hour Lagos coast with sea stacks, drawn for a 1232×150 strip. */
function Panorama({ k }: { k: Kit }) {
  const c = k.colors;
  const id = useId().replace(/:/g, '');
  const cliff = mix(c.primary, 62, c.danger);
  return (
    <svg viewBox="0 0 1232 150" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <defs>
        <linearGradient id={`p${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(c.primary, 55, c.glow)} />
          <stop offset="1" stopColor={mix(c.primary, 45, c.raised)} />
        </linearGradient>
      </defs>
      <rect width="1232" height="150" fill={`url(#p${id})`} />
      <circle cx="930" cy="70" r="34" fill={mix(c.primary, 70, c.raised)} opacity="0.95" />
      <rect y="96" width="1232" height="54" fill={c.bg} />
      <rect y="96" width="1232" height="8" fill={mix(c.glow, 60, c.bg)} />
      <path d="M0 118 C160 112 320 122 520 116 S900 112 1232 118" stroke={c.raised} strokeOpacity="0.35" strokeWidth="1.5" fill="none" />
      <path d="M780 100 C780 74 790 62 803 64 C816 66 820 80 818 100 Z" fill={cliff} />
      <path d="M842 100 C842 84 848 78 856 79 C864 80 866 90 865 100 Z" fill={cliff} />
      <path d="M1232 30 C1180 28 1130 44 1100 62 C1080 74 1072 88 1070 104 L1066 150 L1232 150 Z" fill={cliff} />
      <path d="M1232 30 C1180 28 1130 44 1100 62 L1104 68 C1134 50 1182 36 1232 36 Z" fill={mix(c.success, 55, c.primary)} />
      <path d="M1232 70 C1190 72 1150 88 1130 110 L1126 150 L1232 150 Z" fill={mix(cliff, 72, c.ink)} opacity="0.5" />
    </svg>
  );
}

function Avatar({ k, initials, size = 40, tone }: { k: Kit; initials: string; size?: number; tone?: string }) {
  const c = k.colors;
  return (
    <span style={{ width: size, height: size, borderRadius: size / 2, background: tone ?? `linear-gradient(140deg, ${c.primary}, ${mix(c.danger, 60, c.primary)})`, display: 'grid', placeItems: 'center', flexShrink: 0, boxShadow: `0 0 0 2px ${c.raised}` }}>
      <span style={display(k, size * 0.38, { color: c.onPrimary, lineHeight: 1, letterSpacing: '0' })}>{initials}</span>
    </span>
  );
}

/* ---------- shared chrome: ocean wash + frosted nav ---------- */

const NAV_GOTO: Record<string, string> = { Stays: 'results' };

function WayNav({ k, active }: { k: Kit; active?: string }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', padding: '14px 24px 0', flexShrink: 0, position: 'relative' }}>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 22, height: 58, padding: '0 10px 0 24px', borderRadius: k.radius.button, ...glass(k) }}>
        <span data-goto="landing" style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
          <span style={{ width: 28, height: 28, borderRadius: 14, background: `linear-gradient(160deg, ${c.primary} 0%, ${c.primary} 48%, ${c.bg} 52%, ${c.glow} 100%)`, boxShadow: `inset 0 0 0 1.5px ${mix(c.raised, 70)}` }} />
          <span style={display(k, 23, { color: c.ink, lineHeight: 1 })}>{k.hero.brand}</span>
        </span>
        <span style={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          {k.hero.nav.map((n) => (
            <span key={n} data-goto={NAV_GOTO[n]} style={{ display: 'inline-flex', alignItems: 'center', height: 34, padding: '0 14px', borderRadius: 999, background: n === active ? c.ink : 'transparent' }}>
              <span style={body(k, 13.5, { color: n === active ? c.raised : c.ink, fontWeight: n === active ? 700 : 600, lineHeight: 1 })}>{n}</span>
            </span>
          ))}
        </span>
        <span style={{ flex: 1 }} />
        <span data-goto="results" style={{ display: 'inline-flex', alignItems: 'center', gap: 0, height: 40, padding: '0 4px 0 6px', borderRadius: 999, background: c.raised, boxShadow: `0 1px 0 ${line(k, 6)}, 0 6px 16px -10px ${mix(c.ink, 40)}` }}>
          {[['Algarve', MapPin], [DATES_SHORT, CalendarDays], [`${GUESTS} guests`, Users]].map(([t, I], i) => {
            const Icon = I as typeof MapPin;
            return (
              <span key={t as string} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '0 12px', borderLeft: i ? `1px solid ${line(k)}` : undefined }}>
                <Icon size={13} color={c.muted} />
                <span style={body(k, 12.5, { color: c.ink, fontWeight: 700, lineHeight: 1, whiteSpace: 'nowrap' })}>{t as string}</span>
              </span>
            );
          })}
          <span style={{ width: 32, height: 32, borderRadius: 16, background: c.primary, display: 'grid', placeItems: 'center', color: c.onPrimary }}>
            <Search size={15} strokeWidth={2.5} />
          </span>
        </span>
        <span data-goto="trip" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 40, padding: '0 14px', borderRadius: 999, background: active === 'Trips' ? c.ink : mix(c.raised, 55) }}>
          <Sailboat size={15} color={active === 'Trips' ? c.raised : c.ink} />
          <span style={body(k, 13, { color: active === 'Trips' ? c.raised : c.ink, fontWeight: 700, lineHeight: 1 })}>Trips</span>
        </span>
        <Avatar k={k} initials="ML" size={38} tone={`linear-gradient(140deg, ${c.bg}, ${c.glow})`} />
      </div>
    </div>
  );
}

/** Screen root: ocean wash backdrop + shared nav + content column. */
function WayScreen({ k, active, children, pad = '14px 24px 20px', gap = 14 }: { k: Kit; active?: string; children: ReactNode; pad?: string; gap?: number }) {
  const c = k.colors;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', display: 'flex', flexDirection: 'column', background: `linear-gradient(172deg, ${mix(c.glow, 55, c.raised)} 0%, ${mix(c.bg, 20, c.raised)} 48%, ${mix(c.glow, 30, c.raised)} 100%)` }}>
      <div style={{ position: 'absolute', right: -160, top: -220, width: 720, height: 520, borderRadius: '50%', background: c.glow, filter: 'blur(90px)', opacity: 0.55 }} />
      <div style={{ position: 'absolute', left: -200, bottom: -260, width: 760, height: 520, borderRadius: '50%', background: c.primary, filter: 'blur(110px)', opacity: 0.28 }} />
      <div style={{ position: 'absolute', left: 380, top: 260, width: 620, height: 420, borderRadius: '50%', background: c.bg, filter: 'blur(120px)', opacity: 0.22 }} />
      <WayNav k={k} active={active} />
      <div style={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap, padding: pad }}>{children}</div>
    </div>
  );
}

function Pill({ k, icon, children, on, chevron, goto }: { k: Kit; icon?: ReactNode; children: ReactNode; on?: boolean; chevron?: boolean; goto?: string }) {
  const c = k.colors;
  return (
    <span data-goto={goto} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 38, padding: '0 14px', borderRadius: 999, background: on ? c.ink : c.raised, border: `1px solid ${on ? c.ink : line(k, 10)}`, color: on ? c.raised : c.ink, flexShrink: 0, boxSizing: 'border-box' }}>
      {icon}
      <span style={body(k, 12.5, { color: on ? c.raised : c.ink, fontWeight: 700, lineHeight: 1, whiteSpace: 'nowrap' })}>{children}</span>
      {chevron && <ChevronDown size={13} color={on ? c.raised : c.muted} />}
    </span>
  );
}

function PriceRow({ k, label, value, strong }: { k: Kit; label: string; value: string; strong?: boolean }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
      <span style={body(k, strong ? 15 : 13, { color: strong ? c.ink : c.muted, fontWeight: strong ? 800 : 550, textDecoration: strong ? 'none' : `underline ${line(k, 22)}`, textUnderlineOffset: 3 })}>{label}</span>
      <span style={{ flex: 1 }} />
      <span style={num(k, strong ? 18 : 13.5, { color: c.ink, fontWeight: strong ? 800 : 650 })}>{value}</span>
    </div>
  );
}

function PriceBreakdown({ k }: { k: Kit }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
      {PRICE_LINES.map(([l, v]) => (
        <PriceRow key={l} k={k} label={l} value={eur(v, true)} />
      ))}
      <div style={{ height: 1, background: line(k) }} />
      <PriceRow k={k} label="Total (EUR)" value={eur(TOTAL, true)} strong />
    </div>
  );
}

function FreeCancel({ k, compact }: { k: Kit; compact?: boolean }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: compact ? '9px 12px' : '11px 13px', borderRadius: k.radius.sm, background: mix(c.success, 11, c.raised), border: `1px solid ${mix(c.success, 25)}` }}>
      <ShieldCheck size={16} color={c.success} style={{ flexShrink: 0 }} />
      <span style={body(k, 12, { color: c.ink, lineHeight: 1.4 })}>
        <b>Free cancellation until {FREE_CANCEL}.</b> Cancel before 16:00 Lagos time for a full refund of {eur(TOTAL, true)}.
      </span>
    </div>
  );
}

/* ======================================================================== */
/* 1 · RESULTS — the Algarve, 12–19 Jun, 2 guests                            */
/* ======================================================================== */

interface StayRow { name: string; town: string; kind: string; rate: number; rating: string; reviews: number; tag?: string; scene: number; pin: [number, number]; mine?: boolean }

const STAYS: StayRow[] = [
  { name: STAY, town: TOWN, kind: 'Cliff-top house · 3 bedrooms', rate: RATE, rating: '4.92', reviews: 138, tag: 'Guest favourite', scene: 0, pin: [24, 53], mine: true },
  { name: 'Quinta do Farol', town: 'Sagres', kind: 'Farmhouse · 2 bedrooms', rate: 189, rating: '4.87', reviews: 92, scene: 2, pin: [8, 61] },
  { name: 'Villa Azul Praia', town: 'Carvoeiro', kind: 'Villa with pool · 4 bedrooms', rate: 320, rating: '4.95', reviews: 61, tag: 'Pool', scene: 1, pin: [43, 57] },
  { name: 'Loft da Marina', town: 'Portimão', kind: 'Loft · 1 bedroom', rate: 158, rating: '4.78', reviews: 204, scene: 3, pin: [35, 51] },
  { name: 'Casa da Ria', town: 'Tavira', kind: 'Townhouse · 2 bedrooms', rate: 176, rating: '4.89', reviews: 117, scene: 4, pin: [80, 59] },
  { name: 'Monte da Luz', town: 'Aljezur', kind: 'Surf cabin · 2 bedrooms', rate: 212, rating: '4.91', reviews: 48, tag: 'New', scene: 5, pin: [13, 22] },
];

function StayCard({ k, s }: { k: Kit; s: StayRow }) {
  const c = k.colors;
  return (
    <div data-goto="stay" style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8, padding: 8, borderRadius: k.radius.md, background: c.raised, boxShadow: s.mine ? `0 0 0 2px ${c.primary}, ${k.shadow}` : k.shadow }}>
      <div style={{ position: 'relative', flex: 1, minHeight: 0, borderRadius: k.radius.sm, overflow: 'hidden' }}>
        <Scene k={k} v={s.scene} style={{ position: 'absolute', inset: 0 }} />
        {s.tag && (
          <span style={{ position: 'absolute', top: 8, left: 8, display: 'inline-flex', alignItems: 'center', height: 24, padding: '0 10px', borderRadius: 999, ...glass(k, { boxShadow: 'none' }) }}>
            <span style={body(k, 11, { color: c.ink, fontWeight: 800, lineHeight: 1 })}>{s.tag}</span>
          </span>
        )}
        <span style={{ position: 'absolute', top: 7, right: 7, width: 28, height: 28, borderRadius: 14, display: 'grid', placeItems: 'center', ...glass(k, { boxShadow: 'none' }) }}>
          <Heart size={14} color={s.mine ? c.danger : c.ink} fill={s.mine ? c.danger : 'none'} />
        </span>
        <span style={{ position: 'absolute', bottom: 8, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 4 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} style={{ width: 5, height: 5, borderRadius: 3, background: c.raised, opacity: i === 0 ? 1 : 0.55 }} />
          ))}
        </span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '0 4px 2px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={body(k, 13.5, { color: c.ink, fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', lineHeight: 1.3 })}>{s.name}</span>
          <span style={{ flex: 1 }} />
          <Star size={11} fill={c.ink} color={c.ink} strokeWidth={1} />
          <span style={num(k, 12, { color: c.ink, fontWeight: 700 })}>{s.rating}</span>
        </div>
        <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>
          {s.town} · {s.kind}
        </span>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 5, paddingTop: 3 }}>
          <span style={num(k, 14.5, { color: c.ink, fontWeight: 800 })}>{eur(s.rate)}</span>
          <span style={body(k, 11.5, { color: c.ink, lineHeight: 1.2 })}>night</span>
          <span style={{ flex: 1 }} />
          <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.2, textDecoration: `underline ${line(k, 22)}`, textUnderlineOffset: 2 })}>{eur(s.rate * NIGHTS)} for {NIGHTS} nights</span>
        </div>
      </div>
    </div>
  );
}

function CoastMap({ k }: { k: Kit }) {
  const c = k.colors;
  const land = mix(c.success, 14, c.raised);
  const coast = 'M9 0 L8.4 14 C7.6 26 9.2 40 6.4 52 L4.2 60.5 C7 62.5 9.8 59.8 13 60.6 C16.6 61.4 19.4 57.6 23.4 58.2 C27.6 58.8 30.4 55.4 34.4 56.8 C38.4 58.2 41.2 60.4 45.6 60.2 C50.8 60 54 61.6 58.6 63.2 C62.4 64.6 64.6 67.6 68 67 C71.6 66.4 74 63.6 78.6 62.8 C84.6 61.8 92 60.8 100 59.6 L100 0 Z';
  return (
    <div style={{ width: 430, flexShrink: 0, position: 'relative', borderRadius: k.radius.lg, overflow: 'hidden', boxShadow: k.shadow, border: `1px solid ${c.border}`, background: mix(c.glow, 60, c.bg) }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <path d="M0 64 C20 70 40 66 60 72 S90 74 100 70" stroke={c.raised} strokeOpacity="0.22" strokeWidth="0.25" fill="none" />
        <path d="M0 74 C24 80 44 76 64 82 S92 84 100 80" stroke={c.raised} strokeOpacity="0.16" strokeWidth="0.25" fill="none" />
        <path d={coast} fill={land} />
        <path d={coast} fill="none" stroke={c.raised} strokeWidth="0.5" />
        <ellipse cx="32" cy="24" rx="16" ry="10" fill={mix(c.success, 22, c.raised)} />
        <ellipse cx="62" cy="30" rx="20" ry="9" fill={mix(c.success, 20, c.raised)} />
        <path d="M6 46 C20 44 30 47 44 44 S70 46 84 44 L100 43" stroke={c.primary} strokeWidth="0.55" fill="none" strokeDasharray="1.4 0.8" />
      </svg>
      {/* town labels */}
      {([['Monchique hills', 31, 26], ['Faro', 67, 62], ['A22', 90, 40], ['Albufeira', 55, 57.5], ['Loulé', 64, 37], ['Silves', 40, 38]] as [string, number, number][]).map(([t, x, y]) => (
        <span key={t} style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, transform: 'translate(-50%,-50%)', ...body(k, 10.5, { color: c.muted, fontWeight: 700, lineHeight: 1, whiteSpace: 'nowrap' }) }}>{t}</span>
      ))}
      <span style={{ position: 'absolute', left: '50%', top: '79%', transform: 'translate(-50%,-50%)', ...body(k, 11, { color: c.raised, opacity: 0.75, fontWeight: 700, letterSpacing: '0.32em', lineHeight: 1, whiteSpace: 'nowrap' }) }}>ATLANTIC OCEAN</span>
      {/* price pins */}
      {STAYS.map((s) => (
        <span key={s.name} data-goto={s.mine ? 'stay' : undefined} style={{ position: 'absolute', left: `${s.pin[0]}%`, top: `${s.pin[1]}%`, transform: 'translate(-50%,-100%)', display: 'inline-flex', alignItems: 'center', gap: 4, height: s.mine ? 30 : 26, padding: s.mine ? '0 11px' : '0 9px', borderRadius: 999, background: s.mine ? c.ink : c.raised, boxShadow: `0 6px 14px -6px ${mix(c.ink, 60)}`, zIndex: s.mine ? 2 : 1 }}>
          {s.mine && <Heart size={11} color={c.primary} fill={c.primary} />}
          <span style={num(k, s.mine ? 13 : 12, { color: s.mine ? c.raised : c.ink, fontWeight: 800, lineHeight: 1 })}>{eur(s.rate)}</span>
        </span>
      ))}
      {/* controls */}
      <span style={{ position: 'absolute', top: 14, left: 14, display: 'inline-flex', alignItems: 'center', gap: 8, height: 34, padding: '0 13px', borderRadius: 999, ...glass(k) }}>
        <span style={{ width: 16, height: 16, borderRadius: 5, background: c.ink, display: 'grid', placeItems: 'center', color: c.raised }}>
          <Check size={11} strokeWidth={3.5} />
        </span>
        <span style={body(k, 12, { color: c.ink, fontWeight: 700, lineHeight: 1 })}>Search as I move the map</span>
      </span>
      <span style={{ position: 'absolute', top: 14, right: 14, display: 'flex', flexDirection: 'column', borderRadius: 14, overflow: 'hidden', ...glass(k) }}>
        <span style={{ width: 34, height: 32, display: 'grid', placeItems: 'center', color: c.ink, borderBottom: `1px solid ${line(k)}` }}>
          <Plus size={15} />
        </span>
        <span style={{ width: 34, height: 32, display: 'grid', placeItems: 'center', color: c.ink }}>
          <Minus size={15} />
        </span>
      </span>
      {/* selected preview */}
      <div data-goto="stay" style={{ position: 'absolute', left: 14, right: 14, bottom: 14, display: 'flex', gap: 12, alignItems: 'center', padding: 8, borderRadius: k.radius.md, ...glass(k, { background: mix(c.raised, 82) }) }}>
        <span style={{ width: 92, height: 70, borderRadius: k.radius.sm, overflow: 'hidden', flexShrink: 0, display: 'flex' }}>
          <Scene k={k} v={0} />
        </span>
        <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={body(k, 13.5, { color: c.ink, fontWeight: 800, lineHeight: 1.25 })}>{STAY}</span>
            <span style={{ flex: 1 }} />
            <Star size={11} fill={c.ink} color={c.ink} strokeWidth={1} />
            <span style={num(k, 12, { color: c.ink, fontWeight: 700 })}>4.92</span>
          </span>
          <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.3 })}>Above Praia do Camilo · 6 min walk to the sea</span>
          <span style={{ display: 'flex', alignItems: 'baseline', gap: 5, paddingTop: 2 }}>
            <span style={num(k, 14, { color: c.ink, fontWeight: 800 })}>{eur(RATE)}</span>
            <span style={body(k, 11.5, { color: c.ink, lineHeight: 1.2 })}>night</span>
            <span style={{ flex: 1 }} />
            <span style={body(k, 11.5, { color: c.ink, fontWeight: 800, lineHeight: 1.2 })}>View stay →</span>
          </span>
        </span>
      </div>
    </div>
  );
}

function ResultsScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <WayScreen k={k} active="Stays" gap={12}>
      {/* filter bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 8, borderRadius: k.radius.button, ...glass(k) }}>
        <Pill k={k} icon={<CalendarDays size={14} />} chevron>{DATES}</Pill>
        <Pill k={k} icon={<Users size={14} />} chevron>{GUESTS} adults</Pill>
        <Pill k={k} chevron>€100 – €350 / night</Pill>
        <Pill k={k} icon={<Home size={14} />} on chevron>Entire home</Pill>
        <Pill k={k} icon={<Sun size={14} />}>Sea view</Pill>
        <Pill k={k} icon={<ShieldCheck size={14} color={c.success} />}>Free cancellation</Pill>
        <span style={{ flex: 1 }} />
        <Pill k={k} icon={<SlidersHorizontal size={14} />}>Filters · 4</Pill>
      </div>
      <div style={{ flex: 1, display: 'flex', gap: 16, minHeight: 0 }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, padding: '2px 4px 0' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <span style={eyebrow(k)}>Algarve, Portugal · {DATES_SHORT} · {NIGHTS} nights</span>
              <span style={display(k, 27, { color: c.ink })}>312 stays along the coast</span>
            </div>
            <span style={{ flex: 1 }} />
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 34, padding: '0 13px', borderRadius: 999, ...glass(k, { boxShadow: 'none' }) }}>
              <span style={body(k, 12, { color: c.muted, lineHeight: 1 })}>Sort</span>
              <span style={body(k, 12, { color: c.ink, fontWeight: 750, lineHeight: 1 })}>Recommended</span>
              <ChevronDown size={13} color={c.muted} />
            </span>
          </div>
          {[0, 1].map((r) => (
            <div key={r} style={{ flex: 1, display: 'flex', gap: 12, minHeight: 0 }}>
              {STAYS.slice(r * 3, r * 3 + 3).map((s) => (
                <StayCard key={s.name} k={k} s={s} />
              ))}
            </div>
          ))}
        </div>
        <CoastMap k={k} />
      </div>
    </WayScreen>
  );
}

/* ======================================================================== */
/* 2 · STAY — Casa das Falésias                                              */
/* ======================================================================== */

const AMENITIES: [typeof Wifi, string][] = [
  [Sun, 'Sea-view terrace'],
  [Wifi, 'Fast wifi · 300 Mbps'],
  [Utensils, 'Full kitchen'],
  [Wind, 'Air conditioning'],
  [Car, 'Free parking on site'],
  [WashingMachine, 'Washer'],
  [Tv, 'TV with streaming'],
  [Bath, 'Outdoor shower'],
  [Sailboat, 'Kayaks to borrow'],
  [Compass, 'Steps down to the cove'],
];

function DateBox({ k, label, value, right, top }: { k: Kit; label: string; value: string; right?: boolean; top?: boolean }) {
  const c = k.colors;
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3, padding: '9px 13px', borderLeft: right ? `1px solid ${line(k, 22)}` : undefined, borderTop: top ? `1px solid ${line(k, 22)}` : undefined, minWidth: 0 }}>
      <span style={eyebrow(k, { color: c.ink, fontSize: 9.5 })}>{label}</span>
      <span style={body(k, 13.5, { color: c.ink, fontWeight: 600, lineHeight: 1.2 })}>{value}</span>
    </div>
  );
}

function StayScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <WayScreen k={k} active="Stays" gap={12} pad="12px 24px 20px">
      {/* breadcrumb + title */}
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, padding: '0 4px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span data-goto="results" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <ChevronLeft size={14} color={c.ink} />
            <span style={body(k, 12.5, { color: c.ink, fontWeight: 700, lineHeight: 1 })}>312 stays in the Algarve</span>
            <span style={body(k, 12.5, { color: c.muted, lineHeight: 1 })}>&nbsp;· Lagos · Praia do Camilo</span>
          </span>
          <span style={display(k, 32, { color: c.ink })}>{STAY}, a cliff-top house above the sea</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Star size={13} fill={c.ink} color={c.ink} strokeWidth={1} />
            <span style={num(k, 13, { color: c.ink, fontWeight: 800 })}>4.92</span>
            <span style={body(k, 13, { color: c.ink, fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 3 })}>138 reviews</span>
            <span style={body(k, 13, { color: c.muted })}>·</span>
            <KBadge k={k} tone="neutral">Guest favourite</KBadge>
            <span style={body(k, 13, { color: c.muted })}>·</span>
            <MapPin size={13} color={c.muted} />
            <span style={body(k, 13, { color: c.muted })}>Lagos, Algarve, Portugal</span>
          </span>
        </div>
        <span style={{ flex: 1 }} />
        <span style={{ display: 'flex', gap: 8, paddingBottom: 2 }}>
          <Pill k={k} icon={<Share2 size={14} />}>Share</Pill>
          <Pill k={k} icon={<Heart size={14} color={c.danger} fill={c.danger} />}>Saved</Pill>
        </span>
      </div>
      <div style={{ flex: 1, display: 'flex', gap: 18, minHeight: 0 }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
          {/* gallery mosaic */}
          <div style={{ height: 330, display: 'flex', gap: 8, borderRadius: k.radius.lg, overflow: 'hidden', flexShrink: 0, position: 'relative', boxShadow: k.shadow }}>
            <div style={{ flex: 1.5, display: 'flex' }}>
              <Scene k={k} v={0} />
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ flex: 1, display: 'flex', gap: 8 }}>
                <div style={{ flex: 1, display: 'flex' }}><Scene k={k} v={6} /></div>
                <div style={{ flex: 1, display: 'flex' }}><Scene k={k} v={1} /></div>
              </div>
              <div style={{ flex: 1, display: 'flex', gap: 8 }}>
                <div style={{ flex: 1, display: 'flex' }}><Scene k={k} v={3} /></div>
                <div style={{ flex: 1, display: 'flex' }}><Scene k={k} v={5} /></div>
              </div>
            </div>
            <span style={{ position: 'absolute', right: 12, bottom: 12, display: 'inline-flex', alignItems: 'center', gap: 7, height: 34, padding: '0 14px', borderRadius: 999, ...glass(k, { background: mix(c.raised, 85) }) }}>
              <span style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 3px)', gap: 2 }}>
                {Array.from({ length: 9 }, (_, i) => <span key={i} style={{ width: 3, height: 3, borderRadius: 1, background: c.ink }} />)}
              </span>
              <span style={body(k, 12, { color: c.ink, fontWeight: 750, lineHeight: 1 })}>Show all 34 photos</span>
            </span>
          </div>
          <div style={{ flex: 1, display: 'flex', gap: 14, minHeight: 0 }}>
            {/* host + highlights */}
            <KCard k={k} pad={18} style={{ flex: 1.1, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <Avatar k={k} initials="RM" size={44} />
                <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                  <span style={body(k, 14.5, { color: c.ink, fontWeight: 800, lineHeight: 1.25 })}>Hosted by Rita Mendes</span>
                  <span style={body(k, 12, { color: c.muted, lineHeight: 1.3 })}>Host Plus · 6 years hosting · replies within an hour</span>
                </span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {([[BedDouble, '3 bedrooms'], [Users, 'Sleeps 6'], [Bath, '2 baths']] as [typeof Bath, string][]).map(([I, t]) => (
                  <span key={t} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 7, padding: '8px 10px', borderRadius: k.radius.sm, background: mix(c.raised, 70) }}>
                    <I size={15} color={c.ink} />
                    <span style={body(k, 12, { color: c.ink, fontWeight: 700, lineHeight: 1.2, whiteSpace: 'nowrap' })}>{t}</span>
                  </span>
                ))}
              </div>
              <span style={body(k, 12.5, { color: c.ink, lineHeight: 1.55 })}>
                A whitewashed house on the cliffs above Praia do Camilo. Mornings on the terrace, the steps down to the cove, and the Ponta da Piedade lighthouse a ten-minute walk away.
              </span>
              <span style={{ flex: 1 }} />
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, borderTop: `1px solid ${line(k)}`, paddingTop: 10 }}>
                <KeyRound size={14} color={c.ink} />
                <span style={body(k, 12, { color: c.ink, fontWeight: 650 })}>Self check-in from 16:00</span>
                <span style={body(k, 12, { color: c.muted })}>· checkout 11:00</span>
              </span>
            </KCard>
            {/* amenities */}
            <KCard k={k} pad={18} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 11, minWidth: 0 }}>
              <span style={display(k, 17, { color: c.ink })}>What this place offers</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', rowGap: 11, columnGap: 10 }}>
                {AMENITIES.map(([I, t]) => (
                  <span key={t} style={{ width: 'calc(50% - 5px)', display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                    <I size={16} color={c.ink} style={{ flexShrink: 0 }} />
                    <span style={body(k, 12.5, { color: c.ink, fontWeight: 550, lineHeight: 1.25 })}>{t}</span>
                  </span>
                ))}
              </div>
              <span style={{ flex: 1 }} />
              <span style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', height: 34, padding: '0 14px', borderRadius: 999, border: `1.5px solid ${c.ink}` }}>
                <span style={body(k, 12.5, { color: c.ink, fontWeight: 750, lineHeight: 1 })}>Show all 31 amenities</span>
              </span>
            </KCard>
          </div>
        </div>
        {/* booking card */}
        <div style={{ width: 372, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 12, padding: 22, borderRadius: k.radius.lg, background: c.raised, boxShadow: k.shadow, border: `1px solid ${c.border}` }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={num(k, 25, { color: c.ink, fontWeight: 800 })}>{eur(RATE)}</span>
            <span style={body(k, 14, { color: c.ink })}>night</span>
            <span style={{ flex: 1 }} />
            <Star size={12} fill={c.ink} color={c.ink} strokeWidth={1} />
            <span style={num(k, 12.5, { color: c.ink, fontWeight: 700 })}>4.92</span>
            <span style={body(k, 12.5, { color: c.muted })}>· 138 reviews</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', borderRadius: k.radius.sm, border: `1px solid ${line(k, 30)}`, overflow: 'hidden' }}>
            <div style={{ display: 'flex' }}>
              <DateBox k={k} label="Check-in" value="Sat 12 Jun" />
              <DateBox k={k} label="Checkout" value="Sat 19 Jun" right />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', borderTop: `1px solid ${line(k, 22)}` }}>
              <DateBox k={k} label="Guests" value={`${GUESTS} adults`} />
              <ChevronDown size={16} color={c.ink} style={{ flexShrink: 0 }} />
              <span style={{ width: 13 }} />
            </div>
          </div>
          <span data-goto="checkout" style={{ display: 'flex' }}>
            <KButton k={k} size="lg" style={{ width: '100%', fontWeight: 800 }}>Reserve</KButton>
          </span>
          <span style={{ textAlign: 'center', ...body(k, 12, { color: c.muted }) }}>You won't be charged yet</span>
          <PriceBreakdown k={k} />
          <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <Check size={13} color={c.success} strokeWidth={3} />
            <span style={body(k, 11.5, { color: c.muted })}>Every fee and tax shown — the total is what Maya pays</span>
          </span>
          <span style={{ flex: 1 }} />
          <FreeCancel k={k} compact />
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 2px' }}>
            <Sunset size={15} color={c.primary} style={{ flexShrink: 0 }} />
            <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.4 })}>
              <b style={{ color: c.ink }}>Rare find.</b> Rita's place is usually booked for June weeks.
            </span>
          </span>
        </div>
      </div>
    </WayScreen>
  );
}

/* ======================================================================== */
/* 3 · CHECKOUT — confirm and pay                                            */
/* ======================================================================== */

function Field({ k, label, value, flex = 1 }: { k: Kit; label: string; value: string; flex?: number }) {
  const c = k.colors;
  return (
    <div style={{ flex, display: 'flex', flexDirection: 'column', gap: 2, padding: '7px 12px', borderRadius: k.radius.sm, border: `1px solid ${line(k, 22)}`, background: c.raised, minWidth: 0 }}>
      <span style={body(k, 10.5, { color: c.muted, fontWeight: 650, lineHeight: 1.2 })}>{label}</span>
      <span style={body(k, 13, { color: c.ink, fontWeight: 600, lineHeight: 1.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}>{value}</span>
    </div>
  );
}

function Radio({ k, on }: { k: Kit; on?: boolean }) {
  const c = k.colors;
  return (
    <span style={{ width: 18, height: 18, borderRadius: 9, border: `2px solid ${on ? c.ink : line(k, 35)}`, display: 'grid', placeItems: 'center', flexShrink: 0, boxSizing: 'border-box' }}>
      {on && <span style={{ width: 8, height: 8, borderRadius: 4, background: c.ink }} />}
    </span>
  );
}

function SectionHead({ k, title, action, goto }: { k: Kit; title: string; action?: string; goto?: string }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <span style={display(k, 16.5, { color: c.ink })}>{title}</span>
      <span style={{ flex: 1 }} />
      {action && <span data-goto={goto} style={body(k, 12.5, { color: c.ink, fontWeight: 750, textDecoration: 'underline', textUnderlineOffset: 3 })}>{action}</span>}
    </div>
  );
}

function CheckoutScreen({ k }: { k: Kit }) {
  const c = k.colors;
  const PAY: [ReactNode, string, string, boolean][] = [
    [<CreditCard key="c" size={16} />, 'Visa •••• 4417', 'Maya Lindqvist · expires 09/29', true],
    [<Lock key="a" size={16} />, 'Apple Pay', 'Pay with Face ID on this device', false],
    [<Phone key="m" size={16} />, 'MB WAY', 'Portuguese mobile payments', false],
  ];
  return (
    <WayScreen k={k} active="Stays" gap={12} pad="12px 24px 20px">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0 4px' }}>
        <span data-goto="stay" style={{ width: 36, height: 36, borderRadius: 18, display: 'grid', placeItems: 'center', color: c.ink, ...glass(k, { boxShadow: 'none' }) }}>
          <ChevronLeft size={18} />
        </span>
        <span style={display(k, 29, { color: c.ink })}>Confirm and pay</span>
        <span style={{ flex: 1 }} />
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 34, padding: '0 14px', borderRadius: 999, ...glass(k, { boxShadow: 'none' }) }}>
          <Lock size={13} color={c.ink} />
          <span style={body(k, 12, { color: c.ink, fontWeight: 650, lineHeight: 1 })}>Secure checkout · prices in EUR</span>
        </span>
      </div>
      <div style={{ flex: 1, display: 'flex', gap: 18, minHeight: 0 }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
          {/* your trip */}
          <KCard k={k} pad={16} style={{ display: 'flex', gap: 14, alignItems: 'stretch' }}>
            {([['Dates', `${DATES} 2027 · ${NIGHTS} nights`], ['Guests', `${GUESTS} adults · no pets`]] as [string, string][]).map(([l, v], i) => (
              <div key={l} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, paddingLeft: i ? 14 : 4, borderLeft: i ? `1px solid ${line(k)}` : undefined }}>
                <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span style={eyebrow(k)}>{l}</span>
                  <span style={body(k, 14, { color: c.ink, fontWeight: 700, lineHeight: 1.25 })}>{v}</span>
                </span>
                <span data-goto="stay" style={body(k, 12.5, { color: c.ink, fontWeight: 750, textDecoration: 'underline', textUnderlineOffset: 3 })}>Edit</span>
              </div>
            ))}
          </KCard>
          {/* guest details */}
          <KCard k={k} pad={16} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <SectionHead k={k} title="Guest details" action="Log in as someone else" />
            <div style={{ display: 'flex', gap: 8 }}>
              <Field k={k} label="First name" value="Maya" />
              <Field k={k} label="Last name" value="Lindqvist" />
              <Field k={k} label="Phone" value="+46 70 318 52 64" />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <Field k={k} label="Email · confirmation goes here" value="maya.lindqvist@fastmail.se" flex={1.4} />
              <Field k={k} label="Arriving" value="By car from Faro, ~17:30" />
            </div>
            <Field k={k} label="Message to Rita" value="Hi Rita! Tom and I are celebrating our anniversary — any tip for a quiet dinner in Lagos is very welcome." />
          </KCard>
          {/* payment */}
          <KCard k={k} pad={16} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, minHeight: 0 }}>
            <SectionHead k={k} title="Pay with" />
            {PAY.map(([icon, t, sub, on]) => (
              <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 13px', borderRadius: k.radius.sm, border: `1.5px solid ${on ? c.ink : line(k, 16)}`, background: on ? c.raised : mix(c.raised, 45), boxSizing: 'border-box' }}>
                <Radio k={k} on={on} />
                <span style={{ width: 34, height: 24, borderRadius: 6, display: 'grid', placeItems: 'center', background: on ? c.ink : mix(c.ink, 8), color: on ? c.raised : c.ink, flexShrink: 0 }}>{icon}</span>
                <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 0, minWidth: 0 }}>
                  <span style={body(k, 13, { color: c.ink, fontWeight: on ? 800 : 600, lineHeight: 1.25 })}>{t}</span>
                  <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.25 })}>{sub}</span>
                </span>
                {on && <KBadge k={k} tone="success">Default</KBadge>}
              </div>
            ))}
            <span style={{ flex: 1 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, borderTop: `1px solid ${line(k)}`, paddingTop: 10 }}>
              <span style={body(k, 13, { color: c.ink, fontWeight: 800 })}>Cancellation policy</span>
              <span style={body(k, 12, { color: c.muted, lineHeight: 1.5 })}>
                Free cancellation until {FREE_CANCEL}. After that, cancel before check-in on Sat 12 Jun for a 50% refund of the nightly rate and cleaning fee. Charged in EUR — your bank may add a fee for SEK cards.
              </span>
            </div>
          </KCard>
        </div>
        {/* summary */}
        <div style={{ width: 420, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 10, padding: '18px 22px 16px', borderRadius: k.radius.lg, background: c.raised, boxShadow: k.shadow, border: `1px solid ${c.border}` }}>
          <div data-goto="stay" style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <span style={{ width: 92, height: 68, borderRadius: k.radius.sm, overflow: 'hidden', display: 'flex', flexShrink: 0 }}>
              <Scene k={k} v={0} />
            </span>
            <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
              <span style={eyebrow(k)}>Entire home · {TOWN}</span>
              <span style={display(k, 19, { color: c.ink })}>{STAY}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <Star size={12} fill={c.ink} color={c.ink} strokeWidth={1} />
                <span style={num(k, 12.5, { color: c.ink, fontWeight: 700 })}>4.92</span>
                <span style={body(k, 12, { color: c.muted })}>(138) · Host Plus</span>
              </span>
            </span>
          </div>
          <div style={{ height: 1, background: line(k) }} />
          <div style={{ display: 'flex', gap: 10 }}>
            {([['Check-in', 'Sat 12 Jun', 'from 16:00'], ['Checkout', 'Sat 19 Jun', 'by 11:00'], ['Guests', `${GUESTS} adults`, `${NIGHTS} nights`]] as [string, string, string][]).map(([l, v, s]) => (
              <span key={l} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
                <span style={eyebrow(k, { fontSize: 9.5 })}>{l}</span>
                <span style={body(k, 13, { color: c.ink, fontWeight: 750, lineHeight: 1.25 })}>{v}</span>
                <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.25 })}>{s}</span>
              </span>
            ))}
          </div>
          <div style={{ height: 1, background: line(k) }} />
          <span style={display(k, 16.5, { color: c.ink })}>Price details</span>
          <PriceBreakdown k={k} />
          <FreeCancel k={k} compact />
          <span style={{ flex: 1 }} />
          <div style={{ display: 'flex', flexDirection: 'column', borderRadius: k.radius.sm, border: `1px solid ${line(k, 22)}`, overflow: 'hidden', flexShrink: 0 }}>
            {([['Pay in full today', `${eur(TOTAL, true)} now · nothing later`, true], ['Pay half now, half later', `${eur(TOTAL / 2, true)} today · ${eur(TOTAL / 2, true)} on ${FREE_CANCEL}`, false]] as [string, string, boolean][]).map(([t, sub, on], i) => (
              <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '9px 13px', borderTop: i ? `1px solid ${line(k, 14)}` : undefined, background: on ? mix(c.glow, 10, c.raised) : c.raised }}>
                <span style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                  <span style={body(k, 12.5, { color: c.ink, fontWeight: on ? 800 : 600, lineHeight: 1.3 })}>{t}</span>
                  <span style={num(k, 11.5, { color: c.muted, lineHeight: 1.3 })}>{sub}</span>
                </span>
                <Radio k={k} on={on} />
              </div>
            ))}
          </div>
          <span data-goto="trip" style={{ display: 'flex' }}>
            <KButton k={k} size="lg" icon={<Lock size={15} />} style={{ width: '100%', fontWeight: 800 }}>
              Confirm & pay · {eur(TOTAL, true)}
            </KButton>
          </span>
          <span style={{ textAlign: 'center', ...body(k, 10.5, { color: c.muted, lineHeight: 1.45 }) }}>
            By confirming, Maya agrees to the house rules and cancellation policy.
          </span>
        </div>
      </div>
    </WayScreen>
  );
}

/* ======================================================================== */
/* 4 · TRIP — the itinerary after booking                                    */
/* ======================================================================== */

interface Stop { day: string; date: string; time: string; kind: string; title: string; sub: string; icon: typeof Sun; tone: 'primary' | 'glow' | 'success' | 'ink'; note?: string; goto?: string }

const STOPS: Stop[] = [
  { day: 'Sat', date: '12 Jun', time: '16:00', kind: 'Check-in', title: `${STAY}, Lagos`, sub: 'Self check-in with a lockbox — the code arrives 48 hours before. Parking at the gate.', icon: KeyRound, tone: 'primary', note: 'Booked', goto: 'stay' },
  { day: 'Sun', date: '13 Jun', time: '10:30', kind: 'Experience', title: 'Ponta da Piedade by kayak', sub: 'Grottoes and sea arches with Rui · 2 h 30 · meet at Praia da Batata', icon: Sailboat, tone: 'glow', note: '€45 per guest · pay on the day' },
  { day: 'Tue', date: '15 Jun', time: 'All day', kind: 'Guide', title: "Rita's Lagos: the old town in a day", sub: 'Mercado de Lagos for breakfast, the Ponta da Bandeira fort, grilled fish at O Camilo at sunset', icon: BookOpen, tone: 'success', note: 'Wayfarer Guide · 6 min read' },
  { day: 'Wed', date: '16 Jun', time: '18:30', kind: 'Guide', title: 'Sunset at Cabo de São Vicente', sub: 'Drive 40 min west via Sagres — bring a layer, the cape is windy after 20:00', icon: Sunset, tone: 'primary', note: 'Saved from Guides' },
  { day: 'Sat', date: '19 Jun', time: '11:00', kind: 'Checkout', title: 'Leave the keys in the lockbox', sub: 'Faro Airport is 1 h 05 by car on the A22 — leave by 12:30 for a 15:10 flight', icon: Car, tone: 'ink' },
];

const WEATHER: [string, string, number, typeof Sun][] = [
  ['Sat', '12', 26, Sun], ['Sun', '13', 27, Sun], ['Mon', '14', 25, CloudSun], ['Tue', '15', 26, Sun],
  ['Wed', '16', 28, Sun], ['Thu', '17', 27, Sun], ['Fri', '18', 24, CloudSun], ['Sat', '19', 26, Sun],
];

function TripScreen({ k }: { k: Kit }) {
  const c = k.colors;
  const toneBg = (t: Stop['tone']) => (t === 'ink' ? c.ink : c[t]);
  const toneFg = (t: Stop['tone']) => (t === 'ink' ? c.raised : t === 'success' ? c.raised : c.onPrimary);
  return (
    <WayScreen k={k} active="Trips" gap={14}>
      {/* hero banner */}
      <div style={{ height: 150, flexShrink: 0, position: 'relative', borderRadius: k.radius.lg, overflow: 'hidden', boxShadow: k.shadow, display: 'flex' }}>
        <Panorama k={k} />
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(90deg, ${mix(c.ink, 78)} 0%, ${mix(c.ink, 45)} 45%, ${mix(c.ink, 0)} 80%)` }} />
        <div style={{ position: 'relative', flex: 1, display: 'flex', alignItems: 'center', gap: 20, padding: '0 28px' }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ display: 'inline-flex', alignSelf: 'flex-start', alignItems: 'center', gap: 6, height: 26, padding: '0 11px', borderRadius: 999, background: c.success }}>
              <Check size={13} color={c.raised} strokeWidth={3} />
              <span style={body(k, 11.5, { color: c.raised, fontWeight: 800, lineHeight: 1, letterSpacing: '0.04em' })}>CONFIRMED · 222 DAYS TO GO</span>
            </span>
            <span style={display(k, 36, { color: c.raised })}>Your Algarve week, Maya</span>
            <span style={body(k, 14, { color: c.raised, opacity: 0.92, fontWeight: 600 })}>
              {STAY} · {TOWN} · {DATES} 2027 · {GUESTS} adults
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '14px 18px', borderRadius: k.radius.md, ...glass(k) }}>
            <span style={eyebrow(k, { color: c.ink })}>Confirmation code</span>
            <span style={num(k, 24, { color: c.ink, fontWeight: 800, letterSpacing: '0.06em' })}>{CODE}</span>
            <span style={body(k, 11.5, { color: c.ink, fontWeight: 600, lineHeight: 1.2 })}>Sent to maya.lindqvist@fastmail.se</span>
          </div>
        </div>
      </div>
      <div style={{ flex: 1, display: 'flex', gap: 16, minHeight: 0 }}>
        {/* itinerary + weather */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
          <KCard k={k} pad={18} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4, minHeight: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingBottom: 8 }}>
              <span style={display(k, 18, { color: c.ink })}>Itinerary</span>
              <span style={body(k, 12.5, { color: c.muted })}>· {NIGHTS} nights, day by day</span>
              <span style={{ flex: 1 }} />
              <span data-goto="results" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Compass size={14} color={c.ink} />
                <span style={body(k, 12.5, { color: c.ink, fontWeight: 750, textDecoration: 'underline', textUnderlineOffset: 3 })}>Find more near Lagos</span>
              </span>
            </div>
            {STOPS.map((s, i) => (
              <div key={s.title} data-goto={s.goto} style={{ flex: i < STOPS.length - 1 ? 1 : 'none', display: 'flex', gap: 14, minHeight: 0 }}>
                <div style={{ width: 52, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0, paddingTop: 4, flexShrink: 0 }}>
                  <span style={body(k, 11, { color: c.muted, fontWeight: 800, letterSpacing: '0.08em', lineHeight: 1.2 })}>{s.day.toUpperCase()}</span>
                  <span style={num(k, 14, { color: c.ink, fontWeight: 800 })}>{s.date}</span>
                </div>
                <div style={{ width: 34, display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                  <span style={{ width: 34, height: 34, borderRadius: 17, background: toneBg(s.tone), display: 'grid', placeItems: 'center', color: toneFg(s.tone), flexShrink: 0, boxShadow: `0 0 0 4px ${mix(c.raised, 70)}` }}>
                    <s.icon size={16} />
                  </span>
                  {i < STOPS.length - 1 && <span style={{ flex: 1, width: 2, borderRadius: 1, background: line(k, 16) }} />}
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, paddingTop: 1, paddingBottom: i < STOPS.length - 1 ? 6 : 0, minWidth: 0 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={eyebrow(k, { color: c.ink })}>{s.kind} · {s.time}</span>
                    <span style={{ flex: 1 }} />
                    {s.note && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', height: 22, padding: '0 9px', borderRadius: 999, background: s.note === 'Booked' ? mix(c.success, 14, c.raised) : mix(c.raised, 70), border: `1px solid ${s.note === 'Booked' ? mix(c.success, 30) : line(k, 10)}` }}>
                        <span style={body(k, 11, { color: s.note === 'Booked' ? c.success : c.ink, fontWeight: 750, lineHeight: 1 })}>{s.note}</span>
                      </span>
                    )}
                  </span>
                  <span style={body(k, 14, { color: c.ink, fontWeight: 800, lineHeight: 1.3 })}>{s.title}</span>
                  <span style={body(k, 12, { color: c.muted, lineHeight: 1.4 })}>{s.sub}</span>
                </div>
              </div>
            ))}
          </KCard>
          {/* weather strip */}
          <KCard k={k} pad={12} style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            <div style={{ width: 132, display: 'flex', flexDirection: 'column', gap: 2, padding: '0 6px', flexShrink: 0 }}>
              <span style={eyebrow(k)}>Lagos in June</span>
              <span style={body(k, 12.5, { color: c.ink, fontWeight: 800, lineHeight: 1.25 })}>Seasonal outlook</span>
              <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.25 })}>Sea 20° · 12 h of sun</span>
            </div>
            {WEATHER.map(([d, n, t, I], i) => (
              <span key={d + n} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, padding: '7px 0', borderRadius: k.radius.sm, background: i === 1 ? mix(c.primary, 22, c.raised) : mix(c.raised, 55) }}>
                <span style={body(k, 10.5, { color: c.muted, fontWeight: 750, lineHeight: 1 })}>{d} {n}</span>
                <I size={17} color={I === Sun ? c.primary : c.muted} fill={I === Sun ? c.primary : 'none'} />
                <span style={num(k, 13, { color: c.ink, fontWeight: 800, lineHeight: 1 })}>{t}°</span>
              </span>
            ))}
          </KCard>
        </div>
        {/* booking + host */}
        <div style={{ width: 380, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 11, padding: 20, borderRadius: k.radius.lg, background: c.raised, boxShadow: k.shadow, border: `1px solid ${c.border}`, minHeight: 0 }}>
            <div data-goto="stay" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <span style={{ width: 76, height: 58, borderRadius: k.radius.sm, overflow: 'hidden', display: 'flex', flexShrink: 0 }}>
                <Scene k={k} v={0} />
              </span>
              <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                <span style={display(k, 17, { color: c.ink })}>{STAY}</span>
                <span style={body(k, 12, { color: c.muted, lineHeight: 1.3 })}>Rua da Praia do Camilo 14, 8600-544 Lagos</span>
              </span>
            </div>
            <div style={{ height: 1, background: line(k) }} />
            {([['Check-in', 'Sat 12 Jun · from 16:00'], ['Checkout', 'Sat 19 Jun · by 11:00'], ['Guests', `${GUESTS} adults · ${NIGHTS} nights`], ['Total paid', `${eur(TOTAL, true)} · Visa •••• 4417`]] as [string, string][]).map(([l, v]) => (
              <div key={l} style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                <span style={body(k, 12.5, { color: c.muted })}>{l}</span>
                <span style={{ flex: 1 }} />
                <span style={num(k, 13, { color: c.ink, fontWeight: l === 'Total paid' ? 800 : 650 })}>{v}</span>
              </div>
            ))}
            <FreeCancel k={k} compact />
            <span style={{ flex: 1 }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ display: 'flex', flexDirection: 'row-reverse' }}>
                <Avatar k={k} initials="ML" size={28} tone={`linear-gradient(140deg, ${c.bg}, ${c.glow})`} />
                <span style={{ display: 'flex', transform: 'translateX(-6px)' }}>
                  <Avatar k={k} initials="TB" size={28} tone={`linear-gradient(140deg, ${c.success}, ${c.glow})`} />
                </span>
              </span>
              <span style={body(k, 12, { color: c.muted, lineHeight: 1.35 })}>
                Itinerary shared with <b style={{ color: c.ink }}>Tom Berg</b>
              </span>
              <span style={{ flex: 1 }} />
              <span data-goto="trip" style={body(k, 12, { color: c.ink, fontWeight: 750, textDecoration: 'underline', textUnderlineOffset: 3 })}>Manage</span>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <span data-goto="stay" style={{ flex: 1, display: 'flex' }}>
                <KButton k={k} size="sm" style={{ width: '100%', fontWeight: 800 }} icon={<Home size={14} />}>View listing</KButton>
              </span>
              <span data-goto="checkout" style={{ flex: 1, display: 'flex' }}>
                <KButton k={k} kind="secondary" size="sm" style={{ width: '100%', border: `1.5px solid ${c.ink}` }} icon={<Receipt size={14} />}>Receipt</KButton>
              </span>
            </div>
          </div>
          <KCard k={k} pad={16} style={{ display: 'flex', flexDirection: 'column', gap: 11, flexShrink: 0 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <Avatar k={k} initials="RM" size={42} />
              <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}>
                <span style={body(k, 14, { color: c.ink, fontWeight: 800, lineHeight: 1.25 })}>Rita Mendes · your host</span>
                <span style={body(k, 12, { color: c.muted, lineHeight: 1.3 })}>Speaks English, Portuguese · replies in ~1 h</span>
              </span>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <span data-goto="trip" style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 7, height: 36, borderRadius: 999, background: c.ink }}>
                <MessageCircle size={14} color={c.raised} />
                <span style={body(k, 12.5, { color: c.raised, fontWeight: 750, lineHeight: 1 })}>Message Rita</span>
              </span>
              <span style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 7, height: 36, borderRadius: 999, background: c.raised }}>
                <Phone size={14} color={c.ink} />
                <span style={num(k, 12.5, { color: c.ink, fontWeight: 700, lineHeight: 1 })}>+351 912 448 307</span>
              </span>
            </div>
          </KCard>
        </div>
      </div>
    </WayScreen>
  );
}

/* ---------- registration ---------- */

export const WAYFARER_SCREENS: KitScreenDef[] = [
  { id: 'results', name: 'Results', C: ResultsScreen },
  { id: 'stay', name: 'Stay', C: StayScreen },
  { id: 'checkout', name: 'Checkout', C: CheckoutScreen },
  { id: 'trip', name: 'Trip', C: TripScreen },
];
