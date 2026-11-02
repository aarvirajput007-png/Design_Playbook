/**
 * Brightly (Playful Learning kit) screens: one child, Maya (7), and one parent, Sam, on Monday
 * 2 November. Maya opens her map in World 3 "Numbers to 100", plays Level 4 "Counting in tens",
 * Sam checks her week on the parent dashboard and weighs the Family plan. Every surface is
 * 1280×800, drawn only from the kit's tokens, flexbox + gap/padding (no margins), inline styles.
 * Stars, streak, minutes and the current lesson all derive from the constants below, so the Map,
 * Lesson and Parents screens agree. Child screens keep every text at 13px or larger.
 */
import type { CSSProperties, ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Ban,
  BookOpen,
  Calendar,
  Check,
  Clock,
  EyeOff,
  Flame,
  Gift,
  Lightbulb,
  Lock,
  Mail,
  MessageCircleOff,
  Moon,
  School,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  Users,
  Volume2,
} from 'lucide-react';
import type { Kit } from './kits';
import { KButton, KBadge, KCard } from './KitHero';
import { SCREEN_W, SCREEN_H, type KitScreenDef } from './KitScreens';

/* ---------- type helpers ---------- */

const display = (k: Kit, size: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: `'${k.fonts.display.family}', system-ui, sans-serif`,
  fontWeight: k.fonts.display.weight,
  letterSpacing: `${k.fonts.display.tracking}em`,
  fontSize: size,
  lineHeight: 1.08,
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
  ...body(k, size),
  fontVariantNumeric: 'tabular-nums',
  lineHeight: 1.15,
  ...extra,
});
const mix = (a: string, pct: number, b: string) => `color-mix(in srgb, ${a} ${pct}%, ${b})`;
const INK_A = (a: number) => `rgba(42,30,92,${a})`; // neutral ink alpha for hairlines and tracks

/* ---------- the one storyline ---------- */

const CHILD = { name: 'Maya', age: 7, init: 'M' };
const PARENT = { name: 'Sam', init: 'S' };
const STREAK = 12; // days, today included (started Thu 22 Oct)
const STARS_TOTAL = 148;
const GOAL_MIN = 10; // daily goal
const LIMIT_MIN = 20; // daily screen-time limit Sam set

interface Day { dow: string; date: string; min: number; lessons: number; stars: number; today?: boolean }
const WEEK: Day[] = [
  { dow: 'Tue', date: '27', min: 11, lessons: 2, stars: 3 },
  { dow: 'Wed', date: '28', min: 10, lessons: 2, stars: 3 },
  { dow: 'Thu', date: '29', min: 14, lessons: 3, stars: 4 },
  { dow: 'Fri', date: '30', min: 10, lessons: 2, stars: 2 },
  { dow: 'Sat', date: '31', min: 18, lessons: 3, stars: 4 },
  { dow: 'Sun', date: '1', min: 12, lessons: 2, stars: 3 },
  { dow: 'Mon', date: '2', min: 6, lessons: 1, stars: 0, today: true },
];
const TODAY = WEEK[WEEK.length - 1];
const WEEK_MIN = WEEK.reduce((s, d) => s + d.min, 0); // 81
const WEEK_LESSONS = WEEK.reduce((s, d) => s + d.lessons, 0); // 15
const WEEK_STARS = WEEK.reduce((s, d) => s + d.stars, 0); // 19
const GOAL_DAYS = WEEK.filter((d) => !d.today && d.min >= GOAL_MIN).length; // 6 of 6 finished days
const LEFT_TODAY = GOAL_MIN - TODAY.min; // 4

interface Lesson { n: number; title: string; stars?: number; state: 'done' | 'current' | 'locked' | 'quiz'; x: number; y: number }
const WORLD = { n: 3, of: 8, name: 'Numbers to 100', subject: 'Maths' };
const LESSONS: Lesson[] = [
  { n: 1, title: 'Count to 100', stars: 3, state: 'done', x: 104, y: 548 },
  { n: 2, title: 'Skip in 2s', stars: 3, state: 'done', x: 296, y: 580 },
  { n: 3, title: 'Count in 5s', stars: 2, state: 'done', x: 492, y: 512 },
  { n: 4, title: 'Counting in tens', state: 'current', x: 616, y: 372 },
  { n: 5, title: 'Tens and ones', state: 'locked', x: 412, y: 292 },
  { n: 6, title: 'Number line', state: 'locked', x: 200, y: 222 },
  { n: 7, title: 'World quiz', state: 'quiz', x: 468, y: 128 },
];
const CURRENT = LESSONS.find((l) => l.state === 'current')!;
const WORLD_STARS = LESSONS.reduce((s, l) => s + (l.stars ?? 0), 0); // 8
const WORLD_MAX = LESSONS.filter((l) => l.state !== 'quiz').length * 3; // 18
const LEVEL = `${WORLD.subject} · Level ${CURRENT.n}`;

/* in-lesson: question 4 of 6, four rows of ten */
const Q_TOTAL = 6;
const Q_NOW = 4;
const TENS = 4;
const ANSWERS = [14, 40, 4, 44];
const PICKED = TENS * 10;

/* plans — real maths */
const MONTHLY = 7.99;
const YEARLY = 59.99;
const KIDS_MAX = 4;
const MONTHLY_YEAR = +(MONTHLY * 12).toFixed(2); // 95.88
const SAVE_ABS = +(MONTHLY_YEAR - YEARLY).toFixed(2); // 35.89
const SAVE_PCT = Math.round((SAVE_ABS / MONTHLY_YEAR) * 100); // 37
const PER_MONTH = YEARLY / 12; // 5.00
const PER_CHILD = PER_MONTH / KIDS_MAX; // 1.25
const usd = (n: number) => `$${n.toFixed(2)}`;

/* ---------- characters: all simple shapes ---------- */

/** Pip, Brightly's mascot: a round little sun with a sprout. */
function Pip({ k, size, cheer }: { k: Kit; size: number; cheer?: boolean }) {
  const c = k.colors;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" style={{ display: 'block', flexShrink: 0 }}>
      <path d="M60 24 C60 16 62 12 66 8" stroke={c.success} strokeWidth="4" strokeLinecap="round" />
      <path d="M64 12 C70 2 84 4 86 8 C80 16 70 16 64 12 Z" fill={c.success} />
      {cheer ? (
        <>
          <path d="M22 62 C12 52 10 40 14 32" stroke={c.accent} strokeWidth="11" strokeLinecap="round" />
          <path d="M98 62 C108 52 110 40 106 32" stroke={c.accent} strokeWidth="11" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M20 74 C12 78 10 86 14 90" stroke={c.accent} strokeWidth="11" strokeLinecap="round" />
          <path d="M100 66 C110 58 112 46 108 38" stroke={c.accent} strokeWidth="11" strokeLinecap="round" />
        </>
      )}
      <ellipse cx="46" cy="110" rx="12" ry="7" fill={mix(c.accent, 70, c.ink)} />
      <ellipse cx="74" cy="110" rx="12" ry="7" fill={mix(c.accent, 70, c.ink)} />
      <circle cx="60" cy="66" r="44" fill={c.accent} />
      <ellipse cx="52" cy="40" rx="18" ry="9" fill="rgba(255,255,255,0.35)" transform="rotate(-18 52 40)" />
      <ellipse cx="44" cy="60" rx="10" ry="12" fill={c.surface} />
      <ellipse cx="76" cy="60" rx="10" ry="12" fill={c.surface} />
      <circle cx="46" cy="62" r="6" fill={c.ink} />
      <circle cx="78" cy="62" r="6" fill={c.ink} />
      <circle cx="48" cy="59" r="2" fill={c.surface} />
      <circle cx="80" cy="59" r="2" fill={c.surface} />
      <ellipse cx="32" cy="78" rx="7" ry="5" fill={c.glow} />
      <ellipse cx="88" cy="78" rx="7" ry="5" fill={c.glow} />
      {cheer ? (
        <>
          <path d="M46 78 Q60 100 74 78 Z" fill={c.ink} />
          <path d="M53 87 Q60 94 67 87 Q60 84 53 87 Z" fill={c.danger} />
        </>
      ) : (
        <path d="M48 80 Q60 92 72 80" stroke={c.ink} strokeWidth="5" strokeLinecap="round" />
      )}
    </svg>
  );
}

/** Ember's egg: the reward for today's quest. */
function Egg({ k, size }: { k: Kit; size: number }) {
  const c = k.colors;
  return (
    <svg width={size} height={Math.round(size * 1.15)} viewBox="0 0 100 115" fill="none" style={{ display: 'block', flexShrink: 0 }}>
      <ellipse cx="50" cy="106" rx="34" ry="7" fill={INK_A(0.1)} />
      <path d="M50 6 C76 6 90 46 90 70 C90 92 72 104 50 104 C28 104 10 92 10 70 C10 46 24 6 50 6 Z" fill={c.glow} />
      <circle cx="34" cy="44" r="8" fill={c.danger} opacity="0.75" />
      <circle cx="66" cy="34" r="6" fill={c.primary} opacity="0.75" />
      <circle cx="64" cy="76" r="10" fill={c.accent} />
      <circle cx="30" cy="80" r="5" fill={c.primary} opacity="0.75" />
      <path d="M14 60 L26 52 L34 62 L46 52 L56 62 L68 52 L78 62 L88 56" stroke={c.surface} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="36" cy="26" rx="8" ry="12" fill="rgba(255,255,255,0.45)" transform="rotate(20 36 26)" />
    </svg>
  );
}

function StarRow({ k, got, size = 18, of = 3 }: { k: Kit; got: number; size?: number; of?: number }) {
  const c = k.colors;
  return (
    <span style={{ display: 'inline-flex', gap: 2, flexShrink: 0 }}>
      {Array.from({ length: of }, (_, i) => (
        <Star key={i} size={size} fill={i < got ? c.accent : INK_A(0.12)} color={i < got ? mix(c.accent, 80, c.ink) : 'transparent'} strokeWidth={1.5} />
      ))}
    </span>
  );
}

function Avatar({ k, init, size, bg, fg }: { k: Kit; init: string; size: number; bg: string; fg: string }) {
  return (
    <span style={{ width: size, height: size, borderRadius: size / 2, background: bg, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
      <span style={display(k, size * 0.46, { color: fg, lineHeight: 1 })}>{init}</span>
    </span>
  );
}

/** Pill counter used by the child chrome (streak, stars). */
function Counter({ k, icon, value, label, tint }: { k: Kit; icon: ReactNode; value: number | string; label: string; tint: string }) {
  const c = k.colors;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 48, padding: '0 16px 0 10px', borderRadius: 999, background: c.surface, border: `2px solid ${c.border}`, boxSizing: 'border-box' }}>
      <span style={{ width: 32, height: 32, borderRadius: 16, background: mix(tint, 20, c.surface), display: 'grid', placeItems: 'center' }}>{icon}</span>
      <span style={display(k, 22, { color: c.ink, lineHeight: 1 })}>{value}</span>
      <span style={body(k, 14, { color: c.muted, fontWeight: 700, lineHeight: 1 })}>{label}</span>
    </span>
  );
}

/* ---------- shared chrome, variant A: the child's bar ---------- */

function KidBar({ k, lesson }: { k: Kit; lesson?: boolean }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, height: 88, padding: '0 32px', flexShrink: 0, background: c.bg }}>
      <span data-goto="landing" style={display(k, 34, { color: c.primary, lineHeight: 1 })}>{k.hero.brand}</span>
      {lesson ? (
        <span data-goto="map" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 48, padding: '0 20px 0 14px', borderRadius: 999, background: c.surface, border: `2px solid ${c.border}`, boxSizing: 'border-box', color: c.ink }}>
          <ArrowLeft size={20} strokeWidth={2.6} />
          <span style={body(k, 16, { color: c.ink, fontWeight: 800, lineHeight: 1 })}>Back to map</span>
        </span>
      ) : (
        <span data-goto="map" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 48, padding: '0 20px 0 16px', borderRadius: 999, background: c.primary, boxShadow: `0 4px 0 ${mix(c.primary, 60, c.ink)}`, color: c.onPrimary }}>
          <BookOpen size={20} strokeWidth={2.4} />
          <span style={body(k, 16, { color: c.onPrimary, fontWeight: 800, lineHeight: 1 })}>{k.hero.nav[0]}</span>
        </span>
      )}
      <span style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14 }}>
        {lesson && (
          <>
            <span style={{ display: 'flex', gap: 8 }}>
              {Array.from({ length: Q_TOTAL }, (_, i) => {
                const n = i + 1;
                const done = n < Q_NOW;
                const now = n === Q_NOW;
                return (
                  <span key={n} style={{ width: now ? 40 : 22, height: 22, borderRadius: 11, background: done ? c.success : now ? c.primary : INK_A(0.1), display: 'grid', placeItems: 'center', color: c.onPrimary }}>
                    {done && <Check size={14} strokeWidth={3.5} />}
                  </span>
                );
              })}
            </span>
            <span style={body(k, 15, { color: c.muted, fontWeight: 800 })}>
              Question {Q_NOW} of {Q_TOTAL}
            </span>
          </>
        )}
      </span>
      <Counter k={k} icon={<Flame size={19} color={c.danger} fill={c.accent} />} value={STREAK} label="days" tint={c.danger} />
      <Counter k={k} icon={<Star size={19} color={mix(c.accent, 80, c.ink)} fill={c.accent} />} value={STARS_TOTAL} label="stars" tint={c.accent} />
      <span data-goto="parents" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, height: 48, padding: '0 16px', borderRadius: 999, background: 'transparent', border: `2px dashed ${INK_A(0.22)}`, boxSizing: 'border-box', color: c.muted }}>
        <Lock size={16} strokeWidth={2.6} />
        <span style={body(k, 15, { color: c.muted, fontWeight: 800, lineHeight: 1 })}>{k.hero.nav[1]}</span>
      </span>
      <Avatar k={k} init={CHILD.init} size={48} bg={c.glow} fg={c.ink} />
    </div>
  );
}

/* ---------- shared chrome, variant B: the grown-ups' bar ---------- */

const NAV_GOTO: Record<string, string> = { Lessons: 'map', Parents: 'parents', Schools: 'pricing', Pricing: 'pricing' };

function ParentBar({ k, active }: { k: Kit; active: string }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 24, height: 72, padding: '0 32px', flexShrink: 0, background: c.surface, borderBottom: `2px solid ${c.border}` }}>
      <span data-goto="landing" style={display(k, 30, { color: c.primary, lineHeight: 1 })}>{k.hero.brand}</span>
      <span style={{ display: 'flex', gap: 4 }}>
        {k.hero.nav.map((n) => (
          <span key={n} data-goto={NAV_GOTO[n]} style={{ display: 'inline-flex', alignItems: 'center', height: 38, padding: '0 15px', borderRadius: 999, background: n === active ? mix(c.primary, 12, c.surface) : 'transparent' }}>
            <span style={body(k, 14.5, { color: n === active ? c.primary : c.muted, fontWeight: n === active ? 800 : 700, lineHeight: 1 })}>{n}</span>
          </span>
        ))}
      </span>
      <span style={{ flex: 1 }} />
      <span data-goto="map" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 40, padding: '0 14px 0 5px', borderRadius: 999, background: c.raised }}>
        <Avatar k={k} init={CHILD.init} size={30} bg={c.glow} fg={c.ink} />
        <span style={body(k, 13.5, { color: c.ink, fontWeight: 800, lineHeight: 1 })}>Switch to {CHILD.name}</span>
      </span>
      <span style={{ width: 1, height: 28, background: c.border }} />
      <span data-goto="pricing" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 40, padding: '0 14px', borderRadius: k.radius.button, background: c.accent }}>
        <Sparkles size={15} color={c.ink} />
        <span style={body(k, 13.5, { color: c.ink, fontWeight: 800, lineHeight: 1 })}>Upgrade</span>
      </span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
        <Avatar k={k} init={PARENT.init} size={36} bg={c.primary} fg={c.onPrimary} />
        <span style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <span style={body(k, 13.5, { color: c.ink, fontWeight: 800, lineHeight: 1.1 })}>{PARENT.name}</span>
          <span style={body(k, 12, { color: c.muted, lineHeight: 1.1 })}>Free plan</span>
        </span>
      </span>
    </div>
  );
}

/* ======================================================================== */
/* 1 · MAP                                                                  */
/* ======================================================================== */

const MAP_W = 812;
const MAP_H = 688;

function pathThrough(pts: { x: number; y: number }[], from: number, to: number) {
  let d = `M${pts[from].x} ${pts[from].y}`;
  for (let i = from; i < to; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${p2.x} ${p2.y}`;
  }
  return d;
}

function MapNode({ k, l }: { k: Kit; l: Lesson }) {
  const c = k.colors;
  const size = l.state === 'current' ? 112 : l.state === 'done' ? 88 : 80;
  const deep = (col: string) => mix(col, 62, c.ink);
  const look: CSSProperties =
    l.state === 'done'
      ? { background: c.success, boxShadow: `0 7px 0 ${deep(c.success)}`, color: c.onPrimary }
      : l.state === 'current'
        ? { background: c.primary, boxShadow: `0 8px 0 ${deep(c.primary)}, 0 0 0 10px ${mix(c.primary, 18, c.surface)}`, color: c.onPrimary }
        : l.state === 'quiz'
          ? { background: mix(c.accent, 35, c.surface), boxShadow: `0 6px 0 ${INK_A(0.12)}`, color: mix(c.accent, 55, c.ink), border: `3px dashed ${mix(c.accent, 70, c.ink)}` }
          : { background: c.raised, boxShadow: `0 6px 0 ${INK_A(0.12)}`, color: c.muted };
  const goto = l.state === 'current' ? 'lesson' : 'map';
  return (
    <div data-goto={goto} style={{ position: 'absolute', left: l.x - 90, top: l.y - size / 2, width: 180, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: l.state === 'current' ? 20 : 12 }}>
      <span style={{ position: 'relative', width: size, height: size, borderRadius: size / 2, display: 'grid', placeItems: 'center', boxSizing: 'border-box', ...look }}>
        {l.state === 'done' && <Check size={44} strokeWidth={3.6} />}
        {l.state === 'current' && <span style={display(k, 52, { color: c.onPrimary, lineHeight: 1 })}>{l.n}</span>}
        {l.state === 'locked' && <Lock size={30} strokeWidth={2.6} />}
        {l.state === 'quiz' && <Trophy size={36} strokeWidth={2.4} />}
      </span>
      <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: l.state === 'current' ? '6px 14px' : 0, borderRadius: 999, background: l.state === 'current' ? c.surface : 'transparent', boxShadow: l.state === 'current' ? `0 4px 0 ${INK_A(0.1)}` : undefined }}>
        <span style={display(k, l.state === 'current' ? 21 : 18, { color: l.state === 'locked' || l.state === 'quiz' ? c.muted : c.ink, whiteSpace: 'nowrap', lineHeight: 1.1 })}>{l.title}</span>
        {l.state === 'done' && <StarRow k={k} got={l.stars ?? 0} size={18} />}
      </span>
    </div>
  );
}

function MapScreen({ k }: { k: Kit }) {
  const c = k.colors;
  const doneTo = LESSONS.indexOf(CURRENT);
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <KidBar k={k} />
      <div style={{ flex: 1, display: 'flex', gap: 24, padding: '0 32px 24px', minHeight: 0 }}>
        {/* the map */}
        <div style={{ position: 'relative', width: MAP_W, height: MAP_H, flexShrink: 0, borderRadius: k.radius.lg, overflow: 'hidden', background: `radial-gradient(60% 55% at 30% 70%, ${mix(c.success, 16, c.surface)} 0%, transparent 70%), radial-gradient(50% 50% at 75% 20%, ${mix(c.glow, 55, c.surface)} 0%, transparent 70%), ${c.surface}`, border: `2px solid ${c.border}`, boxSizing: 'border-box' }}>
          {/* scenery */}
          <svg width={MAP_W} height={MAP_H} viewBox={`0 0 ${MAP_W} ${MAP_H}`} style={{ position: 'absolute', inset: 0 }}>
            <g fill={c.raised} opacity="0.7">
              <ellipse cx="700" cy="150" rx="56" ry="22" />
              <ellipse cx="740" cy="136" rx="34" ry="22" />
            </g>
            <g>
              <circle cx="70" cy="330" r="22" fill={mix(c.success, 55, c.surface)} />
              <rect x="66" y="348" width="8" height="22" rx="4" fill={mix(c.accent, 50, c.ink)} />
              <circle cx="300" cy="420" r="28" fill={mix(c.success, 55, c.surface)} />
              <circle cx="326" cy="436" r="20" fill={mix(c.success, 70, c.surface)} />
              <rect x="308" y="446" width="9" height="26" rx="4" fill={mix(c.accent, 50, c.ink)} />
              <circle cx="404" cy="652" r="14" fill={c.glow} />
              <circle cx="426" cy="664" r="10" fill={mix(c.danger, 45, c.surface)} />
            </g>
            <path d={pathThrough(LESSONS, 0, LESSONS.length - 1)} stroke={INK_A(0.08)} strokeWidth="26" strokeLinecap="round" fill="none" />
            <path d={pathThrough(LESSONS, doneTo, LESSONS.length - 1)} stroke={INK_A(0.16)} strokeWidth="6" strokeDasharray="2 16" strokeLinecap="round" fill="none" />
            <path d={pathThrough(LESSONS, 0, doneTo)} stroke={mix(c.success, 45, c.surface)} strokeWidth="26" strokeLinecap="round" fill="none" />
            <path d={pathThrough(LESSONS, 0, doneTo)} stroke={c.surface} strokeWidth="5" strokeDasharray="2 16" strokeLinecap="round" fill="none" />
          </svg>
          {/* world header */}
          <div style={{ position: 'absolute', left: 28, top: 24, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={body(k, 14, { color: c.primary, fontWeight: 800, letterSpacing: '0.08em', lineHeight: 1 })}>
              WORLD {WORLD.n} · {WORLD.subject.toUpperCase()}
            </span>
            <span style={display(k, 34, { color: c.ink, lineHeight: 1 })}>{WORLD.name}</span>
          </div>
          <div style={{ position: 'absolute', right: 24, top: 24, display: 'inline-flex', alignItems: 'center', gap: 8, height: 44, padding: '0 16px', borderRadius: 999, background: c.raised }}>
            <Star size={20} fill={c.accent} color={mix(c.accent, 80, c.ink)} />
            <span style={display(k, 20, { color: c.ink, lineHeight: 1 })}>
              {WORLD_STARS} / {WORLD_MAX}
            </span>
            <span style={body(k, 14, { color: c.muted, fontWeight: 700, lineHeight: 1 })}>in this world</span>
          </div>
          {/* "you are here" flag above the current lesson */}
          <div data-goto="lesson" style={{ position: 'absolute', left: CURRENT.x - 70, top: CURRENT.y - 112, width: 140, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 40, padding: '0 18px', borderRadius: 999, background: c.accent, boxShadow: `0 4px 0 ${mix(c.accent, 60, c.ink)}` }}>
              <span style={display(k, 20, { color: c.ink, lineHeight: 1 })}>Play!</span>
            </span>
            <svg width="20" height="10" viewBox="0 0 20 10" style={{ display: 'block' }}>
              <path d="M0 0 L20 0 L10 10 Z" fill={c.accent} />
            </svg>
          </div>
          {LESSONS.map((l) => (
            <MapNode key={l.n} k={k} l={l} />
          ))}
          {/* upgrade teaser: next island */}
          <div data-goto="pricing" style={{ position: 'absolute', right: 24, bottom: 24, width: 214, display: 'flex', flexDirection: 'column', gap: 10, padding: 16, borderRadius: k.radius.md, background: c.raised, border: `2px dashed ${INK_A(0.18)}`, boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <svg width="46" height="40" viewBox="0 0 46 40" style={{ display: 'block', flexShrink: 0 }}>
                <path d="M4 34 L16 8 L28 34 Z" fill={c.primary} />
                <rect x="24" y="16" width="18" height="18" rx="3" fill={c.danger} />
                <circle cx="34" cy="10" r="6" fill={c.accent} />
              </svg>
              <span style={display(k, 19, { color: c.ink, lineHeight: 1.05 })}>Shapes Island</span>
            </div>
            <span style={body(k, 14, { color: c.muted, fontWeight: 700, lineHeight: 1.3 })}>Opens with the Family plan. Ask a grown-up!</span>
          </div>
        </div>

        {/* right column */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <KCard k={k} pad={22} style={{ display: 'flex', flexDirection: 'column', gap: 18, background: c.surface, borderWidth: 2 }}>
            <div style={{ display: 'flex', gap: 14, alignItems: 'flex-end' }}>
              <Pip k={k} size={104} />
              <div style={{ position: 'relative', flex: 1, padding: '14px 16px', borderRadius: k.radius.md, background: mix(c.primary, 10, c.surface) }}>
                <span style={body(k, 17, { color: c.ink, fontWeight: 800, lineHeight: 1.3 })}>
                  Hi {CHILD.name}! Let’s count in tens. Ready?
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={body(k, 14, { color: c.muted, fontWeight: 800, letterSpacing: '0.06em' })}>UP NEXT · {LEVEL.toUpperCase()}</span>
              <span style={display(k, 30, { color: c.ink })}>{CURRENT.title}</span>
            </div>
            <span data-goto="lesson" style={{ display: 'flex' }}>
              <KButton k={k} size="lg" icon={<ArrowRight size={22} strokeWidth={2.8} />} style={{ width: '100%', height: 64, fontSize: 21, fontWeight: 800, boxShadow: `0 6px 0 ${mix(c.primary, 60, c.ink)}` }}>
                Start lesson
              </KButton>
            </span>
          </KCard>

          <KCard k={k} pad={20} style={{ display: 'flex', alignItems: 'center', gap: 18, background: c.surface, borderWidth: 2 }}>
            <svg width="96" height="96" viewBox="0 0 96 96" style={{ display: 'block', flexShrink: 0 }}>
              <circle cx="48" cy="48" r="38" fill="none" stroke={INK_A(0.08)} strokeWidth="14" />
              <circle cx="48" cy="48" r="38" fill="none" stroke={c.success} strokeWidth="14" strokeLinecap="round" strokeDasharray={`${(2 * Math.PI * 38 * TODAY.min) / GOAL_MIN} 999`} transform="rotate(-90 48 48)" />
              <text x="48" y="50" textAnchor="middle" style={display(k, 26, { fill: c.ink })}>
                {TODAY.min}
              </text>
              <text x="48" y="68" textAnchor="middle" style={body(k, 13, { fill: c.muted, fontWeight: 800 })}>min</text>
            </svg>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={display(k, 22, { color: c.ink })}>Today’s goal</span>
              <span style={body(k, 16, { color: c.muted, fontWeight: 700, lineHeight: 1.3 })}>
                {TODAY.min} of {GOAL_MIN} minutes. {LEFT_TODAY} more to go!
              </span>
              <span style={{ display: 'flex', gap: 5 }}>
                {WEEK.map((d) => (
                  <span key={d.dow} style={{ width: 30, height: 30, borderRadius: 15, display: 'grid', placeItems: 'center', background: d.today ? mix(c.accent, 30, c.surface) : c.accent, border: d.today ? `2px solid ${c.accent}` : 'none', boxSizing: 'border-box' }}>
                    <span style={body(k, 13, { color: c.ink, fontWeight: 800, lineHeight: 1 })}>{d.dow[0]}</span>
                  </span>
                ))}
              </span>
            </div>
          </KCard>

          <KCard k={k} pad={20} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 16, background: mix(c.glow, 45, c.surface), borderWidth: 2 }}>
            <Egg k={k} size={84} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={body(k, 14, { color: c.primary, fontWeight: 800, letterSpacing: '0.06em', lineHeight: 1 })}>TODAY’S QUEST</span>
              <span style={display(k, 21, { color: c.ink, lineHeight: 1.1 })}>Hatch Ember the dragon</span>
              <span style={body(k, 15, { color: c.muted, fontWeight: 700, lineHeight: 1.3 })}>Earn 3 stars in {CURRENT.title}.</span>
              <StarRow k={k} got={0} size={26} />
            </div>
          </KCard>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 2 · LESSON                                                               */
/* ======================================================================== */

const ROD_COLORS = (k: Kit) => [k.colors.primary, k.colors.danger, k.colors.success, k.colors.accent];

function TenRod({ k, col }: { k: Kit; col: string }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{ display: 'flex', gap: 3, padding: 4, borderRadius: 14, background: mix(col, 30, c.surface) }}>
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} style={{ width: 42, height: 42, borderRadius: 9, background: col, boxShadow: `inset 0 -5px 0 ${mix(col, 70, c.ink)}, inset 0 3px 0 rgba(255,255,255,0.3)` }} />
        ))}
      </div>
      <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', height: 40, minWidth: 54, padding: '0 10px', borderRadius: 999, background: c.raised }}>
        <span style={display(k, 22, { color: c.ink, lineHeight: 1 })}>10</span>
      </span>
    </div>
  );
}

function AnswerTile({ k, n }: { k: Kit; n: number }) {
  const c = k.colors;
  const picked = n === PICKED;
  return (
    <div style={{ position: 'relative', flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: k.radius.lg, boxSizing: 'border-box', background: picked ? c.success : c.surface, border: picked ? `4px solid ${mix(c.success, 70, c.ink)}` : `3px solid ${c.border}`, boxShadow: picked ? `0 8px 0 ${mix(c.success, 60, c.ink)}` : `0 7px 0 ${c.border}`, opacity: picked ? 1 : 0.92 }}>
      <span style={display(k, 84, { color: picked ? c.onPrimary : c.ink, lineHeight: 1 })}>{n}</span>
      {picked && (
        <span style={{ position: 'absolute', top: 14, right: 14, width: 44, height: 44, borderRadius: 22, background: c.surface, display: 'grid', placeItems: 'center', color: c.success }}>
          <Check size={28} strokeWidth={4} />
        </span>
      )}
    </div>
  );
}

function LessonScreen({ k }: { k: Kit }) {
  const c = k.colors;
  const rods = ROD_COLORS(k);
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <KidBar k={k} lesson />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 20, padding: '0 32px 24px', minHeight: 0 }}>
        <div style={{ flex: 1, display: 'flex', gap: 20, minHeight: 0 }}>
          {/* question */}
          <KCard k={k} pad={28} style={{ width: 712, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 18, background: c.surface, borderWidth: 2 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span data-goto="map" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 40, padding: '0 16px', borderRadius: 999, background: mix(c.primary, 12, c.surface) }}>
                <span style={body(k, 15, { color: c.primary, fontWeight: 800, lineHeight: 1 })}>
                  {LEVEL} · {CURRENT.title}
                </span>
              </span>
              <span style={{ flex: 1 }} />
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 52, padding: '0 18px', borderRadius: 999, background: c.raised, color: c.ink }}>
                <Volume2 size={22} strokeWidth={2.4} />
                <span style={body(k, 16, { color: c.ink, fontWeight: 800, lineHeight: 1 })}>Read to me</span>
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 52, padding: '0 18px', borderRadius: 999, background: c.accent, boxShadow: `0 4px 0 ${mix(c.accent, 60, c.ink)}`, color: c.ink }}>
                <Lightbulb size={22} strokeWidth={2.4} />
                <span style={body(k, 16, { color: c.ink, fontWeight: 800, lineHeight: 1 })}>Hint</span>
              </span>
            </div>
            <span style={display(k, 44, { color: c.ink })}>How many blocks are there?</span>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 14, padding: '20px 24px', borderRadius: k.radius.md, background: c.bg }}>
              {rods.slice(0, TENS).map((col, i) => (
                <TenRod key={i} k={k} col={col} />
              ))}
            </div>
            <span style={body(k, 17, { color: c.muted, fontWeight: 700 })}>Each row is one ten. Count the rows by tens!</span>
          </KCard>

          {/* answers */}
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <span style={display(k, 22, { color: c.ink, lineHeight: 1 })}>Tap your answer</span>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18, paddingBottom: 8 }}>
              <div style={{ flex: 1, display: 'flex', gap: 18 }}>
                <AnswerTile k={k} n={ANSWERS[0]} />
                <AnswerTile k={k} n={ANSWERS[1]} />
              </div>
              <div style={{ flex: 1, display: 'flex', gap: 18 }}>
                <AnswerTile k={k} n={ANSWERS[2]} />
                <AnswerTile k={k} n={ANSWERS[3]} />
              </div>
            </div>
          </div>
        </div>

        {/* feedback */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, height: 124, flexShrink: 0, padding: '0 28px 0 20px', borderRadius: k.radius.lg, background: mix(c.success, 16, c.surface), border: `3px solid ${mix(c.success, 45, c.surface)}`, boxSizing: 'border-box' }}>
          <Pip k={k} size={96} cheer />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={display(k, 34, { color: mix(c.success, 70, c.ink), lineHeight: 1 })}>Brilliant, {CHILD.name}!</span>
            <span style={body(k, 19, { color: c.ink, fontWeight: 700 })}>
              {TENS} tens make {PICKED}. That’s four right in a row!
            </span>
          </div>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 52, padding: '0 18px', borderRadius: 999, background: c.surface }}>
            <Sparkles size={20} color={c.accent} fill={c.accent} />
            <span style={body(k, 16, { color: c.ink, fontWeight: 800, lineHeight: 1 })}>{LEFT_TODAY} min to today’s goal</span>
          </span>
          <span data-goto="lesson" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, height: 68, padding: '0 34px', borderRadius: k.radius.button, background: c.success, boxShadow: `0 6px 0 ${mix(c.success, 60, c.ink)}`, color: c.onPrimary }}>
            <span style={display(k, 26, { color: c.onPrimary, lineHeight: 1 })}>Continue</span>
            <ArrowRight size={26} strokeWidth={3} />
          </span>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 3 · PARENTS                                                              */
/* ======================================================================== */

function Kpi({ k, value, unit, label, icon, tint }: { k: Kit; value: string | number; unit?: string; label: string; icon: ReactNode; tint: string }) {
  const c = k.colors;
  return (
    <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: k.radius.sm, background: mix(tint, 10, c.surface) }}>
      <span style={{ width: 38, height: 38, borderRadius: 19, background: mix(tint, 22, c.surface), display: 'grid', placeItems: 'center', flexShrink: 0 }}>{icon}</span>
      <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
        <span style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
          <span style={display(k, 26, { color: c.ink, lineHeight: 1 })}>{value}</span>
          {unit && <span style={body(k, 13, { color: c.muted, fontWeight: 700 })}>{unit}</span>}
        </span>
        <span style={body(k, 12.5, { color: c.muted, fontWeight: 700, lineHeight: 1.2, whiteSpace: 'nowrap' })}>{label}</span>
      </span>
    </div>
  );
}

function SkillRow({ k, subject, skill, pct, tint }: { k: Kit; subject: string; skill: string; pct: number; tint: string }) {
  const c = k.colors;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
        <span style={body(k, 13.5, { color: c.ink, fontWeight: 800 })}>{subject}</span>
        <span style={body(k, 13, { color: c.muted, fontWeight: 600 })}>{skill}</span>
        <span style={{ flex: 1 }} />
        <span style={num(k, 13.5, { color: c.ink, fontWeight: 800 })}>{pct}%</span>
      </div>
      <div style={{ height: 10, borderRadius: 5, background: INK_A(0.07), display: 'flex' }}>
        <span style={{ width: `${pct}%`, height: '100%', borderRadius: 5, background: tint }} />
      </div>
    </div>
  );
}

function Toggle({ k, on }: { k: Kit; on: boolean }) {
  const c = k.colors;
  return (
    <span style={{ position: 'relative', width: 42, height: 24, borderRadius: 12, background: on ? c.success : INK_A(0.18), flexShrink: 0 }}>
      <span style={{ position: 'absolute', top: 3, left: on ? 21 : 3, width: 18, height: 18, borderRadius: 9, background: c.surface }} />
    </span>
  );
}

function ParentsScreen({ k }: { k: Kit }) {
  const c = k.colors;
  const CH = 168; // chart height in px for LIMIT_MIN
  const y = (m: number) => Math.round((m / LIMIT_MIN) * CH);
  const label = (t: string) => <span style={body(k, 12, { color: c.muted, fontWeight: 800, letterSpacing: '0.08em', lineHeight: 1 })}>{t}</span>;
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: c.bg, display: 'flex', flexDirection: 'column' }}>
      <ParentBar k={k} active="Parents" />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16, padding: '20px 32px 24px', minHeight: 0 }}>
        {/* header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Avatar k={k} init={CHILD.init} size={52} bg={c.glow} fg={c.ink} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <span style={display(k, 30, { color: c.ink, lineHeight: 1 })}>{CHILD.name}’s week</span>
            <span style={body(k, 13.5, { color: c.muted, fontWeight: 600 })}>
              Tue 27 Oct – Mon 2 Nov · age {CHILD.age} · now learning <b style={{ color: c.ink }}>{CURRENT.title}</b> ({LEVEL})
            </span>
          </div>
          <span style={{ flex: 1 }} />
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 38, padding: '0 14px', borderRadius: 999, background: c.surface, border: `1.5px solid ${c.border}` }}>
            <Mail size={15} color={c.muted} />
            <span style={body(k, 13, { color: c.ink, fontWeight: 700, lineHeight: 1 })}>Weekly report: Sundays</span>
          </span>
          <span style={{ display: 'inline-flex', padding: 4, gap: 2, borderRadius: 999, background: c.raised }}>
            {['This week', 'Last week', 'Month'].map((t, i) => (
              <span key={t} style={{ display: 'inline-flex', alignItems: 'center', height: 30, padding: '0 13px', borderRadius: 999, background: i === 0 ? c.surface : 'transparent', boxShadow: i === 0 ? `0 2px 0 ${INK_A(0.08)}` : undefined }}>
                <span style={body(k, 13, { color: i === 0 ? c.ink : c.muted, fontWeight: 800, lineHeight: 1 })}>{t}</span>
              </span>
            ))}
          </span>
        </div>

        {/* row 1 */}
        <div style={{ display: 'flex', gap: 16, height: 354, flexShrink: 0 }}>
          <KCard k={k} pad={20} style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16, background: c.surface, boxShadow: 'none' }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <Kpi k={k} value={WEEK_MIN} unit="min" label={`≈ ${Math.round(WEEK_MIN / 7)} min a day`} icon={<Clock size={18} color={c.primary} />} tint={c.primary} />
              <Kpi k={k} value={WEEK_LESSONS} label="lessons finished" icon={<BookOpen size={18} color={c.success} />} tint={c.success} />
              <Kpi k={k} value={WEEK_STARS} label={`stars · ${STARS_TOTAL} in total`} icon={<Star size={18} color={mix(c.accent, 80, c.ink)} fill={c.accent} />} tint={c.accent} />
              <Kpi k={k} value={STREAK} unit="days" label="learning streak" icon={<Flame size={18} color={c.danger} />} tint={c.danger} />
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, minHeight: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                {label('MINUTES PER DAY')}
                <span style={{ flex: 1 }} />
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 16, height: 0, borderTop: `2px dashed ${c.success}` }} />
                  <span style={body(k, 12.5, { color: c.muted, fontWeight: 700 })}>Goal {GOAL_MIN} min · met {GOAL_DAYS} of 6 full days</span>
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 16, height: 0, borderTop: `2px dashed ${c.danger}` }} />
                  <span style={body(k, 12.5, { color: c.muted, fontWeight: 700 })}>Limit {LIMIT_MIN} min</span>
                </span>
              </div>
              <div style={{ position: 'relative', height: CH + 30, display: 'flex', alignItems: 'flex-end', gap: 0, padding: '0 8px' }}>
                <span style={{ position: 'absolute', left: 0, right: 0, bottom: 30 + y(LIMIT_MIN), borderTop: `2px dashed ${mix(c.danger, 60, c.surface)}` }} />
                <span style={{ position: 'absolute', left: 0, right: 0, bottom: 30 + y(GOAL_MIN), borderTop: `2px dashed ${mix(c.success, 70, c.surface)}` }} />
                <span style={{ position: 'absolute', left: 0, right: 0, bottom: 30, borderTop: `1.5px solid ${c.border}` }} />
                {WEEK.map((d) => (
                  <div key={d.dow} style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                    <span style={num(k, 13, { color: d.today ? c.muted : c.ink, fontWeight: 800 })}>{d.min}</span>
                    <span style={{ width: 46, height: y(d.min), borderRadius: '12px 12px 4px 4px', background: d.today ? `repeating-linear-gradient(135deg, ${mix(c.primary, 45, c.surface)} 0 6px, ${mix(c.primary, 25, c.surface)} 6px 12px)` : d.min >= GOAL_MIN ? c.primary : mix(c.primary, 50, c.surface) }} />
                    <span style={{ height: 24, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span style={body(k, 12.5, { color: d.today ? c.primary : c.muted, fontWeight: 800, lineHeight: 1 })}>{d.today ? 'Today' : `${d.dow} ${d.date}`}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </KCard>

          <KCard k={k} pad={20} style={{ width: 392, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 13, background: c.surface, boxShadow: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              {label('SKILLS BY SUBJECT')}
              <span style={{ flex: 1 }} />
              <span style={body(k, 12.5, { color: c.muted, fontWeight: 700 })}>Mastery, all time</span>
            </div>
            <SkillRow k={k} subject="Maths" skill="Counting & place value" pct={72} tint={c.primary} />
            <SkillRow k={k} subject="Maths" skill="Adding within 20" pct={64} tint={c.primary} />
            <SkillRow k={k} subject="Reading" skill="Phonics" pct={81} tint={c.success} />
            <SkillRow k={k} subject="Reading" skill="Sight words" pct={58} tint={c.success} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: k.radius.sm, background: c.raised }}>
              <Lock size={16} color={c.muted} />
              <span style={{ flex: 1, ...body(k, 13, { color: c.ink, fontWeight: 700, lineHeight: 1.3 }) }}>Shapes & logic opens on the Family plan</span>
              <span data-goto="pricing" style={body(k, 13, { color: c.primary, fontWeight: 800 })}>See plans</span>
            </div>
            <span style={{ flex: 1 }} />
            <span style={body(k, 12.5, { color: c.muted, lineHeight: 1.4 })}>
              Strongest at phonics; sight words get extra review.
            </span>
          </KCard>
        </div>

        {/* row 2 */}
        <div style={{ flex: 1, display: 'flex', gap: 16, minHeight: 0 }}>
          <KCard k={k} pad={18} style={{ width: 300, flexShrink: 0, display: 'flex', gap: 14, alignItems: 'center', background: mix(c.accent, 14, c.surface), boxShadow: 'none' }}>
            <span style={{ width: 82, height: 82, borderRadius: 41, background: c.accent, display: 'grid', placeItems: 'center', flexShrink: 0, boxShadow: `0 5px 0 ${mix(c.accent, 60, c.ink)}` }}>
              <Flame size={40} color={c.danger} fill={c.surface} strokeWidth={2.2} />
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              {label('NEW BADGE')}
              <span style={display(k, 21, { color: c.ink, lineHeight: 1.1 })}>Ten-day streak</span>
              <span style={body(k, 13, { color: c.muted, lineHeight: 1.35 })}>Reached Sat 31 Oct. Now at {STREAK} days in a row.</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Gift size={15} color={c.primary} />
                <span style={body(k, 13, { color: c.primary, fontWeight: 800 })}>Send {CHILD.name} a cheer</span>
              </span>
            </div>
          </KCard>

          <KCard k={k} pad={18} style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12, background: c.surface, boxShadow: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Clock size={16} color={c.primary} />
              <span style={display(k, 19, { color: c.ink, lineHeight: 1 })}>Screen time</span>
              <span style={{ flex: 1 }} />
              <span style={body(k, 12.5, { color: c.muted, fontWeight: 700 })}>Most this week: {Math.max(...WEEK.map((d) => d.min))} of {LIMIT_MIN} min</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={body(k, 13, { color: c.ink, fontWeight: 700 })}>Daily limit</span>
              <span style={{ display: 'flex', gap: 6 }}>
                {[10, 15, 20, 30].map((m) => (
                  <span key={m} style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', height: 36, borderRadius: k.radius.sm, background: m === LIMIT_MIN ? c.primary : c.raised }}>
                    <span style={body(k, 13.5, { color: m === LIMIT_MIN ? c.onPrimary : c.ink, fontWeight: 800, lineHeight: 1 })}>{m} min</span>
                  </span>
                ))}
                <span style={{ flex: 1.3, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', height: 36, borderRadius: k.radius.sm, background: c.raised }}>
                  <span style={body(k, 13.5, { color: c.ink, fontWeight: 800, lineHeight: 1 })}>No limit</span>
                </span>
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, borderTop: `1.5px solid ${c.border}`, paddingTop: 10 }}>
              <Moon size={16} color={c.muted} />
              <span style={{ flex: 1, ...body(k, 13, { color: c.ink, fontWeight: 700 }) }}>Bedtime lock from 7:30 pm</span>
              <Toggle k={k} on />
            </div>
            <span style={body(k, 12.5, { color: c.muted, lineHeight: 1.4 })}>At the limit, Pip says goodbye after the current question, never mid-answer.</span>
          </KCard>

          <KCard k={k} pad={18} style={{ width: 340, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 10, background: mix(c.success, 9, c.surface), boxShadow: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldCheck size={18} color={c.success} />
              <span style={display(k, 19, { color: c.ink, lineHeight: 1 })}>Safe by design</span>
            </div>
            {[
              [Ban, 'No ads, ever, on any plan'],
              [MessageCircleOff, 'No chat, no messages from strangers'],
              [EyeOff, `${CHILD.name}’s profile shows her first name only`],
              [Users, 'Her data is never sold or shared'],
            ].map(([I, t]) => {
              const Icon = I as typeof Ban;
              return (
                <span key={t as string} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Icon size={16} color={mix(c.success, 75, c.ink)} />
                  <span style={body(k, 13, { color: c.ink, fontWeight: 700 })}>{t as string}</span>
                </span>
              );
            })}
            <span style={{ flex: 1 }} />
            <span style={body(k, 12.5, { color: c.muted, lineHeight: 1.4 })}>COPPA and GDPR-K compliant. Delete {CHILD.name}’s data any time in Settings.</span>
          </KCard>
        </div>
      </div>
    </div>
  );
}

/* ======================================================================== */
/* 4 · PRICING                                                              */
/* ======================================================================== */

function Feature({ k, children, on, color }: { k: Kit; children: ReactNode; on?: string; color?: string }) {
  const c = k.colors;
  return (
    <span style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
      <span style={{ width: 22, height: 22, borderRadius: 11, background: on ?? mix(c.success, 18, c.surface), display: 'grid', placeItems: 'center', flexShrink: 0, color: color ?? c.success }}>
        <Check size={14} strokeWidth={3.5} />
      </span>
      <span style={body(k, 14.5, { color: 'inherit', fontWeight: 700, lineHeight: 1.35 })}>{children}</span>
    </span>
  );
}

function PricingScreen({ k }: { k: Kit }) {
  const c = k.colors;
  const plan: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 16, borderWidth: 2 };
  return (
    <div style={{ width: SCREEN_W, height: SCREEN_H, overflow: 'hidden', position: 'relative', background: `radial-gradient(60% 50% at 50% 0%, ${mix(c.glow, 60, c.bg)} 0%, ${c.bg} 70%)`, display: 'flex', flexDirection: 'column' }}>
      <ParentBar k={k} active="Pricing" />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 22, padding: '26px 48px 26px', minHeight: 0 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 24 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
            <span style={display(k, 44, { color: c.ink, lineHeight: 1 })}>One plan for the whole family</span>
            <span style={body(k, 16, { color: c.muted, fontWeight: 600 })}>
              Every plan is ad-free. Switch any time — {CHILD.name}’s {STARS_TOTAL} stars and {STREAK}-day streak come with her.
            </span>
          </div>
          <span style={{ display: 'inline-flex', padding: 5, gap: 4, borderRadius: 999, background: c.surface, border: `2px solid ${c.border}` }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', height: 40, padding: '0 18px', borderRadius: 999 }}>
              <span style={body(k, 15, { color: c.muted, fontWeight: 800, lineHeight: 1 })}>Monthly</span>
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 40, padding: '0 8px 0 18px', borderRadius: 999, background: c.primary }}>
              <span style={body(k, 15, { color: c.onPrimary, fontWeight: 800, lineHeight: 1 })}>Yearly</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', height: 26, padding: '0 10px', borderRadius: 999, background: c.accent }}>
                <span style={body(k, 13, { color: c.ink, fontWeight: 800, lineHeight: 1 })}>Save {SAVE_PCT}%</span>
              </span>
            </span>
          </span>
        </div>

        <div style={{ flex: 1, display: 'flex', gap: 20, minHeight: 0 }}>
          {/* free */}
          <KCard k={k} pad={26} style={{ ...plan, flex: 1, minWidth: 0, background: c.surface, color: c.ink }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={display(k, 26, { color: c.ink, lineHeight: 1 })}>Free</span>
              <KBadge k={k} tone="neutral">
                {CHILD.name} is here
              </KBadge>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span style={display(k, 52, { color: c.ink, lineHeight: 1 })}>$0</span>
              <span style={body(k, 15, { color: c.muted, fontWeight: 700 })}>forever</span>
            </div>
            <span style={body(k, 14.5, { color: c.muted, lineHeight: 1.4 })}>A real taste of Brightly for one child, with no card needed.</span>
            <div style={{ height: 2, background: c.border }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
              <Feature k={k}>1 child profile</Feature>
              <Feature k={k}>3 lessons a day</Feature>
              <Feature k={k}>First 3 worlds of Maths and Reading</Feature>
              <Feature k={k}>Stars, streaks and Pip</Feature>
              <Feature k={k}>Weekly report and screen-time limits</Feature>
            </div>
            <span style={{ flex: 1 }} />
            <span data-goto="map" style={{ display: 'flex' }}>
              <KButton k={k} kind="secondary" size="lg" style={{ width: '100%', borderWidth: 2, fontWeight: 800 }}>
                Keep playing free
              </KButton>
            </span>
          </KCard>

          {/* family */}
          <KCard k={k} pad={26} style={{ ...plan, flex: 1.2, minWidth: 0, background: c.primary, border: `2px solid ${c.primary}`, boxShadow: `0 8px 0 ${mix(c.primary, 55, c.ink)}`, color: c.onPrimary }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={display(k, 26, { color: c.onPrimary, lineHeight: 1 })}>Family</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', height: 26, padding: '0 10px', borderRadius: 999, background: c.accent }}>
                <span style={body(k, 12.5, { color: c.ink, fontWeight: 800, lineHeight: 1 })}>Most loved</span>
              </span>
              <span style={{ flex: 1 }} />
              <Pip k={k} size={44} />
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span style={display(k, 52, { color: c.onPrimary, lineHeight: 1 })}>{usd(YEARLY)}</span>
              <span style={body(k, 15, { color: 'rgba(255,255,255,0.8)', fontWeight: 700 })}>a year</span>
            </div>
            <span style={body(k, 14.5, { color: 'rgba(255,255,255,0.88)', lineHeight: 1.45 })}>
              That’s <b style={{ color: c.onPrimary }}>{usd(PER_MONTH)} a month</b>, or {usd(PER_CHILD)} per child with {KIDS_MAX} kids. Paying {usd(MONTHLY)} monthly costs {usd(MONTHLY_YEAR)} a year, so yearly saves you {usd(SAVE_ABS)}.
            </span>
            <div style={{ height: 2, background: 'rgba(255,255,255,0.18)' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
              <Feature k={k} on="rgba(255,255,255,0.2)" color={c.onPrimary}>Up to {KIDS_MAX} children, each with their own map</Feature>
              <Feature k={k} on="rgba(255,255,255,0.2)" color={c.onPrimary}>Unlimited lessons in all 8 worlds</Feature>
              <Feature k={k} on="rgba(255,255,255,0.2)" color={c.onPrimary}>Shapes & logic, plus offline play</Feature>
              <Feature k={k} on="rgba(255,255,255,0.2)" color={c.onPrimary}>Skill insights and monthly reports</Feature>
            </div>
            <span style={{ flex: 1 }} />
            <span data-goto="parents" style={{ display: 'flex' }}>
              <KButton k={k} size="lg" style={{ width: '100%', background: c.accent, color: c.ink, fontWeight: 800, boxShadow: `0 5px 0 ${mix(c.accent, 60, c.ink)}` }}>
                Try Family free for 7 days
              </KButton>
            </span>
          </KCard>

          {/* schools teaser */}
          <KCard k={k} pad={26} style={{ ...plan, flex: 0.95, minWidth: 0, background: c.ink, border: `2px solid ${c.ink}`, color: c.onPrimary }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 44, height: 44, borderRadius: 22, background: 'rgba(255,255,255,0.12)', display: 'grid', placeItems: 'center', color: c.accent }}>
                <School size={22} />
              </span>
              <span style={display(k, 26, { color: c.onPrimary, lineHeight: 1 })}>{k.hero.nav[2]}</span>
            </div>
            <span style={display(k, 30, { color: c.onPrimary, lineHeight: 1.05 })}>Free for teachers. Built for the whole class.</span>
            <span style={body(k, 14.5, { color: 'rgba(255,255,255,0.78)', lineHeight: 1.45 })}>
              Class maps for up to 35 pupils, lesson plans matched to Year 1–4 maths and phonics, and one report for every parents’ evening.
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
              <Feature k={k} on="rgba(255,255,255,0.12)" color={c.accent}>School licence from $2.50 per pupil a year</Feature>
              <Feature k={k} on="rgba(255,255,255,0.12)" color={c.accent}>Sign-in with class codes, no pupil emails</Feature>
            </div>
            <span style={{ flex: 1 }} />
            <span data-goto="pricing" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <span style={body(k, 15, { color: c.accent, fontWeight: 800 })}>Talk to our schools team</span>
              <ArrowRight size={17} color={c.accent} />
            </span>
          </KCard>
        </div>

        {/* trust strip */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 28, height: 52, padding: '0 22px', borderRadius: k.radius.md, background: c.surface, border: `2px solid ${c.border}`, flexShrink: 0 }}>
          {[
            [Ban, 'No ads on any plan'],
            [MessageCircleOff, 'No chat with strangers'],
            [Calendar, 'Cancel any time in two taps'],
            [ShieldCheck, 'COPPA and GDPR-K compliant'],
          ].map(([I, t]) => {
            const Icon = I as typeof Ban;
            return (
              <span key={t as string} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Icon size={17} color={c.success} />
                <span style={body(k, 14, { color: c.ink, fontWeight: 700 })}>{t as string}</span>
              </span>
            );
          })}
          <span style={{ flex: 1 }} />
          <span data-goto="parents" style={body(k, 14, { color: c.primary, fontWeight: 800 })}>
            See {CHILD.name}’s progress →
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------- registration ---------- */

export const BRIGHTLY_SCREENS: KitScreenDef[] = [
  { id: 'map', name: 'Map', C: MapScreen },
  { id: 'lesson', name: 'Lesson', C: LessonScreen },
  { id: 'parents', name: 'Parents', C: ParentsScreen },
  { id: 'pricing', name: 'Pricing', C: PricingScreen },
];
