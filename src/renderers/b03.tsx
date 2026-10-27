/**
 * Batch 03 — input controls: OTP input, password field, phone input, address autocomplete,
 * combobox, multi-select, file upload, text area, amount input and signature pad.
 * Each renderer switches on `spec.kind`; web kinds are plain names, iOS kinds start with `ios-`,
 * Android kinds with `m3-`. Static pictures only. Brands are fictional.
 */
import type { ComponentType, CSSProperties, ReactNode } from 'react';
import { PLATFORM_FONT } from '../lib/platform';
import type { ComponentSpec, Platform } from '../types';
import { Icon, SHADOWS, alpha, bool, list, num, shadow, str, type RenderProps } from './util';

/** `|`-separated list that keeps empty entries so position i belongs to item i. */
const pipes = (spec: ComponentSpec, key: string): string[] => {
  const raw = str(spec, key);
  return raw ? raw.split('|').map((s) => s.trim()) : [];
};
/** Comma-separated numbers, e.g. "0,2". */
const nums = (spec: ComponentSpec, key: string): number[] => list(spec, key).map(Number).filter((n) => !Number.isNaN(n));

/* Web */
const INK = '#101828';
const SUB = '#667085';
const LINE = '#eaecf0';
const BORDER = '#d0d5dd';
const BODY = '#344054';
const RED = '#d92d20';
const GREEN = '#079455';
/* iOS */
const IB = '#007aff';
const IBG = '#f2f2f7';
const ISEP = 'rgba(60,60,67,0.18)';
const ISUB = 'rgba(60,60,67,0.6)';
const IFILL = 'rgba(118,118,128,0.12)';
const IRED = '#ff3b30';
const IGREEN = '#34c759';
/* Material 3 baseline */
const P = '#6750a4';
const ON = '#1d1b20';
const ONV = '#49454f';
const SURF = '#fef7ff';
const SC = '#f3edf7';
const SCH = '#ece6f0';
const SEC = '#e8def8';
const ONSEC = '#1d192b';
const OUT = '#79747e';
const OUTV = '#cac4d0';
const PC = '#eaddff';
const ONPC = '#21005d';
const ERR = '#b3261e';

const root = (platform: Platform, width: number, extra: CSSProperties = {}): CSSProperties => ({ width, fontFamily: PLATFORM_FONT[platform], ...extra });
const MONO = "'SF Mono', 'JetBrains Mono', ui-monospace, Menlo, monospace";

/** iOS 26 Liquid Glass surface (light). */
const GLASS: CSSProperties = {
  background: 'rgba(255,255,255,0.62)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6), 0 0 0 0.5px rgba(255,255,255,0.45), 0 10px 30px rgba(0,0,0,0.12)',
};
/** Liquid Glass on dark wallpaper. */
const GLASS_DARK: CSSProperties = {
  background: 'rgba(255,255,255,0.12)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.28), 0 0 0 0.5px rgba(255,255,255,0.18), 0 10px 30px rgba(0,0,0,0.3)',
};
const AURORA = (a: string, b: string, c: string, base = '#0b0b14') =>
  `radial-gradient(120% 80% at 0% 0%, ${alpha(a, 0.75)} 0%, transparent 55%), radial-gradient(90% 70% at 100% 20%, ${alpha(b, 0.7)} 0%, transparent 60%), radial-gradient(100% 80% at 50% 110%, ${alpha(c, 0.7)} 0%, transparent 60%), ${base}`;

/* ---------- shared parts ---------- */

/** Bolds the first case-insensitive match of `q` inside `text`. */
function Hl({ text, q, color, weight = 700 }: { text: string; q: string; color?: string; weight?: number }) {
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <b style={{ fontWeight: weight, color }}>{text.slice(i, i + q.length)}</b>
      {text.slice(i + q.length)}
    </>
  );
}

function Caret({ color, h = 22 }: { color: string; h?: number }) {
  return <span data-m="caret" style={{ display: 'inline-block', flexShrink: 0, width: 2, height: h, borderRadius: 1, background: color, verticalAlign: 'middle' }} />;
}

/** Icon inside a fixed-size flex box (Figma-clean: the frame, not the glyph, sets the size). */
function Ic({ name, size = 16, ...rest }: { name: string; size?: number; strokeWidth?: number; color?: string; fill?: string; stroke?: string; style?: CSSProperties }) {
  return (
    <span data-m="icon" className="flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <Icon name={name} size={size} {...rest} />
    </span>
  );
}

/* Premium web tokens */
const HAIR = 'rgba(16,24,40,0.10)';
const HAIR2 = 'rgba(16,24,40,0.06)';
const INSET = 'inset 0 1px 2px rgba(16,24,40,0.04)';
const RAISED = '0 0 0 1px rgba(16,24,40,0.08), 0 1px 2px rgba(16,24,40,0.06)';
const CARD = (s = 'lg') => `0 0 0 1px rgba(16,24,40,0.06), ${SHADOWS[s] ?? SHADOWS.lg}`;
const ring = (c: string) => `0 0 0 1px ${c}, 0 0 0 4px ${alpha(c, 0.16)}`;
const TAB: CSSProperties = { fontVariantNumeric: 'tabular-nums' };

/** Single-line text node — keeps every label in its own element for Figma auto layout. */
function T({ children, style, m }: { children: ReactNode; style?: CSSProperties; m?: string }) {
  return <span data-m={m} style={{ whiteSpace: 'nowrap', ...style }}>{children}</span>;
}

const KEY_LETTERS = ['', 'ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQRS', 'TUV', 'WXYZ'];
const rows = <X,>(a: X[], n: number): X[][] => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

/** iOS number pad (UIKeyboardType.numberPad / .oneTimeCode) with optional QuickType suggestion. */
function IosKeypad({ suggestion, suggestionLabel = 'From Messages', dark, decimal }: { suggestion?: string; suggestionLabel?: string; dark?: boolean; decimal?: boolean }) {
  const keyBg = dark ? 'rgba(255,255,255,0.22)' : '#fff';
  const fg = dark ? '#fff' : '#000';
  const keyShadow = dark ? 'none' : '0 1px 0 rgba(0,0,0,0.28)';
  const keys: (number | string)[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, decimal ? '.' : '', 0, 'del'];
  return (
    <div data-m="keypad" className="flex flex-col" style={{ background: dark ? 'rgba(30,30,32,0.88)' : '#d1d3d9', padding: '6px 6px 30px', gap: 7, backdropFilter: dark ? 'blur(30px)' : undefined }}>
      <div className="flex items-center justify-center" style={{ height: 40 }}>
        {suggestion && (
          <span data-m="sms-suggestion" className="flex flex-col items-center" style={{ lineHeight: 1.15 }}>
            <T style={{ fontSize: 12, color: dark ? 'rgba(235,235,245,0.6)' : 'rgba(60,60,67,0.6)' }}>{suggestionLabel}</T>
            <T style={{ fontSize: 17, fontWeight: 500, color: fg, letterSpacing: 0.5, fontVariantNumeric: 'tabular-nums' }}>{suggestion}</T>
          </span>
        )}
      </div>
      {rows(keys, 3).map((r, ri) => (
        <div key={ri} className="flex" style={{ gap: 6 }}>
          {r.map((k, i) => {
            const plain = k === '' || k === '.' || k === 'del';
            return (
              <span key={i} className="flex flex-1 flex-col items-center justify-center" style={{ height: 46, borderRadius: 8, background: plain ? 'transparent' : keyBg, color: fg, boxShadow: plain ? 'none' : keyShadow }}>
                {k === 'del' ? <Ic name="Delete" size={24} strokeWidth={1.6} /> : <T style={{ fontSize: 25, lineHeight: 1, fontWeight: 400 }}>{String(k)}</T>}
                {typeof k === 'number' && k > 0 && <T style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: 2, height: 11, lineHeight: '11px' }}>{KEY_LETTERS[k - 1]}</T>}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/** Gboard-style numeric pad with optional one-tap code chip in the suggestion strip. */
function M3Keypad({ suggestion, bg = '#eef0f6', keyBg = '#fff', fg = ON, decimal, radius = 8, action = P }: { suggestion?: string; bg?: string; keyBg?: string; fg?: string; decimal?: boolean; radius?: number; action?: string }) {
  const keys = ['1', '2', '3', '-', '4', '5', '6', 'sp', '7', '8', '9', 'del', ',', '0', decimal ? '.' : '#', 'go'];
  return (
    <div data-m="keypad" className="flex flex-col" style={{ background: bg, padding: '4px 6px 14px', gap: 6 }}>
      <div className="flex items-center justify-center" style={{ height: 40, gap: 8 }}>
        {suggestion && (
          <span data-m="sms-suggestion" className="flex items-center" style={{ height: 32, padding: '0 14px', gap: 6, borderRadius: 16, background: alpha(action, 0.12), color: fg }}>
            <Ic name="MessageSquare" size={15} />
            <T style={{ fontSize: 15, fontWeight: 500, letterSpacing: 1, fontVariantNumeric: 'tabular-nums' }}>{suggestion}</T>
          </span>
        )}
      </div>
      {rows(keys, 4).map((r, ri) => (
        <div key={ri} className="flex" style={{ gap: 6 }}>
          {r.map((k) => (
            <span key={k} className="flex flex-1 items-center justify-center" style={{ height: 46, borderRadius: k === 'go' ? 23 : radius, background: k === 'go' ? action : ['-', 'sp', 'del', ','].includes(k) ? alpha(fg, 0.06) : keyBg, color: k === 'go' ? '#fff' : fg }}>
              {k === 'del' ? <Ic name="Delete" size={22} /> : k === 'go' ? <Ic name="Check" size={22} /> : k === 'sp' ? <Ic name="Space" size={22} /> : <T style={{ fontSize: 22 }}>{k}</T>}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

/** iOS QWERTY keyboard with QuickType bar (light or dark glass). */
function IosKeyboard({ dark, suggestions = [], action = 'return', actionTint }: { dark?: boolean; suggestions?: string[]; action?: string; actionTint?: string }) {
  const keyBg = dark ? 'rgba(255,255,255,0.28)' : '#fff';
  const modBg = dark ? 'rgba(255,255,255,0.12)' : '#abb0ba';
  const fg = dark ? '#fff' : '#000';
  const sh = dark ? 'none' : '0 1px 0 rgba(0,0,0,0.3)';
  const key = (k: string, flex = 1, bg = keyBg, content?: ReactNode) => (
    <span key={k} className="flex items-center justify-center" style={{ flex, height: 42, borderRadius: 6, background: bg, boxShadow: sh, color: fg }}>{content ?? <T style={{ fontSize: 22, fontWeight: 300 }}>{k}</T>}</span>
  );
  return (
    <div data-m="keyboard" className="flex flex-col" style={{ background: dark ? 'rgba(40,40,44,0.86)' : '#d1d3d9', padding: '0 3px 6px', gap: 11, backdropFilter: dark ? 'blur(30px)' : undefined }}>
      <div className="flex items-center" style={{ height: 42 }}>
        {(suggestions.length ? suggestions : ['', '', '']).map((s, i) => (
          <span key={i} className="flex flex-1 items-center justify-center" style={{ height: 30, boxShadow: i < 2 ? `inset -0.5px 0 0 ${dark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)'}` : undefined }}>
            <T style={{ fontSize: 16, color: fg }}>{s}</T>
          </span>
        ))}
      </div>
      {['qwertyuiop', 'asdfghjkl'].map((r, ri) => (
        <div key={r} className="flex" style={{ gap: 6, padding: ri ? '0 18px' : 0 }}>{r.split('').map((k) => key(k))}</div>
      ))}
      <div className="flex" style={{ gap: 6 }}>
        {key('shift', 1.3, modBg, <Ic name="ArrowBigUp" size={20} />)}
        <span style={{ width: 6 }} />
        {'zxcvbnm'.split('').map((k) => key(k))}
        <span style={{ width: 6 }} />
        {key('del', 1.3, modBg, <Ic name="Delete" size={20} />)}
      </div>
      <div className="flex" style={{ gap: 6 }}>
        {key('123', 1.25, modBg, <T style={{ fontSize: 16 }}>123</T>)}
        {key('emoji', 1.1, modBg, <Ic name="Smile" size={20} />)}
        {key('space', 4.6, keyBg, <T style={{ fontSize: 16 }}>space</T>)}
        {key('ret', 2.2, actionTint ?? modBg, <T style={{ fontSize: 16, color: actionTint ? '#fff' : fg }}>{action}</T>)}
      </div>
      <div className="flex items-center justify-between" style={{ height: 34, padding: '0 22px', color: fg }}>
        <Ic name="Globe" size={22} strokeWidth={1.5} />
        <Ic name="Mic" size={22} strokeWidth={1.5} />
      </div>
    </div>
  );
}

/** Gboard QWERTY (Material 3) with suggestion strip. */
function Gboard({ suggestions = [], action = P, bg = '#eef0f6', icon = 'Search' }: { suggestions?: string[]; action?: string; bg?: string; icon?: string }) {
  const key = (k: string, flex = 1, b = '#fff', content?: ReactNode) => (
    <span key={k} className="flex items-center justify-center" style={{ flex, height: 44, borderRadius: 8, background: b, color: ON }}>{content ?? <T style={{ fontSize: 20 }}>{k}</T>}</span>
  );
  return (
    <div data-m="keyboard" className="flex flex-col" style={{ background: bg, padding: '0 5px 10px', gap: 8 }}>
      <div className="flex items-center" style={{ height: 42, gap: 4 }}>
        <span className="flex items-center justify-center" style={{ width: 36, color: ONV }}><Ic name="LayoutGrid" size={18} /></span>
        {(suggestions.length ? suggestions : ['', '', '']).map((s, i) => (
          <span key={i} className="flex flex-1 items-center justify-center"><T style={{ fontSize: 15, color: ON, fontWeight: i === 1 ? 600 : 400 }}>{s}</T></span>
        ))}
        <span className="flex items-center justify-center" style={{ width: 36, color: ONV }}><Ic name="Mic" size={18} /></span>
      </div>
      {['qwertyuiop', 'asdfghjkl'].map((r, ri) => (
        <div key={r} className="flex" style={{ gap: 5, padding: ri ? '0 16px' : 0 }}>{r.split('').map((k) => key(k))}</div>
      ))}
      <div className="flex" style={{ gap: 5 }}>
        {key('shift', 1.4, alpha(ON, 0.08), <Ic name="ArrowBigUp" size={20} />)}
        {'zxcvbnm'.split('').map((k) => key(k))}
        {key('del', 1.4, alpha(ON, 0.08), <Ic name="Delete" size={20} />)}
      </div>
      <div className="flex" style={{ gap: 5 }}>
        {key('?123', 1.4, alpha(ON, 0.08), <T style={{ fontSize: 14, fontWeight: 500 }}>?123</T>)}
        {key(',', 1, alpha(ON, 0.08))}
        {key('space', 5, '#fff', <span />)}
        {key('.', 1, alpha(ON, 0.08))}
        <span className="flex items-center justify-center" style={{ flex: 1.4, height: 44, borderRadius: 22, background: action, color: '#fff' }}><Ic name={icon} size={20} /></span>
      </div>
    </div>
  );
}

/** iOS status bar with SF-style signal bars, Wi-Fi and battery glyphs. */
function IosStatus({ dark }: { dark?: boolean }) {
  const c = dark ? '#fff' : '#000';
  return (
    <div data-m="status-bar" className="flex items-center justify-between" style={{ height: 50, padding: '0 30px 0 34px', color: c }}>
      <T style={{ fontSize: 17, fontWeight: 600, letterSpacing: -0.3 }}>9:41</T>
      <span className="flex items-center" style={{ gap: 6 }}>
        <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden>{[0, 1, 2, 3].map((i) => <rect key={i} x={i * 4.8} y={9 - i * 3} width="3.2" height={3 + i * 3} rx="0.9" fill={c} />)}</svg>
        <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden><path d="M8 2.2c2.4 0 4.6.9 6.3 2.5l1.1-1.2A10.6 10.6 0 0 0 8 .6 10.6 10.6 0 0 0 .6 3.5l1.1 1.2A9 9 0 0 1 8 2.2Zm0 3.4c1.5 0 2.9.6 4 1.6l1.1-1.2A7.4 7.4 0 0 0 8 4a7.4 7.4 0 0 0-5.1 2l1.1 1.2a5.8 5.8 0 0 1 4-1.6Zm0 3.4c.7 0 1.3.3 1.8.7L8 11.6 6.2 9.7c.5-.4 1.1-.7 1.8-.7Z" fill={c} /></svg>
        <svg width="27" height="13" viewBox="0 0 27 13" aria-hidden><rect x="0.5" y="0.5" width="23" height="12" rx="3.8" fill="none" stroke={c} strokeOpacity="0.4" /><rect x="2" y="2" width="20" height="9" rx="2.5" fill={c} /><path d="M25 4.5v4a2 2 0 0 0 0-4Z" fill={c} fillOpacity="0.45" /></svg>
      </span>
    </div>
  );
}

/** Android status bar (Pixel). */
function M3Status({ color = ON }: { color?: string }) {
  return (
    <div data-m="status-bar" className="flex items-center justify-between" style={{ height: 40, padding: '0 22px 0 24px', color }}>
      <T style={{ fontSize: 14, fontWeight: 500, letterSpacing: 0.1 }}>9:41</T>
      <span className="flex items-center" style={{ gap: 5 }}>
        <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden><path d="M8 14 0.5 5.2A11.6 11.6 0 0 1 15.5 5.2L8 14Z" fill={color} /></svg>
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden><path d="M13 1v12H1L13 1Z" fill={color} /></svg>
        <svg width="9" height="15" viewBox="0 0 9 15" aria-hidden><rect x="0.5" y="1.5" width="8" height="13" rx="1.6" fill={color} /><rect x="3" y="0" width="3" height="2" rx="0.5" fill={color} /></svg>
      </span>
    </div>
  );
}

/** Stylised street map, drawn in SVG. */
function MapArt({ w, h, dark, pin = true, accent = '#ea4335', radius = 0 }: { w: number; h: number; dark?: boolean; pin?: boolean; accent?: string; radius?: number }) {
  const land = dark ? '#1f2329' : '#f1efe9';
  const block = dark ? '#262b33' : '#e6e3db';
  const park = dark ? '#1e3328' : '#cfe8c3';
  const water = dark ? '#16304a' : '#b4dafb';
  const road = dark ? '#3a414c' : '#ffffff';
  const major = dark ? '#5a5240' : '#fde9a8';
  return (
    <div data-m="map" className="relative overflow-hidden" style={{ width: w, height: h, borderRadius: radius, background: land }}>
      <svg width={w} height={h} viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0 }} aria-hidden>
        <rect x="0" y="0" width="360" height="220" fill={land} />
        <path d="M250 0 C 270 60, 330 70, 360 60 L 360 0 Z" fill={water} />
        <rect x="18" y="128" width="92" height="70" rx="6" fill={park} />
        {[[20, 14, 70, 44], [104, 14, 64, 44], [20, 74, 70, 40], [190, 80, 62, 46], [272, 96, 70, 40], [190, 146, 62, 56], [272, 150, 70, 52], [128, 146, 44, 56]].map(([x, y, bw, bh], i) => (
          <rect key={i} x={x} y={y} width={bw} height={bh} rx="3" fill={block} />
        ))}
        <path d="M0 64 L 360 84" stroke={road} strokeWidth="9" />
        <path d="M0 122 L 360 136" stroke={major} strokeWidth="12" />
        <path d="M96 0 L 118 220" stroke={road} strokeWidth="8" />
        <path d="M178 0 L 182 220" stroke={road} strokeWidth="9" />
        <path d="M262 70 L 258 220" stroke={road} strokeWidth="7" />
        <path d="M0 210 C 120 196, 220 214, 360 200" stroke={road} strokeWidth="6" fill="none" />
      </svg>
      {pin && (
        <span data-m="pin" className="absolute flex flex-col items-center" style={{ left: '50%', top: '50%', gap: 4, transform: 'translate(-50%, -100%)' }}>
          <span className="flex items-center justify-center" style={{ width: 30, height: 30, borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)', background: accent, boxShadow: '0 4px 10px rgba(0,0,0,0.25)' }}>
            <span style={{ width: 10, height: 10, borderRadius: 5, background: '#fff' }} />
          </span>
          <span style={{ width: 12, height: 4, borderRadius: '50%', background: 'rgba(0,0,0,0.25)' }} />
        </span>
      )}
    </div>
  );
}

/** Hand-drawn style signature path (viewBox 0 0 300 100). */
const SIG_PATHS = [
  'M18 76 C 28 44, 44 14, 54 18 C 62 22, 52 58, 44 82 M 32 60 C 46 55, 60 53, 72 55 C 78 45, 87 44, 85 56 C 83 66, 91 65, 97 53 C 101 45, 106 47, 104 58 C 103 66, 110 65, 116 55 C 121 46, 127 47, 125 58 C 124 66, 131 67, 141 56',
  'M160 62 C 158 42, 182 34, 187 50 C 191 64, 169 73, 162 63 C 170 55, 184 57, 194 59 C 199 47, 205 31, 210 40 C 213 50, 204 66, 208 69 C 214 71, 220 53, 228 55 C 234 57, 228 69, 236 67 C 244 65, 249 37, 257 28 C 262 23, 259 45, 252 71 C 248 87, 264 72, 292 50',
  'M26 90 C 100 83, 190 87, 286 79',
];

function Signature({ color = '#1d3a8a', width = 300, height = 100, stroke = 2.6, underline = true }: { color?: string; width?: number; height?: number; stroke?: number; underline?: boolean }) {
  return (
    <svg data-m="signature" width={width} height={height} viewBox="0 0 300 100" aria-label="Drawn signature">
      {SIG_PATHS.slice(0, underline ? 3 : 2).map((d, i) => (
        <path key={i} d={d} fill="none" stroke={color} strokeWidth={i === 2 ? stroke * 0.7 : stroke} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
}

/** Soft gradient "photo" thumbnail. */
const PHOTO = [
  'linear-gradient(160deg, #ffb37a 0%, #e3546b 55%, #5b2a86 100%)',
  'linear-gradient(180deg, #8ec5fc 0%, #e0c3fc 100%)',
  'linear-gradient(160deg, #1d4350 0%, #a43931 100%)',
  'linear-gradient(200deg, #c1dfc4 0%, #3a7d44 100%)',
  'linear-gradient(170deg, #fddb92 0%, #d1fdff 100%)',
  'linear-gradient(160deg, #2b5876 0%, #4e4376 100%)',
  'linear-gradient(140deg, #f6d365 0%, #fda085 100%)',
  'linear-gradient(180deg, #355c7d 0%, #6c5b7b 50%, #c06c84 100%)',
];
function Photo({ i, size, radius = 8, style }: { i: number; size: number | string; radius?: number; style?: CSSProperties }) {
  return (
    <span className="relative block shrink-0 overflow-hidden" style={{ width: size, height: size, borderRadius: radius, background: PHOTO[i % PHOTO.length], ...style }}>
      <span className="absolute" style={{ left: '-10%', right: '-10%', bottom: '-30%', height: '60%', borderRadius: '50%', background: 'rgba(0,0,0,0.18)' }} />
    </span>
  );
}

/* ================================================================== */
/* 1. OTP input                                                        */
/* ================================================================== */

/**
 * kinds — web: card | split | glass · ios: ios-sms | ios-apple | ios-glass · android: m3-boxes | m3-consent | m3-expressive
 * keys: code (entered digits), length, error, errorText, title, subtitle, timer, sms, brand, accent, width
 */
export function OtpInputR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'card');
  const length = num(spec, 'length', 6);
  const code = str(spec, 'code').replace(/\s/g, '');
  const error = bool(spec, 'error');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#3b5bdb');
  const title = str(spec, 'title', 'Enter verification code');
  const subtitle = str(spec, 'subtitle');
  const timer = str(spec, 'timer');
  const brand = str(spec, 'brand');
  const errorText = str(spec, 'errorText', 'That code didn’t work. Try again.');
  const cells = Array.from({ length }, (_, i) => code[i] ?? '');
  const active = error ? -1 : code.length < length ? code.length : -1;

  if (kind === 'card' || kind === 'split') {
    const split = kind === 'split';
    const box = (c: string, i: number) => {
      const on = i === active;
      return (
        <span key={i} data-m={on ? 'cell-active' : 'cell'} className="flex items-center justify-center" style={{ width: split ? 48 : 50, height: split ? 56 : 58, borderRadius: 10, background: '#fff', boxShadow: error ? `0 0 0 1px ${alpha(RED, 0.55)}, 0 0 0 4px ${alpha(RED, 0.1)}` : on ? ring(accent) : c ? `0 0 0 1px rgba(16,24,40,0.18), ${INSET}` : `0 0 0 1px ${HAIR}, ${INSET}` }}>
          {c ? <T style={{ fontSize: 26, fontWeight: 600, letterSpacing: -0.5, color: error ? RED : INK, ...TAB }}>{c}</T> : on ? <Caret color={accent} h={26} /> : <span style={{ width: 8, height: 8, borderRadius: 4, background: '#e4e7ec' }} />}
        </span>
      );
    };
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, num(spec, 'width', 420), { borderRadius: 16, background: '#fff', boxShadow: CARD(str(spec, 'shadow', 'lg')) })}>
        <div className="flex flex-col" style={{ padding: '28px 28px 24px', gap: 24 }}>
          <div className="flex flex-col items-center" style={{ gap: 16 }}>
            <span className="flex items-center justify-center" style={{ width: 48, height: 48, borderRadius: 12, background: '#fff', color: split ? accent : BODY, boxShadow: RAISED }}>
              <Ic name={str(spec, 'icon', 'Mail')} size={22} strokeWidth={1.8} />
            </span>
            <div className="flex flex-col items-center" style={{ gap: 6 }}>
              <T style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em', color: INK }}>{title}</T>
              <span style={{ fontSize: 14, color: SUB, lineHeight: '20px', textAlign: 'center', letterSpacing: '-0.005em', maxWidth: 320 }}>{subtitle}</span>
            </div>
          </div>
          <div className="flex flex-col items-center" style={{ gap: 12 }}>
            <div data-m="cells" className="flex items-center" style={{ gap: split ? 8 : 10 }}>
              {split ? (
                <>
                  {cells.slice(0, 3).map((c, i) => box(c, i))}
                  <span className="flex items-center justify-center" style={{ width: 16 }}><span style={{ width: 10, height: 2, borderRadius: 1, background: '#d0d5dd' }} /></span>
                  {cells.slice(3).map((c, i) => box(c, i + 3))}
                </>
              ) : (
                cells.map(box)
              )}
            </div>
            {error ? (
              <span data-m="error" className="flex items-center" style={{ gap: 6, color: RED }}>
                <Ic name="CircleAlert" size={15} />
                <T style={{ fontSize: 13, fontWeight: 500 }}>{errorText}</T>
              </span>
            ) : (
              <span data-m="paste-hint" className="flex items-center" style={{ gap: 6, color: SUB }}>
                <Ic name="ClipboardPaste" size={14} />
                <T style={{ fontSize: 13 }}>Paste the code</T>
                <span className="flex items-center" style={{ height: 20, padding: '0 6px', borderRadius: 5, background: '#f2f4f7', boxShadow: `inset 0 -1px 0 ${HAIR}` }}>
                  <T style={{ fontSize: 11, fontWeight: 500, color: BODY, fontFamily: MONO }}>⌘V</T>
                </span>
              </span>
            )}
          </div>
          <span data-m="verify" className="flex items-center justify-center" style={{ height: 42, borderRadius: 9, background: code.length === length && !error ? accent : alpha(accent, 0.38), color: '#fff', boxShadow: `inset 0 1px 0 rgba(255,255,255,0.18), 0 1px 2px ${alpha(accent, 0.3)}`, gap: 8 }}>
            <T style={{ fontSize: 14, fontWeight: 600, letterSpacing: '-0.005em' }}>{str(spec, 'cta', 'Verify email')}</T>
          </span>
        </div>
        <div data-m="footer" className="flex items-center justify-between" style={{ padding: '14px 28px', background: '#f9fafb', boxShadow: `inset 0 1px 0 ${HAIR2}` }}>
          {split ? (
            <span className="flex items-center" style={{ gap: 6, color: BODY }}>
              <Ic name="KeyRound" size={14} />
              <T style={{ fontSize: 13, fontWeight: 500 }}>Use a recovery code</T>
            </span>
          ) : (
            <T style={{ fontSize: 13, color: SUB }}>Wrong address? <span style={{ color: BODY, fontWeight: 500 }}>Change email</span></T>
          )}
          {timer ? (
            <span className="flex items-center" style={{ gap: 6, color: '#98a2b3' }}>
              <Ic name="Timer" size={14} />
              <T style={{ fontSize: 13, ...TAB }}>Resend in {timer}</T>
            </span>
          ) : (
            <span className="flex items-center" style={{ gap: 6, color: accent }}>
              <Ic name="RotateCw" size={14} />
              <T style={{ fontSize: 13, fontWeight: 600 }}>Resend code</T>
            </span>
          )}
        </div>
      </div>
    );
  }

  if (kind === 'glass') {
    return (
      <div data-m-root className="flex items-center justify-center" style={root(platform, num(spec, 'width', 440), { padding: 28, borderRadius: 20, background: AURORA('#7c3aed', '#06b6d4', '#f43f5e') })}>
        <div className="flex w-full flex-col items-center" style={{ ...GLASS_DARK, padding: '24px 24px 20px', gap: 20, borderRadius: 24, color: '#fff' }}>
          <span className="flex items-center" style={{ gap: 8 }}>
            <span className="flex items-center justify-center" style={{ width: 22, height: 22, borderRadius: 7, background: 'linear-gradient(135deg,#a78bfa,#22d3ee)' }}><Ic name="Circle" size={12} strokeWidth={3} /></span>
            <T style={{ fontSize: 14, fontWeight: 600, letterSpacing: '-0.01em' }}>{brand || 'Halo'}</T>
          </span>
          <div className="flex flex-col items-center" style={{ gap: 6 }}>
            <T style={{ fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em' }}>{title}</T>
            <T style={{ fontSize: 14, color: 'rgba(255,255,255,0.72)' }}>{subtitle}</T>
          </div>
          <div className="flex w-full flex-col" style={{ gap: 10 }}>
            <div data-m="field" className="flex w-full items-center justify-center" style={{ height: 64, borderRadius: 16, background: 'rgba(255,255,255,0.08)', boxShadow: `inset 0 0 0 1px ${error ? '#fda4af' : 'rgba(255,255,255,0.55)'}, 0 0 0 4px rgba(255,255,255,0.08), inset 0 1px 2px rgba(0,0,0,0.2)`, gap: 14 }}>
              {cells.map((c, i) => (
                <span key={i} className="flex items-center justify-center" style={{ width: 22, height: 36 }}>
                  {c ? <T style={{ fontFamily: MONO, fontSize: 30, fontWeight: 500, color: error ? '#fecdd3' : '#fff' }}>{c}</T> : i === active ? <Caret color="#fff" h={30} /> : <span style={{ width: 14, height: 2, borderRadius: 1, background: 'rgba(255,255,255,0.35)' }} />}
                </span>
              ))}
            </div>
            <span data-m="autofill" className="flex items-center justify-between" style={{ height: 40, padding: '0 6px 0 12px', borderRadius: 12, background: 'rgba(255,255,255,0.1)' }}>
              <span className="flex items-center" style={{ gap: 8, color: 'rgba(255,255,255,0.85)' }}>
                <Ic name="MessageSquareText" size={15} />
                <T style={{ fontSize: 13 }}>From Messages · <span style={{ fontFamily: MONO, color: '#fff', fontWeight: 600 }}>{str(spec, 'sms', '58 21 07')}</span></T>
              </span>
              <span className="flex items-center" style={{ height: 28, padding: '0 10px', borderRadius: 8, background: '#fff', color: '#18122b' }}>
                <T style={{ fontSize: 12, fontWeight: 600 }}>Autofill</T>
              </span>
            </span>
          </div>
          <div className="flex w-full items-center justify-between">
            <span className="flex items-center" style={{ gap: 8, color: 'rgba(255,255,255,0.8)' }}>
              <span className="flex items-center justify-center" style={{ width: 16, height: 16, borderRadius: 5, background: '#fff', color: '#18122b' }}><Ic name="Check" size={11} strokeWidth={3.5} /></span>
              <T style={{ fontSize: 13 }}>Trust this browser for 30 days</T>
            </span>
            <span className="flex items-center" style={{ gap: 6, color: 'rgba(255,255,255,0.6)' }}>
              <Ic name="Timer" size={13} />
              <T style={{ fontSize: 13, ...TAB }}>{timer ? `Resend ${timer}` : 'Resend'}</T>
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-sms' || kind === 'ios-glass') {
    const glass = kind === 'ios-glass';
    const fg = glass ? '#fff' : '#000';
    const sub = glass ? 'rgba(235,235,245,0.7)' : ISUB;
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, num(spec, 'width', 360), { height: 720, borderRadius: 44, background: glass ? AURORA('#ff2d55', '#5856d6', '#ff9500', '#14101f') : '#fff', color: fg })}>
        <IosStatus dark={glass} />
        <div className="flex items-center justify-between" style={{ height: 44, padding: '0 16px', color: glass ? '#fff' : accent }}>
          {glass ? (
            <span className="flex items-center justify-center" style={{ width: 44, height: 44, borderRadius: 22, ...GLASS_DARK }}><Ic name="ChevronLeft" size={22} strokeWidth={2.4} /></span>
          ) : (
            <span className="flex items-center" style={{ gap: 2 }}><Ic name="ChevronLeft" size={24} strokeWidth={2.4} /><T style={{ fontSize: 17 }}>Back</T></span>
          )}
          {glass && <span className="flex items-center justify-center" style={{ height: 36, padding: '0 14px', borderRadius: 18, ...GLASS_DARK }}><T style={{ fontSize: 15, fontWeight: 500 }}>Help</T></span>}
        </div>
        <div className="flex flex-1 flex-col" style={{ padding: '16px 20px 0', gap: 28 }}>
          <div className="flex flex-col" style={{ gap: 8 }}>
            <T style={{ fontSize: 32, fontWeight: 700, letterSpacing: 0.2 }}>{title}</T>
            <span className="flex items-center" style={{ gap: 6 }}>
              <T style={{ fontSize: 17, color: sub }}>{subtitle}</T>
              {!glass && <T style={{ fontSize: 17, color: accent }}>Edit</T>}
            </span>
          </div>
          <div className="flex flex-col" style={{ gap: 14 }}>
            <div data-m="cells" className="flex justify-between">
              {cells.map((c, i) => {
                const on = i === active;
                return (
                  <span key={i} className="flex items-center justify-center" style={{ width: 47, height: 58, borderRadius: 14, ...(glass ? GLASS_DARK : { background: on ? '#fff' : IFILL }), boxShadow: on ? `inset 0 0 0 2px ${glass ? '#fff' : accent}${glass ? ', 0 0 0 4px rgba(255,255,255,0.12)' : `, 0 0 0 4px ${alpha(accent, 0.12)}`}` : error ? `inset 0 0 0 1.5px ${IRED}` : glass ? GLASS_DARK.boxShadow : undefined }}>
                    {c ? <T style={{ fontSize: 28, fontWeight: 600, color: error ? IRED : fg, ...TAB }}>{c}</T> : on ? <Caret color={glass ? '#fff' : accent} h={28} /> : null}
                  </span>
                );
              })}
            </div>
            {error ? (
              <T style={{ fontSize: 15, color: IRED }}>{errorText}</T>
            ) : (
              <span className="flex items-center" style={{ gap: 6, color: sub }}>
                <Ic name="Clock" size={15} />
                <T style={{ fontSize: 15, ...TAB }}>{timer ? `Resend code in ${timer}` : 'Resend Code'}</T>
              </span>
            )}
          </div>
          {glass && (
            <span className="flex items-center self-start" style={{ height: 40, padding: '0 16px', gap: 8, borderRadius: 20, ...GLASS_DARK }}>
              <Ic name="ClipboardPaste" size={16} />
              <T style={{ fontSize: 15, fontWeight: 600 }}>Paste Code</T>
            </span>
          )}
        </div>
        <IosKeypad suggestion={str(spec, 'sms') || undefined} dark={glass} />
      </div>
    );
  }

  if (kind === 'ios-apple') {
    const slot = (c: string, i: number) => (
      <span key={i} className="flex flex-col items-center justify-end" style={{ width: 32, height: 50, gap: 6 }}>
        <span className="flex items-center justify-center" style={{ height: 36 }}>
          {c ? <T style={{ fontSize: 34, fontWeight: 400, lineHeight: 1, color: error ? IRED : '#000', ...TAB }}>{c}</T> : i === active ? <Caret color={accent} h={32} /> : null}
        </span>
        <span style={{ width: 32, height: 2, borderRadius: 1, background: i === active ? accent : error ? IRED : 'rgba(60,60,67,0.29)' }} />
      </span>
    );
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, num(spec, 'width', 360), { height: 720, borderRadius: 44, background: '#fff' })}>
        <IosStatus />
        <div className="flex items-center justify-between" style={{ height: 44, padding: '0 16px', color: accent }}>
          <T style={{ fontSize: 17 }}>Cancel</T>
          <T style={{ fontSize: 17, fontWeight: 600, color: alpha('#000000', 0.25) }}>Next</T>
        </div>
        <div className="flex flex-1 flex-col items-center" style={{ padding: '18px 28px 0', gap: 26 }}>
          <div className="flex flex-col items-center" style={{ gap: 12 }}>
            <span className="flex items-center justify-center" style={{ width: 64, height: 64, borderRadius: 16, background: `linear-gradient(180deg, ${alpha(accent, 0.12)}, ${alpha(accent, 0.2)})`, color: accent }}>
              <Ic name="ShieldCheck" size={34} strokeWidth={1.7} />
            </span>
            <T style={{ fontSize: 24, fontWeight: 700, letterSpacing: 0.1 }}>{title}</T>
            <span style={{ fontSize: 15, lineHeight: '20px', color: ISUB, textAlign: 'center' }}>{subtitle}</span>
          </div>
          <div data-m="cells" className="flex items-end" style={{ gap: 10 }}>
            {cells.slice(0, 3).map((c, i) => slot(c, i))}
            <span style={{ width: 14 }} />
            {cells.slice(3).map((c, i) => slot(c, i + 3))}
          </div>
          {error ? <T style={{ fontSize: 15, color: IRED }}>{errorText}</T> : <T style={{ fontSize: 15, color: accent }}>Didn’t get a verification code?</T>}
        </div>
        <IosKeypad />
      </div>
    );
  }

  if (kind === 'm3-boxes' || kind === 'm3-consent') {
    const consent = kind === 'm3-consent';
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, num(spec, 'width', 360), { height: 720, borderRadius: 28, background: SURF, color: ON })}>
        <M3Status />
        <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 4 }}>
          <span className="flex items-center justify-center" style={{ width: 48, height: 48 }}><Ic name="ArrowLeft" size={24} /></span>
          <T style={{ fontSize: 22, lineHeight: '28px' }}>Verification</T>
        </div>
        <div className="flex flex-1 flex-col" style={{ padding: '12px 24px', gap: 24 }}>
          <div className="flex flex-col" style={{ gap: 8 }}>
            <T style={{ fontSize: 28, lineHeight: '36px', fontWeight: 400 }}>{title}</T>
            <T style={{ fontSize: 16, lineHeight: '24px', color: ONV, letterSpacing: 0.5 }}>{subtitle}</T>
          </div>
          <div className="flex flex-col" style={{ gap: 6 }}>
            <div data-m="cells" className="flex justify-between">
              {cells.map((c, i) => {
                const on = i === active;
                return (
                  <span key={i} className="flex items-center justify-center" style={{ width: 46, height: 56, borderRadius: 12, border: `${on || error ? 2 : 1}px solid ${error ? ERR : on ? accent : c ? ONV : OUTV}`, background: c ? alpha(accent, 0.04) : undefined, boxSizing: 'border-box' }}>
                    {c ? <T style={{ fontSize: 24, color: error ? ERR : ON, ...TAB }}>{c}</T> : on ? <Caret color={accent} h={26} /> : null}
                  </span>
                );
              })}
            </div>
            <span className="flex items-center" style={{ gap: 6, height: 20, color: error ? ERR : ONV, padding: '0 4px' }}>
              {error && <Ic name="CircleAlert" size={14} />}
              <T style={{ fontSize: 12, letterSpacing: 0.4 }}>{error ? errorText : 'Code expires in 10 minutes'}</T>
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center" style={{ height: 40, gap: 8, color: timer ? alpha(ON, 0.38) : accent }}>
              <Ic name="RotateCw" size={18} />
              <T style={{ fontSize: 14, fontWeight: 500, letterSpacing: 0.1, ...TAB }}>{timer ? `Resend code in ${timer}` : 'Resend code'}</T>
            </span>
            <span className="flex items-center" style={{ height: 40, padding: '0 16px', borderRadius: 20, border: `1px solid ${OUTV}`, color: accent }}>
              <T style={{ fontSize: 14, fontWeight: 500 }}>Call me instead</T>
            </span>
          </div>
        </div>
        {!consent && <M3Keypad suggestion={str(spec, 'sms') || undefined} action={accent} />}
        {consent && (
          <>
            <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.32)' }} />
            <div data-m="consent-sheet" className="absolute flex flex-col" style={{ left: 0, right: 0, bottom: 0, padding: '10px 24px 24px', gap: 16, borderRadius: '28px 28px 0 0', background: SC }}>
              <span style={{ alignSelf: 'center', width: 32, height: 4, borderRadius: 2, background: OUT, opacity: 0.4 }} />
              <div className="flex flex-col items-center" style={{ gap: 12 }}>
                <span className="flex items-center justify-center" style={{ width: 40, height: 40, borderRadius: 20, background: PC, color: ONPC }}><Ic name="MessageSquareText" size={20} /></span>
                <span style={{ fontSize: 18, lineHeight: '24px', textAlign: 'center' }}>Allow {brand || 'Lumen'} to read this message and enter the code?</span>
              </div>
              <div data-m="sms" className="flex flex-col" style={{ padding: 16, gap: 4, borderRadius: 16, background: '#fff' }}>
                <span className="flex items-center justify-between">
                  <T style={{ fontSize: 14, fontWeight: 600, color: ON }}>{str(spec, 'sender', 'Lumen')}</T>
                  <T style={{ fontSize: 12, color: ONV }}>now</T>
                </span>
                <span style={{ fontSize: 14, lineHeight: '20px', color: ONV }}>Your {brand || 'Lumen'} verification code is <b style={{ color: ON, fontWeight: 600, letterSpacing: 0.5 }}>{str(spec, 'sms', '482913')}</b>. Don’t share it with anyone.</span>
              </div>
              <div className="flex justify-end" style={{ gap: 8 }}>
                <span className="flex items-center" style={{ height: 40, padding: '0 16px', color: accent }}><T style={{ fontSize: 14, fontWeight: 500 }}>Deny</T></span>
                <span className="flex items-center" style={{ height: 40, padding: '0 24px', borderRadius: 20, background: accent, color: '#fff' }}><T style={{ fontSize: 14, fontWeight: 500 }}>Allow</T></span>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  // m3-expressive
  return (
    <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, num(spec, 'width', 360), { height: 720, borderRadius: 28, background: SURF, color: ON })}>
      <M3Status />
      <div className="relative flex flex-1 flex-col" style={{ padding: '20px 20px 20px', gap: 24 }}>
        <span className="absolute" style={{ right: -60, top: 10, width: 170, height: 170, borderRadius: '38% 62% 55% 45% / 45% 40% 60% 55%', background: alpha(accent, 0.08) }} />
        <span className="flex items-center justify-center" style={{ width: 64, height: 64, borderRadius: '30% 70% 60% 40% / 40% 45% 55% 60%', background: alpha(accent, 0.16), color: accent }}><Ic name="KeyRound" size={28} /></span>
        <div className="flex flex-col" style={{ gap: 8 }}>
          <T style={{ fontSize: 36, lineHeight: '44px', fontWeight: 500, letterSpacing: -0.5 }}>{title}</T>
          <T style={{ fontSize: 16, lineHeight: '24px', color: ONV }}>{subtitle}</T>
        </div>
        <div data-m="cells" className="flex justify-between">
          {cells.map((c, i) => {
            const on = i === active;
            return (
              <span key={i} className="flex items-center justify-center" style={{ width: 48, height: 60, borderRadius: c ? 16 : 24, background: error ? '#f9dedc' : c ? alpha(accent, 0.16) : on ? '#fff' : SCH, boxShadow: on ? `inset 0 0 0 3px ${accent}` : undefined }}>
                {c ? <T style={{ fontSize: 28, fontWeight: 500, color: error ? ERR : accent, ...TAB }}>{c}</T> : on ? <Caret color={accent} h={28} /> : null}
              </span>
            );
          })}
        </div>
        <div className="flex items-center justify-between">
          <span className="flex items-center" style={{ gap: 6, color: error ? ERR : ONV }}>
            <Ic name={error ? 'CircleAlert' : 'Timer'} size={16} />
            <T style={{ fontSize: 14, ...TAB }}>{error ? errorText : timer ? `New code in ${timer}` : 'Didn’t get it?'}</T>
          </span>
          <span className="flex items-center" style={{ height: 40, padding: '0 16px', gap: 6, borderRadius: 20, background: SEC, color: ONSEC }}><Ic name="RotateCw" size={16} /><T style={{ fontSize: 14, fontWeight: 500 }}>Resend</T></span>
        </div>
      </div>
      <div className="flex flex-col" style={{ padding: '0 20px 16px' }}>
        <span className="flex items-center justify-center" style={{ height: 56, borderRadius: 28, background: code.length === length ? accent : alpha(ON, 0.12), color: code.length === length ? '#fff' : alpha(ON, 0.38) }}><T style={{ fontSize: 16, fontWeight: 500 }}>{str(spec, 'cta', 'Verify')}</T></span>
      </div>
      <M3Keypad action={accent} radius={14} bg={SC} />
    </div>
  );
}

/* ================================================================== */
/* 2. Password field                                                   */
/* ================================================================== */

const STRENGTH_TONES = ['#f04438', '#f79009', '#eaaa08', '#17b26a'];
const dots = (v: string) => '•'.repeat(Math.max(v.length, 1));

/**
 * kinds — web: signup | caps | dark · ios: ios-strong | ios-form | ios-glass · android: m3-outlined | m3-error | m3-expressive
 * keys: value, show, strength (0–4), strengthLabels, reqs (|), met (indices), caps, label, email, confirm, accent, width
 */
export function PasswordFieldR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'signup');
  const value = str(spec, 'value', 'Lisbon-tram-28');
  const show = bool(spec, 'show');
  const strength = Math.max(0, Math.min(4, num(spec, 'strength', 3)));
  const sLabels = pipes(spec, 'strengthLabels').length ? pipes(spec, 'strengthLabels') : ['Weak', 'Fair', 'Good', 'Strong'];
  const sLabel = sLabels[Math.max(strength - 1, 0)];
  const reqs = pipes(spec, 'reqs');
  const met = nums(spec, 'met');
  const caps = bool(spec, 'caps');
  const label = str(spec, 'label', 'Password');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#3b5bdb');
  const shown = show ? value : dots(value);
  const tone = STRENGTH_TONES[Math.max(strength - 1, 0)];

  if (kind === 'signup' || kind === 'caps') {
    const isCaps = kind === 'caps';
    const fieldLabel = (t: string, right?: ReactNode) => (
      <div className="flex items-center justify-between">
        <T style={{ fontSize: 13, fontWeight: 500, color: BODY, letterSpacing: '-0.005em' }}>{t}</T>
        {right}
      </div>
    );
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, num(spec, 'width', 380), { borderRadius: 16, background: '#fff', boxShadow: CARD(str(spec, 'shadow', 'lg')) })}>
        <div className="flex flex-col" style={{ padding: 24, gap: 18 }}>
          <div className="flex flex-col" style={{ gap: 4 }}>
            <T style={{ fontSize: 18, fontWeight: 600, color: INK, letterSpacing: '-0.02em' }}>{str(spec, 'title', isCaps ? 'Welcome back' : 'Create your account')}</T>
            <T style={{ fontSize: 13, color: SUB }}>{str(spec, 'subtitle', isCaps ? 'Sign in to your workspace' : 'Free for teams up to 10 people.')}</T>
          </div>
          {isCaps && (
            <>
              <span data-m="sso" className="flex items-center justify-center" style={{ height: 38, gap: 8, borderRadius: 8, background: '#fff', boxShadow: RAISED }}>
                <Ic name="Google" size={16} />
                <T style={{ fontSize: 13, fontWeight: 600, color: BODY }}>Continue with Google</T>
              </span>
              <div className="flex items-center" style={{ gap: 10 }}>
                <span className="flex-1" style={{ height: 1, background: HAIR2 }} />
                <T style={{ fontSize: 12, color: '#98a2b3' }}>or</T>
                <span className="flex-1" style={{ height: 1, background: HAIR2 }} />
              </div>
            </>
          )}
          <div className="flex flex-col" style={{ gap: 6 }}>
            {fieldLabel('Email')}
            <span className="flex items-center" style={{ height: 38, padding: '0 10px 0 12px', gap: 8, borderRadius: 8, boxShadow: `0 0 0 1px ${HAIR}, ${INSET}` }}>
              <T style={{ flex: 1, fontSize: 14, color: INK, overflow: 'hidden', textOverflow: 'ellipsis' }}>{str(spec, 'email', 'maya@fieldnote.app')}</T>
              {!isCaps && <span className="flex items-center justify-center" style={{ width: 16, height: 16, borderRadius: 8, background: GREEN, color: '#fff' }}><Ic name="Check" size={10} strokeWidth={4} /></span>}
            </span>
          </div>
          <div className="flex flex-col" style={{ gap: 6 }}>
            {fieldLabel(label, isCaps ? <T style={{ fontSize: 13, fontWeight: 500, color: accent }}>Forgot?</T> : undefined)}
            <div data-m="field" className="flex items-center" style={{ height: 38, padding: '0 4px 0 12px', gap: 6, borderRadius: 8, boxShadow: ring(accent) }}>
              <span className="flex flex-1 items-center overflow-hidden" style={{ gap: 1 }}>
                <T style={{ fontSize: show ? 14 : 16, letterSpacing: show ? 0 : 1.5, color: INK, fontFamily: show ? MONO : undefined }}>{shown}</T>
                <Caret color={accent} h={18} />
              </span>
              {isCaps && caps && <span className="flex items-center justify-center" style={{ width: 22, height: 22, borderRadius: 6, background: '#fef0c7', color: '#b54708' }}><Ic name="ArrowBigUp" size={14} /></span>}
              <span data-m="toggle" className="flex items-center" style={{ height: 30, padding: '0 8px', gap: 5, borderRadius: 6, color: SUB }}>
                <Ic name={show ? 'EyeOff' : 'Eye'} size={16} />
                {isCaps && <T style={{ fontSize: 12, fontWeight: 600 }}>{show ? 'Hide' : 'Show'}</T>}
              </span>
            </div>
            {isCaps && caps && (
              <span data-m="caps-warning" className="flex items-center" style={{ gap: 6, color: '#b54708' }}>
                <Ic name="TriangleAlert" size={14} />
                <T style={{ fontSize: 12.5, fontWeight: 500 }}>Caps Lock is on</T>
              </span>
            )}
            {!isCaps && (
              <div data-m="strength" className="flex flex-col" style={{ gap: 8, paddingTop: 4 }}>
                <div className="flex" style={{ gap: 4 }}>
                  {[0, 1, 2, 3].map((i) => <span key={i} className="flex-1" style={{ height: 4, borderRadius: 2, background: i < strength ? tone : '#eaecf0' }} />)}
                </div>
                <div className="flex items-center justify-between">
                  <T style={{ fontSize: 12, color: SUB }}>Strength: <b style={{ color: tone, fontWeight: 600 }}>{sLabel}</b></T>
                  <T style={{ fontSize: 12, color: '#98a2b3', ...TAB }}>{value.length} characters</T>
                </div>
              </div>
            )}
          </div>
          {!isCaps && (
            <div data-m="checklist" className="flex flex-col" style={{ gap: 7, padding: 12, borderRadius: 10, background: '#f9fafb', boxShadow: `inset 0 0 0 1px ${HAIR2}` }}>
              {reqs.map((r, i) => {
                const ok = met.includes(i);
                return (
                  <span key={r} className="flex items-center" style={{ gap: 8 }}>
                    <span className="flex shrink-0 items-center justify-center" style={{ width: 16, height: 16, borderRadius: 8, background: ok ? GREEN : '#fff', boxShadow: ok ? 'none' : `inset 0 0 0 1.5px #d0d5dd`, color: '#fff' }}>
                      {ok && <Ic name="Check" size={10} strokeWidth={4} />}
                    </span>
                    <T style={{ fontSize: 13, color: ok ? BODY : SUB, textDecoration: 'none' }}>{r}</T>
                  </span>
                );
              })}
            </div>
          )}
          <span className="flex items-center justify-center" style={{ height: 40, borderRadius: 8, background: accent, color: '#fff', boxShadow: `inset 0 1px 0 rgba(255,255,255,0.18), 0 1px 2px ${alpha(accent, 0.35)}` }}>
            <T style={{ fontSize: 14, fontWeight: 600 }}>{str(spec, 'cta', isCaps ? 'Sign in' : 'Create account')}</T>
          </span>
        </div>
        <div className="flex items-center justify-center" style={{ padding: '12px 24px', background: '#f9fafb', boxShadow: `inset 0 1px 0 ${HAIR2}` }}>
          <T style={{ fontSize: 12.5, color: SUB }}>{isCaps ? <>New to {str(spec, 'brandName', 'Fieldnote')}? <span style={{ color: accent, fontWeight: 600 }}>Create an account</span></> : <>Already have an account? <span style={{ color: accent, fontWeight: 600 }}>Sign in</span></>}</T>
        </div>
      </div>
    );
  }

  if (kind === 'dark') {
    const dim = 'rgba(245,245,246,0.55)';
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, num(spec, 'width', 400), { borderRadius: 20, background: 'radial-gradient(120% 90% at 100% 0%, rgba(132,204,22,0.16) 0%, transparent 50%), #0c0d10', color: '#f5f5f6', boxShadow: '0 0 0 1px rgba(255,255,255,0.08), 0 24px 48px -12px rgba(0,0,0,0.5)' })}>
        <div className="flex flex-col" style={{ padding: 24, gap: 18 }}>
          <div className="flex items-start" style={{ gap: 12 }}>
            <span className="flex items-center justify-center" style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.06)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.1)', color: accent }}><Ic name="LockKeyhole" size={18} /></span>
            <div className="flex flex-1 flex-col" style={{ gap: 3 }}>
              <T style={{ fontSize: 16, fontWeight: 600, letterSpacing: '-0.02em' }}>{str(spec, 'title', 'Set a vault password')}</T>
              <span style={{ fontSize: 13, color: dim, lineHeight: '18px' }}>{str(spec, 'subtitle', 'This encrypts your keys locally. We can’t recover it.')}</span>
            </div>
          </div>
          <div data-m="field" className="flex items-center" style={{ height: 48, padding: '0 6px 0 14px', gap: 10, borderRadius: 12, background: 'rgba(255,255,255,0.04)', boxShadow: `inset 0 0 0 1px ${alpha(accent, 0.7)}, 0 0 0 4px ${alpha(accent, 0.12)}` }}>
            <Ic name="KeyRound" size={16} color={dim} />
            <T style={{ flex: 1, fontFamily: show ? MONO : undefined, fontSize: show ? 15 : 20, letterSpacing: show ? 0.3 : 3, overflow: 'hidden' }}>{shown}</T>
            <span className="flex items-center justify-center" style={{ width: 34, height: 34, borderRadius: 9, background: 'rgba(255,255,255,0.06)' }}><Ic name="Copy" size={15} /></span>
            <span className="flex items-center justify-center" style={{ width: 34, height: 34, borderRadius: 9, background: 'rgba(255,255,255,0.06)' }}><Ic name={show ? 'EyeOff' : 'Eye'} size={16} /></span>
          </div>
          <div data-m="strength" className="flex flex-col" style={{ gap: 8 }}>
            <div className="flex" style={{ gap: 3 }}>
              {Array.from({ length: 12 }, (_, i) => <span key={i} className="flex-1" style={{ height: 6, borderRadius: 3, background: i < strength * 3 ? accent : 'rgba(255,255,255,0.08)', boxShadow: i < strength * 3 ? `0 0 8px ${alpha(accent, 0.35)}` : undefined }} />)}
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center" style={{ gap: 6, color: accent }}><Ic name="ShieldCheck" size={14} /><T style={{ fontSize: 13, fontWeight: 600 }}>{sLabel}</T></span>
              <T style={{ fontSize: 12.5, color: dim, ...TAB }}>{str(spec, 'crack', 'Est. crack time: centuries')}</T>
            </div>
          </div>
          <div data-m="checklist" className="flex flex-wrap" style={{ gap: 6 }}>
            {reqs.map((r, i) => {
              const ok = met.includes(i);
              return (
                <span key={r} className="flex items-center" style={{ height: 26, padding: '0 10px 0 8px', gap: 5, borderRadius: 13, background: ok ? alpha(accent, 0.12) : 'rgba(255,255,255,0.04)', color: ok ? accent : dim, boxShadow: `inset 0 0 0 1px ${ok ? alpha(accent, 0.28) : 'rgba(255,255,255,0.08)'}` }}>
                  <Ic name={ok ? 'Check' : 'Dot'} size={12} strokeWidth={3} />
                  <T style={{ fontSize: 12 }}>{r}</T>
                </span>
              );
            })}
          </div>
        </div>
        <div className="flex items-center justify-between" style={{ padding: '14px 24px', background: 'rgba(255,255,255,0.03)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)' }}>
          <span className="flex items-center" style={{ gap: 6, color: dim }}><Ic name="Sparkles" size={14} /><T style={{ fontSize: 13, fontWeight: 500 }}>Generate passphrase</T></span>
          <span className="flex items-center" style={{ height: 34, padding: '0 14px', gap: 6, borderRadius: 9, background: accent, color: '#0c0d10' }}><T style={{ fontSize: 13, fontWeight: 600 }}>Create vault</T><Ic name="ArrowRight" size={14} /></span>
        </div>
      </div>
    );
  }

  const iRow = (l: string, v: ReactNode, opts: { last?: boolean; bg?: string; m?: string; right?: ReactNode } = {}) => (
    <div key={l} data-m={opts.m} className="relative flex items-center" style={{ height: 44, padding: '0 16px', gap: 8, background: opts.bg }}>
      <T style={{ width: 92, fontSize: 17 }}>{l}</T>
      <span className="flex flex-1 items-center overflow-hidden">{v}</span>
      {opts.right}
      {!opts.last && <span className="absolute" style={{ left: 16, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
    </div>
  );

  if (kind === 'ios-strong') {
    const strong = str(spec, 'suggested', 'hoqnyb-6wuxko-Dyvcah');
    const yellow = '#fdf5c4';
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, num(spec, 'width', 360), { height: 720, borderRadius: 44, background: IBG })}>
        <IosStatus />
        <div className="flex items-center justify-between" style={{ height: 44, padding: '0 16px' }}>
          <T style={{ fontSize: 17, color: accent }}>Cancel</T>
          <T style={{ fontSize: 17, fontWeight: 600 }}>{str(spec, 'title', 'Create Account')}</T>
          <T style={{ fontSize: 17, color: accent, fontWeight: 600 }}>Next</T>
        </div>
        <div className="flex flex-col" style={{ padding: '20px 16px 0', gap: 8 }}>
          <div className="flex flex-col overflow-hidden" style={{ borderRadius: 12, background: '#fff' }}>
            {iRow('Name', <T style={{ fontSize: 17 }}>Leo Marchetti</T>)}
            {iRow('Email', <T style={{ fontSize: 17, overflow: 'hidden', textOverflow: 'ellipsis' }}>{str(spec, 'email', 'leo@trailhead.co')}</T>)}
            {iRow(label, <T style={{ fontSize: 15, fontFamily: MONO, letterSpacing: -0.3 }}>{strong}</T>, { bg: yellow, m: 'field' })}
            {iRow('Confirm', <T style={{ fontSize: 15, fontFamily: MONO, letterSpacing: -0.3 }}>{strong}</T>, { bg: yellow, last: true })}
          </div>
          <span className="flex items-start" style={{ padding: '0 16px', gap: 6, color: ISUB }}>
            <Ic name="KeyRound" size={13} />
            <span style={{ fontSize: 13, lineHeight: '18px' }}>Strong password created. It’s saved to Passwords and syncs with iCloud Keychain.</span>
          </span>
        </div>
        <div className="flex-1" />
        <div data-m="strong-sheet" className="flex flex-col" style={{ padding: '8px 8px 8px' }}>
          <div className="flex flex-col items-center" style={{ padding: '22px 20px 14px', gap: 14, borderRadius: 36, background: '#fff', boxShadow: '0 -2px 30px rgba(0,0,0,0.10)' }}>
            <span className="flex items-center justify-center" style={{ width: 52, height: 52, borderRadius: 13, background: 'linear-gradient(180deg,#5ad06d,#2ea84a)', color: '#fff', boxShadow: '0 4px 10px rgba(46,168,74,0.3)' }}><Ic name="KeyRound" size={26} /></span>
            <div className="flex flex-col items-center" style={{ gap: 4 }}>
              <T style={{ fontSize: 20, fontWeight: 700 }}>Use Strong Password?</T>
              <span style={{ fontSize: 15, lineHeight: '20px', textAlign: 'center', color: ISUB }}>This password will be saved to your Passwords app and autofill on all your devices.</span>
            </div>
            <div className="flex w-full flex-col" style={{ gap: 2 }}>
              <span className="flex items-center justify-center" style={{ height: 50, borderRadius: 25, background: accent, color: '#fff' }}><T style={{ fontSize: 17, fontWeight: 600 }}>Use Strong Password</T></span>
              <span className="flex items-center justify-center" style={{ height: 44, color: accent }}><T style={{ fontSize: 17 }}>Choose My Own Password</T></span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-form') {
    const fields: [string, string, boolean][] = [
      [str(spec, 'currentLabel', 'Current'), '••••••••••', false],
      [str(spec, 'newLabel', 'New'), shown, true],
      [str(spec, 'verifyLabel', 'Verify'), dots(str(spec, 'confirm', value.slice(0, 6))), false],
    ];
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, num(spec, 'width', 360), { height: 480, borderRadius: 38, background: IBG })}>
        <div className="flex items-center justify-center" style={{ height: 22, paddingTop: 6 }}><span style={{ width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)' }} /></div>
        <div className="flex items-center justify-between" style={{ height: 48, padding: '0 16px' }}>
          <T style={{ fontSize: 17, color: accent }}>Cancel</T>
          <T style={{ fontSize: 17, fontWeight: 600 }}>{str(spec, 'title', 'Change Password')}</T>
          <T style={{ fontSize: 17, color: 'rgba(60,60,67,0.3)', fontWeight: 600 }}>Change</T>
        </div>
        <div className="flex flex-col" style={{ padding: '18px 16px 0', gap: 8 }}>
          <T style={{ fontSize: 13, color: ISUB, padding: '0 16px', textTransform: 'uppercase', letterSpacing: 0.2 }}>Apple Account · leo@trailhead.co</T>
          <div className="flex flex-col overflow-hidden" style={{ borderRadius: 12, background: '#fff' }}>
            {fields.map(([l, v, focus], i) =>
              iRow(
                l,
                <span className="flex items-center" style={{ gap: 1 }}>
                  <T style={{ fontSize: 17, letterSpacing: show && focus ? 0 : 1 }}>{v}</T>
                  {focus && <Caret color={accent} h={21} />}
                </span>,
                { last: i === 2, m: focus ? 'field' : undefined, right: focus ? <Ic name={show ? 'EyeOff' : 'Eye'} size={20} color="#8e8e93" /> : i === 2 ? <Ic name="CircleAlert" size={18} color="#ff9500" /> : undefined },
              ),
            )}
          </div>
          <div className="flex flex-col" style={{ padding: '6px 16px 0', gap: 10 }}>
            <div data-m="strength" className="flex items-center" style={{ gap: 10 }}>
              <span className="flex flex-1" style={{ gap: 4 }}>
                {[0, 1, 2, 3].map((i) => <span key={i} className="flex-1" style={{ height: 4, borderRadius: 2, background: i < strength ? (strength >= 3 ? IGREEN : '#ff9500') : 'rgba(120,120,128,0.2)' }} />)}
              </span>
              <T style={{ fontSize: 13, fontWeight: 600, color: strength >= 3 ? '#248a3d' : '#c93400' }}>{sLabel}</T>
            </div>
            <div data-m="checklist" className="flex flex-col" style={{ gap: 7 }}>
              {reqs.map((r, i) => {
                const ok = met.includes(i);
                return (
                  <span key={r} className="flex items-center" style={{ gap: 8 }}>
                    <Ic name={ok ? 'CircleCheck' : 'Circle'} size={16} color={ok ? IGREEN : '#c7c7cc'} />
                    <T style={{ fontSize: 13, color: ok ? '#000' : ISUB }}>{r}</T>
                  </span>
                );
              })}
            </div>
            <T style={{ fontSize: 13, color: '#c93400' }}>Verify doesn’t match yet.</T>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-glass') {
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, num(spec, 'width', 360), { height: 560, borderRadius: 44, background: 'radial-gradient(90% 60% at 20% 10%, #ffd9a0 0%, transparent 60%), radial-gradient(80% 60% at 90% 40%, #c2b8ff 0%, transparent 60%), linear-gradient(170deg, #a1c4fd 0%, #c2e9fb 45%, #fbc2eb 100%)' })}>
        <IosStatus />
        <div className="flex flex-1 flex-col justify-center" style={{ padding: '0 20px 28px', gap: 18 }}>
          <div className="flex flex-col items-center" style={{ gap: 10 }}>
            <span className="flex items-center justify-center" style={{ width: 64, height: 64, borderRadius: 32, ...GLASS }}><Ic name="LockKeyhole" size={26} color="#1c1c1e" /></span>
            <div className="flex flex-col items-center" style={{ gap: 4 }}>
              <T style={{ fontSize: 24, fontWeight: 700, letterSpacing: 0.1 }}>{str(spec, 'title', 'Unlock Notes')}</T>
              <T style={{ fontSize: 15, color: 'rgba(0,0,0,0.55)' }}>{str(spec, 'subtitle', 'Enter the password for “Travel docs”.')}</T>
            </div>
          </div>
          <div data-m="field" className="flex items-center" style={{ height: 54, padding: '0 6px 0 20px', gap: 8, borderRadius: 27, ...GLASS, boxShadow: `${GLASS.boxShadow}, 0 0 0 2px ${alpha(accent, 0.5)}` }}>
            <span className="flex flex-1 items-center overflow-hidden" style={{ gap: 1 }}>
              <T style={{ fontSize: show ? 17 : 20, letterSpacing: show ? 0 : 2 }}>{shown}</T>
              <Caret color={accent} h={22} />
            </span>
            <span className="flex items-center justify-center" style={{ width: 42, height: 42, borderRadius: 21, background: 'rgba(255,255,255,0.7)', boxShadow: 'inset 0 1px 0 #fff' }}><Ic name={show ? 'EyeOff' : 'Eye'} size={18} /></span>
          </div>
          {caps && (
            <span data-m="caps-warning" className="flex items-center self-center" style={{ height: 30, padding: '0 12px', gap: 6, borderRadius: 15, ...GLASS }}>
              <Ic name="ArrowBigUp" size={15} />
              <T style={{ fontSize: 13, fontWeight: 600 }}>Caps Lock On</T>
            </span>
          )}
          <div className="flex" style={{ gap: 10 }}>
            <span className="flex flex-1 items-center justify-center" style={{ height: 52, gap: 8, borderRadius: 26, ...GLASS }}>
              <Ic name="ScanFace" size={20} />
              <T style={{ fontSize: 17, fontWeight: 500 }}>Face ID</T>
            </span>
            <span className="flex flex-1 items-center justify-center" style={{ height: 52, borderRadius: 26, background: accent, color: '#fff', boxShadow: `inset 0 1px 0 rgba(255,255,255,0.35), 0 8px 20px ${alpha(accent, 0.35)}` }}>
              <T style={{ fontSize: 17, fontWeight: 600 }}>Unlock</T>
            </span>
          </div>
          <T style={{ fontSize: 13, color: 'rgba(0,0,0,0.45)', textAlign: 'center' }}>Hint: the ferry we took in Lisbon</T>
        </div>
      </div>
    );
  }

  if (kind === 'm3-outlined' || kind === 'm3-error') {
    const isErr = kind === 'm3-error';
    const c = isErr ? ERR : accent;
    const field = (txt: string, val: string, focused: boolean, err: boolean, icon: boolean, support?: ReactNode) => (
      <div className="flex flex-col" style={{ gap: 4 }}>
        <div className="relative" style={{ height: 56 }}>
          <div className="flex h-full items-center" style={{ padding: '0 4px 0 16px', gap: 4, borderRadius: 4, border: `${focused || err ? 2 : 1}px solid ${err ? ERR : focused ? accent : OUT}`, boxSizing: 'border-box' }}>
            <span className="flex flex-1 items-center overflow-hidden" style={{ gap: 1 }}>
              <T style={{ fontSize: show && focused ? 16 : 18, letterSpacing: show && focused ? 0.5 : 2, color: ON }}>{val}</T>
              {focused && <Caret color={err ? ERR : accent} h={20} />}
            </span>
            {err && <span className="flex items-center justify-center" style={{ width: 40, height: 48 }}><Ic name="CircleAlert" size={22} color={ERR} /></span>}
            {icon && <span className="flex items-center justify-center" style={{ width: 48, height: 48, color: ONV }}><Ic name={show ? 'EyeOff' : 'Eye'} size={22} /></span>}
          </div>
          <span className="absolute flex" style={{ left: 12, top: -8, padding: '0 4px', background: SURF }}><T style={{ fontSize: 12, color: err ? ERR : focused ? accent : ONV }}>{txt}</T></span>
        </div>
        {support && <div style={{ padding: '0 16px' }}>{support}</div>}
      </div>
    );
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, num(spec, 'width', 360), { borderRadius: 28, background: SURF, color: ON })}>
        <M3Status />
        <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 4 }}>
          <span className="flex items-center justify-center" style={{ width: 48, height: 48 }}><Ic name="ArrowLeft" size={24} /></span>
          <T style={{ fontSize: 22 }}>{str(spec, 'title', isErr ? 'Reset password' : 'Create password')}</T>
        </div>
        <div className="flex flex-col" style={{ padding: '8px 16px 20px', gap: 18 }}>
          <T style={{ fontSize: 14, color: ONV, lineHeight: '20px' }}>{isErr ? 'For priya@lumen.app' : 'Use it to sign in on new devices.'}</T>
          {isErr ? (
            <>
              {field(label, dots(value), false, false, true)}
              <div data-m="field">
                {field(
                  str(spec, 'confirmLabel', 'Confirm password'),
                  dots(str(spec, 'confirm', value.slice(0, 9))),
                  true,
                  true,
                  false,
                  <div className="flex flex-col" style={{ gap: 4 }}>
                    <T m="error" style={{ fontSize: 12, color: ERR, letterSpacing: 0.4 }}>{str(spec, 'errorText', 'Passwords don’t match')}</T>
                    {caps && (
                      <span data-m="caps-warning" className="flex items-center" style={{ gap: 6, color: ONV }}>
                        <Ic name="ArrowBigUp" size={14} />
                        <T style={{ fontSize: 12, letterSpacing: 0.4 }}>Caps Lock is on</T>
                      </span>
                    )}
                  </div>,
                )}
              </div>
            </>
          ) : (
            <div data-m="field">
              {field(
                label,
                shown,
                true,
                false,
                true,
                <div className="flex flex-col" style={{ gap: 12, paddingTop: 4 }}>
                  <div data-m="strength" className="flex items-center" style={{ gap: 10 }}>
                    <span className="relative flex-1 overflow-hidden" style={{ height: 4, borderRadius: 2, background: SEC }}>
                      <span className="absolute" style={{ left: 0, top: 0, bottom: 0, width: `${strength * 25}%`, borderRadius: 2, background: c }} />
                    </span>
                    <T style={{ fontSize: 12, fontWeight: 500, color: c }}>{sLabel}</T>
                  </div>
                  <div data-m="checklist" className="flex flex-col" style={{ gap: 8 }}>
                    {reqs.map((r, i) => {
                      const ok = met.includes(i);
                      return (
                        <span key={r} className="flex items-center" style={{ gap: 10 }}>
                          <Ic name={ok ? 'CircleCheck' : 'Circle'} size={18} color={ok ? accent : OUT} />
                          <T style={{ fontSize: 14, color: ok ? ON : ONV }}>{r}</T>
                        </span>
                      );
                    })}
                  </div>
                </div>,
              )}
            </div>
          )}
          <div className="flex items-center justify-between" style={{ paddingTop: 6 }}>
            <span className="flex items-center" style={{ height: 40, padding: '0 12px', color: accent }}><T style={{ fontSize: 14, fontWeight: 500 }}>{isErr ? 'Cancel' : 'Skip'}</T></span>
            <span className="flex items-center" style={{ height: 40, padding: '0 24px', borderRadius: 20, background: isErr ? alpha(ON, 0.12) : accent, color: isErr ? alpha(ON, 0.38) : '#fff' }}><T style={{ fontSize: 14, fontWeight: 500 }}>{str(spec, 'cta', isErr ? 'Reset' : 'Continue')}</T></span>
          </div>
        </div>
      </div>
    );
  }

  // m3-expressive
  return (
    <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, num(spec, 'width', 360), { borderRadius: 28, background: SURF, color: ON })}>
      <M3Status />
      <div className="flex flex-col" style={{ padding: '20px 20px 22px', gap: 20 }}>
        <div className="flex flex-col" style={{ gap: 6 }}>
          <T style={{ fontSize: 12, fontWeight: 600, color: accent, letterSpacing: 0.6, textTransform: 'uppercase' }}>Step 2 of 3 · Security</T>
          <T style={{ fontSize: 36, lineHeight: '44px', fontWeight: 500, letterSpacing: -0.5 }}>{str(spec, 'title', 'Make it strong')}</T>
        </div>
        <div data-m="field" className="flex items-center" style={{ height: 64, padding: '0 8px 0 24px', gap: 8, borderRadius: 32, background: SCH, boxShadow: `inset 0 0 0 2px ${accent}` }}>
          <span className="flex flex-1 items-center overflow-hidden" style={{ gap: 1 }}>
            <T style={{ fontSize: show ? 20 : 24, letterSpacing: show ? 0.3 : 3 }}>{shown}</T>
            <Caret color={accent} h={24} />
          </span>
          <span className="flex items-center justify-center" style={{ width: 48, height: 48, borderRadius: 16, background: alpha(accent, 0.14), color: accent }}><Ic name={show ? 'EyeOff' : 'Eye'} size={22} /></span>
        </div>
        <div data-m="strength" className="flex items-center" style={{ gap: 12 }}>
          <span className="relative flex-1" style={{ height: 12, borderRadius: 6, background: alpha(accent, 0.14) }}>
            <span className="absolute" style={{ left: 0, top: 0, bottom: 0, width: `${strength * 25}%`, borderRadius: 6, background: accent }} />
          </span>
          <T style={{ fontSize: 16, fontWeight: 600, color: accent }}>{sLabel}</T>
        </div>
        <div data-m="checklist" className="flex flex-wrap" style={{ gap: 8 }}>
          {reqs.map((r, i) => {
            const ok = met.includes(i);
            return (
              <span key={r} className="flex items-center" style={{ height: 36, padding: ok ? '0 14px 0 8px' : '0 14px', gap: 6, borderRadius: ok ? 18 : 10, background: ok ? alpha(accent, 0.14) : 'transparent', boxShadow: ok ? 'none' : `inset 0 0 0 1px ${OUTV}`, color: ok ? accent : ONV }}>
                {ok && <Ic name="Check" size={18} />}
                <T style={{ fontSize: 14, fontWeight: 500 }}>{r}</T>
              </span>
            );
          })}
        </div>
        <span className="flex items-center justify-center" style={{ height: 56, borderRadius: 28, background: accent, color: '#fff' }}><T style={{ fontSize: 16, fontWeight: 500 }}>{str(spec, 'cta', 'Continue')}</T></span>
      </div>
    </div>
  );
}

/* ================================================================== */
/* 3. Phone input                                                      */
/* ================================================================== */

/**
 * kinds — web: inline | dropdown | mono · ios: ios-row | ios-picker | ios-glass · android: m3-outlined | m3-menu | m3-expressive
 * keys: flag, country, dial, number, valid, query, flags|names|dials (pipe lists), selected, title, subtitle, helper, accent, width
 */
export function PhoneInputR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'inline');
  const flag = str(spec, 'flag', '🇺🇸');
  const country = str(spec, 'country', 'United States');
  const dial = str(spec, 'dial', '+1');
  const number = str(spec, 'number', '(415) 555-0132');
  const valid = bool(spec, 'valid');
  const query = str(spec, 'query');
  const flags = pipes(spec, 'flags');
  const names = pipes(spec, 'names');
  const dials = pipes(spec, 'dials');
  const selected = num(spec, 'selected', 0);
  const highlight = num(spec, 'highlight', selected);
  const title = str(spec, 'title', 'What’s your number?');
  const subtitle = str(spec, 'subtitle');
  const helper = str(spec, 'helper');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#3b5bdb');

  const Flag = ({ f, size = 18 }: { f: string; size?: number }) => <span className="flex shrink-0 items-center justify-center" style={{ width: size + 4, height: size + 4, fontSize: size, lineHeight: 1 }}>{f}</span>;

  if (kind === 'inline' || kind === 'dropdown') {
    const open = kind === 'dropdown';
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, num(spec, 'width', 400), { borderRadius: 14, background: '#fff', height: open ? 440 : undefined, boxShadow: CARD('sm') })}>
        <div className="flex items-start" style={{ padding: '20px 20px 0', gap: 12 }}>
          <span className="flex items-center justify-center" style={{ width: 36, height: 36, borderRadius: 9, background: '#fff', boxShadow: RAISED, color: BODY }}><Ic name="Smartphone" size={18} /></span>
          <div className="flex flex-1 flex-col" style={{ gap: 2 }}>
            <T style={{ fontSize: 15, fontWeight: 600, color: INK, letterSpacing: '-0.01em' }}>{str(spec, 'title', open ? 'Recovery phone' : 'Add a phone number')}</T>
            <T style={{ fontSize: 13, color: SUB }}>{str(spec, 'subtitle', open ? 'Used if you lose access to your email.' : 'For sign-in codes and account recovery.')}</T>
          </div>
        </div>
        <div className="flex flex-col" style={{ padding: 20, gap: 8 }}>
          <T style={{ fontSize: 13, fontWeight: 500, color: BODY }}>{str(spec, 'label', 'Phone number')}</T>
          <div data-m="field" className="flex items-stretch" style={{ height: 40, borderRadius: 8, boxShadow: open ? `0 0 0 1px ${HAIR}, ${INSET}` : ring(accent) }}>
            <span data-m="country" className="flex items-center" style={{ padding: '0 8px 0 10px', gap: 6, borderRadius: '8px 0 0 8px', background: open ? alpha(accent, 0.08) : '#f9fafb', boxShadow: open ? `0 0 0 1px ${accent}, 0 0 0 4px ${alpha(accent, 0.16)}` : `inset -1px 0 0 ${HAIR}` }}>
              <Flag f={flag} size={16} />
              <T style={{ fontSize: 14, color: INK, ...TAB }}>{dial}</T>
              <Ic name={open ? 'ChevronUp' : 'ChevronDown'} size={14} color={SUB} />
            </span>
            <span className="flex flex-1 items-center overflow-hidden" style={{ padding: '0 12px', gap: 1 }}>
              <T style={{ fontSize: 14, color: INK, letterSpacing: '0.01em', ...TAB }}>{number}</T>
              {!open && <Caret color={accent} h={18} />}
            </span>
            {valid && <span className="flex items-center justify-center" style={{ paddingRight: 10, color: GREEN }}><Ic name="CircleCheck" size={16} /></span>}
          </div>
          {helper && !open && (
            <span className="flex items-start" style={{ gap: 6, color: SUB }}>
              <Ic name="Info" size={14} />
              <span style={{ fontSize: 12.5, lineHeight: '17px' }}>{helper}</span>
            </span>
          )}
          {!open && (
            <div className="flex flex-col" style={{ gap: 8, paddingTop: 8 }}>
              <T style={{ fontSize: 13, fontWeight: 500, color: BODY }}>Send code by</T>
              <div className="flex" style={{ padding: 3, gap: 3, borderRadius: 9, background: '#f2f4f7' }}>
                {[['MessageSquare', 'Text message'], ['Phone', 'Voice call']].map(([ic, t], i) => (
                  <span key={t} className="flex flex-1 items-center justify-center" style={{ height: 32, gap: 6, borderRadius: 7, background: i === 0 ? '#fff' : undefined, color: i === 0 ? INK : SUB, boxShadow: i === 0 ? RAISED : undefined }}>
                    <Ic name={ic} size={14} />
                    <T style={{ fontSize: 13, fontWeight: 500 }}>{t}</T>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
        {!open && (
          <div className="flex items-center justify-end" style={{ padding: '12px 20px', gap: 8, background: '#f9fafb', boxShadow: `inset 0 1px 0 ${HAIR2}` }}>
            <span className="flex items-center" style={{ height: 34, padding: '0 12px', borderRadius: 8, background: '#fff', boxShadow: RAISED }}><T style={{ fontSize: 13, fontWeight: 600, color: BODY }}>Cancel</T></span>
            <span className="flex items-center" style={{ height: 34, padding: '0 12px', gap: 6, borderRadius: 8, background: accent, color: '#fff', boxShadow: `inset 0 1px 0 rgba(255,255,255,0.18)` }}><T style={{ fontSize: 13, fontWeight: 600 }}>Send code</T></span>
          </div>
        )}
        {open && (
          <div data-m="menu" className="absolute flex flex-col overflow-hidden" style={{ left: 20, top: 160, width: 312, borderRadius: 12, background: '#fff', boxShadow: `0 0 0 1px ${HAIR2}, ${SHADOW_LG}` }}>
            <div className="flex items-center" style={{ height: 40, padding: '0 12px', gap: 8, boxShadow: `inset 0 -1px 0 ${HAIR2}` }}>
              <Ic name="Search" size={15} color={SUB} />
              <span className="flex flex-1 items-center" style={{ gap: 1 }}>
                <T style={{ fontSize: 13.5, color: INK }}>{query}</T>
                <Caret color={accent} h={16} />
              </span>
              <span className="flex items-center" style={{ height: 18, padding: '0 5px', borderRadius: 4, background: '#f2f4f7' }}><T style={{ fontSize: 10.5, color: SUB, fontFamily: MONO }}>esc</T></span>
            </div>
            <div className="flex flex-col" style={{ padding: 4 }}>
              <T style={{ fontSize: 11, fontWeight: 600, color: '#98a2b3', padding: '8px 10px 4px', letterSpacing: 0.4, textTransform: 'uppercase' }}>{names.length} matches</T>
              {names.map((n, i) => (
                <span key={n} className="flex items-center" style={{ height: 36, padding: '0 10px', gap: 10, borderRadius: 7, background: i === highlight ? '#f2f4f7' : undefined }}>
                  <Flag f={flags[i]} size={16} />
                  <span className="flex flex-1 overflow-hidden"><T style={{ fontSize: 13.5, color: BODY, overflow: 'hidden', textOverflow: 'ellipsis' }}><Hl text={n} q={query} weight={600} color={INK} /></T></span>
                  <T style={{ fontSize: 13, color: SUB, ...TAB }}>{dials[i]}</T>
                  <span className="flex items-center justify-center" style={{ width: 16 }}>{i === selected && <Ic name="Check" size={15} color={accent} strokeWidth={2.6} />}</span>
                </span>
              ))}
            </div>
            <div className="flex items-center" style={{ height: 32, padding: '0 12px', gap: 12, background: '#f9fafb', boxShadow: `inset 0 1px 0 ${HAIR2}`, color: '#98a2b3' }}>
              <T style={{ fontSize: 11.5 }}>↑↓ navigate</T>
              <T style={{ fontSize: 11.5 }}>↵ select</T>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (kind === 'mono') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, num(spec, 'width', 420), { padding: 32, gap: 28, borderRadius: 20, background: '#fafaf9', color: '#0a0a0a', boxShadow: '0 0 0 1px rgba(12,10,9,0.08), 0 24px 48px -16px rgba(12,10,9,0.18)' })}>
        <div className="flex items-center justify-between">
          <span className="flex items-center justify-center" style={{ width: 36, height: 36, borderRadius: 18, boxShadow: 'inset 0 0 0 1px #e7e5e4' }}><Ic name="ArrowLeft" size={18} /></span>
          <div className="flex" style={{ gap: 4 }}>
            {[0, 1, 2].map((i) => <span key={i} style={{ width: i === 1 ? 28 : 16, height: 4, borderRadius: 2, background: i <= 1 ? accent : '#e7e5e4' }} />)}
          </div>
        </div>
        <div className="flex flex-col" style={{ gap: 10 }}>
          <T style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1.2, textTransform: 'uppercase', color: '#78716c' }}>{str(spec, 'step', 'Step 2 of 3')}</T>
          <T style={{ fontSize: 36, lineHeight: '40px', fontWeight: 700, letterSpacing: '-0.035em' }}>{title}</T>
          {subtitle && <span style={{ fontSize: 15, color: '#57534e', lineHeight: '22px' }}>{subtitle}</span>}
        </div>
        <div className="flex flex-col" style={{ gap: 10 }}>
          <div data-m="field" className="flex items-center" style={{ gap: 12, paddingBottom: 12, boxShadow: `inset 0 -2px 0 ${accent}` }}>
            <span data-m="country" className="flex items-center" style={{ height: 40, padding: '0 10px 0 8px', gap: 6, borderRadius: 20, background: '#fff', boxShadow: '0 0 0 1px #e7e5e4, 0 1px 2px rgba(0,0,0,0.04)' }}>
              <Flag f={flag} size={18} />
              <T style={{ fontSize: 16, fontWeight: 600, ...TAB }}>{dial}</T>
              <Ic name="ChevronDown" size={14} />
            </span>
            <span className="flex items-center overflow-hidden" style={{ gap: 2 }}>
              <T style={{ fontSize: 30, fontWeight: 600, letterSpacing: '-0.02em', ...TAB }}>{number}</T>
              <Caret color={accent} h={32} />
            </span>
          </div>
          <span className="flex items-center" style={{ gap: 6, color: '#16a34a' }}>
            <Ic name="CircleCheck" size={14} />
            <T style={{ fontSize: 13, fontWeight: 500 }}>Looks like a German mobile number</T>
          </span>
        </div>
        <div className="flex items-center justify-between" style={{ gap: 12 }}>
          <div className="flex flex-col" style={{ gap: 2 }}>
            <T style={{ fontSize: 13, color: '#78716c' }}>{helper}</T>
            <T style={{ fontSize: 13, color: '#0a0a0a', fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 3 }}>Use email instead</T>
          </div>
          <span className="flex shrink-0 items-center justify-center" style={{ width: 56, height: 56, borderRadius: 28, background: accent, color: '#fff', boxShadow: `0 8px 20px ${alpha(accent, 0.35)}` }}><Ic name="ArrowRight" size={24} /></span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-row' || kind === 'ios-glass') {
    const glass = kind === 'ios-glass';
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, num(spec, 'width', 360), { height: 720, borderRadius: 44, background: glass ? 'radial-gradient(80% 50% at 90% 10%, #fef9c3 0%, transparent 60%), linear-gradient(170deg, #d4fc79 0%, #96e6a1 40%, #84fab0 70%, #8fd3f4 100%)' : IBG })}>
        <IosStatus />
        <div className="relative flex items-center justify-center" style={{ height: 44 }}>
          {glass && <span className="absolute flex items-center justify-center" style={{ left: 16, width: 44, height: 44, borderRadius: 22, ...GLASS }}><Ic name="ChevronLeft" size={22} strokeWidth={2.4} /></span>}
          {!glass && <T style={{ fontSize: 17, fontWeight: 600 }}>Phone Number</T>}
          {!glass && <span className="absolute flex" style={{ right: 16 }}><T style={{ fontSize: 17, fontWeight: 600, color: accent }}>Done</T></span>}
        </div>
        <div className="flex flex-1 flex-col" style={{ padding: glass ? '20px 20px 0' : '12px 0 0', gap: glass ? 22 : 14 }}>
          {glass ? (
            <div className="flex flex-col" style={{ gap: 6 }}>
              <T style={{ fontSize: 32, fontWeight: 700, letterSpacing: 0.2 }}>{title}</T>
              <T style={{ fontSize: 17, color: 'rgba(0,0,0,0.6)' }}>{subtitle}</T>
            </div>
          ) : (
            <span style={{ fontSize: 15, color: '#000', textAlign: 'center', padding: '0 36px', lineHeight: '20px' }}>{subtitle}</span>
          )}
          {glass ? (
            <div className="flex flex-col" style={{ gap: 10 }}>
              <div data-m="field" className="flex items-center" style={{ height: 60, padding: '0 8px', gap: 12, borderRadius: 30, ...GLASS, boxShadow: `${GLASS.boxShadow}, 0 0 0 2px ${alpha(accent, 0.45)}` }}>
                <span data-m="country" className="flex items-center" style={{ height: 44, padding: '0 12px 0 10px', gap: 6, borderRadius: 22, background: 'rgba(255,255,255,0.8)', boxShadow: 'inset 0 1px 0 #fff, 0 1px 3px rgba(0,0,0,0.08)' }}>
                  <Flag f={flag} size={20} />
                  <T style={{ fontSize: 17, fontWeight: 500, ...TAB }}>{dial}</T>
                  <Ic name="ChevronDown" size={14} color="rgba(0,0,0,0.45)" />
                </span>
                <span className="flex items-center overflow-hidden" style={{ gap: 1 }}>
                  <T style={{ fontSize: 21, fontWeight: 500, ...TAB }}>{number}</T>
                  <Caret color={accent} h={24} />
                </span>
              </div>
              {helper && <T style={{ fontSize: 13, color: 'rgba(0,0,0,0.55)', padding: '0 20px' }}>{helper}</T>}
            </div>
          ) : (
            <div className="flex flex-col" style={{ padding: '0 16px', gap: 8 }}>
              <div className="flex flex-col overflow-hidden" style={{ borderRadius: 12, background: '#fff' }}>
                <div data-m="country" className="relative flex items-center" style={{ height: 44, padding: '0 16px', gap: 8 }}>
                  <T style={{ flex: 1, fontSize: 17, color: accent }}>{country}</T>
                  <Ic name="ChevronRight" size={18} color="#c4c4c6" />
                  <span className="absolute" style={{ left: 16, right: 0, bottom: 0, height: 0.5, background: ISEP }} />
                </div>
                <div data-m="field" className="flex items-center" style={{ height: 44 }}>
                  <span className="flex h-full items-center" style={{ width: 72, padding: '0 16px', boxShadow: `inset -0.5px 0 0 ${ISEP}` }}><T style={{ fontSize: 17, ...TAB }}>{dial}</T></span>
                  <span className="flex items-center" style={{ padding: '0 14px', gap: 1 }}>
                    <T style={{ fontSize: 17, ...TAB }}>{number}</T>
                    <Caret color={accent} h={21} />
                  </span>
                </div>
              </div>
              {helper && <span style={{ fontSize: 13, color: ISUB, padding: '0 16px', lineHeight: '18px' }}>{helper}</span>}
            </div>
          )}
        </div>
        {glass && (
          <div className="flex" style={{ padding: '0 20px 14px' }}>
            <span className="flex flex-1 items-center justify-center" style={{ height: 52, borderRadius: 26, background: '#0b0b0f', color: '#fff', boxShadow: '0 8px 24px rgba(0,0,0,0.2)' }}><T style={{ fontSize: 17, fontWeight: 600 }}>Continue</T></span>
          </div>
        )}
        <IosKeypad />
      </div>
    );
  }

  if (kind === 'ios-picker') {
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, num(spec, 'width', 360), { height: 560, borderRadius: 44, background: '#1c1c1e' })}>
        <div className="flex" style={{ height: 54, padding: '10px 20px 0', opacity: 0.4 }}>
          <span className="flex-1" style={{ height: 44, borderRadius: '14px 14px 0 0', background: '#8e8e93' }} />
        </div>
        <div className="flex flex-1 flex-col" style={{ borderRadius: '14px 14px 0 0', background: IBG, gap: 10 }}>
          <div className="flex items-center justify-center" style={{ paddingTop: 6 }}><span style={{ width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)' }} /></div>
          <div className="relative flex items-center justify-center" style={{ height: 34 }}>
            <T style={{ fontSize: 17, fontWeight: 600 }}>{str(spec, 'title', 'Country/Region')}</T>
            <span className="absolute flex" style={{ left: 16 }}><T style={{ fontSize: 17, color: accent }}>Cancel</T></span>
          </div>
          <div className="flex items-center" style={{ padding: '0 16px', gap: 10 }}>
            <div className="flex flex-1 items-center" style={{ height: 36, padding: '0 8px', gap: 6, borderRadius: 10, background: IFILL }}>
              <Ic name="Search" size={17} color="#8e8e93" />
              <span className="flex flex-1 items-center" style={{ gap: 1 }}>
                <T style={{ fontSize: 17 }}>{query}</T>
                <Caret color={accent} h={20} />
              </span>
              <span className="flex items-center justify-center" style={{ width: 17, height: 17, borderRadius: 9, background: '#8e8e93', color: '#fff' }}><Ic name="X" size={11} strokeWidth={3} /></span>
            </div>
          </div>
          <T style={{ fontSize: 13, color: ISUB, padding: '6px 32px 0', textTransform: 'uppercase' }}>Top Hits</T>
          <div className="flex flex-col" style={{ padding: '0 16px' }}><div data-m="list" className="flex flex-col overflow-hidden" style={{ borderRadius: 12, background: '#fff' }}>
            {names.map((n, i) => (
              <div key={n} className="relative flex items-center" style={{ height: 48, padding: '0 16px', gap: 12, background: i === selected ? alpha(accent, 0.06) : undefined }}>
                <Flag f={flags[i]} size={22} />
                <span className="flex flex-1 overflow-hidden"><T style={{ fontSize: 17, color: 'rgba(0,0,0,0.7)', overflow: 'hidden', textOverflow: 'ellipsis' }}><Hl text={n} q={query} color="#000" weight={600} /></T></span>
                <T style={{ fontSize: 17, color: '#8e8e93', ...TAB }}>{dials[i]}</T>
                {i === selected && <Ic name="Check" size={18} color={accent} strokeWidth={2.6} />}
                {i < names.length - 1 && <span className="absolute" style={{ left: 54, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
              </div>
            ))}
          </div></div>
          <T style={{ fontSize: 13, color: ISUB, padding: '0 32px' }}>Matches names in English and local languages.</T>
          <div className="flex-1" />
          <div className="flex items-center justify-center" style={{ paddingBottom: 10 }}><span style={{ width: 134, height: 5, borderRadius: 3, background: '#000' }} /></div>
        </div>
      </div>
    );
  }

  if (kind === 'm3-outlined' || kind === 'm3-menu') {
    const open = kind === 'm3-menu';
    const outlined = (lbl: string, focused: boolean, w: number | undefined, body: ReactNode, m: string) => (
      <div data-m={m} className={w ? 'relative' : 'relative flex-1'} style={{ width: w, height: 56 }}>
        <div className="flex h-full items-center" style={{ padding: '0 12px 0 14px', gap: 8, borderRadius: 4, border: `${focused ? 2 : 1}px solid ${focused ? accent : OUT}`, boxSizing: 'border-box' }}>{body}</div>
        <span className="absolute flex" style={{ left: 10, top: -8, padding: '0 4px', background: SURF }}><T style={{ fontSize: 12, color: focused ? accent : ONV }}>{lbl}</T></span>
      </div>
    );
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, num(spec, 'width', 360), { height: 720, borderRadius: 28, background: SURF, color: ON })}>
        <M3Status />
        <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 4 }}>
          <span className="flex items-center justify-center" style={{ width: 48, height: 48 }}><Ic name="ArrowLeft" size={24} /></span>
          <T style={{ fontSize: 22 }}>{open ? 'Account' : 'Profile'}</T>
        </div>
        <div className="flex flex-1 flex-col" style={{ padding: '8px 16px', gap: 20 }}>
          <div className="flex flex-col" style={{ gap: 6 }}>
            <T style={{ fontSize: 24, lineHeight: '32px' }}>{title}</T>
            {subtitle && <T style={{ fontSize: 14, lineHeight: '20px', color: ONV }}>{subtitle}</T>}
          </div>
          <div className="flex flex-col" style={{ gap: 4 }}>
            <div className="flex" style={{ gap: 8 }}>
              {outlined('Country', open, 112, <><Flag f={flag} size={20} /><T style={{ flex: 1, fontSize: 16, ...TAB }}>{dial}</T><Ic name={open ? 'ChevronUp' : 'ChevronDown'} size={20} color={ONV} /></>, 'country')}
              {outlined('Phone number', !open, undefined, <span className="flex items-center overflow-hidden" style={{ gap: 1 }}><T style={{ fontSize: 16, letterSpacing: 0.3, ...TAB }}>{number}</T>{!open && <Caret color={accent} h={20} />}</span>, 'field')}
            </div>
            {helper && <T style={{ fontSize: 12, color: ONV, padding: '0 16px', letterSpacing: 0.4 }}>{helper}</T>}
          </div>
          {!open && (
            <div className="flex items-center" style={{ gap: 12, padding: '4px 0' }}>
              <span className="flex items-center justify-center" style={{ width: 20, height: 20, borderRadius: 3, background: accent, color: '#fff' }}><Ic name="Check" size={14} strokeWidth={3.5} /></span>
              <T style={{ fontSize: 14 }}>Use this number for delivery updates</T>
            </div>
          )}
        </div>
        {!open && (
          <div className="flex items-center justify-end" style={{ padding: '0 16px 12px', gap: 8 }}>
            <span className="flex items-center" style={{ height: 40, padding: '0 12px', color: accent }}><T style={{ fontSize: 14, fontWeight: 500 }}>Not now</T></span>
            <span className="flex items-center" style={{ height: 40, padding: '0 24px', borderRadius: 20, background: accent, color: '#fff' }}><T style={{ fontSize: 14, fontWeight: 500 }}>Send code</T></span>
          </div>
        )}
        {!open && <M3Keypad action={accent} />}
        {open && (
          <div data-m="menu" className="absolute flex flex-col overflow-hidden" style={{ left: 16, top: 252, width: 280, padding: '8px 0', borderRadius: 12, background: SC, boxShadow: '0 2px 6px 2px rgba(0,0,0,0.15), 0 1px 2px rgba(0,0,0,0.3)' }}>
            <div className="flex" style={{ padding: '0 8px 6px' }}>
              <div className="flex flex-1 items-center" style={{ height: 44, padding: '0 14px', gap: 10, borderRadius: 22, background: SCH }}>
                <Ic name="Search" size={20} color={ONV} />
                <span className="flex flex-1 items-center" style={{ gap: 1 }}>
                  <T style={{ fontSize: 16 }}>{query}</T>
                  <Caret color={accent} h={18} />
                </span>
              </div>
            </div>
            {names.map((n, i) => (
              <span key={n} className="flex items-center" style={{ height: 48, padding: '0 16px', gap: 12, background: i === highlight ? alpha(accent, 0.1) : undefined }}>
                <Flag f={flags[i]} size={20} />
                <span className="flex flex-1 overflow-hidden"><T style={{ fontSize: 16, overflow: 'hidden', textOverflow: 'ellipsis' }}><Hl text={n} q={query} weight={600} /></T></span>
                <T style={{ color: ONV, fontSize: 14, ...TAB }}>{dials[i]}</T>
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }

  // m3-expressive
  return (
    <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, num(spec, 'width', 360), { height: 720, borderRadius: 28, background: SURF, color: ON })}>
      <M3Status />
      <div className="flex flex-1 flex-col" style={{ padding: '24px 24px 0', gap: 24 }}>
        <div className="flex flex-col" style={{ gap: 14 }}>
          <span className="flex items-center justify-center" style={{ width: 56, height: 56, borderRadius: '50% 50% 50% 16px', background: alpha(accent, 0.16), color: accent }}><Ic name="Smartphone" size={26} /></span>
          <T style={{ fontSize: 34, lineHeight: '42px', fontWeight: 500, letterSpacing: -0.5 }}>{title}</T>
          <span style={{ fontSize: 16, lineHeight: '24px', color: ONV }}>{subtitle}</span>
        </div>
        <div className="flex flex-col" style={{ gap: 8 }}>
          <div data-m="field" className="flex items-center" style={{ gap: 8 }}>
            <span data-m="country" className="flex items-center" style={{ height: 64, padding: '0 12px 0 14px', gap: 6, borderRadius: 20, background: alpha(accent, 0.14), color: accent }}>
              <Flag f={flag} size={22} />
              <T style={{ fontSize: 18, fontWeight: 600, ...TAB }}>{dial}</T>
              <Ic name="ChevronDown" size={18} />
            </span>
            <span className="flex flex-1 items-center overflow-hidden" style={{ height: 64, padding: '0 18px', gap: 1, borderRadius: 32, background: SCH, boxShadow: `inset 0 0 0 2px ${accent}` }}>
              <T style={{ fontSize: 21, ...TAB }}>{number}</T>
              <Caret color={accent} h={24} />
            </span>
          </div>
          {helper && (
            <span className="flex items-center" style={{ gap: 6, padding: '0 12px', color: ONV }}>
              <Ic name="Lock" size={14} />
              <T style={{ fontSize: 13 }}>{helper}</T>
            </span>
          )}
        </div>
      </div>
      <div className="flex justify-end" style={{ padding: '0 24px 14px' }}>
        <span className="flex items-center" style={{ height: 56, padding: '0 24px 0 28px', gap: 8, borderRadius: 28, background: accent, color: '#fff' }}><T style={{ fontSize: 16, fontWeight: 500 }}>Next</T><Ic name="ArrowRight" size={20} /></span>
      </div>
      <M3Keypad action={accent} radius={14} bg={SC} />
    </div>
  );
}

const SHADOW_LG = '0 12px 16px -4px rgba(16,24,40,0.10), 0 4px 6px -2px rgba(16,24,40,0.05)';

/* ================================================================== */
/* 4. Address autocomplete                                             */
/* ================================================================== */

/**
 * kinds — web: suggest | map | bento · ios: ios-search | ios-map | ios-form · android: m3-search | m3-map | m3-outlined
 * keys: query, sugg (|), subs (|), highlight, address, city, label, unit, saved (|), accent, width
 */
export function AddressInputR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'suggest');
  const query = str(spec, 'query', '350 Miss');
  const sugg = pipes(spec, 'sugg');
  const subs = pipes(spec, 'subs');
  const hi = num(spec, 'highlight', 0);
  const address = str(spec, 'address', '350 Mission Street');
  const city = str(spec, 'city', 'San Francisco, CA 94105');
  const label = str(spec, 'label', 'Delivery address');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#3b5bdb');
  const manual = str(spec, 'manual', 'Enter address manually');

  if (kind === 'suggest') {
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, num(spec, 'width', 420), { borderRadius: 14, background: '#fff', boxShadow: CARD('sm') })}>
        <div className="flex items-center justify-between" style={{ padding: '16px 20px', boxShadow: `inset 0 -1px 0 ${HAIR2}` }}>
          <span className="flex items-center" style={{ gap: 10 }}>
            <span className="flex items-center justify-center" style={{ width: 22, height: 22, borderRadius: 11, background: INK, color: '#fff' }}><T style={{ fontSize: 12, fontWeight: 600 }}>2</T></span>
            <T style={{ fontSize: 15, fontWeight: 600, color: INK, letterSpacing: '-0.01em' }}>Shipping</T>
          </span>
          <T style={{ fontSize: 12.5, color: SUB }}>Step 2 of 3</T>
        </div>
        <div className="flex flex-col" style={{ padding: '18px 20px 20px', gap: 8 }}>
          <T style={{ fontSize: 13, fontWeight: 500, color: BODY }}>{label}</T>
          <div data-m="field" className="flex items-center" style={{ height: 40, padding: '0 10px 0 12px', gap: 8, borderRadius: 8, boxShadow: ring(accent) }}>
            <Ic name="Search" size={16} color={SUB} />
            <span className="flex flex-1 items-center overflow-hidden" style={{ gap: 1 }}>
              <T style={{ fontSize: 14, color: INK }}>{query}</T>
              <Caret color={accent} h={18} />
            </span>
            <span className="flex items-center justify-center" style={{ width: 18, height: 18, borderRadius: 9, background: '#f2f4f7', color: SUB }}><Ic name="X" size={11} strokeWidth={2.6} /></span>
          </div>
          <div data-m="listbox" role="listbox" className="flex flex-col overflow-hidden" style={{ borderRadius: 10, background: '#fff', boxShadow: `0 0 0 1px ${HAIR2}, ${SHADOW_LG}` }}>
            <div className="flex flex-col" style={{ padding: 4, gap: 1 }}>
              {sugg.map((s, i) => (
                <span key={s + i} className="flex items-center" style={{ padding: '7px 10px', gap: 10, borderRadius: 7, background: i === hi ? alpha(accent, 0.07) : undefined }}>
                  <span className="flex shrink-0 items-center justify-center" style={{ width: 28, height: 28, borderRadius: 7, background: i === hi ? alpha(accent, 0.12) : '#f2f4f7', color: i === hi ? accent : SUB }}><Ic name="MapPin" size={14} /></span>
                  <span className="flex min-w-0 flex-1 flex-col" style={{ gap: 1 }}>
                    <T style={{ fontSize: 13.5, color: BODY, overflow: 'hidden', textOverflow: 'ellipsis' }}><Hl text={s} q={query} weight={600} color={INK} /></T>
                    <T style={{ fontSize: 12, color: SUB }}>{subs[i]}</T>
                  </span>
                  {i === hi && <span className="flex items-center justify-center" style={{ width: 20, height: 20, borderRadius: 5, background: '#fff', boxShadow: RAISED, color: SUB }}><Ic name="CornerDownLeft" size={11} /></span>}
                </span>
              ))}
            </div>
            <div className="flex items-center justify-between" style={{ padding: '9px 14px', background: '#f9fafb', boxShadow: `inset 0 1px 0 ${HAIR2}` }}>
              <span data-m="manual" className="flex items-center" style={{ gap: 6, color: accent }}><Ic name="PenLine" size={13} /><T style={{ fontSize: 12.5, fontWeight: 600 }}>{manual}</T></span>
              <T style={{ fontSize: 11, color: '#98a2b3' }}>{str(spec, 'poweredBy', 'Powered by Waypoint')}</T>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'map') {
    const W = num(spec, 'width', 420);
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { borderRadius: 14, background: '#fff', boxShadow: CARD(str(spec, 'shadow', 'lg')) })}>
        <div className="flex flex-col" style={{ padding: 20, gap: 14 }}>
          <div className="flex flex-col" style={{ gap: 8 }}>
            <T style={{ fontSize: 13, fontWeight: 500, color: BODY }}>{label}</T>
            <div data-m="field" className="flex items-center" style={{ padding: '10px 12px', gap: 10, borderRadius: 10, boxShadow: `0 0 0 1px ${HAIR}, ${INSET}` }}>
              <span className="flex shrink-0 items-center justify-center" style={{ width: 32, height: 32, borderRadius: 8, background: alpha(accent, 0.1), color: accent }}><Ic name="MapPin" size={16} /></span>
              <span className="flex min-w-0 flex-1 flex-col" style={{ gap: 1 }}>
                <T style={{ fontSize: 14, fontWeight: 600, color: INK }}>{address}</T>
                <T style={{ fontSize: 12.5, color: SUB }}>{city}</T>
              </span>
              <span className="flex items-center" style={{ gap: 4, color: GREEN }}><Ic name="BadgeCheck" size={14} /><T style={{ fontSize: 12, fontWeight: 500 }}>Verified</T></span>
            </div>
          </div>
          <div className="relative flex overflow-hidden" style={{ borderRadius: 10, boxShadow: `0 0 0 1px ${HAIR2}` }}>
            <MapArt w={W - 40} h={150} accent={accent} />
            <span className="absolute flex items-center" style={{ left: 10, bottom: 10, height: 26, padding: '0 10px', gap: 6, borderRadius: 13, background: 'rgba(255,255,255,0.94)', color: BODY, boxShadow: RAISED }}>
              <Ic name="Move" size={12} />
              <T style={{ fontSize: 12, fontWeight: 500 }}>Drag to adjust pin</T>
            </span>
            <span className="absolute flex flex-col overflow-hidden" style={{ right: 10, top: 10, borderRadius: 7, background: '#fff', boxShadow: RAISED }}>
              <span className="flex items-center justify-center" style={{ width: 26, height: 26, boxShadow: `inset 0 -1px 0 ${HAIR2}` }}><Ic name="Plus" size={13} /></span>
              <span className="flex items-center justify-center" style={{ width: 26, height: 26 }}><Ic name="Minus" size={13} /></span>
            </span>
          </div>
          <div className="flex" style={{ gap: 10 }}>
            {[['Apt, suite, floor', str(spec, 'unit', 'Floor 4')], ['Delivery notes', str(spec, 'notes', '')]].map(([l, v]) => (
              <div key={l} className="flex flex-1 flex-col" style={{ gap: 6, minWidth: 0 }}>
                <T style={{ fontSize: 13, fontWeight: 500, color: BODY }}>{l}</T>
                <span className="flex items-center" style={{ height: 38, padding: '0 12px', borderRadius: 8, boxShadow: `0 0 0 1px ${HAIR}, ${INSET}` }}><T style={{ fontSize: 14, color: v ? INK : '#98a2b3' }}>{v || 'Optional'}</T></span>
              </div>
            ))}
          </div>
          <div className="flex items-center" style={{ gap: 6 }}>
            <T style={{ fontSize: 13, color: SUB }}>Save as</T>
            {['House', 'Briefcase', 'Star'].map((ic, i) => (
              <span key={ic} className="flex items-center" style={{ height: 28, padding: '0 10px', gap: 5, borderRadius: 14, background: i === 1 ? alpha(accent, 0.1) : '#fff', color: i === 1 ? accent : BODY, boxShadow: i === 1 ? `inset 0 0 0 1px ${alpha(accent, 0.35)}` : RAISED }}>
                <Ic name={ic} size={12} />
                <T style={{ fontSize: 12.5, fontWeight: 500 }}>{['Home', 'Work', 'Other'][i]}</T>
              </span>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-end" style={{ padding: '12px 20px', gap: 8, background: '#f9fafb', boxShadow: `inset 0 1px 0 ${HAIR2}` }}>
          <span className="flex items-center" style={{ height: 34, padding: '0 12px', borderRadius: 8, background: '#fff', boxShadow: RAISED }}><T style={{ fontSize: 13, fontWeight: 600, color: BODY }}>Back</T></span>
          <span className="flex items-center" style={{ height: 34, padding: '0 14px', borderRadius: 8, background: accent, color: '#fff' }}><T style={{ fontSize: 13, fontWeight: 600 }}>Deliver here</T></span>
        </div>
      </div>
    );
  }

  if (kind === 'bento') {
    const saved = pipes(spec, 'saved');
    const W = num(spec, 'width', 460);
    const ink = '#1a1a17';
    const mute = '#8a8a80';
    return (
      <div data-m-root className="flex flex-col" style={root(platform, W, { padding: 12, gap: 10, borderRadius: 26, background: '#f1f0ea' })}>
        <div data-m="field" className="flex flex-col" style={{ padding: '14px 16px 6px', gap: 8, borderRadius: 18, background: '#fff', boxShadow: '0 1px 2px rgba(26,26,23,0.06)' }}>
          <div className="flex items-center justify-between">
            <T style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', color: mute }}>{label}</T>
            <span className="flex items-center" style={{ gap: 4, color: mute }}><Ic name="Clock" size={12} /><T style={{ fontSize: 12 }}>Today, 19:30–19:45</T></span>
          </div>
          <span className="flex items-center" style={{ gap: 2 }}>
            <T style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.02em', color: ink }}>{query}</T>
            <Caret color={accent} h={24} />
          </span>
          <div className="flex flex-col">
            {sugg.slice(0, 2).map((s, i) => (
              <span key={s + i} className="flex items-center" style={{ gap: 10, padding: '9px 0', boxShadow: 'inset 0 1px 0 #efeee8' }}>
                <Ic name="MapPin" size={15} color={i === hi ? accent : mute} />
                <T style={{ fontSize: 13.5, color: ink, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}><Hl text={s} q={query} weight={700} /></T>
                <T style={{ fontSize: 12.5, color: mute }}>{subs[i]}</T>
              </span>
            ))}
          </div>
        </div>
        <div className="flex" style={{ gap: 10 }}>
          <div className="relative flex overflow-hidden" style={{ flex: 1.25, height: 196, borderRadius: 18 }}>
            <MapArt w={260} h={196} accent={accent} />
            <span className="absolute flex items-center" style={{ left: 10, top: 10, height: 26, padding: '0 10px', gap: 5, borderRadius: 13, background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.12)' }}>
              <Ic name="Bike" size={13} color={accent} />
              <T style={{ fontSize: 12, fontWeight: 600, color: ink, ...TAB }}>{str(spec, 'eta', '12 min · 2.1 km')}</T>
            </span>
          </div>
          <div className="flex flex-1 flex-col" style={{ gap: 10, minWidth: 0 }}>
            <div className="flex flex-col justify-between" style={{ height: 88, padding: 14, borderRadius: 18, background: accent, color: '#fff', boxShadow: `0 8px 20px ${alpha(accent, 0.3)}` }}>
              <Ic name="LocateFixed" size={20} />
              <T style={{ fontSize: 14, fontWeight: 600 }}>Use current location</T>
            </div>
            <div className="flex flex-1 flex-col justify-center" style={{ padding: '10px 12px', gap: 8, borderRadius: 18, background: '#fff' }}>
              {saved.map((s, i) => (
                <span key={s} className="flex items-center" style={{ gap: 8 }}>
                  <span className="flex shrink-0 items-center justify-center" style={{ width: 24, height: 24, borderRadius: 12, background: '#f1f0ea', color: ink }}><Ic name={i === 0 ? 'House' : 'Briefcase'} size={12} /></span>
                  <T style={{ fontSize: 13, fontWeight: 500, color: ink, overflow: 'hidden', textOverflow: 'ellipsis' }}>{s}</T>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-search') {
    const W = num(spec, 'width', 360);
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, W, { height: 680, borderRadius: 44, background: '#fff' })}>
        <div className="absolute" style={{ left: 0, top: 0 }}><MapArt w={W} h={140} pin={false} /></div>
        <div className="relative flex flex-col"><IosStatus /></div>
        <div className="relative flex" style={{ height: 40 }} />
        <div className="relative flex flex-1 flex-col" style={{ borderRadius: '14px 14px 0 0', background: '#fff', boxShadow: '0 -4px 20px rgba(0,0,0,0.12)' }}>
          <div className="flex items-center justify-center" style={{ paddingTop: 6 }}><span style={{ width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)' }} /></div>
          <div className="flex items-center" style={{ padding: '10px 16px', gap: 10 }}>
            <div data-m="field" className="flex flex-1 items-center" style={{ height: 36, padding: '0 8px', gap: 6, borderRadius: 10, background: IFILL }}>
              <Ic name="Search" size={17} color="#8e8e93" />
              <span className="flex flex-1 items-center overflow-hidden" style={{ gap: 1 }}>
                <T style={{ fontSize: 17 }}>{query}</T>
                <Caret color={accent} h={20} />
              </span>
              <span className="flex items-center justify-center" style={{ width: 17, height: 17, borderRadius: 9, background: '#8e8e93', color: '#fff' }}><Ic name="X" size={11} strokeWidth={3} /></span>
            </div>
            <T style={{ fontSize: 17, color: accent }}>Cancel</T>
          </div>
          <div className="relative flex items-center" style={{ height: 54, padding: '0 16px', gap: 12 }}>
            <span className="flex items-center justify-center" style={{ width: 32, height: 32, borderRadius: 16, background: accent, color: '#fff' }}><Ic name="Navigation" size={15} fill="#fff" /></span>
            <span className="flex flex-col">
              <T style={{ fontSize: 17 }}>Current Location</T>
              <T style={{ fontSize: 13, color: ISUB }}>Embarcadero, San Francisco</T>
            </span>
            <span className="absolute" style={{ left: 60, right: 0, bottom: 0, height: 0.5, background: ISEP }} />
          </div>
          <T style={{ fontSize: 13, fontWeight: 600, color: ISUB, padding: '14px 16px 4px', textTransform: 'uppercase' }}>Suggestions</T>
          <div data-m="listbox" className="flex flex-col">
            {sugg.map((s, i) => (
              <div key={s + i} className="relative flex items-center" style={{ minHeight: 60, padding: '0 16px', gap: 12 }}>
                <span className="flex shrink-0 items-center justify-center" style={{ width: 32, height: 32, borderRadius: 16, background: i === 1 ? '#ff9500' : IRED, color: '#fff' }}><Ic name={i === 1 ? 'ShoppingBasket' : 'MapPin'} size={16} /></span>
                <span className="flex min-w-0 flex-1 flex-col" style={{ gap: 1 }}>
                  <T style={{ fontSize: 17, color: 'rgba(0,0,0,0.6)', overflow: 'hidden', textOverflow: 'ellipsis' }}><Hl text={s} q={query} color="#000" weight={600} /></T>
                  <T style={{ fontSize: 15, color: ISUB }}>{subs[i]}</T>
                </span>
                <T style={{ fontSize: 15, color: ISUB, ...TAB }}>{['0.4 mi', '0.4 mi', '0.6 mi', '1.1 mi'][i] ?? ''}</T>
                <span className="absolute" style={{ left: 60, right: 0, bottom: 0, height: 0.5, background: ISEP }} />
              </div>
            ))}
          </div>
          <div className="flex-1" />
          <div className="flex" style={{ padding: '0 16px 30px' }}>
            <span data-m="manual" className="flex flex-1 items-center justify-center" style={{ height: 50, gap: 6, borderRadius: 25, background: IFILL, color: accent }}>
              <Ic name="Map" size={18} />
              <T style={{ fontSize: 17, fontWeight: 600 }}>Set Location on Map</T>
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-map') {
    const W = num(spec, 'width', 360);
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, W, { height: 720, borderRadius: 44 })}>
        <div className="absolute" style={{ left: 0, top: 0 }}><MapArt w={W} h={720} pin accent={accent} /></div>
        <div className="relative flex flex-col"><IosStatus /></div>
        <div className="relative flex items-center" style={{ padding: '4px 12px', gap: 8 }}>
          <span className="flex items-center justify-center" style={{ width: 48, height: 48, borderRadius: 24, ...GLASS }}><Ic name="ChevronLeft" size={22} strokeWidth={2.4} /></span>
          <span data-m="field" className="flex flex-1 items-center" style={{ height: 48, padding: '0 16px', gap: 8, borderRadius: 24, ...GLASS }}>
            <Ic name="Search" size={18} color="rgba(0,0,0,0.55)" />
            <T style={{ fontSize: 17, overflow: 'hidden', textOverflow: 'ellipsis' }}>{address}</T>
          </span>
        </div>
        <div className="flex-1" />
        <div className="relative flex justify-end" style={{ padding: '0 16px 10px' }}>
          <span className="flex items-center justify-center" style={{ width: 48, height: 48, borderRadius: 24, ...GLASS, color: accent }}><Ic name="Navigation" size={20} /></span>
        </div>
        <div className="relative flex flex-col" style={{ padding: '0 10px 10px' }}>
          <div data-m="confirm" className="flex flex-col" style={{ padding: '20px 18px 16px', gap: 14, borderRadius: 36, ...GLASS }}>
            <div className="flex items-start justify-between">
              <div className="flex flex-col" style={{ gap: 2 }}>
                <T style={{ fontSize: 13, fontWeight: 600, color: 'rgba(0,0,0,0.5)', textTransform: 'uppercase', letterSpacing: 0.4 }}>{label}</T>
                <T style={{ fontSize: 22, fontWeight: 700 }}>{address}</T>
                <T style={{ fontSize: 15, color: 'rgba(0,0,0,0.6)' }}>{city}</T>
              </div>
              <span className="flex items-center" style={{ height: 28, padding: '0 10px', gap: 4, borderRadius: 14, background: 'rgba(52,199,89,0.16)', color: '#248a3d' }}><Ic name="Footprints" size={13} /><T style={{ fontSize: 13, fontWeight: 600 }}>2 min</T></span>
            </div>
            <span className="flex items-center" style={{ height: 46, padding: '0 16px', gap: 8, borderRadius: 23, background: 'rgba(255,255,255,0.75)', color: 'rgba(0,0,0,0.45)' }}>
              <Ic name="Building2" size={16} />
              <T style={{ fontSize: 16 }}>{str(spec, 'unit', 'Apt, suite or floor')}</T>
            </span>
            <span className="flex items-center justify-center" style={{ height: 52, borderRadius: 26, background: accent, color: '#fff', boxShadow: `inset 0 1px 0 rgba(255,255,255,0.3), 0 8px 20px ${alpha(accent, 0.35)}` }}><T style={{ fontSize: 17, fontWeight: 600 }}>Confirm Location</T></span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-form') {
    const row = (l: string, body: ReactNode, sep = true, m?: string) => (
      <div data-m={m} className="relative flex items-center" style={{ height: 44, padding: '0 16px', gap: 8 }}>
        <T style={{ width: 70, fontSize: 17 }}>{l}</T>
        <span className="flex flex-1 items-center overflow-hidden">{body}</span>
        {sep && <span className="absolute" style={{ left: 16, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
      </div>
    );
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, num(spec, 'width', 360), { height: 580, borderRadius: 44, background: IBG })}>
        <IosStatus />
        <div className="flex items-center justify-between" style={{ height: 44, padding: '0 16px' }}>
          <span className="flex items-center" style={{ color: accent }}><Ic name="ChevronLeft" size={24} strokeWidth={2.4} /><T style={{ fontSize: 17 }}>Payment</T></span>
          <T style={{ fontSize: 17, fontWeight: 600 }}>Billing Address</T>
          <T style={{ fontSize: 17, fontWeight: 600, color: 'rgba(60,60,67,0.3)' }}>Save</T>
        </div>
        <div className="flex flex-col" style={{ padding: '18px 16px 0', gap: 8 }}>
          <T style={{ fontSize: 13, color: ISUB, padding: '0 16px', textTransform: 'uppercase' }}>Name</T>
          <div className="flex flex-col overflow-hidden" style={{ borderRadius: 12, background: '#fff' }}>
            {row('Full', <T style={{ fontSize: 17 }}>Noor Haddad</T>, false)}
          </div>
          <T style={{ fontSize: 13, color: ISUB, padding: '14px 16px 0', textTransform: 'uppercase' }}>{label}</T>
          <div className="flex flex-col overflow-hidden" style={{ borderRadius: 12, background: '#fff' }}>
            {row('Street', <span className="flex items-center" style={{ gap: 1 }}><T style={{ fontSize: 17 }}>{query}</T><Caret color={accent} h={21} /></span>, true, 'field')}
            <div data-m="listbox" className="flex flex-col" style={{ background: alpha(accent, 0.04) }}>
              {sugg.map((s, i) => (
                <div key={s + i} className="relative flex items-center" style={{ minHeight: 54, padding: '6px 16px', gap: 12 }}>
                  <Ic name="MapPin" size={18} color={accent} />
                  <span className="flex min-w-0 flex-1 flex-col" style={{ gap: 1 }}>
                    <T style={{ fontSize: 15, color: 'rgba(0,0,0,0.6)' }}><Hl text={s} q={query} color="#000" weight={600} /></T>
                    <T style={{ fontSize: 13, color: ISUB }}>{subs[i]}</T>
                  </span>
                  <Ic name="ArrowUpLeft" size={16} color="#c7c7cc" />
                  <span className="absolute" style={{ left: 46, right: 0, bottom: 0, height: 0.5, background: ISEP }} />
                </div>
              ))}
            </div>
            {row('City', <T style={{ fontSize: 17, color: 'rgba(60,60,67,0.3)' }}>Required</T>)}
            {row('Postal', <T style={{ fontSize: 17, color: 'rgba(60,60,67,0.3)' }}>Required</T>, false)}
          </div>
          <span data-m="manual" className="flex items-center" style={{ padding: '0 16px', gap: 4 }}>
            <T style={{ fontSize: 13, color: ISUB }}>Not listed?</T>
            <T style={{ fontSize: 13, color: accent }}>{manual}</T>
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'm3-search') {
    const recents = nums(spec, 'recent');
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, num(spec, 'width', 360), { height: 640, borderRadius: 28, background: SC, color: ON })}>
        <M3Status />
        <div data-m="field" className="flex items-center" style={{ height: 72, padding: '0 4px', gap: 4 }}>
          <span className="flex items-center justify-center" style={{ width: 48, height: 48 }}><Ic name="ArrowLeft" size={24} /></span>
          <span className="flex flex-1 items-center overflow-hidden" style={{ gap: 1 }}>
            <T style={{ fontSize: 16 }}>{query}</T>
            <Caret color={accent} h={22} />
          </span>
          <span className="flex items-center justify-center" style={{ width: 48, height: 48, color: ONV }}><Ic name="X" size={22} /></span>
        </div>
        <span style={{ height: 1, background: OUTV }} />
        <div className="flex items-center" style={{ padding: '12px 16px 4px', gap: 8 }}>
          {['Nearby', 'Saved', 'Recent'].map((c, i) => (
            <span key={c} className="flex items-center" style={{ height: 32, padding: i === 0 ? '0 12px 0 8px' : '0 12px', gap: 6, borderRadius: 8, background: i === 0 ? SEC : 'transparent', boxShadow: i === 0 ? 'none' : `inset 0 0 0 1px ${OUTV}`, color: i === 0 ? ONSEC : ONV }}>
              {i === 0 && <Ic name="Check" size={16} />}
              <T style={{ fontSize: 14, fontWeight: 500 }}>{c}</T>
            </span>
          ))}
        </div>
        <div data-m="listbox" className="flex flex-col" style={{ padding: '8px 0' }}>
          {sugg.map((s, i) => (
            <div key={s + i} className="flex items-center" style={{ minHeight: 64, padding: '0 16px', gap: 16, background: i === hi ? alpha(accent, 0.1) : undefined }}>
              <span className="flex items-center justify-center" style={{ width: 40, height: 40, borderRadius: 20, background: i === hi ? alpha(accent, 0.16) : SCH, color: i === hi ? accent : ONV }}><Ic name={recents.includes(i) ? 'History' : 'MapPin'} size={20} /></span>
              <span className="flex min-w-0 flex-1 flex-col">
                <T style={{ fontSize: 16 }}><Hl text={s} q={query} weight={700} /></T>
                <T style={{ fontSize: 14, color: ONV }}>{subs[i]}</T>
              </span>
              <Ic name="ArrowUpLeft" size={20} color={ONV} />
            </div>
          ))}
        </div>
        <div className="flex-1" />
        <div className="flex justify-center" style={{ paddingBottom: 24 }}>
          <span data-m="manual" className="flex items-center" style={{ height: 40, padding: '0 16px', gap: 8, borderRadius: 20, boxShadow: `inset 0 0 0 1px ${OUT}`, color: accent }}>
            <Ic name="Pencil" size={18} />
            <T style={{ fontSize: 14, fontWeight: 500 }}>{manual}</T>
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'm3-map') {
    const W = num(spec, 'width', 360);
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, W, { height: 720, borderRadius: 28, background: SURF, color: ON })}>
        <div className="absolute" style={{ left: 0, top: 0 }}><MapArt w={W} h={420} accent={accent} /></div>
        <div className="relative flex flex-col"><M3Status /></div>
        <div className="relative flex items-center justify-between" style={{ padding: '4px 16px' }}>
          <span className="flex items-center justify-center" style={{ width: 48, height: 48, borderRadius: 24, background: SURF, boxShadow: '0 1px 3px rgba(0,0,0,0.3)' }}><Ic name="ArrowLeft" size={22} /></span>
          <span className="flex items-center" style={{ height: 40, padding: '0 14px', gap: 6, borderRadius: 20, background: SURF, boxShadow: '0 1px 3px rgba(0,0,0,0.3)' }}><Ic name="Layers" size={16} /><T style={{ fontSize: 14, fontWeight: 500 }}>Satellite</T></span>
        </div>
        <div className="flex-1" />
        <div className="relative flex justify-end" style={{ padding: '0 16px 12px' }}>
          <span className="flex items-center justify-center" style={{ width: 56, height: 56, borderRadius: 16, background: alpha(accent, 0.18), color: accent, boxShadow: '0 3px 6px rgba(0,0,0,0.2)', backdropFilter: 'blur(8px)' }}><Ic name="LocateFixed" size={24} /></span>
        </div>
        <div data-m="confirm" className="relative flex flex-col" style={{ height: 300, padding: '10px 20px 20px', gap: 14, borderRadius: '28px 28px 0 0', background: SURF, boxShadow: '0 -2px 8px rgba(0,0,0,0.08)' }}>
          <div className="flex justify-center"><span style={{ width: 32, height: 4, borderRadius: 2, background: OUT, opacity: 0.4 }} /></div>
          <div className="flex flex-col" style={{ gap: 4 }}>
            <T style={{ fontSize: 14, fontWeight: 500, color: accent }}>{label}</T>
            <T style={{ fontSize: 28, lineHeight: '34px', fontWeight: 500, letterSpacing: -0.3 }}>{address}</T>
            <T style={{ fontSize: 16, color: ONV }}>{city}</T>
          </div>
          <div className="flex flex-wrap" style={{ gap: 8 }}>
            {pipes(spec, 'chips').map((c, i) => (
              <span key={c} className="flex items-center" style={{ height: 32, padding: i === 0 ? '0 12px 0 8px' : '0 12px', gap: 6, borderRadius: i === 0 ? 16 : 8, background: i === 0 ? alpha(accent, 0.16) : 'transparent', boxShadow: i === 0 ? 'none' : `inset 0 0 0 1px ${OUTV}`, color: i === 0 ? accent : ONV }}>
                {i === 0 && <Ic name="Check" size={16} />}
                <T style={{ fontSize: 14, fontWeight: 500 }}>{c}</T>
              </span>
            ))}
          </div>
          <div className="flex-1" />
          <span className="flex items-center justify-center" style={{ height: 56, borderRadius: 28, background: accent, color: '#fff' }}><T style={{ fontSize: 16, fontWeight: 500 }}>Confirm address</T></span>
        </div>
      </div>
    );
  }

  // m3-outlined
  return (
    <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, num(spec, 'width', 360), { height: 750, borderRadius: 28, background: SURF, color: ON })}>
      <M3Status />
      <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 4 }}>
        <span className="flex items-center justify-center" style={{ width: 48, height: 48 }}><Ic name="X" size={24} /></span>
        <T style={{ fontSize: 22, flex: 1 }}>Checkout</T>
        <span className="flex items-center" style={{ height: 40, padding: '0 12px', color: alpha(ON, 0.38) }}><T style={{ fontSize: 14, fontWeight: 500 }}>Save</T></span>
      </div>
      <div className="flex flex-col" style={{ padding: '8px 16px', gap: 20 }}>
        <T style={{ fontSize: 24, lineHeight: '32px' }}>{str(spec, 'title', 'Where should we deliver?')}</T>
        <div data-m="field" className="relative" style={{ height: 56 }}>
          <div className="flex h-full items-center" style={{ padding: '0 12px', gap: 12, borderRadius: 4, border: `2px solid ${accent}`, boxSizing: 'border-box' }}>
            <Ic name="MapPin" size={22} color={ONV} />
            <span className="flex flex-1 items-center overflow-hidden" style={{ gap: 1 }}>
              <T style={{ fontSize: 16 }}>{query}</T>
              <Caret color={accent} h={22} />
            </span>
            <Ic name="CircleX" size={22} color={ONV} />
          </div>
          <span className="absolute flex" style={{ left: 10, top: -8, padding: '0 4px', background: SURF }}><T style={{ fontSize: 12, color: accent }}>{label}</T></span>
        </div>
        {['Flat, floor (optional)', 'Postcode'].map((l) => (
          <div key={l} className="relative" style={{ height: 56 }}>
            <div className="flex h-full items-center" style={{ padding: '0 16px', borderRadius: 4, border: `1px solid ${OUT}`, boxSizing: 'border-box' }}><T style={{ fontSize: 16, color: ONV }}>{l}</T></div>
          </div>
        ))}
      </div>
      <div data-m="listbox" className="absolute flex flex-col" style={{ left: 16, right: 16, top: 224, padding: '8px 0', borderRadius: 4, background: SC, boxShadow: '0 2px 6px 2px rgba(0,0,0,0.15), 0 1px 2px rgba(0,0,0,0.3)' }}>
        {sugg.map((s, i) => (
          <div key={s + i} className="flex items-center" style={{ minHeight: 56, padding: '0 16px', gap: 16, background: i === hi ? alpha(accent, 0.1) : undefined }}>
            <Ic name="MapPin" size={20} color={i === hi ? accent : ONV} />
            <span className="flex min-w-0 flex-1 flex-col">
              <T style={{ fontSize: 16 }}><Hl text={s} q={query} weight={700} /></T>
              <T style={{ fontSize: 14, color: ONV }}>{subs[i]}</T>
            </span>
          </div>
        ))}
        <div className="flex flex-col" style={{ padding: '8px 0' }}><span style={{ height: 1, background: OUTV }} /></div>
        <span data-m="manual" className="flex items-center" style={{ height: 48, padding: '0 16px', gap: 16, color: accent }}>
          <Ic name="Pencil" size={20} />
          <T style={{ fontSize: 14, fontWeight: 500 }}>{manual}</T>
        </span>
      </div>
      <div className="flex-1" />
      <Gboard suggestions={['Down', 'Downing', 'Downs']} action={accent} />
    </div>
  );
}

/* ================================================================== */
/* 5. Combobox                                                         */
/* ================================================================== */

/**
 * kinds — web: linear | field | empty · ios: ios-list | ios-glass | ios-empty · android: m3-exposed | m3-create | m3-empty
 * keys: query, options (|), subs (|), colors (comma hex), icons (comma), highlight, selected (indices), create (prefix), label, empty, accent, width
 */
export function ComboboxR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'linear');
  const query = str(spec, 'query');
  const options = pipes(spec, 'options');
  const subs = pipes(spec, 'subs');
  const colors = list(spec, 'colors');
  const icons = list(spec, 'icons');
  const hi = num(spec, 'highlight', 0);
  const selected = nums(spec, 'selected');
  const create = str(spec, 'create', 'Create');
  const label = str(spec, 'label', 'Project');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#5e6ad2');
  const W = num(spec, 'width', kind.startsWith('ios') || kind.startsWith('m3') ? 350 : 360);

  const kbd = (k: string) => (
    <span className="flex items-center justify-center" style={{ minWidth: 18, height: 18, padding: '0 5px', borderRadius: 4, background: '#f2f4f7', boxShadow: `inset 0 -1px 0 ${HAIR}` }}>
      <T style={{ fontSize: 10.5, fontWeight: 500, color: SUB, fontFamily: MONO }}>{k}</T>
    </span>
  );
  const iosSearch = (glass: boolean) => (
    <div data-m="field" className="flex flex-1 items-center" style={{ height: glass ? 48 : 36, padding: glass ? '0 14px' : '0 8px', gap: 6, borderRadius: glass ? 24 : 10, ...(glass ? GLASS : { background: IFILL }) }}>
      <Ic name="Search" size={17} color="#8e8e93" />
      <span className="flex flex-1 items-center overflow-hidden" style={{ gap: 1 }}>
        <T style={{ fontSize: 17 }}>{query}</T>
        <Caret color={accent} h={21} />
      </span>
      <span className="flex items-center justify-center" style={{ width: 17, height: 17, borderRadius: 9, background: '#8e8e93', color: '#fff' }}><Ic name="X" size={11} strokeWidth={3} /></span>
    </div>
  );

  if (kind === 'linear') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, W + 40, { padding: 20, gap: 8, borderRadius: 14, background: '#f7f7f8' })}>
        <div className="flex items-center" style={{ height: 32, padding: '0 10px', gap: 8, borderRadius: 7, background: '#fff', boxShadow: RAISED }}>
          <Ic name="CircleDashed" size={14} color="#98a2b3" />
          <T style={{ fontSize: 12.5, color: SUB, ...TAB }}>ENG-412</T>
          <T style={{ fontSize: 13, color: INK, fontWeight: 500, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>Empty state for saved views</T>
          <span className="flex items-center" style={{ height: 20, padding: '0 7px', gap: 5, borderRadius: 10, boxShadow: `inset 0 0 0 1px ${HAIR}` }}>
            <span style={{ width: 7, height: 7, borderRadius: 4, background: colors[0] ?? accent }} />
            <T style={{ fontSize: 11.5, color: BODY }}>{options[selected[0] ?? 0]}</T>
          </span>
        </div>
        <div className="flex overflow-hidden" style={{ width: W, flexDirection: 'column', borderRadius: 10, background: '#fff', boxShadow: '0 0 0 1px rgba(16,24,40,0.08), 0 4px 8px -2px rgba(16,24,40,0.08), 0 20px 40px -8px rgba(16,24,40,0.18)' }}>
          <div data-m="field" className="flex items-center" style={{ height: 40, padding: '0 12px', gap: 8, boxShadow: `inset 0 -1px 0 ${HAIR2}` }}>
            <span className="flex flex-1 items-center overflow-hidden" style={{ gap: 1 }}>
              <T style={{ fontSize: 13.5, color: INK, letterSpacing: '-0.005em' }}>{query}</T>
              <Caret color={accent} h={16} />
            </span>
            {kbd('L')}
          </div>
          <div data-m="listbox" role="listbox" className="flex flex-col" style={{ padding: 4, gap: 1 }}>
            {options.map((o, i) => {
              const on = selected.includes(i);
              return (
                <span key={o} role="option" aria-selected={on} className="flex items-center" style={{ height: 32, padding: '0 8px', gap: 10, borderRadius: 6, background: i === hi ? '#f2f4f7' : undefined }}>
                  <span className="flex shrink-0 items-center justify-center" style={{ width: 14, height: 14, borderRadius: 4, background: on ? accent : '#fff', boxShadow: on ? 'none' : `inset 0 0 0 1.5px #d0d5dd`, color: '#fff' }}>
                    {on && <Ic name="Check" size={10} strokeWidth={4} />}
                  </span>
                  <span style={{ width: 8, height: 8, borderRadius: 4, background: colors[i] ?? '#98a2b3' }} />
                  <span className="flex flex-1 overflow-hidden"><T style={{ fontSize: 13, color: BODY }}><Hl text={o} q={query} color={INK} weight={600} /></T></span>
                  <T style={{ fontSize: 11.5, color: '#98a2b3', ...TAB }}>{(subs[i] ?? '').replace(/^In /, '')}</T>
                </span>
              );
            })}
          </div>
          <div className="flex flex-col" style={{ padding: 4, boxShadow: `inset 0 1px 0 ${HAIR2}` }}>
            <span data-m="create" className="flex items-center" style={{ height: 32, padding: '0 8px', gap: 10, borderRadius: 6 }}>
              <Ic name="Plus" size={14} color={SUB} />
              <T style={{ fontSize: 13, color: BODY, flex: 1 }}>{create}: <b style={{ color: INK, fontWeight: 600 }}>“{query}”</b></T>
              {kbd('⌘↵')}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'field') {
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { borderRadius: 14, background: '#fff', boxShadow: CARD('sm') })}>
        <div className="flex items-center justify-between" style={{ padding: '14px 20px', boxShadow: `inset 0 -1px 0 ${HAIR2}` }}>
          <T style={{ fontSize: 14, fontWeight: 600, color: INK, letterSpacing: '-0.01em' }}>New task</T>
          <Ic name="X" size={16} color={SUB} />
        </div>
        <div className="flex flex-col" style={{ padding: 20, gap: 16, height: 384 }}>
          <div className="flex flex-col" style={{ gap: 6 }}>
            <T style={{ fontSize: 13, fontWeight: 500, color: BODY }}>Title</T>
            <span className="flex items-center" style={{ height: 38, padding: '0 12px', borderRadius: 8, boxShadow: `0 0 0 1px ${HAIR}, ${INSET}` }}><T style={{ fontSize: 14, color: INK }}>Write welcome email sequence</T></span>
          </div>
          <div className="relative flex flex-col" style={{ gap: 6 }}>
            <T style={{ fontSize: 13, fontWeight: 500, color: BODY }}>{label}</T>
            <div data-m="field" role="combobox" aria-expanded="true" className="flex items-center" style={{ height: 38, padding: '0 10px 0 12px', gap: 8, borderRadius: 8, boxShadow: ring(accent) }}>
              <Ic name="Search" size={15} color={SUB} />
              <span className="flex flex-1 items-center overflow-hidden" style={{ gap: 1 }}>
                <T style={{ fontSize: 14, color: INK }}>{query}</T>
                <Caret color={accent} h={17} />
              </span>
              <Ic name="ChevronsUpDown" size={15} color={SUB} />
            </div>
            <div data-m="listbox" role="listbox" className="absolute flex flex-col" style={{ left: 0, right: 0, top: 70, padding: 4, gap: 1, borderRadius: 10, background: '#fff', boxShadow: `0 0 0 1px ${HAIR2}, ${SHADOW_LG}` }}>
              {options.map((o, i) => (
                <span key={o} className="flex items-center" style={{ padding: '7px 8px', gap: 10, borderRadius: 7, background: i === hi ? alpha(accent, 0.07) : undefined }}>
                  <span className="flex shrink-0 items-center justify-center" style={{ width: 28, height: 28, borderRadius: 7, background: colors[i] ? alpha(colors[i], 0.12) : '#f2f4f7', color: colors[i] ?? SUB }}><Ic name={icons[i] ?? 'Folder'} size={14} /></span>
                  <span className="flex min-w-0 flex-1 flex-col" style={{ gap: 1 }}>
                    <T style={{ fontSize: 13.5, color: BODY }}><Hl text={o} q={query} color={INK} weight={600} /></T>
                    {subs[i] && <T style={{ fontSize: 12, color: SUB }}>{subs[i]}</T>}
                  </span>
                  {selected.includes(i) && <Ic name="Check" size={16} color={accent} strokeWidth={2.4} />}
                </span>
              ))}
              <div className="flex flex-col" style={{ padding: '4px 0 0', boxShadow: `inset 0 1px 0 ${HAIR2}` }}>
                <span data-m="create" className="flex items-center" style={{ height: 36, padding: '0 8px', gap: 10, color: accent }}>
                  <Ic name="CirclePlus" size={16} />
                  <T style={{ fontSize: 13.5, fontWeight: 600 }}>{create} “{query}”</T>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'empty') {
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { borderRadius: 12, background: '#fff', boxShadow: '0 0 0 1px rgba(16,24,40,0.08), 0 20px 40px -8px rgba(16,24,40,0.2)' })}>
        <div data-m="field" className="flex items-center" style={{ height: 46, padding: '0 14px', gap: 10, boxShadow: `inset 0 -1px 0 ${HAIR2}` }}>
          <Ic name="Search" size={16} color={SUB} />
          <span className="flex flex-1 items-center overflow-hidden" style={{ gap: 1 }}>
            <T style={{ fontSize: 14, color: INK }}>{query}</T>
            <Caret color={accent} h={17} />
          </span>
          {kbd('esc')}
        </div>
        <div data-m="empty" className="flex flex-col items-center" style={{ padding: '24px 20px 20px', gap: 12 }}>
          <span className="flex items-center justify-center" style={{ width: 40, height: 40, borderRadius: 10, background: '#fff', boxShadow: RAISED, color: SUB }}><Ic name="FileQuestion" size={19} /></span>
          <div className="flex flex-col items-center" style={{ gap: 4 }}>
            <T style={{ fontSize: 14, fontWeight: 600, color: INK, letterSpacing: '-0.01em' }}>No {str(spec, 'noun', 'results')} match “{query}”</T>
            <T style={{ fontSize: 13, color: SUB }}>{str(spec, 'hint', 'Check the spelling or create it now.')}</T>
          </div>
        </div>
        <div className="flex flex-col" style={{ padding: 4, gap: 1, boxShadow: `inset 0 1px 0 ${HAIR2}` }}>
          <span data-m="create" className="flex items-center" style={{ height: 36, padding: '0 10px', gap: 10, borderRadius: 7, background: '#f2f4f7' }}>
            <Ic name="FilePlus" size={15} color={BODY} />
            <T style={{ flex: 1, fontSize: 13, color: INK, overflow: 'hidden', textOverflow: 'ellipsis' }}>{create} “{query}”</T>
            {kbd('↵')}
          </span>
          {bool(spec, 'ai') && (
            <span data-m="ai" className="flex items-center" style={{ height: 36, padding: '0 10px', gap: 10, borderRadius: 7 }}>
              <span className="flex items-center justify-center" style={{ width: 15, height: 15, color: accent }}><Ic name="Sparkles" size={15} /></span>
              <T style={{ flex: 1, fontSize: 13, color: BODY, overflow: 'hidden', textOverflow: 'ellipsis' }}>{str(spec, 'aiText', `Ask AI about “${query}”`)}</T>
              {kbd('⌘J')}
            </span>
          )}
        </div>
        <div className="flex items-center" style={{ height: 34, padding: '0 14px', gap: 6, background: '#f9fafb', boxShadow: `inset 0 1px 0 ${HAIR2}` }}>
          <T style={{ fontSize: 11.5, color: '#98a2b3' }}>Searching in</T>
          <span className="flex items-center" style={{ gap: 4, color: BODY }}><Ic name="Layers" size={12} /><T style={{ fontSize: 11.5, fontWeight: 500 }}>Platform</T></span>
          <T style={{ fontSize: 11.5, color: '#98a2b3' }}>· Tab to search all</T>
        </div>
      </div>
    );
  }

  if (kind === 'ios-list' || kind === 'ios-glass') {
    const glass = kind === 'ios-glass';
    const listEl = (
      <div data-m="listbox" className="flex flex-col overflow-hidden" style={{ borderRadius: glass ? 26 : 12, ...(glass ? GLASS : { background: '#fff' }), padding: glass ? '6px 0' : 0 }}>
        {options.map((o, i) => (
          <div key={o} className="relative flex items-center" style={{ height: 46, padding: '0 16px', gap: 12 }}>
            {icons[i] && <span className="flex shrink-0 items-center justify-center" style={{ width: 28, height: 28, borderRadius: glass ? 14 : 7, background: colors[i] ?? accent, color: '#fff' }}><Ic name={icons[i]} size={15} /></span>}
            <span className="flex flex-1 overflow-hidden"><T style={{ fontSize: 17, color: 'rgba(0,0,0,0.7)' }}><Hl text={o} q={query} color="#000" weight={600} /></T></span>
            {glass && <T style={{ fontSize: 15, color: ISUB, ...TAB }}>{[214, 38, 12][i] ?? ''}</T>}
            {selected.includes(i) && <Ic name="Check" size={18} color={accent} strokeWidth={2.6} />}
            <span className="absolute" style={{ left: icons[i] ? 56 : 16, right: 0, bottom: 0, height: 0.5, background: ISEP }} />
          </div>
        ))}
        <div data-m="create" className="flex items-center" style={{ height: 46, padding: '0 16px', gap: 12, color: accent }}>
          <span className="flex items-center justify-center" style={{ width: 28, height: 28 }}><Ic name="CirclePlus" size={22} /></span>
          <T style={{ fontSize: 17 }}>{create} “{query}”</T>
        </div>
      </div>
    );
    if (glass) {
      return (
        <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, W, { height: 720, borderRadius: 44, background: 'linear-gradient(160deg, #ffecd2 0%, #fcb69f 50%, #ff8a80 100%)' })}>
          <IosStatus />
          <div className="flex flex-col" style={{ padding: '6px 12px 0', gap: 10 }}>
            <div className="flex items-center justify-between" style={{ padding: '0 4px' }}>
              <span className="flex items-center justify-center" style={{ width: 44, height: 44, borderRadius: 22, ...GLASS }}><Ic name="X" size={20} /></span>
              <span className="flex flex-col items-center">
                <T style={{ fontSize: 17, fontWeight: 600 }}>{label}</T>
                <T style={{ fontSize: 13, color: 'rgba(0,0,0,0.55)' }}>3 messages</T>
              </span>
              <span style={{ width: 44 }} />
            </div>
            <div className="flex">{iosSearch(true)}</div>
            {listEl}
          </div>
          <div className="flex-1" />
          <IosKeyboard dark suggestions={['“ar”', 'are', 'art']} action="search" actionTint={accent} />
        </div>
      );
    }
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { height: 720, borderRadius: 44, background: '#1c1c1e' })}>
        <div className="flex" style={{ height: 54, padding: '10px 20px 0', opacity: 0.4 }}><span className="flex-1" style={{ height: 44, borderRadius: '14px 14px 0 0', background: '#8e8e93' }} /></div>
        <div className="flex flex-1 flex-col" style={{ borderRadius: '14px 14px 0 0', background: IBG }}>
          <div className="flex items-center justify-center" style={{ paddingTop: 6 }}><span style={{ width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)' }} /></div>
          <div className="relative flex items-center justify-center" style={{ height: 44 }}>
            <T style={{ fontSize: 17, fontWeight: 600 }}>{label}</T>
            <span className="absolute flex" style={{ right: 16 }}><T style={{ fontSize: 17, fontWeight: 600, color: accent }}>Done</T></span>
          </div>
          <div className="flex flex-col" style={{ padding: '4px 16px 0', gap: 14 }}>
            <div className="flex">{iosSearch(false)}</div>
            {listEl}
          </div>
          <div className="flex-1" />
          <IosKeyboard suggestions={['“tr”', 'try', 'trip']} action="search" actionTint={accent} />
        </div>
      </div>
    );
  }

  if (kind === 'ios-empty') {
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { height: 720, borderRadius: 44, background: '#1c1c1e' })}>
        <div className="flex" style={{ height: 54, padding: '10px 20px 0', opacity: 0.4 }}><span className="flex-1" style={{ height: 44, borderRadius: '14px 14px 0 0', background: '#8e8e93' }} /></div>
        <div className="flex flex-1 flex-col" style={{ borderRadius: '14px 14px 0 0', background: IBG }}>
          <div className="flex items-center justify-center" style={{ paddingTop: 6 }}><span style={{ width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)' }} /></div>
          <div className="relative flex items-center justify-center" style={{ height: 44 }}>
            <T style={{ fontSize: 17, fontWeight: 600 }}>{label}</T>
            <span className="absolute flex" style={{ left: 16 }}><T style={{ fontSize: 17, color: accent }}>Cancel</T></span>
          </div>
          <div className="flex" style={{ padding: '4px 16px 0' }}>{iosSearch(false)}</div>
          <div data-m="empty" className="flex flex-1 flex-col items-center justify-center" style={{ gap: 14, padding: '0 32px' }}>
            <Ic name="Search" size={46} color="#8e8e93" strokeWidth={1.8} />
            <div className="flex flex-col items-center" style={{ gap: 4 }}>
              <T style={{ fontSize: 22, fontWeight: 700 }}>No Results for “{query}”</T>
              <span style={{ fontSize: 15, color: ISUB, lineHeight: '20px', textAlign: 'center' }}>{str(spec, 'hint', 'Check the spelling or try a new search.')}</span>
            </div>
            <span data-m="create" className="flex items-center" style={{ height: 36, padding: '0 16px', gap: 6, borderRadius: 18, background: alpha(accent, 0.15), color: accent }}>
              <Ic name="Plus" size={16} strokeWidth={2.6} />
              <T style={{ fontSize: 15, fontWeight: 600 }}>{create} “{query}”</T>
            </span>
          </div>
          <IosKeyboard suggestions={['“kosho”', 'kosher', 'Kochi']} action="search" actionTint={accent} />
        </div>
      </div>
    );
  }

  if (kind === 'm3-exposed' || kind === 'm3-create') {
    const filled = kind === 'm3-create';
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, W, { height: 720, borderRadius: 28, background: SURF, color: ON })}>
        <M3Status />
        <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 4 }}>
          <span className="flex items-center justify-center" style={{ width: 48, height: 48 }}><Ic name="X" size={24} /></span>
          <T style={{ fontSize: 22, flex: 1 }}>{filled ? 'New expense' : 'New ticket'}</T>
          <span className="flex items-center" style={{ height: 40, padding: '0 16px', borderRadius: 20, background: accent, color: '#fff' }}><T style={{ fontSize: 14, fontWeight: 500 }}>Save</T></span>
          <span style={{ width: 8 }} />
        </div>
        <div className="flex flex-col" style={{ padding: '12px 16px', gap: 20 }}>
          {filled ? (
            <div className="flex flex-col justify-center" style={{ height: 56, padding: '0 16px', borderRadius: '4px 4px 0 0', background: SCH, boxShadow: `inset 0 -1px 0 ${ONV}` }}>
              <T style={{ fontSize: 12, color: ONV }}>Amount</T>
              <T style={{ fontSize: 16, ...TAB }}>€ 48.20</T>
            </div>
          ) : (
            <div className="relative" style={{ height: 56 }}>
              <div className="flex h-full items-center" style={{ padding: '0 16px', borderRadius: 4, border: `1px solid ${OUT}`, boxSizing: 'border-box' }}><T style={{ fontSize: 16 }}>Login loop on Android 15</T></div>
              <span className="absolute flex" style={{ left: 10, top: -8, padding: '0 4px', background: SURF }}><T style={{ fontSize: 12, color: ONV }}>Subject</T></span>
            </div>
          )}
          <div className="relative flex flex-col">
            <div data-m="field" className="relative" style={{ height: 56 }}>
              {filled ? (
                <div className="flex h-full items-center" style={{ padding: '0 12px 0 16px', borderRadius: '4px 4px 0 0', background: SCH, boxShadow: `inset 0 -2px 0 ${accent}` }}>
                  <div className="flex flex-1 flex-col">
                    <T style={{ fontSize: 12, color: accent }}>{label}</T>
                    <span className="flex items-center" style={{ gap: 1 }}><T style={{ fontSize: 16 }}>{query}</T><Caret color={accent} h={18} /></span>
                  </div>
                  <Ic name="ChevronUp" size={22} color={ONV} />
                </div>
              ) : (
                <>
                  <div className="flex h-full items-center" style={{ padding: '0 12px 0 16px', gap: 12, borderRadius: 4, border: `2px solid ${accent}`, boxSizing: 'border-box' }}>
                    <Ic name="UserSearch" size={22} color={ONV} />
                    <span className="flex flex-1 items-center" style={{ gap: 1 }}><T style={{ fontSize: 16 }}>{query}</T><Caret color={accent} h={20} /></span>
                    <Ic name="ChevronUp" size={22} color={ONV} />
                  </div>
                  <span className="absolute flex" style={{ left: 10, top: -8, padding: '0 4px', background: SURF }}><T style={{ fontSize: 12, color: accent }}>{label}</T></span>
                </>
              )}
            </div>
            <div data-m="listbox" role="listbox" className="absolute flex flex-col" style={{ left: 0, right: 0, top: 60, padding: '8px 0', borderRadius: 12, background: SC, boxShadow: '0 2px 6px 2px rgba(0,0,0,0.15), 0 1px 2px rgba(0,0,0,0.3)' }}>
              {options.map((o, i) => (
                <span key={o} className="flex items-center" style={{ minHeight: 56, padding: '4px 12px', gap: 14, background: i === hi ? alpha(accent, 0.1) : undefined }}>
                  {icons[i] === 'User' ? (
                    <span className="flex items-center justify-center" style={{ width: 36, height: 36, borderRadius: 18, background: [alpha(accent, 0.2), '#ffd8e4', '#c4eed0'][i % 3], color: [accent, '#7d5260', '#386a20'][i % 3] }}><T style={{ fontSize: 14, fontWeight: 500 }}>{o.split(' ').map((w) => w[0]).join('').slice(0, 2)}</T></span>
                  ) : icons[i] ? (
                    <span className="flex items-center justify-center" style={{ width: 36, height: 36 }}><Ic name={icons[i]} size={22} color={ONV} /></span>
                  ) : null}
                  <span className="flex min-w-0 flex-1 flex-col">
                    <T style={{ fontSize: 16 }}><Hl text={o} q={query} weight={700} /></T>
                    {subs[i] && <T style={{ fontSize: 13, color: ONV }}>{subs[i]}</T>}
                  </span>
                  {selected.includes(i) && <Ic name="Check" size={22} color={accent} />}
                </span>
              ))}
              {filled && (
                <>
                  <div className="flex flex-col" style={{ padding: '8px 0' }}><span style={{ height: 1, background: OUTV }} /></div>
                  <span data-m="create" className="flex items-center" style={{ height: 48, padding: '0 12px', gap: 14, color: accent }}>
                    <span className="flex items-center justify-center" style={{ width: 36, height: 36 }}><Ic name="Plus" size={22} /></span>
                    <T style={{ fontSize: 16, fontWeight: 500 }}>{create} “{query}”</T>
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="flex-1" />
        <Gboard suggestions={filled ? ['Gro', 'Grocery', 'Growth'] : ['pri', 'Priya', 'print']} action={accent} icon="Check" />
      </div>
    );
  }

  // m3-empty (expressive)
  return (
    <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { height: 720, borderRadius: 28, background: SURF, color: ON })}>
      <M3Status />
      <div className="flex flex-col" style={{ padding: '8px 16px 16px', gap: 12 }}>
        <div data-m="field" className="flex items-center" style={{ height: 56, padding: '0 8px 0 16px', gap: 10, borderRadius: 28, background: SCH, boxShadow: `inset 0 0 0 2px ${accent}` }}>
          <Ic name="ArrowLeft" size={22} color={ON} />
          <span className="flex flex-1 items-center overflow-hidden" style={{ gap: 1 }}>
            <T style={{ fontSize: 16 }}>{query}</T>
            <Caret color={accent} h={22} />
          </span>
          <span className="flex items-center justify-center" style={{ width: 40, height: 40, borderRadius: 20, color: ONV }}><Ic name="X" size={22} /></span>
        </div>
        <div data-m="empty" className="flex flex-col items-center" style={{ padding: '28px 20px 24px', gap: 14, borderRadius: 32, background: SC }}>
          <span className="flex items-center justify-center" style={{ width: 76, height: 76, borderRadius: '42% 58% 55% 45% / 50% 45% 55% 50%', background: alpha(accent, 0.16), color: accent }}><Ic name="SearchX" size={32} /></span>
          <div className="flex flex-col items-center" style={{ gap: 6 }}>
            <span style={{ fontSize: 22, lineHeight: '28px', fontWeight: 500, textAlign: 'center' }}>No {str(spec, 'noun', 'matches')} for “{query}”</span>
            <span style={{ fontSize: 14, lineHeight: '20px', color: ONV, textAlign: 'center' }}>{str(spec, 'hint', 'Add it now and it will be ready next time.')}</span>
          </div>
          <span data-m="create" className="flex items-center" style={{ height: 48, padding: '0 22px 0 18px', gap: 8, borderRadius: 24, background: accent, color: '#fff' }}>
            <Ic name="Plus" size={20} />
            <T style={{ fontSize: 16, fontWeight: 500 }}>{create} “{query}”</T>
          </span>
        </div>
      </div>
      <div className="flex-1" />
      <Gboard suggestions={['sourdough', 'sourdough starter', 'sour']} action={accent} />
    </div>
  );
}

/* ================================================================== */
/* 6. Multi-select                                                     */
/* ================================================================== */

const NOTIFY_META: Record<string, [string, string]> = {
  'Price drops': ['TrendingDown', 'When a saved item drops 10%+'],
  'Back in stock': ['PackageCheck', 'Sizes you saved come back'],
  'Order updates': ['Truck', 'Shipped, out for delivery'],
  'Security alerts': ['ShieldAlert', 'New sign-ins and changes'],
  Newsletter: ['Newspaper', 'Once a week, on Sunday'],
};
const AVATAR_TONES = ['#f97066', '#fdb022', '#32d583', '#36bffa', '#9b8afb', '#f670c7', '#2ed3b7', '#fd853a'];
const initials = (n: string) => n.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
function Avatar({ name, size = 24, i = 0 }: { name: string; size?: number; i?: number }) {
  return (
    <span className="flex items-center justify-center shrink-0" style={{ width: size, height: size, borderRadius: size / 2, background: AVATAR_TONES[i % AVATAR_TONES.length], color: '#fff' }}><T style={{ fontSize: size * 0.4, fontWeight: 600 }}>{initials(name)}</T></span>
  );
}

/**
 * kinds — web: tags | notion | people · ios: ios-list | ios-tokens | ios-glass · android: m3-chips | m3-dialog | m3-expressive
 * keys: tags (| selected), options (| — entries starting with "#" are group headers), colors (comma, per tag), query, label, max, ai, accent, width
 */
export function MultiSelectR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'tags');
  const tags = pipes(spec, 'tags');
  const options = pipes(spec, 'options');
  const colors = list(spec, 'colors');
  const query = str(spec, 'query');
  const label = str(spec, 'label', 'Labels');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#3b5bdb');
  const W = num(spec, 'width', kind.startsWith('ios') || kind.startsWith('m3') ? 350 : 380);
  const on = (o: string) => tags.includes(o);
  const hi = str(spec, 'highlight');
  const tagIdx = (t: string) => Math.max(0, tags.indexOf(t));

  if (kind === 'tags' || kind === 'people') {
    const people = kind === 'people';
    let n = -1;
    const max = num(spec, 'max', 0);
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { borderRadius: 14, background: '#fff', boxShadow: CARD('sm') })}>
        <div className="flex flex-col" style={{ padding: '18px 20px 20px', gap: 8 }}>
          <div className="flex items-center justify-between">
            <T style={{ fontSize: 13, fontWeight: 500, color: BODY }}>{label}</T>
            <T style={{ fontSize: 12, color: '#98a2b3', ...TAB }}>{max ? `${tags.length} of ${max}` : `${tags.length} selected`}</T>
          </div>
          <div data-m="field" className="flex flex-wrap items-center" style={{ minHeight: 40, padding: 5, gap: 5, borderRadius: 8, boxShadow: ring(accent) }}>
            {tags.map((t, i) => (
              <span key={t} data-m="tag" className="flex items-center" style={{ height: 26, padding: people ? '0 6px 0 3px' : '0 6px 0 8px', gap: 6, borderRadius: people ? 13 : 6, background: '#fff', boxShadow: RAISED }}>
                {people && <Avatar name={t} size={20} i={i} />}
                <T style={{ fontSize: 12.5, fontWeight: 500, color: BODY }}>{t}</T>
                <Ic name="X" size={12} color="#98a2b3" />
              </span>
            ))}
            <span className="flex flex-1 items-center" style={{ minWidth: 60, paddingLeft: 4, gap: 1 }}>
              <T style={{ fontSize: 13.5, color: INK }}>{query}</T>
              <Caret color={accent} h={17} />
            </span>
          </div>
          <div data-m="listbox" role="listbox" aria-multiselectable="true" className="flex flex-col overflow-hidden" style={{ borderRadius: 10, background: '#fff', boxShadow: `0 0 0 1px ${HAIR2}, ${SHADOW_LG}` }}>
            <div className="flex flex-col" style={{ padding: 4, gap: 1 }}>
              {options.map((o) => {
                if (o.startsWith('#')) {
                  const ai = o.startsWith('#✦');
                  return (
                    <span key={o} className="flex items-center" style={{ padding: '8px 8px 4px', gap: 6, color: ai ? accent : '#98a2b3' }}>
                      {ai && <Ic name="Sparkles" size={12} />}
                      <T style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>{o.replace(/^#✦?\s*/, '')}</T>
                    </span>
                  );
                }
                n++;
                const [name, sub] = o.split('—').map((s) => s.trim());
                const sel = on(name);
                return (
                  <span key={o} role="option" aria-selected={sel} className="flex items-center" style={{ minHeight: 36, padding: '4px 8px', gap: 10, borderRadius: 7, background: name === hi ? '#f2f4f7' : undefined }}>
                    <span className="flex shrink-0 items-center justify-center" style={{ width: 15, height: 15, borderRadius: 4, background: sel ? accent : '#fff', boxShadow: sel ? 'none' : `inset 0 0 0 1.5px #d0d5dd`, color: '#fff' }}>{sel && <Ic name="Check" size={10} strokeWidth={4} />}</span>
                    {people ? <Avatar name={name} size={24} i={sel ? tagIdx(name) : n + 3} /> : colors[n] ? <span style={{ width: 8, height: 8, borderRadius: 4, background: colors[n] }} /> : null}
                    <span className="flex min-w-0 flex-1 flex-col" style={{ gap: 1 }}>
                      <T style={{ fontSize: 13, color: BODY }}><Hl text={name} q={query} weight={600} color={INK} /></T>
                      {sub && <T style={{ fontSize: 11.5, color: SUB }}>{sub}</T>}
                    </span>
                    {name === hi && <T style={{ fontSize: 11, color: '#98a2b3' }}>Space to toggle</T>}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'notion') {
    const pill = (t: string, i: number, x?: boolean) => (
      <span key={t} data-m="tag" className="flex items-center" style={{ height: 22, padding: x ? '0 4px 0 7px' : '0 7px', gap: 3, borderRadius: 4, background: colors[i] ?? '#e3e2e0' }}>
        <T style={{ fontSize: 13.5, color: '#32302c' }}>{t}</T>
        {x && <Ic name="X" size={12} color="rgba(50,48,44,0.5)" />}
      </span>
    );
    const opts = options.filter((o) => !o.startsWith('#'));
    const dim = 'rgba(55,53,47,0.65)';
    return (
      <div data-m-root className="flex flex-col" style={root(platform, W + 40, { padding: 20, gap: 6, borderRadius: 12, background: '#fff', boxShadow: '0 0 0 1px rgba(15,15,15,0.06)' })}>
        <div className="flex items-center" style={{ height: 30, gap: 8 }}>
          <span className="flex items-center" style={{ width: 120, gap: 6, color: dim }}><Ic name="ListChecks" size={14} /><T style={{ fontSize: 13.5 }}>Tags</T></span>
          <span className="flex items-center" style={{ gap: 6 }}>{tags.map((t) => pill(t, opts.indexOf(t)))}</span>
        </div>
        <div className="flex flex-col overflow-hidden" style={{ width: W, borderRadius: 8, background: '#fff', boxShadow: '0 0 0 1px rgba(15,15,15,0.05), 0 3px 6px rgba(15,15,15,0.1), 0 9px 24px rgba(15,15,15,0.2)' }}>
          <div data-m="field" className="flex flex-wrap items-center" style={{ padding: '7px 9px', gap: 6, background: 'rgba(242,241,238,0.6)', boxShadow: 'inset 0 -1px 0 rgba(55,53,47,0.09)' }}>
            {tags.map((t) => pill(t, opts.indexOf(t), true))}
            <span className="flex items-center" style={{ gap: 1 }}>
              <T style={{ fontSize: 14, color: '#37352f' }}>{query}</T>
              <Caret color="#37352f" h={16} />
            </span>
          </div>
          <div data-m="listbox" className="flex flex-col" style={{ padding: '6px 4px', gap: 1 }}>
            <T style={{ padding: '4px 10px 6px', fontSize: 12, color: dim }}>Select an option or create one</T>
            {opts.map((o, i) => (
              <span key={o} className="flex items-center" style={{ height: 28, padding: '0 8px', gap: 8, borderRadius: 4, background: o === hi ? 'rgba(55,53,47,0.08)' : undefined }}>
                <Ic name="GripVertical" size={14} color="rgba(55,53,47,0.3)" />
                <span className="flex flex-1">{pill(o, i)}</span>
                {on(o) && <Ic name="Check" size={14} color="#37352f" />}
                <Ic name="Ellipsis" size={15} color="rgba(55,53,47,0.45)" />
              </span>
            ))}
            {query && (
              <span className="flex items-center" style={{ height: 28, padding: '0 8px', gap: 8, borderRadius: 4 }}>
                <T style={{ fontSize: 13.5, color: dim }}>Create</T>
                {pill(query, 7)}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-list' || kind === 'ios-glass') {
    const glass = kind === 'ios-glass';
    const groups: { head: string; items: string[] }[] = [];
    options.forEach((o) => {
      if (o.startsWith('#')) groups.push({ head: o.slice(1), items: [] });
      else {
        if (!groups.length) groups.push({ head: '', items: [] });
        groups[groups.length - 1].items.push(o);
      }
    });
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { height: 720, borderRadius: 44, background: glass ? 'radial-gradient(70% 40% at 80% 10%, #ffd6f0 0%, transparent 60%), linear-gradient(170deg, #c9d6ff 0%, #e2e2e2 50%, #fbd3e9 100%)' : IBG })}>
        <IosStatus />
        <div className="relative flex items-center justify-center" style={{ height: 52, padding: '0 16px' }}>
          {glass ? (
            <>
              <span className="absolute flex items-center justify-center" style={{ left: 16, width: 44, height: 44, borderRadius: 22, ...GLASS }}><Ic name="X" size={20} /></span>
              <T style={{ fontSize: 17, fontWeight: 600 }}>{label}</T>
              <span className="absolute flex items-center justify-center" style={{ right: 16, width: 44, height: 44, borderRadius: 22, background: accent, color: '#fff', boxShadow: `inset 0 1px 0 rgba(255,255,255,0.4), 0 6px 16px ${alpha(accent, 0.35)}` }}><Ic name="Check" size={20} strokeWidth={2.6} /></span>
            </>
          ) : (
            <>
              <span className="absolute flex" style={{ left: 16 }}><T style={{ fontSize: 17, color: accent }}>Cancel</T></span>
              <T style={{ fontSize: 17, fontWeight: 600 }}>{label}</T>
              <span className="absolute flex" style={{ right: 16 }}><T style={{ fontSize: 17, fontWeight: 600, color: accent }}>Done</T></span>
            </>
          )}
        </div>
        <div className="flex flex-col" style={{ padding: '8px 16px 0', gap: 14 }}>
          <div data-m="field" className="flex flex-wrap items-center" style={{ gap: 6, padding: '0 4px' }}>
            {tags.map((t) => (
              <span key={t} data-m="tag" className="flex items-center" style={{ height: 32, padding: '0 8px 0 12px', gap: 5, borderRadius: 16, ...(glass ? GLASS : { background: alpha(accent, 0.12) }), color: glass ? '#000' : accent }}>
                <T style={{ fontSize: 15, fontWeight: 500 }}>{t}</T>
                <Ic name="CircleX" size={16} color={glass ? 'rgba(0,0,0,0.35)' : alpha(accent, 0.55)} />
              </span>
            ))}
            <T style={{ fontSize: 13, color: glass ? 'rgba(0,0,0,0.5)' : ISUB, padding: '0 4px' }}>{tags.length} selected</T>
          </div>
          <div data-m="listbox" className="flex flex-col" style={{ gap: 20 }}>
            {groups.map((g) => (
              <div key={g.head} className="flex flex-col" style={{ gap: 7 }}>
                {g.head && <T style={{ fontSize: 13, color: glass ? 'rgba(0,0,0,0.55)' : ISUB, padding: '0 16px', textTransform: 'uppercase' }}>{g.head}</T>}
                <div className="flex flex-col overflow-hidden" style={{ borderRadius: glass ? 26 : 12, ...(glass ? GLASS : { background: '#fff' }) }}>
                  {g.items.map((o, i) => (
                    <div key={o} className="relative flex items-center" style={{ height: 46, padding: '0 16px', gap: 12 }}>
                      {!glass && (
                        <span className="flex items-center justify-center" style={{ width: 22, height: 22, borderRadius: 11, background: on(o) ? accent : 'transparent', boxShadow: on(o) ? 'none' : 'inset 0 0 0 1.5px #c7c7cc', color: '#fff' }}>{on(o) && <Ic name="Check" size={13} strokeWidth={3.5} />}</span>
                      )}
                      <T style={{ flex: 1, fontSize: 17 }}>{o}</T>
                      {glass && on(o) && <Ic name="Check" size={18} color={accent} strokeWidth={2.6} />}
                      {i < g.items.length - 1 && <span className="absolute" style={{ left: glass ? 16 : 50, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {!glass && <T style={{ fontSize: 13, color: ISUB, padding: '0 16px' }}>We’ll hide recipes that don’t match.</T>}
        </div>
      </div>
    );
  }

  if (kind === 'ios-tokens') {
    const opts = options.filter((o) => !o.startsWith('#'));
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { height: 720, borderRadius: 44, background: '#fff' })}>
        <IosStatus />
        <div className="flex items-center justify-between" style={{ height: 52, padding: '0 16px' }}>
          <T style={{ fontSize: 17, color: accent }}>Cancel</T>
          <T style={{ fontSize: 17, fontWeight: 600 }}>{label}</T>
          <span className="flex items-center justify-center" style={{ width: 32, height: 32, borderRadius: 16, background: accent, color: '#fff' }}><Ic name="ArrowUp" size={18} strokeWidth={2.6} /></span>
        </div>
        <div data-m="field" className="relative flex items-center" style={{ padding: '8px 16px', gap: 8 }}>
          <div className="flex flex-1 flex-wrap items-center" style={{ gap: 4 }}>
            <T style={{ fontSize: 17, color: ISUB }}>To:</T>
            {tags.map((t) => (
              <span key={t} data-m="tag" className="flex items-center" style={{ height: 26, padding: '0 8px', borderRadius: 7, background: alpha(accent, 0.12) }}><T style={{ fontSize: 16, color: accent }}>{t}</T></span>
            ))}
            <span className="flex items-center" style={{ gap: 1 }}><T style={{ fontSize: 17 }}>{query}</T><Caret color={accent} h={21} /></span>
          </div>
          <Ic name="CirclePlus" size={24} color={accent} />
          <span className="absolute" style={{ left: 16, right: 0, bottom: 0, height: 0.5, background: ISEP }} />
        </div>
        <div className="relative flex items-center" style={{ height: 44, padding: '0 16px', gap: 8 }}>
          <T style={{ fontSize: 17, color: ISUB }}>Cc/Bcc, From:</T>
          <T style={{ fontSize: 17, color: ISUB }}>me@harbor.studio</T>
          <span className="absolute" style={{ left: 16, right: 0, bottom: 0, height: 0.5, background: ISEP }} />
        </div>
        <div data-m="listbox" className="relative flex flex-1 flex-col" style={{ background: '#fff', boxShadow: '0 -1px 0 rgba(0,0,0,0.05), 0 8px 24px rgba(0,0,0,0.08)' }}>
          {opts.map((o, i) => {
            const [name, sub] = o.split('—').map((s) => s.trim());
            return (
              <div key={o} className="relative flex items-center" style={{ minHeight: 62, padding: '0 16px', gap: 12, background: i === 0 ? IFILL : undefined }}>
                <Avatar name={name} size={38} i={i + 2} />
                <span className="flex min-w-0 flex-1 flex-col" style={{ gap: 1 }}>
                  <T style={{ fontSize: 17 }}><Hl text={name} q={query} weight={600} /></T>
                  <T style={{ fontSize: 15, color: ISUB }}>{sub}</T>
                </span>
                <Ic name="ChevronRight" size={16} color="#c7c7cc" />
                <span className="absolute" style={{ left: 66, right: 0, bottom: 0, height: 0.5, background: ISEP }} />
              </div>
            );
          })}
          <div className="flex-1" />
          <IosKeyboard suggestions={['Julia', 'Juan', 'Jules']} />
        </div>
      </div>
    );
  }

  if (kind === 'm3-chips') {
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, W, { height: 580, borderRadius: 28, background: SURF, color: ON })}>
        <M3Status />
        <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 4 }}>
          <span className="flex items-center justify-center" style={{ width: 48, height: 48 }}><Ic name="ArrowLeft" size={24} /></span>
          <T style={{ fontSize: 22, flex: 1 }}>Edit listing</T>
        </div>
        <div className="flex flex-col" style={{ padding: '8px 16px', gap: 6 }}>
          <div data-m="field" className="relative">
            <div className="flex flex-wrap items-center" style={{ minHeight: 56, padding: '10px 12px', gap: 8, borderRadius: 4, border: `2px solid ${accent}`, boxSizing: 'border-box' }}>
              {tags.map((t) => (
                <span key={t} data-m="tag" className="flex items-center" style={{ height: 32, padding: '0 8px 0 12px', gap: 8, borderRadius: 8, boxShadow: `inset 0 0 0 1px ${OUTV}`, color: ONV }}>
                  <T style={{ fontSize: 14, fontWeight: 500 }}>{t}</T>
                  <Ic name="X" size={18} />
                </span>
              ))}
              <span className="flex items-center" style={{ gap: 1 }}><T style={{ fontSize: 16 }}>{query}</T><Caret color={accent} h={20} /></span>
            </div>
            <span className="absolute flex" style={{ left: 10, top: -8, padding: '0 4px', background: SURF }}><T style={{ fontSize: 12, color: accent }}>{label}</T></span>
          </div>
          <div data-m="listbox" className="flex flex-col" style={{ padding: '8px 0', borderRadius: 12, background: SC, boxShadow: '0 2px 6px 2px rgba(0,0,0,0.15), 0 1px 2px rgba(0,0,0,0.3)' }}>
            {options.map((o) =>
              o.startsWith('#') ? (
                <T key={o} style={{ padding: '10px 16px 4px', fontSize: 14, fontWeight: 500, color: accent }}>{o.slice(1)}</T>
              ) : (
                <span key={o} className="flex items-center" style={{ height: 48, padding: '0 12px 0 16px', gap: 14, background: o === hi ? alpha(accent, 0.1) : undefined }}>
                  <span className="flex shrink-0 items-center justify-center" style={{ width: 18, height: 18, borderRadius: 2, boxShadow: on(o) ? 'none' : `inset 0 0 0 2px ${ONV}`, background: on(o) ? accent : undefined, color: '#fff' }}>{on(o) && <Ic name="Check" size={14} strokeWidth={3.5} />}</span>
                  <T style={{ flex: 1, fontSize: 16 }}><Hl text={o} q={query} weight={700} /></T>
                </span>
              ),
            )}
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'm3-dialog') {
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { height: 660, borderRadius: 28, background: SURF, color: ON })}>
        <M3Status />
        <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 4 }}>
          <span className="flex items-center justify-center" style={{ width: 48, height: 48 }}><Ic name="X" size={24} /></span>
          <T style={{ fontSize: 22, flex: 1 }}>{label}</T>
          <span className="flex items-center" style={{ height: 40, padding: '0 16px', borderRadius: 20, background: accent, color: '#fff' }}><T style={{ fontSize: 14, fontWeight: 500 }}>Save</T></span>
          <span style={{ width: 8 }} />
        </div>
        <div className="flex items-center" style={{ padding: '4px 16px 12px', gap: 8 }}>
          <div data-m="field" className="flex flex-1 flex-wrap" style={{ gap: 8 }}>
            {tags.map((t) => (
              <span key={t} data-m="tag" className="flex items-center" style={{ height: 32, padding: '0 8px', gap: 6, borderRadius: 8, background: alpha(accent, 0.14), color: accent }}>
                <Ic name="Check" size={16} />
                <T style={{ fontSize: 14, fontWeight: 500 }}>{t}</T>
                <Ic name="X" size={16} />
              </span>
            ))}
          </div>
        </div>
        <span style={{ height: 1, background: OUTV }} />
        <div data-m="listbox" className="flex flex-col" style={{ padding: '4px 0' }}>
          {options.map((o) =>
            o.startsWith('#') ? (
              <T key={o} style={{ padding: '14px 16px 6px', fontSize: 14, fontWeight: 500, color: accent }}>{o.slice(1)}</T>
            ) : (
              <span key={o} className="flex items-center" style={{ minHeight: 64, padding: '0 24px 0 16px', gap: 16 }}>
                <span className="flex items-center justify-center" style={{ width: 40, height: 40, borderRadius: 20, background: on(o) ? alpha(accent, 0.14) : SC, color: on(o) ? accent : ONV }}><Ic name={NOTIFY_META[o]?.[0] ?? 'Bell'} size={20} /></span>
                <span className="flex flex-1 flex-col">
                  <T style={{ fontSize: 16 }}>{o}</T>
                  {NOTIFY_META[o] && <T style={{ fontSize: 14, color: ONV }}>{NOTIFY_META[o][1]}</T>}
                </span>
                <span className="flex shrink-0 items-center justify-center" style={{ width: 18, height: 18, borderRadius: 2, boxShadow: on(o) ? 'none' : `inset 0 0 0 2px ${ONV}`, background: on(o) ? accent : undefined, color: '#fff' }}>{on(o) && <Ic name="Check" size={14} strokeWidth={3.5} />}</span>
              </span>
            ),
          )}
        </div>
      </div>
    );
  }

  // m3-expressive
  const opts = options.filter((o) => !o.startsWith('#'));
  return (
    <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { borderRadius: 28, background: SURF, color: ON })}>
      <M3Status />
      <div className="flex flex-col" style={{ padding: '16px 20px 22px', gap: 22 }}>
        <div className="flex flex-col" style={{ gap: 8 }}>
          <div className="flex" style={{ gap: 4 }}>
            {[0, 1, 2, 3].map((i) => <span key={i} className="flex-1" style={{ height: 4, borderRadius: 2, background: i < 2 ? accent : alpha(accent, 0.18) }} />)}
          </div>
          <T style={{ fontSize: 32, lineHeight: '40px', fontWeight: 500, letterSpacing: -0.4 }}>{label}</T>
          <T style={{ fontSize: 15, color: ONV }}>{str(spec, 'subtitle', `${tags.length} selected · pick as many as you like`)}</T>
        </div>
        <div data-m="listbox" className="flex flex-wrap" style={{ gap: 10 }}>
          {opts.map((o) => (
            <span key={o} data-m={on(o) ? 'tag' : undefined} className="flex items-center" style={{ height: 48, padding: on(o) ? '0 20px 0 14px' : '0 20px', gap: 8, borderRadius: on(o) ? 24 : 14, background: on(o) ? accent : SC, color: on(o) ? '#fff' : ONV, boxShadow: on(o) ? `0 4px 12px ${alpha(accent, 0.25)}` : `inset 0 0 0 1px ${OUTV}` }}>
              {on(o) && <Ic name="Check" size={20} />}
              <T style={{ fontSize: 16, fontWeight: 500 }}>{o}</T>
            </span>
          ))}
        </div>
        <div className="flex items-center justify-between">
          <span className="flex items-center" style={{ height: 40, padding: '0 12px', color: accent }}><T style={{ fontSize: 14, fontWeight: 500 }}>Clear all</T></span>
          <span className="flex items-center" style={{ height: 56, padding: '0 24px 0 28px', gap: 8, borderRadius: 28, background: alpha(accent, 0.9), color: '#fff' }}><T style={{ fontSize: 16, fontWeight: 500 }}>{str(spec, 'cta', 'Continue')}</T><Ic name="ArrowRight" size={20} /></span>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* 7. File upload                                                      */
/* ================================================================== */

const FILE_TYPES: Record<string, [string, string]> = {
  pdf: ['FileText', '#d92d20'],
  png: ['FileImage', '#7a5af8'],
  jpg: ['FileImage', '#7a5af8'],
  heic: ['FileImage', '#7a5af8'],
  mp4: ['Film', '#dd2590'],
  mov: ['Film', '#dd2590'],
  csv: ['FileSpreadsheet', '#079455'],
  xlsx: ['FileSpreadsheet', '#079455'],
  zip: ['FileArchive', '#dc6803'],
  fig: ['File', '#344054'],
};
const fileType = (name: string) => FILE_TYPES[name.split('.').pop()?.toLowerCase() ?? ''] ?? ['File', '#475467'];
/** "Q3 report.pdf — 2.4 MB" → [name, size] */
const fileParts = (f: string) => {
  const [n, s] = f.split('—').map((x) => x.trim());
  return [n, s ?? ''] as const;
};

function Ring({ value, size = 28, color, track = 'rgba(0,0,0,0.1)', stroke = 3 }: { value: number; size?: number; color: string; track?: string; stroke?: number }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }} aria-hidden>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} />
    </svg>
  );
}

/**
 * kinds — web: dropzone | drag | gallery · ios: ios-attach | ios-progress | ios-photos · android: m3-list | m3-picker | m3-expressive
 * keys: files (| "name — size"), progress (comma; 0–99 uploading, 100 done, -1 error), errorText, title, hint, folder, selected (indices), accent, width
 */
export function FileUploadR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'dropzone');
  const files = pipes(spec, 'files');
  const prog = nums(spec, 'progress');
  const p = (i: number) => prog[i] ?? 100;
  const errorText = str(spec, 'errorText', 'Upload failed');
  const title = str(spec, 'title', 'Upload files');
  const hint = str(spec, 'hint', 'PDF, PNG or JPG · up to 25 MB');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#3b5bdb');
  const W = num(spec, 'width', kind.startsWith('ios') || kind.startsWith('m3') ? 360 : 420);

  if (kind === 'dropzone' || kind === 'drag') {
    const drag = kind === 'drag';
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, W, { borderRadius: 14, background: '#fff', boxShadow: CARD(str(spec, 'shadow', 'sm')) })}>
        <div className="flex items-center justify-between" style={{ padding: '18px 20px 0' }}>
          <div className="flex flex-col" style={{ gap: 2 }}>
            <T style={{ fontSize: 15, fontWeight: 600, color: INK, letterSpacing: '-0.01em' }}>{title}</T>
            <T style={{ fontSize: 13, color: SUB }}>{str(spec, 'subtitle', 'Attach receipts for this expense report.')}</T>
          </div>
        </div>
        <div className="flex flex-col" style={{ padding: 20, gap: 12 }}>
          <div data-m="dropzone" className="flex flex-col items-center" style={{ padding: drag ? '30px 16px' : '22px 16px', gap: 10, borderRadius: 12, outline: `${drag ? 2 : 1.5}px dashed ${drag ? accent : '#d0d5dd'}`, outlineOffset: -1, background: drag ? alpha(accent, 0.06) : '#fcfcfd' }}>
            <span className="flex items-center justify-center" style={{ width: 40, height: 40, borderRadius: 10, background: drag ? accent : '#fff', color: drag ? '#fff' : BODY, boxShadow: drag ? `0 8px 20px ${alpha(accent, 0.35)}` : RAISED }}>
              <Ic name="CloudUpload" size={20} />
            </span>
            {drag ? (
              <T style={{ fontSize: 14, fontWeight: 600, color: accent }}>Drop to upload to {str(spec, 'folder', 'Receipts')}</T>
            ) : (
              <T style={{ fontSize: 13.5, color: SUB }}><b style={{ color: accent, fontWeight: 600 }}>Click to upload</b> or drag and drop</T>
            )}
            <T style={{ fontSize: 12, color: '#98a2b3' }}>{hint}</T>
          </div>
          <div data-m="files" className="flex flex-col" style={{ gap: 8, opacity: drag ? 0.5 : 1 }}>
            {files.map((f, i) => {
              const [n, s] = fileParts(f);
              const [ic, col] = fileType(n);
              const v = p(i);
              const err = v < 0;
              return (
                <div key={f} data-m={err ? 'file-error' : v < 100 ? 'file-uploading' : 'file-done'} className="flex items-start" style={{ padding: 12, gap: 12, borderRadius: 10, background: err ? '#fffbfa' : '#fff', boxShadow: `0 0 0 1px ${err ? alpha(RED, 0.35) : HAIR2}, 0 1px 2px rgba(16,24,40,0.04)` }}>
                  <span className="flex shrink-0 items-center justify-center" style={{ width: 34, height: 34, borderRadius: 8, background: alpha(col, 0.1), color: col }}><Ic name={ic} size={17} /></span>
                  <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
                    <div className="flex items-center" style={{ gap: 8 }}>
                      <T style={{ flex: 1, fontSize: 13.5, fontWeight: 500, color: err ? '#b42318' : INK, overflow: 'hidden', textOverflow: 'ellipsis' }}>{n}</T>
                      {err ? <Ic name="Trash2" size={15} color="#b42318" /> : v >= 100 ? <span className="flex items-center justify-center" style={{ width: 16, height: 16, borderRadius: 8, background: GREEN, color: '#fff' }}><Ic name="Check" size={10} strokeWidth={4} /></span> : <Ic name="X" size={15} color="#98a2b3" />}
                    </div>
                    <T style={{ fontSize: 12.5, color: err ? RED : SUB, ...TAB }}>{err ? errorText : v < 100 ? `${s} · ${v}% · 12s left` : s}</T>
                    {err ? (
                      <span className="flex items-center" style={{ gap: 4, paddingTop: 4, color: '#b42318' }}><Ic name="RotateCw" size={12} /><T style={{ fontSize: 12.5, fontWeight: 600 }}>Try again</T></span>
                    ) : v < 100 ? (
                      <div className="flex" style={{ paddingTop: 6 }}>
                        <span className="relative flex-1" style={{ height: 6, borderRadius: 3, background: '#eaecf0' }}>
                          <span className="absolute" style={{ left: 0, top: 0, bottom: 0, width: `${v}%`, borderRadius: 3, background: accent }} />
                        </span>
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="flex items-center justify-between" style={{ padding: '12px 20px', background: '#f9fafb', boxShadow: `inset 0 1px 0 ${HAIR2}` }}>
          <T style={{ fontSize: 12.5, color: SUB, ...TAB }}>{files.filter((_, i) => p(i) >= 100).length} of {files.length} uploaded</T>
          <span className="flex items-center" style={{ gap: 8 }}>
            <span className="flex items-center" style={{ height: 32, padding: '0 12px', borderRadius: 8, background: '#fff', boxShadow: RAISED }}><T style={{ fontSize: 13, fontWeight: 600, color: BODY }}>Cancel</T></span>
            <span className="flex items-center" style={{ height: 32, padding: '0 12px', borderRadius: 8, background: alpha(accent, drag ? 0.4 : 1), color: '#fff' }}><T style={{ fontSize: 13, fontWeight: 600 }}>{drag ? 'Upload' : 'Attach'}</T></span>
          </span>
        </div>
        {drag && (
          <span data-m="ghost" className="absolute flex items-center" style={{ left: W / 2 + 20, top: 108, height: 38, padding: '0 12px 0 8px', gap: 8, borderRadius: 10, background: '#fff', boxShadow: '0 12px 24px rgba(16,24,40,0.18), 0 0 0 1px rgba(16,24,40,0.06)', transform: 'rotate(4deg)' }}>
            <Ic name="Files" size={17} color={accent} />
            <T style={{ fontSize: 13, fontWeight: 500, color: INK }}>{str(spec, 'dragCount', '3 files')}</T>
            <span className="absolute flex items-center justify-center" style={{ right: -8, top: -8, width: 20, height: 20, borderRadius: 10, background: accent, color: '#fff', boxShadow: '0 0 0 2px #fff' }}><Ic name="Plus" size={12} strokeWidth={3} /></span>
          </span>
        )}
      </div>
    );
  }

  if (kind === 'gallery') {
    const inner = W - 40;
    const cell = (inner - 20) / 3;
    const tile = (f: string, i: number, size: number) => {
      const v = p(i);
      const [n] = fileParts(f);
      return (
        <div key={f} className="relative flex overflow-hidden" style={{ width: size, height: size, borderRadius: 12 }}>
          <Photo i={i} size={size} radius={12} />
          {v < 100 && <span className="absolute inset-0" style={{ background: v < 0 ? 'rgba(180,35,24,0.55)' : 'rgba(16,24,40,0.45)' }} />}
          {v >= 0 && v < 100 && (
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="relative flex items-center justify-center" style={{ width: 40, height: 40 }}>
                <Ring value={v} size={40} color="#fff" track="rgba(255,255,255,0.3)" stroke={3.5} />
                <span className="absolute inset-0 flex items-center justify-center"><T style={{ fontSize: 11, fontWeight: 600, color: '#fff', ...TAB }}>{v}%</T></span>
              </span>
            </span>
          )}
          {v < 0 && (
            <span className="absolute inset-0 flex flex-col items-center justify-center" style={{ gap: 4, color: '#fff' }}>
              <Ic name="RotateCw" size={18} />
              <T style={{ fontSize: 12, fontWeight: 600 }}>Retry</T>
            </span>
          )}
          {v >= 100 && <span className="absolute flex items-center justify-center" style={{ right: 6, top: 6, width: 22, height: 22, borderRadius: 11, background: 'rgba(255,255,255,0.92)', color: INK }}><Ic name="X" size={12} strokeWidth={2.6} /></span>}
          {i === 0 && (
            <span className="absolute flex items-center" style={{ left: 8, bottom: 8, height: 24, padding: '0 8px', gap: 5, borderRadius: 12, background: 'rgba(16,24,40,0.55)', color: '#fff', backdropFilter: 'blur(8px)' }}>
              <Ic name="Star" size={11} fill="#fff" />
              <T style={{ fontSize: 11.5, fontWeight: 500 }}>Cover · {n}</T>
            </span>
          )}
        </div>
      );
    };
    const add = (
      <div data-m="dropzone" className="flex flex-col items-center justify-center" style={{ width: cell, height: cell, gap: 4, borderRadius: 12, outline: '1.5px dashed #d0d5dd', outlineOffset: -1.5, color: SUB }}>
        <Ic name="ImagePlus" size={20} />
        <T style={{ fontSize: 12, fontWeight: 500 }}>Add</T>
      </div>
    );
    const rest = files.slice(1);
    return (
      <div data-m-root className="flex flex-col" style={root(platform, W, { padding: 20, gap: 14, borderRadius: 16, background: '#fff', boxShadow: CARD(str(spec, 'shadow', 'sm')) })}>
        <div className="flex items-center justify-between">
          <T style={{ fontSize: 15, fontWeight: 600, color: INK, letterSpacing: '-0.01em' }}>{title}</T>
          <T style={{ fontSize: 12.5, color: SUB, ...TAB }}>{files.filter((_, i) => p(i) >= 100).length} of {files.length} uploaded</T>
        </div>
        <div data-m="files" className="flex flex-col" style={{ gap: 10 }}>
          <div className="flex" style={{ gap: 10 }}>
            {files[0] && tile(files[0], 0, cell * 2 + 10)}
            <div className="flex flex-col" style={{ gap: 10 }}>{rest.slice(0, 2).map((f, k) => tile(f, k + 1, cell))}</div>
          </div>
          <div className="flex" style={{ gap: 10 }}>
            {rest.slice(2, 4).map((f, k) => tile(f, k + 3, cell))}
            {add}
          </div>
        </div>
        <span className="flex items-center" style={{ gap: 6, color: '#98a2b3' }}><Ic name="Info" size={13} /><T style={{ fontSize: 12 }}>{hint}</T></span>
      </div>
    );
  }

  if (kind === 'ios-attach') {
    const menu = pipes(spec, 'menu').length ? pipes(spec, 'menu') : ['Photo Library', 'Take Photo or Video', 'Choose File', 'Scan Documents'];
    const menuIcons = ['Images', 'Camera', 'Folder', 'ScanLine'];
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, W, { height: 660, borderRadius: 44, background: IBG })}>
        <IosStatus />
        <div className="flex items-center justify-between" style={{ height: 44, padding: '0 16px' }}>
          <T style={{ fontSize: 17, color: accent }}>Cancel</T>
          <T style={{ fontSize: 17, fontWeight: 600 }}>{title}</T>
          <T style={{ fontSize: 17, color: accent, fontWeight: 600 }}>Submit</T>
        </div>
        <div className="flex flex-col" style={{ padding: '18px 16px 0', gap: 8 }}>
          <T style={{ fontSize: 13, color: ISUB, padding: '0 16px', textTransform: 'uppercase' }}>Incident</T>
          <div className="flex flex-col overflow-hidden" style={{ borderRadius: 12, background: '#fff' }}>
            <div className="relative flex items-center" style={{ height: 44, padding: '0 16px' }}><T style={{ flex: 1, fontSize: 17 }}>Date</T><T style={{ fontSize: 17, color: ISUB }}>Oct 24, 2026</T><span className="absolute" style={{ left: 16, right: 0, bottom: 0, height: 0.5, background: ISEP }} /></div>
            <div className="flex items-center" style={{ height: 44, padding: '0 16px' }}><T style={{ flex: 1, fontSize: 17 }}>Vehicle</T><T style={{ fontSize: 17, color: ISUB }}>Model Y · 7KX 214</T></div>
          </div>
          <T style={{ fontSize: 13, color: ISUB, padding: '14px 16px 0', textTransform: 'uppercase' }}>Attachments</T>
          <div data-m="files" className="flex flex-col overflow-hidden" style={{ borderRadius: 12, background: '#fff' }}>
            {files.map((f, i) => {
              const [n, s] = fileParts(f);
              const [ic, col] = fileType(n);
              return (
                <div key={f} className="relative flex items-center" style={{ height: 58, padding: '0 16px', gap: 12 }}>
                  {ic === 'FileImage' ? <Photo i={i} size={38} radius={7} /> : <span className="flex items-center justify-center" style={{ width: 38, height: 38, borderRadius: 7, background: alpha(col, 0.12), color: col }}><Ic name={ic} size={18} /></span>}
                  <span className="flex min-w-0 flex-1 flex-col">
                    <T style={{ fontSize: 17 }}>{n}</T>
                    <T style={{ fontSize: 13, color: ISUB }}>{s}</T>
                  </span>
                  <Ic name="CircleMinus" size={22} color={IRED} fill={IRED} stroke="#fff" />
                  <span className="absolute" style={{ left: 66, right: 0, bottom: 0, height: 0.5, background: ISEP }} />
                </div>
              );
            })}
            <div className="flex items-center" style={{ height: 46, padding: '0 16px', gap: 12, color: accent, background: alpha('#000000', 0.04) }}>
              <Ic name="Paperclip" size={20} />
              <T style={{ fontSize: 17 }}>Add Attachment</T>
            </div>
          </div>
        </div>
        <div data-m="menu" className="absolute flex flex-col overflow-hidden" style={{ left: 44, right: 28, top: 440, borderRadius: 24, ...GLASS, background: 'rgba(250,250,252,0.78)', boxShadow: `${GLASS.boxShadow}, 0 20px 50px rgba(0,0,0,0.18)` }}>
          {menu.map((m, i) => (
            <div key={m} className="relative flex items-center" style={{ height: 46, padding: '0 18px', gap: 12 }}>
              <T style={{ flex: 1, fontSize: 17 }}>{m}</T>
              <Ic name={menuIcons[i] ?? 'File'} size={20} />
              {i < menu.length - 1 && <span className="absolute" style={{ left: 0, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'ios-progress') {
    const done = files.filter((_, i) => p(i) >= 100).length;
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { height: 640, borderRadius: 44, background: IBG })}>
        <IosStatus />
        <div className="flex items-center justify-between" style={{ height: 44, padding: '0 16px', color: accent }}>
          <span className="flex items-center"><Ic name="ChevronLeft" size={24} strokeWidth={2.4} /><T style={{ fontSize: 17 }}>Albums</T></span>
          <T style={{ fontSize: 17 }}>Select</T>
        </div>
        <div className="flex flex-col" style={{ padding: '0 16px', gap: 8 }}>
          <T style={{ fontSize: 34, fontWeight: 700, letterSpacing: 0.4, padding: '2px 4px 6px' }}>{title}</T>
          <div className="flex flex-col" style={{ padding: '12px 16px', gap: 8, borderRadius: 12, background: '#fff' }}>
            <div className="flex items-center justify-between">
              <T style={{ fontSize: 15, fontWeight: 600, ...TAB }}>{done} of {files.length} uploaded</T>
              <T style={{ fontSize: 15, color: ISUB, ...TAB }}>412 MB left</T>
            </div>
            <span className="relative flex" style={{ height: 6, borderRadius: 3, background: 'rgba(120,120,128,0.16)' }}><span className="absolute" style={{ left: 0, top: 0, bottom: 0, width: `${(done / Math.max(files.length, 1)) * 100 + 10}%`, borderRadius: 3, background: accent }} /></span>
          </div>
          <T style={{ fontSize: 13, color: ISUB, padding: '10px 16px 0', textTransform: 'uppercase' }}>{str(spec, 'folder', 'Shared · Wedding album')}</T>
          <div data-m="files" className="flex flex-col overflow-hidden" style={{ borderRadius: 12, background: '#fff' }}>
            {files.map((f, i) => {
              const [n, s] = fileParts(f);
              const v = p(i);
              const [ic, col] = fileType(n);
              return (
                <div key={f} className="relative flex items-center" style={{ height: 64, padding: '0 16px', gap: 12 }}>
                  {ic === 'FileImage' || ic === 'Film' ? <Photo i={i + 2} size={44} radius={8} /> : <span className="flex items-center justify-center" style={{ width: 44, height: 44, borderRadius: 8, background: alpha(col, 0.12), color: col }}><Ic name={ic} size={22} /></span>}
                  <span className="flex min-w-0 flex-1 flex-col">
                    <T style={{ fontSize: 17 }}>{n}</T>
                    <T style={{ fontSize: 13, color: v < 0 ? IRED : ISUB, ...TAB }}>{v < 0 ? errorText : v < 100 ? `${s} · ${v}%` : `${s} · Uploaded`}</T>
                  </span>
                  {v < 0 ? (
                    <Ic name="CircleAlert" size={24} color={IRED} />
                  ) : v < 100 ? (
                    <span className="relative flex items-center justify-center" style={{ width: 28, height: 28 }}>
                      <Ring value={v} size={28} color={accent} track="rgba(120,120,128,0.2)" />
                      <span className="absolute" style={{ width: 8, height: 8, borderRadius: 1.5, background: accent }} />
                    </span>
                  ) : (
                    <Ic name="CircleCheck" size={24} color={IGREEN} />
                  )}
                  <span className="absolute" style={{ left: 72, right: 0, bottom: 0, height: 0.5, background: ISEP }} />
                </div>
              );
            })}
          </div>
          <T style={{ fontSize: 13, color: ISUB, padding: '0 16px' }}>{hint}</T>
        </div>
      </div>
    );
  }

  if (kind === 'ios-photos') {
    const sel = nums(spec, 'selected');
    const done = files.filter((_, i) => p(i) >= 100).length;
    const cell = (W - 6) / 4;
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, W, { height: 640, borderRadius: 44, background: '#000' })}>
        <div className="flex flex-col" style={{ gap: 2 }}>
          {rows(Array.from({ length: 28 }, (_, i) => i), 4).map((r, ri) => (
            <div key={ri} className="flex" style={{ gap: 2 }}>
              {r.map((i) => (
                <span key={i} className="relative flex" style={{ width: cell, height: cell }}>
                  <Photo i={i} size={cell} radius={0} />
                  {sel.includes(i) && (
                    <>
                      <span className="absolute inset-0" style={{ background: 'rgba(255,255,255,0.18)' }} />
                      <span className="absolute flex items-center justify-center" style={{ right: 4, bottom: 4, width: 22, height: 22, borderRadius: 11, background: accent, boxShadow: '0 0 0 1.5px #fff', color: '#fff' }}><T style={{ fontSize: 12, fontWeight: 600 }}>{sel.indexOf(i) + 1}</T></span>
                    </>
                  )}
                </span>
              ))}
            </div>
          ))}
        </div>
        <div className="absolute flex flex-col" style={{ left: 0, right: 0, top: 0 }}><IosStatus dark /></div>
        <div className="absolute flex items-center justify-between" style={{ left: 14, right: 14, top: 56 }}>
          <span className="flex items-center justify-center" style={{ width: 44, height: 44, borderRadius: 22, ...GLASS_DARK, color: '#fff' }}><Ic name="X" size={20} /></span>
          <span className="flex items-center" style={{ height: 44, padding: '0 16px', borderRadius: 22, ...GLASS_DARK, color: '#fff' }}><T style={{ fontSize: 15, fontWeight: 600 }}>{sel.length} Selected</T></span>
          <span className="flex items-center justify-center" style={{ width: 44, height: 44, borderRadius: 22, background: accent, color: '#fff', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.4)' }}><Ic name="ArrowUp" size={22} strokeWidth={2.6} /></span>
        </div>
        <div data-m="files" className="absolute flex items-center" style={{ left: 12, right: 12, bottom: 22, padding: '10px 10px 10px 12px', gap: 12, borderRadius: 28, ...GLASS_DARK, background: 'rgba(30,30,32,0.55)', color: '#fff' }}>
          <span className="relative flex items-center justify-center" style={{ width: 36, height: 36 }}>
            <Ring value={Math.round(((done + 0.4) / Math.max(files.length, 1)) * 100)} size={36} color="#fff" track="rgba(255,255,255,0.25)" />
            <span className="absolute inset-0 flex items-center justify-center"><Ic name="ArrowUp" size={14} /></span>
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <T style={{ fontSize: 15, fontWeight: 600, ...TAB }}>Uploading {done + 1} of {files.length}</T>
            <T style={{ fontSize: 13, color: 'rgba(235,235,245,0.7)' }}>{str(spec, 'folder', 'to “Kyoto 2026” shared album')}</T>
          </span>
          <span className="flex items-center" style={{ height: 34, padding: '0 14px', borderRadius: 17, background: 'rgba(255,255,255,0.16)' }}><T style={{ fontSize: 15, fontWeight: 600 }}>Pause</T></span>
        </div>
      </div>
    );
  }

  if (kind === 'm3-list') {
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { borderRadius: 28, background: SURF, color: ON })}>
        <M3Status />
        <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 4 }}>
          <span className="flex items-center justify-center" style={{ width: 48, height: 48 }}><Ic name="ArrowLeft" size={24} /></span>
          <T style={{ fontSize: 22, flex: 1 }}>{title}</T>
          <T style={{ fontSize: 14, color: ONV, padding: '0 16px', ...TAB }}>Step 3 of 4</T>
        </div>
        <div className="flex flex-col" style={{ padding: '4px 16px 20px', gap: 12 }}>
          <T style={{ fontSize: 14, color: ONV }}>We need these to verify your rental application.</T>
          <span data-m="dropzone" className="flex items-center justify-center" style={{ height: 48, gap: 8, borderRadius: 24, background: alpha(accent, 0.12), color: accent }}>
            <Ic name="Upload" size={18} />
            <T style={{ fontSize: 14, fontWeight: 500 }}>Choose files</T>
          </span>
          <div data-m="files" className="flex flex-col" style={{ gap: 8 }}>
            {files.map((f, i) => {
              const [n, s] = fileParts(f);
              const [ic] = fileType(n);
              const v = p(i);
              const err = v < 0;
              return (
                <div key={f} className="flex flex-col" style={{ padding: '12px 8px 12px 16px', gap: 10, borderRadius: 16, background: err ? '#f9dedc' : SC }}>
                  <div className="flex items-center" style={{ gap: 14 }}>
                    <Ic name={err ? 'CircleAlert' : ic} size={24} color={err ? ERR : ONV} />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <T style={{ fontSize: 16, color: err ? '#410e0b' : ON }}>{n}</T>
                      <T style={{ fontSize: 14, color: err ? ERR : ONV, ...TAB }}>{err ? errorText : v < 100 ? `${s} · ${v}%` : `${s} · Done`}</T>
                    </span>
                    {err ? (
                      <span className="flex items-center" style={{ height: 36, padding: '0 14px', borderRadius: 18, background: ERR, color: '#fff' }}><T style={{ fontSize: 14, fontWeight: 500 }}>Retry</T></span>
                    ) : (
                      <span className="flex items-center justify-center" style={{ width: 40, height: 40, color: ONV }}><Ic name={v < 100 ? 'X' : 'Trash2'} size={20} /></span>
                    )}
                  </div>
                  {!err && v < 100 && (
                    <span className="flex" style={{ height: 4, gap: 4, paddingRight: 8 }}>
                      <span style={{ width: `${v}%`, borderRadius: 2, background: accent }} />
                      <span className="flex-1" style={{ borderRadius: 2, background: alpha(accent, 0.2) }} />
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          <T style={{ fontSize: 12, color: ONV, padding: '0 4px' }}>{hint}</T>
          <div className="flex justify-end" style={{ paddingTop: 4 }}>
            <span className="flex items-center" style={{ height: 40, padding: '0 24px', borderRadius: 20, background: alpha(ON, 0.12), color: alpha(ON, 0.38) }}><T style={{ fontSize: 14, fontWeight: 500 }}>Continue</T></span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'm3-picker') {
    const sel = nums(spec, 'selected');
    const cell = (W - 12) / 3;
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, W, { height: 640, borderRadius: 28, background: '#3a3740' })}>
        <div className="flex" style={{ height: 44 }} />
        <div className="relative flex flex-1 flex-col" style={{ borderRadius: '28px 28px 0 0', background: SC, color: ON }}>
          <div className="flex justify-center" style={{ padding: '14px 0 4px' }}><span style={{ width: 32, height: 4, borderRadius: 2, background: OUT, opacity: 0.4 }} /></div>
          <div className="flex items-center" style={{ height: 56, padding: '0 8px', gap: 4 }}>
            <span className="flex items-center justify-center" style={{ width: 48, height: 48 }}><Ic name="X" size={22} /></span>
            <T style={{ flex: 1, fontSize: 20 }}>{sel.length} selected</T>
            <span className="flex items-center justify-center" style={{ width: 48, height: 48, color: ONV }}><Ic name="EllipsisVertical" size={22} /></span>
          </div>
          <div className="flex" style={{ padding: '0 16px 12px', gap: 8 }}>
            {['Photos', 'Albums'].map((t, i) => (
              <span key={t} className="flex flex-1 items-center justify-center" style={{ height: 40, gap: 6, borderRadius: 20, background: i === 0 ? alpha(accent, 0.14) : 'transparent', boxShadow: i === 0 ? 'none' : `inset 0 0 0 1px ${OUT}`, color: i === 0 ? accent : ONV }}>
                {i === 0 && <Ic name="Check" size={16} />}
                <T style={{ fontSize: 14, fontWeight: 500 }}>{t}</T>
              </span>
            ))}
          </div>
          <div className="flex flex-col" style={{ gap: 3, padding: '0 3px' }}>
            {rows(Array.from({ length: 12 }, (_, i) => i), 3).map((r, ri) => (
              <div key={ri} className="flex" style={{ gap: 3 }}>
                {r.map((i) => {
                  const on = sel.includes(i);
                  return (
                    <span key={i} className="relative flex items-center justify-center" style={{ width: cell, height: cell, borderRadius: 4, background: on ? alpha(accent, 0.16) : undefined }}>
                      <Photo i={i + 3} size={on ? cell - 20 : cell} radius={on ? 16 : 4} />
                      <span className="absolute flex items-center justify-center" style={{ left: 6, top: 6, width: 22, height: 22, borderRadius: 11, background: on ? accent : 'rgba(0,0,0,0.15)', boxShadow: '0 0 0 2px #fff', color: '#fff' }}>{on && <T style={{ fontSize: 12, fontWeight: 600 }}>{sel.indexOf(i) + 1}</T>}</span>
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="absolute flex items-center justify-between" style={{ left: 0, right: 0, bottom: 0, padding: '14px 16px 20px', background: SC, boxShadow: `0 -1px 0 ${OUTV}` }}>
            <span className="flex items-center" style={{ gap: 8, color: ONV }}><Ic name="Cloud" size={18} /><T style={{ fontSize: 14 }}>{str(spec, 'folder', 'Uploads to cloud · 4.2 GB free')}</T></span>
            <span className="flex items-center" style={{ height: 40, padding: '0 24px', borderRadius: 20, background: accent, color: '#fff' }}><T style={{ fontSize: 14, fontWeight: 500 }}>Add</T></span>
          </div>
        </div>
      </div>
    );
  }

  // m3-expressive
  return (
    <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { borderRadius: 28, background: SURF, color: ON })}>
      <M3Status />
      <div className="flex flex-col" style={{ padding: '12px 20px 20px', gap: 16 }}>
        <div className="flex flex-col" style={{ gap: 4 }}>
          <T style={{ fontSize: 30, lineHeight: '38px', fontWeight: 500, letterSpacing: -0.3 }}>{title}</T>
          <T style={{ fontSize: 14, color: ONV }}>Show clients your best three projects.</T>
        </div>
        <div data-m="dropzone" className="flex items-center" style={{ padding: 18, gap: 16, borderRadius: 28, background: alpha(accent, 0.12), color: ON }}>
          <span className="flex shrink-0 items-center justify-center" style={{ width: 64, height: 64, borderRadius: '42% 58% 55% 45% / 50% 45% 55% 50%', background: accent, color: '#fff' }}><Ic name="CloudUpload" size={28} /></span>
          <span className="flex flex-col" style={{ gap: 2 }}>
            <T style={{ fontSize: 18, fontWeight: 500 }}>Tap to add files</T>
            <span style={{ fontSize: 14, color: ONV, lineHeight: '20px' }}>{hint}</span>
          </span>
        </div>
        <div data-m="files" className="flex flex-col" style={{ gap: 3 }}>
          {files.map((f, i) => {
            const [n, s] = fileParts(f);
            const v = p(i);
            const err = v < 0;
            const first = i === 0;
            const last = i === files.length - 1;
            return (
              <div key={f} className="flex items-center" style={{ padding: '12px 12px 12px 14px', gap: 14, background: err ? '#f9dedc' : SC, borderRadius: `${first ? 22 : 6}px ${first ? 22 : 6}px ${last ? 22 : 6}px ${last ? 22 : 6}px` }}>
                {fileType(n)[0] === 'FileImage' ? <Photo i={i + 1} size={44} radius={14} /> : <span className="flex items-center justify-center" style={{ width: 44, height: 44, borderRadius: 14, background: alpha(accent, 0.14), color: accent }}><Ic name={fileType(n)[0]} size={22} /></span>}
                <span className="flex min-w-0 flex-1 flex-col" style={{ gap: 6 }}>
                  <T style={{ fontSize: 16, fontWeight: 500 }}>{n}</T>
                  {!err && v < 100 ? (
                    <span className="relative flex" style={{ height: 8, borderRadius: 4, background: alpha(accent, 0.18) }}>
                      <span className="absolute" style={{ left: 0, top: 0, bottom: 0, width: `${v}%`, borderRadius: 4, background: accent }} />
                    </span>
                  ) : (
                    <T style={{ fontSize: 14, color: err ? ERR : ONV, overflow: 'hidden', textOverflow: 'ellipsis' }}>{err ? errorText : s}</T>
                  )}
                </span>
                <span className="flex items-center justify-center" style={{ width: 40, height: 40, borderRadius: v >= 100 && !err ? 14 : 20, background: err ? ERR : v >= 100 ? accent : 'transparent', color: err || v >= 100 ? '#fff' : ONV }}>
                  <Ic name={err ? 'RotateCw' : v >= 100 ? 'Check' : 'X'} size={20} />
                </span>
              </div>
            );
          })}
        </div>
        <span className="flex items-center justify-center" style={{ height: 56, borderRadius: 28, background: accent, color: '#fff' }}><T style={{ fontSize: 16, fontWeight: 500 }}>Publish portfolio</T></span>
      </div>
    </div>
  );
}

/* ================================================================== */
/* 8. Text area                                                        */
/* ================================================================== */

/**
 * kinds — web: feedback | comment | error · ios: ios-form | ios-review | ios-glass · android: m3-outlined | m3-error | m3-expressive
 * keys: value, label, max, helper, errorText, placeholder, minHeight, chips (|), rating, reviewTitle, author, accent, width
 */
export function TextareaR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'feedback');
  const value = str(spec, 'value');
  const label = str(spec, 'label', 'Feedback');
  const max = num(spec, 'max', 500);
  const count = num(spec, 'count', value.length);
  const over = count > max;
  const helper = str(spec, 'helper');
  const errorText = str(spec, 'errorText', `Keep it under ${max} characters`);
  const placeholder = str(spec, 'placeholder', 'Tell us more…');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#3b5bdb');
  const W = num(spec, 'width', kind.startsWith('ios') || kind.startsWith('m3') ? 350 : 420);
  const minH = num(spec, 'minHeight', 120);
  const chips = pipes(spec, 'chips');

  /** Multi-line value with the caret at the end (deliberate inline caret inside the paragraph). */
  const Para = ({ text, color, caret, style, overFrom }: { text: string; color?: string; caret?: string; style?: CSSProperties; overFrom?: number }) => (
    <span data-m="value" data-inline className="block" style={{ color, whiteSpace: 'pre-wrap', ...style }}>
      {overFrom != null && overFrom < text.length ? (
        <>
          {text.slice(0, overFrom)}
          <span style={{ background: alpha(RED, 0.14), color: '#b42318', borderRadius: 2 }}>{text.slice(overFrom)}</span>
        </>
      ) : (
        text
      )}
      {caret && <Caret color={caret} h={18} />}
    </span>
  );

  if (kind === 'feedback' || kind === 'error') {
    const err = kind === 'error' || over;
    const pct = Math.min(count / max, 1);
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { borderRadius: 14, background: '#fff', boxShadow: CARD(str(spec, 'shadow', 'lg')) })}>
        <div className="flex flex-col" style={{ padding: 20, gap: 14 }}>
          {str(spec, 'title') && (
            <div className="flex items-center justify-between">
              <T style={{ fontSize: 15, fontWeight: 600, color: INK, letterSpacing: '-0.01em' }}>{str(spec, 'title')}</T>
              <Ic name="X" size={16} color={SUB} />
            </div>
          )}
          {chips.length > 0 && (
            <div className="flex flex-wrap" style={{ gap: 6 }}>
              {chips.map((c, i) => (
                <span key={c} className="flex items-center" style={{ height: 28, padding: '0 10px', gap: 5, borderRadius: 14, background: i === 0 ? alpha(accent, 0.1) : '#fff', color: i === 0 ? accent : BODY, boxShadow: i === 0 ? `inset 0 0 0 1px ${alpha(accent, 0.35)}` : RAISED }}>
                  <Ic name={['Bug', 'Lightbulb', 'CreditCard', 'Circle'][i] ?? 'Circle'} size={13} />
                  <T style={{ fontSize: 12.5, fontWeight: 500 }}>{c}</T>
                </span>
              ))}
            </div>
          )}
          <div className="flex flex-col" style={{ gap: 6 }}>
            <T style={{ fontSize: 13, fontWeight: 500, color: BODY }}>{label}</T>
            <div data-m="field" className="relative flex flex-col" style={{ minHeight: minH, padding: '10px 12px 26px', borderRadius: 8, boxShadow: err ? `0 0 0 1px ${alpha(RED, 0.55)}, 0 0 0 4px ${alpha(RED, 0.1)}` : ring(accent) }}>
              <Para text={value || placeholder} color={value ? INK : '#98a2b3'} caret={err ? RED : accent} style={{ fontSize: 14, lineHeight: '21px', letterSpacing: '-0.005em' }} overFrom={kind === 'error' ? max - (count - value.length) : undefined} />
              <span className="absolute" style={{ right: 5, bottom: 5, width: 8, height: 8, borderRight: '1.5px solid #c4c9d2', borderBottom: '1.5px solid #c4c9d2', borderBottomRightRadius: 2 }} />
            </div>
            <div className="flex items-center justify-between" style={{ gap: 12 }}>
              <span data-m={err ? 'error' : 'helper'} className="flex items-center" style={{ gap: 6, color: err ? RED : SUB }}>
                <Ic name={err ? 'CircleAlert' : 'Info'} size={13} />
                <T style={{ fontSize: 12.5, fontWeight: err ? 500 : 400 }}>{err ? errorText : helper}</T>
              </span>
              <span data-m="counter" className="flex items-center" style={{ gap: 6 }}>
                <Ring value={pct * 100} size={14} stroke={2} color={err ? RED : count > max * 0.9 ? '#dc6803' : accent} track="#eaecf0" />
                <T style={{ fontSize: 12.5, fontWeight: err ? 600 : 400, color: err ? RED : SUB, ...TAB }}>{err ? `−${count - max}` : `${count}/${max}`}</T>
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between" style={{ padding: '12px 20px', background: '#f9fafb', boxShadow: `inset 0 1px 0 ${HAIR2}` }}>
          <span className="flex items-center" style={{ gap: 6, color: SUB }}><Ic name="Paperclip" size={14} /><T style={{ fontSize: 12.5 }}>{kind === 'error' ? 'Posting publicly as Joana R.' : 'Attach a screenshot'}</T></span>
          <span className="flex items-center" style={{ gap: 8 }}>
            <span className="flex items-center" style={{ height: 32, padding: '0 12px', borderRadius: 8, background: '#fff', boxShadow: RAISED }}><T style={{ fontSize: 13, fontWeight: 600, color: BODY }}>Cancel</T></span>
            <span className="flex items-center" style={{ height: 32, padding: '0 12px', borderRadius: 8, background: err ? alpha(accent, 0.4) : accent, color: '#fff' }}><T style={{ fontSize: 13, fontWeight: 600 }}>{str(spec, 'cta', 'Send feedback')}</T></span>
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'comment') {
    const tools = ['Heading', 'Bold', 'Italic', 'Code', 'Link', 'List', 'ListChecks', 'AtSign'];
    return (
      <div data-m-root className="flex flex-col" style={root(platform, W, { padding: 16, gap: 14, borderRadius: 14, background: '#fff', boxShadow: CARD('sm') })}>
        <div className="flex" style={{ gap: 12 }}>
          <Avatar name="Kenji Watanabe" size={28} i={1} />
          <div className="flex flex-1 flex-col" style={{ gap: 3 }}>
            <span className="flex items-center" style={{ gap: 6 }}>
              <T style={{ fontSize: 13, fontWeight: 600, color: INK }}>Kenji Watanabe</T>
              <T style={{ fontSize: 12, color: '#98a2b3' }}>2h ago</T>
            </span>
            <span style={{ fontSize: 13, lineHeight: '19px', color: BODY }}>Retry logic is in — could someone sanity-check the backoff before I merge?</span>
          </div>
        </div>
        <div className="flex" style={{ gap: 12 }}>
          <Avatar name={str(spec, 'author', 'Ines Duarte')} size={28} i={3} />
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden" style={{ borderRadius: 10, boxShadow: ring(accent) }}>
            <div className="flex items-center" style={{ height: 34, padding: '0 4px', gap: 1, background: '#fcfcfd', boxShadow: `inset 0 -1px 0 ${HAIR2}` }}>
              {tools.map((t) => <span key={t} className="flex items-center justify-center" style={{ width: 26, height: 26, borderRadius: 6, color: SUB }}><Ic name={t} size={14} /></span>)}
              <span className="flex-1" />
              {bool(spec, 'ai') && (
                <span data-m="ai" className="flex items-center" style={{ height: 24, padding: '0 8px', gap: 4, borderRadius: 12, background: alpha(accent, 0.1), color: accent }}>
                  <Ic name="Sparkles" size={12} />
                  <T style={{ fontSize: 11.5, fontWeight: 600 }}>Improve</T>
                </span>
              )}
            </div>
            <div data-m="field" className="flex flex-col" style={{ minHeight: minH, padding: '10px 12px' }}>
              <span data-m="value" data-inline className="block" style={{ fontSize: 13.5, lineHeight: '21px', color: INK, whiteSpace: 'pre-wrap' }}>
                {value.split(/(`[^`]+`|@\w+)/).map((seg, i) =>
                  seg.startsWith('`') ? <code key={i} style={{ fontFamily: MONO, fontSize: 12, padding: '1px 5px', borderRadius: 4, background: '#f2f4f7', color: '#c11574' }}>{seg.slice(1, -1)}</code> : seg.startsWith('@') ? <b key={i} style={{ color: accent, fontWeight: 600, background: alpha(accent, 0.08), borderRadius: 4, padding: '0 2px' }}>{seg}</b> : seg,
                )}
                <Caret color={accent} h={16} />
              </span>
            </div>
            <div className="flex items-center justify-between" style={{ padding: '7px 8px 7px 12px', boxShadow: `inset 0 1px 0 ${HAIR2}` }}>
              <span data-m="helper" className="flex items-center" style={{ gap: 6, color: SUB }}><Ic name="FileText" size={13} /><T style={{ fontSize: 12 }}>{helper || 'Markdown supported'}</T></span>
              <span className="flex items-center" style={{ gap: 8 }}>
                <T style={{ fontSize: 11.5, color: '#98a2b3', fontFamily: MONO }}>⌘↵</T>
                <span className="flex items-center" style={{ height: 28, padding: '0 12px', borderRadius: 7, background: accent, color: '#fff', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18)' }}><T style={{ fontSize: 12.5, fontWeight: 600 }}>{str(spec, 'cta', 'Comment')}</T></span>
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-form') {
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { height: 720, borderRadius: 44, background: IBG })}>
        <IosStatus />
        <div className="flex items-center justify-between" style={{ height: 44, padding: '0 16px' }}>
          <T style={{ fontSize: 17, color: accent }}>Cancel</T>
          <T style={{ fontSize: 17, fontWeight: 600 }}>{str(spec, 'title', 'Report a Problem')}</T>
          <T style={{ fontSize: 17, color: accent, fontWeight: 600 }}>Send</T>
        </div>
        <div className="flex flex-col" style={{ padding: '14px 16px 0', gap: 8 }}>
          <T style={{ fontSize: 13, color: ISUB, padding: '0 16px', textTransform: 'uppercase' }}>{label}</T>
          <div data-m="field" className="flex flex-col" style={{ minHeight: minH, padding: '11px 16px', borderRadius: 12, background: '#fff' }}>
            <Para text={value || placeholder} color={value ? '#000' : 'rgba(60,60,67,0.3)'} caret={accent} style={{ fontSize: 17, lineHeight: '22px' }} />
          </div>
          <div className="flex justify-between" style={{ padding: '0 16px', gap: 12 }}>
            <span data-m="helper" style={{ fontSize: 13, color: ISUB, lineHeight: '18px' }}>{helper}</span>
            <T m="counter" style={{ fontSize: 13, color: over ? IRED : ISUB, ...TAB }}>{max - count}</T>
          </div>
          <div className="flex flex-col overflow-hidden" style={{ borderRadius: 12, background: '#fff' }}>
            <div className="flex items-center" style={{ height: 44, padding: '0 16px', gap: 12 }}>
              <T style={{ flex: 1, fontSize: 17 }}>Include Screenshot</T>
              <span className="relative shrink-0" style={{ width: 51, height: 31, borderRadius: 16, background: IGREEN }}>
                <span className="absolute" style={{ top: 2, left: 22, width: 27, height: 27, borderRadius: 14, background: '#fff', boxShadow: '0 3px 8px rgba(0,0,0,0.15)' }} />
              </span>
            </div>
          </div>
        </div>
        <div className="flex-1" />
        <IosKeyboard suggestions={['app.', 'app', 'apps']} />
      </div>
    );
  }

  if (kind === 'ios-review') {
    const rating = num(spec, 'rating', 5);
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { height: 720, borderRadius: 44, background: '#1c1c1e' })}>
        <div className="flex" style={{ height: 54, padding: '10px 20px 0', opacity: 0.4 }}><span className="flex-1" style={{ height: 44, borderRadius: '14px 14px 0 0', background: '#8e8e93' }} /></div>
        <div className="flex flex-1 flex-col" style={{ borderRadius: '14px 14px 0 0', background: '#fff' }}>
          <div className="flex items-center justify-between" style={{ height: 52, padding: '0 16px' }}>
            <T style={{ fontSize: 17, color: accent }}>Cancel</T>
            <T style={{ fontSize: 17, fontWeight: 600 }}>Write a Review</T>
            <T style={{ fontSize: 17, color: accent, fontWeight: 600 }}>Send</T>
          </div>
          <div className="flex flex-col items-center" style={{ gap: 6, padding: '4px 0 14px', boxShadow: `inset 0 -0.5px 0 ${ISEP}` }}>
            <div className="flex" style={{ gap: 8 }}>
              {[1, 2, 3, 4, 5].map((s) => <Ic key={s} name="Star" size={30} color={accent} fill={s <= rating ? accent : 'none'} />)}
            </div>
            <T style={{ fontSize: 13, color: ISUB }}>Tap a Star to Rate</T>
          </div>
          <div className="flex" style={{ padding: '0 16px' }}>
            <div className="flex flex-1 items-center" style={{ height: 48, boxShadow: `inset 0 -0.5px 0 ${ISEP}` }}><T style={{ fontSize: 17, fontWeight: 600 }}>{str(spec, 'reviewTitle', 'Title')}</T></div>
          </div>
          <div data-m="field" className="flex flex-col" style={{ padding: '12px 16px' }}>
            <Para text={value || placeholder} color={value ? '#000' : 'rgba(60,60,67,0.3)'} caret={accent} style={{ fontSize: 17, lineHeight: '23px' }} />
          </div>
          <div className="flex-1" />
          <div className="flex items-center justify-between" style={{ padding: '0 16px 10px' }}>
            <T style={{ fontSize: 13, color: ISUB }}>Pacer Run Club · v4.2</T>
            <T m="counter" style={{ fontSize: 13, color: ISUB, ...TAB }}>{count} / {max}</T>
          </div>
          <IosKeyboard suggestions={['phone', 'phone.', 'phones']} />
        </div>
      </div>
    );
  }

  if (kind === 'ios-glass') {
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, W, { height: 720, borderRadius: 44, background: 'linear-gradient(180deg, #fbfbfd 0%, #eeeef3 100%)' })}>
        <IosStatus />
        <div className="flex flex-col items-center" style={{ padding: '2px 0 10px', gap: 4 }}>
          <span className="flex items-center justify-center" style={{ width: 44, height: 44, borderRadius: 22, background: 'linear-gradient(135deg,#ffb37a,#e3546b)', color: '#fff' }}><T style={{ fontSize: 17, fontWeight: 600 }}>MV</T></span>
          <span className="flex items-center" style={{ height: 24, padding: '0 10px', gap: 2, borderRadius: 12, ...GLASS }}><T style={{ fontSize: 12, fontWeight: 600 }}>Marta Vidal</T><Ic name="ChevronRight" size={11} /></span>
        </div>
        <div className="flex flex-1 flex-col" style={{ padding: '6px 12px', gap: 6 }}>
          <T style={{ fontSize: 11, color: ISUB, alignSelf: 'center' }}>Today 18:42</T>
          <span style={{ alignSelf: 'flex-start', maxWidth: '78%', padding: '8px 14px', borderRadius: 18, background: '#e9e9eb', fontSize: 17, lineHeight: '22px' }}>{str(spec, 'incoming', 'How was the tasting menu? Thinking of booking for Friday.')}</span>
        </div>
        <div className="flex items-end" style={{ padding: '6px 10px 8px', gap: 8 }}>
          <span className="flex shrink-0 items-center justify-center" style={{ width: 40, height: 40, borderRadius: 20, ...GLASS }}><Ic name="Plus" size={22} /></span>
          <div data-m="field" className="flex min-w-0 flex-1 flex-col" style={{ padding: '9px 6px 6px 14px', gap: 6, borderRadius: 20, ...GLASS, boxShadow: `${GLASS.boxShadow}, inset 0 0 0 0.5px rgba(0,0,0,0.1)` }}>
            <Para text={value} caret={accent} style={{ fontSize: 17, lineHeight: '22px', paddingRight: 8 }} />
            <div className="flex items-center justify-between">
              <T m="counter" style={{ fontSize: 12, color: 'rgba(60,60,67,0.6)', ...TAB }}>{helper}</T>
              <span className="flex items-center justify-center" style={{ width: 30, height: 30, borderRadius: 15, background: accent, color: '#fff' }}><Ic name="ArrowUp" size={18} strokeWidth={2.8} /></span>
            </div>
          </div>
        </div>
        <IosKeyboard suggestions={['me.', 'me', 'me!']} />
      </div>
    );
  }

  if (kind === 'm3-outlined' || kind === 'm3-error') {
    const err = kind === 'm3-error' || over;
    const c = err ? ERR : accent;
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { height: 720, borderRadius: 28, background: SURF, color: ON })}>
        <M3Status />
        <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 4 }}>
          <span className="flex items-center justify-center" style={{ width: 48, height: 48 }}><Ic name={kind === 'm3-error' ? 'X' : 'ArrowLeft'} size={24} /></span>
          <T style={{ fontSize: 22, flex: 1 }}>{kind === 'm3-error' ? 'Edit profile' : 'Checkout'}</T>
          {kind === 'm3-error' && <span className="flex items-center" style={{ height: 40, padding: '0 16px', color: alpha(ON, 0.38) }}><T style={{ fontSize: 14, fontWeight: 500 }}>Save</T></span>}
        </div>
        <div className="flex flex-col" style={{ padding: '8px 16px', gap: 16 }}>
          {str(spec, 'title') && <T style={{ fontSize: 16, color: ONV }}>{str(spec, 'title')}</T>}
          <div className="flex flex-col" style={{ gap: 4 }}>
            <div data-m="field" className="relative flex flex-col">
              {kind === 'm3-error' ? (
                <div className="flex flex-col" style={{ minHeight: minH, padding: '8px 44px 10px 16px', gap: 2, borderRadius: '4px 4px 0 0', background: SCH, boxShadow: `inset 0 -2px 0 ${c}` }}>
                  <T style={{ fontSize: 12, color: c }}>{label}</T>
                  <Para text={value} caret={c} style={{ fontSize: 16, lineHeight: '24px' }} overFrom={max} />
                  <span className="absolute" style={{ right: 12, top: 14 }}><Ic name="CircleAlert" size={22} color={ERR} /></span>
                </div>
              ) : (
                <>
                  <div className="flex flex-col" style={{ minHeight: minH, padding: 16, borderRadius: 4, border: `2px solid ${c}` }}>
                    <Para text={value || placeholder} color={value ? ON : ONV} caret={c} style={{ fontSize: 16, lineHeight: '24px' }} />
                  </div>
                  <span className="absolute flex" style={{ left: 10, top: -8, padding: '0 4px', background: SURF }}><T style={{ fontSize: 12, color: c }}>{label}</T></span>
                </>
              )}
            </div>
            <div className="flex justify-between" style={{ padding: '0 16px', gap: 16 }}>
              <T m={err ? 'error' : 'helper'} style={{ fontSize: 12, color: err ? ERR : ONV, letterSpacing: 0.4 }}>{err ? errorText : helper}</T>
              <T m="counter" style={{ fontSize: 12, color: err ? ERR : ONV, letterSpacing: 0.4, ...TAB }}>{count} / {max}</T>
            </div>
          </div>
          {kind === 'm3-outlined' && (
            <div className="flex flex-wrap" style={{ gap: 8 }}>
              {['Leave at door', 'Call on arrival', 'Ring twice'].map((t, i) => (
                <span key={t} className="flex items-center" style={{ height: 32, padding: '0 12px', gap: 6, borderRadius: 8, boxShadow: `inset 0 0 0 1px ${OUTV}`, color: ONV }}>
                  <Ic name={['DoorClosed', 'Phone', 'BellRing'][i]} size={16} />
                  <T style={{ fontSize: 14, fontWeight: 500 }}>{t}</T>
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="flex-1" />
        <Gboard suggestions={kind === 'm3-error' ? ['town', 'town.', 'towns'] : ['arrive', 'arrive.', 'arrival']} action={accent} icon="CornerDownLeft" />
      </div>
    );
  }

  // m3-expressive
  return (
    <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { height: 620, borderRadius: 28, background: '#4a4458' })}>
      <div className="flex" style={{ height: 56 }} />
      <div className="flex flex-1 flex-col" style={{ borderRadius: '28px 28px 0 0', background: SC, color: ON }}>
        <div className="flex flex-col" style={{ padding: '10px 20px 16px', gap: 16 }}>
          <div className="flex justify-center" style={{ padding: '6px 0' }}><span style={{ width: 32, height: 4, borderRadius: 2, background: OUT, opacity: 0.4 }} /></div>
          <T style={{ fontSize: 28, lineHeight: '36px', fontWeight: 500, letterSpacing: -0.2 }}>{str(spec, 'title', 'What could be better?')}</T>
          <div className="flex flex-wrap" style={{ gap: 8 }}>
            {chips.map((c, i) => (
              <span key={c} className="flex items-center" style={{ height: 36, padding: i === 0 ? '0 14px 0 10px' : '0 14px', gap: 6, borderRadius: i === 0 ? 18 : 10, background: i === 0 ? alpha(accent, 0.16) : 'transparent', boxShadow: i === 0 ? 'none' : `inset 0 0 0 1px ${OUTV}`, color: i === 0 ? accent : ONV }}>
                {i === 0 && <Ic name="Check" size={18} />}
                <T style={{ fontSize: 14, fontWeight: 500 }}>{c}</T>
              </span>
            ))}
          </div>
          <div data-m="field" className="flex flex-col" style={{ minHeight: minH, padding: '16px 18px 12px', gap: 8, borderRadius: 24, background: SURF, boxShadow: `inset 0 0 0 2px ${accent}` }}>
            <Para text={value} caret={accent} style={{ fontSize: 16, lineHeight: '24px', flex: 1 }} />
            <div className="flex items-center justify-between">
              <T m="helper" style={{ fontSize: 12, color: ONV }}>{helper}</T>
              <T m="counter" style={{ fontSize: 12, color: ONV, ...TAB }}>{count} / {max}</T>
            </div>
          </div>
          <span className="flex items-center justify-center" style={{ height: 56, gap: 8, borderRadius: 28, background: accent, color: '#fff' }}><Ic name="Send" size={18} /><T style={{ fontSize: 16, fontWeight: 500 }}>{str(spec, 'cta', 'Send feedback')}</T></span>
        </div>
        <div className="flex-1" />
      </div>
    </div>
  );
}

/* ================================================================== */
/* 9. Amount input                                                     */
/* ================================================================== */

/**
 * kinds — web: send | convert | aurora · ios: ios-cash | ios-glass | ios-light · android: m3-pay | m3-expressive | m3-field
 * keys: amount, symbol, code, flag, balance, quick (|), recipient, note, toAmount, toSymbol, toCode, toFlag, rate, fee, error, errorText, accent, width
 */
export function AmountInputR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'send');
  const amount = str(spec, 'amount', '120');
  const symbol = str(spec, 'symbol', '$');
  const code = str(spec, 'code', 'USD');
  const flag = str(spec, 'flag', '🇺🇸');
  const balance = str(spec, 'balance');
  const quick = pipes(spec, 'quick');
  const recipient = str(spec, 'recipient');
  const note = str(spec, 'note');
  const error = bool(spec, 'error');
  const errorText = str(spec, 'errorText', 'Exceeds your available balance');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#3b5bdb');
  const W = num(spec, 'width', kind.startsWith('ios') || kind.startsWith('m3') ? 360 : 400);
  const qi = num(spec, 'quickActive', -1);

  const Big = ({ size, color, symColor, symSize, caret, weight = 700, track = -0.04 }: { size: number; color: string; symColor: string; symSize: number; caret?: string; weight?: number; track?: number }) => (
    <div data-m="amount" className="flex items-center" style={{ gap: 2 }}>
      <span className="flex flex-col" style={{ alignSelf: 'flex-start', paddingTop: size * 0.12 }}><T style={{ fontSize: symSize, fontWeight: 600, color: symColor, lineHeight: 1 }}>{symbol}</T></span>
      <T style={{ fontSize: size, lineHeight: 1, fontWeight: weight, letterSpacing: `${track}em`, color, ...TAB }}>{amount}</T>
      {caret && <Caret color={caret} h={size * 0.82} />}
    </div>
  );
  const Flag = ({ f, size = 16 }: { f: string; size?: number }) => <span className="flex shrink-0 items-center justify-center" style={{ width: size + 4, height: size + 4, fontSize: size, lineHeight: 1 }}>{f}</span>;

  if (kind === 'send') {
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { borderRadius: 18, background: '#fff', boxShadow: CARD(str(spec, 'shadow', 'lg')) })}>
        <div className="flex items-center justify-between" style={{ padding: '14px 18px', boxShadow: `inset 0 -1px 0 ${HAIR2}` }}>
          <span className="flex items-center" style={{ gap: 6, color: SUB }}><Ic name="ArrowLeft" size={16} /><T style={{ fontSize: 13, fontWeight: 500 }}>Send</T></span>
          <T style={{ fontSize: 12.5, color: '#98a2b3' }}>Step 2 of 3</T>
        </div>
        <div className="flex flex-col items-center" style={{ padding: '22px 22px 20px', gap: 16 }}>
          {recipient && (
            <span className="flex items-center" style={{ gap: 8, height: 34, padding: '0 12px 0 4px', borderRadius: 17, background: '#fff', boxShadow: RAISED }}>
              <Avatar name={recipient} size={26} i={4} />
              <T style={{ fontSize: 13, fontWeight: 500, color: BODY }}>To {recipient}</T>
              <Ic name="BadgeCheck" size={14} color={accent} />
            </span>
          )}
          <Big size={64} color={error ? RED : INK} symColor={error ? RED : '#98a2b3'} symSize={30} caret={accent} />
          <span data-m="currency" className="flex items-center" style={{ height: 30, padding: '0 8px 0 6px', gap: 5, borderRadius: 15, background: '#f2f4f7' }}>
            <Flag f={flag} size={14} />
            <T style={{ fontSize: 13, fontWeight: 600, color: BODY }}>{code}</T>
            <Ic name="ChevronDown" size={13} color={SUB} />
          </span>
          <span data-m="balance" className="flex items-center" style={{ gap: 6, color: error ? RED : SUB }}>
            {error ? <Ic name="CircleAlert" size={14} /> : <Ic name="Wallet" size={14} />}
            <T style={{ fontSize: 13, ...TAB }}>{error ? errorText : balance}</T>
          </span>
          <div data-m="quick" className="flex w-full" style={{ gap: 6 }}>
            {quick.map((q, i) => (
              <span key={q} className="flex flex-1 items-center justify-center" style={{ height: 34, borderRadius: 9, background: i === qi ? alpha(accent, 0.1) : '#fff', color: i === qi ? accent : BODY, boxShadow: i === qi ? `inset 0 0 0 1px ${alpha(accent, 0.45)}` : RAISED }}>
                <T style={{ fontSize: 13, fontWeight: 600, ...TAB }}>{q}</T>
              </span>
            ))}
          </div>
          {note && (
            <span className="flex w-full items-center" style={{ height: 40, padding: '0 12px', gap: 8, borderRadius: 9, boxShadow: `0 0 0 1px ${HAIR}, ${INSET}`, color: SUB }}>
              <Ic name="MessageSquare" size={14} />
              <T style={{ fontSize: 13.5, color: INK }}>{note}</T>
            </span>
          )}
          <span className="flex w-full items-center justify-center" style={{ height: 44, gap: 8, borderRadius: 10, background: error ? alpha(accent, 0.4) : accent, color: '#fff', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18)' }}>
            <T style={{ fontSize: 14.5, fontWeight: 600 }}>{str(spec, 'cta', 'Review')}</T>
            <Ic name="ArrowRight" size={16} />
          </span>
          <span className="flex items-center" style={{ gap: 6, color: '#98a2b3' }}><Ic name="Zap" size={13} /><T style={{ fontSize: 12 }}>Arrives instantly · no fee</T></span>
        </div>
      </div>
    );
  }

  if (kind === 'convert') {
    const row = (lbl: string, amt: string, f: string, c: string, focus: boolean) => (
      <div className="flex items-center" style={{ padding: '12px 14px', gap: 10, borderRadius: 12, boxShadow: focus ? ring(accent) : `0 0 0 1px ${HAIR}, ${INSET}`, background: focus ? '#fff' : '#fcfcfd' }}>
        <span className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
          <T style={{ fontSize: 12.5, color: SUB }}>{lbl}</T>
          <span className="flex items-center" style={{ gap: 1 }}>
            <T style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.03em', color: INK, ...TAB }}>{amt}</T>
            {focus && <Caret color={accent} h={26} />}
          </span>
        </span>
        <span data-m="currency" className="flex items-center" style={{ height: 38, padding: '0 10px 0 8px', gap: 6, borderRadius: 19, background: '#fff', boxShadow: RAISED }}>
          <Flag f={f} size={16} />
          <T style={{ fontSize: 14, fontWeight: 600, color: INK }}>{c}</T>
          <Ic name="ChevronDown" size={14} color={SUB} />
        </span>
      </div>
    );
    const steps = [['Minus', str(spec, 'fee', '1.84 USD'), 'Our fee'], ['Equal', str(spec, 'net', '1,198.16 USD'), 'Amount we’ll convert'], ['X', str(spec, 'rate', '0.92134'), 'Guaranteed rate (24h)']];
    return (
      <div data-m-root className="flex flex-col" style={root(platform, W, { padding: 20, gap: 0, borderRadius: 18, background: '#fff', boxShadow: CARD(str(spec, 'shadow', 'lg')) })}>
        <div data-m="amount" className="flex flex-col">{row('You send exactly', amount, flag, code, true)}</div>
        <div className="flex" style={{ padding: '0 0 0 18px' }}>
          <div className="flex flex-col" style={{ padding: '12px 0', gap: 10, boxShadow: `inset 2px 0 0 #eaecf0` }}>
            {steps.map(([ic, v, l]) => (
              <span key={l} className="flex items-center" style={{ gap: 10, transform: 'translateX(-10px)' }}>
                <span className="flex items-center justify-center" style={{ width: 22, height: 22, borderRadius: 11, background: '#f2f4f7', color: SUB, boxShadow: '0 0 0 3px #fff' }}><Ic name={ic} size={11} strokeWidth={3} /></span>
                <T style={{ fontSize: 13, fontWeight: 600, color: INK, ...TAB }}>{v}</T>
                <T style={{ fontSize: 13, color: SUB }}>{l}</T>
                {ic === 'X' && <span className="flex items-center" style={{ height: 20, padding: '0 6px', gap: 4, borderRadius: 10, background: alpha(accent, 0.1), color: accent }}><Ic name="Lock" size={10} /><T style={{ fontSize: 11, fontWeight: 600, ...TAB }}>23:41:08</T></span>}
              </span>
            ))}
          </div>
        </div>
        {row('Recipient gets', str(spec, 'toAmount', '1,103.92'), str(spec, 'toFlag', '🇪🇺'), str(spec, 'toCode', 'EUR'), false)}
        <div className="flex items-center justify-between" style={{ paddingTop: 14 }}>
          <span data-m="balance" className="flex items-center" style={{ gap: 6, color: SUB }}><Ic name="Zap" size={14} color={accent} /><T style={{ fontSize: 13 }}>{balance}</T></span>
          <span className="flex items-center" style={{ height: 36, padding: '0 14px', borderRadius: 18, background: accent, color: '#fff' }}><T style={{ fontSize: 13.5, fontWeight: 600 }}>Continue</T></span>
        </div>
      </div>
    );
  }

  if (kind === 'aurora') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, W, { padding: 24, gap: 18, borderRadius: 28, background: AURORA('#22d3ee', '#a855f7', '#f97316', '#0a0a12'), color: '#fff', boxShadow: '0 24px 48px -16px rgba(10,10,18,0.5)' })}>
        <div className="flex items-center justify-between">
          <span className="flex items-center" style={{ gap: 8 }}>
            <span className="flex items-center justify-center" style={{ width: 28, height: 28, borderRadius: 8, ...GLASS_DARK }}><Ic name="PiggyBank" size={15} /></span>
            <T style={{ fontSize: 14, fontWeight: 500, color: 'rgba(255,255,255,0.8)' }}>{str(spec, 'title', 'Add to Savings Vault')}</T>
          </span>
          <span data-m="currency" className="flex items-center" style={{ height: 32, padding: '0 10px 0 8px', gap: 6, borderRadius: 16, ...GLASS_DARK }}>
            <Flag f={flag} size={14} />
            <T style={{ fontSize: 13, fontWeight: 600 }}>{code}</T>
            <Ic name="ArrowLeftRight" size={13} />
          </span>
        </div>
        <div className="flex flex-col" style={{ gap: 6 }}>
          <Big size={80} color="#fff" symColor="rgba(255,255,255,0.5)" symSize={34} caret="#fff" track={-0.045} />
          <span data-m="balance" className="flex items-center" style={{ gap: 6, color: 'rgba(255,255,255,0.72)' }}><Ic name="TrendingUp" size={14} /><T style={{ fontSize: 13.5, ...TAB }}>{balance}</T></span>
        </div>
        <div className="flex flex-col" style={{ padding: 12, gap: 8, borderRadius: 16, ...GLASS_DARK }}>
          <div className="flex items-center justify-between">
            <T style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.7)' }}>Goal · Lisbon trip</T>
            <T style={{ fontSize: 12.5, fontWeight: 600, ...TAB }}>€4,162 / €5,000</T>
          </div>
          <span className="relative flex" style={{ height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.15)' }}>
            <span className="absolute" style={{ left: 0, top: 0, bottom: 0, width: '78%', borderRadius: 3, background: 'linear-gradient(90deg,#22d3ee,#a855f7)' }} />
            <span className="absolute" style={{ left: '78%', top: 0, bottom: 0, width: '5%', borderRadius: 3, background: 'rgba(255,255,255,0.6)' }} />
          </span>
        </div>
        <div data-m="quick" className="flex" style={{ gap: 8 }}>
          {quick.map((q, i) => (
            <span key={q} className="flex flex-1 items-center justify-center" style={{ height: 38, borderRadius: 19, ...(i === qi ? { background: '#fff', color: '#0a0a12' } : GLASS_DARK) }}><T style={{ fontSize: 13.5, fontWeight: 600, ...TAB }}>{q}</T></span>
          ))}
        </div>
        <span className="flex items-center justify-center" style={{ height: 50, borderRadius: 25, background: '#fff', color: '#0a0a12' }}><T style={{ fontSize: 15, fontWeight: 600 }}>{str(spec, 'cta', 'Add money')}</T></span>
      </div>
    );
  }

  if (kind === 'ios-cash') {
    const bg = str(spec, 'bg', '#00c244');
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { height: 720, borderRadius: 44, background: bg, color: '#fff' })}>
        <IosStatus dark />
        <div className="flex items-center justify-between" style={{ height: 48, padding: '0 18px' }}>
          <span className="flex items-center justify-center" style={{ width: 38, height: 38, borderRadius: 19, background: 'rgba(255,255,255,0.18)' }}><Ic name="ScanLine" size={18} /></span>
          <span data-m="currency" className="flex items-center" style={{ height: 32, padding: '0 12px', gap: 4, borderRadius: 16, background: 'rgba(255,255,255,0.18)' }}><T style={{ fontSize: 15, fontWeight: 600 }}>{code}</T><Ic name="ChevronDown" size={15} /></span>
          <span className="flex items-center justify-center" style={{ width: 38, height: 38, borderRadius: 19, background: 'rgba(255,255,255,0.18)' }}><T style={{ fontSize: 14, fontWeight: 700 }}>{initials(str(spec, 'me', 'Jo Rivera'))}</T></span>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center" style={{ gap: 10 }}>
          <Big size={96} color="#fff" symColor="#fff" symSize={44} weight={800} track={-0.03} />
          {balance && <span data-m="balance" className="flex items-center" style={{ height: 28, padding: '0 12px', borderRadius: 14, background: 'rgba(0,0,0,0.12)' }}><T style={{ fontSize: 14, fontWeight: 600 }}>{balance}</T></span>}
        </div>
        <div data-m="keypad" className="flex flex-col" style={{ padding: '0 24px', gap: 4 }}>
          {rows(['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '<'], 3).map((r, ri) => (
            <div key={ri} className="flex">
              {r.map((k) => (
                <span key={k} className="flex flex-1 items-center justify-center" style={{ height: 60 }}>{k === '<' ? <Ic name="ChevronLeft" size={30} strokeWidth={2.6} /> : <T style={{ fontSize: 30, fontWeight: 600 }}>{k}</T>}</span>
              ))}
            </div>
          ))}
        </div>
        <div className="flex" style={{ padding: '14px 24px 34px', gap: 12 }}>
          {['Request', 'Pay'].map((t) => (
            <span key={t} className="flex flex-1 items-center justify-center" style={{ height: 56, borderRadius: 28, background: t === 'Pay' ? '#fff' : 'rgba(255,255,255,0.18)', color: t === 'Pay' ? bg : '#fff' }}><T style={{ fontSize: 18, fontWeight: 700 }}>{t}</T></span>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'ios-glass') {
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { height: 720, borderRadius: 44, background: AURORA('#3b82f6', '#ec4899', '#14b8a6', '#06070d'), color: '#fff' })}>
        <IosStatus dark />
        <div className="relative flex items-center justify-center" style={{ height: 52, padding: '0 14px' }}>
          <span className="absolute flex items-center justify-center" style={{ left: 14, width: 44, height: 44, borderRadius: 22, ...GLASS_DARK }}><Ic name="X" size={20} /></span>
          <T style={{ fontSize: 17, fontWeight: 600 }}>{str(spec, 'title', 'Exchange')}</T>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center" style={{ gap: 12 }}>
          <span data-m="currency" className="flex items-center" style={{ height: 38, padding: '0 12px 0 8px', gap: 6, borderRadius: 19, ...GLASS_DARK }}>
            <Flag f={flag} size={18} />
            <T style={{ fontSize: 16, fontWeight: 600 }}>{code}</T>
            <Ic name="ChevronDown" size={15} />
          </span>
          <Big size={72} color={error ? '#ff6961' : '#fff'} symColor="rgba(255,255,255,0.55)" symSize={36} caret="#fff" track={-0.035} />
          <span className="flex items-center" style={{ gap: 8, color: 'rgba(235,235,245,0.75)' }}>
            <Ic name="ArrowDownUp" size={14} />
            <T style={{ fontSize: 15, ...TAB }}>≈ €{str(spec, 'toAmount', '994.37')} · {error ? errorText : balance}</T>
          </span>
          <div data-m="quick" className="flex" style={{ gap: 8 }}>
            {quick.map((q, i) => (
              <span key={q} className="flex items-center" style={{ height: 34, padding: '0 14px', borderRadius: 17, ...(i === qi ? { background: '#fff', color: '#000' } : GLASS_DARK) }}><T style={{ fontSize: 14, fontWeight: 600, ...TAB }}>{q}</T></span>
            ))}
          </div>
        </div>
        <div className="flex flex-col" style={{ padding: '0 14px 10px' }}>
          <span className="flex items-center justify-center" style={{ height: 52, borderRadius: 26, background: accent, boxShadow: `inset 0 1px 0 rgba(255,255,255,0.35), 0 8px 24px ${alpha(accent, 0.4)}` }}><T style={{ fontSize: 17, fontWeight: 600 }}>{str(spec, 'cta', 'Review Exchange')}</T></span>
        </div>
        <IosKeypad dark decimal />
      </div>
    );
  }

  if (kind === 'ios-light') {
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { height: 720, borderRadius: 44, background: '#fff' })}>
        <IosStatus />
        <div className="relative flex items-center justify-center" style={{ height: 44 }}>
          <span className="absolute flex" style={{ left: 16 }}><T style={{ fontSize: 17, color: accent }}>Cancel</T></span>
          <T style={{ fontSize: 17, fontWeight: 600 }}>{str(spec, 'title', 'Add Money')}</T>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center" style={{ gap: 10 }}>
          <Big size={72} color="#000" symColor="#8e8e93" symSize={38} caret={accent} track={-0.03} />
          <T m="balance" style={{ fontSize: 15, color: ISUB, ...TAB }}>{balance}</T>
          <div data-m="quick" className="flex" style={{ gap: 8, paddingTop: 6 }}>
            {quick.map((q, i) => (
              <span key={q} className="flex items-center" style={{ height: 34, padding: '0 14px', borderRadius: 17, background: i === qi ? accent : IFILL, color: i === qi ? '#fff' : '#000' }}><T style={{ fontSize: 15, fontWeight: 500, ...TAB }}>{q}</T></span>
            ))}
          </div>
        </div>
        <div className="flex flex-col" style={{ padding: '0 16px 12px', gap: 10 }}>
          <div className="flex items-center" style={{ padding: '10px 14px', gap: 12, borderRadius: 14, background: IBG }}>
            <span className="flex items-center justify-center" style={{ width: 40, height: 28, borderRadius: 5, background: 'linear-gradient(135deg,#1c1c1e,#3a3a3c)', color: '#fff' }}><Ic name="CreditCard" size={15} /></span>
            <span className="flex min-w-0 flex-1 flex-col">
              <T style={{ fontSize: 15, fontWeight: 600 }}>{str(spec, 'source', 'Debit •• 4412')}</T>
              <T style={{ fontSize: 13, color: ISUB }}>Arrives instantly · No fee</T>
            </span>
            <Ic name="ChevronRight" size={18} color="#c4c4c6" />
          </div>
          <span className="flex items-center justify-center" style={{ height: 50, borderRadius: 25, background: accent, color: '#fff' }}><T style={{ fontSize: 17, fontWeight: 600 }}>{str(spec, 'cta', 'Add Money')}</T></span>
        </div>
        <IosKeypad decimal />
      </div>
    );
  }

  if (kind === 'm3-pay') {
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { height: 720, borderRadius: 28, background: SURF, color: ON })}>
        <M3Status />
        <div className="flex items-center justify-between" style={{ height: 56, padding: '0 4px' }}>
          <span className="flex items-center justify-center" style={{ width: 48, height: 48 }}><Ic name="ArrowLeft" size={24} /></span>
          <span className="flex items-center justify-center" style={{ width: 48, height: 48 }}><Ic name="EllipsisVertical" size={22} /></span>
        </div>
        <div className="flex flex-1 flex-col items-center" style={{ gap: 18, paddingTop: 4 }}>
          {recipient && (
            <div className="flex flex-col items-center" style={{ gap: 8 }}>
              <Avatar name={recipient} size={56} i={5} />
              <T style={{ fontSize: 16 }}>Paying <b style={{ fontWeight: 500 }}>{recipient}</b></T>
              <T style={{ fontSize: 13, color: ONV }}>arjun.m@okbank</T>
            </div>
          )}
          <Big size={60} color={ON} symColor={ONV} symSize={30} caret={accent} weight={400} track={-0.02} />
          <span className="flex items-center" style={{ height: 36, padding: '0 16px', gap: 6, borderRadius: 18, background: SCH, color: ONV }}><Ic name="PenLine" size={16} /><T style={{ fontSize: 14 }}>{note || 'Add a note'}</T></span>
        </div>
        <div className="flex items-center justify-between" style={{ padding: '0 16px 12px' }}>
          {balance && <span data-m="balance" className="flex items-center" style={{ gap: 6, color: ONV }}><Ic name="Landmark" size={16} /><T style={{ fontSize: 13 }}>{balance}</T></span>}
          <span className="flex items-center justify-center" style={{ width: 56, height: 56, borderRadius: 16, background: alpha(accent, 0.16), color: accent }}><Ic name="ArrowRight" size={24} /></span>
        </div>
        <M3Keypad decimal action={accent} />
      </div>
    );
  }

  if (kind === 'm3-expressive') {
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { height: 720, borderRadius: 28, background: SURF, color: ON })}>
        <M3Status />
        <div className="flex flex-col" style={{ padding: '12px 20px 0', gap: 14 }}>
          <div className="flex items-center justify-between">
            <span className="flex items-center" style={{ gap: 10 }}>
              <Avatar name="Lena Ortiz" size={36} i={6} />
              <span className="flex flex-col"><T style={{ fontSize: 13, color: ONV }}>{str(spec, 'title', 'Send money')}</T><T style={{ fontSize: 16, fontWeight: 500 }}>Lena Ortiz</T></span>
            </span>
            <span data-m="currency" className="flex items-center" style={{ height: 40, padding: '0 12px 0 8px', gap: 6, borderRadius: 20, background: alpha(accent, 0.14), color: accent }}><Flag f={flag} size={16} /><T style={{ fontSize: 15, fontWeight: 600 }}>{code}</T><Ic name="ChevronDown" size={16} /></span>
          </div>
          <div className="flex items-center justify-center" style={{ height: 150, borderRadius: 40, background: alpha(accent, 0.14) }}>
            <Big size={80} color={accent} symColor={alpha(accent, 0.6)} symSize={38} caret={accent} weight={600} track={-0.03} />
          </div>
          <T m="balance" style={{ fontSize: 14, color: ONV, alignSelf: 'center', ...TAB }}>{balance}</T>
          <div data-m="quick" className="flex" style={{ gap: 8 }}>
            {quick.map((q, i) => (
              <span key={q} className="flex flex-1 items-center justify-center" style={{ height: 44, borderRadius: i === qi ? 22 : 12, background: i === qi ? accent : SC, color: i === qi ? '#fff' : ON }}><T style={{ fontSize: 15, fontWeight: 500, ...TAB }}>{q}</T></span>
            ))}
          </div>
        </div>
        <div className="flex-1" />
        <M3Keypad decimal bg={SC} keyBg={SURF} radius={20} action={accent} />
      </div>
    );
  }

  // m3-field
  return (
    <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { borderRadius: 28, background: SURF, color: ON })}>
      <M3Status />
      <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 4 }}>
        <span className="flex items-center justify-center" style={{ width: 48, height: 48 }}><Ic name="ArrowLeft" size={24} /></span>
        <T style={{ fontSize: 22 }}>{str(spec, 'title', 'Transfer to savings')}</T>
      </div>
      <div className="flex flex-col" style={{ padding: '8px 16px 20px', gap: 16 }}>
        <div className="flex items-center" style={{ padding: '12px 16px', gap: 12, borderRadius: 16, background: SC }}>
          <span className="flex items-center justify-center" style={{ width: 40, height: 40, borderRadius: 20, background: alpha(accent, 0.14), color: accent }}><Ic name="Landmark" size={20} /></span>
          <span className="flex flex-1 flex-col"><T style={{ fontSize: 14, color: ONV }}>From Everyday •• 8820</T><T style={{ fontSize: 16, ...TAB }}>{balance.replace(/^.*?€/, '€') || '€2,914.30'} available</T></span>
        </div>
        <div className="flex flex-col" style={{ gap: 4 }}>
          <div data-m="amount" className="relative" style={{ height: 64 }}>
            <div className="flex h-full items-center" style={{ padding: '0 12px 0 16px', gap: 8, borderRadius: 4, border: `2px solid ${error ? ERR : accent}`, boxSizing: 'border-box' }}>
              <T style={{ fontSize: 22, color: ONV }}>{symbol}</T>
              <span className="flex flex-1 items-center overflow-hidden" style={{ gap: 1 }}><T style={{ fontSize: 28, color: error ? ERR : ON, ...TAB }}>{amount}</T><Caret color={error ? ERR : accent} h={28} /></span>
              <span data-m="currency" className="flex items-center" style={{ gap: 2, color: ONV }}><T style={{ fontSize: 16 }}>{code}</T><Ic name="ChevronDown" size={18} /></span>
            </div>
            <span className="absolute flex" style={{ left: 10, top: -8, padding: '0 4px', background: SURF }}><T style={{ fontSize: 12, color: error ? ERR : accent }}>{str(spec, 'label', 'Amount')}</T></span>
          </div>
          <span data-m="balance" className="flex items-center" style={{ gap: 4, padding: '0 16px', color: error ? ERR : ONV }}>{error && <Ic name="CircleAlert" size={14} />}<T style={{ fontSize: 12, letterSpacing: 0.4, ...TAB }}>{error ? errorText : balance}</T></span>
        </div>
        <div data-m="quick" className="flex" style={{ gap: 8 }}>
          {quick.map((q, i) => (
            <span key={q} className="flex items-center" style={{ height: 32, padding: i === qi ? '0 12px 0 8px' : '0 12px', gap: 6, borderRadius: 8, boxShadow: i === qi ? 'none' : `inset 0 0 0 1px ${OUTV}`, background: i === qi ? alpha(accent, 0.14) : undefined, color: i === qi ? accent : ONV }}>{i === qi && <Ic name="Check" size={16} />}<T style={{ fontSize: 14, fontWeight: 500 }}>{q}</T></span>
          ))}
        </div>
        <div className="flex justify-end" style={{ gap: 8, paddingTop: 4 }}>
          <span className="flex items-center" style={{ height: 40, padding: '0 12px', color: accent }}><T style={{ fontSize: 14, fontWeight: 500 }}>Cancel</T></span>
          <span className="flex items-center" style={{ height: 40, padding: '0 24px', borderRadius: 20, background: error ? alpha(ON, 0.12) : accent, color: error ? alpha(ON, 0.38) : '#fff' }}><T style={{ fontSize: 14, fontWeight: 500 }}>Transfer</T></span>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* 10. Signature pad                                                   */
/* ================================================================== */

const SCRIPT_FONTS = ["'Snell Roundhand', 'Brush Script MT', cursive", "'Segoe Script', 'Bradley Hand', cursive", "'Zapfino', 'Lucida Handwriting', cursive", "'Savoye LET', 'Brush Script MT', cursive"];

/**
 * kinds — web: adopt | typed | mono · ios: ios-sheet | ios-glass | ios-markup · android: m3-dialog | m3-expressive | m3-typed
 * keys: name, empty, ink, consent, doc, tab (Draw|Type|Upload), selectedFont, saved (number of saved signatures), accent, width
 */
export function SignaturePadR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'adopt');
  const name = str(spec, 'name', 'Amara Okafor');
  const empty = bool(spec, 'empty');
  const ink = str(spec, 'ink', '#1d3a8a');
  const consent = str(spec, 'consent', 'By selecting Adopt and Sign, I agree that this signature is the legal equivalent of my handwritten signature.');
  const doc = str(spec, 'doc', 'Lease agreement · 14 Rua das Flores');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#4c3cdd');
  const W = num(spec, 'width', kind.startsWith('ios') || kind.startsWith('m3') ? 360 : 460);
  const fontSel = num(spec, 'selectedFont', 0);

  const pad = (h: number, opts: { bg?: string; line?: string; hint?: string; radius?: number; border?: string; sigW?: number; w?: number } = {}) => (
    <div data-m="pad" className="relative flex overflow-hidden" style={{ height: h, width: opts.w, borderRadius: opts.radius ?? 10, background: opts.bg ?? '#fff', boxShadow: opts.border }}>
      {empty ? (
        <span className="absolute flex items-center justify-center" style={{ left: 0, right: 0, top: 0, bottom: 28, gap: 8, padding: '0 28px', color: '#98a2b3' }}>
          <Ic name="PenLine" size={16} />
          <T style={{ fontSize: 14 }}>{opts.hint ?? 'Sign here'}</T>
        </span>
      ) : (
        <span className="absolute flex" style={{ left: '50%', top: h / 2 - 54, transform: 'translateX(-50%)' }}><Signature color={ink} width={opts.sigW ?? 280} height={(opts.sigW ?? 280) / 3} underline={false} /></span>
      )}
      <span className="absolute flex items-end" style={{ left: 18, right: 18, bottom: 22, gap: 8 }}>
        <T style={{ fontSize: 16, color: opts.line ?? '#98a2b3', lineHeight: 1 }}>×</T>
        <span className="flex-1" style={{ height: 1, background: opts.line ?? '#d0d5dd' }} />
      </span>
    </div>
  );
  const iconBtn = (ic: string, label?: string) => (
    <span key={ic} className="flex items-center" style={{ height: 28, padding: label ? '0 9px 0 7px' : 0, width: label ? undefined : 28, justifyContent: 'center', gap: 5, borderRadius: 7, background: '#fff', boxShadow: RAISED, color: BODY }}>
      <Ic name={ic} size={13} />
      {label && <T style={{ fontSize: 12, fontWeight: 500 }}>{label}</T>}
    </span>
  );

  if (kind === 'adopt' || kind === 'typed') {
    const typed = kind === 'typed';
    const tabs = ['Draw', 'Type', 'Upload'];
    const tab = typed ? 1 : 0;
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { borderRadius: 16, background: '#fff', boxShadow: `0 0 0 1px rgba(16,24,40,0.06), ${SHADOWS.xl}` })}>
        <div className="flex flex-col" style={{ padding: '20px 24px 0', gap: 14 }}>
          <div className="flex items-start justify-between">
            <div className="flex items-center" style={{ gap: 12 }}>
              <span className="flex items-center justify-center" style={{ width: 36, height: 36, borderRadius: 9, background: alpha(accent, 0.1), color: accent }}><Ic name="Signature" size={18} /></span>
              <div className="flex flex-col" style={{ gap: 1 }}>
                <T style={{ fontSize: 16, fontWeight: 600, color: INK, letterSpacing: '-0.015em' }}>Adopt your signature</T>
                <T style={{ fontSize: 13, color: SUB }}>{doc}</T>
              </div>
            </div>
            <Ic name="X" size={18} color={SUB} />
          </div>
          <div className="flex" style={{ padding: 3, gap: 3, borderRadius: 9, background: '#f2f4f7' }}>
            {tabs.map((t, i) => (
              <span key={t} className="flex flex-1 items-center justify-center" style={{ height: 30, gap: 6, borderRadius: 7, background: i === tab ? '#fff' : undefined, color: i === tab ? INK : SUB, boxShadow: i === tab ? RAISED : undefined }}>
                <Ic name={['PenLine', 'Type', 'Upload'][i]} size={13} />
                <T style={{ fontSize: 13, fontWeight: 500 }}>{t}</T>
              </span>
            ))}
          </div>
        </div>
        <div className="flex flex-col" style={{ padding: '16px 24px 18px', gap: 14 }}>
          {typed ? (
            <>
              <div className="flex flex-col" style={{ gap: 6 }}>
                <T style={{ fontSize: 13, fontWeight: 500, color: BODY }}>Full name</T>
                <span className="flex items-center" style={{ height: 38, padding: '0 12px', borderRadius: 8, boxShadow: `0 0 0 1px ${HAIR}, ${INSET}` }}><T style={{ fontSize: 14, color: INK }}>{name}</T></span>
              </div>
              <div data-m="pad" role="radiogroup" aria-label="Signature style" className="flex flex-col" style={{ gap: 8 }}>
                {SCRIPT_FONTS.slice(0, 3).map((f, i) => (
                  <span key={f} role="radio" aria-checked={i === fontSel} className="flex items-center" style={{ height: 60, padding: '0 16px', gap: 14, borderRadius: 10, boxShadow: i === fontSel ? ring(accent) : `0 0 0 1px ${HAIR2}`, background: i === fontSel ? alpha(accent, 0.03) : '#fff' }}>
                    <span className="flex shrink-0 items-center justify-center" style={{ width: 16, height: 16, borderRadius: 8, boxShadow: `inset 0 0 0 ${i === fontSel ? 5 : 1.5}px ${i === fontSel ? accent : '#d0d5dd'}` }} />
                    <T style={{ flex: 1, fontFamily: f, fontSize: 28, color: ink, lineHeight: 1.2, overflow: 'hidden' }}>{name}</T>
                    {i === fontSel && <T style={{ fontSize: 11.5, color: accent, fontWeight: 600 }}>Selected</T>}
                  </span>
                ))}
              </div>
            </>
          ) : (
            <div className="relative flex flex-col">
              {pad(170, { border: `0 0 0 1px ${HAIR}, ${INSET}`, sigW: 300 })}
              <div className="absolute flex" style={{ right: 10, top: 10, gap: 6 }}>
                {iconBtn('Undo2', 'Undo')}
                {iconBtn('Eraser', 'Clear')}
              </div>
              <span className="absolute flex items-center" style={{ left: 12, top: 12, gap: 6 }}>
                {[ink, '#101828'].map((c, i) => <span key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c, boxShadow: i === 0 ? `0 0 0 2px #fff, 0 0 0 3.5px ${c}` : 'none' }} />)}
              </span>
            </div>
          )}
          <span className="flex items-start" style={{ gap: 8, color: SUB }}>
            <Ic name="ShieldCheck" size={14} />
            <span data-m="consent" style={{ fontSize: 12, lineHeight: '17px' }}>{consent}</span>
          </span>
        </div>
        <div className="flex items-center justify-between" style={{ padding: '12px 24px', background: '#f9fafb', boxShadow: `inset 0 1px 0 ${HAIR2}` }}>
          <T m="type-instead" style={{ fontSize: 13, fontWeight: 600, color: accent }}>{typed ? 'Draw instead' : 'Type instead'}</T>
          <span className="flex" style={{ gap: 8 }}>
            <span className="flex items-center" style={{ height: 34, padding: '0 12px', borderRadius: 8, background: '#fff', boxShadow: RAISED }}><T style={{ fontSize: 13, fontWeight: 600, color: BODY }}>Cancel</T></span>
            <span className="flex items-center" style={{ height: 34, padding: '0 14px', borderRadius: 8, background: accent, color: '#fff', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18)' }}><T style={{ fontSize: 13, fontWeight: 600 }}>Adopt and Sign</T></span>
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'mono') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, W, { padding: 28, gap: 18, borderRadius: 20, background: '#fafafa', color: '#0a0a0a', boxShadow: '0 0 0 1px rgba(10,10,10,0.08), 0 24px 48px -16px rgba(10,10,10,0.16)' })}>
        <div className="flex items-center justify-between">
          <div className="flex" style={{ gap: 4 }}>
            {[0, 1, 2].map((i) => <span key={i} style={{ width: 22, height: 4, borderRadius: 2, background: i < 2 ? '#0a0a0a' : accent }} />)}
          </div>
          <T style={{ fontSize: 13, color: '#737373', ...TAB }}>{str(spec, 'step', '3 / 3')}</T>
        </div>
        <div className="flex flex-col" style={{ gap: 6 }}>
          <T style={{ fontSize: 30, fontWeight: 700, letterSpacing: '-0.035em' }}>Sign to accept</T>
          <span className="flex items-center" style={{ gap: 6, color: '#525252' }}><Ic name="FileText" size={14} /><T style={{ fontSize: 14 }}>{doc}</T></span>
        </div>
        <div className="relative flex flex-col">
          {pad(180, { bg: '#fff', radius: 16, border: `0 0 0 1px #e5e5e5, inset 0 1px 2px rgba(0,0,0,0.03)`, line: '#a3a3a3', hint: 'Draw with a mouse, trackpad or finger', sigW: 300 })}
          <span className="absolute flex" style={{ right: 12, top: 12, gap: 6 }}>
            {['Undo2', 'Eraser'].map((ic) => <span key={ic} className="flex items-center justify-center" style={{ width: 30, height: 30, borderRadius: 15, background: '#f5f5f5', color: '#a3a3a3' }}><Ic name={ic} size={14} /></span>)}
          </span>
          {empty && <span className="absolute flex items-center" style={{ left: 16, top: 14, height: 22, padding: '0 8px', gap: 4, borderRadius: 11, background: alpha(accent, 0.1), color: accent }}><Ic name="Asterisk" size={11} /><T style={{ fontSize: 11.5, fontWeight: 600 }}>Required</T></span>}
        </div>
        <label data-m="consent" className="flex items-start" style={{ gap: 10 }}>
          <span className="flex shrink-0 items-center justify-center" style={{ width: 18, height: 18, borderRadius: 5, background: empty ? '#fff' : '#0a0a0a', boxShadow: empty ? 'inset 0 0 0 1.5px #a3a3a3' : 'none', color: '#fff' }}>{!empty && <Ic name="Check" size={12} strokeWidth={3.5} />}</span>
          <span style={{ fontSize: 13, lineHeight: '19px', color: '#525252' }}>{consent}</span>
        </label>
        <div className="flex items-center justify-between">
          <T m="type-instead" style={{ fontSize: 14, fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 3 }}>Type instead</T>
          <span className="flex items-center" style={{ height: 48, padding: '0 20px 0 22px', gap: 8, borderRadius: 24, background: empty ? '#e5e5e5' : accent, color: empty ? '#a3a3a3' : '#fff' }}><T style={{ fontSize: 15, fontWeight: 600 }}>Sign document</T><Ic name="ArrowRight" size={18} /></span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-sheet') {
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { height: 560, borderRadius: 44, background: '#1c1c1e' })}>
        <div className="flex" style={{ height: 54, padding: '10px 20px 0', opacity: 0.4 }}><span className="flex-1" style={{ height: 44, borderRadius: '14px 14px 0 0', background: '#8e8e93' }} /></div>
        <div className="flex flex-1 flex-col" style={{ borderRadius: '14px 14px 0 0', background: IBG, gap: 10 }}>
          <div className="flex items-center justify-between" style={{ height: 52, padding: '0 16px' }}>
            <T style={{ fontSize: 17, color: accent }}>Cancel</T>
            <T style={{ fontSize: 17, fontWeight: 600 }}>Signature</T>
            <T style={{ fontSize: 17, color: empty ? 'rgba(60,60,67,0.3)' : accent, fontWeight: 600 }}>Done</T>
          </div>
          <div className="flex flex-col" style={{ padding: '0 16px' }}>{pad(230, { radius: 14, line: 'rgba(60,60,67,0.3)', sigW: 290 })}</div>
          <div className="flex items-center justify-between" style={{ padding: '2px 20px 0' }}>
            <T m="type-instead" style={{ fontSize: 17, color: accent }}>Type Instead</T>
            <T style={{ fontSize: 17, color: empty ? 'rgba(60,60,67,0.3)' : accent }}>Clear</T>
          </div>
          <div className="flex flex-col" style={{ padding: '6px 16px 0' }}><div className="flex flex-col overflow-hidden" style={{ borderRadius: 12, background: '#fff' }}>
            <div className="flex items-center" style={{ height: 44, padding: '0 16px', gap: 12 }}>
              <T style={{ flex: 1, fontSize: 17 }}>Save to Signatures</T>
              <span className="relative shrink-0" style={{ width: 51, height: 31, borderRadius: 16, background: IGREEN }}><span className="absolute" style={{ top: 2, left: 22, width: 27, height: 27, borderRadius: 14, background: '#fff', boxShadow: '0 3px 8px rgba(0,0,0,0.15)' }} /></span>
            </div>
          </div></div>
          <span data-m="consent" style={{ fontSize: 13, lineHeight: '18px', color: ISUB, padding: '0 32px' }}>{consent}</span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-glass') {
    const inks = ['#000000', ink, '#c0392b'];
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, W, { height: 640, borderRadius: 44, background: '#fbfbfd' })}>
        <div className="absolute inset-0" style={{ background: 'repeating-linear-gradient(0deg, transparent 0 31px, rgba(0,0,0,0.035) 31px 32px)' }} />
        <div className="relative flex flex-col"><IosStatus /></div>
        <div className="relative flex items-center justify-between" style={{ padding: '4px 14px 0' }}>
          <span className="flex items-center justify-center" style={{ width: 44, height: 44, borderRadius: 22, ...GLASS }}><Ic name="X" size={20} /></span>
          <span className="flex flex-col items-center" style={{ height: 44, padding: '0 18px', justifyContent: 'center', borderRadius: 22, ...GLASS }}>
            <T style={{ fontSize: 15, fontWeight: 600 }}>{str(spec, 'title', 'Sign Agreement')}</T>
          </span>
          <span className="flex items-center justify-center" style={{ width: 44, height: 44, borderRadius: 22, background: accent, color: '#fff', boxShadow: `inset 0 1px 0 rgba(255,255,255,0.4), 0 6px 16px ${alpha(accent, 0.35)}` }}><Ic name="Check" size={20} strokeWidth={2.6} /></span>
        </div>
        <div className="relative flex flex-1 flex-col items-center justify-center" data-m="pad" style={{ gap: 6, padding: '0 24px' }}>
          {!empty && <Signature color={ink} width={310} height={103} underline={false} />}
          <span className="flex w-full items-end" style={{ gap: 8 }}>
            <T style={{ fontSize: 18, color: 'rgba(60,60,67,0.4)' }}>×</T>
            <span className="flex-1" style={{ height: 1, background: 'rgba(60,60,67,0.25)' }} />
          </span>
          <T style={{ fontSize: 13, color: ISUB }}>{name} · Oct 27, 2026</T>
        </div>
        <div className="relative flex justify-center" style={{ paddingBottom: 14 }}>
          <div className="flex items-center" style={{ height: 56, padding: '0 8px', gap: 6, borderRadius: 28, ...GLASS }}>
            {['Undo2', 'Redo2'].map((ic) => <span key={ic} className="flex items-center justify-center" style={{ width: 40, height: 40, borderRadius: 20 }}><Ic name={ic} size={20} /></span>)}
            <span style={{ width: 1, height: 24, background: ISEP }} />
            <span className="flex items-center" style={{ gap: 8, padding: '0 6px' }}>
              {inks.map((c, i) => <span key={c} style={{ width: 24, height: 24, borderRadius: 12, background: c, boxShadow: i === 1 ? `0 0 0 2px #fff, 0 0 0 4px ${c}` : 'inset 0 0 0 1px rgba(0,0,0,0.1)' }} />)}
            </span>
            <span style={{ width: 1, height: 24, background: ISEP }} />
            <span className="flex items-center" style={{ height: 40, padding: '0 12px', gap: 6 }}><Ic name="Type" size={18} /><T style={{ fontSize: 15, fontWeight: 500 }}>Type</T></span>
          </div>
        </div>
        <span data-m="consent" className="relative" style={{ fontSize: 12, lineHeight: '16px', color: ISUB, padding: '0 32px 26px', textAlign: 'center' }}>{consent}</span>
      </div>
    );
  }

  if (kind === 'ios-markup') {
    const saved = num(spec, 'saved', 2);
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, W, { height: 640, borderRadius: 44, background: '#e5e5ea' })}>
        <IosStatus />
        <div className="flex items-center justify-between" style={{ height: 44, padding: '0 16px', color: accent }}>
          <T style={{ fontSize: 17, fontWeight: 600 }}>Done</T>
          <T style={{ fontSize: 15, fontWeight: 600, color: '#000' }}>Lease_2026.pdf</T>
          <Ic name="Share" size={20} />
        </div>
        <div className="flex flex-col" style={{ padding: '10px 18px' }}>
          <div className="flex flex-col" style={{ padding: 18, gap: 9, borderRadius: 4, background: '#fff', boxShadow: '0 2px 10px rgba(0,0,0,0.12)', height: 360 }}>
            <T style={{ fontSize: 12, fontWeight: 700, letterSpacing: 0.4, color: '#1c1c1e' }}>{doc.toUpperCase()}</T>
            {[100, 92, 96, 70, 100, 88, 94, 60].map((w, i) => <span key={i} style={{ height: 5, width: `${w}%`, borderRadius: 3, background: '#e5e5ea' }} />)}
            <span className="flex-1" />
            <span className="flex items-end" style={{ gap: 8 }}>
              <T style={{ fontSize: 11, color: ISUB, width: 56 }}>Landlord</T>
              <span className="relative flex flex-1 items-end justify-center" style={{ height: 30, boxShadow: 'inset 0 -1px 0 #c7c7cc' }}><Signature color="#000" width={90} height={30} underline={false} stroke={2} /></span>
            </span>
            <span className="flex items-end" style={{ gap: 8 }}>
              <T style={{ fontSize: 11, color: ISUB, width: 56 }}>Tenant</T>
              <span className="relative flex flex-1" style={{ height: 30, boxShadow: 'inset 0 -1px 0 #c7c7cc', background: alpha(accent, 0.08), borderRadius: '4px 4px 0 0', outline: `1.5px dashed ${accent}`, outlineOffset: 2 }} />
            </span>
          </div>
        </div>
        <div data-m="pad" className="absolute flex flex-col overflow-hidden" style={{ right: 20, bottom: 78, width: 250, borderRadius: 16, background: 'rgba(250,250,252,0.86)', backdropFilter: 'blur(20px) saturate(180%)', boxShadow: '0 10px 30px rgba(0,0,0,0.22)' }}>
          {Array.from({ length: saved }, (_, i) => (
            <div key={i} className="relative flex items-center justify-center" style={{ height: 64, background: i === 0 ? alpha(accent, 0.08) : undefined }}>
              <Signature color={i === 0 ? ink : '#000'} width={150} height={50} underline={false} />
              <span className="absolute" style={{ left: 0, right: 0, bottom: 0, height: 0.5, background: ISEP }} />
            </div>
          ))}
          <div className="relative flex items-center" style={{ height: 44, padding: '0 16px', gap: 10 }}>
            <T style={{ flex: 1, fontSize: 17 }}>Add or Remove Signature</T>
            <span className="absolute" style={{ left: 0, right: 0, bottom: 0, height: 0.5, background: ISEP }} />
          </div>
          <div className="flex items-center" style={{ height: 44, padding: '0 16px', color: accent }}><T m="type-instead" style={{ fontSize: 17 }}>Type Signature</T></div>
        </div>
        <div className="absolute flex items-center justify-around" style={{ left: 16, right: 16, bottom: 18, height: 50, borderRadius: 25, ...GLASS }}>
          {['PenLine', 'Highlighter', 'Type', 'Signature', 'CirclePlus'].map((ic) => <span key={ic} className="flex items-center justify-center" style={{ width: 38, height: 38, borderRadius: 19, background: ic === 'Signature' ? alpha(accent, 0.15) : undefined, color: ic === 'Signature' ? accent : '#1c1c1e' }}><Ic name={ic} size={19} /></span>)}
        </div>
      </div>
    );
  }

  if (kind === 'm3-dialog' || kind === 'm3-typed') {
    const typed = kind === 'm3-typed';
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { height: 620, borderRadius: 28, background: SURF, color: ON })}>
        <M3Status />
        <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 4 }}>
          <span className="flex items-center justify-center" style={{ width: 48, height: 48 }}><Ic name="X" size={24} /></span>
          <T style={{ flex: 1, fontSize: 22 }}>Sign document</T>
          <span className="flex items-center" style={{ height: 40, padding: '0 16px', borderRadius: 20, background: empty ? alpha(ON, 0.12) : accent, color: empty ? alpha(ON, 0.38) : '#fff' }}><T style={{ fontSize: 14, fontWeight: 500 }}>Done</T></span>
          <span style={{ width: 8 }} />
        </div>
        <div className="flex flex-col" style={{ padding: '0 24px', gap: 14 }}>
          <span className="flex items-center" style={{ gap: 8, color: ONV }}><Ic name="FileText" size={16} /><T style={{ fontSize: 14 }}>{doc}</T></span>
          <div className="flex overflow-hidden" style={{ borderRadius: 20, boxShadow: `inset 0 0 0 1px ${OUT}` }}>
            {['Draw', 'Type'].map((t, i) => {
              const on = typed ? i === 1 : i === 0;
              return (
                <span key={t} className="flex flex-1 items-center justify-center" style={{ height: 40, gap: 6, background: on ? alpha(accent, 0.14) : undefined, color: on ? accent : ON, boxShadow: i ? `inset 1px 0 0 ${OUT}` : undefined }}>
                  {on && <Ic name="Check" size={18} />}
                  <T style={{ fontSize: 14, fontWeight: 500 }}>{t}</T>
                </span>
              );
            })}
          </div>
          {typed ? (
            <div className="flex flex-col" style={{ gap: 14 }}>
              <div className="relative" style={{ height: 56 }}>
                <div className="flex h-full items-center" style={{ padding: '0 16px', gap: 1, borderRadius: 4, border: `2px solid ${accent}`, boxSizing: 'border-box' }}><T style={{ fontSize: 16 }}>{name}</T><Caret color={accent} h={20} /></div>
                <span className="absolute flex" style={{ left: 10, top: -8, padding: '0 4px', background: SURF }}><T style={{ fontSize: 12, color: accent }}>Full name</T></span>
              </div>
              <div data-m="pad" className="flex flex-col items-center justify-center" style={{ height: 130, gap: 2, borderRadius: 16, background: SC }}>
                <T style={{ fontFamily: SCRIPT_FONTS[fontSel % SCRIPT_FONTS.length], fontSize: 40, color: ink }}>{name}</T>
                <span style={{ width: '70%', height: 1, background: OUTV }} />
              </div>
              <div className="flex" style={{ gap: 8 }}>
                {['Classic', 'Flowing', 'Bold'].map((f, i) => (
                  <span key={f} className="flex items-center" style={{ height: 32, padding: i === fontSel ? '0 12px 0 8px' : '0 12px', gap: 6, borderRadius: 8, boxShadow: i === fontSel ? 'none' : `inset 0 0 0 1px ${OUTV}`, background: i === fontSel ? alpha(accent, 0.14) : undefined, color: i === fontSel ? accent : ONV }}>{i === fontSel && <Ic name="Check" size={16} />}<T style={{ fontSize: 14, fontWeight: 500 }}>{f}</T></span>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col" style={{ gap: 4 }}>
              {pad(230, { bg: SC, radius: 16, line: OUT, sigW: 290 })}
              <div className="flex items-center justify-between">
                <span className="flex items-center" style={{ height: 40, color: accent }}><T m="type-instead" style={{ fontSize: 14, fontWeight: 500 }}>Type instead</T></span>
                <span className="flex" style={{ gap: 4 }}>
                  {['Undo2', 'Eraser'].map((ic) => <span key={ic} className="flex items-center justify-center" style={{ width: 40, height: 40, borderRadius: 20, color: ONV }}><Ic name={ic} size={22} /></span>)}
                </span>
              </div>
            </div>
          )}
          <label data-m="consent" className="flex items-start" style={{ gap: 14 }}>
            <span className="flex shrink-0 items-center justify-center" style={{ width: 18, height: 18, borderRadius: 2, background: accent, color: '#fff' }}><Ic name="Check" size={14} strokeWidth={3.5} /></span>
            <span style={{ fontSize: 14, lineHeight: '20px', color: ONV }}>{consent}</span>
          </label>
        </div>
      </div>
    );
  }

  // m3-expressive
  return (
    <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, W, { borderRadius: 28, background: SURF, color: ON })}>
      <M3Status />
      <div className="flex flex-col" style={{ padding: '12px 20px 20px', gap: 16 }}>
        <div className="flex flex-col" style={{ gap: 6 }}>
          <span className="flex items-center" style={{ gap: 6, color: accent }}><Ic name="FileSignature" size={16} /><T style={{ fontSize: 14, fontWeight: 500 }}>{doc}</T></span>
          <T style={{ fontSize: 32, lineHeight: '40px', fontWeight: 500, letterSpacing: -0.4 }}>Add your signature</T>
        </div>
        <div className="relative flex flex-col">
          {pad(210, { bg: alpha(accent, 0.12), radius: 32, line: alpha(accent, 0.45), sigW: 290 })}
          <span className="absolute flex" style={{ right: 12, top: 12, gap: 8 }}>
            {['Undo2', 'Eraser'].map((ic, i) => <span key={ic} className="flex items-center justify-center" style={{ width: 44, height: 44, borderRadius: i ? 14 : 22, background: SURF, color: accent }}><Ic name={ic} size={20} /></span>)}
          </span>
        </div>
        <span data-m="consent" style={{ fontSize: 13, lineHeight: '18px', color: ONV }}>{consent}</span>
        <div className="flex items-center" style={{ gap: 10 }}>
          <span data-m="type-instead" className="flex items-center" style={{ height: 56, padding: '0 20px', gap: 8, borderRadius: 16, background: alpha(accent, 0.14), color: accent }}><Ic name="Type" size={20} /><T style={{ fontSize: 16, fontWeight: 500 }}>Type</T></span>
          <span className="flex flex-1 items-center justify-center" style={{ height: 56, gap: 8, borderRadius: 28, background: accent, color: '#fff' }}><Ic name="Signature" size={20} /><T style={{ fontSize: 16, fontWeight: 500 }}>Sign &amp; submit</T></span>
        </div>
      </div>
    </div>
  );
}

export const RENDERERS_B03: Record<string, ComponentType<RenderProps>> = {
  'otp-input': OtpInputR,
  'password-field': PasswordFieldR,
  'phone-input': PhoneInputR,
  'address-input': AddressInputR,
  combobox: ComboboxR,
  'multi-select': MultiSelectR,
  'file-upload': FileUploadR,
  textarea: TextareaR,
  'amount-input': AmountInputR,
  'signature-pad': SignaturePadR,
};

