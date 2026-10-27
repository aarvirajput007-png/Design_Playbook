/**
 * Batch 07 — media & social views: video player, mini player, stories, feed post, comment thread,
 * reactions, article card, podcast episode row, live badge, now playing.
 * Each renderer switches on `spec.kind`; web kinds are plain names, iOS kinds start with `ios-`,
 * Android kinds with `m3-`. Thumbnails, album art and video frames are drawn as SVG scenes
 * (`spec.scene` / `spec.scenes`) so nothing is a grey box. Modelled on Apple TV/Music/Podcasts,
 * YouTube, Media3, Spotify-style desktop players, Threads/Instagram-style feeds, Slack and Apple News.
 */
import { useId, type ComponentType, type CSSProperties, type ReactNode } from 'react';
import { PLATFORM_FONT } from '../lib/platform';
import type { ComponentSpec, Platform } from '../types';
import { Icon, alpha, bool, list, num, shadow, str, type RenderProps } from './util';

/** `|`-separated list that keeps empty entries so position i belongs to item i. */
const pipes = (spec: ComponentSpec, key: string): string[] => {
  const raw = str(spec, key);
  return raw ? raw.split('|').map((s) => s.trim()) : [];
};
const nums = (spec: ComponentSpec, key: string): number[] => list(spec, key).map(Number).filter((n) => !Number.isNaN(n));

/* Web */
const INK = '#101828';
const SUB = '#667085';
const LINE = '#eaecf0';
/* iOS */
const IB = '#007aff';
const IBG = '#f2f2f7';
const ISEP = 'rgba(60,60,67,0.18)';
const ISUB = 'rgba(60,60,67,0.6)';
const IRED = '#ff3b30';
/* Material 3 baseline */
const P = '#6750a4';
const ON = '#1d1b20';
const ONV = '#49454f';
const SURF = '#fef7ff';
const SC = '#f3edf7';
const SCH = '#ece6f0';
const SEC = '#e8def8';
const ONSEC = '#4a4458';
const OUTV = '#cac4d0';
const PC = '#eaddff';
const ONPC = '#21005d';

const root = (platform: Platform, width: number, extra: CSSProperties = {}): CSSProperties => ({ width, fontFamily: PLATFORM_FONT[platform], ...extra });
const kindOf = (spec: ComponentSpec, fallback: string) => str(spec, 'kind', fallback);
const accentFor = (spec: ComponentSpec, kind: string, web = '#3b5bdb') => str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : web);
const widthFor = (spec: ComponentSpec, kind: string, web = 420) => num(spec, 'width', kind.startsWith('ios') || kind.startsWith('m3') ? 360 : web);

const GLASS: CSSProperties = {
  background: 'rgba(255,255,255,0.62)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6), 0 8px 28px rgba(0,0,0,0.12)',
  border: '0.5px solid rgba(255,255,255,0.5)',
};
const GLASS_DARK: CSSProperties = {
  background: 'rgba(30,30,36,0.42)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22), 0 12px 32px rgba(0,0,0,0.3)',
  border: '0.5px solid rgba(255,255,255,0.16)',
};
const AURORA = 'radial-gradient(120% 80% at 10% 0%, #c7d2fe 0%, transparent 55%), radial-gradient(90% 70% at 100% 30%, #fbcfe8 0%, transparent 60%), radial-gradient(100% 80% at 40% 100%, #bae6fd 0%, transparent 60%), #f5f3ff';

const fmt = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`;
};

/* ================================================================== */
/* Artwork scenes                                                      */
/* ================================================================== */

/** Dominant colours per scene: [deep, mid, light, accent] — used for dynamic backgrounds. */
export const SCENE_TINT: Record<string, [string, string, string, string]> = {
  dunes: ['#7c2d12', '#ea580c', '#fdba74', '#fde68a'],
  peaks: ['#1e1b4b', '#6d28d9', '#f0abfc', '#fde68a'],
  ocean: ['#0c4a6e', '#0891b2', '#a5f3fc', '#fef3c7'],
  city: ['#0f0a2e', '#4c1d95', '#f472b6', '#fde047'],
  neon: ['#12002b', '#c026d3', '#22d3ee', '#f9a8d4'],
  aurora: ['#022c22', '#0f766e', '#5eead4', '#a78bfa'],
  forest: ['#14532d', '#16a34a', '#bbf7d0', '#fef9c3'],
  bloom: ['#831843', '#ec4899', '#fbcfe8', '#fde68a'],
  orbit: ['#1e3a8a', '#f97316', '#fed7aa', '#fef3c7'],
  studio: ['#3b0764', '#a21caf', '#f5d0fe', '#facc15'],
  stage: ['#0b0618', '#7c3aed', '#f43f5e', '#fde047'],
  ramen: ['#451a03', '#b45309', '#fde68a', '#dc2626'],
  desk: ['#1f2937', '#4f46e5', '#c7d2fe', '#f59e0b'],
  lake: ['#164e63', '#0e7490', '#cffafe', '#fda4af'],
};
const tint = (scene: string) => SCENE_TINT[scene] ?? SCENE_TINT.peaks;

function SceneSvg({ scene, id }: { scene: string; id: string }) {
  const g = (n: string) => `${id}${n}`;
  const u = (n: string) => `url(#${id}${n})`;
  const [d, m, l, a] = tint(scene);
  const sky = (stops: string[]) => (
    <linearGradient id={g('s')} x1="0" y1="0" x2="0" y2="1">
      {stops.map((c, i) => <stop key={i} offset={i / (stops.length - 1)} stopColor={c} />)}
    </linearGradient>
  );
  switch (scene) {
    case 'dunes':
      return (<><defs>{sky(['#fb923c', '#fdba74', '#fef3c7'])}</defs><rect width="160" height="100" fill={u('s')} /><circle cx="108" cy="42" r="16" fill="#fff7ed" opacity="0.9" /><path d="M0 70 Q40 48 80 66 T160 58 V100 H0Z" fill="#f59e0b" /><path d="M0 82 Q50 62 100 80 T160 74 V100 H0Z" fill="#c2410c" /><path d="M0 92 Q60 80 160 94 V100 H0Z" fill={d} /></>);
    case 'peaks':
      return (<><defs>{sky([d, m, l])}</defs><rect width="160" height="100" fill={u('s')} />{[[20, 12], [44, 22], [70, 8], [120, 16], [140, 6], [96, 26]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="0.8" fill="#fff" opacity="0.8" />)}<circle cx="118" cy="36" r="9" fill={a} opacity="0.95" /><path d="M0 72 L34 38 L56 58 L84 26 L118 64 L140 48 L160 62 V100 H0Z" fill="#4c1d95" /><path d="M84 26 L92 36 L86 34 L80 40 L76 34Z" fill="#ede9fe" opacity="0.8" /><path d="M0 86 L30 64 L62 80 L100 58 L136 82 L160 74 V100 H0Z" fill="#2e1065" /></>);
    case 'ocean':
      return (<><defs>{sky(['#38bdf8', '#a5f3fc', '#fef3c7'])}<linearGradient id={g('w')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={m} /><stop offset="1" stopColor={d} /></linearGradient></defs><rect width="160" height="100" fill={u('s')} /><circle cx="80" cy="56" r="14" fill="#fff7ed" /><rect y="58" width="160" height="42" fill={u('w')} />{[64, 70, 77, 85].map((y, i) => <rect key={i} x={70 - i * 3} y={y} width={20 + i * 6} height="1.4" rx="0.7" fill="#fef3c7" opacity={0.8 - i * 0.15} />)}<path d="M0 90 Q20 84 40 90 T80 90 T120 90 T160 90 V100 H0Z" fill="#082f49" opacity="0.6" /></>);
    case 'city':
      return (<><defs>{sky([d, m, '#db2777'])}</defs><rect width="160" height="100" fill={u('s')} /><circle cx="124" cy="30" r="10" fill="#fde68a" opacity="0.9" />{[[4, 52, 18], [24, 40, 14], [40, 60, 16], [58, 28, 18], [78, 48, 14], [94, 36, 20], [116, 56, 14], [132, 44, 24]].map(([x, y, w], i) => (<g key={i}><rect x={x} y={y} width={w} height={100 - y} fill={i % 2 ? '#1e1b4b' : '#312e81'} />{Array.from({ length: Math.floor((100 - y) / 8) }).map((_, j) => <rect key={j} x={x + 3 + ((j * 5) % (w - 6))} y={y + 4 + j * 8} width="2.4" height="3" fill={a} opacity={(i + j) % 3 ? 0.85 : 0.3} />)}</g>))}</>);
    case 'neon':
      return (<><defs>{sky([d, '#4a044e', '#be185d'])}<linearGradient id={g('n')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fde047" /><stop offset="1" stopColor="#ec4899" /></linearGradient></defs><rect width="160" height="100" fill={u('s')} /><circle cx="80" cy="50" r="22" fill={u('n')} />{[44, 50, 55, 59].map((y, i) => <rect key={i} x="56" y={y} width="48" height={1 + i * 0.6} fill="#4a044e" />)}<rect y="62" width="160" height="38" fill={d} />{Array.from({ length: 11 }).map((_, i) => <line key={i} x1={80} y1={62} x2={-40 + i * 24} y2={100} stroke={l} strokeWidth="0.5" opacity="0.7" />)}{[66, 72, 80, 90].map((y) => <line key={y} x1="0" x2="160" y1={y} y2={y} stroke={m} strokeWidth="0.6" />)}</>);
    case 'aurora':
      return (<><defs>{sky(['#020617', d, '#134e4a'])}</defs><rect width="160" height="100" fill={u('s')} /><path d="M-10 40 Q30 10 70 34 T160 20" stroke={l} strokeWidth="10" fill="none" opacity="0.5" /><path d="M-10 52 Q40 26 90 44 T170 30" stroke={a} strokeWidth="7" fill="none" opacity="0.4" /><path d="M0 46 Q50 22 100 38 T160 28" stroke="#99f6e4" strokeWidth="2" fill="none" opacity="0.8" />{Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M${i * 12} 100 L${i * 12 + 6} ${70 + (i % 3) * 6} L${i * 12 + 12} 100Z`} fill="#022c22" />)}</>);
    case 'forest':
      return (<><defs>{sky(['#bae6fd', '#ecfccb', l])}</defs><rect width="160" height="100" fill={u('s')} /><circle cx="40" cy="30" r="10" fill={a} /><path d="M0 64 Q40 44 80 60 T160 50 V100 H0Z" fill="#86efac" /><path d="M0 76 Q50 60 110 74 T160 70 V100 H0Z" fill={m} />{[18, 34, 52, 104, 122, 140].map((x, i) => <path key={i} d={`M${x} ${86 - (i % 2) * 6} l7 -22 l7 22Z`} fill={d} />)}<rect y="88" width="160" height="12" fill="#14532d" /></>);
    case 'bloom':
      return (<><defs><radialGradient id={g('s')} cx="0.3" cy="0.2" r="1"><stop offset="0" stopColor={l} /><stop offset="1" stopColor={m} /></radialGradient></defs><rect width="160" height="100" fill={u('s')} />{[0, 60, 120, 180, 240, 300].map((r) => <ellipse key={r} cx="80" cy="34" rx="11" ry="26" fill={r % 120 ? '#fff' : a} opacity="0.85" transform={`rotate(${r} 80 50)`} />)}<circle cx="80" cy="50" r="10" fill={d} /><circle cx="24" cy="84" r="18" fill={d} opacity="0.35" /><circle cx="140" cy="18" r="12" fill="#fff" opacity="0.35" /></>);
    case 'orbit':
      return (<><rect width="160" height="100" fill={d} /><circle cx="80" cy="50" r="40" fill="none" stroke={l} strokeWidth="0.8" opacity="0.6" /><circle cx="80" cy="50" r="28" fill="none" stroke={l} strokeWidth="0.8" opacity="0.6" /><circle cx="80" cy="50" r="16" fill={m} /><circle cx="114" cy="30" r="6" fill={a} /><circle cx="56" cy="74" r="4" fill={l} /><rect x="0" y="86" width="160" height="14" fill={m} opacity="0.9" /></>);
    case 'studio':
      return (<><defs>{sky([d, m, '#f0abfc'])}</defs><rect width="160" height="100" fill={u('s')} /><circle cx="80" cy="50" r="34" fill={a} opacity="0.18" /><rect x="70" y="18" width="20" height="38" rx="10" fill="#1f1235" /><g stroke="#f5d0fe" strokeWidth="1" opacity="0.6">{[26, 32, 38, 44].map((y) => <line key={y} x1="72" x2="88" y1={y} y2={y} />)}</g><path d="M64 46 Q64 66 80 66 Q96 66 96 46" stroke="#1f1235" strokeWidth="3.5" fill="none" /><rect x="78" y="66" width="4" height="14" fill="#1f1235" /><rect x="66" y="80" width="28" height="4" rx="2" fill="#1f1235" /></>);
    case 'stage':
      return (<><rect width="160" height="100" fill={d} /><path d="M30 0 L10 100 H60Z" fill={m} opacity="0.35" /><path d="M80 0 L60 100 H110Z" fill={l} opacity="0.3" /><path d="M130 0 L100 100 H150Z" fill={a} opacity="0.25" /><ellipse cx="80" cy="72" rx="44" ry="6" fill={a} opacity="0.5" /><rect x="76" y="50" width="8" height="22" rx="3" fill="#111" /><circle cx="80" cy="46" r="5" fill="#111" />{Array.from({ length: 18 }).map((_, i) => <circle key={i} cx={i * 9 + 4} cy={92 + (i % 3) * 2} r="6" fill="#05030a" />)}</>);
    case 'ramen':
      return (<><rect width="160" height="100" fill="#1c1917" /><circle cx="80" cy="50" r="40" fill="#f5f5f4" /><circle cx="80" cy="50" r="34" fill={m} /><circle cx="80" cy="50" r="30" fill="#d97706" /><g stroke={l} strokeWidth="1.8" fill="none">{[0, 1, 2, 3].map((i) => <path key={i} d={`M58 ${44 + i * 5} q6 -4 12 0 t12 0 t12 0`} />)}</g><circle cx="94" cy="38" r="7" fill="#fff" /><circle cx="94" cy="38" r="3.5" fill="#f59e0b" /><rect x="60" y="56" width="14" height="10" rx="2" fill="#7c2d12" /><circle cx="70" cy="34" r="3" fill="#16a34a" /><circle cx="64" cy="38" r="2.4" fill="#22c55e" /><path d="M120 10 L136 90" stroke="#a16207" strokeWidth="2.5" /><path d="M128 8 L140 88" stroke="#a16207" strokeWidth="2.5" /></>);
    case 'desk':
      return (<><defs>{sky(['#e0e7ff', l, '#a5b4fc'])}</defs><rect width="160" height="100" fill={u('s')} /><rect y="70" width="160" height="30" fill="#78350f" opacity="0.85" /><rect x="44" y="26" width="72" height="44" rx="3" fill={d} /><rect x="48" y="30" width="64" height="36" rx="1.5" fill="#111827" />{[34, 40, 46, 52].map((y, i) => <rect key={y} x="52" y={y} width={[36, 48, 28, 40][i]} height="2.4" rx="1.2" fill={[m, '#22d3ee', a, '#e5e7eb'][i]} opacity="0.9" />)}<rect x="36" y="70" width="88" height="4" rx="2" fill="#9ca3af" /><rect x="128" y="58" width="12" height="14" rx="2" fill="#f5f5f4" /><path d="M24 70 q2 -20 -6 -28 q10 6 8 28Z" fill="#15803d" /></>);
    case 'lake':
    default:
      return (<><defs>{sky(['#fda4af', '#fecdd3', '#cffafe'])}</defs><rect width="160" height="100" fill={u('s')} /><path d="M0 56 L30 30 L52 48 L78 22 L108 50 L132 34 L160 52 V58 H0Z" fill={m} /><rect y="56" width="160" height="44" fill={d} /><path d="M0 58 L30 82 L52 66 L78 90 L108 64 L132 78 L160 62 V58 H0Z" fill={m} opacity="0.4" />{[66, 74, 84].map((y, i) => <rect key={y} x={50 + i * 10} y={y} width={40 - i * 8} height="1" fill="#fff" opacity="0.4" />)}</>);
  }
}

/** Artwork tile: SVG scene, cropped to fill any aspect ratio. */
function Art({ scene, w, h, r = 0, style, children, m }: { scene: string; w: number | string; h: number | string; r?: number; style?: CSSProperties; children?: ReactNode; m?: string }) {
  const id = 'a' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <div data-m={m} className="relative shrink-0 overflow-hidden" style={{ width: w, height: h, borderRadius: r, ...style }}>
      <svg className="absolute" style={{ inset: 0, width: '100%', height: '100%' }} viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <SceneSvg scene={scene} id={id} />
      </svg>
      {children}
    </div>
  );
}

/* ---------- shared parts ---------- */

const AV_COLORS = ['#7a5af8', '#ee46bc', '#0ba5ec', '#f79009', '#12b76a', '#f04438', '#6172f3', '#15b79e'];
function Avatar({ name, size = 32, i = 0, ring }: { name: string; size?: number; i?: number; ring?: string }) {
  const initials = name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  return (
    <span className="grid shrink-0 place-items-center" style={{ width: size, height: size, borderRadius: size / 2, background: `linear-gradient(135deg, ${AV_COLORS[i % AV_COLORS.length]}, ${alpha(AV_COLORS[(i + 3) % AV_COLORS.length], 0.85)})`, color: '#fff', fontSize: size * 0.38, fontWeight: 600, boxShadow: ring ? `0 0 0 2px ${ring}` : undefined }}>
      {initials}
    </span>
  );
}

function Verified({ color = IB, size = 14 }: { color?: string; size?: number }) {
  return <Icon name="BadgeCheck" size={size} color="#fff" fill={color} strokeWidth={2} />;
}

function IosStatus({ dark, time = '9:41' }: { dark?: boolean; time?: string }) {
  const c = dark ? '#fff' : '#000';
  return (
    <div className="flex items-center justify-between" style={{ height: 44, padding: '0 26px 0 32px', color: c, fontSize: 16, fontWeight: 600 }}>
      <span>{time}</span>
      <span className="flex items-center" style={{ gap: 5 }}>
        <Icon name="Signal" size={16} strokeWidth={2.6} />
        <Icon name="Wifi" size={16} strokeWidth={2.6} />
        <span className="relative" style={{ width: 25, height: 12, borderRadius: 4, border: `1.2px solid ${alpha(dark ? '#ffffff' : '#000000', 0.4)}` }}>
          <span className="absolute" style={{ left: 1.5, top: 1.5, bottom: 1.5, width: 17, borderRadius: 2, background: c }} />
        </span>
      </span>
    </div>
  );
}
function M3Status({ dark }: { dark?: boolean }) {
  const c = dark ? '#fff' : ON;
  return (
    <div className="flex items-center justify-between" style={{ height: 32, padding: '0 20px', color: c, fontSize: 14, fontWeight: 500 }}>
      <span>9:41</span>
      <span className="flex items-center" style={{ gap: 4 }}>
        <Icon name="Wifi" size={15} />
        <Icon name="Signal" size={15} />
        <Icon name="BatteryFull" size={17} />
      </span>
    </div>
  );
}
function HomeBar({ dark }: { dark?: boolean }) {
  return (
    <div className="flex justify-center" style={{ padding: '8px 0 8px' }}>
      <span style={{ width: 134, height: 5, borderRadius: 3, background: dark ? '#fff' : '#000', opacity: dark ? 0.9 : 1 }} />
    </div>
  );
}

/** Media scrubber: played, buffered, optional chapter gaps and thumb. */
function Scrubber({ p, buffered = 0, chapters = [], color, track = 'rgba(255,255,255,0.3)', bufColor = 'rgba(255,255,255,0.5)', h = 4, thumb = 12, m = 'scrubber' }: { p: number; buffered?: number; chapters?: number[]; color: string; track?: string; bufColor?: string; h?: number; thumb?: number; m?: string }) {
  return (
    <div data-m={m} role="slider" aria-valuenow={Math.round(p * 100)} aria-valuemin={0} aria-valuemax={100} className="relative" style={{ height: Math.max(h, thumb), display: 'flex', alignItems: 'center' }}>
      <div className="relative w-full overflow-hidden" style={{ height: h, borderRadius: h / 2, background: track }}>
        {buffered > 0 && <span className="absolute" style={{ left: 0, top: 0, bottom: 0, width: `${buffered * 100}%`, background: bufColor }} />}
        <span className="absolute" style={{ left: 0, top: 0, bottom: 0, width: `${p * 100}%`, background: color }} />
        {chapters.map((c) => <span key={c} className="absolute" style={{ left: `${c * 100}%`, top: 0, bottom: 0, width: 2, background: 'rgba(0,0,0,0.55)' }} />)}
      </div>
      {thumb > 0 && <span className="absolute" style={{ left: `calc(${p * 100}% - ${thumb / 2}px)`, width: thumb, height: thumb, borderRadius: thumb / 2, background: color, boxShadow: '0 1px 4px rgba(0,0,0,0.3)' }} />}
    </div>
  );
}

/** M3 Expressive wavy progress: wave for played part, flat track for the rest. */
function Wavy({ p, color, track, w, h = 12, stroke = 4, m = 'wavy' }: { p: number; color: string; track: string; w: number; h?: number; stroke?: number; m?: string }) {
  const played = Math.max(0, Math.min(1, p)) * w;
  const wl = 20;
  let d = `M0 ${h / 2}`;
  for (let x = 0; x < played; x += wl / 2) d += ` q${wl / 4} ${(x / (wl / 2)) % 2 ? h / 2 - stroke / 2 : -(h / 2 - stroke / 2)} ${wl / 2} 0`;
  return (
    <svg data-m={m} width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: 'visible', display: 'block' }} aria-hidden>
      <defs>
        <clipPath id={`wv${Math.round(played)}${w}`}><rect width={played} height={h + 4} y={-2} /></clipPath>
      </defs>
      <path d={d} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round" clipPath={`url(#wv${Math.round(played)}${w})`} />
      <line x1={played + 8} x2={w} y1={h / 2} y2={h / 2} stroke={track} strokeWidth={stroke} strokeLinecap="round" />
      <rect x={played + 1} y={-2} width={4} height={h + 4} rx={2} fill={color} />
    </svg>
  );
}

function Pill({ children, bg, color, style }: { children: ReactNode; bg: string; color: string; style?: CSSProperties }) {
  return <span className="inline-flex items-center" style={{ gap: 4, padding: '2px 8px', borderRadius: 999, background: bg, color, fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', ...style }}>{children}</span>;
}

function LivePill({ size = 'md', bg = '#e11d48', viewers, glass }: { size?: 'sm' | 'md'; bg?: string; viewers?: string; glass?: boolean }) {
  const fs = size === 'sm' ? 11 : 12;
  return (
    <span data-m="live" className="inline-flex items-center overflow-hidden" style={{ borderRadius: 6, fontSize: fs, fontWeight: 700, letterSpacing: 0.4, whiteSpace: 'nowrap' }}>
      <span className="inline-flex items-center" style={{ gap: 4, padding: '3px 7px', background: bg, color: '#fff' }}>
        <span style={{ width: 6, height: 6, borderRadius: 3, background: '#fff' }} />LIVE
      </span>
      {viewers && (
        <span className="inline-flex items-center" style={{ gap: 4, padding: '3px 7px', color: '#fff', ...(glass ? GLASS_DARK : { background: 'rgba(0,0,0,0.6)' }), border: 'none', boxShadow: 'none' }}>
          <Icon name="Eye" size={12} />{viewers}
        </span>
      )}
    </span>
  );
}

/* ================================================================== */
/* 1. Video player                                                     */
/* ================================================================== */

/**
 * kinds — web: `web` (classic overlay: buffered scrubber, chapter ticks, hover preview), `web-theater` (dark theater + chapter cards),
 * `web-glass` (floating glass control capsule)
 * ios: `ios-glass` (iOS 26 Liquid Glass full-screen player), `ios-course` (inline lesson player + chapters), `ios-vertical` (9:16 scrubbing)
 * m3: `m3-player` (Media3 overlay), `m3-expressive` (wavy progress + morphing play), `m3-sheet` (settings bottom sheet open)
 */
export function VideoPlayerR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'web');
  const accent = accentFor(spec, kind, '#ff3b5c');
  const w = widthFor(spec, kind, 440);
  const scene = str(spec, 'scene', 'peaks');
  const cur = num(spec, 'current', 252);
  const dur = num(spec, 'duration', 1120);
  const p = Math.min(1, cur / dur);
  const buf = num(spec, 'buffered', Math.min(1, p + 0.18));
  const chapters = nums(spec, 'chapters').map((c) => c / dur).filter((c) => c > 0 && c < 1);
  const chapterTitles = pipes(spec, 'chapterTitles');
  const title = str(spec, 'title', 'Untitled');
  const channel = str(spec, 'channel');
  const caption = str(spec, 'caption');
  const cc = bool(spec, 'captions', true);
  const vol = num(spec, 'volume', 0.7);
  const paused = bool(spec, 'paused', false);
  const curChapter = chapters.filter((c) => c <= p).length;

  const CaptionLine = ({ size = 15, bottom = 56 }: { size?: number; bottom?: number }) =>
    cc && caption ? (
      <div data-m="caption" className="absolute flex justify-center" style={{ left: 16, right: 16, bottom }}>
        <span style={{ background: 'rgba(8,8,8,0.75)', color: '#fff', fontSize: size, lineHeight: 1.35, padding: '2px 8px', borderRadius: 4, textAlign: 'center' }}>{caption}</span>
      </div>
    ) : null;

  if (kind === 'web' || kind === 'web-theater') {
    const theater = kind === 'web-theater';
    const vh = Math.round((w * 9) / 16);
    const hoverP = num(spec, 'hover', Math.min(0.92, p + 0.3));
    const hoverCh = chapters.filter((c) => c <= hoverP).length;
    const player = (
      <Art m="video" scene={scene} w={w} h={vh} r={theater ? 0 : 12}>
        <CaptionLine bottom={64} />
        <div className="absolute" style={{ left: 0, right: 0, bottom: 0, height: 110, background: 'linear-gradient(transparent, rgba(0,0,0,0.78))' }} />
        <div data-m="preview" className="absolute flex flex-col items-center" style={{ left: `calc(${hoverP * 100}% - 64px)`, bottom: 54, width: 128, gap: 4 }}>
          <Art scene={str(spec, 'previewScene', 'aurora')} w={128} h={72} r={6} style={{ boxShadow: '0 0 0 2px #fff, 0 6px 16px rgba(0,0,0,0.4)' }} />
          <span className="truncate" style={{ maxWidth: 128, fontSize: 12, fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', textShadow: '0 1px 2px rgba(0,0,0,0.6)' }}>{chapterTitles[hoverCh] ?? ''}</span>
          <span style={{ fontSize: 12, color: '#fff', fontVariantNumeric: 'tabular-nums' }}>{fmt(hoverP * dur)}</span>
        </div>
        <div className="absolute flex flex-col" style={{ left: 12, right: 12, bottom: 8, gap: 6 }}>
          <Scrubber p={p} buffered={buf} chapters={chapters} color={accent} h={4} thumb={13} />
          <div className="flex items-center" style={{ gap: 14, color: '#fff', height: 32 }}>
            <Icon name={paused ? 'Play' : 'Pause'} size={20} fill="#fff" aria-label={paused ? 'Play' : 'Pause'} />
            <Icon name="SkipForward" size={18} fill="#fff" />
            <span data-m="volume" className="flex items-center" style={{ gap: 6 }}>
              <Icon name="Volume2" size={19} />
              <span className="relative" style={{ width: 52, height: 3, borderRadius: 2, background: 'rgba(255,255,255,0.35)' }}>
                <span className="absolute" style={{ left: 0, top: 0, bottom: 0, width: `${vol * 100}%`, background: '#fff', borderRadius: 2 }} />
                <span className="absolute" style={{ left: `calc(${vol * 100}% - 5px)`, top: -3.5, width: 10, height: 10, borderRadius: 5, background: '#fff' }} />
              </span>
            </span>
            <span style={{ fontSize: 13, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{fmt(cur)} / {fmt(dur)}</span>
            <span className="min-w-0 flex-1 truncate" style={{ fontSize: 13, opacity: 0.85, whiteSpace: 'nowrap' }}>· {chapterTitles[curChapter] ?? ''}</span>
            <span data-m="cc" style={{ fontSize: 11, fontWeight: 700, border: '1.6px solid #fff', borderRadius: 3, padding: '0 3px', boxShadow: cc ? `inset 0 -2px 0 ${accent}` : undefined }}>CC</span>
            <Icon name="Settings" size={18} />
            <Icon name="PictureInPicture2" size={18} aria-label="Picture in picture" />
            <Icon name="Maximize" size={18} aria-label="Full screen" />
          </div>
        </div>
      </Art>
    );
    if (!theater) return <div data-m-root style={root(platform, w, { borderRadius: 12, boxShadow: shadow(spec) })}>{player}</div>;
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, w, { background: '#0f0f12', borderRadius: 14, boxShadow: shadow(spec) })}>
        {player}
        <div className="flex flex-col" style={{ padding: '14px 16px 16px', gap: 12 }}>
          <div className="flex items-start" style={{ gap: 10 }}>
            <Avatar name={channel} size={36} i={2} />
            <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
              <span style={{ fontSize: 16, fontWeight: 600, color: '#fff', lineHeight: 1.3 }}>{title}</span>
              <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>{channel} · {str(spec, 'meta')}</span>
            </div>
          </div>
          <div data-m="chapters" className="flex" style={{ gap: 8, overflow: 'hidden' }}>
            {chapterTitles.slice(0, 4).map((t, i) => (
              <div key={t} className="flex shrink-0 flex-col" style={{ width: 132, gap: 6, padding: 6, borderRadius: 10, background: i === curChapter ? alpha(accent, 0.18) : 'rgba(255,255,255,0.06)', boxShadow: i === curChapter ? `inset 0 0 0 1px ${alpha(accent, 0.6)}` : undefined }}>
                <Art scene={pipes(spec, 'chapterScenes')[i] || scene} w={120} h={60} r={6}>
                  <span className="absolute" style={{ right: 4, bottom: 4, fontSize: 11, color: '#fff', background: 'rgba(0,0,0,0.7)', padding: '0 4px', borderRadius: 3 }}>{fmt([0, ...nums(spec, 'chapters')][i] ?? 0)}</span>
                </Art>
                <span className="truncate" style={{ fontSize: 12.5, fontWeight: 500, color: '#fff', whiteSpace: 'nowrap' }}>{t}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'web-glass') {
    const vh = Math.round((w * 9) / 16);
    return (
      <div data-m-root style={root(platform, w, { borderRadius: 18, overflow: 'hidden', boxShadow: shadow(spec) })}>
        <Art m="video" scene={scene} w={w} h={vh}>
          <div className="absolute flex items-center" style={{ top: 12, left: 12, right: 12, gap: 8 }}>
            <span className="flex items-center truncate" style={{ ...GLASS_DARK, gap: 8, height: 32, padding: '0 12px 0 4px', borderRadius: 16, color: '#fff', fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', maxWidth: '75%' }}>
              <Avatar name={channel} size={24} i={4} />
              <span className="truncate">{title}</span>
            </span>
          </div>
          <CaptionLine bottom={78} size={14} />
          <div data-m="controls" className="absolute flex flex-col" style={{ ...GLASS_DARK, left: 16, right: 16, bottom: 14, borderRadius: 22, padding: '10px 14px', gap: 6, color: '#fff' }}>
            <div className="flex items-center" style={{ gap: 10, fontSize: 12, fontVariantNumeric: 'tabular-nums' }}>
              <span>{fmt(cur)}</span>
              <div className="min-w-0 flex-1"><Scrubber p={p} buffered={buf} chapters={chapters} color="#fff" track="rgba(255,255,255,0.22)" bufColor="rgba(255,255,255,0.4)" h={5} thumb={0} /></div>
              <span style={{ opacity: 0.75 }}>-{fmt(dur - cur)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center" style={{ gap: 14 }}><Icon name="Volume2" size={18} /><span data-m="cc" style={{ fontSize: 11, fontWeight: 700, border: '1.5px solid #fff', borderRadius: 3, padding: '0 3px', background: cc ? 'rgba(255,255,255,0.25)' : undefined }}>CC</span></span>
              <span className="flex items-center" style={{ gap: 18 }}>
                <Icon name="RotateCcw" size={18} />
                <span className="grid place-items-center" style={{ width: 38, height: 38, borderRadius: 19, background: '#fff', color: '#111' }}><Icon name={paused ? 'Play' : 'Pause'} size={18} fill="#111" /></span>
                <Icon name="RotateCw" size={18} />
              </span>
              <span className="flex items-center" style={{ gap: 14 }}><Icon name="PictureInPicture2" size={18} /><Icon name="Maximize2" size={18} /></span>
            </div>
          </div>
        </Art>
      </div>
    );
  }

  if (kind === 'ios-glass') {
    const H = num(spec, 'height', 640);
    const [dk, md] = tint(scene);
    const g = (sz: number, icon: string, label: string, fill?: boolean, big?: boolean) => (
      <span aria-label={label} className="grid place-items-center" style={{ ...GLASS_DARK, width: sz, height: sz, borderRadius: sz / 2, color: '#fff' }}>
        <Icon name={icon} size={big ? 30 : 20} fill={fill ? '#fff' : 'none'} strokeWidth={2.2} />
      </span>
    );
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, w, { height: H, borderRadius: 44, background: `radial-gradient(120% 60% at 50% 45%, ${alpha(md, 0.45)}, ${dk} 70%, #000)` })}>
        <IosStatus dark />
        <div className="flex items-center justify-between" style={{ padding: '6px 16px' }}>
          {g(40, 'X', 'Close')}
          <span className="flex" style={{ ...GLASS_DARK, borderRadius: 20, height: 40, alignItems: 'center', gap: 18, padding: '0 14px', color: '#fff' }}>
            <Icon name="PictureInPicture2" size={19} /><Icon name="Airplay" size={19} />
          </span>
        </div>
        <div className="flex flex-1 items-center">
          <Art m="video" scene={scene} w={w} h={Math.round((w * 9) / 16)}>
            <CaptionLine size={14} bottom={10} />
          </Art>
        </div>
        <div className="flex flex-col" style={{ padding: '0 20px 6px', gap: 14 }}>
          <div className="flex flex-col" style={{ gap: 2 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: 0.4 }}>{channel}</span>
            <span style={{ fontSize: 20, fontWeight: 700, color: '#fff' }}>{title}</span>
          </div>
          <div className="flex flex-col" style={{ gap: 6 }}>
            <Scrubber p={p} buffered={buf} chapters={chapters} color="#fff" track="rgba(255,255,255,0.2)" bufColor="rgba(255,255,255,0.35)" h={7} thumb={0} />
            <div className="flex justify-between" style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.6)', fontVariantNumeric: 'tabular-nums' }}>
              <span>{fmt(cur)}</span><span className="truncate" style={{ whiteSpace: 'nowrap' }}>{chapterTitles[curChapter] ?? ''}</span><span>-{fmt(dur - cur)}</span>
            </div>
          </div>
          <div data-m="transport" className="flex items-center justify-center" style={{ gap: 28 }}>
            {g(52, 'RotateCcw', 'Back 10 seconds')}
            {g(76, paused ? 'Play' : 'Pause', paused ? 'Play' : 'Pause', true, true)}
            {g(52, 'RotateCw', 'Forward 10 seconds')}
          </div>
          <div className="flex items-center" style={{ ...GLASS_DARK, borderRadius: 24, height: 48, padding: '0 16px', gap: 12, color: '#fff' }}>
            <Icon name="Volume1" size={18} />
            <span className="relative flex-1" style={{ height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.22)' }}><span className="absolute" style={{ left: 0, top: 0, bottom: 0, width: `${vol * 100}%`, background: '#fff', borderRadius: 3 }} /></span>
            <span data-m="cc" className="grid place-items-center" style={{ width: 30, height: 30, borderRadius: 15, background: cc ? '#fff' : 'transparent', color: cc ? '#000' : '#fff' }}><Icon name="Captions" size={17} /></span>
            <span style={{ fontSize: 14, fontWeight: 600 }}>{str(spec, 'speed', '1×')}</span>
          </div>
        </div>
        <HomeBar dark />
      </div>
    );
  }

  if (kind === 'ios-course') {
    const vh = Math.round((w * 9) / 16);
    const starts = [0, ...nums(spec, 'chapters')];
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, w, { background: IBG, borderRadius: 24, boxShadow: shadow(spec) })}>
        <Art m="video" scene={scene} w={w} h={vh}>
          <div className="absolute" style={{ inset: 0, background: 'rgba(0,0,0,0.22)' }} />
          <CaptionLine size={14} bottom={42} />
          <div className="absolute flex items-center justify-between" style={{ top: 10, left: 12, right: 12, color: '#fff' }}>
            <span className="grid place-items-center" style={{ ...GLASS_DARK, width: 32, height: 32, borderRadius: 16 }}><Icon name="PictureInPicture2" size={16} /></span>
            <span className="flex" style={{ ...GLASS_DARK, gap: 14, padding: '0 12px', height: 32, borderRadius: 16, alignItems: 'center' }}><Icon name="Captions" size={17} /><Icon name="Volume2" size={17} /></span>
          </div>
          <div className="absolute flex items-center" style={{ left: '50%', top: '50%', transform: 'translate(-50%,-55%)', gap: 34, color: '#fff' }}>
            <Icon name="RotateCcw" size={26} /><Icon name={paused ? 'Play' : 'Pause'} size={40} fill="#fff" /><Icon name="RotateCw" size={26} />
          </div>
          <div className="absolute flex items-center" style={{ left: 12, right: 12, bottom: 10, gap: 8, color: '#fff', fontSize: 12, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
            <span>{fmt(cur)}</span>
            <div className="min-w-0 flex-1"><Scrubber p={p} buffered={buf} chapters={chapters} color="#fff" h={5} thumb={0} /></div>
            <span>-{fmt(dur - cur)}</span>
            <Icon name="Maximize2" size={16} />
          </div>
        </Art>
        <div className="flex flex-col" style={{ padding: '14px 16px 16px', gap: 12 }}>
          <div className="flex flex-col" style={{ gap: 2 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: accent }}>{channel}</span>
            <span style={{ fontSize: 20, fontWeight: 700, color: '#000', lineHeight: 1.2 }}>{title}</span>
            <span style={{ fontSize: 15, color: ISUB }}>{str(spec, 'meta')}</span>
          </div>
          <div data-m="chapters" className="flex flex-col overflow-hidden" style={{ background: '#fff', borderRadius: 12 }}>
            {chapterTitles.slice(0, 4).map((t, i) => (
              <div key={t} className="relative flex items-center" style={{ minHeight: 52, padding: '0 14px', gap: 12 }}>
                <span className="grid place-items-center" style={{ width: 26, height: 26, borderRadius: 13, background: i < curChapter ? alpha(accent, 0.14) : i === curChapter ? accent : IBG, color: i === curChapter ? '#fff' : accent, fontSize: 13, fontWeight: 600 }}>
                  {i < curChapter ? <Icon name="Check" size={14} strokeWidth={3} /> : i === curChapter ? <Icon name="AudioLines" size={14} /> : <span style={{ color: ISUB }}>{i + 1}</span>}
                </span>
                <span className="min-w-0 flex-1 truncate" style={{ fontSize: 16, fontWeight: i === curChapter ? 600 : 400, color: '#000', whiteSpace: 'nowrap' }}>{t}</span>
                <span style={{ fontSize: 15, color: ISUB, fontVariantNumeric: 'tabular-nums' }}>{fmt(starts[i] ?? 0)}</span>
                {i < 3 && <span className="absolute" style={{ left: 52, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-vertical') {
    const H = num(spec, 'height', 640);
    return (
      <div data-m-root className="relative overflow-hidden" style={root(platform, w, { height: H, borderRadius: 44, background: '#000' })}>
        <Art m="video" scene={scene} w={w} h={H} style={{ position: 'absolute', inset: 0 }} />
        <div className="absolute" style={{ inset: 0, background: 'linear-gradient(rgba(0,0,0,0.35), transparent 25%, transparent 55%, rgba(0,0,0,0.75))' }} />
        <div className="absolute" style={{ left: 0, right: 0, top: 0 }}><IosStatus dark /></div>
        <div className="absolute flex items-center justify-between" style={{ top: 52, left: 16, right: 16, color: '#fff' }}>
          <span className="grid place-items-center" style={{ ...GLASS_DARK, width: 36, height: 36, borderRadius: 18 }}><Icon name="ChevronDown" size={20} /></span>
          <span className="grid place-items-center" style={{ ...GLASS_DARK, width: 36, height: 36, borderRadius: 18 }}><Icon name="VolumeX" size={18} /></span>
        </div>
        <div data-m="scrub-time" className="absolute flex flex-col items-center" style={{ left: 0, right: 0, top: '40%', color: '#fff', gap: 4 }}>
          <span style={{ fontSize: 44, fontWeight: 700, fontVariantNumeric: 'tabular-nums', letterSpacing: -1, textShadow: '0 2px 12px rgba(0,0,0,0.4)' }}>{fmt(cur)}<span style={{ opacity: 0.55 }}> / {fmt(dur)}</span></span>
          <span style={{ fontSize: 13, fontWeight: 600, opacity: 0.85 }}>Release to seek</span>
        </div>
        <div className="absolute flex flex-col" style={{ left: 16, right: 16, bottom: 28, gap: 12, color: '#fff' }}>
          <div className="flex items-center" style={{ gap: 10 }}>
            <Avatar name={channel} size={34} i={5} ring="#fff" />
            <span style={{ fontSize: 15, fontWeight: 600 }}>{channel}</span>
            <span style={{ ...GLASS_DARK, fontSize: 13, fontWeight: 600, padding: '4px 12px', borderRadius: 14 }}>Follow</span>
          </div>
          <span style={{ fontSize: 15, lineHeight: 1.35 }}>{title}</span>
          <CaptionLine size={14} bottom={140} />
          <Scrubber p={p} buffered={buf} color="#fff" track="rgba(255,255,255,0.25)" h={8} thumb={18} />
        </div>
      </div>
    );
  }

  if (kind === 'm3-player' || kind === 'm3-sheet') {
    const vh = Math.round((w * 9) / 16);
    const sheet = kind === 'm3-sheet';
    const opts = pipes(spec, 'settings');
    const vals = pipes(spec, 'settingValues');
    const icons = list(spec, 'settingIcons');
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, w, { background: '#000', borderRadius: 28, boxShadow: shadow(spec), height: sheet ? num(spec, 'height', 520) : undefined })}>
        <Art m="video" scene={scene} w={w} h={vh}>
          <div className="absolute" style={{ inset: 0, background: 'rgba(0,0,0,0.32)' }} />
          <CaptionLine size={14} bottom={50} />
          <div className="absolute flex items-center" style={{ top: 8, left: 8, right: 8, gap: 4, color: '#fff' }}>
            <span className="grid place-items-center" style={{ width: 40, height: 40 }}><Icon name="ArrowLeft" size={22} /></span>
            <span className="min-w-0 flex-1 truncate" style={{ fontSize: 15, fontWeight: 500, whiteSpace: 'nowrap' }}>{title}</span>
            <span className="grid place-items-center" style={{ width: 40, height: 40 }}><Icon name="Cast" size={20} /></span>
            <span className="grid place-items-center" style={{ width: 40, height: 40 }}><Icon name="Settings" size={20} /></span>
          </div>
          <div className="absolute flex items-center" style={{ left: '50%', top: '50%', transform: 'translate(-50%,-60%)', gap: 36, color: '#fff' }}>
            <Icon name="Rewind" size={26} fill="#fff" />
            <span className="grid place-items-center" style={{ width: 60, height: 60, borderRadius: 30, background: 'rgba(0,0,0,0.45)' }}><Icon name={paused ? 'Play' : 'Pause'} size={30} fill="#fff" /></span>
            <Icon name="FastForward" size={26} fill="#fff" />
          </div>
          <div className="absolute flex flex-col" style={{ left: 14, right: 14, bottom: 8, gap: 2, color: '#fff' }}>
            <div className="flex items-center justify-between" style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums' }}>
              <span>{fmt(cur)} / {fmt(dur)} · {chapterTitles[curChapter] ?? ''}</span>
              <span className="flex items-center" style={{ gap: 16 }}><Icon name="Captions" size={18} /><Icon name="Maximize" size={18} /></span>
            </div>
            <Scrubber p={p} buffered={buf} chapters={chapters} color={str(spec, 'seek', '#d0bcff')} h={4} thumb={14} />
          </div>
        </Art>
        {!sheet && (
          <div className="flex flex-col" style={{ background: SURF, padding: '14px 16px 16px', gap: 10 }}>
            <span style={{ fontSize: 18, fontWeight: 500, color: ON, lineHeight: 1.3 }}>{title}</span>
            <span style={{ fontSize: 14, color: ONV }}>{channel} · {str(spec, 'meta')}</span>
            <div className="flex" style={{ gap: 8 }}>
              {[['ThumbsUp', str(spec, 'likes', '12K')], ['Share2', 'Share'], ['Download', 'Save']].map(([ic, l]) => (
                <span key={l} className="flex items-center" style={{ gap: 6, height: 32, padding: '0 12px', borderRadius: 8, background: SEC, color: ONSEC, fontSize: 14, fontWeight: 500 }}><Icon name={ic} size={16} />{l}</span>
              ))}
            </div>
          </div>
        )}
        {sheet && (
          <>
            <div className="flex-1" style={{ background: 'rgba(0,0,0,0.6)' }} />
            <div data-m="sheet" className="absolute flex flex-col" style={{ left: 0, right: 0, bottom: 0, background: SC, borderRadius: '28px 28px 0 0', padding: '8px 0 12px' }}>
              <span className="self-center" style={{ width: 32, height: 4, borderRadius: 2, background: '#79747e', opacity: 0.4, margin: '6px 0 12px' }} />
              {opts.map((o, i) => (
                <div key={o} className="flex items-center" style={{ height: 56, padding: '0 24px', gap: 16, color: ON }}>
                  <Icon name={icons[i] ?? 'Settings'} size={22} color={ONV} />
                  <span className="min-w-0 flex-1" style={{ fontSize: 16 }}>{o}</span>
                  <span style={{ fontSize: 14, color: ONV, whiteSpace: 'nowrap' }}>{vals[i]}</span>
                  <Icon name="ChevronRight" size={18} color={ONV} />
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  /* m3-expressive */
  const vh = Math.round(((w - 24) * 9) / 16);
  const sea = accentFor(spec, 'm3');
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, borderRadius: 28, padding: 12, gap: 14, boxShadow: shadow(spec) })}>
      <Art m="video" scene={scene} w={w - 24} h={vh} r={24}>
        <CaptionLine size={14} bottom={14} />
        <span className="absolute" style={{ top: 10, left: 10 }}><Pill bg="rgba(0,0,0,0.55)" color="#fff">{chapterTitles[curChapter] ?? ''}</Pill></span>
      </Art>
      <div className="flex flex-col" style={{ padding: '0 8px', gap: 2 }}>
        <span style={{ fontSize: 22, fontWeight: 600, color: ON, lineHeight: 1.2, letterSpacing: -0.2 }}>{title}</span>
        <span style={{ fontSize: 14, color: ONV }}>{channel}</span>
      </div>
      <div className="flex flex-col" style={{ padding: '0 8px', gap: 6 }}>
        <Wavy p={p} color={sea} track={SEC} w={w - 40} />
        <div className="flex justify-between" style={{ fontSize: 12, color: ONV, fontVariantNumeric: 'tabular-nums' }}><span>{fmt(cur)}</span><span>{fmt(dur)}</span></div>
      </div>
      <div data-m="transport" className="flex items-center justify-between" style={{ padding: '0 4px 4px' }}>
        <span className="grid place-items-center" style={{ width: 48, height: 48, borderRadius: 24, background: SEC, color: ONSEC }}><Icon name="Captions" size={22} /></span>
        <span className="grid place-items-center" style={{ width: 56, height: 56, borderRadius: 28, background: SCH, color: ON }}><Icon name="RotateCcw" size={22} /></span>
        <span className="grid place-items-center" style={{ width: 96, height: 64, borderRadius: 20, background: sea, color: '#fff' }}><Icon name={paused ? 'Play' : 'Pause'} size={30} fill="#fff" /></span>
        <span className="grid place-items-center" style={{ width: 56, height: 56, borderRadius: 28, background: SCH, color: ON }}><Icon name="RotateCw" size={22} /></span>
        <span className="grid place-items-center" style={{ width: 48, height: 48, borderRadius: 24, background: SEC, color: ONSEC }}><Icon name="Maximize" size={20} /></span>
      </div>
    </div>
  );
}

/* ================================================================== */
/* 2. Mini player                                                      */
/* ================================================================== */

function IosTabBar({ tabs, icons, sel, accent, glass }: { tabs: string[]; icons: string[]; sel: number; accent: string; glass?: boolean }) {
  if (glass)
    return (
      <div className="flex items-center" style={{ gap: 10, padding: '0 16px' }}>
        <div data-m="tabbar" className="flex flex-1 items-center justify-around" style={{ ...GLASS, height: 62, borderRadius: 31, padding: '0 6px' }}>
          {tabs.map((t, i) => (
            <span key={t} className="flex flex-col items-center justify-center" style={{ gap: 2, padding: '6px 10px', borderRadius: 24, background: i === sel ? 'rgba(0,0,0,0.06)' : undefined, color: i === sel ? accent : '#1c1c1e', fontSize: 10, fontWeight: 600 }}>
              <Icon name={icons[i] ?? 'Circle'} size={22} strokeWidth={2.1} />{t}
            </span>
          ))}
        </div>
        <span className="grid place-items-center" style={{ ...GLASS, width: 62, height: 62, borderRadius: 31, color: '#1c1c1e' }}><Icon name="Search" size={22} /></span>
      </div>
    );
  return (
    <div data-m="tabbar" className="flex items-start justify-around" style={{ height: 50, paddingTop: 6, background: 'rgba(249,249,249,0.94)', borderTop: `0.5px solid ${ISEP}` }}>
      {tabs.map((t, i) => (
        <span key={t} className="flex flex-col items-center" style={{ gap: 2, color: i === sel ? accent : '#8e8e93', fontSize: 10, fontWeight: 500 }}>
          <Icon name={icons[i] ?? 'Circle'} size={24} fill={i === sel ? accent : 'none'} />{t}
        </span>
      ))}
    </div>
  );
}
function M3NavBar({ tabs, icons, sel, accent }: { tabs: string[]; icons: string[]; sel: number; accent: string }) {
  return (
    <div data-m="navbar" className="flex justify-around" style={{ height: 80, paddingTop: 12, background: SC }}>
      {tabs.map((t, i) => (
        <span key={t} className="flex flex-col items-center" style={{ gap: 4, fontSize: 12, fontWeight: i === sel ? 600 : 500, color: i === sel ? ON : ONV }}>
          <span className="grid place-items-center" style={{ width: 56, height: 32, borderRadius: 16, background: i === sel ? alpha(accent, 0.18) : undefined, color: i === sel ? accent : ONV }}><Icon name={icons[i] ?? 'Circle'} size={22} /></span>
          {t}
        </span>
      ))}
    </div>
  );
}

/**
 * kinds — web: `web-bar` (desktop player bar), `web-floating` (glass pill over page), `web-dock` (podcast dock with waveform)
 * ios: `ios-glass` (iOS 26 Liquid Glass accessory above floating tab bar), `ios-classic` (blurred bar + progress line), `ios-podcast` (15s skips)
 * m3: `m3-bar` (above navigation bar), `m3-expressive` (28dp container, wavy progress, squircle play), `m3-audiobook` (speed + sleep chips)
 */
export function MiniPlayerR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'web-bar');
  const accent = accentFor(spec, kind, '#1ed760');
  const w = widthFor(spec, kind, 460);
  const scene = str(spec, 'scene', 'bloom');
  const title = str(spec, 'title');
  const artist = str(spec, 'artist');
  const p = num(spec, 'progress', 0.4);
  const dur = num(spec, 'duration', 214);
  const tabs = pipes(spec, 'tabs');
  const tabIcons = list(spec, 'tabIcons');
  const sel = num(spec, 'selectedTab', 0);
  const backdrop = pipes(spec, 'backdrop');
  const playing = bool(spec, 'playing', true);
  const Text = ({ c = '#000', s = ISUB, fs = 15 }: { c?: string; s?: string; fs?: number }) => (
    <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 1 }}>
      <span className="truncate" style={{ fontSize: fs, fontWeight: 600, color: c, whiteSpace: 'nowrap' }}>{title}</span>
      <span className="truncate" style={{ fontSize: fs - 2, color: s, whiteSpace: 'nowrap' }}>{artist}</span>
    </div>
  );
  /** Album shelf peeking behind bars. */
  const Shelf = ({ dark, title: t }: { dark?: boolean; title: string }) => (
    <div className="flex flex-col" style={{ padding: '14px 16px 0', gap: 10 }}>
      <span style={{ fontSize: 20, fontWeight: 700, color: dark ? '#fff' : '#000' }}>{t}</span>
      <div className="flex" style={{ gap: 12 }}>
        {backdrop.slice(0, 3).map((b, i) => (
          <div key={b + i} className="flex flex-col" style={{ gap: 4, width: (w - 56) / 3 }}>
            <Art scene={b} w={(w - 56) / 3} h={(w - 56) / 3} r={platform === 'android' ? 16 : 8} />
            <span className="truncate" style={{ fontSize: 13, color: dark ? '#fff' : '#000', whiteSpace: 'nowrap' }}>{pipes(spec, 'backdropTitles')[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );

  if (kind === 'web-bar') {
    return (
      <div data-m-root className="relative flex flex-col" style={root(platform, w, { background: '#121212', borderRadius: 12, padding: '12px 14px 10px', gap: 8, color: '#fff', boxShadow: shadow(spec) })}>
        <div className="flex items-center" style={{ gap: 12 }}>
          <Art m="art" scene={scene} w={48} h={48} r={6} />
          <Text c="#fff" s="#b3b3b3" fs={14} />
          <Icon name="CircleCheck" size={18} color="#121212" fill={accent} aria-label="Saved" />
          <span className="flex items-center" style={{ gap: 14, color: '#b3b3b3' }}>
            <Icon name="Shuffle" size={17} color={accent} />
            <Icon name="SkipBack" size={18} fill="#b3b3b3" />
            <span className="grid place-items-center" style={{ width: 34, height: 34, borderRadius: 17, background: '#fff', color: '#000' }}><Icon name={playing ? 'Pause' : 'Play'} size={16} fill="#000" /></span>
            <Icon name="SkipForward" size={18} fill="#b3b3b3" />
            <Icon name="ListMusic" size={17} />
          </span>
        </div>
        <div data-m="progress" className="flex items-center" style={{ gap: 8, fontSize: 11, color: '#b3b3b3', fontVariantNumeric: 'tabular-nums' }}>
          <span>{fmt(p * dur)}</span>
          <div className="min-w-0 flex-1"><Scrubber p={p} color="#fff" track="#4d4d4d" h={4} thumb={0} /></div>
          <span>{fmt(dur)}</span>
          <Icon name="MonitorSpeaker" size={15} color={accent} />
          <span style={{ color: accent, fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap' }}>{str(spec, 'device')}</span>
        </div>
      </div>
    );
  }

  if (kind === 'web-floating') {
    return (
      <div data-m-root className="relative overflow-hidden" style={root(platform, w, { height: 200, borderRadius: 16, background: AURORA, boxShadow: `0 0 0 1px ${LINE}` })}>
        <div className="flex flex-col" style={{ padding: 20, gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: '#6941c6', letterSpacing: 0.4, textTransform: 'uppercase' }}>{str(spec, 'pageKicker')}</span>
          <span style={{ fontSize: 22, fontWeight: 700, color: INK, letterSpacing: -0.4, lineHeight: 1.2 }}>{str(spec, 'pageTitle')}</span>
          <span style={{ fontSize: 14, color: SUB, lineHeight: 1.5 }}>{str(spec, 'pageText')}</span>
        </div>
        <div data-m="mini" className="absolute flex items-center" style={{ ...GLASS, left: 16, right: 16, bottom: 16, height: 60, borderRadius: 30, padding: '0 8px 0 8px', gap: 10 }}>
          <Art m="art" scene={scene} w={44} h={44} r={22} style={{ boxShadow: '0 0 0 2px rgba(255,255,255,0.8)' }} />
          <Text c={INK} s={SUB} fs={14} />
          <svg width="64" height="22" viewBox="0 0 64 22" aria-hidden>{Array.from({ length: 16 }).map((_, i) => { const hh = 4 + ((i * 7) % 15); return <rect key={i} x={i * 4} y={11 - hh / 2} width="2.4" height={hh} rx="1.2" fill={i / 16 < p ? accent : alpha(INK, 0.2)} />; })}</svg>
          <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, background: INK, color: '#fff' }}><Icon name={playing ? 'Pause' : 'Play'} size={16} fill="#fff" /></span>
          <span className="grid place-items-center" style={{ width: 36, height: 36, color: INK }}><Icon name="X" size={16} /></span>
        </div>
      </div>
    );
  }

  if (kind === 'web-dock') {
    const bars = 44;
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#fff', borderRadius: 16, padding: 14, gap: 12, boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div className="flex items-center" style={{ gap: 12 }}>
          <Art m="art" scene={scene} w={52} h={52} r={10} />
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: accent, textTransform: 'uppercase', letterSpacing: 0.4 }}>{artist}</span>
            <span className="truncate" style={{ fontSize: 15, fontWeight: 600, color: INK, whiteSpace: 'nowrap' }}>{title}</span>
          </div>
          <span className="grid place-items-center" style={{ width: 32, height: 32, borderRadius: 8, color: SUB, boxShadow: `inset 0 0 0 1px ${LINE}` }}><Icon name="Minimize2" size={15} /></span>
        </div>
        <svg data-m="waveform" width={w - 28} height="34" viewBox={`0 0 ${w - 28} 34`} aria-hidden>
          {Array.from({ length: bars }).map((_, i) => { const hh = 6 + Math.abs(Math.sin(i * 1.7) * 22) + (i % 3) * 2; const bw = (w - 28) / bars; return <rect key={i} x={i * bw} y={17 - hh / 2} width={bw - 2.5} height={hh} rx="1.5" fill={i / bars < p ? accent : '#e4e7ec'} />; })}
        </svg>
        <div className="flex items-center justify-between" style={{ fontSize: 12, color: SUB, fontVariantNumeric: 'tabular-nums' }}>
          <span style={{ width: 70 }}>{fmt(p * dur)}</span>
          <span className="flex items-center" style={{ gap: 16, color: INK }}>
            <span className="relative grid place-items-center"><Icon name="RotateCcw" size={22} /><span className="absolute" style={{ fontSize: 8, fontWeight: 700 }}>15</span></span>
            <span className="grid place-items-center" style={{ width: 44, height: 44, borderRadius: 22, background: accent, color: '#fff' }}><Icon name={playing ? 'Pause' : 'Play'} size={18} fill="#fff" /></span>
            <span className="relative grid place-items-center"><Icon name="RotateCw" size={22} /><span className="absolute" style={{ fontSize: 8, fontWeight: 700 }}>30</span></span>
          </span>
          <span className="flex justify-end" style={{ width: 70 }}><span style={{ padding: '3px 8px', borderRadius: 6, background: '#f2f4f7', color: INK, fontWeight: 600 }}>{str(spec, 'speed', '1×')}</span></span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-glass' || kind === 'ios-classic' || kind === 'ios-podcast') {
    const glass = kind === 'ios-glass';
    const pod = kind === 'ios-podcast';
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, w, { height: num(spec, 'height', 330), borderRadius: 32, background: '#fff', boxShadow: shadow(spec) })}>
        <Shelf title={str(spec, 'shelfTitle', 'Recently Played')} />
        <div className="absolute flex flex-col" style={{ left: 0, right: 0, bottom: 0, gap: glass ? 10 : 0, paddingBottom: glass ? 0 : 0 }}>
          {glass ? (
            <div data-m="mini" className="flex items-center" style={{ ...GLASS, margin: '0 16px', height: 52, borderRadius: 26, padding: '0 14px 0 6px', gap: 10 }}>
              <Art m="art" scene={scene} w={40} h={40} r={10} />
              <Text fs={15} />
              <Icon name={playing ? 'Pause' : 'Play'} size={22} fill="#000" />
              <Icon name="FastForward" size={24} fill="#000" />
            </div>
          ) : (
            <div data-m="mini" className="relative flex items-center" style={{ height: 64, padding: '0 16px 0 12px', gap: 12, background: 'rgba(247,247,247,0.92)', backdropFilter: 'blur(20px) saturate(180%)', WebkitBackdropFilter: 'blur(20px) saturate(180%)', borderTop: `0.5px solid ${ISEP}`, margin: pod ? '0 8px' : 0, borderRadius: pod ? 14 : 0, boxShadow: pod ? '0 4px 18px rgba(0,0,0,0.12)' : undefined }}>
              <Art m="art" scene={scene} w={46} h={46} r={pod ? 8 : 6} style={{ boxShadow: '0 2px 6px rgba(0,0,0,0.18)' }} />
              <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 1 }}>
                {pod && <span style={{ fontSize: 12, color: ISUB }}>{str(spec, 'date')}</span>}
                <span className="truncate" style={{ fontSize: 15, fontWeight: pod ? 600 : 400, color: '#000', whiteSpace: 'nowrap' }}>{title}</span>
                {!pod && <span className="truncate" style={{ fontSize: 13, color: ISUB, whiteSpace: 'nowrap' }}>{artist}</span>}
              </div>
              {pod ? (
                <span className="flex items-center" style={{ gap: 18 }}>
                  <Icon name={playing ? 'Pause' : 'Play'} size={24} fill="#000" />
                  <span className="relative grid place-items-center"><Icon name="RotateCw" size={26} strokeWidth={1.8} /><span className="absolute" style={{ fontSize: 8, fontWeight: 700 }}>30</span></span>
                </span>
              ) : (
                <span className="flex items-center" style={{ gap: 20 }}><Icon name={playing ? 'Pause' : 'Play'} size={24} fill="#000" /><Icon name="FastForward" size={26} fill="#000" /></span>
              )}
              <span data-m="progress" className="absolute" style={{ left: pod ? 12 : 0, right: pod ? 12 : 0, bottom: pod ? 3 : 0, height: 2, borderRadius: 1, background: 'rgba(60,60,67,0.12)' }}>
                <span className="absolute" style={{ left: 0, top: 0, bottom: 0, width: `${p * 100}%`, background: pod ? accent : '#000', borderRadius: 1 }} />
              </span>
            </div>
          )}
          {glass ? <div style={{ paddingBottom: 0 }}><IosTabBar tabs={tabs} icons={tabIcons} sel={sel} accent={accent} glass /></div> : <div style={{ marginTop: pod ? 8 : 0 }}><IosTabBar tabs={tabs} icons={tabIcons} sel={sel} accent={accent} /></div>}
          <HomeBar />
        </div>
      </div>
    );
  }

  /* Android */
  const exp = kind === 'm3-expressive';
  const book = kind === 'm3-audiobook';
  return (
    <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, w, { height: num(spec, 'height', 340), borderRadius: 28, background: SURF, boxShadow: shadow(spec) })}>
      <Shelf title={str(spec, 'shelfTitle', 'Jump back in')} />
      <div className="absolute flex flex-col" style={{ left: 0, right: 0, bottom: 0 }}>
        {exp ? (
          <div data-m="mini" className="flex flex-col" style={{ margin: '0 12px 10px', borderRadius: 28, background: SEC, padding: '10px 10px 12px 10px', gap: 8 }}>
            <div className="flex items-center" style={{ gap: 12 }}>
              <Art m="art" scene={scene} w={48} h={48} r={16} />
              <Text c={ON} s={ONSEC} fs={15} />
              <span className="grid place-items-center" style={{ width: 52, height: 48, borderRadius: 16, background: accent, color: '#fff' }}><Icon name={playing ? 'Pause' : 'Play'} size={22} fill="#fff" /></span>
              <span className="grid place-items-center" style={{ width: 48, height: 48, borderRadius: 24, color: ONSEC }}><Icon name="SkipForward" size={22} fill={ONSEC} /></span>
            </div>
            <div style={{ padding: '0 6px' }}><Wavy p={p} color={accent} track={alpha(accent, 0.2)} w={w - 56} h={10} stroke={3.5} /></div>
          </div>
        ) : (
          <div data-m="mini" className="relative flex items-center" style={{ height: book ? 76 : 64, padding: '0 8px 0 12px', gap: 12, background: book ? PC : SCH, margin: book ? '0 12px 10px' : 0, borderRadius: book ? 20 : 0 }}>
            {!book && <span className="absolute" style={{ left: 0, right: 0, top: 0, height: 2, background: OUTV }}><span className="absolute" style={{ left: 0, top: 0, bottom: 0, width: `${p * 100}%`, background: accent }} /></span>}
            <Art m="art" scene={scene} w={book ? 44 : 44} h={book ? 56 : 44} r={book ? 8 : 12} />
            <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
              <span className="truncate" style={{ fontSize: 15, fontWeight: 500, color: book ? ONPC : ON, whiteSpace: 'nowrap' }}>{title}</span>
              <span className="truncate" style={{ fontSize: 13, color: book ? ONPC : ONV, opacity: book ? 0.8 : 1, whiteSpace: 'nowrap' }}>{artist}</span>
              {book && (
                <span className="flex items-center" style={{ gap: 6, marginTop: 2 }}>
                  <Pill bg="rgba(255,255,255,0.6)" color={ONPC}>{str(spec, 'speed', '1.2×')}</Pill>
                  <Pill bg="rgba(255,255,255,0.6)" color={ONPC}><Icon name="Moon" size={11} />{str(spec, 'sleep')}</Pill>
                </span>
              )}
            </div>
            {book ? (
              <span className="relative grid place-items-center" style={{ width: 48, height: 48 }}>
                <svg className="absolute" width="48" height="48" viewBox="0 0 48 48" aria-hidden><circle cx="24" cy="24" r="21" fill="none" stroke="rgba(33,0,93,0.15)" strokeWidth="3" /><circle cx="24" cy="24" r="21" fill="none" stroke={accent} strokeWidth="3" strokeDasharray={`${p * 132} 132`} strokeLinecap="round" transform="rotate(-90 24 24)" /></svg>
                <Icon name={playing ? 'Pause' : 'Play'} size={20} fill={ONPC} color={ONPC} />
              </span>
            ) : (
              <>
                <span className="grid place-items-center" style={{ width: 48, height: 48, color: ON }}><Icon name={playing ? 'Pause' : 'Play'} size={22} fill={ON} /></span>
                <span className="grid place-items-center" style={{ width: 48, height: 48, color: ON }}><Icon name="SkipForward" size={22} fill={ON} /></span>
              </>
            )}
          </div>
        )}
        <M3NavBar tabs={tabs} icons={tabIcons} sel={sel} accent={accent} />
      </div>
    </div>
  );
}

/* ================================================================== */
/* 3. Stories                                                          */
/* ================================================================== */

const RING = (c1: string, c2: string, c3: string) => `conic-gradient(from 210deg, ${c1}, ${c2}, ${c3}, ${c1})`;

function StoryRing({ name, i, seen, size = 64, gap = 3, ring, ringW = 2.5, bg = '#fff', live, add, label, dark, fs = 12, close }: { name: string; i: number; seen?: boolean; size?: number; gap?: number; ring: string; ringW?: number; bg?: string; live?: boolean; add?: string; label?: boolean; dark?: boolean; fs?: number; close?: boolean }) {
  const inner = size - ringW * 2 - gap * 2;
  return (
    <div className="flex shrink-0 flex-col items-center" style={{ gap: 5, width: size + 8 }}>
      <span className="relative grid place-items-center" style={{ width: size, height: size, borderRadius: size / 2, background: add ? 'transparent' : seen ? (dark ? 'rgba(255,255,255,0.28)' : '#d0d5dd') : close ? '#22c55e' : ring, padding: seen ? ringW - 1 : ringW }}>
        <span className="grid place-items-center" style={{ width: '100%', height: '100%', borderRadius: '50%', background: bg }}>
          <Avatar name={name} size={inner} i={i} />
        </span>
        {live && <span className="absolute" style={{ bottom: -6, left: '50%', transform: 'translateX(-50%)', background: '#e11d48', color: '#fff', fontSize: 10, fontWeight: 800, letterSpacing: 0.4, padding: '1px 5px', borderRadius: 4, boxShadow: `0 0 0 2px ${bg}` }}>LIVE</span>}
        {add && <span className="absolute grid place-items-center" style={{ right: 0, bottom: 0, width: 22, height: 22, borderRadius: 11, background: add, color: '#fff', boxShadow: `0 0 0 2.5px ${bg}` }}><Icon name="Plus" size={14} strokeWidth={3} /></span>}
      </span>
      {label !== false && <span className="truncate" style={{ maxWidth: size + 8, fontSize: fs, color: dark ? (seen ? 'rgba(255,255,255,0.55)' : '#fff') : seen ? '#8e8e93' : '#1c1c1e', whiteSpace: 'nowrap', textAlign: 'center' }}>{name.startsWith('Your') ? name : name.split(' ')[0]}</span>}
    </div>
  );
}

/** M3 Expressive "cookie" shape path (scalloped circle). */
const cookie = (cx: number, r: number, lobes = 9, amp = 0.06) => {
  let d = '';
  for (let k = 0; k <= 180; k++) {
    const t = (k / 180) * Math.PI * 2;
    const rr = r * (1 + amp * Math.cos(lobes * t));
    d += `${k ? 'L' : 'M'}${(cx + rr * Math.cos(t)).toFixed(2)} ${(cx + rr * Math.sin(t)).toFixed(2)}`;
  }
  return d + 'Z';
};

function SegBar({ n, cur, p, color = '#fff', track = 'rgba(255,255,255,0.35)', gap = 4, h = 2.5 }: { n: number; cur: number; p: number; color?: string; track?: string; gap?: number; h?: number }) {
  return (
    <div data-m="segments" className="grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gap }}>
      {Array.from({ length: n }).map((_, i) => (
        <span key={i} className="relative overflow-hidden" style={{ height: h, borderRadius: h, background: track }}>
          <span className="absolute" style={{ left: 0, top: 0, bottom: 0, width: i < cur ? '100%' : i === cur ? `${p * 100}%` : 0, background: color }} />
        </span>
      ))}
    </div>
  );
}

/**
 * kinds — web: `web-rings` (feed header rings), `web-viewer` (desktop glassy dark viewer with side previews), `web-highlights` (profile highlights)
 * ios: `ios-rings` (app-header rings with Your Story +), `ios-frame` (full-screen frame + reply bar), `ios-glass` (Liquid Glass reply + poll sticker)
 * m3: `m3-rings` (rings row under top app bar), `m3-frame` (frame with link sticker), `m3-expressive` (cookie-shaped rings)
 */
export function StoriesR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'web-rings');
  const accent = accentFor(spec, kind, '#e1306c');
  const w = widthFor(spec, kind, 460);
  const names = pipes(spec, 'names');
  const seen = nums(spec, 'seen');
  const live = num(spec, 'live', -1);
  const closeF = nums(spec, 'close');
  const ring = RING(str(spec, 'ring1', '#f9ce34'), str(spec, 'ring2', '#ee2a7b'), str(spec, 'ring3', '#6228d7'));
  const scene = str(spec, 'scene', 'ocean');
  const author = str(spec, 'author');
  const time = str(spec, 'time', '2h');
  const segs = num(spec, 'segments', 5);
  const cur = num(spec, 'current', 1);
  const segP = num(spec, 'segProgress', 0.45);
  const reply = str(spec, 'reply', 'Send message');
  const H = num(spec, 'height', 680);

  const Frame = ({ fw, fh, r, glass, m3 }: { fw: number; fh: number; r: number; glass?: boolean; m3?: boolean }) => (
    <Art m="frame" scene={scene} w={fw} h={fh} r={r}>
      <div className="absolute" style={{ inset: 0, background: 'linear-gradient(rgba(0,0,0,0.45), transparent 22%, transparent 70%, rgba(0,0,0,0.55))' }} />
      <div className="absolute flex flex-col" style={{ top: 10, left: 10, right: 10, gap: 10 }}>
        <SegBar n={segs} cur={cur} p={segP} />
        <div className="flex items-center" style={{ gap: 8, color: '#fff' }}>
          <Avatar name={author} size={32} i={3} />
          <span style={{ fontSize: 14, fontWeight: 600 }}>{author}</span>
          <span style={{ fontSize: 13, opacity: 0.7 }}>{time}</span>
          <span className="flex-1" />
          <Icon name={m3 ? 'EllipsisVertical' : 'Ellipsis'} size={20} />
          <Icon name="X" size={22} />
        </div>
      </div>
      {str(spec, 'overlay') && <span className="absolute" style={{ left: 20, right: 20, top: '30%', textAlign: 'center', color: '#fff', fontSize: 26, fontWeight: 800, letterSpacing: -0.4, lineHeight: 1.15, textShadow: '0 2px 14px rgba(0,0,0,0.35)' }}>{str(spec, 'overlay')}</span>}
      {glass && (
        <div data-m="poll" className="absolute flex flex-col" style={{ ...GLASS, left: '50%', top: '52%', transform: 'translateX(-50%)', width: fw - 90, borderRadius: 22, padding: 12, gap: 8 }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: '#000', textAlign: 'center' }}>{str(spec, 'poll')}</span>
          {pipes(spec, 'pollOptions').map((o, i) => {
            const pct = nums(spec, 'pollPct')[i] ?? 50;
            return (
              <span key={o} className="relative flex items-center justify-between overflow-hidden" style={{ height: 38, borderRadius: 19, padding: '0 14px', background: 'rgba(255,255,255,0.7)', fontSize: 15, fontWeight: 600, color: '#000' }}>
                <span className="absolute" style={{ left: 0, top: 0, bottom: 0, width: `${pct}%`, background: alpha(accent, i === 0 ? 0.35 : 0.15) }} />
                <span className="relative">{o}</span><span className="relative">{pct}%</span>
              </span>
            );
          })}
        </div>
      )}
      {m3 && str(spec, 'link') && (
        <span data-m="link" className="absolute flex items-center" style={{ left: '50%', top: '60%', transform: 'translateX(-50%) rotate(-3deg)', gap: 6, background: '#fff', color: accent, padding: '8px 14px', borderRadius: 12, fontSize: 15, fontWeight: 700, whiteSpace: 'nowrap', boxShadow: '0 6px 18px rgba(0,0,0,0.25)' }}>
          <Icon name="Link" size={16} />{str(spec, 'link')}
        </span>
      )}
    </Art>
  );

  if (kind === 'web-rings' || kind === 'web-highlights') {
    const hl = kind === 'web-highlights';
    const covers = pipes(spec, 'scenes');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#fff', borderRadius: 14, padding: '14px 12px', gap: 10, boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div className="flex items-center justify-between" style={{ padding: '0 4px' }}>
          <span style={{ fontSize: 15, fontWeight: 600, color: INK }}>{str(spec, 'title', hl ? 'Highlights' : 'Stories')}</span>
          <span style={{ fontSize: 13, fontWeight: 600, color: accent }}>{str(spec, 'action', 'Watch all')}</span>
        </div>
        <div data-m="rings" className="flex overflow-hidden" style={{ gap: 6 }}>
          {hl ? (
            <>
              <div className="flex shrink-0 flex-col items-center" style={{ gap: 6, width: 72 }}>
                <span className="grid place-items-center" style={{ width: 64, height: 64, borderRadius: 32, border: `1.5px dashed ${'#d0d5dd'}`, color: SUB }}><Icon name="Plus" size={24} /></span>
                <span style={{ fontSize: 12, color: INK }}>New</span>
              </div>
              {names.map((n, i) => (
                <div key={n} className="flex shrink-0 flex-col items-center" style={{ gap: 6, width: 72 }}>
                  <span style={{ padding: 3, borderRadius: 34, boxShadow: `inset 0 0 0 1px ${LINE}` }}><Art scene={covers[i] || 'peaks'} w={58} h={58} r={29} /></span>
                  <span className="truncate" style={{ maxWidth: 72, fontSize: 12, color: INK, whiteSpace: 'nowrap' }}>{n}</span>
                </div>
              ))}
            </>
          ) : (
            names.map((n, i) => <StoryRing key={n} name={n} i={i} seen={seen.includes(i)} ring={ring} add={i === 0 ? '#0ba5ec' : undefined} live={i === live} close={closeF.includes(i)} />)
          )}
        </div>
      </div>
    );
  }

  if (kind === 'web-viewer') {
    const fh = num(spec, 'frameHeight', 380);
    const fw = Math.round((fh * 9) / 16);
    const side = pipes(spec, 'scenes');
    const sideCard = (s: string, n: string, i: number) => (
      <Art scene={s} w={96} h={170} r={10} style={{ opacity: 0.55, filter: 'saturate(0.8)' }}>
        <div className="absolute flex flex-col items-center" style={{ inset: 0, justifyContent: 'center', gap: 6, background: 'rgba(0,0,0,0.35)' }}>
          <StoryRing name={n} i={i} size={44} ring={ring} gap={2} ringW={2} bg="transparent" dark fs={11} />
        </div>
      </Art>
    );
    return (
      <div data-m-root className="relative flex items-center justify-center" style={root(platform, w, { height: fh + 48, background: 'radial-gradient(80% 70% at 50% 50%, #26262e, #0b0b0f)', borderRadius: 16, gap: 14, boxShadow: shadow(spec) })}>
        <span className="absolute" style={{ top: 14, left: 16, color: '#fff', fontSize: 18, fontWeight: 700, fontStyle: 'italic', letterSpacing: -0.4 }}>{str(spec, 'brand', 'Snapgram')}</span>
        <span className="absolute" style={{ top: 14, right: 16, color: '#fff' }}><Icon name="X" size={22} /></span>
        {sideCard(side[0] || 'city', names[0] ?? '', 0)}
        <div className="relative">
          <Frame fw={fw} fh={fh} r={12} />
          <span className="absolute grid place-items-center" style={{ ...GLASS_DARK, left: -16, top: '50%', width: 30, height: 30, borderRadius: 15, color: '#fff' }}><Icon name="ChevronLeft" size={18} /></span>
          <span className="absolute grid place-items-center" style={{ ...GLASS_DARK, right: -16, top: '50%', width: 30, height: 30, borderRadius: 15, color: '#fff' }}><Icon name="ChevronRight" size={18} /></span>
          <div className="absolute flex items-center" style={{ left: 10, right: 10, bottom: 10, gap: 8 }}>
            <span className="flex-1 truncate" style={{ ...GLASS_DARK, height: 36, borderRadius: 18, padding: '0 14px', display: 'flex', alignItems: 'center', fontSize: 13, color: 'rgba(255,255,255,0.75)', whiteSpace: 'nowrap' }}>{reply}</span>
            <Icon name="Heart" size={22} color="#fff" /><Icon name="Send" size={20} color="#fff" />
          </div>
        </div>
        {sideCard(side[1] || 'forest', names[1] ?? '', 1)}
      </div>
    );
  }

  if (kind === 'ios-rings' || kind === 'm3-rings' || kind === 'm3-expressive') {
    const isM3 = kind !== 'ios-rings';
    const exp = kind === 'm3-expressive';
    const feedScene = pipes(spec, 'scenes')[0] || 'dunes';
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, w, { background: isM3 ? SURF : '#fff', borderRadius: isM3 ? 28 : 32, boxShadow: shadow(spec) })}>
        {isM3 ? <M3Status /> : <IosStatus />}
        <div className="flex items-center justify-between" style={{ height: isM3 ? 64 : 44, padding: isM3 ? '0 8px 0 16px' : '0 16px' }}>
          <span style={{ fontSize: isM3 ? (exp ? 28 : 22) : 26, fontWeight: isM3 ? (exp ? 700 : 400) : 700, color: isM3 ? ON : '#000', letterSpacing: exp ? -0.5 : 0, fontStyle: isM3 ? 'normal' : 'italic' }}>{str(spec, 'brand', 'Snapgram')}</span>
          <span className="flex items-center" style={{ gap: isM3 ? 4 : 20, color: isM3 ? ONV : '#000' }}>
            {isM3 ? ['Heart', 'MessageCircle'].map((ic) => <span key={ic} className="grid place-items-center" style={{ width: 48, height: 48 }}><Icon name={ic} size={24} /></span>) : (<><Icon name="Heart" size={25} /><Icon name="MessageCircle" size={25} /></>)}
          </span>
        </div>
        <div data-m="rings" className="flex overflow-hidden" style={{ gap: exp ? 8 : 4, padding: '6px 10px 12px' }}>
          {exp
            ? names.map((n, i) => {
                const sz = 72;
                const isSeen = seen.includes(i);
                const gid = `ck${i}`;
                return (
                  <div key={n} className="flex shrink-0 flex-col items-center" style={{ gap: 6, width: sz + 4 }}>
                    <span className="relative" style={{ width: sz, height: sz }}>
                      <svg width={sz} height={sz} viewBox={`0 0 ${sz} ${sz}`} aria-hidden>
                        <defs><linearGradient id={`${gid}g`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={accent} /><stop offset="1" stopColor="#7d5260" /></linearGradient></defs>
                        <path d={cookie(sz / 2, sz / 2 - 3, i % 2 ? 9 : 7, 0.07)} fill={isSeen ? OUTV : `url(#${gid}g)`} />
                        <path d={cookie(sz / 2, sz / 2 - 7, i % 2 ? 9 : 7, 0.07)} fill={SURF} />
                        <path d={cookie(sz / 2, sz / 2 - 10, i % 2 ? 9 : 7, 0.07)} fill={AV_COLORS[i % AV_COLORS.length]} />
                        <text x={sz / 2} y={sz / 2 + 7} textAnchor="middle" fontSize="20" fontWeight="600" fill="#fff" fontFamily="Roboto, sans-serif">{n.split(' ').map((x) => x[0]).slice(0, 2).join('')}</text>
                      </svg>
                      {i === 0 && <span className="absolute grid place-items-center" style={{ right: -2, bottom: -2, width: 26, height: 26, borderRadius: 9, background: accent, color: '#fff', boxShadow: `0 0 0 3px ${SURF}` }}><Icon name="Plus" size={16} strokeWidth={3} /></span>}
                    </span>
                    <span className="truncate" style={{ maxWidth: sz + 4, fontSize: 13, fontWeight: isSeen ? 400 : 600, color: isSeen ? ONV : ON, whiteSpace: 'nowrap' }}>{i === 0 ? 'You' : n.split(' ')[0]}</span>
                  </div>
                );
              })
            : names.map((n, i) => <StoryRing key={n} name={i === 0 ? n : n} i={i} seen={seen.includes(i)} ring={isM3 ? RING(accent, '#b58392', accent) : ring} add={i === 0 ? (isM3 ? accent : IB) : undefined} live={i === live} close={closeF.includes(i)} size={isM3 ? 66 : 68} />)}
        </div>
        <div style={{ height: 0.5, background: isM3 ? OUTV : ISEP }} />
        <div className="flex items-center" style={{ gap: 10, padding: '10px 14px' }}>
          <Avatar name={names[2] ?? 'A'} size={32} i={2} />
          <span style={{ fontSize: 14, fontWeight: 600, color: isM3 ? ON : '#000' }}>{(names[2] ?? '').toLowerCase().replace(' ', '.')}</span>
        </div>
        <Art scene={feedScene} w={w} h={150} />
      </div>
    );
  }

  /* full-screen frames: ios-frame, ios-glass, m3-frame */
  const isM3 = kind === 'm3-frame';
  const glass = kind === 'ios-glass';
  return (
    <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, w, { height: H, background: '#000', borderRadius: isM3 ? 28 : 44 })}>
      {isM3 ? <M3Status dark /> : <IosStatus dark />}
      <div className="flex-1" style={{ padding: '0 0' }}>
        <Frame fw={w} fh={H - (isM3 ? 32 : 44) - (isM3 ? 72 : 86)} r={isM3 ? 16 : 14} glass={glass} m3={isM3} />
      </div>
      <div data-m="reply" className="flex items-center" style={{ height: isM3 ? 72 : 60, padding: '0 12px', gap: 12, color: '#fff' }}>
        <span className="flex flex-1 items-center truncate" style={{ height: 44, borderRadius: 22, padding: '0 16px', fontSize: 15, color: 'rgba(255,255,255,0.8)', whiteSpace: 'nowrap', ...(glass ? GLASS_DARK : { border: '1px solid rgba(255,255,255,0.45)' }) }}>{reply}</span>
        {glass ? (
          <span className="flex items-center" style={{ ...GLASS_DARK, height: 44, borderRadius: 22, padding: '0 14px', gap: 16 }}><Icon name="Heart" size={22} fill={IRED} color={IRED} /><Icon name="Send" size={21} /></span>
        ) : (
          <><Icon name="Heart" size={26} /><Icon name="Send" size={24} /></>
        )}
      </div>
      {!isM3 && <div style={{ marginTop: -6 }}><HomeBar dark /></div>}
    </div>
  );
}

/* ================================================================== */
/* 4. Feed post                                                        */
/* ================================================================== */

/**
 * kinds — web: `web-card` (professional network card), `web-thread` (microblog with thread line + 2-up media), `web-ai` (AI-image disclosure + summary chip)
 * ios: `ios-photo` (photo post w/ carousel), `ios-text` (text post + link card), `ios-glass` (full-bleed photo + Liquid Glass actions)
 * m3: `m3-card` (elevated card), `m3-community` (vote pill), `m3-expressive` (big type + bento media)
 */
export function FeedPostR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'web-card');
  const accent = accentFor(spec, kind, '#0a66c2');
  const w = widthFor(spec, kind, 460);
  const author = str(spec, 'author');
  const handle = str(spec, 'handle');
  const time = str(spec, 'time');
  const text = str(spec, 'text');
  const scenes = pipes(spec, 'scenes');
  const scene = scenes[0] || str(spec, 'scene', 'lake');
  const likes = str(spec, 'likes');
  const comments = str(spec, 'comments');
  const shares = str(spec, 'shares');
  const saves = str(spec, 'saves');
  const liked = bool(spec, 'liked', false);
  const saved = bool(spec, 'saved', false);
  const verified = bool(spec, 'verified', true);
  const sub = str(spec, 'subtitle');

  if (kind === 'web-card' || kind === 'web-ai') {
    const ai = kind === 'web-ai';
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, w, { background: '#fff', borderRadius: 12, boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div data-m="author" className="flex items-start" style={{ padding: '14px 16px 8px', gap: 10 }}>
          <Avatar name={author} size={44} i={1} />
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 1 }}>
            <span className="flex items-center" style={{ gap: 4, fontSize: 15, fontWeight: 600, color: INK }}>{author}{verified && <Verified color={accent} />}<span style={{ fontWeight: 400, color: SUB, fontSize: 13 }}>· 1st</span></span>
            <span className="truncate" style={{ fontSize: 13, color: SUB, whiteSpace: 'nowrap' }}>{sub}</span>
            <span className="flex items-center" style={{ gap: 4, fontSize: 12, color: SUB }}>{time} · <Icon name="Globe" size={12} /></span>
          </div>
          <Icon name="Ellipsis" size={20} color={SUB} />
        </div>
        <p style={{ padding: '0 16px 12px', fontSize: 14.5, lineHeight: 1.5, color: INK }}>{text}{' '}<span style={{ color: SUB, fontWeight: 500 }}>…more</span></p>
        <Art m="media" scene={scene} w={w} h={Math.round(w * 0.56)}>
          {ai && (
            <span data-m="ai-label" className="absolute flex items-center" style={{ left: 10, bottom: 10, gap: 5, padding: '4px 9px', borderRadius: 999, background: 'rgba(16,24,40,0.72)', color: '#fff', fontSize: 12, fontWeight: 500, backdropFilter: 'blur(8px)' }}>
              <Icon name="Sparkles" size={12} />{str(spec, 'aiLabel', 'AI-generated image')}
            </span>
          )}
        </Art>
        {ai && (
          <div data-m="ai-summary" className="flex items-start" style={{ margin: '12px 16px 0', gap: 8, padding: '10px 12px', borderRadius: 10, background: 'linear-gradient(135deg, #f4f3ff, #fdf2fa)', boxShadow: 'inset 0 0 0 1px #e9d7fe' }}>
            <Icon name="Sparkles" size={15} color="#7a5af8" style={{ marginTop: 2, flexShrink: 0 }} />
            <span style={{ fontSize: 13, lineHeight: 1.45, color: '#42307d' }}><strong>Comment summary · </strong>{str(spec, 'summary')}</span>
          </div>
        )}
        <div className="flex items-center justify-between" style={{ padding: '10px 16px', fontSize: 13, color: SUB }}>
          <span className="flex items-center" style={{ gap: 6 }}>
            <span className="flex">
              {[['ThumbsUp', '#0a66c2'], ['Heart', '#df704d'], ['Lightbulb', '#e7a33e']].map(([ic, c], i) => (
                <span key={ic} className="grid place-items-center" style={{ width: 18, height: 18, borderRadius: 9, background: c, color: '#fff', marginLeft: i ? -4 : 0, boxShadow: '0 0 0 1.5px #fff' }}><Icon name={ic} size={10} fill="#fff" /></span>
              ))}
            </span>
            {likes}
          </span>
          <span>{comments} comments · {shares} reposts</span>
        </div>
        <div data-m="actions" className="grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', borderTop: `1px solid ${LINE}`, padding: '4px 8px' }}>
          {[['ThumbsUp', 'Like'], ['MessageSquare', 'Comment'], ['Repeat2', 'Repost'], ['Send', 'Send']].map(([ic, l], i) => (
            <span key={l} className="flex items-center justify-center" style={{ height: 40, gap: 6, fontSize: 13.5, fontWeight: 600, color: i === 0 && liked ? accent : SUB, borderRadius: 6 }}>
              <Icon name={ic} size={18} fill={i === 0 && liked ? accent : 'none'} />{l}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'web-thread' || kind === 'ios-text') {
    const ios = kind === 'ios-text';
    const ink = ios ? '#000' : '#0f1419';
    const mute = ios ? '#8e8e93' : '#536471';
    return (
      <div data-m-root className="flex" style={root(platform, w, { background: '#fff', borderRadius: ios ? 24 : 16, padding: '14px 16px 10px', gap: 12, boxShadow: ios ? shadow(spec) : `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div className="flex flex-col items-center" style={{ gap: 6 }}>
          <Avatar name={author} size={40} i={6} />
          <span className="flex-1" style={{ width: 2, borderRadius: 1, background: '#e5e7eb' }} />
          <span className="flex" style={{ marginBottom: 2 }}>{[0, 1].map((i) => <span key={i} style={{ marginLeft: i ? -6 : 0 }}><Avatar name={['R K', 'S M'][i]} size={18} i={i + 2} ring="#fff" /></span>)}</span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 6 }}>
          <div className="flex items-center" style={{ gap: 4, fontSize: 15 }}>
            <span style={{ fontWeight: 700, color: ink }}>{ios ? handle : author}</span>
            {verified && <Verified color={accent} />}
            {!ios && <span className="truncate" style={{ color: mute, whiteSpace: 'nowrap' }}>@{handle}</span>}
            <span style={{ color: mute }}>· {time}</span>
            <span className="flex-1" />
            <Icon name="Ellipsis" size={18} color={mute} />
          </div>
          <p style={{ fontSize: 15, lineHeight: 1.45, color: ink, whiteSpace: 'pre-line' }}>{text}</p>
          {ios ? (
            <div data-m="link-card" className="flex flex-col overflow-hidden" style={{ borderRadius: 14, boxShadow: `inset 0 0 0 0.5px ${ISEP}`, border: `0.5px solid ${ISEP}` }}>
              <Art scene={scene} w="100%" h={150} />
              <div className="flex flex-col" style={{ padding: '8px 12px 10px', gap: 2 }}>
                <span style={{ fontSize: 12, color: mute }}>{str(spec, 'linkHost')}</span>
                <span style={{ fontSize: 15, fontWeight: 600, color: ink, lineHeight: 1.3 }}>{str(spec, 'linkTitle')}</span>
              </div>
            </div>
          ) : (
            <div data-m="media" className="grid overflow-hidden" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 2, borderRadius: 16, border: `1px solid ${LINE}` }}>
              <Art scene={scene} w="100%" h={170} />
              <Art scene={scenes[1] || 'city'} w="100%" h={170} />
            </div>
          )}
          <div data-m="actions" className="flex items-center justify-between" style={{ color: mute, fontSize: 13, paddingTop: 2, maxWidth: ios ? 260 : undefined }}>
            {[['Heart', likes, liked ? '#f91880' : mute], ['MessageCircle', comments, mute], ['Repeat2', shares, mute], [ios ? 'Send' : 'ChartNoAxesColumn', ios ? '' : str(spec, 'views'), mute], ...(ios ? [] : [['Bookmark', '', saved ? accent : mute]])].map(([ic, n, c], i) => (
              <span key={i} className="flex items-center" style={{ gap: 5, color: c }}><Icon name={ic} size={ios ? 20 : 17} fill={(ic === 'Heart' && liked) || (ic === 'Bookmark' && saved) ? c : 'none'} />{n}</span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-photo' || kind === 'ios-glass') {
    const glass = kind === 'ios-glass';
    const count = num(spec, 'count', 4);
    const idx = num(spec, 'index', 0);
    if (glass) {
      return (
        <div data-m-root className="relative overflow-hidden" style={root(platform, w, { height: num(spec, 'height', 520), borderRadius: 32, boxShadow: shadow(spec) })}>
          <Art m="media" scene={scene} w={w} h="100%" style={{ position: 'absolute', inset: 0 }} />
          <div className="absolute" style={{ inset: 0, background: 'linear-gradient(transparent 55%, rgba(0,0,0,0.5))' }} />
          <div className="absolute flex items-center" style={{ ...GLASS, top: 14, left: 14, height: 44, borderRadius: 22, padding: '0 14px 0 5px', gap: 8 }}>
            <Avatar name={author} size={34} i={4} />
            <span className="flex flex-col"><span className="flex items-center" style={{ gap: 3, fontSize: 14, fontWeight: 600, color: '#000' }}>{handle}{verified && <Verified size={13} />}</span><span style={{ fontSize: 12, color: ISUB }}>{str(spec, 'location')}</span></span>
          </div>
          <span className="absolute grid place-items-center" style={{ ...GLASS, top: 14, right: 14, width: 44, height: 44, borderRadius: 22, color: '#000' }}><Icon name="Ellipsis" size={20} /></span>
          <div className="absolute flex flex-col" style={{ left: 16, right: 16, bottom: 16, gap: 12 }}>
            <p style={{ fontSize: 15, lineHeight: 1.4, color: '#fff', textShadow: '0 1px 6px rgba(0,0,0,0.4)' }}><strong>{handle}</strong> {text}</p>
            <div data-m="actions" className="flex items-center justify-between">
              <span className="flex items-center" style={{ ...GLASS, height: 48, borderRadius: 24, padding: '0 16px', gap: 18, fontSize: 15, fontWeight: 600, color: '#000' }}>
                <span className="flex items-center" style={{ gap: 6 }}><Icon name="Heart" size={22} fill={liked ? IRED : 'none'} color={liked ? IRED : '#000'} />{likes}</span>
                <span className="flex items-center" style={{ gap: 6 }}><Icon name="MessageCircle" size={22} />{comments}</span>
                <Icon name="Send" size={21} />
              </span>
              <span className="grid place-items-center" style={{ ...GLASS, width: 48, height: 48, borderRadius: 24, color: '#000' }}><Icon name="Bookmark" size={21} fill={saved ? '#000' : 'none'} /></span>
            </div>
          </div>
        </div>
      );
    }
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, w, { background: '#fff', borderRadius: 24, boxShadow: shadow(spec) })}>
        <div data-m="author" className="flex items-center" style={{ height: 54, padding: '0 12px', gap: 10 }}>
          <StoryRing name={author} i={4} size={36} gap={2} ringW={2} ring={RING('#f9ce34', '#ee2a7b', '#6228d7')} label={false} />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="flex items-center" style={{ gap: 3, fontSize: 14, fontWeight: 600, color: '#000' }}>{handle}{verified && <Verified size={13} />}</span>
            <span className="truncate" style={{ fontSize: 12, color: '#000', whiteSpace: 'nowrap' }}>{str(spec, 'location')}</span>
          </div>
          <Icon name="Ellipsis" size={20} />
        </div>
        <Art m="media" scene={scene} w={w} h={w}>
          <span className="absolute" style={{ top: 12, right: 12, padding: '3px 9px', borderRadius: 12, background: 'rgba(0,0,0,0.6)', color: '#fff', fontSize: 12, fontWeight: 600 }}>{idx + 1}/{count}</span>
        </Art>
        <div data-m="actions" className="relative flex items-center" style={{ height: 46, padding: '0 12px', gap: 16 }}>
          <span className="flex items-center" style={{ gap: 5, fontSize: 14, fontWeight: 600 }}><Icon name="Heart" size={25} fill={liked ? IRED : 'none'} color={liked ? IRED : '#000'} />{likes}</span>
          <span className="flex items-center" style={{ gap: 5, fontSize: 14, fontWeight: 600 }}><Icon name="MessageCircle" size={24} />{comments}</span>
          <span className="flex items-center" style={{ gap: 5, fontSize: 14, fontWeight: 600 }}><Icon name="Send" size={23} />{shares}</span>
          <span className="absolute flex" style={{ left: '50%', transform: 'translateX(-50%)', gap: 4 }}>{Array.from({ length: count }).map((_, i) => <span key={i} style={{ width: 6, height: 6, borderRadius: 3, background: i === idx ? IB : '#c7c7cc' }} />)}</span>
          <span className="flex-1" />
          <Icon name="Bookmark" size={24} fill={saved ? '#000' : 'none'} />
        </div>
        <div className="flex flex-col" style={{ padding: '0 12px 14px', gap: 4, fontSize: 14, color: '#000', lineHeight: 1.4 }}>
          <span><strong>{handle}</strong> {text}</span>
          <span style={{ color: '#8e8e93' }}>View all {comments} comments</span>
          <span style={{ fontSize: 12, color: '#8e8e93' }}>{time}</span>
        </div>
      </div>
    );
  }

  if (kind === 'm3-community') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, borderRadius: 16, padding: '12px 16px', gap: 10, boxShadow: shadow(spec) })}>
        <div className="flex items-center" style={{ gap: 8 }}>
          <span className="grid place-items-center" style={{ width: 28, height: 28, borderRadius: 14, background: accent, color: '#fff' }}><Icon name="Mountain" size={15} /></span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span style={{ fontSize: 13, fontWeight: 600, color: ON }}>{str(spec, 'community')} <span style={{ fontWeight: 400, color: ONV }}>· {time}</span></span>
            <span style={{ fontSize: 12, color: ONV }}>u/{handle}</span>
          </span>
          <span style={{ height: 32, padding: '0 14px', borderRadius: 16, background: accent, color: '#fff', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center' }}>Join</span>
          <Icon name="EllipsisVertical" size={18} color={ONV} />
        </div>
        <span style={{ fontSize: 18, fontWeight: 600, color: ON, lineHeight: 1.3 }}>{str(spec, 'headline')}</span>
        <Pill bg={SEC} color={ONSEC} style={{ alignSelf: 'flex-start' }}>{str(spec, 'flair')}</Pill>
        <Art m="media" scene={scene} w={w - 32} h={Math.round((w - 32) * 0.6)} r={16} />
        <p style={{ fontSize: 14, lineHeight: 1.45, color: ONV }}>{text}</p>
        <div data-m="actions" className="flex items-center" style={{ gap: 8 }}>
          <span className="flex items-center" style={{ height: 36, borderRadius: 18, background: liked ? alpha(accent, 0.14) : SCH, padding: '0 6px', gap: 4, color: liked ? accent : ON, fontSize: 14, fontWeight: 600 }}>
            <span className="grid place-items-center" style={{ width: 28, height: 28 }}><Icon name="ArrowBigUp" size={20} fill={liked ? accent : 'none'} /></span>{likes}<span className="grid place-items-center" style={{ width: 28, height: 28, color: ONV }}><Icon name="ArrowBigDown" size={20} /></span>
          </span>
          <span className="flex items-center" style={{ height: 36, borderRadius: 18, background: SCH, padding: '0 14px', gap: 6, color: ON, fontSize: 14, fontWeight: 600 }}><Icon name="MessageSquare" size={17} />{comments}</span>
          <span className="flex items-center" style={{ height: 36, borderRadius: 18, background: SCH, padding: '0 14px', gap: 6, color: ON, fontSize: 14, fontWeight: 600 }}><Icon name="Award" size={17} />{saves}</span>
          <span className="flex-1" />
          <span className="grid place-items-center" style={{ height: 36, width: 36, borderRadius: 18, background: SCH, color: ON }}><Icon name="Share2" size={17} /></span>
        </div>
      </div>
    );
  }

  /* m3-card, m3-expressive */
  const exp = kind === 'm3-expressive';
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { background: exp ? SC : SURF, borderRadius: exp ? 32 : 12, padding: exp ? 16 : 0, gap: 12, overflow: 'hidden', boxShadow: exp ? shadow(spec) : `0 1px 2px rgba(0,0,0,0.3), 0 1px 3px 1px rgba(0,0,0,0.15)` })}>
      <div data-m="author" className="flex items-center" style={{ gap: 12, padding: exp ? 0 : '12px 4px 0 16px' }}>
        <Avatar name={author} size={40} i={0} />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="flex items-center" style={{ gap: 4, fontSize: 16, fontWeight: 500, color: ON }}>{author}{verified && <Verified color={accent} />}</span>
          <span style={{ fontSize: 14, color: ONV }}>{sub || `@${handle}`} · {time}</span>
        </div>
        <span className="grid place-items-center" style={{ width: 48, height: 48, color: ONV }}><Icon name="EllipsisVertical" size={20} /></span>
      </div>
      {exp ? (
        <>
          <span style={{ fontSize: 26, fontWeight: 600, lineHeight: 1.15, letterSpacing: -0.4, color: ON }}>{str(spec, 'headline')}</span>
          <div data-m="media" className="grid" style={{ gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', gridTemplateRows: '100px 100px', gap: 6 }}>
            <Art scene={scene} w="100%" h="100%" r={24} style={{ gridRow: 'span 2' }} />
            <Art scene={scenes[1] || 'ramen'} w="100%" h="100%" r={999} />
            <Art scene={scenes[2] || 'forest'} w="100%" h="100%" r={16}><span className="absolute grid place-items-center" style={{ inset: 0, background: 'rgba(0,0,0,0.35)', color: '#fff', fontSize: 20, fontWeight: 600 }}>+{num(spec, 'more', 6)}</span></Art>
          </div>
          <p style={{ fontSize: 15, lineHeight: 1.45, color: ONV }}>{text}</p>
        </>
      ) : (
        <>
          <p style={{ fontSize: 15, lineHeight: 1.45, color: ON, padding: '0 16px' }}>{text}</p>
          <Art m="media" scene={scene} w={w} h={Math.round(w * 0.6)} />
        </>
      )}
      <div data-m="actions" className="flex items-center" style={{ gap: 8, padding: exp ? 0 : '0 8px 10px' }}>
        {exp ? (
          <>
            <span className="flex items-center" style={{ height: 48, padding: '0 20px', borderRadius: 24, background: liked ? accent : SEC, color: liked ? '#fff' : ONSEC, gap: 8, fontSize: 15, fontWeight: 600 }}><Icon name="Heart" size={20} fill={liked ? '#fff' : 'none'} />{likes}</span>
            <span className="flex items-center" style={{ height: 48, padding: '0 18px', borderRadius: 16, background: SEC, color: ONSEC, gap: 8, fontSize: 15, fontWeight: 600 }}><Icon name="MessageCircle" size={20} />{comments}</span>
            <span className="flex-1" />
            <span className="grid place-items-center" style={{ width: 48, height: 48, borderRadius: 16, background: SCH, color: ON }}><Icon name="Share2" size={20} /></span>
            <span className="grid place-items-center" style={{ width: 48, height: 48, borderRadius: 24, background: saved ? accent : SCH, color: saved ? '#fff' : ON }}><Icon name="Bookmark" size={20} fill={saved ? '#fff' : 'none'} /></span>
          </>
        ) : (
          [['Heart', likes, liked], ['MessageCircle', comments, false], ['Repeat2', shares, false], ['Bookmark', saves, saved]].map(([ic, n, on]) => (
            <span key={String(ic)} className="flex items-center" style={{ height: 40, padding: '0 12px', gap: 6, borderRadius: 20, color: on ? accent : ONV, fontSize: 14, fontWeight: 500 }}><Icon name={String(ic)} size={20} fill={on ? accent : 'none'} />{String(n)}</span>
          ))
        )}
      </div>
    </div>
  );
}

/* ================================================================== */
/* 5. Comment thread                                                   */
/* ================================================================== */

interface Cmt { name: string; text: string; time: string; likes: string; depth: number; flags: string[] }
/** `comments`: `|`-separated entries of `name~text~time~likes~depth~flags` (flags: author, pinned, liked, op, more=N). */
const parseComments = (spec: ComponentSpec): Cmt[] =>
  pipes(spec, 'comments').map((c) => {
    const [name = '', text = '', time = '', likes = '', depth = '0', flags = ''] = c.split('~').map((s) => s.trim());
    return { name, text, time, likes, depth: Number(depth) || 0, flags: flags ? flags.split(' ') : [] };
  });
const moreOf = (c: Cmt) => Number((c.flags.find((f) => f.startsWith('more=')) ?? 'more=0').slice(5));

/**
 * kinds — web: `web-nested` (thread lines, pinned + author badges), `web-doc` (doc comment thread w/ resolve), `web-ai` (AI summary w/ citations)
 * ios: `ios-sheet` (comments sheet, hearts right, emoji row), `ios-dark` (video app, sort chips), `ios-glass` (Liquid Glass composer over aurora)
 * m3: `m3-list` (M3 list w/ thumbs), `m3-expressive` (tonal bubbles), `m3-forum` (collapse lines + votes)
 */
export function CommentThreadR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'web-nested');
  const accent = accentFor(spec, kind, '#7f56d9');
  const w = widthFor(spec, kind, 460);
  const cs = parseComments(spec);
  const title = str(spec, 'title', 'Comments');
  const count = str(spec, 'count');
  const draft = str(spec, 'draft');
  const placeholder = str(spec, 'placeholder', 'Add a comment…');
  const authorLabel = str(spec, 'authorLabel', 'Author');

  if (kind === 'web-nested' || kind === 'web-ai') {
    const ai = kind === 'web-ai';
    const cites = pipes(spec, 'citations');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#fff', borderRadius: 14, padding: 16, gap: 14, boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div className="flex items-center justify-between">
          <span style={{ fontSize: 16, fontWeight: 600, color: INK }}>{title} <span style={{ color: SUB, fontWeight: 500 }}>{count}</span></span>
          <span className="flex items-center" style={{ gap: 4, fontSize: 13, color: SUB }}>{str(spec, 'sort', 'Top')}<Icon name="ChevronDown" size={14} /></span>
        </div>
        {ai && (
          <div data-m="ai-summary" className="flex flex-col" style={{ gap: 8, padding: 12, borderRadius: 12, background: 'linear-gradient(135deg, #f9f5ff, #eef4ff)', boxShadow: 'inset 0 0 0 1px #e9d7fe' }}>
            <span className="flex items-center" style={{ gap: 6, fontSize: 13, fontWeight: 600, color: '#53389e' }}><Icon name="Sparkles" size={14} />Thread summary<span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 500, color: '#7f56d9' }}>Generated by AI</span></span>
            <span style={{ fontSize: 13.5, lineHeight: 1.5, color: '#344054' }}>
              {str(spec, 'summary')}{' '}
              {cites.map((_, i) => <span key={i} style={{ display: 'inline-grid', placeItems: 'center', minWidth: 18, height: 18, padding: '0 4px', borderRadius: 5, background: '#fff', boxShadow: 'inset 0 0 0 1px #d6bbfb', fontSize: 11, fontWeight: 600, color: '#6941c6', marginRight: 3 }}>{i + 1}</span>)}
            </span>
            <span className="flex" style={{ gap: 6, flexWrap: 'wrap' }}>{cites.map((c, i) => <span key={c} style={{ fontSize: 12, color: '#6941c6' }}>[{i + 1}] {c}</span>)}</span>
          </div>
        )}
        <div className="flex items-center" style={{ gap: 10 }}>
          <Avatar name={str(spec, 'me', 'You')} size={32} i={7} />
          <span className="flex-1 truncate" style={{ height: 38, borderRadius: 10, padding: '0 12px', display: 'flex', alignItems: 'center', fontSize: 14, color: '#98a2b3', boxShadow: `inset 0 0 0 1px ${'#d0d5dd'}`, whiteSpace: 'nowrap' }}>{placeholder}</span>
        </div>
        <div data-m="thread" className="flex flex-col" style={{ gap: 14 }}>
          {cs.map((c, i) => {
            const more = moreOf(c);
            const hasChild = cs[i + 1]?.depth > c.depth;
            return (
              <div key={i} className="relative flex" style={{ gap: 10, paddingLeft: c.depth * 42 }}>
                {c.depth > 0 && <span className="absolute" style={{ left: 15 + (c.depth - 1) * 42, top: -14, width: 20, height: 30, borderLeft: `2px solid ${LINE}`, borderBottom: `2px solid ${LINE}`, borderBottomLeftRadius: 12 }} />}
                {hasChild && <span className="absolute" style={{ left: 15 + c.depth * 42, top: 36, bottom: -14, width: 2, background: LINE }} />}
                <Avatar name={c.name} size={c.depth ? 28 : 32} i={i + 1} />
                <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 4 }}>
                  {c.flags.includes('pinned') && <span className="flex items-center" style={{ gap: 4, fontSize: 12, color: SUB }}><Icon name="Pin" size={12} />Pinned by {str(spec, 'pinnedBy', 'author')}</span>}
                  <span className="flex items-center" style={{ gap: 6, fontSize: 14 }}>
                    <span style={{ fontWeight: 600, color: INK }}>{c.name}</span>
                    {c.flags.includes('author') && <Pill bg={alpha(accent, 0.12)} color={accent} style={{ fontSize: 11, padding: '1px 6px' }}>{authorLabel}</Pill>}
                    <span style={{ color: SUB, fontSize: 13 }}>{c.time}</span>
                  </span>
                  <span style={{ fontSize: 14, lineHeight: 1.5, color: '#344054' }}>{c.text}</span>
                  <span className="flex items-center" style={{ gap: 14, fontSize: 13, fontWeight: 500, color: SUB }}>
                    <span className="flex items-center" style={{ gap: 4, color: c.flags.includes('liked') ? accent : SUB }}><Icon name="ThumbsUp" size={14} fill={c.flags.includes('liked') ? accent : 'none'} />{c.likes}</span>
                    <span>Reply</span>
                    <span>Share</span>
                  </span>
                  {more > 0 && <span data-m="more" className="flex items-center" style={{ gap: 6, fontSize: 13, fontWeight: 600, color: accent, marginTop: 2 }}><Icon name="CornerDownRight" size={14} />View {more} more replies</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (kind === 'web-doc') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#fff', borderRadius: 12, boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div className="flex items-center" style={{ padding: '10px 12px', gap: 8, borderBottom: `1px solid ${LINE}` }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: INK }}>{title}</span>
          <span style={{ fontSize: 12, color: SUB }}>{count}</span>
          <span className="flex-1" />
          <span className="grid place-items-center" style={{ width: 28, height: 28, borderRadius: 6, color: '#079455', background: '#ecfdf3' }} aria-label="Resolve"><Icon name="Check" size={16} /></span>
          <Icon name="Ellipsis" size={18} color={SUB} />
        </div>
        <div style={{ margin: '12px 12px 0', padding: '6px 10px', borderLeft: `3px solid ${'#fdb022'}`, background: '#fffaeb', fontSize: 13, color: '#93370d', lineHeight: 1.45, borderRadius: '0 6px 6px 0' }}>“{str(spec, 'quote')}”</div>
        <div className="flex flex-col" style={{ padding: 12, gap: 14 }}>
          {cs.map((c, i) => (
            <div key={i} className="flex flex-col" style={{ gap: 4 }}>
              <span className="flex items-center" style={{ gap: 8 }}>
                <Avatar name={c.name} size={24} i={i + 2} />
                <span style={{ fontSize: 13.5, fontWeight: 600, color: INK }}>{c.name}</span>
                <span style={{ fontSize: 12, color: SUB }}>{c.time}</span>
                {c.flags.includes('author') && <Pill bg="#f2f4f7" color={SUB} style={{ fontSize: 11, padding: '1px 6px' }}>{authorLabel}</Pill>}
              </span>
              <span style={{ fontSize: 14, lineHeight: 1.5, color: '#344054', paddingLeft: 32 }}>
                {c.text.split(/(@[A-Za-z]+)/).map((part, j) => (part.startsWith('@') ? <span key={j} style={{ color: accent, background: alpha(accent, 0.1), borderRadius: 4, padding: '0 3px', fontWeight: 500 }}>{part}</span> : <span key={j}>{part}</span>))}
              </span>
              {c.likes && <span className="flex" style={{ paddingLeft: 32, gap: 4 }}><span style={{ fontSize: 12, padding: '1px 7px', borderRadius: 999, background: alpha(accent, 0.08), boxShadow: `inset 0 0 0 1px ${alpha(accent, 0.3)}`, color: INK }}>{c.likes}</span></span>}
            </div>
          ))}
        </div>
        <div className="flex items-center" style={{ margin: '0 12px 12px', gap: 8, padding: '8px 8px 8px 12px', borderRadius: 10, boxShadow: `inset 0 0 0 1.5px ${accent}, 0 0 0 4px ${alpha(accent, 0.12)}` }}>
          <span className="min-w-0 flex-1 truncate" style={{ fontSize: 14, color: draft ? INK : '#98a2b3', whiteSpace: 'nowrap' }}>{draft || placeholder}<span style={{ display: 'inline-block', width: 1.5, height: 16, background: accent, verticalAlign: 'middle', marginLeft: 1 }} /></span>
          <Icon name="AtSign" size={16} color={SUB} />
          <span className="grid place-items-center" style={{ width: 28, height: 28, borderRadius: 7, background: accent, color: '#fff' }}><Icon name="ArrowUp" size={16} /></span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-sheet' || kind === 'ios-dark' || kind === 'ios-glass') {
    const dark = kind === 'ios-dark';
    const glass = kind === 'ios-glass';
    const fg = dark ? '#fff' : '#000';
    const mute = dark ? 'rgba(235,235,245,0.6)' : ISUB;
    const bg = dark ? '#1c1c1e' : glass ? 'transparent' : '#fff';
    const emojis = list(spec, 'emojis');
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, w, { background: glass ? AURORA : bg, borderRadius: 32, boxShadow: shadow(spec) })}>
        <div className="flex flex-col items-center" style={{ padding: '8px 0 4px', ...(glass ? { ...GLASS, borderRadius: 0, border: 'none', boxShadow: 'none', background: 'rgba(255,255,255,0.4)' } : {}) }}>
          <span style={{ width: 36, height: 5, borderRadius: 3, background: dark ? 'rgba(255,255,255,0.3)' : 'rgba(60,60,67,0.3)' }} />
          <span style={{ fontSize: 17, fontWeight: 600, color: fg, padding: '10px 0 6px' }}>{title}</span>
        </div>
        {dark && (
          <div className="flex" style={{ gap: 8, padding: '4px 16px 10px' }}>
            {pipes(spec, 'sorts').map((s, i) => <span key={s} style={{ height: 32, padding: '0 14px', borderRadius: 16, fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', background: i === 0 ? '#fff' : 'rgba(255,255,255,0.12)', color: i === 0 ? '#000' : '#fff' }}>{s}</span>)}
          </div>
        )}
        {!glass && <div style={{ height: 0.5, background: dark ? 'rgba(84,84,88,0.65)' : ISEP }} />}
        <div data-m="thread" className="flex flex-col" style={{ padding: glass ? '6px 12px 12px' : '14px 16px', gap: glass ? 8 : 16 }}>
          {cs.map((c, i) => {
            const more = moreOf(c);
            const liked = c.flags.includes('liked');
            const row = (
              <div className="flex" style={{ gap: 10, paddingLeft: c.depth * 44 }}>
                <Avatar name={c.name} size={c.depth ? 26 : 34} i={i + 3} />
                <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 3 }}>
                  {c.flags.includes('pinned') && <span className="flex items-center" style={{ gap: 4, fontSize: 12, color: mute }}><Icon name="Pin" size={11} />Pinned</span>}
                  <span className="flex items-center" style={{ gap: 6, fontSize: 13 }}>
                    <span style={{ fontWeight: 600, color: fg }}>{c.name}</span>
                    {c.flags.includes('author') && <span style={{ fontSize: 11, fontWeight: 600, color: dark ? '#fff' : IB, background: dark ? 'rgba(255,255,255,0.16)' : alpha(IB, 0.12), padding: '1px 6px', borderRadius: 6 }}>{authorLabel}</span>}
                    <span style={{ color: mute }}>{c.time}</span>
                  </span>
                  <span style={{ fontSize: 15, lineHeight: 1.35, color: fg }}>{c.text}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: mute }}>Reply</span>
                  {more > 0 && <span data-m="more" className="flex items-center" style={{ gap: 8, fontSize: 13, fontWeight: 600, color: mute, marginTop: 4 }}><span style={{ width: 24, height: 0.8, background: mute }} />View {more} more replies</span>}
                </div>
                <span className="flex flex-col items-center" style={{ gap: 2, fontSize: 12, color: mute, width: 28 }}>
                  <Icon name="Heart" size={16} fill={liked ? IRED : 'none'} color={liked ? IRED : mute} />{c.likes}
                </span>
              </div>
            );
            return glass ? <div key={i} style={{ ...GLASS, borderRadius: 20, padding: 12, marginLeft: c.depth ? 24 : 0 }}>{row}</div> : <div key={i}>{row}</div>;
          })}
        </div>
        <div className="flex flex-col" style={{ gap: 10, padding: '10px 12px 10px', borderTop: glass ? undefined : `0.5px solid ${dark ? 'rgba(84,84,88,0.65)' : ISEP}`, background: glass ? 'transparent' : bg }}>
          {emojis.length > 0 && <div className="flex justify-around" style={{ fontSize: 24 }}>{emojis.map((e) => <span key={e}>{e}</span>)}</div>}
          <div className="flex items-center" style={{ gap: 10 }}>
            <Avatar name={str(spec, 'me', 'You')} size={34} i={7} />
            <span className="flex flex-1 items-center" style={{ height: 42, borderRadius: 21, padding: '0 6px 0 16px', fontSize: 15, color: draft ? fg : mute, ...(glass ? GLASS : { boxShadow: `inset 0 0 0 1px ${dark ? 'rgba(255,255,255,0.2)' : ISEP}` }) }}>
              <span className="min-w-0 flex-1 truncate" style={{ whiteSpace: 'nowrap' }}>{draft || placeholder}</span>
              {draft ? <span className="grid place-items-center" style={{ width: 32, height: 32, borderRadius: 16, background: IB, color: '#fff' }}><Icon name="ArrowUp" size={18} strokeWidth={2.6} /></span> : <Icon name="Smile" size={20} style={{ marginRight: 6 }} />}
            </span>
          </div>
        </div>
      </div>
    );
  }

  /* Android: m3-list, m3-expressive, m3-forum */
  const exp = kind === 'm3-expressive';
  const forum = kind === 'm3-forum';
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, borderRadius: 28, padding: '16px 16px 12px', gap: 14, boxShadow: shadow(spec) })}>
      <div className="flex items-center justify-between">
        <span style={{ fontSize: exp ? 24 : 18, fontWeight: exp ? 600 : 500, color: ON, letterSpacing: exp ? -0.3 : 0 }}>{title} <span style={{ color: ONV, fontWeight: 400, fontSize: exp ? 18 : 16 }}>{count}</span></span>
        <span className="flex items-center" style={{ gap: 6, height: 32, padding: '0 12px', borderRadius: 8, boxShadow: `inset 0 0 0 1px ${OUTV}`, fontSize: 14, color: ONV }}><Icon name="ArrowDownUp" size={15} />{str(spec, 'sort', 'Top')}</span>
      </div>
      <div data-m="thread" className="flex flex-col" style={{ gap: exp ? 10 : 14 }}>
        {cs.map((c, i) => {
          const more = moreOf(c);
          const liked = c.flags.includes('liked');
          return (
            <div key={i} className="relative flex" style={{ gap: 10, paddingLeft: c.depth * (forum ? 20 : 44) }}>
              {forum && Array.from({ length: c.depth }).map((_, d) => <span key={d} className="absolute" style={{ left: 8 + d * 20, top: -10, bottom: -10, width: 2, borderRadius: 1, background: d === c.depth - 1 ? alpha(accent, 0.35) : OUTV }} />)}
              <Avatar name={c.name} size={c.depth && !forum ? 28 : 36} i={i} />
              <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 4, ...(exp ? { background: c.flags.includes('author') ? PC : SC, borderRadius: c.depth ? '6px 20px 20px 20px' : '20px 20px 20px 6px', padding: '10px 14px' } : {}) }}>
                {c.flags.includes('pinned') && <span className="flex items-center" style={{ gap: 4, fontSize: 12, color: ONV }}><Icon name="Pin" size={12} />Pinned</span>}
                <span className="flex items-center" style={{ gap: 6, fontSize: 14 }}>
                  <span style={{ fontWeight: 600, color: ON }}>{c.name}</span>
                  {c.flags.includes('author') && <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 8, background: exp ? accent : SEC, color: exp ? '#fff' : ONSEC }}>{authorLabel}</span>}
                  <span style={{ color: ONV, fontSize: 13 }}>· {c.time}</span>
                </span>
                <span style={{ fontSize: 15, lineHeight: 1.45, color: ON }}>{c.text}</span>
                <span className="flex items-center" style={{ gap: forum ? 6 : 14, color: ONV, fontSize: 13, fontWeight: 500, marginTop: 2 }}>
                  {forum ? (
                    <>
                      <Icon name="ArrowBigUp" size={18} fill={liked ? accent : 'none'} color={liked ? accent : ONV} />
                      <span style={{ color: liked ? accent : ON, fontWeight: 600 }}>{c.likes}</span>
                      <Icon name="ArrowBigDown" size={18} />
                      <span style={{ marginLeft: 8 }} className="flex items-center"><Icon name="MessageSquare" size={15} />&nbsp;Reply</span>
                    </>
                  ) : (
                    <>
                      <span className="flex items-center" style={{ gap: 4, color: liked ? accent : ONV }}><Icon name="ThumbsUp" size={15} fill={liked ? accent : 'none'} />{c.likes}</span>
                      <Icon name="ThumbsDown" size={15} />
                      <span>Reply</span>
                    </>
                  )}
                </span>
                {more > 0 && (
                  <span data-m="more" className="flex items-center" style={{ alignSelf: 'flex-start', gap: 6, height: 32, padding: '0 12px', borderRadius: 16, fontSize: 13, fontWeight: 600, color: accent, background: exp ? 'rgba(255,255,255,0.6)' : alpha(accent, 0.08), marginTop: 4 }}><Icon name="ChevronDown" size={15} />{more} more replies</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex items-center" style={{ gap: 8, height: 56, borderRadius: exp ? 28 : 4, padding: '0 6px 0 16px', background: exp ? SCH : 'transparent', boxShadow: exp ? undefined : `inset 0 0 0 1px ${'#79747e'}` }}>
        <span className="min-w-0 flex-1 truncate" style={{ fontSize: 16, color: draft ? ON : ONV, whiteSpace: 'nowrap' }}>{draft || placeholder}</span>
        <span className="grid place-items-center" style={{ width: 44, height: 44, borderRadius: exp ? 16 : 22, background: draft ? accent : 'transparent', color: draft ? '#fff' : ONV }}><Icon name="SendHorizontal" size={20} /></span>
      </div>
    </div>
  );
}

/* ================================================================== */
/* 6. Reactions                                                        */
/* ================================================================== */

/**
 * kinds — web: `web-slack` (chips + add-reaction popover), `web-picker` (hover reaction bar with emoji pop + label, glass), `web-summary` (who-reacted tabs)
 * ios: `ios-tapback` (iOS 26 Liquid Glass tapback over focused bubble), `ios-bubbles` (reactions pinned to bubbles), `ios-menu` (emoji bar + context menu)
 * m3: `m3-chips` (reaction chips on message), `m3-picker` (emoji bar popup), `m3-expressive` (tonal buttons, selected morphs to squircle)
 */
export function ReactionsR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'web-slack');
  const accent = accentFor(spec, kind, '#1264a3');
  const w = widthFor(spec, kind, 440);
  const emojis = pipes(spec, 'emojis');
  const counts = pipes(spec, 'counts');
  const mine = nums(spec, 'mine');
  const labels = pipes(spec, 'labels');
  const hover = num(spec, 'hover', 1);
  const author = str(spec, 'author');
  const text = str(spec, 'text');
  const time = str(spec, 'time');

  if (kind === 'web-slack') {
    const freq = pipes(spec, 'frequent');
    return (
      <div data-m-root className="relative flex flex-col" style={root(platform, w, { background: '#fff', borderRadius: 10, padding: '14px 16px 16px', boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}`, paddingTop: 128 })}>
        <div data-m="popover" className="absolute flex flex-col" style={{ top: 10, right: 16, width: 260, background: '#fff', borderRadius: 10, boxShadow: '0 0 0 1px rgba(29,28,29,0.13), 0 12px 28px rgba(0,0,0,0.14)', padding: 10, gap: 8 }}>
          <span className="flex items-center" style={{ height: 30, gap: 6, padding: '0 8px', borderRadius: 6, boxShadow: `inset 0 0 0 1px ${accent}`, fontSize: 13, color: '#98a2b3' }}><Icon name="Search" size={14} />Search all emoji</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: SUB }}>Frequently used</span>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(8, minmax(0, 1fr))', fontSize: 20 }}>
            {freq.map((e, i) => <span key={i} className="grid place-items-center" style={{ height: 30, borderRadius: 6, background: i === 2 ? '#f2f4f7' : undefined }}>{e}</span>)}
          </div>
        </div>
        <div className="flex" style={{ gap: 10 }}>
          <span className="grid shrink-0 place-items-center" style={{ width: 36, height: 36, borderRadius: 8, background: 'linear-gradient(135deg,#f79009,#ee46bc)', color: '#fff', fontSize: 14, fontWeight: 700 }}>{author.split(' ').map((x) => x[0]).join('').slice(0, 2)}</span>
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 4 }}>
            <span style={{ fontSize: 15 }}><strong style={{ color: '#1d1c1d' }}>{author}</strong> <span style={{ fontSize: 12, color: '#616061' }}>{time}</span></span>
            <span style={{ fontSize: 15, lineHeight: 1.45, color: '#1d1c1d' }}>{text}</span>
            <div data-m="chips" className="flex flex-wrap" style={{ gap: 4, marginTop: 4 }}>
              {emojis.map((e, i) => {
                const on = mine.includes(i);
                return (
                  <span key={i} role="button" aria-pressed={on} className="flex items-center" style={{ height: 24, padding: '0 7px', gap: 4, borderRadius: 12, fontSize: 12, fontWeight: 600, background: on ? alpha(accent, 0.1) : '#f2f4f7', boxShadow: `inset 0 0 0 1px ${on ? accent : 'transparent'}`, color: on ? accent : '#1d1c1d' }}>
                    <span style={{ fontSize: 14 }}>{e}</span>{counts[i]}
                  </span>
                );
              })}
              <span aria-label="Add reaction" className="grid place-items-center" style={{ height: 24, width: 32, borderRadius: 12, background: '#f2f4f7', color: '#616061', boxShadow: `inset 0 0 0 1px ${accent}` }}><Icon name="SmilePlus" size={15} /></span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'web-picker') {
    return (
      <div data-m-root className="relative flex flex-col" style={root(platform, w, { background: AURORA, borderRadius: 16, padding: 16, paddingTop: 96, boxShadow: shadow(spec) })}>
        <div className="flex flex-col" style={{ background: 'rgba(255,255,255,0.85)', borderRadius: 14, padding: '12px 14px', gap: 10, boxShadow: '0 1px 2px rgba(16,24,40,0.06)' }}>
          <span style={{ fontSize: 14, lineHeight: 1.45, color: INK }}><strong>{author}</strong> {text}</span>
          <div className="flex items-center" style={{ gap: 4, borderTop: `1px solid ${LINE}`, paddingTop: 8 }}>
            {[['ThumbsUp', 'Like'], ['MessageSquare', 'Comment'], ['Repeat2', 'Repost']].map(([ic, l], i) => (
              <span key={l} className="flex items-center" style={{ height: 34, padding: '0 10px', gap: 6, borderRadius: 8, fontSize: 13.5, fontWeight: 600, color: SUB, background: i === 0 ? '#f2f4f7' : undefined }}><Icon name={ic} size={17} />{l}</span>
            ))}
          </div>
        </div>
        <div data-m="bar" className="absolute flex items-end" style={{ ...GLASS, left: 16, top: 34, height: 56, borderRadius: 28, padding: '0 10px 8px', gap: 6 }}>
          {emojis.map((e, i) => (
            <span key={i} className="relative flex flex-col items-center" style={{ width: i === hover ? 56 : 40, transition: 'none' }}>
              {i === hover && <span className="absolute" style={{ bottom: 66, padding: '3px 8px', borderRadius: 6, background: INK, color: '#fff', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}>{labels[i]}</span>}
              <span style={{ fontSize: i === hover ? 46 : 32, lineHeight: 1, transform: i === hover ? 'translateY(-14px)' : undefined, filter: i === hover ? 'drop-shadow(0 6px 8px rgba(0,0,0,0.2))' : undefined }}>{e}</span>
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'web-summary') {
    const people = pipes(spec, 'people');
    const pe = list(spec, 'peopleEmoji').map(Number);
    const total = counts.reduce((a, c) => a + (Number(c) || 0), 0);
    const tab = num(spec, 'tab', 0);
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#fff', borderRadius: 14, boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div className="flex items-center justify-between" style={{ padding: '14px 16px 0' }}>
          <span style={{ fontSize: 16, fontWeight: 600, color: INK }}>Reactions</span>
          <Icon name="X" size={18} color={SUB} />
        </div>
        <div data-m="tabs" role="tablist" className="flex" style={{ gap: 2, padding: '8px 12px 0', borderBottom: `1px solid ${LINE}` }}>
          {['All', ...emojis].map((e, i) => (
            <span key={i} role="tab" aria-selected={i === tab} className="flex items-center" style={{ height: 38, padding: '0 10px', gap: 5, fontSize: 14, fontWeight: 600, color: i === tab ? accent : SUB, boxShadow: i === tab ? `inset 0 -2px 0 ${accent}` : undefined }}>
              <span style={{ fontSize: i ? 16 : 14 }}>{e}</span>{i ? counts[i - 1] : total}
            </span>
          ))}
        </div>
        <div className="flex flex-col" style={{ padding: '6px 8px 10px' }}>
          {people.map((pp, i) => {
            const [name, role] = pp.split('/').map((s) => s.trim());
            return (
              <div key={i} className="flex items-center" style={{ height: 52, gap: 10, padding: '0 8px', borderRadius: 8 }}>
                <span className="relative">
                  <Avatar name={name} size={36} i={i} />
                  <span className="absolute grid place-items-center" style={{ right: -4, bottom: -4, width: 20, height: 20, borderRadius: 10, background: '#fff', fontSize: 12, boxShadow: '0 0 0 1px #eaecf0' }}>{emojis[pe[i] ?? 0]}</span>
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span style={{ fontSize: 14, fontWeight: 600, color: INK }}>{name}</span>
                  <span className="truncate" style={{ fontSize: 13, color: SUB, whiteSpace: 'nowrap' }}>{role}</span>
                </span>
                {i === 0 && <span style={{ fontSize: 13, fontWeight: 600, color: accent }}>Following</span>}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (kind === 'ios-tapback' || kind === 'ios-menu') {
    const glass = kind === 'ios-tapback';
    const menu = pipes(spec, 'menu');
    const menuIcons = list(spec, 'menuIcons');
    const sel = num(spec, 'selected', 0);
    return (
      <div data-m-root className="relative flex flex-col" style={root(platform, w, { height: num(spec, 'height', 470), borderRadius: 32, overflow: 'hidden', background: glass ? 'linear-gradient(180deg, #dbeafe, #fce7f3)' : '#e9e4dc', padding: '0 14px', boxShadow: shadow(spec) })}>
        <div className="absolute flex flex-col" style={{ inset: 0, padding: 14, gap: 8, filter: 'blur(6px)', opacity: 0.55 }}>
          {['Are we still on for Saturday?', 'Booked the 10:40 ferry ⛴️', 'Bring sunscreen this time 😅'].map((t, i) => (
            <span key={i} style={{ alignSelf: i % 2 ? 'flex-end' : 'flex-start', padding: '8px 12px', borderRadius: 18, background: i % 2 ? IB : '#fff', color: i % 2 ? '#fff' : '#000', fontSize: 16 }}>{t}</span>
          ))}
        </div>
        <div className="absolute" style={{ inset: 0, background: glass ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.25)' }} />
        <div className="relative flex flex-col" style={{ marginTop: 96, gap: 8, alignItems: glass ? 'flex-start' : 'flex-end' }}>
          <div data-m="bar" className="flex items-center" style={{ ...(glass ? GLASS : { background: '#fff', boxShadow: '0 8px 24px rgba(0,0,0,0.18)' }), height: 50, borderRadius: 25, padding: '0 6px', gap: 2 }}>
            {emojis.map((e, i) => (
              <span key={i} className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, fontSize: 24, background: i === sel ? (glass ? IB : 'rgba(0,0,0,0.08)') : undefined }}>{e}</span>
            ))}
            <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, color: ISUB, background: glass ? 'rgba(118,118,128,0.12)' : undefined }}><Icon name={glass ? 'SmilePlus' : 'Plus'} size={22} /></span>
          </div>
          <span className="relative" data-m="bubble" style={{ maxWidth: '80%', padding: '9px 14px', borderRadius: 20, background: glass ? '#e9e9eb' : '#d9fdd3', color: '#000', fontSize: 17, lineHeight: 1.3, boxShadow: '0 4px 16px rgba(0,0,0,0.12)' }}>
            {text}
            {glass && <span className="absolute grid place-items-center" style={{ top: -14, right: -10, width: 30, height: 30, borderRadius: 15, background: IB, fontSize: 15, boxShadow: '0 0 0 2px #fff' }}>{emojis[sel]}</span>}
          </span>
          <div data-m="menu" className="flex flex-col overflow-hidden" style={{ width: 230, borderRadius: 14, ...(glass ? GLASS : { background: 'rgba(250,250,250,0.96)', boxShadow: '0 8px 30px rgba(0,0,0,0.2)' }) }}>
            {menu.map((m, i) => (
              <span key={m} className="flex items-center justify-between" style={{ height: 44, padding: '0 16px', fontSize: 17, color: m === 'Delete' ? IRED : '#000', borderTop: i ? `0.5px solid ${ISEP}` : undefined }}>
                {m}<Icon name={menuIcons[i] ?? 'Circle'} size={19} />
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-bubbles') {
    const msgs = pipes(spec, 'messages');
    const on = nums(spec, 'reacted');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#fff', borderRadius: 32, padding: '16px 14px 18px', gap: 18, boxShadow: shadow(spec) })}>
        <span style={{ fontSize: 12, color: ISUB, textAlign: 'center' }}>{time}</span>
        {msgs.map((m, i) => {
          const me = i % 2 === 1;
          const r = on.indexOf(i);
          return (
            <div key={i} className="relative flex" style={{ justifyContent: me ? 'flex-end' : 'flex-start' }}>
              <span style={{ maxWidth: '75%', padding: '8px 13px', borderRadius: 18, background: me ? IB : '#e9e9eb', color: me ? '#fff' : '#000', fontSize: 17, lineHeight: 1.3 }}>{m}</span>
              {r >= 0 && (
                <span data-m="reaction" className="absolute flex items-center" style={{ bottom: -14, [me ? 'right' : 'left']: 12, gap: 2, padding: '2px 7px', borderRadius: 12, background: '#fff', boxShadow: '0 1px 4px rgba(0,0,0,0.18)', fontSize: 14 }}>
                  {emojis[r]}{counts[r] && Number(counts[r]) > 1 && <span style={{ fontSize: 12, color: ISUB, fontWeight: 600 }}>{counts[r]}</span>}
                </span>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  if (kind === 'm3-picker') {
    const sel = num(spec, 'selected', 1);
    return (
      <div data-m-root className="relative flex flex-col" style={root(platform, w, { background: SURF, borderRadius: 28, padding: 16, paddingTop: 84, gap: 8, boxShadow: shadow(spec) })}>
        <div data-m="bar" className="absolute flex items-center" style={{ top: 18, left: 16, height: 56, borderRadius: 28, padding: '0 8px', gap: 2, background: SC, boxShadow: '0 2px 6px 2px rgba(0,0,0,0.15), 0 1px 2px rgba(0,0,0,0.3)' }}>
          {emojis.map((e, i) => <span key={i} className="grid place-items-center" style={{ width: 42, height: 42, borderRadius: 21, fontSize: i === sel ? 30 : 26, background: i === sel ? SEC : undefined }}>{e}</span>)}
          <span className="grid place-items-center" style={{ width: 42, height: 42, borderRadius: 21, color: ONV }}><Icon name="SmilePlus" size={22} /></span>
        </div>
        <div className="flex" style={{ gap: 10 }}>
          <Avatar name={author} size={36} i={5} />
          <div className="flex flex-col" style={{ gap: 4, maxWidth: '78%' }}>
            <span style={{ fontSize: 13, color: ONV }}>{author} · {time}</span>
            <span style={{ padding: '10px 14px', borderRadius: '4px 20px 20px 20px', background: SCH, color: ON, fontSize: 15, lineHeight: 1.4, boxShadow: `0 0 0 2px ${accent}` }}>{text}</span>
          </div>
        </div>
      </div>
    );
  }

  /* m3-chips, m3-expressive */
  const exp = kind === 'm3-expressive';
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, borderRadius: 28, padding: 16, gap: 12, boxShadow: shadow(spec) })}>
      <div className="flex" style={{ gap: 10 }}>
        <Avatar name={author} size={40} i={2} />
        <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: ON }}>{author} <span style={{ fontWeight: 400, color: ONV }}>{time}</span></span>
          <span style={{ fontSize: exp ? 17 : 15, lineHeight: 1.4, color: ON }}>{text}</span>
        </div>
      </div>
      <div data-m="chips" className="flex flex-wrap" style={{ gap: exp ? 8 : 6, paddingLeft: exp ? 0 : 50 }}>
        {emojis.map((e, i) => {
          const on = mine.includes(i);
          return exp ? (
            <span key={i} role="button" aria-pressed={on} className="flex items-center" style={{ height: 48, padding: '0 16px', gap: 8, borderRadius: on ? 16 : 24, background: on ? accent : SEC, color: on ? '#fff' : ONSEC, fontSize: 16, fontWeight: 600 }}>
              <span style={{ fontSize: 22 }}>{e}</span>{counts[i]}
            </span>
          ) : (
            <span key={i} role="button" aria-pressed={on} className="flex items-center" style={{ height: 32, padding: '0 10px', gap: 6, borderRadius: 8, background: on ? SEC : 'transparent', boxShadow: on ? undefined : `inset 0 0 0 1px ${OUTV}`, color: on ? ONSEC : ONV, fontSize: 14, fontWeight: 500 }}>
              <span style={{ fontSize: 16 }}>{e}</span>{counts[i]}
            </span>
          );
        })}
        <span aria-label="Add reaction" className="grid place-items-center" style={{ height: exp ? 48 : 32, width: exp ? 48 : 40, borderRadius: exp ? 24 : 8, background: exp ? SCH : 'transparent', boxShadow: exp ? undefined : `inset 0 0 0 1px ${OUTV}`, color: ONV }}><Icon name="SmilePlus" size={exp ? 22 : 18} /></span>
      </div>
    </div>
  );
}

/* ================================================================== */
/* 7. Article card                                                     */
/* ================================================================== */

const SERIF = "'Iowan Old Style', 'Charter', Georgia, 'Times New Roman', serif";

/**
 * kinds — web: `web-card` (hero + category + byline), `web-editorial` (oversized serif display type), `web-bento` (bento grid of stories)
 * ios: `ios-news` (News-style feature card), `ios-list` (grouped rows w/ trailing thumbnail), `ios-glass` (full-bleed hero + Liquid Glass panel)
 * m3: `m3-card` (filled card + actions), `m3-expressive` (big type, shape-cropped art), `m3-discover` (feed card w/ source + actions)
 */
export function ArticleCardR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'web-card');
  const accent = accentFor(spec, kind, '#e8590c');
  const w = widthFor(spec, kind, 380);
  const scene = str(spec, 'scene', 'desk');
  const cat = str(spec, 'category');
  const title = str(spec, 'title');
  const excerpt = str(spec, 'excerpt');
  const author = str(spec, 'author');
  const date = str(spec, 'date');
  const read = str(spec, 'readTime');
  const pub = str(spec, 'publication');
  const saved = bool(spec, 'saved', false);
  const titles = pipes(spec, 'titles');
  const cats = pipes(spec, 'categories');
  const scenes = pipes(spec, 'scenes');
  const times = pipes(spec, 'times');

  if (kind === 'web-card') {
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, w, { background: '#fff', borderRadius: 16, boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <Art m="hero" scene={scene} w={w} h={Math.round(w * 0.58)} />
        <div className="flex flex-col" style={{ padding: '18px 20px 20px', gap: 10 }}>
          <span className="flex items-center justify-between">
            <span style={{ fontSize: 13, fontWeight: 600, color: accent }}>{cat}</span>
            <Icon name="Bookmark" size={18} color={saved ? accent : SUB} fill={saved ? accent : 'none'} aria-label="Save" />
          </span>
          <span style={{ fontSize: 20, fontWeight: 700, color: INK, lineHeight: 1.3, letterSpacing: -0.3 }}>{title}</span>
          <span style={{ fontSize: 15, lineHeight: 1.55, color: SUB, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{excerpt}</span>
          <div data-m="byline" className="flex items-center" style={{ gap: 10, marginTop: 6 }}>
            <Avatar name={author} size={36} i={3} />
            <span className="flex flex-col">
              <span style={{ fontSize: 14, fontWeight: 600, color: INK }}>{author}</span>
              <span style={{ fontSize: 13, color: SUB }}>{date} · {read}</span>
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'web-editorial') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#faf9f6', borderRadius: 4, padding: 24, gap: 14, boxShadow: `0 0 0 1px #e7e5e4, ${shadow(spec)}` })}>
        <span className="flex items-center justify-between" style={{ borderBottom: '2px solid #0c0a09', paddingBottom: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1.6, textTransform: 'uppercase', color: '#0c0a09' }}>{pub}</span>
          <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', color: accent }}>{cat}</span>
        </span>
        <span data-m="title" style={{ fontFamily: SERIF, fontSize: 40, fontWeight: 700, lineHeight: 1.02, letterSpacing: -1.2, color: '#0c0a09' }}>{title}</span>
        <span style={{ fontFamily: SERIF, fontSize: 18, lineHeight: 1.45, color: '#44403c', fontStyle: 'italic' }}>{excerpt}</span>
        <Art m="hero" scene={scene} w={w - 48} h={Math.round((w - 48) * 0.5)} style={{ filter: bool(spec, 'mono', false) ? 'grayscale(1) contrast(1.1)' : undefined }} />
        <span className="flex items-center justify-between" style={{ fontSize: 13, color: '#57534e' }}>
          <span>By <strong style={{ color: '#0c0a09' }}>{author}</strong> · {date}</span>
          <span className="flex items-center" style={{ gap: 4 }}><Icon name="Clock" size={13} />{read}</span>
        </span>
      </div>
    );
  }

  if (kind === 'web-bento') {
    const tile = (i: number, style: CSSProperties, big?: boolean) => (
      <Art key={i} scene={scenes[i] || scene} w="100%" h="100%" r={18} style={style}>
        <div className="absolute" style={{ inset: 0, background: 'linear-gradient(transparent 35%, rgba(0,0,0,0.72))' }} />
        <div className="absolute flex flex-col" style={{ left: 14, right: 14, bottom: 12, gap: 4, color: '#fff' }}>
          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.8, textTransform: 'uppercase', opacity: 0.9 }}>{cats[i]}</span>
          <span style={{ fontSize: big ? 22 : 15, fontWeight: 700, lineHeight: 1.2, letterSpacing: big ? -0.4 : 0 }}>{titles[i]}</span>
          {big && <span style={{ fontSize: 12, opacity: 0.8 }}>{author} · {times[i]}</span>}
        </div>
      </Art>
    );
    return (
      <div data-m-root className="grid" style={root(platform, w, { gridTemplateColumns: 'minmax(0, 1.3fr) minmax(0, 1fr)', gridTemplateRows: '150px 150px 110px', gap: 10, padding: 10, borderRadius: 24, background: '#f4f4f5', boxShadow: shadow(spec) })}>
        {tile(0, { gridRow: 'span 2' }, true)}
        {tile(1, {})}
        {tile(2, {})}
        <div data-m="text-tile" className="flex flex-col justify-between" style={{ gridColumn: 'span 2', borderRadius: 18, padding: 16, background: accent, color: '#fff' }}>
          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.8, textTransform: 'uppercase', opacity: 0.85 }}>{cats[3]}</span>
          <span className="flex items-end justify-between" style={{ gap: 12 }}>
            <span style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.2, letterSpacing: -0.3 }}>{titles[3]}</span>
            <span className="grid shrink-0 place-items-center" style={{ width: 36, height: 36, borderRadius: 18, background: '#fff', color: accent }}><Icon name="ArrowUpRight" size={18} /></span>
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-news') {
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, w, { background: '#fff', borderRadius: 14, boxShadow: '0 2px 12px rgba(0,0,0,0.08)' })}>
        <Art m="hero" scene={scene} w={w} h={Math.round(w * 0.66)} />
        <div className="flex flex-col" style={{ padding: '12px 16px 14px', gap: 6 }}>
          <span style={{ fontFamily: SERIF, fontSize: 17, fontWeight: 800, letterSpacing: -0.3, color: accent }}>{pub}</span>
          <span style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.18, color: '#000', letterSpacing: -0.3 }}>{title}</span>
          <span className="flex items-center justify-between" style={{ marginTop: 6 }}>
            <span style={{ fontSize: 13, color: ISUB }}>{date} · {author}</span>
            <Icon name="Ellipsis" size={20} color={ISUB} />
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-list') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: IBG, borderRadius: 24, padding: '16px 16px', gap: 8, boxShadow: shadow(spec) })}>
        <span className="flex items-center justify-between" style={{ padding: '0 4px' }}>
          <span style={{ fontSize: 22, fontWeight: 700, color: '#000' }}>{str(spec, 'section', 'Top Stories')}</span>
          <Icon name="ChevronRight" size={20} color={ISUB} />
        </span>
        <div className="flex flex-col overflow-hidden" style={{ background: '#fff', borderRadius: 12 }}>
          {titles.map((t, i) => (
            <div key={i} className="relative flex items-start" style={{ padding: '12px 14px', gap: 12 }}>
              <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 4 }}>
                <span style={{ fontFamily: SERIF, fontSize: 14, fontWeight: 800, color: AV_COLORS[(i + 4) % 8] }}>{cats[i]}</span>
                <span style={{ fontSize: 17, fontWeight: 600, color: '#000', lineHeight: 1.25, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{t}</span>
                <span style={{ fontSize: 13, color: ISUB }}>{times[i]}</span>
              </div>
              <Art scene={scenes[i] || scene} w={84} h={84} r={8} />
              {i < titles.length - 1 && <span className="absolute" style={{ left: 14, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'ios-glass') {
    const h = num(spec, 'height', 460);
    return (
      <div data-m-root className="relative overflow-hidden" style={root(platform, w, { height: h, borderRadius: 30, boxShadow: shadow(spec) })}>
        <Art m="hero" scene={scene} w={w} h={h} style={{ position: 'absolute', inset: 0 }} />
        <span className="absolute flex items-center" style={{ ...GLASS, top: 14, left: 14, height: 30, borderRadius: 15, padding: '0 12px', gap: 6, fontSize: 13, fontWeight: 600, color: '#000' }}><Icon name="Sparkle" size={13} color={accent} />{cat}</span>
        <span className="absolute grid place-items-center" style={{ ...GLASS, top: 14, right: 14, width: 36, height: 36, borderRadius: 18, color: '#000' }}><Icon name="Bookmark" size={17} fill={saved ? '#000' : 'none'} /></span>
        <div data-m="panel" className="absolute flex flex-col" style={{ ...GLASS, left: 10, right: 10, bottom: 10, borderRadius: 24, padding: 16, gap: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: accent, textTransform: 'uppercase', letterSpacing: 0.4 }}>{pub}</span>
          <span style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.2, color: '#000', letterSpacing: -0.3 }}>{title}</span>
          <span style={{ fontSize: 15, lineHeight: 1.4, color: 'rgba(0,0,0,0.65)' }}>{excerpt}</span>
          <span className="flex items-center" style={{ gap: 8, marginTop: 4 }}>
            <Avatar name={author} size={26} i={1} />
            <span style={{ fontSize: 13, color: 'rgba(0,0,0,0.7)', flex: 1 }}>{author} · {read}</span>
            <span style={{ height: 32, padding: '0 14px', borderRadius: 16, background: '#000', color: '#fff', fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center' }}>Read</span>
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'm3-card') {
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, w, { background: SCH, borderRadius: 12, boxShadow: shadow(spec) })}>
        <Art m="hero" scene={scene} w={w} h={Math.round(w * 0.5)} />
        <div className="flex flex-col" style={{ padding: 16, gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 500, letterSpacing: 0.5, color: accent, textTransform: 'uppercase' }}>{cat}</span>
          <span style={{ fontSize: 22, fontWeight: 400, color: ON, lineHeight: 1.27 }}>{title}</span>
          <span style={{ fontSize: 14, lineHeight: 1.43, color: ONV }}>{excerpt}</span>
          <div className="flex items-center" style={{ gap: 10, marginTop: 4 }}>
            <Avatar name={author} size={32} i={4} />
            <span className="flex min-w-0 flex-1 flex-col"><span style={{ fontSize: 14, fontWeight: 500, color: ON }}>{author}</span><span style={{ fontSize: 12, color: ONV }}>{date} · {read}</span></span>
          </div>
          <div className="flex items-center justify-end" style={{ gap: 8, marginTop: 4 }}>
            <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, color: ONV }}><Icon name="Bookmark" size={20} fill={saved ? ONV : 'none'} /></span>
            <span style={{ height: 40, padding: '0 24px', borderRadius: 20, background: accent, color: '#fff', fontSize: 14, fontWeight: 500, display: 'flex', alignItems: 'center' }}>Read article</span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'm3-expressive') {
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, w, { background: PC, borderRadius: 32, padding: 20, gap: 14, boxShadow: shadow(spec) })}>
        <span className="flex items-center justify-between">
          <span style={{ height: 32, padding: '0 14px', borderRadius: 16, background: '#fff', color: ONPC, fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 8, height: 8, borderRadius: 4, background: accent }} />{cat}</span>
          <span style={{ fontSize: 13, color: ONPC, opacity: 0.75 }}>{read}</span>
        </span>
        <span style={{ fontSize: 34, fontWeight: 700, lineHeight: 1.05, letterSpacing: -1, color: ONPC }}>{title}</span>
        <div className="flex items-end" style={{ gap: 14 }}>
          <Art m="hero" scene={scene} w={150} h={150} style={{ clipPath: `path('${cookie(75, 70, 8, 0.07)}')` }} />
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 10 }}>
            <span style={{ fontSize: 15, lineHeight: 1.4, color: ONPC, opacity: 0.85 }}>{excerpt}</span>
            <span className="grid place-items-center self-end" style={{ width: 56, height: 56, borderRadius: 18, background: accent, color: '#fff' }}><Icon name="ArrowRight" size={24} /></span>
          </div>
        </div>
        <span style={{ fontSize: 13, color: ONPC, opacity: 0.8 }}>{author} · {date}</span>
      </div>
    );
  }

  /* m3-discover */
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, borderRadius: 24, padding: 12, gap: 10, boxShadow: shadow(spec) })}>
      <Art m="hero" scene={scene} w={w - 24} h={Math.round((w - 24) * 0.56)} r={20} />
      <span style={{ fontSize: 18, fontWeight: 500, lineHeight: 1.3, color: ON, padding: '0 4px' }}>{title}</span>
      <div className="flex items-center" style={{ gap: 8, padding: '0 0 0 4px' }}>
        <span className="grid place-items-center" style={{ width: 20, height: 20, borderRadius: 5, background: accent, color: '#fff', fontSize: 11, fontWeight: 800 }}>{pub.slice(0, 1)}</span>
        <span className="min-w-0 flex-1 truncate" style={{ fontSize: 13, color: ONV, whiteSpace: 'nowrap' }}>{pub} · {date}</span>
        {['Heart', 'Share2', 'EllipsisVertical'].map((ic) => <span key={ic} className="grid place-items-center" style={{ width: 36, height: 36, color: ONV }}><Icon name={ic} size={18} fill={ic === 'Heart' && saved ? accent : 'none'} color={ic === 'Heart' && saved ? accent : ONV} /></span>)}
      </div>
    </div>
  );
}

/* ================================================================== */
/* 8. Podcast episode row                                              */
/* ================================================================== */

interface Ep { date: string; title: string; desc: string; dur: number; p: number; state: string }
/** `episodes`: `|`-separated `date~title~description~durationMin~progress0to1~state` (state: new, played, downloaded, downloading, queued, playing). */
const parseEps = (spec: ComponentSpec): Ep[] =>
  pipes(spec, 'episodes').map((e) => {
    const [date = '', title = '', desc = '', dur = '0', p = '0', state = ''] = e.split('~').map((s) => s.trim());
    return { date, title, desc, dur: Number(dur) || 0, p: Number(p) || 0, state };
  });
const left = (e: Ep) => (e.state === 'played' ? 'Played' : e.p > 0 ? `${Math.max(1, Math.round(e.dur * (1 - e.p)))} min left` : e.dur >= 60 ? `${Math.floor(e.dur / 60)} hr ${e.dur % 60} min` : `${e.dur} min`);

function Ring({ p, size = 40, color, track, children }: { p: number; size?: number; color: string; track: string; children?: ReactNode }) {
  const r = size / 2 - 2.5;
  const c = 2 * Math.PI * r;
  return (
    <span className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg className="absolute" width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth="2.5" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="2.5" strokeDasharray={`${p * c} ${c}`} strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      {children}
    </span>
  );
}

/**
 * kinds — web: `web-list` (episode rows w/ progress + download), `web-feature` (latest episode with waveform), `web-ai` (AI chapter summary)
 * ios: `ios-list` (Podcasts-style rows w/ play pill), `ios-upnext` (Up Next shelf tinted from art), `ios-glass` (Liquid Glass rows over art blur)
 * m3: `m3-list` (3-line list + progress ring), `m3-expressive` (tonal cards, wavy progress), `m3-downloads` (download states)
 */
export function PodcastRowR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'web-list');
  const accent = accentFor(spec, kind, '#7a5af8');
  const w = widthFor(spec, kind, 460);
  const eps = parseEps(spec);
  const show = str(spec, 'show');
  const scene = str(spec, 'scene', 'studio');
  const scenes = pipes(spec, 'scenes');
  const sceneOf = (i: number) => scenes[i] || scene;

  if (kind === 'web-list') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#fff', borderRadius: 14, padding: '6px 0', boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        {eps.map((e, i) => {
          const played = e.state === 'played';
          return (
            <div key={i} className="flex items-center" style={{ padding: '12px 16px', gap: 14, borderTop: i ? `1px solid ${LINE}` : undefined, background: e.state === 'playing' ? alpha(accent, 0.05) : undefined }}>
              <Art scene={sceneOf(i)} w={56} h={56} r={8} style={{ opacity: played ? 0.6 : 1 }} />
              <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 3 }}>
                <span className="flex items-center" style={{ gap: 6, fontSize: 12, color: SUB, fontWeight: 500 }}>
                  {e.state === 'new' && <span style={{ width: 7, height: 7, borderRadius: 4, background: accent }} />}
                  {e.date} · {e.dur} min
                </span>
                <span className="truncate" style={{ fontSize: 15, fontWeight: 600, color: played ? SUB : INK, whiteSpace: 'nowrap' }}>{e.title}</span>
                {e.p > 0 && !played ? (
                  <span className="flex items-center" style={{ gap: 8 }}>
                    <span className="relative" style={{ width: 90, height: 4, borderRadius: 2, background: '#eaecf0' }}><span className="absolute" style={{ left: 0, top: 0, bottom: 0, width: `${e.p * 100}%`, background: accent, borderRadius: 2 }} /></span>
                    <span style={{ fontSize: 12, color: SUB }}>{left(e)}</span>
                  </span>
                ) : (
                  <span className="truncate" style={{ fontSize: 13, color: SUB, whiteSpace: 'nowrap' }}>{played ? '✓ Played' : e.desc}</span>
                )}
              </div>
              <span className="grid place-items-center" style={{ width: 32, height: 32, color: e.state === 'downloaded' ? accent : SUB }} aria-label="Download">
                {e.state === 'downloading' ? <Ring p={e.p || 0.4} size={22} color={accent} track={LINE}><span style={{ width: 6, height: 6, background: accent, borderRadius: 1 }} /></Ring> : <Icon name={e.state === 'downloaded' ? 'CircleCheck' : 'ArrowDownToLine'} size={18} />}
              </span>
              <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, background: e.state === 'playing' ? accent : '#f2f4f7', color: e.state === 'playing' ? '#fff' : INK }}><Icon name={e.state === 'playing' ? 'Pause' : 'Play'} size={16} fill="currentColor" /></span>
            </div>
          );
        })}
      </div>
    );
  }

  if (kind === 'web-feature' || kind === 'web-ai') {
    const e = eps[0] ?? { date: '', title: '', desc: '', dur: 0, p: 0, state: '' };
    const ai = kind === 'web-ai';
    const chapters = pipes(spec, 'chapters');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#fff', borderRadius: 18, padding: 16, gap: 14, boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div className="flex" style={{ gap: 14 }}>
          <Art scene={scene} w={ai ? 72 : 112} h={ai ? 72 : 112} r={12} />
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 4 }}>
            <span className="flex items-center" style={{ gap: 6 }}>
              {e.state === 'new' && <Pill bg={alpha(accent, 0.12)} color={accent}>New</Pill>}
              <span style={{ fontSize: 12, color: SUB, fontWeight: 500 }}>{show} · {e.date}</span>
            </span>
            <span style={{ fontSize: ai ? 16 : 18, fontWeight: 700, color: INK, lineHeight: 1.25, letterSpacing: -0.2 }}>{e.title}</span>
            {!ai && <span style={{ fontSize: 13.5, lineHeight: 1.45, color: SUB, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{e.desc}</span>}
          </div>
        </div>
        {ai && (
          <div data-m="ai-chapters" className="flex flex-col" style={{ gap: 8, padding: 12, borderRadius: 12, background: '#fafaff', boxShadow: 'inset 0 0 0 1px #ebe9fe' }}>
            <span className="flex items-center" style={{ gap: 6, fontSize: 12.5, fontWeight: 600, color: '#5925dc' }}><Icon name="Sparkles" size={13} />Chapters & key moments<span style={{ marginLeft: 'auto', fontWeight: 500, color: '#7a5af8', fontSize: 11 }}>AI-generated</span></span>
            {chapters.map((c, i) => {
              const [t, label] = c.split('~').map((s) => s.trim());
              return (
                <span key={i} className="flex items-center" style={{ gap: 10, fontSize: 13.5, color: INK }}>
                  <span style={{ fontVariantNumeric: 'tabular-nums', fontSize: 12, fontWeight: 600, color: accent, background: alpha(accent, 0.1), padding: '2px 6px', borderRadius: 5 }}>{t}</span>
                  <span className="truncate" style={{ whiteSpace: 'nowrap' }}>{label}</span>
                </span>
              );
            })}
          </div>
        )}
        <div className="flex items-center" style={{ gap: 12 }}>
          <span className="grid place-items-center" style={{ width: 44, height: 44, borderRadius: 22, background: accent, color: '#fff', boxShadow: `0 6px 14px ${alpha(accent, 0.35)}` }}><Icon name="Play" size={18} fill="#fff" /></span>
          <svg data-m="waveform" className="min-w-0 flex-1" height="32" viewBox="0 0 300 32" preserveAspectRatio="none" aria-hidden>
            {Array.from({ length: 60 }).map((_, i) => { const hh = 4 + Math.abs(Math.sin(i * 0.9) * 18 + Math.cos(i * 0.37) * 8); return <rect key={i} x={i * 5} y={16 - hh / 2} width="3" height={hh} rx="1.5" fill={i / 60 < e.p ? accent : '#e4e7ec'} />; })}
          </svg>
          <span style={{ fontSize: 13, color: SUB, whiteSpace: 'nowrap' }}>{left(e)}</span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-list') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#fff', borderRadius: 24, padding: '4px 0', boxShadow: shadow(spec) })}>
        {eps.map((e, i) => {
          const played = e.state === 'played';
          return (
            <div key={i} className="relative flex flex-col" style={{ padding: '14px 16px', gap: 4 }}>
              <span className="flex items-center" style={{ gap: 6, fontSize: 12, fontWeight: 600, color: ISUB, textTransform: 'uppercase' }}>
                {e.state === 'new' && <span style={{ width: 8, height: 8, borderRadius: 4, background: accent }} />}{e.date}
              </span>
              <span style={{ fontSize: 17, fontWeight: 600, color: played ? ISUB : '#000', lineHeight: 1.25 }}>{e.title}</span>
              <span style={{ fontSize: 15, lineHeight: 1.33, color: ISUB, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{e.desc}</span>
              <span className="flex items-center" style={{ gap: 10, marginTop: 6 }}>
                <span data-m="play" className="flex items-center" style={{ height: 30, padding: '0 12px', gap: 6, borderRadius: 15, background: played ? 'rgba(118,118,128,0.12)' : alpha(accent, 0.12), color: played ? ISUB : accent, fontSize: 13, fontWeight: 600 }}>
                  <Icon name={played ? 'RotateCcw' : 'Play'} size={13} fill={played ? 'none' : accent} />
                  {e.p > 0 && !played && <span className="relative" style={{ width: 28, height: 3, borderRadius: 2, background: alpha(accent, 0.3) }}><span className="absolute" style={{ left: 0, top: 0, bottom: 0, width: `${e.p * 100}%`, background: accent, borderRadius: 2 }} /></span>}
                  {left(e)}
                </span>
                <span className="flex-1" />
                {e.state === 'downloaded' && <Icon name="ArrowDownToLine" size={16} color={ISUB} />}
                {played && <Icon name="Check" size={16} color={ISUB} />}
                <Icon name="Ellipsis" size={20} color={accent} />
              </span>
              {i < eps.length - 1 && <span className="absolute" style={{ left: 16, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
            </div>
          );
        })}
      </div>
    );
  }

  if (kind === 'ios-upnext') {
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, w, { background: '#fff', borderRadius: 24, padding: '16px 0 18px', gap: 12, boxShadow: shadow(spec) })}>
        <span className="flex items-center" style={{ padding: '0 16px', gap: 4, fontSize: 22, fontWeight: 700, color: '#000' }}>{str(spec, 'title', 'Up Next')}<Icon name="ChevronRight" size={20} color={ISUB} /></span>
        <div data-m="shelf" className="flex" style={{ gap: 12, padding: '0 16px' }}>
          {eps.map((e, i) => {
            const [dk, md] = tint(sceneOf(i));
            return (
              <div key={i} className="flex shrink-0 flex-col overflow-hidden" style={{ width: 236, borderRadius: 14, background: `linear-gradient(180deg, ${md}, ${dk})`, color: '#fff' }}>
                <Art scene={sceneOf(i)} w={236} h={120}>
                  <div className="absolute" style={{ inset: 0, background: `linear-gradient(transparent 50%, ${md})` }} />
                </Art>
                <div className="flex flex-col" style={{ padding: '6px 12px 12px', gap: 3 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, opacity: 0.75, textTransform: 'uppercase' }}>{e.date}</span>
                  <span className="truncate" style={{ fontSize: 16, fontWeight: 700, whiteSpace: 'nowrap' }}>{e.title}</span>
                  <span className="truncate" style={{ fontSize: 13, opacity: 0.8, whiteSpace: 'nowrap' }}>{pipes(spec, 'shows')[i] ?? show}</span>
                  <span className="flex items-center" style={{ marginTop: 8, alignSelf: 'flex-start', gap: 6, height: 30, padding: '0 12px', borderRadius: 15, background: 'rgba(255,255,255,0.22)', fontSize: 13, fontWeight: 600 }}>
                    <Icon name="Play" size={12} fill="#fff" />
                    {e.p > 0 && <span className="relative" style={{ width: 28, height: 3, borderRadius: 2, background: 'rgba(255,255,255,0.35)' }}><span className="absolute" style={{ left: 0, top: 0, bottom: 0, width: `${e.p * 100}%`, background: '#fff', borderRadius: 2 }} /></span>}
                    {left(e)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (kind === 'ios-glass') {
    const [dk, md, lt] = tint(scene);
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, w, { borderRadius: 32, padding: 14, gap: 10, background: `radial-gradient(90% 60% at 20% 0%, ${lt}, transparent 60%), radial-gradient(90% 70% at 100% 100%, ${md}, transparent 60%), ${dk}`, boxShadow: shadow(spec) })}>
        <div className="flex items-center" style={{ gap: 12, padding: '4px 4px 6px' }}>
          <Art scene={scene} w={64} h={64} r={12} style={{ boxShadow: '0 6px 18px rgba(0,0,0,0.3)' }} />
          <span className="flex min-w-0 flex-1 flex-col" style={{ color: '#fff' }}>
            <span style={{ fontSize: 20, fontWeight: 700 }}>{show}</span>
            <span style={{ fontSize: 13, opacity: 0.75 }}>{str(spec, 'host')}</span>
          </span>
        </div>
        {eps.map((e, i) => (
          <div key={i} className="flex items-center" style={{ ...GLASS_DARK, borderRadius: 22, padding: '12px 12px 12px 14px', gap: 12, color: '#fff' }}>
            <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 3 }}>
              <span style={{ fontSize: 12, fontWeight: 600, opacity: 0.65, textTransform: 'uppercase' }}>{e.date}</span>
              <span className="truncate" style={{ fontSize: 16, fontWeight: 600, whiteSpace: 'nowrap', opacity: e.state === 'played' ? 0.55 : 1 }}>{e.title}</span>
              <span style={{ fontSize: 13, opacity: 0.7 }}>{left(e)}</span>
            </div>
            <Ring p={e.state === 'played' ? 1 : e.p} size={44} color="#fff" track="rgba(255,255,255,0.22)">
              <Icon name={e.state === 'played' ? 'Check' : e.state === 'playing' ? 'Pause' : 'Play'} size={18} fill={e.state === 'played' ? 'none' : '#fff'} />
            </Ring>
          </div>
        ))}
      </div>
    );
  }

  if (kind === 'm3-expressive') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, borderRadius: 28, padding: 12, gap: 8, boxShadow: shadow(spec) })}>
        {eps.map((e, i) => {
          const playing = e.state === 'playing';
          return (
            <div key={i} className="flex flex-col" style={{ background: playing ? PC : SC, borderRadius: playing ? 28 : 20, padding: 12, gap: 10 }}>
              <div className="flex items-center" style={{ gap: 12 }}>
                <Art scene={sceneOf(i)} w={56} h={56} r={playing ? 28 : 14} />
                <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
                  <span style={{ fontSize: 12, fontWeight: 500, color: playing ? ONPC : ONV }}>{e.date} · {e.dur} min</span>
                  <span style={{ fontSize: 16, fontWeight: 600, color: playing ? ONPC : ON, lineHeight: 1.25 }}>{e.title}</span>
                </div>
                <span className="grid place-items-center" style={{ width: playing ? 64 : 48, height: 48, borderRadius: playing ? 16 : 24, background: playing ? accent : SEC, color: playing ? '#fff' : ONSEC }}><Icon name={playing ? 'Pause' : e.state === 'played' ? 'Check' : 'Play'} size={20} fill={e.state === 'played' ? 'none' : 'currentColor'} /></span>
              </div>
              {playing && (
                <div className="flex items-center" style={{ gap: 10 }}>
                  <Wavy p={e.p} color={accent} track={alpha(accent, 0.22)} w={w - 112} h={10} stroke={3.5} />
                  <span style={{ fontSize: 12, color: ONPC, whiteSpace: 'nowrap' }}>{left(e)}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  /* m3-list, m3-downloads */
  const dl = kind === 'm3-downloads';
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, borderRadius: 28, padding: '8px 0', boxShadow: shadow(spec) })}>
      {dl && (
        <div className="flex flex-col" style={{ padding: '10px 16px 12px', gap: 8 }}>
          <span className="flex items-center justify-between" style={{ fontSize: 14, color: ONV }}><span style={{ fontSize: 22, color: ON }}>Downloads</span>{str(spec, 'storage')}</span>
          <span className="relative" style={{ height: 6, borderRadius: 3, background: SEC }}><span className="absolute" style={{ left: 0, top: 0, bottom: 0, width: `${num(spec, 'storageP', 0.3) * 100}%`, background: accent, borderRadius: 3 }} /></span>
        </div>
      )}
      {eps.map((e, i) => {
        const played = e.state === 'played';
        const trailing = dl ? (
          e.state === 'downloading' ? (
            <Ring p={e.p} size={40} color={accent} track={SEC}><span style={{ fontSize: 10, fontWeight: 600, color: accent }}>{Math.round(e.p * 100)}%</span></Ring>
          ) : e.state === 'queued' ? (
            <span className="grid place-items-center" style={{ width: 40, height: 40, color: ONV }}><Icon name="Clock" size={20} /></span>
          ) : (
            <span className="grid place-items-center" style={{ width: 40, height: 40, color: played ? ONV : accent }}><Icon name={played ? 'CircleCheck' : 'CircleArrowDown'} size={22} fill={played ? 'none' : alpha(accent, 0.15)} /></span>
          )
        ) : (
          <Ring p={played ? 1 : e.p} size={40} color={played ? ONV : accent} track={OUTV}><Icon name={played ? 'Check' : 'Play'} size={16} color={played ? ONV : accent} fill={played ? 'none' : accent} /></Ring>
        );
        return (
          <div key={i} className="flex items-start" style={{ padding: '12px 16px', gap: 16 }}>
            <Art scene={sceneOf(i)} w={56} h={56} r={12} style={{ opacity: played ? 0.55 : 1 }} />
            <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
              <span style={{ fontSize: 12, color: ONV, fontWeight: 500 }}>{dl ? (pipes(spec, 'shows')[i] ?? show) : e.date}</span>
              <span style={{ fontSize: 16, color: played ? ONV : ON, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{e.title}</span>
              <span style={{ fontSize: 14, color: ONV }}>{dl ? (e.state === 'downloading' ? `Downloading · ${Math.round(e.dur * 0.9)} MB` : e.state === 'queued' ? 'Waiting for Wi-Fi' : played ? 'Played · auto-removes in 2 days' : `${e.dur} min · ${Math.round(e.dur * 0.9)} MB`) : left(e)}</span>
            </div>
            {trailing}
          </div>
        );
      })}
    </div>
  );
}

/* ================================================================== */
/* 9. Live badge                                                       */
/* ================================================================== */

/**
 * kinds — web: `web-thumb` (stream card w/ LIVE + viewers), `web-chat` (player with live chat overlay), `web-countdown` (glassy dark "Going live in 3…")
 * ios: `ios-stream` (vertical live w/ Liquid Glass chat + hearts), `ios-countdown` (camera preview countdown), `ios-rings` (live story ring + live card)
 * m3: `m3-thumb` (live list cards), `m3-stream` (player + chat surface), `m3-expressive` (cookie-shape countdown)
 */
export function LiveBadgeR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'web-thumb');
  const accent = accentFor(spec, kind, '#9147ff');
  const w = widthFor(spec, kind, 420);
  const scene = str(spec, 'scene', 'stage');
  const scenes = pipes(spec, 'scenes');
  const title = str(spec, 'title');
  const channel = str(spec, 'channel');
  const viewers = str(spec, 'viewers');
  const cat = str(spec, 'category');
  const tags = pipes(spec, 'tags');
  const chat = pipes(spec, 'chat').map((c) => c.split('~').map((s) => s.trim()));
  const count = num(spec, 'countdown', 3);
  const uptime = str(spec, 'uptime');
  const red = str(spec, 'live', '#e11d48');
  const checks = pipes(spec, 'checks');

  if (kind === 'web-thumb' || kind === 'm3-thumb') {
    const m3 = kind === 'm3-thumb';
    const titles = [title, ...pipes(spec, 'more')];
    const chans = [channel, ...pipes(spec, 'moreChannels')];
    const views = [viewers, ...pipes(spec, 'moreViewers')];
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: m3 ? SURF : '#fff', borderRadius: m3 ? 28 : 14, padding: m3 ? 12 : 14, gap: 14, boxShadow: m3 ? shadow(spec) : `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        {titles.map((t, i) => (
          <div key={i} className="flex flex-col" style={{ gap: 10 }}>
            <Art m="thumb" scene={scenes[i] || scene} w={w - (m3 ? 24 : 28)} h={Math.round(((w - (m3 ? 24 : 28)) * 9) / 16) - (i ? 40 : 0)} r={m3 ? 20 : 10} style={{ boxShadow: !m3 && i === 0 ? `0 0 0 2px ${accent}` : undefined }}>
              <span className="absolute" style={{ top: 10, left: 10 }}><LivePill bg={red} /></span>
              <span className="absolute" style={{ left: 10, bottom: 10 }}><Pill bg="rgba(0,0,0,0.65)" color="#fff"><Icon name="Users" size={12} />{views[i]} watching</Pill></span>
              {i === 0 && uptime && <span className="absolute" style={{ right: 10, bottom: 10 }}><Pill bg="rgba(0,0,0,0.65)" color="#fff">{uptime}</Pill></span>}
            </Art>
            <div className="flex" style={{ gap: 10 }}>
              <span className="relative shrink-0" style={{ padding: 2, borderRadius: 20, boxShadow: `0 0 0 2px ${red}` }}><Avatar name={chans[i] ?? ''} size={34} i={i + 2} /></span>
              <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
                <span className="truncate" style={{ fontSize: 15, fontWeight: m3 ? 500 : 600, color: m3 ? ON : INK, whiteSpace: 'nowrap' }}>{t}</span>
                <span style={{ fontSize: 13, color: m3 ? ONV : SUB }}>{chans[i]}{i === 0 && cat ? ` · ${cat}` : ''}</span>
                {i === 0 && tags.length > 0 && (
                  <span className="flex" style={{ gap: 6, marginTop: 4 }}>{tags.map((tg) => <span key={tg} style={{ fontSize: 12, fontWeight: 600, padding: '2px 8px', borderRadius: m3 ? 8 : 999, background: m3 ? SEC : '#f2f4f7', color: m3 ? ONSEC : '#344054' }}>{tg}</span>)}</span>
                )}
              </div>
              {m3 && <Icon name="EllipsisVertical" size={18} color={ONV} />}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (kind === 'web-chat') {
    const vh = Math.round((w * 9) / 16);
    return (
      <div data-m-root style={root(platform, w, { borderRadius: 14, overflow: 'hidden', boxShadow: shadow(spec) })}>
        <Art m="video" scene={scene} w={w} h={vh}>
          <div className="absolute flex items-center" style={{ top: 12, left: 12, gap: 8 }}>
            <LivePill bg={red} viewers={viewers} />
            <span style={{ fontSize: 12, color: '#fff', fontWeight: 600, textShadow: '0 1px 3px rgba(0,0,0,0.6)' }}>{uptime}</span>
          </div>
          <div data-m="chat" className="absolute flex flex-col justify-end" style={{ right: 0, top: 0, bottom: 0, width: '42%', padding: 10, gap: 6, background: 'linear-gradient(90deg, transparent, rgba(0,0,0,0.6) 18%)' }}>
            {chat.map(([n, m, flag], i) => (
              <span key={i} style={{ fontSize: 12.5, lineHeight: 1.35, color: '#fff', ...(flag === 'tip' ? { background: alpha(accent, 0.85), borderRadius: 8, padding: '5px 8px' } : {}) }}>
                <strong style={{ color: flag === 'tip' ? '#fff' : AV_COLORS[(i + 2) % 8] }}>{n}</strong>{flag === 'mod' && <Icon name="Shield" size={11} color="#22c55e" style={{ display: 'inline', marginLeft: 3 }} />} {m}
              </span>
            ))}
            <span className="flex items-center" style={{ marginTop: 4, height: 30, borderRadius: 8, padding: '0 8px', background: 'rgba(255,255,255,0.14)', color: 'rgba(255,255,255,0.7)', fontSize: 12, gap: 6 }}>Send a message<span className="flex-1" /><Icon name="Smile" size={14} /></span>
          </div>
          <div className="absolute flex items-center" style={{ left: 12, bottom: 12, gap: 8, color: '#fff' }}>
            <Avatar name={channel} size={30} i={1} ring={red} />
            <span className="flex flex-col"><span style={{ fontSize: 13, fontWeight: 700 }}>{channel}</span><span style={{ fontSize: 11.5, opacity: 0.85 }}>{cat}</span></span>
          </div>
        </Art>
      </div>
    );
  }

  if (kind === 'web-countdown' || kind === 'ios-countdown') {
    const ios = kind === 'ios-countdown';
    const H = ios ? num(spec, 'height', 640) : Math.round((w * 10) / 16);
    return (
      <div data-m-root className="relative overflow-hidden" style={root(platform, w, { height: H, borderRadius: ios ? 44 : 16, background: '#000', boxShadow: shadow(spec) })}>
        <Art m="preview" scene={scene} w={w} h={H} style={{ position: 'absolute', inset: 0, filter: 'saturate(0.9) brightness(0.75)' }} />
        {ios && <div className="absolute" style={{ left: 0, right: 0, top: 0 }}><IosStatus dark /></div>}
        <div className="absolute flex items-center" style={{ top: ios ? 52 : 14, left: 14, right: 14, gap: 8 }}>
          <span style={{ ...GLASS_DARK, height: 30, borderRadius: 15, padding: '0 12px', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: '#fff' }}><span style={{ width: 8, height: 8, borderRadius: 4, background: red }} />Preview</span>
          <span className="flex-1" />
          <span style={{ ...GLASS_DARK, height: 30, borderRadius: 15, padding: '0 12px', display: 'flex', alignItems: 'center', fontSize: 13, fontWeight: 600, color: '#fff' }}>{str(spec, 'audience', 'Public')}</span>
        </div>
        <div data-m="countdown" className="absolute flex flex-col items-center" style={{ left: 0, right: 0, top: ios ? '30%' : '22%', gap: 10, color: '#fff' }}>
          <span style={{ fontSize: 15, fontWeight: 600, letterSpacing: 0.3, opacity: 0.9 }}>Going live in</span>
          <span className="relative grid place-items-center" style={{ width: ios ? 150 : 110, height: ios ? 150 : 110 }}>
            <Ring p={(4 - count) / 3} size={ios ? 150 : 110} color={red} track="rgba(255,255,255,0.2)" />
            <span className="absolute grid place-items-center" style={{ ...GLASS_DARK, inset: 10, borderRadius: '50%', fontSize: ios ? 72 : 54, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{count}</span>
          </span>
          <span style={{ fontSize: 14, opacity: 0.85 }}>{title}</span>
        </div>
        <div className="absolute flex flex-col" style={{ left: 14, right: 14, bottom: ios ? 34 : 14, gap: 10 }}>
          {checks.length > 0 && (
            <div className="flex justify-center" style={{ gap: 6, flexWrap: 'wrap' }}>
              {checks.map((c) => <span key={c} className="flex items-center" style={{ ...GLASS_DARK, gap: 5, height: 28, padding: '0 10px', borderRadius: 14, fontSize: 12.5, color: '#fff' }}><Icon name="Check" size={13} color="#4ade80" strokeWidth={3} />{c}</span>)}
            </div>
          )}
          <span className="flex items-center justify-center" style={{ ...(ios ? GLASS_DARK : { background: 'rgba(255,255,255,0.14)' }), height: ios ? 50 : 40, borderRadius: 25, color: '#fff', fontSize: ios ? 17 : 14, fontWeight: 600 }}>Cancel</span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-stream') {
    const H = num(spec, 'height', 680);
    return (
      <div data-m-root className="relative overflow-hidden" style={root(platform, w, { height: H, borderRadius: 44, background: '#000' })}>
        <Art m="video" scene={scene} w={w} h={H} style={{ position: 'absolute', inset: 0 }} />
        <div className="absolute" style={{ inset: 0, background: 'linear-gradient(rgba(0,0,0,0.35), transparent 20%, transparent 50%, rgba(0,0,0,0.65))' }} />
        <div className="absolute" style={{ left: 0, right: 0, top: 0 }}><IosStatus dark /></div>
        <div className="absolute flex items-center" style={{ top: 50, left: 12, right: 12, gap: 8 }}>
          <span className="flex items-center" style={{ ...GLASS_DARK, height: 40, borderRadius: 20, padding: '0 12px 0 4px', gap: 8, color: '#fff' }}>
            <Avatar name={channel} size={32} i={0} />
            <span className="flex flex-col"><span style={{ fontSize: 14, fontWeight: 600 }}>{channel}</span><span style={{ fontSize: 11, opacity: 0.75 }}>{cat}</span></span>
            <span style={{ marginLeft: 4, height: 26, padding: '0 10px', borderRadius: 13, background: '#fff', color: '#000', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center' }}>Follow</span>
          </span>
          <span className="flex-1" />
          <LivePill bg={red} viewers={viewers} glass />
          <span className="grid place-items-center" style={{ ...GLASS_DARK, width: 32, height: 32, borderRadius: 16, color: '#fff' }}><Icon name="X" size={16} /></span>
        </div>
        <div className="absolute flex flex-col" style={{ right: 18, bottom: 96, gap: 8, alignItems: 'center' }}>
          {['#ff2d55', '#ff9500', '#ff2d55', '#af52de'].map((c, i) => <Icon key={i} name="Heart" size={18 + i * 4} color={c} fill={c} style={{ opacity: 0.4 + i * 0.2, transform: `translateX(${(i % 2 ? -1 : 1) * 6}px)` }} />)}
        </div>
        <div data-m="chat" className="absolute flex flex-col" style={{ left: 12, right: 80, bottom: 84, gap: 6 }}>
          {chat.map(([n, m, flag], i) => (
            <span key={i} className="flex items-start" style={{ gap: 6, alignSelf: 'flex-start', ...(flag === 'tip' ? { ...GLASS_DARK, background: alpha(accent, 0.55) } : GLASS_DARK), borderRadius: 16, padding: '5px 10px 5px 5px', color: '#fff', fontSize: 13.5, lineHeight: 1.3 }}>
              <Avatar name={n} size={22} i={i + 3} />
              <span><strong style={{ opacity: 0.8 }}>{n}</strong> {m}</span>
            </span>
          ))}
        </div>
        <div className="absolute flex items-center" style={{ left: 12, right: 12, bottom: 28, gap: 8 }}>
          <span className="flex flex-1 items-center" style={{ ...GLASS_DARK, height: 44, borderRadius: 22, padding: '0 16px', fontSize: 15, color: 'rgba(255,255,255,0.75)' }}>Say something…</span>
          {['Gift', 'Share', 'Heart'].map((ic) => <span key={ic} className="grid place-items-center" style={{ ...GLASS_DARK, width: 44, height: 44, borderRadius: 22, color: ic === 'Heart' ? '#ff2d55' : '#fff' }}><Icon name={ic} size={20} fill={ic === 'Heart' ? '#ff2d55' : 'none'} /></span>)}
        </div>
      </div>
    );
  }

  if (kind === 'ios-rings') {
    const names = pipes(spec, 'names');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#fff', borderRadius: 28, padding: '14px 0 16px', gap: 12, boxShadow: shadow(spec) })}>
        <div data-m="rings" className="flex overflow-hidden" style={{ gap: 4, padding: '0 10px' }}>
          {names.map((n, i) => <StoryRing key={n} name={n} i={i} ring={i === 0 ? RING(red, '#ff2d55', red) : RING('#f9ce34', '#ee2a7b', '#6228d7')} live={i === 0} seen={i > 3} />)}
        </div>
        <div style={{ height: 0.5, background: ISEP }} />
        <span style={{ padding: '0 16px', fontSize: 20, fontWeight: 700, color: '#000' }}>Live now</span>
        <div className="flex items-center" style={{ margin: '0 16px', gap: 12 }}>
          <Art scene={scene} w={120} h={160} r={14}>
            <span className="absolute" style={{ top: 8, left: 8 }}><LivePill size="sm" bg={red} /></span>
            <span className="absolute" style={{ bottom: 8, left: 8 }}><Pill bg="rgba(0,0,0,0.55)" color="#fff"><Icon name="Eye" size={11} />{viewers}</Pill></span>
          </Art>
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 4 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: red, textTransform: 'uppercase' }}>{cat}</span>
            <span style={{ fontSize: 17, fontWeight: 600, color: '#000', lineHeight: 1.25 }}>{title}</span>
            <span style={{ fontSize: 15, color: ISUB }}>{channel} · started {uptime} ago</span>
            <span style={{ marginTop: 6, alignSelf: 'flex-start', height: 34, padding: '0 16px', borderRadius: 17, background: IB, color: '#fff', fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center' }}>Join</span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'm3-stream') {
    const vh = Math.round((w * 9) / 16);
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, w, { background: SURF, borderRadius: 28, boxShadow: shadow(spec) })}>
        <Art m="video" scene={scene} w={w} h={vh}>
          <span className="absolute" style={{ top: 12, left: 12 }}><LivePill bg={red} viewers={viewers} /></span>
          <span className="absolute grid place-items-center" style={{ top: 8, right: 8, width: 40, height: 40, color: '#fff' }}><Icon name="Cast" size={20} /></span>
        </Art>
        <div className="flex items-center" style={{ padding: '12px 16px', gap: 12 }}>
          <Avatar name={channel} size={40} i={4} ring={red} />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate" style={{ fontSize: 16, fontWeight: 500, color: ON, whiteSpace: 'nowrap' }}>{title}</span>
            <span style={{ fontSize: 13, color: ONV }}>{channel} · {cat}</span>
          </div>
          <span style={{ height: 40, padding: '0 16px', borderRadius: 20, background: accent, color: '#fff', fontSize: 14, fontWeight: 500, display: 'flex', alignItems: 'center' }}>Subscribe</span>
        </div>
        <div data-m="chat" className="flex flex-col" style={{ background: SC, margin: '0 8px 8px', borderRadius: 20, padding: 12, gap: 8 }}>
          <span className="flex items-center justify-between" style={{ fontSize: 14, fontWeight: 500, color: ON }}>Top chat<Icon name="ChevronDown" size={16} color={ONV} /></span>
          {chat.map(([n, m, flag], i) =>
            flag === 'tip' ? (
              <div key={i} className="flex flex-col overflow-hidden" style={{ borderRadius: 12, background: '#1de9b6' }}>
                <span className="flex items-center" style={{ gap: 8, padding: '6px 10px', background: '#00bfa5', color: '#002420', fontSize: 13, fontWeight: 600 }}><Avatar name={n} size={22} i={i} />{n}<span style={{ marginLeft: 'auto' }}>{str(spec, 'tipAmount', '$5.00')}</span></span>
                <span style={{ padding: '6px 10px', fontSize: 14, color: '#002420' }}>{m}</span>
              </div>
            ) : (
              <span key={i} className="flex items-start" style={{ gap: 8, fontSize: 14, color: ON, lineHeight: 1.35 }}>
                <Avatar name={n} size={22} i={i + 1} />
                <span><span style={{ color: flag === 'mod' ? '#2e7d32' : ONV, fontWeight: 500 }}>{n}</span> {m}</span>
              </span>
            ),
          )}
        </div>
      </div>
    );
  }

  /* m3-expressive: cookie countdown */
  return (
    <div data-m-root className="relative flex flex-col items-center overflow-hidden" style={root(platform, w, { background: SURF, borderRadius: 32, padding: '20px 20px 20px', gap: 16, boxShadow: shadow(spec) })}>
      <span className="flex items-center self-stretch justify-between">
        <span style={{ fontSize: 14, color: ONV }}>{channel}</span>
        <span className="flex items-center" style={{ gap: 6, height: 32, padding: '0 14px', borderRadius: 16, background: alpha(red, 0.12), color: red, fontSize: 13, fontWeight: 700, letterSpacing: 0.4 }}><span style={{ width: 8, height: 8, borderRadius: 4, background: red }} />GOING LIVE</span>
      </span>
      <span className="relative grid place-items-center" style={{ width: 200, height: 200 }}>
        <Art scene={scene} w={200} h={200} style={{ clipPath: `path('${cookie(100, 92, 12, 0.05)}')`, filter: 'brightness(0.7)' }} />
        <span className="absolute" style={{ fontSize: 96, fontWeight: 700, color: '#fff', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{count}</span>
      </span>
      <span style={{ fontSize: 26, fontWeight: 700, color: ON, letterSpacing: -0.4, textAlign: 'center', lineHeight: 1.15 }}>{title}</span>
      <span className="flex" style={{ gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>{checks.map((c) => <span key={c} className="flex items-center" style={{ gap: 4, height: 32, padding: '0 12px', borderRadius: 8, background: SEC, color: ONSEC, fontSize: 13, fontWeight: 500 }}><Icon name="Check" size={14} />{c}</span>)}</span>
      <span className="flex self-stretch" style={{ gap: 8 }}>
        <span className="flex flex-1 items-center justify-center" style={{ height: 56, borderRadius: 28, background: SCH, color: ON, fontSize: 16, fontWeight: 500 }}>Cancel</span>
        <span className="flex flex-1 items-center justify-center" style={{ height: 56, borderRadius: 16, background: red, color: '#fff', fontSize: 16, fontWeight: 600, gap: 8 }}><Icon name="Radio" size={18} />Go now</span>
      </span>
    </div>
  );
}

/* ================================================================== */
/* 10. Now playing                                                     */
/* ================================================================== */

/**
 * kinds — web: `web-desktop` (art + lyrics, dynamic background), `web-queue` (player + queue column), `web-glass` (aurora + glass control deck)
 * ios: `ios-music` (full-screen, colour sampled from art), `ios-lyrics` (time-synced lyrics), `ios-glass` (iOS 26 Liquid Glass transport)
 * m3: `m3-player` (Material You dynamic colour), `m3-expressive` (wavy scrubber + morphing play), `m3-queue` (queue bottom sheet)
 */
export function NowPlayingR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'web-desktop');
  const w = widthFor(spec, kind, 460);
  const scene = str(spec, 'scene', 'neon');
  const [dk, md, lt, ac] = tint(scene);
  const accent = str(spec, 'accent', kind.startsWith('m3') ? md : ac);
  const title = str(spec, 'title');
  const artist = str(spec, 'artist');
  const album = str(spec, 'album');
  const cur = num(spec, 'current', 74);
  const dur = num(spec, 'duration', 213);
  const p = Math.min(1, cur / dur);
  const liked = bool(spec, 'liked', true);
  const lyrics = pipes(spec, 'lyrics');
  const active = num(spec, 'activeLine', 1);
  const queue = pipes(spec, 'queue').map((q) => q.split('~').map((s) => s.trim()));
  const H = num(spec, 'height', 700);
  const dynBg = `radial-gradient(120% 70% at 20% 0%, ${md}, transparent 70%), radial-gradient(100% 80% at 100% 100%, ${alpha(lt, 0.5)}, transparent 60%), linear-gradient(180deg, ${dk}, #0a0a0a)`;
  const Times = ({ c = 'rgba(255,255,255,0.6)', mid }: { c?: string; mid?: ReactNode }) => (
    <div className="flex items-center justify-between" style={{ fontSize: 12, fontWeight: 600, color: c, fontVariantNumeric: 'tabular-nums' }}><span>{fmt(cur)}</span>{mid}<span>-{fmt(dur - cur)}</span></div>
  );
  const Transport = ({ size = 34, color = '#fff', play = 64, playBg, playFg = '#000', gap = 36 }: { size?: number; color?: string; play?: number; playBg?: string; playFg?: string; gap?: number }) => (
    <div data-m="transport" className="flex items-center justify-center" style={{ gap, color }}>
      <Icon name="SkipBack" size={size} fill={color} />
      {playBg ? (
        <span className="grid place-items-center" style={{ width: play, height: play, borderRadius: play / 2, background: playBg, color: playFg }}><Icon name="Pause" size={play * 0.42} fill={playFg} /></span>
      ) : (
        <Icon name="Pause" size={size * 1.35} fill={color} />
      )}
      <Icon name="SkipForward" size={size} fill={color} />
    </div>
  );

  if (kind === 'web-desktop' || kind === 'web-queue') {
    const q = kind === 'web-queue';
    return (
      <div data-m-root className="grid" style={root(platform, w, { gridTemplateColumns: q ? 'minmax(0, 1fr) 180px' : 'minmax(0, 1fr)', borderRadius: 18, overflow: 'hidden', background: dynBg, color: '#fff', boxShadow: shadow(spec) })}>
        <div className="flex flex-col" style={{ padding: 20, gap: 16 }}>
          <div className="flex items-end" style={{ gap: 16, flexDirection: q ? 'column' : 'row', alignItems: q ? 'stretch' : 'flex-end' }}>
            <Art m="art" scene={scene} w={q ? '100%' : 150} h={q ? 200 : 150} r={10} style={{ boxShadow: '0 16px 40px rgba(0,0,0,0.45)' }} />
            <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 4 }}>
              <span style={{ fontSize: 12, fontWeight: 600, opacity: 0.7, textTransform: 'uppercase', letterSpacing: 0.6 }}>{album}</span>
              <span style={{ fontSize: q ? 22 : 28, fontWeight: 800, letterSpacing: -0.6, lineHeight: 1.1 }}>{title}</span>
              <span className="flex items-center" style={{ gap: 8, fontSize: 15, opacity: 0.85 }}>{artist}<Icon name="Heart" size={16} fill={liked ? ac : 'none'} color={liked ? ac : '#fff'} /></span>
            </div>
          </div>
          <div className="flex flex-col" style={{ gap: 6 }}>
            <Scrubber p={p} color="#fff" track="rgba(255,255,255,0.22)" h={4} thumb={12} />
            <Times />
          </div>
          <div className="flex items-center justify-between">
            <Icon name="Shuffle" size={18} color={ac} />
            <Transport size={22} play={48} playBg="#fff" gap={24} />
            <Icon name="Repeat" size={18} style={{ opacity: 0.7 }} />
          </div>
          {!q && (
            <div data-m="lyrics" className="flex flex-col" style={{ gap: 6, padding: 14, borderRadius: 12, background: 'rgba(255,255,255,0.08)' }}>
              <span className="flex items-center justify-between" style={{ fontSize: 12, fontWeight: 700, opacity: 0.7, textTransform: 'uppercase', letterSpacing: 0.6 }}>Lyrics<Icon name="Maximize2" size={13} /></span>
              {lyrics.slice(0, 3).map((l, i) => <span key={i} style={{ fontSize: i === active ? 20 : 16, fontWeight: 700, lineHeight: 1.25, opacity: i === active ? 1 : i < active ? 0.45 : 0.6 }}>{l}</span>)}
            </div>
          )}
        </div>
        {q && (
          <div data-m="queue" className="flex flex-col" style={{ background: 'rgba(0,0,0,0.28)', padding: '18px 12px', gap: 10 }}>
            <span style={{ fontSize: 13, fontWeight: 700 }}>Up next</span>
            {queue.map(([t, a, s], i) => (
              <div key={i} className="flex items-center" style={{ gap: 8 }}>
                <Art scene={s || 'peaks'} w={36} h={36} r={4} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate" style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap' }}>{t}</span>
                  <span className="truncate" style={{ fontSize: 12, opacity: 0.65, whiteSpace: 'nowrap' }}>{a}</span>
                </span>
              </div>
            ))}
            <span className="flex-1" />
            <span className="flex items-center" style={{ gap: 6, fontSize: 12, color: ac, fontWeight: 600 }}><Icon name="MonitorSpeaker" size={14} />{str(spec, 'device', 'This computer')}</span>
          </div>
        )}
      </div>
    );
  }

  if (kind === 'web-glass') {
    return (
      <div data-m-root className="relative flex flex-col items-center overflow-hidden" style={root(platform, w, { borderRadius: 24, padding: 24, gap: 18, background: `radial-gradient(80% 60% at 20% 10%, ${alpha(lt, 0.9)}, transparent 60%), radial-gradient(80% 70% at 90% 90%, ${alpha(md, 0.75)}, transparent 60%), ${alpha(ac, 0.35)}`, boxShadow: shadow(spec) })}>
        <Art m="art" scene={scene} w={220} h={220} r={22} style={{ boxShadow: '0 24px 60px rgba(0,0,0,0.3)' }} />
        <div data-m="deck" className="flex flex-col self-stretch" style={{ ...GLASS, borderRadius: 28, padding: '18px 20px', gap: 12 }}>
          <div className="flex items-center" style={{ gap: 12 }}>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate" style={{ fontSize: 20, fontWeight: 700, color: INK, whiteSpace: 'nowrap', letterSpacing: -0.3 }}>{title}</span>
              <span className="truncate" style={{ fontSize: 14, color: '#475467', whiteSpace: 'nowrap' }}>{artist} — {album}</span>
            </span>
            <Icon name="Heart" size={22} color={liked ? '#e11d48' : INK} fill={liked ? '#e11d48' : 'none'} />
          </div>
          <Scrubber p={p} color={INK} track="rgba(16,24,40,0.15)" h={5} thumb={0} />
          <Times c="#475467" />
          <div className="flex items-center justify-between" style={{ color: INK }}>
            <Icon name="MicVocal" size={20} />
            <Transport size={24} color={INK} play={56} playBg={INK} playFg="#fff" gap={26} />
            <Icon name="ListMusic" size={20} />
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-music' || kind === 'ios-glass') {
    const glass = kind === 'ios-glass';
    const g = (icon: string, sz: number, fill = true, label?: string) => (
      <span aria-label={label} className="grid place-items-center" style={{ ...GLASS_DARK, width: sz, height: sz, borderRadius: sz / 2, color: '#fff' }}><Icon name={icon} size={sz * 0.42} fill={fill ? '#fff' : 'none'} /></span>
    );
    const art = w - 60;
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, w, { height: H, borderRadius: 44, background: dynBg, color: '#fff' })}>
        <IosStatus dark />
        <div className="flex justify-center" style={{ padding: '4px 0 18px' }}><span style={{ width: 36, height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.4)' }} /></div>
        <div className="flex justify-center"><Art m="art" scene={scene} w={art} h={art} r={12} style={{ boxShadow: '0 24px 48px rgba(0,0,0,0.45)' }} /></div>
        <div className="flex flex-1 flex-col justify-between" style={{ padding: '24px 30px 8px' }}>
          <div className="flex items-center" style={{ gap: 12 }}>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate" style={{ fontSize: 21, fontWeight: 700, whiteSpace: 'nowrap' }}>{title}</span>
              <span className="truncate" style={{ fontSize: 19, opacity: 0.65, whiteSpace: 'nowrap' }}>{artist}</span>
            </span>
            {glass ? g('Star', 34, liked) : <span className="grid place-items-center" style={{ width: 30, height: 30, borderRadius: 15, background: 'rgba(255,255,255,0.2)' }}><Icon name="Star" size={16} fill={liked ? '#fff' : 'none'} /></span>}
            {glass ? g('Ellipsis', 34, false) : <span className="grid place-items-center" style={{ width: 30, height: 30, borderRadius: 15, background: 'rgba(255,255,255,0.2)' }}><Icon name="Ellipsis" size={18} /></span>}
          </div>
          <div className="flex flex-col" style={{ gap: 8 }}>
            <Scrubber p={p} color="rgba(255,255,255,0.85)" track="rgba(255,255,255,0.2)" h={7} thumb={0} />
            <Times mid={<span className="flex items-center" style={{ gap: 4, padding: '1px 6px', borderRadius: 4, background: 'rgba(255,255,255,0.14)', fontSize: 11 }}><Icon name="AudioLines" size={11} />{str(spec, 'quality', 'Lossless')}</span>} />
          </div>
          {glass ? (
            <div data-m="transport" className="flex items-center justify-center" style={{ gap: 22 }}>
              {g('SkipBack', 58, true, 'Previous')}
              {g('Pause', 84, true, 'Pause')}
              {g('SkipForward', 58, true, 'Next')}
            </div>
          ) : (
            <Transport size={36} gap={52} />
          )}
          <div className="flex items-center" style={{ gap: 10, ...(glass ? { ...GLASS_DARK, borderRadius: 20, height: 40, padding: '0 14px' } : {}) }}>
            <Icon name="Volume" size={14} style={{ opacity: 0.7 }} />
            <span className="relative flex-1" style={{ height: 7, borderRadius: 4, background: 'rgba(255,255,255,0.2)' }}><span className="absolute" style={{ left: 0, top: 0, bottom: 0, width: `${num(spec, 'volume', 0.6) * 100}%`, background: 'rgba(255,255,255,0.85)', borderRadius: 4 }} /></span>
            <Icon name="Volume2" size={16} style={{ opacity: 0.7 }} />
          </div>
          <div className="flex items-center justify-around" style={{ opacity: 0.85 }}>
            {glass ? (<>{g('MessageSquareQuote', 40, false, 'Lyrics')}{g('Airplay', 40, false, 'AirPlay')}{g('ListMusic', 40, false, 'Queue')}</>) : (<><Icon name="MessageSquareQuote" size={22} /><span className="flex flex-col items-center" style={{ gap: 2, fontSize: 11 }}><Icon name="Airplay" size={22} />{str(spec, 'device')}</span><Icon name="ListMusic" size={22} /></>)}
          </div>
        </div>
        <HomeBar dark />
      </div>
    );
  }

  if (kind === 'ios-lyrics') {
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, w, { height: H, borderRadius: 44, background: dynBg, color: '#fff' })}>
        <IosStatus dark />
        <div className="flex items-center" style={{ padding: '8px 20px 4px', gap: 12 }}>
          <Art m="art" scene={scene} w={56} h={56} r={6} style={{ boxShadow: '0 6px 16px rgba(0,0,0,0.35)' }} />
          <span className="flex min-w-0 flex-1 flex-col"><span className="truncate" style={{ fontSize: 17, fontWeight: 600, whiteSpace: 'nowrap' }}>{title}</span><span className="truncate" style={{ fontSize: 15, opacity: 0.65, whiteSpace: 'nowrap' }}>{artist}</span></span>
          <span className="grid place-items-center" style={{ width: 30, height: 30, borderRadius: 15, background: 'rgba(255,255,255,0.2)' }}><Icon name="Ellipsis" size={18} /></span>
        </div>
        <div data-m="lyrics" className="flex flex-1 flex-col" style={{ padding: '24px 28px', gap: 22, overflow: 'hidden', maskImage: 'linear-gradient(transparent, #000 12%, #000 80%, transparent)', WebkitMaskImage: 'linear-gradient(transparent, #000 12%, #000 80%, transparent)' }}>
          {lyrics.map((l, i) => (
            <span key={i} style={{ fontSize: 30, fontWeight: 800, lineHeight: 1.15, letterSpacing: -0.4, opacity: i === active ? 1 : i < active ? 0.3 : 0.4, filter: Math.abs(i - active) > 1 ? 'blur(1px)' : undefined }}>
              {i === active ? (
                <>
                  {l.split(' ').map((word, j, arr) => <span key={j} style={{ opacity: j < Math.ceil(arr.length * 0.6) ? 1 : 0.45 }}>{word} </span>)}
                </>
              ) : l}
            </span>
          ))}
        </div>
        <div className="flex flex-col" style={{ padding: '0 30px 6px', gap: 14 }}>
          <Scrubber p={p} color="rgba(255,255,255,0.85)" track="rgba(255,255,255,0.2)" h={6} thumb={0} />
          <div className="flex items-center justify-between">
            <span className="grid place-items-center" style={{ width: 34, height: 34, borderRadius: 10, background: '#fff', color: dk }}><Icon name="MessageSquareQuote" size={18} /></span>
            <Transport size={28} gap={40} />
            <Icon name="ListMusic" size={22} />
          </div>
        </div>
        <HomeBar dark />
      </div>
    );
  }

  /* Android */
  const exp = kind === 'm3-expressive';
  const sheet = kind === 'm3-queue';
  /* Material You: tonal surface derived from the art's light tone */
  const surf = `linear-gradient(180deg, ${alpha(lt, 0.55)}, ${alpha(lt, 0.25)}), #fffbfe`;
  const onC = dk;
  const art = w - 48;
  return (
    <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, w, { height: H, borderRadius: 28, background: surf, color: onC })}>
      <M3Status />
      <div className="flex items-center" style={{ height: 56, padding: '0 4px', gap: 4 }}>
        <span className="grid place-items-center" style={{ width: 48, height: 48 }}><Icon name="ChevronDown" size={24} /></span>
        <span className="flex min-w-0 flex-1 flex-col items-center"><span style={{ fontSize: 12, opacity: 0.75 }}>Playing from album</span><span className="truncate" style={{ fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap' }}>{album}</span></span>
        <span className="grid place-items-center" style={{ width: 48, height: 48 }}><Icon name="EllipsisVertical" size={22} /></span>
      </div>
      <div className="flex justify-center" style={{ padding: '8px 0 20px' }}>
        <Art m="art" scene={scene} w={art} h={art} r={exp ? 48 : 28} style={{ boxShadow: `0 16px 40px ${alpha(dk, 0.35)}` }} />
      </div>
      <div className="flex flex-col" style={{ padding: '0 24px', gap: exp ? 14 : 18 }}>
        <div className="flex items-center" style={{ gap: 12 }}>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate" style={{ fontSize: exp ? 28 : 22, fontWeight: exp ? 700 : 500, letterSpacing: exp ? -0.5 : 0, whiteSpace: 'nowrap' }}>{title}</span>
            <span className="truncate" style={{ fontSize: 16, opacity: 0.75, whiteSpace: 'nowrap' }}>{artist}</span>
          </span>
          <span className="grid place-items-center" style={{ width: 48, height: 48, borderRadius: exp ? 16 : 24, background: alpha(md, 0.18), color: md }}><Icon name="Heart" size={22} fill={liked ? md : 'none'} /></span>
        </div>
        <div className="flex flex-col" style={{ gap: 6 }}>
          {exp ? <Wavy p={p} color={md} track={alpha(md, 0.25)} w={w - 48} /> : <Scrubber p={p} color={md} track={alpha(md, 0.25)} h={4} thumb={16} />}
          <Times c={alpha(dk, 0.75)} />
        </div>
        <div data-m="transport" className="flex items-center justify-between" style={{ color: onC }}>
          <span className="grid place-items-center" style={{ width: 48, height: 48 }}><Icon name="Shuffle" size={22} /></span>
          <span className="grid place-items-center" style={{ width: exp ? 64 : 56, height: 56, borderRadius: 28, background: exp ? alpha(md, 0.18) : 'transparent' }}><Icon name="SkipBack" size={26} fill={onC} /></span>
          <span className="grid place-items-center" style={{ width: exp ? 104 : 80, height: exp ? 80 : 80, borderRadius: exp ? 28 : 24, background: md, color: '#fff' }}><Icon name="Pause" size={34} fill="#fff" /></span>
          <span className="grid place-items-center" style={{ width: exp ? 64 : 56, height: 56, borderRadius: 28, background: exp ? alpha(md, 0.18) : 'transparent' }}><Icon name="SkipForward" size={26} fill={onC} /></span>
          <span className="grid place-items-center" style={{ width: 48, height: 48 }}><Icon name="Repeat" size={22} /></span>
        </div>
        {!sheet && (
          <div className="flex items-center justify-between">
            <span className="flex items-center" style={{ gap: 6, height: 36, padding: '0 14px', borderRadius: 18, background: alpha(md, 0.14), fontSize: 13, fontWeight: 500 }}><Icon name="Speaker" size={16} />{str(spec, 'device', 'This phone')}</span>
            <span className="flex" style={{ gap: 4 }}>
              <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20 }}><Icon name="MicVocal" size={20} /></span>
              <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20 }}><Icon name="ListMusic" size={20} /></span>
            </span>
          </div>
        )}
      </div>
      {sheet && (
        <>
          <div className="absolute" style={{ inset: 0, background: 'rgba(0,0,0,0.32)' }} />
          <div data-m="queue" className="absolute flex flex-col" style={{ left: 0, right: 0, bottom: 0, background: SC, borderRadius: '28px 28px 0 0', padding: '8px 0 16px', color: ON }}>
            <span className="self-center" style={{ width: 32, height: 4, borderRadius: 2, background: '#79747e', opacity: 0.4, margin: '6px 0 10px' }} />
            <span className="flex items-center justify-between" style={{ padding: '0 24px 8px' }}>
              <span style={{ fontSize: 22 }}>Up next</span>
              <span className="flex" style={{ gap: 8 }}>
                <span className="flex items-center" style={{ gap: 6, height: 32, padding: '0 12px', borderRadius: 8, background: SEC, color: ONSEC, fontSize: 13, fontWeight: 500 }}><Icon name="Infinity" size={16} />Autoplay</span>
              </span>
            </span>
            <div className="flex items-center" style={{ height: 64, padding: '0 16px 0 24px', gap: 14, background: alpha(md, 0.14) }}>
              <Art scene={scene} w={44} h={44} r={8} />
              <span className="flex min-w-0 flex-1 flex-col"><span className="truncate" style={{ fontSize: 15, fontWeight: 600, color: md, whiteSpace: 'nowrap' }}>{title}</span><span style={{ fontSize: 13, color: ONV }}>{artist}</span></span>
              <Icon name="AudioLines" size={20} color={md} />
            </div>
            {queue.map(([t, a, s], i) => (
              <div key={i} className="flex items-center" style={{ height: 60, padding: '0 16px 0 24px', gap: 14 }}>
                <Art scene={s || 'peaks'} w={44} h={44} r={8} />
                <span className="flex min-w-0 flex-1 flex-col"><span className="truncate" style={{ fontSize: 15, whiteSpace: 'nowrap' }}>{t}</span><span style={{ fontSize: 13, color: ONV }}>{a}</span></span>
                <Icon name="GripVertical" size={20} color={ONV} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export const RENDERERS_B07: Record<string, ComponentType<RenderProps>> = {
  'video-player': VideoPlayerR,
  'mini-player': MiniPlayerR,
  stories: StoriesR,
  'feed-post': FeedPostR,
  'comment-thread': CommentThreadR,
  reactions: ReactionsR,
  'article-card': ArticleCardR,
  'podcast-row': PodcastRowR,
  'live-badge': LiveBadgeR,
  'now-playing': NowPlayingR,
};
