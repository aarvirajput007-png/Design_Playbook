/**
 * Batch 09 — feedback & system states: notification centre, callout, success state, error page,
 * offline state, undo bar, upload progress, receipt, countdown and status page. Every product,
 * merchant, person and domain is fictional.
 */
import type { ComponentType, CSSProperties, ReactNode } from 'react';
import { PLATFORM_FONT } from '../lib/platform';
import type { ComponentSpec, Platform } from '../types';
import { Icon, alpha, bool, num, str, type RenderProps } from './util';

/** `|`-separated list that keeps empty entries so position i always belongs to item i. */
const pipes = (spec: ComponentSpec, key: string): string[] => {
  const raw = str(spec, key);
  return raw ? raw.split('|').map((s) => s.trim()) : [];
};
/** `a::b::c` record inside a pipe list. */
const parts = (s: string): string[] => s.split('::').map((x) => x.trim());
const recs = (spec: ComponentSpec, key: string) => pipes(spec, key).map(parts);

const INK = '#101828';
const SUB = '#667085';
const LINE = '#eaecf0';
const IOS_BLUE = '#007aff';
const IOS_BG = '#f2f2f7';
const IOS_SEP = 'rgba(60,60,67,0.18)';
const M = {
  primary: '#6750a4',
  onSurface: '#1d1b20',
  onVar: '#49454f',
  surface: '#fef7ff',
  sc: '#f3edf7',
  scl: '#f7f2fa',
  sch: '#ece6f0',
  schh: '#e6e0e9',
  sec: '#e8def8',
  onSec: '#1d192b',
  outline: '#79747e',
  outlineVar: '#cac4d0',
  primCont: '#eaddff',
  onPrimCont: '#21005d',
  tertCont: '#ffd8e4',
  onTertCont: '#31111d',
  error: '#b3261e',
  errCont: '#f9dedc',
  onErrCont: '#410e0b',
};

interface Theme {
  p: Platform;
  dark: boolean;
  bg: string;
  surface: string;
  raised: string;
  ink: string;
  sub: string;
  faint: string;
  line: string;
  accent: string;
  onAccent: string;
  chip: string;
  chipInk: string;
  font: string;
  fs: number;
  good: string;
  warn: string;
  bad: string;
}

function theme(p: Platform, dark: boolean, accent?: string): Theme {
  const font = PLATFORM_FONT[p];
  if (p === 'ios')
    return dark
      ? { p, dark, font, fs: 17, bg: '#000', surface: '#1c1c1e', raised: '#2c2c2e', ink: '#fff', sub: 'rgba(235,235,245,0.6)', faint: 'rgba(235,235,245,0.3)', line: 'rgba(84,84,88,0.6)', accent: accent || '#0a84ff', onAccent: '#fff', chip: '#2c2c2e', chipInk: '#fff', good: '#30d158', warn: '#ff9f0a', bad: '#ff453a' }
      : { p, dark, font, fs: 17, bg: IOS_BG, surface: '#fff', raised: '#fff', ink: '#000', sub: 'rgba(60,60,67,0.6)', faint: 'rgba(60,60,67,0.3)', line: IOS_SEP, accent: accent || IOS_BLUE, onAccent: '#fff', chip: 'rgba(118,118,128,0.12)', chipInk: '#000', good: '#34c759', warn: '#ff9500', bad: '#ff3b30' };
  if (p === 'android')
    return dark
      ? { p, dark, font, fs: 16, bg: '#141218', surface: '#211f26', raised: '#2b2930', ink: '#e6e0e9', sub: '#cac4d0', faint: '#938f99', line: '#49454f', accent: accent || '#d0bcff', onAccent: '#381e72', chip: '#4a4458', chipInk: '#e8def8', good: '#7dd99a', warn: '#ffb95c', bad: '#f2b8b5' }
      : { p, dark, font, fs: 16, bg: M.surface, surface: M.sc, raised: M.scl, ink: M.onSurface, sub: M.onVar, faint: M.outline, line: M.outlineVar, accent: accent || M.primary, onAccent: '#fff', chip: M.sec, chipInk: M.onSec, good: '#146c2e', warn: '#8a5100', bad: M.error };
  return dark
    ? { p, dark, font, fs: 14, bg: '#0b0d12', surface: '#14171f', raised: '#1b1f29', ink: '#f5f6f8', sub: '#9aa3b2', faint: '#6b7280', line: 'rgba(255,255,255,0.09)', accent: accent || '#8b9dff', onAccent: '#0b0d12', chip: 'rgba(255,255,255,0.06)', chipInk: '#e4e7ec', good: '#4ade80', warn: '#fbbf24', bad: '#f87171' }
    : { p, dark, font, fs: 14, bg: '#fff', surface: '#f9fafb', raised: '#fff', ink: INK, sub: SUB, faint: '#98a2b3', line: LINE, accent: accent || '#3b5bdb', onAccent: '#fff', chip: '#f2f4f7', chipInk: '#344054', good: '#12b76a', warn: '#f79009', bad: '#f04438' };
}

const glass = (dark = false): CSSProperties =>
  dark
    ? { background: 'rgba(28,28,32,0.55)', backdropFilter: 'blur(20px) saturate(180%)', WebkitBackdropFilter: 'blur(20px) saturate(180%)', border: '1px solid rgba(255,255,255,0.12)', boxShadow: '0 10px 30px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.14)' }
    : { background: 'rgba(255,255,255,0.62)', backdropFilter: 'blur(20px) saturate(180%)', WebkitBackdropFilter: 'blur(20px) saturate(180%)', border: '1px solid rgba(255,255,255,0.7)', boxShadow: '0 10px 30px rgba(15,23,42,0.14), inset 0 1px 0 rgba(255,255,255,0.6)' };

const AURORA = 'radial-gradient(120% 80% at 10% 0%, #c7d2fe 0%, transparent 55%), radial-gradient(90% 70% at 100% 20%, #fbcfe8 0%, transparent 55%), radial-gradient(100% 80% at 50% 110%, #a7f3d0 0%, transparent 60%), #f8fafc';
const AURORA_DARK = 'radial-gradient(110% 70% at 0% 0%, rgba(99,102,241,0.55) 0%, transparent 55%), radial-gradient(90% 70% at 100% 30%, rgba(236,72,153,0.38) 0%, transparent 55%), radial-gradient(100% 70% at 50% 110%, rgba(20,184,166,0.35) 0%, transparent 60%), #07080d';
const WALLPAPER = 'radial-gradient(90% 60% at 20% 10%, #ffb38a 0%, transparent 60%), radial-gradient(80% 60% at 90% 40%, #9b8cff 0%, transparent 60%), radial-gradient(120% 70% at 40% 100%, #2b59c3 0%, transparent 70%), #3a3f8f';
const WALLPAPER_NIGHT = 'radial-gradient(90% 60% at 80% 0%, #5b3a9e 0%, transparent 60%), radial-gradient(100% 70% at 0% 90%, #0f5e6e 0%, transparent 65%), #0a0b1a';

const KEYFRAMES = `
@keyframes b09-blink{0%,49%{opacity:1}50%,100%{opacity:0}}
@keyframes b09-spin{to{transform:rotate(360deg)}}
@keyframes b09-pulse{0%,100%{opacity:.45}50%{opacity:1}}
@keyframes b09-stripe{to{background-position:24px 0}}
`;
function Keyframes() {
  return <style>{KEYFRAMES}</style>;
}
function Caret({ color }: { color: string }) {
  return <span aria-hidden style={{ display: 'inline-block', width: 2, height: '1em', marginLeft: 2, verticalAlign: '-0.12em', borderRadius: 1, background: color, animation: 'b09-blink 1s steps(1) infinite' }} />;
}

/** Status bar for phone frames. */
function StatusBar({ t, light }: { t: Theme; light?: boolean }) {
  const c = light ? '#fff' : t.ink;
  if (t.p === 'ios')
    return (
      <div className="flex items-center justify-between" style={{ height: 44, padding: '0 26px 0 32px', color: c, flexShrink: 0 }}>
        <span style={{ fontSize: 15, fontWeight: 600 }}>9:41</span>
        <span className="flex items-center" style={{ gap: 5 }}>
          <Icon name="Signal" size={15} strokeWidth={2.6} />
          <Icon name="Wifi" size={15} strokeWidth={2.6} />
          <Icon name="BatteryFull" size={20} strokeWidth={1.8} />
        </span>
      </div>
    );
  return (
    <div className="flex items-center justify-between" style={{ height: 36, padding: '0 20px', color: c, flexShrink: 0 }}>
      <span style={{ fontSize: 14, fontWeight: 500 }}>9:41</span>
      <span className="flex items-center" style={{ gap: 6 }}>
        <Icon name="Wifi" size={14} strokeWidth={2.4} />
        <Icon name="Signal" size={14} strokeWidth={2.4} />
        <Icon name="BatteryFull" size={16} strokeWidth={2} />
      </span>
    </div>
  );
}

/** Phone-shaped root for mobile variations. */
function Phone({ t, w = 360, h = 640, bg, light, children, style, bar = true }: { t: Theme; w?: number; h?: number; bg?: string; light?: boolean; children: ReactNode; style?: CSSProperties; bar?: boolean }) {
  return (
    <div data-m-root className="relative flex flex-col overflow-hidden" style={{ width: w, height: h, borderRadius: t.p === 'ios' ? 44 : 28, background: bg ?? t.bg, fontFamily: t.font, color: t.ink, border: `1px solid ${t.dark ? '#26262b' : '#e4e4e7'}`, ...style }}>
      <Keyframes />
      {bar && <StatusBar t={t} light={light} />}
      {children}
    </div>
  );
}

/** Web root: a framed canvas. */
function Canvas({ t, w = 440, h, bg, pad = 20, children, style }: { t: Theme; w?: number; h?: number; bg?: string; pad?: number; children: ReactNode; style?: CSSProperties }) {
  return (
    <div data-m-root className="relative flex flex-col overflow-hidden" style={{ width: w, height: h, padding: pad, borderRadius: 16, background: bg ?? t.bg, border: `1px solid ${t.dark ? '#1f2330' : LINE}`, fontFamily: t.font, color: t.ink, ...style }}>
      <Keyframes />
      {children}
    </div>
  );
}

function Avatar({ label, color, size = 36, ring }: { label: string; color: string; size?: number; ring?: string }) {
  const c = color.startsWith('#') ? color : '#6366f1';
  return (
    <span className="grid place-items-center" style={{ width: size, height: size, borderRadius: '50%', background: `linear-gradient(135deg, ${c}, ${alpha(c, 0.7)})`, color: '#fff', fontSize: size * 0.38, fontWeight: 600, flexShrink: 0, boxShadow: ring ? `0 0 0 2px ${ring}` : undefined }}>
      {label}
    </span>
  );
}
const initials = (name: string) =>
  name
    .split(' ')
    .map((w) => w[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

function AppIcon({ icon, color, size = 38, radius }: { icon: string; color: string; size?: number; radius?: number }) {
  return (
    <span className="grid place-items-center" style={{ width: size, height: size, borderRadius: radius ?? size * 0.24, background: `linear-gradient(160deg, ${alpha(color, 0.85)}, ${color})`, color: '#fff', flexShrink: 0, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35)' }}>
      <Icon name={icon || 'Bell'} size={size * 0.5} strokeWidth={2.2} />
    </span>
  );
}

/** Primary / secondary buttons in each platform's idiom. */
function Btn({ t, children, kind = 'primary', icon, full, small, style }: { t: Theme; children: ReactNode; kind?: 'primary' | 'tonal' | 'ghost' | 'outline'; icon?: string; full?: boolean; small?: boolean; style?: CSSProperties }) {
  const h = t.p === 'web' ? (small ? 32 : 40) : t.p === 'ios' ? (small ? 36 : 50) : small ? 40 : 48;
  const r = t.p === 'web' ? 10 : t.p === 'ios' ? (small ? 18 : 14) : h / 2;
  const tonalBg = t.p === 'android' ? (t.dark ? t.chip : M.sec) : t.p === 'ios' ? alpha(t.accent.startsWith('#') ? t.accent : IOS_BLUE, 0.12) : t.chip;
  const tonalInk = t.p === 'android' ? (t.dark ? t.chipInk : M.onSec) : t.p === 'ios' ? t.accent : t.chipInk;
  const s: CSSProperties =
    kind === 'primary'
      ? { background: t.accent, color: t.onAccent }
      : kind === 'tonal'
        ? { background: tonalBg, color: tonalInk }
        : kind === 'outline'
          ? { background: 'transparent', color: t.p === 'web' ? t.ink : t.accent, border: `1px solid ${t.p === 'android' ? t.faint : t.line}` }
          : { background: 'transparent', color: t.accent };
  return (
    <span className="inline-flex items-center justify-center" style={{ height: h, padding: `0 ${small ? 12 : 18}px`, borderRadius: r, gap: 6, fontSize: t.p === 'web' ? (small ? 13 : 14) : t.p === 'ios' ? (small ? 15 : 17) : 14, fontWeight: t.p === 'ios' ? 600 : 500, letterSpacing: t.p === 'android' ? 0.1 : 0, whiteSpace: 'nowrap', width: full ? '100%' : undefined, flexShrink: 0, ...s, ...style }}>
      {icon && <Icon name={icon} size={small ? 15 : 17} />}
      {children}
    </span>
  );
}

/** Small round check badge used by success / done states. */
function CheckBadge({ size = 64, color, ring = true }: { size?: number; color: string; ring?: boolean }) {
  return (
    <span className="relative grid place-items-center" style={{ width: size, height: size, borderRadius: '50%', background: color, color: '#fff', boxShadow: ring ? `0 0 0 ${size * 0.14}px ${alpha(color, 0.16)}, 0 0 0 ${size * 0.3}px ${alpha(color, 0.07)}` : undefined, flexShrink: 0 }}>
      <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </span>
  );
}

/** Deterministic confetti pieces (no randomness so renders are stable). */
function Confetti({ w, h, colors, count = 46 }: { w: number; h: number; colors: string[]; count?: number }) {
  const pieces = Array.from({ length: count }, (_, i) => {
    const x = (i * 73.13) % w;
    const y = ((i * 41.7) % (h * 0.62)) + 6;
    const rot = (i * 47) % 180;
    const c = colors[i % colors.length];
    const shape = i % 3;
    return { x, y, rot, c, shape, i };
  });
  return (
    <svg aria-hidden width={w} height={h} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {pieces.map((p) =>
        p.shape === 0 ? (
          <rect key={p.i} x={p.x} y={p.y} width={7} height={11} rx={1.5} fill={p.c} transform={`rotate(${p.rot} ${p.x} ${p.y})`} opacity={0.9} />
        ) : p.shape === 1 ? (
          <circle key={p.i} cx={p.x} cy={p.y} r={3.2} fill={p.c} opacity={0.85} />
        ) : (
          <path key={p.i} d={`M${p.x} ${p.y} q 4 -6 8 0 t 8 0`} stroke={p.c} strokeWidth={2.4} fill="none" strokeLinecap="round" transform={`rotate(${p.rot} ${p.x} ${p.y})`} />
        ),
      )}
    </svg>
  );
}

/** Ring that shows remaining time (0–1). */
function Ring({ size = 22, value, color, track, children, stroke = 2.5 }: { size?: number; value: number; color: string; track: string; children?: ReactNode; stroke?: number }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <span className="relative grid place-items-center" style={{ width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0, Math.min(1, value)))} strokeLinecap="round" />
      </svg>
      <span style={{ position: 'relative', fontSize: size * 0.42, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{children}</span>
    </span>
  );
}

function Bar({ value, color, track, h = 4, r }: { value: number; color: string; track: string; h?: number; r?: number }) {
  return (
    <span className="block overflow-hidden" style={{ height: h, borderRadius: r ?? h, background: track, width: '100%' }}>
      <span className="block" style={{ height: '100%', width: `${Math.max(0, Math.min(100, value))}%`, background: color, borderRadius: r ?? h }} />
    </span>
  );
}

/** M3 Expressive wavy progress (determinate) drawn as SVG. */
function WavyBar({ value, color, track, w = 280 }: { value: number; color: string; track: string; w?: number }) {
  const end = (w * Math.max(0, Math.min(100, value))) / 100;
  let d = 'M2 6';
  for (let x = 2; x < end; x += 2) d += ` L${x} ${6 + Math.sin(x / 4.2) * 3}`;
  return (
    <svg width={w} height={12} aria-hidden style={{ display: 'block' }}>
      <path d={d} stroke={color} strokeWidth={4} fill="none" strokeLinecap="round" />
      {end + 8 < w && <line x1={end + 8} y1={6} x2={w - 2} y2={6} stroke={track} strokeWidth={4} strokeLinecap="round" />}
      <circle cx={w - 3} cy={6} r={2} fill={color} />
    </svg>
  );
}

/* ================================================================== */
/* 1. Notification centre                                              */
/* ================================================================== */

/**
 * kinds: web-panel · web-ai · web-dark · ios-stack · ios-list · ios-summary · m3-shade · m3-inbox · m3-expressive
 * spec.items: `group::who::verb::target::snippet::time::unread(u)::color::icon` (icon = app icon for stacks)
 * spec.tabs: `All::12|Mentions::3`, spec.summary (AI digest text), spec.accent
 */
export function NotificationCenterR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-stack' : platform === 'android' ? 'm3-shade' : 'web-panel');
  const dark = kind === 'web-dark' || kind === 'ios-summary' || kind === 'm3-shade';
  const t = theme(platform, dark, str(spec, 'accent') || undefined);
  const items = recs(spec, 'items');
  const tabs = recs(spec, 'tabs');
  const summary = str(spec, 'summary');
  const groups = [...new Set(items.map((i) => i[0]))];
  const sentence = (i: string[]) => (
    <>
      <b style={{ fontWeight: 600 }}>{i[1]}</b> {i[2]} {i[3] && <b style={{ fontWeight: 600 }}>{i[3]}</b>}
    </>
  );

  /* ---------------- web ---------------- */
  if (platform === 'web') {
    const panel = (
      <div data-m="panel" className="flex flex-col overflow-hidden" style={{ borderRadius: 14, ...(kind === 'web-dark' ? glass(true) : { background: '#fff', border: `1px solid ${LINE}`, boxShadow: '0 24px 48px -12px rgba(16,24,40,0.18)' }) }}>
        <div className="flex items-center justify-between" style={{ padding: '14px 16px 4px' }}>
          <span style={{ fontSize: 16, fontWeight: 600 }}>Notifications</span>
          <span className="flex items-center" style={{ gap: 10, color: t.sub }}>
            <span data-m="mark-all" className="flex items-center" style={{ gap: 4, fontSize: 13, fontWeight: 500, color: t.accent }}>
              <Icon name="CheckCheck" size={15} /> Mark all as read
            </span>
            <Icon name="Settings" size={16} />
          </span>
        </div>
        <div data-m="tabs" role="tablist" className="flex" style={{ gap: 18, padding: '0 16px', borderBottom: `1px solid ${t.line}` }}>
          {tabs.map(([label, count], i) => (
            <span key={label} role="tab" aria-selected={i === 0} className="flex items-center" style={{ gap: 6, height: 38, fontSize: 13.5, fontWeight: 500, color: i === 0 ? t.ink : t.sub, borderBottom: `2px solid ${i === 0 ? t.ink : 'transparent'}` }}>
              {label}
              {count && <span style={{ fontSize: 11.5, fontWeight: 600, padding: '1px 6px', borderRadius: 999, background: i === 0 ? t.accent : t.chip, color: i === 0 ? t.onAccent : t.sub }}>{count}</span>}
            </span>
          ))}
        </div>
        {kind === 'web-ai' && summary && (
          <div data-m="ai-digest" style={{ margin: '12px 12px 2px', padding: '10px 12px', borderRadius: 12, background: 'linear-gradient(135deg, #eef2ff, #fdf2f8)', border: '1px solid #e0e7ff' }}>
            <div className="flex items-center" style={{ gap: 6, fontSize: 12, fontWeight: 600, color: '#4f46e5', marginBottom: 4 }}>
              <Icon name="Sparkles" size={13} /> Catch up · {items.filter((i) => i[6] === 'u').length} unread
            </div>
            <div style={{ fontSize: 13, lineHeight: 1.5, color: INK }}>
              {summary}
              <Caret color="#4f46e5" />
            </div>
          </div>
        )}
        {groups.map((g) => (
          <div key={g}>
            <div style={{ padding: '12px 16px 4px', fontSize: 11.5, fontWeight: 600, letterSpacing: 0.4, textTransform: 'uppercase', color: t.faint }}>{g}</div>
            {items
              .filter((i) => i[0] === g)
              .map((i, k) => (
                <div key={k} data-m="row" className="flex" style={{ gap: 12, padding: '10px 16px', background: i[6] === 'u' ? (t.dark ? 'rgba(139,157,255,0.06)' : '#f8faff') : 'transparent' }}>
                  <span className="relative shrink-0" style={{ width: 34, height: 34 }}>
                    <Avatar label={initials(i[1])} color={i[7]} size={34} />
                    {i[8] && (
                      <span className="absolute grid place-items-center" style={{ right: -3, bottom: -3, width: 17, height: 17, borderRadius: '50%', background: t.dark ? '#1b1f29' : '#fff', color: t.sub }}>
                        <Icon name={i[8]} size={11} strokeWidth={2.4} />
                      </span>
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div style={{ fontSize: 13.5, lineHeight: 1.4, color: t.ink }}>{sentence(i)}</div>
                    {i[4] && <div className="truncate" style={{ fontSize: 13, color: t.sub, marginTop: 3, paddingLeft: 8, borderLeft: `2px solid ${t.line}` }}>{i[4]}</div>}
                    <div style={{ fontSize: 12, color: t.faint, marginTop: 4 }}>{i[5]}</div>
                  </div>
                  {i[6] === 'u' && <span data-m="unread-dot" aria-label="Unread" style={{ width: 8, height: 8, borderRadius: '50%', background: t.accent, marginTop: 6, flexShrink: 0 }} />}
                </div>
              ))}
          </div>
        ))}
        <div style={{ padding: '10px 16px', borderTop: `1px solid ${t.line}`, fontSize: 13, fontWeight: 500, color: t.sub, textAlign: 'center' }}>View all notifications</div>
      </div>
    );
    return (
      <Canvas t={t} w={420} bg={kind === 'web-dark' ? AURORA_DARK : '#f9fafb'} pad={16}>
        <div className="flex items-center justify-end" style={{ gap: 8, marginBottom: 10 }}>
          <span className="relative grid place-items-center" style={{ width: 36, height: 36, borderRadius: 10, background: kind === 'web-dark' ? 'rgba(255,255,255,0.08)' : '#fff', border: `1px solid ${t.line}`, color: t.ink }}>
            <Icon name="Bell" size={17} />
            <span className="absolute" style={{ top: 7, right: 8, width: 8, height: 8, borderRadius: '50%', background: '#f04438', boxShadow: `0 0 0 2px ${kind === 'web-dark' ? '#14171f' : '#fff'}` }} />
          </span>
        </div>
        {panel}
      </Canvas>
    );
  }

  /* ---------------- iOS ---------------- */
  if (platform === 'ios') {
    if (kind === 'ios-list') {
      return (
        <Phone t={t} h={660}>
          <div className="flex items-center justify-end" style={{ padding: '4px 16px', height: 44, color: t.accent, fontSize: 17 }}>
            Mark All Read
          </div>
          <div style={{ padding: '0 16px', fontSize: 34, fontWeight: 700, letterSpacing: 0.4 }}>Activity</div>
          <div data-m="segmented" className="flex" style={{ margin: '10px 16px 4px', padding: 2, borderRadius: 9, background: 'rgba(118,118,128,0.12)' }}>
            {tabs.map(([label, count], i) => (
              <span key={label} className="flex flex-1 items-center justify-center" style={{ height: 28, borderRadius: 7, fontSize: 13, fontWeight: i === 0 ? 600 : 500, background: i === 0 ? '#fff' : 'transparent', boxShadow: i === 0 ? '0 3px 8px rgba(0,0,0,0.12), 0 3px 1px rgba(0,0,0,0.04)' : undefined }}>
                {label}
                {count ? ` (${count})` : ''}
              </span>
            ))}
          </div>
          <div className="flex-1 overflow-hidden">
            {groups.map((g) => (
              <div key={g}>
                <div style={{ padding: '18px 32px 6px', fontSize: 13, color: t.sub, textTransform: 'uppercase' }}>{g}</div>
                <div style={{ margin: '0 16px', borderRadius: 12, background: '#fff', overflow: 'hidden' }}>
                  {items
                    .filter((i) => i[0] === g)
                    .map((i, k, arr) => (
                      <div key={k} data-m="row" className="relative flex" style={{ gap: 12, padding: '11px 14px 11px 22px' }}>
                        {i[6] === 'u' && <span aria-label="Unread" className="absolute" style={{ left: 8, top: 26, width: 8, height: 8, borderRadius: '50%', background: t.accent }} />}
                        <Avatar label={initials(i[1])} color={i[7]} size={38} />
                        <div className="min-w-0 flex-1" style={{ borderBottom: k < arr.length - 1 ? `0.5px solid ${IOS_SEP}` : 'none', paddingBottom: 10, marginBottom: -11 }}>
                          <div className="flex justify-between" style={{ gap: 8 }}>
                            <span style={{ fontSize: 15, lineHeight: 1.35 }}>{sentence(i)}</span>
                            <span style={{ fontSize: 13, color: t.sub, whiteSpace: 'nowrap' }}>{i[5]}</span>
                          </div>
                          {i[4] && <div className="truncate" style={{ fontSize: 15, color: t.sub, marginTop: 2 }}>{i[4]}</div>}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </Phone>
      );
    }
    // Lock-screen stacks
    const night = kind === 'ios-summary';
    return (
      <Phone t={t} h={680} bg={night ? WALLPAPER_NIGHT : WALLPAPER} light>
        <div className="flex flex-col items-center" style={{ color: '#fff', marginTop: 6 }}>
          <Icon name="Lock" size={16} />
          <div style={{ fontSize: 18, fontWeight: 600, marginTop: 6, opacity: 0.9 }}>Tuesday 27 October</div>
          <div style={{ fontSize: 88, fontWeight: 700, lineHeight: 1, letterSpacing: -2, opacity: 0.92 }}>9:41</div>
        </div>
        <div className="flex flex-1 flex-col justify-end" style={{ padding: '0 10px 18px', gap: 8 }}>
          {night && summary && (
            <div data-m="summary" style={{ ...glass(true), borderRadius: 22, padding: '12px 14px', color: '#fff' }}>
              <div className="flex items-center justify-between" style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', marginBottom: 4 }}>
                <span className="flex items-center" style={{ gap: 6, fontWeight: 600 }}>
                  <Icon name="Sparkles" size={14} /> Summary
                </span>
                <span>{items.length} notifications</span>
              </div>
              <div style={{ fontSize: 15, lineHeight: 1.38 }}>{summary}</div>
            </div>
          )}
          <div className="flex items-center justify-between" style={{ color: '#fff', padding: '0 6px', fontSize: 20, fontWeight: 700 }}>
            Notification Centre
            <span className="grid place-items-center" style={{ width: 26, height: 26, borderRadius: '50%', ...glass(true), fontSize: 12 }}>
              <Icon name="X" size={14} />
            </span>
          </div>
          {items.slice(0, night ? 2 : 3).map((i, k) => {
            const stacked = k === 0;
            return (
              <div key={k} className="relative" style={{ paddingBottom: stacked ? 14 : 0 }}>
                {stacked && (
                  <>
                    <div className="absolute" style={{ left: 18, right: 18, bottom: 0, height: 22, borderRadius: 18, ...glass(night), opacity: 0.6 }} />
                    <div className="absolute" style={{ left: 9, right: 9, bottom: 6, height: 22, borderRadius: 20, ...glass(night), opacity: 0.8 }} />
                  </>
                )}
                <div data-m="notification" className="relative flex" style={{ gap: 10, padding: '12px 14px', borderRadius: 22, ...glass(night), color: night ? '#fff' : '#000' }}>
                  <AppIcon icon={i[8]} color={i[7]} size={38} radius={9} />
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between" style={{ gap: 6 }}>
                      <span className="truncate" style={{ fontSize: 15, fontWeight: 600 }}>{i[1]}</span>
                      <span style={{ fontSize: 13, opacity: 0.6, whiteSpace: 'nowrap' }}>{i[5]}</span>
                    </div>
                    <div style={{ fontSize: 15, lineHeight: 1.3 }}>
                      {i[2]} {i[3]}
                    </div>
                    {i[4] && <div className="truncate" style={{ fontSize: 15, opacity: 0.7 }}>{i[4]}</div>}
                  </div>
                </div>
              </div>
            );
          })}
          <div className="flex justify-center" style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: 500 }}>
            {items.length > 3 ? `${items.length - (night ? 2 : 3)} more notifications` : 'No older notifications'}
          </div>
        </div>
        <div className="mx-auto" style={{ width: 134, height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.85)', marginBottom: 8 }} />
      </Phone>
    );
  }

  /* ---------------- Android ---------------- */
  if (kind === 'm3-shade') {
    const tiles: [string, string, boolean][] = [
      ['Wifi', 'Home-5G', true],
      ['Bluetooth', 'Pixel Buds', true],
      ['BellOff', 'Do not disturb', false],
      ['Moon', 'Dark theme', true],
    ];
    return (
      <Phone t={t} h={680} bg="#0f0d13" light>
        <div style={{ padding: '4px 14px 10px' }}>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 8 }}>
            {tiles.map(([ic, label, on]) => (
              <span key={label} className="flex items-center" style={{ gap: 10, height: 60, padding: '0 14px', borderRadius: on ? 30 : 20, background: on ? '#d0bcff' : '#2b2930', color: on ? '#381e72' : '#e6e0e9' }}>
                <Icon name={ic} size={20} />
                <span className="truncate" style={{ fontSize: 14, fontWeight: 500 }}>{label}</span>
              </span>
            ))}
          </div>
          <div style={{ height: 4, width: 36, borderRadius: 2, background: '#49454f', margin: '12px auto 0' }} />
        </div>
        <div className="flex flex-1 flex-col" style={{ padding: '0 10px', gap: 3 }}>
          {items.slice(0, 3).map((i, k, arr) => (
            <div key={k} data-m="notification" style={{ background: '#2b2930', padding: '14px 16px', borderTopLeftRadius: k === 0 ? 28 : 6, borderTopRightRadius: k === 0 ? 28 : 6, borderBottomLeftRadius: k === arr.length - 1 ? 28 : 6, borderBottomRightRadius: k === arr.length - 1 ? 28 : 6 }}>
              <div className="flex" style={{ gap: 12 }}>
                <AppIcon icon={i[8]} color={i[7]} size={36} radius={18} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center" style={{ gap: 6, fontSize: 12.5, color: '#cac4d0' }}>
                    <span className="truncate">{i[1]}</span>· <span>{i[5]}</span>
                    {i[6] === 'u' && <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#d0bcff' }} />}
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 500, color: '#e6e0e9', marginTop: 2 }}>
                    {i[2]} {i[3]}
                  </div>
                  {i[4] && <div className="truncate" style={{ fontSize: 14, color: '#cac4d0' }}>{i[4]}</div>}
                  {k === 0 && (
                    <div className="flex" style={{ gap: 8, marginTop: 10 }}>
                      <span style={{ height: 32, padding: '0 14px', borderRadius: 16, background: '#4a4458', color: '#e8def8', fontSize: 13.5, fontWeight: 500, display: 'inline-flex', alignItems: 'center' }}>Reply</span>
                      <span style={{ height: 32, padding: '0 14px', borderRadius: 16, background: '#4a4458', color: '#e8def8', fontSize: 13.5, fontWeight: 500, display: 'inline-flex', alignItems: 'center' }}>Mark as read</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          <div className="flex justify-between" style={{ marginTop: 10, padding: '0 4px' }}>
            <span style={{ height: 36, padding: '0 16px', borderRadius: 18, border: '1px solid #938f99', color: '#e6e0e9', fontSize: 14, fontWeight: 500, display: 'inline-flex', alignItems: 'center' }}>History</span>
            <span style={{ height: 36, padding: '0 16px', borderRadius: 18, background: '#d0bcff', color: '#381e72', fontSize: 14, fontWeight: 500, display: 'inline-flex', alignItems: 'center' }}>Clear all</span>
          </div>
        </div>
      </Phone>
    );
  }
  const expressive = kind === 'm3-expressive';
  return (
    <Phone t={t} h={680}>
      <div className="flex items-center" style={{ height: 64, padding: '0 8px 0 4px', gap: 4 }}>
        <span className="grid place-items-center" style={{ width: 48, height: 48 }}>
          <Icon name="ArrowLeft" size={22} />
        </span>
        <span className="flex-1" style={{ fontSize: expressive ? 0 : 22 }}>{expressive ? '' : 'Notifications'}</span>
        <span data-m="mark-all" className="grid place-items-center" aria-label="Mark all as read" style={{ width: 48, height: 48, color: t.sub }}>
          <Icon name="CheckCheck" size={22} />
        </span>
        <span className="grid place-items-center" style={{ width: 48, height: 48, color: t.sub }}>
          <Icon name="EllipsisVertical" size={22} />
        </span>
      </div>
      {expressive ? (
        <>
          <div style={{ padding: '0 20px 12px', fontSize: 36, fontWeight: 500, lineHeight: 1.1, letterSpacing: -0.5 }}>Notifications</div>
          <div className="flex" style={{ gap: 8, padding: '0 16px 12px' }}>
            {tabs.map(([label, count], i) => (
              <span key={label} className="flex items-center" style={{ gap: 6, height: 36, padding: '0 16px', borderRadius: i === 0 ? 18 : 10, background: i === 0 ? t.accent : 'transparent', color: i === 0 ? '#fff' : t.sub, border: i === 0 ? 'none' : `1px solid ${t.line}`, fontSize: 14, fontWeight: 500 }}>
                {i === 0 && <Icon name="Check" size={16} />}
                {label}
                {count && ` ${count}`}
              </span>
            ))}
          </div>
        </>
      ) : (
        <div role="tablist" className="flex" style={{ borderBottom: `1px solid ${M.schh}` }}>
          {tabs.map(([label, count], i) => (
            <span key={label} role="tab" aria-selected={i === 0} className="flex flex-1 flex-col items-center justify-end" style={{ height: 48, color: i === 0 ? t.accent : t.sub, fontSize: 14, fontWeight: 500 }}>
              <span className="flex items-center" style={{ gap: 6, paddingBottom: 13 }}>
                {label}
                {count && <span style={{ minWidth: 16, height: 16, padding: '0 4px', borderRadius: 8, background: M.error, color: '#fff', fontSize: 11, display: 'grid', placeItems: 'center' }}>{count}</span>}
              </span>
              <span style={{ height: 3, width: 56, borderRadius: '3px 3px 0 0', background: i === 0 ? t.accent : 'transparent' }} />
            </span>
          ))}
        </div>
      )}
      <div className="flex-1 overflow-hidden" style={{ padding: expressive ? '0 12px' : 0 }}>
        {groups.map((g) => (
          <div key={g}>
            <div style={{ padding: expressive ? '10px 8px 8px' : '16px 16px 6px', fontSize: 14, fontWeight: 500, color: expressive ? t.accent : t.sub }}>{g}</div>
            <div className="flex flex-col" style={{ gap: expressive ? 3 : 0 }}>
              {items
                .filter((i) => i[0] === g)
                .map((i, k, arr) => {
                  const u = i[6] === 'u';
                  const r = expressive ? { borderTopLeftRadius: k === 0 ? 28 : 8, borderTopRightRadius: k === 0 ? 28 : 8, borderBottomLeftRadius: k === arr.length - 1 ? 28 : 8, borderBottomRightRadius: k === arr.length - 1 ? 28 : 8 } : {};
                  return (
                    <div key={k} data-m="row" className="flex" style={{ gap: 14, padding: '12px 16px', background: expressive ? (u ? M.primCont : M.sc) : u ? alpha(M.primary, 0.06) : 'transparent', ...r }}>
                      <Avatar label={initials(i[1])} color={i[7]} size={40} />
                      <div className="min-w-0 flex-1">
                        <div style={{ fontSize: 15, lineHeight: 1.35, color: expressive && u ? M.onPrimCont : t.ink }}>{sentence(i)}</div>
                        {i[4] && <div className="truncate" style={{ fontSize: 14, color: t.sub, marginTop: 2 }}>{i[4]}</div>}
                        <div style={{ fontSize: 12, color: t.sub, marginTop: 3 }}>{i[5]}</div>
                      </div>
                      {u && <span aria-label="Unread" style={{ width: 10, height: 10, borderRadius: '50%', background: t.accent, marginTop: 6, flexShrink: 0 }} />}
                    </div>
                  );
                })}
            </div>
          </div>
        ))}
      </div>
      {expressive && (
        <div className="absolute" style={{ right: 16, bottom: 20 }}>
          <span className="flex items-center" style={{ gap: 10, height: 56, padding: '0 20px', borderRadius: 16, background: M.primCont, color: M.onPrimCont, fontSize: 16, fontWeight: 500, boxShadow: '0 4px 10px rgba(0,0,0,0.15)' }}>
            <Icon name="CheckCheck" size={22} /> Mark all read
          </span>
        </div>
      )}
    </Phone>
  );
}

/* ================================================================== */
/* 2. Callout                                                          */
/* ================================================================== */

type Tone = 'tip' | 'note' | 'warning' | 'danger' | 'ai' | 'success';
const TONE_ICON: Record<Tone, string> = { tip: 'Lightbulb', note: 'Info', warning: 'TriangleAlert', danger: 'OctagonAlert', ai: 'Sparkles', success: 'CircleCheck' };

function tonePal(t: Theme, tone: Tone): { bg: string; border: string; ink: string; icon: string; title: string } {
  if (t.p === 'android') {
    const m: Record<Tone, [string, string, string]> = {
      tip: [M.primCont, M.onPrimCont, M.primary],
      note: [M.sch, M.onSurface, M.onVar],
      warning: ['#ffdcbe', '#2c1600', '#8a5100'],
      danger: [M.errCont, M.onErrCont, M.error],
      ai: [M.tertCont, M.onTertCont, '#7d5260'],
      success: ['#c4eed0', '#00210b', '#146c2e'],
    };
    const [bg, ink, icon] = m[tone];
    return { bg, border: 'transparent', ink, icon, title: ink };
  }
  const base: Record<Tone, string> = { tip: t.p === 'ios' ? '#34c759' : '#12b76a', note: t.p === 'ios' ? IOS_BLUE : '#2e90fa', warning: t.p === 'ios' ? '#ff9500' : '#f79009', danger: t.p === 'ios' ? '#ff3b30' : '#f04438', ai: '#7c3aed', success: '#12b76a' };
  const c = base[tone];
  const deep: Record<Tone, string> = { tip: '#05603a', note: '#1849a9', warning: '#93370d', danger: '#912018', ai: '#5b21b6', success: '#05603a' };
  return { bg: alpha(c, 0.08), border: alpha(c, 0.28), ink: t.p === 'ios' ? '#000' : '#344054', icon: c, title: deep[tone] };
}

/**
 * kinds: web-stack · web-notion · web-ai · ios-inset · ios-glass · ios-tip · m3-tonal · m3-expressive · m3-inline
 * spec.items: `tone::title::body` (tone = tip|note|warning|danger|ai|success); spec.heading, spec.lead (doc context);
 * spec.sources (`|` list, ai citations), spec.action
 */
export function CalloutR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-inset' : platform === 'android' ? 'm3-tonal' : 'web-stack');
  const t = theme(platform, false, str(spec, 'accent') || undefined);
  const items = recs(spec, 'items').map(([tone, title, body]) => ({ tone: (tone || 'note') as Tone, title, body }));
  const heading = str(spec, 'heading');
  const lead = str(spec, 'lead');
  const sources = pipes(spec, 'sources');
  const action = str(spec, 'action');

  if (platform === 'web') {
    if (kind === 'web-notion') {
      const bgs: Record<Tone, string> = { tip: '#edf3ec', note: '#f1f1ef', warning: '#fbf3db', danger: '#fdebec', ai: '#f4f0f7', success: '#edf3ec' };
      const ics: Record<Tone, string> = { tip: '#448361', note: '#787774', warning: '#cb912f', danger: '#d44c47', ai: '#9065b0', success: '#448361' };
      return (
        <Canvas t={t} w={460} pad={28}>
          {heading && <div style={{ fontSize: 26, fontWeight: 700, color: '#37352f', marginBottom: 6, letterSpacing: -0.3 }}>{heading}</div>}
          {lead && <p style={{ fontSize: 15, lineHeight: 1.6, color: '#37352f', margin: '0 0 12px' }}>{lead}</p>}
          <div className="flex flex-col" style={{ gap: 8 }}>
            {items.map((c, i) => (
              <div key={i} data-m="callout" role="note" className="flex" style={{ gap: 10, padding: '14px 16px 14px 12px', borderRadius: 4, background: bgs[c.tone] }}>
                <span style={{ color: ics[c.tone], marginTop: 1 }}>
                  <Icon name={TONE_ICON[c.tone]} size={19} />
                </span>
                <div style={{ fontSize: 15, lineHeight: 1.55, color: '#37352f' }}>
                  {c.title && <b style={{ fontWeight: 600 }}>{c.title} </b>}
                  {c.body}
                </div>
              </div>
            ))}
          </div>
        </Canvas>
      );
    }
    if (kind === 'web-ai') {
      const c = items[0] ?? { tone: 'ai' as Tone, title: 'Summary', body: '' };
      return (
        <Canvas t={t} w={460} pad={24}>
          {heading && <div style={{ fontSize: 22, fontWeight: 600, marginBottom: 12, letterSpacing: -0.2 }}>{heading}</div>}
          <div data-m="callout" role="note" style={{ padding: 1, borderRadius: 14, background: 'linear-gradient(135deg, #a78bfa, #f0abfc 50%, #93c5fd)' }}>
            <div style={{ borderRadius: 13, background: 'linear-gradient(180deg, #faf7ff, #fff)', padding: '14px 16px' }}>
              <div className="flex items-center justify-between" style={{ marginBottom: 6 }}>
                <span className="flex items-center" style={{ gap: 6, fontSize: 13, fontWeight: 600, color: '#6d28d9' }}>
                  <Icon name="Sparkles" size={15} /> {c.title}
                </span>
                <span style={{ fontSize: 11.5, color: SUB }}>Generated by AI · may be inaccurate</span>
              </div>
              <div style={{ fontSize: 14, lineHeight: 1.6, color: '#344054' }}>
                {c.body}{' '}
                {sources.map((_, i) => (
                  <span key={i} style={{ display: 'inline-grid', placeItems: 'center', minWidth: 18, height: 18, padding: '0 4px', marginRight: 3, borderRadius: 5, background: '#ede9fe', color: '#6d28d9', fontSize: 11, fontWeight: 600, verticalAlign: 1 }}>{i + 1}</span>
                ))}
              </div>
              {sources.length > 0 && (
                <div className="flex flex-wrap" style={{ gap: 6, marginTop: 10 }}>
                  {sources.map((s, i) => (
                    <span key={i} className="flex items-center" style={{ gap: 5, height: 26, padding: '0 9px', borderRadius: 8, border: `1px solid ${LINE}`, background: '#fff', fontSize: 12, color: '#475467' }}>
                      <b style={{ color: '#6d28d9' }}>{i + 1}</b> {s}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
          {items.slice(1).map((x, i) => {
            const p = tonePal(t, x.tone);
            return (
              <div key={i} role="note" className="flex" style={{ gap: 10, marginTop: 10, padding: '10px 12px', borderRadius: 10, background: p.bg, border: `1px solid ${p.border}` }}>
                <span style={{ color: p.icon }}><Icon name={TONE_ICON[x.tone]} size={17} /></span>
                <span style={{ fontSize: 13.5, lineHeight: 1.5, color: p.ink }}><b style={{ color: p.title }}>{x.title}</b> {x.body}</span>
              </div>
            );
          })}
        </Canvas>
      );
    }
    return (
      <Canvas t={t} w={460} pad={24}>
        {heading && <div style={{ fontSize: 22, fontWeight: 600, marginBottom: 6, letterSpacing: -0.2 }}>{heading}</div>}
        {lead && <p style={{ fontSize: 14.5, lineHeight: 1.6, color: '#475467', margin: '0 0 14px' }}>{lead}</p>}
        <div className="flex flex-col" style={{ gap: 12 }}>
          {items.map((c, i) => {
            const p = tonePal(t, c.tone);
            return (
              <div key={i} data-m="callout" role={c.tone === 'danger' || c.tone === 'warning' ? 'alert' : 'note'} className="flex" style={{ gap: 12, padding: '12px 14px', borderRadius: 10, background: p.bg, border: `1px solid ${p.border}` }}>
                <span className="grid place-items-center" style={{ width: 22, height: 22, color: p.icon, flexShrink: 0 }}>
                  <Icon name={TONE_ICON[c.tone]} size={18} />
                </span>
                <div className="min-w-0">
                  <div style={{ fontSize: 14, fontWeight: 600, color: p.title }}>{c.title}</div>
                  <div style={{ fontSize: 14, lineHeight: 1.55, color: p.ink, marginTop: 2 }}>{c.body}</div>
                </div>
              </div>
            );
          })}
        </div>
        {action && (
          <div style={{ marginTop: 14, fontSize: 13, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', background: '#0f1320', color: '#e2e8f0', padding: '10px 12px', borderRadius: 10 }}>{action}</div>
        )}
      </Canvas>
    );
  }

  if (platform === 'ios') {
    if (kind === 'ios-glass') {
      return (
        <Phone t={t} h={600} bg="linear-gradient(180deg, #2b6f8f 0%, #5aa6b8 38%, #e9c08b 72%, #c46b4a 100%)" light>
          <div className="flex items-center justify-between" style={{ padding: '6px 16px' }}>
            <span className="grid place-items-center" style={{ width: 44, height: 44, borderRadius: 22, ...glass(true), color: '#fff' }}><Icon name="ChevronLeft" size={22} /></span>
            <span className="grid place-items-center" style={{ width: 44, height: 44, borderRadius: 22, ...glass(true), color: '#fff' }}><Icon name="Share" size={19} /></span>
          </div>
          <div style={{ padding: '120px 20px 0', color: '#fff' }}>
            <div style={{ fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.6, opacity: 0.85 }}>{lead || 'Day 3 · Coastal walk'}</div>
            <div style={{ fontSize: 34, fontWeight: 700, lineHeight: 1.1, marginTop: 4, textShadow: '0 2px 12px rgba(0,0,0,0.25)' }}>{heading}</div>
          </div>
          <div className="flex flex-col" style={{ gap: 10, padding: '18px 14px 0' }}>
            {items.map((c, i) => {
              const p = tonePal(t, c.tone);
              return (
                <div key={i} data-m="callout" role="note" className="flex" style={{ gap: 12, padding: '14px 16px', borderRadius: 24, ...glass(false) }}>
                  <span className="grid place-items-center" style={{ width: 32, height: 32, borderRadius: 16, background: p.icon, color: '#fff', flexShrink: 0 }}><Icon name={TONE_ICON[c.tone]} size={17} /></span>
                  <div className="min-w-0">
                    <div style={{ fontSize: 17, fontWeight: 600 }}>{c.title}</div>
                    <div style={{ fontSize: 15, lineHeight: 1.35, color: 'rgba(0,0,0,0.7)', marginTop: 2 }}>{c.body}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Phone>
      );
    }
    if (kind === 'ios-tip') {
      const c = items[0] ?? { tone: 'tip' as Tone, title: '', body: '' };
      return (
        <Phone t={t} h={560} bg="#fff">
          <div className="flex items-center justify-between" style={{ padding: '0 16px', height: 44 }}>
            <span style={{ color: t.accent, fontSize: 17 }}>Notes</span>
            <span className="flex" style={{ gap: 18, color: t.accent }}><Icon name="Share" size={20} /><Icon name="Ellipsis" size={22} /></span>
          </div>
          <div style={{ padding: '6px 20px', fontSize: 28, fontWeight: 700 }}>{heading}</div>
          <div style={{ padding: '0 20px', fontSize: 17, lineHeight: 1.45, color: '#000' }}>{lead}</div>
          <div data-m="tip" role="note" className="relative" style={{ margin: '18px 16px 0', padding: '14px 16px', borderRadius: 18, background: '#f2f2f7' }}>
            <div className="flex" style={{ gap: 12 }}>
              <span style={{ color: t.accent, marginTop: 2 }}><Icon name={TONE_ICON[c.tone]} size={28} /></span>
              <div className="min-w-0 flex-1">
                <div style={{ fontSize: 17, fontWeight: 600 }}>{c.title}</div>
                <div style={{ fontSize: 15, lineHeight: 1.35, color: t.sub, marginTop: 2 }}>{c.body}</div>
                {action && <div style={{ marginTop: 10, paddingTop: 10, borderTop: `0.5px solid ${IOS_SEP}`, fontSize: 17, color: t.accent }}>{action}</div>}
              </div>
              <span style={{ color: t.faint }}><Icon name="X" size={18} /></span>
            </div>
          </div>
          {items.slice(1).map((x, i) => (
            <div key={i} style={{ margin: '12px 20px 0', fontSize: 13, lineHeight: 1.4, color: t.sub }} className="flex">
              <span style={{ marginRight: 6, color: tonePal(t, x.tone).icon }}><Icon name={TONE_ICON[x.tone]} size={14} /></span>
              <span><b style={{ fontWeight: 600 }}>{x.title}</b> {x.body}</span>
            </div>
          ))}
        </Phone>
      );
    }
    return (
      <Phone t={t} h={600}>
        <div className="flex items-center" style={{ padding: '0 8px', height: 44, color: t.accent, fontSize: 17 }}>
          <Icon name="ChevronLeft" size={26} /> Settings
        </div>
        <div style={{ padding: '0 16px 6px', fontSize: 34, fontWeight: 700 }}>{heading}</div>
        {items.map((c, i) => {
          const p = tonePal(t, c.tone);
          return (
            <div key={i}>
              <div data-m="callout" role="note" className="flex" style={{ gap: 12, margin: '14px 16px 0', padding: '12px 16px', borderRadius: 12, background: '#fff' }}>
                <span className="grid place-items-center" style={{ width: 30, height: 30, borderRadius: 7, background: p.icon, color: '#fff', flexShrink: 0 }}><Icon name={TONE_ICON[c.tone]} size={18} /></span>
                <div className="min-w-0">
                  <div style={{ fontSize: 17, fontWeight: 600 }}>{c.title}</div>
                  <div style={{ fontSize: 15, lineHeight: 1.35, color: t.sub, marginTop: 2 }}>{c.body}</div>
                  {i === 0 && action && <div style={{ fontSize: 17, color: t.accent, marginTop: 8 }}>{action}</div>}
                </div>
              </div>
            </div>
          );
        })}
        {lead && <div style={{ padding: '8px 32px', fontSize: 13, lineHeight: 1.4, color: t.sub }}>{lead}</div>}
      </Phone>
    );
  }

  // Android
  if (kind === 'm3-expressive') {
    return (
      <Phone t={t} h={620}>
        <div style={{ padding: '18px 20px 8px', fontSize: 32, fontWeight: 500, lineHeight: 1.15, letterSpacing: -0.3 }}>{heading}</div>
        {lead && <div style={{ padding: '0 20px 12px', fontSize: 16, lineHeight: 1.5, color: t.sub }}>{lead}</div>}
        <div className="flex flex-col" style={{ gap: 4, padding: '0 16px' }}>
          {items.map((c, i, arr) => {
            const p = tonePal(t, c.tone);
            return (
              <div key={i} data-m="callout" role="note" className="flex" style={{ gap: 16, padding: 18, background: p.bg, borderTopLeftRadius: i === 0 ? 32 : 10, borderTopRightRadius: i === 0 ? 32 : 10, borderBottomLeftRadius: i === arr.length - 1 ? 32 : 10, borderBottomRightRadius: i === arr.length - 1 ? 32 : 10 }}>
                <span className="grid place-items-center" style={{ width: 48, height: 48, borderRadius: i % 2 ? 16 : 24, background: p.icon, color: '#fff', flexShrink: 0 }}><Icon name={TONE_ICON[c.tone]} size={24} /></span>
                <div className="min-w-0">
                  <div style={{ fontSize: 18, fontWeight: 600, color: p.title }}>{c.title}</div>
                  <div style={{ fontSize: 15, lineHeight: 1.45, color: p.ink, marginTop: 2, opacity: 0.85 }}>{c.body}</div>
                </div>
              </div>
            );
          })}
        </div>
        {action && <div style={{ padding: '16px 16px 0' }}><Btn t={t} icon="ArrowRight">{action}</Btn></div>}
      </Phone>
    );
  }
  if (kind === 'm3-inline') {
    return (
      <Phone t={t} h={620}>
        <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 4 }}>
          <span className="grid place-items-center" style={{ width: 48, height: 48 }}><Icon name="ArrowLeft" size={22} /></span>
          <span className="flex-1 truncate" style={{ fontSize: 16, fontWeight: 500 }}>{str(spec, 'app', 'Help centre')}</span>
          <span className="grid place-items-center" style={{ width: 48, height: 48 }}><Icon name="Bookmark" size={22} /></span>
        </div>
        <div style={{ padding: '4px 20px' }}>
          <div style={{ fontSize: 24, lineHeight: 1.25 }}>{heading}</div>
          <p style={{ fontSize: 16, lineHeight: 1.55, color: t.sub, margin: '10px 0' }}>{lead}</p>
          {items.map((c, i) => {
            const p = tonePal(t, c.tone);
            return (
              <div key={i} data-m="callout" role="note" style={{ margin: '12px 0', padding: '14px 16px', borderRadius: 16, border: `1px solid ${M.outlineVar}`, background: M.surface, borderLeft: `4px solid ${p.icon}` }}>
                <div className="flex items-center" style={{ gap: 8, fontSize: 14, fontWeight: 600, color: p.icon, letterSpacing: 0.1 }}>
                  <Icon name={TONE_ICON[c.tone]} size={18} /> {c.title}
                </div>
                <div style={{ fontSize: 15, lineHeight: 1.5, color: t.ink, marginTop: 6 }}>{c.body}</div>
              </div>
            );
          })}
        </div>
      </Phone>
    );
  }
  return (
    <Phone t={t} h={600}>
      <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 4 }}>
        <span className="grid place-items-center" style={{ width: 48, height: 48 }}><Icon name="ArrowLeft" size={22} /></span>
        <span style={{ fontSize: 22 }}>{heading}</span>
      </div>
      {lead && <div style={{ padding: '0 16px 8px', fontSize: 14, lineHeight: 1.45, color: t.sub }}>{lead}</div>}
      <div className="flex flex-col" style={{ gap: 12, padding: '4px 16px' }}>
        {items.map((c, i) => {
          const p = tonePal(t, c.tone);
          return (
            <div key={i} data-m="callout" role="note" className="flex" style={{ gap: 14, padding: 16, borderRadius: 16, background: p.bg }}>
              <span style={{ color: p.icon, marginTop: 1 }}><Icon name={TONE_ICON[c.tone]} size={24} /></span>
              <div className="min-w-0 flex-1">
                <div style={{ fontSize: 16, fontWeight: 500, color: p.title }}>{c.title}</div>
                <div style={{ fontSize: 14, lineHeight: 1.45, color: p.ink, marginTop: 2 }}>{c.body}</div>
                {i === 0 && action && <div style={{ marginTop: 8 }}><span style={{ fontSize: 14, fontWeight: 500, color: p.icon }}>{action}</span></div>}
              </div>
            </div>
          );
        })}
      </div>
    </Phone>
  );
}

/* ================================================================== */
/* 3. Success state                                                    */
/* ================================================================== */

/** M3 Expressive "cookie" shape (scalloped circle). */
function Scallop({ size, color, n = 9, depth = 0.07, children }: { size: number; color: string; n?: number; depth?: number; children?: ReactNode }) {
  const R = size / 2;
  let d = '';
  for (let k = 0; k <= 360; k += 3) {
    const a = (k * Math.PI) / 180;
    const r = R * (1 - depth) + R * depth * Math.cos(n * a);
    d += `${k === 0 ? 'M' : 'L'}${(R + r * Math.cos(a)).toFixed(2)} ${(R + r * Math.sin(a)).toFixed(2)} `;
  }
  return (
    <span className="relative grid place-items-center" style={{ width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ position: 'absolute', inset: 0 }} aria-hidden>
        <path d={`${d}Z`} fill={color} />
      </svg>
      <span style={{ position: 'relative', display: 'grid', placeItems: 'center' }}>{children}</span>
    </span>
  );
}
const CHECK_SVG = (s: number, c = 'currentColor') => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
const CONFETTI = ['#f04438', '#f79009', '#12b76a', '#2e90fa', '#7a5af8', '#ee46bc', '#fdb022'];

/**
 * kinds: web-payment · web-confetti · web-bento · ios-sheet · ios-confetti · ios-glass · m3-screen · m3-confetti · m3-dialog
 * spec: title, body, amount, rows (`label::value`), primary, secondary, steps (`icon::title::sub`), accent
 */
export function SuccessStateR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-sheet' : platform === 'android' ? 'm3-screen' : 'web-payment');
  const t = theme(platform, false, str(spec, 'accent') || undefined);
  const title = str(spec, 'title', 'Payment sent');
  const body = str(spec, 'body');
  const amount = str(spec, 'amount');
  const rows = recs(spec, 'rows');
  const steps = recs(spec, 'steps');
  const primary = str(spec, 'primary', 'Done');
  const secondary = str(spec, 'secondary');
  const good = t.p === 'android' ? '#146c2e' : t.good;

  const summary = (bg: string, line: string, fs = 14, r = 12) =>
    rows.length > 0 && (
      <div data-m="summary" style={{ width: '100%', borderRadius: r, background: bg, padding: '4px 14px' }}>
        {rows.map(([l, v], i) => (
          <div key={i} className="flex justify-between" style={{ gap: 12, padding: '9px 0', borderTop: i ? `1px solid ${line}` : 'none', fontSize: fs }}>
            <span style={{ color: t.sub, whiteSpace: 'nowrap' }}>{l}</span>
            <span className="truncate" style={{ fontWeight: 500, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{v}</span>
          </div>
        ))}
      </div>
    );

  if (platform === 'web') {
    if (kind === 'web-bento') {
      return (
        <Canvas t={t} w={460} pad={24} bg="#fcfcfd">
          <div className="flex items-center" style={{ gap: 10 }}>
            <CheckBadge size={30} color={t.accent} ring={false} />
            <span style={{ fontSize: 13, fontWeight: 600, color: t.accent }}>Workspace ready</span>
          </div>
          <div style={{ fontSize: 34, fontWeight: 700, lineHeight: 1.05, letterSpacing: -1, marginTop: 12 }}>{title}</div>
          {body && <div style={{ fontSize: 14.5, color: t.sub, marginTop: 8, lineHeight: 1.5 }}>{body}</div>}
          <div data-m="bento" className="grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 10, marginTop: 18 }}>
            {steps.map(([ic, s, sub], i) => (
              <div key={i} style={{ gridColumn: i === 0 ? 'span 2' : undefined, padding: 14, borderRadius: 16, background: i === 0 ? t.accent : '#fff', color: i === 0 ? '#fff' : t.ink, border: i === 0 ? 'none' : `1px solid ${LINE}`, minHeight: i === 0 ? 0 : 108 }} className="flex flex-col justify-between">
                <span className="grid place-items-center" style={{ width: 34, height: 34, borderRadius: 10, background: i === 0 ? 'rgba(255,255,255,0.18)' : t.chip, color: i === 0 ? '#fff' : t.accent }}><Icon name={ic} size={18} /></span>
                <div style={{ marginTop: 10 }}>
                  <div className="flex items-center justify-between" style={{ fontSize: 15, fontWeight: 600 }}>{s}{i === 0 && <Icon name="ArrowRight" size={17} />}</div>
                  <div style={{ fontSize: 12.5, opacity: 0.75, marginTop: 2, lineHeight: 1.4 }}>{sub}</div>
                </div>
              </div>
            ))}
          </div>
        </Canvas>
      );
    }
    const conf = kind === 'web-confetti';
    return (
      <Canvas t={t} w={420} pad={28} bg={conf ? 'linear-gradient(180deg, #fff7ed 0%, #fff 55%)' : '#fff'}>
        {conf && <Confetti w={420} h={190} colors={CONFETTI} count={34} />}
        <div className="relative flex flex-col items-center" style={{ textAlign: 'center' }}>
          <div data-m="check" style={{ margin: '16px 0 22px' }}>
            {conf ? (
              <span className="grid place-items-center" style={{ width: 76, height: 76, borderRadius: 24, background: 'linear-gradient(135deg, #f97316, #ec4899)', color: '#fff', boxShadow: '0 12px 30px -8px rgba(236,72,153,0.5)', transform: 'rotate(-6deg)' }}>
                <Icon name="PartyPopper" size={38} />
              </span>
            ) : (
              <CheckBadge size={60} color={good} />
            )}
          </div>
          {amount && <div style={{ fontSize: 36, fontWeight: 700, letterSpacing: -1, fontVariantNumeric: 'tabular-nums' }}>{amount}</div>}
          <div style={{ fontSize: amount ? 16 : 24, fontWeight: 600, marginTop: amount ? 2 : 0, letterSpacing: amount ? 0 : -0.4 }}>{title}</div>
          {body && <div style={{ fontSize: 14, lineHeight: 1.55, color: t.sub, marginTop: 8, maxWidth: 320 }}>{body}</div>}
          <div style={{ width: '100%', marginTop: 18 }}>{summary(t.surface, LINE)}</div>
          <div className="flex" style={{ gap: 10, marginTop: 18, width: '100%' }}>
            {secondary && <Btn t={t} kind="outline" full style={{ flex: 1 }}>{secondary}</Btn>}
            <Btn t={t} full style={{ flex: 1 }}>{primary}</Btn>
          </div>
        </div>
      </Canvas>
    );
  }

  if (platform === 'ios') {
    if (kind === 'ios-sheet') {
      return (
        <Phone t={t} h={640} bg="#d9d9de">
          <div className="flex-1" style={{ margin: '0 0 0', background: 'rgba(0,0,0,0.3)' }} />
          <div data-m="sheet" className="absolute flex flex-col items-center" style={{ left: 8, right: 8, bottom: 8, borderRadius: 38, background: '#fff', padding: '22px 20px 20px', textAlign: 'center' }}>
            <span className="absolute grid place-items-center" style={{ right: 16, top: 16, width: 30, height: 30, borderRadius: 15, background: 'rgba(118,118,128,0.12)', color: t.sub }}><Icon name="X" size={15} strokeWidth={2.6} /></span>
            <div style={{ margin: '14px 0 16px' }}><CheckBadge size={64} color={t.good} /></div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>{title}</div>
            {amount && <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: -0.5, marginTop: 4, fontVariantNumeric: 'tabular-nums' }}>{amount}</div>}
            {body && <div style={{ fontSize: 15, color: t.sub, marginTop: 4, lineHeight: 1.35 }}>{body}</div>}
            <div style={{ width: '100%', marginTop: 18 }}>{summary(IOS_BG, IOS_SEP, 15, 14)}</div>
            <div className="flex flex-col" style={{ width: '100%', gap: 8, marginTop: 18 }}>
              <Btn t={t} full>{primary}</Btn>
              {secondary && <Btn t={t} kind="ghost" full>{secondary}</Btn>}
            </div>
          </div>
        </Phone>
      );
    }
    const isGlass = kind === 'ios-glass';
    return (
      <Phone t={t} h={680} bg={isGlass ? AURORA : '#fff'}>
        {!isGlass && <Confetti w={360} h={300} colors={CONFETTI} count={44} />}
        <div className="relative flex flex-1 flex-col" style={{ padding: '30px 22px 22px' }}>
          {isGlass ? (
            <div data-m="card" className="flex flex-col items-center" style={{ ...glass(false), borderRadius: 34, padding: '28px 20px', marginTop: 50, textAlign: 'center' }}>
              <CheckBadge size={68} color={t.accent} />
              <div style={{ fontSize: 28, fontWeight: 700, marginTop: 22, letterSpacing: 0.2 }}>{title}</div>
              {body && <div style={{ fontSize: 17, color: 'rgba(0,0,0,0.6)', marginTop: 6, lineHeight: 1.35 }}>{body}</div>}
              <div style={{ width: '100%', marginTop: 16 }}>{summary('rgba(255,255,255,0.55)', 'rgba(0,0,0,0.08)', 15, 16)}</div>
            </div>
          ) : (
            <div style={{ marginTop: 150 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: t.accent, textTransform: 'uppercase', letterSpacing: 0.6 }}>{amount || 'All done'}</div>
              <div data-m="title" style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.0, letterSpacing: -1.5, marginTop: 8 }}>{title}</div>
              {body && <div style={{ fontSize: 17, color: t.sub, marginTop: 12, lineHeight: 1.4 }}>{body}</div>}
              <div className="flex flex-col" style={{ gap: 10, marginTop: 22 }}>
                {steps.map(([ic, s, sub], i) => (
                  <div key={i} className="flex items-center" style={{ gap: 12 }}>
                    <span className="grid place-items-center" style={{ width: 36, height: 36, borderRadius: 10, background: IOS_BG, color: t.accent }}><Icon name={ic} size={19} /></span>
                    <div className="min-w-0"><div style={{ fontSize: 16, fontWeight: 600 }}>{s}</div><div className="truncate" style={{ fontSize: 14, color: t.sub }}>{sub}</div></div>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="flex-1" />
          <div className="flex flex-col" style={{ gap: 8 }}>
            <Btn t={t} full style={isGlass ? { borderRadius: 25, boxShadow: '0 8px 20px rgba(0,122,255,0.3), inset 0 1px 0 rgba(255,255,255,0.4)' } : undefined}>{primary}</Btn>
            {secondary && <Btn t={t} kind="ghost" full>{secondary}</Btn>}
          </div>
        </div>
      </Phone>
    );
  }

  // Android
  if (kind === 'm3-dialog') {
    return (
      <Phone t={t} h={600} bg={M.surface}>
        <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.32)' }} />
        <div className="relative flex flex-1 items-center justify-center" style={{ padding: 24 }}>
          <div data-m="dialog" role="alertdialog" style={{ width: 312, borderRadius: 28, background: M.sch, padding: 24 }}>
            <div className="flex justify-center" style={{ color: good }}><Icon name="CircleCheck" size={26} /></div>
            <div style={{ fontSize: 24, textAlign: 'center', marginTop: 16, color: M.onSurface }}>{title}</div>
            {body && <div style={{ fontSize: 14, lineHeight: 1.45, color: M.onVar, marginTop: 16 }}>{body}</div>}
            {rows.length > 0 && <div style={{ marginTop: 14 }}>{summary(M.surface, M.outlineVar, 14, 16)}</div>}
            <div className="flex justify-end" style={{ gap: 8, marginTop: 24 }}>
              {secondary && <Btn t={t} kind="ghost" small>{secondary}</Btn>}
              <Btn t={t} kind="ghost" small>{primary}</Btn>
            </div>
          </div>
        </div>
      </Phone>
    );
  }
  const conf = kind === 'm3-confetti';
  return (
    <Phone t={t} h={680} bg={conf ? M.primCont : M.surface}>
      {conf && <Confetti w={360} h={380} colors={['#6750a4', '#7d5260', '#b58392', '#21005d', '#ffd8e4', '#ffffff']} count={50} />}
      <div className="relative flex flex-1 flex-col items-center" style={{ padding: '56px 24px 24px', textAlign: 'center' }}>
        <div data-m="check" style={{ marginTop: 30 }}>
          <Scallop size={conf ? 132 : 120} color={conf ? M.primary : '#c4eed0'} n={conf ? 12 : 9}>
            <span style={{ color: conf ? '#fff' : '#0a3818' }}>{conf ? <Icon name="Trophy" size={52} /> : CHECK_SVG(54)}</span>
          </Scallop>
        </div>
        <div style={{ fontSize: conf ? 40 : 32, fontWeight: 500, lineHeight: 1.1, marginTop: 28, color: conf ? M.onPrimCont : M.onSurface, letterSpacing: -0.3 }}>{title}</div>
        {amount && <div style={{ fontSize: 22, marginTop: 6, color: conf ? M.onPrimCont : M.onSurface, fontVariantNumeric: 'tabular-nums' }}>{amount}</div>}
        {body && <div style={{ fontSize: 16, lineHeight: 1.5, color: conf ? M.onPrimCont : M.onVar, marginTop: 10, opacity: conf ? 0.8 : 1 }}>{body}</div>}
        <div style={{ width: '100%', marginTop: 18 }}>{!conf && summary(M.sc, M.outlineVar, 14, 20)}</div>
        <div className="flex-1" />
        <div className="flex flex-col" style={{ width: '100%', gap: 8 }}>
          <Btn t={t} full style={{ height: 56, fontSize: 16, borderRadius: 28 }}>{primary}</Btn>
          {secondary && <Btn t={t} kind={conf ? 'ghost' : 'outline'} full style={{ height: 56, fontSize: 16, borderRadius: 28 }}>{secondary}</Btn>}
        </div>
      </div>
    </Phone>
  );
}

/* ================================================================== */
/* 4. Error page                                                       */
/* ================================================================== */

/** Hand-drawn line illustrations (160×120). type: 404 | 500 | 403 | offline */
function ErrorArt({ type, color, ink, soft, w = 160 }: { type: string; color: string; ink: string; soft: string; w?: number }) {
  const h = (w * 3) / 4;
  const sw = 2.2;
  return (
    <svg width={w} height={h} viewBox="0 0 160 120" fill="none" aria-hidden data-m="illustration">
      <ellipse cx="80" cy="108" rx="58" ry="6" fill={soft} />
      {type === '404' && (
        <g strokeLinecap="round" strokeLinejoin="round" strokeWidth={sw}>
          <path d="M28 30 L60 20 L100 30 L132 20 L132 92 L100 102 L60 92 L28 102 Z" fill="#fff" stroke={ink} />
          <path d="M60 20 V92 M100 30 V102" stroke={ink} opacity={0.35} />
          <path d="M40 84 C52 70 58 78 70 64 S92 54 96 48" stroke={color} strokeDasharray="4 5" />
          <circle cx="40" cy="84" r="4" fill={color} />
          <circle cx="112" cy="46" r="15" fill={soft} stroke={color} />
          <path d="M107 42 a5 5 0 1 1 6 5 v3" stroke={color} />
          <circle cx="113" cy="55" r="1.2" fill={color} stroke={color} />
        </g>
      )}
      {type === '500' && (
        <g strokeLinecap="round" strokeLinejoin="round" strokeWidth={sw}>
          <rect x="44" y="22" width="72" height="24" rx="6" fill="#fff" stroke={ink} />
          <rect x="44" y="50" width="72" height="24" rx="6" fill="#fff" stroke={ink} />
          <rect x="44" y="78" width="72" height="24" rx="6" fill="#fff" stroke={ink} />
          {[34, 62, 90].map((y) => (
            <g key={y}>
              <circle cx="56" cy={y} r="2.5" fill={y === 62 ? color : ink} stroke="none" />
              <path d={`M68 ${y} H100`} stroke={ink} opacity={0.35} />
            </g>
          ))}
          <path d="M122 40 L132 52 L124 54 L136 70" stroke={color} />
          <path d="M26 54 l6 4 M24 66 h7 M28 76 l5 -3" stroke={color} />
        </g>
      )}
      {type === '403' && (
        <g strokeLinecap="round" strokeLinejoin="round" strokeWidth={sw}>
          <path d="M50 104 V24 a6 6 0 0 1 6 -6 h48 a6 6 0 0 1 6 6 V104" fill="#fff" stroke={ink} />
          <circle cx="98" cy="64" r="2.5" fill={ink} stroke="none" />
          <rect x="66" y="56" width="28" height="24" rx="5" fill={color} stroke={color} />
          <path d="M71 56 v-7 a9 9 0 0 1 18 0 v7" stroke={color} />
          <circle cx="80" cy="66" r="2.6" fill="#fff" stroke="none" />
          <path d="M80 68 v5" stroke="#fff" />
          <path d="M120 30 l8 -4 M122 42 h9 M36 34 l-8 -4" stroke={color} opacity={0.7} />
        </g>
      )}
      {type === 'offline' && (
        <g strokeLinecap="round" strokeLinejoin="round" strokeWidth={sw}>
          <path d="M46 84 a18 18 0 0 1 4 -35 a26 26 0 0 1 50 -6 a20 20 0 0 1 14 41 Z" fill="#fff" stroke={ink} />
          <path d="M62 70 a24 24 0 0 1 36 0" stroke={ink} opacity={0.35} />
          <path d="M70 78 a12 12 0 0 1 20 0" stroke={ink} opacity={0.35} />
          <circle cx="80" cy="86" r="2.6" fill={ink} stroke="none" opacity={0.6} />
          <path d="M44 36 L118 98" stroke={color} strokeWidth={3} />
        </g>
      )}
    </svg>
  );
}

/**
 * kinds: web-404 · web-500 · web-403 · ios-404 · ios-500 · ios-403 · m3-404 · m3-500 · m3-403
 * spec: code, title, body, primary, secondary, links (`icon::label::sub`), errorId, accent, account
 */
export function ErrorPageR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-404' : platform === 'android' ? 'm3-404' : 'web-404');
  const type = kind.slice(-3);
  const t = theme(platform, false, str(spec, 'accent') || undefined);
  const code = str(spec, 'code', type);
  const title = str(spec, 'title', 'Page not found');
  const body = str(spec, 'body');
  const primary = str(spec, 'primary', 'Go home');
  const secondary = str(spec, 'secondary');
  const links = recs(spec, 'links');
  const errorId = str(spec, 'errorId');
  const account = str(spec, 'account');
  const soft = alpha(t.accent.startsWith('#') ? t.accent : '#3b5bdb', 0.12);

  if (platform === 'web') {
    if (type === '404') {
      return (
        <Canvas t={t} w={460} pad={32}>
          <div className="flex items-center justify-between" style={{ marginBottom: 6 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: t.accent }}>Error {code}</span>
            <ErrorArt type="404" color={t.accent} ink={INK} soft={soft} w={96} />
          </div>
          <div data-m="code" style={{ fontSize: 96, fontWeight: 800, lineHeight: 0.9, letterSpacing: -5, backgroundImage: `linear-gradient(135deg, ${INK} 30%, ${t.accent})`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>{code}</div>
          <div style={{ fontSize: 24, fontWeight: 600, letterSpacing: -0.4, marginTop: 14 }}>{title}</div>
          {body && <div style={{ fontSize: 14.5, lineHeight: 1.55, color: SUB, marginTop: 6 }}>{body}</div>}
          <div data-m="search" className="flex items-center" style={{ gap: 8, height: 42, padding: '0 12px', marginTop: 18, borderRadius: 10, border: `1px solid #d0d5dd`, color: '#98a2b3', fontSize: 14, boxShadow: '0 1px 2px rgba(16,24,40,0.05)' }}>
            <Icon name="Search" size={17} /> Search the docs
            <span style={{ marginLeft: 'auto', fontSize: 12, padding: '1px 6px', borderRadius: 5, border: `1px solid ${LINE}` }}>⌘K</span>
          </div>
          <div style={{ marginTop: 14 }}>
            {links.map(([ic, l, sub], i) => (
              <div key={i} className="flex items-center" style={{ gap: 12, padding: '11px 0', borderTop: `1px solid ${LINE}` }}>
                <span className="grid place-items-center" style={{ width: 34, height: 34, borderRadius: 9, border: `1px solid ${LINE}`, color: INK }}><Icon name={ic} size={17} /></span>
                <div className="min-w-0 flex-1"><div style={{ fontSize: 14, fontWeight: 600 }}>{l}</div><div className="truncate" style={{ fontSize: 13, color: SUB }}>{sub}</div></div>
                <Icon name="ArrowRight" size={16} color={SUB} />
              </div>
            ))}
          </div>
          <div className="flex" style={{ gap: 10, marginTop: 14 }}>
            {secondary && <Btn t={t} kind="outline" icon="ArrowLeft">{secondary}</Btn>}
            <Btn t={t}>{primary}</Btn>
          </div>
        </Canvas>
      );
    }
    return (
      <Canvas t={t} w={440} pad={32}>
        <div className="flex flex-col items-center" style={{ textAlign: 'center' }}>
          <ErrorArt type={type} color={type === '500' ? '#f04438' : t.accent} ink={INK} soft={type === '500' ? '#fef3f2' : soft} />
          <span data-m="code" style={{ marginTop: 14, fontSize: 12, fontWeight: 600, padding: '3px 10px', borderRadius: 999, background: type === '500' ? '#fef3f2' : t.chip, color: type === '500' ? '#b42318' : '#344054', fontFamily: 'ui-monospace, Menlo, monospace' }}>{code}</span>
          <div style={{ fontSize: 24, fontWeight: 600, letterSpacing: -0.4, marginTop: 12 }}>{title}</div>
          {body && <div style={{ fontSize: 14.5, lineHeight: 1.55, color: SUB, marginTop: 6, maxWidth: 340 }}>{body}</div>}
          {type === '403' && account && (
            <div className="flex items-center" style={{ gap: 10, marginTop: 16, padding: '8px 12px', borderRadius: 12, border: `1px solid ${LINE}`, width: '100%', textAlign: 'left' }}>
              <Avatar label={initials(account)} color="#0ea5e9" size={30} />
              <div className="min-w-0 flex-1"><div style={{ fontSize: 12, color: SUB }}>Signed in as</div><div className="truncate" style={{ fontSize: 14, fontWeight: 500 }}>{account}</div></div>
              <span style={{ fontSize: 13, fontWeight: 500, color: t.accent }}>Switch</span>
            </div>
          )}
          {type === '403' && (
            <div style={{ width: '100%', marginTop: 10, minHeight: 64, padding: '10px 12px', borderRadius: 10, border: '1px solid #d0d5dd', fontSize: 14, color: '#98a2b3', textAlign: 'left' }}>Add a note for the owner (optional)</div>
          )}
          <div className="flex" style={{ gap: 10, marginTop: 18, width: '100%' }}>
            {secondary && <Btn t={t} kind="outline" full style={{ flex: 1 }}>{secondary}</Btn>}
            <Btn t={t} full icon={type === '500' ? 'RotateCw' : 'Send'} style={{ flex: 1 }}>{primary}</Btn>
          </div>
          {errorId && (
            <div className="flex items-center" style={{ gap: 6, marginTop: 16, fontSize: 12, color: SUB, fontFamily: 'ui-monospace, Menlo, monospace' }}>
              {errorId} <Icon name="Copy" size={13} />
            </div>
          )}
          {links.length > 0 && (
            <div className="flex" style={{ gap: 16, marginTop: 14, fontSize: 13, color: SUB }}>
              {links.map(([ic, l], i) => (
                <span key={i} className="flex items-center" style={{ gap: 5 }}><Icon name={ic} size={14} />{l}</span>
              ))}
            </div>
          )}
        </div>
      </Canvas>
    );
  }

  if (platform === 'ios') {
    const isGlass = type === '500';
    return (
      <Phone t={t} h={640} bg={isGlass ? AURORA : '#fff'}>
        <div className="flex items-center justify-between" style={{ padding: '0 16px', height: 44 }}>
          {isGlass ? (
            <span className="grid place-items-center" style={{ width: 44, height: 44, borderRadius: 22, ...glass(false), color: '#000' }}><Icon name="ChevronLeft" size={22} /></span>
          ) : (
            <span className="flex items-center" style={{ color: t.accent, fontSize: 17 }}><Icon name="ChevronLeft" size={26} />{str(spec, 'back', 'Back')}</span>
          )}
        </div>
        <div className="flex flex-1 flex-col items-center justify-center" style={{ padding: '0 32px', textAlign: 'center', marginTop: -40 }}>
          {type === '404' ? (
            <span style={{ color: t.faint }}><Icon name={str(spec, 'icon', 'MapPinOff')} size={56} strokeWidth={1.6} /></span>
          ) : (
            <ErrorArt type={type} color={type === '500' ? t.bad : t.accent} ink="#1c1c1e" soft={type === '500' ? 'rgba(255,255,255,0.6)' : soft} w={150} />
          )}
          <div style={{ fontSize: 22, fontWeight: 700, marginTop: 16 }}>{title}</div>
          {body && <div style={{ fontSize: 15, lineHeight: 1.4, color: t.sub, marginTop: 6 }}>{body}</div>}
          {type !== '404' && <div style={{ fontSize: 13, color: t.sub, marginTop: 10, fontFamily: 'ui-monospace, Menlo, monospace' }}>{errorId ? `${code} · ${errorId}` : `Error ${code}`}</div>}
          <div className="flex flex-col items-center" style={{ gap: 6, marginTop: 20, width: '100%' }}>
            {type === '404' ? (
              <span style={{ fontSize: 17, color: t.accent }}>{primary}</span>
            ) : (
              <Btn t={t} style={isGlass ? { borderRadius: 25, padding: '0 28px', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.4), 0 8px 20px rgba(0,122,255,0.3)' } : { borderRadius: 25, padding: '0 28px' }} icon={type === '500' ? 'RotateCw' : undefined}>{primary}</Btn>
            )}
            {secondary && <Btn t={t} kind="ghost" small>{secondary}</Btn>}
          </div>
        </div>
      </Phone>
    );
  }

  const shapes: Record<string, number> = { '404': 48, '500': 20, '403': 36 };
  return (
    <Phone t={t} h={640}>
      <div className="flex items-center" style={{ height: 64, padding: '0 4px' }}>
        <span className="grid place-items-center" style={{ width: 48, height: 48 }}><Icon name={type === '403' ? 'X' : 'ArrowLeft'} size={22} /></span>
      </div>
      <div className="flex flex-1 flex-col" style={{ padding: '8px 24px 24px' }}>
        <div data-m="illustration-shape" className="grid place-items-center" style={{ width: 160, height: 160, borderRadius: shapes[type] ?? 48, background: type === '500' ? M.errCont : M.primCont, alignSelf: 'center' }}>
          {type === '404' ? (
            <Scallop size={120} color={M.primary} n={8} depth={0.08}>
              <span style={{ color: '#fff', fontSize: 34, fontWeight: 600, letterSpacing: -1 }}>{code}</span>
            </Scallop>
          ) : (
            <ErrorArt type={type} color={type === '500' ? M.error : M.primary} ink={M.onSurface} soft="transparent" w={128} />
          )}
        </div>
        {type !== '404' && <div style={{ fontSize: 14, fontWeight: 500, color: type === '500' ? M.error : M.primary, marginTop: 28, letterSpacing: 0.1 }}>Error {code}</div>}
        <div style={{ fontSize: 32, lineHeight: 1.15, marginTop: type === '404' ? 28 : 6, letterSpacing: -0.2 }}>{title}</div>
        {body && <div style={{ fontSize: 16, lineHeight: 1.5, color: M.onVar, marginTop: 10 }}>{body}</div>}
        {errorId && <div style={{ fontSize: 13, color: M.outline, marginTop: 10, fontFamily: 'ui-monospace, Menlo, monospace' }}>{errorId}</div>}
        {links.length > 0 && (
          <div className="flex flex-wrap" style={{ gap: 8, marginTop: 16 }}>
            {links.map(([ic, l], i) => (
              <span key={i} className="flex items-center" style={{ gap: 8, height: 32, padding: '0 12px', borderRadius: 8, border: `1px solid ${M.outlineVar}`, fontSize: 14, fontWeight: 500, color: M.onVar }}><Icon name={ic} size={16} />{l}</span>
            ))}
          </div>
        )}
        <div className="flex-1" />
        <div className="flex" style={{ gap: 10 }}>
          {secondary && <Btn t={t} kind="outline" full style={{ flex: 1, height: 56, borderRadius: 28 }}>{secondary}</Btn>}
          <Btn t={t} full style={{ flex: 1, height: 56, borderRadius: type === '500' ? 16 : 28 }}>{primary}</Btn>
        </div>
      </div>
    </Phone>
  );
}

/* ================================================================== */
/* 5. Offline state                                                    */
/* ================================================================== */

/**
 * kinds: web-banner · web-toast · web-page · ios-no-internet · ios-banner · ios-cached · m3-snackbar · m3-page · m3-banner
 * spec: title, body, items (`icon::title::sub::saved(s)`), primary, secondary, seconds, total, updated, app, accent
 */
export function OfflineStateR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-no-internet' : platform === 'android' ? 'm3-snackbar' : 'web-banner');
  const dark = kind === 'web-page';
  const t = theme(platform, dark, str(spec, 'accent') || undefined);
  const title = str(spec, 'title', 'You’re offline');
  const body = str(spec, 'body');
  const items = recs(spec, 'items');
  const primary = str(spec, 'primary', 'Retry');
  const secondary = str(spec, 'secondary');
  const secs = num(spec, 'seconds', 8);
  const total = num(spec, 'total', 15);
  const updated = str(spec, 'updated');
  const app = str(spec, 'app', 'Library');

  const list = (row: (it: string[], i: number) => ReactNode) => items.map((it, i) => row(it, i));

  if (platform === 'web') {
    if (kind === 'web-page') {
      return (
        <Canvas t={t} w={440} pad={32} bg="#0b0d12">
          <div className="flex flex-col items-center" style={{ textAlign: 'center' }}>
            <div style={{ padding: 18, borderRadius: 28, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <ErrorArt type="offline" color={t.accent} ink="#e4e7ec" soft="rgba(139,157,255,0.12)" w={150} />
            </div>
            <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: -0.5, marginTop: 20 }}>{title}</div>
            {body && <div style={{ fontSize: 14.5, lineHeight: 1.55, color: t.sub, marginTop: 8, maxWidth: 330 }}>{body}</div>}
            <div className="flex items-center" style={{ gap: 8, marginTop: 14, fontSize: 13, color: t.sub }}>
              <Ring size={20} value={secs / total} color={t.accent} track="rgba(255,255,255,0.12)" /> Trying again in {secs}s
            </div>
            <div className="flex" style={{ gap: 10, marginTop: 20 }}>
              {secondary && <Btn t={t} kind="outline">{secondary}</Btn>}
              <Btn t={t} icon="RotateCw">{primary}</Btn>
            </div>
            <div style={{ marginTop: 18, fontSize: 12, color: t.faint }}>ERR_INTERNET_DISCONNECTED</div>
          </div>
        </Canvas>
      );
    }
    const isToast = kind === 'web-toast';
    return (
      <Canvas t={t} w={460} h={isToast ? 400 : undefined} pad={0} bg="#fff">
        {!isToast && (
          <div data-m="banner" role="status" className="flex items-center" style={{ gap: 10, padding: '10px 16px', background: '#fffaeb', borderBottom: '1px solid #fedf89', color: '#93370d', fontSize: 13.5 }}>
            <Icon name="WifiOff" size={17} />
            <span className="min-w-0 flex-1"><b style={{ fontWeight: 600 }}>{title}.</b> {body}</span>
            <span style={{ fontWeight: 600, whiteSpace: 'nowrap', textDecoration: 'underline' }}>{primary}</span>
          </div>
        )}
        <div style={{ padding: '16px 20px' }}>
          <div className="flex items-center justify-between">
            <span style={{ fontSize: 18, fontWeight: 600 }}>{app}</span>
            {updated && <span style={{ fontSize: 12.5, color: SUB }}>{updated}</span>}
          </div>
          <div style={{ marginTop: 10 }}>
            {list(([ic, ttl, sub, saved], i) => (
              <div key={i} className="flex items-center" style={{ gap: 12, padding: '10px 0', borderTop: i ? `1px solid ${LINE}` : 'none', opacity: saved === 's' ? 1 : 0.45 }}>
                <span className="grid place-items-center" style={{ width: 34, height: 34, borderRadius: 8, background: t.chip, color: '#344054' }}><Icon name={ic} size={17} /></span>
                <div className="min-w-0 flex-1"><div className="truncate" style={{ fontSize: 14, fontWeight: 500 }}>{ttl}</div><div className="truncate" style={{ fontSize: 12.5, color: SUB }}>{sub}</div></div>
                {saved === 's' ? (
                  <span className="flex items-center" style={{ gap: 4, fontSize: 12, fontWeight: 500, color: '#067647', background: '#ecfdf3', padding: '2px 8px', borderRadius: 999 }}><Icon name="CircleCheck" size={12} />Available offline</span>
                ) : (
                  <span style={{ fontSize: 12, color: SUB }}>Needs connection</span>
                )}
              </div>
            ))}
          </div>
        </div>
        {isToast && (
          <div data-m="toast" role="status" className="absolute flex items-center" style={{ left: 16, bottom: 16, right: 16, gap: 12, padding: '12px 14px', borderRadius: 12, background: '#101828', color: '#fff', boxShadow: '0 20px 40px -12px rgba(16,24,40,0.45)' }}>
            <Ring size={26} value={secs / total} color="#fdb022" track="rgba(255,255,255,0.15)">{secs}</Ring>
            <div className="min-w-0 flex-1"><div style={{ fontSize: 14, fontWeight: 600 }}>{title}</div><div className="truncate" style={{ fontSize: 13, color: '#98a2b3' }}>{body}</div></div>
            <span style={{ fontSize: 13.5, fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', padding: '6px 10px', borderRadius: 8, background: 'rgba(255,255,255,0.1)' }}>{primary}</span>
          </div>
        )}
      </Canvas>
    );
  }

  if (platform === 'ios') {
    if (kind === 'ios-no-internet') {
      return (
        <Phone t={t} h={640} bg="#fff">
          <div className="flex flex-1 flex-col items-center justify-center" style={{ padding: '0 36px', textAlign: 'center', marginTop: -30 }}>
            <span style={{ color: 'rgba(60,60,67,0.3)' }}><Icon name="WifiOff" size={52} strokeWidth={1.7} /></span>
            <div style={{ fontSize: 22, fontWeight: 700, marginTop: 14, lineHeight: 1.2 }}>{title}</div>
            {body && <div style={{ fontSize: 15, lineHeight: 1.4, color: t.sub, marginTop: 8 }}>{body}</div>}
            <div style={{ fontSize: 17, color: t.accent, marginTop: 16 }}>{primary}</div>
          </div>
          <div data-m="toolbar" className="absolute flex items-center" style={{ left: 14, right: 14, bottom: 28, height: 52, borderRadius: 26, padding: '0 8px', gap: 6, ...glass(false) }}>
            <span className="grid place-items-center" style={{ width: 40, color: t.faint }}><Icon name="ChevronLeft" size={22} /></span>
            <span className="flex flex-1 items-center justify-center" style={{ gap: 6, height: 38, borderRadius: 19, background: 'rgba(118,118,128,0.12)', fontSize: 15, color: '#000' }}>
              <Icon name="Lock" size={12} /> {app}
            </span>
            <span className="grid place-items-center" style={{ width: 40, color: t.accent }}><Icon name="RotateCw" size={19} /></span>
          </div>
        </Phone>
      );
    }
    const isBanner = kind === 'ios-banner';
    return (
      <Phone t={t} h={660}>
        <div style={{ padding: isBanner ? '52px 16px 0' : '6px 16px 0', fontSize: 34, fontWeight: 700 }}>{app}</div>
        {!isBanner && (
          <div data-m="notice" role="status" className="flex" style={{ gap: 12, margin: '12px 16px 0', padding: '12px 14px', borderRadius: 12, background: '#fff' }}>
            <span className="grid place-items-center" style={{ width: 30, height: 30, borderRadius: 7, background: '#8e8e93', color: '#fff', flexShrink: 0 }}><Icon name="WifiOff" size={17} /></span>
            <div className="min-w-0 flex-1">
              <div style={{ fontSize: 17, fontWeight: 600 }}>{title}</div>
              <div style={{ fontSize: 15, lineHeight: 1.35, color: t.sub, marginTop: 2 }}>{body}</div>
              <div style={{ fontSize: 17, color: t.accent, marginTop: 8 }}>{primary}</div>
            </div>
          </div>
        )}
        <div style={{ padding: '20px 32px 6px', fontSize: 13, color: t.sub, textTransform: 'uppercase' }}>{updated || 'Downloaded'}</div>
        <div style={{ margin: '0 16px', borderRadius: 12, background: '#fff', overflow: 'hidden' }}>
          {list(([ic, ttl, sub, saved], i) => (
            <div key={i} className="flex items-center" style={{ gap: 12, padding: '0 16px', minHeight: 60, opacity: saved === 's' ? 1 : 0.4 }}>
              <AppIcon icon={ic} color={['#ff2d55', '#5856d6', '#ff9500', '#34c759', '#007aff'][i % 5]} size={42} radius={9} />
              <div className="min-w-0 flex-1" style={{ borderBottom: i < items.length - 1 ? `0.5px solid ${IOS_SEP}` : 'none', padding: '10px 0' }}>
                <div className="truncate" style={{ fontSize: 17 }}>{ttl}</div>
                <div className="truncate" style={{ fontSize: 13, color: t.sub }}>{sub}</div>
              </div>
              {saved === 's' ? <Icon name="CircleArrowDown" size={18} color={t.sub} /> : <Icon name="CloudOff" size={18} color={t.sub} />}
            </div>
          ))}
        </div>
        {isBanner && (
          <div data-m="capsule" role="status" className="absolute flex items-center" style={{ left: '50%', transform: 'translateX(-50%)', top: 52, gap: 8, height: 40, padding: '0 8px 0 14px', borderRadius: 20, ...glass(true), color: '#fff', whiteSpace: 'nowrap' }}>
            <Icon name="WifiOff" size={15} />
            <span style={{ fontSize: 14, fontWeight: 600 }}>{title}</span>
            <span style={{ fontSize: 14, color: 'rgba(255,255,255,0.65)' }}>{body}</span>
            <span style={{ height: 28, padding: '0 12px', borderRadius: 14, background: 'rgba(255,255,255,0.18)', fontSize: 13, fontWeight: 600, display: 'inline-flex', alignItems: 'center' }}>{primary}</span>
          </div>
        )}
      </Phone>
    );
  }

  // Android
  if (kind === 'm3-page') {
    return (
      <Phone t={t} h={640}>
        <div className="flex flex-1 flex-col items-center justify-center" style={{ padding: '0 28px', textAlign: 'center' }}>
          <Scallop size={150} color={M.sec} n={10} depth={0.06}>
            <span style={{ color: M.primary }}><Icon name="CloudOff" size={60} strokeWidth={1.8} /></span>
          </Scallop>
          <div style={{ fontSize: 28, lineHeight: 1.2, marginTop: 28 }}>{title}</div>
          {body && <div style={{ fontSize: 16, lineHeight: 1.5, color: M.onVar, marginTop: 8 }}>{body}</div>}
          <div className="flex flex-col" style={{ gap: 8, marginTop: 26, width: '100%' }}>
            <Btn t={t} full icon="RotateCw" style={{ height: 56, fontSize: 16 }}>{primary}</Btn>
            {secondary && <Btn t={t} kind="tonal" full icon="Settings" style={{ height: 56, fontSize: 16 }}>{secondary}</Btn>}
          </div>
        </div>
      </Phone>
    );
  }
  const isSnack = kind === 'm3-snackbar';
  return (
    <Phone t={t} h={640}>
      <div className="flex items-center" style={{ height: 64, padding: '0 16px', gap: 12 }}>
        <span style={{ fontSize: 22, flex: 1 }}>{app}</span>
        <Icon name="Search" size={22} color={M.onVar} />
      </div>
      {!isSnack && (
        <div data-m="banner" role="status" style={{ margin: '0 12px 8px', padding: '16px 16px 8px', borderRadius: 20, background: M.sch }}>
          <div className="flex" style={{ gap: 14 }}>
            <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, background: M.primary, color: '#fff', flexShrink: 0 }}><Icon name="WifiOff" size={20} /></span>
            <div style={{ fontSize: 14, lineHeight: 1.45, color: M.onVar }}><b style={{ color: M.onSurface, fontWeight: 500, fontSize: 16, display: 'block' }}>{title}</b>{body}</div>
          </div>
          <div className="flex justify-end" style={{ gap: 4, marginTop: 6 }}>
            {secondary && <Btn t={t} kind="ghost" small>{secondary}</Btn>}
            <Btn t={t} kind="ghost" small>{primary}</Btn>
          </div>
        </div>
      )}
      {updated && <div style={{ padding: '6px 16px', fontSize: 14, fontWeight: 500, color: M.primary }}>{updated}</div>}
      {list(([ic, ttl, sub, saved], i) => (
        <div key={i} className="flex items-center" style={{ gap: 16, padding: '0 16px', height: 72, opacity: saved === 's' ? 1 : 0.38 }}>
          <span className="grid place-items-center" style={{ width: 56, height: 56, borderRadius: 12, background: [M.primCont, M.tertCont, M.sec][i % 3], color: M.onSurface }}><Icon name={ic} size={24} /></span>
          <div className="min-w-0 flex-1"><div className="truncate" style={{ fontSize: 16 }}>{ttl}</div><div className="truncate" style={{ fontSize: 14, color: M.onVar }}>{sub}</div></div>
          {saved === 's' && <span className="grid place-items-center" style={{ width: 24, height: 24, borderRadius: 12, background: M.primary, color: '#fff' }}><Icon name="ArrowDown" size={14} strokeWidth={2.6} /></span>}
        </div>
      ))}
      {isSnack && (
        <div data-m="snackbar" role="status" className="absolute flex items-center" style={{ left: 12, right: 12, bottom: 24, minHeight: 48, padding: '0 8px 0 16px', borderRadius: 4, background: '#322f35', color: '#f5eff7', boxShadow: '0 4px 8px rgba(0,0,0,0.2)' }}>
          <span className="flex-1" style={{ fontSize: 14, padding: '14px 0' }}>{title}</span>
          <span style={{ fontSize: 14, fontWeight: 500, color: '#d0bcff', padding: '0 12px' }}>{primary}</span>
        </div>
      )}
    </Phone>
  );
}

/* ================================================================== */
/* 6. Undo bar                                                         */
/* ================================================================== */

/**
 * kinds: web-toast · web-batch · web-glass · ios-capsule · ios-batch · ios-shake · m3-snackbar · m3-batch · m3-expressive
 * spec: message, detail, action, seconds, total, rows (`who::subject::preview::time` background list),
 * undone (`icon::title::sub` items in a batch), app, accent
 */
export function UndoBarR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-capsule' : platform === 'android' ? 'm3-snackbar' : 'web-toast');
  const t = theme(platform, false, str(spec, 'accent') || undefined);
  const message = str(spec, 'message', 'Message archived');
  const detail = str(spec, 'detail');
  const action = str(spec, 'action', 'Undo');
  const secs = num(spec, 'seconds', 5);
  const total = num(spec, 'total', 8);
  const rows = recs(spec, 'rows');
  const undone = recs(spec, 'undone');
  const app = str(spec, 'app', 'Inbox');
  const frac = total ? secs / total : 0;

  const bgList = (fs: number, pad: string, line: string) =>
    rows.map(([who, subj, prev, time], i) => (
      <div key={i} className="flex" style={{ gap: 12, padding: pad, borderBottom: `1px solid ${line}` }}>
        <Avatar label={initials(who)} color={['#0ea5e9', '#f97316', '#8b5cf6', '#10b981', '#ec4899'][i % 5]} size={fs + 22} />
        <div className="min-w-0 flex-1">
          <div className="flex justify-between" style={{ gap: 8 }}>
            <span className="truncate" style={{ fontSize: fs, fontWeight: 600 }}>{who}</span>
            <span style={{ fontSize: fs - 2, color: t.sub, whiteSpace: 'nowrap' }}>{time}</span>
          </div>
          <div className="truncate" style={{ fontSize: fs - 1 }}>{subj}</div>
          <div className="truncate" style={{ fontSize: fs - 1, color: t.sub }}>{prev}</div>
        </div>
      </div>
    ));

  if (platform === 'web') {
    if (kind === 'web-glass') {
      return (
        <Canvas t={t} w={460} h={340} pad={0} bg={AURORA}>
          <div style={{ padding: 18 }}>
            <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 10 }}>{app}</div>
            <div className="grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 10 }}>
              {rows.slice(0, 3).map(([who, subj, , time], i) => (
                <div key={i} style={{ padding: 12, borderRadius: 14, background: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.8)', opacity: i === 1 ? 0.35 : 1 }}>
                  <div style={{ fontSize: 11.5, color: SUB }}>{time}</div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 4, lineHeight: 1.3 }}>{subj}</div>
                  <div className="truncate" style={{ fontSize: 12, color: SUB, marginTop: 6 }}>{who}</div>
                </div>
              ))}
            </div>
          </div>
          <div data-m="undo-bar" role="status" aria-live="polite" className="absolute flex items-center" style={{ left: '50%', transform: 'translateX(-50%)', bottom: 22, gap: 10, height: 48, padding: '0 6px 0 14px', borderRadius: 24, ...glass(false), whiteSpace: 'nowrap' }}>
            <Ring size={22} value={frac} color={t.accent} track="rgba(16,24,40,0.1)">{secs}</Ring>
            <span style={{ fontSize: 14, fontWeight: 500 }}>{message}</span>
            <span className="flex items-center" style={{ gap: 6, height: 36, padding: '0 12px', borderRadius: 18, background: INK, color: '#fff', fontSize: 13.5, fontWeight: 600 }}>
              {action}<span style={{ fontSize: 11.5, opacity: 0.6, fontWeight: 500 }}>⌘Z</span>
            </span>
          </div>
        </Canvas>
      );
    }
    if (kind === 'web-batch') {
      return (
        <Canvas t={t} w={440} pad={20} bg="#f9fafb">
          <div data-m="undo-bar" role="status" aria-live="polite" className="relative overflow-hidden" style={{ borderRadius: 14, background: '#101828', color: '#fff', boxShadow: '0 24px 48px -12px rgba(16,24,40,0.4)' }}>
            <div className="flex items-center" style={{ gap: 12, padding: '14px 16px' }}>
              <span className="grid place-items-center" style={{ width: 32, height: 32, borderRadius: 9, background: 'rgba(255,255,255,0.1)' }}><Icon name="Trash2" size={17} /></span>
              <div className="min-w-0 flex-1">
                <div style={{ fontSize: 14.5, fontWeight: 600 }}>{message}</div>
                {detail && <div className="truncate" style={{ fontSize: 13, color: '#98a2b3' }}>{detail}</div>}
              </div>
              <span style={{ height: 32, padding: '0 12px', borderRadius: 8, background: '#fff', color: INK, fontSize: 13.5, fontWeight: 600, display: 'inline-flex', alignItems: 'center', whiteSpace: 'nowrap' }}>{action}</span>
              <Icon name="X" size={17} color="#98a2b3" />
            </div>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', padding: '4px 0' }}>
              {undone.map(([ic, ttl, sub], i) => (
                <div key={i} className="flex items-center" style={{ gap: 10, padding: '7px 16px' }}>
                  <Icon name={ic} size={15} color="#98a2b3" />
                  <span className="min-w-0 flex-1 truncate" style={{ fontSize: 13.5 }}>{ttl}</span>
                  <span style={{ fontSize: 12.5, color: '#98a2b3', whiteSpace: 'nowrap' }}>{sub}</span>
                  <span style={{ fontSize: 12.5, fontWeight: 600, color: '#a4bcfd' }}>Restore</span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between" style={{ padding: '8px 16px 12px', fontSize: 12, color: '#98a2b3' }}>
              <span>Deleting permanently in {secs}s</span>
              <span>Press Z to undo</span>
            </div>
            <div className="absolute" style={{ left: 0, bottom: 0, height: 3, width: `${frac * 100}%`, background: '#fdb022' }} />
          </div>
        </Canvas>
      );
    }
    return (
      <Canvas t={t} w={460} h={340} pad={0}>
        <div className="flex items-center" style={{ gap: 8, padding: '12px 16px', borderBottom: `1px solid ${LINE}` }}>
          <span style={{ fontSize: 16, fontWeight: 600, flex: 1 }}>{app}</span>
          <Icon name="Search" size={17} color={SUB} />
        </div>
        {bgList(14, '10px 16px', LINE)}
        <div data-m="undo-bar" role="status" aria-live="polite" className="absolute flex items-center" style={{ left: 16, bottom: 16, gap: 12, height: 48, padding: '0 8px 0 14px', borderRadius: 10, background: '#1f2937', color: '#fff', boxShadow: '0 12px 24px -6px rgba(16,24,40,0.35)', whiteSpace: 'nowrap' }}>
          <span style={{ fontSize: 14 }}>{message}</span>
          <span style={{ fontSize: 14, fontWeight: 600, color: '#a4bcfd', padding: '0 4px' }}>{action}</span>
          <Ring size={22} value={frac} color="#fff" track="rgba(255,255,255,0.2)">{secs}</Ring>
          <span className="grid place-items-center" style={{ width: 28, height: 28, color: '#98a2b3' }}><Icon name="X" size={16} /></span>
        </div>
      </Canvas>
    );
  }

  if (platform === 'ios') {
    if (kind === 'ios-shake') {
      return (
        <Phone t={t} h={600} bg="#fff">
          <div style={{ padding: '6px 20px', color: t.accent, fontSize: 17 }} className="flex justify-between"><span className="flex items-center"><Icon name="ChevronLeft" size={24} />Notes</span><span style={{ fontWeight: 600 }}>Done</span></div>
          <div style={{ padding: '8px 20px', fontSize: 17, lineHeight: 1.5, color: '#000' }}>
            <b style={{ fontSize: 26 }}>{app}</b>
            <br />
            {detail}
          </div>
          <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.2)' }} />
          <div data-m="alert" role="alertdialog" className="absolute overflow-hidden" style={{ left: '50%', top: '50%', transform: 'translate(-50%, -50%)', width: 270, borderRadius: 14, background: 'rgba(242,242,247,0.88)', backdropFilter: 'blur(20px) saturate(180%)', WebkitBackdropFilter: 'blur(20px) saturate(180%)', textAlign: 'center' }}>
            <div style={{ padding: '19px 16px 18px' }}>
              <div style={{ fontSize: 17, fontWeight: 600 }}>{message}</div>
            </div>
            <div className="flex" style={{ borderTop: `0.5px solid ${IOS_SEP}` }}>
              <span className="flex-1" style={{ padding: '11px 0', fontSize: 17, color: t.accent, borderRight: `0.5px solid ${IOS_SEP}` }}>Cancel</span>
              <span className="flex-1" style={{ padding: '11px 0', fontSize: 17, fontWeight: 600, color: t.accent }}>{action}</span>
            </div>
          </div>
        </Phone>
      );
    }
    const batch = kind === 'ios-batch';
    return (
      <Phone t={t} h={640} bg="#fff">
        <div className="flex items-center justify-between" style={{ padding: '0 16px', height: 44, color: t.accent, fontSize: 17 }}><span className="flex items-center"><Icon name="ChevronLeft" size={26} />Mailboxes</span><span>Edit</span></div>
        <div style={{ padding: '0 16px 6px', fontSize: 34, fontWeight: 700 }}>{app}</div>
        {bgList(16, '10px 16px', IOS_SEP)}
        <div data-m="undo-bar" role="status" aria-live="polite" className="absolute flex items-center" style={{ left: 12, right: 12, bottom: 30, gap: 12, minHeight: 56, padding: '8px 8px 8px 14px', borderRadius: 28, ...glass(true), color: '#fff' }}>
          {batch ? (
            <span className="relative" style={{ width: 40, height: 36, flexShrink: 0 }}>
              {[0, 1, 2].map((k) => (
                <span key={k} className="absolute grid place-items-center" style={{ left: k * 6, top: 4 - k * 2, width: 28, height: 30, borderRadius: 6, background: ['#5ac8fa', '#ff9f0a', '#bf5af2'][k], border: '1.5px solid rgba(255,255,255,0.9)' }} />
              ))}
            </span>
          ) : (
            <Ring size={28} value={frac} color="#fff" track="rgba(255,255,255,0.22)">{secs}</Ring>
          )}
          <div className="min-w-0 flex-1">
            <div className="truncate" style={{ fontSize: 15, fontWeight: 600 }}>{message}</div>
            {detail && <div className="truncate" style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)' }}>{detail}</div>}
          </div>
          <span style={{ height: 40, padding: '0 18px', borderRadius: 20, background: 'rgba(255,255,255,0.9)', color: '#000', fontSize: 15, fontWeight: 600, display: 'inline-flex', alignItems: 'center', whiteSpace: 'nowrap' }}>{action}</span>
        </div>
      </Phone>
    );
  }

  // Android
  const isExp = kind === 'm3-expressive';
  const isBatch = kind === 'm3-batch';
  return (
    <Phone t={t} h={640}>
      <div className="flex items-center" style={{ margin: '4px 16px 8px', height: 56, borderRadius: 28, background: M.sch, padding: '0 6px 0 16px', gap: 12 }}>
        <Icon name="Menu" size={22} color={M.onVar} />
        <span style={{ flex: 1, fontSize: 16, color: M.onVar }}>Search in {app.toLowerCase()}</span>
        <Avatar label="RK" color="#0ea5e9" size={32} />
      </div>
      {bgList(15, '10px 16px', 'transparent')}
      {!isExp && (
        <span className="absolute grid place-items-center" style={{ right: 16, bottom: isBatch ? 112 : 88, width: 56, height: 56, borderRadius: 16, background: M.primCont, color: M.onPrimCont, boxShadow: '0 4px 8px rgba(0,0,0,0.15)' }}><Icon name="Pencil" size={22} /></span>
      )}
      {isExp ? (
        <div data-m="undo-bar" role="status" aria-live="polite" className="absolute flex items-center" style={{ left: 16, right: 16, bottom: 24, gap: 12, height: 64, padding: '0 8px 0 12px', borderRadius: 32, background: M.onSurface, color: '#f5eff7', boxShadow: '0 6px 16px rgba(0,0,0,0.25)' }}>
          <Ring size={40} value={frac} color="#d0bcff" track="rgba(255,255,255,0.15)" stroke={4}>{secs}</Ring>
          <div className="min-w-0 flex-1">
            <div className="truncate" style={{ fontSize: 16, fontWeight: 500 }}>{message}</div>
            {detail && <div className="truncate" style={{ fontSize: 13, color: '#cac4d0' }}>{detail}</div>}
          </div>
          <span className="flex items-center" style={{ gap: 6, height: 48, padding: '0 20px', borderRadius: 24, background: '#d0bcff', color: '#381e72', fontSize: 15, fontWeight: 600 }}><Icon name="Undo2" size={18} />{action}</span>
        </div>
      ) : (
        <div data-m="undo-bar" role="status" aria-live="polite" className="absolute" style={{ left: 12, right: 12, bottom: 20, padding: isBatch ? '14px 8px 6px 16px' : '0 8px 0 16px', borderRadius: 4, background: '#322f35', color: '#f5eff7', boxShadow: '0 4px 8px rgba(0,0,0,0.2)' }}>
          {isBatch ? (
            <>
              <div className="flex" style={{ gap: 8 }}>
                <div className="min-w-0 flex-1" style={{ fontSize: 14, lineHeight: 1.43 }}>{message}{detail && <span style={{ color: '#cac4d0' }}> · {detail}</span>}</div>
                <Icon name="X" size={20} color="#cac4d0" />
              </div>
              <div className="flex justify-end"><span style={{ fontSize: 14, fontWeight: 500, color: '#d0bcff', padding: '10px 12px' }}>{action}</span></div>
            </>
          ) : (
            <div className="flex items-center" style={{ minHeight: 48 }}>
              <span className="flex-1" style={{ fontSize: 14 }}>{message}</span>
              <span style={{ fontSize: 14, fontWeight: 500, color: '#d0bcff', padding: '0 12px' }}>{action}</span>
            </div>
          )}
        </div>
      )}
    </Phone>
  );
}

/* ================================================================== */
/* 7. Upload progress                                                  */
/* ================================================================== */

const FILE_ICON: Record<string, [string, string]> = {
  pdf: ['FileText', '#f04438'],
  img: ['FileImage', '#f79009'],
  vid: ['FileVideo', '#7a5af8'],
  sheet: ['FileSpreadsheet', '#12b76a'],
  zip: ['FileArchive', '#667085'],
  doc: ['FileText', '#2e90fa'],
};

/**
 * kinds: web-drive · web-done · web-ai · ios-sheet · ios-live · ios-done · m3-panel · m3-notification · m3-expressive
 * spec.files: `name::size::progress(0-100)::state(uploading|paused|done|error|queued)::type(pdf|img|vid|sheet|zip|doc)`
 * spec: title, eta, folder, accent
 */
export function UploadProgressR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-sheet' : platform === 'android' ? 'm3-panel' : 'web-drive');
  const t = theme(platform, false, str(spec, 'accent') || undefined);
  const files = recs(spec, 'files').map(([name, size, p, state, type]) => ({ name, size, p: Number(p) || 0, state: state || 'uploading', type: type || 'doc' }));
  const title = str(spec, 'title', `Uploading ${files.length} items`);
  const eta = str(spec, 'eta');
  const folder = str(spec, 'folder', 'My Drive');
  const done = files.filter((f) => f.state === 'done').length;
  const overall = files.length ? Math.round(files.reduce((a, f) => a + (f.state === 'done' ? 100 : f.p), 0) / files.length) : 0;

  const stateIcon = (f: (typeof files)[number], size = 22) => {
    if (f.state === 'done') return <span style={{ color: t.good }}><Icon name="CircleCheck" size={size} /></span>;
    if (f.state === 'error') return <span style={{ color: t.bad }}><Icon name="CircleAlert" size={size} /></span>;
    if (f.state === 'queued') return <span style={{ color: t.faint }}><Icon name="Clock" size={size - 2} /></span>;
    return (
      <Ring size={size} value={f.p / 100} color={f.state === 'paused' ? t.faint : t.accent} track={alpha('#98a2b3', 0.25)} stroke={2.6}>
        {''}
      </Ring>
    );
  };
  const stateText = (f: (typeof files)[number]) =>
    f.state === 'done' ? f.size : f.state === 'error' ? 'Upload failed · Retry' : f.state === 'paused' ? `Paused · ${f.p}%` : f.state === 'queued' ? 'Waiting…' : `${f.p}% of ${f.size}`;

  if (platform === 'web') {
    const isDone = kind === 'web-done';
    const ai = kind === 'web-ai';
    return (
      <Canvas t={t} w={420} h={420} pad={0} bg="#f9fafb">
        <div style={{ padding: 16, opacity: 0.55 }}>
          <div style={{ fontSize: 18, fontWeight: 600 }}>{folder}</div>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 10, marginTop: 12 }}>
            {['Brand assets', 'Contracts', 'Q4 planning'].map((f) => (
              <div key={f} className="flex items-center" style={{ gap: 6, padding: '10px', borderRadius: 10, background: '#fff', border: `1px solid ${LINE}`, fontSize: 12.5 }}><Icon name="Folder" size={15} color={SUB} /><span className="truncate">{f}</span></div>
            ))}
          </div>
        </div>
        <div data-m="panel" role="region" aria-label="Uploads" className="absolute overflow-hidden" style={{ right: 16, bottom: 16, width: 340, borderRadius: 14, background: '#fff', boxShadow: '0 24px 48px -12px rgba(16,24,40,0.25), 0 0 0 1px rgba(16,24,40,0.06)' }}>
          <div className="flex items-center" style={{ gap: 8, padding: '12px 14px', background: isDone ? '#fff' : '#f2f4f7' }}>
            {ai && <Icon name="Sparkles" size={16} color="#7a5af8" />}
            <span style={{ flex: 1, fontSize: 14.5, fontWeight: 600 }}>{isDone ? `${done} uploads complete` : title}</span>
            <Icon name="ChevronDown" size={18} color={SUB} />
            <Icon name="X" size={18} color={SUB} />
          </div>
          {!isDone && (
            <div className="flex items-center justify-between" style={{ padding: '8px 14px', fontSize: 12.5, color: SUB, borderBottom: `1px solid ${LINE}` }}>
              <span>{eta}</span>
              <span style={{ fontWeight: 600, color: t.accent }}>Cancel all</span>
            </div>
          )}
          {files.map((f, i) => {
            const [ic, col] = FILE_ICON[f.type] ?? FILE_ICON.doc;
            return (
              <div key={i} data-m="file" className="flex items-center" style={{ gap: 10, padding: '10px 14px' }}>
                <span style={{ color: col }}><Icon name={ic} size={20} /></span>
                <div className="min-w-0 flex-1">
                  <div className="truncate" style={{ fontSize: 13.5, fontWeight: 500 }}>{f.name}</div>
                  {ai && f.state === 'done' ? (
                    <div className="flex items-center" style={{ gap: 4, fontSize: 12, color: '#6941c6' }}><Icon name="Sparkles" size={11} />Indexed · summary ready</div>
                  ) : ai && f.p >= 100 ? (
                    <div style={{ fontSize: 12, color: '#6941c6', animation: 'b09-pulse 1.4s ease-in-out infinite' }}>Reading and indexing for search…</div>
                  ) : (
                    <div style={{ fontSize: 12, color: f.state === 'error' ? t.bad : SUB }}>{stateText(f)}</div>
                  )}
                  {!isDone && (f.state === 'uploading' || f.state === 'paused') && f.p < 100 && (
                    <div style={{ marginTop: 5 }}><Bar value={f.p} color={f.state === 'paused' ? '#98a2b3' : t.accent} track="#eaecf0" h={4} /></div>
                  )}
                </div>
                {!isDone && f.state === 'uploading' && f.p < 100 && <span className="grid place-items-center" aria-label="Pause" style={{ width: 26, height: 26, borderRadius: 13, color: SUB }}><Icon name="Pause" size={15} /></span>}
                {!isDone && f.state === 'paused' && <span className="grid place-items-center" aria-label="Resume" style={{ width: 26, height: 26, borderRadius: 13, color: t.accent }}><Icon name="Play" size={15} /></span>}
                {stateIcon(f, 20)}
              </div>
            );
          })}
          {isDone && (
            <div className="flex items-center justify-between" style={{ padding: '10px 14px', borderTop: `1px solid ${LINE}`, fontSize: 13 }}>
              <span style={{ color: SUB }}>Saved to <b style={{ color: INK, fontWeight: 600 }}>{folder}</b></span>
              <span style={{ fontWeight: 600, color: t.accent }}>Open folder</span>
            </div>
          )}
        </div>
      </Canvas>
    );
  }

  if (platform === 'ios') {
    if (kind === 'ios-live') {
      const cur = files.find((f) => f.state === 'uploading') ?? files[0];
      return (
        <Phone t={t} h={640} bg={WALLPAPER_NIGHT} light>
          <div data-m="island" className="absolute flex items-center justify-between" style={{ left: '50%', transform: 'translateX(-50%)', top: 10, width: 124, height: 34, borderRadius: 17, background: '#000', padding: '0 12px', color: '#fff' }}>
            <Icon name="CloudUpload" size={16} color={t.accent} />
            <Ring size={20} value={overall / 100} color={t.accent} track="rgba(255,255,255,0.2)">{''}</Ring>
          </div>
          <div className="flex flex-col items-center" style={{ color: '#fff', marginTop: 26 }}>
            <div style={{ fontSize: 18, fontWeight: 600, opacity: 0.85 }}>Tuesday 27 October</div>
            <div style={{ fontSize: 88, fontWeight: 700, lineHeight: 1, letterSpacing: -2 }}>9:41</div>
          </div>
          <div className="flex-1" />
          <div data-m="live-activity" style={{ margin: '0 12px 30px', padding: 16, borderRadius: 26, ...glass(true), color: '#fff' }}>
            <div className="flex items-center" style={{ gap: 12 }}>
              <AppIcon icon="CloudUpload" color={t.accent.startsWith('#') ? t.accent : IOS_BLUE} size={40} radius={10} />
              <div className="min-w-0 flex-1">
                <div style={{ fontSize: 15, fontWeight: 600 }}>{title}</div>
                <div className="truncate" style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)' }}>{cur ? cur.name : ''} · {eta}</div>
              </div>
              <span style={{ fontSize: 28, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{overall}%</span>
            </div>
            <div style={{ marginTop: 12 }}><Bar value={overall} color="#fff" track="rgba(255,255,255,0.2)" h={6} /></div>
            <div className="flex justify-between" style={{ marginTop: 8, fontSize: 13, color: 'rgba(255,255,255,0.65)' }}>
              <span>{done} of {files.length} done</span>
              <span className="flex items-center" style={{ gap: 4 }}><Icon name="Pause" size={13} />Pause</span>
            </div>
          </div>
        </Phone>
      );
    }
    const isDone = kind === 'ios-done';
    return (
      <Phone t={t} h={640} bg="#d1d1d6">
        <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.25)' }} />
        <div data-m="sheet" className="absolute" style={{ left: 0, right: 0, bottom: 0, top: isDone ? 110 : 200, borderRadius: '38px 38px 0 0', background: IOS_BG }}>
          <div style={{ width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)', margin: '6px auto 0' }} />
          <div className="flex items-center justify-between" style={{ padding: '10px 16px' }}>
            <span style={{ fontSize: 17, color: t.accent }}>{isDone ? '' : 'Pause All'}</span>
            <span style={{ fontSize: 17, fontWeight: 600 }}>{isDone ? 'Uploads' : title}</span>
            <span style={{ fontSize: 17, fontWeight: 600, color: t.accent }}>Done</span>
          </div>
          {isDone ? (
            <div className="flex flex-col items-center" style={{ padding: '10px 20px 16px', textAlign: 'center' }}>
              <CheckBadge size={52} color={t.good} />
              <div style={{ fontSize: 20, fontWeight: 700, marginTop: 14 }}>{done} files uploaded</div>
              <div style={{ fontSize: 15, color: t.sub, marginTop: 2 }}>Saved to {folder}</div>
            </div>
          ) : (
            <div style={{ padding: '0 16px 10px' }}>
              <Bar value={overall} color={t.accent} track="rgba(120,120,128,0.2)" h={4} />
              <div style={{ fontSize: 13, color: t.sub, marginTop: 6 }}>{eta}</div>
            </div>
          )}
          <div style={{ margin: '0 16px', borderRadius: 12, background: '#fff', overflow: 'hidden' }}>
            {files.map((f, i) => {
              const [ic, col] = FILE_ICON[f.type] ?? FILE_ICON.doc;
              return (
                <div key={i} data-m="file" className="flex items-center" style={{ gap: 12, padding: '0 16px', minHeight: 60 }}>
                  <span className="grid place-items-center" style={{ width: 36, height: 36, borderRadius: 8, background: alpha(col, 0.12), color: col }}><Icon name={ic} size={19} /></span>
                  <div className="flex min-w-0 flex-1 items-center" style={{ gap: 10, borderBottom: i < files.length - 1 ? `0.5px solid ${IOS_SEP}` : 'none', padding: '10px 0', alignSelf: 'stretch' }}>
                    <div className="min-w-0 flex-1">
                      <div className="truncate" style={{ fontSize: 17 }}>{f.name}</div>
                      <div style={{ fontSize: 13, color: f.state === 'error' ? t.bad : t.sub }}>{isDone ? f.size : stateText(f)}</div>
                    </div>
                    {isDone ? <Icon name="CircleCheck" size={22} color={t.good} /> : f.state === 'uploading' ? (
                      <Ring size={28} value={f.p / 100} color={t.accent} track="rgba(120,120,128,0.2)" stroke={3}><span style={{ display: 'block', width: 8, height: 8, borderRadius: 1.5, background: t.accent }} /></Ring>
                    ) : f.state === 'paused' ? <Icon name="CirclePlay" size={26} color={t.accent} /> : stateIcon(f, 24)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Phone>
    );
  }

  // Android
  if (kind === 'm3-notification') {
    return (
      <Phone t={t} h={600} bg="#0f0d13" light>
        <div style={{ padding: '6px 22px 14px', color: '#e6e0e9', fontSize: 15 }}>Tue, 27 Oct</div>
        <div className="flex flex-col" style={{ padding: '0 10px', gap: 3 }}>
          {files.slice(0, 2).map((f, i) => (
            <div key={i} data-m="notification" style={{ background: '#2b2930', padding: '14px 16px', borderRadius: i === 0 ? '28px 28px 6px 6px' : '6px 6px 28px 28px', color: '#e6e0e9' }}>
              <div className="flex items-center" style={{ gap: 8, fontSize: 12.5, color: '#cac4d0' }}>
                <Icon name="CloudUpload" size={16} color="#d0bcff" /> {str(spec, 'app', 'Vault Drive')} · {f.state === 'done' ? 'now' : eta}
              </div>
              <div style={{ fontSize: 15, fontWeight: 500, marginTop: 6 }}>{f.state === 'done' ? 'Upload complete' : f.state === 'paused' ? 'Upload paused' : `Uploading ${f.name}`}</div>
              <div className="truncate" style={{ fontSize: 14, color: '#cac4d0' }}>{f.state === 'done' ? f.name : stateText(f)}</div>
              {f.state !== 'done' && <div style={{ marginTop: 10 }}><Bar value={f.p} color="#d0bcff" track="#4a4458" h={4} /></div>}
              <div className="flex" style={{ gap: 8, marginTop: 10 }}>
                {(f.state === 'done' ? ['Open', 'Share'] : [f.state === 'paused' ? 'Resume' : 'Pause', 'Cancel']).map((a) => (
                  <span key={a} style={{ height: 32, padding: '0 14px', borderRadius: 16, background: '#4a4458', color: '#e8def8', fontSize: 13.5, fontWeight: 500, display: 'inline-flex', alignItems: 'center' }}>{a}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Phone>
    );
  }
  const isExp = kind === 'm3-expressive';
  return (
    <Phone t={t} h={640}>
      <div className="flex items-center" style={{ height: 64, padding: '0 4px' }}>
        <span className="grid place-items-center" style={{ width: 48, height: 48 }}><Icon name="X" size={22} /></span>
        <span style={{ fontSize: 22, flex: 1 }}>{isExp ? '' : 'Uploads'}</span>
        <Btn t={t} kind="ghost" small>{isExp ? 'Pause all' : 'Cancel all'}</Btn>
      </div>
      {isExp ? (
        <div style={{ padding: '0 20px 16px' }}>
          <div className="flex items-end justify-between">
            <div>
              <div style={{ fontSize: 14, fontWeight: 500, color: M.primary }}>{title}</div>
              <div style={{ fontSize: 57, lineHeight: 1, fontWeight: 400, letterSpacing: -1, marginTop: 6, fontVariantNumeric: 'tabular-nums' }}>{overall}%</div>
            </div>
            <span style={{ fontSize: 14, color: M.onVar, paddingBottom: 6 }}>{eta}</span>
          </div>
          <div style={{ marginTop: 14 }}><WavyBar value={overall} color={M.primary} track={M.sec} w={320} /></div>
        </div>
      ) : (
        <div style={{ padding: '0 16px 12px', fontSize: 14, color: M.onVar }}>{title} · {eta}</div>
      )}
      <div className="flex flex-col" style={{ gap: isExp ? 3 : 8, padding: '0 16px' }}>
        {files.map((f, i, arr) => {
          const [ic] = FILE_ICON[f.type] ?? FILE_ICON.doc;
          const r = isExp ? { borderTopLeftRadius: i === 0 ? 24 : 6, borderTopRightRadius: i === 0 ? 24 : 6, borderBottomLeftRadius: i === arr.length - 1 ? 24 : 6, borderBottomRightRadius: i === arr.length - 1 ? 24 : 6 } : { borderRadius: 16 };
          return (
            <div key={i} data-m="file" className="flex items-center" style={{ gap: 14, padding: '12px 12px 12px 14px', background: isExp ? M.sc : M.surface, border: isExp ? 'none' : `1px solid ${M.outlineVar}`, ...r }}>
              <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: f.state === 'done' ? 20 : 12, background: f.state === 'done' ? '#c4eed0' : f.state === 'error' ? M.errCont : M.primCont, color: f.state === 'done' ? '#0a3818' : f.state === 'error' ? M.error : M.onPrimCont }}>
                <Icon name={f.state === 'done' ? 'Check' : f.state === 'error' ? 'CircleAlert' : ic} size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate" style={{ fontSize: 16 }}>{f.name}</div>
                <div style={{ fontSize: 13, color: f.state === 'error' ? M.error : M.onVar }}>{stateText(f)}</div>
                {(f.state === 'uploading' || f.state === 'paused') && <div style={{ marginTop: 6 }}><Bar value={f.p} color={f.state === 'paused' ? M.outline : M.primary} track={M.sec} h={4} /></div>}
              </div>
              <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, color: M.onVar }}>
                <Icon name={f.state === 'uploading' ? 'Pause' : f.state === 'paused' ? 'Play' : f.state === 'error' ? 'RotateCw' : f.state === 'done' ? 'EllipsisVertical' : 'X'} size={20} />
              </span>
            </div>
          );
        })}
      </div>
    </Phone>
  );
}

/* ================================================================== */
/* 8. Receipt                                                          */
/* ================================================================== */

/** Bottom edge with punched semicircles (perforated paper). */
function Perforation({ paper, bg, size = 12 }: { paper: string; bg: string; size?: number }) {
  return <div aria-hidden style={{ height: size, background: `radial-gradient(circle at ${size * 0.6}px ${size}px, ${bg} ${size * 0.5}px, ${paper} ${size * 0.5 + 0.5}px)`, backgroundSize: `${size * 1.2}px ${size}px`, backgroundRepeat: 'repeat-x' }} />;
}
/** Tear line across the paper with side notches. */
function TearLine({ bg, line }: { bg: string; line: string }) {
  return (
    <div aria-hidden className="relative" style={{ height: 20, margin: '4px 0' }}>
      <span className="absolute" style={{ left: -10, top: 0, width: 20, height: 20, borderRadius: 10, background: bg }} />
      <span className="absolute" style={{ right: -10, top: 0, width: 20, height: 20, borderRadius: 10, background: bg }} />
      <span className="absolute" style={{ left: 16, right: 16, top: 10, borderTop: `2px dashed ${line}` }} />
    </div>
  );
}

/**
 * kinds: web-receipt · web-email · web-dark · ios-wallet · ios-paper · ios-glass · m3-receipt · m3-paper · m3-expressive
 * spec: merchant, icon, color, date, items (`name::qty::price`), totals (`label::value`), total, method, txn, status, address, accent
 */
export function ReceiptR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-wallet' : platform === 'android' ? 'm3-receipt' : 'web-receipt');
  const dark = kind === 'web-dark';
  const t = theme(platform, dark, str(spec, 'accent') || undefined);
  const merchant = str(spec, 'merchant', 'Fernwood Coffee');
  const icon = str(spec, 'icon', 'Coffee');
  const color = str(spec, 'color', '#7a5af8');
  const date = str(spec, 'date');
  const items = recs(spec, 'items');
  const totals = recs(spec, 'totals');
  const total = str(spec, 'total', '£0.00');
  const method = str(spec, 'method');
  const txn = str(spec, 'txn');
  const status = str(spec, 'status', 'Paid');
  const address = str(spec, 'address');
  const mono = 'ui-monospace, SFMono-Regular, Menlo, monospace';

  const lines = (fs: number, sub: string, line: string, dashed = false) => (
    <>
      <div data-m="items">
        {items.map(([n, q, p], i) => (
          <div key={i} className="flex" style={{ gap: 10, padding: '5px 0', fontSize: fs }}>
            <span style={{ color: sub, width: 22, fontVariantNumeric: 'tabular-nums' }}>{q}×</span>
            <span className="min-w-0 flex-1 truncate">{n}</span>
            <span style={{ fontVariantNumeric: 'tabular-nums' }}>{p}</span>
          </div>
        ))}
      </div>
      <div style={{ borderTop: `1px ${dashed ? 'dashed' : 'solid'} ${line}`, margin: '8px 0', paddingTop: 6 }}>
        {totals.map(([l, v], i) => (
          <div key={i} className="flex justify-between" style={{ padding: '3px 0', fontSize: fs - 1, color: sub }}>
            <span>{l}</span>
            <span style={{ fontVariantNumeric: 'tabular-nums' }}>{v}</span>
          </div>
        ))}
        <div data-m="total" className="flex justify-between" style={{ padding: '6px 0 0', fontSize: fs + 2, fontWeight: 700 }}>
          <span>Total</span>
          <span style={{ fontVariantNumeric: 'tabular-nums' }}>{total}</span>
        </div>
      </div>
    </>
  );

  if (platform === 'web') {
    if (kind === 'web-email') {
      return (
        <Canvas t={t} w={460} pad={0} bg="#f2f4f7">
          <div className="flex items-center" style={{ gap: 10, padding: '12px 16px', background: '#fff', borderBottom: `1px solid ${LINE}` }}>
            <AppIcon icon={icon} color={color} size={32} radius={16} />
            <div className="min-w-0 flex-1">
              <div style={{ fontSize: 13.5 }}><b style={{ fontWeight: 600 }}>{merchant}</b> <span style={{ color: SUB }}>&lt;receipts@{merchant.toLowerCase().replace(/[^a-z]/g, '')}.co&gt;</span></div>
              <div style={{ fontSize: 12.5, color: SUB }}>Your receipt from {merchant} #{txn.slice(-6)}</div>
            </div>
            <span style={{ fontSize: 12, color: SUB }}>{date.split('·')[0]}</span>
          </div>
          <div style={{ padding: 20 }}>
            <div data-m="paper" style={{ background: '#fff', borderRadius: 12, padding: '24px 24px 20px', border: `1px solid ${LINE}` }}>
              <div className="flex flex-col items-center" style={{ textAlign: 'center' }}>
                <AppIcon icon={icon} color={color} size={44} radius={12} />
                <div style={{ fontSize: 14, color: SUB, marginTop: 12 }}>Receipt from {merchant}</div>
                <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: -0.5, marginTop: 2 }}>{total}</div>
                <div style={{ fontSize: 13, color: SUB }}>{date}</div>
              </div>
              <div style={{ marginTop: 18, fontSize: 11.5, fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase', color: '#98a2b3' }}>Summary</div>
              <div style={{ marginTop: 6, padding: '6px 14px', borderRadius: 8, background: '#f9fafb' }}>{lines(14, SUB, LINE)}</div>
              <div className="grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 10, marginTop: 14, fontSize: 13 }}>
                <div><div style={{ color: '#98a2b3', fontSize: 12 }}>Payment method</div><div style={{ marginTop: 2 }}>{method}</div></div>
                <div><div style={{ color: '#98a2b3', fontSize: 12 }}>Receipt number</div><div style={{ marginTop: 2, fontFamily: mono, fontSize: 12.5 }}>{txn}</div></div>
              </div>
              <div className="flex" style={{ gap: 8, marginTop: 18 }}>
                <Btn t={t} small icon="Download">Download PDF</Btn>
                <Btn t={t} small kind="outline">View in browser</Btn>
              </div>
            </div>
            <div style={{ fontSize: 12, color: SUB, textAlign: 'center', marginTop: 12, lineHeight: 1.5 }}>{address}</div>
          </div>
        </Canvas>
      );
    }
    if (kind === 'web-dark') {
      return (
        <Canvas t={t} w={440} pad={18} bg="#0b0d12">
          <div className="flex items-center justify-between">
            <span className="flex items-center" style={{ gap: 10 }}>
              <AppIcon icon={icon} color={color} size={34} radius={10} />
              <span><span style={{ display: 'block', fontSize: 14.5, fontWeight: 600 }}>{merchant}</span><span style={{ fontSize: 12.5, color: t.sub }}>{date}</span></span>
            </span>
            <span className="flex items-center" style={{ gap: 5, fontSize: 12, fontWeight: 600, padding: '3px 9px', borderRadius: 999, background: alpha(color, 0.16), color }}><Icon name="Check" size={12} strokeWidth={3} />{status}</span>
          </div>
          <div data-m="bento" className="grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 8, marginTop: 14 }}>
            <div style={{ gridColumn: 'span 2', padding: 16, borderRadius: 16, background: '#14171f', border: `1px solid ${t.line}` }}>
              <div style={{ fontSize: 12.5, color: t.sub }}>Total charged</div>
              <div style={{ fontSize: 44, fontWeight: 700, letterSpacing: -1.5, lineHeight: 1.1, fontVariantNumeric: 'tabular-nums' }}>{total}</div>
            </div>
            <div style={{ padding: 14, borderRadius: 16, background: '#14171f', border: `1px solid ${t.line}` }}>
              <Icon name="CreditCard" size={16} color={t.sub} />
              <div style={{ fontSize: 12, color: t.sub, marginTop: 8 }}>Paid with</div>
              <div className="truncate" style={{ fontSize: 13.5, fontWeight: 500 }}>{method}</div>
            </div>
            <div style={{ padding: 14, borderRadius: 16, background: color, color: '#0b0d12' }}>
              <Icon name="Receipt" size={16} />
              <div style={{ fontSize: 12, marginTop: 8, opacity: 0.75 }}>Transaction</div>
              <div className="truncate" style={{ fontSize: 13, fontWeight: 600, fontFamily: mono }}>{txn}</div>
            </div>
            <div style={{ gridColumn: 'span 2', padding: '10px 16px', borderRadius: 16, background: '#14171f', border: `1px solid ${t.line}` }}>{lines(13.5, t.sub, t.line)}</div>
          </div>
          <div className="flex" style={{ gap: 8, marginTop: 10 }}>
            <Btn t={t} kind="outline" small icon="Share" style={{ flex: 1, color: t.ink, borderColor: t.line }}>Share</Btn>
            <Btn t={t} small icon="Download" style={{ flex: 1, background: '#f5f6f8', color: '#0b0d12' }}>Download</Btn>
          </div>
        </Canvas>
      );
    }
    return (
      <Canvas t={t} w={400} pad={24} bg="#eef0f3">
        <div data-m="paper" style={{ filter: 'drop-shadow(0 12px 24px rgba(16,24,40,0.12))' }}>
          <div style={{ background: '#fff', borderRadius: '14px 14px 0 0', padding: '22px 22px 10px' }}>
            <div className="flex flex-col items-center" style={{ textAlign: 'center' }}>
              <AppIcon icon={icon} color={color} size={44} radius={22} />
              <div style={{ fontSize: 16, fontWeight: 600, marginTop: 10 }}>{merchant}</div>
              <div style={{ fontSize: 12.5, color: SUB }}>{address}</div>
              <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: -1, marginTop: 12, fontVariantNumeric: 'tabular-nums' }}>{total}</div>
              <span className="flex items-center" style={{ gap: 4, fontSize: 12, fontWeight: 600, color: '#067647', background: '#ecfdf3', padding: '2px 8px', borderRadius: 999, marginTop: 4 }}><Icon name="CircleCheck" size={12} />{status} · {date}</span>
            </div>
            <div style={{ borderTop: `1px dashed #d0d5dd`, margin: '16px 0 8px' }} />
            {lines(14, SUB, '#d0d5dd', true)}
            <div style={{ borderTop: `1px dashed #d0d5dd`, margin: '8px 0', paddingTop: 8, fontSize: 12.5, color: SUB }}>
              <div className="flex justify-between"><span>{method}</span><span>Approved</span></div>
              <div className="flex justify-between" style={{ marginTop: 3, fontFamily: mono, fontSize: 12 }}><span>TXN</span><span>{txn}</span></div>
            </div>
            <div aria-hidden style={{ height: 28, margin: '10px 20px 0', background: 'repeating-linear-gradient(90deg, #101828 0 2px, transparent 2px 4px, #101828 4px 5px, transparent 5px 8px, #101828 8px 11px, transparent 11px 12px)' }} />
          </div>
          <Perforation paper="#fff" bg="#eef0f3" />
        </div>
        <div className="flex" style={{ gap: 8, marginTop: 16 }}>
          <Btn t={t} kind="outline" icon="Share2" style={{ flex: 1, background: '#fff' }}>Share</Btn>
          <Btn t={t} icon="Download" style={{ flex: 1, background: INK }}>Download PDF</Btn>
        </div>
      </Canvas>
    );
  }

  if (platform === 'ios') {
    if (kind === 'ios-wallet') {
      return (
        <Phone t={t} h={700}>
          <div className="flex items-center justify-between" style={{ padding: '0 16px', height: 44 }}>
            <span className="grid place-items-center" style={{ width: 36, height: 36, borderRadius: 18, background: 'rgba(118,118,128,0.12)', color: '#000' }}><Icon name="ChevronLeft" size={20} /></span>
            <span style={{ color: t.accent, fontSize: 17 }}>Done</span>
          </div>
          <div className="flex flex-col items-center" style={{ padding: '0 16px 10px', textAlign: 'center' }}>
            <AppIcon icon={icon} color={color} size={56} radius={28} />
            <div style={{ fontSize: 15, color: t.sub, marginTop: 10 }}>{merchant}</div>
            <div style={{ fontSize: 44, fontWeight: 700, letterSpacing: -0.5, fontVariantNumeric: 'tabular-nums' }}>{total}</div>
            <div style={{ fontSize: 15, color: t.sub }}>{date}</div>
          </div>
          <div style={{ margin: '0 16px', borderRadius: 12, background: '#fff', padding: '0 16px' }}>
            <div className="flex justify-between" style={{ padding: '11px 0', borderBottom: `0.5px solid ${IOS_SEP}`, fontSize: 17 }}><span style={{ fontWeight: 600 }}>Status: {status}</span></div>
            <div style={{ padding: '8px 0 6px', fontSize: 15, color: t.sub }}>{method}</div>
          </div>
          <div style={{ margin: '16px 16px 0', borderRadius: 12, background: '#fff', padding: '6px 16px' }}>{lines(15, t.sub, IOS_SEP)}</div>
          <div style={{ margin: '16px 16px 0', borderRadius: 12, background: '#fff', overflow: 'hidden' }}>
            {['Share Receipt', 'Report an Issue'].map((a, i) => (
              <div key={a} style={{ padding: '11px 16px', fontSize: 17, color: i ? t.bad : t.accent, borderTop: i ? `0.5px solid ${IOS_SEP}` : 'none' }}>{a}</div>
            ))}
          </div>
          <div style={{ padding: '8px 32px', fontSize: 13, color: t.sub, fontFamily: mono }}>{txn}</div>
        </Phone>
      );
    }
    const isGlass = kind === 'ios-glass';
    const bg = isGlass ? AURORA : '#e5e5ea';
    return (
      <Phone t={t} h={700} bg={bg}>
        <div className="flex items-center justify-between" style={{ padding: '0 16px', height: 44 }}>
          <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, ...glass(false), color: '#000' }}><Icon name="X" size={18} /></span>
          <span style={{ fontSize: 17, fontWeight: 600 }}>Receipt</span>
          <span style={{ width: 40 }} />
        </div>
        <div data-m="paper" style={{ margin: '8px 20px 0', ...(isGlass ? { ...glass(false), borderRadius: 28, padding: '20px 20px 14px' } : { filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.12))' }) }}>
          <div style={isGlass ? {} : { background: '#fff', borderRadius: '18px 18px 0 0', padding: '20px 20px 6px' }}>
            <div className="flex items-center" style={{ gap: 12 }}>
              <AppIcon icon={icon} color={color} size={44} radius={11} />
              <div className="min-w-0 flex-1"><div style={{ fontSize: 17, fontWeight: 600 }}>{merchant}</div><div className="truncate" style={{ fontSize: 13, color: t.sub }}>{date}</div></div>
            </div>
            <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: -0.5, marginTop: 12, fontVariantNumeric: 'tabular-nums' }}>{total}</div>
            {isGlass ? <div style={{ borderTop: '1px solid rgba(0,0,0,0.08)', margin: '10px 0' }} /> : <TearLine bg={bg} line="#d1d1d6" />}
            {lines(15, t.sub, isGlass ? 'rgba(0,0,0,0.1)' : '#d1d1d6', !isGlass)}
            <div style={{ fontSize: 13, color: t.sub, marginTop: 8, paddingBottom: 8 }}>{method} · <span style={{ fontFamily: mono }}>{txn}</span></div>
          </div>
          {!isGlass && <Perforation paper="#fff" bg={bg} size={14} />}
        </div>
        <div className="absolute flex items-center" style={{ left: '50%', transform: 'translateX(-50%)', bottom: 30, gap: 4, padding: 5, borderRadius: 28, ...glass(false), whiteSpace: 'nowrap' }}>
          <span className="flex items-center" style={{ gap: 6, height: 44, padding: '0 18px', borderRadius: 22, fontSize: 15, fontWeight: 600, color: t.accent }}><Icon name="Share" size={18} />Share</span>
          <span className="flex items-center" style={{ gap: 6, height: 44, padding: '0 18px', borderRadius: 22, fontSize: 15, fontWeight: 600, background: t.accent, color: '#fff' }}><Icon name="Download" size={18} />Save PDF</span>
        </div>
      </Phone>
    );
  }

  // Android
  if (kind === 'm3-paper') {
    return (
      <Phone t={t} h={700} bg={M.sch}>
        <div className="flex items-center" style={{ height: 64, padding: '0 4px' }}>
          <span className="grid place-items-center" style={{ width: 48, height: 48 }}><Icon name="ArrowLeft" size={22} /></span>
          <span style={{ fontSize: 22, flex: 1 }}>Receipt</span>
          <span className="grid place-items-center" style={{ width: 48, height: 48, color: M.onVar }}><Icon name="Download" size={22} /></span>
        </div>
        <div data-m="paper" style={{ margin: '4px 20px 0', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.12))' }}>
          <div style={{ background: '#fff', borderRadius: '20px 20px 0 0', padding: '20px 20px 8px' }}>
            <div className="flex flex-col items-center" style={{ textAlign: 'center' }}>
              <AppIcon icon={icon} color={color} size={48} radius={24} />
              <div style={{ fontSize: 16, fontWeight: 500, marginTop: 8 }}>{merchant}</div>
              <div style={{ fontSize: 13, color: M.onVar }}>{date}</div>
            </div>
            <TearLine bg={M.sch} line={M.outlineVar} />
            {lines(14, M.onVar, M.outlineVar, true)}
            <div style={{ fontSize: 12.5, color: M.onVar, marginTop: 6 }}>{method}</div>
            <div style={{ fontSize: 12, color: M.outline, fontFamily: mono, marginTop: 2, paddingBottom: 6 }}>{txn}</div>
          </div>
          <Perforation paper="#fff" bg={M.sch} />
        </div>
        <span className="absolute flex items-center" style={{ right: 16, bottom: 24, gap: 10, height: 56, padding: '0 20px', borderRadius: 16, background: M.primCont, color: M.onPrimCont, fontSize: 16, fontWeight: 500, boxShadow: '0 4px 8px rgba(0,0,0,0.15)' }}><Icon name="Share2" size={22} />Share</span>
      </Phone>
    );
  }
  const isExp = kind === 'm3-expressive';
  return (
    <Phone t={t} h={700}>
      <div className="flex items-center" style={{ height: 64, padding: '0 4px' }}>
        <span className="grid place-items-center" style={{ width: 48, height: 48 }}><Icon name="ArrowLeft" size={22} /></span>
        <span className="flex-1" />
        <span className="grid place-items-center" style={{ width: 48, height: 48, color: M.onVar }}><Icon name="Share2" size={22} /></span>
        <span className="grid place-items-center" style={{ width: 48, height: 48, color: M.onVar }}><Icon name="EllipsisVertical" size={22} /></span>
      </div>
      {isExp ? (
        <div style={{ margin: '0 16px', padding: 20, borderRadius: 32, background: M.primCont, color: M.onPrimCont }}>
          <div className="flex items-center justify-between">
            <Scallop size={64} color={M.primary} n={8} depth={0.08}><Icon name={icon} size={28} color="#fff" /></Scallop>
            <span className="flex items-center" style={{ gap: 6, height: 32, padding: '0 12px', borderRadius: 16, background: '#fff', fontSize: 14, fontWeight: 500 }}><Icon name="Check" size={16} />{status}</span>
          </div>
          <div style={{ fontSize: 16, marginTop: 16 }}>{merchant}</div>
          <div style={{ fontSize: 57, lineHeight: 1, letterSpacing: -1, marginTop: 4, fontVariantNumeric: 'tabular-nums' }}>{total}</div>
          <div style={{ fontSize: 14, marginTop: 8, opacity: 0.8 }}>{date}</div>
        </div>
      ) : (
        <div className="flex flex-col items-center" style={{ padding: '0 16px 16px', textAlign: 'center' }}>
          <AppIcon icon={icon} color={color} size={56} radius={28} />
          <div style={{ fontSize: 16, marginTop: 10 }}>{merchant}</div>
          <div style={{ fontSize: 45, lineHeight: 1.15, fontVariantNumeric: 'tabular-nums' }}>{total}</div>
          <span className="flex items-center" style={{ gap: 6, height: 32, padding: '0 12px', borderRadius: 8, background: M.sec, color: M.onSec, fontSize: 14, fontWeight: 500, marginTop: 6 }}><Icon name="Check" size={16} />{status} · {date}</span>
        </div>
      )}
      <div style={{ margin: '12px 16px 0', padding: '8px 16px', borderRadius: isExp ? 24 : 16, background: M.sc }}>{lines(15, M.onVar, M.outlineVar)}</div>
      <div className="flex items-center" style={{ gap: 16, padding: '14px 24px' }}>
        <Icon name="CreditCard" size={22} color={M.onVar} />
        <div className="min-w-0 flex-1"><div style={{ fontSize: 16 }}>{method}</div><div className="truncate" style={{ fontSize: 13, color: M.onVar, fontFamily: mono }}>{txn}</div></div>
        <Icon name="Copy" size={20} color={M.onVar} />
      </div>
      <div className="flex" style={{ gap: 8, padding: '0 16px' }}>
        <Btn t={t} kind="outline" icon="Download" style={{ flex: 1 }}>PDF</Btn>
        <Btn t={t} kind="tonal" icon="Flag" style={{ flex: 1 }}>Get help</Btn>
      </div>
    </Phone>
  );
}

/* ================================================================== */
/* 9. Countdown                                                        */
/* ================================================================== */

const pad2 = (n: number) => String(Math.max(0, Math.floor(n))).padStart(2, '0');

/** One flip-clock card: two halves split by a hinge line. */
function FlipCard({ value, w = 64, h = 84, bg = '#1d2939', ink = '#fff', r = 10, fs = 52 }: { value: string; w?: number; h?: number; bg?: string; ink?: string; r?: number; fs?: number }) {
  return (
    <span className="relative grid place-items-center overflow-hidden" style={{ width: w, height: h, borderRadius: r, background: `linear-gradient(180deg, ${alpha(bg, 1)} 0%, ${alpha(bg, 1)} 50%, ${alpha(bg, 0.92)} 50%)`, color: ink, fontSize: fs, fontWeight: 700, fontVariantNumeric: 'tabular-nums', letterSpacing: -1, boxShadow: '0 6px 14px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.08)' }}>
      {value}
      <span className="absolute" style={{ left: 0, right: 0, top: '50%', height: 1.5, background: 'rgba(0,0,0,0.45)' }} />
      <span className="absolute" style={{ left: -3, top: '50%', width: 6, height: 10, marginTop: -5, borderRadius: 3, background: 'rgba(0,0,0,0.5)' }} />
      <span className="absolute" style={{ right: -3, top: '50%', width: 6, height: 10, marginTop: -5, borderRadius: 3, background: 'rgba(0,0,0,0.5)' }} />
    </span>
  );
}

/**
 * kinds: web-sale · web-flip · web-otp · ios-launch · ios-otp · ios-live · m3-sale · m3-otp · m3-expressive
 * spec: title, sub, days, hours, minutes, seconds, cta, code (OTP digits entered), digits, phone, resend (seconds left), total, accent
 */
export function CountdownR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-launch' : platform === 'android' ? 'm3-sale' : 'web-sale');
  const t = theme(platform, false, str(spec, 'accent') || undefined);
  const title = str(spec, 'title');
  const sub = str(spec, 'sub');
  const cta = str(spec, 'cta');
  const units: [string, string][] = [
    [pad2(num(spec, 'days')), 'Days'],
    [pad2(num(spec, 'hours')), 'Hours'],
    [pad2(num(spec, 'minutes')), 'Mins'],
    [pad2(num(spec, 'seconds')), 'Secs'],
  ];
  const shown = num(spec, 'days') > 0 ? units : units.slice(1);
  const code = str(spec, 'code');
  const digits = num(spec, 'digits', 6);
  const phone = str(spec, 'phone');
  const resend = num(spec, 'resend', 42);
  const total = num(spec, 'total', 60);
  const mmss = `${Math.floor(resend / 60)}:${pad2(resend % 60)}`;

  const otpBoxes = (style: (filled: boolean, active: boolean) => CSSProperties, fs: number) => (
    <div data-m="otp" className="flex justify-center" style={{ gap: 8 }}>
      {Array.from({ length: digits }, (_, i) => {
        const ch = code[i] ?? '';
        const active = i === code.length;
        return (
          <span key={i} className="grid place-items-center" style={{ fontSize: fs, fontWeight: 600, fontVariantNumeric: 'tabular-nums', ...style(!!ch, active) }}>
            {ch || (active ? <span style={{ width: 2, height: fs, background: t.accent, animation: 'b09-blink 1s steps(1) infinite' }} /> : '')}
          </span>
        );
      })}
    </div>
  );

  if (platform === 'web') {
    if (kind === 'web-otp') {
      return (
        <Canvas t={t} w={400} pad={28}>
          <span className="grid place-items-center" style={{ width: 44, height: 44, borderRadius: 12, border: `1px solid ${LINE}`, boxShadow: '0 1px 2px rgba(16,24,40,0.05)' }}><Icon name="Smartphone" size={20} /></span>
          <div style={{ fontSize: 22, fontWeight: 600, marginTop: 16, letterSpacing: -0.3 }}>{title}</div>
          <div style={{ fontSize: 14, color: SUB, marginTop: 4, lineHeight: 1.5 }}>{sub} <b style={{ color: INK, fontWeight: 500 }}>{phone}</b></div>
          <div style={{ marginTop: 20 }}>{otpBoxes((f, a) => ({ width: 48, height: 56, borderRadius: 10, border: `1px solid ${a ? t.accent : f ? '#d0d5dd' : LINE}`, boxShadow: a ? `0 0 0 4px ${alpha(t.accent, 0.14)}` : '0 1px 2px rgba(16,24,40,0.05)' }), 26)}</div>
          <Btn t={t} full style={{ marginTop: 20, opacity: code.length < digits ? 0.5 : 1 }}>{cta || 'Verify'}</Btn>
          <div data-m="resend" className="flex items-center justify-center" style={{ gap: 8, marginTop: 16, fontSize: 13.5, color: SUB }}>
            <Ring size={18} value={resend / total} color={t.accent} track={LINE} stroke={2} />
            Didn’t get it? Resend in <b style={{ color: INK, fontVariantNumeric: 'tabular-nums' }}>{mmss}</b>
          </div>
        </Canvas>
      );
    }
    if (kind === 'web-flip') {
      return (
        <Canvas t={t} w={460} pad={28} bg="radial-gradient(120% 90% at 50% 0%, #1e293b 0%, #0b0d12 70%)">
          <div style={{ color: '#fff', textAlign: 'center' }}>
            <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1.2, textTransform: 'uppercase', color: str(spec, 'accent', '#fbbf24') }}>{sub}</span>
            <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: -0.6, marginTop: 6 }}>{title}</div>
          </div>
          <div data-m="digits" className="flex justify-center" style={{ gap: 10, marginTop: 22 }}>
            {shown.map(([v, l]) => (
              <div key={l} className="flex flex-col items-center" style={{ gap: 8 }}>
                <FlipCard value={v} w={78} h={92} bg="#1d2939" fs={54} />
                <span style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', color: '#98a2b3' }}>{l}</span>
              </div>
            ))}
          </div>
          {cta && (
            <div className="flex justify-center" style={{ gap: 8, marginTop: 22 }}>
              <span className="flex items-center" style={{ height: 40, padding: '0 12px', borderRadius: 10, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: '#98a2b3', fontSize: 14, width: 200 }}>you@studio.com</span>
              <Btn t={t} style={{ background: '#fff', color: INK }}>{cta}</Btn>
            </div>
          )}
        </Canvas>
      );
    }
    return (
      <Canvas t={t} w={460} pad={0}>
        <div data-m="banner" style={{ padding: '22px 24px', background: 'linear-gradient(120deg, #111827 0%, #312e81 55%, #9d174d 100%)', color: '#fff' }}>
          <div className="flex items-center justify-between">
            <span className="flex items-center" style={{ gap: 6, fontSize: 12, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', color: '#fda4af' }}><Icon name="Flame" size={14} />{sub}</span>
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>Ends Sun 23:59 GMT</span>
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: -0.8, marginTop: 6, lineHeight: 1.1 }}>{title}</div>
          <div data-m="digits" className="flex items-end" style={{ gap: 6, marginTop: 16 }}>
            {shown.map(([v, l], i) => (
              <div key={l} className="flex items-start" style={{ gap: 6 }}>
                <div className="flex flex-col items-center">
                  <span style={{ minWidth: 64, padding: '6px 8px', borderRadius: 12, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.14)', fontSize: 40, fontWeight: 700, textAlign: 'center', fontVariantNumeric: 'tabular-nums', letterSpacing: -1 }}>{v}</span>
                  <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)', marginTop: 4, letterSpacing: 0.6, textTransform: 'uppercase' }}>{l}</span>
                </div>
                {i < shown.length - 1 && <span style={{ fontSize: 32, fontWeight: 700, opacity: 0.4, marginTop: 8 }}>:</span>}
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between" style={{ padding: '14px 24px' }}>
          <span style={{ fontSize: 13.5, color: SUB }}>Up to 40% off · free returns</span>
          <Btn t={t} small icon="ArrowRight" style={{ background: INK, flexDirection: 'row-reverse' }}>{cta}</Btn>
        </div>
      </Canvas>
    );
  }

  if (platform === 'ios') {
    if (kind === 'ios-otp') {
      return (
        <Phone t={t} h={640} bg="#fff">
          <div style={{ padding: '0 8px', height: 44, color: t.accent }} className="flex items-center"><Icon name="ChevronLeft" size={28} /></div>
          <div style={{ padding: '8px 24px' }}>
            <div style={{ fontSize: 28, fontWeight: 700 }}>{title}</div>
            <div style={{ fontSize: 17, color: t.sub, marginTop: 6, lineHeight: 1.35 }}>{sub} {phone}</div>
          </div>
          <div style={{ marginTop: 20 }}>{otpBoxes((f, a) => ({ width: 46, height: 56, borderRadius: 12, background: IOS_BG, boxShadow: a ? `inset 0 0 0 2px ${t.accent}` : undefined }), 28)}</div>
          <div data-m="resend" style={{ textAlign: 'center', marginTop: 22, fontSize: 15, color: t.sub }}>Resend Code in <span style={{ fontVariantNumeric: 'tabular-nums' }}>{mmss}</span></div>
          <div className="flex-1" />
          <div style={{ margin: '0 0 6px', padding: '8px 12px', background: '#d1d3d9' }}>
            <div className="flex justify-center" style={{ fontSize: 15, padding: '6px 0', color: '#000' }}>From Messages <b style={{ marginLeft: 6 }}>{str(spec, 'suggest', code)}</b></div>
          </div>
        </Phone>
      );
    }
    if (kind === 'ios-live') {
      const frac = 1 - (num(spec, 'minutes') * 60 + num(spec, 'seconds')) / (total * 60 || 1);
      return (
        <Phone t={t} h={640} bg={WALLPAPER} light>
          <div className="flex flex-col items-center" style={{ color: '#fff', marginTop: 10 }}>
            <div style={{ fontSize: 18, fontWeight: 600, opacity: 0.85 }}>Saturday 31 October</div>
            <div style={{ fontSize: 88, fontWeight: 700, lineHeight: 1, letterSpacing: -2 }}>19:12</div>
          </div>
          <div className="flex-1" />
          <div data-m="live-activity" style={{ margin: '0 12px 30px', padding: 16, borderRadius: 26, ...glass(true), color: '#fff' }}>
            <div className="flex items-center justify-between">
              <span className="flex items-center" style={{ gap: 8, fontSize: 15, fontWeight: 600 }}><AppIcon icon="Ticket" color="#ff375f" size={28} radius={7} />{title}</span>
              <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)' }}>{sub}</span>
            </div>
            <div className="flex items-end justify-between" style={{ marginTop: 10 }}>
              <span style={{ fontSize: 15, color: 'rgba(255,255,255,0.75)' }}>{cta}</span>
              <span style={{ fontSize: 44, fontWeight: 700, fontVariantNumeric: 'tabular-nums', lineHeight: 1, color: '#ff9f0a' }}>{num(spec, 'minutes')}:{pad2(num(spec, 'seconds'))}</span>
            </div>
            <div style={{ marginTop: 12 }}><Bar value={frac * 100} color="#ff9f0a" track="rgba(255,255,255,0.2)" h={6} /></div>
          </div>
        </Phone>
      );
    }
    return (
      <Phone t={t} h={660} bg={AURORA_DARK} light>
        <div style={{ padding: '30px 24px 0', color: '#fff' }}>
          <span className="flex items-center" style={{ gap: 6, fontSize: 13, fontWeight: 600, letterSpacing: 0.6, textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)' }}><Icon name="Sparkles" size={14} />{sub}</span>
          <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.02, letterSpacing: -1.2, marginTop: 8 }}>{title}</div>
        </div>
        <div data-m="digits" className="grid" style={{ gridTemplateColumns: `repeat(${shown.length}, minmax(0,1fr))`, gap: 8, padding: '32px 16px 0' }}>
          {shown.map(([v, l]) => (
            <div key={l} className="flex flex-col items-center" style={{ padding: '16px 0 12px', borderRadius: 22, ...glass(true), color: '#fff' }}>
              <span style={{ fontSize: 44, fontWeight: 700, lineHeight: 1, letterSpacing: -1.5, fontVariantNumeric: 'tabular-nums' }}>{v}</span>
              <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 6 }}>{l}</span>
            </div>
          ))}
        </div>
        <div className="flex-1" />
        <div style={{ padding: '0 20px 34px' }}>
          <span className="flex items-center justify-center" style={{ gap: 8, height: 52, borderRadius: 26, background: 'rgba(255,255,255,0.92)', color: '#000', fontSize: 17, fontWeight: 600, boxShadow: 'inset 0 1px 0 #fff, 0 10px 30px rgba(0,0,0,0.3)' }}><Icon name="Bell" size={18} />{cta}</span>
        </div>
      </Phone>
    );
  }

  // Android
  if (kind === 'm3-otp') {
    return (
      <Phone t={t} h={640}>
        <div className="flex items-center" style={{ height: 64, padding: '0 4px' }}><span className="grid place-items-center" style={{ width: 48, height: 48 }}><Icon name="ArrowLeft" size={22} /></span></div>
        <div style={{ padding: '0 24px' }}>
          <div style={{ fontSize: 28, lineHeight: 1.25 }}>{title}</div>
          <div style={{ fontSize: 16, color: M.onVar, marginTop: 8, lineHeight: 1.45 }}>{sub} {phone}</div>
        </div>
        <div style={{ marginTop: 28 }}>{otpBoxes((f, a) => ({ width: 46, height: 58, borderRadius: 12, border: a ? `2px solid ${M.primary}` : `1px solid ${M.outline}`, background: f ? M.sc : 'transparent' }), 26)}</div>
        <div data-m="resend" className="flex items-center justify-between" style={{ padding: '24px 24px 0' }}>
          <span style={{ fontSize: 14, color: M.onVar }}>Didn’t get a code?</span>
          <span style={{ fontSize: 14, fontWeight: 500, color: alpha(M.onSurface, 0.38) }}>Resend in {resend}s</span>
        </div>
        <div className="flex-1" />
        <div style={{ padding: '0 24px 24px' }}><Btn t={t} full style={{ height: 56, fontSize: 16 }}>{cta || 'Verify'}</Btn></div>
      </Phone>
    );
  }
  if (kind === 'm3-expressive') {
    const secsLeft = num(spec, 'minutes') * 60 + num(spec, 'seconds');
    const frac = secsLeft / (total * 60 || 1);
    const size = 248;
    return (
      <Phone t={t} h={660} bg={M.tertCont}>
        <div style={{ padding: '16px 24px 0', color: M.onTertCont }}>
          <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: 0.4 }}>{sub}</div>
          <div style={{ fontSize: 34, lineHeight: 1.1, marginTop: 4, fontWeight: 500 }}>{title}</div>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <span className="relative grid place-items-center" style={{ width: size, height: size }}>
            <Scallop size={size} color="#fff" n={12} depth={0.04} />
            <svg width={size} height={size} className="absolute" style={{ inset: 0, transform: 'rotate(-90deg)' }} aria-hidden>
              <circle cx={size / 2} cy={size / 2} r={100} stroke={alpha('#7d5260', 0.18)} strokeWidth={14} fill="none" />
              <circle cx={size / 2} cy={size / 2} r={100} stroke="#7d5260" strokeWidth={14} fill="none" strokeDasharray={2 * Math.PI * 100} strokeDashoffset={2 * Math.PI * 100 * (1 - frac)} strokeLinecap="round" />
            </svg>
            <span className="absolute flex flex-col items-center" style={{ color: M.onTertCont }}>
              <span data-m="digits" style={{ fontSize: 57, lineHeight: 1, fontVariantNumeric: 'tabular-nums', letterSpacing: -1 }}>{pad2(num(spec, 'minutes'))}:{pad2(num(spec, 'seconds'))}</span>
              <span style={{ fontSize: 14, marginTop: 6 }}>left to claim</span>
            </span>
          </span>
        </div>
        <div style={{ padding: '0 20px 24px' }}>
          <span className="flex items-center justify-center" style={{ gap: 8, height: 64, borderRadius: 32, background: '#7d5260', color: '#fff', fontSize: 18, fontWeight: 500 }}><Icon name="Zap" size={20} />{cta}</span>
        </div>
      </Phone>
    );
  }
  return (
    <Phone t={t} h={600}>
      <div className="flex items-center" style={{ height: 64, padding: '0 16px', gap: 12 }}>
        <span style={{ fontSize: 22, flex: 1 }}>{str(spec, 'app', 'Shop')}</span>
        <Icon name="ShoppingBag" size={22} color={M.onVar} />
      </div>
      <div data-m="banner" style={{ margin: '0 16px', padding: 20, borderRadius: 28, background: M.primary, color: '#fff' }}>
        <span style={{ height: 28, padding: '0 10px', borderRadius: 8, background: 'rgba(255,255,255,0.18)', fontSize: 12.5, fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: 6 }}><Icon name="Timer" size={14} />{sub}</span>
        <div style={{ fontSize: 26, lineHeight: 1.2, marginTop: 10 }}>{title}</div>
        <div data-m="digits" className="grid" style={{ gridTemplateColumns: `repeat(${shown.length}, minmax(0,1fr))`, gap: 6, marginTop: 16 }}>
          {shown.map(([v, l]) => (
            <div key={l} className="flex flex-col items-center" style={{ padding: '10px 0 8px', borderRadius: 16, background: M.primCont, color: M.onPrimCont }}>
              <span style={{ fontSize: 34, fontWeight: 500, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{v}</span>
              <span style={{ fontSize: 12, marginTop: 4 }}>{l}</span>
            </div>
          ))}
        </div>
        <span className="flex items-center justify-center" style={{ height: 48, borderRadius: 24, background: '#fff', color: M.primary, fontSize: 15, fontWeight: 500, marginTop: 16 }}>{cta}</span>
      </div>
      <div style={{ padding: '18px 20px 6px', fontSize: 16, fontWeight: 500 }}>In the drop</div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 8, padding: '0 16px' }}>
        {[['Headphones', '£89'], ['Watch', '£149'], ['Speaker', '£59']].map(([ic, p]) => (
          <div key={ic} style={{ borderRadius: 16, background: M.sc, padding: 10 }}>
            <div className="grid place-items-center" style={{ height: 64, borderRadius: 12, background: M.sch, color: M.onVar }}><Icon name={ic} size={26} /></div>
            <div style={{ fontSize: 14, fontWeight: 500, marginTop: 6 }}>{p}</div>
          </div>
        ))}
      </div>
    </Phone>
  );
}

/* ================================================================== */
/* 10. Status page                                                     */
/* ================================================================== */

type SState = 'ok' | 'degraded' | 'outage' | 'maintenance';
function stateColor(t: Theme, s: string): string {
  if (s === 'outage') return t.p === 'android' && !t.dark ? M.error : t.p === 'ios' ? t.bad : '#f04438';
  if (s === 'degraded') return t.p === 'ios' ? t.warn : '#f79009';
  if (s === 'maintenance') return t.p === 'ios' ? IOS_BLUE : '#2e90fa';
  return t.p === 'ios' ? t.good : t.p === 'android' && !t.dark ? '#1b873f' : '#12b76a';
}
const STATE_LABEL: Record<string, string> = { ok: 'Operational', degraded: 'Degraded', outage: 'Outage', maintenance: 'Maintenance' };
const INC_LABEL: Record<string, string> = { resolved: 'Resolved', monitoring: 'Monitoring', investigating: 'Investigating', identified: 'Identified' };

/** 90 uptime ticks; marks = "12w,61d" (day index: w = degraded, d = outage). */
function UptimeBars({ marks, t, days = 90, h = 28, empty }: { marks: string; t: Theme; days?: number; h?: number; empty?: string }) {
  const map = new Map<number, string>();
  marks
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean)
    .forEach((m) => map.set(Number(m.slice(0, -1)), m.slice(-1)));
  const start = 90 - days;
  return (
    <div data-m="uptime" className="flex" style={{ gap: days > 60 ? 1 : 2, height: h }} aria-label={`${days}-day uptime`}>
      {Array.from({ length: days }, (_, k) => {
        const i = start + k;
        const m = map.get(i);
        const c = m === 'd' ? stateColor(t, 'outage') : m === 'w' ? stateColor(t, 'degraded') : m === 'm' ? stateColor(t, 'maintenance') : stateColor(t, 'ok');
        return <span key={i} style={{ flex: 1, minWidth: 0, borderRadius: 2, background: empty && i < 6 ? empty : c, opacity: m ? 1 : 0.85 }} />;
      })}
    </div>
  );
}

/**
 * kinds: web-status · web-incident · web-dark · ios-status · ios-incident · ios-glass · m3-status · m3-incident · m3-expressive
 * spec: name, overall (ok|degraded|outage|maintenance), headline, updated, components (`name::uptime::state::marks`),
 * incidents (`date::title::state::update`), updates (`state::time::text` timeline for the active incident), accent
 */
export function StatusPageR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-status' : platform === 'android' ? 'm3-status' : 'web-status');
  const dark = kind === 'web-dark' || kind === 'ios-glass';
  const t = theme(platform, dark, str(spec, 'accent') || undefined);
  const name = str(spec, 'name', 'Relay');
  const overall = str(spec, 'overall', 'ok') as SState;
  const headline = str(spec, 'headline', overall === 'ok' ? 'All systems operational' : 'Some systems are degraded');
  const updated = str(spec, 'updated');
  const comps = recs(spec, 'components');
  const incidents = recs(spec, 'incidents');
  const updates = recs(spec, 'updates');
  const oc = stateColor(t, overall);
  const showBars = bool(spec, 'bars', true);
  const incidentFirst = kind.endsWith('incident');
  const active = incidents[0];

  const stateIcon = (s: string, size = 18) => <Icon name={s === 'ok' ? 'CircleCheck' : s === 'outage' ? 'CircleX' : s === 'maintenance' ? 'Wrench' : 'TriangleAlert'} size={size} />;

  const timeline = (fs: number, line: string, sub: string) => (
    <div data-m="timeline">
      {updates.map(([s, time, text], i) => (
        <div key={i} className="relative flex" style={{ gap: 12, paddingBottom: i < updates.length - 1 ? 14 : 0 }}>
          <span className="relative flex flex-col items-center" style={{ width: 12, flexShrink: 0 }}>
            <span style={{ width: 10, height: 10, borderRadius: 5, marginTop: 4, background: s === 'resolved' ? stateColor(t, 'ok') : s === 'monitoring' ? stateColor(t, 'maintenance') : stateColor(t, 'degraded'), boxShadow: `0 0 0 3px ${alpha(s === 'resolved' ? '#12b76a' : '#f79009', 0.18)}` }} />
            {i < updates.length - 1 && <span style={{ flex: 1, width: 2, background: line, marginTop: 4 }} />}
          </span>
          <div className="min-w-0 flex-1">
            <div style={{ fontSize: fs - 1 }}><b style={{ fontWeight: 600 }}>{INC_LABEL[s] ?? s}</b> <span style={{ color: sub }}>· {time}</span></div>
            <div style={{ fontSize: fs - 1, lineHeight: 1.45, color: sub, marginTop: 2 }}>{text}</div>
          </div>
        </div>
      ))}
    </div>
  );

  if (platform === 'web') {
    const panel = kind === 'web-dark' ? { background: '#14171f', border: `1px solid ${t.line}` } : { background: '#fff', border: `1px solid ${LINE}` };
    return (
      <Canvas t={t} w={480} pad={22} bg={kind === 'web-dark' ? '#0b0d12' : '#f9fafb'}>
        <div className="flex items-center justify-between">
          <span className="flex items-center" style={{ gap: 8, fontSize: 16, fontWeight: 700 }}>
            <span className="grid place-items-center" style={{ width: 26, height: 26, borderRadius: 7, background: kind === 'web-dark' ? t.accent : INK, color: kind === 'web-dark' ? '#0b0d12' : '#fff' }}><Icon name="Zap" size={15} /></span>
            {name} <span style={{ fontWeight: 400, color: t.sub }}>Status</span>
          </span>
          <Btn t={t} small kind="outline" icon="Bell" style={kind === 'web-dark' ? { color: t.ink, borderColor: t.line } : { background: '#fff' }}>Subscribe</Btn>
        </div>
        <div data-m="banner" role="status" className="flex items-center" style={{ gap: 12, marginTop: 16, padding: '14px 16px', borderRadius: 12, background: kind === 'web-dark' ? alpha(oc, 0.12) : oc, color: kind === 'web-dark' ? oc : '#fff', border: kind === 'web-dark' ? `1px solid ${alpha(oc, 0.3)}` : 'none' }}>
          {stateIcon(overall, 22)}
          <div className="min-w-0 flex-1">
            <div style={{ fontSize: 16, fontWeight: 600 }}>{headline}</div>
            {updated && <div style={{ fontSize: 12.5, opacity: 0.8 }}>{updated}</div>}
          </div>
        </div>
        {incidentFirst && active && (
          <div data-m="active-incident" style={{ marginTop: 12, padding: 16, borderRadius: 12, ...panel, borderLeft: `3px solid ${stateColor(t, 'degraded')}` }}>
            <div className="flex items-center justify-between" style={{ gap: 8 }}>
              <span style={{ fontSize: 15, fontWeight: 600 }}>{active[1]}</span>
              <span style={{ fontSize: 12, fontWeight: 600, padding: '2px 8px', borderRadius: 999, background: '#fffaeb', color: '#b54708', whiteSpace: 'nowrap' }}>{INC_LABEL[active[2]] ?? active[2]}</span>
            </div>
            <div style={{ fontSize: 12.5, color: t.sub, marginTop: 2, marginBottom: 12 }}>Affects {comps.filter((c) => c[2] !== 'ok').map((c) => c[0]).join(', ') || 'no components'}</div>
            {timeline(14, LINE, SUB)}
          </div>
        )}
        <div data-m="components" style={{ marginTop: 12, borderRadius: 12, overflow: 'hidden', ...panel }}>
          {comps.map(([n, up, s, marks], i) => (
            <div key={i} style={{ padding: '12px 16px', borderTop: i ? `1px solid ${t.line}` : 'none' }}>
              <div className="flex items-center justify-between" style={{ gap: 8 }}>
                <span className="truncate" style={{ fontSize: 14, fontWeight: 500 }}>{n}</span>
                <span className="flex items-center" style={{ gap: 5, fontSize: 12.5, fontWeight: 500, color: stateColor(t, s), whiteSpace: 'nowrap' }}>{stateIcon(s, 14)}{STATE_LABEL[s] ?? s}</span>
              </div>
              {showBars && !incidentFirst && (
                <>
                  <div style={{ marginTop: 8 }}><UptimeBars marks={marks ?? ''} t={t} h={26} /></div>
                  <div className="flex justify-between" style={{ marginTop: 5, fontSize: 11.5, color: t.faint }}>
                    <span>90 days ago</span>
                    <span>{up} uptime</span>
                    <span>Today</span>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 16, fontSize: 13, fontWeight: 600 }}>Past incidents</div>
        <div style={{ marginTop: 6 }}>
          {incidents.slice(incidentFirst ? 1 : 0, incidentFirst ? 4 : 3).map(([d, ttl, s, up], i) => (
            <div key={i} style={{ padding: '9px 0', borderTop: `1px solid ${t.line}` }}>
              <div className="flex justify-between" style={{ gap: 8, fontSize: 12, color: t.faint }}><span>{d}</span><span>{INC_LABEL[s] ?? s}</span></div>
              <div style={{ fontSize: 13.5, fontWeight: 500, color: t.ink, marginTop: 2 }}>{ttl}</div>
              {up && <div className="truncate" style={{ fontSize: 12.5, color: t.sub, marginTop: 1 }}>{up}</div>}
            </div>
          ))}
        </div>
      </Canvas>
    );
  }

  if (platform === 'ios') {
    const isGlass = kind === 'ios-glass';
    const card = isGlass ? { ...glass(true), borderRadius: 24 } : { background: '#fff', borderRadius: 12 };
    return (
      <Phone t={t} h={700} bg={isGlass ? WALLPAPER_NIGHT : IOS_BG} light={isGlass}>
        <div className="flex items-center justify-between" style={{ padding: '0 16px', height: 44, color: isGlass ? '#fff' : t.accent, fontSize: 17 }}>
          <span className="flex items-center"><Icon name="ChevronLeft" size={26} />{incidentFirst ? 'Status' : 'Settings'}</span>
          <Icon name="Bell" size={20} />
        </div>
        {incidentFirst && active ? (
          <div style={{ padding: '0 16px' }}>
            <span className="flex items-center" style={{ gap: 6, fontSize: 13, fontWeight: 600, color: t.warn, textTransform: 'uppercase' }}>{stateIcon('degraded', 14)}{INC_LABEL[active[2]] ?? active[2]}</span>
            <div style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.15, marginTop: 4 }}>{active[1]}</div>
            <div style={{ fontSize: 15, color: t.sub, marginTop: 4 }}>{active[0]}</div>
            <div style={{ marginTop: 16, padding: 16, ...card }}>{timeline(16, IOS_SEP, t.sub)}</div>
            <div style={{ padding: '18px 16px 6px', fontSize: 13, color: t.sub, textTransform: 'uppercase' }}>Affected</div>
            <div style={{ ...card, overflow: 'hidden' }}>
              {comps.filter((c) => c[2] !== 'ok').map(([n, , s], i) => (
                <div key={i} className="flex items-center justify-between" style={{ padding: '11px 16px', borderTop: i ? `0.5px solid ${IOS_SEP}` : 'none', fontSize: 17 }}>
                  <span>{n}</span><span style={{ fontSize: 15, color: stateColor(t, s) }}>{STATE_LABEL[s]}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ padding: '0 16px' }}>
            <div style={{ fontSize: 34, fontWeight: 700, color: isGlass ? '#fff' : '#000' }}>{isGlass ? name : 'System Status'}</div>
            <div data-m="banner" role="status" className="flex items-center" style={{ gap: 12, marginTop: 12, padding: 16, ...card }}>
              <span className="grid place-items-center" style={{ width: 44, height: 44, borderRadius: 22, background: oc, color: '#fff' }}>{stateIcon(overall, 24)}</span>
              <div className="min-w-0 flex-1"><div style={{ fontSize: 17, fontWeight: 600, color: isGlass ? '#fff' : '#000' }}>{headline}</div><div style={{ fontSize: 13, color: t.sub }}>{updated}</div></div>
            </div>
            {isGlass ? (
              <div data-m="components" className="grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 10, marginTop: 10 }}>
                {comps.map(([n, up, s, marks], i) => (
                  <div key={i} style={{ padding: 14, ...card, borderRadius: 22, color: '#fff' }}>
                    <div className="flex items-center justify-between"><span className="truncate" style={{ fontSize: 15, fontWeight: 600 }}>{n}</span><span style={{ width: 8, height: 8, borderRadius: 4, background: stateColor(t, s), boxShadow: `0 0 8px ${stateColor(t, s)}` }} /></div>
                    <div style={{ fontSize: 26, fontWeight: 700, marginTop: 6, fontVariantNumeric: 'tabular-nums' }}>{up}</div>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.55)', marginBottom: 8 }}>30-day uptime</div>
                    <UptimeBars marks={marks ?? ''} t={t} days={30} h={18} />
                  </div>
                ))}
              </div>
            ) : (
              <>
                <div style={{ padding: '18px 16px 6px', fontSize: 13, color: t.sub, textTransform: 'uppercase' }}>Services · 90 days</div>
                <div data-m="components" style={{ ...card, overflow: 'hidden' }}>
                  {comps.map(([n, up, s, marks], i) => (
                    <div key={i} style={{ padding: '10px 16px', borderTop: i ? `0.5px solid ${IOS_SEP}` : 'none' }}>
                      <div className="flex items-center justify-between" style={{ gap: 8 }}>
                        <span className="flex items-center" style={{ gap: 8, fontSize: 17 }}><span style={{ width: 8, height: 8, borderRadius: 4, background: stateColor(t, s) }} />{n}</span>
                        <span style={{ fontSize: 15, color: t.sub }}>{up}</span>
                      </div>
                      <div style={{ marginTop: 6 }}><UptimeBars marks={marks ?? ''} t={t} h={16} /></div>
                    </div>
                  ))}
                </div>
                {incidents[0] && (
                  <>
                    <div style={{ padding: '18px 16px 6px', fontSize: 13, color: t.sub, textTransform: 'uppercase' }}>Recent incidents</div>
                    <div style={{ ...card, overflow: 'hidden' }}>
                      {incidents.slice(0, 2).map(([d, ttl], i) => (
                        <div key={i} className="flex items-center" style={{ padding: '10px 16px', borderTop: i ? `0.5px solid ${IOS_SEP}` : 'none', gap: 8 }}>
                          <div className="min-w-0 flex-1"><div className="truncate" style={{ fontSize: 17 }}>{ttl}</div><div style={{ fontSize: 13, color: t.sub }}>{d}</div></div>
                          <Icon name="ChevronRight" size={18} color={t.faint} />
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        )}
      </Phone>
    );
  }

  // Android
  const isExp = kind === 'm3-expressive';
  return (
    <Phone t={t} h={700}>
      <div className="flex items-center" style={{ height: 64, padding: '0 4px' }}>
        <span className="grid place-items-center" style={{ width: 48, height: 48 }}><Icon name="ArrowLeft" size={22} /></span>
        <span style={{ fontSize: 22, flex: 1 }}>{isExp ? '' : incidentFirst ? 'Incident' : `${name} status`}</span>
        <span className="grid place-items-center" style={{ width: 48, height: 48, color: M.onVar }}><Icon name="RefreshCw" size={20} /></span>
      </div>
      {incidentFirst && active ? (
        <div style={{ padding: '0 16px' }}>
          <span className="flex items-center" style={{ gap: 6, height: 32, padding: '0 12px', borderRadius: 8, background: '#ffdcbe', color: '#2c1600', fontSize: 14, fontWeight: 500, width: 'fit-content' }}>{stateIcon('degraded', 16)}{INC_LABEL[active[2]] ?? active[2]}</span>
          <div style={{ fontSize: 24, lineHeight: 1.3, marginTop: 12 }}>{active[1]}</div>
          <div style={{ fontSize: 14, color: M.onVar, marginTop: 4 }}>{active[0]}</div>
          <div style={{ marginTop: 16, padding: 16, borderRadius: 16, background: M.sc }}>{timeline(15, M.outlineVar, M.onVar)}</div>
          <div style={{ fontSize: 14, fontWeight: 500, color: M.primary, padding: '18px 0 8px' }}>Affected services</div>
          <div className="flex flex-wrap" style={{ gap: 8 }}>
            {comps.map(([n, , s], i) => (
              <span key={i} className="flex items-center" style={{ gap: 6, height: 32, padding: '0 12px', borderRadius: 8, border: `1px solid ${M.outlineVar}`, fontSize: 14, color: M.onVar }}><span style={{ width: 8, height: 8, borderRadius: 4, background: stateColor(t, s) }} />{n}</span>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ padding: '0 16px' }}>
          {isExp ? (
            <div data-m="banner" role="status" style={{ padding: 20, borderRadius: 32, background: overall === 'ok' ? '#c4eed0' : '#ffdcbe', color: overall === 'ok' ? '#00210b' : '#2c1600' }}>
              <Scallop size={56} color={overall === 'ok' ? '#1b873f' : '#8a5100'} n={8} depth={0.08}><span style={{ color: '#fff' }}>{stateIcon(overall, 26)}</span></Scallop>
              <div style={{ fontSize: 36, lineHeight: 1.1, marginTop: 14, letterSpacing: -0.3 }}>{headline}</div>
              <div style={{ fontSize: 14, marginTop: 6, opacity: 0.75 }}>{updated}</div>
            </div>
          ) : (
            <div data-m="banner" role="status" className="flex items-center" style={{ gap: 14, padding: 16, borderRadius: 16, background: M.sc }}>
              <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, background: oc, color: '#fff' }}>{stateIcon(overall, 22)}</span>
              <div className="min-w-0 flex-1"><div style={{ fontSize: 16, fontWeight: 500 }}>{headline}</div><div style={{ fontSize: 13, color: M.onVar }}>{updated}</div></div>
            </div>
          )}
          <div style={{ fontSize: 14, fontWeight: 500, color: M.primary, padding: '18px 4px 8px' }}>Services</div>
          <div data-m="components" className="flex flex-col" style={{ gap: isExp ? 3 : 0 }}>
            {comps.map(([n, up, s, marks], i, arr) => {
              const r = isExp ? { borderTopLeftRadius: i === 0 ? 24 : 6, borderTopRightRadius: i === 0 ? 24 : 6, borderBottomLeftRadius: i === arr.length - 1 ? 24 : 6, borderBottomRightRadius: i === arr.length - 1 ? 24 : 6, background: M.sc } : { borderTop: i ? `1px solid ${M.outlineVar}` : 'none' };
              return (
                <div key={i} style={{ padding: isExp ? '14px 16px' : '12px 4px', ...r }}>
                  <div className="flex items-center justify-between" style={{ gap: 8 }}>
                    <span className="truncate" style={{ fontSize: 16 }}>{n}</span>
                    <span className="flex items-center" style={{ gap: 6, fontSize: 14, color: stateColor(t, s) }}>{stateIcon(s, 16)}{up}</span>
                  </div>
                  {showBars && <div style={{ marginTop: 8 }}><UptimeBars marks={marks ?? ''} t={t} h={isExp ? 22 : 18} /></div>}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Phone>
  );
}

/* ------------------------------------------------------------------ */

export const RENDERERS_B09: Record<string, ComponentType<RenderProps>> = {
  'notification-center': NotificationCenterR,
  callout: CalloutR,
  'success-state': SuccessStateR,
  'error-page': ErrorPageR,
  'offline-state': OfflineStateR,
  'undo-bar': UndoBarR,
  'upload-progress': UploadProgressR,
  receipt: ReceiptR,
  countdown: CountdownR,
  'status-page': StatusPageR,
};
