/**
 * Halcyon (Soft Wellness kit) screens: one person, Nora Lindqvist, on Tuesday 3 November at
 * 21:41. She opens Today, checks in as "wired", plays tonight's 12-minute body scan, looks back
 * at her last seven nights and weighs the 7-day Premium trial. Every surface is 1280×800, drawn
 * only from the kit's tokens, flexbox + gap/padding (no margins), inline styles. All sleep
 * figures derive from one NIGHTS log, so durations, averages, streak and window counts agree.
 */
import type { CSSProperties, ReactNode } from 'react';
import {
  AlarmClock,
  ArrowLeft,
  ArrowRight,
  Bell,
  BookOpen,
  Check,
  CloudRain,
  Headphones,
  Info,
  Leaf,
  Lock,
  Moon,
  Pause,
  RotateCcw,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Sun,
  Timer,
  Users,
  Volume2,
  Wind,
} from 'lucide-react';
import type { Kit } from './kits';
import { KButton, KBadge, KCard } from './KitHero';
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
  lineHeight: 1.45,
  ...extra,
});
const num = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  ...body(k, size),
  fontVariantNumeric: 'tabular-nums',
  lineHeight: 1.2,
  ...extra,
});
const mix = (a: string, pct: number, b: string) => `color-mix(in srgb, ${a} ${pct}%, ${b})`;

/* ---------- time helpers (minutes after midnight; evening times may exceed 1440) ---------- */

const pad2 = (n: number) => String(n).padStart(2, '0');
const clock = (m: number) => {
  const t = ((Math.round(m) % 1440) + 1440) % 1440;
  return `${pad2(Math.floor(t / 60))}:${pad2(t % 60)}`;
};
const dur = (m: number) => `${Math.floor(Math.round(m) / 60)}h ${pad2(Math.round(m) % 60)}m`;
const mmss = (s: number) => `${Math.floor(s / 60)}:${pad2(s % 60)}`;
const hm = (h: number, m: number) => h * 60 + m;

/* ---------- the one storyline: Nora's last seven nights ---------- */

const PERSON = { first: 'Nora', full: 'Nora Lindqvist', init: 'NL' };
const NOW = hm(21, 41); // Tuesday 3 November
const WIN_START = hm(22, 45);
const WIN_END = hm(23, 15);
const WIND_DOWN = WIN_START - 30; // reminder at 22:15
const GOAL = 7 * 60 + 30; // 7h 30m asleep — her own goal, not a prescription

interface Night {
  dow: string;
  date: string;
  bed: number; // lights out
  lat: number; // minutes to fall asleep
  asleep: number; // minutes asleep
  awake: number; // minutes awake during the night
  session: boolean; // did a Halcyon session that evening
}

const NIGHTS: Night[] = [
  { dow: 'Tue', date: '27 Oct', bed: hm(23, 48), lat: 31, asleep: 372, awake: 18, session: false },
  { dow: 'Wed', date: '28 Oct', bed: hm(23, 12), lat: 22, asleep: 408, awake: 14, session: true },
  { dow: 'Thu', date: '29 Oct', bed: hm(23, 5), lat: 15, asleep: 425, awake: 12, session: true },
  { dow: 'Fri', date: '30 Oct', bed: hm(23, 52), lat: 26, asleep: 391, awake: 20, session: true },
  { dow: 'Sat', date: '31 Oct', bed: hm(23, 10), lat: 12, asleep: 472, awake: 16, session: true },
  { dow: 'Sun', date: '1 Nov', bed: hm(22, 58), lat: 11, asleep: 458, awake: 10, session: true },
  { dow: 'Mon', date: '2 Nov', bed: hm(23, 5), lat: 14, asleep: 444, awake: 9, session: true },
];
const wakeOf = (n: Night) => n.bed + n.lat + n.asleep + n.awake;
const inWin = (n: Night) => n.bed >= WIN_START && n.bed <= WIN_END;

const LAST = NIGHTS[NIGHTS.length - 1];
const AVG_ASLEEP = NIGHTS.reduce((s, n) => s + n.asleep, 0) / NIGHTS.length; // 424.3 → 7h 04m
const AVG_LAT = Math.round(NIGHTS.reduce((s, n) => s + n.lat, 0) / NIGHTS.length); // 19
const IN_WIN = NIGHTS.filter(inWin).length; // 5
const CONSIST = Math.round((IN_WIN / NIGHTS.length) * 100); // 71
const AVG_BED = NIGHTS.reduce((s, n) => s + n.bed, 0) / NIGHTS.length;
const BED_SPREAD = Math.round(Math.sqrt(NIGHTS.reduce((s, n) => s + (n.bed - AVG_BED) ** 2, 0) / NIGHTS.length)); // ±20
const AVG_WAKE = NIGHTS.reduce((s, n) => s + wakeOf(n), 0) / NIGHTS.length;
const EFF = (n: Night) => Math.round((n.asleep / (wakeOf(n) - n.bed)) * 100);
const STREAK = (() => {
  let s = 0;
  for (let i = NIGHTS.length - 1; i >= 0 && NIGHTS[i].session; i--) s++;
  return s;
})(); // 6 — tonight makes 7

/* tonight's session */
const SESSION = { title: 'Unwind', kind: 'Body scan with rain', len: 12 * 60, elapsed: 4 * 60 + 36, guide: 'Tomás Reyes', role: 'Sleep coach' };
const CHAPTERS: [string, number][] = [
  ['Arrive and settle', 0],
  ['Feet and legs', 90],
  ['Belly and chest', 240],
  ['Shoulders and jaw', 420],
  ['Let the rain take over', 570],
];
const SESSION_END = NOW + 1 + Math.ceil(SESSION.len / 60); // started 21:42 → ends ~21:54

/* plans — real maths */
const MONTHLY = 12.99;
const YEARLY = 69.99;
const FAMILY = 99.99;
const FAMILY_SEATS = 6;
const MONTHLY_YEAR = +(MONTHLY * 12).toFixed(2); // 155.88
const YEARLY_SAVE = Math.round((1 - YEARLY / MONTHLY_YEAR) * 100); // 55
const usd = (n: number) => `$${n.toFixed(2)}`;

/* ---------- shared chrome: Halcyon app sidebar ---------- */

const NAV: [string, string, ReactNode][] = [
  ['Today', 'today', <Sun size={17} key="t" />],
  ['Sessions', 'session', <Headphones size={17} key="s" />],
  ['Sleep', 'sleep', <Moon size={17} key="m" />],
  ['Plans', 'plans', <Sparkles size={17} key="p" />],
];

function Wordmark({ k, size = 26 }: { k: Kit; size?: number }) {
  const c = k.colors;
  return (
    <span data-goto="landing" style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <span style={{ width: size * 0.95, height: size * 0.95, borderRadius: 999, background: `linear-gradient(180deg, ${c.accent} 0 50%, ${c.primary} 50% 100%)`, flexShrink: 0, boxShadow: `inset 0 0 0 3px ${c.surface}`, border: `1px solid ${c.border}` }} />
      <span style={display(k, size, { color: c.ink, lineHeight: 1 })}>Halcyon</span>
    </span>
  );
}

function Sidebar({ k, active }: { k: Kit; active: string }) {
  const c = k.colors;
  return (
    <div style={{ width: 232, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 26, padding: '30px 18px 22px', background: c.surface, borderRight: `1px solid ${c.border}`, boxSizing: 'border-box' }}>
      <span style={{ display: 'flex', padding: '0 10px' }}>
        <Wordmark k={k} />
      </span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {NAV.map(([label, goto, icon]) => {
          const on = goto === active;
          return (
            <span key={label} data-goto={goto} style={{ display: 'flex', alignItems: 'center', gap: 12, height: 44, padding: '0 14px', borderRadius: 999, background: on ? c.glow : 'transparent', color: on ? c.primary : c.muted }}>
              {icon}
              <span style={body(k, 15, { color: on ? c.ink : c.muted, fontWeight: on ? 600 : 500, lineHeight: 1 })}>{label}</span>
            </span>
          );
        })}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '14px 14px', borderRadius: k.radius.md, background: c.bg, border: `1px solid ${c.border}` }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <AlarmClock size={15} color={c.accent} />
          <span style={body(k, 12, { color: c.muted, fontWeight: 600, letterSpacing: '0.06em' })}>TONIGHT</span>
        </span>
        <span style={body(k, 13.5, { color: c.ink, lineHeight: 1.35 })}>
          Wind down at <b style={{ fontWeight: 600 }}>{clock(WIND_DOWN)}</b>, lights out by <b style={{ fontWeight: 600 }}>{clock(WIN_END)}</b>
        </span>
      </div>
      <span style={{ flex: 1 }} />
      {active !== 'plans' && (
        <div data-goto="plans" style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 16, borderRadius: k.radius.md, background: mix(c.primary, 12, c.surface), border: `1px solid ${mix(c.primary, 22, c.border)}` }}>
          <span style={display(k, 17, { color: c.ink, lineHeight: 1.2 })}>Sleep stories, offline &amp; 90-day trends</span>
          <span style={body(k, 12.5, { color: c.muted, lineHeight: 1.35 })}>Premium is free for 7 days. No charge if you cancel before.</span>
          <KButton k={k} size="sm" style={{ width: '100%', boxSizing: 'border-box' }}>
            {k.hero.cta}
          </KButton>
        </div>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '0 6px' }}>
        <span style={{ width: 38, height: 38, borderRadius: 19, background: mix(c.accent, 30, c.surface), display: 'grid', placeItems: 'center', flexShrink: 0 }}>
          <span style={body(k, 13, { color: mix(c.accent, 60, c.ink), fontWeight: 600, lineHeight: 1 })}>{PERSON.init}</span>
        </span>
        <span style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <span style={body(k, 13.5, { color: c.ink, fontWeight: 600, lineHeight: 1.25 })}>{PERSON.full}</span>
          <span style={body(k, 12, { color: c.muted, lineHeight: 1.25 })}>Halcyon Free</span>
        </span>
        <Bell size={16} color={c.muted} />
      </div>
    </div>
  );
}

function Shell({ k, active, children }: { k: Kit; active: string; children: ReactNode }) {
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: k.colors.bg, display: 'flex' }}>
      <Sidebar k={k} active={active} />
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: k.spacing.gap, padding: '28px 34px 28px', boxSizing: 'border-box' }}>{children}</div>
    </div>
  );
}

function Label({ k, children, color }: { k: Kit; children: ReactNode; color?: string }) {
  return <span style={body(k, 12, { color: color ?? k.colors.muted, fontWeight: 600, letterSpacing: '0.08em', lineHeight: 1.2 })}>{children}</span>;
}

/** Dusk landscape from tokens — the landing's hills, an hour later. */
function Dusk({ k, moon = true, style }: { k: Kit; moon?: boolean; style?: CSSProperties }) {
  const c = k.colors;
  return (
    <svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', ...style }}>
      <defs>
        <linearGradient id="hal-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(c.primary, 62, c.ink)} />
          <stop offset="0.55" stopColor={mix(c.primary, 55, c.accent)} />
          <stop offset="1" stopColor={mix(c.accent, 55, c.glow)} />
        </linearGradient>
      </defs>
      <rect width="600" height="400" fill="url(#hal-sky)" />
      {moon && <circle cx="430" cy="120" r="46" fill={c.surface} opacity="0.92" />}
      {moon && <circle cx="430" cy="120" r="80" fill={c.surface} opacity="0.08" />}
      <path d="M0 270 C110 236 210 290 320 262 C420 236 520 258 600 246 L600 400 L0 400Z" fill={mix(c.primary, 60, c.glow)} />
      <path d="M0 320 C140 292 260 338 380 314 C460 298 540 312 600 306 L600 400 L0 400Z" fill={c.primary} />
      <path d="M0 368 C160 350 300 382 460 362 C520 355 570 360 600 358 L600 400 L0 400Z" fill={mix(c.primary, 70, c.ink)} />
    </svg>
  );
}

/* ======================================================================== */
/* 1 · TODAY                                                                */
/* ======================================================================== */

const MOODS = ['Calm', 'Tired', 'Wired', 'Restless', 'Low'];
const MOOD = 'Wired';

function Ring({ k, pct, size = 96 }: { k: Kit; pct: number; size?: number }) {
  const c = k.colors;
  const r = size / 2 - 7;
  const C = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: 'block', transform: 'rotate(-90deg)' }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={c.raised} strokeWidth="9" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={c.primary} strokeWidth="9" strokeLinecap="round" strokeDasharray={`${((pct / 100) * C).toFixed(1)} ${C.toFixed(1)}`} />
    </svg>
  );
}

function TodayScreen({ k }: { k: Kit }) {
  const c = k.colors;
  const lastInBed = wakeOf(LAST) - LAST.bed;
  return (
    <Shell k={k} active="today">
      {/* header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16 }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={body(k, 14, { color: c.muted })}>Tuesday 3 November · {clock(NOW)}</span>
          <span style={display(k, 38, { color: c.ink })}>Good evening, {PERSON.first}</span>
        </div>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9, height: 40, padding: '0 16px', borderRadius: 999, background: c.surface, border: `1px solid ${c.border}` }}>
          <Moon size={15} color={c.primary} />
          <span style={body(k, 13.5, { color: c.ink, lineHeight: 1 })}>
            Your bedtime window opens in <b style={{ fontWeight: 600 }}>{WIN_START - NOW} min</b>
          </span>
        </span>
      </div>

      {/* row 1: tonight + last night */}
      <div style={{ display: 'flex', gap: k.spacing.gap, height: 292, flexShrink: 0 }}>
        <KCard k={k} pad={0} style={{ flex: 1, display: 'flex', overflow: 'hidden', minWidth: 0 }}>
          <div data-goto="session" style={{ position: 'relative', width: 232, flexShrink: 0, overflow: 'hidden' }}>
            <Dusk k={k} />
            <span style={{ position: 'absolute', left: 20, top: 20, display: 'inline-flex', alignItems: 'center', gap: 7, height: 28, padding: '0 12px', borderRadius: 999, background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(8px)' }}>
              <CloudRain size={14} color={c.onPrimary} />
              <span style={body(k, 12.5, { color: c.onPrimary, fontWeight: 500, lineHeight: 1 })}>Rain on</span>
            </span>
            <span style={{ position: 'absolute', left: 20, bottom: 20, width: 56, height: 56, borderRadius: 28, background: c.surface, display: 'grid', placeItems: 'center', boxShadow: k.shadow }}>
              <svg width="20" height="20" viewBox="0 0 20 20">
                <path d="M6 3.5 L16 10 L6 16.5Z" fill={c.primary} />
              </svg>
            </span>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 11, padding: '24px 26px', minWidth: 0 }}>
            <Label k={k} color={c.primary}>TONIGHT · PICKED FOR YOU</Label>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={display(k, 36, { color: c.ink })}>{SESSION.title}</span>
              <span style={body(k, 16, { color: c.ink })}>12 min body scan with rain</span>
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 30, height: 30, borderRadius: 15, background: c.glow, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                <span style={body(k, 11.5, { color: c.primary, fontWeight: 600, lineHeight: 1 })}>TR</span>
              </span>
              <span style={body(k, 13.5, { color: c.muted })}>
                with <span style={{ color: c.ink, fontWeight: 500 }}>{SESSION.guide}</span> · {SESSION.role.toLowerCase()}
              </span>
            </span>
            <span style={body(k, 13.5, { color: c.muted, lineHeight: 1.5 })}>
              You checked in as <span style={{ color: c.ink, fontWeight: 500 }}>wired</span>. A slow scan from feet to jaw gives a busy mind one simple thing to follow.
            </span>
            <span style={{ flex: 1 }} />
            <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span data-goto="session" style={{ display: 'flex' }}>
                <KButton k={k} icon={<ArrowRight size={16} />}>Begin session</KButton>
              </span>
              <KButton k={k} kind="ghost">Later</KButton>
            </span>
          </div>
        </KCard>

        <KCard k={k} pad={24} style={{ width: 330, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <span style={{ display: 'flex', alignItems: 'center' }}>
            <Label k={k}>LAST NIGHT · MON 2 NOV</Label>
            <span style={{ flex: 1 }} />
            <span data-goto="sleep" style={body(k, 13, { color: c.primary, fontWeight: 600 })}>
              Details →
            </span>
          </span>
          <span style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <span style={display(k, 40, { color: c.ink, lineHeight: 1 })}>{dur(LAST.asleep)}</span>
            <span style={body(k, 14, { color: c.muted })}>asleep</span>
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ height: 10, borderRadius: 5, background: c.raised, display: 'flex', overflow: 'hidden' }}>
              <div style={{ width: `${(LAST.lat / lastInBed) * 100}%`, background: mix(c.accent, 55, c.raised) }} />
              <div style={{ flex: 1, background: c.primary }} />
            </div>
            <span style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={num(k, 12.5, { color: c.muted })}>{clock(LAST.bed)} lights out</span>
              <span style={num(k, 12.5, { color: c.muted })}>woke {clock(wakeOf(LAST))}</span>
            </span>
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 16, borderTop: `1px solid ${c.border}`, paddingTop: 14 }}>
            <span style={{ position: 'relative', width: 88, height: 88, flexShrink: 0 }}>
              <Ring k={k} pct={CONSIST} size={88} />
              <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
                <span style={num(k, 18, { color: c.ink, fontWeight: 600 })}>
                  {IN_WIN}/{NIGHTS.length}
                </span>
              </span>
            </span>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={body(k, 14.5, { color: c.ink, fontWeight: 600, lineHeight: 1.3 })}>Consistency</span>
              <span style={body(k, 13, { color: c.muted, lineHeight: 1.4 })}>
                Lights out in your window {IN_WIN} of the last {NIGHTS.length} nights. Fell asleep in {LAST.lat} min.
              </span>
            </span>
          </div>
        </KCard>
      </div>

      {/* row 2: streak + mood */}
      <div style={{ display: 'flex', gap: k.spacing.gap, flex: 1, minHeight: 0 }}>
        <KCard k={k} pad={22} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
          <span style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
            <span style={display(k, 21, { color: c.ink })}>{STREAK}-night streak</span>
            <span style={body(k, 13.5, { color: c.muted })}>Tonight’s session makes it {STREAK + 1}</span>
          </span>
          <div style={{ display: 'flex', gap: 10 }}>
            {[...NIGHTS.slice(1), null].map((n, i) => {
              const tonight = n === null;
              const done = !!n?.session;
              return (
                <span key={i} data-goto={tonight ? 'session' : undefined} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7 }}>
                  <span style={{ width: 42, height: 42, borderRadius: 21, display: 'grid', placeItems: 'center', background: done ? c.primary : 'transparent', border: done ? 'none' : `1.5px dashed ${c.primary}`, boxSizing: 'border-box' }}>
                    {done ? <Check size={18} color={c.onPrimary} /> : <Moon size={16} color={c.primary} />}
                  </span>
                  <span style={body(k, 12.5, { color: tonight ? c.primary : c.muted, fontWeight: tonight ? 600 : 400, lineHeight: 1 })}>{tonight ? 'Tonight' : n!.dow}</span>
                </span>
              );
            })}
          </div>
          <span style={{ flex: 1 }} />
          <span style={body(k, 13, { color: c.muted })}>Streaks count any session after 18:00. Miss one and it simply starts again, no penalty.</span>
        </KCard>

        <KCard k={k} pad={22} style={{ width: 420, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <span style={display(k, 21, { color: c.ink })}>How are you arriving tonight?</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {MOODS.map((m) => {
              const on = m === MOOD;
              return (
                <span key={m} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 34, padding: '0 14px', borderRadius: 999, background: on ? c.primary : c.bg, border: `1px solid ${on ? c.primary : c.border}` }}>
                  {on && <Check size={14} color={c.onPrimary} />}
                  <span style={body(k, 13.5, { color: on ? c.onPrimary : c.ink, fontWeight: on ? 600 : 400, lineHeight: 1 })}>{m}</span>
                </span>
              );
            })}
          </div>
          <span style={{ flex: 1 }} />
          <span style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '12px 14px', borderRadius: k.radius.sm, background: c.bg }}>
            <Leaf size={16} color={c.primary} style={{ flexShrink: 0, transform: 'translateY(2px)' }} />
            <span style={body(k, 13, { color: c.ink, lineHeight: 1.45 })}>Noted. Feeling wired after a long day is common. We’ve put a slower body scan first tonight.</span>
          </span>
        </KCard>
      </div>

      {/* row 3: more for tonight */}
      <div style={{ display: 'flex', gap: k.spacing.gap, height: 92, flexShrink: 0 }}>
        {(
          [
            ['4-7-8 breathing', 'Breath · 5 min · free', <Wind size={18} key="w" />, 'session', false],
            ['The Night Ferry', 'Sleep story · 24 min', <BookOpen size={18} key="b" />, 'plans', true],
            ['Rain on canvas', 'Soundscape · 60 min · free', <CloudRain size={18} key="r" />, 'session', false],
          ] as [string, string, ReactNode, string, boolean][]
        ).map(([t, s, icon, goto, premium]) => (
          <KCard key={t} k={k} pad={0} style={{ flex: 1, display: 'flex', minWidth: 0, overflow: 'hidden' }}>
            <span data-goto={goto} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 14, padding: '0 20px' }}>
              <span style={{ width: 48, height: 48, borderRadius: k.radius.sm, background: premium ? mix(c.accent, 22, c.surface) : c.glow, display: 'grid', placeItems: 'center', color: premium ? mix(c.accent, 70, c.ink) : c.primary, flexShrink: 0 }}>{icon}</span>
              <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                <span style={body(k, 15, { color: c.ink, fontWeight: 600, lineHeight: 1.25 })}>{t}</span>
                <span style={body(k, 13, { color: c.muted, lineHeight: 1.25 })}>{s}</span>
              </span>
              {premium ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, height: 26, padding: '0 10px', borderRadius: 999, background: mix(c.accent, 16, c.surface) }}>
                  <Lock size={12} color={mix(c.accent, 70, c.ink)} />
                  <span style={body(k, 12, { color: mix(c.accent, 70, c.ink), fontWeight: 600, lineHeight: 1 })}>Premium</span>
                </span>
              ) : (
                <span style={{ width: 32, height: 32, borderRadius: 16, border: `1px solid ${c.border}`, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                  <svg width="12" height="12" viewBox="0 0 12 12">
                    <path d="M3.5 2 L10 6 L3.5 10Z" fill={c.primary} />
                  </svg>
                </span>
              )}
            </span>
          </KCard>
        ))}
      </div>
    </Shell>
  );
}

/* ======================================================================== */
/* 2 · SESSION                                                              */
/* ======================================================================== */

function SessionScreen({ k }: { k: Kit }) {
  const c = k.colors;
  const pct = (SESSION.elapsed / SESSION.len) * 100; // 38%
  const curIdx = CHAPTERS.reduce((a, [, t], i) => (SESSION.elapsed >= t ? i : a), 0);
  return (
    <Shell k={k} active="session">
      {/* top bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <span data-goto="today" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 38, padding: '0 16px 0 12px', borderRadius: 999, background: c.surface, border: `1px solid ${c.border}` }}>
          <ArrowLeft size={16} color={c.ink} />
          <span style={body(k, 13.5, { color: c.ink, fontWeight: 500, lineHeight: 1 })}>Today</span>
        </span>
        <span style={body(k, 14, { color: c.muted })}>Sessions · Wind down · Tonight’s pick</span>
        <span style={{ flex: 1 }} />
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 38, padding: '0 16px', borderRadius: 999, background: c.surface, border: `1px solid ${c.border}` }}>
          <Timer size={15} color={c.primary} />
          <span style={body(k, 13.5, { color: c.ink, lineHeight: 1 })}>Rain keeps playing 30 min after</span>
        </span>
        <span data-goto="today" style={{ display: 'inline-flex', alignItems: 'center', height: 38, padding: '0 16px', borderRadius: 999, border: `1px solid ${c.border}` }}>
          <span style={body(k, 13.5, { color: c.muted, fontWeight: 500, lineHeight: 1 })}>End session</span>
        </span>
      </div>

      <div style={{ flex: 1, display: 'flex', gap: k.spacing.gap, minHeight: 0 }}>
        {/* player */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: k.spacing.gap, minWidth: 0 }}>
          <div style={{ position: 'relative', flex: 1, borderRadius: k.radius.lg, overflow: 'hidden', boxShadow: k.shadow, minHeight: 0 }}>
            <Dusk k={k} moon={false} />
            {/* breathing orb */}
            <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 96, display: 'grid', placeItems: 'center' }}>
              <div style={{ width: 300, height: 300, borderRadius: 150, background: 'rgba(255,255,255,0.07)', display: 'grid', placeItems: 'center' }}>
                <div style={{ width: 228, height: 228, borderRadius: 114, background: 'rgba(255,255,255,0.12)', display: 'grid', placeItems: 'center' }}>
                  <div style={{ width: 160, height: 160, borderRadius: 80, background: `radial-gradient(circle at 40% 35%, ${c.surface}, ${mix(c.accent, 35, c.surface)})`, boxShadow: `0 0 60px ${mix(c.accent, 60, 'transparent')}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                    <span style={display(k, 26, { color: c.ink, lineHeight: 1.1 })}>Breathe in</span>
                    <span style={num(k, 14, { color: c.muted })}>2 of 4</span>
                  </div>
                </div>
              </div>
            </div>
            <span style={{ position: 'absolute', right: 24, top: 22, display: 'inline-flex', alignItems: 'center', gap: 7, height: 30, padding: '0 13px', borderRadius: 999, background: 'rgba(0,0,0,0.18)', backdropFilter: 'blur(8px)' }}>
              <Wind size={14} color={c.onPrimary} />
              <span style={body(k, 12.5, { color: c.onPrimary, lineHeight: 1 })}>In for 4 · out for 6</span>
            </span>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '22px 28px', display: 'flex', alignItems: 'flex-end', gap: 16, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.28))' }}>
              <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span style={display(k, 40, { color: c.onPrimary, lineHeight: 1 })}>{SESSION.title}</span>
                <span style={body(k, 15, { color: c.onPrimary, opacity: 0.88 })}>
                  {SESSION.kind} · with {SESSION.guide}
                </span>
              </span>
              <span style={body(k, 15, { color: c.onPrimary, fontStyle: 'italic', opacity: 0.92, textAlign: 'right', maxWidth: 290, lineHeight: 1.4 })}>“Let your belly rise without helping it.”</span>
            </div>
          </div>

          <KCard k={k} pad={22} style={{ display: 'flex', flexDirection: 'column', gap: 16, flexShrink: 0 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ position: 'relative', height: 8, borderRadius: 4, background: c.raised }}>
                <div style={{ width: `${pct}%`, height: 8, borderRadius: 4, background: c.primary }} />
                {CHAPTERS.slice(1).map(([n, t]) => (
                  <span key={n} style={{ position: 'absolute', top: 0, left: `${(t / SESSION.len) * 100}%`, width: 2, height: 8, background: c.surface }} />
                ))}
                <span style={{ position: 'absolute', top: -5, left: `calc(${pct}% - 9px)`, width: 18, height: 18, borderRadius: 9, background: c.surface, border: `3px solid ${c.primary}`, boxSizing: 'border-box' }} />
              </div>
              <span style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={num(k, 13, { color: c.ink, fontWeight: 500 })}>{mmss(SESSION.elapsed)}</span>
                <span style={body(k, 13, { color: c.muted })}>
                  {CHAPTERS[curIdx][0]} · ends around {clock(SESSION_END)}
                </span>
                <span style={num(k, 13, { color: c.muted })}>−{mmss(SESSION.len - SESSION.elapsed)}</span>
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, width: 200 }}>
                <Volume2 size={16} color={c.muted} />
                <span style={body(k, 13, { color: c.muted })}>Voice</span>
                <span style={{ flex: 1, height: 4, borderRadius: 2, background: c.raised }}>
                  <span style={{ display: 'block', width: '70%', height: 4, borderRadius: 2, background: c.muted }} />
                </span>
              </span>
              <span style={{ flex: 1 }} />
              {[RotateCcw, null, RotateCw].map((I, i) =>
                I ? (
                  <span key={i} style={{ position: 'relative', width: 48, height: 48, display: 'grid', placeItems: 'center', color: c.ink }}>
                    <I size={30} strokeWidth={1.5} />
                    <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', ...num(k, 10.5, { color: c.ink, fontWeight: 600 }) }}>15</span>
                  </span>
                ) : (
                  <span key={i} style={{ width: 64, height: 64, borderRadius: 32, background: c.primary, display: 'grid', placeItems: 'center', boxShadow: k.shadow }}>
                    <Pause size={26} color={c.onPrimary} fill={c.onPrimary} />
                  </span>
                ),
              )}
              <span style={{ flex: 1 }} />
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, width: 200, justifyContent: 'flex-end' }}>
                <CloudRain size={16} color={c.muted} />
                <span style={body(k, 13, { color: c.muted })}>Rain</span>
                <span style={{ width: 100, height: 4, borderRadius: 2, background: c.raised }}>
                  <span style={{ display: 'block', width: '45%', height: 4, borderRadius: 2, background: c.muted }} />
                </span>
              </span>
            </div>
          </KCard>
        </div>

        {/* right rail */}
        <div style={{ width: 300, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: k.spacing.gap, minHeight: 0 }}>
          <KCard k={k} pad={22} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Info size={15} color={c.primary} />
              <Label k={k} color={c.primary}>WHAT THIS DOES</Label>
            </span>
            <span style={body(k, 13.5, { color: c.ink, lineHeight: 1.5 })}>
              A body scan moves your attention slowly through the body, so there’s less room for replaying the day. Longer out-breaths help many people feel more settled.
            </span>
            <span style={body(k, 12.5, { color: c.muted, lineHeight: 1.45 })}>Nothing to get right. If you drift off before the end, that’s the point.</span>
          </KCard>

          <KCard k={k} pad={22} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4, minHeight: 0 }}>
            <span style={{ display: 'flex', paddingBottom: 8 }}>
              <Label k={k}>IN THIS SESSION</Label>
            </span>
            {CHAPTERS.map(([n, t], i) => {
              const done = i < curIdx;
              const cur = i === curIdx;
              return (
                <span key={n} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 12, padding: '0 12px', borderRadius: k.radius.sm, background: cur ? c.glow : 'transparent', minHeight: 0 }}>
                  <span style={{ width: 22, height: 22, borderRadius: 11, display: 'grid', placeItems: 'center', background: done ? c.primary : 'transparent', border: done ? 'none' : `1.5px solid ${cur ? c.primary : c.border}`, boxSizing: 'border-box', flexShrink: 0 }}>
                    {done && <Check size={12} color={c.onPrimary} />}
                    {cur && <span style={{ width: 8, height: 8, borderRadius: 4, background: c.primary }} />}
                  </span>
                  <span style={{ flex: 1, ...body(k, 13.5, { color: done ? c.muted : c.ink, fontWeight: cur ? 600 : 400 }) }}>{n}</span>
                  <span style={num(k, 12.5, { color: c.muted })}>{mmss(t)}</span>
                </span>
              );
            })}
          </KCard>

          <KCard k={k} pad={18} style={{ display: 'flex', flexDirection: 'column', gap: 12, background: mix(c.accent, 12, c.surface) }}>
            <span style={body(k, 13.5, { color: c.ink, lineHeight: 1.45 })}>
              Still awake after? <span style={{ fontWeight: 600 }}>The Night Ferry</span> is a 24 min sleep story read by {SESSION.guide}.
            </span>
            <span style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
              <span data-goto="plans" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Lock size={13} color={mix(c.accent, 70, c.ink)} />
                <span style={body(k, 13, { color: mix(c.accent, 70, c.ink), fontWeight: 600 })}>Try Premium free</span>
              </span>
              <span style={{ flex: 1 }} />
              <span data-goto="sleep" style={body(k, 13, { color: c.primary, fontWeight: 600 })}>
                Your sleep →
              </span>
            </span>
          </KCard>
        </div>
      </div>
    </Shell>
  );
}

/* ======================================================================== */
/* 3 · SLEEP                                                                */
/* ======================================================================== */

const AX_TOP = hm(22, 30);
const AX_BOT = hm(32, 15); // 08:15 next morning — room for the duration labels
const AX_SPAN = AX_BOT - AX_TOP;

function SleepScreen({ k }: { k: Kit }) {
  const c = k.colors;
  const yPct = (m: number) => ((m - AX_TOP) / AX_SPAN) * 100;
  const ticks = [hm(23, 0), hm(25, 0), hm(27, 0), hm(29, 0), hm(31, 0)];
  const stats: [string, string, string][] = [
    ['Average asleep', dur(AVG_ASLEEP), `Your goal is ${dur(GOAL)}`],
    ['In your window', `${IN_WIN} of ${NIGHTS.length}`, `nights · ${CONSIST}% consistency`],
    ['Bedtime spread', `±${BED_SPREAD} min`, `around ${clock(AVG_BED)} on average`],
    ['Time to fall asleep', `${AVG_LAT} min`, `${LAST.lat} min last night`],
  ];
  return (
    <Shell k={k} active="sleep">
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16 }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={body(k, 14, { color: c.muted })}>
            Last 7 nights · {NIGHTS[0].dow} {NIGHTS[0].date} – {LAST.dow} {LAST.date}
          </span>
          <span style={display(k, 38, { color: c.ink })}>Your sleep, gently measured</span>
        </div>
        <span style={{ display: 'inline-flex', gap: 4, padding: 4, borderRadius: 999, background: c.surface, border: `1px solid ${c.border}` }}>
          {['7 nights', '30 nights', '90 days'].map((m, i) => (
            <span key={m} data-goto={i === 2 ? 'plans' : undefined} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 32, padding: '0 15px', borderRadius: 999, background: i === 0 ? c.primary : 'transparent' }}>
              {i === 2 && <Lock size={12} color={c.muted} />}
              <span style={body(k, 13, { color: i === 0 ? c.onPrimary : c.muted, fontWeight: i === 0 ? 600 : 500, lineHeight: 1 })}>{m}</span>
            </span>
          ))}
        </span>
      </div>

      <div style={{ display: 'flex', gap: 14, flexShrink: 0 }}>
        {stats.map(([l, v, s]) => (
          <KCard key={l} k={k} pad={18} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
            <span style={body(k, 13, { color: c.muted })}>{l}</span>
            <span style={display(k, 28, { color: c.ink, lineHeight: 1.05 })}>{v}</span>
            <span style={body(k, 12.5, { color: c.muted })}>{s}</span>
          </KCard>
        ))}
      </div>

      <div style={{ flex: 1, display: 'flex', gap: k.spacing.gap, minHeight: 0 }}>
        {/* chart */}
        <KCard k={k} pad={24} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={display(k, 19, { color: c.ink })}>When you slept</span>
            <span style={{ flex: 1 }} />
            {(
              [
                [c.primary, 'Asleep'],
                [mix(c.accent, 55, c.raised), 'Falling asleep'],
                [mix(c.primary, 18, c.surface), 'Bedtime window'],
              ] as [string, string][]
            ).map(([col, l]) => (
              <span key={l} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: col }} />
                <span style={body(k, 12.5, { color: c.muted })}>{l}</span>
              </span>
            ))}
          </span>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <div style={{ flex: 1, display: 'flex', gap: 12, minHeight: 0 }}>
            {/* y axis */}
            <div style={{ position: 'relative', width: 40, flexShrink: 0 }}>
              {ticks.map((t) => (
                <span key={t} style={{ position: 'absolute', right: 0, top: `calc(${yPct(t)}% - 8px)`, ...num(k, 12, { color: c.muted }) }}>
                  {clock(t)}
                </span>
              ))}
            </div>
            <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <div style={{ position: 'relative', flex: 1, borderBottom: `1px solid ${c.border}` }}>
                {/* window band */}
                <div style={{ position: 'absolute', left: 0, right: 0, top: `${yPct(WIN_START)}%`, height: `${yPct(WIN_END) - yPct(WIN_START)}%`, background: mix(c.primary, 18, c.surface), borderRadius: 6 }} />
                {ticks.map((t) => (
                  <div key={t} style={{ position: 'absolute', left: 0, right: 0, top: `${yPct(t)}%`, height: 1, background: c.border }} />
                ))}
                <div style={{ position: 'absolute', inset: 0, display: 'flex', gap: 18, padding: '0 14px' }}>
                  {NIGHTS.map((n, i) => {
                    const w = wakeOf(n);
                    const last = i === NIGHTS.length - 1;
                    return (
                      <div key={n.date} style={{ position: 'relative', flex: 1 }}>
                        <div style={{ position: 'absolute', left: '18%', right: '18%', top: `${yPct(n.bed)}%`, height: `${yPct(w) - yPct(n.bed)}%`, borderRadius: 10, overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: last ? `0 0 0 3px ${c.glow}` : undefined }}>
                          <div style={{ height: `${(n.lat / (w - n.bed)) * 100}%`, background: mix(c.accent, 55, c.raised) }} />
                          <div style={{ flex: 1, background: n.session ? c.primary : mix(c.primary, 55, c.raised) }} />
                        </div>
                        <span style={{ position: 'absolute', left: 0, right: 0, top: `calc(${yPct(w)}% + 6px)`, textAlign: 'center', ...num(k, 12.5, { color: c.ink, fontWeight: 600 }) }}>{dur(n.asleep)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <span style={{ width: 40, flexShrink: 0 }} />
              <div style={{ flex: 1, display: 'flex', gap: 18, padding: '10px 14px 0', minWidth: 0 }}>
                {NIGHTS.map((n, i) => (
                  <span key={n.date} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                    <span style={body(k, 13, { color: i === NIGHTS.length - 1 ? c.primary : c.ink, fontWeight: 600, lineHeight: 1.2 })}>{n.dow}</span>
                    <span style={body(k, 11.5, { color: c.muted, lineHeight: 1.2 })}>{n.session ? 'session' : 'no session'}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </KCard>

        {/* right rail */}
        <div style={{ width: 316, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: k.spacing.gap, minHeight: 0 }}>
          <KCard k={k} pad={22} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Label k={k}>YOUR BEDTIME WINDOW</Label>
            <span style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span style={display(k, 30, { color: c.ink, lineHeight: 1 })}>
                {clock(WIN_START)}–{clock(WIN_END)}
              </span>
            </span>
            <span style={body(k, 13, { color: c.muted, lineHeight: 1.45 })}>
              Set from a {dur(GOAL)} goal and your usual {clock(AVG_WAKE)} wake-up. Lights went out late on {NIGHTS.filter((n) => !inWin(n)).map((n) => n.dow).join(' and ')}.
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10, borderTop: `1px solid ${c.border}`, paddingTop: 12 }}>
              <Bell size={15} color={c.primary} />
              <span style={{ flex: 1, ...body(k, 13.5, { color: c.ink }) }}>Wind-down nudge at {clock(WIND_DOWN)}</span>
              <span style={{ width: 40, height: 24, borderRadius: 999, background: c.primary, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: 3, boxSizing: 'border-box' }}>
                <span style={{ width: 18, height: 18, borderRadius: 9, background: c.onPrimary }} />
              </span>
            </span>
          </KCard>

          <KCard k={k} pad={22} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, background: c.glow, border: `1px solid ${mix(c.primary, 20, c.border)}`, minHeight: 0 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Leaf size={15} color={c.primary} />
              <Label k={k} color={c.primary}>ONE THING TO TRY</Label>
            </span>
            <span style={display(k, 19, { color: c.ink, lineHeight: 1.25 })}>Keep tomorrow’s wake-up near {clock(AVG_WAKE)}, even after a late night</span>
            <span style={body(k, 13, { color: c.ink, opacity: 0.8, lineHeight: 1.5 })}>A steady wake time is one of the most consistent habits in sleep research. Bedtimes tend to follow it.</span>
            <span style={{ flex: 1 }} />
            <span style={body(k, 12, { color: c.muted, lineHeight: 1.4 })}>From our sleep science team, drawing on published sleep-hygiene guidance. Halcyon isn’t a medical device; if poor sleep lasts weeks, talk to a doctor.</span>
            <span style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
              <span data-goto="session" style={body(k, 13, { color: c.primary, fontWeight: 600 })}>
                Tonight’s body scan →
              </span>
            </span>
          </KCard>
        </div>
      </div>
    </Shell>
  );
}

/* ======================================================================== */
/* 4 · PLANS                                                                */
/* ======================================================================== */

interface Plan {
  id: string;
  name: string;
  price: string;
  per: string;
  lines: string[];
  badge?: string;
  icon: ReactNode;
}

const PLANS: Plan[] = [
  { id: 'monthly', name: 'Monthly', price: usd(MONTHLY), per: '/ month', lines: [`${usd(MONTHLY_YEAR)} over a year`, 'Billed every month after your trial'], icon: <Moon size={18} key="m" /> },
  { id: 'yearly', name: 'Yearly', price: usd(YEARLY), per: '/ year', lines: [`Works out at ${usd(YEARLY / 12)} a month`, `${usd(MONTHLY_YEAR - YEARLY)} less than 12 monthly payments`], badge: `Save ${YEARLY_SAVE}%`, icon: <Sun size={18} key="y" /> },
  { id: 'family', name: 'Family', price: usd(FAMILY), per: '/ year', lines: [`Up to ${FAMILY_SEATS} people, each with their own log`, `${usd(FAMILY / FAMILY_SEATS / 12)} per person a month when full`], icon: <Users size={18} key="f" /> },
];

const INCLUDED = [
  '400+ guided sessions, new ones every week',
  'Sleep stories read by real narrators',
  '30- and 90-day sleep trends',
  'Download sessions for offline nights',
  'Soundscapes that keep playing as you drift off',
  'Everything you have on Free stays yours',
];

function PlansScreen({ k }: { k: Kit }) {
  const c = k.colors;
  return (
    <Shell k={k} active="plans">
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16 }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={body(k, 14, { color: c.muted })}>You’re on Halcyon Free · {STREAK}-night streak so far</span>
          <span style={display(k, 38, { color: c.ink })}>Try all of Halcyon, free for 7 days</span>
        </div>
        <span data-goto="today" style={{ display: 'inline-flex', alignItems: 'center', height: 40, padding: '0 16px', borderRadius: 999, border: `1px solid ${c.border}`, background: c.surface }}>
          <span style={body(k, 13.5, { color: c.ink, fontWeight: 500, lineHeight: 1 })}>Not now, keep Free</span>
        </span>
      </div>

      <div style={{ display: 'flex', gap: k.spacing.gap, flexShrink: 0 }}>
        {PLANS.map((p) => {
          const hero = p.id === 'yearly';
          return (
            <KCard key={p.id} k={k} pad={24} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0, border: `${hero ? 2 : 1}px solid ${hero ? c.primary : c.border}` }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 36, height: 36, borderRadius: 18, background: hero ? c.primary : c.glow, color: hero ? c.onPrimary : c.primary, display: 'grid', placeItems: 'center' }}>{p.icon}</span>
                <span style={display(k, 21, { color: c.ink })}>{p.name}</span>
                <span style={{ flex: 1 }} />
                {p.badge && <KBadge k={k} tone="success">{p.badge}</KBadge>}
              </span>
              <span style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                <span style={display(k, 38, { color: c.ink, lineHeight: 1 })}>{p.price}</span>
                <span style={body(k, 15, { color: c.muted })}>{p.per}</span>
              </span>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {p.lines.map((l) => (
                  <span key={l} style={body(k, 13.5, { color: c.muted, lineHeight: 1.4 })}>
                    {l}
                  </span>
                ))}
              </span>
              <span style={{ flex: 1 }} />
              <span data-goto="today" style={{ display: 'flex' }}>
                <KButton k={k} kind={hero ? 'primary' : 'secondary'} style={{ width: '100%', boxSizing: 'border-box' }}>
                  {k.hero.cta}
                </KButton>
              </span>
            </KCard>
          );
        })}
      </div>

      <div style={{ flex: 1, display: 'flex', gap: k.spacing.gap, minHeight: 0 }}>
        <KCard k={k} pad={24} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
          <span style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
            <span style={display(k, 19, { color: c.ink })}>Every plan includes</span>
            <span style={{ flex: 1 }} />
            <span data-goto="session" style={body(k, 13, { color: c.primary, fontWeight: 600 })}>
              Hear a sample session →
            </span>
          </span>
          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 22px', alignContent: 'space-evenly' }}>
            {INCLUDED.map((l) => (
              <span key={l} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <span style={{ width: 22, height: 22, borderRadius: 11, background: c.glow, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                  <Check size={13} color={c.primary} />
                </span>
                <span style={body(k, 14, { color: c.ink, lineHeight: 1.4 })}>{l}</span>
              </span>
            ))}
          </div>
        </KCard>

        <KCard k={k} pad={24} style={{ width: 330, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={display(k, 19, { color: c.ink })}>How the trial works</span>
          {(
            [
              ['Today · Tue 3 Nov', 'Everything unlocks. Nothing is charged.', true],
              ['Sun 8 Nov', 'We remind you by email and in the app.', false],
              ['Tue 10 Nov', 'Your plan starts, unless you cancelled.', false],
            ] as [string, string, boolean][]
          ).map(([d, t, first], i, arr) => (
            <span key={d} style={{ display: 'flex', gap: 12 }}>
              <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, paddingTop: 3 }}>
                <span style={{ width: 14, height: 14, borderRadius: 7, background: first ? c.primary : c.surface, border: `2px solid ${c.primary}`, boxSizing: 'border-box', flexShrink: 0 }} />
                {i < arr.length - 1 && <span style={{ width: 2, flex: 1, minHeight: 22, background: c.border }} />}
              </span>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span style={body(k, 14, { color: c.ink, fontWeight: 600, lineHeight: 1.3 })}>{d}</span>
                <span style={body(k, 13, { color: c.muted, lineHeight: 1.35 })}>{t}</span>
              </span>
            </span>
          ))}
          <span style={{ flex: 1 }} />
          <span style={{ display: 'flex', alignItems: 'flex-start', gap: 9, padding: '12px 14px', borderRadius: k.radius.sm, background: c.bg }}>
            <ShieldCheck size={16} color={c.primary} style={{ flexShrink: 0, transform: 'translateY(2px)' }} />
            <span style={body(k, 12.5, { color: c.ink, lineHeight: 1.45 })}>Cancel any time in Settings → Plan, in two taps. Cancel during the trial and you pay nothing.</span>
          </span>
        </KCard>
      </div>

      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Info size={14} color={c.muted} />
        <span style={body(k, 12.5, { color: c.muted })}>
          Prices in USD; local taxes may apply. One free trial per account. Yearly saving compares {usd(YEARLY)} with 12 × {usd(MONTHLY)} = {usd(MONTHLY_YEAR)}.
        </span>
      </span>
    </Shell>
  );
}

/* ---------- registration ---------- */

export const HALCYON_SCREENS: KitScreenDef[] = [
  { id: 'today', name: 'Today', C: TodayScreen },
  { id: 'session', name: 'Session', C: SessionScreen },
  { id: 'sleep', name: 'Sleep', C: SleepScreen },
  { id: 'plans', name: 'Plans', C: PlansScreen },
];
