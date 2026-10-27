/**
 * Navigation bars, overlays and imagery: tab bar, toolbar, top navigation bar, action sheet,
 * coach marks, drawer, full-screen overlay, tooltip, logo and photo. Every overlay draws the
 * screen it sits on (a real list, map, photo or dashboard) so it is always shown in context.
 */
import { useId, type ComponentType, type CSSProperties, type ReactNode } from 'react';
import { PLATFORM_FONT } from '../lib/platform';
import type { ComponentSpec, Platform } from '../types';
import { Icon, alpha, bool, list, num, shadow, str, type RenderProps } from './util';

/** `|`-separated list that keeps empty entries so position i always belongs to item i. */
const pipes = (spec: ComponentSpec, key: string): string[] => {
  const raw = str(spec, key);
  return raw ? raw.split('|').map((s) => s.trim()) : [];
};

const INK = '#101828';
const SUB = '#667085';
const LINE = '#eaecf0';
const IOS_BLUE = '#007aff';
const IOS_RED = '#ff3b30';
const IOS_BG = '#f2f2f7';
const IOS_SEP = 'rgba(60,60,67,0.18)';
const IOS_GRAY = '#8e8e93';
const M = {
  primary: '#6750a4',
  onSurface: '#1d1b20',
  onVar: '#49454f',
  surface: '#fef7ff',
  sc: '#f3edf7',
  scl: '#f7f2fa',
  sch: '#ece6f0',
  sec: '#e8def8',
  onSec: '#1d192b',
  inverse: '#322f35',
  outline: '#79747e',
  outlineVar: '#cac4d0',
  primCont: '#eaddff',
  onPrimCont: '#21005d',
  error: '#b3261e',
};
const GLASS: CSSProperties = {
  background: 'rgba(255,255,255,0.52)',
  backdropFilter: 'blur(18px) saturate(180%)',
  WebkitBackdropFilter: 'blur(18px) saturate(180%)',
  border: '1px solid rgba(255,255,255,0.6)',
  boxShadow: '0 8px 28px rgba(0,0,0,0.16), inset 0 1px 0 rgba(255,255,255,0.7)',
};

/* ------------------------------------------------------------------ */
/* Scenes: gradient/SVG photographs                                    */
/* ------------------------------------------------------------------ */

const SCENE_NAMES = ['sunset', 'mountains', 'ocean', 'city', 'aurora', 'desert', 'forest'] as const;
type SceneName = (typeof SCENE_NAMES)[number];
const sceneAt = (names: string[], i: number): string => names[i] || SCENE_NAMES[i % SCENE_NAMES.length];

export function Scene({ name, style, className }: { name: string; style?: CSSProperties; className?: string }) {
  const id = 's' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const u = (k: string) => `url(#${id}${k})`;
  const n = (SCENE_NAMES as readonly string[]).includes(name) ? (name as SceneName) : 'sunset';
  let body: ReactNode;
  if (n === 'sunset')
    body = (
      <>
        <defs>
          <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2b1055" />
            <stop offset=".45" stopColor="#c23a76" />
            <stop offset=".75" stopColor="#ff8a4c" />
            <stop offset="1" stopColor="#ffd27a" />
          </linearGradient>
          <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f2795a" />
            <stop offset="1" stopColor="#2d1640" />
          </linearGradient>
          <radialGradient id={`${id}c`}>
            <stop offset="0" stopColor="#fff3c4" stopOpacity=".95" />
            <stop offset="1" stopColor="#ffb36b" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="200" fill={u('a')} />
        <circle cx="210" cy="185" r="120" fill={u('c')} />
        <circle cx="210" cy="190" r="38" fill="#ffe6a6" />
        <rect y="196" width="400" height="104" fill={u('b')} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <rect key={i} x={210 - (34 - i * 4)} y={204 + i * 11} width={(34 - i * 4) * 2} height="2.5" rx="1.2" fill="#ffd9a0" opacity={0.7 - i * 0.08} />
        ))}
        <path d="M0 200 L0 146 Q60 128 118 160 T222 198 Z" fill="#3a1440" />
        <path d="M400 200 L400 156 Q342 146 300 178 Q280 192 250 198 Z" fill="#4a1a4a" />
        <path d="M120 70 l8 5 l8 -5 M150 58 l6 4 l6 -4" stroke="#3a1440" strokeWidth="2" fill="none" strokeLinecap="round" />
      </>
    );
  if (n === 'mountains')
    body = (
      <>
        <defs>
          <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5fa8e6" />
            <stop offset=".6" stopColor="#cfe9fb" />
            <stop offset="1" stopColor="#f4f9fd" />
          </linearGradient>
          <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6aa5cf" />
            <stop offset="1" stopColor="#264d6e" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill={u('a')} />
        <path d="M0 170 L50 122 L95 150 L150 92 L210 150 L262 112 L320 156 L370 122 L400 140 L400 230 L0 230Z" fill="#a9c3dc" />
        <path d="M-10 230 L80 112 L130 160 L200 58 L270 150 L322 100 L410 200 L410 240 L-10 240Z" fill="#4f6f94" />
        <path d="M200 58 L224 94 L211 88 L200 102 L189 87 L176 94Z" fill="#fff" />
        <path d="M80 112 L96 132 L86 128 L78 137 L68 128Z" fill="#eef3fa" />
        <path d="M322 100 L339 120 L328 117 L320 126 L309 118Z" fill="#eef3fa" />
        {Array.from({ length: 21 }, (_, i) => {
          const x = i * 20 - 6, h = 22 + ((i * 7) % 5) * 6;
          return <polygon key={i} points={`${x},246 ${x + 10},${246 - h} ${x + 20},246`} fill={i % 2 ? '#234a3f' : '#2d5a4b'} />;
        })}
        <rect y="244" width="400" height="56" fill={u('b')} />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={150 + i * 18} y={256 + i * 12} width={90 - i * 26} height="2" rx="1" fill="#fff" opacity=".35" />
        ))}
      </>
    );
  if (n === 'ocean')
    body = (
      <>
        <defs>
          <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0b4f8a" />
            <stop offset=".35" stopColor="#0a83b8" />
            <stop offset=".6" stopColor="#23c2d6" />
            <stop offset=".75" stopColor="#7fe3dc" />
          </linearGradient>
          <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f7e6bd" />
            <stop offset="1" stopColor="#e6c48a" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill={u('a')} />
        <path d="M0 300 L0 200 C80 180 140 232 220 210 C300 188 340 222 400 200 L400 300Z" fill={u('b')} />
        <path d="M0 194 C80 174 140 226 220 204 C300 182 340 216 400 194" stroke="#fff" strokeWidth="6" fill="none" opacity=".85" />
        <path d="M0 180 C80 160 140 212 220 190 C300 168 340 202 400 180" stroke="#fff" strokeWidth="2.5" fill="none" opacity=".4" />
        {[
          [92, 252, '#ff6b6b'],
          [152, 266, '#ffd166'],
          [300, 246, '#4cc9f0'],
          [338, 270, '#f72585'],
        ].map(([x, y, c], i) => (
          <g key={i}>
            <rect x={+x + 6} y={+y + 4} width="14" height="8" rx="1.5" fill="#fff" opacity=".9" />
            <circle cx={x} cy={y} r="9" fill={c as string} />
            <circle cx={x} cy={y} r="3" fill="#fff" opacity=".6" />
          </g>
        ))}
        <path d="M250 70 l10 -3 l2 6 z" fill="#fff" opacity=".9" />
      </>
    );
  if (n === 'city') {
    const blds: [number, number, number][] = [
      [0, 46, 150], [40, 36, 110], [72, 52, 190], [120, 30, 130], [146, 44, 210], [186, 34, 150], [216, 56, 175], [268, 30, 120], [294, 48, 200], [338, 34, 140], [368, 40, 168],
    ];
    body = (
      <>
        <defs>
          <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1b1f3b" />
            <stop offset=".45" stopColor="#5a3d78" />
            <stop offset=".78" stopColor="#f08a5d" />
            <stop offset="1" stopColor="#ffc78a" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill={u('a')} />
        <circle cx="300" cy="58" r="10" fill="#fff6e0" opacity=".9" />
        {blds.map(([x, w, h], bi) => (
          <g key={bi}>
            <rect x={x} y={250 - h} width={w} height={h} fill={bi % 2 ? '#14142a' : '#221f45'} />
            {Array.from({ length: Math.floor((h - 16) / 12) }, (_, r) =>
              Array.from({ length: Math.floor((w - 6) / 8) }, (_, c) =>
                (r * 3 + c * 5 + bi) % 4 === 0 ? <rect key={`${r}-${c}`} x={x + 5 + c * 8} y={250 - h + 10 + r * 12} width="4" height="6" fill="#ffd27d" opacity=".85" /> : null,
              ),
            )}
          </g>
        ))}
        <rect x="160" y="22" width="2" height="18" fill="#14142a" />
        <rect y="250" width="400" height="50" fill="#16163a" />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={30 + i * 78} y={258 + (i % 3) * 10} width={40 + (i % 2) * 20} height="2" fill="#ffd27d" opacity=".45" />
        ))}
      </>
    );
  }
  if (n === 'aurora')
    body = (
      <>
        <defs>
          <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#020617" />
            <stop offset=".6" stopColor="#0b1f3a" />
            <stop offset="1" stopColor="#123d4a" />
          </linearGradient>
          <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#34d399" stopOpacity="0" />
            <stop offset=".5" stopColor="#34d399" />
            <stop offset="1" stopColor="#5eead4" stopOpacity=".2" />
          </linearGradient>
          <linearGradient id={`${id}p`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#a78bfa" stopOpacity="0" />
            <stop offset="1" stopColor="#a78bfa" stopOpacity=".7" />
          </linearGradient>
          <filter id={`${id}f`}>
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>
        <rect width="400" height="300" fill={u('a')} />
        {Array.from({ length: 34 }, (_, i) => (
          <circle key={i} cx={(i * 97) % 400} cy={(i * 53) % 170} r={i % 3 ? 0.8 : 1.4} fill="#fff" opacity={0.5 + (i % 4) * 0.12} />
        ))}
        <path d="M-20 150 C60 60 140 120 200 70 S330 40 420 90 L420 130 C330 90 260 128 200 124 S80 116 -20 190Z" fill={u('g')} filter={u('f')} />
        <path d="M60 60 C140 30 220 80 300 40 L320 90 C240 120 150 80 70 110Z" fill={u('p')} filter={u('f')} opacity=".7" />
        <path d="M0 300 L0 212 L60 172 L110 206 L170 150 L240 216 L300 180 L360 210 L400 190 L400 300Z" fill="#050a14" />
      </>
    );
  if (n === 'desert')
    body = (
      <>
        <defs>
          <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffb86b" />
            <stop offset="1" stopColor="#ffeccc" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill={u('a')} />
        <circle cx="296" cy="92" r="34" fill="#fff2d6" />
        <path d="M0 200 Q100 146 200 190 T400 168 L400 300 L0 300Z" fill="#e7a35a" />
        <path d="M0 252 Q120 198 260 240 T400 228 L400 300 L0 300Z" fill="#c97a3a" />
        <path d="M0 200 Q100 146 200 190" stroke="#ffd59a" strokeWidth="2" fill="none" opacity=".7" />
        <path d="M70 196 l0 -22 M70 182 l-8 -6 M70 186 l8 -8" stroke="#6b3e1d" strokeWidth="3" strokeLinecap="round" />
        <path d="M150 238 h26 l-4 -4 M190 238 h14" stroke="#6b3e1d" strokeWidth="2" opacity=".6" />
      </>
    );
  if (n === 'forest')
    body = (
      <>
        <defs>
          <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#cfe6da" />
            <stop offset="1" stopColor="#f3faf5" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill={u('a')} />
        {[
          [170, '#9fc2b0', 30],
          [215, '#5f8f78', 42],
          [270, '#2f5a49', 58],
          [320, '#1d3b30', 74],
        ].map(([base, c, h], row) => (
          <g key={row}>
            {Array.from({ length: 14 }, (_, i) => {
              const w = 30 + row * 6, x = i * (w - 6) - 10 + row * 7, hh = +h + ((i * 5 + row) % 4) * 8;
              return <polygon key={i} points={`${x},${base} ${x + w / 2},${+base - hh} ${x + w},${base}`} fill={c as string} />;
            })}
            <rect y={+base - 1} width="400" height={300 - +base + 1} fill={c as string} />
          </g>
        ))}
      </>
    );
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className={className} style={{ display: 'block', width: '100%', height: '100%', ...style }} aria-hidden>
      {body}
    </svg>
  );
}

/** Light street map (Lisbon), used behind sheets, toolbars and callouts. */
function MapBg({ dark }: { dark?: boolean }) {
  const land = dark ? '#1f2329' : '#f2efe9', road = dark ? '#3a3f47' : '#ffffff', water = dark ? '#16334d' : '#aad3f2', park = dark ? '#1f3a2a' : '#cde8c0', label = dark ? '#9aa3ad' : '#8a8172';
  return (
    <svg viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden>
      <rect width="400" height="600" fill={land} />
      <path d="M0 430 C100 405 180 470 260 446 S380 424 400 434 L400 600 L0 600Z" fill={water} />
      <path d="M36 80 L160 58 L182 160 L60 184Z" fill={park} />
      <path d="M280 250 L360 236 L372 300 L292 318Z" fill={park} />
      {[
        [210, 40, 60, 46], [230, 110, 70, 50], [60, 230, 80, 60], [180, 250, 70, 70], [40, 320, 100, 60], [200, 340, 120, 50],
      ].map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} rx="4" fill={dark ? '#272c33' : '#e9e5dc'} />
      ))}
      <g stroke={road} strokeLinecap="round" fill="none">
        <path d="M0 210 L400 190" strokeWidth="12" />
        <path d="M190 0 L170 420" strokeWidth="10" />
        <path d="M0 300 C120 290 220 330 400 220" strokeWidth="8" />
        <path d="M20 0 L120 420" strokeWidth="6" />
        <path d="M300 0 L330 420" strokeWidth="6" />
        <path d="M0 400 L400 380" strokeWidth="6" />
      </g>
      <path d="M0 210 L400 190" stroke={dark ? '#6b5a2e' : '#ffd77a'} strokeWidth="7" strokeLinecap="round" />
      <g fill={label} fontSize="10" fontFamily="system-ui" letterSpacing="1.5" fontWeight="600">
        <text x="232" y="96">ALFAMA</text>
        <text x="60" y="280">BAIXA</text>
        <text x="236" y="330">CHIADO</text>
        <text x="70" y="128" fill={dark ? '#6fa47c' : '#5e9b55'} letterSpacing="0" fontWeight="500">Jardim da Estrela</text>
        <text x="150" y="520" fill={dark ? '#5d8fb8' : '#4d86b8'} fontStyle="italic" letterSpacing="0.5" fontWeight="500">Tagus River</text>
      </g>
    </svg>
  );
}

function StatusBar({ platform, dark }: { platform: Platform; dark?: boolean }) {
  const c = dark ? '#ffffff' : platform === 'android' ? M.onSurface : '#000000';
  if (platform === 'android')
    return (
      <div className="relative z-10 flex shrink-0 items-center justify-between" style={{ height: 28, padding: '0 18px', fontSize: 13, fontWeight: 500, color: c }}>
        <span>9:30</span>
        <span className="flex items-center" style={{ gap: 5 }}>
          <Icon name="Wifi" size={14} strokeWidth={2.4} />
          <Icon name="Signal" size={14} strokeWidth={2.4} />
          <Icon name="BatteryFull" size={16} strokeWidth={2} />
        </span>
      </div>
    );
  return (
    <div className="relative z-10 flex shrink-0 items-center justify-between" style={{ height: 46, padding: '4px 28px 0 34px', fontSize: 16, fontWeight: 600, color: c, letterSpacing: -0.2 }}>
      <span>9:41</span>
      <span className="flex items-center" style={{ gap: 6 }}>
        <Icon name="Signal" size={16} strokeWidth={2.6} />
        <Icon name="Wifi" size={16} strokeWidth={2.6} />
        <Icon name="BatteryFull" size={22} strokeWidth={1.8} />
      </span>
    </div>
  );
}

function HomeIndicator({ dark }: { dark?: boolean }) {
  return <div className="absolute z-30 left-1/2" style={{ bottom: 8, width: 134, height: 5, borderRadius: 3, transform: 'translateX(-50%)', background: dark ? '#fff' : '#000' }} />;
}

/** Phone / browser screen root. */
function Screen({ platform, w, h, bg, dark, status = true, radius, children, style }: { platform: Platform; w: number; h: number; bg?: string; dark?: boolean; status?: boolean; radius?: number; children: ReactNode; style?: CSSProperties }) {
  return (
    <div
      data-m-root
      className="relative flex flex-col overflow-hidden"
      style={{
        width: w,
        height: h,
        background: bg ?? (platform === 'android' ? M.surface : '#ffffff'),
        borderRadius: radius ?? (platform === 'web' ? 12 : platform === 'ios' ? 40 : 28),
        border: `1px solid ${dark ? '#1c1c1e' : '#e4e7ec'}`,
        fontFamily: PLATFORM_FONT[platform],
        ...style,
      }}
    >
      {status && platform !== 'web' && <StatusBar platform={platform} dark={dark} />}
      {children}
    </div>
  );
}

const Scrim = ({ a = 0.4, z = 20 }: { a?: number; z?: number }) => <div className="absolute inset-0" style={{ background: `rgba(0,0,0,${a})`, zIndex: z }} />;

const FACES = [
  ['#ff9a8b', '#ff6a88'],
  ['#a18cd1', '#fbc2eb'],
  ['#5ee7df', '#4f8df7'],
  ['#f6d365', '#fda085'],
  ['#84fab0', '#2bb5a0'],
  ['#667eea', '#764ba2'],
];
function Face({ name, size = 40, i = 0 }: { name: string; size?: number; i?: number }) {
  const [a, b] = FACES[i % FACES.length];
  const initials = name.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <span className="grid shrink-0 place-items-center" style={{ width: size, height: size, borderRadius: size / 2, background: `linear-gradient(135deg, ${a}, ${b})`, color: '#fff', fontSize: size * 0.38, fontWeight: 600 }}>
      {initials || '•'}
    </span>
  );
}

const CHATS: [string, string, string, number?][] = [
  ['Maya Chen', 'Landing at 6:40 — meet me at arrivals?', '9:24', 2],
  ['Lisbon trip 🇵🇹', 'Daniel: Tram 28 tour is booked for Saturday', '8:51', 5],
  ['Arjun Mehta', 'Sent you $412.50 for October rent', 'Yesterday'],
  ['Priya Nair', 'Deck v3 is in the shared folder 👍', 'Yesterday'],
  ['Mom', 'Call when you land ❤️', 'Mon'],
  ['Sam Okafor', 'Sounds good, see you at 7', 'Sun'],
];
function ChatList({ platform, n = 5, dark }: { platform: Platform; n?: number; dark?: boolean }) {
  const ios = platform === 'ios', and = platform === 'android';
  return (
    <div className="flex flex-col">
      {CHATS.slice(0, n).map(([name, msg, time, unread], i) => (
        <div key={name} className="flex items-center" style={{ gap: 12, padding: ios ? '9px 16px' : '10px 16px' }}>
          <Face name={name} size={ios ? 50 : 44} i={i} />
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2, borderBottom: ios ? `0.5px solid ${IOS_SEP}` : undefined, paddingBottom: ios ? 9 : 0 }}>
            <div className="flex items-center justify-between" style={{ gap: 8 }}>
              <span className="truncate" style={{ fontSize: ios ? 17 : 16, fontWeight: ios ? 600 : unread ? 600 : 500, color: dark ? '#fff' : and ? M.onSurface : INK }}>{name}</span>
              <span style={{ fontSize: ios ? 15 : 12, color: unread && and ? M.primary : dark ? '#98989f' : ios ? IOS_GRAY : SUB, fontWeight: unread && and ? 600 : 400 }}>{time}</span>
            </div>
            <div className="flex items-center justify-between" style={{ gap: 8 }}>
              <span className="truncate" style={{ fontSize: ios ? 15 : 14, color: dark ? '#98989f' : ios ? IOS_GRAY : and ? M.onVar : SUB }}>{msg}</span>
              {unread && !ios ? (
                <span className="grid shrink-0 place-items-center" style={{ minWidth: 20, height: 20, padding: '0 6px', borderRadius: 10, background: and ? M.primary : '#3b5bdb', color: '#fff', fontSize: 11, fontWeight: 700 }}>{unread}</span>
              ) : null}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

const FILES: [string, string, string, string][] = [
  ['Lisbon itinerary.pdf', 'PDF · 2.4 MB · Edited 2h ago', 'FileText', '#e5484d'],
  ['Q4 budget.xlsx', 'Sheet · 860 KB · Edited yesterday', 'Sheet', '#12a150'],
  ['Brand refresh.fig', 'Design · 18 MB · Edited Oct 21', 'Figma', '#7c3aed'],
  ['Boarding pass TP1352.pdf', 'PDF · 340 KB · Oct 19', 'Ticket', '#f59e0b'],
  ['Team offsite photos', 'Folder · 142 items', 'Folder', '#3b82f6'],
];
function FileList({ platform, n = 5 }: { platform: Platform; n?: number }) {
  const and = platform === 'android';
  return (
    <div className="flex flex-col">
      {FILES.slice(0, n).map(([name, meta, icon, c]) => (
        <div key={name} className="flex items-center" style={{ gap: 14, padding: '10px 16px' }}>
          <span className="grid shrink-0 place-items-center" style={{ width: 40, height: 40, borderRadius: and ? 12 : 9, background: alpha(c, 0.12), color: c }}>
            <Icon name={icon === 'Figma' ? 'PenTool' : icon} size={20} />
          </span>
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
            <span className="truncate" style={{ fontSize: 15, fontWeight: 500, color: and ? M.onSurface : INK }}>{name}</span>
            <span className="truncate" style={{ fontSize: 13, color: and ? M.onVar : SUB }}>{meta}</span>
          </div>
          <Icon name={and ? 'EllipsisVertical' : 'Ellipsis'} size={20} color={and ? M.onVar : '#98a2b3'} />
        </div>
      ))}
    </div>
  );
}

/** Mobile-web product page (shop), shared by web mobile overlays. */
function ProductPage() {
  return (
    <div className="flex flex-col" style={{ fontFamily: PLATFORM_FONT.web }}>
      <div className="flex items-center justify-between" style={{ height: 52, padding: '0 16px', borderBottom: `1px solid ${LINE}` }}>
        <Icon name="Menu" size={22} color={INK} />
        <span style={{ fontSize: 17, fontWeight: 800, letterSpacing: 2, color: INK }}>FERNWAY</span>
        <Icon name="ShoppingBag" size={22} color={INK} />
      </div>
      <div style={{ height: 230 }}>
        <Scene name="desert" />
      </div>
      <div className="flex flex-col" style={{ padding: 16, gap: 6 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: '#b45309', letterSpacing: 0.6 }}>NEW SEASON</span>
        <span style={{ fontSize: 20, fontWeight: 700, color: INK }}>Linen Overshirt — Sand</span>
        <span style={{ fontSize: 16, color: INK }}>$89.00 <span style={{ color: SUB, fontSize: 14 }}>· or 4 × $22.25</span></span>
        <span style={{ fontSize: 14, color: SUB, lineHeight: 1.5 }}>Garment-dyed European linen with a relaxed fit. Breathable, softens with every wash.</span>
      </div>
    </div>
  );
}

/** Desktop web app shell: sidebar + header + body. */
function WebShell({ active = 1, title, action, children, brand = 'Ledgerly', accent = '#3b5bdb', items }: { active?: number; title: string; action?: string; children: ReactNode; brand?: string; accent?: string; items?: [string, string][] }) {
  const nav: [string, string][] = items ?? [
    ['House', 'Home'],
    ['Receipt', 'Invoices'],
    ['Users', 'Customers'],
    ['ChartColumn', 'Reports'],
    ['Settings', 'Settings'],
  ];
  return (
    <div className="flex h-full w-full" style={{ background: '#fff', fontFamily: PLATFORM_FONT.web }}>
      <div className="flex shrink-0 flex-col" style={{ width: 168, padding: '16px 10px', gap: 2, background: '#f9fafb', borderRight: `1px solid ${LINE}` }}>
        <div className="flex items-center" style={{ gap: 8, padding: '0 8px 14px' }}>
          <span className="grid place-items-center" style={{ width: 24, height: 24, borderRadius: 7, background: accent, color: '#fff' }}>
            <Icon name="Sparkle" size={14} fill="#fff" />
          </span>
          <span style={{ fontSize: 15, fontWeight: 700, color: INK }}>{brand}</span>
        </div>
        {nav.map(([ic, label], i) => (
          <div key={label} data-nav-item={i} className="flex items-center" style={{ gap: 10, height: 34, padding: '0 10px', borderRadius: 7, background: i === active ? '#fff' : undefined, boxShadow: i === active ? '0 1px 2px rgba(16,24,40,0.08)' : undefined, color: i === active ? INK : '#475467', fontSize: 13.5, fontWeight: i === active ? 600 : 500 }}>
            <Icon name={ic} size={16} color={i === active ? accent : '#667085'} />
            {label}
          </div>
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between" style={{ height: 56, padding: '0 20px', borderBottom: `1px solid ${LINE}` }}>
          <span style={{ fontSize: 17, fontWeight: 700, color: INK }}>{title}</span>
          {action && (
            <span className="flex items-center" style={{ gap: 6, height: 34, padding: '0 12px', borderRadius: 8, background: accent, color: '#fff', fontSize: 13, fontWeight: 600 }}>
              <Icon name="Plus" size={15} />
              {action}
            </span>
          )}
        </div>
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </div>
    </div>
  );
}

const INVOICES: [string, string, string, string][] = [
  ['INV-2041', 'Northpeak Studio', '$4,800.00', 'Paid'],
  ['INV-2040', 'Halvio Coffee Co.', '$1,250.00', 'Overdue'],
  ['INV-2039', 'Tessel Architects', '$9,320.00', 'Paid'],
  ['INV-2038', 'Orbitly Labs', '$2,140.00', 'Draft'],
  ['INV-2037', 'Kitebase Inc.', '$760.00', 'Paid'],
  ['INV-2036', 'Polyhue Media', '$3,480.00', 'Sent'],
];
const STATUS_C: Record<string, [string, string]> = { Paid: ['#ecfdf3', '#067647'], Overdue: ['#fef3f2', '#b42318'], Draft: ['#f2f4f7', '#344054'], Sent: ['#eff4ff', '#3538cd'] };
function Badge({ s }: { s: string }) {
  const [bg, fg] = STATUS_C[s] ?? STATUS_C.Draft;
  return <span style={{ padding: '2px 8px', borderRadius: 999, background: bg, color: fg, fontSize: 12, fontWeight: 600 }}>{s}</span>;
}
function InvoiceRows({ n = 6, checked = [] as number[] }: { n?: number; checked?: number[] }) {
  return (
    <div className="flex flex-col">
      <div className="flex items-center" style={{ height: 36, padding: '0 20px', gap: 12, background: '#f9fafb', borderBottom: `1px solid ${LINE}`, fontSize: 12, fontWeight: 600, color: SUB }}>
        <span style={{ width: 16, height: 16, borderRadius: 4, border: '1.5px solid #d0d5dd', background: checked.length ? '#3b5bdb' : '#fff' }} />
        <span style={{ width: 74 }}>Invoice</span>
        <span className="flex-1">Customer</span>
        <span style={{ width: 80, textAlign: 'right' }}>Amount</span>
        <span style={{ width: 64 }}>Status</span>
      </div>
      {INVOICES.slice(0, n).map(([id, c, amt, s], i) => {
        const on = checked.includes(i);
        return (
          <div key={id} className="flex items-center" style={{ height: 46, padding: '0 20px', gap: 12, borderBottom: `1px solid ${LINE}`, fontSize: 13.5, color: INK, background: on ? '#f5f8ff' : '#fff' }}>
            <span className="grid place-items-center" style={{ width: 16, height: 16, borderRadius: 4, border: on ? 'none' : '1.5px solid #d0d5dd', background: on ? '#3b5bdb' : '#fff', color: '#fff' }}>
              {on && <Icon name="Check" size={11} strokeWidth={3.5} />}
            </span>
            <span style={{ width: 74, color: SUB, fontVariantNumeric: 'tabular-nums' }}>{id}</span>
            <span className="flex-1 truncate" style={{ fontWeight: 500 }}>{c}</span>
            <span style={{ width: 80, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{amt}</span>
            <span style={{ width: 64 }}>
              <Badge s={s} />
            </span>
          </div>
        );
      })}
    </div>
  );
}

/* Fictional brand marks (geometric, no real trademarks) ------------- */
const MARK_SHAPES = ['peak', 'orbit', 'kite', 'stack', 'wave', 'cube', 'tandem', 'spark', 'leaf', 'bolt'] as const;
function Mark({ shape, size = 28, color = '#101828', color2 }: { shape: string; size?: number; color?: string; color2?: string }) {
  const c2 = color2 ?? color;
  const s = (MARK_SHAPES as readonly string[]).includes(shape) ? shape : 'peak';
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden style={{ display: 'block', flexShrink: 0 }}>
      {s === 'peak' && (
        <>
          <path d="M2 26 L12 8 L22 26Z" fill={color} />
          <path d="M14 26 L21 14 L30 26Z" fill={c2} opacity={color2 ? 1 : 0.55} />
        </>
      )}
      {s === 'orbit' && (
        <>
          <circle cx="16" cy="16" r="11" fill="none" stroke={color} strokeWidth="4" />
          <circle cx="25" cy="8" r="4.5" fill={c2} />
        </>
      )}
      {s === 'kite' && (
        <>
          <path d="M16 2 L28 14 L16 30 L4 14Z" fill={color} />
          <path d="M16 2 L28 14 L16 16Z" fill={c2} opacity={color2 ? 1 : 0.5} />
        </>
      )}
      {s === 'stack' && (
        <>
          <rect x="4" y="5" width="24" height="6" rx="3" fill={color} />
          <rect x="4" y="13" width="18" height="6" rx="3" fill={c2} opacity={color2 ? 1 : 0.7} />
          <rect x="4" y="21" width="12" height="6" rx="3" fill={color} opacity={0.45} />
        </>
      )}
      {s === 'wave' && (
        <>
          <path d="M2 12 C8 4 12 20 18 12 S28 6 30 10" stroke={color} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M2 22 C8 14 12 30 18 22 S28 16 30 20" stroke={c2} strokeWidth="4" fill="none" strokeLinecap="round" opacity={color2 ? 1 : 0.5} />
        </>
      )}
      {s === 'cube' && (
        <>
          <path d="M16 2 L29 9 L16 16 L3 9Z" fill={color} />
          <path d="M3 9 L16 16 L16 30 L3 23Z" fill={c2} opacity={color2 ? 1 : 0.65} />
          <path d="M29 9 L16 16 L16 30 L29 23Z" fill={color} opacity={0.35} />
        </>
      )}
      {s === 'tandem' && (
        <>
          <circle cx="12" cy="16" r="9" fill={color} />
          <circle cx="20" cy="16" r="9" fill={c2} opacity={color2 ? 0.9 : 0.5} />
        </>
      )}
      {s === 'spark' && <path d="M16 2 C17 12 20 15 30 16 C20 17 17 20 16 30 C15 20 12 17 2 16 C12 15 15 12 16 2Z" fill={color} />}
      {s === 'leaf' && (
        <>
          <path d="M5 27 C5 12 14 4 28 4 C28 18 20 27 5 27Z" fill={color} />
          <path d="M6 26 L20 12" stroke={color2 ?? '#fff'} strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}
      {s === 'bolt' && <path d="M18 2 L6 18 L15 18 L13 30 L26 13 L17 13Z" fill={color} />}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Shared content                                                      */
/* ------------------------------------------------------------------ */

const glass = (dark?: boolean): CSSProperties =>
  dark
    ? { background: 'rgba(30,30,32,0.48)', backdropFilter: 'blur(18px) saturate(180%)', WebkitBackdropFilter: 'blur(18px) saturate(180%)', border: '1px solid rgba(255,255,255,0.16)', boxShadow: '0 8px 28px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.12)' }
    : GLASS;

/** Selected-state icons drawn filled, like SF Symbols .fill / Material filled. */
const FILLABLE = new Set(['House', 'Heart', 'Bell', 'User', 'MessageCircle', 'Bookmark', 'Star', 'Wallet', 'Folder', 'Phone', 'CirclePlay', 'Inbox', 'Mail', 'Ticket', 'Users', 'Tag', 'ShoppingBag', 'Calendar', 'Image', 'Plane']);
const fillFor = (name: string, on: boolean, c: string) => (on && FILLABLE.has(name) ? c : 'none');

function Tiles({ platform, title, items, dark, radius }: { platform: Platform; title: string; items: [string, string, string][]; dark?: boolean; radius?: number }) {
  const r = radius ?? (platform === 'ios' ? 10 : platform === 'android' ? 16 : 12);
  return (
    <div className="flex flex-col" style={{ padding: '14px 16px 0', gap: 10 }}>
      <span className="flex items-center" style={{ fontSize: platform === 'ios' ? 22 : 20, fontWeight: 700, color: dark ? '#fff' : platform === 'android' ? M.onSurface : INK, gap: 4 }}>
        {title}
        {platform === 'ios' && <Icon name="ChevronRight" size={20} color={IOS_GRAY} strokeWidth={2.6} />}
      </span>
      <div className="grid grid-cols-2" style={{ gap: 12 }}>
        {items.map(([scene, t, s]) => (
          <div key={t} className="flex flex-col" style={{ gap: 6 }}>
            <div className="overflow-hidden" style={{ aspectRatio: '1 / 1', borderRadius: r }}>
              <Scene name={scene} />
            </div>
            <div className="flex flex-col" style={{ gap: 1 }}>
              <span className="truncate" style={{ fontSize: 15, fontWeight: 500, color: dark ? '#fff' : platform === 'android' ? M.onSurface : INK }}>{t}</span>
              <span className="truncate" style={{ fontSize: 13, color: dark ? '#98989f' : platform === 'android' ? M.onVar : SUB }}>{s}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const TILESETS: Record<string, [string, [string, string, string][]]> = {
  music: ['Recently Played', [['city', 'Midnight City Lights', 'Nova Rae'], ['sunset', 'Golden Hour Mix', 'Playlist · Updated today']]],
  trips: ['Upcoming trips', [['ocean', 'Lisbon & Algarve', 'Oct 31 – Nov 6 · 3 guests'], ['mountains', 'Dolomites hut-to-hut', 'Jun 12 – 19 · 2 guests']]],
  shop: ['New in', [['desert', 'Linen Overshirt', '$89 · Sand'], ['forest', 'Trail Runner 2', '$140 · Moss']]],
  listen: ['Made for you', [['aurora', 'Night Focus', '42 songs · 2 hr 31 min'], ['ocean', 'Coastal Chill', '58 songs · 3 hr 12 min']]],
};

/* ------------------------------------------------------------------ */
/* Tab bar                                                             */
/* ------------------------------------------------------------------ */

/**
 * style: ios (49pt translucent) · glass (iOS 26 floating Liquid Glass capsule) · m3 (80dp, pill
 * indicator) · web (mobile-web bottom bar) · web-pill (floating expanding pill)
 * context: chats | scene | music | trips | shop | listen
 */
export function TabBarR({ spec, platform }: RenderProps) {
  const style = str(spec, 'style', platform === 'ios' ? 'ios' : platform === 'android' ? 'm3' : 'web');
  const items = list(spec, 'items');
  const icons = list(spec, 'icons');
  const sel = num(spec, 'selected', 0);
  const badgeAt = num(spec, 'badgeAt', -1);
  const badge = str(spec, 'badgeText');
  const accent = str(spec, 'accent', platform === 'ios' ? IOS_BLUE : platform === 'android' ? M.primary : '#3b5bdb');
  const dark = bool(spec, 'dark');
  const ctx = str(spec, 'context', 'chats');
  const w = num(spec, 'width', 360);
  const h = num(spec, 'height', 340);
  const labelsAll = str(spec, 'labels', 'all') === 'all';

  const content =
    ctx === 'scene' ? (
      <div className="absolute inset-0">
        <Scene name={str(spec, 'scene', 'mountains')} />
        <div className="absolute inset-x-0 bottom-0" style={{ height: '70%', background: 'linear-gradient(to bottom, transparent, rgba(0,0,0,0.55))' }} />
        <div className="absolute flex flex-col" style={{ left: 20, right: 20, bottom: 112, gap: 4, color: '#fff' }}>
          <span style={{ fontSize: 13, fontWeight: 600, opacity: 0.85, letterSpacing: 0.4 }}>{str(spec, 'eyebrow', 'TRENDING THIS WEEK')}</span>
          <span style={{ fontSize: 26, fontWeight: 700, letterSpacing: -0.4 }}>{str(spec, 'headline', 'Dolomites hut-to-hut')}</span>
          <span style={{ fontSize: 15, opacity: 0.9 }}>{str(spec, 'subline', '7 days · From $1,240 · ★ 4.9')}</span>
        </div>
      </div>
    ) : ctx === 'chats' ? (
      <div className="flex flex-col" style={{ paddingTop: 6 }}>
        <ChatList platform={platform} n={5} dark={dark} />
      </div>
    ) : (
      <Tiles platform={platform} title={(TILESETS[ctx] ?? TILESETS.music)[0]} items={(TILESETS[ctx] ?? TILESETS.music)[1]} dark={dark} />
    );

  const badgeEl = (i: number, kind: 'ios' | 'm3' | 'web') => {
    if (i !== badgeAt) return null;
    const dot = !badge;
    if (kind === 'm3')
      return dot ? (
        <span className="absolute" style={{ top: 4, left: 38, width: 6, height: 6, borderRadius: 3, background: M.error }} />
      ) : (
        <span className="absolute grid place-items-center" style={{ top: 1, left: 34, minWidth: 16, height: 16, padding: '0 4px', borderRadius: 8, background: M.error, color: '#fff', fontSize: 11, fontWeight: 500 }}>{badge}</span>
      );
    return (
      <span
        className="absolute grid place-items-center"
        style={{ top: dot ? -1 : -5, right: dot ? -2 : -11, minWidth: dot ? 10 : 18, height: dot ? 10 : 18, padding: dot ? 0 : '0 5px', borderRadius: 9, background: kind === 'ios' ? IOS_RED : '#f04438', color: '#fff', fontSize: kind === 'ios' ? 12.5 : 10.5, fontWeight: 600, border: kind === 'web' ? `2px solid ${dark ? '#0b0b0f' : '#fff'}` : undefined, boxSizing: 'content-box' }}
      >
        {badge}
      </span>
    );
  };

  let bar: ReactNode;
  if (style === 'ios')
    bar = (
      <div data-m="tab-bar" className="absolute inset-x-0 bottom-0 z-10 flex" style={{ height: 83, paddingBottom: 34, background: dark ? 'rgba(22,22,22,0.88)' : 'rgba(249,249,249,0.9)', backdropFilter: 'blur(20px) saturate(180%)', borderTop: `0.5px solid ${dark ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.22)'}` }}>
        {items.map((label, i) => {
          const on = i === sel, c = on ? accent : dark ? '#8d8d93' : '#999999';
          return (
            <div key={label} data-m={on ? 'tab' : undefined} className="flex flex-1 flex-col items-center" style={{ paddingTop: 7, gap: 3, color: c }}>
              <span className="relative">
                <Icon name={icons[i] ?? 'Circle'} size={25} strokeWidth={on ? 2.2 : 1.9} fill={fillFor(icons[i], on, c)} />
                {badgeEl(i, 'ios')}
              </span>
              <span style={{ fontSize: 10, fontWeight: 500, letterSpacing: 0.1 }}>{label}</span>
            </div>
          );
        })}
        <HomeIndicator dark={!dark} />
      </div>
    );
  else if (style === 'glass')
    bar = (
      <>
        <div className="absolute z-10 flex items-end" style={{ left: 16, right: 16, bottom: 26, gap: 10 }}>
          <div data-m="tab-bar" className="flex flex-1" style={{ ...glass(dark), height: 62, borderRadius: 31, padding: 4 }}>
            {items.map((label, i) => {
              const on = i === sel, c = on ? accent : dark ? '#f2f2f7' : '#1c1c1e';
              return (
                <div key={label} data-m={on ? 'tab' : undefined} className="flex flex-1 flex-col items-center justify-center" style={{ gap: 2, borderRadius: 27, color: c, background: on ? (dark ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.07)') : undefined }}>
                  <span className="relative">
                    <Icon name={icons[i] ?? 'Circle'} size={23} strokeWidth={on ? 2.2 : 1.9} fill={fillFor(icons[i], on, c)} />
                    {badgeEl(i, 'ios')}
                  </span>
                  <span style={{ fontSize: 10, fontWeight: 600 }}>{label}</span>
                </div>
              );
            })}
          </div>
          {bool(spec, 'search') && (
            <div data-m="search" className="grid shrink-0 place-items-center" style={{ ...glass(dark), width: 62, height: 62, borderRadius: 31, color: dark ? '#fff' : '#1c1c1e' }}>
              <Icon name="Search" size={24} strokeWidth={2.2} />
            </div>
          )}
        </div>
        <HomeIndicator dark={!(ctx === 'scene' || dark)} />
      </>
    );
  else if (style === 'm3') {
    const c = dark ? { bg: '#211f26', sec: '#4a4458', onSec: '#e8def8', onVar: '#cac4d0', on: '#e6e0e9' } : { bg: M.sc, sec: M.sec, onSec: M.onSec, onVar: M.onVar, on: M.onSurface };
    bar = (
      <div data-m="nav-bar" className="absolute inset-x-0 bottom-0 z-10 flex flex-col" style={{ background: c.bg }}>
        <div className="flex" style={{ height: 80, padding: '12px 0 16px' }}>
          {items.map((label, i) => {
            const on = i === sel;
            return (
              <div key={label} className="flex flex-1 flex-col items-center" style={{ gap: 4, justifyContent: labelsAll ? 'flex-start' : 'center' }}>
                <span data-m={on ? 'indicator' : undefined} className="relative grid place-items-center" style={{ width: 64, height: 32, borderRadius: 16, background: on ? c.sec : 'transparent', color: on ? c.onSec : c.onVar }}>
                  <Icon name={icons[i] ?? 'Circle'} size={24} strokeWidth={on ? 2.2 : 1.9} fill={fillFor(icons[i], on, c.onSec)} />
                  {badgeEl(i, 'm3')}
                </span>
                {(labelsAll || on) && <span style={{ fontSize: 12, fontWeight: on ? 700 : 500, letterSpacing: 0.4, color: on ? c.on : c.onVar }}>{label}</span>}
              </div>
            );
          })}
        </div>
        <div className="grid place-items-center" style={{ height: 18 }}>
          <span style={{ width: 108, height: 4, borderRadius: 2, background: dark ? '#e6e0e9' : M.onSurface, opacity: 0.85 }} />
        </div>
      </div>
    );
  } else if (style === 'web-pill')
    bar = (
      <div className="absolute inset-x-0 z-10 flex justify-center" style={{ bottom: 20 }}>
        <div data-m="tab-bar" className="flex items-center" style={{ height: 60, padding: 8, gap: 4, borderRadius: 30, background: dark ? '#fff' : '#101828', boxShadow: '0 12px 30px rgba(16,24,40,0.28)' }}>
          {items.map((label, i) => {
            const on = i === sel;
            return on ? (
              <span key={label} data-m="tab" className="flex items-center" style={{ height: 44, padding: '0 16px 0 14px', gap: 8, borderRadius: 22, background: accent, color: '#fff', fontSize: 14, fontWeight: 600 }}>
                <Icon name={icons[i] ?? 'Circle'} size={20} strokeWidth={2.2} />
                {label}
              </span>
            ) : (
              <span key={label} className="relative grid place-items-center" style={{ width: 44, height: 44, color: dark ? '#475467' : '#98a2b3' }} aria-label={label}>
                <Icon name={icons[i] ?? 'Circle'} size={21} />
                {i === badgeAt && <span className="absolute" style={{ top: 10, right: 10, width: 8, height: 8, borderRadius: 4, background: '#f04438', border: `2px solid ${dark ? '#fff' : '#101828'}` }} />}
              </span>
            );
          })}
        </div>
      </div>
    );
  else {
    const center = str(spec, 'centerAction');
    const half = Math.ceil(items.length / 2);
    const cells: ReactNode[] = items.map((label, i) => {
      const on = i === sel, c = on ? accent : dark ? '#98a2b3' : '#667085';
      return (
        <div key={label} data-m={on ? 'tab' : undefined} className="flex flex-1 flex-col items-center justify-center" style={{ gap: 3, color: c }}>
          <span className="relative">
            <Icon name={icons[i] ?? 'Circle'} size={22} strokeWidth={on ? 2.3 : 1.8} fill={fillFor(icons[i], on, c)} />
            {badgeEl(i, 'web')}
          </span>
          <span style={{ fontSize: 11, fontWeight: on ? 600 : 500 }}>{label}</span>
        </div>
      );
    });
    if (center)
      cells.splice(half, 0, (
        <div key="center" className="flex flex-1 items-center justify-center">
          <span data-m="action" className="grid place-items-center" style={{ width: 52, height: 40, borderRadius: 12, background: str(spec, 'centerBg', accent), color: '#fff', boxShadow: `0 6px 16px ${alpha(str(spec, 'centerBg', accent), 0.35)}` }}>
            <Icon name={center} size={24} strokeWidth={2.4} />
          </span>
        </div>
      ));
    bar = (
      <div data-m="tab-bar" className="absolute inset-x-0 bottom-0 z-10 flex flex-col" style={{ background: dark ? '#0b0b0f' : '#fff', borderTop: `1px solid ${dark ? '#1f2430' : LINE}` }}>
        <div className="flex" style={{ height: 60 }}>{cells}</div>
        <div style={{ height: 14 }} />
      </div>
    );
  }

  return (
    <Screen platform={platform} w={w} h={h} dark={dark} status={false} bg={dark ? (platform === 'android' ? '#141218' : platform === 'web' ? '#0b0b0f' : '#000') : undefined} radius={platform === 'web' ? 16 : 28}>
      {content}
      {style === 'ios' && ctx === 'music' && bool(spec, 'miniPlayer') && (
        <div data-m="mini-player" className="absolute z-10 flex items-center" style={{ left: 8, right: 8, bottom: 91, height: 58, padding: '0 14px 0 8px', gap: 12, borderRadius: 14, background: 'rgba(250,250,250,0.92)', backdropFilter: 'blur(20px)', boxShadow: '0 4px 18px rgba(0,0,0,0.12)' }}>
          <span className="overflow-hidden" style={{ width: 42, height: 42, borderRadius: 7 }}>
            <Scene name="city" />
          </span>
          <span className="flex-1 truncate" style={{ fontSize: 15, fontWeight: 500, color: '#000' }}>Midnight City Lights</span>
          <Icon name="Play" size={22} fill="#000" color="#000" />
          <Icon name="FastForward" size={24} fill="#000" color="#000" />
        </div>
      )}
      {bar}
    </Screen>
  );
}

/* ------------------------------------------------------------------ */
/* Toolbar                                                             */
/* ------------------------------------------------------------------ */

/**
 * Token grammar for toolbar items:  Icon · Icon:Label · ~Dropdown text · #11 (size stepper)
 */
function ToolToken({ t, on, color, activeBg, activeColor, size = 18 }: { t: string; on: boolean; color: string; activeBg: string; activeColor: string; size?: number }) {
  const base: CSSProperties = { height: 30, borderRadius: 6, color: on ? activeColor : color, background: on ? activeBg : undefined, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 4, flexShrink: 0 };
  if (t.startsWith('~'))
    return (
      <span style={{ ...base, padding: '0 6px 0 8px', fontSize: 13.5, fontWeight: 500 }}>
        {t.slice(1)}
        <Icon name="ChevronDown" size={14} />
      </span>
    );
  if (t.startsWith('#'))
    return (
      <span style={{ ...base, gap: 2 }}>
        <Icon name="Minus" size={15} />
        <span style={{ minWidth: 30, height: 24, borderRadius: 4, border: '1px solid #747775', display: 'grid', placeItems: 'center', fontSize: 13 }}>{t.slice(1)}</span>
        <Icon name="Plus" size={15} />
      </span>
    );
  if (t.includes(':')) {
    const [ic, label] = t.split(':');
    return (
      <span style={{ ...base, padding: '0 8px', fontSize: 13.5, fontWeight: 500 }}>
        <Icon name={ic} size={size - 2} />
        {label}
      </span>
    );
  }
  return (
    <span style={{ ...base, width: 30 }}>
      <Icon name={t} size={size} strokeWidth={t === 'Bold' ? 2.8 : 2} />
    </span>
  );
}

const EMAILS: [string, string, string, string, boolean][] = [
  ['Fernway Air', 'Your boarding pass — TP 1352 to Lisbon', 'Gate B32 · Boards 18:05 · Seat 14A. Add it to Wallet for quick access at security.', '9:41 AM', true],
  ['Halvio Bank', 'Your October statement is ready', 'Your balance on Oct 31 was $8,214.06. Two automatic payments are scheduled next week.', 'Yesterday', true],
  ['Priya Nair', 'Re: Offsite agenda', 'Love it — can we move the design workshop to Thursday morning so the London team can join?', 'Yesterday', false],
  ['Kitebase', 'Your weekly report', 'Signups up 18% week over week. Top channel: organic search.', 'Mon', false],
];
function MailList({ n = 3 }: { n?: number }) {
  return (
    <div className="flex flex-col">
      {EMAILS.slice(0, n).map(([from, subj, prev, time, unread]) => (
        <div key={subj} className="relative flex flex-col" style={{ padding: '10px 16px 10px 30px', gap: 1, borderBottom: `0.5px solid ${IOS_SEP}` }}>
          {unread && <span className="absolute" style={{ left: 11, top: 17, width: 10, height: 10, borderRadius: 5, background: IOS_BLUE }} />}
          <div className="flex items-center justify-between">
            <span style={{ fontSize: 17, fontWeight: 600, color: '#000' }}>{from}</span>
            <span className="flex items-center" style={{ fontSize: 15, color: IOS_GRAY, gap: 2 }}>
              {time}
              <Icon name="ChevronRight" size={15} strokeWidth={2.4} color="#c4c4c6" />
            </span>
          </div>
          <span className="truncate" style={{ fontSize: 15, color: '#000' }}>{subj}</span>
          <span style={{ fontSize: 15, color: IOS_GRAY, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{prev}</span>
        </div>
      ))}
    </div>
  );
}

const NOTES: [string, string, string?][] = [
  ['Lisbon packing', '☐ Adapter (Type F)\n☑ Linen shirts\n☐ Sunscreen SPF 50\n☐ Camera charger'],
  ['Wi-Fi at the loft', 'Network: Alfama-Loft-5G\nPassword: azulejo2026', '#fff8e1'],
  ['Gift ideas 🎁', 'Mom — ceramic tea set from the Feira da Ladra market', '#e8f5e9'],
  ['Book club · Nov', '“Tomorrow, and Tomorrow, and Tomorrow” — chapters 1–9'],
];

/**
 * kind: docs (fixed editor toolbar) · bubble (floating selection toolbar) · bulk (selection
 * actions) · ios-bottom (Mail / Safari) · ios-photo (photo editor) · m3-bottom (bottom app bar
 * + FAB) · m3-floating (floating toolbar)
 */
export function ToolbarR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-bottom' : platform === 'android' ? 'm3-bottom' : 'docs');
  const groups = pipes(spec, 'groups').map((g) => g.split(',').map((s) => s.trim()).filter(Boolean));
  const active = new Set(list(spec, 'active'));
  const accent = str(spec, 'accent', platform === 'ios' ? IOS_BLUE : platform === 'android' ? M.primary : '#3b5bdb');
  const w = num(spec, 'width', platform === 'web' ? 560 : 360);

  if (kind === 'docs' || kind === 'bubble') {
    const bubble = kind === 'bubble';
    const bar = (
      <div
        data-m="toolbar"
        role="toolbar"
        className="flex items-center"
        style={
          bubble
            ? { height: 40, padding: '0 5px', gap: 2, borderRadius: 10, background: '#fff', border: `1px solid ${LINE}`, boxShadow: '0 12px 28px -6px rgba(16,24,40,0.22), 0 4px 8px -4px rgba(16,24,40,0.08)' }
            : { height: 40, padding: '0 10px', gap: 2, borderRadius: 24, background: str(spec, 'barBg', '#edf2fa') }
        }
      >
        {groups.map((g, gi) => (
          <span key={gi} className="flex items-center" style={{ gap: 1 }}>
            {gi > 0 && <span style={{ width: 1, height: 20, background: bubble ? LINE : '#c7c7c7', margin: '0 5px' }} />}
            {g.map((t) => (
              <ToolToken key={t} t={t} on={active.has(t)} color={t.startsWith('Sparkles') ? '#7c3aed' : bubble ? '#344054' : '#444746'} activeBg={bubble ? '#eef2ff' : '#d3e3fd'} activeColor={bubble ? accent : '#0b57d0'} size={bubble ? 17 : 18} />
            ))}
          </span>
        ))}
      </div>
    );
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={{ width: w, height: num(spec, 'height', 300), borderRadius: 12, border: '1px solid #e4e7ec', background: bubble ? '#fff' : '#f9fbfd', fontFamily: PLATFORM_FONT.web }}>
        {!bubble && (
          <div className="flex flex-col" style={{ padding: '10px 12px 8px', gap: 8, background: '#f9fbfd' }}>
            <div className="flex items-center" style={{ gap: 10 }}>
              <span className="grid place-items-center" style={{ width: 28, height: 34, borderRadius: 4, background: '#4285f4', color: '#fff' }}>
                <Icon name="AlignLeft" size={16} strokeWidth={2.6} />
              </span>
              <div className="flex flex-1 flex-col" style={{ gap: 1 }}>
                <span className="flex items-center" style={{ fontSize: 16, color: '#1f1f1f', gap: 8 }}>
                  {str(spec, 'docTitle', 'Q4 Launch Plan')}
                  <Icon name="Star" size={15} color="#444746" />
                </span>
                <span style={{ fontSize: 13, color: '#444746', wordSpacing: 6 }}>File Edit View Insert Format Tools</span>
              </div>
              <span className="flex items-center" style={{ height: 36, padding: '0 16px', gap: 6, borderRadius: 18, background: '#c2e7ff', color: '#001d35', fontSize: 14, fontWeight: 500 }}>
                <Icon name="Lock" size={15} />
                Share
              </span>
            </div>
            {bar}
          </div>
        )}
        <div className="relative flex flex-1 flex-col" style={bubble ? { padding: '28px 36px' } : { margin: '6px 40px 0', padding: '28px 36px', background: '#fff', boxShadow: '0 1px 3px rgba(60,64,67,0.15)' }}>
          {bubble && (
            <div className="absolute z-10" style={{ left: 40, top: 70 }}>
              {bar}
            </div>
          )}
          <span style={{ fontSize: bubble ? 26 : 22, fontWeight: 700, color: INK, letterSpacing: -0.3 }}>{str(spec, 'heading', 'Launch timeline')}</span>
          <p style={{ fontSize: 15, lineHeight: 1.65, color: '#344054', marginTop: bubble ? 62 : 10 }}>
            {str(spec, 'before', 'Beta opens to the first 500 waitlist teams on ')}
            <span style={{ background: bubble ? '#b4d5fe' : undefined, fontWeight: bubble ? 400 : 700 }}>{str(spec, 'selection', 'Monday, November 3')}</span>
            {str(spec, 'after', '. Pricing goes live two weeks later, once onboarding completion is above 60% and support volume is stable.')}
          </p>
        </div>
      </div>
    );
  }

  if (kind === 'bulk') {
    const actions = list(spec, 'actions');
    const checked = list(spec, 'checked').map(Number);
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={{ width: w, height: num(spec, 'height', 380), borderRadius: 12, border: '1px solid #e4e7ec', background: '#fff', fontFamily: PLATFORM_FONT.web }}>
        <div className="flex items-center justify-between" style={{ height: 56, padding: '0 20px' }}>
          <span style={{ fontSize: 17, fontWeight: 700, color: INK }}>Invoices</span>
          <span className="flex items-center" style={{ gap: 8, fontSize: 13, color: '#344054' }}>
            <span className="flex items-center" style={{ gap: 6, height: 32, padding: '0 10px', borderRadius: 8, border: '1px solid #d0d5dd' }}>
              <Icon name="ListFilter" size={15} /> Filters
            </span>
          </span>
        </div>
        <InvoiceRows n={6} checked={checked} />
        <div className="absolute inset-x-0 flex justify-center" style={{ bottom: 18 }}>
          <div data-m="toolbar" role="toolbar" className="flex items-center" style={{ height: 48, padding: '0 6px 0 16px', gap: 4, borderRadius: 12, background: '#101828', color: '#fff', boxShadow: '0 18px 36px -8px rgba(16,24,40,0.45)' }}>
            <span style={{ fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap' }}>{str(spec, 'count', `${checked.length} selected`)}</span>
            <span style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.18)', margin: '0 8px' }} />
            {actions.map((a, i) => {
              const [ic, label] = a.split(':');
              const danger = bool(spec, 'dangerLast') && i === actions.length - 1;
              return (
                <span key={a} className="flex items-center" style={{ height: 36, padding: '0 10px', gap: 6, borderRadius: 8, fontSize: 13.5, fontWeight: 500, color: danger ? '#fda29b' : '#fff', whiteSpace: 'nowrap' }}>
                  <Icon name={ic} size={16} />
                  {label}
                </span>
              );
            })}
            <span className="grid place-items-center" style={{ width: 36, height: 36, color: '#98a2b3' }}>
              <Icon name="X" size={18} />
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-bottom') {
    const safari = str(spec, 'context', 'mail') === 'safari';
    const icons = list(spec, 'icons');
    const center = str(spec, 'centerTitle');
    return (
      <Screen platform="ios" w={w} h={num(spec, 'height', 560)}>
        {safari ? (
          <div className="flex flex-col">
            <div style={{ height: 210 }}>
              <Scene name="sunset" />
            </div>
            <div className="flex flex-col" style={{ padding: '16px 18px', gap: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#c2410c', letterSpacing: 0.8 }}>CITY GUIDE</span>
              <span style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.2, color: '#000', fontFamily: 'Georgia, serif' }}>48 hours in Lisbon: trams, tiles and pastéis</span>
              <span style={{ fontSize: 15, lineHeight: 1.5, color: '#3c3c43' }}>Start in Alfama before the crowds, ride Tram 28 to Estrela, and save sunset for the Miradouro da Senhora do Monte.</span>
            </div>
          </div>
        ) : (
          <div className="flex flex-col">
            <div className="flex items-center justify-between" style={{ height: 44, padding: '0 8px', color: IOS_BLUE, fontSize: 17 }}>
              <span className="flex items-center">
                <Icon name="ChevronLeft" size={28} strokeWidth={2.4} /> Mailboxes
              </span>
              <span style={{ padding: '0 8px' }}>Edit</span>
            </div>
            <span style={{ fontSize: 34, fontWeight: 700, color: '#000', padding: '0 16px 6px', letterSpacing: 0.4 }}>Inbox</span>
            <MailList n={4} />
          </div>
        )}
        <div data-m="toolbar" className="absolute inset-x-0 bottom-0 z-10 flex flex-col" style={{ background: 'rgba(249,249,249,0.94)', backdropFilter: 'blur(20px) saturate(180%)', borderTop: `0.5px solid rgba(0,0,0,0.22)` }}>
          {safari && (
            <div className="flex items-center" style={{ margin: '8px 12px 2px', height: 46, padding: '0 14px', gap: 10, borderRadius: 13, background: '#fff', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', fontSize: 17, color: '#000' }}>
              <span style={{ fontSize: 15, fontWeight: 500 }}>
                a<span style={{ fontSize: 19 }}>A</span>
              </span>
              <span className="flex flex-1 items-center justify-center" style={{ gap: 4 }}>
                <Icon name="Lock" size={13} color="#3c3c43" />
                {str(spec, 'address', 'lisboa.travel')}
              </span>
              <Icon name="RotateCw" size={18} color="#000" />
            </div>
          )}
          <div className="flex items-center" style={{ height: 44, padding: '0 16px', color: accent, justifyContent: center ? 'space-between' : 'space-around' }}>
            {center ? (
              <>
                <Icon name={icons[0] ?? 'ListFilter'} size={24} />
                <span className="flex flex-col items-center" style={{ fontSize: 11, color: '#000', lineHeight: 1.3 }}>
                  <span>{center}</span>
                  <span style={{ color: IOS_GRAY }}>{str(spec, 'centerSub')}</span>
                </span>
                <Icon name={icons[1] ?? 'SquarePen'} size={24} />
              </>
            ) : (
              icons.map((ic, i) => <Icon key={ic + i} name={ic} size={24} strokeWidth={1.9} color={i === 1 && bool(spec, 'forwardDisabled', true) ? '#bdbdc2' : accent} />)
            )}
          </div>
          <div style={{ height: 34 }} />
          <HomeIndicator />
        </div>
      </Screen>
    );
  }

  if (kind === 'ios-photo') {
    const tools = list(spec, 'tools');
    const toolLabels = list(spec, 'toolLabels');
    const tsel = num(spec, 'toolSelected', 1);
    const yellow = str(spec, 'accent', '#ffd60a');
    return (
      <Screen platform="ios" w={w} h={num(spec, 'height', 660)} bg="#000" dark>
        <div className="flex items-center justify-between" style={{ height: 44, padding: '0 16px', color: '#fff', fontSize: 17 }}>
          <span>Cancel</span>
          <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: 1, color: '#98989f' }}>{str(spec, 'mode', 'ADJUST')}</span>
          <span style={{ fontWeight: 600, color: yellow }}>Done</span>
        </div>
        <div style={{ margin: '10px 20px 0', height: 330, overflow: 'hidden' }}>
          <Scene name={str(spec, 'scene', 'ocean')} />
        </div>
        <div className="flex flex-col items-center" style={{ marginTop: 18, gap: 12 }}>
          <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: 0.8, color: '#98989f' }}>{(toolLabels[tsel] ?? 'Exposure').toUpperCase()}</span>
          <div data-m="toolbar" className="flex items-center" style={{ gap: 14 }}>
            {tools.map((ic, i) => {
              const on = i === tsel;
              return (
                <span key={ic} className="relative grid place-items-center" style={{ width: 46, height: 46, borderRadius: 23, border: `2px solid ${on ? yellow : '#3a3a3c'}`, color: on ? yellow : '#e5e5ea', background: on ? alpha(yellow, 0.08) : undefined }}>
                  {on ? <span style={{ fontSize: 15, fontWeight: 600 }}>{str(spec, 'value', '+24')}</span> : <Icon name={ic} size={20} />}
                </span>
              );
            })}
          </div>
          <div className="relative flex items-end" style={{ gap: 5, height: 20 }}>
            {Array.from({ length: 31 }, (_, i) => (
              <span key={i} style={{ width: 1.5, height: i % 5 === 0 ? 14 : 8, background: '#636366' }} />
            ))}
            <span className="absolute" style={{ left: '50%', bottom: 0, width: 2, height: 20, background: yellow, transform: 'translateX(-50%)' }} />
          </div>
        </div>
        <div className="absolute inset-x-0 flex items-center justify-around" style={{ bottom: 34, height: 54, padding: '0 50px' }}>
          {list(spec, 'tabs').map((ic, i) => (
            <Icon key={ic} name={ic} size={26} color={i === 0 ? yellow : '#e5e5ea'} />
          ))}
        </div>
        <HomeIndicator dark />
      </Screen>
    );
  }

  if (kind === 'm3-bottom') {
    const icons = list(spec, 'icons');
    return (
      <Screen platform="android" w={w} h={num(spec, 'height', 600)}>
        <div className="flex items-center" style={{ margin: '8px 16px 12px', height: 56, padding: '0 8px 0 16px', gap: 14, borderRadius: 28, background: M.sch, color: M.onVar, fontSize: 16 }}>
          <Icon name="Menu" size={24} color={M.onSurface} />
          <span className="flex-1">Search your notes</span>
          <Icon name="LayoutGrid" size={22} />
          <Face name="Ana Ribeiro" size={32} i={4} />
        </div>
        <div className="grid grid-cols-2" style={{ gap: 8, padding: '0 12px' }}>
          {NOTES.map(([t, b, bg]) => (
            <div key={t} className="flex flex-col" style={{ padding: '12px 14px', gap: 6, borderRadius: 12, border: bg ? 'none' : `1px solid ${M.outlineVar}`, background: bg ?? M.surface }}>
              <span style={{ fontSize: 15, fontWeight: 500, color: M.onSurface }}>{t}</span>
              <span style={{ fontSize: 13.5, lineHeight: 1.45, color: M.onVar, whiteSpace: 'pre-line' }}>{b}</span>
            </div>
          ))}
        </div>
        <div data-m="bottom-app-bar" className="absolute inset-x-0 bottom-0 flex flex-col" style={{ background: M.sc }}>
          <div className="flex items-center" style={{ height: 80, padding: '12px 16px 12px 4px' }}>
            {icons.map((ic) => (
              <span key={ic} className="grid place-items-center" style={{ width: 48, height: 48, color: M.onVar }}>
                <Icon name={ic} size={24} />
              </span>
            ))}
            <span className="flex-1" />
            <span data-m="fab" className="grid place-items-center" style={{ width: 56, height: 56, borderRadius: 16, background: M.primCont, color: M.onPrimCont, boxShadow: '0 1px 3px rgba(0,0,0,0.2), 0 4px 8px 3px rgba(0,0,0,0.08)' }}>
              <Icon name={str(spec, 'fab', 'Plus')} size={24} />
            </span>
          </div>
          <div className="grid place-items-center" style={{ height: 18 }}>
            <span style={{ width: 108, height: 4, borderRadius: 2, background: M.onSurface }} />
          </div>
        </div>
      </Screen>
    );
  }

  // m3-floating
  const icons = list(spec, 'icons');
  const isel = num(spec, 'selected', -1);
  const vibrant = bool(spec, 'vibrant');
  const ctx = str(spec, 'context', 'map');
  return (
    <Screen platform="android" w={w} h={num(spec, 'height', 600)} bg={ctx === 'photo' ? '#000' : undefined} dark={ctx === 'photo'}>
      {ctx === 'map' ? (
        <>
          <MapBg />
          <div className="relative z-10 flex items-center" style={{ margin: '6px 16px', height: 56, padding: '0 16px', gap: 14, borderRadius: 28, background: M.surface, boxShadow: '0 1px 3px rgba(0,0,0,0.2)', fontSize: 16, color: M.onVar }}>
            <Icon name="Search" size={22} color={M.onSurface} />
            <span className="flex-1">Search here</span>
            <Icon name="Mic" size={22} />
          </div>
          <span className="absolute z-10 grid place-items-center" style={{ left: 196, top: 250, width: 36, height: 36, borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)', background: '#ea4335', color: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,0.3)' }}>
            <span style={{ width: 12, height: 12, borderRadius: 6, background: '#fff' }} />
          </span>
        </>
      ) : ctx === 'photo' ? (
        <div className="absolute inset-0" style={{ top: 40, bottom: 120 }}>
          <Scene name={str(spec, 'scene', 'aurora')} />
        </div>
      ) : (
        <div className="flex flex-col" style={{ padding: '12px 20px', gap: 10 }}>
          <span style={{ fontSize: 28, color: M.onSurface }}>Trip budget</span>
          <span style={{ fontSize: 15, lineHeight: 1.6, color: M.onVar }}>Flights $1,180 · Loft (5 nights) $940 · Food & trams ≈ $420. Split three ways that is $846 each — Daniel already paid the deposit.</span>
        </div>
      )}
      <div className="absolute inset-x-0 z-10 flex items-center justify-center" style={{ bottom: 34, gap: 8 }}>
        <div data-m="toolbar" role="toolbar" className="flex items-center" style={{ height: 64, padding: '0 8px', gap: 4, borderRadius: 32, background: vibrant ? M.primCont : M.sc, boxShadow: '0 3px 6px rgba(0,0,0,0.12), 0 1px 3px rgba(0,0,0,0.18)' }}>
          {icons.map((ic, i) => {
            const on = i === isel;
            return (
              <span key={ic} className="grid place-items-center" style={{ width: 48, height: 48, borderRadius: on ? 16 : 24, background: on ? (vibrant ? M.primary : M.sec) : undefined, color: on ? (vibrant ? '#fff' : M.onSec) : vibrant ? M.onPrimCont : M.onVar }}>
                <Icon name={ic} size={24} />
              </span>
            );
          })}
        </div>
        {str(spec, 'fab') && (
          <span data-m="fab" className="grid place-items-center" style={{ width: 56, height: 56, borderRadius: 16, background: vibrant ? M.primary : M.primCont, color: vibrant ? '#fff' : M.onPrimCont, boxShadow: '0 3px 6px rgba(0,0,0,0.14), 0 1px 3px rgba(0,0,0,0.2)' }}>
            <Icon name={str(spec, 'fab')} size={24} />
          </span>
        )}
      </div>
      <span className="absolute left-1/2 z-10" style={{ bottom: 8, width: 108, height: 4, borderRadius: 2, transform: 'translateX(-50%)', background: ctx === 'photo' ? '#fff' : M.onSurface }} />
    </Screen>
  );
}

/* ------------------------------------------------------------------ */
/* Top navigation bar                                                  */
/* ------------------------------------------------------------------ */

const ITINERARY: [string, string, string][] = [
  ['Plane', 'TP 1352 · JFK → LIS', 'Fri, Oct 31 · Departs 18:05 · Seat 14A'],
  ['BedDouble', 'Alfama Rooftop Loft', '5 nights · Check-in from 15:00'],
  ['TramFront', 'Tram 28 & Alfama walking tour', 'Sat, Nov 1 · 10:00 · 3 tickets'],
  ['UtensilsCrossed', 'Dinner at Taberna da Rua', 'Sat, Nov 1 · 20:30 · Table for 3'],
  ['Sailboat', 'Sunset cruise on the Tagus', 'Sun, Nov 2 · 17:45'],
];
function ItinList({ n = 4 }: { n?: number }) {
  return (
    <div className="flex flex-col" style={{ paddingTop: 4 }}>
      {ITINERARY.slice(0, n).map(([ic, t, s]) => (
        <div key={t} className="flex items-center" style={{ minHeight: 72, padding: '8px 24px 8px 16px', gap: 16 }}>
          <span className="grid shrink-0 place-items-center" style={{ width: 40, height: 40, borderRadius: 20, background: M.primCont, color: M.onPrimCont }}>
            <Icon name={ic} size={20} />
          </span>
          <div className="flex min-w-0 flex-col" style={{ gap: 2 }}>
            <span className="truncate" style={{ fontSize: 16, color: M.onSurface }}>{t}</span>
            <span className="truncate" style={{ fontSize: 14, color: M.onVar }}>{s}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function IosRow({ label, value, icon, iconBg, last }: { label: string; value?: string; icon?: string; iconBg?: string; last?: boolean }) {
  return (
    <div className="flex items-center" style={{ minHeight: 44, paddingLeft: 16, gap: 12 }}>
      {icon && (
        <span className="grid shrink-0 place-items-center" style={{ width: 29, height: 29, borderRadius: 7, background: iconBg, color: '#fff' }}>
          <Icon name={icon} size={17} strokeWidth={2.2} />
        </span>
      )}
      <div className="flex flex-1 items-center" style={{ minHeight: 44, paddingRight: 14, gap: 6, borderBottom: last ? undefined : `0.5px solid ${IOS_SEP}` }}>
        <span className="flex-1" style={{ fontSize: 17, color: '#000' }}>{label}</span>
        {value && <span style={{ fontSize: 17, color: IOS_GRAY }}>{value}</span>}
        <Icon name="ChevronRight" size={17} color="#c4c4c6" strokeWidth={2.6} />
      </div>
    </div>
  );
}

/**
 * kind: web-app · web-marketing · web-mobile · ios-inline · ios-large · ios-glass · m3-small ·
 * m3-center · m3-large (size: medium | large)
 */
export function TopNavR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-inline' : platform === 'android' ? 'm3-small' : 'web-app');
  const accent = str(spec, 'accent', platform === 'ios' ? IOS_BLUE : platform === 'android' ? M.primary : '#3b5bdb');
  const title = str(spec, 'title', 'Title');
  const links = list(spec, 'links');
  const activeLink = num(spec, 'active', 0);
  const actions = list(spec, 'actions');

  if (kind === 'web-app')
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={{ width: num(spec, 'width', 560), borderRadius: 12, border: '1px solid #e4e7ec', background: '#fff', fontFamily: PLATFORM_FONT.web }}>
        <header data-m="header" className="flex items-center" style={{ height: num(spec, 'height', 60), padding: '0 16px 0 20px', gap: 18, borderBottom: `1px solid ${LINE}` }}>
          <span className="flex items-center" style={{ gap: 8 }}>
            <Mark shape={str(spec, 'mark', 'kite')} size={24} color={accent} />
            <span style={{ fontSize: 15, fontWeight: 700, color: INK }}>{str(spec, 'brand', 'Atlas')}</span>
          </span>
          <nav className="flex items-center self-stretch" style={{ gap: 2 }}>
            {links.map((l, i) => (
              <span key={l} className="relative flex items-center" style={{ padding: '0 9px', fontSize: 14, fontWeight: i === activeLink ? 600 : 500, color: i === activeLink ? INK : SUB }}>
                {l}
                {i === activeLink && <span data-m="active" className="absolute" style={{ left: 9, right: 9, bottom: -1, height: 2, borderRadius: 1, background: accent }} />}
              </span>
            ))}
          </nav>
          <span className="flex-1" />
          <span data-m="search" className="flex items-center" style={{ width: 150, height: 34, padding: '0 6px 0 10px', gap: 6, borderRadius: 8, border: '1px solid #d0d5dd', fontSize: 13.5, color: '#98a2b3' }}>
            <Icon name="Search" size={15} color="#667085" />
            <span className="flex-1">Search</span>
            <span style={{ padding: '1px 5px', borderRadius: 4, border: `1px solid ${LINE}`, fontSize: 11, fontWeight: 600, color: SUB }}>⌘K</span>
          </span>
          <span className="relative" style={{ color: '#475467' }}>
            <Icon name="Bell" size={20} />
            <span className="absolute" style={{ top: -1, right: 0, width: 8, height: 8, borderRadius: 4, background: '#f04438', border: '1.5px solid #fff' }} />
          </span>
          <Face name="Leah Park" size={32} i={1} />
        </header>
        <div className="flex flex-col" style={{ padding: '18px 20px 20px', gap: 14, background: '#fcfcfd' }}>
          <div className="flex items-end justify-between">
            <div className="flex flex-col" style={{ gap: 2 }}>
              <span style={{ fontSize: 20, fontWeight: 700, color: INK }}>{links[activeLink] ?? 'Trips'}</span>
              <span style={{ fontSize: 13.5, color: SUB }}>3 upcoming · 12 travellers · $18,420 committed</span>
            </div>
          </div>
          <div className="grid grid-cols-3" style={{ gap: 12 }}>
            {[
              ['ocean', 'Lisbon offsite', 'Oct 31 – Nov 6'],
              ['mountains', 'Dolomites retreat', 'Jun 12 – 19'],
              ['city', 'Tokyo sales trip', 'Feb 3 – 9'],
            ].map(([s, t, d]) => (
              <div key={t} className="flex flex-col overflow-hidden" style={{ borderRadius: 10, border: `1px solid ${LINE}`, background: '#fff' }}>
                <div style={{ height: 62 }}>
                  <Scene name={s} />
                </div>
                <span style={{ padding: '8px 10px 0', fontSize: 13.5, fontWeight: 600, color: INK }}>{t}</span>
                <span style={{ padding: '0 10px 10px', fontSize: 12, color: SUB }}>{d}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );

  if (kind === 'web-marketing') {
    const dark = bool(spec, 'dark');
    const fg = dark ? '#fff' : INK, sub = dark ? 'rgba(255,255,255,0.68)' : '#475467';
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={{ width: num(spec, 'width', 560), borderRadius: 12, border: `1px solid ${dark ? '#1f2430' : '#e4e7ec'}`, background: dark ? 'radial-gradient(120% 90% at 50% 0%, #2a2470 0%, #0b0b14 60%)' : 'radial-gradient(110% 80% at 50% 0%, #e0e7ff 0%, #ffffff 65%)', fontFamily: PLATFORM_FONT.web }}>
        <header data-m="header" className="flex items-center" style={{ height: 64, padding: '0 16px 0 20px', gap: 14, whiteSpace: 'nowrap' }}>
          <span className="flex items-center" style={{ gap: 8 }}>
            <Mark shape={str(spec, 'mark', 'leaf')} size={24} color={accent} color2={dark ? '#0b0b14' : '#fff'} />
            <span style={{ fontSize: 16, fontWeight: 700, color: fg, letterSpacing: -0.2 }}>{str(spec, 'brand', 'Fernway')}</span>
          </span>
          <nav className="flex items-center" style={{ gap: 14 }}>
            {/* four links at most: the CTA must never be pushed off the bar */}
            {links.slice(0, 4).map((l) => (
              <span key={l} className="flex items-center" style={{ gap: 3, fontSize: 14, fontWeight: 500, color: sub }}>
                {l.replace('▾', '').trim()}
                {l.includes('▾') && <Icon name="ChevronDown" size={14} />}
              </span>
            ))}
          </nav>
          <span className="flex-1" />
          <span style={{ fontSize: 14, fontWeight: 500, color: fg, flexShrink: 0 }}>Sign in</span>
          <span data-m="cta" className="flex items-center" style={{ height: 36, padding: '0 14px', borderRadius: 18, background: dark ? '#fff' : accent, color: dark ? '#0b0b14' : '#fff', fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap' }}>
            {str(spec, 'cta', 'Start free trial')}
          </span>
        </header>
        <div className="flex flex-col items-center" style={{ padding: '30px 40px 38px', gap: 12, textAlign: 'center' }}>
          <span className="flex items-center" style={{ gap: 6, padding: '4px 10px 4px 4px', borderRadius: 999, background: dark ? 'rgba(255,255,255,0.08)' : '#fff', border: `1px solid ${dark ? 'rgba(255,255,255,0.12)' : LINE}`, fontSize: 12.5, color: sub }}>
            <span style={{ padding: '1px 8px', borderRadius: 999, background: accent, color: '#fff', fontWeight: 600 }}>New</span>
            {str(spec, 'pill', 'Receipts now match themselves')}
            <Icon name="ArrowRight" size={13} />
          </span>
          <span style={{ fontSize: 32, fontWeight: 700, lineHeight: 1.15, letterSpacing: -0.8, color: fg }}>{str(spec, 'headline', 'Expense reports that write themselves.')}</span>
          <span style={{ fontSize: 15, lineHeight: 1.55, color: sub, maxWidth: 400 }}>{str(spec, 'sub', 'Snap a receipt, we do the rest — categorised, policy-checked and synced to your books.')}</span>
        </div>
      </div>
    );
  }

  if (kind === 'web-mobile')
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={{ width: num(spec, 'width', 375), borderRadius: 16, border: '1px solid #e4e7ec', background: '#fff', fontFamily: PLATFORM_FONT.web }}>
        {str(spec, 'announcement') && <div style={{ padding: '8px 16px', background: '#101828', color: '#fff', fontSize: 12.5, fontWeight: 500, textAlign: 'center' }}>{str(spec, 'announcement')}</div>}
        <header data-m="header" className="flex items-center" style={{ height: 56, padding: '0 8px', borderBottom: `1px solid ${LINE}` }}>
          <span className="grid place-items-center" style={{ width: 44, height: 44, color: INK }} aria-label="Menu">
            <Icon name="Menu" size={22} />
          </span>
          <span className="flex-1 text-center" style={{ fontSize: 18, fontWeight: 800, letterSpacing: 3, color: INK }}>{str(spec, 'brand', 'FERNWAY')}</span>
          <span className="grid place-items-center" style={{ width: 44, height: 44, color: INK }}>
            <Icon name="Search" size={21} />
          </span>
          <span className="relative grid place-items-center" style={{ width: 44, height: 44, color: INK }}>
            <Icon name="ShoppingBag" size={21} />
            <span className="absolute grid place-items-center" style={{ top: 7, right: 6, minWidth: 16, height: 16, borderRadius: 8, background: accent, color: '#fff', fontSize: 10, fontWeight: 700 }}>{str(spec, 'cart', '2')}</span>
          </span>
        </header>
        <div className="relative" style={{ height: 230 }}>
          <Scene name="desert" />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.55), transparent 60%)' }} />
          <div className="absolute flex flex-col" style={{ left: 18, bottom: 18, gap: 8, color: '#fff' }}>
            <span style={{ fontSize: 24, fontWeight: 700 }}>The Autumn Linen Edit</span>
            <span style={{ alignSelf: 'flex-start', padding: '8px 16px', background: '#fff', color: INK, fontSize: 14, fontWeight: 600, borderRadius: 999 }}>Shop now</span>
          </div>
        </div>
      </div>
    );

  if (kind === 'ios-inline') {
    const back = str(spec, 'back', 'Settings');
    const right = str(spec, 'right');
    return (
      <Screen platform="ios" w={num(spec, 'width', 360)} h={num(spec, 'height', 470)} bg={IOS_BG}>
        <div data-m="nav-bar" className="relative flex items-center justify-between" style={{ height: 44, padding: '0 8px', background: bool(spec, 'scrolled') ? 'rgba(249,249,249,0.94)' : IOS_BG, borderBottom: bool(spec, 'scrolled') ? '0.5px solid rgba(0,0,0,0.22)' : undefined, color: accent, fontSize: 17 }}>
          <span className="flex items-center" style={{ gap: 0 }}>
            <Icon name="ChevronLeft" size={28} strokeWidth={2.4} />
            {back}
          </span>
          <span className="absolute left-1/2" style={{ transform: 'translateX(-50%)', fontWeight: 600, color: '#000' }}>{title}</span>
          <span style={{ padding: '0 8px', fontWeight: right === 'Done' ? 600 : 400 }}>{right}</span>
        </div>
        <div className="flex flex-col" style={{ padding: '18px 16px', gap: 6 }}>
          <div className="overflow-hidden" style={{ borderRadius: 10, background: '#fff' }}>
            <IosRow label="Show Previews" value="When Unlocked" />
            <IosRow label="Screen Sharing" value="Off" />
            <IosRow label="Scheduled Summary" value="8:00 AM" last />
          </div>
          <span style={{ fontSize: 13, color: '#6d6d72', padding: '16px 16px 2px' }}>NOTIFICATION STYLE</span>
          <div className="overflow-hidden" style={{ borderRadius: 10, background: '#fff' }}>
            <IosRow label="Calendar" value="Banners" icon="Calendar" iconBg="#ff3b30" />
            <IosRow label="Fernway" value="Immediate" icon="Plane" iconBg="#0a84ff" />
            <IosRow label="Halvio Bank" value="Off" icon="Landmark" iconBg="#30b158" last />
          </div>
        </div>
      </Screen>
    );
  }

  if (kind === 'ios-large')
    return (
      <Screen platform="ios" w={num(spec, 'width', 360)} h={num(spec, 'height', 560)}>
        <div data-m="nav-bar" className="flex flex-col">
          <div className="flex items-center justify-between" style={{ height: 44, padding: '0 16px', color: accent, fontSize: 17 }}>
            <span>{str(spec, 'left', 'Edit')}</span>
            <span className="flex items-center" style={{ gap: 20 }}>
              {actions.map((a) => (
                <Icon key={a} name={a} size={23} />
              ))}
            </span>
          </div>
          <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: 0.4, color: '#000', padding: '2px 16px 8px' }}>{title}</span>
          <div data-m="search" className="flex items-center" style={{ margin: '0 16px 8px', height: 36, padding: '0 8px', gap: 6, borderRadius: 10, background: 'rgba(118,118,128,0.12)', color: IOS_GRAY, fontSize: 17 }}>
            <Icon name="Search" size={17} strokeWidth={2.4} />
            <span className="flex-1">{str(spec, 'placeholder', 'Search')}</span>
            <Icon name="Mic" size={17} />
          </div>
        </div>
        <ChatList platform="ios" n={5} />
      </Screen>
    );

  if (kind === 'ios-glass')
    return (
      <Screen platform="ios" w={num(spec, 'width', 360)} h={num(spec, 'height', 600)} dark style={{ border: '1px solid #e4e7ec' }}>
        <div className="absolute inset-x-0 top-0" style={{ height: 340 }}>
          <Scene name={str(spec, 'scene', 'city')} />
        </div>
        <div data-m="nav-bar" className="relative z-10 flex items-center justify-between" style={{ height: 52, padding: '0 16px' }}>
          <span className="grid place-items-center" style={{ ...glass(), width: 44, height: 44, borderRadius: 22, color: '#000' }}>
            <Icon name="ChevronLeft" size={24} strokeWidth={2.4} />
          </span>
          <span className="flex items-center" style={{ ...glass(), height: 44, padding: '0 14px', gap: 22, borderRadius: 22, color: '#000' }}>
            {actions.map((a) => (
              <Icon key={a} name={a} size={21} strokeWidth={2.1} />
            ))}
          </span>
        </div>
        <div className="absolute inset-x-0 bottom-0 flex flex-col" style={{ top: 312, padding: '20px 20px 0', gap: 6, background: '#fff', borderRadius: '22px 22px 0 0' }}>
          <span style={{ fontSize: 26, fontWeight: 700, color: '#000', letterSpacing: -0.3 }}>{title}</span>
          <span style={{ fontSize: 15, color: '#3c3c43' }}>{str(spec, 'subtitle', 'Entire loft · 2 guests · 1 bedroom · 1 bath')}</span>
          <span className="flex items-center" style={{ gap: 4, fontSize: 15, color: '#000', fontWeight: 600 }}>
            <Icon name="Star" size={15} fill="#000" /> 4.92 <span style={{ fontWeight: 400, color: IOS_GRAY }}>· 318 reviews · Alfama, Lisbon</span>
          </span>
          <div className="absolute inset-x-0 flex items-center justify-between" style={{ bottom: 34, padding: '12px 20px', borderTop: `0.5px solid ${IOS_SEP}` }}>
            <span className="flex flex-col">
              <span style={{ fontSize: 17, fontWeight: 600, color: '#000' }}>$186 night</span>
              <span style={{ fontSize: 13, color: IOS_GRAY }}>Oct 31 – Nov 5</span>
            </span>
            <span style={{ height: 50, padding: '0 28px', borderRadius: 25, background: accent, color: '#fff', fontSize: 17, fontWeight: 600, display: 'grid', placeItems: 'center' }}>Reserve</span>
          </div>
        </div>
        <HomeIndicator />
      </Screen>
    );

  // Android M3 top app bars
  const scrolled = bool(spec, 'scrolled');
  const barBg = scrolled ? M.sc : M.surface;
  const nav = str(spec, 'navIcon', 'ArrowLeft');
  const iconBtn = (name: string, key?: string) => (
    <span key={key} className="grid place-items-center" style={{ width: 48, height: 48, color: name === nav ? M.onSurface : M.onVar }}>
      <Icon name={name} size={24} />
    </span>
  );
  let bar: ReactNode;
  if (kind === 'm3-center')
    bar = (
      <div className="flex items-center" style={{ height: 64, padding: '0 4px', background: barBg }}>
        {iconBtn(nav)}
        <span className="flex-1 text-center" style={{ fontSize: 22, color: M.onSurface }}>{title}</span>
        {bool(spec, 'avatar') ? (
          <span className="grid place-items-center" style={{ width: 48, height: 48 }}>
            <Face name="Ana Ribeiro" size={32} i={4} />
          </span>
        ) : (
          iconBtn(actions[0] ?? 'Search')
        )}
      </div>
    );
  else if (kind === 'm3-large') {
    const large = str(spec, 'size', 'large') === 'large';
    bar = (
      <div className="flex flex-col" style={{ height: large ? 152 : 112, background: barBg }}>
        <div className="flex items-center" style={{ height: 64, padding: '0 4px' }}>
          {iconBtn(nav)}
          <span className="flex-1" />
          {actions.map((a) => iconBtn(a, a))}
        </div>
        <div className="flex flex-col" style={{ padding: `0 16px ${large ? 28 : 20}px`, marginTop: 'auto', gap: 2 }}>
          <span style={{ fontSize: large ? 28 : 24, lineHeight: large ? '36px' : '32px', color: M.onSurface }}>{title}</span>
          {str(spec, 'subtitle') && <span style={{ fontSize: 14, color: M.onVar }}>{str(spec, 'subtitle')}</span>}
        </div>
      </div>
    );
  } else
    bar = (
      <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 0, background: barBg }}>
        {iconBtn(nav)}
        <span className="flex-1 truncate" style={{ fontSize: 22, color: M.onSurface, paddingLeft: 4 }}>{title}</span>
        {actions.map((a) => iconBtn(a, a))}
      </div>
    );
  return (
    <Screen platform="android" w={num(spec, 'width', 360)} h={num(spec, 'height', 480)} bg={M.surface} style={{ paddingTop: 0 }}>
      <div data-m="top-app-bar" style={{ background: barBg, marginTop: -28, paddingTop: 28 }}>
        {bar}
      </div>
      {kind === 'm3-center' ? <Tiles platform="android" title="Upcoming trips" items={TILESETS.trips[1]} /> : <ItinList n={kind === 'm3-large' ? 4 : 5} />}
    </Screen>
  );
}

/* ------------------------------------------------------------------ */
/* Action sheet                                                        */
/* ------------------------------------------------------------------ */

function Backdrop({ platform, ctx }: { platform: Platform; ctx: string }) {
  if (ctx === 'photo')
    return (
      <div className="absolute inset-0 flex flex-col" style={{ background: '#fff' }}>
        <div style={{ height: 46 }} />
        <div className="flex items-center justify-between" style={{ height: 44, padding: '0 8px', color: IOS_BLUE, fontSize: 17 }}>
          <span className="flex items-center">
            <Icon name="ChevronLeft" size={28} strokeWidth={2.4} /> All Photos
          </span>
          <span className="flex flex-col items-center" style={{ color: '#000', lineHeight: 1.15 }}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>Today</span>
            <span style={{ fontSize: 12 }}>9:41 AM</span>
          </span>
          <span style={{ padding: '0 8px' }}>Edit</span>
        </div>
        <div className="flex-1">
          <Scene name="sunset" />
        </div>
        <div style={{ height: 120 }} />
      </div>
    );
  if (ctx === 'map')
    return (
      <div className="absolute inset-0">
        <MapBg />
      </div>
    );
  if (ctx === 'product')
    return (
      <div className="absolute inset-0">
        <ProductPage />
      </div>
    );
  const and = platform === 'android';
  const head = and ? (
    <div className="flex items-center" style={{ height: 64, padding: '0 16px', fontSize: 22, color: M.onSurface }}>
      {ctx === 'files' ? 'Recent files' : 'Messages'}
    </div>
  ) : (
    <div className="flex flex-col" style={{ padding: '0 16px 6px' }}>
      <div className="flex justify-end" style={{ height: 44, alignItems: 'center', color: IOS_BLUE }}>
        <Icon name="SquarePen" size={22} />
      </div>
      <span style={{ fontSize: 34, fontWeight: 700, color: '#000' }}>{ctx === 'files' ? 'Recents' : 'Messages'}</span>
    </div>
  );
  return (
    <div className="absolute inset-0 flex flex-col" style={{ paddingTop: and ? 28 : 46, background: and ? M.surface : '#fff' }}>
      {head}
      {ctx === 'files' ? <FileList platform={platform} /> : <ChatList platform={platform} n={6} />}
    </div>
  );
}

const APP_TILES: Record<string, [string, string]> = {
  Messages: ['linear-gradient(#5bf675,#0cbd2a)', 'MessageCircle'],
  Mail: ['linear-gradient(#1e9bff,#1462f3)', 'Mail'],
  Notes: ['linear-gradient(#fff 0 26%, #fde047 26%)', 'NotebookPen'],
  Reminders: ['#fff', 'ListTodo'],
  Freeform: ['#fff', 'PenTool'],
  Email: ['#e8f0fe', 'Mail'],
  Drive: ['#e6f4ea', 'HardDrive'],
  'Quick Share': ['#d3e3fd', 'Share'],
  Chat: ['#e6f4ea', 'MessageSquare'],
  Keep: ['#fef7e0', 'Lightbulb'],
  Print: ['#f1f3f4', 'Printer'],
  Bluetooth: ['#e8f0fe', 'Bluetooth'],
};

/** kind: ios-action · ios-share · m3-menu · m3-share · web-list · web-inset · web-share */
export function ActionSheetR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-action' : platform === 'android' ? 'm3-menu' : 'web-list');
  const ctx = str(spec, 'context', platform === 'web' ? 'product' : 'chats');
  const options = pipes(spec, 'options');
  const icons = list(spec, 'icons');
  const destructive = num(spec, 'destructive', -1);
  const title = str(spec, 'title');
  const message = str(spec, 'message');
  const accent = str(spec, 'accent', platform === 'ios' ? IOS_BLUE : platform === 'android' ? M.primary : '#3b5bdb');
  const w = num(spec, 'width', platform === 'web' ? 375 : 360);
  const h = num(spec, 'height', 640);

  let sheet: ReactNode;
  if (kind === 'ios-action' || kind === 'web-inset') {
    const web = kind === 'web-inset';
    const red = web ? '#d92d20' : IOS_RED;
    sheet = (
      <div className="absolute inset-x-0 bottom-0 z-30 flex flex-col" style={{ padding: web ? '0 10px 14px' : '0 8px 34px', gap: 8 }}>
        <div data-m="sheet" role="dialog" aria-label={title || 'Actions'} className="overflow-hidden" style={{ borderRadius: web ? 16 : 13, background: web ? '#fff' : 'rgba(250,250,250,0.84)', backdropFilter: web ? undefined : 'blur(20px) saturate(180%)' }}>
          {(title || message) && (
            <div className="flex flex-col items-center" style={{ padding: web ? '18px 20px 16px' : '14px 16px', gap: 4, textAlign: 'center', borderBottom: `${web ? 1 : 0.5}px solid ${web ? LINE : IOS_SEP}` }}>
              {title && <span style={{ fontSize: web ? 16 : 13, fontWeight: 600, color: web ? INK : '#8a8a8e' }}>{title}</span>}
              {message && <span style={{ fontSize: web ? 14 : 13, lineHeight: 1.4, color: web ? SUB : '#8a8a8e' }}>{message}</span>}
            </div>
          )}
          {options.map((o, i) => (
            <div key={o} className="grid place-items-center" style={{ height: web ? 52 : 57, fontSize: web ? 16 : 20, fontWeight: web ? (i === destructive ? 600 : 500) : 400, color: i === destructive ? red : web ? INK : accent, borderTop: i ? `${web ? 1 : 0.5}px solid ${web ? LINE : IOS_SEP}` : undefined }}>
              {o}
            </div>
          ))}
        </div>
        <div className="grid place-items-center" style={{ height: web ? 52 : 57, borderRadius: web ? 16 : 13, background: '#fff', fontSize: web ? 16 : 20, fontWeight: 600, color: web ? INK : accent }}>
          {str(spec, 'cancel', 'Cancel')}
        </div>
        {!web && <HomeIndicator />}
      </div>
    );
  } else if (kind === 'ios-share') {
    const people = list(spec, 'people');
    const apps = list(spec, 'apps');
    sheet = (
      <div data-m="sheet" role="dialog" aria-label="Share" className="absolute inset-x-0 bottom-0 z-30 flex flex-col" style={{ top: 150, borderRadius: '14px 14px 0 0', background: IOS_BG, padding: '16px 0 0' }}>
        <div className="flex items-center" style={{ padding: '0 16px 14px', gap: 12, borderBottom: `0.5px solid ${IOS_SEP}` }}>
          <span className="overflow-hidden" style={{ width: 52, height: 52, borderRadius: 9 }}>
            <Scene name={str(spec, 'scene', 'city')} />
          </span>
          <div className="flex flex-1 flex-col" style={{ gap: 1 }}>
            <span style={{ fontSize: 15, fontWeight: 600, color: '#000' }}>{title || 'Alfama Rooftop Loft'}</span>
            <span style={{ fontSize: 13, color: IOS_GRAY }}>{message || 'fernway.com'}</span>
            <span className="flex items-center" style={{ fontSize: 13, color: accent }}>
              Options <Icon name="ChevronRight" size={13} strokeWidth={2.6} />
            </span>
          </div>
          <span className="grid place-items-center" style={{ width: 30, height: 30, borderRadius: 15, background: 'rgba(118,118,128,0.14)', color: '#8a8a8e' }}>
            <Icon name="X" size={15} strokeWidth={3} />
          </span>
        </div>
        <div className="flex" style={{ padding: '16px 12px 12px', gap: 16, borderBottom: `0.5px solid ${IOS_SEP}` }}>
          {people.map((p, i) => (
            <div key={p} className="flex flex-col items-center" style={{ gap: 5, width: 66 }}>
              <span className="relative">
                <Face name={p} size={62} i={i} />
                {i === 0 && (
                  <span className="absolute grid place-items-center" style={{ right: -2, bottom: -2, width: 22, height: 22, borderRadius: 11, background: IOS_BLUE, border: `2px solid ${IOS_BG}`, color: '#fff' }}>
                    <Icon name="Wifi" size={12} strokeWidth={3} />
                  </span>
                )}
              </span>
              <span className="truncate" style={{ fontSize: 11, color: '#000', maxWidth: 66, textAlign: 'center' }}>{p}</span>
            </div>
          ))}
        </div>
        <div className="flex" style={{ padding: '14px 12px', gap: 16 }}>
          {apps.map((a) => {
            const [bg, ic] = APP_TILES[a] ?? ['#fff', 'AppWindow'];
            return (
              <div key={a} className="flex flex-col items-center" style={{ gap: 5, width: 66 }}>
                <span className="grid place-items-center" style={{ width: 62, height: 62, borderRadius: 62 * 0.2237, background: bg, color: bg === '#fff' || a === 'Notes' ? '#f59e0b' : '#fff', boxShadow: 'inset 0 0 0 0.5px rgba(0,0,0,0.08)' }}>
                  <Icon name={ic} size={30} fill={a === 'Messages' ? '#fff' : 'none'} strokeWidth={a === 'Messages' ? 1 : 2} />
                </span>
                <span style={{ fontSize: 11, color: '#000' }}>{a}</span>
              </div>
            );
          })}
        </div>
        <div className="overflow-hidden" style={{ margin: '0 16px', borderRadius: 10, background: '#fff' }}>
          {options.map((o, i) => (
            <div key={o} className="flex items-center justify-between" style={{ height: 46, padding: '0 16px', fontSize: 17, color: '#000', borderTop: i ? `0.5px solid ${IOS_SEP}` : undefined }}>
              {o}
              <Icon name={icons[i] ?? 'Circle'} size={21} color="#000" />
            </div>
          ))}
        </div>
        <HomeIndicator />
      </div>
    );
  } else if (kind === 'm3-menu' || kind === 'm3-share') {
    const share = kind === 'm3-share';
    sheet = (
      <div data-m="sheet" role="dialog" aria-label={title || 'Options'} className="absolute inset-x-0 bottom-0 z-30 flex flex-col" style={{ borderRadius: '28px 28px 0 0', background: M.scl, paddingBottom: 18 }}>
        <div className="grid place-items-center" style={{ height: 36 }}>
          <span data-m="handle" style={{ width: 32, height: 4, borderRadius: 2, background: M.onVar, opacity: 0.4 }} />
        </div>
        {title && (
          <div className="flex items-center" style={{ padding: share ? '0 24px 16px' : '4px 24px 16px', gap: 16, borderBottom: share ? undefined : `1px solid ${M.outlineVar}` }}>
            <span className="grid shrink-0 place-items-center overflow-hidden" style={{ width: 48, height: 48, borderRadius: 12, background: alpha('#e5484d', 0.12), color: '#e5484d' }}>
              {str(spec, 'thumb') ? <Scene name={str(spec, 'thumb')} /> : <Icon name={str(spec, 'headerIcon', 'FileText')} size={24} />}
            </span>
            <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
              <span className="truncate" style={{ fontSize: 16, fontWeight: 500, color: M.onSurface }}>{title}</span>
              <span style={{ fontSize: 14, color: M.onVar }}>{message}</span>
            </div>
          </div>
        )}
        {share ? (
          <>
            <div className="flex" style={{ padding: '0 24px 14px', gap: 8 }}>
              {['Copy:Copy', 'Pencil:Edit', 'Link:Copy link'].map((c) => {
                const [ic, l] = c.split(':');
                return (
                  <span key={c} className="flex items-center" style={{ height: 32, padding: '0 14px 0 10px', gap: 8, borderRadius: 8, border: `1px solid ${M.outlineVar}`, fontSize: 14, fontWeight: 500, color: M.onVar }}>
                    <Icon name={ic} size={16} color={M.primary} />
                    {l}
                  </span>
                );
              })}
            </div>
            <div className="grid grid-cols-4" style={{ padding: '6px 12px 12px', rowGap: 16, borderBottom: `1px solid ${M.outlineVar}` }}>
              {list(spec, 'people').map((p, i) => (
                <div key={p} className="flex flex-col items-center" style={{ gap: 6 }}>
                  <span className="relative">
                    <Face name={p} size={56} i={i + 2} />
                    <span className="absolute grid place-items-center" style={{ right: -2, bottom: -2, width: 22, height: 22, borderRadius: 11, background: '#fff', color: '#1a73e8', boxShadow: '0 1px 2px rgba(0,0,0,0.2)' }}>
                      <Icon name="MessageSquare" size={12} fill="#1a73e8" />
                    </span>
                  </span>
                  <span style={{ fontSize: 12, color: M.onSurface }}>{p.split(' ')[0]}</span>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-4" style={{ padding: '16px 12px 4px', rowGap: 16 }}>
              {list(spec, 'apps').map((a) => {
                const [bg, ic] = APP_TILES[a] ?? ['#f1f3f4', 'AppWindow'];
                return (
                  <div key={a} className="flex flex-col items-center" style={{ gap: 6 }}>
                    <span className="grid place-items-center" style={{ width: 52, height: 52, borderRadius: 26, background: bg, color: '#1d1b20' }}>
                      <Icon name={ic} size={24} />
                    </span>
                    <span style={{ fontSize: 12, color: M.onSurface }}>{a}</span>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="flex flex-col" style={{ padding: '8px 0' }}>
            {options.map((o, i) => (
              <div key={o} className="flex items-center" style={{ height: 56, padding: '0 24px', gap: 16, fontSize: 16, color: i === destructive ? M.error : M.onSurface }}>
                <Icon name={icons[i] ?? 'Circle'} size={24} color={i === destructive ? M.error : M.onVar} />
                {o}
              </div>
            ))}
          </div>
        )}
        <span className="absolute left-1/2" style={{ bottom: 6, width: 108, height: 4, borderRadius: 2, background: M.onSurface, transform: 'translateX(-50%)' }} />
      </div>
    );
  } else if (kind === 'web-share') {
    const targets = list(spec, 'targets');
    sheet = (
      <div data-m="sheet" role="dialog" aria-labelledby="share-title" className="absolute inset-x-0 bottom-0 z-30 flex flex-col" style={{ borderRadius: '18px 18px 0 0', background: '#fff', padding: '8px 20px 22px', gap: 18 }}>
        <span className="self-center" style={{ width: 36, height: 4, borderRadius: 2, background: '#d0d5dd' }} />
        <div className="flex items-center justify-between">
          <span id="share-title" style={{ fontSize: 17, fontWeight: 600, color: INK }}>{title || 'Share'}</span>
          <span className="grid place-items-center" style={{ width: 32, height: 32, borderRadius: 16, background: '#f2f4f7', color: '#475467' }}>
            <Icon name="X" size={17} />
          </span>
        </div>
        <div className="flex justify-between">
          {targets.map((t) => {
            const [ic, label, bg] = t.split(':');
            return (
              <div key={t} className="flex flex-col items-center" style={{ gap: 7, width: 64 }}>
                <span className="grid place-items-center" style={{ width: 52, height: 52, borderRadius: 26, background: bg || '#f2f4f7', color: bg ? '#fff' : INK }}>
                  <Icon name={ic} size={22} />
                </span>
                <span style={{ fontSize: 12.5, color: '#344054', fontWeight: 500 }}>{label}</span>
              </div>
            );
          })}
        </div>
        <div className="flex items-center" style={{ height: 48, padding: '0 6px 0 14px', gap: 10, borderRadius: 12, border: '1px solid #d0d5dd' }}>
          <Icon name="Link" size={17} color={SUB} />
          <span className="flex-1 truncate" style={{ fontSize: 14.5, color: INK }}>{str(spec, 'url', 'fernway.com/p/linen-overshirt')}</span>
          <span style={{ height: 36, padding: '0 14px', borderRadius: 9, background: accent, color: '#fff', fontSize: 14, fontWeight: 600, display: 'grid', placeItems: 'center' }}>Copy</span>
        </div>
      </div>
    );
  } else {
    // web-list
    sheet = (
      <div data-m="sheet" role="dialog" aria-label={title || 'Actions'} className="absolute inset-x-0 bottom-0 z-30 flex flex-col" style={{ borderRadius: '18px 18px 0 0', background: '#fff', padding: '8px 12px 16px' }}>
        <span className="self-center" style={{ width: 36, height: 4, borderRadius: 2, background: '#d0d5dd', marginBottom: 10 }} />
        {title && (
          <div className="flex flex-col" style={{ padding: '2px 12px 10px', gap: 2, borderBottom: `1px solid ${LINE}` }}>
            <span style={{ fontSize: 16, fontWeight: 600, color: INK }}>{title}</span>
            {message && <span style={{ fontSize: 13.5, color: SUB }}>{message}</span>}
          </div>
        )}
        <div className="flex flex-col" style={{ padding: '6px 0 10px' }}>
          {options.map((o, i) => (
            <div key={o} className="flex items-center" style={{ height: 50, padding: '0 12px', gap: 14, borderRadius: 10, fontSize: 15.5, fontWeight: 500, color: i === destructive ? '#d92d20' : INK, background: i === 0 ? '#f9fafb' : undefined }}>
              <Icon name={icons[i] ?? 'Circle'} size={20} color={i === destructive ? '#d92d20' : '#475467'} />
              {o}
            </div>
          ))}
        </div>
        <div className="grid place-items-center" style={{ height: 48, borderRadius: 12, background: '#f2f4f7', fontSize: 15.5, fontWeight: 600, color: INK }}>
          {str(spec, 'cancel', 'Cancel')}
        </div>
      </div>
    );
  }

  return (
    <Screen platform={platform} w={w} h={h} status={false} radius={platform === 'web' ? 16 : undefined}>
      <Backdrop platform={platform} ctx={ctx} />
      {platform !== 'web' && (
        <div className="absolute inset-x-0 top-0 z-10">
          <StatusBar platform={platform} />
        </div>
      )}
      <Scrim a={num(spec, 'scrim', platform === 'android' ? 0.32 : 0.4)} />
      {sheet}
    </Screen>
  );
}

/* ------------------------------------------------------------------ */
/* Coach marks                                                         */
/* ------------------------------------------------------------------ */

/** Transparent hole over a dim backdrop (the huge spread shadow is the dim layer). */
function Cutout({ x, y, w, h, r, dim = 0.6, ring }: { x: number; y: number; w: number; h: number; r: number; dim?: number; ring?: string }) {
  return (
    <div
      data-m="spotlight"
      className="absolute z-20"
      style={{ left: x, top: y, width: w, height: h, borderRadius: r, boxShadow: `${ring ? `0 0 0 3px ${ring}, ` : ''}0 0 0 2000px rgba(10,12,20,${dim})` }}
    />
  );
}

function Arrow({ dir, color, border, at = '50%' }: { dir: 'up' | 'down' | 'left'; color: string; border?: string; at?: string }) {
  const pos: CSSProperties = dir === 'up' ? { top: -6, left: at } : dir === 'down' ? { bottom: -6, left: at } : { left: -6, top: at };
  return (
    <span
      className="absolute"
      style={{ ...pos, width: 12, height: 12, background: color, transform: `translate(${dir === 'left' ? 0 : '-50%'}, ${dir === 'left' ? '-50%' : 0}) rotate(45deg)`, borderLeft: border && dir !== 'down' ? `1px solid ${border}` : undefined, borderTop: border && dir !== 'down' ? `1px solid ${border}` : undefined, borderRight: border && dir === 'down' ? `1px solid ${border}` : undefined, borderBottom: border && dir === 'down' ? `1px solid ${border}` : undefined }}
    />
  );
}

/**
 * kind: spotlight (web cut-out + step card) · tour (sidebar-anchored popover) · beacon (hotspot) ·
 * tip-inline / tip-popover (iOS TipKit) · ios-spotlight · m3-rich · m3-discovery (feature
 * discovery circle) · m3-nav (nav bar item highlight)
 */
export function CoachMarksR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'tip-inline' : platform === 'android' ? 'm3-rich' : 'spotlight');
  const accent = str(spec, 'accent', platform === 'ios' ? IOS_BLUE : platform === 'android' ? M.primary : '#3b5bdb');
  const title = str(spec, 'title', 'Create your first invoice');
  const body = str(spec, 'body');
  const step = num(spec, 'step', 1);
  const total = num(spec, 'total', 3);
  const next = str(spec, 'next', 'Next');
  const icon = str(spec, 'icon', 'Sparkles');

  if (kind === 'spotlight' || kind === 'tour' || kind === 'beacon') {
    const w = num(spec, 'width', 560);
    const navIdx = num(spec, 'navItem', 3);
    const itemY = 54 + navIdx * 36;
    const card = (style: CSSProperties, arrow: ReactNode) => (
      <div data-m="tip" role="dialog" aria-labelledby="tour-title" className="absolute z-30 flex flex-col overflow-hidden" style={{ width: kind === 'beacon' ? 250 : 280, borderRadius: 12, background: '#fff', boxShadow: '0 24px 48px -12px rgba(16,24,40,0.3)', ...style }}>
        {kind === 'tour' && (
          <div className="relative grid place-items-center" style={{ height: 96, background: `linear-gradient(135deg, ${alpha(accent, 0.18)}, ${alpha('#7c3aed', 0.2)})` }}>
            <div className="flex items-end" style={{ gap: 6, height: 48 }}>
              {[22, 34, 26, 44, 38].map((hh, i) => (
                <span key={i} style={{ width: 14, height: hh, borderRadius: 4, background: i === 3 ? accent : alpha(accent, 0.35) }} />
              ))}
            </div>
            <span className="absolute" style={{ top: 10, left: 12, padding: '2px 8px', borderRadius: 999, background: '#fff', color: accent, fontSize: 11, fontWeight: 700, letterSpacing: 0.4 }}>NEW</span>
          </div>
        )}
        <div className="flex flex-col" style={{ padding: kind === 'beacon' ? 14 : 16, gap: 6 }}>
          {kind === 'spotlight' && <span style={{ fontSize: 12, fontWeight: 600, color: accent }}>{`Step ${step} of ${total}`}</span>}
          <span id="tour-title" style={{ fontSize: 15, fontWeight: 600, color: INK }}>{title}</span>
          {body && <span style={{ fontSize: 13.5, lineHeight: 1.5, color: '#475467' }}>{body}</span>}
          <div className="flex items-center justify-between" style={{ marginTop: 8 }}>
            {kind === 'beacon' ? (
              <span />
            ) : kind === 'tour' ? (
              <span style={{ fontSize: 12.5, color: SUB, fontWeight: 500 }}>{`${step} of ${total}`}</span>
            ) : (
              <span className="flex" style={{ gap: 5 }}>
                {Array.from({ length: total }, (_, i) => (
                  <span key={i} style={{ width: i === step - 1 ? 16 : 6, height: 6, borderRadius: 3, background: i === step - 1 ? accent : '#d0d5dd' }} />
                ))}
              </span>
            )}
            <span className="flex items-center" style={{ gap: 8 }}>
              {kind !== 'beacon' && <span style={{ padding: '0 6px', fontSize: 13.5, fontWeight: 600, color: SUB }}>{kind === 'tour' ? 'Back' : 'Skip'}</span>}
              <span style={{ height: 32, padding: '0 14px', borderRadius: 8, background: accent, color: '#fff', fontSize: 13.5, fontWeight: 600, display: 'grid', placeItems: 'center' }}>{next}</span>
            </span>
          </div>
        </div>
        {arrow}
      </div>
    );
    return (
      <div data-m-root className="relative overflow-hidden" style={{ width: w, height: num(spec, 'height', 380), borderRadius: 12, border: '1px solid #e4e7ec', fontFamily: PLATFORM_FONT.web }}>
        <WebShell title="Invoices" action="New invoice" active={kind === 'tour' ? navIdx : 1} accent={accent}>
          <InvoiceRows n={6} />
        </WebShell>
        {kind === 'spotlight' && (
          <>
            <Cutout x={w - 20 - 122} y={7} w={130} h={42} r={11} ring="rgba(255,255,255,0.9)" />
            {card({ top: 64, right: 16 }, <Arrow dir="up" color="#fff" at="82%" />)}
          </>
        )}
        {kind === 'tour' && (
          <>
            <Cutout x={6} y={itemY - 3} w={156} h={40} r={9} dim={0.35} ring={alpha(accent, 0.9)} />
            {card({ left: 176, top: Math.max(10, itemY - 60) }, <Arrow dir="left" color={kind === 'tour' ? alpha(accent, 0.18) : '#fff'} at="78px" />)}
          </>
        )}
        {kind === 'beacon' && (
          <>
            <span className="absolute z-20" style={{ left: 178, top: 66, width: 26, height: 26, borderRadius: 13, background: alpha(accent, 0.25) }} />
            <span className="absolute z-20" style={{ left: 185, top: 73, width: 12, height: 12, borderRadius: 6, background: accent, boxShadow: `0 0 0 3px #fff` }} />
            {card({ left: 168, top: 104, border: `1px solid ${LINE}` }, <Arrow dir="up" color="#fff" border={LINE} at="23px" />)}
          </>
        )}
      </div>
    );
  }

  if (kind === 'tip-inline' || kind === 'tip-popover') {
    const tipCard = (
      <div data-m="tip" className="relative flex" style={{ padding: '14px 14px 14px 14px', gap: 12, borderRadius: kind === 'tip-popover' ? 18 : 14, background: kind === 'tip-popover' ? '#fff' : IOS_BG, boxShadow: kind === 'tip-popover' ? '0 12px 40px rgba(0,0,0,0.18)' : undefined }}>
        <Icon name={icon} size={34} color={accent} strokeWidth={1.8} />
        <div className="flex flex-1 flex-col" style={{ gap: 3, paddingRight: 18 }}>
          <span style={{ fontSize: 17, fontWeight: 600, color: '#000' }}>{title}</span>
          <span style={{ fontSize: 15, lineHeight: 1.35, color: '#3c3c43', opacity: 0.75 }}>{body}</span>
          {str(spec, 'action') && (
            <>
              <span style={{ height: 0.5, background: IOS_SEP, margin: '8px 0 6px' }} />
              <span style={{ fontSize: 17, color: accent }}>{str(spec, 'action')}</span>
            </>
          )}
        </div>
        <span className="absolute" style={{ top: 12, right: 12, color: '#aeaeb2' }}>
          <Icon name="X" size={17} strokeWidth={2.6} />
        </span>
        {kind === 'tip-popover' && <Arrow dir="up" color="#fff" at="88%" />}
      </div>
    );
    return (
      <Screen platform="ios" w={num(spec, 'width', 360)} h={num(spec, 'height', 560)}>
        <div className="flex items-center justify-between" style={{ height: 44, padding: '0 16px', color: accent, fontSize: 17 }}>
          <span>Edit</span>
          <span className="flex items-center" style={{ gap: 20 }}>
            <Icon name="ArrowUpDown" size={22} />
            <span className="grid place-items-center" style={{ width: 34, height: 34, borderRadius: 17, background: kind === 'tip-popover' ? alpha(accent, 0.12) : undefined }}>
              <Icon name="Plus" size={24} />
            </span>
          </span>
        </div>
        <span style={{ fontSize: 34, fontWeight: 700, color: '#000', padding: '2px 16px 10px' }}>Trips</span>
        {kind === 'tip-inline' && <div style={{ padding: '0 16px 4px' }}>{tipCard}</div>}
        <Tiles platform="ios" title="Upcoming" items={TILESETS.trips[1]} />
        {kind === 'tip-popover' && (
          <div className="absolute z-20" style={{ top: 98, left: 16, right: 12 }}>
            {tipCard}
          </div>
        )}
      </Screen>
    );
  }

  if (kind === 'ios-spotlight')
    return (
      <Screen platform="ios" w={num(spec, 'width', 360)} h={num(spec, 'height', 600)}>
        <div className="flex items-center justify-between" style={{ height: 44, padding: '0 16px', color: accent, fontSize: 17 }}>
          <span>Edit</span>
          <Icon name="SquarePen" size={23} />
        </div>
        <span style={{ fontSize: 34, fontWeight: 700, color: '#000', padding: '2px 16px 8px' }}>Messages</span>
        <ChatList platform="ios" n={6} />
        <Cutout x={360 - 16 - 23 - 12} y={46 + 22 - 23} w={46} h={46} r={23} dim={0.72} />
        <div className="absolute z-30 flex flex-col items-end" style={{ top: 126, right: 22, left: 40, gap: 10, color: '#fff', textAlign: 'right' }}>
          <Icon name="CornerRightUp" size={34} strokeWidth={1.8} style={{ marginRight: 2 }} />
          <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: 0.6, opacity: 0.75 }}>{`${step} OF ${total}`}</span>
          <span style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.2 }}>{title}</span>
          <span style={{ fontSize: 16, lineHeight: 1.4, opacity: 0.85 }}>{body}</span>
          <div className="flex items-center" style={{ gap: 16, marginTop: 10 }}>
            <span style={{ fontSize: 17, opacity: 0.8 }}>Skip</span>
            <span style={{ height: 44, padding: '0 22px', borderRadius: 22, background: '#fff', color: '#000', fontSize: 17, fontWeight: 600, display: 'grid', placeItems: 'center' }}>{next}</span>
          </div>
        </div>
        <HomeIndicator dark />
      </Screen>
    );

  if (kind === 'm3-discovery')
    return (
      <Screen platform="android" w={num(spec, 'width', 360)} h={num(spec, 'height', 600)}>
        <div className="flex items-center" style={{ height: 64, padding: '0 16px', fontSize: 22, color: M.onSurface }}>
          Lisbon trip
        </div>
        <ItinList n={5} />
        <div className="absolute z-20" style={{ right: 16 + 28 - 330, bottom: 34 + 28 - 330, width: 660, height: 660, borderRadius: 330, background: alpha(accent, 0.96) }} />
        <div className="absolute z-20" style={{ right: 16 + 28 - 50, bottom: 34 + 28 - 50, width: 100, height: 100, borderRadius: 50, background: '#fff' }} />
        <span data-m="fab" className="absolute z-30 grid place-items-center" style={{ right: 16, bottom: 34, width: 56, height: 56, borderRadius: 16, background: M.primCont, color: M.onPrimCont }}>
          <Icon name={str(spec, 'fab', 'Plus')} size={24} />
        </span>
        <div className="absolute z-30 flex flex-col" style={{ left: 40, right: 32, bottom: 170, gap: 8, color: '#fff' }}>
          <span style={{ fontSize: 22, fontWeight: 500, lineHeight: 1.25 }}>{title}</span>
          <span style={{ fontSize: 15, lineHeight: 1.45, opacity: 0.88 }}>{body}</span>
        </div>
      </Screen>
    );

  if (kind === 'm3-nav') {
    const tabs: [string, string][] = [['Compass', 'Explore'], ['Heart', 'Saved'], ['Ticket', 'Trips'], ['User', 'Profile']];
    const hi = num(spec, 'navItem', 2);
    const cellW = num(spec, 'width', 360) / tabs.length;
    return (
      <Screen platform="android" w={num(spec, 'width', 360)} h={num(spec, 'height', 560)}>
        <div className="flex items-center" style={{ height: 64, padding: '0 16px', fontSize: 22, color: M.onSurface }}>Explore</div>
        <Tiles platform="android" title="Weekend escapes" items={[['ocean', 'Comporta beaches', '1h 15m · ★ 4.8'], ['forest', 'Sintra forest trails', '40m · ★ 4.9']]} />
        <div className="absolute inset-x-0 bottom-0 flex" style={{ height: 98, paddingBottom: 18, background: M.sc }}>
          {tabs.map(([ic, l], i) => (
            <div key={l} className="flex flex-1 flex-col items-center" style={{ paddingTop: 12, gap: 4 }}>
              <span className="grid place-items-center" style={{ width: 64, height: 32, borderRadius: 16, background: i === 0 ? M.sec : undefined, color: i === 0 ? M.onSec : M.onVar }}>
                <Icon name={ic} size={24} />
              </span>
              <span style={{ fontSize: 12, fontWeight: 500, color: M.onVar }}>{l}</span>
            </div>
          ))}
        </div>
        <Cutout x={hi * cellW + cellW / 2 - 40} y={num(spec, 'height', 560) - 98 + 4} w={80} h={70} r={20} dim={0.5} />
        <div data-m="tip" className="absolute z-30 flex flex-col" style={{ left: 16, right: 16, bottom: 116, padding: '12px 16px 8px', gap: 4, borderRadius: 12, background: M.sc, boxShadow: '0 2px 6px 2px rgba(0,0,0,0.15)' }}>
          <span className="flex items-center" style={{ gap: 8, fontSize: 14, fontWeight: 500, color: M.onVar }}>
            {title}
            <span style={{ padding: '1px 8px', borderRadius: 8, background: M.error, color: '#fff', fontSize: 11, fontWeight: 600 }}>New</span>
          </span>
          <span style={{ fontSize: 14, lineHeight: 1.45, color: M.onVar }}>{body}</span>
          <span className="flex justify-end" style={{ gap: 4, marginTop: 4 }}>
            <span style={{ padding: '10px 12px', fontSize: 14, fontWeight: 500, color: M.primary }}>Later</span>
            <span style={{ padding: '10px 12px', fontSize: 14, fontWeight: 500, color: M.primary }}>{next}</span>
          </span>
          <Arrow dir="down" color={M.sc} at={`${hi * cellW + cellW / 2 - 16}px`} />
        </div>
      </Screen>
    );
  }

  // m3-rich: rich tooltip anchored to a top app bar action
  return (
    <Screen platform="android" w={num(spec, 'width', 360)} h={num(spec, 'height', 520)}>
      <div className="flex items-center" style={{ height: 64, padding: '0 4px' }}>
        <span className="grid place-items-center" style={{ width: 48, height: 48, color: M.onSurface }}>
          <Icon name="ArrowLeft" size={24} />
        </span>
        <span className="flex-1" style={{ fontSize: 22, color: M.onSurface }}>Trip details</span>
        <span className="grid place-items-center" style={{ width: 40, height: 40, margin: 4, borderRadius: 20, background: alpha(M.onVar, 0.12), color: M.onVar }}>
          <Icon name={str(spec, 'anchorIcon', 'UserPlus')} size={24} />
        </span>
        <span className="grid place-items-center" style={{ width: 48, height: 48, color: M.onVar }}>
          <Icon name="EllipsisVertical" size={24} />
        </span>
      </div>
      <ItinList n={5} />
      <div data-m="tip" role="tooltip" className="absolute z-20 flex flex-col" style={{ top: 28 + 60, right: 12, width: 268, padding: '12px 16px 6px', gap: 4, borderRadius: 12, background: M.sc, boxShadow: '0 2px 6px 2px rgba(0,0,0,0.15), 0 1px 2px rgba(0,0,0,0.3)' }}>
        <span style={{ fontSize: 14, fontWeight: 500, color: M.onVar }}>{title}</span>
        <span style={{ fontSize: 14, lineHeight: 1.45, color: M.onVar }}>{body}</span>
        <span className="flex" style={{ gap: 4, marginLeft: -12, marginTop: 4 }}>
          <span style={{ padding: '10px 12px', fontSize: 14, fontWeight: 500, color: M.primary }}>{str(spec, 'action', 'Learn more')}</span>
          <span style={{ padding: '10px 12px', fontSize: 14, fontWeight: 500, color: M.primary }}>{next}</span>
        </span>
        <Arrow dir="up" color={M.sc} at="210px" />
      </div>
    </Screen>
  );
}

/* ------------------------------------------------------------------ */
/* Drawer                                                              */
/* ------------------------------------------------------------------ */

function Field({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="flex items-start justify-between" style={{ gap: 12, fontSize: 13.5 }}>
      <span style={{ color: SUB }}>{label}</span>
      <span style={{ color: tone ?? INK, fontWeight: 500, textAlign: 'right' }}>{value}</span>
    </div>
  );
}

function ProductGrid() {
  return (
    <div className="flex h-full flex-col" style={{ background: '#fff', fontFamily: PLATFORM_FONT.web }}>
      <div className="flex items-center justify-between" style={{ height: 56, padding: '0 20px', borderBottom: `1px solid ${LINE}` }}>
        <span style={{ fontSize: 17, fontWeight: 700, color: INK }}>Shirts · 124 results</span>
        <span className="flex items-center" style={{ gap: 6, height: 34, padding: '0 12px', borderRadius: 8, border: '1px solid #d0d5dd', fontSize: 13.5, color: '#344054' }}>
          <Icon name="SlidersHorizontal" size={15} /> Filters
        </span>
      </div>
      <div className="grid grid-cols-3" style={{ gap: 14, padding: 20 }}>
        {[
          ['desert', 'Linen Overshirt', '$89'],
          ['forest', 'Field Shirt', '$75'],
          ['ocean', 'Riviera Camp Collar', '$68'],
          ['sunset', 'Garment-Dyed Tee', '$38'],
          ['mountains', 'Flannel Work Shirt', '$94'],
          ['city', 'Oxford Button-Down', '$72'],
        ].map(([s, t, p]) => (
          <div key={t} className="flex flex-col" style={{ gap: 6 }}>
            <div className="overflow-hidden" style={{ height: 96, borderRadius: 8 }}>
              <Scene name={s} />
            </div>
            <span style={{ fontSize: 13, fontWeight: 500, color: INK }}>{t}</span>
            <span style={{ fontSize: 13, color: SUB }}>{p}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Check({ on, color }: { on: boolean; color: string }) {
  return (
    <span className="grid shrink-0 place-items-center" style={{ width: 18, height: 18, borderRadius: 4, border: on ? 'none' : '1.5px solid #d0d5dd', background: on ? color : '#fff', color: '#fff' }}>
      {on && <Icon name="Check" size={12} strokeWidth={3.5} />}
    </span>
  );
}

/**
 * kind: web-right (detail panel) · web-left-mobile (mobile-web nav drawer) · web-filters ·
 * ios-sheet-large · ios-sheet-medium (iOS 26 inset glass sheet) · ios-sidebar (iPad) ·
 * m3-modal-nav · m3-bottom-nav · m3-side-sheet
 */
export function DrawerR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-sheet-large' : platform === 'android' ? 'm3-modal-nav' : 'web-right');
  const accent = str(spec, 'accent', platform === 'ios' ? IOS_BLUE : platform === 'android' ? M.primary : '#3b5bdb');
  const items = pipes(spec, 'items');
  const icons = list(spec, 'icons');
  const counts = pipes(spec, 'counts');
  const active = num(spec, 'active', 0);
  const title = str(spec, 'title');
  const dw = num(spec, 'drawerWidth', 340);

  if (kind === 'web-right' || kind === 'web-filters') {
    const w = num(spec, 'width', 560);
    return (
      <div data-m-root className="relative overflow-hidden" style={{ width: w, height: num(spec, 'height', 440), borderRadius: 12, border: '1px solid #e4e7ec', fontFamily: PLATFORM_FONT.web }}>
        {kind === 'web-right' ? (
          <WebShell title="Invoices" action="New invoice" accent={accent}>
            <InvoiceRows n={6} />
          </WebShell>
        ) : (
          <ProductGrid />
        )}
        <Scrim a={0.42} z={10} />
        <aside data-m="drawer" role="dialog" aria-labelledby="drawer-title" className="absolute inset-y-0 right-0 z-20 flex flex-col" style={{ width: dw, background: '#fff', boxShadow: '-24px 0 48px -12px rgba(16,24,40,0.25)' }}>
          <div className="flex items-center" style={{ height: 60, padding: '0 16px 0 20px', gap: 10, borderBottom: `1px solid ${LINE}` }}>
            <span id="drawer-title" className="flex-1" style={{ fontSize: 16, fontWeight: 600, color: INK }}>{title}</span>
            {kind === 'web-right' ? <Badge s={str(spec, 'status', 'Overdue')} /> : <span style={{ fontSize: 13.5, fontWeight: 600, color: accent }}>Clear all</span>}
            <Icon name="X" size={20} color="#98a2b3" />
          </div>
          {kind === 'web-right' ? (
            <div className="flex flex-1 flex-col" style={{ padding: '18px 20px', gap: 14 }}>
              <div className="flex items-center" style={{ gap: 10 }}>
                <Face name="Halvio Coffee" size={36} i={3} />
                <div className="flex flex-col">
                  <span style={{ fontSize: 14, fontWeight: 600, color: INK }}>Halvio Coffee Co.</span>
                  <span style={{ fontSize: 12.5, color: SUB }}>billing@halvio.coffee</span>
                </div>
              </div>
              <span style={{ fontSize: 28, fontWeight: 700, color: INK, letterSpacing: -0.5 }}>$1,250.00</span>
              <Field label="Issued" value="Oct 2, 2026" />
              <Field label="Due" value="Oct 16 · 11 days overdue" tone="#b42318" />
              <Field label="Payment terms" value="Net 14" />
              <div style={{ height: 1, background: LINE }} />
              <Field label="Brand photography (2 days)" value="$1,000.00" />
              <Field label="Retouching, 24 images" value="$250.00" />
            </div>
          ) : (
            <div className="flex flex-1 flex-col" style={{ padding: '16px 20px', gap: 16 }}>
              <div className="flex flex-col" style={{ gap: 10 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: INK }}>Category</span>
                {[['Overshirts', '24', true], ['Camp collar', '18', true], ['Oxford', '31', false]].map(([l, c, on]) => (
                  <span key={l as string} className="flex items-center" style={{ gap: 10, fontSize: 14, color: '#344054' }}>
                    <Check on={!!on} color={accent} />
                    <span className="flex-1">{l}</span>
                    <span style={{ color: '#98a2b3', fontSize: 13 }}>{c}</span>
                  </span>
                ))}
              </div>
              <div className="flex flex-col" style={{ gap: 10 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: INK }}>Size</span>
                <span className="flex" style={{ gap: 6 }}>
                  {['XS', 'S', 'M', 'L', 'XL'].map((s) => (
                    <span key={s} className="grid place-items-center" style={{ width: 44, height: 36, borderRadius: 8, border: `1px solid ${s === 'M' ? INK : '#d0d5dd'}`, background: s === 'M' ? INK : '#fff', color: s === 'M' ? '#fff' : '#344054', fontSize: 13.5, fontWeight: 500 }}>{s}</span>
                  ))}
                </span>
              </div>
              <div className="flex flex-col" style={{ gap: 10 }}>
                <span className="flex justify-between" style={{ fontSize: 13, fontWeight: 600, color: INK }}>
                  Price <span style={{ fontWeight: 500, color: SUB }}>$40 – $120</span>
                </span>
                <span className="relative" style={{ height: 4, borderRadius: 2, background: LINE, margin: '6px 0' }}>
                  <span className="absolute" style={{ left: '15%', right: '35%', height: 4, background: accent }} />
                  {['15%', '65%'].map((l) => (
                    <span key={l} className="absolute" style={{ left: l, top: -8, width: 20, height: 20, marginLeft: -10, borderRadius: 10, background: '#fff', border: `2px solid ${accent}`, boxShadow: '0 1px 3px rgba(16,24,40,0.15)' }} />
                  ))}
                </span>
              </div>
            </div>
          )}
          <div className="flex" style={{ padding: '14px 20px', gap: 10, borderTop: `1px solid ${LINE}` }}>
            {kind === 'web-right' && <span className="flex flex-1 items-center justify-center" style={{ height: 40, gap: 6, borderRadius: 8, border: '1px solid #d0d5dd', fontSize: 14, fontWeight: 600, color: '#344054' }}><Icon name="Download" size={16} />PDF</span>}
            <span className="flex flex-1 items-center justify-center" style={{ height: 40, gap: 6, borderRadius: 8, background: accent, color: '#fff', fontSize: 14, fontWeight: 600 }}>{str(spec, 'primary', 'Send reminder')}</span>
          </div>
        </aside>
      </div>
    );
  }

  if (kind === 'web-left-mobile')
    return (
      <div data-m-root className="relative overflow-hidden" style={{ width: num(spec, 'width', 375), height: num(spec, 'height', 640), borderRadius: 16, border: '1px solid #e4e7ec', fontFamily: PLATFORM_FONT.web }}>
        <ProductPage />
        <Scrim a={0.45} z={10} />
        <nav data-m="drawer" aria-label="Main" className="absolute inset-y-0 left-0 z-20 flex flex-col" style={{ width: dw, background: '#fff' }}>
          <div className="flex items-center justify-between" style={{ height: 56, padding: '0 8px 0 20px', borderBottom: `1px solid ${LINE}` }}>
            <span style={{ fontSize: 17, fontWeight: 800, letterSpacing: 2, color: INK }}>FERNWAY</span>
            <span className="grid place-items-center" style={{ width: 44, height: 44, color: INK }}>
              <Icon name="X" size={22} />
            </span>
          </div>
          <div className="flex flex-col" style={{ padding: '8px 0' }}>
            {items.map((it, i) => (
              <span key={it} className="flex items-center justify-between" style={{ height: 50, padding: '0 20px', fontSize: 16, fontWeight: i === active ? 700 : 500, color: it.toLowerCase().includes('sale') ? '#d92d20' : INK, background: i === active ? '#f9fafb' : undefined, borderLeft: i === active ? `3px solid ${INK}` : '3px solid transparent' }}>
                {it}
                <Icon name="ChevronRight" size={18} color="#98a2b3" />
              </span>
            ))}
          </div>
          <div className="flex flex-col" style={{ padding: '12px 20px', gap: 16, borderTop: `1px solid ${LINE}`, fontSize: 14.5, color: '#344054' }}>
            {[['User', 'Sign in or create account'], ['Package', 'Track an order'], ['CircleHelp', 'Help & returns']].map(([ic, l]) => (
              <span key={l} className="flex items-center" style={{ gap: 12 }}>
                <Icon name={ic} size={19} color="#475467" />
                {l}
              </span>
            ))}
          </div>
          <span className="mt-auto flex items-center" style={{ gap: 8, padding: '16px 20px', borderTop: `1px solid ${LINE}`, fontSize: 13.5, color: SUB }}>
            <Icon name="Globe" size={16} /> Portugal · EUR €
          </span>
        </nav>
      </div>
    );

  if (kind === 'ios-sheet-large') {
    const rows = pipes(spec, 'rows');
    return (
      <Screen platform="ios" w={num(spec, 'width', 360)} h={num(spec, 'height', 640)} bg="#000" dark>
        <div className="absolute overflow-hidden" style={{ top: 46, left: 14, right: 14, height: 80, borderRadius: 12, background: '#fff', opacity: 0.55 }}>
          <div style={{ padding: '14px 16px', fontSize: 22, fontWeight: 700, color: '#000' }}>November 2026</div>
        </div>
        <div data-m="sheet" role="dialog" aria-label={title} className="absolute inset-x-0 bottom-0 z-10 flex flex-col" style={{ top: 58, borderRadius: '12px 12px 0 0', background: IOS_BG }}>
          <span className="self-center" style={{ width: 36, height: 5, borderRadius: 3, background: '#c7c7cc', marginTop: 6 }} />
          <div className="flex items-center justify-between" style={{ height: 44, padding: '0 16px', fontSize: 17 }}>
            <span style={{ color: accent }}>Cancel</span>
            <span style={{ fontWeight: 600, color: '#000' }}>{title}</span>
            <span style={{ color: accent, fontWeight: 600 }}>Add</span>
          </div>
          <div className="flex flex-col" style={{ padding: '12px 16px', gap: 26 }}>
            {[rows.slice(0, 2), rows.slice(2, 5), rows.slice(5)].filter((g) => g.length).map((g, gi) => (
              <div key={gi} className="overflow-hidden" style={{ borderRadius: 10, background: '#fff' }}>
                {g.map((r, i) => {
                  const [l, v] = r.split('=').map((s) => s.trim());
                  return (
                    <div key={r} className="flex items-center justify-between" style={{ minHeight: 44, marginLeft: 16, paddingRight: 16, fontSize: 17, borderTop: i ? `0.5px solid ${IOS_SEP}` : undefined }}>
                      <span style={{ color: v === undefined && gi === 0 ? '#000' : '#000' }}>{l}</span>
                      {v === 'toggle' ? (
                        <span style={{ width: 51, height: 31, borderRadius: 16, background: '#e9e9eb', position: 'relative' }}>
                          <span className="absolute" style={{ top: 2, left: 2, width: 27, height: 27, borderRadius: 14, background: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,0.2)' }} />
                        </span>
                      ) : v ? (
                        <span className="flex items-center" style={{ gap: 6, color: IOS_GRAY }}>
                          {v.split('·').map((p) => (
                            <span key={p} style={{ padding: '6px 10px', borderRadius: 8, background: 'rgba(118,118,128,0.12)', color: '#000', fontSize: 16 }}>{p.trim()}</span>
                          ))}
                        </span>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        <HomeIndicator />
      </Screen>
    );
  }

  if (kind === 'ios-sheet-medium')
    return (
      <Screen platform="ios" w={num(spec, 'width', 360)} h={num(spec, 'height', 640)}>
        <MapBg />
        <span className="absolute z-10 grid place-items-center" style={{ left: 190, top: 210, width: 34, height: 34, borderRadius: 17, background: '#ff3b30', color: '#fff', border: '3px solid #fff', boxShadow: '0 3px 8px rgba(0,0,0,0.3)' }}>
          <Icon name="Binoculars" size={16} />
        </span>
        <div data-m="sheet" role="dialog" aria-label={title} className="absolute z-20 flex flex-col" style={{ left: 8, right: 8, bottom: 8, top: num(spec, 'detentTop', 300), borderRadius: 36, padding: '8px 20px 20px', gap: 12, ...glass(), background: 'rgba(255,255,255,0.86)' }}>
          <span className="self-center" style={{ width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)' }} />
          <div className="flex items-start justify-between" style={{ gap: 10 }}>
            <div className="flex flex-col" style={{ gap: 2 }}>
              <span style={{ fontSize: 22, fontWeight: 700, color: '#000', lineHeight: 1.2 }}>{title}</span>
              <span style={{ fontSize: 15, color: '#3c3c43', opacity: 0.7 }}>{str(spec, 'subtitle', 'Viewpoint · Graça · 1.2 km')}</span>
            </div>
            <span className="grid shrink-0 place-items-center" style={{ width: 30, height: 30, borderRadius: 15, background: 'rgba(118,118,128,0.14)', color: '#8a8a8e' }}>
              <Icon name="X" size={15} strokeWidth={3} />
            </span>
          </div>
          <div className="flex" style={{ gap: 8 }}>
            <span className="flex flex-1 flex-col items-center justify-center" style={{ height: 56, borderRadius: 14, background: accent, color: '#fff', fontSize: 13, fontWeight: 600, gap: 2 }}>
              <Icon name="Car" size={20} />
              14 min
            </span>
            {[['Phone', 'Call'], ['Globe', 'Website'], ['Ellipsis', 'More']].map(([ic, l]) => (
              <span key={l} className="flex flex-1 flex-col items-center justify-center" style={{ height: 56, borderRadius: 14, background: 'rgba(118,118,128,0.12)', color: accent, fontSize: 13, fontWeight: 600, gap: 2 }}>
                <Icon name={ic} size={20} />
                {l}
              </span>
            ))}
          </div>
          <div className="flex" style={{ gap: 8 }}>
            {['sunset', 'city', 'aurora'].map((s) => (
              <div key={s} className="flex-1 overflow-hidden" style={{ height: 96, borderRadius: 12 }}>
                <Scene name={s} />
              </div>
            ))}
          </div>
        </div>
      </Screen>
    );

  if (kind === 'ios-sidebar') {
    const sections = pipes(spec, 'sections');
    return (
      <Screen platform="ios" w={num(spec, 'width', 560)} h={num(spec, 'height', 420)} radius={20} status={false}>
        <div className="flex h-full">
          <div data-m="drawer" className="flex shrink-0 flex-col" style={{ width: num(spec, 'drawerWidth', 220), padding: '14px 10px', background: IOS_BG, borderRight: `0.5px solid ${IOS_SEP}` }}>
            <div className="flex items-center justify-between" style={{ padding: '0 8px 8px', color: accent }}>
              <Icon name="PanelLeft" size={21} />
              <Icon name="Ellipsis" size={21} />
            </div>
            <span style={{ fontSize: 28, fontWeight: 700, color: '#000', padding: '0 8px 8px' }}>{title}</span>
            {items.map((it, i) => (
              <span key={it} className="flex items-center" style={{ height: 40, padding: '0 10px', gap: 12, borderRadius: 10, fontSize: 17, background: i === active ? accent : undefined, color: i === active ? '#fff' : '#000' }}>
                <Icon name={icons[i] ?? 'Folder'} size={20} color={i === active ? '#fff' : accent} />
                {it}
              </span>
            ))}
            {sections[0] && <span style={{ fontSize: 15, fontWeight: 600, color: '#000', padding: '16px 10px 6px' }}>{sections[0]}</span>}
            {sections.slice(1).map((s, i) => (
              <span key={s} className="flex items-center" style={{ height: 40, padding: '0 10px', gap: 12, fontSize: 17, color: '#000' }}>
                <Icon name={i === 0 ? 'Cloud' : 'Tablet'} size={20} color={accent} />
                {s}
              </span>
            ))}
          </div>
          <div className="flex flex-1 flex-col" style={{ padding: '14px 18px', gap: 12 }}>
            <span style={{ fontSize: 22, fontWeight: 700, color: '#000' }}>{items[active] ?? 'Recents'}</span>
            <div className="grid grid-cols-3" style={{ gap: 14 }}>
              {FILES.slice(0, 6).concat(FILES.slice(0, 1)).slice(0, 6).map(([n, meta, ic, c], i) => (
                <div key={n + i} className="flex flex-col items-center" style={{ gap: 6, textAlign: 'center' }}>
                  <span className="grid place-items-center" style={{ width: 64, height: 76, borderRadius: 8, background: alpha(c, 0.1), color: c }}>
                    <Icon name={ic === 'Figma' ? 'PenTool' : ic} size={28} />
                  </span>
                  <span className="truncate" style={{ fontSize: 13, color: '#000', maxWidth: 100 }}>{n}</span>
                  <span style={{ fontSize: 11, color: IOS_GRAY }}>{meta.split('·').pop()?.trim()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Screen>
    );
  }

  if (kind === 'm3-side-sheet')
    return (
      <Screen platform="android" w={num(spec, 'width', 560)} h={num(spec, 'height', 440)} radius={20} status={false}>
        <div className="flex flex-col">
          <div className="flex items-center" style={{ height: 64, padding: '0 16px', fontSize: 22, color: M.onSurface }}>Stays in Lisbon</div>
          <div className="grid grid-cols-3" style={{ gap: 12, padding: '0 16px' }}>
            {['city', 'sunset', 'ocean', 'desert', 'forest', 'mountains'].map((s, i) => (
              <div key={s} className="flex flex-col" style={{ gap: 4 }}>
                <div className="overflow-hidden" style={{ height: 90, borderRadius: 16 }}>
                  <Scene name={s} />
                </div>
                <span style={{ fontSize: 13, color: M.onSurface }}>{['Alfama Loft', 'Chiado Suites', 'Cascais Villa', 'Baixa Studio', 'Sintra Cottage', 'Estrela House'][i]}</span>
              </div>
            ))}
          </div>
        </div>
        <Scrim a={0.32} z={10} />
        <div data-m="drawer" role="dialog" aria-label={title} className="absolute inset-y-0 right-0 z-20 flex flex-col" style={{ width: dw, background: M.scl, borderRadius: '16px 0 0 16px' }}>
          <div className="flex items-center" style={{ height: 72, padding: '0 12px 0 24px', gap: 8 }}>
            <span className="flex-1" style={{ fontSize: 22, color: M.onVar }}>{title}</span>
            <span className="grid place-items-center" style={{ width: 48, height: 48, color: M.onVar }}>
              <Icon name="X" size={24} />
            </span>
          </div>
          <div className="flex flex-col" style={{ padding: '0 24px', gap: 12 }}>
            <span style={{ fontSize: 14, fontWeight: 500, color: M.onSurface }}>Amenities</span>
            <div className="flex flex-wrap" style={{ gap: 8 }}>
              {items.map((it, i) => {
                const on = i < num(spec, 'selectedCount', 2);
                return (
                  <span key={it} className="flex items-center" style={{ height: 32, padding: on ? '0 16px 0 8px' : '0 16px', gap: 8, borderRadius: 8, fontSize: 14, fontWeight: 500, background: on ? M.sec : 'transparent', border: on ? 'none' : `1px solid ${M.outline}`, color: on ? M.onSec : M.onVar }}>
                    {on && <Icon name="Check" size={18} />}
                    {it}
                  </span>
                );
              })}
            </div>
            <span style={{ fontSize: 14, fontWeight: 500, color: M.onSurface, marginTop: 8 }}>Price per night · €80 – €220</span>
            <span className="relative" style={{ height: 16, margin: '4px 0' }}>
              <span className="absolute inset-x-0" style={{ top: 6, height: 4, borderRadius: 2, background: M.sec }} />
              <span className="absolute" style={{ left: '20%', right: '30%', top: 4, height: 8, borderRadius: 4, background: M.primary }} />
              {['20%', '70%'].map((l) => (
                <span key={l} className="absolute" style={{ left: l, top: -6, width: 4, height: 28, marginLeft: -2, borderRadius: 2, background: M.primary }} />
              ))}
            </span>
          </div>
          <div className="mt-auto flex" style={{ padding: '16px 24px 24px', gap: 8, borderTop: `1px solid ${M.outlineVar}` }}>
            <span className="grid place-items-center" style={{ height: 40, padding: '0 24px', borderRadius: 20, background: M.primary, color: '#fff', fontSize: 14, fontWeight: 500 }}>Show 38 stays</span>
            <span className="grid place-items-center" style={{ height: 40, padding: '0 24px', borderRadius: 20, border: `1px solid ${M.outline}`, color: M.primary, fontSize: 14, fontWeight: 500 }}>Reset</span>
          </div>
        </div>
      </Screen>
    );

  // m3-modal-nav and m3-bottom-nav
  const bottom = kind === 'm3-bottom-nav';
  const navItems = (
    <div className="flex flex-col">
      {items.map((it, i) => {
        const on = i === active;
        return (
          <span key={it} className="flex items-center" style={{ height: 56, padding: '0 24px 0 16px', gap: 12, borderRadius: 28, background: on ? M.sec : undefined, color: on ? M.onSec : M.onVar, fontSize: 14, fontWeight: on ? 600 : 500 }}>
            <Icon name={icons[i] ?? 'Circle'} size={24} fill={fillFor(icons[i], on, M.onSec)} />
            <span className="flex-1">{it}</span>
            {counts[i] && <span style={{ fontSize: 14, fontWeight: 500 }}>{counts[i]}</span>}
          </span>
        );
      })}
    </div>
  );
  return (
    <Screen platform="android" w={num(spec, 'width', 400)} h={num(spec, 'height', 680)}>
      <div className="flex items-center" style={{ margin: '8px 16px', height: 56, padding: '0 8px 0 16px', gap: 14, borderRadius: 28, background: M.sch, color: M.onVar, fontSize: 16 }}>
        <Icon name="Menu" size={24} color={M.onSurface} />
        <span className="flex-1">Search in mail</span>
        <Face name="Ana Ribeiro" size={32} i={4} />
      </div>
      <ChatList platform="android" n={6} />
      <Scrim a={0.32} />
      {bottom ? (
        <div data-m="drawer" className="absolute inset-x-0 bottom-0 z-30 flex flex-col" style={{ borderRadius: '28px 28px 0 0', background: M.scl, padding: '0 12px 30px' }}>
          <div className="grid place-items-center" style={{ height: 36 }}>
            <span style={{ width: 32, height: 4, borderRadius: 2, background: M.onVar, opacity: 0.4 }} />
          </div>
          {title && <span style={{ padding: '0 16px 10px', fontSize: 14, fontWeight: 500, color: M.onVar }}>{title}</span>}
          {navItems}
          <span className="absolute left-1/2" style={{ bottom: 8, width: 108, height: 4, borderRadius: 2, background: M.onSurface, transform: 'translateX(-50%)' }} />
        </div>
      ) : (
        <nav data-m="drawer" aria-label={title} className="absolute inset-y-0 left-0 z-30 flex flex-col" style={{ width: dw, padding: '40px 12px 12px', background: M.scl, borderRadius: '0 16px 16px 0' }}>
          <span style={{ padding: '18px 16px', fontSize: 14, fontWeight: 600, color: M.onVar }}>{title}</span>
          {navItems}
          {str(spec, 'section') && (
            <>
              <span style={{ height: 1, background: M.outlineVar, margin: '8px 16px' }} />
              <span style={{ padding: '18px 16px 8px', fontSize: 14, fontWeight: 600, color: M.onVar }}>{str(spec, 'section')}</span>
              {list(spec, 'labels').map((l) => (
                <span key={l} className="flex items-center" style={{ height: 56, padding: '0 16px', gap: 12, fontSize: 14, fontWeight: 500, color: M.onVar }}>
                  <Icon name="Tag" size={24} />
                  {l}
                </span>
              ))}
            </>
          )}
        </nav>
      )}
    </Screen>
  );
}

/* ------------------------------------------------------------------ */
/* Full-screen overlay                                                 */
/* ------------------------------------------------------------------ */

const CONFETTI = ['#f59e0b', '#ef4444', '#3b82f6', '#10b981', '#a855f7', '#ec4899'];
function Confetti({ w, n = 26 }: { w: number; n?: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className="absolute" style={{ left: (i * 67) % w, top: 20 + ((i * 41) % 170), width: i % 3 ? 7 : 5, height: i % 3 ? 12 : 5, borderRadius: i % 3 ? 2 : 3, background: CONFETTI[i % CONFETTI.length], transform: `rotate(${(i * 47) % 180}deg)`, opacity: 0.9 }} />
      ))}
    </>
  );
}

/**
 * kind: lightbox · success · search (mobile-web takeover) · ios-done · ios-scan · ios-viewer ·
 * m3-dialog (full-screen dialog) · m3-scanner · m3-success
 */
export function FullscreenOverlayR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-done' : platform === 'android' ? 'm3-dialog' : 'lightbox');
  const accent = str(spec, 'accent', platform === 'ios' ? IOS_BLUE : platform === 'android' ? M.primary : '#3b5bdb');
  const title = str(spec, 'title');
  const rows = pipes(spec, 'rows').map((r) => r.split('=').map((s) => s.trim()));

  if (kind === 'lightbox') {
    const w = num(spec, 'width', 560);
    return (
      <div data-m-root role="dialog" aria-label="Photo viewer" className="relative flex flex-col overflow-hidden" style={{ width: w, height: num(spec, 'height', 440), borderRadius: 12, background: '#0a0a0a', fontFamily: PLATFORM_FONT.web, color: '#fff' }}>
        <div className="flex items-center justify-between" style={{ height: 52, padding: '0 10px 0 18px' }}>
          <span style={{ fontSize: 14, fontWeight: 500, color: 'rgba(255,255,255,0.8)', fontVariantNumeric: 'tabular-nums' }}>{str(spec, 'counter', '3 / 12')}</span>
          <span className="flex items-center" style={{ gap: 2 }}>
            {['ZoomIn', 'Download', 'Share2', 'X'].map((ic) => (
              <span key={ic} className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, color: 'rgba(255,255,255,0.85)' }}>
                <Icon name={ic} size={ic === 'X' ? 22 : 19} />
              </span>
            ))}
          </span>
        </div>
        <div className="relative flex flex-1 items-center justify-center">
          <div data-m="image" className="overflow-hidden" style={{ width: 400, height: 250, borderRadius: 4 }}>
            <Scene name={str(spec, 'scene', 'sunset')} />
          </div>
          {[['ChevronLeft', { left: 14 }], ['ChevronRight', { right: 14 }]].map(([ic, pos]) => (
            <span key={ic as string} className="absolute grid place-items-center" style={{ ...(pos as CSSProperties), width: 40, height: 40, borderRadius: 20, background: 'rgba(255,255,255,0.12)', color: '#fff' }}>
              <Icon name={ic as string} size={22} />
            </span>
          ))}
        </div>
        <div className="flex items-end justify-between" style={{ padding: '12px 18px 14px', gap: 16 }}>
          <div className="flex flex-col" style={{ gap: 2 }}>
            <span style={{ fontSize: 14.5, fontWeight: 500 }}>{str(spec, 'caption', 'Sunset over the Tagus from Miradouro de Santa Catarina')}</span>
            <span style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.6)' }}>{str(spec, 'credit', 'Maya Chen · Oct 31, 2026 · iPhone 17 Pro')}</span>
          </div>
          <span className="flex shrink-0" style={{ gap: 4 }}>
            {['mountains', 'city', 'sunset', 'ocean'].map((s, i) => (
              <span key={s} className="overflow-hidden" style={{ width: 34, height: 34, borderRadius: 4, opacity: i === 2 ? 1 : 0.45, outline: i === 2 ? '2px solid #fff' : undefined }}>
                <Scene name={s} />
              </span>
            ))}
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'success' || kind === 'm3-success') {
    const and = kind === 'm3-success';
    const green = and ? M.primary : str(spec, 'tone', '#12b76a');
    const w = num(spec, 'width', and ? 360 : 375);
    const inner = (
      <>
        <div className="absolute inset-x-0 top-0" style={{ height: 240 }}>
          <Confetti w={w} />
        </div>
        <div className="relative flex flex-1 flex-col items-center" style={{ padding: and ? '70px 24px 0' : '76px 24px 0', gap: 10, textAlign: 'center' }}>
          <span data-m="check" className="grid place-items-center" style={{ width: and ? 112 : 88, height: and ? 112 : 88, borderRadius: and ? 36 : 44, background: and ? M.primCont : green, color: and ? M.onPrimCont : '#fff', boxShadow: and ? undefined : `0 0 0 12px ${alpha(green, 0.15)}, 0 0 0 26px ${alpha(green, 0.07)}`, marginBottom: 18 }}>
            <Icon name="Check" size={and ? 52 : 44} strokeWidth={3} />
          </span>
          <span style={{ fontSize: and ? 28 : 26, fontWeight: and ? 400 : 700, color: and ? M.onSurface : INK, letterSpacing: and ? 0 : -0.4 }}>{title}</span>
          <span style={{ fontSize: 15.5, lineHeight: 1.5, color: and ? M.onVar : '#475467' }}>{str(spec, 'body')}</span>
          <div className="flex w-full flex-col" style={{ marginTop: 14, padding: '6px 16px', borderRadius: and ? 16 : 12, background: and ? M.sc : '#f9fafb', border: and ? undefined : `1px solid ${LINE}` }}>
            {rows.map(([l, v], i) => (
              <div key={l} className="flex items-center justify-between" style={{ height: 44, fontSize: 14.5, borderTop: i ? `1px solid ${and ? M.outlineVar : LINE}` : undefined }}>
                <span style={{ color: and ? M.onVar : SUB }}>{l}</span>
                <span style={{ color: and ? M.onSurface : INK, fontWeight: 500 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col" style={{ padding: '0 24px 28px', gap: 8 }}>
          <span className="grid place-items-center" style={{ height: and ? 56 : 50, borderRadius: and ? 28 : 12, background: and ? M.primary : INK, color: '#fff', fontSize: 16, fontWeight: and ? 500 : 600 }}>{str(spec, 'primary', 'Done')}</span>
          <span className="grid place-items-center" style={{ height: 44, color: and ? M.primary : '#344054', fontSize: 15, fontWeight: and ? 500 : 600 }}>{str(spec, 'secondary')}</span>
        </div>
      </>
    );
    return and ? (
      <Screen platform="android" w={w} h={num(spec, 'height', 680)}>
        {inner}
      </Screen>
    ) : (
      <div data-m-root role="dialog" aria-labelledby="done" className="relative flex flex-col overflow-hidden" style={{ width: w, height: num(spec, 'height', 680), borderRadius: 16, border: '1px solid #e4e7ec', background: '#fff', fontFamily: PLATFORM_FONT.web }}>
        {inner}
      </div>
    );
  }

  if (kind === 'search')
    return (
      <div data-m-root role="dialog" aria-label="Search" className="relative flex flex-col overflow-hidden" style={{ width: num(spec, 'width', 375), height: num(spec, 'height', 620), borderRadius: 16, border: '1px solid #e4e7ec', background: '#fff', fontFamily: PLATFORM_FONT.web }}>
        <div className="flex items-center" style={{ height: 64, padding: '0 12px 0 6px', gap: 4, borderBottom: `1px solid ${LINE}` }}>
          <span className="grid place-items-center" style={{ width: 44, height: 44, color: INK }}>
            <Icon name="ArrowLeft" size={22} />
          </span>
          <span className="flex flex-1 items-center" style={{ height: 44, padding: '0 12px', gap: 8, borderRadius: 12, background: '#f2f4f7', border: `2px solid ${accent}`, fontSize: 16, color: INK }}>
            <span>{str(spec, 'query', 'lisb')}</span>
            <span style={{ width: 1.5, height: 20, background: accent, marginLeft: -6 }} />
            <span className="flex-1" />
            <Icon name="CircleX" size={18} color="#98a2b3" fill="#e4e7ec" />
          </span>
        </div>
        <div className="flex flex-col" style={{ padding: '14px 0' }}>
          <span style={{ padding: '0 18px 6px', fontSize: 12, fontWeight: 600, letterSpacing: 0.6, color: SUB }}>RECENT</span>
          {list(spec, 'recent').map((r) => (
            <span key={r} className="flex items-center" style={{ height: 44, padding: '0 18px', gap: 14, fontSize: 15, color: '#344054' }}>
              <Icon name="Clock" size={18} color="#98a2b3" />
              {r}
            </span>
          ))}
          <span style={{ padding: '16px 18px 6px', fontSize: 12, fontWeight: 600, letterSpacing: 0.6, color: SUB }}>DESTINATIONS</span>
          {[
            ['MapPin', 'Lisbon, Portugal', 'City · 2,400 stays'],
            ['Plane', 'Lisbon Humberto Delgado (LIS)', 'Airport · 7 km from centre'],
            ['MapPin', 'Lisbon Coast, Cascais', 'Region · 640 stays'],
          ].map(([ic, t, s]) => (
            <span key={t} className="flex items-center" style={{ padding: '9px 18px', gap: 14 }}>
              <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 10, background: alpha(accent, 0.1), color: accent }}>
                <Icon name={ic} size={19} />
              </span>
              <span className="flex flex-col">
                <span style={{ fontSize: 15, fontWeight: 500, color: INK }}>
                  <b style={{ fontWeight: 700 }}>Lisb</b>
                  {t.slice(4)}
                </span>
                <span style={{ fontSize: 13, color: SUB }}>{s}</span>
              </span>
            </span>
          ))}
          <span style={{ padding: '16px 18px 8px', fontSize: 12, fontWeight: 600, letterSpacing: 0.6, color: SUB }}>POPULAR STAYS</span>
          <div className="flex" style={{ padding: '0 18px', gap: 10 }}>
            {[['city', 'Alfama Loft'], ['sunset', 'Chiado Suites']].map(([s, t]) => (
              <span key={t} className="flex flex-1 flex-col" style={{ gap: 4 }}>
                <span className="overflow-hidden" style={{ height: 70, borderRadius: 10 }}>
                  <Scene name={s} />
                </span>
                <span style={{ fontSize: 13, fontWeight: 500, color: INK }}>{t}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    );

  if (kind === 'ios-done')
    return (
      <Screen platform="ios" w={num(spec, 'width', 360)} h={num(spec, 'height', 660)}>
        <div className="flex flex-1 flex-col items-center" style={{ padding: '60px 28px 0', gap: 10, textAlign: 'center' }}>
          <span className="relative" style={{ width: 92, height: 58, borderRadius: 8, background: 'linear-gradient(135deg, #1f2937, #4b5563)', boxShadow: '0 8px 20px rgba(0,0,0,0.25)', marginBottom: 22 }}>
            <span className="absolute" style={{ left: 10, bottom: 8, fontSize: 9, color: '#fff', letterSpacing: 1 }}>•••• 4021</span>
            <span className="absolute grid place-items-center" style={{ right: -18, bottom: -18, width: 44, height: 44, borderRadius: 22, background: accent, color: '#fff', border: '4px solid #fff' }}>
              <Icon name="Check" size={22} strokeWidth={3.2} />
            </span>
          </span>
          <span style={{ fontSize: 15, fontWeight: 600, color: IOS_GRAY }}>{str(spec, 'eyebrow', 'Halvio Card')}</span>
          <span style={{ fontSize: 46, fontWeight: 700, color: '#000', letterSpacing: -1 }}>{str(spec, 'amount', '$186.00')}</span>
          <span style={{ fontSize: 28, fontWeight: 700, color: '#000' }}>{title}</span>
          <span style={{ fontSize: 17, lineHeight: 1.4, color: '#3c3c43', opacity: 0.75 }}>{str(spec, 'body')}</span>
        </div>
        <div className="flex flex-col" style={{ padding: '0 20px 50px', gap: 6 }}>
          <span className="grid place-items-center" style={{ height: 50, borderRadius: 14, background: accent, color: '#fff', fontSize: 17, fontWeight: 600 }}>{str(spec, 'primary', 'Done')}</span>
          <span className="grid place-items-center" style={{ height: 44, color: accent, fontSize: 17 }}>{str(spec, 'secondary', 'View Receipt')}</span>
        </div>
        <HomeIndicator />
      </Screen>
    );

  if (kind === 'ios-scan' || kind === 'm3-scanner') {
    const and = kind === 'm3-scanner';
    const W = num(spec, 'width', 360), H = num(spec, 'height', 660);
    const box = and ? { w: 250, h: 320 } : { w: 250, h: 250 };
    const bx = (W - box.w) / 2, by = and ? 120 : 170;
    const corner = (pos: CSSProperties, rot: number) => (
      <span className="absolute" style={{ ...pos, width: 36, height: 36, borderTop: `4px solid ${and ? '#a8c7fa' : '#ffd60a'}`, borderLeft: `4px solid ${and ? '#a8c7fa' : '#ffd60a'}`, borderTopLeftRadius: and ? 8 : 18, transform: `rotate(${rot}deg)` }} />
    );
    return (
      <Screen platform={platform} w={W} h={H} bg="#000" dark>
        <div className="absolute inset-0" style={{ filter: and ? 'brightness(0.55) saturate(0.6)' : 'blur(2px) brightness(0.7)' }}>
          <Scene name={and ? 'forest' : 'city'} />
        </div>
        {and && (
          <div className="absolute flex flex-col" style={{ left: bx + 10, top: by + 12, width: box.w - 20, height: box.h - 24, padding: 16, gap: 7, background: '#faf7f0', transform: 'rotate(-2deg)', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#111' }}>TABERNA DA RUA</span>
            <span style={{ fontSize: 9, color: '#555' }}>Rua da Saudade 8 · Lisboa · 01/11/2026</span>
            {['Bacalhau à Brás  18,50', 'Polvo grelhado  22,00', 'Vinho verde  14,00', 'Pastéis de nata ×3  4,50'].map((l) => (
              <span key={l} style={{ fontSize: 10, color: '#222', fontFamily: 'ui-monospace, monospace' }}>{l}</span>
            ))}
            <span style={{ fontSize: 11, fontWeight: 700, color: '#111', marginTop: 'auto', fontFamily: 'ui-monospace, monospace' }}>TOTAL  €59,00</span>
          </div>
        )}
        {!and && <Cutout x={bx} y={by} w={box.w} h={box.h} r={28} dim={0.55} />}
        <div className="absolute z-20" style={{ left: bx, top: by, width: box.w, height: box.h }}>
          {corner({ left: -2, top: -2 }, 0)}
          {corner({ right: -2, top: -2 }, 90)}
          {corner({ right: -2, bottom: -2 }, 180)}
          {corner({ left: -2, bottom: -2 }, 270)}
        </div>
        <div className="absolute inset-x-0 z-30 flex items-center justify-between" style={{ top: and ? 40 : 54, padding: '0 16px', color: '#fff' }}>
          <span className="grid place-items-center" style={{ ...(and ? { background: 'rgba(0,0,0,0.35)' } : glass(true)), width: 44, height: 44, borderRadius: 22 }}>
            <Icon name="X" size={22} />
          </span>
          <span style={{ fontSize: 17, fontWeight: 600 }}>{title}</span>
          <span className="grid place-items-center" style={{ ...(and ? { background: 'rgba(0,0,0,0.35)' } : glass(true)), width: 44, height: 44, borderRadius: 22 }}>
            <Icon name={and ? 'Zap' : 'Flashlight'} size={20} />
          </span>
        </div>
        <span className="absolute inset-x-0 z-30 flex justify-center" style={{ top: by + box.h + 24 }}>
          <span style={{ ...(and ? { background: '#d3e3fd', color: '#041e49' } : { ...glass(true), color: '#fff' }), padding: '9px 16px', borderRadius: and ? 8 : 20, fontSize: 15, fontWeight: 500 }}>{str(spec, 'hint')}</span>
        </span>
        <div className="absolute inset-x-0 z-30 flex items-center justify-between" style={{ bottom: and ? 40 : 54, padding: '0 36px', color: '#fff' }}>
          {and ? (
            <>
              <span className="overflow-hidden" style={{ width: 44, height: 44, borderRadius: 10, border: '2px solid #fff' }}>
                <Scene name="desert" />
              </span>
              <span className="grid place-items-center" style={{ width: 76, height: 76, borderRadius: 38, border: '4px solid #fff' }}>
                <span style={{ width: 60, height: 60, borderRadius: 30, background: '#fff' }} />
              </span>
              <span className="grid place-items-center" style={{ width: 44, height: 44, borderRadius: 22, background: 'rgba(0,0,0,0.35)' }}>
                <Icon name="Images" size={22} />
              </span>
            </>
          ) : (
            <span className="w-full text-center" style={{ fontSize: 17, color: '#ffd60a' }}>{str(spec, 'secondary', 'Enter Code Manually')}</span>
          )}
        </div>
        {!and && <HomeIndicator dark />}
      </Screen>
    );
  }

  if (kind === 'ios-viewer')
    return (
      <Screen platform="ios" w={num(spec, 'width', 360)} h={num(spec, 'height', 660)} bg="#000" dark>
        <div className="flex items-center justify-between" style={{ height: 44, padding: '0 8px', color: '#fff', fontSize: 17 }}>
          <span className="grid place-items-center" style={{ ...glass(true), width: 40, height: 40, borderRadius: 20 }}>
            <Icon name="ChevronLeft" size={24} />
          </span>
          <span className="flex flex-col items-center" style={{ lineHeight: 1.2 }}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>{title}</span>
            <span style={{ fontSize: 12, opacity: 0.7 }}>{str(spec, 'subtitle', '9:41 AM')}</span>
          </span>
          <span style={{ ...glass(true), height: 40, padding: '0 14px', borderRadius: 20, display: 'grid', placeItems: 'center', fontSize: 16 }}>Edit</span>
        </div>
        <div className="flex flex-1 items-center">
          <div className="relative w-full" style={{ height: 300 }}>
            <Scene name={str(spec, 'scene', 'mountains')} />
            <span className="absolute flex items-center" style={{ top: 10, left: 10, gap: 4, padding: '3px 8px', borderRadius: 6, background: 'rgba(255,255,255,0.8)', color: '#000', fontSize: 12, fontWeight: 600 }}>
              <Icon name="CircleDot" size={13} /> LIVE
            </span>
          </div>
        </div>
        <div className="flex justify-center" style={{ gap: 2, marginBottom: 14 }}>
          {['ocean', 'forest', 'mountains', 'sunset', 'city', 'aurora', 'desert'].map((s, i) => (
            <span key={s} className="overflow-hidden" style={{ width: i === 2 ? 34 : 22, height: 34, borderRadius: 2 }}>
              <Scene name={s} />
            </span>
          ))}
        </div>
        <div className="flex items-center justify-between" style={{ padding: '0 18px 46px', color: '#fff' }}>
          {['Share', 'Heart', 'Info', 'Trash2'].map((ic) => (
            <span key={ic} className="grid place-items-center" style={{ ...glass(true), width: 48, height: 48, borderRadius: 24 }}>
              <Icon name={ic} size={22} fill={ic === 'Heart' ? '#fff' : 'none'} />
            </span>
          ))}
        </div>
        <HomeIndicator dark />
      </Screen>
    );

  // m3-dialog: full-screen dialog
  const fields = pipes(spec, 'fields').map((f) => f.split('=').map((s) => s.trim()));
  return (
    <Screen platform="android" w={num(spec, 'width', 360)} h={num(spec, 'height', 640)}>
      <div data-m="top-app-bar" className="flex items-center" style={{ height: 56, padding: '0 8px 0 4px' }}>
        <span className="grid place-items-center" style={{ width: 48, height: 48, color: M.onSurface }}>
          <Icon name="X" size={24} />
        </span>
        <span className="flex-1" style={{ fontSize: 22, color: M.onSurface }}>{title}</span>
        <span style={{ padding: '10px 12px', fontSize: 14, fontWeight: 500, color: accent }}>{str(spec, 'primary', 'Save')}</span>
      </div>
      <div className="flex flex-col" style={{ padding: '16px 16px 0', gap: 22 }}>
        {fields.map(([label, value, ic]) => (
          <div key={label} className="relative flex items-center" style={{ height: 56, padding: '0 16px', gap: 12, borderRadius: 4, border: `1px solid ${label === fields[0][0] ? accent : M.outline}`, boxShadow: label === fields[0][0] ? `inset 0 0 0 1px ${accent}` : undefined }}>
            {ic && <Icon name={ic} size={22} color={M.onVar} />}
            <span className="flex-1" style={{ fontSize: 16, color: M.onSurface }}>{value}</span>
            <span className="absolute" style={{ top: -9, left: 12, padding: '0 4px', background: M.surface, fontSize: 12, color: label === fields[0][0] ? accent : M.onVar }}>{label}</span>
          </div>
        ))}
        <span className="flex items-center" style={{ gap: 12, fontSize: 16, color: M.onSurface }}>
          <span className="relative" style={{ width: 52, height: 32, borderRadius: 16, background: accent }}>
            <span className="absolute grid place-items-center" style={{ right: 4, top: 4, width: 24, height: 24, borderRadius: 12, background: '#fff', color: accent }}>
              <Icon name="Check" size={14} strokeWidth={3} />
            </span>
          </span>
          {str(spec, 'toggle', 'Notify guests')}
        </span>
      </div>
    </Screen>
  );
}

/* ------------------------------------------------------------------ */
/* Tooltip                                                             */
/* ------------------------------------------------------------------ */

/**
 * kind: web-plain · web-rich · web-shortcut · ios-edit (edit menu over selection) · ios-callout
 * (map annotation) · ios-help (iPad pointer .help) · m3-plain · m3-rich · m3-selection
 */
export function TooltipR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-edit' : platform === 'android' ? 'm3-plain' : 'web-plain');
  const accent = str(spec, 'accent', platform === 'ios' ? IOS_BLUE : platform === 'android' ? M.primary : '#3b5bdb');
  const text = str(spec, 'text', 'Tooltip');
  const title = str(spec, 'title');
  const icons = list(spec, 'icons');
  const hover = num(spec, 'hover', 0);
  const items = pipes(spec, 'items');

  if (kind === 'web-plain' || kind === 'web-shortcut') {
    const keys = list(spec, 'keys');
    const bw = 36, gap = 4, pad = 6;
    const cx = pad + hover * (bw + gap) + bw / 2;
    return (
      <div data-m-root className="relative flex flex-col" style={{ width: num(spec, 'width', 380), padding: '64px 20px 24px', borderRadius: 12, background: '#f9fafb', border: `1px solid ${LINE}`, fontFamily: PLATFORM_FONT.web }}>
        <div className="relative self-start">
          <div className="flex items-center" style={{ padding: pad, gap, borderRadius: 10, background: '#fff', border: `1px solid ${LINE}`, boxShadow: '0 1px 2px rgba(16,24,40,0.05)' }}>
            {icons.map((ic, i) => (
              <span key={ic + i} aria-describedby={i === hover ? 'tip' : undefined} className="grid place-items-center" style={{ width: bw, height: bw, borderRadius: 7, background: i === hover ? '#f2f4f7' : undefined, color: i === hover ? INK : '#475467' }}>
                <Icon name={ic} size={18} strokeWidth={ic === 'Bold' ? 2.8 : 2} />
              </span>
            ))}
          </div>
          <div id="tip" role="tooltip" data-m="tooltip" className="absolute flex items-center" style={{ bottom: `calc(100% + 8px)`, left: cx, transform: 'translateX(-50%)', padding: '6px 10px', gap: 8, borderRadius: 6, background: str(spec, 'bg', '#101828'), color: '#fff', fontSize: 12.5, fontWeight: 500, whiteSpace: 'nowrap', boxShadow: '0 4px 12px rgba(16,24,40,0.18)' }}>
            {text}
            {keys.length > 0 && (
              <span className="flex" style={{ gap: 3 }}>
                {keys.map((k) => (
                  <kbd key={k} style={{ minWidth: 18, height: 18, padding: '0 4px', borderRadius: 4, background: 'rgba(255,255,255,0.14)', fontSize: 11.5, fontFamily: 'inherit', display: 'grid', placeItems: 'center', color: 'rgba(255,255,255,0.85)' }}>{k}</kbd>
                ))}
              </span>
            )}
            <Arrow dir="down" color={str(spec, 'bg', '#101828')} />
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'web-rich')
    return (
      <div data-m-root className="relative flex flex-col" style={{ width: num(spec, 'width', 400), padding: 20, borderRadius: 12, background: '#f9fafb', border: `1px solid ${LINE}`, fontFamily: PLATFORM_FONT.web }}>
        <div className="flex flex-col" style={{ padding: 18, gap: 4, borderRadius: 12, background: '#fff', border: `1px solid ${LINE}`, width: 220 }}>
          <span className="flex items-center" style={{ gap: 6, fontSize: 13.5, fontWeight: 500, color: SUB }}>
            {str(spec, 'metric', 'Net revenue')}
            <span aria-describedby="rich-tip" style={{ color: accent }}>
              <Icon name="Info" size={15} />
            </span>
          </span>
          <span style={{ fontSize: 28, fontWeight: 700, color: INK, letterSpacing: -0.5 }}>{str(spec, 'value', '$84,210')}</span>
          <span className="flex items-center" style={{ gap: 4, fontSize: 13, color: '#067647', fontWeight: 600 }}>
            <Icon name="TrendingUp" size={14} /> 12.4% vs last month
          </span>
        </div>
        <div style={{ height: 118 }} />
        <div id="rich-tip" role="tooltip" data-m="tooltip" className="absolute flex flex-col" style={{ left: 118, top: 66, width: 264, padding: '14px 16px', gap: 6, borderRadius: 10, background: '#fff', border: `1px solid ${LINE}`, boxShadow: '0 12px 24px -6px rgba(16,24,40,0.18)' }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: INK }}>{title}</span>
          <span style={{ fontSize: 13.5, lineHeight: 1.5, color: '#475467' }}>{text}</span>
          <span className="flex items-center" style={{ gap: 4, fontSize: 13.5, fontWeight: 600, color: accent, marginTop: 2 }}>
            {str(spec, 'link', 'How it’s calculated')}
            <Icon name="ArrowUpRight" size={14} />
          </span>
          <Arrow dir="up" color="#fff" border={LINE} at="24px" />
        </div>
      </div>
    );

  if (kind === 'ios-edit') {
    const bg = str(spec, 'bg', 'rgba(28,28,30,0.94)');
    return (
      <Screen platform="ios" w={num(spec, 'width', 360)} h={num(spec, 'height', 420)}>
        <div className="flex items-center" style={{ height: 52, padding: '0 12px', gap: 10, borderBottom: `0.5px solid ${IOS_SEP}` }}>
          <Icon name="ChevronLeft" size={28} color={IOS_BLUE} strokeWidth={2.4} />
          <Face name="Maya Chen" size={34} i={0} />
          <span style={{ fontSize: 16, fontWeight: 600, color: '#000' }}>Maya Chen</span>
        </div>
        <div className="flex flex-col" style={{ padding: '16px 14px', gap: 8 }}>
          <span className="self-start" style={{ maxWidth: 250, padding: '8px 13px', borderRadius: 18, background: '#e9e9eb', fontSize: 17, lineHeight: 1.3, color: '#000' }}>Here’s the address for dinner tonight</span>
          <span className="relative self-start" style={{ maxWidth: 270, marginTop: 64, padding: '8px 13px', borderRadius: 18, background: '#e9e9eb', fontSize: 17, lineHeight: 1.3, color: '#000' }}>
            Taberna da Rua, <span style={{ background: alpha(IOS_BLUE, 0.25) }}>Rua da Saudade 8, 1100-583 Lisboa</span> — table at 20:30 🍷
            <span className="absolute" style={{ left: 127, top: 6, width: 2, height: 24, background: IOS_BLUE }} />
            <span className="absolute" style={{ left: 123, top: 0, width: 10, height: 10, borderRadius: 5, background: IOS_BLUE }} />
            <div data-m="tooltip" role="menu" className="absolute flex items-center" style={{ bottom: 'calc(100% + 12px)', left: -2, height: 40, borderRadius: 10, background: bg, backdropFilter: 'blur(20px)', color: '#fff', fontSize: 15, boxShadow: '0 8px 24px rgba(0,0,0,0.25)', whiteSpace: 'nowrap' }}>
              {items.map((it, i) => (
                <span key={it} className="flex items-center" style={{ height: '100%', padding: '0 12px', borderLeft: i ? '0.5px solid rgba(255,255,255,0.25)' : undefined }}>
                  {it}
                </span>
              ))}
              <span className="flex items-center" style={{ height: '100%', padding: '0 8px', borderLeft: '0.5px solid rgba(255,255,255,0.25)' }}>
                <Icon name="ChevronRight" size={16} />
              </span>
              <Arrow dir="down" color={bg} at="150px" />
            </div>
          </span>
          <span className="self-end" style={{ maxWidth: 250, padding: '8px 13px', borderRadius: 18, background: IOS_BLUE, fontSize: 17, lineHeight: 1.3, color: '#fff' }}>Perfect, see you there!</span>
        </div>
      </Screen>
    );
  }

  if (kind === 'ios-callout')
    return (
      <Screen platform="ios" w={num(spec, 'width', 360)} h={num(spec, 'height', 460)}>
        <MapBg />
        <span className="absolute z-10 grid place-items-center" style={{ left: 166, top: 262, width: 30, height: 30, borderRadius: 15, background: '#ff9500', color: '#fff', border: '2.5px solid #fff', boxShadow: '0 3px 8px rgba(0,0,0,0.3)' }}>
          <Icon name={str(spec, 'pinIcon', 'UtensilsCrossed')} size={15} />
        </span>
        <div data-m="tooltip" className="absolute z-20 flex items-center" style={{ left: 50, top: 180, width: 262, padding: 8, gap: 10, borderRadius: 14, background: '#fff', boxShadow: '0 8px 28px rgba(0,0,0,0.22)' }}>
          <span className="overflow-hidden" style={{ width: 52, height: 52, borderRadius: 8 }}>
            <Scene name={str(spec, 'scene', 'sunset')} />
          </span>
          <span className="flex flex-1 flex-col" style={{ gap: 1 }}>
            <span style={{ fontSize: 16, fontWeight: 600, color: '#000' }}>{title}</span>
            <span style={{ fontSize: 13, color: IOS_GRAY }}>{text}</span>
          </span>
          <span style={{ color: accent }}>
            <Icon name="Info" size={22} />
          </span>
          <Arrow dir="down" color="#fff" at="131px" />
        </div>
      </Screen>
    );

  if (kind === 'ios-help') {
    const cx = 14 + hover * 44 + 18;
    return (
      <Screen platform="ios" w={num(spec, 'width', 460)} h={num(spec, 'height', 220)} radius={18} status={false} bg="#f6f6f6">
        <div className="flex items-center" style={{ height: 52, padding: '0 14px', gap: 8, background: '#fff', borderBottom: `0.5px solid ${IOS_SEP}` }}>
          {icons.map((ic, i) => (
            <span key={ic} className="grid place-items-center" style={{ width: 36, height: 36, borderRadius: 10, background: i === hover ? 'rgba(118,118,128,0.16)' : undefined, color: accent }}>
              <Icon name={ic} size={21} />
            </span>
          ))}
          <span className="flex flex-1 items-center justify-center" style={{ height: 36, borderRadius: 10, background: 'rgba(118,118,128,0.12)', fontSize: 15, color: '#000', gap: 6 }}>
            <Icon name="Lock" size={13} /> lisboa.travel
          </span>
        </div>
        <span className="absolute z-10" style={{ left: cx + 6, top: 40, width: 0, height: 0 }}>
          <span className="block" style={{ width: 16, height: 16, borderRadius: 8, background: 'rgba(60,60,67,0.35)', border: '1px solid rgba(255,255,255,0.8)' }} />
        </span>
        <div data-m="tooltip" role="tooltip" className="absolute z-20" style={{ left: cx + 4, top: 66, padding: '5px 9px', borderRadius: 7, background: '#fff', border: '0.5px solid rgba(0,0,0,0.15)', boxShadow: '0 4px 14px rgba(0,0,0,0.14)', fontSize: 13, color: '#000', whiteSpace: 'nowrap' }}>
          {text}
        </div>
        <div className="flex flex-col" style={{ padding: '18px 24px', gap: 6 }}>
          <span style={{ fontSize: 22, fontWeight: 700, fontFamily: 'Georgia, serif', color: '#000' }}>48 hours in Lisbon</span>
          <span style={{ fontSize: 15, color: '#3c3c43', lineHeight: 1.5 }}>Trams, tiles and pastéis — the slow way through Alfama.</span>
        </div>
      </Screen>
    );
  }

  if (kind === 'm3-selection')
    return (
      <Screen platform="android" w={num(spec, 'width', 360)} h={num(spec, 'height', 380)}>
        <div className="flex items-center" style={{ height: 64, padding: '0 4px' }}>
          <span className="grid place-items-center" style={{ width: 48, height: 48, color: M.onSurface }}>
            <Icon name="ArrowLeft" size={24} />
          </span>
          <span style={{ fontSize: 22, color: M.onSurface }}>Edit note</span>
        </div>
        <div className="relative" style={{ margin: '70px 16px 0', padding: '0 4px' }}>
          <span style={{ fontSize: 16, lineHeight: 1.6, color: M.onSurface }}>
            Loft door code is <span style={{ background: alpha(M.primary, 0.3) }}>4417#</span> and the Wi-Fi password is on the fridge.
          </span>
          <span className="absolute" style={{ left: 134, top: 22, width: 16, height: 16, borderRadius: '50% 0 50% 50%', background: M.primary }} />
          <span className="absolute" style={{ left: 182, top: 22, width: 16, height: 16, borderRadius: '0 50% 50% 50%', background: M.primary }} />
          <div data-m="tooltip" role="menu" className="absolute flex items-center" style={{ bottom: 'calc(100% + 8px)', left: 40, height: 48, padding: '0 4px', borderRadius: 24, background: M.surface, boxShadow: '0 2px 6px 2px rgba(0,0,0,0.15), 0 1px 2px rgba(0,0,0,0.3)', whiteSpace: 'nowrap' }}>
            {items.map((it) => (
              <span key={it} style={{ padding: '0 12px', fontSize: 14, fontWeight: 500, color: M.onSurface }}>{it}</span>
            ))}
            <span className="grid place-items-center" style={{ width: 36, color: M.onVar }}>
              <Icon name="EllipsisVertical" size={20} />
            </span>
          </div>
        </div>
      </Screen>
    );

  if (kind === 'm3-rich')
    return (
      <Screen platform="android" w={num(spec, 'width', 360)} h={num(spec, 'height', 420)}>
        <div className="flex items-center" style={{ height: 64, padding: '0 16px', fontSize: 22, color: M.onSurface }}>Flights to Lisbon</div>
        <div className="flex flex-col" style={{ margin: '0 16px', padding: 16, gap: 10, borderRadius: 12, background: M.scl, border: `1px solid ${M.outlineVar}` }}>
          <span className="flex items-center justify-between" style={{ fontSize: 16, color: M.onSurface }}>
            <span>18:05 – 06:40<sup style={{ fontSize: 11 }}>+1</sup></span>
            <span style={{ fontWeight: 500 }}>$612</span>
          </span>
          <span style={{ fontSize: 14, color: M.onVar }}>Nonstop · 7h 35m · JFK–LIS</span>
          <span className="flex items-center self-start" style={{ height: 32, padding: '0 8px 0 10px', gap: 6, borderRadius: 8, background: '#c4eed0', color: '#072711', fontSize: 14, fontWeight: 500 }}>
            <Icon name="Leaf" size={16} />
            {str(spec, 'chip', '−18% CO₂')}
            <Icon name="Info" size={16} />
          </span>
        </div>
        <div data-m="tooltip" role="tooltip" className="absolute flex flex-col" style={{ left: 40, top: 28 + 64 + 128, width: 280, padding: '12px 16px 4px', gap: 4, borderRadius: 12, background: M.sc, boxShadow: '0 2px 6px 2px rgba(0,0,0,0.15), 0 1px 2px rgba(0,0,0,0.3)' }}>
          <span style={{ fontSize: 14, fontWeight: 500, color: M.onVar }}>{title}</span>
          <span style={{ fontSize: 14, lineHeight: 1.45, color: M.onVar }}>{text}</span>
          <span style={{ padding: '10px 12px', marginLeft: -12, fontSize: 14, fontWeight: 500, color: M.primary }}>{str(spec, 'action', 'Learn more')}</span>
          <Arrow dir="up" color={M.sc} at="76px" />
        </div>
      </Screen>
    );

  // m3-plain: plain tooltip under a top app bar action
  const ix = num(spec, 'width', 360) - 4 - (icons.length - hover) * 48 + 24;
  return (
    <Screen platform="android" w={num(spec, 'width', 360)} h={num(spec, 'height', 340)}>
      <div className="flex items-center" style={{ height: 64, padding: '0 4px' }}>
        <span className="grid place-items-center" style={{ width: 48, height: 48, color: M.onSurface }}>
          <Icon name="ArrowLeft" size={24} />
        </span>
        <span className="flex-1" style={{ fontSize: 22, color: M.onSurface }}>{str(spec, 'screenTitle', 'Photo')}</span>
        {icons.map((ic, i) => (
          <span key={ic} className="grid place-items-center" style={{ width: 48, height: 48, color: M.onVar }}>
            <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, background: i === hover ? alpha(M.onVar, 0.12) : undefined }}>
              <Icon name={ic} size={24} />
            </span>
          </span>
        ))}
      </div>
      <div className="overflow-hidden" style={{ margin: '8px 16px', height: 200, borderRadius: 28 }}>
        <Scene name={str(spec, 'scene', 'ocean')} />
      </div>
      <div data-m="tooltip" role="tooltip" className="absolute z-10" style={{ top: 28 + 56, ...(ix > num(spec, 'width', 360) - 80 ? { right: 8 } : { left: ix, transform: 'translateX(-50%)' }), height: 24, padding: '0 8px', display: 'grid', placeItems: 'center', borderRadius: 4, background: M.inverse, color: '#f5eff7', fontSize: 12, whiteSpace: 'nowrap' }}>
        {text}
      </div>
    </Screen>
  );
}

/* ------------------------------------------------------------------ */
/* Logo                                                                */
/* ------------------------------------------------------------------ */

/** iOS app icon corner radius: 22.37% of the side (continuous squircle approximated). */
const IOS_ICON_R = 0.2237;
type IconShape = 'ios' | 'circle' | 'squircle' | 'rounded' | 'teardrop';
function shapeRadius(shape: IconShape, s: number): string | number {
  if (shape === 'circle') return s / 2;
  if (shape === 'squircle') return '38%';
  if (shape === 'rounded') return s * 0.16;
  if (shape === 'teardrop') return `${s / 2}px ${s / 2}px ${s * 0.16}px ${s / 2}px`;
  return s * IOS_ICON_R;
}
function AppIcon({ size, glyph, c1, c2, shape = 'ios', tint }: { size: number; glyph: string; c1: string; c2: string; shape?: IconShape; tint?: { bg: string; fg: string } }) {
  const isMark = (MARK_SHAPES as readonly string[]).includes(glyph);
  const fg = tint ? tint.fg : '#fff';
  return (
    <span
      className="relative grid shrink-0 place-items-center overflow-hidden"
      style={{ width: size, height: size, borderRadius: shapeRadius(shape, size), background: tint ? tint.bg : `linear-gradient(160deg, ${c1}, ${c2})`, boxShadow: shape === 'ios' && !tint ? 'inset 0 1px 0 rgba(255,255,255,0.25)' : undefined }}
    >
      {!tint && <span className="absolute inset-x-0 top-0" style={{ height: '50%', background: 'linear-gradient(rgba(255,255,255,0.18), transparent)' }} />}
      {isMark ? <Mark shape={glyph} size={size * 0.56} color={fg} color2={tint ? undefined : alpha('#ffffff', 0.6)} /> : <Icon name={glyph} size={size * 0.5} color={fg} strokeWidth={2.2} />}
    </span>
  );
}
/** "Name:glyph:#c1:#c2" entries, `|`-separated. */
const parseIcons = (spec: ComponentSpec, key: string) => pipes(spec, key).map((e) => {
  const [name, glyph, c1, c2] = e.split(':').map((s) => s.trim());
  return { name, glyph: glyph || 'spark', c1: c1 || '#3b5bdb', c2: c2 || c1 || '#1e3a8a' };
});

/**
 * kind: cloud (Trusted-by logo cloud) · lockup (horizontal / stacked / reversed) · sizes (favicon
 * → hero scale) · app-icons (iOS home screen) · appearances (iOS light/dark/tinted/clear) ·
 * store (App Store lockup) · adaptive (Android masks) · themed (Material You monochrome) · splash
 */
export function LogoR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'app-icons' : platform === 'android' ? 'adaptive' : 'cloud');
  const brand = str(spec, 'brand', 'Fernway');
  const mark = str(spec, 'mark', 'leaf');
  const c1 = str(spec, 'color', '#0f9d58');
  const c2 = str(spec, 'color2', '#0b6b3c');
  const font = PLATFORM_FONT[platform];

  if (kind === 'cloud') {
    const brands = pipes(spec, 'brands').map((b) => b.split(':').map((s) => s.trim()));
    const mono = bool(spec, 'mono', true);
    const palette = ['#e5484d', '#3b5bdb', '#f59e0b', '#12a150', '#7c3aed', '#0891b2', '#db2777', '#101828'];
    return (
      <div data-m-root className="flex flex-col items-center" style={{ width: num(spec, 'width', 560), padding: '28px 24px', gap: 22, borderRadius: 12, background: str(spec, 'bg', '#fff'), border: `1px solid ${LINE}`, fontFamily: font }}>
        <span style={{ fontSize: 14, fontWeight: 500, color: SUB }}>{str(spec, 'heading', 'Trusted by 4,000+ finance teams')}</span>
        <div className="grid grid-cols-4 w-full" style={{ rowGap: 26, columnGap: 18 }}>
          {brands.map(([shape, name], i) => (
            <span key={name} data-m={i === 0 ? 'logo' : undefined} className="flex items-center justify-center" style={{ gap: 7, color: mono ? '#667085' : INK }}>
              <Mark shape={shape} size={22} color={mono ? '#667085' : palette[i % palette.length]} />
              <span style={{ fontSize: 16.5, fontWeight: i % 3 === 0 ? 800 : i % 3 === 1 ? 600 : 700, letterSpacing: i % 2 ? -0.3 : 0.2, fontFamily: i % 4 === 3 ? 'Georgia, serif' : undefined }}>{name}</span>
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'lockup') {
    const cell = (bg: string, children: ReactNode, label: string, dark?: boolean) => (
      <div className="flex flex-col" style={{ gap: 6 }}>
        <div className="grid place-items-center" style={{ height: 120, borderRadius: 10, background: bg, border: dark ? undefined : `1px solid ${LINE}` }}>
          {children}
        </div>
        <span style={{ fontSize: 12, fontWeight: 500, color: SUB }}>{label}</span>
      </div>
    );
    const word = (color: string, size = 24) => <span style={{ fontSize: size, fontWeight: 700, letterSpacing: -0.5, color }}>{brand}</span>;
    return (
      <div data-m-root className="grid grid-cols-2" style={{ width: num(spec, 'width', 520), padding: 20, gap: 16, borderRadius: 12, background: '#fff', border: `1px solid ${LINE}`, fontFamily: font }}>
        {cell('#fff', <span data-m="logo" className="flex items-center" style={{ gap: 10 }}><Mark shape={mark} size={32} color={c1} color2="#fff" />{word(INK)}</span>, 'Primary · horizontal')}
        {cell('#f6fbf8', <span className="flex flex-col items-center" style={{ gap: 8 }}><Mark shape={mark} size={40} color={c1} color2="#f6fbf8" />{word(INK, 20)}</span>, 'Stacked · square spaces')}
        {cell(c2, <span className="flex items-center" style={{ gap: 10 }}><Mark shape={mark} size={32} color="#fff" color2={c2} />{word('#fff')}</span>, 'Reversed · on brand', true)}
        {cell('#101828', <span className="flex items-center" style={{ gap: 14 }}><AppIcon size={56} glyph={mark} c1={c1} c2={c2} /><Mark shape={mark} size={28} color="#fff" color2="#101828" /></span>, 'Icon & mark only', true)}
      </div>
    );
  }

  if (kind === 'sizes') {
    const sizes = list(spec, 'sizes').map(Number);
    return (
      <div data-m-root className="flex flex-col" style={{ width: num(spec, 'width', 520), padding: 20, gap: 18, borderRadius: 12, background: '#fff', border: `1px solid ${LINE}`, fontFamily: font }}>
        <div className="flex items-end" style={{ height: 36, gap: 0, background: '#dee1e6', borderRadius: '10px 10px 0 0', padding: '0 8px' }}>
          <span className="flex items-center" style={{ height: 30, width: 220, padding: '0 10px', gap: 8, borderRadius: '8px 8px 0 0', background: '#fff', fontSize: 12.5, color: '#3c4043' }}>
            <AppIcon size={16} glyph={mark} c1={c1} c2={c2} shape="rounded" />
            <span className="flex-1 truncate">{brand} — Expenses</span>
            <Icon name="X" size={13} />
          </span>
        </div>
        <div className="flex items-end justify-between" style={{ padding: '0 6px' }}>
          {sizes.map((s) => (
            <span key={s} className="flex flex-col items-center" style={{ gap: 8 }}>
              <AppIcon size={s} glyph={mark} c1={c1} c2={c2} shape={s <= 32 ? 'rounded' : 'ios'} />
              <span style={{ fontSize: 12, fontWeight: 500, color: SUB, fontVariantNumeric: 'tabular-nums' }}>{s}px</span>
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'app-icons') {
    const apps = parseIcons(spec, 'icons');
    return (
      <Screen platform="ios" w={num(spec, 'width', 360)} h={num(spec, 'height', 420)} dark bg="#000">
        <div className="absolute inset-0" style={{ filter: 'saturate(1.2)' }}>
          <Scene name={str(spec, 'wallpaper', 'aurora')} />
        </div>
        <div className="relative grid grid-cols-4" style={{ padding: '18px 22px', rowGap: 20, columnGap: 18 }}>
          {apps.map((a, i) => (
            <span key={a.name} data-m={i === 0 ? 'logo' : undefined} className="flex flex-col items-center" style={{ gap: 5 }}>
              <AppIcon size={62} glyph={a.glyph} c1={a.c1} c2={a.c2} />
              <span style={{ fontSize: 11.5, color: '#fff', textShadow: '0 1px 2px rgba(0,0,0,0.4)' }}>{a.name}</span>
            </span>
          ))}
        </div>
        <div className="absolute flex justify-around" style={{ left: 12, right: 12, bottom: 22, padding: 14, borderRadius: 32, ...glass(true) }}>
          {apps.slice(0, 4).map((a) => (
            <AppIcon key={a.name} size={58} glyph={a.glyph} c1={a.c1} c2={a.c2} />
          ))}
        </div>
      </Screen>
    );
  }

  if (kind === 'appearances') {
    const variants: [string, ReactNode, string][] = [
      ['Default', <AppIcon size={92} glyph={mark} c1={c1} c2={c2} />, '#f2f2f7'],
      ['Dark', <AppIcon size={92} glyph={mark} c1="#1c1c1e" c2="#000" tint={{ bg: 'linear-gradient(160deg,#2c2c2e,#0a0a0a)', fg: c1 }} />, '#1c1c1e'],
      ['Tinted', <AppIcon size={92} glyph={mark} c1="#000" c2="#000" tint={{ bg: 'linear-gradient(160deg,#3a2a12,#120c04)', fg: '#f5c26b' }} />, '#2b2116'],
      ['Clear', <span className="relative" style={{ display: 'inline-block' }}><AppIcon size={92} glyph={mark} c1="#000" c2="#000" tint={{ bg: 'rgba(255,255,255,0.22)', fg: '#fff' }} /></span>, 'scene'],
    ];
    return (
      <div data-m-root className="grid grid-cols-2" style={{ width: num(spec, 'width', 360), gap: 10, padding: 10, borderRadius: 24, background: '#fff', border: `1px solid ${LINE}`, fontFamily: font }}>
        {variants.map(([label, icon, bg]) => (
          <div key={label} className="relative flex flex-col items-center justify-center overflow-hidden" style={{ height: 156, gap: 10, borderRadius: 18, background: bg === 'scene' ? undefined : bg }}>
            {bg === 'scene' && (
              <div className="absolute inset-0">
                <Scene name="mountains" />
              </div>
            )}
            <span className="relative" style={{ backdropFilter: bg === 'scene' ? 'blur(10px)' : undefined, borderRadius: 92 * IOS_ICON_R }}>{icon}</span>
            <span className="relative" style={{ fontSize: 13, fontWeight: 600, color: bg === '#f2f2f7' ? '#3c3c43' : '#fff' }}>{label}</span>
          </div>
        ))}
      </div>
    );
  }

  if (kind === 'store')
    return (
      <div data-m-root className="flex flex-col" style={{ width: num(spec, 'width', 360), padding: 20, gap: 16, borderRadius: 24, background: '#fff', border: `1px solid ${LINE}`, fontFamily: font }}>
        <div className="flex" style={{ gap: 16 }}>
          <span style={{ borderRadius: 118 * IOS_ICON_R, boxShadow: 'inset 0 0 0 0.5px rgba(0,0,0,0.1)' }}>
            <AppIcon size={118} glyph={mark} c1={c1} c2={c2} />
          </span>
          <div className="flex flex-1 flex-col" style={{ gap: 2, paddingTop: 4 }}>
            <span style={{ fontSize: 21, fontWeight: 700, color: '#000', lineHeight: 1.15 }}>{brand}</span>
            <span style={{ fontSize: 15, color: IOS_GRAY }}>{str(spec, 'subtitle', 'Receipts & expenses on autopilot')}</span>
            <span className="mt-auto flex items-center justify-between">
              <span style={{ height: 30, padding: '0 22px', borderRadius: 15, background: IOS_BLUE, color: '#fff', fontSize: 15, fontWeight: 700, display: 'grid', placeItems: 'center' }}>Get</span>
              <Icon name="Share" size={22} color={IOS_BLUE} />
            </span>
          </div>
        </div>
        <div className="grid grid-cols-4" style={{ borderTop: `0.5px solid ${IOS_SEP}`, paddingTop: 12 }}>
          {[['12K RATINGS', '4.8', '★★★★★'], ['AGE', '4+', 'Years'], ['CHART', '#3', 'Finance'], ['SIZE', '48.2', 'MB']].map(([k, v, s], i) => (
            <span key={k} className="flex flex-col items-center" style={{ gap: 2, borderLeft: i ? `0.5px solid ${IOS_SEP}` : undefined }}>
              <span style={{ fontSize: 10.5, fontWeight: 600, color: IOS_GRAY }}>{k}</span>
              <span style={{ fontSize: 20, fontWeight: 700, color: '#636366' }}>{v}</span>
              <span style={{ fontSize: 11.5, color: IOS_GRAY }}>{s}</span>
            </span>
          ))}
        </div>
      </div>
    );

  if (kind === 'adaptive') {
    const shapes: [IconShape, string][] = [['circle', 'Circle'], ['squircle', 'Squircle'], ['rounded', 'Rounded square'], ['teardrop', 'Teardrop']];
    return (
      <div data-m-root className="flex flex-col" style={{ width: num(spec, 'width', 360), padding: 20, gap: 20, borderRadius: 28, background: M.surface, border: `1px solid ${M.outlineVar}`, fontFamily: font }}>
        <div className="grid grid-cols-4" style={{ gap: 8 }}>
          {shapes.map(([s, l], i) => (
            <span key={s} data-m={i === 0 ? 'logo' : undefined} className="flex flex-col items-center" style={{ gap: 8 }}>
              <AppIcon size={60} glyph={mark} c1={c1} c2={c2} shape={s} />
              <span style={{ fontSize: 11.5, color: M.onVar, textAlign: 'center' }}>{l}</span>
            </span>
          ))}
        </div>
        <div className="flex items-center justify-center" style={{ gap: 16, padding: 16, borderRadius: 16, background: M.sc }}>
          {[['Background', 0], ['Foreground', 1]].map(([l, fgOnly]) => (
            <span key={l as string} className="flex flex-col items-center" style={{ gap: 6 }}>
              <span className="relative grid place-items-center" style={{ width: 92, height: 92, background: fgOnly ? 'repeating-conic-gradient(#e7e0ec 0% 25%, #fff 0% 50%) 0 0 / 14px 14px' : `linear-gradient(160deg, ${c1}, ${c2})`, borderRadius: 4 }}>
                {fgOnly ? <Mark shape={mark} size={44} color={c2} color2={alpha('#ffffff', 0.7)} /> : null}
                <span className="absolute" style={{ width: 61, height: 61, borderRadius: 31, border: `1.5px dashed ${fgOnly ? M.primary : '#fff'}` }} />
              </span>
              <span style={{ fontSize: 12, color: M.onVar }}>{l as string} · 108dp</span>
            </span>
          ))}
          <span className="flex flex-col" style={{ gap: 4, fontSize: 12, color: M.onVar, maxWidth: 90 }}>
            <b style={{ color: M.onSurface, fontWeight: 500 }}>Safe zone</b>
            Keep the mark inside the 66dp circle; the outer 18dp is masked or used for parallax.
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'themed') {
    const apps = parseIcons(spec, 'icons');
    return (
      <Screen platform="android" w={num(spec, 'width', 360)} h={num(spec, 'height', 380)} bg="#e9e3d5">
        <div className="absolute inset-0" style={{ opacity: 0.55 }}>
          <Scene name="desert" />
        </div>
        <div className="relative flex flex-col" style={{ padding: '24px 22px', gap: 22 }}>
          <span style={{ fontSize: 44, fontWeight: 300, color: '#3b2a12', lineHeight: 1 }}>9:30</span>
          <div className="grid grid-cols-4" style={{ rowGap: 18 }}>
            {apps.map((a, i) => (
              <span key={a.name} data-m={i === 0 ? 'logo' : undefined} className="flex flex-col items-center" style={{ gap: 6 }}>
                <AppIcon size={56} glyph={a.glyph} c1={a.c1} c2={a.c2} shape="circle" tint={i < 4 ? { bg: '#ffdcbe', fg: '#2c1600' } : undefined} />
                <span style={{ fontSize: 12, color: '#2c1600' }}>{a.name}</span>
              </span>
            ))}
          </div>
          <span style={{ fontSize: 12, color: '#5a4630' }}>Top row: themed (monochrome layer tinted by wallpaper colours). Bottom row: full-colour adaptive icons.</span>
        </div>
      </Screen>
    );
  }

  // splash (Android 12+ SplashScreen API)
  return (
    <Screen platform="android" w={num(spec, 'width', 320)} h={num(spec, 'height', 600)} bg={str(spec, 'bg', c2)} dark>
      <div className="flex flex-1 flex-col items-center justify-center">
        <span data-m="logo" className="relative grid place-items-center" style={{ width: 192, height: 192, borderRadius: 96, background: alpha('#ffffff', 0.08) }}>
          <span className="absolute" style={{ width: 128, height: 128, borderRadius: 64, border: '1.5px dashed rgba(255,255,255,0.35)' }} />
          <Mark shape={mark} size={96} color="#fff" color2={c2} />
        </span>
      </div>
      <div className="flex flex-col items-center" style={{ paddingBottom: 48, gap: 4, color: '#fff' }}>
        <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: 0.2 }}>{brand}</span>
        <span style={{ fontSize: 12, opacity: 0.7 }}>Icon 240dp with background · mark inside 160dp</span>
      </div>
    </Screen>
  );
}

/* ------------------------------------------------------------------ */
/* Photo                                                               */
/* ------------------------------------------------------------------ */

/**
 * kind: ratios (16:9 · 4:5 · 1:1) · hero (editorial figure with caption + credit) · travel (scrim
 * card) · ios-live (Live Photo + favourite) · ios-memory · ios-grid · m3-hero (hero carousel) ·
 * m3-multibrowse · m3-card (28dp image card)
 */
export function PhotoR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-live' : platform === 'android' ? 'm3-hero' : 'hero');
  const scenes = list(spec, 'scenes');
  const radius = num(spec, 'radius', platform === 'android' ? 28 : platform === 'ios' ? 12 : 16);
  const title = str(spec, 'title');
  const sub = str(spec, 'subtitle');
  const labels = pipes(spec, 'labels');
  const font = PLATFORM_FONT[platform];
  const w = num(spec, 'width', platform === 'web' ? 560 : 360);

  if (kind === 'ratios') {
    const ratios: [string, string, number][] = [['16 / 9', '16:9 · Hero, video', 260], ['4 / 5', '4:5 · Portrait feed', 128], ['1 / 1', '1:1 · Grid, avatar', 116]];
    return (
      <div data-m-root className="flex items-end" style={{ width: w, padding: 20, gap: 14, borderRadius: 12, background: '#fff', border: `1px solid ${LINE}`, fontFamily: font }}>
        {ratios.map(([r, l, cw], i) => (
          <figure key={r} className="flex flex-col" style={{ width: cw, gap: 8, margin: 0 }}>
            <div data-m={i === 0 ? 'image' : undefined} className="overflow-hidden" style={{ aspectRatio: r, borderRadius: radius }}>
              <Scene name={sceneAt(scenes, i)} />
            </div>
            <figcaption style={{ fontSize: 12.5, fontWeight: 500, color: SUB }}>{l}</figcaption>
          </figure>
        ))}
      </div>
    );
  }

  if (kind === 'hero')
    return (
      <figure data-m-root className="flex flex-col" style={{ width: w, gap: 10, margin: 0, fontFamily: font }}>
        <div data-m="image" className="relative overflow-hidden" style={{ aspectRatio: '16 / 9', borderRadius: radius }}>
          <Scene name={sceneAt(scenes, 0)} />
          <span className="absolute flex items-center" style={{ right: 12, bottom: 12, gap: 6, padding: '4px 10px', borderRadius: 999, background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(8px)', color: '#fff', fontSize: 12, fontWeight: 500 }}>
            <Icon name="Camera" size={13} /> {str(spec, 'credit', 'Ana Ribeiro')}
          </span>
        </div>
        <figcaption style={{ fontSize: 14, lineHeight: 1.5, color: '#475467' }}>
          <b style={{ color: INK, fontWeight: 600 }}>{title}</b> {sub}
        </figcaption>
      </figure>
    );

  if (kind === 'travel')
    return (
      <div data-m-root className="relative overflow-hidden" style={{ width: num(spec, 'width', 300), aspectRatio: '4 / 5', borderRadius: radius, fontFamily: font, boxShadow: '0 18px 40px -16px rgba(16,24,40,0.35)' }}>
        <Scene name={sceneAt(scenes, 0)} />
        <div data-m="scrim" className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.25) 45%, transparent 70%)' }} />
        <span className="absolute flex items-center" style={{ top: 14, left: 14, gap: 5, padding: '5px 10px', borderRadius: 999, background: 'rgba(255,255,255,0.9)', fontSize: 12.5, fontWeight: 600, color: INK }}>
          <Icon name="MapPin" size={13} /> {str(spec, 'location', 'Portugal')}
        </span>
        <span className="absolute grid place-items-center" style={{ top: 12, right: 12, width: 36, height: 36, borderRadius: 18, background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(8px)', color: '#fff' }}>
          <Icon name="Heart" size={18} />
        </span>
        <div className="absolute flex flex-col" style={{ left: 18, right: 18, bottom: 18, gap: 4, color: '#fff' }}>
          <span style={{ fontSize: 24, fontWeight: 700, letterSpacing: -0.3, lineHeight: 1.15 }}>{title}</span>
          <span style={{ fontSize: 14, opacity: 0.85 }}>{sub}</span>
          <span className="flex items-center justify-between" style={{ marginTop: 10 }}>
            <span style={{ fontSize: 14 }}>
              <b style={{ fontSize: 18 }}>{str(spec, 'price', '$1,240')}</b> / person
            </span>
            <span style={{ padding: '8px 14px', borderRadius: 999, background: '#fff', color: INK, fontSize: 13.5, fontWeight: 600 }}>View trip</span>
          </span>
        </div>
      </div>
    );

  if (kind === 'ios-live' || kind === 'ios-memory')
    return (
      <div data-m-root className="relative overflow-hidden" style={{ width: w, aspectRatio: kind === 'ios-memory' ? '4 / 5' : '3 / 4', borderRadius: radius, fontFamily: font }}>
        <Scene name={sceneAt(scenes, 0)} />
        {kind === 'ios-live' ? (
          <>
            <span className="absolute flex items-center" style={{ top: 12, left: 12, gap: 4, padding: '3px 8px', borderRadius: 7, background: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(12px)', color: '#1c1c1e', fontSize: 12, fontWeight: 600, letterSpacing: 0.4 }}>
              <Icon name="CircleDot" size={13} strokeWidth={2.4} /> LIVE
            </span>
            <span className="absolute" style={{ left: 12, bottom: 12, color: '#fff', filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.4))' }}>
              <Icon name="Heart" size={22} fill="#fff" />
            </span>
            <span className="absolute flex flex-col items-end" style={{ right: 14, bottom: 12, color: '#fff', textShadow: '0 1px 3px rgba(0,0,0,0.5)' }}>
              <span style={{ fontSize: 15, fontWeight: 600 }}>{title}</span>
              <span style={{ fontSize: 13, opacity: 0.9 }}>{sub}</span>
            </span>
          </>
        ) : (
          <>
            <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.6), transparent 50%)' }} />
            <span className="absolute grid place-items-center" style={{ top: 12, right: 12, width: 32, height: 32, borderRadius: 16, ...glass(true), color: '#fff' }}>
              <Icon name="Play" size={15} fill="#fff" />
            </span>
            <div className="absolute flex flex-col" style={{ left: 18, bottom: 18, color: '#fff' }}>
              <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: 0.6, opacity: 0.85 }}>{str(spec, 'eyebrow', 'MEMORY')}</span>
              <span style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.4, lineHeight: 1.1 }}>{title}</span>
              <span style={{ fontSize: 15, opacity: 0.9 }}>{sub}</span>
            </div>
          </>
        )}
      </div>
    );

  if (kind === 'ios-grid') {
    const sel = list(spec, 'selected').map(Number);
    const cols = num(spec, 'cols', 3);
    return (
      <Screen platform="ios" w={w} h={num(spec, 'height', 480)}>
        <div className="flex items-center justify-between" style={{ padding: '0 16px 10px' }}>
          <span className="flex flex-col">
            <span style={{ fontSize: 28, fontWeight: 700, color: '#000' }}>{title || 'Lisbon'}</span>
            <span style={{ fontSize: 13, color: IOS_GRAY }}>{sub || '214 Photos, 12 Videos'}</span>
          </span>
          <span style={{ padding: '6px 14px', borderRadius: 16, background: 'rgba(118,118,128,0.14)', fontSize: 15, fontWeight: 600, color: '#000' }}>Cancel</span>
        </div>
        <div className="grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 2 }}>
          {Array.from({ length: cols * 4 }, (_, i) => (
            <span key={i} data-m={i === 0 ? 'image' : undefined} className="relative overflow-hidden" style={{ aspectRatio: '1 / 1' }}>
              <Scene name={SCENE_NAMES[(i * 3) % SCENE_NAMES.length]} />
              {i % 5 === 2 && <span className="absolute" style={{ right: 6, bottom: 4, fontSize: 12, fontWeight: 600, color: '#fff', textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>0:42</span>}
              {sel.includes(i) && (
                <span className="absolute grid place-items-center" style={{ right: 6, bottom: 6, width: 22, height: 22, borderRadius: 11, background: IOS_BLUE, border: '1.5px solid #fff', color: '#fff' }}>
                  <Icon name="Check" size={13} strokeWidth={3.2} />
                </span>
              )}
              {sel.includes(i) && <span className="absolute inset-0" style={{ background: 'rgba(255,255,255,0.2)' }} />}
            </span>
          ))}
        </div>
      </Screen>
    );
  }

  if (kind === 'm3-hero' || kind === 'm3-multibrowse') {
    const widths = kind === 'm3-hero' ? [num(spec, 'large', 270), 56] : [num(spec, 'large', 186), 98, 40];
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, padding: '16px 0 18px', gap: 12, borderRadius: 28, background: M.surface, border: `1px solid ${M.outlineVar}`, fontFamily: font }}>
        <span className="flex items-center justify-between" style={{ padding: '0 16px', fontSize: 22, color: M.onSurface }}>
          {title}
          <Icon name="ArrowRight" size={22} color={M.onVar} />
        </span>
        <div className="flex" style={{ padding: '0 16px', gap: 8, overflow: 'hidden' }}>
          {widths.map((cw, i) => (
            <div key={i} data-m={i === 0 ? 'image' : undefined} className="relative shrink-0 overflow-hidden" style={{ width: cw, height: num(spec, 'itemHeight', 220), borderRadius: radius }}>
              <Scene name={sceneAt(scenes, i)} />
              {labels[i] && cw > 90 && (
                <>
                  <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.55), transparent 45%)' }} />
                  <span className="absolute" style={{ left: 16, bottom: 14, fontSize: 16, fontWeight: 500, color: '#fff' }}>{labels[i]}</span>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // m3-card
  return (
    <div data-m-root className="relative overflow-hidden" style={{ width: w, height: num(spec, 'height', 400), borderRadius: radius, fontFamily: font }}>
      <Scene name={sceneAt(scenes, 0)} />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent 55%)' }} />
      <span className="absolute flex items-center" style={{ top: 16, left: 16, height: 32, gap: 6, padding: '0 12px 0 8px', borderRadius: 8, background: 'rgba(255,255,255,0.85)', color: M.onSurface, fontSize: 14, fontWeight: 500 }}>
        <Icon name="Sparkles" size={16} color={M.primary} /> {str(spec, 'chip', 'Highlight')}
      </span>
      <div className="absolute flex items-end justify-between" style={{ left: 20, right: 16, bottom: 18, gap: 12 }}>
        <span className="flex flex-col" style={{ color: '#fff', gap: 2 }}>
          <span style={{ fontSize: 24, lineHeight: 1.2 }}>{title}</span>
          <span style={{ fontSize: 14, opacity: 0.85 }}>{sub}</span>
        </span>
        <span className="grid shrink-0 place-items-center" style={{ width: 56, height: 56, borderRadius: 16, background: M.primCont, color: M.onPrimCont }}>
          <Icon name={str(spec, 'action', 'Share2')} size={24} />
        </span>
      </div>
    </div>
  );
}

export const RENDERERS_NAV2: Record<string, ComponentType<RenderProps>> = {
  'tab-bar': TabBarR,
  toolbar: ToolbarR,
  'top-nav': TopNavR,
  'action-sheet': ActionSheetR,
  'coach-marks': CoachMarksR,
  drawer: DrawerR,
  'fullscreen-overlay': FullscreenOverlayR,
  tooltip: TooltipR,
  logo: LogoR,
  photo: PhotoR,
};
