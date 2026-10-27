/**
 * View elements, batch 2: badge, carousel, chip, divider, gallery, loading indicator, map pin,
 * side navigation, skeleton and status dot. Photos and maps are drawn with SVG so every variation
 * reads as a real product screen without external images.
 */
import { useId, type CSSProperties, type ComponentType, type ReactNode } from 'react';
import { Check, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { PLATFORM_FONT } from '../lib/platform';
import type { ComponentSpec } from '../types';
import { Icon, alpha, bool, list, num, shadow, str, type RenderProps } from './util';

/** `|`-separated list that keeps empty entries so index i always belongs to item i. */
const pipes = (spec: ComponentSpec, key: string): string[] => {
  const raw = str(spec, key);
  return raw ? raw.split('|').map((s) => s.trim()) : [];
};

const INK = '#101828';
const SUB = '#667085';
const LINE = '#eaecf0';
const IOS_BLUE = '#007aff';
const IOS_RED = '#ff3b30';
const IOS_GREEN = '#34c759';
const IOS_BG = '#f2f2f7';
const IOS_SEP = 'rgba(60,60,67,0.18)';
const IOS_SUB = 'rgba(60,60,67,0.6)';
const M3P = '#6750a4';
const M3_ON = '#1d1b20';
const M3_VAR = '#49454f';
const M3_SURF = '#fef7ff';
const M3_CONT = '#f3edf7';
const M3_SEC = '#e8def8';
const M3_OUTV = '#cac4d0';
const M3_ERR = '#b3261e';

const sid = (id: string) => id.replace(/[^a-zA-Z0-9]/g, '');

/* ------------------------------------------------------------------ */
/* Shared: photo scenes                                                */
/* ------------------------------------------------------------------ */

/**
 * A "photo" drawn as an SVG landscape. kind: sunset · mountains · beach · city · forest · desert ·
 * aurora · lake · cabin · lavender · concert · food · headphones · sneaker · art:#hex:#hex
 */
export function Scene({ kind, style, children, className, m }: { kind: string; m?: string; style?: CSSProperties; children?: ReactNode; className?: string }) {
  const uid = sid(useId());
  const g = (n: string) => `${uid}${n}`;
  const u = (n: string) => `url(#${uid}${n})`;
  const sky = (id: string, stops: string[]) => (
    <linearGradient id={g(id)} x1="0" y1="0" x2="0" y2="1">
      {stops.map((c, i) => (
        <stop key={i} offset={`${(i / (stops.length - 1)) * 100}%`} stopColor={c} />
      ))}
    </linearGradient>
  );
  let body: ReactNode;
  const k = kind.split(':')[0];
  switch (k) {
    case 'mountains':
      body = (
        <>
          <defs>{sky('s', ['#6fa8dc', '#b9dcf5', '#e6f3fb'])}</defs>
          <rect width="200" height="150" fill={u('s')} />
          <polygon points="0,112 38,62 66,92 108,40 148,86 176,62 200,78 200,150 0,150" fill="#93a9c4" />
          <polygon points="108,40 98,53 104,51 108,57 113,51 119,55" fill="#fff" />
          <polygon points="38,62 31,71 36,70 40,74 44,69" fill="#fff" />
          <polygon points="0,150 0,118 48,82 92,124 138,92 200,128 200,150" fill="#4f6d8f" />
          <polygon points="0,150 0,136 30,128 70,138 120,130 160,140 200,134 200,150" fill="#2f4a3f" />
        </>
      );
      break;
    case 'beach':
      body = (
        <>
          <defs>
            {sky('s', ['#7cc8f0', '#c9efff'])}
            {sky('w', ['#1597b8', '#4fd1d0'])}
          </defs>
          <rect width="200" height="150" fill={u('s')} />
          <circle cx="160" cy="30" r="11" fill="#fff8d6" />
          <rect y="72" width="200" height="34" fill={u('w')} />
          <path d="M0 104 Q100 88 200 102 L200 150 L0 150Z" fill="#f2d7a2" />
          <path d="M0 104 Q100 88 200 102" stroke="#fff" strokeWidth="2.5" fill="none" opacity="0.85" />
          <path d="M42 150 Q44 112 58 80" stroke="#6b4f2a" strokeWidth="3.5" fill="none" />
          {[-60, -20, 20, 60, 100].map((r) => (
            <ellipse key={r} cx="58" cy="80" rx="20" ry="5" fill="#2e7d4f" transform={`rotate(${r} 58 80) translate(14 0)`} />
          ))}
        </>
      );
      break;
    case 'city': {
      const bs = [[0, 70, 22], [24, 50, 18], [44, 88, 26], [72, 40, 20], [94, 66, 24], [120, 96, 18], [140, 58, 26], [168, 80, 32]];
      body = (
        <>
          <defs>{sky('s', ['#0b1d3a', '#3b3f7a', '#c86b85', '#f2a65a'])}</defs>
          <rect width="200" height="150" fill={u('s')} />
          <circle cx="160" cy="26" r="8" fill="#fdf1d2" />
          {bs.map(([x, h, w]) => (
            <g key={x}>
              <rect x={x} y={150 - h} width={w} height={h} fill="#10142a" />
              {Array.from({ length: Math.floor(h / 10) }, (_, r) =>
                Array.from({ length: Math.floor(w / 7) }, (_, c) =>
                  (r * 7 + c * 3 + x) % 4 === 0 ? null : <rect key={`${r}-${c}`} x={x + 3 + c * 7} y={150 - h + 5 + r * 10} width="3" height="4" fill="#ffd27a" opacity={(r + c) % 3 === 0 ? 0.35 : 0.85} />,
                ),
              )}
            </g>
          ))}
        </>
      );
      break;
    }
    case 'forest': {
      const pine = (x: number, base: number, h: number, fill: string) => <polygon key={`${x}${base}`} points={`${x},${base - h} ${x - h / 3.2},${base} ${x + h / 3.2},${base}`} fill={fill} />;
      body = (
        <>
          <defs>{sky('s', ['#cfe5d6', '#a6cbb0'])}</defs>
          <rect width="200" height="150" fill={u('s')} />
          {[10, 34, 60, 86, 112, 140, 166, 192].map((x) => pine(x, 112, 48, '#7fa88c'))}
          {[0, 26, 52, 80, 108, 134, 162, 190].map((x, i) => pine(x + 6, 150, 70 + (i % 3) * 10, '#2f5d46'))}
          <rect y="140" width="200" height="10" fill="#244a37" />
        </>
      );
      break;
    }
    case 'desert':
      body = (
        <>
          <defs>{sky('s', ['#f7c59f', '#f28f6b'])}</defs>
          <rect width="200" height="150" fill={u('s')} />
          <circle cx="62" cy="58" r="18" fill="#fff1d6" />
          <path d="M0 98 Q60 76 120 96 T200 90 L200 150 L0 150Z" fill="#e3905e" />
          <path d="M0 120 Q70 96 140 118 T200 112 L200 150 L0 150Z" fill="#c86d42" />
          <path d="M0 140 Q90 122 200 138 L200 150 L0 150Z" fill="#9f4f2c" />
        </>
      );
      break;
    case 'aurora':
      body = (
        <>
          <defs>
            {sky('s', ['#04101f', '#0b2a3d', '#12445a'])}
            <linearGradient id={g('a')} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#3ef0a5" />
              <stop offset="60%" stopColor="#38d8c9" />
              <stop offset="100%" stopColor="#8a5cf6" />
            </linearGradient>
            <filter id={g('b')}>
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>
          <rect width="200" height="150" fill={u('s')} />
          {[[20, 14], [48, 30], [90, 10], [130, 24], [170, 12], [186, 40], [70, 48], [150, 50]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="0.9" fill="#fff" opacity="0.8" />
          ))}
          <path d="M-10 80 Q50 20 100 60 T210 40" stroke={u('a')} strokeWidth="18" fill="none" filter={u('b')} opacity="0.9" />
          <path d="M-10 96 Q60 50 120 82 T210 64" stroke={u('a')} strokeWidth="8" fill="none" filter={u('b')} opacity="0.6" />
          <polygon points="0,150 0,118 30,104 60,122 96,98 130,120 170,104 200,116 200,150" fill="#03101a" />
        </>
      );
      break;
    case 'lake':
      body = (
        <>
          <defs>
            {sky('s', ['#fcd9bd', '#f6b8a4'])}
            {sky('w', ['#a9b8d8', '#7f93bd'])}
          </defs>
          <rect width="200" height="150" fill={u('s')} />
          <polygon points="0,92 40,52 74,80 110,44 150,78 200,58 200,92" fill="#8a7aa6" />
          <polygon points="0,92 30,74 70,90 120,70 170,88 200,80 200,92" fill="#5d5a85" />
          <rect y="92" width="200" height="58" fill={u('w')} />
          <polygon points="0,92 40,128 74,104 110,136 150,106 200,124 200,92" fill="#8a7aa6" opacity="0.35" />
          {[100, 108, 118].map((y, i) => (
            <rect key={y} x={70 + i * 8} y={y} width={50 - i * 14} height="1.2" fill="#fff" opacity="0.5" />
          ))}
        </>
      );
      break;
    case 'cabin':
      body = (
        <>
          <defs>{sky('s', ['#141f3b', '#2f4a78', '#5b78a6'])}</defs>
          <rect width="200" height="150" fill={u('s')} />
          {[[30, 20], [80, 12], [140, 28], [176, 16]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1" fill="#fff" />)}
          <path d="M0 112 Q100 96 200 112 L200 150 L0 150Z" fill="#e6eef8" />
          {[16, 36, 160, 184].map((x, i) => <polygon key={x} points={`${x},${70 + (i % 2) * 8} ${x - 12},${116} ${x + 12},${116}`} fill="#13243a" />)}
          <rect x="78" y="86" width="46" height="28" fill="#5a3a28" />
          <polygon points="72,88 101,64 130,88" fill="#2b1b14" />
          <polygon points="72,88 101,64 130,88 126,88 101,68 76,88" fill="#fff" />
          <rect x="88" y="94" width="10" height="9" fill="#ffcc66" />
          <rect x="106" y="94" width="10" height="9" fill="#ffcc66" />
          <circle cx="102" cy="100" r="26" fill="#ffcc66" opacity="0.12" />
        </>
      );
      break;
    case 'lavender':
      body = (
        <>
          <defs>{sky('s', ['#9fb6f5', '#e8c6ef', '#fbe0d0'])}</defs>
          <rect width="200" height="150" fill={u('s')} />
          <circle cx="150" cy="64" r="12" fill="#fff4e0" />
          <rect y="78" width="200" height="72" fill="#7d5ba6" />
          {Array.from({ length: 9 }, (_, i) => (
            <polygon key={i} points={`${100 + (i - 4) * 6},78 ${100 + (i - 4) * 6 + 2},78 ${100 + (i - 4) * 46 + 10},150 ${100 + (i - 4) * 46 - 10},150`} fill="#a77fd6" />
          ))}
          <rect x="140" y="70" width="18" height="10" fill="#e9d7b8" />
          <polygon points="138,71 149,63 160,71" fill="#b0563f" />
        </>
      );
      break;
    case 'concert':
      body = (
        <>
          <defs>{sky('s', ['#1a0638', '#4b0f6e', '#a2216b'])}</defs>
          <rect width="200" height="150" fill={u('s')} />
          {[30, 80, 120, 170].map((x, i) => (
            <polygon key={x} points={`${x},0 ${x - 6},0 ${x - 40 + i * 20},150 ${x + 20 + i * 4},150`} fill={['#ff5fd2', '#5fd6ff', '#ffe066', '#ff7a59'][i]} opacity="0.22" />
          ))}
          <path d="M0 150 L0 128 Q8 118 16 128 Q22 116 30 126 Q40 112 50 126 Q58 118 66 128 Q76 110 86 124 Q96 116 106 128 Q116 112 126 126 Q136 118 146 128 Q156 112 166 126 Q176 118 186 128 Q194 120 200 126 L200 150Z" fill="#0b0216" />
          <path d="M62 118 L58 96 M140 116 L146 94" stroke="#0b0216" strokeWidth="4" strokeLinecap="round" />
        </>
      );
      break;
    case 'food':
      body = (
        <>
          <rect width="200" height="150" fill="#e9d3b0" />
          <rect width="200" height="150" fill="#c98f5a" opacity="0.18" />
          <circle cx="100" cy="76" r="58" fill="#fdfaf3" />
          <circle cx="100" cy="76" r="44" fill="#f4ecdc" />
          {[[86, 66, 9], [108, 62, 8], [98, 84, 10], [116, 82, 7], [82, 86, 7]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#d9492b" />)}
          {[[94, 70, -30], [112, 74, 40], [90, 92, 10]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx="6" ry="3" fill="#3f8a3a" transform={`rotate(${r} ${x} ${y})`} />)}
          <path d="M70 70 Q100 58 130 76 M74 84 Q100 72 126 90" stroke="#f2c14e" strokeWidth="3" fill="none" opacity="0.8" />
          <rect x="168" y="20" width="6" height="110" rx="3" fill="#b9a690" />
        </>
      );
      break;
    case 'headphones':
      body = (
        <>
          <defs>{sky('s', ['#f6d5f7', '#fbe9d7'])}</defs>
          <rect width="200" height="150" fill={u('s')} />
          <ellipse cx="100" cy="128" rx="54" ry="6" fill="#000" opacity="0.08" />
          <path d="M62 92 Q62 34 100 34 Q138 34 138 92" stroke="#1d1d1f" strokeWidth="8" fill="none" strokeLinecap="round" />
          <rect x="50" y="80" width="26" height="42" rx="12" fill="#1d1d1f" />
          <rect x="124" y="80" width="26" height="42" rx="12" fill="#1d1d1f" />
          <rect x="54" y="86" width="6" height="28" rx="3" fill="#3a3a3c" />
          <rect x="140" y="86" width="6" height="28" rx="3" fill="#3a3a3c" />
        </>
      );
      break;
    case 'sneaker':
      body = (
        <>
          <defs>{sky('s', ['#d7f0e4', '#b2dfca'])}</defs>
          <rect width="200" height="150" fill={u('s')} />
          <ellipse cx="102" cy="112" rx="62" ry="6" fill="#000" opacity="0.08" />
          <path d="M42 102 Q44 76 66 72 L92 66 Q104 80 128 84 Q158 88 164 104 Z" fill="#fff" />
          <path d="M40 102 L166 104 Q166 112 156 112 L48 112 Q40 112 40 102Z" fill="#ff5a3c" />
          <path d="M70 92 Q100 80 132 96" stroke="#1d1d1f" strokeWidth="5" fill="none" strokeLinecap="round" />
          {[0, 1, 2].map((i) => <path key={i} d={`M${78 + i * 7} ${70 + i * 2} l7 6`} stroke="#9aa5b1" strokeWidth="1.6" />)}
        </>
      );
      break;
    case 'art': {
      const [, a = '#ff5f6d', b = '#ffc371'] = kind.split(':');
      body = (
        <>
          <defs>
            <linearGradient id={g('s')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={a} />
              <stop offset="100%" stopColor={b} />
            </linearGradient>
          </defs>
          <rect width="200" height="150" fill={u('s')} />
          <circle cx="150" cy="40" r="46" fill="#fff" opacity="0.18" />
          <circle cx="50" cy="128" r="60" fill="#000" opacity="0.12" />
          <path d="M0 96 Q60 60 120 92 T200 70" stroke="#fff" strokeWidth="2" fill="none" opacity="0.4" />
        </>
      );
      break;
    }
    default:
      body = (
        <>
          <defs>
            {sky('s', ['#2e1f5e', '#c8457a', '#ff9a5a', '#ffd27a'])}
            {sky('w', ['#5a2f6e', '#1f1640'])}
          </defs>
          <rect width="200" height="150" fill={u('s')} />
          <circle cx="100" cy="96" r="22" fill="#fff1c1" />
          <rect y="96" width="200" height="54" fill={u('w')} />
          {[102, 108, 115, 122].map((y, i) => <rect key={y} x={82 + i * 4} y={y} width={36 - i * 8} height="1.6" rx="0.8" fill="#ffd27a" opacity={0.75 - i * 0.12} />)}
          <path d="M0 96 Q30 78 64 96Z" fill="#3a2456" />
          <path d="M140 96 Q172 82 200 90 L200 96Z" fill="#3a2456" />
        </>
      );
  }
  return (
    <div data-m={m} className={className} style={{ position: "relative", overflow: "hidden", ...style }}>
      <svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden>
        {body}
      </svg>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shared: device chrome                                               */
/* ------------------------------------------------------------------ */

function IosStatus({ dark = false, bg = 'transparent' }: { dark?: boolean; bg?: string }) {
  const c = dark ? '#fff' : '#000';
  return (
    <div className="flex items-center justify-between" style={{ height: 44, padding: '0 22px 0 30px', background: bg, color: c, fontSize: 15, fontWeight: 600 }}>
      <span>9:41</span>
      <span className="flex items-center" style={{ gap: 5 }}>
        <Icon name="SignalHigh" size={15} strokeWidth={2.6} />
        <Icon name="Wifi" size={15} strokeWidth={2.6} />
        <Icon name="BatteryFull" size={20} strokeWidth={1.8} />
      </span>
    </div>
  );
}

function DroidStatus({ bg = 'transparent', dark = false }: { bg?: string; dark?: boolean }) {
  const c = dark ? '#fff' : M3_ON;
  return (
    <div className="flex items-center justify-between" style={{ height: 32, padding: '0 18px', background: bg, color: c, fontSize: 13, fontWeight: 500 }}>
      <span>9:30</span>
      <span className="flex items-center" style={{ gap: 4 }}>
        <Icon name="Wifi" size={14} strokeWidth={2.4} />
        <Icon name="SignalHigh" size={14} strokeWidth={2.4} />
        <Icon name="BatteryFull" size={16} strokeWidth={2} />
      </span>
    </div>
  );
}

/** Initials avatar with a stable colour. */
const AV_COLORS = ['#f04438', '#7a5af8', '#0ba5ec', '#12b76a', '#f79009', '#ee46bc', '#2e90fa', '#15b79e'];
function Avatar({ name, size = 36, ring, style }: { name: string; size?: number; ring?: string; style?: CSSProperties }) {
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const c = AV_COLORS[[...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % AV_COLORS.length];
  return (
    <span className="grid shrink-0 place-items-center" style={{ width: size, height: size, borderRadius: size / 2, background: `linear-gradient(135deg, ${alpha(c, 0.75)}, ${c})`, color: '#fff', fontSize: size * 0.38, fontWeight: 600, boxShadow: ring ? `0 0 0 2px ${ring}` : undefined, ...style }}>
      {initials}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Badge                                                               */
/* ------------------------------------------------------------------ */

const STATUS_TONE: Record<string, { fg: string; bg: string; dot: string; border: string }> = {
  paid: { fg: '#067647', bg: '#ecfdf3', dot: '#17b26a', border: '#abefc6' },
  succeeded: { fg: '#067647', bg: '#ecfdf3', dot: '#17b26a', border: '#abefc6' },
  pending: { fg: '#b54708', bg: '#fffaeb', dot: '#f79009', border: '#fedf89' },
  failed: { fg: '#b42318', bg: '#fef3f2', dot: '#f04438', border: '#fecdca' },
  draft: { fg: '#344054', bg: '#f2f4f7', dot: '#98a2b3', border: '#d0d5dd' },
  refunded: { fg: '#5925dc', bg: '#f4f3ff', dot: '#7a5af8', border: '#d9d6fe' },
};
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Count bubble used by several badge styles. value: number · 'dot' · '' */
function CountBadge({ value, max = 99, color = '#f04438', size = 18, border = '#fff', fontSize = 11, style }: { value: string; max?: number; color?: string; size?: number; border?: string; fontSize?: number; style?: CSSProperties }) {
  if (!value) return null;
  if (value === 'dot') return <span data-m="badge" style={{ width: size, height: size, borderRadius: size / 2, background: color, boxShadow: border ? `0 0 0 2px ${border}` : undefined, ...style }} />;
  const n = +value;
  const text = Number.isNaN(n) ? value : n > max ? `${max}+` : String(n);
  return (
    <span data-m="badge" className="inline-flex items-center justify-center" style={{ minWidth: size, height: size, padding: `0 ${Math.max(4, size / 4)}px`, borderRadius: size / 2, background: color, color: '#fff', fontSize, fontWeight: 600, lineHeight: 1, boxShadow: border ? `0 0 0 2px ${border}` : undefined, fontVariantNumeric: 'tabular-nums', ...style }}>
      {text}
    </span>
  );
}

/**
 * style: status (invoice table pills) · counts (app header icons) · inline (menu labels) ·
 * appicons (iOS home screen) · tabbar (iOS) · settings (iOS rows) · m3nav · m3top · m3list
 */
export function BadgeR({ spec, platform }: RenderProps) {
  const style = str(spec, 'style', 'status');
  const font = PLATFORM_FONT[platform];
  const w = num(spec, 'width', platform === 'web' ? 400 : 340);
  const color = str(spec, 'badgeColor', platform === 'ios' ? IOS_RED : platform === 'android' ? M3_ERR : '#f04438');
  const max = num(spec, 'max', 99);

  if (style === 'status') {
    const ids = pipes(spec, 'ids'), names = pipes(spec, 'names'), amounts = pipes(spec, 'amounts'), sts = list(spec, 'statuses');
    const dot = bool(spec, 'dot', true), radius = num(spec, 'radius', 999), bordered = bool(spec, 'bordered');
    return (
      <div data-m-root style={{ width: w, background: '#fff', border: `1px solid ${LINE}`, borderRadius: 12, overflow: 'hidden', boxShadow: shadow(spec), fontFamily: font }}>
        <div className="flex items-center justify-between" style={{ padding: '14px 16px', borderBottom: `1px solid ${LINE}` }}>
          <span style={{ fontSize: 15, fontWeight: 600, color: INK }}>{str(spec, 'title', 'Invoices')}</span>
          <span style={{ fontSize: 13, color: SUB }}>{str(spec, 'meta', 'Last 30 days')}</span>
        </div>
        {ids.map((id, i) => {
          const t = STATUS_TONE[sts[i]] ?? STATUS_TONE.draft;
          return (
            <div key={id} className="flex items-center" style={{ gap: 12, padding: '12px 16px', borderBottom: i < ids.length - 1 ? `1px solid ${LINE}` : undefined }}>
              <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
                <span className="truncate" style={{ fontSize: 14, fontWeight: 500, color: INK }}>{names[i]}</span>
                <span style={{ fontSize: 12.5, color: SUB, fontVariantNumeric: 'tabular-nums' }}>{id}</span>
              </div>
              <span style={{ fontSize: 14, fontWeight: 500, color: INK, fontVariantNumeric: 'tabular-nums' }}>{amounts[i]}</span>
              <span data-m={i === 0 ? 'badge' : undefined} className="inline-flex items-center" style={{ width: 92, justifyContent: 'flex-end' }}>
                <span className="inline-flex items-center" style={{ gap: 6, height: num(spec, 'height', 22), padding: '0 8px', borderRadius: radius, background: t.bg, color: t.fg, fontSize: 12, fontWeight: 500, boxShadow: bordered ? `inset 0 0 0 1px ${t.border}` : undefined }}>
                  {dot && <span style={{ width: 6, height: 6, borderRadius: 3, background: t.dot }} />}
                  {cap(sts[i] ?? 'draft')}
                </span>
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  if (style === 'counts') {
    const icons = list(spec, 'icons'), counts = list(spec, 'counts');
    const accent = str(spec, 'accent', '#3b5bdb');
    return (
      <div data-m-root className="flex items-center" style={{ width: w, height: 60, padding: '0 16px', gap: 6, background: '#fff', border: `1px solid ${LINE}`, borderRadius: 12, boxShadow: shadow(spec), fontFamily: font }}>
        <span className="grid place-items-center" style={{ width: 28, height: 28, borderRadius: 8, background: accent, color: '#fff' }}>
          <Icon name={str(spec, 'brandIcon', 'Plane')} size={16} />
        </span>
        <span className="flex-1" style={{ fontSize: 15, fontWeight: 700, color: INK, marginLeft: 4 }}>{str(spec, 'brand', 'Wayfare')}</span>
        {icons.map((ic, i) => (
          <span key={ic} className="relative grid place-items-center" style={{ width: 40, height: 40, borderRadius: 10, color: '#344054', background: i === 0 ? '#f2f4f7' : undefined }}>
            <Icon name={ic} size={20} />
            {counts[i] && counts[i] !== '0' && (
              <CountBadge value={counts[i]} max={max} color={color} size={counts[i] === 'dot' ? 9 : 18} style={{ position: 'absolute', top: counts[i] === 'dot' ? 9 : 3, right: counts[i] === 'dot' ? 10 : 2 }} />
            )}
          </span>
        ))}
        <Avatar name={str(spec, 'user', 'Maya Patel')} size={32} style={{ marginLeft: 6 }} />
      </div>
    );
  }

  if (style === 'inline') {
    const items = pipes(spec, 'items'), icons = list(spec, 'icons'), tags = pipes(spec, 'tags');
    const accent = str(spec, 'accent', '#7a5af8');
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, padding: 6, background: '#fff', borderRadius: 12, boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}`, fontFamily: font }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: SUB, padding: '8px 10px 6px' }}>{str(spec, 'title', 'Workspace')}</span>
        {items.map((t, i) => {
          const tag = tags[i] ?? '';
          const isNum = tag !== '' && !Number.isNaN(+tag);
          return (
            <div key={t} className="flex items-center" style={{ gap: 10, height: 40, padding: '0 10px', borderRadius: 8, background: i === num(spec, 'active', -1) ? '#f2f4f7' : undefined }}>
              <Icon name={icons[i] ?? 'Circle'} size={17} color="#475467" />
              <span className="flex-1" style={{ fontSize: 14, fontWeight: 500, color: INK }}>{t}</span>
              {tag &&
                (isNum ? (
                  <span style={{ minWidth: 22, height: 20, padding: '0 7px', borderRadius: 10, background: '#f2f4f7', color: '#344054', fontSize: 12, fontWeight: 600, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{tag}</span>
                ) : (
                  <span data-m="badge" style={{ height: 20, padding: '0 7px', borderRadius: 6, background: tag.toLowerCase() === 'beta' ? '#f2f4f7' : alpha(accent, 0.1), color: tag.toLowerCase() === 'beta' ? '#475467' : accent, fontSize: 11, fontWeight: 700, letterSpacing: 0.4, textTransform: 'uppercase', display: 'inline-flex', alignItems: 'center', boxShadow: `inset 0 0 0 1px ${tag.toLowerCase() === 'beta' ? '#d0d5dd' : alpha(accent, 0.25)}` }}>{tag}</span>
                ))}
            </div>
          );
        })}
      </div>
    );
  }

  if (style === 'appicons') {
    const apps = list(spec, 'apps'), icons = list(spec, 'icons'), colors = list(spec, 'colors'), counts = list(spec, 'counts');
    const size = num(spec, 'iconSize', 62);
    return (
      <div data-m-root className="grid" style={{ width: w, gridTemplateColumns: 'repeat(4, 1fr)', rowGap: 18, padding: '24px 14px', borderRadius: 28, background: 'linear-gradient(160deg, #1e3c72 0%, #6a4c93 55%, #f28482 100%)', fontFamily: font }}>
        {apps.map((a, i) => {
          const c = colors[i] ?? '#007aff';
          return (
            <div key={a} className="flex flex-col items-center" style={{ gap: 6 }}>
              <span className="relative grid place-items-center" style={{ width: size, height: size, borderRadius: size * 0.225, background: `linear-gradient(180deg, ${alpha(c, 0.78)}, ${c})`, color: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,0.18)' }}>
                <Icon name={icons[i] ?? 'Circle'} size={size * 0.48} strokeWidth={2} />
                {counts[i] && counts[i] !== '0' && <CountBadge value={counts[i]} max={max} color={color} size={24} fontSize={15} border="" style={{ position: 'absolute', top: -7, right: -7, fontWeight: 500 }} />}
              </span>
              <span style={{ fontSize: 12, color: '#fff', textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}>{a}</span>
            </div>
          );
        })}
      </div>
    );
  }

  if (style === 'tabbar') {
    const tabs = list(spec, 'tabs'), icons = list(spec, 'icons'), counts = list(spec, 'counts');
    const sel = num(spec, 'selected', 0), accent = str(spec, 'accent', IOS_BLUE);
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, background: '#fff', borderRadius: 20, overflow: 'hidden', boxShadow: '0 0 0 1px rgba(0,0,0,0.06)', fontFamily: font }}>
        <div className="flex flex-col" style={{ padding: '14px 16px 10px', gap: 10 }}>
          <span style={{ fontSize: 28, fontWeight: 700, color: '#000' }}>{tabs[sel]}</span>
          {pipes(spec, 'rows').map((r, i) => (
            <div key={r} className="flex items-center" style={{ gap: 12, paddingBottom: 10, borderBottom: `0.5px solid ${IOS_SEP}` }}>
              <Avatar name={r.split('·')[0]} size={40} />
              <div className="flex flex-1 flex-col">
                <span style={{ fontSize: 16, fontWeight: 600 }}>{r.split('·')[0]}</span>
                <span style={{ fontSize: 14, color: IOS_SUB }}>{r.split('·')[1]}</span>
              </div>
              {i < 2 && <span style={{ width: 10, height: 10, borderRadius: 5, background: accent }} />}
            </div>
          ))}
        </div>
        <div data-m="tabbar" className="flex" style={{ height: 83, paddingTop: 7, background: 'rgba(249,249,249,0.94)', borderTop: `0.5px solid rgba(0,0,0,0.3)` }}>
          {tabs.map((t, i) => (
            <div key={t} className="flex flex-1 flex-col items-center" style={{ gap: 3, color: i === sel ? accent : '#999' }}>
              <span className="relative">
                <Icon name={icons[i] ?? 'Circle'} size={26} fill={i === sel ? accent : 'none'} strokeWidth={i === sel ? 1.6 : 1.8} />
                {counts[i] && counts[i] !== '0' && <CountBadge value={counts[i]} max={max} color={color} size={counts[i] === 'dot' ? 10 : 18} border="" style={{ position: 'absolute', top: -4, left: 16 }} />}
              </span>
              <span style={{ fontSize: 10, fontWeight: 500 }}>{t}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (style === 'settings') {
    const rows = pipes(spec, 'rows'), icons = list(spec, 'icons'), colors = list(spec, 'colors'), tags = pipes(spec, 'tags');
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, padding: '12px 16px 16px', background: IOS_BG, borderRadius: 20, fontFamily: font }}>
        <span style={{ fontSize: 34, fontWeight: 700, color: '#000', padding: '0 4px 12px' }}>{str(spec, 'title', 'Settings')}</span>
        <div style={{ background: '#fff', borderRadius: 10, overflow: 'hidden' }}>
          {rows.map((r, i) => {
            const tag = tags[i] ?? '';
            const isNum = tag !== '' && !Number.isNaN(+tag);
            return (
              <div key={r} className="flex items-center" style={{ minHeight: 44, paddingLeft: 16, gap: 14 }}>
                <span className="grid shrink-0 place-items-center" style={{ width: 29, height: 29, borderRadius: 7, background: colors[i] ?? '#8e8e93', color: '#fff' }}>
                  <Icon name={icons[i] ?? 'Circle'} size={17} />
                </span>
                <div className="flex flex-1 items-center" style={{ minHeight: 44, gap: 8, paddingRight: 14, borderBottom: i < rows.length - 1 ? `0.5px solid ${IOS_SEP}` : undefined }}>
                  <span className="flex-1" style={{ fontSize: 17, color: '#000' }}>{r}</span>
                  {tag &&
                    (isNum ? (
                      <CountBadge value={tag} color={color} size={22} fontSize={15} border="" style={{ fontWeight: 400 }} />
                    ) : (
                      <span data-m="badge" style={{ height: 20, padding: '0 7px', borderRadius: 10, background: str(spec, 'tagColor', IOS_BLUE), color: '#fff', fontSize: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', letterSpacing: 0.3 }}>{tag}</span>
                    ))}
                  <ChevronRight size={18} color="#c4c4c7" strokeWidth={2.4} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (style === 'm3top') {
    const icons = list(spec, 'icons'), counts = list(spec, 'counts');
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, background: M3_SURF, borderRadius: 20, overflow: 'hidden', fontFamily: font }}>
        <DroidStatus />
        <div className="flex items-center" style={{ height: 64, padding: '0 4px 0 16px', gap: 4 }}>
          <span className="flex-1" style={{ fontSize: 22, color: M3_ON }}>{str(spec, 'title', 'Inbox')}</span>
          {icons.map((ic, i) => (
            <span key={ic} className="relative grid place-items-center" style={{ width: 48, height: 48, color: M3_VAR }}>
              <Icon name={ic} size={24} />
              {counts[i] && counts[i] !== '0' && (
                <CountBadge value={counts[i]} max={max} color={color} size={counts[i] === 'dot' ? 6 : 16} border="" fontSize={11} style={{ position: 'absolute', top: counts[i] === 'dot' ? 12 : 8, left: counts[i] === 'dot' ? 30 : 28, fontWeight: 500, padding: '0 4px' }} />
              )}
            </span>
          ))}
        </div>
        {pipes(spec, 'rows').map((r) => (
          <div key={r} className="flex items-center" style={{ gap: 16, padding: '10px 16px' }}>
            <Avatar name={r.split('·')[0]} size={40} />
            <div className="flex flex-1 flex-col">
              <span style={{ fontSize: 16, color: M3_ON, fontWeight: 500 }}>{r.split('·')[0]}</span>
              <span style={{ fontSize: 14, color: M3_VAR }}>{r.split('·')[1]}</span>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (style === 'm3list') {
    const rows = pipes(spec, 'rows'), counts = list(spec, 'counts'), times = list(spec, 'times');
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, background: M3_SURF, borderRadius: 20, overflow: 'hidden', paddingBottom: 8, fontFamily: font }}>
        <span style={{ fontSize: 22, color: M3_ON, padding: '18px 16px 10px' }}>{str(spec, 'title', 'Messages')}</span>
        {rows.map((r, i) => {
          const [name, preview] = r.split('·');
          const unread = counts[i] && counts[i] !== '0';
          return (
            <div key={r} className="flex items-center" style={{ gap: 16, minHeight: 72, padding: '8px 24px 8px 16px' }}>
              <Avatar name={name} size={40} />
              <div className="flex min-w-0 flex-1 flex-col">
                <span style={{ fontSize: 16, color: M3_ON, fontWeight: unread ? 700 : 400 }}>{name}</span>
                <span className="truncate" style={{ fontSize: 14, color: unread ? M3_ON : M3_VAR, fontWeight: unread ? 500 : 400 }}>{preview}</span>
              </div>
              <div className="flex flex-col items-end" style={{ gap: 6 }}>
                <span style={{ fontSize: 11, color: unread ? M3P : M3_VAR, fontWeight: 500 }}>{times[i]}</span>
                {unread ? <CountBadge value={counts[i]} max={max} color={str(spec, 'badgeColor', M3P)} size={16} border="" fontSize={11} style={{ fontWeight: 500 }} /> : <span style={{ height: 16 }} />}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // m3nav: navigation bar with small (6dp) and large (16dp) badges
  const items = list(spec, 'items'), icons = list(spec, 'icons'), counts = list(spec, 'counts');
  const sel = num(spec, 'selected', 0);
  return (
    <div data-m-root className="flex flex-col" style={{ width: w, background: M3_SURF, borderRadius: 20, overflow: 'hidden', fontFamily: font }}>
      <div className="flex flex-col" style={{ padding: '16px 16px 12px', gap: 10 }}>
        <span style={{ fontSize: 22, color: M3_ON }}>{str(spec, 'title', 'Chats')}</span>
        {pipes(spec, 'rows').map((r) => (
          <div key={r} className="flex items-center" style={{ gap: 14, padding: 12, borderRadius: 16, background: M3_CONT }}>
            <Avatar name={r.split('·')[0]} size={40} />
            <div className="flex flex-col">
              <span style={{ fontSize: 15, fontWeight: 500, color: M3_ON }}>{r.split('·')[0]}</span>
              <span style={{ fontSize: 14, color: M3_VAR }}>{r.split('·')[1]}</span>
            </div>
          </div>
        ))}
      </div>
      <div data-m="navbar" className="flex" style={{ height: 80, paddingTop: 12, background: M3_CONT }}>
        {items.map((t, i) => (
          <div key={t} className="flex flex-1 flex-col items-center" style={{ gap: 4 }}>
            <span className="relative grid place-items-center" style={{ width: 64, height: 32, borderRadius: 16, background: i === sel ? M3_SEC : undefined, color: i === sel ? '#4a4458' : M3_VAR }}>
              <Icon name={icons[i] ?? 'Circle'} size={24} fill={i === sel ? 'currentColor' : 'none'} fillOpacity={i === sel ? 0.25 : 0} />
              {counts[i] && counts[i] !== '0' && (
                <CountBadge value={counts[i]} max={max} color={color} size={counts[i] === 'dot' ? 6 : 16} border="" style={{ position: 'absolute', top: counts[i] === 'dot' ? 4 : 2, left: counts[i] === 'dot' ? 40 : 38, fontWeight: 500, padding: '0 4px' }} />
              )}
            </span>
            <span style={{ fontSize: 12, fontWeight: i === sel ? 700 : 500, color: i === sel ? M3_ON : M3_VAR }}>{t}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Carousel                                                            */
/* ------------------------------------------------------------------ */

function Dots({ n, active, color, track, elongate = false, size = 8 }: { n: number; active: number; color: string; track: string; elongate?: boolean; size?: number }) {
  return (
    <span data-m="dots" className="flex items-center justify-center" style={{ gap: size * 0.9 }}>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} style={{ width: elongate && i === active ? size * 3 : size, height: size, borderRadius: size / 2, background: i === active ? color : track }} />
      ))}
    </span>
  );
}

/**
 * style: hero (web, arrows + dots) · products (web shelf with header arrows) · thumbs (web product
 * gallery) · today (iOS App Store card + peek) · shelf (iOS square cards) · paged (iOS page control) ·
 * multibrowse · m3hero · uncontained (M3 carousels)
 */
export function CarouselR({ spec, platform }: RenderProps) {
  const style = str(spec, 'style', 'hero');
  const font = PLATFORM_FONT[platform];
  const w = num(spec, 'width', platform === 'web' ? 420 : 340);
  const scenes = list(spec, 'scenes');
  const titles = pipes(spec, 'titles');
  const subs = pipes(spec, 'subtitles');
  const active = num(spec, 'active', 0);
  const accent = str(spec, 'accent', platform === 'ios' ? IOS_BLUE : platform === 'android' ? M3P : '#101828');
  const radius = num(spec, 'radius', platform === 'android' ? 28 : 16);
  const h = num(spec, 'height', 240);

  const arrow = (dir: 'l' | 'r', extra: CSSProperties) => (
    <span className="absolute grid place-items-center" style={{ width: 36, height: 36, borderRadius: 18, background: 'rgba(255,255,255,0.92)', color: INK, boxShadow: '0 2px 8px rgba(16,24,40,0.18)', top: '50%', marginTop: -18, ...extra }}>
      {dir === 'l' ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
    </span>
  );

  if (style === 'hero')
    return (
      <div data-m-root style={{ width: w, fontFamily: font }}>
        <Scene m="slide" kind={scenes[active] ?? 'sunset'} style={{ height: h, borderRadius: radius, boxShadow: shadow(spec) }}>
          <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0) 35%, rgba(0,0,0,0.6) 100%)' }} />
          <div className="absolute flex flex-col items-start" style={{ left: 24, right: 24, bottom: 40, gap: 6, color: '#fff' }}>
            {str(spec, 'eyebrow') && <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: 0.8, textTransform: 'uppercase', opacity: 0.85 }}>{str(spec, 'eyebrow')}</span>}
            <span style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.15 }}>{titles[active]}</span>
            {subs[active] && <span style={{ fontSize: 14, opacity: 0.9 }}>{subs[active]}</span>}
            {str(spec, 'cta') && <span style={{ marginTop: 8, height: 36, padding: '0 16px', borderRadius: 18, background: '#fff', color: INK, fontSize: 14, fontWeight: 600, display: 'inline-flex', alignItems: 'center' }}>{str(spec, 'cta')}</span>}
          </div>
          {arrow('l', { left: 12 })}
          {arrow('r', { right: 12 })}
          <span className="absolute" style={{ left: 0, right: 0, bottom: 16 }}>
            <Dots n={scenes.length} active={active} color="#fff" track="rgba(255,255,255,0.5)" elongate={bool(spec, 'elongate', true)} size={7} />
          </span>
        </Scene>
      </div>
    );

  if (style === 'products') {
    const cardW = num(spec, 'cardWidth', 168);
    const prices = pipes(spec, 'prices');
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={{ width: w, gap: 14, fontFamily: font }}>
        <div className="flex items-center">
          <span className="flex-1" style={{ fontSize: 18, fontWeight: 700, color: INK }}>{str(spec, 'title', 'Trending now')}</span>
          {(['l', 'r'] as const).map((d) => (
            <span key={d} className="grid place-items-center" style={{ width: 32, height: 32, borderRadius: 16, marginLeft: 8, border: `1px solid ${d === 'l' ? LINE : '#d0d5dd'}`, color: d === 'l' ? '#d0d5dd' : INK }}>
              {d === 'l' ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
            </span>
          ))}
        </div>
        <div className="flex" style={{ gap: 12, width: 'max-content' }}>
          {titles.map((t, i) => (
            <div key={t} data-m={i === 0 ? 'item' : undefined} className="flex flex-col" style={{ width: cardW, gap: 8 }}>
              <Scene kind={scenes[i] ?? 'sneaker'} style={{ height: cardW * 1.05, borderRadius: num(spec, 'radius', 12) }}>
                <span className="absolute grid place-items-center" style={{ top: 10, right: 10, width: 30, height: 30, borderRadius: 15, background: '#fff', color: INK }}>
                  <Icon name="Heart" size={15} />
                </span>
                {subs[i] && <span className="absolute" style={{ top: 10, left: 10, height: 22, padding: '0 8px', borderRadius: 6, background: '#fff', color: INK, fontSize: 11, fontWeight: 600, display: 'inline-flex', alignItems: 'center' }}>{subs[i]}</span>}
              </Scene>
              <span style={{ fontSize: 14, fontWeight: 500, color: INK }}>{t}</span>
              <span style={{ fontSize: 14, color: SUB, marginTop: -4 }}>{prices[i]}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (style === 'thumbs')
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, gap: 10, fontFamily: font }}>
        <Scene kind={scenes[active] ?? 'headphones'} style={{ height: h, borderRadius: radius, background: '#f2f4f7' }}>
          {arrow('l', { left: 12 })}
          {arrow('r', { right: 12 })}
          <span className="absolute" style={{ right: 12, bottom: 12, height: 24, padding: '0 9px', borderRadius: 12, background: 'rgba(16,24,40,0.7)', color: '#fff', fontSize: 12, fontWeight: 500, display: 'inline-flex', alignItems: 'center' }}>
            {active + 1} / {scenes.length}
          </span>
        </Scene>
        <div data-m="thumbs" className="flex" style={{ gap: 8 }}>
          {scenes.map((s, i) => (
            <Scene key={i} kind={s} style={{ flex: 1, height: 64, borderRadius: 8, boxShadow: i === active ? `0 0 0 2px #fff, 0 0 0 4px ${accent}` : undefined, opacity: i === active ? 1 : 0.7 }} />
          ))}
        </div>
        {titles[0] && (
          <div className="flex items-baseline justify-between" style={{ marginTop: 4 }}>
            <span style={{ fontSize: 16, fontWeight: 600, color: INK }}>{titles[0]}</span>
            <span style={{ fontSize: 16, fontWeight: 600, color: INK }}>{subs[0]}</span>
          </div>
        )}
      </div>
    );

  if (style === 'today') {
    const cardW = w - 56;
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={{ width: w, gap: 12, padding: '16px 0 20px', background: IOS_BG, borderRadius: 24, fontFamily: font }}>
        <div className="flex items-end justify-between" style={{ padding: '0 20px' }}>
          <div className="flex flex-col">
            <span style={{ fontSize: 13, fontWeight: 600, color: IOS_SUB, textTransform: 'uppercase' }}>{str(spec, 'date', 'Tuesday 27 October')}</span>
            <span style={{ fontSize: 34, fontWeight: 700, color: '#000', lineHeight: 1.1 }}>Today</span>
          </div>
          <Avatar name="Kapil Singh" size={36} />
        </div>
        <div className="flex" style={{ gap: 12, padding: '0 20px', width: 'max-content' }}>
          {titles.map((t, i) => (
            <Scene key={t} kind={scenes[i] ?? 'aurora'} style={{ width: cardW, height: h, borderRadius: 20, boxShadow: '0 8px 24px rgba(0,0,0,0.16)', flexShrink: 0 }}>
              <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.35), rgba(0,0,0,0) 40%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.55))' }} />
              <div className="absolute flex flex-col" style={{ top: 18, left: 18, right: 18, color: '#fff', gap: 4 }}>
                <span style={{ fontSize: 13, fontWeight: 600, opacity: 0.85, textTransform: 'uppercase' }}>{pipes(spec, 'eyebrows')[i]}</span>
                <span style={{ fontSize: 26, fontWeight: 800, lineHeight: 1.1 }}>{t}</span>
              </div>
              <div className="absolute flex items-center" style={{ left: 0, right: 0, bottom: 0, gap: 10, padding: '12px 16px', background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(20px)', color: '#fff' }}>
                <Scene kind={`art:${accent}:#5ac8fa`} style={{ width: 40, height: 40, borderRadius: 9, flexShrink: 0 }} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span style={{ fontSize: 15, fontWeight: 600 }}>{subs[i]?.split('·')[0]}</span>
                  <span className="truncate" style={{ fontSize: 13, opacity: 0.8 }}>{subs[i]?.split('·')[1]}</span>
                </div>
                <span style={{ height: 28, padding: '0 16px', borderRadius: 14, background: 'rgba(255,255,255,0.9)', color: IOS_BLUE, fontSize: 15, fontWeight: 700, display: 'inline-flex', alignItems: 'center' }}>Get</span>
              </div>
            </Scene>
          ))}
        </div>
      </div>
    );
  }

  if (style === 'shelf') {
    const size = num(spec, 'cardWidth', 150);
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={{ width: w, gap: 10, padding: '16px 0', background: '#fff', borderRadius: 20, fontFamily: font }}>
        <div className="flex items-center" style={{ padding: '0 20px', gap: 4 }}>
          <span style={{ fontSize: 22, fontWeight: 700, color: '#000' }}>{str(spec, 'title', 'New Releases')}</span>
          <ChevronRight size={20} color="#8e8e93" strokeWidth={2.6} />
        </div>
        <div className="flex" style={{ gap: 10, padding: '0 20px', width: 'max-content' }}>
          {titles.map((t, i) => (
            <div key={t} data-m={i === 0 ? 'item' : undefined} className="flex flex-col" style={{ width: size, gap: 2 }}>
              <Scene kind={scenes[i] ?? 'concert'} style={{ width: size, height: size, borderRadius: 8, boxShadow: '0 0 0 0.5px rgba(0,0,0,0.12)', marginBottom: 6 }} />
              <span className="truncate" style={{ fontSize: 13, color: '#000' }}>{t}</span>
              <span className="truncate" style={{ fontSize: 13, color: IOS_SUB }}>{subs[i]}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (style === 'paged')
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, gap: 10, fontFamily: font }}>
        <Scene kind={scenes[active] ?? 'beach'} style={{ height: h, borderRadius: radius }}>
          <span className="absolute grid place-items-center" style={{ top: 12, right: 12, width: 32, height: 32, borderRadius: 16, background: 'rgba(255,255,255,0.9)', color: '#000' }}>
            <Icon name="Heart" size={17} />
          </span>
          <span className="absolute" style={{ left: 0, right: 0, bottom: 12 }}>
            <Dots n={scenes.length} active={active} color="#fff" track="rgba(255,255,255,0.55)" size={7} />
          </span>
        </Scene>
        <div className="flex items-start justify-between" style={{ padding: '0 2px' }}>
          <div className="flex flex-col" style={{ gap: 2 }}>
            <span style={{ fontSize: 17, fontWeight: 600, color: '#000' }}>{titles[0]}</span>
            <span style={{ fontSize: 15, color: IOS_SUB }}>{subs[0]}</span>
            <span style={{ fontSize: 15, color: '#000', marginTop: 2 }}>
              <b>{str(spec, 'price', '€214')}</b> night
            </span>
          </div>
          <span className="flex items-center" style={{ gap: 4, fontSize: 15, color: '#000' }}>
            <Icon name="Star" size={14} fill="#000" /> {str(spec, 'rating', '4.92')}
          </span>
        </div>
      </div>
    );

  // M3 carousels: multibrowse · m3hero · uncontained
  const inner = w - 32;
  const gap = 8;
  let widths: number[];
  if (style === 'uncontained') {
    const iw = num(spec, 'itemWidth', 150);
    widths = scenes.map(() => iw);
  } else if (style === 'm3hero') {
    const small = num(spec, 'small', 48);
    widths = [inner - small - gap, small];
  } else {
    const medium = num(spec, 'medium', 84), small = num(spec, 'small', 40);
    widths = [inner - medium - small - gap * 2, medium, small];
  }
  return (
    <div data-m-root className="flex flex-col overflow-hidden" style={{ width: w, background: M3_SURF, borderRadius: 24, paddingBottom: 20, fontFamily: font }}>
      <DroidStatus />
      <div className="flex items-center" style={{ height: 56, padding: '0 16px', gap: 12 }}>
        <span className="flex-1" style={{ fontSize: 22, color: M3_ON }}>{str(spec, 'title', 'For you')}</span>
        <Icon name="Search" size={24} color={M3_VAR} />
      </div>
      <div className="flex" style={{ gap, padding: '4px 16px 0', width: 'max-content' }}>
        {widths.map((iw, i) => (
          <Scene key={i} kind={scenes[i] ?? 'lake'} style={{ width: iw, height: h, borderRadius: radius, flexShrink: 0 }}>
            {iw > 120 && titles[i] && (
              <>
                <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55))' }} />
                <div className="absolute flex flex-col" style={{ left: 16, right: 12, bottom: 14, color: '#fff' }}>
                  <span style={{ fontSize: style === 'uncontained' ? 14 : 16, fontWeight: 500 }}>{titles[i]}</span>
                  {subs[i] && <span style={{ fontSize: 12, opacity: 0.85 }}>{subs[i]}</span>}
                </div>
              </>
            )}
          </Scene>
        ))}
      </div>
      {str(spec, 'caption') && <span style={{ fontSize: 14, color: M3_VAR, padding: '14px 16px 0' }}>{str(spec, 'caption')}</span>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chip                                                                */
/* ------------------------------------------------------------------ */

/** M3 chip: 32dp, 8dp corners, outline-variant border, selected = secondary-container. */
function M3Chip({ label, icon, selected, check, avatar, close, elevated, tone = 'neutral' }: { label: string; icon?: string; selected?: boolean; check?: boolean; avatar?: string; close?: boolean; elevated?: boolean; tone?: 'neutral' | 'assist' }) {
  return (
    <span
      data-m="chip"
      className="inline-flex shrink-0 items-center"
      style={{
        height: 32,
        gap: 8,
        padding: `0 ${close ? 8 : 16}px 0 ${avatar ? 4 : icon || (selected && check) ? 8 : 16}px`,
        borderRadius: 8,
        background: selected ? M3_SEC : elevated ? M3_CONT : 'transparent',
        boxShadow: selected ? undefined : elevated ? '0 1px 2px rgba(0,0,0,0.3), 0 1px 3px 1px rgba(0,0,0,0.15)' : `inset 0 0 0 1px ${tone === 'assist' ? '#79747e' : M3_OUTV}`,
        color: selected ? '#1d192b' : M3_VAR,
        fontSize: 14,
        fontWeight: 500,
        letterSpacing: 0.1,
      }}
    >
      {avatar && <Avatar name={avatar} size={24} />}
      {selected && check ? <Check size={18} strokeWidth={2.4} /> : icon ? <Icon name={icon} size={18} color={tone === 'assist' ? M3P : selected ? '#1d192b' : M3_VAR} /> : null}
      <span style={{ color: selected ? '#1d192b' : M3_ON }}>{label}</span>
      {close && <X size={18} color={M3_VAR} />}
    </span>
  );
}

/**
 * style: filters (web, icons + selected) · input (web recipients) · suggest (web assistant) ·
 * tokens (iOS search tokens) · tags (iOS tinted capsules) · capsules (iOS filter bar) ·
 * m3filter · m3input · m3assist
 */
export function ChipR({ spec, platform }: RenderProps) {
  const style = str(spec, 'style', 'filters');
  const font = PLATFORM_FONT[platform];
  const w = num(spec, 'width', platform === 'web' ? 400 : 340);
  const items = pipes(spec, 'items');
  const icons = list(spec, 'icons');
  const selected = list(spec, 'selected').map(Number);
  const accent = str(spec, 'accent', platform === 'ios' ? IOS_BLUE : platform === 'android' ? M3P : '#222222');
  const h = num(spec, 'height', 36);
  const radius = num(spec, 'radius', h / 2);

  if (style === 'filters')
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, gap: 14, padding: 20, background: '#fff', borderRadius: 16, border: `1px solid ${LINE}`, fontFamily: font }}>
        <div className="flex items-center justify-between">
          <span style={{ fontSize: 17, fontWeight: 600, color: INK }}>{str(spec, 'title', 'Popular filters')}</span>
          <span style={{ fontSize: 14, fontWeight: 600, color: INK, textDecoration: 'underline' }}>Clear all</span>
        </div>
        <div className="flex flex-wrap" style={{ gap: 8 }}>
          {items.map((t, i) => {
            const on = selected.includes(i);
            return (
              <span key={t} data-m={on ? 'chip' : undefined} className="inline-flex items-center" style={{ height: h, gap: 8, padding: '0 14px', borderRadius: radius, fontSize: 14, fontWeight: 500, background: on ? '#f7f7f7' : '#fff', color: '#222', boxShadow: on ? `inset 0 0 0 2px ${accent}` : 'inset 0 0 0 1px #dddddd' }}>
                {icons[i] && <Icon name={icons[i]} size={16} />}
                {t}
              </span>
            );
          })}
        </div>
        <span style={{ fontSize: 14, color: SUB }}>{str(spec, 'caption', '312 stays match your filters')}</span>
      </div>
    );

  if (style === 'input') {
    const invalid = num(spec, 'invalid', -1);
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, background: '#fff', borderRadius: 12, border: `1px solid ${LINE}`, boxShadow: shadow(spec), fontFamily: font }}>
        <div className="flex items-start" style={{ gap: 10, padding: '10px 14px', borderBottom: `1px solid ${LINE}` }}>
          <span style={{ fontSize: 14, color: SUB, lineHeight: '28px' }}>To</span>
          <div className="flex flex-1 flex-wrap items-center" style={{ gap: 6 }}>
            {items.map((t, i) => {
              const bad = i === invalid;
              return (
                <span key={t} data-m={i === 0 ? 'chip' : undefined} className="inline-flex items-center" style={{ height: 28, gap: 6, padding: '0 6px 0 3px', borderRadius: 14, background: bad ? '#fef3f2' : '#f2f4f7', boxShadow: bad ? 'inset 0 0 0 1px #fda29b' : undefined, fontSize: 13.5, color: bad ? '#b42318' : INK }}>
                  {bad ? <span className="grid place-items-center" style={{ width: 22, height: 22, borderRadius: 11, background: '#fee4e2', color: '#d92d20' }}><Icon name="CircleAlert" size={14} /></span> : <Avatar name={t.split('@')[0].replace('.', ' ')} size={22} />}
                  {t}
                  <X size={14} color={bad ? '#d92d20' : '#98a2b3'} />
                </span>
              );
            })}
            <span style={{ width: 1.5, height: 18, background: str(spec, 'caret', '#3b5bdb') }} />
          </div>
        </div>
        <div className="flex items-center" style={{ gap: 10, padding: '12px 14px', borderBottom: `1px solid ${LINE}` }}>
          <span style={{ fontSize: 14, color: SUB }}>Subject</span>
          <span style={{ fontSize: 14, color: INK, fontWeight: 500 }}>{str(spec, 'subject', 'Q4 launch plan — final review')}</span>
        </div>
        {invalid >= 0 && <span style={{ fontSize: 13, color: '#b42318', padding: '10px 14px' }}>{str(spec, 'error', `“${items[invalid]}” isn’t a valid email address.`)}</span>}
      </div>
    );
  }

  if (style === 'suggest')
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, gap: 12, fontFamily: font }}>
        <div className="flex flex-col" style={{ gap: 10, padding: '14px 16px', borderRadius: 16, background: '#fff', boxShadow: `0 0 0 1px ${LINE}, 0 8px 24px -8px rgba(16,24,40,0.14)` }}>
          <span style={{ fontSize: 15, color: '#98a2b3' }}>{str(spec, 'placeholder', 'Ask anything about your trip…')}</span>
          <div className="flex items-center justify-between">
            <span className="flex items-center" style={{ gap: 12, color: SUB }}>
              <Icon name="Paperclip" size={18} />
              <Icon name="Globe" size={18} />
            </span>
            <span className="grid place-items-center" style={{ width: 32, height: 32, borderRadius: 16, background: accent, color: '#fff' }}>
              <Icon name="ArrowUp" size={17} />
            </span>
          </div>
        </div>
        <div className="flex flex-wrap" style={{ gap: 8 }}>
          {items.map((t, i) => (
            <span key={t} data-m={i === 0 ? 'chip' : undefined} className="inline-flex items-center" style={{ height: h, gap: 8, padding: '0 14px', borderRadius: radius, background: '#fff', color: '#344054', fontSize: 14, fontWeight: 500, boxShadow: `inset 0 0 0 1px ${LINE}` }}>
              <Icon name={icons[i] ?? 'Sparkles'} size={15} color={str(spec, 'iconColor', '#7a5af8')} />
              {t}
            </span>
          ))}
        </div>
      </div>
    );

  if (style === 'tokens') {
    const tokens = items;
    const sugg = pipes(spec, 'suggestions');
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, background: '#fff', borderRadius: 20, padding: '14px 16px', gap: 14, fontFamily: font }}>
        <div className="flex items-center" style={{ gap: 10 }}>
          <div className="flex flex-1 items-center" style={{ height: 36, gap: 6, padding: '0 8px', borderRadius: 10, background: 'rgba(118,118,128,0.12)' }}>
            <Icon name="Search" size={17} color="#8e8e93" />
            {tokens.map((t, i) => (
              <span key={t} data-m={i === 0 ? 'chip' : undefined} className="inline-flex items-center" style={{ height: 24, gap: 4, padding: '0 8px', borderRadius: 6, whiteSpace: 'nowrap', flexShrink: 0, background: i === tokens.length - 1 ? accent : alpha(accent, 0.15), color: i === tokens.length - 1 ? '#fff' : accent, fontSize: 15 }}>
                <Icon name={icons[i] ?? 'User'} size={13} />
                {t}
              </span>
            ))}
            <span style={{ fontSize: 17, color: '#000' }}>{str(spec, 'query', 'inv')}</span>
            <span style={{ width: 2, height: 20, background: accent }} />
          </div>
          <span style={{ fontSize: 17, color: accent }}>Cancel</span>
        </div>
        <span style={{ fontSize: 13, fontWeight: 600, color: IOS_SUB, textTransform: 'uppercase' }}>{str(spec, 'suggestTitle', 'Suggested')}</span>
        {sugg.map((s, i) => (
          <div key={s} className="flex items-center" style={{ gap: 12, marginTop: -4, paddingBottom: 10, borderBottom: i < sugg.length - 1 ? `0.5px solid ${IOS_SEP}` : undefined }}>
            <span className="grid place-items-center" style={{ width: 28, height: 28, borderRadius: 14, background: alpha(accent, 0.12), color: accent }}>
              <Icon name={list(spec, 'suggestIcons')[i] ?? 'Paperclip'} size={15} />
            </span>
            <span style={{ fontSize: 17, color: '#000' }}>{s}</span>
          </div>
        ))}
      </div>
    );
  }

  if (style === 'tags') {
    const colors = list(spec, 'colors');
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, background: '#fff', borderRadius: 20, overflow: 'hidden', fontFamily: font }}>
        <Scene kind={str(spec, 'scene', 'food')} style={{ height: 150 }} />
        <div className="flex flex-col" style={{ padding: '16px 16px 20px', gap: 10 }}>
          <span style={{ fontSize: 22, fontWeight: 700, color: '#000' }}>{str(spec, 'title', 'Roasted tomato rigatoni')}</span>
          <span style={{ fontSize: 15, color: IOS_SUB }}>{str(spec, 'subtitle', '25 min · Serves 4 · 520 kcal')}</span>
          <div className="flex flex-wrap" style={{ gap: 8, marginTop: 4 }}>
            {items.map((t, i) => {
              const c = colors[i] ?? accent;
              return (
                <span key={t} data-m={i === 0 ? 'chip' : undefined} className="inline-flex items-center" style={{ height: 28, gap: 5, padding: '0 12px', borderRadius: 14, background: alpha(c, 0.14), color: c, fontSize: 15, fontWeight: 500 }}>
                  {icons[i] && <Icon name={icons[i]} size={14} />}
                  {t}
                </span>
              );
            })}
            <span className="inline-flex items-center" style={{ height: 28, gap: 4, padding: '0 12px', borderRadius: 14, color: IOS_SUB, fontSize: 15, boxShadow: `inset 0 0 0 1px ${IOS_SEP}` }}>
              <Icon name="Plus" size={14} /> Add Tag
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (style === 'capsules') {
    const rows = pipes(spec, 'rows');
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={{ width: w, background: '#fff', borderRadius: 20, padding: '14px 0 8px', fontFamily: font }}>
        <span style={{ fontSize: 34, fontWeight: 700, color: '#000', padding: '0 16px 10px' }}>{str(spec, 'title', 'Library')}</span>
        <div className="flex" style={{ gap: 8, padding: '0 16px 12px', width: 'max-content' }}>
          {items.map((t, i) => {
            const on = selected.includes(i);
            return (
              <span key={t} data-m={on ? 'chip' : undefined} className="inline-flex items-center" style={{ height: 34, gap: 6, padding: on && i === 0 ? '0 10px' : '0 14px', borderRadius: 17, background: on ? accent : 'rgba(118,118,128,0.12)', color: on ? '#fff' : '#000', fontSize: 15, fontWeight: on ? 600 : 400 }}>
                {on && i === 0 && <X size={15} strokeWidth={2.6} />}
                {t}
              </span>
            );
          })}
        </div>
        {rows.map((r, i) => (
          <div key={r} className="flex items-center" style={{ gap: 12, padding: '6px 16px' }}>
            <Scene kind={list(spec, 'scenes')[i] ?? 'concert'} style={{ width: 52, height: 52, borderRadius: 6, flexShrink: 0 }} />
            <div className="flex flex-1 flex-col" style={{ paddingBottom: 6, borderBottom: i < rows.length - 1 ? `0.5px solid ${IOS_SEP}` : undefined, minHeight: 52, justifyContent: 'center' }}>
              <span style={{ fontSize: 16, color: '#000' }}>{r.split('·')[0]}</span>
              <span style={{ fontSize: 14, color: IOS_SUB }}>{r.split('·')[1]}</span>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (style === 'm3input') {
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, background: M3_SURF, borderRadius: 24, overflow: 'hidden', fontFamily: font }}>
        <DroidStatus />
        <div className="flex items-center" style={{ height: 64, padding: '0 8px 0 4px', gap: 4, color: M3_VAR }}>
          <span className="grid place-items-center" style={{ width: 48, height: 48 }}><Icon name="ArrowLeft" size={24} /></span>
          <span className="flex-1" style={{ fontSize: 22, color: M3_ON }}>Compose</span>
          <span className="grid place-items-center" style={{ width: 48, height: 48 }}><Icon name="Paperclip" size={22} /></span>
          <span className="grid place-items-center" style={{ width: 48, height: 48, color: M3P }}><Icon name="Send" size={22} /></span>
        </div>
        <div className="flex items-start" style={{ gap: 12, padding: '10px 16px', borderBottom: `1px solid ${M3_OUTV}` }}>
          <span style={{ fontSize: 16, color: M3_VAR, lineHeight: '32px' }}>To</span>
          <div className="flex flex-1 flex-wrap items-center" style={{ gap: 8 }}>
            {items.map((t) => <M3Chip key={t} label={t} avatar={t} close />)}
            <span style={{ width: 2, height: 20, background: M3P }} />
          </div>
        </div>
        <div style={{ padding: '14px 16px', borderBottom: `1px solid ${M3_OUTV}`, fontSize: 16, color: M3_ON }}>{str(spec, 'subject', 'Lisbon offsite — flights')}</div>
        <div style={{ padding: '14px 16px 24px', fontSize: 16, color: M3_VAR, lineHeight: 1.5 }}>{str(spec, 'body', 'Hi both, sharing the TAP options for the 12 Nov departure…')}</div>
      </div>
    );
  }

  if (style === 'm3assist') {
    const sugg = pipes(spec, 'suggestions');
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, background: M3_SURF, borderRadius: 24, padding: '16px 16px 20px', gap: 12, fontFamily: font }}>
        <div className="flex items-end" style={{ gap: 8 }}>
          <Avatar name={str(spec, 'from', 'Ana Ribeiro')} size={32} />
          <div style={{ padding: '10px 14px', borderRadius: '20px 20px 20px 4px', background: M3_CONT, color: M3_ON, fontSize: 15, lineHeight: 1.45, maxWidth: 250 }}>{str(spec, 'message', 'Dinner at Taberna da Rua das Flores on Friday at 8pm?')}</div>
        </div>
        <span style={{ fontSize: 12, fontWeight: 500, color: M3_VAR, letterSpacing: 0.5 }}>{str(spec, 'assistTitle', 'Suggested actions')}</span>
        <div className="flex flex-wrap" style={{ gap: 8 }}>
          {items.map((t, i) => <M3Chip key={t} label={t} icon={icons[i]} tone="assist" />)}
        </div>
        <div className="flex flex-wrap justify-end" style={{ gap: 8, marginTop: 6 }}>
          {sugg.map((t) => <M3Chip key={t} label={t} />)}
        </div>
        <div className="flex items-center" style={{ height: 48, gap: 10, padding: '0 6px 0 16px', borderRadius: 24, background: M3_CONT, color: M3_VAR, fontSize: 16 }}>
          <span className="flex-1">Text message</span>
          <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, background: M3_SEC, color: '#1d192b' }}><Icon name="Mic" size={20} /></span>
        </div>
      </div>
    );
  }

  // m3filter
  return (
    <div data-m-root className="flex flex-col overflow-hidden" style={{ width: w, background: M3_SURF, borderRadius: 24, fontFamily: font }}>
      <DroidStatus />
      <div className="flex items-center" style={{ height: 56, margin: '4px 16px 12px', padding: '0 16px', gap: 14, borderRadius: 28, background: '#ece6f0', color: M3_VAR, fontSize: 16 }}>
        <Icon name="ArrowLeft" size={22} />
        <span className="flex-1" style={{ color: M3_ON }}>{str(spec, 'query', 'Hotels in Lisbon')}</span>
        <Icon name="Mic" size={22} />
      </div>
      <div className="flex" style={{ gap: 8, padding: '0 16px', width: 'max-content' }}>
        {items.map((t, i) => <M3Chip key={t} label={t} icon={icons[i] || undefined} selected={selected.includes(i)} check />)}
      </div>
      {pipes(spec, 'rows').map((r, i) => (
        <div key={r} className="flex items-center" style={{ gap: 16, padding: '12px 16px', marginTop: i === 0 ? 8 : 0 }}>
          <Scene kind={list(spec, 'scenes')[i] ?? 'city'} style={{ width: 56, height: 56, borderRadius: 12, flexShrink: 0 }} />
          <div className="flex flex-1 flex-col">
            <span style={{ fontSize: 16, color: M3_ON }}>{r.split('·')[0]}</span>
            <span style={{ fontSize: 14, color: M3_VAR }}>{r.split('·')[1]}</span>
          </div>
          <span style={{ fontSize: 16, fontWeight: 500, color: M3_ON }}>{r.split('·')[2]}</span>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Divider                                                             */
/* ------------------------------------------------------------------ */

/**
 * style: list (web, inset vs full-bleed) · or (auth text divider) · label (chat "New messages" +
 * date) · iosInset (grouped list) · iosPlain (Mail) · iosMenu (context menu groups) ·
 * m3list (mode full | inset) · m3card (middle inset)
 */
export function DividerR({ spec, platform }: RenderProps) {
  const style = str(spec, 'style', 'list');
  const font = PLATFORM_FONT[platform];
  const w = num(spec, 'width', platform === 'web' ? 400 : 340);
  const rows = pipes(spec, 'rows');
  const icons = list(spec, 'icons');
  const colors = list(spec, 'colors');
  const color = str(spec, 'color', platform === 'ios' ? IOS_SEP : platform === 'android' ? M3_OUTV : LINE);
  const t = num(spec, 'thickness', platform === 'ios' ? 0.5 : 1);
  const inset = num(spec, 'inset', 16);
  const line = (start: number, end = 0, m?: string) => <div data-m={m} style={{ height: t, background: color, marginLeft: start, marginRight: end }} />;

  if (style === 'list') {
    const full = list(spec, 'fullAfter').map(Number);
    const groups = pipes(spec, 'groups');
    let g = 0;
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, background: '#fff', border: `1px solid ${LINE}`, borderRadius: 12, overflow: 'hidden', fontFamily: font }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: SUB, padding: '12px 16px 8px', textTransform: 'uppercase', letterSpacing: 0.5 }}>{groups[0]}</span>
        {rows.map((r, i) => {
          const [name, role, meta] = r.split('·');
          const isFull = full.includes(i);
          return (
            <div key={r}>
              <div className="flex items-center" style={{ gap: 12, padding: '10px 16px' }}>
                <Avatar name={name} size={36} />
                <div className="flex flex-1 flex-col">
                  <span style={{ fontSize: 14, fontWeight: 500, color: INK }}>{name}</span>
                  <span style={{ fontSize: 13, color: SUB }}>{role}</span>
                </div>
                <span style={{ fontSize: 13, color: SUB }}>{meta}</span>
              </div>
              {i < rows.length - 1 && (isFull ? line(0, 0, 'full') : line(inset, 0, i === 0 ? 'inset' : undefined))}
              {isFull && groups[++g] && <span style={{ display: 'block', fontSize: 12, fontWeight: 600, color: SUB, padding: '14px 16px 6px', textTransform: 'uppercase', letterSpacing: 0.5 }}>{groups[g]}</span>}
            </div>
          );
        })}
      </div>
    );
  }

  if (style === 'or') {
    const accent = str(spec, 'accent', '#101828');
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, gap: 16, padding: 28, background: '#fff', borderRadius: 16, border: `1px solid ${LINE}`, boxShadow: shadow(spec), fontFamily: font }}>
        <div className="flex flex-col" style={{ gap: 4 }}>
          <span style={{ fontSize: 22, fontWeight: 600, color: INK }}>{str(spec, 'title', 'Log in to Ledger')}</span>
          <span style={{ fontSize: 14, color: SUB }}>{str(spec, 'subtitle', 'Welcome back. Pick how you’d like to sign in.')}</span>
        </div>
        <span className="flex items-center justify-center" style={{ height: 44, gap: 10, borderRadius: 10, border: '1px solid #d0d5dd', fontSize: 15, fontWeight: 600, color: '#344054' }}>
          <Icon name="Google" size={18} /> Continue with Google
        </span>
        <div data-m="divider" className="flex items-center" style={{ gap: 12 }}>
          <span className="flex-1" style={{ height: t, background: color }} />
          <span style={{ fontSize: 13, color: SUB, textTransform: bool(spec, 'caps') ? 'uppercase' : undefined, letterSpacing: bool(spec, 'caps') ? 0.6 : undefined }}>{str(spec, 'label', 'or')}</span>
          <span className="flex-1" style={{ height: t, background: color }} />
        </div>
        <div className="flex flex-col" style={{ gap: 6 }}>
          <span style={{ fontSize: 14, fontWeight: 500, color: '#344054' }}>Work email</span>
          <span className="flex items-center" style={{ height: 44, padding: '0 14px', borderRadius: 10, border: '1px solid #d0d5dd', fontSize: 15, color: '#98a2b3' }}>name@company.com</span>
        </div>
        <span className="flex items-center justify-center" style={{ height: 44, borderRadius: 10, background: accent, color: '#fff', fontSize: 15, fontWeight: 600 }}>Continue with email</span>
      </div>
    );
  }

  if (style === 'label') {
    const accent = str(spec, 'accent', '#e01e5a');
    const unreadAt = num(spec, 'unreadAt', 2);
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, padding: '12px 0', background: '#fff', border: `1px solid ${LINE}`, borderRadius: 12, fontFamily: font }}>
        <div className="flex items-center" style={{ gap: 10, padding: '4px 16px 10px' }}>
          <span className="flex-1" style={{ height: 1, background: LINE }} />
          <span style={{ height: 26, padding: '0 12px', borderRadius: 13, border: `1px solid ${LINE}`, fontSize: 12.5, fontWeight: 600, color: '#344054', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            {str(spec, 'date', 'Today')} <Icon name="ChevronDown" size={13} />
          </span>
          <span className="flex-1" style={{ height: 1, background: LINE }} />
        </div>
        {rows.map((r, i) => {
          const [name, time, msg] = r.split('·');
          return (
            <div key={r}>
              {i === unreadAt && (
                <div data-m="divider" className="flex items-center" style={{ gap: 8, padding: '6px 16px' }}>
                  <span className="flex-1" style={{ height: 1, background: accent }} />
                  <span style={{ fontSize: 12, fontWeight: 700, color: accent }}>{str(spec, 'label', 'New')}</span>
                </div>
              )}
              <div className="flex items-start" style={{ gap: 10, padding: '6px 16px' }}>
                <Avatar name={name} size={34} style={{ borderRadius: 8 }} />
                <div className="flex flex-1 flex-col">
                  <span style={{ fontSize: 14 }}>
                    <b style={{ color: INK }}>{name}</b> <span style={{ fontSize: 12, color: SUB, marginLeft: 4 }}>{time}</span>
                  </span>
                  <span style={{ fontSize: 14.5, color: '#1d1c1d', lineHeight: 1.45 }}>{msg}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (style === 'iosInset')
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, padding: '16px 16px 20px', background: IOS_BG, borderRadius: 20, fontFamily: font }}>
        <span style={{ fontSize: 13, color: IOS_SUB, padding: '0 16px 7px', textTransform: 'uppercase' }}>{str(spec, 'header', 'Connectivity')}</span>
        <div style={{ background: '#fff', borderRadius: 10, overflow: 'hidden' }}>
          {rows.map((r, i) => {
            const [label, value] = r.split('·');
            return (
              <div key={r} className="flex items-center" style={{ paddingLeft: 16, gap: 14, position: 'relative' }}>
                <span className="grid shrink-0 place-items-center" style={{ width: 29, height: 29, borderRadius: 7, background: colors[i] ?? IOS_BLUE, color: '#fff' }}>
                  <Icon name={icons[i] ?? 'Circle'} size={17} />
                </span>
                <div className="flex flex-1 items-center" style={{ minHeight: 44, paddingRight: 14, gap: 6 }}>
                  <span className="flex-1" style={{ fontSize: 17, color: '#000' }}>{label}</span>
                  {value && <span style={{ fontSize: 17, color: IOS_SUB }}>{value}</span>}
                  <ChevronRight size={18} color="#c4c4c7" strokeWidth={2.4} />
                </div>
                {i < rows.length - 1 && <span data-m={i === 0 ? 'divider' : undefined} className="absolute" style={{ left: inset, right: 0, bottom: 0, height: t, background: color }} />}
              </div>
            );
          })}
        </div>
        <span style={{ fontSize: 13, color: IOS_SUB, padding: '7px 16px 0', lineHeight: 1.35 }}>{str(spec, 'footer', 'Separators start at the label, so the icon column reads as one unit.')}</span>
      </div>
    );

  if (style === 'iosPlain')
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, background: '#fff', borderRadius: 20, overflow: 'hidden', fontFamily: font }}>
        <div className="flex items-center justify-between" style={{ padding: '14px 16px 4px', color: IOS_BLUE, fontSize: 17 }}>
          <span className="flex items-center"><ChevronLeft size={22} strokeWidth={2.6} /> Mailboxes</span>
          <span>Edit</span>
        </div>
        <span style={{ fontSize: 34, fontWeight: 700, color: '#000', padding: '0 16px 8px' }}>{str(spec, 'title', 'Inbox')}</span>
        {rows.map((r, i) => {
          const [from, time, subject, preview] = r.split('·');
          const unread = i < num(spec, 'unread', 1);
          return (
            <div key={r} className="relative flex" style={{ padding: '10px 16px 10px 0' }}>
              <span className="grid shrink-0 justify-center" style={{ width: inset, paddingTop: 6 }}>
                {unread && <span style={{ width: 10, height: 10, borderRadius: 5, background: IOS_BLUE }} />}
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-center" style={{ gap: 6 }}>
                  <span className="flex-1" style={{ fontSize: 17, fontWeight: 600, color: '#000' }}>{from}</span>
                  <span style={{ fontSize: 15, color: IOS_SUB }}>{time}</span>
                  <ChevronRight size={15} color="#c4c4c7" strokeWidth={2.6} />
                </div>
                <span style={{ fontSize: 15, color: '#000' }}>{subject}</span>
                <span className="truncate" style={{ fontSize: 15, color: IOS_SUB }}>{preview}</span>
              </div>
              {i < rows.length - 1 && <span data-m={i === 0 ? 'divider' : undefined} className="absolute" style={{ left: inset, right: 0, bottom: 0, height: t, background: color }} />}
            </div>
          );
        })}
      </div>
    );

  if (style === 'iosMenu') {
    const breaks = list(spec, 'groupAfter').map(Number);
    const destructive = num(spec, 'destructive', -1);
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, padding: 20, background: 'linear-gradient(160deg,#dfe7f2,#c9d6ea)', borderRadius: 20, fontFamily: font, alignItems: 'flex-end' }}>
        <div style={{ width: 250, borderRadius: 13, overflow: 'hidden', background: 'rgba(249,249,249,0.86)', backdropFilter: 'blur(30px)', boxShadow: '0 10px 40px rgba(0,0,0,0.18)' }}>
          {rows.map((r, i) => (
            <div key={r}>
              <div className="flex items-center" style={{ height: 44, padding: '0 16px', gap: 10, color: i === destructive ? IOS_RED : '#000' }}>
                <span className="flex-1" style={{ fontSize: 17 }}>{r}</span>
                <Icon name={icons[i] ?? 'Circle'} size={19} />
              </div>
              {i < rows.length - 1 && (breaks.includes(i) ? <div data-m="group-separator" style={{ height: num(spec, 'groupGap', 8), background: 'rgba(0,0,0,0.08)' }} /> : <div data-m={i === 0 ? 'divider' : undefined} style={{ height: t, background: 'rgba(60,60,67,0.29)' }} />)}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (style === 'm3card') {
    const sections = pipes(spec, 'sections');
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, padding: 16, background: M3_SURF, borderRadius: 24, fontFamily: font }}>
        <div style={{ background: M3_CONT, borderRadius: 16, overflow: 'hidden' }}>
          <Scene kind={str(spec, 'scene', 'beach')} style={{ height: 120 }} />
          {sections.map((s, i) => {
            const [title, body] = s.split('·');
            return (
              <div key={s}>
                <div className="flex items-start" style={{ gap: 14, padding: 16 }}>
                  <Icon name={icons[i] ?? 'Circle'} size={22} color={M3P} />
                  <div className="flex flex-1 flex-col" style={{ gap: 2 }}>
                    <span style={{ fontSize: 16, color: M3_ON, fontWeight: 500 }}>{title}</span>
                    <span style={{ fontSize: 14, color: M3_VAR }}>{body}</span>
                  </div>
                </div>
                {i < sections.length - 1 && line(inset, num(spec, 'endInset', inset), i === 0 ? 'divider' : undefined)}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // m3list: full-width (mode=full) or inset (mode=inset) dividers
  const mode = str(spec, 'mode', 'full');
  return (
    <div data-m-root className="flex flex-col" style={{ width: w, background: M3_SURF, borderRadius: 24, overflow: 'hidden', paddingBottom: 8, fontFamily: font }}>
      <DroidStatus />
      <span style={{ fontSize: 22, color: M3_ON, padding: '14px 16px 8px' }}>{str(spec, 'title', 'Settings')}</span>
      {rows.map((r, i) => {
        const [title, sub] = r.split('·');
        return (
          <div key={r}>
            <div className="flex items-center" style={{ gap: 16, minHeight: 72, padding: '8px 24px 8px 16px' }}>
              {mode === 'inset' ? <Avatar name={title} size={40} /> : <Icon name={icons[i] ?? 'Circle'} size={24} color={M3_VAR} />}
              <div className="flex flex-1 flex-col">
                <span style={{ fontSize: 16, color: M3_ON }}>{title}</span>
                <span style={{ fontSize: 14, color: M3_VAR }}>{sub}</span>
              </div>
              {mode === 'inset' && <Icon name="Phone" size={22} color={M3_VAR} />}
            </div>
            {i < rows.length - 1 && line(mode === 'inset' ? inset : 0, 0, i === 0 ? 'divider' : undefined)}
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Gallery                                                             */
/* ------------------------------------------------------------------ */

function CheckCircle({ on, color, n, size = 24 }: { on: boolean; color: string; n?: number; size?: number }) {
  return (
    <span className="grid place-items-center" style={{ width: size, height: size, borderRadius: size / 2, background: on ? color : 'rgba(0,0,0,0.15)', boxShadow: '0 0 0 1.5px #fff', color: '#fff', fontSize: 12, fontWeight: 600 }}>
      {on ? n ? n : <Check size={size * 0.6} strokeWidth={3} /> : null}
    </span>
  );
}

/**
 * style: masonry (web, hover overlay) · airbnb (1 large + 4) · shots (web grid with meta) ·
 * iosSelect (3-col select mode) · iosLibrary (Photos library) · iosAlbums ·
 * gphotos (date headers) · m3albums · picker (Android photo picker)
 */
export function GalleryR({ spec, platform }: RenderProps) {
  const style = str(spec, 'style', 'masonry');
  const font = PLATFORM_FONT[platform];
  const w = num(spec, 'width', platform === 'web' ? 420 : 340);
  const scenes = list(spec, 'scenes');
  const titles = pipes(spec, 'titles');
  const subs = pipes(spec, 'subtitles');
  const gap = num(spec, 'gap', 8);
  const radius = num(spec, 'radius', 12);
  const accent = str(spec, 'accent', platform === 'ios' ? IOS_BLUE : platform === 'android' ? M3P : '#e60023');
  const selected = list(spec, 'selected').map(Number);
  const cols = num(spec, 'columns', 3);
  const hover = num(spec, 'hover', 1);
  const sc = (i: number) => scenes[i % Math.max(1, scenes.length)] ?? 'sunset';

  if (style === 'masonry') {
    const heights = list(spec, 'heights').map(Number);
    const colItems: number[][] = Array.from({ length: cols }, () => []);
    scenes.forEach((_, i) => colItems[i % cols].push(i));
    return (
      <div data-m-root className="flex" style={{ width: w, gap, fontFamily: font }}>
        {colItems.map((c, ci) => (
          <div key={ci} className="flex flex-1 flex-col" style={{ gap }}>
            {c.map((i) => (
              <Scene key={i} m={i === hover ? 'tile' : undefined} kind={sc(i)} style={{ height: heights[i] ?? 140, borderRadius: radius }}>
                {i === hover && (
                  <>
                    <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.35), rgba(0,0,0,0) 35%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.5))' }} />
                    <span className="absolute flex items-center" style={{ top: 8, right: 8, gap: 6 }}>
                      {['Heart', 'Plus'].map((ic) => (
                        <span key={ic} className="grid place-items-center" style={{ width: 30, height: 30, borderRadius: 8, background: '#fff', color: INK }}><Icon name={ic} size={15} /></span>
                      ))}
                    </span>
                    {titles[0] && (
                      <span className="absolute flex items-center" style={{ left: 8, right: 8, bottom: 8, gap: 6, color: '#fff', fontSize: 12.5, fontWeight: 500 }}>
                        <Avatar name={titles[0]} size={22} />
                        <span className="flex-1 truncate">{titles[0]}</span>
                        <span className="grid place-items-center" style={{ width: 28, height: 28, borderRadius: 8, background: '#fff', color: INK }}><Icon name="Download" size={14} /></span>
                      </span>
                    )}
                    {bool(spec, 'saveButton') && <span className="absolute" style={{ top: 8, left: 8, height: 30, padding: '0 12px', borderRadius: 15, background: accent, color: '#fff', fontSize: 13, fontWeight: 700, display: 'inline-flex', alignItems: 'center' }}>Save</span>}
                  </>
                )}
              </Scene>
            ))}
          </div>
        ))}
      </div>
    );
  }

  if (style === 'airbnb') {
    const h = num(spec, 'height', 240);
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, gap: 12, fontFamily: font }}>
        <div className="flex items-end justify-between">
          <span style={{ fontSize: 20, fontWeight: 600, color: '#222' }}>{str(spec, 'title', 'Clifftop casa with ocean views')}</span>
        </div>
        <div className="relative grid overflow-hidden" style={{ gridTemplateColumns: '2fr 1fr 1fr', gridTemplateRows: '1fr 1fr', gap, height: h, borderRadius: radius }}>
          {scenes.slice(0, 5).map((s, i) => (
            <Scene key={i} m={i === 0 ? 'hero' : undefined} kind={s} style={i === 0 ? { gridRow: '1 / span 2' } : undefined} />
          ))}
          <span className="absolute flex items-center" style={{ right: 12, bottom: 12, height: 32, gap: 6, padding: '0 12px', borderRadius: 8, background: '#fff', border: '1px solid #222', color: '#222', fontSize: 13, fontWeight: 600 }}>
            <Icon name="Grid3x3" size={14} /> {str(spec, 'action', 'Show all photos')}
          </span>
        </div>
      </div>
    );
  }

  if (style === 'shots') {
    const meta = pipes(spec, 'meta');
    return (
      <div data-m-root className="grid" style={{ width: w, gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: `${gap + 8}px ${gap}px`, fontFamily: font }}>
        {scenes.map((s, i) => (
          <div key={i} className="flex min-w-0 flex-col" style={{ gap: 6 }}>
            <Scene m={i === hover ? 'tile' : undefined} kind={s} style={{ aspectRatio: '4 / 3', borderRadius: radius }}>
              {i === hover && (
                <div className="absolute inset-0 flex items-end" style={{ padding: 8, background: 'linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.6))' }}>
                  <span className="flex-1 truncate" style={{ color: '#fff', fontSize: 12, fontWeight: 600 }}>{titles[i]}</span>
                  <span className="grid place-items-center" style={{ width: 24, height: 24, borderRadius: 12, background: '#fff', color: accent }}><Icon name="Heart" size={13} fill={accent} /></span>
                </div>
              )}
            </Scene>
            <div className="flex items-center" style={{ gap: 6 }}>
              <Avatar name={subs[i] ?? 'A B'} size={18} />
              <span className="flex-1 truncate" style={{ fontSize: 12.5, fontWeight: 600, color: INK }}>{subs[i]}</span>
              <span className="flex items-center" style={{ gap: 3, fontSize: 12, color: SUB }}><Icon name="Heart" size={11} fill={SUB} />{meta[i]}</span>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (style === 'iosSelect') {
    const durations = pipes(spec, 'durations');
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={{ width: w, background: '#fff', borderRadius: 20, fontFamily: font }}>
        <div className="flex items-center justify-between" style={{ padding: '14px 16px 8px' }}>
          <span style={{ fontSize: 28, fontWeight: 700, color: '#000' }}>{str(spec, 'title', 'Recents')}</span>
          <span style={{ height: 30, padding: '0 14px', borderRadius: 15, background: 'rgba(118,118,128,0.12)', color: '#000', fontSize: 15, fontWeight: 600, display: 'inline-flex', alignItems: 'center' }}>Cancel</span>
        </div>
        <div className="grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gap }}>
          {scenes.map((s, i) => {
            const on = selected.includes(i);
            return (
              <Scene key={i} m={on ? 'tile' : undefined} kind={s} style={{ aspectRatio: '1 / 1' }}>
                {on && <div className="absolute inset-0" style={{ background: 'rgba(255,255,255,0.15)' }} />}
                <span className="absolute" style={{ right: 5, bottom: 5 }}>{on && <CheckCircle on color={accent} size={22} />}</span>
                {durations[i] && <span className="absolute" style={{ left: 6, bottom: 4, color: '#fff', fontSize: 12, fontWeight: 600, textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>{durations[i]}</span>}
              </Scene>
            );
          })}
        </div>
        <div data-m="toolbar" className="flex items-center justify-between" style={{ height: 50, padding: '0 18px', background: 'rgba(249,249,249,0.94)', borderTop: `0.5px solid ${IOS_SEP}`, color: accent }}>
          <Icon name="Share" size={22} />
          <span style={{ fontSize: 15, fontWeight: 600, color: '#000' }}>{selected.length} Photos Selected</span>
          <Icon name="Trash2" size={22} />
        </div>
      </div>
    );
  }

  if (style === 'iosLibrary')
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={{ width: w, background: '#000', borderRadius: 20, fontFamily: font }}>
        <div className="grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gap }}>
          {scenes.map((s, i) => <Scene key={i} kind={s} style={{ aspectRatio: '1 / 1' }} />)}
        </div>
        <div className="absolute flex items-start justify-between" style={{ top: 0, left: 0, right: 0, padding: '14px 16px 30px', background: 'linear-gradient(180deg, rgba(0,0,0,0.55), rgba(0,0,0,0))', color: '#fff' }}>
          <div className="flex flex-col">
            <span style={{ fontSize: 28, fontWeight: 700 }}>{str(spec, 'title', 'Library')}</span>
            <span style={{ fontSize: 15, opacity: 0.85 }}>{str(spec, 'subtitle', '24–27 Oct · Lisbon')}</span>
          </div>
          <span className="flex" style={{ gap: 8 }}>
            {['Select', ''].map((l, i) => (
              <span key={i} className="grid place-items-center" style={{ height: 32, minWidth: 32, padding: l ? '0 12px' : 0, borderRadius: 16, background: 'rgba(120,120,128,0.45)', fontSize: 15, fontWeight: 600 }}>
                {l || <Icon name="Search" size={16} />}
              </span>
            ))}
          </span>
        </div>
        <div className="absolute flex" style={{ left: 30, right: 30, bottom: 14, height: 36, padding: 3, borderRadius: 18, background: 'rgba(60,60,60,0.7)', backdropFilter: 'blur(20px)' }}>
          {['Years', 'Months', 'All'].map((l, i) => (
            <span key={l} data-m={i === 2 ? 'segment' : undefined} className="flex flex-1 items-center justify-center" style={{ borderRadius: 15, background: i === 2 ? 'rgba(255,255,255,0.3)' : undefined, color: '#fff', fontSize: 14, fontWeight: 600 }}>{l}</span>
          ))}
        </div>
      </div>
    );

  if (style === 'iosAlbums' || style === 'm3albums') {
    const ios = style === 'iosAlbums';
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, background: ios ? '#fff' : M3_SURF, borderRadius: ios ? 20 : 24, padding: '14px 16px 18px', gap: 12, fontFamily: font }}>
        <div className="flex items-center justify-between">
          <span style={{ fontSize: ios ? 22 : 22, fontWeight: ios ? 700 : 400, color: ios ? '#000' : M3_ON }}>{str(spec, 'title', 'Albums')}</span>
          <span style={{ fontSize: ios ? 17 : 14, fontWeight: ios ? 400 : 500, color: accent }}>{ios ? 'See All' : 'New album'}</span>
        </div>
        <div className="grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: `${gap + 6}px ${gap}px` }}>
          {titles.map((t, i) => (
            <div key={t} className="flex flex-col" style={{ gap: 2 }}>
              <Scene m={i === 0 ? 'tile' : undefined} kind={sc(i)} style={{ aspectRatio: '1 / 1', borderRadius: radius, marginBottom: 6 }} />
              <span style={{ fontSize: ios ? 15 : 14, fontWeight: ios ? 400 : 500, color: ios ? '#000' : M3_ON }}>{t}</span>
              <span style={{ fontSize: ios ? 15 : 12, color: ios ? IOS_SUB : M3_VAR }}>{subs[i]}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (style === 'picker') {
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={{ width: w, background: '#3b3b3b', borderRadius: 24, paddingTop: 60, fontFamily: font }}>
        <div className="flex flex-col" style={{ background: '#f7f2fa', borderRadius: '28px 28px 0 0', paddingBottom: 12 }}>
          <span style={{ width: 32, height: 4, borderRadius: 2, background: '#79747e', margin: '14px auto 8px' }} />
          <div className="flex items-center" style={{ padding: '0 8px', height: 48 }}>
            <span className="grid place-items-center" style={{ width: 48, height: 48, color: M3_VAR }}><X size={22} /></span>
            <span className="flex flex-1 justify-center" style={{ gap: 0 }}>
              {['Photos', 'Albums'].map((l, i) => (
                <span key={l} style={{ height: 32, padding: '0 16px', borderRadius: 16, background: i === 0 ? M3_SEC : undefined, color: M3_ON, fontSize: 14, fontWeight: 500, display: 'inline-flex', alignItems: 'center' }}>{l}</span>
              ))}
            </span>
            <span style={{ width: 48 }} />
          </div>
          <span style={{ fontSize: 14, fontWeight: 500, color: M3_VAR, padding: '8px 16px' }}>{str(spec, 'section', 'Today')}</span>
          <div className="grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gap, padding: '0 2px' }}>
            {scenes.map((s, i) => {
              const k = selected.indexOf(i);
              return (
                <Scene key={i} m={k === 0 ? 'tile' : undefined} kind={s} style={{ aspectRatio: '1 / 1', borderRadius: k >= 0 ? 16 : 4, transform: k >= 0 ? 'scale(0.88)' : undefined }}>
                  <span className="absolute" style={{ top: 6, right: 6 }}>{k >= 0 ? <CheckCircle on color={accent} n={k + 1} size={22} /> : <CheckCircle on={false} color={accent} size={22} />}</span>
                </Scene>
              );
            })}
          </div>
          <div className="flex items-center" style={{ padding: '14px 16px 4px', gap: 8 }}>
            <span className="flex-1" style={{ fontSize: 14, color: M3_VAR }}>{selected.length} selected</span>
            <span style={{ height: 40, padding: '0 16px', borderRadius: 20, fontSize: 14, fontWeight: 500, color: accent, display: 'inline-flex', alignItems: 'center' }}>View selected</span>
            <span style={{ height: 40, padding: '0 24px', borderRadius: 20, background: accent, color: '#fff', fontSize: 14, fontWeight: 500, display: 'inline-flex', alignItems: 'center' }}>Add ({selected.length})</span>
          </div>
        </div>
      </div>
    );
  }

  // gphotos: date-grouped grid
  const groups = pipes(spec, 'groups');
  const counts = list(spec, 'counts').map(Number);
  let at = 0;
  return (
    <div data-m-root className="flex flex-col overflow-hidden" style={{ width: w, background: '#fff', borderRadius: 24, paddingBottom: 6, fontFamily: font }}>
      <DroidStatus />
      <div className="flex items-center" style={{ height: 56, padding: '0 16px', gap: 16, color: M3_VAR }}>
        <span className="flex flex-1 items-center" style={{ gap: 6, fontSize: 22, color: '#1f1f1f' }}>{str(spec, 'title', 'Photos')}</span>
        <Icon name="Plus" size={24} />
        <Icon name="Bell" size={22} />
        <Avatar name="Kapil Singh" size={32} />
      </div>
      {groups.map((g, gi) => {
        const n = counts[gi] ?? 4;
        const start = at;
        at += n;
        return (
          <div key={g} className="flex flex-col">
            <div className="flex items-center justify-between" style={{ padding: '14px 16px 10px' }}>
              <span data-m={gi === 0 ? 'header' : undefined} style={{ fontSize: 14, fontWeight: 500, color: '#1f1f1f' }}>{g.split('·')[0]}</span>
              {g.split('·')[1] && <span className="flex items-center" style={{ gap: 4, fontSize: 12, color: M3_VAR }}><Icon name="MapPin" size={12} />{g.split('·')[1]}</span>}
            </div>
            <div className="grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gap }}>
              {Array.from({ length: n }, (_, k) => <Scene key={k} m={gi === 0 && k === 0 ? 'tile' : undefined} kind={sc(start + k)} style={{ aspectRatio: '1 / 1' }} />)}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Loading indicator                                                   */
/* ------------------------------------------------------------------ */

/** Web/M3 circular arc. value 0..1 = visible arc length. */
function Arc({ size, stroke, color, track, value = 0.72, rotate = -90, gap = 0, m }: { size: number; stroke: number; color: string; track?: string; value?: number; rotate?: number; gap?: number; m?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const arc = c * value;
  return (
    <svg data-m={m} width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: `rotate(${rotate}deg)`, flexShrink: 0 }} aria-hidden>
      {track && <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} strokeDasharray={gap ? `${c - arc - gap * 2} ${c}` : undefined} strokeDashoffset={gap ? -(arc + gap) : undefined} strokeLinecap="round" />}
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeDasharray={`${arc} ${c}`} strokeLinecap="round" />
    </svg>
  );
}

/** UIActivityIndicatorView: spokes fading clockwise. */
function Spokes({ size, color = '#8e8e93', spokes = 8, m }: { size: number; color?: string; spokes?: number; m?: string }) {
  const sw = size * (spokes > 8 ? 0.08 : 0.1);
  return (
    <svg data-m={m} width={size} height={size} viewBox="0 0 100 100" aria-hidden style={{ flexShrink: 0 }}>
      {Array.from({ length: spokes }, (_, i) => (
        <line key={i} x1="50" y1="12" x2="50" y2="32" stroke={color} strokeWidth={(sw / size) * 100} strokeLinecap="round" opacity={0.18 + (0.82 * i) / (spokes - 1)} transform={`rotate(${(360 / spokes) * i} 50 50)`} />
      ))}
    </svg>
  );
}

/** M3 expressive loading indicator: a soft rounded polygon ("cookie") mid-morph. */
function Cookie({ size, color, lobes = 9, depth = 0.1, container }: { size: number; color: string; lobes?: number; depth?: number; container?: string }) {
  const pts = Array.from({ length: 180 }, (_, i) => {
    const t = (i / 180) * Math.PI * 2;
    const r = 30 * (1 + depth * Math.cos(lobes * t));
    return `${(50 + r * Math.cos(t)).toFixed(2)},${(50 + r * Math.sin(t)).toFixed(2)}`;
  });
  return (
    <span data-m="indicator" className="grid shrink-0 place-items-center" style={{ width: size, height: size, borderRadius: size / 2, background: container }}>
      <svg width={container ? size * 0.79 : size} height={container ? size * 0.79 : size} viewBox="0 0 100 100" style={{ transform: 'rotate(14deg)' }} aria-hidden>
        <polygon points={pts.join(' ')} fill={color} />
      </svg>
    </span>
  );
}

/**
 * style: button (web button + inline label) · page (web full-page) · rows (web per-file) ·
 * iosSpinner · iosPull (pull to refresh) · iosInline (Settings row) ·
 * m3circular · m3linear · m3expressive
 */
export function LoadingR({ spec, platform }: RenderProps) {
  const style = str(spec, 'style', 'button');
  const font = PLATFORM_FONT[platform];
  const w = num(spec, 'width', platform === 'web' ? 400 : 340);
  const accent = str(spec, 'accent', platform === 'ios' ? '#8e8e93' : platform === 'android' ? M3P : '#3b5bdb');
  const size = num(spec, 'size', platform === 'android' ? 48 : 20);
  const stroke = num(spec, 'stroke', platform === 'android' ? 4 : 2.5);
  const label = str(spec, 'label', 'Loading…');
  const message = str(spec, 'message');

  if (style === 'button') {
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, gap: 16, padding: 24, background: '#fff', borderRadius: 16, border: `1px solid ${LINE}`, boxShadow: shadow(spec), fontFamily: font }}>
        <div className="flex items-center justify-between">
          <span style={{ fontSize: 15, color: SUB }}>{str(spec, 'item', 'Pro plan · annual')}</span>
          <span style={{ fontSize: 15, fontWeight: 600, color: INK }}>{str(spec, 'amount', '$192.00')}</span>
        </div>
        <div className="flex items-center" style={{ gap: 10, height: 44, padding: '0 14px', borderRadius: 10, border: '1px solid #d0d5dd', fontSize: 15, color: INK }}>
          <Icon name="CreditCard" size={18} color={SUB} /> <span className="flex-1">Visa ending 4242</span> <span style={{ color: SUB }}>08/28</span>
        </div>
        <span data-m="button" className="flex items-center justify-center" style={{ height: 44, gap: 10, borderRadius: 10, background: accent, color: '#fff', fontSize: 15, fontWeight: 600, opacity: 0.85, cursor: 'progress' }}>
          <Arc size={18} stroke={2.5} color="#fff" track="rgba(255,255,255,0.3)" value={0.3} />
          {label}
        </span>
        <span className="flex items-center justify-center" style={{ gap: 8, fontSize: 13.5, color: SUB }}>
          <Arc m="spinner" size={size - 4} stroke={stroke} color={accent} track={LINE} value={0.28} />
          {message || 'Verifying with your bank…'}
        </span>
      </div>
    );
  }

  if (style === 'page')
    return (
      <div data-m-root className="flex flex-col items-center justify-center" style={{ width: w, height: num(spec, 'height', 300), gap: 18, background: str(spec, 'bg', '#f9fafb'), borderRadius: 16, border: `1px solid ${LINE}`, fontFamily: font, textAlign: 'center', padding: 24 }}>
        <span className="relative grid place-items-center" style={{ width: size, height: size }}>
          <span className="absolute"><Arc m="spinner" size={size} stroke={stroke} color={accent} track={alpha(accent, 0.14)} value={0.25} /></span>
          <span className="grid place-items-center" style={{ width: size * 0.5, height: size * 0.5, borderRadius: size * 0.14, background: accent, color: '#fff' }}>
            <Icon name={str(spec, 'icon', 'Wallet')} size={size * 0.28} />
          </span>
        </span>
        <div className="flex flex-col" style={{ gap: 6 }}>
          <span style={{ fontSize: 17, fontWeight: 600, color: INK }}>{label}</span>
          <span style={{ fontSize: 14, color: SUB, maxWidth: 280, lineHeight: 1.45 }}>{message}</span>
        </div>
      </div>
    );

  if (style === 'rows') {
    const rows = pipes(spec, 'rows'), states = list(spec, 'states');
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, background: '#fff', borderRadius: 14, border: `1px solid ${LINE}`, boxShadow: shadow(spec), fontFamily: font }}>
        <div className="flex items-center justify-between" style={{ padding: '14px 16px', borderBottom: `1px solid ${LINE}` }}>
          <span style={{ fontSize: 15, fontWeight: 600, color: INK }}>{label}</span>
          <span style={{ fontSize: 13, color: SUB }}>{message}</span>
        </div>
        {rows.map((r, i) => {
          const [name, meta] = r.split('·');
          const st = states[i] ?? 'loading';
          return (
            <div key={r} className="flex items-center" style={{ gap: 12, padding: '12px 16px', borderBottom: i < rows.length - 1 ? `1px solid ${LINE}` : undefined }}>
              <span className="grid place-items-center" style={{ width: 36, height: 36, borderRadius: 8, background: '#f2f4f7', color: '#475467' }}>
                <Icon name={list(spec, 'icons')[i] ?? 'FileText'} size={18} />
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate" style={{ fontSize: 14, fontWeight: 500, color: INK }}>{name}</span>
                <span style={{ fontSize: 12.5, color: st === 'error' ? '#d92d20' : SUB }}>{meta}</span>
              </div>
              {st === 'done' ? (
                <span className="grid place-items-center" style={{ width: 20, height: 20, borderRadius: 10, background: '#17b26a', color: '#fff' }}><Check size={12} strokeWidth={3} /></span>
              ) : st === 'error' ? (
                <Icon name="RotateCw" size={18} color={SUB} />
              ) : st === 'queued' ? (
                <span style={{ fontSize: 12.5, color: '#98a2b3' }}>Queued</span>
              ) : (
                <Arc m="spinner" size={size} stroke={stroke} color={accent} track={LINE} value={+st || 0.3} />
              )}
            </div>
          );
        })}
      </div>
    );
  }

  if (style === 'iosSpinner')
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={{ width: w, height: num(spec, 'height', 360), background: '#fff', borderRadius: 20, fontFamily: font }}>
        <div className="flex items-center justify-between" style={{ padding: '14px 16px', color: IOS_BLUE, fontSize: 17 }}>
          <span>Close</span>
          <span style={{ fontWeight: 600, color: '#000' }}>{str(spec, 'title', 'Boarding Pass')}</span>
          <span style={{ opacity: 0.3 }}>Add</span>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center" style={{ gap: 12 }}>
          <Spokes m="indicator" size={size} color={accent} spokes={num(spec, 'spokes', 8)} />
          <span style={{ fontSize: 15, color: IOS_SUB }}>{label}</span>
        </div>
      </div>
    );

  if (style === 'iosPull') {
    const rows = pipes(spec, 'rows');
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={{ width: w, background: '#fff', borderRadius: 20, fontFamily: font }}>
        <div className="flex justify-center" style={{ padding: '18px 0 10px', background: '#fff' }}>
          <Spokes m="indicator" size={size} color={accent} spokes={num(spec, 'spokes', 8)} />
        </div>
        <span style={{ fontSize: 34, fontWeight: 700, color: '#000', padding: '0 16px 6px' }}>{str(spec, 'title', 'Inbox')}</span>
        {message && <span style={{ fontSize: 13, color: IOS_SUB, padding: '0 16px 6px' }}>{message}</span>}
        {rows.map((r, i) => {
          const [from, time, subject] = r.split('·');
          return (
            <div key={r} className="flex flex-col" style={{ padding: '10px 16px 10px 32px', borderTop: i ? undefined : `0.5px solid ${IOS_SEP}`, borderBottom: `0.5px solid ${IOS_SEP}` }}>
              <div className="flex">
                <span className="flex-1" style={{ fontSize: 17, fontWeight: 600, color: '#000' }}>{from}</span>
                <span style={{ fontSize: 15, color: IOS_SUB }}>{time}</span>
              </div>
              <span style={{ fontSize: 15, color: IOS_SUB }}>{subject}</span>
            </div>
          );
        })}
      </div>
    );
  }

  if (style === 'iosInline')
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, padding: '14px 16px 24px', background: IOS_BG, borderRadius: 20, gap: 8, fontFamily: font }}>
        <div className="flex items-center" style={{ color: IOS_BLUE, fontSize: 17, gap: 2, marginBottom: 6 }}>
          <ChevronLeft size={22} strokeWidth={2.6} /> General
          <span className="flex-1 text-center" style={{ color: '#000', fontWeight: 600, marginRight: 70 }}>{str(spec, 'title', 'Software Update')}</span>
        </div>
        <div style={{ background: '#fff', borderRadius: 10 }}>
          {['Automatic Updates', 'Beta Updates'].map((l, i) => (
            <div key={l} className="flex items-center" style={{ height: 44, marginLeft: 16, paddingRight: 14, borderBottom: i === 0 ? `0.5px solid ${IOS_SEP}` : undefined }}>
              <span className="flex-1" style={{ fontSize: 17 }}>{l}</span>
              <span style={{ fontSize: 17, color: IOS_SUB }}>{i === 0 ? 'On' : 'Off'}</span>
              <ChevronRight size={18} color="#c4c4c7" strokeWidth={2.4} style={{ marginLeft: 6 }} />
            </div>
          ))}
        </div>
        <div className="flex flex-col items-center" style={{ gap: 10, marginTop: 40 }}>
          <span className="flex items-center" style={{ gap: 8 }}>
            <Spokes m="indicator" size={size} color={accent} spokes={num(spec, 'spokes', 8)} />
            <span style={{ fontSize: 15, color: IOS_SUB }}>{label}</span>
          </span>
        </div>
      </div>
    );

  if (style === 'm3linear') {
    const value = num(spec, 'value', 0.62);
    const th = num(spec, 'thickness', 4);
    const track = str(spec, 'track', M3_SEC);
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={{ width: w, background: M3_SURF, borderRadius: 24, fontFamily: font }}>
        <DroidStatus />
        <div className="flex items-center" style={{ height: 64, padding: '0 16px', gap: 16, color: M3_VAR }}>
          <Icon name="ArrowLeft" size={24} />
          <span className="flex-1" style={{ fontSize: 22, color: M3_ON }}>{str(spec, 'title', 'Offline maps')}</span>
        </div>
        {/* indeterminate: two segments separated by a gap */}
        <div data-m="indeterminate" className="flex" style={{ height: th, gap: 4 }}>
          <span style={{ width: '18%', background: track, borderRadius: th / 2 }} />
          <span style={{ width: '42%', background: accent, borderRadius: th / 2 }} />
          <span style={{ flex: 1, background: track, borderRadius: th / 2 }} />
        </div>
        <span style={{ fontSize: 14, color: M3_VAR, padding: '14px 16px 4px' }}>{message || 'Checking for updates…'}</span>
        <div className="flex flex-col" style={{ margin: '8px 16px 20px', padding: 16, gap: 12, borderRadius: 16, background: M3_CONT }}>
          <div className="flex items-center" style={{ gap: 14 }}>
            <Icon name="Map" size={24} color={accent} />
            <div className="flex flex-1 flex-col">
              <span style={{ fontSize: 16, color: M3_ON }}>{label}</span>
              <span style={{ fontSize: 14, color: M3_VAR }}>{Math.round(value * 100)}% · {str(spec, 'detail', '142 of 228 MB')}</span>
            </div>
            <X size={22} color={M3_VAR} />
          </div>
          {/* determinate: active, gap, track and stop indicator */}
          <div data-m="determinate" className="relative flex items-center" style={{ height: th, gap: 4 }}>
            <span style={{ width: `${value * 100}%`, height: th, background: accent, borderRadius: th / 2 }} />
            <span style={{ flex: 1, height: th, background: track, borderRadius: th / 2 }} />
            <span className="absolute" style={{ right: 0, width: th, height: th, borderRadius: th / 2, background: accent }} />
          </div>
        </div>
      </div>
    );
  }

  if (style === 'm3expressive')
    return (
      <div data-m-root className="flex flex-col items-center overflow-hidden" style={{ width: w, background: M3_SURF, borderRadius: 24, paddingBottom: 28, fontFamily: font }}>
        <DroidStatus />
        <div className="flex w-full items-center" style={{ height: 64, padding: '0 16px', gap: 16, color: M3_VAR }}>
          <Icon name="Menu" size={24} />
          <span className="flex-1" style={{ fontSize: 22, color: M3_ON }}>{str(spec, 'title', 'Feed')}</span>
        </div>
        <div style={{ marginTop: 8 }}>
          <Cookie size={size} color={str(spec, 'indicator', M3P)} container={bool(spec, 'contained', true) ? str(spec, 'container', '#eaddff') : undefined} lobes={num(spec, 'lobes', 9)} />
        </div>
        <span style={{ fontSize: 14, color: M3_VAR, marginTop: 14 }}>{label}</span>
        <div className="flex w-full flex-col" style={{ padding: '18px 16px 0', gap: 10 }}>
          {pipes(spec, 'rows').map((r, i) => (
            <div key={r} className="flex items-center" style={{ gap: 14, padding: 12, borderRadius: 16, background: M3_CONT, opacity: 1 - i * 0.25 }}>
              <Scene kind={list(spec, 'scenes')[i] ?? 'forest'} style={{ width: 52, height: 52, borderRadius: 12, flexShrink: 0 }} />
              <div className="flex flex-col">
                <span style={{ fontSize: 16, color: M3_ON }}>{r.split('·')[0]}</span>
                <span style={{ fontSize: 14, color: M3_VAR }}>{r.split('·')[1]}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );

  // m3circular
  return (
    <div data-m-root className="relative flex flex-col overflow-hidden" style={{ width: w, height: num(spec, 'height', 380), background: M3_SURF, borderRadius: 24, fontFamily: font }}>
      <DroidStatus />
      <div className="flex items-center" style={{ height: 64, padding: '0 16px', gap: 16, color: M3_VAR }}>
        <Icon name="ArrowLeft" size={24} />
        <span className="flex-1" style={{ fontSize: 22, color: M3_ON }}>{str(spec, 'title', 'Choose a ride')}</span>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center" style={{ gap: 20, paddingBottom: 40 }}>
        <Arc m="indicator" size={size} stroke={stroke} color={accent} track={bool(spec, 'track') ? M3_SEC : undefined} gap={bool(spec, 'track') ? stroke : 0} value={num(spec, 'value', 0.7)} rotate={-60} />
        <div className="flex flex-col items-center" style={{ gap: 4 }}>
          <span style={{ fontSize: 16, color: M3_ON }}>{label}</span>
          {message && <span style={{ fontSize: 14, color: M3_VAR }}>{message}</span>}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Map pin                                                             */
/* ------------------------------------------------------------------ */

const MAP_THEMES: Record<string, { land: string; park: string; water: string; road: string; casing: string; major: string; majorCasing: string; label: string }> = {
  google: { land: '#eef0eb', park: '#c3e6c1', water: '#a3d1f5', road: '#ffffff', casing: '#dfe1dc', major: '#fde293', majorCasing: '#f2c862', label: '#5f6368' },
  apple: { land: '#f3f1ea', park: '#cfe7c1', water: '#9fd0f2', road: '#ffffff', casing: '#e2ded3', major: '#ffe7a3', majorCasing: '#f4cf72', label: '#6e6e73' },
  airbnb: { land: '#e8eae6', park: '#cfe5c6', water: '#a8d4ee', road: '#ffffff', casing: '#dcdcdc', major: '#ffffff', majorCasing: '#d4d4d4', label: '#717171' },
};

/** A believable street map: land, water, parks, minor/major roads and labels. */
function MapBase({ theme = 'google', places = [], children, height, style }: { theme?: string; places?: string[]; children?: ReactNode; height: number; style?: CSSProperties }) {
  const t = MAP_THEMES[theme] ?? MAP_THEMES.google;
  const minor = ['M-10 46 L410 30', 'M-10 196 L410 178', 'M-10 250 L250 238', 'M62 -10 L48 310', 'M132 -10 L122 310', 'M300 -10 L316 310', 'M362 -10 L380 210', 'M210 140 L410 250'];
  const major = ['M-10 124 L410 104', 'M232 -10 L214 310'];
  const [park = 'Jardim da Estrela', water = 'Rio Tejo', st1 = 'Av. da Liberdade', st2 = 'Rua Augusta'] = places;
  const lbl = (x: number, y: number, s: string, opts: { size?: number; color?: string; italic?: boolean; rotate?: number; weight?: number } = {}) => (
    <text x={x} y={y} fontSize={opts.size ?? 10} fill={opts.color ?? t.label} fontStyle={opts.italic ? 'italic' : undefined} fontWeight={opts.weight ?? 500} textAnchor="middle" transform={opts.rotate ? `rotate(${opts.rotate} ${x} ${y})` : undefined} style={{ paintOrder: 'stroke', stroke: t.land, strokeWidth: 3, strokeLinejoin: 'round' }}>
      {s}
    </text>
  );
  return (
    <div data-m="map" style={{ position: 'relative', overflow: 'hidden', height, background: t.land, ...style }}>
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden>
        <rect width="400" height="300" fill={t.land} />
        <path d="M-10 286 Q90 262 170 280 T420 262 L420 320 L-10 320Z" fill={t.water} />
        <ellipse cx="358" cy="62" rx="30" ry="18" fill={t.water} />
        <polygon points="248,36 338,26 344,92 256,100" fill={t.park} />
        <rect x="70" y="138" width="46" height="46" rx="6" fill={t.park} />
        {[...minor].map((d) => <path key={`c${d}`} d={d} stroke={t.casing} strokeWidth="8" fill="none" />)}
        {minor.map((d) => <path key={d} d={d} stroke={t.road} strokeWidth="6" fill="none" />)}
        {major.map((d) => <path key={`c${d}`} d={d} stroke={t.majorCasing} strokeWidth="12" fill="none" />)}
        {major.map((d) => <path key={d} d={d} stroke={t.major} strokeWidth="10" fill="none" />)}
        {lbl(296, 66, park, { color: '#3b7a3a', size: 9.5 })}
        {lbl(200, 290, water, { color: '#2f6fa3', italic: true, size: 11 })}
        {lbl(330, 98, st1, { rotate: -3, size: 9 })}
        {lbl(228, 74, st2, { rotate: -86, size: 9 })}
      </svg>
      {children}
    </div>
  );
}

/** Teardrop marker (Google style). */
function Teardrop({ color = '#ea4335', size = 36, glyph, inner = '#b31412' }: { color?: string; size?: number; glyph?: string; inner?: string }) {
  return (
    <svg width={size * 0.72} height={size} viewBox="0 0 26 36" style={{ filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.3))' }} aria-hidden>
      <path d="M13 0C5.8 0 0 5.6 0 12.6 0 22 13 36 13 36s13-14 13-23.4C26 5.6 20.2 0 13 0z" fill={color} />
      {!glyph && <circle cx="13" cy="12.6" r="4.6" fill={inner} />}
    </svg>
  );
}

const PIN_POS = [
  [22, 30],
  [58, 22],
  [44, 52],
  [76, 46],
  [30, 70],
  [66, 72],
];

/**
 * style: price (Airbnb price pins) · teardrop (Google pin + place card) · numbered (store locator) ·
 * iosBalloon (Apple Maps marker) · iosUser (location dot + halo) · iosFindMy (people pins) ·
 * cluster (Android clusters) · gmarker (Android marker + sheet) · route (Android route)
 */
export function MapPinR({ spec, platform }: RenderProps) {
  const style = str(spec, 'style', 'price');
  const font = PLATFORM_FONT[platform];
  const w = num(spec, 'width', platform === 'web' ? 420 : 340);
  const h = num(spec, 'height', 280);
  const theme = str(spec, 'theme', platform === 'ios' ? 'apple' : style === 'price' ? 'airbnb' : 'google');
  const places = pipes(spec, 'places');
  const labels = pipes(spec, 'labels');
  const sel = num(spec, 'selected', 0);
  const accent = str(spec, 'accent', platform === 'ios' ? IOS_RED : '#ea4335');
  const at = (i: number): CSSProperties => {
    const [x, y] = PIN_POS[i % PIN_POS.length];
    return { position: 'absolute', left: `${x}%`, top: `${y}%` };
  };
  const radius = num(spec, 'radius', 16);

  if (style === 'price')
    return (
      <div data-m-root style={{ width: w, borderRadius: radius, overflow: 'hidden', boxShadow: `0 0 0 1px ${LINE}`, fontFamily: font }}>
        <MapBase theme={theme} places={places} height={h}>
          {labels.map((p, i) => {
            const on = i === sel;
            const seen = list(spec, 'visited').map(Number).includes(i);
            return (
              <span key={i} data-m={on ? 'pin' : undefined} style={{ ...at(i), transform: `translate(-50%,-50%) scale(${on ? 1.12 : 1})`, zIndex: on ? 2 : 1, height: 28, padding: '0 10px', borderRadius: 14, background: on ? '#222' : seen ? '#ebebeb' : '#fff', color: on ? '#fff' : '#222', fontSize: 13.5, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4, boxShadow: '0 0 0 1px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.18)', whiteSpace: 'nowrap' }}>
                {i === num(spec, 'favourite', -1) && <Icon name="Heart" size={12} fill="currentColor" />}
                {p}
              </span>
            );
          })}
          <span className="absolute flex flex-col" style={{ right: 12, top: 12, background: '#fff', borderRadius: 8, boxShadow: '0 2px 6px rgba(0,0,0,0.15)' }}>
            <span className="grid place-items-center" style={{ width: 34, height: 34, borderBottom: `1px solid ${LINE}` }}><Icon name="Plus" size={16} /></span>
            <span className="grid place-items-center" style={{ width: 34, height: 34 }}><Icon name="Minus" size={16} /></span>
          </span>
          {str(spec, 'cardTitle') && (
            <div className="absolute flex overflow-hidden" style={{ zIndex: 3, left: 12, right: 12, bottom: 12, height: 86, borderRadius: 14, background: '#fff', boxShadow: '0 6px 16px rgba(0,0,0,0.18)' }}>
              <Scene kind={str(spec, 'cardScene', 'beach')} style={{ width: 96, flexShrink: 0 }} />
              <div className="flex min-w-0 flex-1 flex-col justify-center" style={{ padding: '0 14px', gap: 2 }}>
                <span className="flex items-center justify-between" style={{ fontSize: 14, fontWeight: 600, color: '#222' }}>
                  <span className="truncate">{str(spec, 'cardTitle')}</span>
                  <span className="flex items-center" style={{ gap: 3, fontWeight: 400 }}><Icon name="Star" size={12} fill="#222" />4.94</span>
                </span>
                <span style={{ fontSize: 13, color: '#717171' }}>{str(spec, 'cardSub')}</span>
                <span style={{ fontSize: 14, color: '#222' }}><b>{labels[sel]}</b> night</span>
              </div>
            </div>
          )}
        </MapBase>
      </div>
    );

  if (style === 'teardrop')
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, borderRadius: radius, overflow: 'hidden', background: '#fff', boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}`, fontFamily: font }}>
        <MapBase theme={theme} places={places} height={h}>
          {[1, 3, 4].map((i) => (
            <span key={i} style={{ ...at(i), transform: 'translate(-50%,-50%)', width: 22, height: 22, borderRadius: 11, background: '#f29900', border: '2px solid #fff', boxShadow: '0 1px 3px rgba(0,0,0,0.3)', display: 'grid', placeItems: 'center', color: '#fff' }}>
              <Icon name="Coffee" size={11} strokeWidth={2.6} />
            </span>
          ))}
          <span data-m="pin" className="flex flex-col items-center" style={{ ...at(2), transform: 'translate(-50%,-100%)' }}>
            <Teardrop color={accent} size={num(spec, 'pinSize', 44)} />
          </span>
          <span style={{ ...at(2), transform: 'translate(18px,-34px)', fontSize: 13, fontWeight: 600, color: '#b31412', textShadow: '0 0 3px #fff, 0 0 3px #fff, 0 0 3px #fff', whiteSpace: 'nowrap' }}>{labels[0]}</span>
        </MapBase>
        <div className="flex flex-col" style={{ padding: 16, gap: 4 }}>
          <span style={{ fontSize: 18, fontWeight: 600, color: '#202124' }}>{labels[0]}</span>
          <span className="flex items-center" style={{ gap: 4, fontSize: 14, color: '#5f6368' }}>
            4.6 <span style={{ color: '#fbbc04', letterSpacing: -1 }}>★★★★★</span> (1,284) · {labels[1] ?? 'Coffee shop'}
          </span>
          <span style={{ fontSize: 14, color: '#5f6368' }}><span style={{ color: '#188038', fontWeight: 500 }}>Open</span> · Closes 7 pm</span>
          <div className="flex" style={{ gap: 8, marginTop: 10 }}>
            {['Directions', 'Start', 'Save', 'Share'].map((b, i) => (
              <span key={b} className="inline-flex items-center" style={{ height: 34, gap: 6, padding: '0 12px', borderRadius: 17, background: i === 0 ? '#0b57d0' : '#fff', color: i === 0 ? '#fff' : '#0b57d0', boxShadow: i === 0 ? undefined : 'inset 0 0 0 1px #c4c7c5', fontSize: 13.5, fontWeight: 500 }}>
                <Icon name={['Navigation', 'Navigation2', 'Bookmark', 'Share2'][i]} size={14} />
                {i < 2 ? b : null}
              </span>
            ))}
          </div>
        </div>
      </div>
    );

  if (style === 'numbered') {
    const brand = str(spec, 'accent', '#00704a');
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, borderRadius: radius, overflow: 'hidden', background: '#fff', boxShadow: `0 0 0 1px ${LINE}`, fontFamily: font }}>
        <MapBase theme={theme} places={places} height={h}>
          {labels.map((_, i) => {
            const on = i === sel;
            return (
              <span key={i} data-m={on ? 'pin' : undefined} className="flex flex-col items-center" style={{ ...at(i), transform: 'translate(-50%,-100%)', zIndex: on ? 2 : 1 }}>
                <span className="grid place-items-center" style={{ width: on ? 34 : 28, height: on ? 34 : 28, borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)', background: on ? brand : '#fff', border: `2px solid ${brand}`, boxShadow: '0 2px 6px rgba(0,0,0,0.25)' }}>
                  <span style={{ transform: 'rotate(45deg)', color: on ? '#fff' : brand, fontSize: 13, fontWeight: 700 }}>{i + 1}</span>
                </span>
              </span>
            );
          })}
        </MapBase>
        {labels.slice(0, 3).map((l, i) => {
          const [name, addr, dist] = l.split('·');
          return (
            <div key={l} className="flex items-center" style={{ gap: 12, padding: '12px 16px', borderTop: `1px solid ${LINE}`, background: i === sel ? alpha(brand, 0.06) : undefined }}>
              <span className="grid shrink-0 place-items-center" style={{ width: 24, height: 24, borderRadius: 12, background: i === sel ? brand : '#fff', border: `1.5px solid ${brand}`, color: i === sel ? '#fff' : brand, fontSize: 12, fontWeight: 700 }}>{i + 1}</span>
              <div className="flex flex-1 flex-col">
                <span style={{ fontSize: 14, fontWeight: 600, color: INK }}>{name}</span>
                <span style={{ fontSize: 13, color: SUB }}>{addr}</span>
              </div>
              <span style={{ fontSize: 13, color: SUB }}>{dist}</span>
            </div>
          );
        })}
      </div>
    );
  }

  if (style === 'iosBalloon') {
    const glyphs = list(spec, 'glyphs'), colors = list(spec, 'colors');
    return (
      <div data-m-root className="relative" style={{ width: w, borderRadius: 24, overflow: 'hidden', fontFamily: font }}>
        <MapBase theme={theme} places={places} height={h}>
          {labels.map((l, i) => {
            const on = i === sel;
            const c = colors[i] ?? accent;
            const g = glyphs[i] ?? 'MapPin';
            return on ? (
              <span key={i} data-m="pin" className="flex flex-col items-center" style={{ ...at(i), transform: 'translate(-50%,-100%)', zIndex: 3 }}>
                <span className="grid place-items-center" style={{ width: 42, height: 42, borderRadius: 21, background: c, color: '#fff', boxShadow: '0 0 0 2.5px #fff, 0 3px 8px rgba(0,0,0,0.3)' }}>
                  <Icon name={g} size={22} />
                </span>
                <span style={{ width: 0, height: 0, borderLeft: '6px solid transparent', borderRight: '6px solid transparent', borderTop: `8px solid ${c}`, marginTop: 1 }} />
                <span style={{ width: 6, height: 3, borderRadius: '50%', background: 'rgba(0,0,0,0.25)', marginTop: 1 }} />
                <span style={{ position: 'absolute', top: '100%', marginTop: 2, fontSize: 12, fontWeight: 600, color: '#1c1c1e', whiteSpace: 'nowrap', textShadow: '0 0 2px #fff, 0 0 2px #fff, 0 0 2px #fff' }}>{l}</span>
              </span>
            ) : (
              <span key={i} className="flex flex-col items-center" style={{ ...at(i), transform: 'translate(-50%,-50%)' }}>
                <span className="grid place-items-center" style={{ width: 22, height: 22, borderRadius: 11, background: c, color: '#fff', boxShadow: '0 0 0 1.5px #fff, 0 1px 3px rgba(0,0,0,0.25)' }}>
                  <Icon name={g} size={12} strokeWidth={2.4} />
                </span>
                <span style={{ fontSize: 11, fontWeight: 600, color: c, marginTop: 2, whiteSpace: 'nowrap', textShadow: '0 0 2px #fff, 0 0 2px #fff, 0 0 2px #fff' }}>{l}</span>
              </span>
            );
          })}
        </MapBase>
        <div className="absolute flex flex-col" style={{ left: 8, right: 8, bottom: 8, padding: '14px 16px', borderRadius: 18, background: 'rgba(255,255,255,0.94)', backdropFilter: 'blur(20px)', boxShadow: '0 4px 20px rgba(0,0,0,0.15)', gap: 2 }}>
          <span style={{ fontSize: 20, fontWeight: 700, color: '#000' }}>{labels[sel]}</span>
          <span style={{ fontSize: 15, color: IOS_SUB }}>{str(spec, 'detail', 'Landmark · 0.4 mi')}</span>
        </div>
      </div>
    );
  }

  if (style === 'iosUser') {
    const dot = str(spec, 'dotColor', IOS_BLUE);
    const halo = num(spec, 'halo', 90);
    return (
      <div data-m-root className="relative" style={{ width: w, borderRadius: 24, overflow: 'hidden', fontFamily: font }}>
        <MapBase theme={theme} places={places} height={h}>
          <span className="absolute" style={{ left: '50%', top: '46%', transform: 'translate(-50%,-50%)', width: halo, height: halo, borderRadius: halo / 2, background: alpha(dot, 0.14), border: `1px solid ${alpha(dot, 0.3)}` }} />
          {bool(spec, 'heading', true) && <span className="absolute" style={{ left: '50%', top: '46%', width: 70, height: 70, transform: 'translate(-50%,-100%)', background: `conic-gradient(from -30deg at 50% 100%, ${alpha(dot, 0.45)} 0deg, ${alpha(dot, 0)} 60deg, transparent 60deg)`, clipPath: 'polygon(50% 100%, 20% 0, 80% 0)' }} />}
          <span data-m="pin" className="absolute" style={{ left: '50%', top: '46%', transform: 'translate(-50%,-50%)', width: 22, height: 22, borderRadius: 11, background: dot, border: '3.5px solid #fff', boxShadow: '0 2px 6px rgba(0,0,0,0.3)' }} />
        </MapBase>
        <div className="absolute flex flex-col" style={{ right: 10, top: 10, background: 'rgba(255,255,255,0.94)', borderRadius: 10, boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
          <span className="grid place-items-center" style={{ width: 44, height: 44, color: IOS_BLUE, borderBottom: `0.5px solid ${IOS_SEP}` }}><Icon name="Map" size={20} /></span>
          <span className="grid place-items-center" style={{ width: 44, height: 44, color: IOS_BLUE }}><Icon name="Navigation" size={19} fill={IOS_BLUE} /></span>
        </div>
        <div className="absolute flex items-center" style={{ left: 8, right: 8, bottom: 8, height: 52, padding: '0 12px', gap: 10, borderRadius: 18, background: 'rgba(255,255,255,0.94)', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}>
          <span className="flex flex-1 items-center" style={{ gap: 6, height: 36, padding: '0 10px', borderRadius: 10, background: 'rgba(118,118,128,0.12)', color: '#8e8e93', fontSize: 17 }}>
            <Icon name="Search" size={17} /> Search Maps
          </span>
          <Avatar name="Kapil Singh" size={34} />
        </div>
      </div>
    );
  }

  if (style === 'iosFindMy') {
    const colors = list(spec, 'colors');
    return (
      <div data-m-root className="relative" style={{ width: w, borderRadius: 24, overflow: 'hidden', fontFamily: font }}>
        <MapBase theme={theme} places={places} height={h}>
          {labels.map((l, i) => {
            const on = i === sel;
            const isDevice = l.startsWith('device:');
            const name = l.replace('device:', '');
            const s = on ? 48 : 40;
            return (
              <span key={i} data-m={on ? 'pin' : undefined} className="flex flex-col items-center" style={{ ...at(i), transform: 'translate(-50%,-100%)', zIndex: on ? 2 : 1 }}>
                <span className="grid place-items-center" style={{ width: s, height: s, borderRadius: s / 2, background: '#fff', boxShadow: '0 3px 8px rgba(0,0,0,0.3)' }}>
                  {isDevice ? (
                    <span className="grid place-items-center" style={{ width: s - 8, height: s - 8, borderRadius: (s - 8) / 2, background: '#e5e5ea', color: '#3a3a3c' }}><Icon name={list(spec, 'deviceIcons')[0] ?? 'Headphones'} size={18} /></span>
                  ) : (
                    <Avatar name={name} size={s - 6} style={{ background: colors[i] }} />
                  )}
                </span>
                <span style={{ width: 0, height: 0, borderLeft: '5px solid transparent', borderRight: '5px solid transparent', borderTop: '7px solid #fff', marginTop: -1 }} />
                <span style={{ fontSize: 11, fontWeight: 600, color: '#1c1c1e', marginTop: 2, padding: '1px 6px', borderRadius: 6, background: 'rgba(255,255,255,0.85)', whiteSpace: 'nowrap' }}>{name}</span>
              </span>
            );
          })}
        </MapBase>
        <div className="absolute flex items-center" style={{ left: 8, right: 8, bottom: 8, padding: '12px 14px', gap: 12, borderRadius: 18, background: 'rgba(255,255,255,0.95)', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}>
          <Avatar name={labels[sel]?.replace('device:', '') ?? 'Ana'} size={40} />
          <div className="flex flex-1 flex-col">
            <span style={{ fontSize: 17, fontWeight: 600, color: '#000' }}>{labels[sel]?.replace('device:', '')}</span>
            <span style={{ fontSize: 14, color: IOS_SUB }}>{str(spec, 'detail', 'Alfama · Now')}</span>
          </div>
          <span className="flex flex-col items-center" style={{ fontSize: 12, color: IOS_SUB }}><b style={{ fontSize: 15, color: '#000' }}>{str(spec, 'distance', '1.2 km')}</b></span>
        </div>
      </div>
    );
  }

  if (style === 'cluster') {
    const counts = list(spec, 'counts');
    const ccolor = str(spec, 'clusterColor', '#1a73e8');
    return (
      <div data-m-root className="relative flex flex-col" style={{ width: w, borderRadius: 24, overflow: 'hidden', fontFamily: font }}>
        <MapBase theme={theme} places={places} height={h}>
          {counts.map((c, i) => {
            const n = +c;
            if (!n || n === 1)
              return (
                <span key={i} style={{ ...at(i), transform: 'translate(-50%,-100%)' }}>
                  <Teardrop color={accent} size={30} />
                </span>
              );
            const s = n >= 100 ? 52 : n >= 20 ? 44 : 36;
            return (
              <span key={i} data-m={i === 0 ? 'cluster' : undefined} className="grid place-items-center" style={{ ...at(i), transform: 'translate(-50%,-50%)', width: s, height: s, borderRadius: s / 2, background: ccolor, color: '#fff', fontSize: n >= 100 ? 15 : 14, fontWeight: 600, boxShadow: `0 0 0 ${s >= 44 ? 6 : 4}px ${alpha(ccolor, 0.25)}, 0 2px 6px rgba(0,0,0,0.25)`, border: '2px solid #fff' }}>
                {n >= 1000 ? `${Math.floor(n / 1000)}k+` : n}
              </span>
            );
          })}
          <span className="absolute flex items-center" style={{ left: 12, top: 12, height: 32, padding: '0 12px', gap: 6, borderRadius: 8, background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.3)', fontSize: 14, fontWeight: 500, color: M3_ON }}>
            <Icon name={str(spec, 'chipIcon', 'Zap')} size={16} color="#188038" /> {str(spec, 'chip', 'EV charging')}
          </span>
          <span className="absolute grid place-items-center" style={{ right: 16, bottom: 16, width: 56, height: 56, borderRadius: 16, background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.3), 0 4px 8px 3px rgba(0,0,0,0.15)', color: '#1a73e8' }}>
            <Icon name="LocateFixed" size={24} />
          </span>
        </MapBase>
      </div>
    );
  }

  if (style === 'route') {
    const rc = str(spec, 'routeColor', '#1a73e8');
    return (
      <div data-m-root className="relative flex flex-col" style={{ width: w, borderRadius: 24, overflow: 'hidden', background: '#fff', fontFamily: font }}>
        <MapBase theme={theme} places={places} height={h}>
          <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0" style={{ width: '100%', height: '100%' }} aria-hidden>
            <path d="M84 232 L122 228 L128 118 L226 106 L232 60 L318 52" stroke="#1557b0" strokeWidth="11" fill="none" strokeLinejoin="round" strokeLinecap="round" />
            <path d="M84 232 L122 228 L128 118 L226 106 L232 60 L318 52" stroke={rc} strokeWidth="7" fill="none" strokeLinejoin="round" strokeLinecap="round" />
            <circle cx="84" cy="232" r="7" fill="#fff" stroke="#1557b0" strokeWidth="3" />
          </svg>
          <span data-m="pin" style={{ position: 'absolute', left: '79.5%', top: '17.3%', transform: 'translate(-50%,-100%)' }}>
            <Teardrop color={accent} size={40} />
          </span>
          <span className="absolute flex items-center" style={{ left: '38%', top: '34%', height: 28, padding: '0 10px', gap: 4, borderRadius: 8, background: '#fff', boxShadow: '0 1px 4px rgba(0,0,0,0.3)', fontSize: 13, fontWeight: 600, color: '#188038' }}>
            <Icon name="Car" size={14} /> {str(spec, 'eta', '14 min')}
          </span>
        </MapBase>
        <div className="flex items-center" style={{ padding: '16px 16px 20px', gap: 12 }}>
          <div className="flex flex-1 flex-col">
            <span style={{ fontSize: 22, color: '#188038' }}>{str(spec, 'eta', '14 min')} <span style={{ color: M3_VAR, fontSize: 16 }}>({str(spec, 'distance', '6.2 km')})</span></span>
            <span style={{ fontSize: 14, color: M3_VAR }}>{labels[0] ?? 'Fastest route, despite usual traffic'}</span>
          </div>
          <span className="inline-flex items-center" style={{ height: 40, padding: '0 20px', gap: 8, borderRadius: 20, background: '#0b57d0', color: '#fff', fontSize: 14, fontWeight: 500 }}>
            <Icon name="Navigation2" size={16} fill="#fff" /> Start
          </span>
        </div>
      </div>
    );
  }

  // gmarker: selected marker + bottom sheet
  return (
    <div data-m-root className="relative flex flex-col" style={{ width: w, borderRadius: 24, overflow: 'hidden', background: M3_SURF, fontFamily: font }}>
      <MapBase theme={theme} places={places} height={h}>
        {[0, 1, 3, 4].map((i) => (
          <span key={i} style={{ ...at(i), transform: 'translate(-50%,-100%)', opacity: i === sel ? 1 : 0.95 }}>
            <Teardrop color={i === sel ? accent : '#ea4335'} size={i === sel ? 46 : 26} />
          </span>
        ))}
        <span className="absolute flex items-center" style={{ left: 12, right: 12, top: 12, height: 48, padding: '0 16px', gap: 12, borderRadius: 24, background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.3)', fontSize: 16, color: M3_ON }}>
          <Icon name="Search" size={20} color={M3_VAR} /> <span className="flex-1">{labels[0]}</span> <Avatar name="Kapil Singh" size={30} />
        </span>
      </MapBase>
      <div className="flex flex-col" style={{ marginTop: -20, position: 'relative', padding: '10px 16px 20px', gap: 4, background: M3_SURF, borderRadius: '28px 28px 0 0' }}>
        <span style={{ width: 32, height: 4, borderRadius: 2, background: '#79747e', margin: '4px auto 10px' }} />
        <span style={{ fontSize: 22, color: M3_ON }}>{labels[0]}</span>
        <span style={{ fontSize: 14, color: M3_VAR }}>{labels[1] ?? '4.7 ★ (2,310) · Seafood · €€'}</span>
        <span style={{ fontSize: 14, color: M3_VAR }}><span style={{ color: '#188038' }}>Open</span> · Closes 11 pm</span>
        <div className="flex" style={{ gap: 8, marginTop: 10 }}>
          {['Directions', 'Call', 'Save'].map((b, i) => (
            <span key={b} className="inline-flex items-center" style={{ height: 40, gap: 8, padding: '0 16px', borderRadius: 20, background: i === 0 ? M3P : M3_SEC, color: i === 0 ? '#fff' : '#1d192b', fontSize: 14, fontWeight: 500 }}>
              <Icon name={['Navigation2', 'Phone', 'Bookmark'][i]} size={16} /> {b}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Side navigation                                                     */
/* ------------------------------------------------------------------ */

/**
 * Nav model shared by every side-nav style: `items` is `|`-separated; an entry starting with `#`
 * is a section header. `icons` and `counts` are `|`-separated and aligned with `items`.
 * An icon written as `dot:#hex` draws a colour tag instead of a glyph.
 */
function navModel(spec: ComponentSpec) {
  const items = pipes(spec, 'items');
  const icons = pipes(spec, 'icons');
  const counts = pipes(spec, 'counts');
  return items.map((label, i) => ({ label: label.replace(/^#/, ''), header: label.startsWith('#'), icon: icons[i] ?? '', count: counts[i] ?? '', i }));
}

function NavGlyph({ icon, size, color }: { icon: string; size: number; color?: string }) {
  if (icon.startsWith('dot:')) return <span style={{ width: size * 0.6, height: size * 0.6, margin: size * 0.2, borderRadius: size, background: icon.slice(4) }} />;
  return icon ? <Icon name={icon} size={size} color={color} /> : null;
}

/**
 * style: linear (web workspace sidebar) · rail (web collapsed + tooltip) · stripe (web dashboard) ·
 * iosSidebar (iPadOS sidebar; selStyle filled | tint) · m3drawer (modal drawer) · m3rail
 */
export function SideNavR({ spec, platform }: RenderProps) {
  const style = str(spec, 'style', 'linear');
  const font = PLATFORM_FONT[platform];
  const nav = navModel(spec);
  const sel = num(spec, 'selected', 1);
  const accent = str(spec, 'accent', platform === 'ios' ? IOS_BLUE : platform === 'android' ? M3P : '#5e6ad2');
  const h = num(spec, 'height', 0) || undefined;

  if (style === 'linear') {
    // Linear-style: dense 28px rows, raised active pill, tinted team icons, expanded team with indent guide
    const w = num(spec, 'width', 280);
    const hover = num(spec, 'hover', -1);
    const expanded = num(spec, 'expanded', -1);
    const sub = pipes(spec, 'sub');
    const ws = str(spec, 'workspace', 'Wayfare');
    const ink = '#1b1c1f';
    const body = '#3d3f46';
    const mute = '#8a8d96';
    const row = (key: string | number, active: boolean, hovered: boolean, height = 28): CSSProperties => ({
      height,
      padding: '0 8px',
      gap: 8,
      borderRadius: 6,
      background: active ? '#fff' : hovered ? 'rgba(15,16,18,0.045)' : undefined,
      boxShadow: active ? '0 0 0 1px rgba(15,16,18,0.07), 0 1px 2px rgba(15,16,18,0.06)' : undefined,
      color: active ? ink : body,
      fontSize: 13,
      fontWeight: 500,
      letterSpacing: '-0.005em',
    });
    const glyph = (icon: string, active: boolean) => {
      if (icon.startsWith('team:')) {
        const [, c, e] = icon.split(':');
        return (
          <span className="flex items-center justify-center" style={{ width: 18, height: 18, borderRadius: 5, background: alpha(c, 0.16), fontSize: 10.5, lineHeight: 1 }}>
            <span style={{ lineHeight: 1 }}>{e}</span>
          </span>
        );
      }
      if (icon.startsWith('ring:')) {
        const [, pct, c] = icon.split(':');
        const r = 5.5;
        const len = 2 * Math.PI * r;
        return (
          <svg width={16} height={16} viewBox="0 0 16 16" fill="none">
            <circle cx={8} cy={8} r={r} stroke={alpha(c, 0.25)} strokeWidth={2} />
            <circle cx={8} cy={8} r={r} stroke={c} strokeWidth={2} strokeLinecap="round" strokeDasharray={`${(len * +pct) / 100} ${len}`} transform="rotate(-90 8 8)" />
          </svg>
        );
      }
      return <NavGlyph icon={icon} size={15} color={active ? ink : mute} />;
    };
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, height: h, padding: 8, gap: 1, background: str(spec, 'bg', '#fbfbfa'), borderRadius: 12, boxShadow: '0 0 0 1px rgba(15,16,18,0.07), 0 1px 3px rgba(15,16,18,0.05)', fontFamily: font }}>
        <div data-m="switcher" className="flex items-center" style={{ height: 36, padding: '0 4px 0 6px', gap: 8 }}>
          <span className="flex items-center justify-center" style={{ width: 22, height: 22, borderRadius: 6, background: `linear-gradient(140deg, ${alpha(accent, 0.75)}, ${accent})`, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35), 0 1px 2px rgba(15,16,18,0.2)', color: '#fff', fontSize: 11, fontWeight: 700 }}>
            <span>{ws.slice(0, 1)}</span>
          </span>
          <span style={{ fontSize: 13.5, fontWeight: 600, color: ink, letterSpacing: '-0.01em', whiteSpace: 'nowrap' }}>{ws}</span>
          <Icon name="ChevronDown" size={12} color={mute} />
          <span className="flex-1" />
          <span className="flex items-center justify-center" style={{ width: 28, height: 28, borderRadius: 7, color: mute }}><Icon name="Search" size={15} /></span>
          <span className="flex items-center justify-center" style={{ width: 28, height: 28, borderRadius: 7, background: '#fff', boxShadow: '0 0 0 1px rgba(15,16,18,0.08), 0 1px 2px rgba(15,16,18,0.08)', color: body }}><Icon name="SquarePen" size={14} /></span>
        </div>
        <div style={{ height: 6 }} />
        {nav.map((n) => {
          if (n.header)
            return (
              <div key={n.i} className="flex items-center" style={{ height: 26, padding: '0 8px', gap: 4, marginTop: 10, fontSize: 11.5, fontWeight: 500, color: mute }}>
                <span style={{ whiteSpace: 'nowrap' }}>{n.label}</span>
                <Icon name="ChevronDown" size={10} />
              </div>
            );
          const active = n.i === sel;
          const open = n.i === expanded;
          return (
            <div key={n.i} className="flex flex-col" style={{ gap: 1 }}>
              <div data-m={active ? 'item' : undefined} className="flex items-center" style={row(n.i, active, n.i === hover)}>
                <span className="flex items-center justify-center" style={{ width: 18, height: 18 }}>{glyph(n.icon, active)}</span>
                <span className="flex-1 truncate" style={{ whiteSpace: 'nowrap' }}>{n.label}</span>
                {n.i === hover && str(spec, 'shortcut') && (
                  <span style={{ fontSize: 10.5, fontWeight: 500, color: mute, letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>{str(spec, 'shortcut')}</span>
                )}
                {n.count && (
                  <span className="flex items-center" style={{ height: 18, padding: '0 6px', borderRadius: 9, background: active ? 'rgba(15,16,18,0.06)' : 'rgba(15,16,18,0.045)', fontSize: 11, fontWeight: 500, color: active ? body : mute, fontVariantNumeric: 'tabular-nums' }}>
                    <span>{n.count}</span>
                  </span>
                )}
                {open && <Icon name="ChevronDown" size={12} color={mute} />}
              </div>
              {open && sub.length > 0 && (
                <div className="flex" style={{ paddingLeft: 16 }}>
                  <div className="flex flex-1 flex-col" style={{ gap: 1, paddingLeft: 9, borderLeft: '1px solid rgba(15,16,18,0.09)' }}>
                    {sub.map((sRaw) => {
                      const [label, icon, chip] = sRaw.split('::');
                      return (
                        <div key={label} className="flex items-center" style={{ ...row(label, false, false, 26), fontSize: 12.5 }}>
                          <span className="flex items-center justify-center" style={{ width: 18, height: 18 }}><Icon name={icon || 'Circle'} size={14} color={mute} /></span>
                          <span className="flex-1 truncate" style={{ whiteSpace: 'nowrap' }}>{label}</span>
                          {chip && (
                            <span className="flex items-center" style={{ height: 18, padding: '0 6px', borderRadius: 5, background: alpha(accent, 0.1), color: accent, fontSize: 10.5, fontWeight: 600 }}>
                              <span style={{ whiteSpace: 'nowrap' }}>{chip}</span>
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
        <div style={{ height: 12 }} />
        <div data-m="footer" className="flex items-center" style={{ height: 40, padding: '0 6px', gap: 8, borderTop: '1px solid rgba(15,16,18,0.07)' }}>
          <span className="relative flex">
            <Avatar name={str(spec, 'user', 'Maya Chen')} size={22} />
            <span style={{ position: 'absolute', right: -1, bottom: -1, width: 8, height: 8, borderRadius: 4, background: '#12b76a', boxShadow: '0 0 0 2px #fbfbfa' }} />
          </span>
          <span className="flex-1 truncate" style={{ fontSize: 13, fontWeight: 500, color: body, whiteSpace: 'nowrap' }}>{str(spec, 'user', 'Maya Chen')}</span>
          <span className="flex items-center" style={{ height: 24, padding: '0 8px', gap: 5, borderRadius: 6, boxShadow: '0 0 0 1px rgba(15,16,18,0.08)', background: '#fff', fontSize: 12, fontWeight: 500, color: body }}>
            <Icon name="UserPlus" size={12} />
            <span>Invite</span>
          </span>
          <span className="flex items-center justify-center" style={{ width: 24, height: 24, borderRadius: 6, color: mute }}><Icon name="CircleHelp" size={15} /></span>
        </div>
      </div>
    );
  }

  if (style === 'stripe') {
    // Stripe-style dashboard: account card with mode badge, framed search, nested sub-pages, test-mode switch
    const w = num(spec, 'width', 280);
    const sub = pipes(spec, 'sub');
    const subSel = num(spec, 'subSelected', 0);
    const body = '#414552';
    const mute = '#687385';
    const mode = str(spec, 'mode', 'Test mode');
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, height: h, padding: '10px 10px 8px', gap: 1, background: '#fff', borderRadius: 12, boxShadow: '0 0 0 1px rgba(16,24,40,0.07), 0 2px 6px rgba(16,24,40,0.05)', fontFamily: font }}>
        <div data-m="account" className="flex items-center" style={{ gap: 10, padding: 6, borderRadius: 8 }}>
          <span className="flex items-center justify-center" style={{ width: 30, height: 30, borderRadius: 8, background: `linear-gradient(145deg, ${alpha(accent, 0.7)}, ${accent})`, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.3), 0 1px 2px rgba(16,24,40,0.2)', color: '#fff' }}>
            <Icon name={str(spec, 'brandIcon', 'Store')} size={15} />
          </span>
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
            <span style={{ fontSize: 13.5, fontWeight: 600, color: INK, letterSpacing: '-0.01em', whiteSpace: 'nowrap' }}>{str(spec, 'workspace', 'Northwind')}</span>
            {mode && (
              <span className="flex items-center" style={{ alignSelf: 'flex-start', height: 16, padding: '0 5px', gap: 4, borderRadius: 4, background: '#fff4e5', color: '#b54708', fontSize: 10.5, fontWeight: 600 }}>
                <span style={{ width: 5, height: 5, borderRadius: 3, background: '#f79009' }} />
                <span style={{ whiteSpace: 'nowrap' }}>{mode}</span>
              </span>
            )}
          </div>
          <Icon name="ChevronsUpDown" size={14} color={mute} />
        </div>
        <div className="flex items-center" style={{ height: 32, gap: 8, padding: '0 8px 0 10px', margin: '8px 0 10px', borderRadius: 8, background: '#fff', boxShadow: 'inset 0 0 0 1px #e3e8ee, 0 1px 1px rgba(16,24,40,0.03)', color: '#8792a2', fontSize: 13 }}>
          <Icon name="Search" size={14} />
          <span className="flex-1" style={{ whiteSpace: 'nowrap' }}>Search</span>
          <span className="flex items-center justify-center" style={{ minWidth: 18, height: 18, borderRadius: 4, background: '#f6f8fa', boxShadow: 'inset 0 0 0 1px #e3e8ee', fontSize: 10.5, fontWeight: 600, color: mute }}>
            <span>/</span>
          </span>
        </div>
        {nav.map((n) => {
          if (n.header)
            return (
              <span key={n.i} style={{ fontSize: 11.5, fontWeight: 600, color: '#8792a2', padding: '14px 10px 6px', whiteSpace: 'nowrap' }}>
                {n.label}
              </span>
            );
          const active = n.i === sel;
          return (
            <div key={n.i} className="flex flex-col" style={{ gap: 1 }}>
              <div data-m={active ? 'item' : undefined} className="flex items-center" style={{ height: 30, padding: '0 10px', gap: 10, borderRadius: 6, color: active ? accent : body, fontSize: 13.5, fontWeight: active ? 600 : 500, letterSpacing: '-0.005em' }}>
                <NavGlyph icon={n.icon} size={16} color={active ? accent : mute} />
                <span className="flex-1" style={{ whiteSpace: 'nowrap' }}>{n.label}</span>
                {n.count && (
                  <span className="flex items-center" style={{ height: 18, padding: '0 6px', borderRadius: 4, background: alpha(accent, 0.1), color: accent, fontSize: 10.5, fontWeight: 600 }}>
                    <span>{n.count}</span>
                  </span>
                )}
                {active && sub.length > 0 && <Icon name="ChevronDown" size={13} color={accent} />}
              </div>
              {active && sub.length > 0 && (
                <div className="flex flex-col" style={{ gap: 1, padding: '2px 0 6px 36px' }}>
                  {sub.map((sRaw, k) => {
                    const [label, count] = sRaw.split('::');
                    const on = k === subSel;
                    return (
                      <div key={label} className="flex items-center" style={{ height: 28, padding: '0 10px', gap: 8, borderRadius: 6, background: on ? alpha(accent, 0.07) : undefined, color: on ? accent : body, fontSize: 13, fontWeight: on ? 600 : 500 }}>
                        <span className="flex-1" style={{ whiteSpace: 'nowrap' }}>{label}</span>
                        {count && (
                          <span className="flex items-center justify-center" style={{ minWidth: 18, height: 18, padding: '0 5px', borderRadius: 9, background: '#fef3f2', color: '#d92d20', fontSize: 10.5, fontWeight: 600 }}>
                            <span>{count}</span>
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
        <div style={{ height: 10 }} />
        <div data-m="footer" className="flex flex-col" style={{ gap: 1, paddingTop: 8, borderTop: '1px solid #ebeef1' }}>
          <div className="flex items-center" style={{ height: 30, padding: '0 10px', gap: 10, borderRadius: 6, color: body, fontSize: 13.5, fontWeight: 500 }}>
            <Icon name="SquareTerminal" size={16} color={mute} />
            <span className="flex-1" style={{ whiteSpace: 'nowrap' }}>Developers</span>
            <span style={{ fontSize: 12, fontWeight: 500, color: mute, whiteSpace: 'nowrap' }}>{mode ? 'Test' : 'Live'}</span>
            <span className="flex items-center" style={{ width: 26, height: 16, padding: 2, borderRadius: 8, background: mode ? '#f79009' : '#d0d5dd', justifyContent: mode ? 'flex-end' : 'flex-start' }}>
              <span style={{ width: 12, height: 12, borderRadius: 6, background: '#fff', boxShadow: '0 1px 2px rgba(16,24,40,0.25)' }} />
            </span>
          </div>
          <div className="flex items-center" style={{ height: 30, padding: '0 10px', gap: 10, borderRadius: 6, color: body, fontSize: 13.5, fontWeight: 500 }}>
            <Icon name="Settings" size={16} color={mute} />
            <span className="flex-1" style={{ whiteSpace: 'nowrap' }}>Settings</span>
          </div>
        </div>
      </div>
    );
  }

  if (style === 'rail') {
    const w = num(spec, 'width', 300);
    const items = nav.filter((n) => !n.header);
    const tip = items.find((n) => n.i === num(spec, 'tooltip', -1));
    return (
      <div data-m-root className="relative flex" style={{ width: w, height: h ?? 360, fontFamily: font }}>
        <div className="flex flex-col items-center" style={{ width: 60, padding: '12px 0', gap: 4, background: str(spec, 'bg', '#101828'), borderRadius: 14 }}>
          <span className="grid place-items-center" style={{ width: 34, height: 34, borderRadius: 9, background: accent, color: '#fff', marginBottom: 10 }}><Icon name={str(spec, 'brandIcon', 'Layers')} size={18} /></span>
          {items.map((n) => (
            <span key={n.i} data-m={n.i === sel ? 'item' : undefined} className="relative grid place-items-center" style={{ width: 40, height: 40, borderRadius: 10, background: n.i === sel ? 'rgba(255,255,255,0.12)' : undefined, color: n.i === sel ? '#fff' : '#98a2b3' }}>
              <NavGlyph icon={n.icon} size={19} />
              {n.count && <span style={{ position: 'absolute', top: 7, right: 7, width: 7, height: 7, borderRadius: 4, background: '#f04438', boxShadow: '0 0 0 2px #101828' }} />}
            </span>
          ))}
          <span style={{ flex: 1 }} />
          <Avatar name={str(spec, 'user', 'Kapil Singh')} size={32} />
        </div>
        {tip && (
          <span data-m="tooltip" className="absolute flex items-center" style={{ left: 66, top: 12 + 44 + items.indexOf(tip) * 44 + 4, height: 32, padding: '0 10px', gap: 8, borderRadius: 8, background: INK, color: '#fff', fontSize: 13, fontWeight: 500, boxShadow: '0 8px 16px -4px rgba(16,24,40,0.3)', whiteSpace: 'nowrap' }}>
            <span style={{ position: 'absolute', left: -4, top: 12, width: 8, height: 8, background: INK, transform: 'rotate(45deg)' }} />
            {tip.label}
            {str(spec, 'shortcut') && <span style={{ fontSize: 11, padding: '1px 5px', borderRadius: 4, background: 'rgba(255,255,255,0.15)', color: '#d0d5dd' }}>{str(spec, 'shortcut')}</span>}
          </span>
        )}
        <div className="flex flex-1 flex-col" style={{ marginLeft: 12, padding: 16, gap: 10, background: '#fff', borderRadius: 14, border: `1px solid ${LINE}` }}>
          <span style={{ fontSize: 16, fontWeight: 600, color: INK, marginTop: tip ? 40 : 0 }}>{items.find((n) => n.i === sel)?.label}</span>
          {pipes(spec, 'rows').map((r) => (
            <div key={r} className="flex items-center" style={{ gap: 10, padding: '8px 0', borderTop: `1px solid ${LINE}` }}>
              <Avatar name={r.split('·')[0]} size={28} />
              <div className="flex min-w-0 flex-col">
                <span className="truncate" style={{ fontSize: 13, fontWeight: 500, color: INK }}>{r.split('·')[0]}</span>
                <span className="truncate" style={{ fontSize: 12, color: SUB }}>{r.split('·')[1]}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (style === 'iosSidebar') {
    const w = num(spec, 'width', 320);
    const filled = str(spec, 'selStyle', 'filled') === 'filled';
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, height: h, padding: '12px 12px 16px', background: str(spec, 'bg', IOS_BG), borderRadius: 20, fontFamily: font }}>
        <div className="flex items-center justify-between" style={{ padding: '2px 8px 6px', color: accent }}>
          <Icon name="PanelLeft" size={22} />
          <span style={{ fontSize: 17 }}>{str(spec, 'action', 'Edit')}</span>
        </div>
        <span style={{ fontSize: 34, fontWeight: 700, color: '#000', padding: '0 8px 8px' }}>{str(spec, 'title', 'Mailboxes')}</span>
        {nav.map((n) =>
          n.header ? (
            <span key={n.i} className="flex items-center justify-between" style={{ fontSize: 20, fontWeight: 700, color: '#000', padding: '16px 8px 6px' }}>
              {n.label} <Icon name="ChevronDown" size={18} color={accent} strokeWidth={2.6} />
            </span>
          ) : (
            <div key={n.i} data-m={n.i === sel ? 'item' : undefined} className="flex items-center" style={{ height: 44, padding: '0 12px', gap: 12, borderRadius: 10, background: n.i === sel ? (filled ? accent : alpha(accent, 0.15)) : undefined, color: n.i === sel && filled ? '#fff' : '#000', fontSize: 17 }}>
              <NavGlyph icon={n.icon} size={22} color={n.i === sel && filled ? '#fff' : accent} />
              <span className="flex-1">{n.label}</span>
              {n.count && <span style={{ fontSize: 17, color: n.i === sel && filled ? 'rgba(255,255,255,0.85)' : IOS_SUB }}>{n.count}</span>}
            </div>
          ),
        )}
      </div>
    );
  }

  if (style === 'm3rail') {
    const w = num(spec, 'width', 340);
    const rw = num(spec, 'railWidth', 80);
    const items = nav.filter((n) => !n.header);
    return (
      <div data-m-root className="flex overflow-hidden" style={{ width: w, height: h ?? 440, background: M3_SURF, borderRadius: 24, fontFamily: font }}>
        <div data-m="rail" className="flex flex-col items-center" style={{ width: rw, padding: '20px 0', gap: 12, background: M3_SURF, borderRight: `1px solid ${M3_CONT}` }}>
          <Icon name="Menu" size={24} color={M3_VAR} />
          <span data-m="fab" className="grid place-items-center" style={{ width: 56, height: 56, borderRadius: 16, background: '#eaddff', color: '#21005d', margin: '4px 0 16px', boxShadow: '0 1px 3px rgba(0,0,0,0.15)' }}>
            <Icon name={str(spec, 'fabIcon', 'Pencil')} size={24} />
          </span>
          {items.map((n) => (
            <div key={n.i} data-m={n.i === sel ? 'item' : undefined} className="flex flex-col items-center" style={{ gap: 4, marginBottom: 4 }}>
              <span className="relative grid place-items-center" style={{ width: 56, height: 32, borderRadius: 16, background: n.i === sel ? M3_SEC : undefined, color: n.i === sel ? '#1d192b' : M3_VAR }}>
                <NavGlyph icon={n.icon} size={24} />
                {n.count && <span style={{ position: 'absolute', top: 1, left: 30, minWidth: 16, height: 16, padding: '0 4px', borderRadius: 8, background: M3_ERR, color: '#fff', fontSize: 11, fontWeight: 500, display: 'grid', placeItems: 'center' }}>{n.count}</span>}
              </span>
              <span style={{ fontSize: 12, fontWeight: n.i === sel ? 700 : 500, color: n.i === sel ? M3_ON : M3_VAR }}>{n.label}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-1 flex-col" style={{ padding: '20px 16px', gap: 10 }}>
          <span style={{ fontSize: 22, color: M3_ON }}>{items.find((n) => n.i === sel)?.label}</span>
          {pipes(spec, 'rows').map((r) => (
            <div key={r} className="flex flex-col" style={{ padding: 14, gap: 2, borderRadius: 16, background: M3_CONT }}>
              <span style={{ fontSize: 15, fontWeight: 500, color: M3_ON }}>{r.split('·')[0]}</span>
              <span style={{ fontSize: 14, color: M3_VAR }}>{r.split('·')[1]}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // m3drawer: modal navigation drawer over a scrim
  const w = num(spec, 'width', 360);
  const dw = num(spec, 'drawerWidth', 300);
  return (
    <div data-m-root className="relative flex overflow-hidden" style={{ width: w, height: h ?? 520, background: 'rgba(29,27,32,0.32)', borderRadius: 24, fontFamily: font }}>
      <div data-m="drawer" className="flex flex-col" style={{ width: dw, padding: '12px 12px', background: str(spec, 'bg', '#f7f2fa'), borderRadius: '0 16px 16px 0' }}>
        <span style={{ fontSize: 14, fontWeight: 500, color: M3_VAR, padding: '18px 16px 18px' }}>{str(spec, 'title', 'Mail')}</span>
        {nav.map((n) =>
          n.header ? (
            <div key={n.i}>
              <div style={{ height: 1, background: M3_OUTV, margin: '8px 16px' }} />
              <span style={{ display: 'block', fontSize: 14, fontWeight: 500, color: M3_VAR, padding: '14px 16px' }}>{n.label}</span>
            </div>
          ) : (
            <div key={n.i} data-m={n.i === sel ? 'item' : undefined} className="flex items-center" style={{ height: 56, padding: '0 24px 0 16px', gap: 12, borderRadius: 28, background: n.i === sel ? M3_SEC : undefined, color: n.i === sel ? '#1d192b' : M3_VAR, fontSize: 14, fontWeight: 500 }}>
              <NavGlyph icon={n.icon} size={24} />
              <span className="flex-1" style={{ color: n.i === sel ? '#1d192b' : M3_VAR }}>{n.label}</span>
              {n.count && <span style={{ fontSize: 14 }}>{n.count}</span>}
            </div>
          ),
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Skeleton                                                            */
/* ------------------------------------------------------------------ */

/**
 * style: cards (web list) · table (web) · dashboard (web stats + chart) · iosFeed · iosList ·
 * iosProfile · m3list · m3grid · m3detail. Real chrome (titles, headers, tabs) stays visible;
 * only the content is replaced by bones. `shimmer` overlays a static highlight band.
 */
export function SkeletonR({ spec, platform }: RenderProps) {
  const style = str(spec, 'style', 'cards');
  const font = PLATFORM_FONT[platform];
  const w = num(spec, 'width', platform === 'web' ? 400 : 340);
  const base = str(spec, 'base', platform === 'android' ? '#e6e0e9' : platform === 'ios' ? '#e5e5ea' : '#eaecf0');
  const r = num(spec, 'radius', platform === 'android' ? 8 : 6);
  const rows = num(spec, 'rows', 3);
  const shimmer = bool(spec, 'shimmer', true);
  const title = str(spec, 'title');
  const B = ({ w: bw, h: bh, rad = r, m, style: st }: { w: number | string; h: number; rad?: number; m?: string; style?: CSSProperties }) => <span data-m={m} style={{ display: 'block', width: bw, height: bh, borderRadius: rad, background: base, flexShrink: 0, ...st }} />;
  const band = shimmer && <span className="pointer-events-none absolute" style={{ inset: 0, background: `linear-gradient(105deg, transparent 30%, ${str(spec, 'highlight', 'rgba(255,255,255,0.75)')} 46%, transparent 62%)` }} />;
  const n = Array.from({ length: rows }, (_, i) => i);
  const lw = [0.62, 0.48, 0.7, 0.55, 0.66];

  const shell = (bg: string, radius: number, children: ReactNode, extra: CSSProperties = {}) => (
    <div data-m-root className="relative flex flex-col overflow-hidden" style={{ width: w, background: bg, borderRadius: radius, fontFamily: font, ...extra }}>
      {children}
      {band}
    </div>
  );

  if (style === 'cards')
    return shell('#fff', 12, (
      <>
        <div className="flex items-center justify-between" style={{ padding: '14px 16px', borderBottom: `1px solid ${LINE}` }}>
          <span style={{ fontSize: 15, fontWeight: 600, color: INK }}>{title || 'Activity'}</span>
          <span style={{ fontSize: 13, color: SUB }}>{str(spec, 'meta', 'Updating…')}</span>
        </div>
        {n.map((i) => (
          <div key={i} className="flex items-center" style={{ gap: 12, padding: '14px 16px', borderBottom: i < rows - 1 ? `1px solid ${LINE}` : undefined }}>
            <B m={i === 0 ? 'avatar' : undefined} w={40} h={40} rad={20} />
            <div className="flex flex-1 flex-col" style={{ gap: 8 }}>
              <B m={i === 0 ? 'line' : undefined} w={`${lw[i % 5] * 100}%`} h={12} />
              <B w={`${(lw[(i + 2) % 5] - 0.15) * 100}%`} h={10} />
            </div>
            <B m={i === 0 ? 'thumb' : undefined} w={56} h={56} rad={8} />
          </div>
        ))}
      </>
    ), { border: `1px solid ${LINE}` });

  if (style === 'table') {
    const cols = pipes(spec, 'columns');
    return shell('#fff', 12, (
      <>
        <div className="grid" style={{ gridTemplateColumns: '1.6fr 1fr 1fr', padding: '0 16px', height: 40, alignItems: 'center', background: '#f9fafb', borderBottom: `1px solid ${LINE}`, fontSize: 12, fontWeight: 500, color: '#475467' }}>
          {cols.slice(0, 3).map((c, i) => <span key={c} style={{ textAlign: i === 2 ? 'right' : 'left' }}>{c}</span>)}
        </div>
        {n.map((i) => (
          <div key={i} className="grid" style={{ gridTemplateColumns: '1.6fr 1fr 1fr', padding: '0 16px', height: 52, alignItems: 'center', borderBottom: i < rows - 1 ? `1px solid ${LINE}` : undefined }}>
            <span className="flex items-center" style={{ gap: 10 }}>
              <B w={28} h={28} rad={14} />
              <B m={i === 0 ? 'cell' : undefined} w={`${50 + (i % 3) * 12}%`} h={11} />
            </span>
            <B w={64} h={20} rad={10} />
            <B w={`${40 + (i % 2) * 15}%`} h={11} style={{ marginLeft: 'auto' }} />
          </div>
        ))}
      </>
    ), { border: `1px solid ${LINE}` });
  }

  if (style === 'dashboard') {
    const labels = pipes(spec, 'labels');
    return shell('#fff', 14, (
      <div className="flex flex-col" style={{ padding: 16, gap: 14 }}>
        <span style={{ fontSize: 17, fontWeight: 600, color: INK }}>{title || 'Overview'}</span>
        <div className="grid" style={{ gridTemplateColumns: `repeat(${labels.length || 3}, 1fr)`, gap: 10 }}>
          {labels.map((l, i) => (
            <div key={l} className="flex flex-col" style={{ gap: 10, padding: 12, borderRadius: 10, border: `1px solid ${LINE}` }}>
              <span style={{ fontSize: 12.5, color: SUB }}>{l}</span>
              <B m={i === 0 ? 'value' : undefined} w="70%" h={20} />
              <B w="45%" h={9} />
            </div>
          ))}
        </div>
        <div className="flex flex-col" style={{ gap: 12, padding: 14, borderRadius: 10, border: `1px solid ${LINE}` }}>
          <span style={{ fontSize: 13.5, fontWeight: 600, color: INK }}>{str(spec, 'chartTitle', 'Revenue')}</span>
          <div data-m="chart" className="flex items-end" style={{ height: 110, gap: 8 }}>
            {[0.45, 0.62, 0.38, 0.8, 0.55, 0.7, 0.9, 0.5, 0.66, 0.75].map((v, i) => <B key={i} w="100%" h={110 * v} rad={4} />)}
          </div>
        </div>
      </div>
    ), { border: `1px solid ${LINE}` });
  }

  if (style === 'iosFeed')
    return shell('#fff', 20, (
      <>
        <div className="flex items-center justify-between" style={{ padding: '14px 16px 10px' }}>
          <span style={{ fontSize: 28, fontWeight: 700, color: '#000' }}>{title || 'Following'}</span>
          <Icon name="Bell" size={22} color={IOS_BLUE} />
        </div>
        {n.slice(0, 2).map((i) => (
          <div key={i} className="flex flex-col" style={{ gap: 10, padding: '6px 16px 14px' }}>
            <div className="flex items-center" style={{ gap: 10 }}>
              <B m={i === 0 ? 'avatar' : undefined} w={36} h={36} rad={18} />
              <div className="flex flex-1 flex-col" style={{ gap: 6 }}>
                <B w="42%" h={12} />
                <B w="26%" h={10} />
              </div>
            </div>
            <B m={i === 0 ? 'media' : undefined} w="100%" h={i === 0 ? 170 : 90} rad={14} />
            <div className="flex" style={{ gap: 14 }}>
              <B w={60} h={12} />
              <B w={60} h={12} />
            </div>
          </div>
        ))}
      </>
    ));

  if (style === 'iosList')
    return shell('#fff', 20, (
      <>
        <div className="flex items-center justify-between" style={{ padding: '14px 16px 4px', color: IOS_BLUE, fontSize: 17 }}>
          <span>Edit</span>
          <Icon name="SquarePen" size={21} />
        </div>
        <span style={{ fontSize: 34, fontWeight: 700, color: '#000', padding: '0 16px 6px' }}>{title || 'Messages'}</span>
        <div style={{ margin: '0 16px 6px', height: 36, borderRadius: 10, background: 'rgba(118,118,128,0.12)', display: 'flex', alignItems: 'center', gap: 6, padding: '0 8px', color: '#8e8e93', fontSize: 17 }}>
          <Icon name="Search" size={17} /> Search
        </div>
        {n.map((i) => (
          <div key={i} className="flex items-center" style={{ gap: 12, padding: '10px 0 10px 16px' }}>
            <B m={i === 0 ? 'avatar' : undefined} w={50} h={50} rad={25} />
            <div className="flex flex-1 flex-col" style={{ gap: 8, paddingRight: 16, paddingBottom: 10, borderBottom: i < rows - 1 ? `0.5px solid ${IOS_SEP}` : undefined }}>
              <div className="flex justify-between">
                <B w={`${30 + (i % 3) * 10}%`} h={13} />
                <B w={36} h={10} />
              </div>
              <B w="85%" h={11} />
            </div>
          </div>
        ))}
      </>
    ));

  if (style === 'iosProfile')
    return shell(IOS_BG, 20, (
      <div className="flex flex-col items-center" style={{ padding: '24px 16px 20px', gap: 10 }}>
        <B m="avatar" w={88} h={88} rad={44} />
        <B w={140} h={18} />
        <B w={96} h={12} />
        <div className="flex w-full" style={{ marginTop: 12, gap: 8 }}>
          {pipes(spec, 'labels').map((l) => (
            <div key={l} className="flex flex-1 flex-col items-center" style={{ gap: 6, padding: '12px 0', borderRadius: 12, background: '#fff' }}>
              <B w={36} h={16} />
              <span style={{ fontSize: 13, color: IOS_SUB }}>{l}</span>
            </div>
          ))}
        </div>
        <div className="flex w-full flex-col" style={{ marginTop: 6, borderRadius: 10, background: '#fff' }}>
          {n.map((i) => (
            <div key={i} className="flex items-center" style={{ height: 44, marginLeft: 16, paddingRight: 16, gap: 12, borderBottom: i < rows - 1 ? `0.5px solid ${IOS_SEP}` : undefined }}>
              <B w={`${40 + (i % 3) * 12}%`} h={12} />
            </div>
          ))}
        </div>
      </div>
    ));

  if (style === 'm3grid')
    return shell(M3_SURF, 24, (
      <>
        <DroidStatus />
        <div className="flex items-center" style={{ height: 56, padding: '0 16px', gap: 16, color: M3_VAR }}>
          <span className="flex-1" style={{ fontSize: 22, color: M3_ON }}>{title || 'Recipes'}</span>
          <Icon name="Search" size={24} />
        </div>
        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 12, padding: '4px 16px 20px' }}>
          {Array.from({ length: rows * 2 }, (_, i) => (
            <div key={i} className="flex flex-col" style={{ gap: 8, padding: 8, borderRadius: 16, background: M3_CONT }}>
              <B m={i === 0 ? 'media' : undefined} w="100%" h={96} rad={12} />
              <B w="80%" h={12} />
              <B w="50%" h={10} />
            </div>
          ))}
        </div>
      </>
    ));

  if (style === 'm3detail')
    return shell(M3_SURF, 24, (
      <>
        <DroidStatus />
        <div className="flex items-center" style={{ height: 64, padding: '0 16px', gap: 16, color: M3_VAR }}>
          <Icon name="ArrowLeft" size={24} />
          <span className="flex-1" style={{ fontSize: 22, color: M3_ON }}>{title || 'Order details'}</span>
          <Icon name="EllipsisVertical" size={22} />
        </div>
        <div className="flex flex-col" style={{ padding: '4px 16px 20px', gap: 12 }}>
          <B m="media" w="100%" h={150} rad={16} />
          <B w="70%" h={20} />
          <B w="40%" h={14} />
          <div className="flex" style={{ gap: 8, marginTop: 4 }}>
            {[88, 72, 96].map((cw, i) => <B key={i} w={cw} h={32} rad={8} />)}
          </div>
          {n.map((i) => <B key={i} w={`${92 - (i % 3) * 14}%`} h={12} />)}
        </div>
      </>
    ));

  // m3list
  return shell(M3_SURF, 24, (
    <>
      <DroidStatus />
      <div className="flex items-center" style={{ height: 56, margin: '4px 16px 8px', padding: '0 16px', gap: 14, borderRadius: 28, background: '#ece6f0', color: M3_VAR, fontSize: 16 }}>
        <Icon name="Menu" size={22} /> <span className="flex-1">{title || 'Search in mail'}</span> <Avatar name="Kapil Singh" size={30} />
      </div>
      {n.map((i) => (
        <div key={i} className="flex items-center" style={{ gap: 16, minHeight: 72, padding: '8px 24px 8px 16px' }}>
          <B m={i === 0 ? 'avatar' : undefined} w={40} h={40} rad={20} />
          <div className="flex flex-1 flex-col" style={{ gap: 8 }}>
            <B m={i === 0 ? 'line' : undefined} w={`${lw[i % 5] * 100}%`} h={14} rad={7} />
            <B w={`${(lw[(i + 1) % 5] + 0.15) * 100}%`} h={12} rad={6} />
          </div>
        </div>
      ))}
    </>
  ));
}

/* ------------------------------------------------------------------ */
/* Status dot                                                          */
/* ------------------------------------------------------------------ */

const DOT_STATE: Record<string, { c: string; label: string; hollow?: boolean }> = {
  online: { c: '#2bac76', label: 'Active' },
  away: { c: '#2bac76', label: 'Away', hollow: true },
  busy: { c: '#e01e5a', label: 'Do not disturb' },
  offline: { c: '#98a2b3', label: 'Offline', hollow: true },
  operational: { c: '#17b26a', label: 'Operational' },
  degraded: { c: '#f79009', label: 'Degraded performance' },
  partial: { c: '#ef6820', label: 'Partial outage' },
  outage: { c: '#f04438', label: 'Major outage' },
  maintenance: { c: '#2e90fa', label: 'Under maintenance' },
  ready: { c: '#17b26a', label: 'Ready' },
  building: { c: '#f79009', label: 'Building' },
  error: { c: '#f04438', label: 'Error' },
  queued: { c: '#98a2b3', label: 'Queued' },
  connected: { c: IOS_GREEN, label: 'Connected' },
  idle: { c: '#c7c7cc', label: 'Not Connected' },
};

function PresenceDot({ state, size, ring, m }: { state: string; size: number; ring: string; m?: string }) {
  const s = DOT_STATE[state] ?? DOT_STATE.offline;
  return (
    <span data-m={m} className="grid place-items-center" style={{ position: 'absolute', right: -2, bottom: -2, width: size, height: size, borderRadius: size / 2, background: s.hollow ? ring : s.c, boxShadow: `0 0 0 2px ${ring}${s.hollow ? `, inset 0 0 0 ${Math.max(1.5, size * 0.18)}px ${s.c}` : ''}` }}>
      {state === 'busy' && <span style={{ width: size * 0.5, height: Math.max(1.5, size * 0.16), borderRadius: 1, background: '#fff' }} />}
    </span>
  );
}

/**
 * style: presence (web, Slack) · service (web Statuspage) · deploys (web) · iosActive ·
 * iosRecording · iosDevices · m3list · m3chat · m3devices
 */
export function StatusDotR({ spec, platform }: RenderProps) {
  const style = str(spec, 'style', 'presence');
  const font = PLATFORM_FONT[platform];
  const w = num(spec, 'width', platform === 'web' ? 400 : 340);
  const rows = pipes(spec, 'rows');
  const states = list(spec, 'states');
  const dot = num(spec, 'dotSize', 10);
  const title = str(spec, 'title');
  const sOf = (i: number) => DOT_STATE[states[i]] ?? DOT_STATE.offline;

  if (style === 'presence')
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, padding: '8px 0', background: '#fff', borderRadius: 12, border: `1px solid ${LINE}`, boxShadow: shadow(spec), fontFamily: font }}>
        <span style={{ fontSize: 15, fontWeight: 700, color: '#1d1c1d', padding: '8px 16px 10px' }}>{title || '# design-system'} <span style={{ fontWeight: 400, color: SUB, fontSize: 13 }}>· {rows.length} members</span></span>
        {rows.map((r, i) => {
          const [name, note] = r.split('·');
          return (
            <div key={r} className="flex items-center" style={{ gap: 12, padding: '8px 16px' }}>
              <span className="relative">
                <Avatar name={name} size={36} style={{ borderRadius: 8, opacity: states[i] === 'offline' ? 0.7 : 1 }} />
                <PresenceDot m={i === 0 ? 'dot' : undefined} state={states[i]} size={dot} ring="#fff" />
              </span>
              <div className="flex flex-1 flex-col">
                <span style={{ fontSize: 14.5, fontWeight: 600, color: '#1d1c1d' }}>{name}</span>
                <span style={{ fontSize: 13, color: SUB }}>{note || sOf(i).label}</span>
              </div>
            </div>
          );
        })}
      </div>
    );

  if (style === 'service') {
    const worst = states.includes('outage') ? 'outage' : states.includes('partial') ? 'partial' : states.includes('degraded') ? 'degraded' : 'operational';
    const ws = DOT_STATE[worst];
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, gap: 12, fontFamily: font }}>
        <div className="flex items-center" style={{ gap: 10, padding: '14px 16px', borderRadius: 10, background: ws.c, color: '#fff', fontSize: 15, fontWeight: 600 }}>
          <Icon name={worst === 'operational' ? 'CircleCheck' : 'TriangleAlert'} size={18} />
          {worst === 'operational' ? 'All systems operational' : str(spec, 'incident', 'Some systems are experiencing issues')}
        </div>
        <div className="flex flex-col" style={{ background: '#fff', border: `1px solid ${LINE}`, borderRadius: 10 }}>
          {rows.map((r, i) => {
            const s = sOf(i);
            return (
              <div key={r} className="flex flex-col" style={{ gap: 8, padding: '12px 16px', borderBottom: i < rows.length - 1 ? `1px solid ${LINE}` : undefined }}>
                <div className="flex items-center" style={{ gap: 10 }}>
                  <span data-m={i === 0 ? 'dot' : undefined} style={{ width: dot, height: dot, borderRadius: dot / 2, background: s.c, boxShadow: states[i] !== 'operational' ? `0 0 0 3px ${alpha(s.c, 0.2)}` : undefined }} />
                  <span className="flex-1" style={{ fontSize: 14, fontWeight: 500, color: INK }}>{r}</span>
                  <span style={{ fontSize: 13, color: s.c, fontWeight: 500 }}>{s.label}</span>
                </div>
                {bool(spec, 'uptime', true) && (
                  <span className="flex" style={{ gap: 2, paddingLeft: dot + 10 }}>
                    {Array.from({ length: 30 }, (_, k) => (
                      <span key={k} style={{ flex: 1, height: 18, borderRadius: 2, background: k === 29 ? s.c : (k * 7 + i * 5) % 23 === 0 ? '#f79009' : '#17b26a', opacity: k === 29 ? 1 : 0.85 }} />
                    ))}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (style === 'deploys')
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, background: '#fff', border: `1px solid ${LINE}`, borderRadius: 12, boxShadow: shadow(spec), fontFamily: font }}>
        <div className="flex items-center justify-between" style={{ padding: '14px 16px', borderBottom: `1px solid ${LINE}` }}>
          <span style={{ fontSize: 15, fontWeight: 600, color: INK }}>{title || 'Deployments'}</span>
          <span style={{ fontSize: 13, color: SUB }}>{str(spec, 'meta', 'web-app · production')}</span>
        </div>
        {rows.map((r, i) => {
          const [commit, branch, time] = r.split('·');
          const s = sOf(i);
          return (
            <div key={r} className="flex items-center" style={{ gap: 12, padding: '12px 16px', borderBottom: i < rows.length - 1 ? `1px solid ${LINE}` : undefined }}>
              <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
                <span className="truncate" style={{ fontSize: 14, fontWeight: 500, color: INK }}>{commit}</span>
                <span className="flex items-center" style={{ gap: 5, fontSize: 12.5, color: SUB }}><Icon name="GitBranch" size={12} />{branch}</span>
              </div>
              <span className="flex items-center" style={{ gap: 7, width: 92, fontSize: 13, color: '#344054' }}>
                <span data-m={i === 0 ? 'dot' : undefined} style={{ width: dot, height: dot, borderRadius: dot / 2, background: s.c, boxShadow: states[i] === 'building' ? `0 0 0 3px ${alpha(s.c, 0.25)}` : undefined }} />
                {s.label}
              </span>
              <span style={{ width: 52, textAlign: 'right', fontSize: 12.5, color: SUB }}>{time}</span>
            </div>
          );
        })}
      </div>
    );

  if (style === 'iosActive') {
    const people = pipes(spec, 'people');
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, background: '#fff', borderRadius: 20, padding: '14px 0 8px', fontFamily: font }}>
        <span style={{ fontSize: 28, fontWeight: 700, color: '#000', padding: '0 16px 12px' }}>{title || 'Chats'}</span>
        <div className="flex" style={{ gap: 14, padding: '0 16px 14px' }}>
          {people.map((p, i) => (
            <div key={p} className="flex flex-col items-center" style={{ gap: 6, width: 58 }}>
              <span className="relative">
                <Avatar name={p} size={56} />
                {states[i] === 'online' && <span data-m={i === 0 ? 'dot' : undefined} style={{ position: 'absolute', right: 1, bottom: 1, width: dot, height: dot, borderRadius: dot / 2, background: IOS_GREEN, boxShadow: '0 0 0 3px #fff' }} />}
              </span>
              <span className="truncate" style={{ fontSize: 12, color: IOS_SUB, maxWidth: 58 }}>{p.split(' ')[0]}</span>
            </div>
          ))}
        </div>
        {rows.map((r, i) => {
          const [name, msg, time] = r.split('·');
          return (
            <div key={r} className="flex items-center" style={{ gap: 12, padding: '8px 16px', borderTop: `0.5px solid ${IOS_SEP}` }}>
              <span className="relative">
                <Avatar name={name} size={44} />
                {states[i] === 'online' && <span style={{ position: 'absolute', right: 0, bottom: 0, width: dot - 2, height: dot - 2, borderRadius: dot, background: IOS_GREEN, boxShadow: '0 0 0 2.5px #fff' }} />}
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span style={{ fontSize: 16, fontWeight: 600, color: '#000' }}>{name}</span>
                <span className="truncate" style={{ fontSize: 14, color: IOS_SUB }}>{msg}</span>
              </div>
              <span style={{ fontSize: 13, color: IOS_SUB }}>{time}</span>
            </div>
          );
        })}
      </div>
    );
  }

  if (style === 'iosRecording') {
    const rec = str(spec, 'color', IOS_RED);
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={{ width: w, background: '#1c1c1e', borderRadius: 24, color: '#fff', fontFamily: font }}>
        <div className="flex items-center justify-between" style={{ height: 44, padding: '0 22px 0 30px', fontSize: 15, fontWeight: 600 }}>
          <span>9:41</span>
          <span className="flex items-center" style={{ height: 30, padding: '0 10px', gap: 6, borderRadius: 15, background: '#000' }}>
            <span data-m="privacy-dot" style={{ width: 6, height: 6, borderRadius: 3, background: str(spec, 'privacyColor', '#ff9500') }} />
          </span>
          <span className="flex items-center" style={{ gap: 5 }}><Icon name="SignalHigh" size={15} /><Icon name="BatteryFull" size={20} /></span>
        </div>
        <div className="flex flex-col items-center" style={{ padding: '24px 20px 28px', gap: 14 }}>
          <span style={{ fontSize: 17, fontWeight: 600 }}>{title || 'Lisbon kickoff'}</span>
          <span className="flex items-center" style={{ gap: 8, fontSize: 15, color: rec, fontWeight: 600 }}>
            <span data-m="dot" style={{ width: dot, height: dot, borderRadius: dot / 2, background: rec, boxShadow: `0 0 0 4px ${alpha(rec, 0.25)}` }} />
            {str(spec, 'label', 'REC')}
          </span>
          <span style={{ fontSize: 44, fontWeight: 300, fontVariantNumeric: 'tabular-nums' }}>{str(spec, 'time', '00:42,18')}</span>
          <div className="flex items-center" style={{ gap: 3, height: 50 }}>
            {Array.from({ length: 40 }, (_, k) => <span key={k} style={{ width: 3, borderRadius: 2, height: 6 + Math.abs(Math.sin(k * 1.7) * 40) * (k > 30 ? 0.3 : 1), background: k > 30 ? '#636366' : rec }} />)}
          </div>
          <span className="grid place-items-center" style={{ width: 64, height: 64, borderRadius: 32, border: '4px solid #fff', marginTop: 6 }}>
            <span style={{ width: 26, height: 26, borderRadius: 6, background: rec }} />
          </span>
        </div>
      </div>
    );
  }

  if (style === 'iosDevices')
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, padding: '14px 16px 18px', background: IOS_BG, borderRadius: 20, fontFamily: font }}>
        <span style={{ fontSize: 34, fontWeight: 700, color: '#000', padding: '0 4px 12px' }}>{title || 'Bluetooth'}</span>
        <span style={{ fontSize: 13, color: IOS_SUB, padding: '0 16px 7px', textTransform: 'uppercase' }}>{str(spec, 'header', 'My Devices')}</span>
        <div style={{ background: '#fff', borderRadius: 10 }}>
          {rows.map((r, i) => {
            const s = sOf(i);
            return (
              <div key={r} className="flex items-center" style={{ minHeight: 44, marginLeft: 16, paddingRight: 14, gap: 10, borderBottom: i < rows.length - 1 ? `0.5px solid ${IOS_SEP}` : undefined }}>
                <Icon name={list(spec, 'icons')[i] ?? 'Headphones'} size={20} color="#3a3a3c" />
                <span className="flex-1" style={{ fontSize: 17, color: '#000' }}>{r}</span>
                <span className="flex items-center" style={{ gap: 6, fontSize: 15, color: IOS_SUB }}>
                  <span data-m={i === 0 ? 'dot' : undefined} style={{ width: dot, height: dot, borderRadius: dot / 2, background: s.c }} />
                  {s.label}
                </span>
                <Icon name="Info" size={21} color={IOS_BLUE} />
              </div>
            );
          })}
        </div>
      </div>
    );

  if (style === 'm3chat') {
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, background: M3_SURF, borderRadius: 24, paddingBottom: 8, fontFamily: font }}>
        <DroidStatus />
        <span style={{ fontSize: 22, color: M3_ON, padding: '12px 16px 8px' }}>{title || 'Chat'}</span>
        {rows.map((r, i) => {
          const [name, msg] = r.split('·');
          return (
            <div key={r} className="flex items-center" style={{ gap: 16, minHeight: 72, padding: '8px 24px 8px 16px' }}>
              <span className="relative">
                <Avatar name={name} size={40} />
                <PresenceDot m={i === 0 ? 'dot' : undefined} state={states[i]} size={dot} ring={M3_SURF} />
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span style={{ fontSize: 16, color: M3_ON }}>{name}</span>
                <span className="truncate" style={{ fontSize: 14, color: M3_VAR }}>{msg}</span>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // m3list / m3devices: list items with a status line
  const icons = list(spec, 'icons');
  const devices = style === 'm3devices';
  return (
    <div data-m-root className="flex flex-col" style={{ width: w, background: M3_SURF, borderRadius: 24, paddingBottom: 8, fontFamily: font }}>
      <DroidStatus />
      <span style={{ fontSize: 22, color: M3_ON, padding: '12px 16px 8px' }}>{title || 'Orders'}</span>
      {rows.map((r, i) => {
        const [name, sub] = r.split('·');
        const colors = list(spec, 'colors');
        const labels = pipes(spec, 'labels');
        const c = colors[i] ?? sOf(i).c;
        return (
          <div key={r} className="flex items-center" style={{ gap: 16, minHeight: 72, padding: '8px 24px 8px 16px' }}>
            <span className="grid shrink-0 place-items-center" style={{ width: 40, height: 40, borderRadius: devices ? 12 : 20, background: devices ? M3_CONT : M3_SEC, color: devices ? M3_VAR : '#1d192b' }}>
              <Icon name={icons[i] ?? 'Package'} size={22} />
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <span style={{ fontSize: 16, color: M3_ON }}>{name}</span>
              <span className="flex items-center" style={{ gap: 6, fontSize: 14, color: M3_VAR }}>
                <span data-m={i === 0 ? 'dot' : undefined} style={{ width: dot, height: dot, borderRadius: dot / 2, background: c }} />
                <span style={{ color: c === '#98a2b3' ? M3_VAR : c, fontWeight: 500 }}>{labels[i] ?? sOf(i).label}</span>
                {sub && <span className="truncate">· {sub}</span>}
              </span>
            </div>
            {devices && <Icon name="ChevronRight" size={20} color={M3_VAR} />}
          </div>
        );
      })}
    </div>
  );
}

export const RENDERERS_VIEWS2: Record<string, ComponentType<RenderProps>> = {
  badge: BadgeR,
  carousel: CarouselR,
  chip: ChipR,
  divider: DividerR,
  gallery: GalleryR,
  loading: LoadingR,
  'map-pin': MapPinR,
  'side-nav': SideNavR,
  skeleton: SkeletonR,
  'status-dot': StatusDotR,
};
