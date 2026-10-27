/**
 * AI-native patterns, batch 02: thinking indicator, voice mode, agent task plan, generated
 * images, inline AI edit, AI summary, AI command bar, prompt attachments, artifact panel and
 * usage & limits. Each renderer switches on `spec.kind`; web kinds are plain names, iOS kinds
 * start with `ios-`, Android kinds with `m3-`. Fictional products only (Nova, Atlas, Lumen…).
 */
import { useId, type ComponentType, type CSSProperties, type ReactNode } from 'react';
import { PLATFORM_FONT } from '../lib/platform';
import type { ComponentSpec, Platform } from '../types';
import { Icon, alpha, bool, num, shadow, str, type RenderProps } from './util';

/** `|`-separated list that keeps empty entries so position i belongs to item i. */
const pipes = (spec: ComponentSpec, key: string): string[] => {
  const raw = str(spec, key);
  return raw ? raw.split('|').map((s) => s.trim()) : [];
};

/* Web */
const INK = '#101828';
const SUB = '#667085';
const LINE = '#eaecf0';
const BG = '#f9fafb';
/* iOS */
const IB = '#007aff';
const IBG = '#f2f2f7';
const ISEP = 'rgba(60,60,67,0.18)';
const ISUB = 'rgba(60,60,67,0.6)';
const IFILL = 'rgba(118,118,128,0.12)';
/* Material 3 baseline */
const P = '#6750a4';
const ON = '#1d1b20';
const ONV = '#49454f';
const SURF = '#fef7ff';
const SC = '#f3edf7';
const SCH = '#ece6f0';
const SEC = '#e8def8';
const OUT = '#79747e';
const OUTV = '#cac4d0';
const PC = '#eaddff';
const ONPC = '#21005d';
const ERR = '#b3261e';

const root = (platform: Platform, width: number, extra: CSSProperties = {}): CSSProperties => ({ width, fontFamily: PLATFORM_FONT[platform], ...extra });

/** iOS 26 Liquid Glass material. */
const GLASS: CSSProperties = {
  background: 'rgba(255,255,255,0.62)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6), 0 8px 24px rgba(0,0,0,0.12)',
  border: '0.5px solid rgba(255,255,255,0.55)',
};
const DGLASS: CSSProperties = {
  background: 'rgba(40,40,46,0.55)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18), 0 8px 24px rgba(0,0,0,0.3)',
  border: '0.5px solid rgba(255,255,255,0.14)',
};

/* ---------- shared parts ---------- */

/** Four-point AI sparkle with a gradient fill. */
function Spark({ size = 16, from = '#4f7cff', to = '#c86bfa', mid }: { size?: number; from?: string; to?: string; mid?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="shrink-0">
      <defs>
        <linearGradient id={`sp${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={from} />
          {mid && <stop offset="0.5" stopColor={mid} />}
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <path d="M12 1c.7 6.1 4.9 10.3 11 11-6.1.7-10.3 4.9-11 11-.7-6.1-4.9-10.3-11-11 6.1-.7 10.3-4.9 11-11z" fill={`url(#sp${id})`} />
    </svg>
  );
}

/** Soft glowing gradient orb (voice / thinking). */
function Orb({ size, colors = ['#7aa2ff', '#c084fc', '#f472b6', '#38bdf8'], glow = 0.55 }: { size: number; colors?: string[]; glow?: number }) {
  const [a, b, c, d] = colors;
  return (
    <span data-m="orb" className="relative block shrink-0" style={{ width: size, height: size }}>
      <span className="absolute" style={{ inset: -size * 0.18, borderRadius: '50%', background: `radial-gradient(circle, ${alpha(b, glow)} 0%, transparent 65%)`, filter: `blur(${Math.round(size / 8)}px)` }} />
      <span
        className="absolute inset-0"
        style={{
          borderRadius: '50%',
          background: `radial-gradient(circle at 30% 28%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 28%), radial-gradient(circle at 72% 70%, ${d} 0%, transparent 55%), radial-gradient(circle at 25% 75%, ${c} 0%, transparent 50%), conic-gradient(from 210deg, ${a}, ${b}, ${c}, ${d}, ${a})`,
          boxShadow: `inset 0 -${size / 10}px ${size / 5}px rgba(0,0,0,0.12), inset 0 ${size / 16}px ${size / 8}px rgba(255,255,255,0.45)`,
        }}
      />
    </span>
  );
}

/** Scalloped "cookie" shape used by M3 Expressive loading indicators and shape morphing. */
function blobPath(lobes: number, r: number, amp: number, cx: number, cy: number, rot = 0): string {
  const pts: string[] = [];
  for (let i = 0; i <= 144; i++) {
    const t = (i / 144) * Math.PI * 2;
    const rr = r + amp * Math.cos(lobes * (t + rot));
    pts.push(`${(cx + rr * Math.cos(t)).toFixed(2)},${(cy + rr * Math.sin(t)).toFixed(2)}`);
  }
  return `M${pts.join('L')}Z`;
}
/** Sine path for M3 Expressive wavy progress. */
function wavePath(w: number, amp: number, period: number, y: number): string {
  const pts: string[] = [];
  for (let x = 0; x <= w; x += 1) pts.push(`${x},${(y + amp * Math.sin((x / period) * Math.PI * 2)).toFixed(2)}`);
  return `M${pts.join('L')}`;
}
/** Deterministic waveform bar heights (0–1). */
const bars = (n: number, seed = 1) => Array.from({ length: n }, (_, i) => 0.18 + 0.82 * Math.abs(Math.sin(i * 0.9 * seed + seed) * Math.cos(i * 0.37 + seed * 2)));

function Wave({ n = 32, h = 32, color, gap = 3, w = 3, seed = 1, fade }: { n?: number; h?: number; color: string; gap?: number; w?: number; seed?: number; fade?: number }) {
  return (
    <span data-m="waveform" className="flex items-center" style={{ height: h, gap }}>
      {bars(n, seed).map((v, i) => (
        <span key={i} style={{ width: w, height: Math.max(w, v * h), borderRadius: w, background: color, opacity: fade !== undefined && i >= fade ? 0.3 : 1 }} />
      ))}
    </span>
  );
}

function Avatar({ label, color, size = 24, text = '#fff' }: { label: string; color: string; size?: number; text?: string }) {
  return (
    <span className="grid shrink-0 place-items-center" style={{ width: size, height: size, borderRadius: size / 2, background: color, color: text, fontSize: size * 0.42, fontWeight: 600 }}>
      {label.slice(0, 2)}
    </span>
  );
}

/** Shimmer text: a static frame of the moving highlight. */
function Shimmer({ children, base, hi, size = 15, weight = 500 }: { children: ReactNode; base: string; hi: string; size?: number; weight?: number }) {
  return (
    <span
      data-m="shimmer"
      style={{
        fontSize: size,
        fontWeight: weight,
        background: `linear-gradient(100deg, ${base} 0%, ${base} 30%, ${hi} 48%, ${base} 66%, ${base} 100%)`,
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        color: 'transparent',
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  );
}

function IosStatus({ dark, time = '9:41' }: { dark?: boolean; time?: string }) {
  const c = dark ? '#fff' : '#000';
  return (
    <div className="flex items-center justify-between" style={{ height: 44, padding: '0 26px 0 32px', color: c, fontSize: 16, fontWeight: 600 }}>
      <span>{time}</span>
      <span className="flex items-center" style={{ gap: 5 }}>
        <Icon name="Signal" size={16} strokeWidth={2.6} />
        <Icon name="Wifi" size={16} strokeWidth={2.6} />
        <Icon name="BatteryFull" size={22} strokeWidth={2} />
      </span>
    </div>
  );
}
function M3Status({ dark, time = '9:41' }: { dark?: boolean; time?: string }) {
  const c = dark ? '#e6e0e9' : ON;
  return (
    <div className="flex items-center justify-between" style={{ height: 36, padding: '0 20px', color: c, fontSize: 14, fontWeight: 500 }}>
      <span>{time}</span>
      <span className="flex items-center" style={{ gap: 4 }}>
        <Icon name="Wifi" size={15} strokeWidth={2.4} />
        <Icon name="Signal" size={15} strokeWidth={2.4} />
        <Icon name="Battery" size={17} strokeWidth={2.2} />
      </span>
    </div>
  );
}

function Kbd({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return (
    <span style={{ minWidth: 20, height: 20, padding: '0 5px', borderRadius: 5, fontSize: 11, fontWeight: 500, display: 'inline-grid', placeItems: 'center', background: dark ? 'rgba(255,255,255,0.08)' : '#f2f4f7', color: dark ? '#a1a1aa' : SUB, border: `1px solid ${dark ? 'rgba(255,255,255,0.1)' : LINE}` }}>
      {children}
    </span>
  );
}

function Btn({ children, bg, color, border, h = 32, r = 8, px = 12, size = 13, icon }: { children?: ReactNode; bg: string; color: string; border?: string; h?: number; r?: number; px?: number; size?: number; icon?: string }) {
  return (
    <span className="inline-flex shrink-0 items-center justify-center" style={{ height: h, padding: `0 ${px}px`, borderRadius: r, background: bg, color, border: border ? `1px solid ${border}` : undefined, fontSize: size, fontWeight: 600, gap: 6, whiteSpace: 'nowrap' }}>
      {icon && <Icon name={icon} size={size + 2} strokeWidth={2.2} />}
      {children}
    </span>
  );
}

/* ---------- generated image scenes ---------- */

const PALETTES: Record<string, [string, string, string, string, string]> = {
  // sky top, sky bottom, sun, far, near
  dusk: ['#2b1b4f', '#ff8a5b', '#ffd27a', '#7a3b69', '#2a1838'],
  ocean: ['#0b3a6b', '#7fd3f2', '#fff4c9', '#2c6e9b', '#0f2f4f'],
  forest: ['#a8d5c2', '#f6e7b8', '#fff7da', '#5f8f6f', '#24493a'],
  neon: ['#0b0420', '#5b1a8f', '#ff4fd8', '#2a1060', '#08021a'],
  desert: ['#f7b267', '#fde4b5', '#fff7e0', '#d9824b', '#9a4a2a'],
  aurora: ['#031b2c', '#0f5257', '#7cffcb', '#0b3b4a', '#02131d'],
  bloom: ['#ffd6e7', '#fff1e6', '#ffffff', '#f49ac1', '#c2577f'],
  mint: ['#d8f3ff', '#f2fff6', '#ffffff', '#8fc9b3', '#3f7f6e'],
};

function Scene({ palette = 'dusk', shape = 'mountains', radius = 0, blur = 0 }: { palette?: string; shape?: string; radius?: number; blur?: number }) {
  const [top, bottom, sun, far, near] = PALETTES[palette] ?? PALETTES.dusk;
  const id = useId().replace(/:/g, '');
  return (
    <svg data-m="image" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" style={{ display: 'block', borderRadius: radius, filter: blur ? `blur(${blur}px)` : undefined }} aria-hidden>
      <defs>
        <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
        <radialGradient id={`sun${id}`}>
          <stop offset="0" stopColor={sun} />
          <stop offset="0.45" stopColor={sun} stopOpacity="0.9" />
          <stop offset="1" stopColor={sun} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#sky${id})`} />
      {shape === 'aurora' ? (
        <>
          <path d="M-5 40 C20 10 40 55 60 25 S95 30 105 12 L105 30 C85 45 70 40 55 52 S20 40 -5 60Z" fill={sun} opacity="0.35" />
          <path d="M-5 50 C25 30 45 62 70 38 S100 45 105 30 L105 40 C80 55 60 50 45 62 S10 55 -5 68Z" fill={sun} opacity="0.25" />
          {[12, 30, 48, 66, 84, 22, 75, 55].map((x, i) => <circle key={i} cx={x} cy={6 + ((i * 7) % 20)} r="0.5" fill="#fff" opacity="0.8" />)}
          <path d="M0 78 L14 64 L24 74 L38 58 L52 76 L66 62 L80 74 L92 60 L100 68 L100 100 L0 100Z" fill={near} />
        </>
      ) : shape === 'city' ? (
        <>
          <circle cx="70" cy="40" r="22" fill={`url(#sun${id})`} />
          {[[0, 52, 12], [12, 40, 10], [22, 60, 9], [31, 34, 12], [43, 50, 8], [51, 28, 11], [62, 46, 10], [72, 38, 9], [81, 56, 8], [89, 44, 11]].map(([x, y, w], i) => (
            <g key={i}>
              <rect x={x} y={y} width={w} height={100 - y} fill={i % 2 ? far : near} />
              {Array.from({ length: 6 }, (_, j) => <rect key={j} x={x + 2 + (j % 2) * (w / 2 - 1)} y={y + 4 + Math.floor(j / 2) * 7} width="2" height="2.4" fill={sun} opacity={(i + j) % 3 ? 0.85 : 0.25} />)}
            </g>
          ))}
          <rect y="88" width="100" height="12" fill={near} />
        </>
      ) : shape === 'sea' ? (
        <>
          <circle cx="50" cy="56" r="20" fill={`url(#sun${id})`} />
          <rect y="58" width="100" height="42" fill={far} />
          {[62, 67, 73, 80, 88].map((y, i) => <rect key={y} x={30 - i * 4} y={y} width={40 + i * 8} height="1.2" fill={sun} opacity={0.6 - i * 0.1} rx="0.6" />)}
          <path d="M0 58 L18 50 L30 58Z" fill={near} />
          <path d="M70 58 L86 46 L100 52 L100 58Z" fill={near} />
        </>
      ) : shape === 'dunes' ? (
        <>
          <circle cx="28" cy="34" r="16" fill={`url(#sun${id})`} />
          <path d="M0 62 C20 50 35 55 55 60 S85 50 100 56 L100 100 L0 100Z" fill={far} />
          <path d="M0 78 C25 64 45 70 60 76 S90 66 100 72 L100 100 L0 100Z" fill={near} />
          <path d="M60 76 C70 72 80 70 100 72" stroke={sun} strokeWidth="0.6" fill="none" opacity="0.6" />
        </>
      ) : shape === 'bloom' ? (
        <>
          {[[30, 40, 18, far], [64, 30, 14, near], [70, 68, 20, far], [26, 74, 12, near], [48, 56, 10, sun]].map(([x, y, r, c], i) => (
            <g key={i}>
              {Array.from({ length: 6 }, (_, k) => (
                <ellipse key={k} cx={+x + Math.cos((k * Math.PI) / 3) * (+r / 2)} cy={+y + Math.sin((k * Math.PI) / 3) * (+r / 2)} rx={+r / 2.2} ry={+r / 3.4} transform={`rotate(${k * 60} ${+x + Math.cos((k * Math.PI) / 3) * (+r / 2)} ${+y + Math.sin((k * Math.PI) / 3) * (+r / 2)})`} fill={String(c)} opacity="0.85" />
              ))}
              <circle cx={x} cy={y} r={+r / 5} fill="#ffd166" />
            </g>
          ))}
        </>
      ) : (
        <>
          <circle cx="62" cy="44" r="18" fill={`url(#sun${id})`} />
          <path d="M0 64 L18 44 L30 56 L46 34 L62 58 L76 46 L100 62 L100 100 L0 100Z" fill={far} opacity="0.9" />
          <path d="M0 80 L16 66 L34 78 L52 62 L70 80 L86 70 L100 78 L100 100 L0 100Z" fill={near} />
          <path d="M46 34 L50 40 L44 42Z" fill="#fff" opacity="0.6" />
        </>
      )}
    </svg>
  );
}

/* ================================================================== */
/* 1. Thinking indicator                                               */
/* ================================================================== */

/**
 * ai-thinking kinds: shimmer · dots · orb (web) · ios-shimmer · ios-orb · ios-dots (iOS) ·
 * m3-sparkle · m3-loading · m3-wavy (Android).
 * Keys: label, detail, steps (|), current (index of running step), elapsed, prompt, accent, width, shadow.
 */
export function AiThinkingR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'shimmer');
  const label = str(spec, 'label', 'Thinking');
  const detail = str(spec, 'detail');
  const steps = pipes(spec, 'steps');
  const cur = num(spec, 'current', steps.length - 1);
  const elapsed = str(spec, 'elapsed', '12s');
  const prompt = str(spec, 'prompt');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#7a5af8');
  const sh = shadow(spec);
  const w = num(spec, 'width', platform === 'web' ? 420 : 360);

  const StepList = ({ dark, color }: { dark?: boolean; color: string }) => (
    <div data-m="steps" className="flex flex-col" style={{ gap: 8, paddingLeft: 12, borderLeft: `1.5px solid ${dark ? 'rgba(255,255,255,0.12)' : LINE}` }}>
      {steps.map((s, i) => (
        <div key={i} className="flex items-center" style={{ gap: 8, fontSize: 13, color: i < cur ? (dark ? '#a1a1aa' : SUB) : i === cur ? (dark ? '#f4f4f5' : INK) : dark ? '#52525b' : '#98a2b3' }}>
          {i < cur ? <Icon name="Check" size={14} strokeWidth={2.4} color={dark ? '#71717a' : '#98a2b3'} /> : i === cur ? <Icon name="LoaderCircle" size={14} strokeWidth={2.4} color={color} /> : <Icon name="Circle" size={14} strokeWidth={1.6} />}
          <span className="min-w-0 truncate">{s}</span>
        </div>
      ))}
    </div>
  );

  if (kind === 'dots') {
    const sources = pipes(spec, 'sources');
    return (
      <div data-m-root style={root(platform, w, { background: '#fff', borderRadius: 16, border: `1px solid ${LINE}`, boxShadow: sh, padding: 18, display: 'flex', flexDirection: 'column', gap: 14 })}>
        {prompt && <div className="self-end" style={{ maxWidth: '80%', background: '#f2f4f7', color: INK, fontSize: 14, lineHeight: 1.45, padding: '9px 13px', borderRadius: '16px 16px 4px 16px' }}>{prompt}</div>}
        <div className="flex items-start" style={{ gap: 10 }}>
          <span className="grid place-items-center" style={{ width: 28, height: 28, borderRadius: 14, background: alpha(accent, 0.1) }}><Spark size={16} from={accent} to="#22d3ee" /></span>
          <div className="flex min-w-0 flex-col" style={{ gap: 10 }}>
            <div data-m="dots" className="inline-flex items-center self-start" style={{ gap: 5, height: 34, padding: '0 14px', borderRadius: 17, background: '#f2f4f7' }}>
              {[0.35, 0.65, 1].map((o, i) => <span key={i} style={{ width: 7 + i, height: 7 + i, borderRadius: 5, background: accent, opacity: o }} />)}
            </div>
            <div data-m="status" className="flex items-center" style={{ gap: 8, fontSize: 13, color: SUB }}>
              <span className="flex">
                {sources.slice(0, 4).map((c, i) => <span key={i} style={{ width: 16, height: 16, borderRadius: 8, background: c, border: '2px solid #fff', marginLeft: i ? -6 : 0 }} />)}
              </span>
              <span className="truncate">{label}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'orb') {
    return (
      <div data-m-root style={root(platform, w, { background: 'radial-gradient(120% 80% at 0% 0%, #1e1b4b 0%, #0b0b12 55%)', borderRadius: 18, boxShadow: sh, padding: 20, color: '#f4f4f5', display: 'flex', flexDirection: 'column', gap: 16, border: '1px solid rgba(255,255,255,0.08)' })}>
        <div className="flex items-center" style={{ gap: 14 }}>
          <Orb size={44} colors={['#818cf8', '#c084fc', '#f472b6', '#22d3ee']} />
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 3 }}>
            <Shimmer base="#a1a1aa" hi="#ffffff" size={16} weight={600}>{label}…</Shimmer>
            <span className="truncate" style={{ fontSize: 13, color: '#71717a' }}>{detail}</span>
          </div>
          <span style={{ fontSize: 12, color: '#a1a1aa', fontVariantNumeric: 'tabular-nums', padding: '3px 8px', borderRadius: 6, background: 'rgba(255,255,255,0.06)' }}>{elapsed}</span>
        </div>
        <StepList dark color="#c084fc" />
      </div>
    );
  }

  if (kind === 'ios-shimmer' || kind === 'ios-dots') {
    const dots = kind === 'ios-dots';
    return (
      <div data-m-root style={root(platform, w, { background: dots ? '#fff' : IBG, borderRadius: 24, overflow: 'hidden', boxShadow: sh, position: 'relative', height: num(spec, 'height', 300) })}>
        <div className="flex flex-col items-center" style={{ paddingTop: 14, gap: 4 }}>
          <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, background: 'linear-gradient(135deg,#5ac8fa,#af52de)' }}><Spark size={20} from="#fff" to="#fff" /></span>
          <span style={{ fontSize: 12, color: ISUB }}>{str(spec, 'title', 'Nova')}</span>
        </div>
        <div className="flex flex-col" style={{ padding: '14px 16px', gap: 10 }}>
          {prompt && <div className="self-end" style={{ maxWidth: '78%', background: accent, color: '#fff', fontSize: 17, lineHeight: 1.3, padding: '8px 13px', borderRadius: 19 }}>{prompt}</div>}
          {dots ? (
            <div className="relative self-start" style={{ marginTop: 4 }}>
              <div data-m="dots" className="flex items-center" style={{ gap: 5, background: '#e9e9eb', height: 38, padding: '0 15px', borderRadius: 19 }}>
                {[0.4, 0.7, 1].map((o, i) => <span key={i} style={{ width: 9, height: 9, borderRadius: 5, background: '#8e8e93', opacity: o }} />)}
              </div>
              <span className="absolute" style={{ left: -2, bottom: -2, width: 11, height: 11, borderRadius: 6, background: '#e9e9eb' }} />
              <span className="absolute" style={{ left: -8, bottom: -8, width: 5, height: 5, borderRadius: 3, background: '#e9e9eb' }} />
            </div>
          ) : (
            <div className="flex flex-col self-start" style={{ gap: 6 }}>
              <span className="flex items-center" style={{ gap: 6 }}>
                <Spark size={15} from="#5ac8fa" to="#af52de" />
                <Shimmer base={ISUB} hi="#d1d1d6" size={17}>{label}…</Shimmer>
              </span>
              {detail && <span style={{ fontSize: 15, color: ISUB, paddingLeft: 21 }}>{detail}</span>}
            </div>
          )}
        </div>
        {!dots && (
          <div className="absolute flex items-center" style={{ left: 16, right: 16, bottom: 16, gap: 8 }}>
            <div className="flex flex-1 items-center" style={{ ...GLASS, height: 48, borderRadius: 24, padding: '0 16px', fontSize: 17, color: 'rgba(60,60,67,0.3)' }}>Ask anything</div>
            <span data-m="stop" className="grid place-items-center" style={{ ...GLASS, width: 48, height: 48, borderRadius: 24, background: '#000', color: '#fff' }}><Icon name="Square" size={14} fill="#fff" /></span>
          </div>
        )}
        {dots && <div style={{ padding: '0 16px', fontSize: 13, color: ISUB, textAlign: 'center' }}>{detail}</div>}
      </div>
    );
  }

  if (kind === 'ios-orb') {
    return (
      <div data-m-root style={root(platform, w, { borderRadius: 28, overflow: 'hidden', boxShadow: sh, position: 'relative', height: num(spec, 'height', 380), background: 'linear-gradient(160deg,#fde2e4 0%,#e0e7ff 45%,#cffafe 100%)' })}>
        <div className="absolute inset-0" style={{ borderRadius: 28, boxShadow: 'inset 0 0 0 3px rgba(255,255,255,0.4), inset 0 0 28px 6px rgba(175,82,222,0.55), inset 0 0 60px 10px rgba(90,200,250,0.35)' }} />
        <IosStatus />
        <div className="flex flex-col" style={{ padding: '6px 20px', gap: 4 }}>
          <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: 0.4 }}>Today</span>
          <span style={{ fontSize: 15, color: ISUB }}>Tuesday, October 27</span>
        </div>
        <div className="absolute flex flex-col" style={{ left: 12, right: 12, bottom: 14, ...GLASS, borderRadius: 30, padding: 16, gap: 12 }}>
          <div className="flex items-center" style={{ gap: 12 }}>
            <Orb size={40} colors={['#5ac8fa', '#af52de', '#ff2d55', '#ffcc00']} />
            <div className="flex min-w-0 flex-col" style={{ gap: 2 }}>
              <Shimmer base="#3c3c43" hi="#c7c7cc" size={17} weight={600}>{label}…</Shimmer>
              <span className="truncate" style={{ fontSize: 15, color: ISUB }}>{detail}</span>
            </div>
          </div>
          {prompt && <span style={{ fontSize: 15, color: '#000', lineHeight: 1.35 }}>“{prompt}”</span>}
        </div>
      </div>
    );
  }

  if (kind === 'm3-sparkle') {
    return (
      <div data-m-root style={root(platform, w, { background: SURF, borderRadius: 28, boxShadow: sh, padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 })}>
        <span data-m="spinner" className="relative grid place-items-center" style={{ width: 88, height: 88 }}>
          <svg width="88" height="88" viewBox="0 0 88 88" className="absolute inset-0" aria-hidden>
            <defs>
              <linearGradient id="m3ring" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#4285f4" />
                <stop offset="0.5" stopColor="#9b72cb" />
                <stop offset="1" stopColor="#d96570" />
              </linearGradient>
            </defs>
            <circle cx="44" cy="44" r="40" fill="none" stroke={SCH} strokeWidth="4" />
            <circle cx="44" cy="44" r="40" fill="none" stroke="url(#m3ring)" strokeWidth="4" strokeLinecap="round" strokeDasharray="90 162" transform="rotate(-70 44 44)" />
          </svg>
          <Spark size={40} from="#4285f4" mid="#9b72cb" to="#d96570" />
        </span>
        <div className="flex flex-col items-center" style={{ gap: 6, textAlign: 'center' }}>
          <span style={{ fontSize: 24, lineHeight: '32px', color: ON, fontWeight: 500 }}>{label}…</span>
          <span style={{ fontSize: 14, color: ONV, lineHeight: '20px' }}>{detail}</span>
        </div>
        <span className="flex items-center" style={{ gap: 8, height: 40, padding: '0 20px', borderRadius: 20, background: SEC, color: '#1d192b', fontSize: 14, fontWeight: 500 }}><Icon name="Square" size={14} fill="#1d192b" />Stop</span>
      </div>
    );
  }

  if (kind === 'm3-loading') {
    return (
      <div data-m-root style={root(platform, w, { background: SURF, borderRadius: 28, boxShadow: sh, padding: 20, display: 'flex', flexDirection: 'column', gap: 16 })}>
        {prompt && <div className="self-end" style={{ maxWidth: '80%', background: SEC, color: '#1d192b', fontSize: 16, lineHeight: '24px', padding: '10px 16px', borderRadius: 24 }}>{prompt}</div>}
        <div className="flex items-center" style={{ gap: 16 }}>
          <span data-m="loading-indicator" className="grid place-items-center" style={{ width: 56, height: 56, borderRadius: 28, background: PC }}>
            <svg width="38" height="38" viewBox="0 0 38 38" aria-hidden><path d={blobPath(8, 15, 2.6, 19, 19, 0.2)} fill={accent} /></svg>
          </span>
          <div className="flex flex-col" style={{ gap: 4 }}>
            <span style={{ fontSize: 22, color: ON, lineHeight: '28px' }}>{label}</span>
            <span style={{ fontSize: 14, color: ONV }}>{detail}</span>
          </div>
        </div>
        <div className="flex" style={{ gap: 8 }}>
          {['Cookie', 'Pentagon', 'Sunny'].map((s, i) => (
            <span key={s} className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 12, background: SC }}>
              <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden><path d={blobPath([9, 5, 12][i], 10, [1.8, 1.4, 1][i], 13, 13)} fill={alpha(accent, 0.35 + i * 0.2)} /></svg>
            </span>
          ))}
          <span style={{ fontSize: 12, color: ONV, alignSelf: 'center' }}>morphs between shapes</span>
        </div>
      </div>
    );
  }

  if (kind === 'm3-wavy') {
    const pct = num(spec, 'progress', 0.62);
    const W = w - 48;
    return (
      <div data-m-root style={root(platform, w, { background: SC, borderRadius: 24, boxShadow: sh, padding: 24, display: 'flex', flexDirection: 'column', gap: 14 })}>
        <div className="flex items-center" style={{ gap: 10 }}>
          <Spark size={22} from="#4285f4" mid="#9b72cb" to="#d96570" />
          <span style={{ fontSize: 16, color: ON, fontWeight: 500 }}>{label}</span>
          <span className="ml-auto" style={{ fontSize: 14, color: ONV, fontVariantNumeric: 'tabular-nums' }}>{elapsed}</span>
        </div>
        <svg data-m="wavy-progress" width={W} height="14" viewBox={`0 0 ${W} 14`} aria-hidden>
          <path d={wavePath(Math.round(W * pct), 3, 20, 7)} fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" />
          <line x1={Math.round(W * pct) + 8} y1="7" x2={W - 2} y2="7" stroke={SEC} strokeWidth="4" strokeLinecap="round" />
          <circle cx={W - 2} cy="7" r="2" fill={accent} />
        </svg>
        <div className="flex flex-col" style={{ gap: 10 }}>
          {steps.map((s, i) => (
            <div key={i} className="flex items-center" style={{ gap: 12, fontSize: 14, color: i <= cur ? ON : ONV }}>
              <span className="grid place-items-center" style={{ width: 24, height: 24, borderRadius: i < cur ? 12 : 8, background: i < cur ? accent : i === cur ? PC : 'transparent', border: i > cur ? `1.5px solid ${OUTV}` : undefined, color: i < cur ? '#fff' : accent }}>
                {i < cur ? <Icon name="Check" size={14} strokeWidth={3} /> : i === cur ? <span style={{ width: 8, height: 8, borderRadius: 2, background: accent, transform: 'rotate(45deg)' }} /> : null}
              </span>
              <span className="min-w-0 truncate">{s}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // shimmer (web default)
  return (
    <div data-m-root style={root(platform, w, { background: '#fff', borderRadius: 16, border: `1px solid ${LINE}`, boxShadow: sh, padding: 18, display: 'flex', flexDirection: 'column', gap: 14 })}>
      {prompt && <div className="self-end" style={{ maxWidth: '82%', background: '#f2f4f7', color: INK, fontSize: 14, lineHeight: 1.45, padding: '9px 13px', borderRadius: '16px 16px 4px 16px' }}>{prompt}</div>}
      <div className="flex items-start" style={{ gap: 10 }}>
        <Spark size={20} from={accent} to="#ec4899" />
        <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 10 }}>
          <span className="flex items-center" style={{ gap: 6 }}>
            <Shimmer base={SUB} hi="#e4e7ec" size={15}>{label}…</Shimmer>
            <span style={{ fontSize: 12, color: '#98a2b3' }}>{elapsed}</span>
            <Icon name="ChevronDown" size={14} color="#98a2b3" />
          </span>
          {detail && <span style={{ fontSize: 13, color: SUB, lineHeight: 1.5 }}>{detail}</span>}
          <StepList color={accent} />
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* 2. Voice mode                                                       */
/* ================================================================== */

/**
 * ai-voice kinds: orb · wave · dock (web) · ios-orb · ios-siri · ios-call (iOS) ·
 * m3-expressive · m3-live · m3-sheet (Android).
 * Keys: name, status, said (user transcript, the last `live` words still being recognised),
 * live, reply, timer, accent, width, height, shadow.
 */
export function AiVoiceR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'orb');
  const name = str(spec, 'name', 'Nova');
  const status = str(spec, 'status', 'Listening');
  const said = str(spec, 'said');
  const live = num(spec, 'live', 2);
  const reply = str(spec, 'reply');
  const timer = str(spec, 'timer', '02:14');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#7a5af8');
  const sh = shadow(spec);
  const w = num(spec, 'width', platform === 'web' ? 420 : 360);
  const h = num(spec, 'height', platform === 'web' ? 440 : 680);

  const words = said.split(' ');
  const Said = ({ color, dim, size }: { color: string; dim: string; size: number }) => (
    <span data-m="transcript" style={{ fontSize: size, lineHeight: 1.35, color }}>
      {words.slice(0, Math.max(0, words.length - live)).join(' ')}{' '}
      <span style={{ color: dim }}>{words.slice(Math.max(0, words.length - live)).join(' ')}</span>
    </span>
  );

  if (kind === 'wave') {
    return (
      <div data-m-root style={root(platform, w, { background: '#0c0c10', color: '#f4f4f5', borderRadius: 20, boxShadow: sh, padding: 20, display: 'flex', flexDirection: 'column', gap: 18, border: '1px solid rgba(255,255,255,0.08)' })}>
        <div className="flex items-center" style={{ gap: 10 }}>
          <span style={{ width: 8, height: 8, borderRadius: 4, background: '#22c55e', boxShadow: '0 0 0 4px rgba(34,197,94,0.2)' }} />
          <span style={{ fontSize: 14, fontWeight: 600 }}>{name} · Voice</span>
          <span className="ml-auto" style={{ fontSize: 13, color: '#a1a1aa', fontVariantNumeric: 'tabular-nums' }}>{timer}</span>
        </div>
        <div className="flex flex-col" style={{ gap: 12 }}>
          {reply && <div style={{ fontSize: 15, lineHeight: 1.5, color: '#a1a1aa' }}><span style={{ color: accent, fontWeight: 600 }}>{name} </span>{reply}</div>}
          <div style={{ fontSize: 15, lineHeight: 1.5 }}><span style={{ color: '#71717a', fontWeight: 600 }}>You </span><Said color="#f4f4f5" dim="#52525b" size={15} /></div>
        </div>
        <div className="grid place-items-center" style={{ height: 72, borderRadius: 14, background: `linear-gradient(90deg, ${alpha(accent, 0.06)}, ${alpha(accent, 0.18)}, ${alpha(accent, 0.06)})` }}>
          <Wave n={44} h={52} color={accent} w={3} gap={3} seed={1.3} fade={30} />
        </div>
        <div className="flex items-center justify-center" style={{ gap: 12 }}>
          <span data-m="mute" className="grid place-items-center" style={{ width: 48, height: 48, borderRadius: 24, background: 'rgba(255,255,255,0.08)' }}><Icon name="MicOff" size={20} /></span>
          <span className="grid place-items-center" style={{ width: 48, height: 48, borderRadius: 24, background: 'rgba(255,255,255,0.08)' }}><Icon name="Captions" size={20} /></span>
          <span data-m="end" className="flex items-center" style={{ gap: 8, height: 48, padding: '0 22px', borderRadius: 24, background: '#ef4444', fontSize: 14, fontWeight: 600 }}><Icon name="PhoneOff" size={18} />End</span>
        </div>
      </div>
    );
  }

  if (kind === 'dock') {
    return (
      <div data-m-root style={root(platform, w, { background: '#fff', borderRadius: 18, border: `1px solid ${LINE}`, boxShadow: sh, padding: 14, display: 'flex', flexDirection: 'column', gap: 12 })}>
        <div style={{ fontSize: 14, lineHeight: 1.5, color: INK, padding: '2px 4px' }}><Said color={INK} dim="#98a2b3" size={14} /></div>
        <div className="flex items-center" style={{ gap: 10 }}>
          <span data-m="cancel" className="grid place-items-center" style={{ width: 36, height: 36, borderRadius: 18, border: `1px solid ${LINE}`, color: SUB }}><Icon name="X" size={16} /></span>
          <div className="flex flex-1 items-center overflow-hidden" style={{ gap: 10, height: 36, padding: '0 12px', borderRadius: 18, background: BG }}>
            <span style={{ width: 8, height: 8, borderRadius: 4, background: '#f04438' }} />
            <span style={{ fontSize: 13, color: SUB, fontVariantNumeric: 'tabular-nums' }}>{timer}</span>
            <Wave n={34} h={22} color={INK} w={2} gap={2.5} seed={0.7} fade={26} />
          </div>
          <span data-m="send" className="grid place-items-center" style={{ width: 36, height: 36, borderRadius: 18, background: INK, color: '#fff' }}><Icon name="ArrowUp" size={18} strokeWidth={2.4} /></span>
        </div>
        <span style={{ fontSize: 12, color: '#98a2b3', textAlign: 'center' }}>{status}</span>
      </div>
    );
  }

  if (kind === 'ios-orb' || kind === 'ios-siri') {
    const siri = kind === 'ios-siri';
    return (
      <div data-m-root style={root(platform, w, { height: h, borderRadius: 44, overflow: 'hidden', boxShadow: sh, position: 'relative', color: '#fff', background: siri ? 'linear-gradient(180deg,#1b2a4a 0%,#3b2d5c 50%,#7a4b6b 100%)' : '#000' })}>
        {siri && <div className="absolute inset-0" style={{ borderRadius: 44, boxShadow: 'inset 0 0 0 4px rgba(255,255,255,0.25), inset 0 0 36px 10px rgba(255,45,85,0.55), inset 0 0 70px 18px rgba(90,200,250,0.45), inset 0 0 120px 20px rgba(175,82,222,0.35)' }} />}
        <IosStatus dark />
        {siri ? (
          <>
            <div className="flex flex-col items-center" style={{ paddingTop: 70, gap: 6 }}>
              <span style={{ fontSize: 48, fontWeight: 200, letterSpacing: -1 }}>9:41</span>
              <span style={{ fontSize: 17, opacity: 0.8 }}>Tuesday, October 27</span>
            </div>
            <div className="absolute flex flex-col" style={{ left: 14, right: 14, bottom: 120, ...DGLASS, borderRadius: 28, padding: 18, gap: 10 }}>
              <span style={{ fontSize: 13, color: 'rgba(235,235,245,0.6)', fontWeight: 600 }}>{status.toUpperCase()}</span>
              <Said color="#fff" dim="rgba(235,235,245,0.4)" size={22} />
            </div>
            <div className="absolute flex justify-center" style={{ left: 0, right: 0, bottom: 40 }}>
              <Orb size={64} colors={['#5ac8fa', '#af52de', '#ff2d55', '#ff9f0a']} glow={0.8} />
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between" style={{ padding: '6px 18px' }}>
              <span style={{ ...DGLASS, height: 36, padding: '0 14px', borderRadius: 18, fontSize: 15, display: 'flex', alignItems: 'center', gap: 6 }}>{name}<Icon name="ChevronDown" size={14} /></span>
              <span className="grid place-items-center" style={{ ...DGLASS, width: 36, height: 36, borderRadius: 18 }}><Icon name="Captions" size={18} /></span>
            </div>
            <div className="flex justify-center" style={{ paddingTop: 110 }}>
              <Orb size={170} colors={['#60a5fa', '#a78bfa', '#38bdf8', '#e0f2fe']} glow={0.6} />
            </div>
            <div className="flex flex-col items-center" style={{ padding: '56px 28px 0', gap: 8, textAlign: 'center' }}>
              <span style={{ fontSize: 15, color: 'rgba(235,235,245,0.6)' }}>{status}</span>
              <Said color="#fff" dim="rgba(235,235,245,0.35)" size={20} />
            </div>
            <div className="absolute flex items-center justify-center" style={{ left: 0, right: 0, bottom: 44, gap: 28 }}>
              <span data-m="mute" className="grid place-items-center" style={{ ...DGLASS, width: 64, height: 64, borderRadius: 32 }}><Icon name="MicOff" size={26} /></span>
              <span data-m="end" className="grid place-items-center" style={{ width: 64, height: 64, borderRadius: 32, background: '#ff3b30', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35)' }}><Icon name="X" size={28} strokeWidth={2.6} /></span>
            </div>
          </>
        )}
      </div>
    );
  }

  if (kind === 'ios-call') {
    return (
      <div data-m-root style={root(platform, w, { height: h, borderRadius: 44, overflow: 'hidden', boxShadow: sh, position: 'relative', background: 'linear-gradient(180deg,#e6ecff 0%,#f6e9ff 55%,#ffeef0 100%)' })}>
        <IosStatus />
        <div className="flex flex-col items-center" style={{ paddingTop: 64, gap: 10 }}>
          <Orb size={96} colors={['#5ac8fa', '#007aff', '#af52de', '#ffffff']} glow={0.4} />
          <span style={{ fontSize: 28, fontWeight: 600, marginTop: 12 }}>{name}</span>
          <span style={{ fontSize: 17, color: ISUB, fontVariantNumeric: 'tabular-nums' }}>{status} · {timer}</span>
        </div>
        <div className="flex flex-col" style={{ margin: '28px 20px 0', gap: 8 }}>
          {reply && <div className="self-start" style={{ ...GLASS, maxWidth: '86%', padding: '10px 14px', borderRadius: 20, fontSize: 15, lineHeight: 1.35 }}>{reply}</div>}
          <div className="self-end" style={{ maxWidth: '86%', padding: '10px 14px', borderRadius: 20, fontSize: 15, background: accent, color: '#fff', lineHeight: 1.35 }}><Said color="#fff" dim="rgba(255,255,255,0.55)" size={15} /></div>
        </div>
        <div className="absolute grid" style={{ left: 36, right: 36, bottom: 44, gridTemplateColumns: 'repeat(3, minmax(0,1fr))', rowGap: 18 }}>
          {[['MicOff', 'mute', true], ['Volume2', 'speaker', false], ['Captions', 'captions', false], ['Video', 'camera', false], ['PhoneOff', 'end', false], ['Keyboard', 'type', false]].map(([ic, l, on], i) => (
            <div key={i} className="flex flex-col items-center" style={{ gap: 6 }}>
              <span data-m={String(l)} className="grid place-items-center" style={i === 4 ? { width: 68, height: 68, borderRadius: 34, background: '#ff3b30', color: '#fff' } : { ...GLASS, width: 68, height: 68, borderRadius: 34, background: on ? '#fff' : 'rgba(255,255,255,0.55)', color: '#000' }}>
                <Icon name={String(ic)} size={26} />
              </span>
              <span style={{ fontSize: 12, color: '#3c3c43' }}>{String(l)}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'm3-expressive' || kind === 'm3-live') {
    const liveK = kind === 'm3-live';
    return (
      <div data-m-root style={root(platform, w, { height: h, borderRadius: 28, overflow: 'hidden', boxShadow: sh, position: 'relative', background: liveK ? '#131314' : SURF, color: liveK ? '#e3e3e3' : ON })}>
        {liveK && <div className="absolute" style={{ left: -60, right: -60, bottom: -140, height: 380, background: 'radial-gradient(50% 50% at 50% 50%, rgba(66,133,244,0.85) 0%, rgba(155,114,203,0.55) 40%, rgba(19,19,20,0) 75%)', filter: 'blur(20px)' }} />}
        <M3Status dark={liveK} />
        <div className="flex items-center" style={{ padding: '8px 16px', gap: 8 }}>
          {liveK ? <span className="flex items-center" style={{ gap: 6, fontSize: 16, fontWeight: 500 }}><span style={{ width: 8, height: 8, borderRadius: 4, background: '#f28b82' }} />Live</span> : <span style={{ fontSize: 22 }}>{name}</span>}
          <span className="ml-auto" style={{ fontSize: 14, color: liveK ? '#c4c7c5' : ONV }}>{timer}</span>
        </div>
        {liveK ? (
          <div className="flex flex-col" style={{ padding: '120px 24px 0', gap: 12 }}>
            <span style={{ fontSize: 14, color: '#c4c7c5' }}>{status}</span>
            <Said color="#e3e3e3" dim="#6f6f6f" size={26} />
          </div>
        ) : (
          <>
            <div className="flex justify-center" style={{ paddingTop: 48 }}>
              <svg data-m="shape" width="200" height="200" viewBox="0 0 200 200" aria-hidden>
                <path d={blobPath(9, 82, 9, 100, 100, 0.1)} fill={PC} />
                <path d={blobPath(6, 52, 6, 100, 100, 0.3)} fill={accent} />
                <g transform="translate(76 76)"><path d="M24 4a8 8 0 0 0-8 8v12a8 8 0 0 0 16 0V12a8 8 0 0 0-8-8zM10 22a14 14 0 0 0 28 0M24 36v8" stroke="#fff" strokeWidth="3.2" fill="none" strokeLinecap="round" /></g>
              </svg>
            </div>
            <div className="flex flex-col" style={{ padding: '28px 24px 0', gap: 8 }}>
              <span style={{ fontSize: 14, color: accent, fontWeight: 500 }}>{status}</span>
              <Said color={ON} dim={OUTV} size={28} />
            </div>
          </>
        )}
        <div className="absolute flex items-center justify-center" style={{ left: 16, right: 16, bottom: 32, gap: 12 }}>
          {liveK ? (
            <>
              {['Video', 'ScreenShare', 'Pause'].map((ic) => (
                <span key={ic} className="grid place-items-center" style={{ width: 60, height: 60, borderRadius: 30, background: '#2b2b2d' }}><Icon name={ic} size={24} /></span>
              ))}
              <span data-m="end" className="grid place-items-center" style={{ width: 76, height: 60, borderRadius: 30, background: '#e8453c', color: '#fff' }}><Icon name="X" size={26} strokeWidth={2.4} /></span>
            </>
          ) : (
            <>
              <span data-m="mute" className="grid place-items-center" style={{ width: 72, height: 72, borderRadius: 24, background: SEC, color: '#1d192b' }}><Icon name="MicOff" size={28} /></span>
              <span data-m="end" className="flex items-center" style={{ height: 72, padding: '0 32px', borderRadius: 36, background: ERR, color: '#fff', fontSize: 18, fontWeight: 500, gap: 10 }}><Icon name="PhoneOff" size={24} />End</span>
            </>
          )}
        </div>
      </div>
    );
  }

  if (kind === 'm3-sheet') {
    return (
      <div data-m-root style={root(platform, w, { height: num(spec, 'height', 460), borderRadius: 28, overflow: 'hidden', boxShadow: sh, position: 'relative', background: '#e6e0e9' })}>
        <div style={{ padding: '18px 20px', color: ONV, fontSize: 14 }}>
          <div style={{ background: SURF, borderRadius: 16, padding: 14, lineHeight: '20px' }}>{reply}</div>
        </div>
        <div className="absolute flex flex-col items-center" style={{ left: 0, right: 0, bottom: 0, background: SC, borderRadius: '28px 28px 0 0', padding: '10px 24px 28px', gap: 18 }}>
          <span style={{ width: 32, height: 4, borderRadius: 2, background: OUT, opacity: 0.4 }} />
          <span style={{ fontSize: 14, color: ONV }}>{status}</span>
          <div style={{ fontSize: 22, lineHeight: '30px', textAlign: 'center' }}><Said color={ON} dim={OUT} size={22} /></div>
          <svg width={w - 48} height="40" viewBox={`0 0 ${w - 48} 40`} aria-hidden>
            <path d={wavePath(w - 48, 12, 34, 20)} fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" />
            <path d={wavePath(w - 48, 7, 22, 20)} fill="none" stroke={alpha(accent, 0.35)} strokeWidth="3" strokeLinecap="round" />
          </svg>
          <div className="flex items-center" style={{ gap: 20 }}>
            <span className="grid place-items-center" style={{ width: 48, height: 48, borderRadius: 24, border: `1px solid ${OUT}`, color: ONV }}><Icon name="Keyboard" size={22} /></span>
            <span data-m="mic" className="grid place-items-center" style={{ width: 96, height: 96, borderRadius: 28, background: accent, color: '#fff', boxShadow: '0 4px 8px rgba(0,0,0,0.15)' }}><Icon name="Mic" size={36} /></span>
            <span data-m="end" className="grid place-items-center" style={{ width: 48, height: 48, borderRadius: 24, border: `1px solid ${OUT}`, color: ONV }}><Icon name="X" size={22} /></span>
          </div>
        </div>
      </div>
    );
  }

  // orb (web default)
  return (
    <div data-m-root style={root(platform, w, { height: h, borderRadius: 24, boxShadow: sh, position: 'relative', overflow: 'hidden', background: 'radial-gradient(90% 60% at 50% 30%, #eef2ff 0%, #fdf4ff 45%, #ffffff 100%)', border: `1px solid ${LINE}` })}>
      <div className="flex items-center" style={{ padding: '14px 16px', gap: 8 }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: INK }}>{name}</span>
        <span style={{ fontSize: 12, color: SUB, padding: '2px 8px', borderRadius: 10, background: 'rgba(16,24,40,0.05)' }}>Voice · {timer}</span>
      </div>
      <div className="flex justify-center" style={{ paddingTop: 22 }}>
        <Orb size={140} colors={[accent, '#c084fc', '#f472b6', '#22d3ee']} />
      </div>
      <div className="flex flex-col items-center" style={{ padding: '30px 32px 0', gap: 6, textAlign: 'center' }}>
        <span style={{ fontSize: 13, color: SUB }}>{status}</span>
        <Said color={INK} dim="#98a2b3" size={18} />
      </div>
      <div className="absolute flex items-center justify-center" style={{ left: 0, right: 0, bottom: 22, gap: 12 }}>
        <span data-m="mute" className="grid place-items-center" style={{ width: 52, height: 52, borderRadius: 26, background: '#fff', border: `1px solid ${LINE}`, boxShadow: SHADOW_SM, color: INK }}><Icon name="Mic" size={22} /></span>
        <span data-m="end" className="grid place-items-center" style={{ width: 52, height: 52, borderRadius: 26, background: INK, color: '#fff' }}><Icon name="X" size={22} /></span>
      </div>
    </div>
  );
}
const SHADOW_SM = '0 1px 2px rgba(16,24,40,0.06), 0 1px 3px rgba(16,24,40,0.10)';

/* ================================================================== */
/* 3. Agent task plan                                                  */
/* ================================================================== */

/**
 * ai-agent-plan kinds: plan · run · computer (web) · ios-live · ios-sheet · ios-approval (iOS) ·
 * m3-plan · m3-progress · m3-notif (Android).
 * Keys: title, goal, steps (|), times (| per step), current (running index; earlier = done,
 * -1 = nothing started), elapsed, url, primary, secondary, accent, width, height, shadow.
 */
export function AiAgentPlanR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'plan');
  const title = str(spec, 'title', 'Plan');
  const goal = str(spec, 'goal');
  const steps = pipes(spec, 'steps');
  const times = pipes(spec, 'times');
  const cur = num(spec, 'current', -1);
  const elapsed = str(spec, 'elapsed', '1:42');
  const url = str(spec, 'url', 'tablehop.com/osteria-lupa');
  const primary = str(spec, 'primary', 'Approve plan');
  const secondary = str(spec, 'secondary', 'Edit');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#0f766e');
  const sh = shadow(spec);
  const w = num(spec, 'width', platform === 'web' ? 420 : 360);
  const state = (i: number) => (cur < 0 ? 'pending' : i < cur ? 'done' : i === cur ? 'running' : 'pending');

  const WebSteps = ({ dark, numbered }: { dark?: boolean; numbered?: boolean }) => (
    <ol data-m="steps" className="flex flex-col" style={{ gap: 2, margin: 0, padding: 0, listStyle: 'none' }}>
      {steps.map((s, i) => {
        const st = state(i);
        return (
          <li key={i} className="flex items-center" style={{ gap: 10, minHeight: 34, padding: '0 8px', borderRadius: 8, background: st === 'running' ? (dark ? 'rgba(255,255,255,0.06)' : alpha(accent, 0.06)) : undefined }}>
            <span className="grid shrink-0 place-items-center" style={{ width: 20, height: 20, borderRadius: 10, fontSize: 11, fontWeight: 600, background: st === 'done' ? accent : 'transparent', color: st === 'done' ? '#fff' : dark ? '#a1a1aa' : SUB, border: st === 'done' ? undefined : `1.5px ${st === 'running' ? 'solid' : 'dashed'} ${st === 'running' ? accent : dark ? '#52525b' : '#d0d5dd'}` }}>
              {st === 'done' ? <Icon name="Check" size={12} strokeWidth={3} /> : st === 'running' ? <span style={{ width: 8, height: 8, borderRadius: 4, background: accent }} /> : numbered ? i + 1 : null}
            </span>
            <span className="min-w-0 flex-1 truncate" style={{ fontSize: 13.5, color: st === 'pending' ? (dark ? '#a1a1aa' : SUB) : dark ? '#f4f4f5' : INK, fontWeight: st === 'running' ? 600 : 400, textDecoration: undefined }}>{s}</span>
            {times[i] && <span style={{ fontSize: 12, color: dark ? '#71717a' : '#98a2b3', fontVariantNumeric: 'tabular-nums' }}>{times[i]}</span>}
          </li>
        );
      })}
    </ol>
  );

  if (kind === 'run') {
    return (
      <div data-m-root style={root(platform, w, { background: '#fff', borderRadius: 16, border: `1px solid ${LINE}`, boxShadow: sh, padding: 16, display: 'flex', flexDirection: 'column', gap: 12 })}>
        <div className="flex items-center" style={{ gap: 10 }}>
          <Icon name="LoaderCircle" size={18} color={accent} strokeWidth={2.4} />
          <span className="min-w-0 flex-1 truncate" style={{ fontSize: 14, fontWeight: 600, color: INK }}>{title}</span>
          <span style={{ fontSize: 12, color: SUB, fontVariantNumeric: 'tabular-nums' }}>{elapsed}</span>
        </div>
        <WebSteps />
        <div data-m="browser" style={{ borderRadius: 10, border: `1px solid ${LINE}`, overflow: 'hidden' }}>
          <div className="flex items-center" style={{ height: 28, gap: 6, padding: '0 10px', background: BG, borderBottom: `1px solid ${LINE}` }}>
            {['#f04438', '#f79009', '#12b76a'].map((c) => <span key={c} style={{ width: 7, height: 7, borderRadius: 4, background: c, opacity: 0.7 }} />)}
            <span className="flex flex-1 items-center truncate" style={{ gap: 4, marginLeft: 6, fontSize: 11, color: SUB }}><Icon name="Lock" size={10} />{url}</span>
          </div>
          <div className="relative" style={{ height: 112, background: 'linear-gradient(135deg,#fff7ed,#ffedd5)' }}>
            <div className="absolute" style={{ left: 12, top: 12, width: 92, height: 88, borderRadius: 8, overflow: 'hidden' }}><Scene palette="desert" shape="dunes" /></div>
            <div className="absolute flex flex-col" style={{ left: 116, top: 14, right: 12, gap: 6 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#7c2d12' }}>Osteria Lupa</span>
              <span style={{ fontSize: 11, color: '#9a3412' }}>Thu, Oct 29 · 2 guests</span>
              <span className="flex" style={{ gap: 5 }}>
                {['7:00', '7:30', '8:15'].map((t, i) => <span key={t} style={{ fontSize: 11, padding: '3px 7px', borderRadius: 6, background: i === 1 ? '#c2410c' : '#fff', color: i === 1 ? '#fff' : '#9a3412', border: '1px solid #fed7aa', fontWeight: 600, outline: i === 1 ? `2px solid ${alpha(accent, 0.5)}` : undefined, outlineOffset: 2 }}>{t}</span>)}
              </span>
            </div>
            <span className="absolute" style={{ left: 214, top: 78, color: INK }}><Icon name="MousePointer2" size={18} fill="#fff" /></span>
          </div>
        </div>
        <div className="flex" style={{ gap: 8 }}>
          <Btn bg="#fff" color={INK} border="#d0d5dd" icon="Hand">Take over</Btn>
          <Btn bg="#fff" color={INK} border="#d0d5dd" icon="Pause">Pause</Btn>
        </div>
      </div>
    );
  }

  if (kind === 'computer') {
    return (
      <div data-m-root style={root(platform, w, { background: '#0f1115', color: '#f4f4f5', borderRadius: 16, boxShadow: sh, padding: 14, display: 'grid', gridTemplateColumns: 'minmax(0, 1.25fr) minmax(0, 1fr)', gap: 14, border: '1px solid rgba(255,255,255,0.08)' })}>
        <div data-m="screen" className="relative overflow-hidden" style={{ borderRadius: 10, background: 'linear-gradient(160deg,#1e3a5f,#4c1d95)', minHeight: 230 }}>
          <div className="absolute" style={{ left: 12, top: 14, right: 12, bottom: 30, borderRadius: 8, background: '#fff', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.35)' }}>
            <div className="flex items-center" style={{ height: 18, gap: 4, padding: '0 6px', background: '#f2f4f7' }}>{['#f04438', '#f79009', '#12b76a'].map((c) => <span key={c} style={{ width: 5, height: 5, borderRadius: 3, background: c }} />)}<span style={{ fontSize: 9, color: SUB, marginLeft: 6 }}>Q3 expenses.xlsx</span></div>
            <div className="grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0,1fr))', fontSize: 9, color: INK }}>
              {['Vendor', 'Date', 'Amount', 'Cat.', 'Figma', '07/02', '$540', 'SaaS', 'Delta', '07/14', '$1,284', 'Travel', 'Notion', '08/01', '$96', 'SaaS', 'Hilton', '08/19', '$712', 'Travel', 'Uber', '09/03', '$48', 'Travel'].map((c, i) => (
                <span key={i} className="truncate" style={{ padding: '3px 4px', borderBottom: `1px solid ${LINE}`, borderRight: `1px solid ${LINE}`, fontWeight: i < 4 ? 700 : 400, background: i >= 16 && i < 20 ? alpha('#3b82f6', 0.15) : undefined }}>{c}</span>
              ))}
            </div>
          </div>
          <span className="absolute" style={{ left: 104, top: 128 }}>
            <span className="absolute" style={{ left: -10, top: -10, width: 22, height: 22, borderRadius: 11, border: '2px solid #60a5fa', opacity: 0.8 }} />
            <Icon name="MousePointer2" size={18} fill="#fff" color="#000" />
          </span>
          <div className="absolute flex items-center" style={{ left: 8, right: 8, bottom: 6, gap: 6, fontSize: 10.5, color: 'rgba(255,255,255,0.85)' }}><span style={{ width: 6, height: 6, borderRadius: 3, background: '#ef4444' }} />Agent is controlling this desktop</div>
        </div>
        <div className="flex min-w-0 flex-col" style={{ gap: 10 }}>
          <div className="flex items-center" style={{ gap: 8 }}><Spark size={16} from="#60a5fa" to="#c084fc" /><span className="truncate" style={{ fontSize: 13, fontWeight: 600 }}>{title}</span></div>
          <div className="flex flex-col" style={{ gap: 7 }}>
            {steps.map((s, i) => {
              const st = state(i);
              return (
                <div key={i} className="flex items-start" style={{ gap: 7, fontSize: 12, lineHeight: 1.35, color: st === 'pending' ? '#71717a' : st === 'running' ? '#fff' : '#a1a1aa' }}>
                  <span style={{ marginTop: 1 }}>{st === 'done' ? <Icon name="Check" size={12} strokeWidth={3} color="#4ade80" /> : st === 'running' ? <Icon name="LoaderCircle" size={12} color="#60a5fa" strokeWidth={2.6} /> : <Icon name="Circle" size={12} />}</span>
                  <span className="min-w-0">{s}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-auto flex" style={{ gap: 6 }}>
            <Btn bg="#fff" color="#0f1115" h={30} px={10} size={12}>Take over</Btn>
            <Btn bg="rgba(255,255,255,0.08)" color="#f4f4f5" h={30} px={10} size={12}>Stop</Btn>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-live') {
    const total = steps.length;
    return (
      <div data-m-root style={root(platform, w, { height: num(spec, 'height', 420), borderRadius: 40, overflow: 'hidden', boxShadow: sh, position: 'relative', color: '#fff', background: 'linear-gradient(170deg,#0f3d3e 0%,#1d6f6a 45%,#e9a46b 100%)' })}>
        <div className="flex justify-center" style={{ paddingTop: 11 }}>
          <span data-m="island" className="flex items-center" style={{ height: 36, width: 196, borderRadius: 18, background: '#000', padding: '0 12px', gap: 8 }}>
            <Spark size={14} from="#5ac8fa" to="#af52de" />
            <span className="flex-1" />
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden><circle cx="9" cy="9" r="7" stroke="rgba(255,255,255,0.2)" strokeWidth="2.5" fill="none" /><circle cx="9" cy="9" r="7" stroke="#34c759" strokeWidth="2.5" fill="none" strokeDasharray={`${(44 * (cur + 0.5)) / total} 44`} transform="rotate(-90 9 9)" strokeLinecap="round" /></svg>
          </span>
        </div>
        <div className="flex flex-col items-center" style={{ paddingTop: 22 }}>
          <span style={{ fontSize: 17, fontWeight: 600, opacity: 0.85 }}>Tuesday, October 27</span>
          <span style={{ fontSize: 84, fontWeight: 600, lineHeight: 1, letterSpacing: -2 }}>9:41</span>
        </div>
        <div data-m="live-activity" className="absolute flex flex-col" style={{ left: 12, right: 12, bottom: 18, ...DGLASS, borderRadius: 26, padding: 16, gap: 12 }}>
          <div className="flex items-center" style={{ gap: 10 }}>
            <span className="grid place-items-center" style={{ width: 34, height: 34, borderRadius: 9, background: 'linear-gradient(135deg,#5ac8fa,#af52de)' }}><Spark size={18} from="#fff" to="#fff" /></span>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate" style={{ fontSize: 15, fontWeight: 600 }}>{title}</span>
              <span className="truncate" style={{ fontSize: 13, color: 'rgba(235,235,245,0.7)' }}>Step {cur + 1} of {total} · {steps[cur] ?? ''}</span>
            </div>
            <span style={{ fontSize: 15, fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: '#34c759' }}>{elapsed}</span>
          </div>
          <div className="flex" style={{ gap: 4 }}>
            {steps.map((_, i) => <span key={i} className="flex-1" style={{ height: 5, borderRadius: 3, background: i < cur ? '#34c759' : i === cur ? 'linear-gradient(90deg,#34c759 55%, rgba(255,255,255,0.25) 55%)' : 'rgba(255,255,255,0.25)' }} />)}
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-sheet') {
    return (
      <div data-m-root style={root(platform, w, { background: IBG, borderRadius: 24, overflow: 'hidden', boxShadow: sh })}>
        <div className="flex justify-center" style={{ paddingTop: 6 }}><span style={{ width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)' }} /></div>
        <div className="relative flex items-center justify-between" style={{ height: 52, padding: '0 16px', fontSize: 17 }}>
          <span className="grid place-items-center" style={{ ...GLASS, width: 36, height: 36, borderRadius: 18, color: '#000' }}><Icon name="X" size={18} /></span>
          <span className="absolute" style={{ left: '50%', transform: 'translateX(-50%)', fontWeight: 600 }}>{title}</span>
          <span style={{ color: accent }}>{secondary}</span>
        </div>
        <div style={{ padding: '4px 16px 0', fontSize: 15, color: ISUB, lineHeight: 1.35 }}>{goal}</div>
        <div className="flex flex-col overflow-hidden" style={{ margin: '12px 16px 0', borderRadius: 12, background: '#fff' }}>
          {steps.map((s, i) => (
            <div key={i} className="relative flex items-center" style={{ minHeight: 48, padding: '0 16px', gap: 12 }}>
              <span className="grid shrink-0 place-items-center" style={{ width: 26, height: 26, borderRadius: 13, background: alpha(accent, 0.12), color: accent, fontSize: 14, fontWeight: 600 }}>{i + 1}</span>
              <span className="min-w-0 flex-1" style={{ fontSize: 17, lineHeight: 1.25, padding: '10px 0' }}>{s}</span>
              {times[i] && <span style={{ fontSize: 15, color: ISUB }}>{times[i]}</span>}
              {i < steps.length - 1 && <span className="absolute" style={{ left: 54, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
            </div>
          ))}
        </div>
        <div style={{ padding: '8px 32px 0', fontSize: 13, color: ISUB }}>{str(spec, 'footer', 'Nova will ask before paying or sending anything.')}</div>
        <div style={{ padding: '16px 16px 24px' }}>
          <span data-m="approve" className="flex items-center justify-center" style={{ height: 52, borderRadius: 26, background: accent, color: '#fff', fontSize: 17, fontWeight: 600, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35), 0 6px 16px ' + alpha(accent, 0.35) }}>{primary}</span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-approval') {
    const rows = pipes(spec, 'rows');
    return (
      <div data-m-root style={root(platform, w, { background: '#fff', borderRadius: 24, overflow: 'hidden', boxShadow: sh, padding: 16, display: 'flex', flexDirection: 'column', gap: 12 })}>
        <div className="flex flex-col" style={{ gap: 6 }}>
          {steps.slice(0, Math.max(0, cur)).map((s) => (
            <span key={s} className="flex items-center" style={{ gap: 8, fontSize: 15, color: ISUB }}><Icon name="Check" size={15} strokeWidth={2.6} color="#34c759" />{s}</span>
          ))}
        </div>
        <div data-m="approval" className="flex flex-col" style={{ borderRadius: 18, background: IBG, padding: 14, gap: 10 }}>
          <span className="flex items-center" style={{ gap: 8, fontSize: 13, fontWeight: 600, color: '#ff9500' }}><Icon name="Hand" size={15} />NEEDS YOUR OK</span>
          <span style={{ fontSize: 17, fontWeight: 600, lineHeight: 1.3 }}>{title}</span>
          <div className="flex flex-col overflow-hidden" style={{ borderRadius: 12, background: '#fff' }}>
            {rows.map((r, i) => {
              const [k, v] = r.split('=');
              return (
                <div key={i} className="relative flex items-center justify-between" style={{ height: 44, padding: '0 14px', fontSize: 15 }}>
                  <span style={{ color: ISUB }}>{k}</span>
                  <span style={{ fontWeight: i === rows.length - 1 ? 600 : 400 }}>{v}</span>
                  {i < rows.length - 1 && <span className="absolute" style={{ left: 14, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
                </div>
              );
            })}
          </div>
          <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 8 }}>
            <span className="flex items-center justify-center" style={{ height: 44, borderRadius: 22, background: IFILL, color: accent, fontSize: 17, fontWeight: 600 }}>{secondary}</span>
            <span data-m="approve" className="flex items-center justify-center" style={{ height: 44, borderRadius: 22, background: accent, color: '#fff', fontSize: 17, fontWeight: 600 }}>{primary}</span>
          </div>
        </div>
        <span style={{ fontSize: 13, color: ISUB, textAlign: 'center' }}>Paused {elapsed} · {steps.length - cur} steps left</span>
      </div>
    );
  }

  if (kind === 'm3-progress') {
    const W = w - 48;
    const pct = (cur + 0.5) / Math.max(1, steps.length);
    return (
      <div data-m-root style={root(platform, w, { background: SURF, borderRadius: 28, boxShadow: sh, padding: 24, display: 'flex', flexDirection: 'column', gap: 16 })}>
        <span style={{ fontSize: 14, color: accent, fontWeight: 500 }}>Step {cur + 1} of {steps.length} · {elapsed}</span>
        <span style={{ fontSize: 28, lineHeight: '36px', color: ON, fontWeight: 500 }}>{title}</span>
        <svg data-m="wavy-progress" width={W} height="14" viewBox={`0 0 ${W} 14`} aria-hidden>
          <path d={wavePath(Math.round(W * pct), 3, 20, 7)} fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" />
          <line x1={Math.round(W * pct) + 8} y1="7" x2={W - 2} y2="7" stroke={SEC} strokeWidth="4" strokeLinecap="round" />
        </svg>
        <div className="flex flex-col" style={{ gap: 4 }}>
          {steps.map((s, i) => {
            const st = state(i);
            return (
              <div key={i} className="flex items-center" style={{ gap: 14, minHeight: 44, padding: '0 12px', borderRadius: st === 'running' ? 16 : 0, background: st === 'running' ? SC : undefined }}>
                <span className="grid place-items-center" style={{ width: 28, height: 28, borderRadius: st === 'done' ? 14 : 9, background: st === 'done' ? accent : st === 'running' ? PC : 'transparent', border: st === 'pending' ? `1.5px solid ${OUTV}` : undefined, color: st === 'done' ? '#fff' : ONPC }}>
                  {st === 'done' ? <Icon name="Check" size={16} strokeWidth={3} /> : st === 'running' ? <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden><path d={blobPath(8, 7, 1.2, 9, 9)} fill={accent} /></svg> : null}
                </span>
                <span className="min-w-0 flex-1 truncate" style={{ fontSize: 16, color: st === 'pending' ? ONV : ON, fontWeight: st === 'running' ? 500 : 400 }}>{s}</span>
                {times[i] && <span style={{ fontSize: 13, color: ONV }}>{times[i]}</span>}
              </div>
            );
          })}
        </div>
        <div className="flex" style={{ gap: 8 }}>
          <span className="flex items-center" style={{ height: 48, padding: '0 24px', borderRadius: 24, background: SEC, color: '#1d192b', fontSize: 16, fontWeight: 500, gap: 8 }}><Icon name="Hand" size={18} />{primary}</span>
          <span className="flex items-center" style={{ height: 48, padding: '0 24px', borderRadius: 16, border: `1px solid ${OUTV}`, color: ONV, fontSize: 16, fontWeight: 500 }}>{secondary}</span>
        </div>
      </div>
    );
  }

  if (kind === 'm3-notif') {
    return (
      <div data-m-root style={root(platform, w, { background: '#e6e0e9', borderRadius: 28, boxShadow: sh, padding: 12, display: 'flex', flexDirection: 'column', gap: 4 })}>
        <div data-m="notification" className="flex flex-col" style={{ background: SURF, borderRadius: '24px 24px 6px 6px', padding: 16, gap: 10 }}>
          <div className="flex items-center" style={{ gap: 8, fontSize: 12, color: ONV }}>
            <span className="grid place-items-center" style={{ width: 20, height: 20, borderRadius: 10, background: accent }}><Spark size={11} from="#fff" to="#fff" /></span>
            <span>{str(spec, 'app', 'Nova')} · {elapsed}</span>
            <Icon name="ChevronDown" size={14} className="ml-auto" />
          </div>
          <span style={{ fontSize: 16, color: ON, fontWeight: 500 }}>{title}</span>
          <span style={{ fontSize: 14, color: ONV }}>{steps[cur] ?? goal}</span>
          <span className="flex" style={{ height: 4, borderRadius: 2, background: SEC, overflow: 'hidden' }}><span style={{ width: `${((cur + 0.5) / Math.max(1, steps.length)) * 100}%`, background: accent, borderRadius: 2 }} /></span>
          <div className="flex" style={{ gap: 8 }}>
            {[secondary, primary].map((b) => <span key={b} style={{ height: 32, padding: '0 14px', borderRadius: 16, background: SC, fontSize: 14, fontWeight: 500, color: accent, display: 'inline-flex', alignItems: 'center' }}>{b}</span>)}
          </div>
        </div>
        <div className="flex items-center" style={{ background: SURF, borderRadius: '6px 6px 24px 24px', padding: '14px 16px', gap: 12 }}>
          <span className="grid place-items-center" style={{ width: 32, height: 32, borderRadius: 16, background: '#d0bcff' }}><Icon name="Calendar" size={16} color={ONPC} /></span>
          <div className="flex min-w-0 flex-col"><span style={{ fontSize: 14, color: ON }}>Design review</span><span className="truncate" style={{ fontSize: 13, color: ONV }}>Today 4:00 PM · Studio 3</span></div>
        </div>
      </div>
    );
  }

  if (kind === 'm3-plan') {
    return (
      <div data-m-root style={root(platform, w, { background: SC, borderRadius: 24, boxShadow: sh, padding: 20, display: 'flex', flexDirection: 'column', gap: 14 })}>
        <div className="flex items-center" style={{ gap: 10 }}>
          <Spark size={20} from="#4285f4" mid="#9b72cb" to="#d96570" />
          <span style={{ fontSize: 16, color: ON, fontWeight: 500 }}>{title}</span>
          <span className="ml-auto" style={{ fontSize: 12, color: ONV, padding: '4px 10px', borderRadius: 8, border: `1px solid ${OUTV}` }}>{elapsed}</span>
        </div>
        {goal && <span style={{ fontSize: 14, color: ONV, lineHeight: '20px' }}>{goal}</span>}
        <div className="flex flex-col" style={{ background: SURF, borderRadius: 16, padding: '6px 0' }}>
          {steps.map((s, i) => (
            <div key={i} className="flex items-center" style={{ gap: 14, minHeight: 48, padding: '0 16px' }}>
              <span className="grid shrink-0 place-items-center" style={{ width: 28, height: 28, borderRadius: i % 2 ? 9 : 14, background: PC, color: ONPC, fontSize: 13, fontWeight: 600 }}>{i + 1}</span>
              <span className="min-w-0 flex-1" style={{ fontSize: 15, color: ON, lineHeight: '20px' }}>{s}</span>
              {times[i] && <span style={{ fontSize: 12, color: ONV }}>{times[i]}</span>}
            </div>
          ))}
        </div>
        <div className="flex justify-end" style={{ gap: 8 }}>
          <span className="flex items-center" style={{ height: 40, padding: '0 20px', borderRadius: 20, border: `1px solid ${OUT}`, color: accent, fontSize: 14, fontWeight: 500, gap: 6 }}><Icon name="Pencil" size={16} />{secondary}</span>
          <span data-m="approve" className="flex items-center" style={{ height: 40, padding: '0 24px', borderRadius: 20, background: accent, color: '#fff', fontSize: 14, fontWeight: 500 }}>{primary}</span>
        </div>
      </div>
    );
  }

  // plan (web default)
  return (
    <div data-m-root style={root(platform, w, { background: '#fff', borderRadius: 16, border: `1px solid ${LINE}`, boxShadow: sh, overflow: 'hidden' })}>
      <div className="flex items-center" style={{ gap: 8, padding: '14px 16px 6px' }}>
        <Icon name="ListChecks" size={16} color={accent} />
        <span style={{ fontSize: 14, fontWeight: 600, color: INK }}>{title}</span>
        <span style={{ fontSize: 12, color: SUB }}>· {steps.length} steps</span>
        <span className="ml-auto flex items-center" style={{ gap: 4, fontSize: 12, color: SUB }}><Icon name="Clock" size={12} />{elapsed}</span>
      </div>
      {goal && <div style={{ padding: '0 16px 8px', fontSize: 13, color: SUB, lineHeight: 1.5 }}>{goal}</div>}
      <div style={{ padding: '0 8px 10px' }}><WebSteps numbered /></div>
      <div className="flex items-center" style={{ gap: 8, padding: '12px 16px', borderTop: `1px solid ${LINE}`, background: BG }}>
        <span style={{ fontSize: 12, color: SUB }}>{str(spec, 'footer', 'Runs in a sandboxed browser')}</span>
        <span className="flex-1" />
        <Btn bg="#fff" color={INK} border="#d0d5dd">{secondary}</Btn>
        <Btn bg={accent} color="#fff">{primary}<Kbd>⌘↵</Kbd></Btn>
      </div>
    </div>
  );
}

/* ================================================================== */
/* 4. Generated images                                                 */
/* ================================================================== */

/**
 * ai-image-grid kinds: grid · studio · generating (web) · ios-grid · ios-playground · ios-ratio (iOS) ·
 * m3-grid · m3-expressive · m3-sheet (Android).
 * Keys: prompt, images (| of palette:shape — palettes dusk/ocean/forest/neon/desert/aurora/bloom/mint,
 * shapes mountains/sea/dunes/city/aurora/bloom), selected, ratios (|), ratio (index), model, progress
 * (0–100 for the still-rendering last tile, 0 = all done), styles (|), accent, width, shadow.
 */
export function AiImageGridR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'grid');
  const prompt = str(spec, 'prompt');
  const imgs = pipes(spec, 'images').map((s) => s.split(':'));
  const sel = num(spec, 'selected', -1);
  const ratios = pipes(spec, 'ratios');
  const ratio = num(spec, 'ratio', 0);
  const model = str(spec, 'model', 'Lumen Image 3');
  const progress = num(spec, 'progress', 0);
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#7a5af8');
  const sh = shadow(spec);
  const w = num(spec, 'width', platform === 'web' ? 440 : 360);
  const aspect = (() => {
    const r = ratios[ratio] ?? '1:1';
    const [a, b] = r.split(':').map(Number);
    return a && b ? `${a} / ${b}` : '1 / 1';
  })();

  const Tile = ({ i, r = 12, children }: { i: number; r?: number; children?: ReactNode }) => {
    const [pal, shp] = imgs[i] ?? ['dusk', 'mountains'];
    const rendering = progress > 0 && i === imgs.length - 1;
    return (
      <div data-m="tile" className="relative overflow-hidden" style={{ aspectRatio: aspect, borderRadius: r, outline: i === sel ? `3px solid ${accent}` : undefined, outlineOffset: i === sel ? 2 : undefined }}>
        <Scene palette={pal} shape={shp} blur={rendering ? 6 : 0} />
        {rendering && (
          <div className="absolute inset-0 grid place-items-center" style={{ background: 'rgba(16,24,40,0.25)' }}>
            <span className="flex flex-col items-center" style={{ gap: 6, color: '#fff', fontSize: 13, fontWeight: 600 }}>
              <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden><circle cx="17" cy="17" r="14" stroke="rgba(255,255,255,0.3)" strokeWidth="3" fill="none" /><circle cx="17" cy="17" r="14" stroke="#fff" strokeWidth="3" fill="none" strokeDasharray={`${(88 * progress) / 100} 88`} strokeLinecap="round" transform="rotate(-90 17 17)" /></svg>
              {progress}%
            </span>
          </div>
        )}
        {children}
      </div>
    );
  };
  const Grid = ({ gap = 8, r = 12 }: { gap?: number; r?: number }) => (
    <div data-m="grid" className="grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap }}>
      {imgs.slice(0, 4).map((_, i) => <Tile key={i} i={i} r={r} />)}
    </div>
  );
  const RatioChips = ({ dark, ios, m3 }: { dark?: boolean; ios?: boolean; m3?: boolean }) => (
    <div data-m="ratios" className="flex flex-wrap" style={{ gap: 6 }}>
      {ratios.map((r, i) => (
        <span key={r} className="inline-flex items-center" style={{ height: m3 ? 32 : 28, padding: '0 10px', gap: 5, borderRadius: m3 ? 8 : ios ? 14 : 7, fontSize: 13, fontWeight: 500, background: i === ratio ? (m3 ? SEC : dark ? '#fff' : ios ? '#000' : INK) : m3 ? 'transparent' : dark ? 'rgba(255,255,255,0.06)' : ios ? IFILL : '#fff', color: i === ratio ? (m3 ? '#1d192b' : dark ? '#000' : '#fff') : dark ? '#d4d4d8' : m3 ? ONV : ios ? '#000' : INK, border: m3 && i !== ratio ? `1px solid ${OUTV}` : !ios && !m3 && !dark && i !== ratio ? `1px solid ${LINE}` : undefined }}>
          {m3 && i === ratio && <Icon name="Check" size={14} />}
          <span style={{ width: r === '16:9' ? 13 : r === '9:16' || r === '4:5' || r === '3:4' ? 8 : 10, height: r === '16:9' ? 8 : r === '9:16' || r === '4:5' || r === '3:4' ? 12 : 10, border: '1.5px solid currentColor', borderRadius: 2 }} />
          {r}
        </span>
      ))}
    </div>
  );

  if (kind === 'studio') {
    return (
      <div data-m-root style={root(platform, w, { background: '#111113', color: '#f4f4f5', borderRadius: 18, boxShadow: sh, padding: 16, display: 'flex', flexDirection: 'column', gap: 12, border: '1px solid rgba(255,255,255,0.08)' })}>
        <div className="flex items-start" style={{ gap: 10 }}>
          <Avatar label="KS" color="#3f3f46" size={26} />
          <div className="flex min-w-0 flex-col" style={{ gap: 4 }}>
            <span style={{ fontSize: 14, lineHeight: 1.45 }}>{prompt}</span>
            <span style={{ fontSize: 12, color: '#71717a' }}>{model} · {ratios[ratio]} · seed 41827</span>
          </div>
        </div>
        <Grid gap={6} r={8} />
        <div className="grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 6 }}>
          {['U1', 'U2', 'U3', 'U4', 'V1', 'V2', 'V3', 'V4'].map((b, i) => (
            <span key={b} className="flex items-center justify-center" style={{ height: 30, borderRadius: 7, fontSize: 12, fontWeight: 600, background: i === sel || i === sel + 4 ? accent : 'rgba(255,255,255,0.07)', color: '#fff', gap: 4 }}>
              <Icon name={i < 4 ? 'Maximize2' : 'Shuffle'} size={12} />{b}
            </span>
          ))}
        </div>
        <span style={{ fontSize: 12, color: '#71717a' }}>U = upscale ×2 · V = variations of that image</span>
      </div>
    );
  }

  if (kind === 'ios-grid' || kind === 'ios-ratio') {
    const ratioK = kind === 'ios-ratio';
    return (
      <div data-m-root style={root(platform, w, { background: '#fff', borderRadius: 32, overflow: 'hidden', boxShadow: sh, position: 'relative', paddingBottom: 92 })}>
        <IosStatus />
        <div className="flex flex-col" style={{ padding: '4px 16px', gap: 12 }}>
          <div className="self-end" style={{ maxWidth: '84%', background: accent, color: '#fff', fontSize: 17, lineHeight: 1.3, padding: '8px 13px', borderRadius: 19 }}>{prompt}</div>
          {ratioK && <RatioChips ios />}
          <Grid gap={4} r={ratioK ? 10 : 14} />
          <span style={{ fontSize: 13, color: ISUB }}>{model} · Generated just now</span>
        </div>
        <div className="absolute flex items-center justify-center" style={{ left: 0, right: 0, bottom: 22, gap: 8 }}>
          <span data-m="toolbar" className="flex items-center" style={{ ...GLASS, height: 52, borderRadius: 26, padding: '0 6px', gap: 2 }}>
            {[['Shuffle', 'Vary'], ['Maximize2', 'Upscale'], ['Download', 'Save']].map(([ic, l]) => (
              <span key={l} className="flex items-center" style={{ height: 40, padding: '0 12px', gap: 6, borderRadius: 20, fontSize: 15, fontWeight: 500, color: '#000' }}><Icon name={ic} size={17} />{l}</span>
            ))}
          </span>
          <span className="grid place-items-center" style={{ ...GLASS, width: 52, height: 52, borderRadius: 26, color: '#000' }}><Icon name="Share" size={19} /></span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-playground') {
    const styles = pipes(spec, 'styles');
    const [pal, shp] = imgs[Math.max(0, sel)] ?? ['bloom', 'bloom'];
    return (
      <div data-m-root style={root(platform, w, { height: num(spec, 'height', 640), borderRadius: 40, overflow: 'hidden', boxShadow: sh, position: 'relative', background: 'linear-gradient(180deg,#f5f0ff,#fff6ea)' })}>
        <IosStatus />
        <div className="flex items-center justify-between" style={{ padding: '0 16px', height: 44 }}>
          <span style={{ ...GLASS, height: 36, padding: '0 14px', borderRadius: 18, fontSize: 17, display: 'flex', alignItems: 'center' }}>Cancel</span>
          <span style={{ height: 36, padding: '0 16px', borderRadius: 18, fontSize: 17, fontWeight: 600, display: 'flex', alignItems: 'center', background: accent, color: '#fff' }}>Done</span>
        </div>
        <div className="relative" style={{ margin: '18px auto 0', width: w - 80, aspectRatio: '1 / 1', borderRadius: 36, overflow: 'hidden', boxShadow: '0 20px 40px rgba(122,90,248,0.25)' }}>
          <Scene palette={pal} shape={shp} />
        </div>
        <div data-m="thumbs" className="flex justify-center" style={{ gap: 8, marginTop: 14 }}>
          {imgs.slice(0, 4).map(([p2, s2], i) => (
            <span key={i} style={{ width: 44, height: 44, borderRadius: 12, overflow: 'hidden', outline: i === sel ? `2.5px solid ${accent}` : undefined, outlineOffset: 2 }}><Scene palette={p2} shape={s2} /></span>
          ))}
        </div>
        <div className="flex justify-center" style={{ gap: 6, marginTop: 16 }}>
          {styles.map((s, i) => <span key={s} style={{ ...(i === 0 ? { background: '#000', color: '#fff' } : GLASS), height: 32, padding: '0 14px', borderRadius: 16, fontSize: 15, display: 'flex', alignItems: 'center' }}>{s}</span>)}
        </div>
        <div className="absolute flex items-center" style={{ left: 14, right: 14, bottom: 26, ...GLASS, height: 52, borderRadius: 26, padding: '0 8px 0 16px', gap: 10 }}>
          <Spark size={18} from="#5ac8fa" to="#af52de" />
          <span className="min-w-0 flex-1 truncate" style={{ fontSize: 17 }}>{prompt}</span>
          <span className="grid place-items-center" style={{ width: 36, height: 36, borderRadius: 18, background: accent, color: '#fff' }}><Icon name="ArrowUp" size={18} strokeWidth={2.6} /></span>
        </div>
      </div>
    );
  }

  if (kind === 'm3-grid' || kind === 'm3-expressive') {
    const exp = kind === 'm3-expressive';
    return (
      <div data-m-root style={root(platform, w, { background: SURF, borderRadius: 28, boxShadow: sh, padding: 16, display: 'flex', flexDirection: 'column', gap: 14 })}>
        <div style={{ background: SC, borderRadius: 20, padding: '14px 16px', fontSize: 15, lineHeight: '22px', color: ON }}>
          <span className="flex items-center" style={{ gap: 6, fontSize: 12, color: ONV, marginBottom: 4 }}><Spark size={13} from="#4285f4" mid="#9b72cb" to="#d96570" />{model}</span>
          {prompt}
        </div>
        {!exp && <RatioChips m3 />}
        {exp ? (
          <div className="grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6 }}>
            {imgs.slice(0, 4).map((_, i) => <Tile key={i} i={i} r={i === sel ? 48 : [28, 12, 12, 28][i]} />)}
          </div>
        ) : (
          <Grid gap={6} r={16} />
        )}
        <div className="flex flex-wrap" style={{ gap: 8 }}>
          <span className="flex items-center" style={{ height: exp ? 56 : 40, padding: exp ? '0 24px' : '0 16px', borderRadius: exp ? 28 : 20, background: accent, color: '#fff', fontSize: exp ? 16 : 14, fontWeight: 500, gap: 8 }}><Icon name="Download" size={exp ? 22 : 18} />Download</span>
          <span className="flex items-center" style={{ height: exp ? 56 : 40, padding: exp ? '0 20px' : '0 16px', borderRadius: exp ? 16 : 20, background: SEC, color: '#1d192b', fontSize: exp ? 16 : 14, fontWeight: 500, gap: 8 }}><Icon name="Shuffle" size={exp ? 22 : 18} />Variations</span>
          {!exp && <span className="flex items-center" style={{ height: 40, padding: '0 16px', borderRadius: 20, border: `1px solid ${OUTV}`, color: ONV, fontSize: 14, fontWeight: 500, gap: 8 }}><Icon name="Maximize2" size={16} />Upscale</span>}
        </div>
      </div>
    );
  }

  if (kind === 'm3-sheet') {
    const [pal, shp] = imgs[Math.max(0, sel)] ?? ['ocean', 'sea'];
    return (
      <div data-m-root style={root(platform, w, { height: num(spec, 'height', 600), borderRadius: 28, overflow: 'hidden', boxShadow: sh, position: 'relative', background: '#000' })}>
        <div className="absolute inset-0" style={{ opacity: 0.55 }}><Scene palette={pal} shape={shp} /></div>
        <M3Status dark />
        <div data-m="sheet" className="absolute flex flex-col" style={{ left: 0, right: 0, bottom: 0, background: SC, borderRadius: '28px 28px 0 0', padding: '10px 0 20px' }}>
          <span className="self-center" style={{ width: 32, height: 4, borderRadius: 2, background: OUT, opacity: 0.4 }} />
          <div className="flex items-center" style={{ gap: 14, padding: '16px 24px' }}>
            <span style={{ width: 56, height: 56, borderRadius: 14, overflow: 'hidden' }}><Scene palette={pal} shape={shp} /></span>
            <div className="flex min-w-0 flex-col">
              <span className="truncate" style={{ fontSize: 16, color: ON }}>{prompt}</span>
              <span style={{ fontSize: 13, color: ONV }}>{model} · {ratios[ratio] ?? '1:1'} · 2048 px</span>
            </div>
          </div>
          {[['Download', 'Save to Photos'], ['Maximize2', 'Upscale to 4K'], ['Shuffle', 'More like this'], ['Pencil', 'Edit with prompt'], ['Share2', 'Share']].map(([ic, l]) => (
            <div key={l} className="flex items-center" style={{ height: 56, padding: '0 24px', gap: 16, fontSize: 16, color: ON }}><Icon name={ic} size={22} color={ONV} />{l}</div>
          ))}
        </div>
      </div>
    );
  }

  // grid / generating (web)
  const gen = kind === 'generating';
  return (
    <div data-m-root style={root(platform, w, { background: '#fff', borderRadius: 16, border: `1px solid ${LINE}`, boxShadow: sh, padding: 16, display: 'flex', flexDirection: 'column', gap: 12 })}>
      <div className="flex items-start" style={{ gap: 10 }}>
        <span className="grid shrink-0 place-items-center" style={{ width: 28, height: 28, borderRadius: 8, background: alpha(accent, 0.1) }}><Icon name="Image" size={15} color={accent} /></span>
        <div className="flex min-w-0 flex-col" style={{ gap: 3 }}>
          <span style={{ fontSize: 14, lineHeight: 1.45, color: INK }}>{prompt}</span>
          <span style={{ fontSize: 12, color: SUB }}>{gen ? `Generating 4 images · ${model}` : `${model} · 4 images · 6.2s`}</span>
        </div>
      </div>
      <RatioChips />
      <div data-m="grid" className="grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
        {imgs.slice(0, 4).map((_, i) => (
          <Tile key={i} i={i} r={10}>
            {i === sel && !gen && (
              <div className="absolute flex" style={{ right: 6, top: 6, gap: 4 }}>
                {['Shuffle', 'Maximize2', 'Download'].map((ic) => <span key={ic} className="grid place-items-center" style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(8px)', color: INK }}><Icon name={ic} size={14} /></span>)}
              </div>
            )}
          </Tile>
        ))}
      </div>
      <div className="flex items-center" style={{ gap: 8 }}>
        <Btn bg="#fff" color={INK} border="#d0d5dd" icon="RefreshCw">Regenerate</Btn>
        <Btn bg="#fff" color={INK} border="#d0d5dd" icon="Shuffle">Vary</Btn>
        <span className="flex-1" />
        <Btn bg={accent} color="#fff" icon="Download">Download all</Btn>
      </div>
    </div>
  );
}

/* ================================================================== */
/* 5. Inline AI edit                                                   */
/* ================================================================== */

/** Word-level diff (LCS) between two strings. */
function wordDiff(a: string, b: string): { t: string; op: 'same' | 'del' | 'ins' }[] {
  const A = a.split(/(\s+)/).filter(Boolean);
  const B = b.split(/(\s+)/).filter(Boolean);
  const dp = Array.from({ length: A.length + 1 }, () => new Array<number>(B.length + 1).fill(0));
  for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out: { t: string; op: 'same' | 'del' | 'ins' }[] = [];
  let i = 0;
  let j = 0;
  while (i < A.length && j < B.length) {
    if (A[i] === B[j]) { out.push({ t: A[i], op: 'same' }); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) out.push({ t: A[i++], op: 'del' });
    else out.push({ t: B[j++], op: 'ins' });
  }
  while (i < A.length) out.push({ t: A[i++], op: 'del' });
  while (j < B.length) out.push({ t: B[j++], op: 'ins' });
  return out;
}
function Diff({ a, b, del, ins, delBg, insBg }: { a: string; b: string; del: string; ins: string; delBg: string; insBg: string }) {
  return (
    <span data-m="diff">
      {wordDiff(a, b).map((p, k) =>
        p.op === 'same' ? <span key={k}>{p.t}</span> : p.op === 'del' ? <s key={k} style={{ color: del, background: /\S/.test(p.t) ? delBg : undefined, textDecorationThickness: 1.5 }}>{p.t}</s> : <span key={k} style={{ color: ins, background: /\S/.test(p.t) ? insBg : undefined, borderRadius: 3 }}>{p.t}</span>,
      )}
    </span>
  );
}

/**
 * ai-inline-edit kinds: toolbar · diff · code (web) · ios-menu · ios-writing · ios-diff (iOS) ·
 * m3-toolbar · m3-sheet · m3-diff (Android).
 * Keys: docTitle, pre, sel (selected original), rewrite, post, actions (|), instruction, oldCode (|),
 * newCode (|), file, accent, width, height, shadow.
 */
export function AiInlineEditR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'toolbar');
  const docTitle = str(spec, 'docTitle', 'Q4 launch brief');
  const pre = str(spec, 'pre');
  const sel = str(spec, 'sel');
  const rewrite = str(spec, 'rewrite');
  const post = str(spec, 'post');
  const actions = pipes(spec, 'actions');
  const instruction = str(spec, 'instruction');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#2563eb');
  const sh = shadow(spec);
  const w = num(spec, 'width', platform === 'web' ? 440 : 360);
  const ACT_ICON: Record<string, string> = { Rewrite: 'WandSparkles', Shorter: 'Scissors', 'Make shorter': 'Scissors', Shorten: 'Scissors', 'Fix grammar': 'SpellCheck', Proofread: 'SpellCheck', Translate: 'Languages', 'Change tone': 'SlidersHorizontal', Formalize: 'Type', Elaborate: 'Layers', Polish: 'Sparkles', Summarize: 'Quote', Explain: 'Lightbulb', Longer: 'Layers' };

  if (kind === 'code') {
    const oldL = pipes(spec, 'oldCode');
    const newL = pipes(spec, 'newCode');
    const ln = (n: number) => <span style={{ width: 26, color: '#4b5563', textAlign: 'right', paddingRight: 10, flexShrink: 0 }}>{n}</span>;
    return (
      <div data-m-root style={root(platform, w, { background: '#0d1117', color: '#e6edf3', borderRadius: 14, boxShadow: sh, overflow: 'hidden', border: '1px solid #30363d' })}>
        <div className="flex items-center" style={{ height: 34, padding: '0 12px', gap: 8, fontSize: 12, color: '#8b949e', borderBottom: '1px solid #30363d', background: '#010409' }}>
          <Icon name="FileCode" size={13} />{str(spec, 'file', 'checkout.ts')}
        </div>
        <div style={{ margin: 10, borderRadius: 10, background: '#161b22', border: `1px solid ${alpha(accent, 0.6)}`, boxShadow: `0 0 0 3px ${alpha(accent, 0.15)}`, padding: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="flex items-center" style={{ gap: 8, fontSize: 13 }}>
            <Spark size={14} from="#60a5fa" to="#c084fc" />
            <span className="min-w-0 flex-1 truncate">{instruction}</span>
            <Kbd dark>⌘K</Kbd>
          </div>
          <div className="flex items-center" style={{ gap: 6 }}>
            <Btn bg={accent} color="#fff" h={26} px={10} size={12}>Accept <Kbd>⌘↵</Kbd></Btn>
            <Btn bg="rgba(255,255,255,0.06)" color="#e6edf3" h={26} px={10} size={12}>Reject</Btn>
            <span className="ml-auto" style={{ fontSize: 11, color: '#8b949e' }}>+{newL.length} −{oldL.length}</span>
          </div>
        </div>
        <div data-m="code-diff" style={{ fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 12, lineHeight: '20px', paddingBottom: 10 }}>
          {oldL.map((l, i) => <div key={`o${i}`} className="flex" style={{ background: 'rgba(248,81,73,0.13)', whiteSpace: 'pre' }}>{ln(12 + i)}<span style={{ color: '#f85149', width: 14 }}>-</span><span className="truncate" style={{ color: '#ffa198' }}>{l}</span></div>)}
          {newL.map((l, i) => <div key={`n${i}`} className="flex" style={{ background: 'rgba(63,185,80,0.13)', whiteSpace: 'pre' }}>{ln(12 + i)}<span style={{ color: '#3fb950', width: 14 }}>+</span><span className="truncate" style={{ color: '#aff5b4' }}>{l}</span></div>)}
        </div>
      </div>
    );
  }

  if (kind === 'diff') {
    return (
      <div data-m-root style={root(platform, w, { background: '#fff', borderRadius: 14, border: `1px solid ${LINE}`, boxShadow: sh, padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: 14 })}>
        <span style={{ fontSize: 20, fontWeight: 700, color: INK, letterSpacing: -0.3 }}>{docTitle}</span>
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.65, color: '#344054' }}>
          {pre} <span style={{ background: alpha(accent, 0.06), borderRadius: 4, boxShadow: `inset 2px 0 0 ${accent}`, padding: '1px 3px' }}><Diff a={sel} b={rewrite} del="#b42318" ins="#067647" delBg="#fef3f2" insBg="#ecfdf3" /></span> {post}
        </p>
        <div data-m="review-bar" className="flex items-center" style={{ gap: 8, padding: 8, borderRadius: 12, background: '#fff', border: `1px solid ${LINE}`, boxShadow: '0 12px 16px -4px rgba(16,24,40,0.10)' }}>
          <Spark size={15} from={accent} to="#c026d3" />
          <span className="min-w-0 flex-1 truncate" style={{ fontSize: 13, color: SUB }}>{instruction}</span>
          <Btn bg="#fff" color={INK} border="#d0d5dd" h={30} px={10} size={12}>Reject <Kbd>Esc</Kbd></Btn>
          <Btn bg={INK} color="#fff" h={30} px={10} size={12}>Accept <Kbd>Tab</Kbd></Btn>
        </div>
      </div>
    );
  }

  if (kind === 'ios-menu' || kind === 'ios-writing' || kind === 'ios-diff') {
    const H = num(spec, 'height', kind === 'ios-menu' ? 360 : 620);
    const textBlock = (
      <p style={{ margin: 0, fontSize: 17, lineHeight: 1.45, color: '#000' }}>
        {pre}{' '}
        {kind === 'ios-diff' ? <Diff a={sel} b={rewrite} del="#ff3b30" ins="#000" delBg="transparent" insBg="rgba(255,204,0,0.35)" /> : (
          <span className="relative" style={{ background: alpha(accent, 0.2) }}>
            <span className="absolute" style={{ left: -1, top: -4, width: 2, bottom: 0, background: accent }}><span className="absolute" style={{ left: -4, top: -6, width: 10, height: 10, borderRadius: 5, background: accent }} /></span>
            {sel}
            <span className="absolute" style={{ right: -1, top: 0, width: 2, bottom: -4, background: accent }}><span className="absolute" style={{ left: -4, bottom: -6, width: 10, height: 10, borderRadius: 5, background: accent }} /></span>
          </span>
        )}{' '}
        {post}
      </p>
    );
    return (
      <div data-m-root style={root(platform, w, { height: H, background: '#fff', borderRadius: 32, overflow: 'hidden', boxShadow: sh, position: 'relative' })}>
        <div className="flex items-center justify-between" style={{ height: 52, padding: '0 16px', color: '#e0a100', fontSize: 17 }}>
          <span className="flex items-center" style={{ gap: 2 }}><Icon name="ChevronLeft" size={24} strokeWidth={2.4} />Notes</span>
          <span style={{ fontWeight: 600 }}>Done</span>
        </div>
        <div style={{ padding: kind === 'ios-menu' ? '70px 20px 0' : '6px 20px 0' }}>
          <span style={{ display: 'block', fontSize: 28, fontWeight: 700, marginBottom: 8 }}>{docTitle}</span>
          {textBlock}
        </div>
        {kind === 'ios-menu' && (
          <div data-m="edit-menu" className="absolute flex items-center" style={{ left: 16, top: 62, height: 40, borderRadius: 20, ...DGLASS, background: 'rgba(30,30,32,0.82)', color: '#fff', fontSize: 15, padding: '0 4px' }}>
            {['Cut', 'Copy'].map((a) => <span key={a} style={{ padding: '0 11px' }}>{a}</span>)}
            <span style={{ width: 0.5, height: 22, background: 'rgba(255,255,255,0.25)' }} />
            {actions.map((a, i) => (
              <span key={a} className="flex items-center" style={{ padding: '0 11px', gap: 5, whiteSpace: 'nowrap' }}>{i === 0 && <Spark size={13} from="#5ac8fa" to="#ff9ff3" />}{a}</span>
            ))}
            <Icon name="ChevronRight" size={16} style={{ marginRight: 6, opacity: 0.6 }} />
          </div>
        )}
        {kind === 'ios-writing' && (
          <div data-m="writing-tools" className="absolute flex flex-col" style={{ left: 8, right: 8, bottom: 8, ...GLASS, background: 'rgba(246,246,248,0.78)', borderRadius: 36, padding: '16px 16px 22px', gap: 12 }}>
            <div className="flex items-center" style={{ ...GLASS, background: 'rgba(255,255,255,0.8)', height: 44, borderRadius: 22, padding: '0 14px', gap: 8, fontSize: 17, color: 'rgba(60,60,67,0.45)' }}>
              <Spark size={16} from="#5ac8fa" to="#ff9ff3" mid="#af52de" />Describe your change
            </div>
            <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 8 }}>
              {[['SpellCheck', 'Proofread'], ['RefreshCw', 'Rewrite']].map(([ic, l]) => <span key={l} className="flex items-center justify-center" style={{ height: 48, borderRadius: 16, background: '#fff', gap: 8, fontSize: 15, fontWeight: 500 }}><Icon name={ic} size={18} color={accent} />{l}</span>)}
            </div>
            <div className="flex flex-col overflow-hidden" style={{ borderRadius: 16, background: '#fff' }}>
              {actions.map((a, i) => (
                <div key={a} className="relative flex items-center" style={{ height: 44, padding: '0 14px', gap: 12, fontSize: 17 }}>
                  <Icon name={['Smile', 'Briefcase', 'AlignLeft', 'Quote', 'List', 'Table'][i] ?? 'Sparkles'} size={18} color={ISUB} />{a}
                  {i < actions.length - 1 && <span className="absolute" style={{ left: 44, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
                </div>
              ))}
            </div>
          </div>
        )}
        {kind === 'ios-diff' && (
          <div className="absolute flex flex-col items-center" style={{ left: 0, right: 0, bottom: 20, gap: 10 }}>
            <span style={{ fontSize: 13, color: ISUB }}>{instruction}</span>
            <span data-m="review-bar" className="flex items-center" style={{ ...GLASS, height: 52, borderRadius: 26, padding: '0 6px', gap: 2 }}>
              <span className="grid place-items-center" style={{ width: 40, height: 40, color: '#000' }}><Icon name="ChevronLeft" size={20} /></span>
              <span style={{ fontSize: 15, color: ISUB, padding: '0 4px' }}>1 of 3</span>
              <span className="grid place-items-center" style={{ width: 40, height: 40, color: '#000' }}><Icon name="ChevronRight" size={20} /></span>
              <span style={{ height: 40, padding: '0 14px', borderRadius: 20, fontSize: 15, display: 'flex', alignItems: 'center', color: '#000' }}>Original</span>
              <span style={{ height: 40, padding: '0 16px', borderRadius: 20, fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center', background: accent, color: '#fff' }}>Done</span>
            </span>
          </div>
        )}
      </div>
    );
  }

  if (kind === 'm3-toolbar') {
    return (
      <div data-m-root style={root(platform, w, { height: num(spec, 'height', 380), background: SURF, borderRadius: 28, overflow: 'hidden', boxShadow: sh, position: 'relative', padding: '20px 20px 0' })}>
        <span style={{ display: 'block', fontSize: 22, color: ON, marginBottom: 10 }}>{docTitle}</span>
        <p style={{ margin: 0, fontSize: 16, lineHeight: '26px', color: ONV }}>
          {pre} <span style={{ background: alpha(accent, 0.22), color: ON, borderRadius: 2 }}>{sel}</span> {post}
        </p>
        <div data-m="floating-toolbar" className="absolute flex items-center" style={{ left: 16, right: 16, bottom: 24, height: 64, borderRadius: 32, background: PC, padding: '0 8px', gap: 4, boxShadow: '0 6px 12px rgba(0,0,0,0.15)' }}>
          <span className="flex items-center" style={{ height: 48, padding: '0 16px', borderRadius: 24, background: accent, color: '#fff', gap: 8, fontSize: 15, fontWeight: 500 }}><Spark size={16} from="#fff" to="#fff" />Help me write</span>
          {actions.map((a) => (
            <span key={a} className="grid place-items-center" style={{ width: 48, height: 48, borderRadius: 16, color: ONPC }} title={a}><Icon name={ACT_ICON[a] ?? 'Sparkles'} size={22} /></span>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'm3-sheet' || kind === 'm3-diff') {
    const sheet = kind === 'm3-sheet';
    return (
      <div data-m-root style={root(platform, w, { height: num(spec, 'height', sheet ? 600 : 420), background: sheet ? '#e6e0e9' : SURF, borderRadius: 28, overflow: 'hidden', boxShadow: sh, position: 'relative' })}>
        {!sheet && (
          <>
            <div className="flex items-center" style={{ height: 56, padding: '0 8px 0 16px', gap: 16, color: ON }}>
              <Icon name="ArrowLeft" size={22} /><span style={{ fontSize: 20, flex: 1 }}>Compose</span><Icon name="Paperclip" size={20} color={ONV} /><Icon name="Send" size={20} color={accent} style={{ marginRight: 8 }} />
            </div>
            <div style={{ padding: '0 16px', fontSize: 15, color: ONV, borderBottom: `1px solid ${OUTV}`, height: 44, display: 'flex', alignItems: 'center' }}>To&nbsp;&nbsp;<span style={{ color: ON }}>priya@northwind.co</span></div>
          </>
        )}
        {sheet && <div style={{ padding: '20px 20px 0', fontSize: 15, lineHeight: '22px', color: ONV, opacity: 0.6 }}>{pre} {sel} {post}</div>}
        <div className={sheet ? 'absolute flex flex-col' : 'flex flex-col'} style={sheet ? { left: 0, right: 0, bottom: 0, background: SC, borderRadius: '28px 28px 0 0', padding: '10px 20px 24px', gap: 16 } : { padding: 16, gap: 14 }}>
          {sheet && <span className="self-center" style={{ width: 32, height: 4, borderRadius: 2, background: OUT, opacity: 0.4 }} />}
          {sheet && (
            <div className="flex items-center" style={{ gap: 8 }}>
              <Spark size={20} from="#4285f4" mid="#9b72cb" to="#d96570" /><span style={{ fontSize: 22, color: ON }}>Refine</span>
            </div>
          )}
          {sheet && (
            <div className="flex flex-wrap" style={{ gap: 8 }}>
              {actions.map((a, i) => (
                <span key={a} className="flex items-center" style={{ height: 32, padding: '0 12px', borderRadius: 8, gap: 6, fontSize: 14, fontWeight: 500, background: i === 0 ? SEC : 'transparent', border: i === 0 ? undefined : `1px solid ${OUTV}`, color: i === 0 ? '#1d192b' : ONV }}>
                  {i === 0 ? <Icon name="Check" size={16} /> : <Icon name={ACT_ICON[a] ?? 'Sparkles'} size={16} />}{a}
                </span>
              ))}
            </div>
          )}
          <div data-m="suggestion" style={{ background: sheet ? SURF : SC, borderRadius: 16, padding: 16, fontSize: 16, lineHeight: '24px', color: ON }}>
            {!sheet && <span style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, color: accent, fontWeight: 500, marginBottom: 6 }}><Spark size={13} from="#4285f4" mid="#9b72cb" to="#d96570" />{instruction}</span>}
            <Diff a={sel} b={rewrite} del={ERR} ins="#0b5a1d" delBg={alpha(ERR, 0.08)} insBg="#c4eed0" />
          </div>
          <div className="flex items-center" style={{ gap: 8 }}>
            {sheet ? (
              <>
                <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, color: ONV }}><Icon name="ThumbsUp" size={20} /></span>
                <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, color: ONV }}><Icon name="RefreshCw" size={20} /></span>
                <span className="flex-1" />
                <span style={{ height: 40, padding: '0 20px', borderRadius: 20, border: `1px solid ${OUT}`, color: accent, fontSize: 14, fontWeight: 500, display: 'flex', alignItems: 'center' }}>Insert</span>
                <span data-m="accept" style={{ height: 40, padding: '0 24px', borderRadius: 20, background: accent, color: '#fff', fontSize: 14, fontWeight: 500, display: 'flex', alignItems: 'center' }}>Replace</span>
              </>
            ) : (
              <>
                <span data-m="accept" className="flex items-center" style={{ height: 48, padding: '0 24px', borderRadius: 24, background: accent, color: '#fff', fontSize: 16, fontWeight: 500, gap: 8 }}><Icon name="Check" size={20} />Accept</span>
                <span data-m="reject" className="grid place-items-center" style={{ width: 48, height: 48, borderRadius: 16, background: SEC, color: '#1d192b' }}><Icon name="X" size={22} /></span>
                <span className="grid place-items-center" style={{ width: 48, height: 48, borderRadius: 16, background: SEC, color: '#1d192b' }}><Icon name="RefreshCw" size={20} /></span>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // toolbar (web default)
  return (
    <div data-m-root style={root(platform, w, { background: '#fff', borderRadius: 14, border: `1px solid ${LINE}`, boxShadow: sh, padding: '20px 24px 24px', position: 'relative' })}>
      <span style={{ display: 'block', fontSize: 20, fontWeight: 700, color: INK, letterSpacing: -0.3, marginBottom: 10 }}>{docTitle}</span>
      <p style={{ margin: 0, fontSize: 15, lineHeight: 1.65, color: '#344054' }}>
        {pre} <span data-m="selection" style={{ background: alpha(accent, 0.18), borderRadius: 2 }}>{sel}</span> {post}
      </p>
      <div data-m="ai-menu" className="relative flex flex-col" style={{ marginLeft: 56, marginTop: 8, width: 268, background: '#fff', borderRadius: 12, border: `1px solid ${LINE}`, boxShadow: '0 20px 24px -4px rgba(16,24,40,0.10), 0 8px 8px -4px rgba(16,24,40,0.04)', padding: 6, zIndex: 1 }}>
        <div className="flex items-center" style={{ height: 36, gap: 8, padding: '0 8px', borderRadius: 8, border: `1.5px solid ${accent}`, boxShadow: `0 0 0 3px ${alpha(accent, 0.12)}`, fontSize: 13, color: instruction ? INK : '#98a2b3' }}>
          <Spark size={14} from={accent} to="#c026d3" />
          <span className="min-w-0 flex-1 truncate">{instruction || 'Ask AI to edit…'}</span>
          <Icon name="CornerDownLeft" size={13} color="#98a2b3" />
        </div>
        <span style={{ fontSize: 11, fontWeight: 600, color: '#98a2b3', padding: '8px 8px 4px', letterSpacing: 0.3 }}>EDIT SELECTION</span>
        {actions.map((a, i) => (
          <div key={a} className="flex items-center" style={{ height: 32, gap: 10, padding: '0 8px', borderRadius: 6, fontSize: 13, color: INK, background: i === 0 ? '#f2f4f7' : undefined }}>
            <Icon name={ACT_ICON[a] ?? 'Sparkles'} size={15} color={SUB} />
            <span className="flex-1">{a}</span>
            {(a === 'Translate' || a === 'Change tone') && <Icon name="ChevronRight" size={14} color="#98a2b3" />}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================================================================== */
/* 6. AI summary card                                                  */
/* ================================================================== */

/**
 * ai-summary kinds: email · meeting · doc (web) · ios-notif · ios-mail · ios-sheet (iOS) ·
 * m3-card · m3-recorder · m3-chat (Android).
 * Keys: title, source, bullets (|; "[n]" suffix renders a citation chip), decisions (|),
 * todos (| of "Name=Task"), sources, disclosure, sender, subject, accent, width, height, shadow.
 */
export function AiSummaryR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'email');
  const title = str(spec, 'title', 'Summary');
  const source = str(spec, 'source');
  const bullets = pipes(spec, 'bullets');
  const decisions = pipes(spec, 'decisions');
  const todos = pipes(spec, 'todos').map((t) => t.split('='));
  const sources = num(spec, 'sources', 0);
  const disclosure = str(spec, 'disclosure', 'Generated by AI · may be inaccurate');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#7a5af8');
  const sh = shadow(spec);
  const w = num(spec, 'width', platform === 'web' ? 420 : 360);
  const AV = ['#f97316', '#0ea5e9', '#22c55e', '#a855f7', '#ef4444'];

  const Bul = ({ text, color, cite, citeBg, size = 14, dot }: { text: string; color: string; cite: string; citeBg: string; size?: number; dot: string }) => {
    const m = text.match(/^(.*?)\s*\[(\d+)\]$/);
    return (
      <li className="flex items-start" style={{ gap: 9, fontSize: size, lineHeight: 1.5, color }}>
        <span style={{ width: 5, height: 5, borderRadius: 3, background: dot, marginTop: size * 0.62, flexShrink: 0 }} />
        <span className="min-w-0">
          {m ? m[1] : text}
          {m && <span style={{ display: 'inline-grid', placeItems: 'center', minWidth: 17, height: 17, padding: '0 4px', marginLeft: 5, borderRadius: 5, fontSize: 10.5, fontWeight: 600, color: cite, background: citeBg, verticalAlign: 2 }}>{m[2]}</span>}
        </span>
      </li>
    );
  };
  const Bullets = ({ color, cite, citeBg, size, dot }: { color: string; cite: string; citeBg: string; size?: number; dot: string }) => (
    <ul data-m="bullets" className="flex flex-col" style={{ gap: 6, margin: 0, padding: 0, listStyle: 'none' }}>
      {bullets.map((b, i) => <Bul key={i} text={b} color={color} cite={cite} citeBg={citeBg} size={size} dot={dot} />)}
    </ul>
  );

  if (kind === 'meeting') {
    return (
      <div data-m-root style={root(platform, w, { background: BG, borderRadius: 20, boxShadow: sh, padding: 12, display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 8, border: `1px solid ${LINE}` })}>
        <div data-m="tldr" className="flex flex-col" style={{ gridColumn: '1 / -1', background: '#fff', borderRadius: 14, padding: 16, gap: 10, border: `1px solid ${LINE}` }}>
          <div className="flex items-center" style={{ gap: 8 }}>
            <Spark size={15} from={accent} to="#ec4899" />
            <span style={{ fontSize: 12, fontWeight: 600, color: accent, letterSpacing: 0.3 }}>TL;DR</span>
            <span className="ml-auto truncate" style={{ fontSize: 12, color: SUB }}>{source}</span>
          </div>
          <span style={{ fontSize: 17, fontWeight: 600, color: INK, lineHeight: 1.35, letterSpacing: -0.2 }}>{title}</span>
          <Bullets color="#344054" cite={accent} citeBg={alpha(accent, 0.1)} size={13} dot="#98a2b3" />
        </div>
        <div className="flex flex-col" style={{ background: '#fff', borderRadius: 14, padding: 14, gap: 8, border: `1px solid ${LINE}` }}>
          <span className="flex items-center" style={{ gap: 6, fontSize: 12, fontWeight: 600, color: SUB }}><Icon name="Check" size={13} />Decisions</span>
          {decisions.map((d) => <span key={d} style={{ fontSize: 13, color: INK, lineHeight: 1.4 }}>{d}</span>)}
        </div>
        <div className="flex flex-col" style={{ background: '#fff', borderRadius: 14, padding: 14, gap: 8, border: `1px solid ${LINE}` }}>
          <span className="flex items-center" style={{ gap: 6, fontSize: 12, fontWeight: 600, color: SUB }}><Icon name="ListChecks" size={13} />Action items</span>
          {todos.map(([n, t], i) => (
            <span key={i} className="flex items-start" style={{ gap: 7, fontSize: 13, color: INK, lineHeight: 1.35 }}>
              <Avatar label={n ?? ''} color={AV[i % AV.length]} size={18} />
              <span className="min-w-0">{t}</span>
            </span>
          ))}
        </div>
        <div className="flex items-center" style={{ gridColumn: '1 / -1', gap: 8, padding: '2px 4px', fontSize: 12, color: SUB }}>
          <Icon name="Info" size={13} />{disclosure}
          <span className="ml-auto flex" style={{ gap: 4 }}><Icon name="ThumbsUp" size={14} /><Icon name="ThumbsDown" size={14} /></span>
        </div>
      </div>
    );
  }

  if (kind === 'doc') {
    return (
      <div data-m-root style={root(platform, w, { borderRadius: 18, boxShadow: sh, padding: 1.5, background: 'linear-gradient(135deg,#60a5fa,#a78bfa 40%,#f472b6 70%,#fbbf24)' })}>
        <div className="flex flex-col" style={{ borderRadius: 17, padding: 18, gap: 12, color: '#f4f4f5', background: 'radial-gradient(120% 90% at 100% 0%, rgba(167,139,250,0.22) 0%, transparent 50%), radial-gradient(100% 80% at 0% 100%, rgba(96,165,250,0.16) 0%, transparent 55%), #0f0f14' }}>
          <div className="flex items-center" style={{ gap: 8 }}>
            <Spark size={16} from="#93c5fd" to="#f9a8d4" />
            <span style={{ fontSize: 13, fontWeight: 600 }}>{title}</span>
            <span className="ml-auto" style={{ fontSize: 12, color: '#a1a1aa' }}>{source}</span>
          </div>
          <Bullets color="#e4e4e7" cite="#e9d5ff" citeBg="rgba(167,139,250,0.22)" dot="#a78bfa" />
          <div className="flex items-center" style={{ gap: 8, paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.08)', fontSize: 12, color: '#a1a1aa' }}>
            <span className="flex" style={{ gap: 3 }}>{Array.from({ length: Math.min(sources, 4) }, (_, i) => <span key={i} className="grid place-items-center" style={{ width: 16, height: 16, borderRadius: 4, background: 'rgba(255,255,255,0.08)', fontSize: 10 }}>{i + 1}</span>)}</span>
            {sources} sources
            <span className="ml-auto">{disclosure}</span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-notif') {
    const sender = str(spec, 'sender', 'Team Atlas');
    return (
      <div data-m-root style={root(platform, w, { height: num(spec, 'height', 420), borderRadius: 40, overflow: 'hidden', boxShadow: sh, position: 'relative', background: 'linear-gradient(165deg,#ffb88c 0%,#de6262 40%,#5b247a 100%)', color: '#fff' })}>
        <IosStatus dark />
        <div className="flex flex-col items-center" style={{ paddingTop: 10 }}>
          <span style={{ fontSize: 17, fontWeight: 600, opacity: 0.85 }}>Tuesday, October 27</span>
          <span style={{ fontSize: 84, fontWeight: 600, lineHeight: 1, letterSpacing: -2 }}>9:41</span>
        </div>
        <div className="absolute" style={{ left: 12, right: 12, bottom: 20 }}>
          <div className="absolute" style={{ left: 14, right: 14, bottom: -8, height: 30, borderRadius: 22, ...GLASS, background: 'rgba(255,255,255,0.35)' }} />
          <div data-m="notification" className="relative flex items-start" style={{ ...GLASS, borderRadius: 24, padding: 14, gap: 10, color: '#000' }}>
            <span className="grid shrink-0 place-items-center" style={{ width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(135deg,#34c759,#30b0c7)', color: '#fff' }}><Icon name="MessageSquare" size={20} fill="#fff" /></span>
            <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
              <div className="flex items-center" style={{ gap: 6 }}>
                <span className="truncate" style={{ fontSize: 15, fontWeight: 600 }}>{sender}</span>
                <span className="ml-auto" style={{ fontSize: 13, color: 'rgba(60,60,67,0.6)' }}>now</span>
              </div>
              <span className="flex items-start" style={{ gap: 5, fontSize: 15, lineHeight: 1.33 }}>
                <span style={{ marginTop: 2 }}><Icon name="Quote" size={13} color="rgba(60,60,67,0.6)" /></span>
                <span>{bullets.join(' ')}</span>
              </span>
              <span style={{ fontSize: 13, color: 'rgba(60,60,67,0.6)', marginTop: 2 }}>{source}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-mail') {
    return (
      <div data-m-root style={root(platform, w, { background: '#fff', borderRadius: 32, overflow: 'hidden', boxShadow: sh })}>
        <div className="flex items-center justify-between" style={{ height: 52, padding: '0 16px', color: accent, fontSize: 17 }}>
          <span className="flex items-center" style={{ gap: 2 }}><Icon name="ChevronLeft" size={24} strokeWidth={2.4} />Inbox</span>
          <span className="flex" style={{ gap: 18 }}><Icon name="ChevronUp" size={22} /><Icon name="ChevronDown" size={22} /></span>
        </div>
        <div style={{ padding: '4px 16px 12px', fontSize: 22, fontWeight: 700, lineHeight: 1.2 }}>{str(spec, 'subject', 'Lisbon offsite — final logistics')}</div>
        <div data-m="summary" className="flex flex-col" style={{ margin: '0 16px', padding: 14, borderRadius: 16, gap: 8, background: 'linear-gradient(135deg, rgba(90,200,250,0.12), rgba(175,82,222,0.12))', border: '0.5px solid rgba(175,82,222,0.25)' }}>
          <span className="flex items-center" style={{ gap: 6, fontSize: 15, fontWeight: 600 }}><Spark size={15} from="#5ac8fa" to="#af52de" />{title}</span>
          <Bullets color="#000" cite={accent} citeBg={alpha(accent, 0.12)} size={15} dot={ISUB} />
          <span style={{ fontSize: 13, color: ISUB }}>{disclosure}</span>
        </div>
        <div className="flex items-center" style={{ padding: '16px 16px 6px', gap: 10 }}>
          <Avatar label="MR" color="#ff9500" size={40} />
          <div className="flex min-w-0 flex-1 flex-col"><span style={{ fontSize: 17, fontWeight: 600 }}>{str(spec, 'sender', 'Marta Ribeiro')}</span><span style={{ fontSize: 15, color: ISUB }}>To: Design team · {source}</span></div>
        </div>
        <div style={{ padding: '8px 16px 24px', fontSize: 17, lineHeight: 1.4, color: '#000', opacity: 0.85 }}>Hi all — following up on Thursday’s thread with the final plan for flights and the venue…</div>
      </div>
    );
  }

  if (kind === 'ios-sheet') {
    return (
      <div data-m-root style={root(platform, w, { background: IBG, borderRadius: 24, overflow: 'hidden', boxShadow: sh, paddingBottom: 20 })}>
        <div className="flex justify-center" style={{ paddingTop: 6 }}><span style={{ width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)' }} /></div>
        <div className="relative flex items-center justify-between" style={{ height: 52, padding: '0 16px' }}>
          <span className="grid place-items-center" style={{ ...GLASS, width: 36, height: 36, borderRadius: 18 }}><Icon name="X" size={18} /></span>
          <span className="absolute flex items-center" style={{ left: '50%', transform: 'translateX(-50%)', fontWeight: 600, fontSize: 17, gap: 6 }}><Spark size={15} from="#5ac8fa" to="#af52de" />{title}</span>
          <span className="grid place-items-center" style={{ ...GLASS, width: 36, height: 36, borderRadius: 18, color: accent }}><Icon name="Share" size={17} /></span>
        </div>
        <div className="flex items-center" style={{ margin: '6px 16px 14px', gap: 12 }}>
          <span style={{ width: 52, height: 52, borderRadius: 10, overflow: 'hidden', flexShrink: 0 }}><Scene palette="aurora" shape="aurora" /></span>
          <div className="flex min-w-0 flex-col"><span className="truncate" style={{ fontSize: 17, fontWeight: 600 }}>{str(spec, 'subject', 'The Long Dark: Arctic sleep science')}</span><span style={{ fontSize: 15, color: ISUB }}>{source}</span></div>
        </div>
        <span style={{ display: 'block', fontSize: 13, color: ISUB, padding: '0 32px 6px' }}>KEY POINTS</span>
        <div className="flex flex-col overflow-hidden" style={{ margin: '0 16px', borderRadius: 12, background: '#fff' }}>
          {bullets.map((b, i) => (
            <div key={i} className="relative flex items-start" style={{ padding: '11px 16px', gap: 12, fontSize: 17, lineHeight: 1.3 }}>
              <span style={{ fontSize: 15, fontWeight: 600, color: accent, width: 16, paddingTop: 1 }}>{i + 1}</span>
              <span className="min-w-0">{b.replace(/\s*\[\d+\]$/, '')}</span>
              {i < bullets.length - 1 && <span className="absolute" style={{ left: 44, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
            </div>
          ))}
        </div>
        <span style={{ display: 'block', fontSize: 13, color: ISUB, padding: '8px 32px 0' }}>{disclosure}</span>
      </div>
    );
  }

  if (kind === 'm3-recorder') {
    const stamps = pipes(spec, 'stamps');
    return (
      <div data-m-root style={root(platform, w, { background: SURF, borderRadius: 28, boxShadow: sh, overflow: 'hidden' })}>
        <M3Status />
        <div className="flex items-center" style={{ height: 56, padding: '0 16px', gap: 16, color: ON }}><Icon name="ArrowLeft" size={22} /><span className="min-w-0 flex-1 truncate" style={{ fontSize: 20 }}>{str(spec, 'subject', 'Sprint retro')}</span><Icon name="Share2" size={20} color={ONV} /></div>
        <div className="flex" style={{ margin: '0 16px', padding: 4, borderRadius: 24, background: SC, gap: 4 }}>
          {['Audio', 'Transcript', 'Summary'].map((t, i) => <span key={t} className="flex flex-1 items-center justify-center" style={{ height: 40, borderRadius: 20, fontSize: 14, fontWeight: 500, background: i === 2 ? accent : 'transparent', color: i === 2 ? '#fff' : ONV, gap: 6 }}>{i === 2 && <Spark size={14} from="#fff" to="#fff" />}{t}</span>)}
        </div>
        <div style={{ padding: '20px 20px 6px', fontSize: 28, lineHeight: '36px', color: ON }}>{title}</div>
        <div style={{ padding: '0 20px 8px', fontSize: 14, color: ONV }}>{source}</div>
        <div className="flex flex-col" style={{ padding: '6px 12px 16px', gap: 6 }}>
          {bullets.map((b, i) => (
            <div key={i} className="flex items-start" style={{ background: SC, borderRadius: i === 0 ? '20px 20px 6px 6px' : i === bullets.length - 1 ? '6px 6px 20px 20px' : 6, padding: '12px 14px', gap: 12 }}>
              <span style={{ fontSize: 12, fontWeight: 500, color: ONPC, background: PC, borderRadius: 8, padding: '3px 8px', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>{stamps[i] ?? ''}</span>
              <span style={{ fontSize: 15, lineHeight: '21px', color: ON }}>{b.replace(/\s*\[\d+\]$/, '')}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center" style={{ padding: '0 20px 20px', gap: 6, fontSize: 12, color: ONV }}><Icon name="Info" size={14} />{disclosure}</div>
      </div>
    );
  }

  if (kind === 'm3-chat') {
    return (
      <div data-m-root style={root(platform, w, { background: SURF, borderRadius: 28, boxShadow: sh, overflow: 'hidden' })}>
        <div className="flex items-center" style={{ height: 64, padding: '0 16px', gap: 12, color: ON }}>
          <Icon name="ArrowLeft" size={22} />
          <span className="grid place-items-center" style={{ width: 36, height: 36, borderRadius: 12, background: '#ffd8e4', color: '#31111d', fontWeight: 600 }}><Icon name="Mountain" size={18} /></span>
          <div className="flex min-w-0 flex-1 flex-col"><span className="truncate" style={{ fontSize: 16 }}>{str(spec, 'sender', 'Dolomites trip ’26')}</span><span style={{ fontSize: 12, color: ONV }}>6 members</span></div>
        </div>
        <div data-m="catch-up" className="flex flex-col" style={{ margin: '0 12px', padding: 16, borderRadius: 24, background: SEC, gap: 10 }}>
          <div className="flex items-center" style={{ gap: 8 }}>
            <Spark size={18} from="#4285f4" mid="#9b72cb" to="#d96570" />
            <span style={{ fontSize: 16, fontWeight: 500, color: '#1d192b' }}>{title}</span>
            <Icon name="X" size={18} color={ONV} className="ml-auto" />
          </div>
          <Bullets color="#1d192b" cite={P} citeBg={PC} size={14} dot={OUT} />
          <div className="flex items-center" style={{ gap: 8 }}>
            <span style={{ height: 32, padding: '0 14px', borderRadius: 16, background: accent, color: '#fff', fontSize: 14, fontWeight: 500, display: 'flex', alignItems: 'center' }}>Jump to unread</span>
            <span style={{ fontSize: 12, color: ONV }}>{source}</span>
          </div>
        </div>
        <div className="flex flex-col" style={{ padding: 16, gap: 8 }}>
          <div className="self-start" style={{ background: SCH, borderRadius: '20px 20px 20px 6px', padding: '10px 14px', fontSize: 15, color: ON, maxWidth: '80%' }}>Booked the Rifugio for the 14th 🎉</div>
          <span style={{ fontSize: 12, color: ONV, textAlign: 'center' }}>{disclosure}</span>
        </div>
      </div>
    );
  }

  if (kind === 'm3-card') {
    return (
      <div data-m-root style={root(platform, w, { background: SC, borderRadius: 24, boxShadow: sh, padding: 20, display: 'flex', flexDirection: 'column', gap: 12 })}>
        <span className="inline-flex items-center self-start" style={{ height: 28, padding: '0 10px', borderRadius: 14, background: PC, color: ONPC, fontSize: 12, fontWeight: 500, gap: 6 }}><Spark size={13} from="#4285f4" mid="#9b72cb" to="#d96570" />AI summary</span>
        <span style={{ fontSize: 22, lineHeight: '28px', color: ON }}>{title}</span>
        <span style={{ fontSize: 14, color: ONV }}>{source}</span>
        <Bullets color={ON} cite={ONPC} citeBg={PC} size={15} dot={accent} />
        <div className="flex flex-wrap" style={{ gap: 8, paddingTop: 4 }}>
          {pipes(spec, 'chips').map((c) => <span key={c} style={{ height: 32, padding: '0 14px', borderRadius: 8, border: `1px solid ${OUTV}`, fontSize: 14, color: ONV, display: 'flex', alignItems: 'center', fontWeight: 500 }}>{c}</span>)}
        </div>
        <div className="flex items-center" style={{ gap: 6, fontSize: 12, color: ONV }}><Icon name="Info" size={14} />{disclosure} · {sources} sources</div>
      </div>
    );
  }

  // email (web default)
  return (
    <div data-m-root style={root(platform, w, { background: '#fff', borderRadius: 14, border: `1px solid ${LINE}`, boxShadow: sh, overflow: 'hidden' })}>
      <div className="flex flex-col" style={{ padding: 16, gap: 10, background: `linear-gradient(180deg, ${alpha(accent, 0.06)}, #fff)` }}>
        <div className="flex items-center" style={{ gap: 8 }}>
          <Spark size={15} from={accent} to="#ec4899" />
          <span style={{ fontSize: 13, fontWeight: 600, color: INK }}>{title}</span>
          <span className="ml-auto" style={{ fontSize: 12, color: SUB }}>{source}</span>
        </div>
        <Bullets color="#344054" cite={accent} citeBg={alpha(accent, 0.1)} dot={accent} />
      </div>
      <div className="flex items-center" style={{ gap: 10, padding: '10px 16px', borderTop: `1px solid ${LINE}`, fontSize: 12, color: SUB }}>
        <span className="flex items-center" style={{ gap: 5 }}><Icon name="Mail" size={13} />{sources} sources</span>
        <span>·</span>
        <span className="min-w-0 flex-1 truncate">{disclosure}</span>
        <Icon name="ThumbsUp" size={14} /><Icon name="ThumbsDown" size={14} /><Icon name="Copy" size={14} />
      </div>
    </div>
  );
}

/* ================================================================== */
/* 7. AI command bar                                                   */
/* ================================================================== */

/**
 * ai-command-bar kinds: palette · dark · answer (web) · ios-spotlight · ios-search · ios-sheet (iOS) ·
 * m3-search · m3-bar · m3-dark (Android).
 * Keys: query, ai (label of the AI row), aiHint, items (| of "Icon;Label;Hint", "#Group" starts a group),
 * answer, cites (|), accent, app, width, height, shadow.
 */
export function AiCommandBarR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'palette');
  const query = str(spec, 'query');
  const ai = str(spec, 'ai', 'Ask AI');
  const aiHint = str(spec, 'aiHint', 'Tab');
  const raw = pipes(spec, 'items');
  const answer = str(spec, 'answer');
  const cites = pipes(spec, 'cites');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#5e6ad2');
  const sh = shadow(spec);
  const w = num(spec, 'width', platform === 'web' ? 460 : 360);
  type Row = { group?: string; icon?: string; label?: string; hint?: string };
  const rows: Row[] = raw.map((r) => (r.startsWith('#') ? { group: r.slice(1) } : (([icon, label, hint]) => ({ icon, label, hint }))(r.split(';'))));

  if (kind === 'palette' || kind === 'dark') {
    const dark = kind === 'dark';
    const fg = dark ? '#ededef' : INK;
    const mut = dark ? '#8a8f98' : SUB;
    const line = dark ? 'rgba(255,255,255,0.08)' : LINE;
    return (
      <div data-m-root style={root(platform, w, { background: dark ? 'rgba(28,28,32,0.92)' : 'rgba(255,255,255,0.9)', backdropFilter: 'blur(24px) saturate(180%)', borderRadius: 14, border: `1px solid ${line}`, boxShadow: sh, overflow: 'hidden', color: fg })}>
        <div className="flex items-center" style={{ height: 52, padding: '0 16px', gap: 10, borderBottom: `1px solid ${line}` }}>
          <Icon name="Search" size={17} color={mut} />
          <span className="min-w-0 flex-1 truncate" style={{ fontSize: 15 }}>{query}<span style={{ display: 'inline-block', width: 1.5, height: 17, background: accent, verticalAlign: -3, marginLeft: 1 }} /></span>
          <Kbd dark={dark}>esc</Kbd>
        </div>
        <div className="flex flex-col" style={{ padding: 6 }}>
          <div data-m="ask-ai" className="flex items-center" style={{ height: 44, padding: '0 10px', gap: 10, borderRadius: 8, background: dark ? 'rgba(255,255,255,0.07)' : alpha(accent, 0.08), boxShadow: dark ? undefined : `inset 0 0 0 1px ${alpha(accent, 0.18)}` }}>
            <span className="grid place-items-center" style={{ width: 24, height: 24, borderRadius: 6, background: `linear-gradient(135deg, ${accent}, #c026d3)` }}><Spark size={13} from="#fff" to="#fff" /></span>
            <span className="min-w-0 flex-1 truncate" style={{ fontSize: 14 }}><span style={{ fontWeight: 600 }}>{ai}:</span> <span style={{ color: mut }}>“{query}”</span></span>
            <Kbd dark={dark}>{aiHint}</Kbd>
          </div>
          {rows.map((r, i) =>
            r.group ? (
              <span key={i} style={{ fontSize: 11.5, fontWeight: 600, color: mut, padding: '10px 10px 4px' }}>{r.group}</span>
            ) : (
              <div key={i} className="flex items-center" style={{ height: 38, padding: '0 10px', gap: 10, borderRadius: 8, fontSize: 14 }}>
                <Icon name={r.icon ?? 'Circle'} size={16} color={mut} />
                <span className="min-w-0 flex-1 truncate">{r.label}</span>
                {r.hint && <span className="flex" style={{ gap: 3 }}>{r.hint.split(' ').map((k, j) => <Kbd key={j} dark={dark}>{k}</Kbd>)}</span>}
              </div>
            ),
          )}
        </div>
        <div className="flex items-center" style={{ height: 40, padding: '0 14px', gap: 8, borderTop: `1px solid ${line}`, fontSize: 12, color: mut, background: dark ? 'rgba(0,0,0,0.15)' : BG }}>
          <span className="flex items-center" style={{ gap: 6 }}><Spark size={13} from={accent} to="#c026d3" />{str(spec, 'app', 'Lumen')}</span>
          <span className="flex-1" />
          Open <Kbd dark={dark}>↵</Kbd>
          <span style={{ width: 1, height: 14, background: line }} />
          Actions <Kbd dark={dark}>⌘</Kbd><Kbd dark={dark}>K</Kbd>
        </div>
      </div>
    );
  }

  if (kind === 'answer') {
    const words = answer.split(' ');
    return (
      <div data-m-root style={root(platform, w, { background: '#fff', borderRadius: 14, border: `1px solid ${LINE}`, boxShadow: sh, overflow: 'hidden' })}>
        <div className="flex items-center" style={{ height: 52, padding: '0 16px', gap: 10, borderBottom: `1px solid ${LINE}` }}>
          <span className="flex items-center" style={{ gap: 5, height: 24, padding: '0 8px', borderRadius: 6, background: alpha(accent, 0.1), color: accent, fontSize: 12, fontWeight: 600 }}><Spark size={12} from={accent} to="#c026d3" />{ai}</span>
          <span className="min-w-0 flex-1 truncate" style={{ fontSize: 15, color: INK }}>{query}</span>
          <Kbd>esc</Kbd>
        </div>
        <div data-m="answer" style={{ padding: '14px 16px', fontSize: 14, lineHeight: 1.6, color: '#344054' }}>
          {words.join(' ')}
          <span style={{ display: 'inline-block', width: 7, height: 15, background: accent, verticalAlign: -2, marginLeft: 3, borderRadius: 1 }} />
        </div>
        <div className="flex flex-wrap items-center" style={{ gap: 6, padding: '0 16px 12px' }}>
          {cites.map((c, i) => <span key={c} className="flex items-center" style={{ gap: 5, height: 24, padding: '0 8px 0 4px', borderRadius: 12, border: `1px solid ${LINE}`, fontSize: 12, color: SUB }}><span className="grid place-items-center" style={{ width: 16, height: 16, borderRadius: 8, background: '#f2f4f7', fontSize: 10, fontWeight: 600, color: INK }}>{i + 1}</span>{c}</span>)}
        </div>
        <div className="flex flex-col" style={{ padding: 6, borderTop: `1px solid ${LINE}` }}>
          {rows.filter((r) => !r.group).map((r, i) => (
            <div key={i} className="flex items-center" style={{ height: 36, padding: '0 10px', gap: 10, borderRadius: 8, fontSize: 13.5, color: INK, background: i === 0 ? '#f2f4f7' : undefined }}>
              <Icon name={r.icon ?? 'Circle'} size={15} color={SUB} /><span className="flex-1 truncate">{r.label}</span>{r.hint && <Kbd>{r.hint}</Kbd>}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'ios-spotlight' || kind === 'ios-search') {
    const spot = kind === 'ios-spotlight';
    return (
      <div data-m-root style={root(platform, w, { height: num(spec, 'height', 620), borderRadius: 40, overflow: 'hidden', boxShadow: sh, position: 'relative', background: spot ? 'linear-gradient(170deg,#2c5364 0%,#203a43 50%,#0f2027 100%)' : IBG, color: spot ? '#fff' : '#000' })}>
        <IosStatus dark={spot} />
        {!spot && <div style={{ padding: '6px 16px 10px', fontSize: 34, fontWeight: 700 }}>{str(spec, 'app', 'Notes')}</div>}
        <div className="flex flex-col" style={{ padding: spot ? '8px 12px' : '0 16px', gap: 10 }}>
          <div data-m="ask-ai" className="flex items-center" style={{ ...(spot ? DGLASS : { background: '#fff' }), borderRadius: spot ? 22 : 12, padding: '12px 14px', gap: 12 }}>
            <span className="grid shrink-0 place-items-center" style={{ width: 36, height: 36, borderRadius: 18, background: 'linear-gradient(135deg,#5ac8fa,#af52de,#ff2d55)' }}><Spark size={18} from="#fff" to="#fff" /></span>
            <div className="flex min-w-0 flex-1 flex-col">
              <span style={{ fontSize: 17, fontWeight: 600 }}>{ai}</span>
              <span className="truncate" style={{ fontSize: 15, color: spot ? 'rgba(235,235,245,0.6)' : ISUB }}>“{query}”</span>
            </div>
            <Icon name="ArrowUpRight" size={18} color={spot ? 'rgba(235,235,245,0.6)' : ISUB} />
          </div>
          {(() => {
            const groups: { title: string; items: Row[] }[] = [];
            rows.forEach((r) => (r.group ? groups.push({ title: r.group, items: [] }) : groups.length ? groups[groups.length - 1].items.push(r) : groups.push({ title: '', items: [r] })));
            return groups.map((g) => (
              <div key={g.title} className="flex flex-col" style={{ gap: 6 }}>
                {g.title && <span style={{ fontSize: spot ? 15 : 13, fontWeight: spot ? 600 : 400, color: spot ? 'rgba(235,235,245,0.75)' : ISUB, padding: spot ? '6px 6px 0' : '6px 16px 0', textTransform: spot ? undefined : 'uppercase' }}>{g.title}</span>}
                <div className="flex flex-col overflow-hidden" style={{ ...(spot ? DGLASS : { background: '#fff' }), borderRadius: spot ? 22 : 12 }}>
                  {g.items.map((r, i) => (
                    <div key={i} className="relative flex items-center" style={{ minHeight: 48, padding: '0 14px', gap: 12, fontSize: 17 }}>
                      <span className="grid place-items-center" style={{ width: 29, height: 29, borderRadius: 7, background: spot ? 'rgba(255,255,255,0.14)' : alpha(accent, 0.12), color: spot ? '#fff' : accent }}><Icon name={r.icon ?? 'Circle'} size={16} /></span>
                      <span className="min-w-0 flex-1 truncate">{r.label}</span>
                      {r.hint && <span style={{ fontSize: 15, color: spot ? 'rgba(235,235,245,0.5)' : ISUB }}>{r.hint}</span>}
                      {i < g.items.length - 1 && <span className="absolute" style={{ left: 55, right: 0, bottom: 0, height: 0.5, background: spot ? 'rgba(255,255,255,0.12)' : ISEP }} />}
                    </div>
                  ))}
                </div>
              </div>
            ));
          })()}
        </div>
        <div className="absolute flex items-center" style={{ left: 12, right: 12, bottom: 24, gap: 8 }}>
          <div data-m="search-field" className="flex flex-1 items-center" style={{ ...(spot ? DGLASS : GLASS), height: 48, borderRadius: 24, padding: '0 14px', gap: 8, fontSize: 17 }}>
            <Icon name="Search" size={18} color={spot ? 'rgba(235,235,245,0.6)' : ISUB} />
            <span className="min-w-0 flex-1 truncate">{query}</span>
            <Icon name="Mic" size={18} color={spot ? 'rgba(235,235,245,0.6)' : ISUB} />
          </div>
          <span className="grid place-items-center" style={{ ...(spot ? DGLASS : GLASS), width: 48, height: 48, borderRadius: 24 }}><Icon name="X" size={20} /></span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-sheet') {
    const acts = rows.filter((r) => !r.group);
    return (
      <div data-m-root style={root(platform, w, { background: IBG, borderRadius: 32, overflow: 'hidden', boxShadow: sh, padding: '6px 16px 24px', display: 'flex', flexDirection: 'column', gap: 14 })}>
        <span className="self-center" style={{ width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)' }} />
        <div className="flex items-center" style={{ ...GLASS, background: '#fff', height: 52, borderRadius: 26, padding: '0 8px 0 16px', gap: 10 }}>
          <Spark size={18} from="#5ac8fa" to="#af52de" />
          <span className="min-w-0 flex-1 truncate" style={{ fontSize: 17 }}>{query}</span>
          <span className="grid place-items-center" style={{ width: 36, height: 36, borderRadius: 18, background: accent, color: '#fff' }}><Icon name="ArrowUp" size={18} strokeWidth={2.6} /></span>
        </div>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 10 }}>
          {acts.slice(0, 4).map((r, i) => (
            <div key={i} className="flex flex-col" style={{ background: '#fff', borderRadius: 18, padding: 14, gap: 18 }}>
              <span className="grid place-items-center" style={{ width: 34, height: 34, borderRadius: 10, background: ['#ff9500', '#34c759', '#5856d6', '#ff2d55'][i], color: '#fff' }}><Icon name={r.icon ?? 'Circle'} size={18} /></span>
              <div className="flex flex-col"><span style={{ fontSize: 15, fontWeight: 600 }}>{r.label}</span><span style={{ fontSize: 13, color: ISUB }}>{r.hint}</span></div>
            </div>
          ))}
        </div>
        <span style={{ fontSize: 13, color: ISUB, padding: '0 16px', textTransform: 'uppercase' }}>Recent</span>
        <div className="flex flex-col overflow-hidden" style={{ background: '#fff', borderRadius: 12, marginTop: -8 }}>
          {acts.slice(4).map((r, i, a) => (
            <div key={i} className="relative flex items-center" style={{ height: 44, padding: '0 16px', gap: 12, fontSize: 17 }}>
              <Icon name="Clock" size={17} color={ISUB} /><span className="min-w-0 flex-1 truncate">{r.label}</span>
              {i < a.length - 1 && <span className="absolute" style={{ left: 45, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // m3-search · m3-bar · m3-dark
  const dark = kind === 'm3-dark';
  const bar = kind === 'm3-bar';
  const c = dark ? { bg: '#141218', sc: '#211f26', on: '#e6e0e9', onv: '#cac4d0', pc: '#4f378b', onpc: '#eaddff', p: '#d0bcff', sec: '#4a4458' } : { bg: SURF, sc: SCH, on: ON, onv: ONV, pc: PC, onpc: ONPC, p: accent, sec: SEC };
  return (
    <div data-m-root style={root(platform, w, { height: num(spec, 'height', 600), background: bar ? '#f7f2fa' : c.bg, borderRadius: 28, overflow: 'hidden', boxShadow: sh, color: c.on, position: 'relative' })}>
      <M3Status dark={dark} />
      <div className={bar ? 'flex flex-col' : 'flex flex-col'} style={bar ? { margin: '8px 12px', background: c.sc, borderRadius: 28, overflow: 'hidden' } : { background: c.sc }}>
        <div className="flex items-center" style={{ height: bar ? 56 : 72, padding: '0 16px', gap: 16, borderBottom: bar ? undefined : `1px solid ${dark ? '#49454f' : OUTV}` }}>
          <Icon name={bar ? 'Search' : 'ArrowLeft'} size={22} color={c.on} />
          <span className="min-w-0 flex-1 truncate" style={{ fontSize: 16 }}>{query}<span style={{ display: 'inline-block', width: 2, height: 18, background: c.p, verticalAlign: -3, marginLeft: 1 }} /></span>
          <Icon name="X" size={22} color={c.onv} />
        </div>
        {bar && (
          <div className="flex flex-wrap" style={{ gap: 8, padding: '0 16px 14px' }}>
            {pipes(spec, 'chips').map((ch, i) => <span key={ch} className="flex items-center" style={{ height: 32, padding: '0 12px', gap: 6, borderRadius: 8, fontSize: 14, fontWeight: 500, background: i === 0 ? c.sec : 'transparent', border: i === 0 ? undefined : `1px solid ${OUTV}`, color: c.on }}>{i === 0 && <Spark size={14} from="#4285f4" mid="#9b72cb" to="#d96570" />}{ch}</span>)}
          </div>
        )}
      </div>
      <div className="flex flex-col" style={{ padding: bar ? '4px 12px' : '8px 0' }}>
        <div data-m="ask-ai" className="flex items-center" style={{ margin: bar ? 0 : '4px 12px 8px', minHeight: 64, padding: '0 16px', gap: 16, borderRadius: bar ? 20 : 24, background: c.pc, color: c.onpc }}>
          <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 14, background: dark ? '#381e72' : '#fff' }}><Spark size={22} from="#4285f4" mid="#9b72cb" to="#d96570" /></span>
          <div className="flex min-w-0 flex-1 flex-col"><span style={{ fontSize: 16, fontWeight: 500 }}>{ai}</span><span className="truncate" style={{ fontSize: 14, opacity: 0.8 }}>{query}</span></div>
          <Icon name="ArrowUpRight" size={20} />
        </div>
        {rows.map((r, i) =>
          r.group ? (
            <span key={i} style={{ fontSize: 14, fontWeight: 500, color: c.p, padding: '14px 16px 6px' }}>{r.group}</span>
          ) : (
            <div key={i} className="flex items-center" style={{ minHeight: 56, padding: '0 16px', gap: 16, fontSize: 16 }}>
              <Icon name={r.icon ?? 'Circle'} size={22} color={c.onv} />
              <span className="min-w-0 flex-1 truncate">{r.label}</span>
              {r.hint && <span style={{ fontSize: 13, color: c.onv }}>{r.hint}</span>}
            </div>
          ),
        )}
      </div>
    </div>
  );
}

/* ================================================================== */
/* 8. Prompt attachments                                               */
/* ================================================================== */

type Att = { type: string; name: string; meta: string; state: string; scene: string };
const FILE_LOOK: Record<string, { icon: string; color: string }> = {
  pdf: { icon: 'FileText', color: '#e5484d' },
  sheet: { icon: 'FileSpreadsheet', color: '#16a34a' },
  code: { icon: 'FileCode', color: '#475467' },
  doc: { icon: 'FileText', color: '#2563eb' },
  link: { icon: 'Link2', color: '#7a5af8' },
  bad: { icon: 'FileWarning', color: '#98a2b3' },
  image: { icon: 'Image', color: '#0ea5e9' },
};
const isProg = (s: string) => /^\d+$/.test(s);

function Ring({ pct, size = 28, color = '#fff', track = 'rgba(255,255,255,0.35)' }: { pct: number; size?: number; color?: string; track?: string }) {
  const r = size / 2 - 3;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
      <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth="3" fill="none" />
      <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth="3" fill="none" strokeDasharray={`${(c * pct) / 100} ${c}`} strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`} />
    </svg>
  );
}

/**
 * ai-attachments kinds: composer · tray · drop (web) · ios-composer · ios-picker · ios-error (iOS) ·
 * m3-composer · m3-sheet · m3-list (Android).
 * Keys: files (| of "type;name;meta;state;scene" — type pdf/sheet/code/doc/link/image/bad, state done/0–100/error,
 * scene = image palette:shape), prompt, error, placeholder, accent, width, height, shadow.
 */
export function AiAttachmentsR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'composer');
  const files: Att[] = pipes(spec, 'files').map((f) => {
    const [type = 'doc', name = '', meta = '', state = 'done', scene = 'ocean:sea'] = f.split(';');
    return { type, name, meta, state, scene };
  });
  const prompt = str(spec, 'prompt');
  const error = str(spec, 'error');
  const placeholder = str(spec, 'placeholder', 'Ask anything');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#101828');
  const sh = shadow(spec);
  const w = num(spec, 'width', platform === 'web' ? 440 : 360);
  const imgs = files.filter((f) => f.type === 'image');
  const docs = files.filter((f) => f.type !== 'image');

  const Thumb = ({ f, size, r, x }: { f: Att; size: number; r: number; x: 'web' | 'ios' | 'm3' }) => {
    const [pal, shp] = f.scene.split(':');
    return (
      <span data-m="image-chip" className="relative block shrink-0" style={{ width: size, height: size }}>
        <span className="absolute inset-0 overflow-hidden" style={{ borderRadius: r, border: x === 'web' ? `1px solid ${LINE}` : undefined }}><Scene palette={pal} shape={shp} /></span>
        {isProg(f.state) && <span className="absolute inset-0 grid place-items-center" style={{ borderRadius: r, background: 'rgba(0,0,0,0.35)' }}><Ring pct={+f.state} size={size > 52 ? 30 : 24} /></span>}
        <span data-m="remove" className="absolute grid place-items-center" style={{ right: -6, top: -6, width: 20, height: 20, borderRadius: 10, background: x === 'm3' ? ON : x === 'ios' ? 'rgba(60,60,67,0.85)' : '#fff', color: x === 'web' ? INK : '#fff', border: x === 'web' ? `1px solid ${LINE}` : '2px solid #fff', boxShadow: x === 'web' ? SHADOW_SM : undefined }}><Icon name="X" size={11} strokeWidth={3} /></span>
      </span>
    );
  };
  const Chip = ({ f, dark, x }: { f: Att; dark?: boolean; x: 'web' | 'ios' | 'm3' }) => {
    const look = FILE_LOOK[f.type] ?? FILE_LOOK.doc;
    const err = f.state === 'error';
    return (
      <span data-m={err ? 'error-chip' : 'file-chip'} className="relative inline-flex shrink-0 items-center" style={{ height: x === 'm3' ? 48 : 52, maxWidth: 220, padding: '0 10px 0 6px', gap: 9, borderRadius: x === 'm3' ? 12 : x === 'ios' ? 14 : 10, background: err ? (dark ? 'rgba(240,68,56,0.12)' : '#fef3f2') : dark ? 'rgba(255,255,255,0.06)' : x === 'm3' ? SC : x === 'ios' ? '#fff' : '#fff', border: x === 'web' ? `1px solid ${err ? '#fecdca' : dark ? 'rgba(255,255,255,0.1)' : LINE}` : x === 'ios' && err ? '1px solid rgba(255,59,48,0.35)' : undefined }}>
        <span className="relative grid shrink-0 place-items-center" style={{ width: 38, height: 38, borderRadius: 8, background: err ? '#fee4e2' : look.color, color: err ? '#d92d20' : '#fff' }}>
          <Icon name={err ? 'FileWarning' : look.icon} size={19} />
          {isProg(f.state) && <span className="absolute inset-0 grid place-items-center" style={{ borderRadius: 8, background: 'rgba(0,0,0,0.35)' }}><Ring pct={+f.state} size={26} /></span>}
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="truncate" style={{ fontSize: 13, fontWeight: 600, color: err ? '#b42318' : dark ? '#f4f4f5' : x === 'm3' ? ON : INK }}>{f.name}</span>
          <span className="truncate" style={{ fontSize: 12, color: err ? '#d92d20' : dark ? '#a1a1aa' : x === 'm3' ? ONV : SUB }}>{err ? f.meta || 'Unsupported file' : isProg(f.state) ? `Uploading… ${f.state}%` : f.meta}</span>
        </span>
        <span data-m="remove" className="grid shrink-0 place-items-center" style={{ width: 20, height: 20, borderRadius: 10, color: dark ? '#a1a1aa' : SUB }}><Icon name="X" size={13} strokeWidth={2.4} /></span>
      </span>
    );
  };

  if (kind === 'composer' || kind === 'tray') {
    const dark = kind === 'tray';
    return (
      <div data-m-root style={root(platform, w, { background: dark ? '#18181b' : '#fff', borderRadius: 20, border: `1px solid ${dark ? 'rgba(255,255,255,0.1)' : '#d0d5dd'}`, boxShadow: sh, padding: 12, display: 'flex', flexDirection: 'column', gap: 10 })}>
        <div data-m="attachments" className="flex flex-wrap" style={{ gap: 8, paddingTop: 6 }}>
          {imgs.map((f, i) => <Thumb key={i} f={f} size={52} r={10} x="web" />)}
          {docs.map((f, i) => <Chip key={i} f={f} dark={dark} x="web" />)}
        </div>
        {error && <span className="flex items-center" style={{ gap: 6, fontSize: 12.5, color: dark ? '#fca5a5' : '#b42318' }}><Icon name="CircleAlert" size={14} />{error}</span>}
        <span style={{ fontSize: 15, color: prompt ? (dark ? '#f4f4f5' : INK) : '#98a2b3', lineHeight: 1.5, padding: '0 4px' }}>{prompt || placeholder}</span>
        <div className="flex items-center" style={{ gap: 6 }}>
          {['Plus', 'Globe'].map((ic) => <span key={ic} className="grid place-items-center" style={{ width: 32, height: 32, borderRadius: 16, border: `1px solid ${dark ? 'rgba(255,255,255,0.12)' : LINE}`, color: dark ? '#d4d4d8' : SUB }}><Icon name={ic} size={16} /></span>)}
          <span className="flex-1" />
          <span style={{ fontSize: 12, color: dark ? '#71717a' : '#98a2b3' }}>{files.filter((f) => f.state !== 'error').length} of 10 files</span>
          <span data-m="send" className="grid place-items-center" style={{ width: 32, height: 32, borderRadius: 16, background: files.some((f) => isProg(f.state)) ? (dark ? '#3f3f46' : '#e4e7ec') : dark ? '#fff' : accent, color: dark ? '#18181b' : '#fff' }}><Icon name="ArrowUp" size={17} strokeWidth={2.5} /></span>
        </div>
      </div>
    );
  }

  if (kind === 'drop') {
    return (
      <div data-m-root style={root(platform, w, { background: '#fff', borderRadius: 18, border: `1px solid ${LINE}`, boxShadow: sh, padding: 14, display: 'flex', flexDirection: 'column', gap: 12 })}>
        <div data-m="dropzone" className="flex flex-col items-center" style={{ borderRadius: 14, border: `2px dashed ${alpha(accent, 0.55)}`, background: alpha(accent, 0.04), padding: '22px 16px', gap: 8, textAlign: 'center' }}>
          <span className="grid place-items-center" style={{ width: 44, height: 44, borderRadius: 12, background: '#fff', border: `1px solid ${LINE}`, color: accent, boxShadow: SHADOW_SM }}><Icon name="CloudUpload" size={22} /></span>
          <span style={{ fontSize: 15, fontWeight: 600, color: INK }}>Drop files to add to this chat</span>
          <span style={{ fontSize: 13, color: SUB }}>PDF, DOCX, CSV, images · up to 30 MB each</span>
        </div>
        <div className="flex flex-col" style={{ gap: 8 }}>
          {files.map((f, i) => {
            const look = FILE_LOOK[f.type] ?? FILE_LOOK.doc;
            const err = f.state === 'error';
            return (
              <div key={i} className="flex items-center" style={{ gap: 12, padding: 10, borderRadius: 12, border: `1px solid ${err ? '#fecdca' : LINE}`, background: err ? '#fffbfa' : '#fff' }}>
                <span className="grid shrink-0 place-items-center" style={{ width: 36, height: 36, borderRadius: 8, background: alpha(err ? '#f04438' : look.color, 0.1), color: err ? '#d92d20' : look.color }}><Icon name={err ? 'FileWarning' : look.icon} size={18} /></span>
                <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 5 }}>
                  <div className="flex items-center" style={{ gap: 6 }}><span className="min-w-0 flex-1 truncate" style={{ fontSize: 13.5, fontWeight: 600, color: INK }}>{f.name}</span><span style={{ fontSize: 12, color: err ? '#d92d20' : SUB, whiteSpace: 'nowrap' }}>{err ? 'Failed' : isProg(f.state) ? `${f.state}%` : f.meta}</span></div>
                  {err ? <span style={{ fontSize: 12, color: '#b42318' }}>{f.meta}</span> : <span className="flex" style={{ height: 6, borderRadius: 3, background: '#f2f4f7', overflow: 'hidden' }}><span style={{ width: isProg(f.state) ? `${f.state}%` : '100%', background: isProg(f.state) ? accent : '#17b26a', borderRadius: 3 }} /></span>}
                </div>
                <span className="grid place-items-center" style={{ width: 28, height: 28, borderRadius: 6, color: SUB }}><Icon name={err ? 'RefreshCw' : isProg(f.state) ? 'X' : 'Trash2'} size={15} /></span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (kind === 'ios-composer' || kind === 'ios-picker' || kind === 'ios-error') {
    const H = num(spec, 'height', 520);
    return (
      <div data-m-root style={root(platform, w, { height: H, borderRadius: 40, overflow: 'hidden', boxShadow: sh, position: 'relative', background: '#fff' })}>
        <IosStatus />
        <div className="flex flex-col" style={{ padding: '6px 16px', gap: 8 }}>
          <div className="self-end" style={{ maxWidth: '78%', background: accent, color: '#fff', fontSize: 17, lineHeight: 1.3, padding: '8px 13px', borderRadius: 19 }}>Can you compare the two leases?</div>
          <div className="self-start" style={{ maxWidth: '82%', background: '#e9e9eb', fontSize: 17, lineHeight: 1.3, padding: '8px 13px', borderRadius: 19 }}>Sure — attach both PDFs and I’ll highlight rent, deposit and break clauses.</div>
        </div>
        {kind === 'ios-picker' && (
          <div data-m="attach-menu" className="absolute flex flex-col overflow-hidden" style={{ left: 12, bottom: 96, width: 230, ...GLASS, background: 'rgba(250,250,252,0.78)', borderRadius: 24 }}>
            {[['Image', 'Photos'], ['Camera', 'Camera'], ['Folder', 'Files'], ['Link', 'Paste link']].map(([ic, l], i) => (
              <div key={l} className="relative flex items-center justify-between" style={{ height: 48, padding: '0 18px', fontSize: 17 }}>
                {l}<Icon name={ic} size={20} />
                {i < 3 && <span className="absolute" style={{ left: 0, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
              </div>
            ))}
          </div>
        )}
        <div className="absolute flex flex-col" style={{ left: 10, right: 10, bottom: 22, gap: 8 }}>
          {kind === 'ios-error' && error && (
            <div data-m="error" className="flex items-start" style={{ ...GLASS, background: 'rgba(255,241,240,0.85)', borderRadius: 18, padding: '10px 14px', gap: 10, fontSize: 15, color: '#000', lineHeight: 1.3 }}>
              <Icon name="TriangleAlert" size={18} color="#ff3b30" style={{ marginTop: 1, flexShrink: 0 }} />
              <span className="min-w-0 flex-1">{error}</span>
            </div>
          )}
          <div className="flex items-end" style={{ gap: 8 }}>
            <span className="grid shrink-0 place-items-center" style={{ ...GLASS, width: 48, height: 48, borderRadius: 24, color: kind === 'ios-picker' ? '#fff' : '#000', background: kind === 'ios-picker' ? accent : GLASS.background }}><Icon name={kind === 'ios-picker' ? 'X' : 'Plus'} size={22} /></span>
            <div data-m="composer" className="flex min-w-0 flex-1 flex-col" style={{ ...GLASS, borderRadius: 24, padding: 8, gap: 8 }}>
              {kind !== 'ios-picker' && (
                <div className="flex overflow-hidden" style={{ gap: 10, padding: '6px 4px 0' }}>
                  {imgs.map((f, i) => <Thumb key={i} f={f} size={56} r={12} x="ios" />)}
                  {docs.map((f, i) => <Chip key={i} f={f} x="ios" />)}
                </div>
              )}
              <div className="flex items-center" style={{ minHeight: 32, padding: '0 4px 0 8px', gap: 8 }}>
                <span className="min-w-0 flex-1 truncate" style={{ fontSize: 17, color: prompt ? '#000' : 'rgba(60,60,67,0.3)' }}>{prompt || placeholder}</span>
                <span className="grid place-items-center" style={{ width: 32, height: 32, borderRadius: 16, background: prompt ? accent : 'rgba(120,120,128,0.2)', color: '#fff' }}><Icon name="ArrowUp" size={18} strokeWidth={2.6} /></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'm3-sheet') {
    const scenes = pipes(spec, 'recent');
    return (
      <div data-m-root style={root(platform, w, { height: num(spec, 'height', 560), borderRadius: 28, overflow: 'hidden', boxShadow: sh, position: 'relative', background: '#e6e0e9' })}>
        <div data-m="sheet" className="absolute flex flex-col" style={{ left: 0, right: 0, bottom: 0, background: SC, borderRadius: '28px 28px 0 0', padding: '10px 16px 20px', gap: 16 }}>
          <span className="self-center" style={{ width: 32, height: 4, borderRadius: 2, background: OUT, opacity: 0.4 }} />
          <div className="grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 8 }}>
            {[['Camera', 'Camera'], ['Image', 'Gallery'], ['Folder', 'Files'], ['HardDrive', 'Drive']].map(([ic, l], i) => (
              <div key={l} className="flex flex-col items-center" style={{ gap: 6 }}>
                <span className="grid place-items-center" style={{ width: 64, height: 64, borderRadius: i === 0 ? 32 : 20, background: i === 0 ? accent : SEC, color: i === 0 ? '#fff' : '#1d192b' }}><Icon name={ic} size={26} /></span>
                <span style={{ fontSize: 12, color: ONV, fontWeight: 500 }}>{l}</span>
              </div>
            ))}
          </div>
          <span style={{ fontSize: 14, fontWeight: 500, color: ONV }}>Recent photos</span>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 4 }}>
            {scenes.map((s, i) => {
              const [pal, shp] = s.split(':');
              const picked = i < 2;
              return (
                <span key={i} className="relative block" style={{ aspectRatio: '1 / 1', borderRadius: picked ? 24 : 4, overflow: 'hidden', transform: picked ? 'scale(0.9)' : undefined }}>
                  <Scene palette={pal} shape={shp} />
                  <span className="absolute grid place-items-center" style={{ right: 6, top: 6, width: 22, height: 22, borderRadius: 11, background: picked ? accent : 'rgba(0,0,0,0.25)', border: '2px solid #fff', color: '#fff', fontSize: 11, fontWeight: 600 }}>{picked ? i + 1 : ''}</span>
                </span>
              );
            })}
          </div>
          <span className="flex items-center justify-center self-end" style={{ height: 48, padding: '0 24px', borderRadius: 24, background: accent, color: '#fff', fontSize: 16, fontWeight: 500, gap: 8 }}>Attach 2</span>
        </div>
      </div>
    );
  }

  if (kind === 'm3-list') {
    return (
      <div data-m-root style={root(platform, w, { background: SURF, borderRadius: 28, boxShadow: sh, padding: 16, display: 'flex', flexDirection: 'column', gap: 4 })}>
        <span style={{ fontSize: 22, color: ON, padding: '4px 4px 12px' }}>{str(spec, 'title', 'Attachments')}</span>
        {files.map((f, i) => {
          const look = FILE_LOOK[f.type] ?? FILE_LOOK.doc;
          const err = f.state === 'error';
          const first = i === 0;
          const last = i === files.length - 1;
          return (
            <div key={i} className="flex items-center" style={{ minHeight: 72, padding: '0 16px', gap: 16, background: err ? '#f9dedc' : SC, borderRadius: `${first ? 20 : 4}px ${first ? 20 : 4}px ${last ? 20 : 4}px ${last ? 20 : 4}px` }}>
              {f.type === 'image' ? (
                <span style={{ width: 44, height: 44, borderRadius: 12, overflow: 'hidden', flexShrink: 0 }}><Scene palette={f.scene.split(':')[0]} shape={f.scene.split(':')[1]} /></span>
              ) : (
                <span className="grid shrink-0 place-items-center" style={{ width: 44, height: 44, borderRadius: 12, background: err ? ERR : PC, color: err ? '#fff' : ONPC }}><Icon name={err ? 'FileWarning' : look.icon} size={22} /></span>
              )}
              <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 6 }}>
                <span className="truncate" style={{ fontSize: 16, color: err ? '#410e0b' : ON }}>{f.name}</span>
                {isProg(f.state) ? (
                  <svg width="100%" height="8" viewBox="0 0 200 8" preserveAspectRatio="none" aria-hidden>
                    <path d={wavePath(Math.round(2 * +f.state), 2, 14, 4)} fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" />
                    <line x1={Math.round(2 * +f.state) + 6} y1="4" x2="198" y2="4" stroke={SEC} strokeWidth="3" strokeLinecap="round" />
                  </svg>
                ) : (
                  <span className="truncate" style={{ fontSize: 14, color: err ? '#8c1d18' : ONV }}>{f.meta}</span>
                )}
              </div>
              <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, color: err ? '#410e0b' : ONV }}><Icon name={err ? 'RefreshCw' : 'X'} size={20} /></span>
            </div>
          );
        })}
      </div>
    );
  }

  // m3-composer
  return (
    <div data-m-root style={root(platform, w, { background: SURF, borderRadius: 28, boxShadow: sh, padding: 12, display: 'flex', flexDirection: 'column', gap: 10 })}>
      <div data-m="composer" className="flex flex-col" style={{ background: SCH, borderRadius: 28, padding: 12, gap: 12 }}>
        <div className="flex flex-wrap" style={{ gap: 10, paddingTop: 6 }}>
          {imgs.map((f, i) => <Thumb key={i} f={f} size={64} r={16} x="m3" />)}
          {docs.map((f, i) => <Chip key={i} f={f} x="m3" />)}
        </div>
        {error && <span className="flex items-center" style={{ gap: 6, fontSize: 13, color: ERR }}><Icon name="CircleAlert" size={16} />{error}</span>}
        <div className="flex items-center" style={{ gap: 8 }}>
          <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, color: ONV }}><Icon name="Plus" size={22} /></span>
          <span className="min-w-0 flex-1 truncate" style={{ fontSize: 16, color: prompt ? ON : ONV }}>{prompt || placeholder}</span>
          <span className="grid place-items-center" style={{ width: 48, height: 48, borderRadius: 16, background: accent, color: '#fff' }}><Icon name="Send" size={20} /></span>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* 9. Artifact panel                                                   */
/* ================================================================== */

const KW = new Set(['import', 'from', 'export', 'default', 'function', 'const', 'let', 'return', 'if', 'else', 'map', 'useState', 'true', 'false', 'null', 'await', 'async', 'type', 'interface']);
/** Tiny syntax highlighter for TSX snippets (keywords, strings, tags, comments, numbers). */
function Hl({ line, dark = true }: { line: string; dark?: boolean }) {
  const C = dark ? { kw: '#ff7b72', str: '#a5d6ff', tag: '#7ee787', com: '#8b949e', num: '#79c0ff', fn: '#d2a8ff', txt: '#e6edf3' } : { kw: '#cf222e', str: '#0a3069', tag: '#116329', com: '#6e7781', num: '#0550ae', fn: '#8250df', txt: '#1f2328' };
  if (line.trim().startsWith('//')) return <span style={{ color: C.com }}>{line}</span>;
  const parts = line.split(/("[^"]*"|'[^']*'|`[^`]*`|<\/?[A-Za-z][\w.]*|\b\d+\b|\b[A-Za-z_]\w*(?=\()|\b[A-Za-z_]\w*\b)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (!p) return null;
        const color = /^["'`]/.test(p) ? C.str : p.startsWith('<') ? C.tag : /^\d+$/.test(p) ? C.num : KW.has(p) ? C.kw : /^[A-Za-z_]\w*$/.test(p) && parts[i + 1]?.startsWith('(') ? C.fn : C.txt;
        return <span key={i} style={{ color }}>{p}</span>;
      })}
    </>
  );
}

/**
 * ai-artifact kinds: doc · code · app (web split views) · ios-card · ios-sheet · ios-full (iOS) ·
 * m3-card · m3-pane · m3-code (Android).
 * Keys: title, type, version, versions, chat (| of "u:…" / "a:…"), heading, body (| paragraphs),
 * code (| lines), publish, accent, width, height, shadow.
 */
export function AiArtifactR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'doc');
  const title = str(spec, 'title', 'Q4 launch plan');
  const type = str(spec, 'type', 'Document');
  const version = num(spec, 'version', 3);
  const versions = num(spec, 'versions', 3);
  const chat = pipes(spec, 'chat').map((c) => ({ me: c.startsWith('u:'), text: c.replace(/^[ua]:/, '') }));
  const heading = str(spec, 'heading', title);
  const body = pipes(spec, 'body');
  const code = pipes(spec, 'code');
  const publish = str(spec, 'publish', 'Publish');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#d97757');
  const sh = shadow(spec);
  const w = num(spec, 'width', platform === 'web' ? 480 : 360);
  const h = num(spec, 'height', platform === 'web' ? 360 : 640);
  const mono = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace";

  const DocPreview = ({ size = 1 }: { size?: number }) => (
    <div className="flex flex-col" style={{ gap: 8 * size }}>
      <span style={{ fontSize: 17 * size, fontWeight: 700, color: INK, letterSpacing: -0.2, lineHeight: 1.25 }}>{heading}</span>
      {body.map((p, i) => <p key={i} style={{ margin: 0, fontSize: 12.5 * size, lineHeight: 1.55, color: '#475467' }}>{p}</p>)}
      <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1.4fr) minmax(0,1fr) minmax(0,0.8fr)', fontSize: 11.5 * size, border: `1px solid ${LINE}`, borderRadius: 6, overflow: 'hidden' }}>
        {['Milestone', 'Owner', 'Date', 'Private beta', 'Priya', 'Nov 3', 'Pricing page', 'Leo', 'Nov 10', 'GA launch', 'Marta', 'Dec 1'].map((c, i) => (
          <span key={i} className="truncate" style={{ padding: '5px 7px', fontWeight: i < 3 ? 600 : 400, background: i < 3 ? BG : '#fff', borderBottom: i < 9 ? `1px solid ${LINE}` : undefined, color: INK }}>{c}</span>
        ))}
      </div>
    </div>
  );
  const AppPreview = ({ r = 12 }: { r?: number }) => (
    <div className="grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 6 }}>
      <div className="flex flex-col" style={{ gridColumn: '1 / -1', borderRadius: r, padding: 10, background: 'linear-gradient(135deg,#fb923c,#f43f5e)', color: '#fff', gap: 2 }}>
        <span style={{ fontSize: 11, opacity: 0.85 }}>Streak</span>
        <span style={{ fontSize: 24, fontWeight: 800, letterSpacing: -0.5 }}>23 days</span>
        <span className="flex" style={{ gap: 3, marginTop: 4 }}>{Array.from({ length: 14 }, (_, i) => <span key={i} style={{ flex: 1, height: 14, borderRadius: 3, background: i % 5 === 3 ? 'rgba(255,255,255,0.3)' : '#fff' }} />)}</span>
      </div>
      {[['Run', '5.2 km', '#10b981', 0.8], ['Read', '24 pages', '#6366f1', 0.6], ['Water', '1.8 L', '#0ea5e9', 0.72], ['Sleep', '7h 40m', '#a855f7', 0.95]].map(([l, v, c, p]) => (
        <div key={String(l)} className="flex flex-col" style={{ borderRadius: r, padding: 10, background: '#fff', border: `1px solid ${LINE}`, gap: 6 }}>
          <span style={{ fontSize: 11, color: SUB }}>{l}</span>
          <span style={{ fontSize: 15, fontWeight: 700, color: INK }}>{v}</span>
          <span className="flex" style={{ height: 5, borderRadius: 3, background: '#f2f4f7' }}><span style={{ width: `${Number(p) * 100}%`, background: String(c), borderRadius: 3 }} /></span>
        </div>
      ))}
    </div>
  );
  const CodeView = ({ dark = true, size = 11.5, start = 1 }: { dark?: boolean; size?: number; start?: number }) => (
    <div data-m="code" style={{ fontFamily: mono, fontSize: size, lineHeight: 1.65, whiteSpace: 'pre' }}>
      {code.map((l, i) => (
        <div key={i} className="flex">
          <span style={{ width: 24, flexShrink: 0, color: dark ? '#484f58' : '#8c959f', textAlign: 'right', paddingRight: 10 }}>{start + i}</span>
          <span className="truncate"><Hl line={l} dark={dark} /></span>
        </div>
      ))}
    </div>
  );

  if (kind === 'doc' || kind === 'code' || kind === 'app') {
    const codeTab = kind === 'code';
    return (
      <div data-m-root style={root(platform, w, { height: h, background: '#faf9f7', borderRadius: 14, border: `1px solid ${LINE}`, boxShadow: sh, overflow: 'hidden', display: 'grid', gridTemplateColumns: 'minmax(0, 0.8fr) minmax(0, 1.2fr)' })}>
        <div data-m="chat" className="flex flex-col" style={{ padding: 12, gap: 10, borderRight: `1px solid ${LINE}` }}>
          {chat.map((m, i) => (
            <div key={i} className={m.me ? 'self-end' : 'self-start'} style={{ fontSize: 12.5, lineHeight: 1.45, color: INK, background: m.me ? '#efece6' : 'transparent', padding: m.me ? '7px 10px' : 0, borderRadius: 10, maxWidth: '100%' }}>{m.text}</div>
          ))}
          <div data-m="artifact-chip" className="flex items-center" style={{ gap: 8, padding: 8, borderRadius: 10, background: '#fff', border: `1.5px solid ${accent}` }}>
            <span className="grid place-items-center" style={{ width: 26, height: 26, borderRadius: 6, background: alpha(accent, 0.12), color: accent }}><Icon name={kind === 'doc' ? 'FileText' : 'Code'} size={14} /></span>
            <span className="flex min-w-0 flex-col"><span className="truncate" style={{ fontSize: 12, fontWeight: 600, color: INK }}>{title}</span><span style={{ fontSize: 11, color: SUB }}>{type} · v{version}</span></span>
          </div>
          <div className="mt-auto flex items-center" style={{ height: 34, borderRadius: 10, border: `1px solid ${LINE}`, background: '#fff', padding: '0 4px 0 10px', fontSize: 12, color: '#98a2b3' }}>
            <span className="flex-1 truncate">Reply…</span>
            <span className="grid place-items-center" style={{ width: 24, height: 24, borderRadius: 6, background: accent, color: '#fff' }}><Icon name="ArrowUp" size={13} strokeWidth={2.6} /></span>
          </div>
        </div>
        <div data-m="panel" className="flex min-w-0 flex-col" style={{ background: codeTab ? '#0d1117' : '#fff' }}>
          <div className="flex items-center" style={{ height: 44, padding: '0 10px', gap: 6, borderBottom: `1px solid ${codeTab ? '#30363d' : LINE}` }}>
            <div className="flex" style={{ padding: 2, borderRadius: 7, background: codeTab ? '#161b22' : '#f2f4f7' }}>
              {['Preview', 'Code'].map((t) => {
                const on = (t === 'Code') === codeTab;
                return <span key={t} style={{ height: 24, padding: '0 8px', borderRadius: 5, fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', background: on ? (codeTab ? '#30363d' : '#fff') : 'transparent', color: on ? (codeTab ? '#e6edf3' : INK) : codeTab ? '#8b949e' : SUB, boxShadow: on && !codeTab ? SHADOW_SM : undefined }}>{t}</span>;
              })}
            </div>
            <span data-m="versions" className="flex items-center" style={{ gap: 2, height: 26, padding: '0 6px', borderRadius: 6, fontSize: 12, color: codeTab ? '#8b949e' : SUB, border: `1px solid ${codeTab ? '#30363d' : LINE}` }}>v{version}<span style={{ opacity: 0.6 }}>/{versions}</span><Icon name="ChevronDown" size={12} /></span>
            <span className="flex-1" />
            <Icon name="Copy" size={14} color={codeTab ? '#8b949e' : SUB} />
            <Btn bg={codeTab ? '#e6edf3' : INK} color={codeTab ? '#0d1117' : '#fff'} h={26} px={9} size={12} r={6}>{publish}</Btn>
          </div>
          <div className="min-h-0 flex-1 overflow-hidden" style={{ padding: codeTab ? '10px 6px' : 14 }}>
            {codeTab ? <CodeView /> : kind === 'app' ? <AppPreview /> : <DocPreview />}
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-card' || kind === 'm3-card') {
    const ios = kind === 'ios-card';
    return (
      <div data-m-root style={root(platform, w, { height: num(spec, 'height', 520), borderRadius: ios ? 40 : 28, overflow: 'hidden', boxShadow: sh, position: 'relative', background: ios ? '#fff' : SURF })}>
        {ios ? <IosStatus /> : <M3Status />}
        <div className="flex flex-col" style={{ padding: '8px 16px', gap: 10 }}>
          {chat.map((m, i) => (
            <div key={i} className={m.me ? 'self-end' : 'self-start'} style={{ maxWidth: '84%', fontSize: ios ? 17 : 16, lineHeight: 1.35, padding: m.me ? '8px 13px' : '0 2px', borderRadius: ios ? 19 : 20, background: m.me ? (ios ? accent : SEC) : 'transparent', color: m.me && ios ? '#fff' : ios ? '#000' : ON }}>{m.text}</div>
          ))}
          <div data-m="artifact-card" className="flex flex-col overflow-hidden" style={{ borderRadius: ios ? 22 : 24, background: ios ? IBG : SC, border: ios ? '0.5px solid rgba(60,60,67,0.12)' : undefined }}>
            <div style={{ height: 150, padding: 14, overflow: 'hidden', background: ios ? '#fafafa' : SCH, maskImage: 'linear-gradient(to bottom, #000 70%, transparent)' }}>
              {type === 'App' ? <AppPreview r={10} /> : <DocPreview size={0.9} />}
            </div>
            <div className="flex items-center" style={{ padding: 12, gap: 10 }}>
              <span className="grid shrink-0 place-items-center" style={{ width: 36, height: 36, borderRadius: ios ? 10 : 12, background: ios ? '#fff' : PC, color: ios ? accent : ONPC }}><Icon name={type === 'App' ? 'Code' : 'FileText'} size={18} /></span>
              <div className="flex min-w-0 flex-1 flex-col"><span className="truncate" style={{ fontSize: ios ? 17 : 16, fontWeight: ios ? 600 : 500, color: ios ? '#000' : ON }}>{title}</span><span style={{ fontSize: ios ? 13 : 12, color: ios ? ISUB : ONV }}>{type} · Version {version} of {versions}</span></div>
              <span style={{ height: ios ? 34 : 40, padding: '0 16px', borderRadius: ios ? 17 : 20, background: ios ? '#fff' : accent, color: ios ? accent : '#fff', fontSize: ios ? 15 : 14, fontWeight: 600, display: 'flex', alignItems: 'center' }}>Open</span>
            </div>
          </div>
        </div>
        <div className="absolute flex items-center" style={{ left: 12, right: 12, bottom: ios ? 24 : 16, gap: 8, ...(ios ? GLASS : { background: SCH }), height: ios ? 48 : 56, borderRadius: 28, padding: '0 6px 0 18px' }}>
          <span className="flex-1" style={{ fontSize: ios ? 17 : 16, color: ios ? 'rgba(60,60,67,0.3)' : ONV }}>Ask for changes</span>
          <span className="grid place-items-center" style={{ width: ios ? 36 : 44, height: ios ? 36 : 44, borderRadius: ios ? 18 : 14, background: accent, color: '#fff' }}><Icon name="ArrowUp" size={18} strokeWidth={2.6} /></span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-sheet' || kind === 'ios-full') {
    const full = kind === 'ios-full';
    const codeTab = bool(spec, 'codeTab', false);
    return (
      <div data-m-root style={root(platform, w, { height: h, borderRadius: 40, overflow: 'hidden', boxShadow: sh, position: 'relative', background: full ? '#f4f4f6' : 'rgba(0,0,0,0.4)' })}>
        {!full && <div style={{ height: 54, background: '#d1d1d6' }} />}
        <div className="flex flex-col" style={full ? { height: '100%' } : { position: 'absolute', left: 0, right: 0, top: 46, bottom: 0, background: '#fff', borderRadius: '38px 38px 0 0' }}>
          {full ? <IosStatus /> : <span className="self-center" style={{ width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)', marginTop: 6 }} />}
          <div className="flex items-center justify-between" style={{ padding: '6px 14px', gap: 8 }}>
            <span className="grid place-items-center" style={{ ...GLASS, width: 40, height: 40, borderRadius: 20 }}><Icon name={full ? 'ChevronLeft' : 'X'} size={20} /></span>
            <div className="flex min-w-0 flex-col items-center"><span className="truncate" style={{ fontSize: 15, fontWeight: 600 }}>{title}</span><span style={{ fontSize: 12, color: ISUB }}>{type}</span></div>
            <span className="flex items-center" style={{ ...GLASS, height: 40, borderRadius: 20, padding: '0 14px', fontSize: 15, fontWeight: 600, background: accent, color: '#fff' }}>{publish}</span>
          </div>
          {!full && (
            <div className="flex" style={{ margin: '6px 16px 10px', padding: 2, borderRadius: 9, background: IFILL }}>
              {['Preview', 'Code'].map((t) => {
                const on = (t === 'Code') === codeTab;
                return <span key={t} className="flex flex-1 items-center justify-center" style={{ height: 28, borderRadius: 7, fontSize: 13, fontWeight: on ? 600 : 500, background: on ? '#fff' : 'transparent', boxShadow: on ? '0 3px 8px rgba(0,0,0,0.12)' : undefined }}>{t}</span>;
              })}
            </div>
          )}
          <div className="flex-1 overflow-hidden" style={{ padding: full ? '10px 16px' : '4px 16px', background: codeTab ? '#fff' : undefined }}>
            {codeTab ? <CodeView dark={false} size={12} /> : type === 'App' ? <AppPreview r={16} /> : <DocPreview size={1.15} />}
          </div>
        </div>
        <div className="absolute flex items-center justify-center" style={{ left: 0, right: 0, bottom: 26, gap: 8 }}>
          <span data-m="versions" className="flex items-center" style={{ ...GLASS, height: 48, borderRadius: 24, padding: '0 6px', gap: 2, fontSize: 15 }}>
            <span className="grid place-items-center" style={{ width: 36, height: 36, color: version > 1 ? '#000' : 'rgba(60,60,67,0.3)' }}><Icon name="ChevronLeft" size={20} /></span>
            <span style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 500 }}>Version {version} of {versions}</span>
            <span className="grid place-items-center" style={{ width: 36, height: 36, color: version < versions ? '#000' : 'rgba(60,60,67,0.3)' }}><Icon name="ChevronRight" size={20} /></span>
          </span>
          {full && <span className="grid place-items-center" style={{ ...GLASS, width: 48, height: 48, borderRadius: 24 }}><Icon name="Code" size={20} /></span>}
        </div>
      </div>
    );
  }

  // m3-pane · m3-code
  const codeTab = kind === 'm3-code';
  return (
    <div data-m-root style={root(platform, w, { height: h, borderRadius: 28, overflow: 'hidden', boxShadow: sh, position: 'relative', background: codeTab ? '#141218' : SURF, color: codeTab ? '#e6e0e9' : ON })}>
      <M3Status dark={codeTab} />
      <div className="flex items-center" style={{ height: 64, padding: '0 8px 0 16px', gap: 12 }}>
        <Icon name="X" size={22} />
        <div className="flex min-w-0 flex-1 flex-col"><span className="truncate" style={{ fontSize: 18 }}>{title}</span><span style={{ fontSize: 12, color: codeTab ? '#cac4d0' : ONV }}>{type}</span></div>
        <span data-m="versions" className="flex items-center" style={{ height: 32, padding: '0 8px 0 12px', borderRadius: 8, border: `1px solid ${codeTab ? '#938f99' : OUTV}`, fontSize: 14, fontWeight: 500, gap: 4 }}>v{version}<Icon name="ChevronDown" size={16} /></span>
        <span className="grid place-items-center" style={{ width: 40, height: 40 }}><Icon name="EllipsisVertical" size={20} /></span>
      </div>
      <div className="flex" style={{ borderBottom: `1px solid ${codeTab ? '#49454f' : OUTV}` }}>
        {['Preview', 'Code'].map((t) => {
          const on = (t === 'Code') === codeTab;
          const col = codeTab ? '#d0bcff' : accent;
          return (
            <span key={t} className="flex flex-1 flex-col items-center justify-end" style={{ height: 48, fontSize: 14, fontWeight: 500, color: on ? col : codeTab ? '#cac4d0' : ONV, gap: 12 }}>
              {t}
              <span style={{ width: 56, height: 3, borderRadius: '3px 3px 0 0', background: on ? col : 'transparent' }} />
            </span>
          );
        })}
      </div>
      <div style={{ padding: 16 }}>{codeTab ? <CodeView size={12.5} /> : type === 'App' ? <AppPreview r={20} /> : <DocPreview size={1.1} />}</div>
      <span data-m="publish" className="absolute flex items-center" style={{ right: 16, bottom: 20, height: 56, padding: '0 20px', borderRadius: 16, background: codeTab ? '#4f378b' : PC, color: codeTab ? '#eaddff' : ONPC, fontSize: 16, fontWeight: 500, gap: 10, boxShadow: '0 3px 6px rgba(0,0,0,0.18)' }}><Icon name="Rocket" size={22} />{publish}</span>
    </div>
  );
}

/* ================================================================== */
/* 10. Usage & limits                                                  */
/* ================================================================== */

/**
 * ai-usage kinds: meter · banner · credits (web) · ios-settings · ios-banner · ios-paywall (iOS) ·
 * m3-card · m3-limit · m3-credits (Android).
 * Keys: left, limit, unit, reset, plan, message, credits, days (| daily spend), rows (| of "Label=used/limit"),
 * cta, price, accent, width, height, shadow.
 */
export function AiUsageR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'meter');
  const left = num(spec, 'left', 32);
  const limit = num(spec, 'limit', 50);
  const unit = str(spec, 'unit', 'messages');
  const reset = str(spec, 'reset', '6 PM');
  const plan = str(spec, 'plan', 'Plus');
  const message = str(spec, 'message');
  const credits = str(spec, 'credits', '$18.40');
  const days = pipes(spec, 'days').map(Number);
  const rows = pipes(spec, 'rows').map((r) => {
    const [l, v = ''] = r.split('=');
    const [u, m] = v.split('/');
    return { l, u, m };
  });
  const cta = str(spec, 'cta', 'Upgrade');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#7a5af8');
  const sh = shadow(spec);
  const w = num(spec, 'width', platform === 'web' ? 400 : 360);
  const usedPct = limit ? (limit - left) / limit : 0;
  const low = left / Math.max(1, limit) <= 0.1;
  const barColor = low ? '#f04438' : accent;

  if (kind === 'banner') {
    return (
      <div data-m-root style={root(platform, w, { display: 'flex', flexDirection: 'column', gap: 0 })}>
        <div data-m="rate-limit" className="flex items-start" style={{ gap: 10, padding: '12px 14px', borderRadius: '16px 16px 0 0', background: '#fffaeb', border: '1px solid #fedf89', borderBottom: 'none' }}>
          <Icon name="Hourglass" size={17} color="#dc6803" style={{ marginTop: 1, flexShrink: 0 }} />
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 8 }}>
            <span style={{ fontSize: 13.5, lineHeight: 1.45, color: '#93370d' }}>{message}</span>
            <div className="flex flex-wrap" style={{ gap: 6 }}>
              <Btn bg="#fff" color="#93370d" border="#fedf89" h={28} px={10} size={12} icon="Zap">{str(spec, 'fallback', 'Switch to Lumen Fast')}</Btn>
              <Btn bg={accent} color="#fff" h={28} px={10} size={12}>{cta}</Btn>
            </div>
          </div>
          <Icon name="X" size={15} color="#b54708" />
        </div>
        <div className="flex flex-col" style={{ background: '#fff', borderRadius: 16, border: `1px solid #d0d5dd`, boxShadow: sh, padding: 12, gap: 10, marginTop: -6, position: 'relative' }}>
          <span style={{ fontSize: 15, color: '#98a2b3', padding: '0 4px' }}>Message Lumen Pro…</span>
          <div className="flex items-center" style={{ gap: 6 }}>
            <span className="flex items-center" style={{ height: 28, gap: 4, padding: '0 10px', borderRadius: 14, background: '#f2f4f7', fontSize: 12, fontWeight: 600, color: '#98a2b3' }}>Lumen Pro<Icon name="Lock" size={11} /></span>
            <span style={{ fontSize: 12, color: SUB }}>Resets at {reset}</span>
            <span className="flex-1" />
            <span className="grid place-items-center" style={{ width: 32, height: 32, borderRadius: 16, background: '#e4e7ec', color: '#fff' }}><Icon name="ArrowUp" size={17} strokeWidth={2.5} /></span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'credits') {
    const max = Math.max(1, ...days);
    return (
      <div data-m-root style={root(platform, w, { background: BG, borderRadius: 20, border: `1px solid ${LINE}`, boxShadow: sh, padding: 10, display: 'grid', gridTemplateColumns: 'minmax(0,1.1fr) minmax(0,1fr)', gap: 8 })}>
        <div className="flex flex-col" style={{ gridColumn: '1 / -1', background: INK, color: '#fff', borderRadius: 14, padding: 16, gap: 4, position: 'relative', overflow: 'hidden' }}>
          <span className="absolute" style={{ right: -40, top: -60, width: 180, height: 180, borderRadius: 90, background: `radial-gradient(circle, ${alpha(accent, 0.7)}, transparent 70%)` }} />
          <span style={{ fontSize: 12, color: '#98a2b3', position: 'relative' }}>Credit balance</span>
          <span data-m="balance" style={{ fontSize: 44, fontWeight: 700, letterSpacing: -1.5, lineHeight: 1.05, position: 'relative', fontVariantNumeric: 'tabular-nums' }}>{credits}</span>
          <span style={{ fontSize: 12, color: '#98a2b3', position: 'relative' }}>{message}</span>
        </div>
        <div className="flex flex-col" style={{ background: '#fff', borderRadius: 14, padding: 14, gap: 10, border: `1px solid ${LINE}` }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: SUB }}>Last 7 days</span>
          <div data-m="chart" className="flex items-end" style={{ height: 64, gap: 5 }}>
            {days.map((d, i) => <span key={i} className="flex-1" style={{ height: `${(d / max) * 100}%`, borderRadius: 4, background: i === days.length - 1 ? accent : alpha(accent, 0.25) }} />)}
          </div>
          <span style={{ fontSize: 12, color: SUB }}>Avg ${(days.reduce((a, b) => a + b, 0) / Math.max(1, days.length)).toFixed(2)}/day</span>
        </div>
        <div className="flex flex-col" style={{ background: '#fff', borderRadius: 14, padding: 14, gap: 8, border: `1px solid ${LINE}` }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: SUB }}>Top up</span>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 5 }}>
            {['$10', '$25', '$50'].map((p, i) => <span key={p} className="flex items-center justify-center" style={{ height: 30, borderRadius: 8, fontSize: 13, fontWeight: 600, border: `1px solid ${i === 1 ? accent : LINE}`, color: i === 1 ? accent : INK, background: i === 1 ? alpha(accent, 0.06) : '#fff' }}>{p}</span>)}
          </div>
          <span className="flex items-center" style={{ gap: 8, fontSize: 12, color: INK }}>
            <span className="relative" style={{ width: 28, height: 16, borderRadius: 8, background: accent }}><span className="absolute" style={{ right: 2, top: 2, width: 12, height: 12, borderRadius: 6, background: '#fff' }} /></span>
            Auto-recharge at $5
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-settings') {
    return (
      <div data-m-root style={root(platform, w, { background: IBG, borderRadius: 32, overflow: 'hidden', boxShadow: sh, paddingBottom: 24 })}>
        <div className="flex items-center" style={{ height: 44, padding: '0 8px', color: accent, fontSize: 17, marginTop: 8 }}><Icon name="ChevronLeft" size={24} strokeWidth={2.4} />Settings</div>
        <div style={{ padding: '2px 16px 12px', fontSize: 34, fontWeight: 700 }}>Usage</div>
        <div className="flex flex-col" style={{ margin: '0 16px', background: '#fff', borderRadius: 12, padding: 16, gap: 10 }}>
          <div className="flex items-baseline" style={{ gap: 6 }}>
            <span style={{ fontSize: 34, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{left}</span>
            <span style={{ fontSize: 17, color: ISUB }}>of {limit} {unit} left</span>
          </div>
          <div data-m="meter" className="flex" style={{ gap: 2, height: 8 }}>
            {Array.from({ length: 25 }, (_, i) => <span key={i} className="flex-1" style={{ borderRadius: 2, background: i / 25 < usedPct ? barColor : 'rgba(120,120,128,0.16)' }} />)}
          </div>
          <span style={{ fontSize: 15, color: ISUB }}>Resets today at {reset}</span>
        </div>
        <span style={{ display: 'block', fontSize: 13, color: ISUB, padding: '22px 32px 6px', textTransform: 'uppercase' }}>By model</span>
        <div className="flex flex-col overflow-hidden" style={{ margin: '0 16px', background: '#fff', borderRadius: 12 }}>
          {rows.map((r, i) => (
            <div key={i} className="relative flex items-center" style={{ height: 44, padding: '0 16px', fontSize: 17, gap: 8 }}>
              <span className="flex-1">{r.l}</span>
              <span style={{ color: ISUB, fontVariantNumeric: 'tabular-nums' }}>{r.m ? `${r.u} / ${r.m}` : r.u}</span>
              {i < rows.length - 1 && <span className="absolute" style={{ left: 16, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
            </div>
          ))}
        </div>
        <div className="flex flex-col overflow-hidden" style={{ margin: '22px 16px 0', background: '#fff', borderRadius: 12 }}>
          <div className="flex items-center" style={{ minHeight: 60, padding: '0 16px', gap: 12 }}>
            <span className="grid place-items-center" style={{ width: 29, height: 29, borderRadius: 7, background: 'linear-gradient(135deg,#ff9500,#ff2d55)', color: '#fff' }}><Icon name="Crown" size={16} /></span>
            <div className="flex min-w-0 flex-1 flex-col"><span style={{ fontSize: 17, color: accent }}>{cta}</span><span style={{ fontSize: 13, color: ISUB }}>{message}</span></div>
            <Icon name="ChevronRight" size={18} color="rgba(60,60,67,0.3)" />
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-banner') {
    return (
      <div data-m-root style={root(platform, w, { height: num(spec, 'height', 440), borderRadius: 40, overflow: 'hidden', boxShadow: sh, position: 'relative', background: '#fff' })}>
        <IosStatus />
        <div className="flex flex-col" style={{ padding: '6px 16px', gap: 8 }}>
          <div className="self-end" style={{ maxWidth: '78%', background: accent, color: '#fff', fontSize: 17, lineHeight: 1.3, padding: '8px 13px', borderRadius: 19 }}>Draft a toast for Sam’s farewell</div>
          <div className="self-start" style={{ maxWidth: '86%', fontSize: 17, lineHeight: 1.4, color: '#000' }}>To Sam — who made every Monday standup feel like a Friday. Lisbon’s lucky to get you…</div>
        </div>
        <div className="absolute flex flex-col" style={{ left: 10, right: 10, bottom: 22, gap: 8 }}>
          <div data-m="limit-banner" className="flex items-center" style={{ ...GLASS, borderRadius: 22, padding: '10px 10px 10px 14px', gap: 10 }}>
            <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden>
              <circle cx="15" cy="15" r="12" stroke="rgba(120,120,128,0.2)" strokeWidth="3.5" fill="none" />
              <circle cx="15" cy="15" r="12" stroke={low ? '#ff9500' : accent} strokeWidth="3.5" fill="none" strokeDasharray={`${75.4 * (left / Math.max(1, limit))} 75.4`} strokeLinecap="round" transform="rotate(-90 15 15)" />
            </svg>
            <div className="flex min-w-0 flex-1 flex-col"><span style={{ fontSize: 15, fontWeight: 600 }}>{left} {unit} left</span><span className="truncate" style={{ fontSize: 13, color: ISUB }}>Until {reset} · {plan}</span></div>
            <span style={{ height: 34, padding: '0 14px', borderRadius: 17, background: '#000', color: '#fff', fontSize: 15, fontWeight: 600, display: 'flex', alignItems: 'center' }}>{cta}</span>
          </div>
          <div className="flex items-center" style={{ gap: 8 }}>
            <div className="flex flex-1 items-center" style={{ ...GLASS, height: 48, borderRadius: 24, padding: '0 16px', fontSize: 17, color: 'rgba(60,60,67,0.3)' }}>Ask anything</div>
            <span className="grid place-items-center" style={{ ...GLASS, width: 48, height: 48, borderRadius: 24 }}><Icon name="AudioLines" size={20} /></span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-paywall') {
    const opts = pipes(spec, 'rows').map((r) => {
      const [l, u = '', m = ''] = r.split('=');
      return { l, u, m };
    });
    return (
      <div data-m-root style={root(platform, w, { borderRadius: 32, overflow: 'hidden', boxShadow: sh, background: '#fff', position: 'relative' })}>
        <div className="relative flex flex-col items-center" style={{ padding: '22px 24px 18px', gap: 10, background: 'radial-gradient(80% 90% at 50% 0%, rgba(175,82,222,0.25), rgba(90,200,250,0.12) 55%, #fff 100%)' }}>
          <span className="absolute grid place-items-center" style={{ right: 14, top: 14, ...GLASS, width: 32, height: 32, borderRadius: 16 }}><Icon name="X" size={16} /></span>
          <Orb size={64} colors={['#5ac8fa', '#af52de', '#ff2d55', '#ffcc00']} glow={0.4} />
          <span style={{ fontSize: 28, fontWeight: 700, textAlign: 'center', lineHeight: 1.15, marginTop: 6 }}>{str(spec, 'headline', 'You’ve used today’s free messages')}</span>
          <span style={{ fontSize: 15, color: ISUB, textAlign: 'center' }}>{message}</span>
        </div>
        <div className="flex flex-col" style={{ padding: '0 16px', gap: 10 }}>
          {opts.map((o, i) => (
            <div key={i} className="flex items-center" style={{ minHeight: 64, padding: '0 16px', gap: 12, borderRadius: 16, border: i === 0 ? `2px solid ${accent}` : '1px solid rgba(60,60,67,0.18)', background: i === 0 ? alpha(accent, 0.05) : '#fff' }}>
              <span className="grid place-items-center" style={{ width: 22, height: 22, borderRadius: 11, border: i === 0 ? undefined : '1.5px solid rgba(60,60,67,0.3)', background: i === 0 ? accent : undefined, color: '#fff' }}>{i === 0 && <Icon name="Check" size={14} strokeWidth={3} />}</span>
              <div className="flex min-w-0 flex-1 flex-col"><span style={{ fontSize: 17, fontWeight: 600 }}>{o.l}</span><span style={{ fontSize: 13, color: ISUB }}>{o.m}</span></div>
              <span style={{ fontSize: 17, fontWeight: 600 }}>{o.u}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-col items-center" style={{ padding: '16px 16px 22px', gap: 10 }}>
          <span data-m="cta" className="flex w-full items-center justify-center" style={{ height: 52, borderRadius: 26, background: accent, color: '#fff', fontSize: 17, fontWeight: 600, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35)' }}>{cta}</span>
          <span style={{ fontSize: 13, color: ISUB }}>Or wait — free messages reset at {reset}</span>
        </div>
      </div>
    );
  }

  if (kind === 'm3-limit') {
    return (
      <div data-m-root style={root(platform, w, { height: num(spec, 'height', 420), borderRadius: 28, overflow: 'hidden', boxShadow: sh, position: 'relative', background: SURF })}>
        <M3Status />
        <div className="flex flex-col" style={{ padding: '8px 16px', gap: 10 }}>
          <div className="self-end" style={{ maxWidth: '80%', background: SEC, color: '#1d192b', fontSize: 16, lineHeight: '24px', padding: '10px 16px', borderRadius: 24 }}>Make the itinerary vegetarian-friendly</div>
          <div style={{ fontSize: 16, lineHeight: '24px', color: ON }}>Done — I swapped day 2’s dinner for Ao 26 Vegan Food Project and added…</div>
        </div>
        <div className="absolute flex flex-col" style={{ left: 12, right: 12, bottom: 16, gap: 10 }}>
          <div data-m="snackbar" className="flex items-center" style={{ background: '#322f35', color: '#f5eff7', borderRadius: 4, minHeight: 48, padding: '6px 8px 6px 16px', gap: 8, fontSize: 14, lineHeight: '20px', boxShadow: '0 3px 6px rgba(0,0,0,0.2)' }}>
            <span className="min-w-0 flex-1">{message}</span>
            <span style={{ color: '#d0bcff', fontWeight: 500, padding: '0 8px', whiteSpace: 'nowrap' }}>{cta}</span>
          </div>
          <div className="flex items-center" style={{ height: 56, borderRadius: 28, background: SCH, padding: '0 6px 0 20px', gap: 8, opacity: 0.6 }}>
            <span className="flex-1" style={{ fontSize: 16, color: ONV }}>Available at {reset}</span>
            <span className="grid place-items-center" style={{ width: 44, height: 44, borderRadius: 14, background: alpha(ON, 0.12), color: alpha(ON, 0.38) }}><Icon name="Send" size={20} /></span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'm3-credits') {
    const tx = pipes(spec, 'tx').map((t) => t.split(';'));
    return (
      <div data-m-root style={root(platform, w, { height: num(spec, 'height', 600), borderRadius: 28, overflow: 'hidden', boxShadow: sh, position: 'relative', background: SURF })}>
        <M3Status />
        <div className="flex items-center" style={{ height: 64, padding: '0 16px', gap: 16, color: ON }}><Icon name="ArrowLeft" size={22} /><span style={{ fontSize: 22 }}>Credits</span></div>
        <div className="flex flex-col" style={{ margin: '0 16px', borderRadius: 28, padding: 24, gap: 6, background: PC, color: ONPC }}>
          <span style={{ fontSize: 14, fontWeight: 500 }}>Balance</span>
          <span data-m="balance" style={{ fontSize: 57, lineHeight: '64px', fontWeight: 400, letterSpacing: -0.25 }}>{credits}</span>
          <span style={{ fontSize: 14, opacity: 0.8 }}>{message}</span>
        </div>
        <span style={{ display: 'block', fontSize: 14, fontWeight: 500, color: accent, padding: '20px 32px 8px' }}>Recent activity</span>
        <div className="flex flex-col">
          {tx.map(([ic, l, s, v], i) => (
            <div key={i} className="flex items-center" style={{ minHeight: 64, padding: '0 16px 0 24px', gap: 16 }}>
              <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, background: SEC, color: '#1d192b' }}><Icon name={ic ?? 'Coins'} size={20} /></span>
              <div className="flex min-w-0 flex-1 flex-col"><span className="truncate" style={{ fontSize: 16, color: ON }}>{l}</span><span style={{ fontSize: 14, color: ONV }}>{s}</span></div>
              <span style={{ fontSize: 14, color: v?.startsWith('+') ? '#146c2e' : ONV, fontVariantNumeric: 'tabular-nums' }}>{v}</span>
            </div>
          ))}
        </div>
        <span data-m="fab" className="absolute flex items-center" style={{ right: 16, bottom: 20, height: 56, padding: '0 20px', borderRadius: 16, background: accent, color: '#fff', fontSize: 16, fontWeight: 500, gap: 10, boxShadow: '0 3px 6px rgba(0,0,0,0.2)' }}><Icon name="Plus" size={22} />{cta}</span>
      </div>
    );
  }

  if (kind === 'm3-card') {
    const R = 52;
    const C = 2 * Math.PI * R;
    return (
      <div data-m-root style={root(platform, w, { background: SC, borderRadius: 28, boxShadow: sh, padding: 24, display: 'flex', flexDirection: 'column', gap: 18 })}>
        <div className="flex items-center" style={{ gap: 20 }}>
          <span className="relative grid shrink-0 place-items-center" style={{ width: 124, height: 124 }}>
            <svg width="124" height="124" viewBox="0 0 124 124" className="absolute inset-0" aria-hidden>
              <circle cx="62" cy="62" r={R} stroke={SEC} strokeWidth="10" fill="none" />
              <circle cx="62" cy="62" r={R} stroke={accent} strokeWidth="10" fill="none" strokeDasharray={`${C * (left / Math.max(1, limit))} ${C}`} strokeLinecap="round" transform="rotate(-90 62 62)" />
            </svg>
            <span className="flex flex-col items-center"><span style={{ fontSize: 36, lineHeight: '40px', color: ON }}>{left}</span><span style={{ fontSize: 12, color: ONV }}>of {limit}</span></span>
          </span>
          <div className="flex min-w-0 flex-col" style={{ gap: 6 }}>
            <span style={{ fontSize: 22, lineHeight: '28px', color: ON }}>{unit[0]?.toUpperCase() + unit.slice(1)} left</span>
            <span style={{ fontSize: 14, color: ONV }}>Resets at {reset}</span>
            <span className="self-start" style={{ height: 24, padding: '0 10px', borderRadius: 12, background: PC, color: ONPC, fontSize: 12, fontWeight: 500, display: 'flex', alignItems: 'center' }}>{plan} plan</span>
          </div>
        </div>
        <div className="flex flex-col" style={{ gap: 2 }}>
          {rows.map((r, i) => (
            <div key={i} className="flex items-center" style={{ minHeight: 48, padding: '0 16px', gap: 12, background: SURF, borderRadius: i === 0 ? '16px 16px 4px 4px' : i === rows.length - 1 ? '4px 4px 16px 16px' : 4 }}>
              <span className="flex-1" style={{ fontSize: 15, color: ON }}>{r.l}</span>
              <span style={{ fontSize: 14, color: ONV, fontVariantNumeric: 'tabular-nums' }}>{r.m ? `${r.u}/${r.m}` : r.u}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center" style={{ gap: 12, padding: 16, borderRadius: 20, background: SURF }}>
          <Icon name="Crown" size={22} color={accent} />
          <span className="min-w-0 flex-1" style={{ fontSize: 14, color: ON, lineHeight: '20px' }}>{message}</span>
          <span style={{ height: 40, padding: '0 20px', borderRadius: 20, background: accent, color: '#fff', fontSize: 14, fontWeight: 500, display: 'flex', alignItems: 'center' }}>{cta}</span>
        </div>
      </div>
    );
  }

  // meter (web default)
  return (
    <div data-m-root style={root(platform, w, { background: '#fff', borderRadius: 16, border: `1px solid ${LINE}`, boxShadow: sh, overflow: 'hidden' })}>
      <div className="flex flex-col" style={{ padding: 18, gap: 12 }}>
        <div className="flex items-center" style={{ gap: 8 }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: INK }}>Usage</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: accent, background: alpha(accent, 0.1), padding: '2px 8px', borderRadius: 10 }}>{plan}</span>
          <span className="ml-auto flex items-center" style={{ gap: 4, fontSize: 12, color: SUB }}><Icon name="Clock" size={12} />Resets {reset}</span>
        </div>
        <div className="flex items-baseline" style={{ gap: 6 }}>
          <span style={{ fontSize: 30, fontWeight: 700, color: INK, letterSpacing: -0.6, fontVariantNumeric: 'tabular-nums' }}>{left}</span>
          <span style={{ fontSize: 14, color: SUB }}>of {limit} {unit} left</span>
        </div>
        <div data-m="meter" role="meter" aria-valuenow={limit - left} aria-valuemax={limit} className="flex" style={{ height: 8, borderRadius: 4, background: '#f2f4f7', overflow: 'hidden' }}>
          <span style={{ width: `${usedPct * 100}%`, background: barColor, borderRadius: 4 }} />
        </div>
        <div className="flex flex-col" style={{ gap: 8, paddingTop: 4 }}>
          {rows.map((r, i) => (
            <div key={i} className="flex items-center" style={{ fontSize: 13, gap: 8 }}>
              <span className="flex-1" style={{ color: '#344054' }}>{r.l}</span>
              <span style={{ color: SUB, fontVariantNumeric: 'tabular-nums' }}>{r.m ? `${r.u} / ${r.m}` : r.u}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center" style={{ gap: 12, padding: '12px 18px', background: `linear-gradient(90deg, ${alpha(accent, 0.08)}, ${alpha('#ec4899', 0.06)})`, borderTop: `1px solid ${LINE}` }}>
        <Spark size={18} from={accent} to="#ec4899" />
        <span className="min-w-0 flex-1" style={{ fontSize: 13, color: '#344054', lineHeight: 1.4 }}>{message}</span>
        <Btn bg={accent} color="#fff" h={32}>{cta}</Btn>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export const RENDERERS_B02: Record<string, ComponentType<RenderProps>> = {
  'ai-thinking': AiThinkingR,
  'ai-voice': AiVoiceR,
  'ai-agent-plan': AiAgentPlanR,
  'ai-image-grid': AiImageGridR,
  'ai-inline-edit': AiInlineEditR,
  'ai-summary': AiSummaryR,
  'ai-command-bar': AiCommandBarR,
  'ai-attachments': AiAttachmentsR,
  'ai-artifact': AiArtifactR,
  'ai-usage': AiUsageR,
};
