/**
 * Batch 05 — commerce: product card, pricing table, cart item, order summary, payment methods,
 * promo code, order tracking, review summary, variant selector and add to bag. Each renderer
 * switches on `spec.kind`; web kinds are plain names, iOS kinds start with `ios-`, Android kinds
 * with `m3-`. Products are drawn as SVG "studio shots" (no external images) and every brand is
 * fictional — card networks are drawn as neutral labelled tiles, never real logos.
 */
import type { ComponentType, CSSProperties, ReactNode } from 'react';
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
const BODY = '#344054';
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
const SCL = '#f7f2fa';
const SCH = '#ece6f0';
const SEC = '#e8def8';
const ONSEC = '#1d192b';
const OUT = '#79747e';
const OUTV = '#cac4d0';
const PC = '#eaddff';
const ONPC = '#21005d';
const ERR = '#b3261e';
const ERRC = '#f9dedc';

const root = (platform: Platform, width: number, extra: CSSProperties = {}): CSSProperties => ({ width, fontFamily: PLATFORM_FONT[platform], ...extra });

/** iOS 26 Liquid Glass material. */
const GLASS: CSSProperties = {
  background: 'rgba(255,255,255,0.62)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6), 0 0 0 0.5px rgba(0,0,0,0.06), 0 8px 28px rgba(0,0,0,0.12)',
};
const GLASS_DARK: CSSProperties = {
  background: 'rgba(40,40,46,0.55)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18), 0 0 0 0.5px rgba(255,255,255,0.08), 0 8px 28px rgba(0,0,0,0.3)',
};
/** Soft aurora / mesh gradient backdrop. */
const aurora = (a = '#ffd6e8', b = '#c7d2fe', c = '#bbf7d0', base = '#f8fafc') =>
  `radial-gradient(at 12% 8%, ${a} 0, transparent 52%), radial-gradient(at 88% 4%, ${b} 0, transparent 50%), radial-gradient(at 60% 100%, ${c} 0, transparent 55%), ${base}`;

const nowrap: CSSProperties = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };

/* ------------------------------------------------------------------ */
/* Shared: product studio shots                                        */
/* ------------------------------------------------------------------ */

const ART_TINT: Record<string, [string, string]> = {
  sneaker: ['#ff5a36', '#fde8df'],
  headphones: ['#2b2d42', '#e7e9f2'],
  bottle: ['#2f9e77', '#dff3ea'],
  hoodie: ['#8b7cf6', '#ece9fe'],
  watch: ['#f97316', '#fff1e6'],
  tote: ['#e9d8b4', '#f6efe2'],
  candle: ['#c9a27e', '#f5ece3'],
  sunglasses: ['#1f2937', '#fde7c7'],
  serum: ['#f2b8a2', '#fdf0ea'],
  mug: ['#3b82f6', '#e5efff'],
  earbuds: ['#ffffff', '#e9eef5'],
  jacket: ['#14532d', '#e3efe6'],
};

/** Draw a product. kind: sneaker · headphones · bottle · hoodie · watch · tote · candle · sunglasses · serum · mug · earbuds · jacket, optionally `kind:#tint:#backdrop`. */
function ArtSvg({ item, c }: { item: string; c: string }) {
  const dk = 'rgba(0,0,0,0.18)';
  const hi = (x: number, y: number, w: number, h: number) => <rect x={x} y={y} width={w} height={h} rx={w / 2} fill="#fff" opacity="0.32" />;
  switch (item) {
    case 'sneaker':
      return (
        <>
          <path d="M28 136 C28 126 34 121 44 119 L84 111 C96 99 104 84 112 78 C118 74 126 76 130 82 C138 94 150 103 166 109 C178 113 182 123 180 133 L180 140 L28 140Z" fill={c} />
          <path d="M84 111 C96 99 104 84 112 78 L120 92 C110 100 100 110 92 118Z" fill={dk} />
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={96 + i * 6} y1={108 - i * 7} x2={108 + i * 6} y2={114 - i * 7} stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
          ))}
          <path d="M64 132 C96 122 128 112 166 120" stroke="#fff" strokeWidth="6" opacity="0.9" fill="none" strokeLinecap="round" />
          <path d="M166 109 C176 112 180 120 180 128" stroke={dk} strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M24 140 L184 140 L184 148 C184 154 180 157 174 157 L32 157 C27 157 24 153 24 148Z" fill="#fafafa" stroke="rgba(0,0,0,0.08)" />
          <rect x="24" y="149" width="160" height="3" fill="rgba(0,0,0,0.07)" />
          {hi(48, 124, 26, 5)}
        </>
      );
    case 'headphones':
      return (
        <>
          <path d="M50 116 C50 52 150 52 150 116" stroke={c} strokeWidth="13" fill="none" strokeLinecap="round" />
          <path d="M60 104 C62 66 138 66 140 104" stroke={dk} strokeWidth="4" fill="none" />
          <rect x="32" y="100" width="36" height="62" rx="17" fill={c} />
          <rect x="132" y="100" width="36" height="62" rx="17" fill={c} />
          <rect x="60" y="106" width="15" height="50" rx="7.5" fill="rgba(0,0,0,0.3)" />
          <rect x="125" y="106" width="15" height="50" rx="7.5" fill="rgba(0,0,0,0.3)" />
          {hi(38, 108, 6, 34)}
          {hi(138, 108, 6, 34)}
        </>
      );
    case 'bottle':
      return (
        <>
          <path d="M88 40 C88 24 112 24 112 40" stroke="#1f2937" strokeWidth="5" fill="none" />
          <rect x="80" y="36" width="40" height="24" rx="7" fill="#1f2937" />
          <rect x="84" y="58" width="32" height="10" fill="#d0d5dd" />
          <rect x="68" y="66" width="64" height="110" rx="20" fill={c} />
          <rect x="68" y="122" width="64" height="16" fill={dk} opacity="0.5" />
          <circle cx="100" cy="100" r="7" fill="#fff" opacity="0.85" />
          {hi(76, 76, 8, 88)}
        </>
      );
    case 'hoodie':
      return (
        <>
          <path d="M62 58 L84 48 C90 60 110 60 116 48 L138 58 L172 100 L156 116 L142 102 L142 170 L58 170 L58 102 L44 116 L28 100 Z" fill={c} />
          <path d="M84 48 C84 30 116 30 116 48 C110 60 90 60 84 48Z" fill={dk} />
          <path d="M74 130 L126 130 L132 154 L68 154Z" fill="rgba(0,0,0,0.1)" />
          <line x1="94" y1="60" x2="92" y2="86" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="106" y1="60" x2="108" y2="86" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="58" y="162" width="84" height="8" fill="rgba(0,0,0,0.12)" />
          {hi(66, 72, 7, 60)}
        </>
      );
    case 'jacket':
      return (
        <>
          <path d="M64 54 L86 46 L100 60 L114 46 L136 54 L170 108 L154 120 L142 104 L142 170 L58 170 L58 104 L46 120 L30 108 Z" fill={c} />
          <line x1="100" y1="60" x2="100" y2="170" stroke="#d0d5dd" strokeWidth="2.5" />
          <path d="M86 46 L100 60 L92 76 L80 58Z" fill={dk} />
          <path d="M114 46 L100 60 L108 76 L120 58Z" fill={dk} />
          <rect x="70" y="120" width="20" height="4" rx="2" fill={dk} />
          <rect x="110" y="120" width="20" height="4" rx="2" fill={dk} />
          {hi(66, 70, 7, 70)}
        </>
      );
    case 'watch':
      return (
        <>
          <rect x="80" y="22" width="40" height="156" rx="12" fill={c} />
          <rect x="66" y="60" width="68" height="80" rx="21" fill="#1c1c1e" />
          <rect x="71" y="65" width="58" height="70" rx="17" fill="#050505" />
          <circle cx="100" cy="100" r="22" stroke="#2a2a2e" strokeWidth="5" fill="none" />
          <circle cx="100" cy="100" r="22" stroke={c === '#ffffff' ? '#30d158' : c} strokeWidth="5" fill="none" strokeDasharray="100 200" strokeLinecap="round" transform="rotate(-90 100 100)" />
          <text x="100" y="105" textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff" fontFamily="system-ui">10:09</text>
          <rect x="133" y="86" width="5" height="16" rx="2" fill="#3a3a3c" />
        </>
      );
    case 'tote':
      return (
        <>
          <path d="M76 84 C76 44 124 44 124 84" stroke="#7c5a35" strokeWidth="6" fill="none" />
          <path d="M54 82 L146 82 L156 172 L44 172Z" fill={c} />
          <rect x="54" y="82" width="92" height="8" fill="rgba(0,0,0,0.1)" />
          <circle cx="100" cy="128" r="16" fill="none" stroke="#7c5a35" strokeWidth="3" />
          <path d="M92 128 L100 120 L108 128 L100 136Z" fill="#7c5a35" />
        </>
      );
    case 'candle':
      return (
        <>
          <path d="M100 52 C109 66 109 77 100 84 C91 77 91 66 100 52Z" fill="#ffb648" />
          <path d="M100 64 C104 71 104 77 100 81 C96 77 96 71 100 64Z" fill="#fff3c4" />
          <circle cx="100" cy="70" r="22" fill="#ffcc66" opacity="0.18" />
          <line x1="100" y1="84" x2="100" y2="94" stroke="#333" strokeWidth="2" />
          <rect x="60" y="88" width="80" height="84" rx="12" fill={c} />
          <rect x="60" y="88" width="80" height="14" rx="7" fill="rgba(255,255,255,0.35)" />
          <rect x="72" y="118" width="56" height="34" rx="3" fill="#fffaf2" />
          <rect x="82" y="128" width="36" height="4" rx="2" fill="#5b4636" />
          <rect x="88" y="137" width="24" height="3" rx="1.5" fill="#a08b78" />
        </>
      );
    case 'sunglasses':
      return (
        <>
          <path d="M26 90 L174 90" stroke="#1f2937" strokeWidth="6" strokeLinecap="round" />
          <rect x="32" y="88" width="60" height="44" rx="19" fill={c} stroke="#1f2937" strokeWidth="4" />
          <rect x="108" y="88" width="60" height="44" rx="19" fill={c} stroke="#1f2937" strokeWidth="4" />
          <path d="M92 100 C96 93 104 93 108 100" stroke="#1f2937" strokeWidth="5" fill="none" />
          <path d="M42 98 L60 98" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.5" />
          <path d="M118 98 L136 98" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.5" />
        </>
      );
    case 'serum':
      return (
        <>
          <rect x="88" y="28" width="24" height="32" rx="12" fill="#1f2937" />
          <rect x="82" y="58" width="36" height="16" rx="3" fill="#d4b483" />
          <rect x="68" y="72" width="64" height="102" rx="16" fill={c} />
          <rect x="72" y="118" width="56" height="52" rx="12" fill="rgba(255,255,255,0.22)" />
          <rect x="78" y="90" width="44" height="40" rx="4" fill="#fff" opacity="0.88" />
          <rect x="86" y="100" width="28" height="4" rx="2" fill="#5b4636" />
          <rect x="90" y="110" width="20" height="3" rx="1.5" fill="#a08b78" />
          {hi(72, 80, 5, 40)}
        </>
      );
    case 'mug':
      return (
        <>
          <path d="M84 40 C78 48 90 52 84 60 M100 36 C94 46 106 50 100 60" stroke="#98a2b3" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.7" />
          <path d="M138 92 C166 92 166 142 138 142" stroke={c} strokeWidth="13" fill="none" />
          <rect x="54" y="70" width="86" height="100" rx="13" fill={c} />
          <ellipse cx="97" cy="72" rx="43" ry="6" fill="rgba(0,0,0,0.22)" />
          {hi(62, 82, 8, 70)}
        </>
      );
    case 'earbuds':
      return (
        <>
          <rect x="52" y="66" width="96" height="92" rx="36" fill={c} stroke="rgba(0,0,0,0.08)" />
          <path d="M52 100 L148 100" stroke="rgba(0,0,0,0.1)" strokeWidth="2" />
          <circle cx="100" cy="122" r="3" fill="#30d158" />
          <rect x="62" y="72" width="76" height="12" rx="6" fill="#fff" opacity="0.5" />
        </>
      );
    default:
      return <rect x="60" y="60" width="80" height="100" rx="14" fill={c} />;
  }
}

export function Art({ kind, style, children, m, plain }: { kind: string; style?: CSSProperties; children?: ReactNode; m?: string; plain?: boolean }) {
  const [item, tint, bg] = kind.split(':');
  const [t0, b0] = ART_TINT[item] ?? ['#98a2b3', '#f2f4f7'];
  const c = tint || t0;
  const back = bg || b0;
  return (
    <div data-m={m} className="relative overflow-hidden" style={{ background: plain ? 'transparent' : `radial-gradient(120% 90% at 50% 30%, #ffffff 0%, ${back} 70%)`, ...style }}>
      <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid meet" className="absolute" style={{ inset: 0, width: '100%', height: '100%' }} aria-hidden>
        <ellipse cx="100" cy="176" rx="62" ry="7" fill="rgba(0,0,0,0.12)" />
        <ArtSvg item={item} c={c} />
      </svg>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shared bits                                                          */
/* ------------------------------------------------------------------ */

function Stars({ value, size, color = '#f59e0b', empty = '#e4e7ec', gap = 2 }: { value: number; size: number; color?: string; empty?: string; gap?: number }) {
  return (
    <span className="inline-flex items-center" style={{ gap }}>
      {Array.from({ length: 5 }, (_, i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        return (
          <span key={i} className="relative inline-grid" style={{ width: size, height: size }}>
            <Icon name="Star" size={size} color="transparent" fill={empty} strokeWidth={0} />
            {fill > 0 && (
              <span className="absolute overflow-hidden" style={{ inset: 0, width: `${fill * 100}%` }}>
                <Icon name="Star" size={size} color={color} fill={color} strokeWidth={0} />
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

function Price({ now, was, size = 15, color = INK, sale = '#d92d20', weight = 600, wasColor = SUB }: { now: string; was?: string; size?: number; color?: string; sale?: string; weight?: number; wasColor?: string }) {
  return (
    <span className="inline-flex items-baseline" style={{ gap: 6, whiteSpace: 'nowrap' }}>
      <span style={{ fontSize: size, fontWeight: weight, color: was ? sale : color, fontVariantNumeric: 'tabular-nums' }}>{now}</span>
      {was && <span style={{ fontSize: size * 0.82, color: wasColor, textDecoration: 'line-through' }}>{was}</span>}
    </span>
  );
}

function Swatches({ colors, sel = 0, size = 14, ring = INK, gap = 6, more }: { colors: string[]; sel?: number; size?: number; ring?: string; gap?: number; more?: string }) {
  return (
    <span className="inline-flex items-center" style={{ gap }}>
      {colors.map((c, i) => (
        <span key={i} style={{ width: size, height: size, borderRadius: size, background: c, boxShadow: i === sel ? `0 0 0 2px #fff, 0 0 0 3.5px ${ring}` : 'inset 0 0 0 1px rgba(0,0,0,0.12)' }} />
      ))}
      {more && <span style={{ fontSize: 12, color: SUB, marginLeft: 2 }}>{more}</span>}
    </span>
  );
}

/** Generic card-network tile (never a real logo): a coloured chip with a plain-text label. */
function CardMark({ brand, w = 38, h = 26 }: { brand: string; w?: number; h?: number }) {
  const b = brand.toLowerCase();
  const map: Record<string, [string, string, string]> = {
    visa: ['#1a2b6d', '#fff', 'VISA'],
    mastercard: ['#1c1c1e', '#fff', 'MC'],
    mc: ['#1c1c1e', '#fff', 'MC'],
    amex: ['#2e77bb', '#fff', 'AMEX'],
    rupay: ['#ffffff', '#0b5394', 'RuPay'],
    discover: ['#fff4e8', '#c2410c', 'DISC'],
    upi: ['#ffffff', '#3d3d3d', 'UPI'],
  };
  const [bg, fg, label] = map[b] ?? ['#f2f4f7', '#344054', brand.slice(0, 4).toUpperCase()];
  return (
    <span className="inline-grid shrink-0 place-items-center" style={{ width: w, height: h, borderRadius: 5, background: bg, color: fg, fontSize: label.length > 4 ? 8.5 : 10, fontWeight: 800, letterSpacing: 0.4, fontStyle: b === 'visa' ? 'italic' : 'normal', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.1)', fontFamily: 'system-ui, sans-serif' }}>
      {label}
    </span>
  );
}

/** Wallet marks: Apple Pay / Google Pay use the sign-in brand glyphs plus a plain "Pay" wordmark. */
function WalletMark({ kind, h = 26 }: { kind: 'apple' | 'google'; h?: number }) {
  return kind === 'apple' ? (
    <span className="inline-flex shrink-0 items-center justify-center" style={{ height: h, width: h * 1.6, borderRadius: 5, background: '#000', color: '#fff', gap: 1, fontSize: h * 0.48, fontWeight: 600, fontFamily: '-apple-system, system-ui' }}>
      <span style={{ marginTop: -2 }}>
        <Icon name="Apple" size={h * 0.46} />
      </span>
      Pay
    </span>
  ) : (
    <span className="inline-flex shrink-0 items-center justify-center" style={{ height: h, width: h * 1.6, borderRadius: 5, background: '#fff', color: '#3c4043', gap: 3, fontSize: h * 0.46, fontWeight: 500, boxShadow: 'inset 0 0 0 1px #dadce0', fontFamily: 'Roboto, system-ui' }}>
      <Icon name="Google" size={h * 0.42} />
      Pay
    </span>
  );
}

/** Fictional express-checkout brand (Shop Pay-like): "hop" wordmark + Pay. */
function HopPay({ h = 44, radius = 8, label }: { h?: number; radius?: number; label?: string }) {
  return (
    <span data-m="express" className="flex items-center justify-center" style={{ height: h, borderRadius: radius, background: '#5b3df5', color: '#fff', gap: 6, fontWeight: 700, fontSize: h * 0.36 }}>
      {label && <span style={{ fontWeight: 500, opacity: 0.9 }}>{label}</span>}
      <span className="inline-flex items-center" style={{ gap: 2, letterSpacing: -0.3 }}>
        <Icon name="Zap" size={h * 0.36} fill="#fff" strokeWidth={0} />
        hop
      </span>
      <span style={{ fontSize: h * 0.26, padding: '2px 6px', borderRadius: 4, background: 'rgba(255,255,255,0.22)', fontWeight: 700 }}>Pay</span>
    </span>
  );
}

function Stepper({ qty, h = 32, radius = 8, border = '#d0d5dd', color = INK, bg = '#fff', minusTrash }: { qty: number; h?: number; radius?: number; border?: string; color?: string; bg?: string; minusTrash?: boolean }) {
  return (
    <span data-m="stepper" className="inline-flex shrink-0 items-center" style={{ height: h, borderRadius: radius, boxShadow: border === 'none' ? undefined : `inset 0 0 0 1px ${border}`, background: bg, color }}>
      <span className="grid place-items-center" style={{ width: h, height: h, opacity: qty <= 1 && !minusTrash ? 0.4 : 1 }}>
        <Icon name={qty <= 1 && minusTrash ? 'Trash2' : 'Minus'} size={h * 0.45} />
      </span>
      <span style={{ minWidth: 18, textAlign: 'center', fontSize: h * 0.44, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{qty}</span>
      <span className="grid place-items-center" style={{ width: h, height: h }}>
        <Icon name="Plus" size={h * 0.45} />
      </span>
    </span>
  );
}

function IosNav({ title, back, right, accent = IB, large }: { title: string; back?: string; right?: ReactNode; accent?: string; large?: boolean }) {
  return (
    <div className="flex flex-col">
      <div className="relative flex items-center justify-between" style={{ height: 44, padding: '0 8px', fontSize: 17 }}>
        <span className="flex items-center" style={{ color: accent, gap: 2 }}>
          {back !== undefined && <Icon name="ChevronLeft" size={24} strokeWidth={2.4} />}
          {back}
        </span>
        {!large && <span className="absolute" style={{ left: '50%', transform: 'translateX(-50%)', fontWeight: 600, color: '#000', ...nowrap }}>{title}</span>}
        <span className="flex items-center" style={{ color: accent, gap: 16, paddingRight: 8 }}>{right}</span>
      </div>
      {large && <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: 0.4, padding: '2px 16px 8px', color: '#000' }}>{title}</span>}
    </div>
  );
}

function IosRow({ children, last, m, inset = 16, h = 44 }: { children: ReactNode; last?: boolean; m?: string; inset?: number; h?: number }) {
  return (
    <div data-m={m} className="relative flex items-center" style={{ minHeight: h, padding: '0 16px', gap: 12, fontSize: 17, color: '#000' }}>
      {children}
      {!last && <span className="absolute" style={{ left: inset, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
    </div>
  );
}

function IosGroup({ header, footer, children, m }: { header?: string; footer?: ReactNode; children: ReactNode; m?: string }) {
  return (
    <div data-m={m} className="flex flex-col" style={{ gap: 6 }}>
      {header && <span style={{ fontSize: 13, color: ISUB, padding: '0 16px', textTransform: 'uppercase' }}>{header}</span>}
      <div className="flex flex-col overflow-hidden" style={{ borderRadius: 10, background: '#fff' }}>
        {children}
      </div>
      {footer && <span style={{ fontSize: 13, lineHeight: 1.35, color: ISUB, padding: '0 16px' }}>{footer}</span>}
    </div>
  );
}

function M3Top({ title, nav = 'ArrowLeft', actions = [], bg = SURF }: { title: string; nav?: string; actions?: string[]; bg?: string }) {
  return (
    <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 4, background: bg, color: ON }}>
      <span className="grid place-items-center" style={{ width: 48, height: 48 }}>
        <Icon name={nav} size={24} />
      </span>
      <span className="min-w-0 flex-1" style={{ fontSize: 22, ...nowrap }}>{title}</span>
      {actions.map((a) => (
        <span key={a} className="grid place-items-center" style={{ width: 48, height: 48, color: ONV }}>
          <Icon name={a} size={24} />
        </span>
      ))}
    </div>
  );
}

function M3Btn({ children, kind = 'filled', color = P, h = 40, full, style }: { children: ReactNode; kind?: 'filled' | 'tonal' | 'outlined' | 'text'; color?: string; h?: number; full?: boolean; style?: CSSProperties }) {
  const s: CSSProperties =
    kind === 'filled'
      ? { background: color, color: '#fff' }
      : kind === 'tonal'
        ? { background: SEC, color: ONSEC }
        : kind === 'outlined'
          ? { boxShadow: `inset 0 0 0 1px ${OUT}`, color }
          : { color };
  return (
    <span className="inline-flex items-center justify-center" style={{ height: h, padding: '0 24px', borderRadius: h, fontSize: 14, fontWeight: 500, letterSpacing: 0.1, gap: 8, width: full ? '100%' : undefined, whiteSpace: 'nowrap', ...s, ...style }}>
      {children}
    </span>
  );
}

function Heart({ on, size = 32, bg = '#fff', color = '#e11d48', glass, m3 }: { on?: boolean; size?: number; bg?: string; color?: string; glass?: boolean; m3?: boolean }) {
  return (
    <span data-m="wishlist" className="grid place-items-center" style={{ width: size, height: size, borderRadius: size, background: bg, color: on ? color : m3 ? ONV : INK, boxShadow: glass ? GLASS.boxShadow : '0 1px 3px rgba(16,24,40,0.12)', ...(glass ? { ...GLASS, borderRadius: size } : {}) }}>
      <Icon name="Heart" size={size * 0.5} fill={on ? color : 'none'} strokeWidth={2} />
    </span>
  );
}

/** M3 Expressive 'cookie' badge shape (9 scallops). */
function Cookie({ size, color, children }: { size: number; color: string; children?: ReactNode }) {
  const pts: string[] = [];
  const n = 9;
  for (let i = 0; i <= 180; i++) {
    const a = (i / 180) * Math.PI * 2;
    const r = 45 + 5 * Math.cos(n * a);
    pts.push(`${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`);
  }
  return (
    <span className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="absolute" style={{ inset: 0 }} aria-hidden>
        <polygon points={pts.join(' ')} fill={color} />
      </svg>
      <span className="relative">{children}</span>
    </span>
  );
}

/* ================================================================== */
/* 1. Product card                                                     */
/* ================================================================== */

/**
 * kind: tile (single PDP-grid tile) · bento (Bento drop grid) · hero (aurora + oversized type)
 *       ios-grid (2-up shop grid) · ios-glass (Liquid Glass overlay) · ios-list (saved items rows)
 *       m3-grid (2-up cards) · m3-expressive (cookie badge, round shapes) · m3-carousel (peeking row)
 * spec: brands|names|prices|wases|products|badges|reviews| · ratings (comma) · swatches (comma hex) · liked (comma idx)
 */
export function ProductCardR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'tile');
  const names = pipes(spec, 'names');
  const brands = pipes(spec, 'brands');
  const prices = pipes(spec, 'prices');
  const wases = pipes(spec, 'wases');
  const products = pipes(spec, 'products');
  const badges = pipes(spec, 'badges');
  const metas = pipes(spec, 'metas');
  const ratings = nums(spec, 'ratings');
  const reviews = pipes(spec, 'reviews');
  const swatches = list(spec, 'swatches');
  const liked = nums(spec, 'liked');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : INK);
  const title = str(spec, 'title');
  const w = num(spec, 'width', kind.startsWith('ios') || kind.startsWith('m3') ? 350 : kind === 'tile' ? 300 : 440);

  if (kind === 'tile') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { gap: 12, background: '#fff', padding: 0 })}>
        <Art m="image" kind={products[0] ?? 'sneaker'} style={{ height: w * 1.05, borderRadius: num(spec, 'radius', 12) }}>
          {badges[0] && <span data-m="badge" className="absolute" style={{ top: 12, left: 12, padding: '4px 8px', borderRadius: 6, background: INK, color: '#fff', fontSize: 12, fontWeight: 600 }}>{badges[0]}</span>}
          <span className="absolute" style={{ top: 10, right: 10 }}>
            <Heart on={liked.includes(0)} size={34} />
          </span>
          <span className="absolute flex" style={{ left: 12, bottom: 12, gap: 6 }}>
            <span style={{ padding: '4px 8px', borderRadius: 6, background: 'rgba(255,255,255,0.9)', fontSize: 12, fontWeight: 600, color: '#d92d20' }}>{str(spec, 'saleTag', '-25%')}</span>
          </span>
        </Art>
        <div className="flex flex-col" style={{ gap: 4 }}>
          <div className="flex items-center justify-between" style={{ gap: 8 }}>
            <Swatches colors={swatches} sel={0} size={14} more={str(spec, 'moreColors')} />
            <span className="inline-flex items-center" style={{ gap: 4, fontSize: 13, color: SUB }}>
              <Icon name="Star" size={13} fill="#f59e0b" color="#f59e0b" />
              <b style={{ color: INK, fontWeight: 600 }}>{ratings[0]}</b> ({reviews[0]})
            </span>
          </div>
          <span style={{ fontSize: 13, color: SUB, marginTop: 4 }}>{brands[0]}</span>
          <span style={{ fontSize: 15, fontWeight: 500, color: INK, ...nowrap }}>{names[0]}</span>
          <Price now={prices[0]} was={wases[0]} size={15} />
        </div>
      </div>
    );
  }

  if (kind === 'bento') {
    const cell = (i: number, big: boolean) => (
      <div key={i} data-m={big ? 'feature' : 'tile'} className="relative flex flex-col overflow-hidden" style={{ borderRadius: 20, background: '#fff', boxShadow: `0 0 0 1px ${LINE}`, gridRow: big ? 'span 2' : undefined }}>
        <Art kind={products[i] ?? 'sneaker'} style={{ flex: 1, minHeight: big ? 0 : 96 }}>
          {badges[i] && <span className="absolute" style={{ top: 10, left: 10, padding: '3px 8px', borderRadius: 999, background: accent, color: '#fff', fontSize: 11, fontWeight: 700 }}>{badges[i]}</span>}
          <span className="absolute" style={{ top: 8, right: 8 }}>
            <Heart on={liked.includes(i)} size={28} />
          </span>
        </Art>
        <div className="flex flex-col" style={{ padding: big ? '12px 14px 14px' : '8px 12px 10px', gap: 2 }}>
          <span style={{ fontSize: big ? 16 : 13, fontWeight: 600, color: INK, ...nowrap }}>{names[i]}</span>
          <div className="flex items-center justify-between" style={{ gap: 6 }}>
            <Price now={prices[i] ?? ''} was={wases[i] || undefined} size={big ? 15 : 13} />
            {big && <Swatches colors={swatches} size={12} gap={5} />}
          </div>
        </div>
      </div>
    );
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { gap: 12, padding: 16, borderRadius: 24, background: '#f5f5f4' })}>
        <div className="flex items-end justify-between">
          <div className="flex flex-col">
            <span style={{ fontSize: 12, fontWeight: 600, color: accent, textTransform: 'uppercase', letterSpacing: 0.8 }}>{str(spec, 'eyebrow')}</span>
            <span style={{ fontSize: 22, fontWeight: 700, color: INK, letterSpacing: -0.4 }}>{title}</span>
          </div>
          <span className="inline-flex items-center" style={{ fontSize: 13, fontWeight: 600, color: INK, gap: 2 }}>
            Shop all <Icon name="ArrowRight" size={14} />
          </span>
        </div>
        <div data-m="grid" className="grid" style={{ gridTemplateColumns: 'minmax(0, 1.25fr) minmax(0, 1fr)', gridTemplateRows: '150px 150px', gap: 10 }}>
          {cell(0, true)}
          {cell(1, false)}
          {cell(2, false)}
        </div>
      </div>
    );
  }

  if (kind === 'hero') {
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, w, { borderRadius: 28, background: aurora(str(spec, 'meshA', '#ffd3c2'), str(spec, 'meshB', '#ffe8a3'), str(spec, 'meshC', '#c8f1ff'), '#fff7f2'), padding: 24, gap: 6, boxShadow: shadow(spec) })}>
        <div className="flex items-center justify-between">
          <span style={{ padding: '4px 10px', borderRadius: 999, background: INK, color: '#fff', fontSize: 12, fontWeight: 600 }}>{badges[0]}</span>
          <Heart on={liked.includes(0)} size={36} bg="rgba(255,255,255,0.7)" />
        </div>
        <span style={{ fontSize: 13, fontWeight: 600, color: alpha('#101828', 0.6), marginTop: 8 }}>{brands[0]}</span>
        <span data-m="name" style={{ fontSize: 44, lineHeight: 0.98, fontWeight: 800, letterSpacing: -1.6, color: INK }}>{names[0]}</span>
        <Art plain kind={products[0] ?? 'sneaker'} style={{ height: 210, margin: '-8px -12px -10px' }} m="image" />
        <div className="flex items-center justify-between" style={{ gap: 12 }}>
          <div className="flex flex-col" style={{ gap: 6 }}>
            <Price now={prices[0]} was={wases[0]} size={22} weight={700} />
            <span className="inline-flex items-center" style={{ gap: 6, fontSize: 13, color: BODY }}>
              <Stars value={ratings[0] ?? 4.7} size={13} color={INK} empty="rgba(16,24,40,0.15)" />
              {ratings[0]} · {reviews[0]} reviews
            </span>
          </div>
          <Swatches colors={swatches} size={18} gap={8} />
        </div>
        <span data-m="cta" className="flex items-center justify-center" style={{ marginTop: 12, height: 48, borderRadius: 999, background: INK, color: '#fff', fontSize: 15, fontWeight: 600, gap: 8 }}>
          <Icon name="ShoppingBag" size={18} /> {str(spec, 'cta', 'Add to bag')}
        </span>
      </div>
    );
  }

  if (kind === 'ios-grid') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#fff', paddingBottom: 16 })}>
        <IosNav title={title} large right={<Icon name="Search" size={22} />} />
        <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 12, padding: '0 16px' }}>
          {[0, 1].map((i) => (
            <div key={i} data-m="card" className="flex flex-col" style={{ gap: 6 }}>
              <Art kind={products[i] ?? 'sneaker'} style={{ height: 190, borderRadius: 12, background: '#f2f2f7' }}>
                {badges[i] && <span className="absolute" style={{ top: 8, left: 8, padding: '2px 7px', borderRadius: 6, background: '#fff', fontSize: 12, fontWeight: 600, color: '#000' }}>{badges[i]}</span>}
                <span className="absolute" style={{ top: 6, right: 6 }}>
                  <Heart on={liked.includes(i)} size={30} color={IRED} />
                </span>
              </Art>
              <span style={{ fontSize: 15, fontWeight: 600, color: '#000', ...nowrap }}>{names[i]}</span>
              <span style={{ fontSize: 13, color: ISUB, marginTop: -4, ...nowrap }}>{metas[i]}</span>
              <Price now={prices[i] ?? ''} was={wases[i] || undefined} size={15} color="#000" sale={IRED} wasColor={ISUB} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'ios-glass') {
    return (
      <div data-m-root className="relative overflow-hidden" style={root(platform, w, { height: num(spec, 'height', 440), borderRadius: 28, boxShadow: '0 20px 40px rgba(0,0,0,0.18)' })}>
        <Art kind={products[0] ?? 'headphones'} style={{ position: 'absolute', inset: 0, background: `radial-gradient(90% 70% at 50% 35%, ${str(spec, 'glow', '#c7d2fe')} 0%, ${str(spec, 'bg', '#6366f1')} 100%)` }} />
        <div className="absolute flex items-center justify-between" style={{ top: 14, left: 14, right: 14 }}>
          <span style={{ ...GLASS, padding: '6px 12px', borderRadius: 999, fontSize: 13, fontWeight: 600, color: '#000' }}>{badges[0]}</span>
          <Heart on={liked.includes(0)} size={40} glass color={IRED} />
        </div>
        <div data-m="glass" className="absolute flex items-center" style={{ ...GLASS, left: 12, right: 12, bottom: 12, padding: '14px 12px 14px 18px', borderRadius: 26, gap: 12 }}>
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
            <span style={{ fontSize: 13, color: ISUB }}>{brands[0]}</span>
            <span style={{ fontSize: 17, fontWeight: 600, color: '#000', ...nowrap }}>{names[0]}</span>
            <div className="flex items-center" style={{ gap: 8, marginTop: 2 }}>
              <Price now={prices[0]} was={wases[0]} size={15} color="#000" sale={IRED} wasColor={ISUB} />
              <Swatches colors={swatches} size={12} gap={5} ring="#000" />
            </div>
          </div>
          <span className="grid shrink-0 place-items-center" style={{ width: 48, height: 48, borderRadius: 24, background: accent, color: '#fff' }}>
            <Icon name="Plus" size={24} strokeWidth={2.4} />
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-list') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: IBG, paddingBottom: 20 })}>
        <IosNav title={title} back="Account" right={<span>Edit</span>} />
        <div style={{ padding: '8px 16px 0' }}>
          <IosGroup footer={str(spec, 'footer')}>
            {names.map((n, i) => (
              <IosRow key={n} last={i === names.length - 1} inset={96} h={96} m="row">
                <Art kind={products[i] ?? 'sneaker'} style={{ width: 68, height: 68, borderRadius: 10, background: '#f2f2f7', flexShrink: 0 }} />
                <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
                  <span style={{ fontSize: 13, color: ISUB }}>{brands[i]}</span>
                  <span style={{ fontSize: 16, fontWeight: 600, ...nowrap }}>{n}</span>
                  <div className="flex items-center" style={{ gap: 6 }}>
                    <Price now={prices[i] ?? ''} was={wases[i] || undefined} size={15} color="#000" sale={IRED} wasColor={ISUB} />
                    {badges[i] && <span style={{ fontSize: 12, fontWeight: 600, color: badges[i].includes('left') ? '#ff9500' : IB }}>{badges[i]}</span>}
                  </div>
                </div>
                <span className="grid shrink-0 place-items-center" style={{ width: 34, height: 34, borderRadius: 17, background: alpha(accent, 0.12), color: accent }}>
                  <Icon name="ShoppingBag" size={17} />
                </span>
              </IosRow>
            ))}
          </IosGroup>
        </div>
      </div>
    );
  }

  if (kind === 'm3-grid') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, paddingBottom: 16 })}>
        <M3Top title={title} actions={['Search', 'ShoppingBag']} />
        <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 8, padding: '0 12px' }}>
          {[0, 1].map((i) => (
            <div key={i} data-m="card" className="flex flex-col overflow-hidden" style={{ borderRadius: 12, background: SCL, boxShadow: `inset 0 0 0 1px ${OUTV}` }}>
              <Art kind={products[i] ?? 'sneaker'} style={{ height: 160 }}>
                {badges[i] && <span className="absolute" style={{ top: 8, left: 8, height: 24, padding: '0 8px', display: 'inline-flex', alignItems: 'center', borderRadius: 8, background: PC, color: ONPC, fontSize: 12, fontWeight: 500 }}>{badges[i]}</span>}
                <span className="absolute" style={{ top: 4, right: 4 }}>
                  <Heart on={liked.includes(i)} size={40} bg="transparent" color={P} m3 />
                </span>
              </Art>
              <div className="flex flex-col" style={{ padding: '10px 12px 12px', gap: 2 }}>
                <span style={{ fontSize: 14, fontWeight: 500, color: ON, ...nowrap }}>{names[i]}</span>
                <span className="inline-flex items-center" style={{ gap: 4, fontSize: 12, color: ONV }}>
                  <Icon name="Star" size={12} fill={ONV} strokeWidth={0} /> {ratings[i]} ({reviews[i]})
                </span>
                <Price now={prices[i] ?? ''} was={wases[i] || undefined} size={16} color={ON} sale={ERR} wasColor={ONV} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'm3-expressive') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 12, gap: 12, borderRadius: 28, background: SC })}>
        <Art m="image" kind={products[0] ?? 'hoodie'} style={{ height: 250, borderRadius: 28, background: str(spec, 'tone', '#e8def8') }}>
          <span className="absolute" style={{ top: 10, left: 10 }}>
            <Cookie size={64} color={str(spec, 'cookie', '#7d5260')}>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{badges[0]}</span>
            </Cookie>
          </span>
          <span className="absolute" style={{ top: 12, right: 12 }}>
            <Heart on={liked.includes(0)} size={48} bg={SURF} color={P} m3 />
          </span>
        </Art>
        <div className="flex flex-col" style={{ padding: '0 8px', gap: 4 }}>
          <span style={{ fontSize: 14, color: ONV }}>{brands[0]}</span>
          <span style={{ fontSize: 24, lineHeight: 1.15, fontWeight: 500, color: ON }}>{names[0]}</span>
          <div className="flex items-center" style={{ gap: 10, marginTop: 4 }}>
            <Price now={prices[0]} was={wases[0]} size={32} weight={600} color={ON} sale={P} wasColor={ONV} />
          </div>
        </div>
        <div className="flex items-center justify-between" style={{ padding: '0 8px 4px' }}>
          <Swatches colors={swatches} size={28} gap={10} ring={P} />
          <span className="inline-flex items-center justify-center" style={{ height: 56, padding: '0 22px', borderRadius: 16, background: P, color: '#fff', gap: 8, fontSize: 16, fontWeight: 500 }}>
            <Icon name="ShoppingBag" size={20} /> Add
          </span>
        </div>
      </div>
    );
  }

  /* m3-carousel */
  return (
    <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, w, { background: SURF, padding: '16px 0', gap: 12 })}>
      <div className="flex items-center justify-between" style={{ padding: '0 16px' }}>
        <span style={{ fontSize: 22, color: ON }}>{title}</span>
        <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, color: ONV }}>
          <Icon name="ArrowRight" size={22} />
        </span>
      </div>
      <div data-m="row" className="flex" style={{ gap: 8, paddingLeft: 16 }}>
        {names.map((n, i) => (
          <div key={n} className="flex shrink-0 flex-col" style={{ width: 142, gap: 6 }}>
            <Art kind={products[i] ?? 'sneaker'} style={{ height: 150, borderRadius: 16 }}>
              {badges[i] && <span className="absolute" style={{ left: 8, bottom: 8, height: 22, padding: '0 8px', display: 'inline-flex', alignItems: 'center', borderRadius: 6, background: ERRC, color: '#410e0b', fontSize: 11, fontWeight: 500 }}>{badges[i]}</span>}
            </Art>
            <span style={{ fontSize: 14, color: ON, ...nowrap }}>{n}</span>
            <Price now={prices[i] ?? ''} was={wases[i] || undefined} size={14} color={ON} sale={ERR} wasColor={ONV} weight={500} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================================================================== */
/* 2. Pricing table                                                    */
/* ================================================================== */

function Check({ color, size = 16, bg }: { color: string; size?: number; bg?: string }) {
  return (
    <span className="grid shrink-0 place-items-center" style={{ width: size, height: size, borderRadius: size, background: bg ?? alpha(color, 0.14), color }}>
      <Icon name="Check" size={size * 0.68} strokeWidth={3} />
    </span>
  );
}

/**
 * kind: three-tier (3 columns + toggle) · mono (monochrome + one vivid accent) · compare (feature matrix)
 *       ios-paywall (aurora + Liquid Glass) · ios-grouped (Settings-style list) · ios-carousel (dark glass paged cards)
 *       m3-plans (segmented button + cards) · m3-expressive (tonal, big type) · m3-list (radio list)
 * spec: plans|, monthly|, yearly|, blurbs|, features| (each `;`-separated), highlight, billing (monthly|yearly), enterprise, save
 */
export function PricingTableR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'three-tier');
  const plans = pipes(spec, 'plans');
  const monthly = pipes(spec, 'monthly');
  const yearly = pipes(spec, 'yearly');
  const blurbs = pipes(spec, 'blurbs');
  const feats = pipes(spec, 'features').map((f) => f.split(';').map((s) => s.trim()).filter(Boolean));
  const hl = num(spec, 'highlight', 1);
  const yearlyOn = str(spec, 'billing', 'yearly') === 'yearly';
  const prices = yearlyOn && yearly.length ? yearly : monthly;
  const per = str(spec, 'per', '/mo');
  const save = str(spec, 'save', 'Save 20%');
  const ent = str(spec, 'enterprise');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#3b5bdb');
  const title = str(spec, 'title');
  const subtitle = str(spec, 'subtitle');
  const cta = pipes(spec, 'ctas');
  const w = num(spec, 'width', kind.startsWith('ios') || kind.startsWith('m3') ? 350 : 480);

  const webToggle = (dark?: boolean) => (
    <span data-m="billing-toggle" className="inline-flex items-center" style={{ padding: 3, borderRadius: 999, background: dark ? 'rgba(255,255,255,0.08)' : '#f2f4f7', gap: 2, fontSize: 13, fontWeight: 600 }}>
      {['Monthly', 'Yearly'].map((t, i) => {
        const on = (i === 1) === yearlyOn;
        return (
          <span key={t} className="inline-flex items-center" style={{ height: 30, padding: '0 12px', borderRadius: 999, gap: 6, background: on ? (dark ? '#fff' : '#fff') : 'transparent', color: on ? INK : dark ? '#a3a3a3' : SUB, boxShadow: on && !dark ? '0 1px 2px rgba(16,24,40,0.1)' : undefined }}>
            {t}
            {i === 1 && <span style={{ fontSize: 11, padding: '1px 6px', borderRadius: 999, background: dark ? accent : alpha('#079455', 0.12), color: dark ? '#0a0a0a' : '#067647' }}>{save}</span>}
          </span>
        );
      })}
    </span>
  );

  if (kind === 'three-tier') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 16, gap: 14, borderRadius: 16, background: '#fcfcfd', boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div className="flex flex-col items-center" style={{ gap: 4, textAlign: 'center' }}>
          <span style={{ fontSize: 20, fontWeight: 700, color: INK, letterSpacing: -0.3 }}>{title}</span>
          <span style={{ fontSize: 13, color: SUB }}>{subtitle}</span>
        </div>
        <div className="flex justify-center">{webToggle()}</div>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8, alignItems: 'stretch' }}>
          {plans.map((p, i) => {
            const on = i === hl;
            return (
              <div key={p} data-m={on ? 'plan-highlight' : 'plan'} className="relative flex flex-col" style={{ padding: '14px 10px 12px', borderRadius: 12, gap: 8, background: on ? '#fff' : '#fff', boxShadow: on ? `0 0 0 2px ${accent}, 0 12px 24px -8px ${alpha(accent, 0.35)}` : `0 0 0 1px ${LINE}` }}>
                {on && <span className="absolute" style={{ top: -10, left: '50%', transform: 'translateX(-50%)', padding: '2px 8px', borderRadius: 999, background: accent, color: '#fff', fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}>Most popular</span>}
                <span style={{ fontSize: 14, fontWeight: 600, color: on ? accent : INK }}>{p}</span>
                <span className="flex items-baseline" style={{ gap: 2 }}>
                  <span style={{ fontSize: 24, fontWeight: 700, color: INK, letterSpacing: -0.6 }}>{prices[i]}</span>
                  <span style={{ fontSize: 11, color: SUB }}>{per}</span>
                </span>
                <span style={{ fontSize: 11.5, lineHeight: 1.35, color: SUB, minHeight: 30 }}>{blurbs[i]}</span>
                <span className="flex items-center justify-center" style={{ height: 32, borderRadius: 8, fontSize: 12.5, fontWeight: 600, background: on ? accent : '#fff', color: on ? '#fff' : INK, boxShadow: on ? undefined : 'inset 0 0 0 1px #d0d5dd', whiteSpace: 'nowrap' }}>{cta[i]}</span>
                <div data-m="features" className="flex flex-col" style={{ gap: 6, marginTop: 2 }}>
                  {(feats[i] ?? []).map((f) => (
                    <span key={f} className="flex items-start" style={{ gap: 5, fontSize: 11.5, lineHeight: 1.3, color: BODY }}>
                      <Icon name="Check" size={12} color={on ? accent : '#079455'} strokeWidth={3} style={{ marginTop: 1, flexShrink: 0 }} />
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        {ent && (
          <div data-m="enterprise" className="flex items-center justify-between" style={{ padding: '10px 12px', borderRadius: 10, background: '#f2f4f7', gap: 10 }}>
            <span className="flex min-w-0 items-center" style={{ gap: 8, fontSize: 13, color: BODY }}>
              <Icon name="Building2" size={16} color={SUB} />
              <span style={nowrap}>{ent}</span>
            </span>
            <span className="inline-flex shrink-0 items-center" style={{ fontSize: 13, fontWeight: 600, color: INK, gap: 2 }}>
              Contact sales <Icon name="ArrowRight" size={14} />
            </span>
          </div>
        )}
      </div>
    );
  }

  if (kind === 'mono') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 22, gap: 14, borderRadius: 20, background: '#0a0a0a', color: '#fafafa', boxShadow: shadow(spec) })}>
        <div className="flex items-center justify-between" style={{ gap: 8 }}>
          <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.5 }}>{title}</span>
          {webToggle(true)}
        </div>
        <div className="flex flex-col" style={{ gap: 8 }}>
          {plans.map((p, i) => {
            const on = i === hl;
            return (
              <div key={p} data-m={on ? 'plan-highlight' : 'plan'} className="flex flex-col" style={{ padding: on ? 16 : '12px 16px', borderRadius: 14, gap: 10, background: on ? '#171717' : 'transparent', boxShadow: on ? `inset 0 0 0 1.5px ${accent}` : 'inset 0 0 0 1px #262626' }}>
                <div className="flex items-center" style={{ gap: 12 }}>
                  <span className="grid shrink-0 place-items-center" style={{ width: 18, height: 18, borderRadius: 9, boxShadow: `inset 0 0 0 ${on ? 5 : 1.5}px ${on ? accent : '#525252'}` }} />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span style={{ fontSize: 15, fontWeight: 600 }}>{p}</span>
                    <span style={{ fontSize: 12.5, color: '#a3a3a3', ...nowrap }}>{blurbs[i]}</span>
                  </div>
                  <span className="flex items-baseline" style={{ gap: 2 }}>
                    <span style={{ fontSize: on ? 28 : 18, fontWeight: 700, letterSpacing: -0.8, color: on ? accent : '#fafafa' }}>{prices[i]}</span>
                    <span style={{ fontSize: 12, color: '#a3a3a3' }}>{per}</span>
                  </span>
                </div>
                {on && (
                  <div data-m="features" className="grid" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '6px 12px', paddingLeft: 30 }}>
                    {(feats[i] ?? []).map((f) => (
                      <span key={f} className="flex items-center" style={{ gap: 6, fontSize: 12.5, color: '#d4d4d4' }}>
                        <Icon name="Check" size={13} color={accent} strokeWidth={3} />
                        <span style={nowrap}>{f}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <span data-m="cta" className="flex items-center justify-center" style={{ height: 46, borderRadius: 12, background: accent, color: '#0a0a0a', fontSize: 15, fontWeight: 700 }}>{cta[hl] ?? 'Continue'}</span>
        {ent && (
          <span className="flex items-center justify-center" style={{ fontSize: 13, color: '#a3a3a3', gap: 6 }}>
            {ent} <span style={{ color: '#fafafa', fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 3 }}>Contact sales</span>
          </span>
        )}
      </div>
    );
  }

  if (kind === 'compare') {
    const rows = pipes(spec, 'rows');
    const cells = pipes(spec, 'cells');
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, w, { borderRadius: 16, background: '#fff', boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div className="flex items-center justify-between" style={{ padding: '14px 16px', borderBottom: `1px solid ${LINE}` }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: INK }}>{title}</span>
          {webToggle()}
        </div>
        <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1.3fr) repeat(3, minmax(0, 1fr))' }}>
          <span />
          {plans.map((p, i) => (
            <div key={p} className="flex flex-col items-center" style={{ padding: '12px 4px', gap: 2, background: i === hl ? alpha(accent, 0.06) : undefined, borderTop: i === hl ? `3px solid ${accent}` : '3px solid transparent' }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: i === hl ? accent : INK }}>{p}</span>
              <span style={{ fontSize: 18, fontWeight: 700, color: INK }}>{prices[i]}</span>
              <span style={{ fontSize: 11, color: SUB }}>{i === 2 && ent ? 'per seat' : per}</span>
            </div>
          ))}
          {rows.map((r, ri) => {
            const vals = (cells[ri] ?? '').split(';').map((s) => s.trim());
            return [
              <span key={r} style={{ padding: '10px 16px', fontSize: 13, color: BODY, borderTop: `1px solid ${LINE}`, ...nowrap }}>{r}</span>,
              ...[0, 1, 2].map((ci) => {
                const v = vals[ci] ?? '';
                return (
                  <span key={`${r}${ci}`} className="grid place-items-center" style={{ padding: '10px 4px', fontSize: 12.5, fontWeight: 500, color: INK, borderTop: `1px solid ${LINE}`, background: ci === hl ? alpha(accent, 0.06) : undefined }}>
                    {v === 'y' ? <Check color={ci === hl ? accent : '#079455'} size={18} /> : v === 'n' ? <span style={{ color: '#d0d5dd' }}>—</span> : v}
                  </span>
                );
              }),
            ];
          })}
          <span style={{ borderTop: `1px solid ${LINE}` }} />
          {plans.map((p, i) => (
            <div key={p} className="flex justify-center" style={{ padding: '12px 6px 14px', borderTop: `1px solid ${LINE}`, background: i === hl ? alpha(accent, 0.06) : undefined }}>
              <span className="flex w-full items-center justify-center" style={{ height: 32, borderRadius: 8, fontSize: 12.5, fontWeight: 600, background: i === hl ? accent : '#fff', color: i === hl ? '#fff' : INK, boxShadow: i === hl ? undefined : 'inset 0 0 0 1px #d0d5dd', whiteSpace: 'nowrap' }}>{cta[i]}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'ios-paywall') {
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, w, { padding: '20px 16px 18px', gap: 14, borderRadius: 32, background: aurora('#ffc9e3', '#c4d4ff', '#d4f7e6', '#f6f4ff') })}>
        <div className="flex justify-end">
          <span className="grid place-items-center" style={{ ...GLASS, width: 30, height: 30, borderRadius: 15, color: ISUB }}>
            <Icon name="X" size={16} strokeWidth={2.6} />
          </span>
        </div>
        <div className="flex flex-col items-center" style={{ gap: 6, textAlign: 'center' }}>
          <span className="grid place-items-center" style={{ width: 56, height: 56, borderRadius: 14, background: `linear-gradient(135deg, ${accent}, #af52de)`, color: '#fff', boxShadow: '0 8px 20px rgba(88,86,214,0.35)' }}>
            <Icon name="Sparkles" size={28} />
          </span>
          <span style={{ fontSize: 28, fontWeight: 700, letterSpacing: 0.2, color: '#000', lineHeight: 1.1 }}>{title}</span>
          <span style={{ fontSize: 15, color: ISUB }}>{subtitle}</span>
        </div>
        <div data-m="features" className="flex flex-col" style={{ gap: 8, padding: '0 8px' }}>
          {(feats[hl] ?? []).map((f) => (
            <span key={f} className="flex items-center" style={{ gap: 10, fontSize: 15, color: '#000' }}>
              <Check color={accent} size={20} /> {f}
            </span>
          ))}
        </div>
        <div className="flex flex-col" style={{ gap: 8 }}>
          {plans.map((p, i) => {
            const on = i === hl;
            return (
              <div key={p} data-m={on ? 'plan-highlight' : 'plan'} className="relative flex items-center" style={{ ...GLASS, padding: '12px 16px', borderRadius: 18, gap: 12, boxShadow: on ? `inset 0 1px 0 rgba(255,255,255,0.6), 0 0 0 2px ${accent}` : GLASS.boxShadow }}>
                <span className="grid shrink-0 place-items-center" style={{ width: 22, height: 22, borderRadius: 11, background: on ? accent : 'transparent', boxShadow: on ? undefined : `inset 0 0 0 1.5px rgba(60,60,67,0.3)`, color: '#fff' }}>
                  {on && <Icon name="Check" size={14} strokeWidth={3} />}
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span style={{ fontSize: 17, fontWeight: 600, color: '#000' }}>{p}</span>
                  <span style={{ fontSize: 13, color: ISUB }}>{blurbs[i]}</span>
                </div>
                <span style={{ fontSize: 17, fontWeight: 600, color: '#000' }}>{monthly[i]}</span>
                {on && save && <span className="absolute" style={{ top: -9, right: 14, padding: '2px 8px', borderRadius: 999, background: accent, color: '#fff', fontSize: 11, fontWeight: 700 }}>{save}</span>}
              </div>
            );
          })}
        </div>
        <span data-m="cta" className="flex items-center justify-center" style={{ height: 52, borderRadius: 26, background: '#000', color: '#fff', fontSize: 17, fontWeight: 600 }}>{cta[0] ?? 'Start free trial'}</span>
        <span style={{ fontSize: 12, color: ISUB, textAlign: 'center' }}>{ent}</span>
      </div>
    );
  }

  if (kind === 'ios-grouped') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: IBG, paddingBottom: 20, gap: 18 })}>
        <IosNav title={title} back="Settings" />
        <div className="flex flex-col" style={{ padding: '0 16px', gap: 22 }}>
          <div className="flex" style={{ padding: 2, borderRadius: 9, background: IFILL }}>
            {['Monthly', 'Yearly'].map((t, i) => {
              const on = (i === 1) === yearlyOn;
              return (
                <span key={t} className="flex flex-1 items-center justify-center" style={{ height: 28, borderRadius: 7, fontSize: 13, fontWeight: on ? 600 : 500, background: on ? '#fff' : 'transparent', boxShadow: on ? '0 3px 8px rgba(0,0,0,0.12), 0 3px 1px rgba(0,0,0,0.04)' : undefined, color: '#000' }}>
                  {t}
                  {i === 1 && <span style={{ color: IGREEN, marginLeft: 4 }}>−20%</span>}
                </span>
              );
            })}
          </div>
          <IosGroup header="Plans" footer={subtitle} m="plans">
            {plans.map((p, i) => (
              <IosRow key={p} last={i === plans.length - 1} h={60}>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span style={{ fontSize: 17 }}>{p}</span>
                  <span style={{ fontSize: 13, color: ISUB, ...nowrap }}>{blurbs[i]}</span>
                </div>
                <span style={{ fontSize: 17, color: ISUB }}>{prices[i]}{per}</span>
                <span style={{ width: 20, color: accent }}>{i === hl && <Icon name="Check" size={20} strokeWidth={2.6} />}</span>
              </IosRow>
            ))}
          </IosGroup>
          <IosGroup header={`Included in ${plans[hl] ?? ''}`}>
            {(feats[hl] ?? []).map((f, i, a) => (
              <IosRow key={f} last={i === a.length - 1} inset={52}>
                <Icon name="CircleCheck" size={22} color={IGREEN} />
                <span style={{ fontSize: 17 }}>{f}</span>
              </IosRow>
            ))}
          </IosGroup>
          <IosGroup>
            <IosRow last>
              <span className="flex-1" style={{ color: accent }}>{ent || 'Contact sales'}</span>
              <Icon name="ChevronRight" size={16} color="rgba(60,60,67,0.3)" strokeWidth={2.6} />
            </IosRow>
          </IosGroup>
        </div>
      </div>
    );
  }

  if (kind === 'ios-carousel') {
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, w, { padding: '24px 0 20px', gap: 16, borderRadius: 32, background: 'radial-gradient(80% 50% at 30% 0%, #3a2a6b 0%, transparent 70%), radial-gradient(70% 50% at 100% 100%, #0f4c5c 0%, transparent 70%), #07070b', color: '#fff' })}>
        <div className="flex flex-col items-center" style={{ gap: 4, textAlign: 'center', padding: '0 16px' }}>
          <span style={{ fontSize: 28, fontWeight: 700, letterSpacing: 0.2 }}>{title}</span>
          <span style={{ fontSize: 15, color: 'rgba(235,235,245,0.6)' }}>{subtitle}</span>
        </div>
        <div className="flex" style={{ gap: 12, paddingLeft: 36 }}>
          {plans.map((p, i) => {
            const on = i === hl;
            return (
              <div key={p} data-m={on ? 'plan-highlight' : 'plan'} className="flex shrink-0 flex-col" style={{ ...GLASS_DARK, width: 250, padding: 18, gap: 10, borderRadius: 26, boxShadow: on ? `inset 0 1px 0 rgba(255,255,255,0.22), 0 0 0 1.5px ${accent}` : GLASS_DARK.boxShadow, opacity: on ? 1 : 0.6 }}>
                <div className="flex items-center justify-between">
                  <span style={{ fontSize: 17, fontWeight: 600 }}>{p}</span>
                  {on && <span style={{ padding: '2px 8px', borderRadius: 999, background: accent, color: '#000', fontSize: 12, fontWeight: 700 }}>{save}</span>}
                </div>
                <span className="flex items-baseline" style={{ gap: 3 }}>
                  <span style={{ fontSize: 40, fontWeight: 700, letterSpacing: -1 }}>{prices[i]}</span>
                  <span style={{ fontSize: 15, color: 'rgba(235,235,245,0.6)' }}>{per}</span>
                </span>
                <span style={{ fontSize: 13, color: 'rgba(235,235,245,0.6)', marginTop: -6 }}>{blurbs[i]}</span>
                <div className="flex flex-col" style={{ gap: 8 }}>
                  {(feats[i] ?? []).map((f) => (
                    <span key={f} className="flex items-center" style={{ gap: 8, fontSize: 15 }}>
                      <Icon name="Check" size={16} color={accent} strokeWidth={3} /> {f}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex justify-center" style={{ gap: 7 }}>
          {plans.map((p, i) => (
            <span key={p} style={{ width: 7, height: 7, borderRadius: 4, background: i === hl ? '#fff' : 'rgba(255,255,255,0.3)' }} />
          ))}
        </div>
        <div style={{ padding: '0 16px' }}>
          <span data-m="cta" className="flex items-center justify-center" style={{ height: 52, borderRadius: 26, background: '#fff', color: '#000', fontSize: 17, fontWeight: 600 }}>{cta[hl] ?? 'Subscribe'}</span>
        </div>
        <span style={{ fontSize: 12, color: 'rgba(235,235,245,0.45)', textAlign: 'center', padding: '0 24px' }}>{ent}</span>
      </div>
    );
  }

  const m3Seg = (
    <div data-m="billing-toggle" className="flex" style={{ height: 40, borderRadius: 20, boxShadow: `inset 0 0 0 1px ${OUT}`, overflow: 'hidden' }}>
      {['Monthly', 'Yearly'].map((t, i) => {
        const on = (i === 1) === yearlyOn;
        return (
          <span key={t} className="flex flex-1 items-center justify-center" style={{ gap: 6, fontSize: 14, fontWeight: 500, color: on ? ONSEC : ON, background: on ? SEC : 'transparent', borderLeft: i ? `1px solid ${OUT}` : undefined }}>
            {on && <Icon name="Check" size={18} />} {t}
          </span>
        );
      })}
    </div>
  );

  if (kind === 'm3-plans') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, paddingBottom: 16 })}>
        <M3Top title={title} nav="X" />
        <div className="flex flex-col" style={{ padding: '0 16px', gap: 12 }}>
          {m3Seg}
          <span style={{ fontSize: 14, color: ONV }}>{subtitle}</span>
          {plans.map((p, i) => {
            const on = i === hl;
            return (
              <div key={p} data-m={on ? 'plan-highlight' : 'plan'} className="flex flex-col" style={{ padding: 16, gap: 8, borderRadius: 16, background: on ? PC : SCL, boxShadow: on ? undefined : `inset 0 0 0 1px ${OUTV}` }}>
                <div className="flex items-center justify-between">
                  <span style={{ fontSize: 16, fontWeight: 500, color: on ? ONPC : ON }}>{p}</span>
                  <span style={{ fontSize: 22, color: on ? ONPC : ON }}>
                    {prices[i]}
                    <span style={{ fontSize: 14, color: on ? ONPC : ONV }}>{per}</span>
                  </span>
                </div>
                {on && (
                  <div className="flex flex-col" style={{ gap: 6 }}>
                    {(feats[i] ?? []).map((f) => (
                      <span key={f} className="flex items-center" style={{ gap: 8, fontSize: 14, color: ONPC }}>
                        <Icon name="Check" size={18} /> {f}
                      </span>
                    ))}
                    <M3Btn full style={{ marginTop: 6 }}>{cta[i] ?? 'Choose plan'}</M3Btn>
                  </div>
                )}
                {!on && <span style={{ fontSize: 14, color: ONV }}>{blurbs[i]}</span>}
              </div>
            );
          })}
          {ent && (
            <div className="flex items-center justify-between" style={{ gap: 8 }}>
              <span style={{ fontSize: 14, color: ONV }}>{ent}</span>
              <M3Btn kind="text">Contact sales</M3Btn>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (kind === 'm3-expressive') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: str(spec, 'surface', '#fff8f0'), padding: '24px 16px 18px', gap: 14, borderRadius: 28 })}>
        <span style={{ fontSize: 36, lineHeight: 1.05, fontWeight: 500, color: ON, letterSpacing: -0.5 }}>{title}</span>
        {m3Seg}
        <div data-m="plan-highlight" className="relative flex flex-col overflow-hidden" style={{ padding: 20, gap: 10, borderRadius: 28, background: accent, color: '#fff' }}>
          <span className="absolute" style={{ right: -26, top: -26, opacity: 0.25 }}>
            <Cookie size={120} color="#fff" />
          </span>
          <span style={{ fontSize: 14, fontWeight: 500, opacity: 0.85 }}>{plans[hl]} · {save}</span>
          <span className="flex items-baseline" style={{ gap: 4 }}>
            <span style={{ fontSize: 57, lineHeight: 1, fontWeight: 500, letterSpacing: -1.5 }}>{prices[hl]}</span>
            <span style={{ fontSize: 16, opacity: 0.85 }}>{per}</span>
          </span>
          <div className="flex flex-wrap" style={{ gap: 6 }}>
            {(feats[hl] ?? []).map((f) => (
              <span key={f} className="inline-flex items-center" style={{ height: 32, padding: '0 12px', borderRadius: 16, background: 'rgba(255,255,255,0.18)', fontSize: 13, gap: 6 }}>
                <Icon name="Check" size={14} strokeWidth={3} /> {f}
              </span>
            ))}
          </div>
          <span className="flex items-center justify-center" style={{ height: 56, marginTop: 6, borderRadius: 28, background: '#fff', color: accent, fontSize: 16, fontWeight: 600 }}>{cta[hl] ?? 'Get started'}</span>
        </div>
        <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 8 }}>
          {plans.map((p, i) =>
            i === hl ? null : (
              <div key={p} data-m="plan" className="flex flex-col" style={{ padding: 16, gap: 2, borderRadius: i === 0 ? '28px 8px 8px 28px' : '8px 28px 28px 8px', background: SCH }}>
                <span style={{ fontSize: 14, fontWeight: 500, color: ONV }}>{p}</span>
                <span style={{ fontSize: 24, color: ON }}>
                  {prices[i]}
                  <span style={{ fontSize: 13, color: ONV }}>{per}</span>
                </span>
                <span style={{ fontSize: 12, color: ONV, ...nowrap }}>{blurbs[i]}</span>
              </div>
            ),
          )}
        </div>
      </div>
    );
  }

  /* m3-list */
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, paddingBottom: 16 })}>
      <M3Top title={title} />
      <div style={{ padding: '0 16px 8px' }}>{m3Seg}</div>
      <div data-m="plans" className="flex flex-col" role="radiogroup">
        {plans.map((p, i) => {
          const on = i === hl;
          return (
            <div key={p} className="flex items-center" style={{ minHeight: 72, padding: '8px 24px 8px 16px', gap: 16, background: on ? SC : undefined }}>
              <span className="grid shrink-0 place-items-center" style={{ width: 20, height: 20, borderRadius: 10, boxShadow: `inset 0 0 0 2px ${on ? P : ONV}` }}>
                {on && <span style={{ width: 10, height: 10, borderRadius: 5, background: P }} />}
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span style={{ fontSize: 16, color: ON }}>{p}</span>
                <span style={{ fontSize: 14, color: ONV, ...nowrap }}>{blurbs[i]}</span>
              </div>
              <span style={{ fontSize: 14, fontWeight: 500, color: ON }}>{prices[i]}{per}</span>
            </div>
          );
        })}
      </div>
      <div className="flex flex-col" style={{ padding: '12px 16px 0', gap: 8 }}>
        {(feats[hl] ?? []).map((f) => (
          <span key={f} className="flex items-center" style={{ gap: 10, fontSize: 14, color: ONV }}>
            <Icon name="Check" size={18} color={P} /> {f}
          </span>
        ))}
      </div>
      <div className="flex items-center justify-between" style={{ padding: '16px 16px 0', gap: 8 }}>
        <M3Btn kind="text">Contact sales</M3Btn>
        <M3Btn>{cta[hl] ?? 'Continue'}</M3Btn>
      </div>
    </div>
  );
}

/* ================================================================== */
/* 3. Cart item                                                        */
/* ================================================================== */

/**
 * kind: drawer (cart drawer lines + free-shipping meter) · saved (single line, low stock, gift, save for later) · ai (line + AI "pairs well with")
 *       ios-list (inset grouped) · ios-swipe (row swiped to reveal Delete) · ios-glass (Liquid Glass qty capsule on aurora)
 *       m3-list (3-line list items) · m3-swipe (swipe-to-dismiss on error container) · m3-expressive (28dp cards, round stepper)
 * spec: names|, metas|, prices|, wases|, products|, notes| · qtys (comma) · swiped (index)
 */
export function CartItemR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'drawer');
  const names = pipes(spec, 'names');
  const metas = pipes(spec, 'metas');
  const prices = pipes(spec, 'prices');
  const wases = pipes(spec, 'wases');
  const products = pipes(spec, 'products');
  const notes = pipes(spec, 'notes');
  const qtys = nums(spec, 'qtys');
  const swiped = num(spec, 'swiped', 1);
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : INK);
  const title = str(spec, 'title');
  const w = num(spec, 'width', kind.startsWith('ios') || kind.startsWith('m3') ? 350 : 400);

  if (kind === 'drawer') {
    const pct = num(spec, 'progress', 72);
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#fff', borderRadius: 16, boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div className="flex items-center justify-between" style={{ padding: '16px 20px', borderBottom: `1px solid ${LINE}` }}>
          <span style={{ fontSize: 17, fontWeight: 600, color: INK }}>{title}</span>
          <Icon name="X" size={20} color={SUB} />
        </div>
        <div className="flex flex-col" style={{ padding: '12px 20px', gap: 8, background: '#f9fafb' }}>
          <span className="flex items-center" style={{ fontSize: 13, color: BODY, gap: 6 }}>
            <Icon name="Truck" size={15} color="#079455" /> {str(spec, 'shipping')}
          </span>
          <span style={{ height: 6, borderRadius: 3, background: LINE, overflow: 'hidden' }}>
            <span style={{ display: 'block', width: `${pct}%`, height: '100%', borderRadius: 3, background: '#17b26a' }} />
          </span>
        </div>
        <div className="flex flex-col" style={{ padding: '0 20px' }}>
          {names.map((n, i) => (
            <div key={n} data-m="line" className="flex" style={{ gap: 14, padding: '16px 0', borderTop: i ? `1px solid ${LINE}` : undefined }}>
              <Art kind={products[i] ?? 'sneaker'} style={{ width: 84, height: 96, borderRadius: 10, flexShrink: 0, background: '#f2f4f7' }} />
              <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 3 }}>
                <div className="flex items-start justify-between" style={{ gap: 8 }}>
                  <span style={{ fontSize: 14, fontWeight: 600, color: INK, lineHeight: 1.3 }}>{n}</span>
                  <Price now={prices[i] ?? ''} was={wases[i] || undefined} size={14} />
                </div>
                <span style={{ fontSize: 13, color: SUB }}>{metas[i]}</span>
                {notes[i] && <span style={{ fontSize: 12, fontWeight: 500, color: '#b54708' }}>{notes[i]}</span>}
                <div className="flex items-center justify-between" style={{ marginTop: 'auto', paddingTop: 6 }}>
                  <Stepper qty={qtys[i] ?? 1} h={30} />
                  <span style={{ fontSize: 13, color: SUB, textDecoration: 'underline', textUnderlineOffset: 3 }}>Remove</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'saved') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 20, gap: 16, background: '#fff', borderRadius: 16, boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div data-m="line" className="flex" style={{ gap: 16 }}>
          <Art kind={products[0] ?? 'jacket'} style={{ width: 110, height: 132, borderRadius: 12, flexShrink: 0, background: '#f2f4f7' }} />
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 4 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: SUB, textTransform: 'uppercase', letterSpacing: 0.6 }}>{str(spec, 'brand')}</span>
            <span style={{ fontSize: 16, fontWeight: 600, color: INK, lineHeight: 1.3 }}>{names[0]}</span>
            <span style={{ fontSize: 13, color: SUB }}>{metas[0]}</span>
            <Price now={prices[0]} was={wases[0]} size={16} />
            <span className="inline-flex items-center" style={{ gap: 6, fontSize: 12.5, fontWeight: 500, color: '#b54708', marginTop: 2 }}>
              <span style={{ width: 6, height: 6, borderRadius: 3, background: '#f79009' }} /> {notes[0]}
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between" style={{ gap: 12 }}>
          <span data-m="qty" className="inline-flex items-center" style={{ height: 36, padding: '0 12px', borderRadius: 8, boxShadow: 'inset 0 0 0 1px #d0d5dd', gap: 8, fontSize: 14, color: INK }}>
            Qty {qtys[0] ?? 1} <Icon name="ChevronDown" size={16} color={SUB} />
          </span>
          <div className="flex items-center" style={{ gap: 16, fontSize: 13.5, fontWeight: 600, color: BODY }}>
            <span className="inline-flex items-center" style={{ gap: 5 }}>
              <Icon name="Heart" size={15} /> Save for later
            </span>
            <span className="inline-flex items-center" style={{ gap: 5, color: '#b42318' }}>
              <Icon name="Trash2" size={15} /> Remove
            </span>
          </div>
        </div>
        <div data-m="gift" className="flex items-center" style={{ gap: 10, padding: '10px 12px', borderRadius: 10, background: '#f9fafb', fontSize: 13.5, color: BODY }}>
          <span className="grid place-items-center" style={{ width: 18, height: 18, borderRadius: 5, background: accent, color: '#fff' }}>
            <Icon name="Check" size={13} strokeWidth={3} />
          </span>
          <Icon name="Gift" size={16} color={SUB} />
          <span className="flex-1">{str(spec, 'gift')}</span>
        </div>
      </div>
    );
  }

  if (kind === 'ai') {
    const sugg = pipes(spec, 'suggestions');
    const suggArt = pipes(spec, 'suggestionProducts');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 18, gap: 14, background: '#fff', borderRadius: 16, boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div data-m="line" className="flex items-center" style={{ gap: 14 }}>
          <Art kind={products[0] ?? 'sneaker'} style={{ width: 76, height: 76, borderRadius: 12, flexShrink: 0, background: '#f2f4f7' }} />
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 3 }}>
            <span style={{ fontSize: 15, fontWeight: 600, color: INK, ...nowrap }}>{names[0]}</span>
            <span style={{ fontSize: 13, color: SUB }}>{metas[0]}</span>
            <div className="flex items-center justify-between">
              <Price now={prices[0]} was={wases[0]} size={15} />
              <Stepper qty={qtys[0] ?? 1} h={30} radius={999} minusTrash />
            </div>
          </div>
        </div>
        <div data-m="ai" className="flex flex-col" style={{ padding: 12, gap: 10, borderRadius: 12, background: 'linear-gradient(135deg, #f5f3ff 0%, #eef4ff 100%)', boxShadow: 'inset 0 0 0 1px #e4ddff' }}>
          <span className="flex items-center" style={{ gap: 6, fontSize: 13, fontWeight: 600, color: '#5925dc' }}>
            <Icon name="Sparkles" size={15} /> {str(spec, 'aiTitle', 'Pairs well with')}
          </span>
          <span style={{ fontSize: 13, lineHeight: 1.45, color: BODY }}>{str(spec, 'aiText')}</span>
          <div className="flex" style={{ gap: 8 }}>
            {sugg.map((s, i) => {
              const [n, p] = s.split('·');
              return (
                <div key={s} className="flex min-w-0 flex-1 items-center" style={{ gap: 8, padding: 6, borderRadius: 10, background: '#fff', boxShadow: `0 0 0 1px ${LINE}` }}>
                  <Art kind={suggArt[i] ?? 'bottle'} style={{ width: 40, height: 40, borderRadius: 8, flexShrink: 0, background: '#f2f4f7' }} />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span style={{ fontSize: 12, fontWeight: 600, color: INK, ...nowrap }}>{n}</span>
                    <span style={{ fontSize: 12, color: SUB }}>{p}</span>
                  </div>
                  <span className="grid shrink-0 place-items-center" style={{ width: 24, height: 24, borderRadius: 12, background: INK, color: '#fff' }}>
                    <Icon name="Plus" size={14} />
                  </span>
                </div>
              );
            })}
          </div>
          <span style={{ fontSize: 11, color: '#7a5af8' }}>Suggested by AI from your bag · Why these?</span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-list' || kind === 'ios-swipe') {
    const swipe = kind === 'ios-swipe';
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: IBG, paddingBottom: 20 })}>
        <IosNav title={title} large right={<span>Edit</span>} />
        <div style={{ padding: '0 16px' }}>
          <IosGroup footer={str(spec, 'footer')}>
            {names.map((n, i) => {
              const row = (
                <IosRow last={i === names.length - 1} inset={92} h={92}>
                  <Art kind={products[i] ?? 'sneaker'} style={{ width: 64, height: 64, borderRadius: 10, flexShrink: 0, background: '#f2f2f7' }} />
                  <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
                    <span style={{ fontSize: 16, fontWeight: 600, ...nowrap }}>{n}</span>
                    <span style={{ fontSize: 13, color: ISUB, ...nowrap }}>{metas[i]}</span>
                    <span style={{ fontSize: 15, fontWeight: 500 }}>{prices[i]}</span>
                  </div>
                  {swipe ? (
                    <span style={{ fontSize: 15, color: ISUB }}>× {qtys[i] ?? 1}</span>
                  ) : (
                    <span data-m="stepper" className="inline-flex items-center" style={{ height: 32, borderRadius: 16, background: IFILL, fontSize: 15, fontWeight: 600 }}>
                      <span className="grid place-items-center" style={{ width: 34, color: (qtys[i] ?? 1) <= 1 ? IRED : '#000' }}>
                        <Icon name={(qtys[i] ?? 1) <= 1 ? 'Trash2' : 'Minus'} size={15} />
                      </span>
                      {qtys[i] ?? 1}
                      <span className="grid place-items-center" style={{ width: 34 }}>
                        <Icon name="Plus" size={16} />
                      </span>
                    </span>
                  )}
                </IosRow>
              );
              if (swipe && i === swiped) {
                return (
                  <div key={n} data-m="swiped" className="relative overflow-hidden" style={{ background: '#fff' }}>
                    <div style={{ transform: 'translateX(-148px)' }}>{row}</div>
                    <div className="absolute flex" style={{ top: 0, right: 0, bottom: 0, width: 148 }}>
                      <span className="flex flex-1 flex-col items-center justify-center" style={{ background: '#ff9500', color: '#fff', fontSize: 13, gap: 4 }}>
                        <Icon name="Heart" size={20} /> Save
                      </span>
                      <span className="flex flex-1 flex-col items-center justify-center" style={{ background: IRED, color: '#fff', fontSize: 13, gap: 4 }}>
                        <Icon name="Trash2" size={20} /> Delete
                      </span>
                    </div>
                  </div>
                );
              }
              return <div key={n}>{row}</div>;
            })}
          </IosGroup>
        </div>
      </div>
    );
  }

  if (kind === 'ios-glass') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '16px 14px', gap: 10, borderRadius: 32, background: aurora('#ffe1cc', '#dbe4ff', '#e3fbe9', '#f7f6fb') })}>
        <span style={{ fontSize: 28, fontWeight: 700, padding: '4px 6px 6px' }}>{title}</span>
        {names.map((n, i) => (
          <div key={n} data-m="line" className="flex items-center" style={{ ...GLASS, padding: 10, gap: 12, borderRadius: 24 }}>
            <Art kind={products[i] ?? 'sneaker'} style={{ width: 72, height: 72, borderRadius: 16, flexShrink: 0 }} />
            <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
              <span style={{ fontSize: 16, fontWeight: 600, ...nowrap }}>{n}</span>
              <span style={{ fontSize: 13, color: ISUB, ...nowrap }}>{metas[i]}</span>
              <span style={{ fontSize: 16, fontWeight: 600 }}>{prices[i]}</span>
            </div>
            <span data-m="stepper" className="flex flex-col items-center" style={{ width: 36, borderRadius: 18, padding: '4px 0', background: 'rgba(255,255,255,0.7)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.8), 0 0 0 0.5px rgba(0,0,0,0.08)', gap: 2, fontSize: 15, fontWeight: 600 }}>
              <span className="grid place-items-center" style={{ height: 24 }}>
                <Icon name="Plus" size={16} />
              </span>
              {qtys[i] ?? 1}
              <span className="grid place-items-center" style={{ height: 24, color: (qtys[i] ?? 1) <= 1 ? IRED : '#000' }}>
                <Icon name={(qtys[i] ?? 1) <= 1 ? 'Trash2' : 'Minus'} size={15} />
              </span>
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (kind === 'm3-list' || kind === 'm3-swipe') {
    const swipe = kind === 'm3-swipe';
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, paddingBottom: 12 })}>
        <M3Top title={title} actions={['EllipsisVertical']} />
        {names.map((n, i) => {
          const item = (
            <div className="flex" style={{ minHeight: 104, padding: '12px 16px', gap: 16, background: SURF }}>
              <Art kind={products[i] ?? 'sneaker'} style={{ width: 80, height: 80, borderRadius: 12, flexShrink: 0 }} />
              <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
                <span style={{ fontSize: 16, color: ON, ...nowrap }}>{n}</span>
                <span style={{ fontSize: 14, color: ONV, ...nowrap }}>{metas[i]}</span>
                <div className="flex items-center justify-between" style={{ marginTop: 'auto' }}>
                  <Price now={prices[i] ?? ''} was={wases[i] || undefined} size={16} color={ON} sale={ERR} wasColor={ONV} weight={500} />
                  {!swipe && (
                    <span data-m="stepper" className="inline-flex items-center" style={{ height: 36, borderRadius: 18, boxShadow: `inset 0 0 0 1px ${OUTV}`, color: ON, fontSize: 14, fontWeight: 500 }}>
                      <span className="grid place-items-center" style={{ width: 36, color: ONV }}>
                        <Icon name={(qtys[i] ?? 1) <= 1 ? 'Trash2' : 'Minus'} size={18} />
                      </span>
                      {qtys[i] ?? 1}
                      <span className="grid place-items-center" style={{ width: 36, color: ONV }}>
                        <Icon name="Plus" size={18} />
                      </span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
          if (swipe && i === swiped) {
            return (
              <div key={n} data-m="swiped" className="relative overflow-hidden" style={{ background: ERRC }}>
                <span className="absolute flex items-center" style={{ right: 24, top: 0, bottom: 0, gap: 8, color: '#410e0b', fontSize: 14, fontWeight: 500 }}>
                  <Icon name="Trash2" size={22} /> Remove
                </span>
                <div style={{ transform: 'translateX(-120px)', boxShadow: '0 1px 3px rgba(0,0,0,0.15)' }}>{item}</div>
              </div>
            );
          }
          return (
            <div key={n} style={{ borderTop: i ? `1px solid ${OUTV}` : undefined }}>
              {item}
            </div>
          );
        })}
        {swipe && (
          <div className="flex items-center justify-between" style={{ margin: '8px 12px 0', padding: '0 8px 0 16px', height: 48, borderRadius: 4, background: '#322f35', color: '#f5eff7', fontSize: 14 }}>
            {str(spec, 'snackbar', 'Item removed')}
            <span style={{ color: '#d0bcff', fontWeight: 500, padding: '0 8px' }}>Undo</span>
          </div>
        )}
      </div>
    );
  }

  /* m3-expressive */
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, padding: 12, gap: 8 })}>
      <span style={{ fontSize: 32, fontWeight: 500, color: ON, padding: '8px 8px 4px' }}>{title}</span>
      {names.map((n, i) => (
        <div key={n} data-m="line" className="flex items-center" style={{ padding: 12, gap: 14, borderRadius: i === 0 ? '28px 28px 8px 8px' : i === names.length - 1 ? '8px 8px 28px 28px' : 8, background: SC }}>
          <Art kind={products[i] ?? 'sneaker'} style={{ width: 84, height: 84, borderRadius: 999, flexShrink: 0, background: str(spec, 'tone', PC) }} />
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
            <span style={{ fontSize: 16, fontWeight: 500, color: ON, ...nowrap }}>{n}</span>
            <span style={{ fontSize: 13, color: ONV, ...nowrap }}>{metas[i]}</span>
            <span style={{ fontSize: 22, fontWeight: 500, color: ON }}>{prices[i]}</span>
          </div>
          <span data-m="stepper" className="flex flex-col items-center" style={{ gap: 4 }}>
            <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 12, background: P, color: '#fff' }}>
              <Icon name="Plus" size={20} />
            </span>
            <span style={{ fontSize: 16, fontWeight: 600, color: ON }}>{qtys[i] ?? 1}</span>
            <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, background: SEC, color: ONSEC }}>
              <Icon name={(qtys[i] ?? 1) <= 1 ? 'Trash2' : 'Minus'} size={18} />
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}

/* ================================================================== */
/* 4. Order summary                                                    */
/* ================================================================== */

/**
 * kind: card (checkout sidebar) · mono (monochrome + one accent, oversized total) · accordion (mobile-web collapsible "Show order summary")
 *       ios-grouped (grouped list) · ios-sticky (scrolling content + Liquid Glass sticky footer) · ios-sheet (checkout sheet)
 *       m3-card (outlined card) · m3-sticky (bottom bar footer) · m3-expressive (tonal hero total)
 * spec: labels|, values| (lines; a value starting with − renders as a saving) · total · eta · cta · names|, products|, prices|, qtys
 */
export function OrderSummaryR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'card');
  const labels = pipes(spec, 'labels');
  const values = pipes(spec, 'values');
  const names = pipes(spec, 'names');
  const products = pipes(spec, 'products');
  const prices = pipes(spec, 'prices');
  const metas = pipes(spec, 'metas');
  const qtys = nums(spec, 'qtys');
  const total = str(spec, 'total');
  const eta = str(spec, 'eta');
  const cta = str(spec, 'cta', 'Place order');
  const code = str(spec, 'code');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#3b5bdb');
  const title = str(spec, 'title', 'Order summary');
  const w = num(spec, 'width', kind.startsWith('ios') || kind.startsWith('m3') ? 350 : 380);
  const saving = (v: string) => v.startsWith('−') || v.startsWith('-');
  const free = (v: string) => /free/i.test(v);

  const lines = (o: { fs: number; color: string; sub: string; good: string; gap?: number }) => (
    <div data-m="lines" className="flex flex-col" style={{ gap: o.gap ?? 10 }}>
      {labels.map((l, i) => (
        <div key={l} className="flex items-center justify-between" style={{ fontSize: o.fs, gap: 12 }}>
          <span className="flex min-w-0 items-center" style={{ color: o.sub, gap: 6 }}>
            <span style={nowrap}>{l}</span>
            {saving(values[i] ?? '') && code && <span style={{ fontSize: o.fs - 3, fontWeight: 600, padding: '1px 6px', borderRadius: 4, background: alpha(o.good, 0.12), color: o.good, letterSpacing: 0.3 }}>{code}</span>}
          </span>
          <span style={{ color: saving(values[i] ?? '') || free(values[i] ?? '') ? o.good : o.color, fontWeight: 500, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{values[i]}</span>
        </div>
      ))}
    </div>
  );
  const thumbs = (size: number, radius: number, badge: string, bg = '#f2f4f7') => (
    <div className="flex flex-col" style={{ gap: 12 }}>
      {names.map((n, i) => (
        <div key={n} className="flex items-center" style={{ gap: 12 }}>
          <span className="relative shrink-0">
            <Art kind={products[i] ?? 'sneaker'} style={{ width: size, height: size, borderRadius: radius, background: bg }} />
            <span className="absolute grid place-items-center" style={{ top: -6, right: -6, minWidth: 20, height: 20, padding: '0 5px', borderRadius: 10, background: badge, color: '#fff', fontSize: 11, fontWeight: 700 }}>{qtys[i] ?? 1}</span>
          </span>
          <div className="flex min-w-0 flex-1 flex-col">
            <span style={{ fontSize: 14, fontWeight: 500, color: 'inherit', ...nowrap }}>{n}</span>
            <span style={{ fontSize: 12.5, opacity: 0.65, ...nowrap }}>{metas[i]}</span>
          </div>
          <span style={{ fontSize: 14, fontWeight: 500, whiteSpace: 'nowrap' }}>{prices[i]}</span>
        </div>
      ))}
    </div>
  );

  if (kind === 'card') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 20, gap: 16, borderRadius: 16, background: '#fff', color: INK, boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <span style={{ fontSize: 17, fontWeight: 600 }}>{title}</span>
        {thumbs(56, 10, '#475467')}
        <div style={{ height: 1, background: LINE }} />
        {lines({ fs: 14, color: INK, sub: SUB, good: '#067647' })}
        <div className="flex items-baseline justify-between" style={{ paddingTop: 14, borderTop: `1px solid ${LINE}` }}>
          <span style={{ fontSize: 16, fontWeight: 600 }}>Total</span>
          <span className="flex items-baseline" style={{ gap: 6 }}>
            <span style={{ fontSize: 12, color: SUB }}>{str(spec, 'currency', 'USD')}</span>
            <span data-m="total" style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.4 }}>{total}</span>
          </span>
        </div>
        <span className="flex items-center" style={{ gap: 8, fontSize: 13, color: BODY, padding: '10px 12px', borderRadius: 10, background: '#f9fafb' }}>
          <Icon name="Truck" size={16} color={SUB} /> {eta}
        </span>
        <span data-m="cta" className="flex items-center justify-center" style={{ height: 48, borderRadius: 10, background: accent, color: '#fff', fontSize: 15, fontWeight: 600, gap: 8 }}>
          <Icon name="Lock" size={16} /> {cta}
        </span>
        <span style={{ fontSize: 12, color: SUB, textAlign: 'center' }}>{str(spec, 'fine')}</span>
      </div>
    );
  }

  if (kind === 'mono') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 24, gap: 18, borderRadius: 20, background: '#fafaf9', color: '#0c0a09', boxShadow: `0 0 0 1px #e7e5e4, ${shadow(spec)}` })}>
        <div className="flex items-center justify-between">
          <span style={{ fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1.2 }}>{title}</span>
          <span style={{ fontSize: 13, color: '#78716c' }}>{str(spec, 'itemsLabel')}</span>
        </div>
        {lines({ fs: 14, color: '#0c0a09', sub: '#78716c', good: accent, gap: 12 })}
        <div className="flex flex-col" style={{ paddingTop: 16, borderTop: '1.5px solid #0c0a09', gap: 2 }}>
          <span style={{ fontSize: 13, color: '#78716c' }}>Total due today</span>
          <span data-m="total" style={{ fontSize: 56, lineHeight: 1, fontWeight: 800, letterSpacing: -2.4 }}>{total}</span>
        </div>
        <span className="flex items-center" style={{ gap: 8, fontSize: 13, fontWeight: 500 }}>
          <span style={{ width: 8, height: 8, borderRadius: 4, background: accent }} /> {eta}
        </span>
        <span data-m="cta" className="flex items-center justify-between" style={{ height: 56, padding: '0 8px 0 22px', borderRadius: 999, background: '#0c0a09', color: '#fff', fontSize: 16, fontWeight: 600 }}>
          {cta}
          <span className="grid place-items-center" style={{ width: 42, height: 42, borderRadius: 21, background: accent, color: '#0c0a09' }}>
            <Icon name="ArrowRight" size={20} strokeWidth={2.4} />
          </span>
        </span>
      </div>
    );
  }

  if (kind === 'accordion') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#fff', color: INK, borderRadius: 12, overflow: 'hidden', boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div data-m="toggle" className="flex items-center justify-between" style={{ padding: '14px 16px', background: '#f9fafb', borderBottom: `1px solid ${LINE}` }}>
          <span className="flex items-center" style={{ gap: 6, fontSize: 14, color: accent, fontWeight: 500 }}>
            <Icon name="ShoppingBag" size={16} /> Hide order summary <Icon name="ChevronDown" size={16} style={{ transform: 'rotate(180deg)' }} />
          </span>
          <span style={{ fontSize: 18, fontWeight: 700 }}>{total}</span>
        </div>
        <div className="flex flex-col" style={{ padding: 16, gap: 16 }}>
          {thumbs(60, 10, '#667085')}
          <div className="flex" style={{ gap: 8 }}>
            <span className="flex flex-1 items-center" style={{ height: 44, padding: '0 12px', borderRadius: 8, boxShadow: 'inset 0 0 0 1px #d0d5dd', fontSize: 14, color: '#98a2b3' }}>Discount code or gift card</span>
            <span className="flex items-center" style={{ height: 44, padding: '0 16px', borderRadius: 8, background: '#f2f4f7', fontSize: 14, fontWeight: 600, color: '#98a2b3' }}>Apply</span>
          </div>
          {lines({ fs: 14, color: INK, sub: BODY, good: '#067647' })}
          <div className="flex items-baseline justify-between" style={{ paddingTop: 12, borderTop: `1px solid ${LINE}` }}>
            <span style={{ fontSize: 17, fontWeight: 600 }}>Total</span>
            <span style={{ fontSize: 20, fontWeight: 700 }}>{total}</span>
          </div>
          <span style={{ fontSize: 13, color: SUB, marginTop: -8 }}>{eta}</span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-grouped' || kind === 'ios-sticky') {
    const sticky = kind === 'ios-sticky';
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, w, { background: IBG, height: sticky ? num(spec, 'height', 620) : undefined, paddingBottom: sticky ? 0 : 20 })}>
        <IosNav title={title} back="Bag" />
        <div className="flex flex-col" style={{ padding: '8px 16px', gap: 22 }}>
          <IosGroup header="Items">
            {names.map((n, i) => (
              <IosRow key={n} last={i === names.length - 1} inset={76} h={72}>
                <Art kind={products[i] ?? 'sneaker'} style={{ width: 48, height: 48, borderRadius: 8, flexShrink: 0, background: '#f2f2f7' }} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span style={{ fontSize: 16, ...nowrap }}>{n}</span>
                  <span style={{ fontSize: 13, color: ISUB }}>Qty {qtys[i] ?? 1}</span>
                </div>
                <span style={{ fontSize: 16 }}>{prices[i]}</span>
              </IosRow>
            ))}
          </IosGroup>
          <IosGroup header="Summary" footer={sticky ? undefined : eta} m="lines">
            {labels.map((l, i) => (
              <IosRow key={l}>
                <span className="flex-1" style={{ fontSize: 17 }}>
                  {l}
                  {saving(values[i] ?? '') && code && <span style={{ fontSize: 13, color: IGREEN, marginLeft: 6 }}>{code}</span>}
                </span>
                <span style={{ color: saving(values[i] ?? '') || free(values[i] ?? '') ? IGREEN : ISUB }}>{values[i]}</span>
              </IosRow>
            ))}
            <IosRow last>
              <span className="flex-1" style={{ fontWeight: 600 }}>Total</span>
              <span data-m="total" style={{ fontWeight: 600 }}>{total}</span>
            </IosRow>
          </IosGroup>
          {!sticky && (
            <span data-m="cta" className="flex items-center justify-center" style={{ height: 50, borderRadius: 12, background: accent, color: '#fff', fontSize: 17, fontWeight: 600 }}>{cta}</span>
          )}
        </div>
        {sticky && (
          <div data-m="sticky-footer" className="absolute flex items-center" style={{ ...GLASS, left: 12, right: 12, bottom: 14, padding: '10px 10px 10px 20px', borderRadius: 30, gap: 12 }}>
            <div className="flex min-w-0 flex-1 flex-col">
              <span style={{ fontSize: 20, fontWeight: 700, color: '#000' }}>{total}</span>
              <span style={{ fontSize: 12, color: ISUB, ...nowrap }}>{eta}</span>
            </div>
            <span className="flex items-center justify-center" style={{ height: 48, padding: '0 22px', borderRadius: 24, background: accent, color: '#fff', fontSize: 17, fontWeight: 600 }}>{cta}</span>
          </div>
        )}
      </div>
    );
  }

  if (kind === 'ios-sheet') {
    const rows = pipes(spec, 'rows');
    return (
      <div data-m-root className="relative flex flex-col justify-end overflow-hidden" style={root(platform, w, { height: num(spec, 'height', 560), background: 'linear-gradient(#5f5f66, #3a3a40)' })}>
        <div className="flex flex-col" style={{ background: IBG, borderRadius: '38px 38px 0 0', padding: '8px 16px 22px', gap: 14 }}>
          <span style={{ alignSelf: 'center', width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)' }} />
          <div className="flex items-center justify-between">
            <span style={{ fontSize: 20, fontWeight: 700 }}>{title}</span>
            <span className="grid place-items-center" style={{ width: 30, height: 30, borderRadius: 15, background: IFILL, color: ISUB }}>
              <Icon name="X" size={15} strokeWidth={2.6} />
            </span>
          </div>
          <IosGroup>
            {rows.map((r, i) => {
              const [label, value, sub] = r.split('·');
              return (
                <IosRow key={r} last={i === rows.length - 1} h={56}>
                  <span style={{ width: 64, fontSize: 13, color: ISUB }}>{label}</span>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span style={{ fontSize: 15, ...nowrap }}>{value}</span>
                    {sub && <span style={{ fontSize: 13, color: ISUB, ...nowrap }}>{sub}</span>}
                  </div>
                  <Icon name="ChevronRight" size={15} color="rgba(60,60,67,0.3)" strokeWidth={2.6} />
                </IosRow>
              );
            })}
          </IosGroup>
          <div style={{ padding: '0 4px' }}>{lines({ fs: 15, color: '#000', sub: ISUB, good: IGREEN, gap: 6 })}</div>
          <div className="flex items-baseline justify-between" style={{ padding: '6px 4px 0', borderTop: `0.5px solid ${ISEP}` }}>
            <span style={{ fontSize: 17, fontWeight: 600 }}>Total</span>
            <span data-m="total" style={{ fontSize: 22, fontWeight: 700 }}>{total}</span>
          </div>
          <span data-m="cta" className="flex items-center justify-center" style={{ height: 52, borderRadius: 26, background: accent, color: '#fff', fontSize: 17, fontWeight: 600 }}>{cta}</span>
        </div>
      </div>
    );
  }

  if (kind === 'm3-card' || kind === 'm3-sticky') {
    const sticky = kind === 'm3-sticky';
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, w, { background: SURF, color: ON, height: sticky ? num(spec, 'height', 600) : undefined, paddingBottom: sticky ? 0 : 16 })}>
        <M3Top title={sticky ? 'Checkout' : title} />
        <div className="flex flex-col" style={{ padding: '0 16px', gap: 12 }}>
          {sticky && (
            <div className="flex flex-col" style={{ padding: 16, gap: 12, borderRadius: 12, background: SCL, boxShadow: `inset 0 0 0 1px ${OUTV}` }}>
              {thumbs(48, 8, P, SC)}
            </div>
          )}
          <div data-m="card" className="flex flex-col" style={{ padding: 16, gap: 12, borderRadius: 12, background: sticky ? SCL : SURF, boxShadow: `inset 0 0 0 1px ${OUTV}` }}>
            {!sticky && <span style={{ fontSize: 16, fontWeight: 500 }}>{str(spec, 'itemsLabel')}</span>}
            {lines({ fs: 14, color: ON, sub: ONV, good: '#146c2e' })}
            <div style={{ height: 1, background: OUTV }} />
            <div className="flex items-center justify-between">
              <span style={{ fontSize: 16, fontWeight: 500 }}>Total</span>
              <span data-m="total" style={{ fontSize: 22, fontWeight: 500 }}>{total}</span>
            </div>
          </div>
          <span className="flex items-center" style={{ gap: 12, fontSize: 14, color: ONV, padding: '4px 4px' }}>
            <Icon name="Truck" size={20} /> {eta}
          </span>
          {!sticky && <M3Btn full h={48}>{cta}</M3Btn>}
        </div>
        {sticky && (
          <div data-m="sticky-footer" className="absolute flex items-center" style={{ left: 0, right: 0, bottom: 0, padding: '12px 16px 16px', gap: 12, background: SC }}>
            <div className="flex min-w-0 flex-1 flex-col">
              <span style={{ fontSize: 12, color: ONV }}>Total</span>
              <span style={{ fontSize: 22, color: ON }}>{total}</span>
            </div>
            <M3Btn h={56} style={{ borderRadius: 16, fontSize: 16 }}>{cta}</M3Btn>
          </div>
        )}
      </div>
    );
  }

  /* m3-expressive */
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, padding: 12, gap: 8, color: ON })}>
      <div data-m="total" className="relative flex flex-col overflow-hidden" style={{ padding: 22, borderRadius: 28, background: str(spec, 'tone', '#d7f5dd'), color: '#002111', gap: 2 }}>
        <span className="absolute" style={{ right: -20, bottom: -30, opacity: 0.35 }}>
          <Cookie size={130} color="#9bd6a7" />
        </span>
        <span style={{ fontSize: 14, fontWeight: 500 }}>{title}</span>
        <span style={{ fontSize: 57, lineHeight: 1.05, fontWeight: 500, letterSpacing: -1.5 }}>{total}</span>
        <span className="relative inline-flex items-center" style={{ gap: 6, fontSize: 14, marginTop: 4 }}>
          <Icon name="Truck" size={18} /> {eta}
        </span>
      </div>
      <div className="flex flex-col" style={{ padding: 18, borderRadius: 8, background: SC }}>{lines({ fs: 15, color: ON, sub: ONV, good: '#146c2e', gap: 12 })}</div>
      <span data-m="cta" className="flex items-center justify-center" style={{ height: 64, borderRadius: 32, background: accent, color: '#fff', fontSize: 18, fontWeight: 500, gap: 10, marginTop: 4 }}>
        {cta} <Icon name="ArrowRight" size={22} />
      </span>
    </div>
  );
}

/* ================================================================== */
/* 5. Payment methods                                                  */
/* ================================================================== */

/** "type·title·sub" → mark. type: visa · mastercard · amex · rupay · apple · google · upi · bank · new */
function MethodMark({ type, h = 26, m3 }: { type: string; h?: number; m3?: boolean }) {
  if (type === 'apple') return <WalletMark kind="apple" h={h} />;
  if (type === 'google') return <WalletMark kind="google" h={h} />;
  if (type === 'bank')
    return (
      <span className="grid shrink-0 place-items-center" style={{ width: h * 1.46, height: h, borderRadius: 5, background: m3 ? SEC : '#f2f4f7', color: m3 ? ONSEC : BODY }}>
        <Icon name="Landmark" size={h * 0.6} />
      </span>
    );
  if (type === 'upi')
    return (
      <span className="inline-flex shrink-0 items-center justify-center" style={{ width: h * 1.46, height: h, borderRadius: 5, background: '#fff', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.12)', fontSize: h * 0.4, fontWeight: 800, fontStyle: 'italic', color: '#3d3d3d', gap: 1 }}>
        UPI<span style={{ width: 0, height: 0, borderLeft: `${h * 0.18}px solid #f47c20`, borderTop: `${h * 0.14}px solid transparent`, borderBottom: `${h * 0.14}px solid transparent` }} />
      </span>
    );
  return <CardMark brand={type} w={h * 1.46} h={h} />;
}

/**
 * kind: list (radio cards, default badge) · tabs (method tabs + card form) · wallet (mesh-gradient card art)
 *       ios-list (grouped, checkmark) · ios-wallet (stacked cards, tactile depth) · ios-sheet (Liquid Glass sheet)
 *       m3-list (radio list) · m3-upi (UPI apps + VPA field) · m3-expressive (shape-contrast cards)
 * spec: methods| ("type·title·sub") · selected · defaultIdx
 */
export function PaymentMethodsR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'list');
  const methods = pipes(spec, 'methods').map((m) => {
    const [type, t, s] = m.split('·').map((x) => x.trim());
    return { type: type ?? 'visa', title: t ?? '', sub: s ?? '' };
  });
  const sel = num(spec, 'selected', 0);
  const def = num(spec, 'defaultIdx', 0);
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#3b5bdb');
  const title = str(spec, 'title', 'Payment method');
  const add = str(spec, 'add', 'Add new card');
  const w = num(spec, 'width', kind.startsWith('ios') || kind.startsWith('m3') ? 350 : 400);

  if (kind === 'list') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 20, gap: 12, borderRadius: 16, background: '#fff', boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div className="flex items-center justify-between">
          <span style={{ fontSize: 16, fontWeight: 600, color: INK }}>{title}</span>
          <span className="inline-flex items-center" style={{ gap: 4, fontSize: 12, color: SUB }}>
            <Icon name="Lock" size={13} /> Encrypted
          </span>
        </div>
        <div role="radiogroup" className="flex flex-col" style={{ gap: 8 }}>
          {methods.map((m, i) => {
            const on = i === sel;
            return (
              <div key={m.title} role="radio" aria-checked={on} data-m={on ? 'method-selected' : 'method'} className="flex items-center" style={{ padding: '12px 14px', gap: 12, borderRadius: 12, background: on ? alpha(accent, 0.04) : '#fff', boxShadow: on ? `inset 0 0 0 2px ${accent}` : `inset 0 0 0 1px ${LINE}` }}>
                <span className="grid shrink-0 place-items-center" style={{ width: 18, height: 18, borderRadius: 9, boxShadow: `inset 0 0 0 ${on ? 5 : 1.5}px ${on ? accent : '#d0d5dd'}` }} />
                <MethodMark type={m.type} h={26} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="flex items-center" style={{ gap: 6, fontSize: 14, fontWeight: 500, color: INK }}>
                    <span style={nowrap}>{m.title}</span>
                    {i === def && <span style={{ fontSize: 11, fontWeight: 600, padding: '1px 6px', borderRadius: 999, background: '#f2f4f7', color: BODY }}>Default</span>}
                  </span>
                  <span style={{ fontSize: 13, color: m.sub.toLowerCase().includes('expire') && m.sub.includes('soon') ? '#b54708' : SUB }}>{m.sub}</span>
                </div>
                <Icon name="Ellipsis" size={18} color="#98a2b3" />
              </div>
            );
          })}
          <div data-m="add" className="flex items-center" style={{ padding: '12px 14px', gap: 12, borderRadius: 12, border: '1.5px dashed #d0d5dd', color: BODY, fontSize: 14, fontWeight: 500 }}>
            <span className="grid place-items-center" style={{ width: 38, height: 26, borderRadius: 5, background: '#f2f4f7' }}>
              <Icon name="Plus" size={16} />
            </span>
            {add}
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'tabs') {
    const tabs = pipes(spec, 'tabs');
    const icons = list(spec, 'tabIcons');
    const field = (label: string, value: ReactNode, flex = 1) => (
      <div className="flex min-w-0 flex-col" style={{ flex, gap: 6 }}>
        <span style={{ fontSize: 13, fontWeight: 500, color: BODY }}>{label}</span>
        <span className="flex items-center" style={{ height: 42, padding: '0 12px', borderRadius: 8, boxShadow: 'inset 0 0 0 1px #d0d5dd, 0 1px 2px rgba(16,24,40,0.05)', fontSize: 14, color: INK, gap: 8 }}>{value}</span>
      </div>
    );
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 20, gap: 14, borderRadius: 16, background: '#fff', boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div data-m="tabs" className="grid" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))`, gap: 8 }}>
          {tabs.map((t, i) => {
            const on = i === sel;
            const ic = icons[i] ?? 'CreditCard';
            return (
              <span key={t} className="flex flex-col" style={{ padding: '10px 10px', gap: 6, borderRadius: 10, boxShadow: on ? `inset 0 0 0 2px ${accent}` : `inset 0 0 0 1px ${LINE}`, color: on ? accent : BODY, fontSize: 13, fontWeight: 600 }}>
                {ic === 'apple' || ic === 'google' ? (
                  <span style={{ color: '#000' }}>
                    <Icon name={ic === 'apple' ? 'Apple' : 'Google'} size={18} />
                  </span>
                ) : ic === 'upi' ? (
                  <span style={{ fontSize: 13, fontWeight: 800, fontStyle: 'italic', color: '#3d3d3d', lineHeight: '18px' }}>UPI</span>
                ) : (
                  <Icon name={ic} size={18} />
                )}
                <span style={nowrap}>{t}</span>
              </span>
            );
          })}
        </div>
        {field(
          'Card number',
          <>
            <span className="flex-1" style={{ fontVariantNumeric: 'tabular-nums', letterSpacing: 0.5 }}>{str(spec, 'number')}</span>
            <span className="flex" style={{ gap: 4 }}>
              <CardMark brand="visa" w={30} h={20} />
              <CardMark brand="mc" w={30} h={20} />
              <CardMark brand="amex" w={30} h={20} />
            </span>
          </>,
        )}
        <div className="flex" style={{ gap: 12 }}>
          {field('Expiry', <span style={{ color: INK }}>{str(spec, 'expiry')}</span>)}
          {field(
            'CVC',
            <>
              <span className="flex-1" style={{ color: '#98a2b3' }}>123</span>
              <Icon name="CreditCard" size={16} color="#98a2b3" />
            </>,
          )}
        </div>
        {field(
          'Country',
          <>
            <span className="flex-1">{str(spec, 'country')}</span>
            <Icon name="ChevronDown" size={16} color={SUB} />
          </>,
        )}
        <span className="flex items-center" style={{ gap: 8, fontSize: 13, color: BODY }}>
          <span className="grid place-items-center" style={{ width: 16, height: 16, borderRadius: 4, background: accent, color: '#fff' }}>
            <Icon name="Check" size={11} strokeWidth={3} />
          </span>
          Save card and set as default
        </span>
      </div>
    );
  }

  if (kind === 'wallet') {
    const m0 = methods[sel] ?? methods[0];
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 20, gap: 14, borderRadius: 20, background: '#fff', boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <span style={{ fontSize: 16, fontWeight: 600, color: INK }}>{title}</span>
        <div data-m="card-art" className="relative flex flex-col justify-between overflow-hidden" style={{ height: 196, padding: 20, borderRadius: 18, color: '#fff', background: `radial-gradient(at 0% 0%, ${str(spec, 'meshA', '#ff6b9a')} 0, transparent 55%), radial-gradient(at 100% 0%, ${str(spec, 'meshB', '#7c5cff')} 0, transparent 55%), radial-gradient(at 50% 100%, ${str(spec, 'meshC', '#20c4f4')} 0, transparent 60%), #1b1440`, boxShadow: '0 18px 36px -12px rgba(76,29,149,0.5), inset 0 1px 0 rgba(255,255,255,0.35)' }}>
          <div className="flex items-start justify-between">
            <span style={{ fontSize: 15, fontWeight: 700, letterSpacing: -0.2 }}>{str(spec, 'bank', 'Halo')}</span>
            {sel === def && <span style={{ padding: '3px 8px', borderRadius: 999, background: 'rgba(255,255,255,0.22)', fontSize: 11, fontWeight: 600, backdropFilter: 'blur(8px)' }}>Default</span>}
          </div>
          <span style={{ width: 38, height: 28, borderRadius: 6, background: 'linear-gradient(135deg, #f6e7b0, #c9a54a)', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.15)' }} />
          <div className="flex items-end justify-between">
            <div className="flex flex-col">
              <span style={{ fontSize: 17, letterSpacing: 2, fontVariantNumeric: 'tabular-nums' }}>{m0?.title}</span>
              <span style={{ fontSize: 12, opacity: 0.75 }}>{m0?.sub}</span>
            </div>
            <MethodMark type={m0?.type ?? 'visa'} h={28} />
          </div>
        </div>
        <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 8 }}>
          {methods.map((m, i) =>
            i === sel ? null : (
              <div key={m.title} data-m="method" className="flex items-center" style={{ padding: 12, gap: 10, borderRadius: 14, background: '#f9fafb', boxShadow: `inset 0 0 0 1px ${LINE}` }}>
                <MethodMark type={m.type} h={22} />
                <div className="flex min-w-0 flex-col">
                  <span style={{ fontSize: 13, fontWeight: 600, color: INK, ...nowrap }}>{m.title}</span>
                  <span style={{ fontSize: 12, color: SUB, ...nowrap }}>{m.sub}</span>
                </div>
              </div>
            ),
          )}
          <div data-m="add" className="flex items-center" style={{ padding: 12, gap: 8, borderRadius: 14, border: '1.5px dashed #d0d5dd', fontSize: 13, fontWeight: 600, color: BODY }}>
            <Icon name="Plus" size={16} /> {add}
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-list') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: IBG, paddingBottom: 20 })}>
        <IosNav title={title} back="Checkout" right={<span>Edit</span>} />
        <div className="flex flex-col" style={{ padding: '8px 16px', gap: 22 }}>
          <IosGroup header="Saved" footer={str(spec, 'footer')}>
            {methods.map((m, i) => (
              <IosRow key={m.title} inset={70} h={56} m={i === sel ? 'method-selected' : 'method'}>
                <MethodMark type={m.type} h={28} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="flex items-center" style={{ fontSize: 17, gap: 6 }}>
                    <span style={nowrap}>{m.title}</span>
                    {i === def && <span style={{ fontSize: 11, fontWeight: 600, padding: '1px 6px', borderRadius: 999, background: IFILL, color: ISUB }}>DEFAULT</span>}
                  </span>
                  {m.sub && <span style={{ fontSize: 13, color: ISUB }}>{m.sub}</span>}
                </div>
                <span style={{ width: 20, color: accent }}>{i === sel && <Icon name="Check" size={20} strokeWidth={2.6} />}</span>
              </IosRow>
            ))}
            <IosRow last m="add">
              <span className="grid place-items-center" style={{ width: 41, color: accent }}>
                <Icon name="CirclePlus" size={22} />
              </span>
              <span style={{ color: accent }}>{add}</span>
            </IosRow>
          </IosGroup>
        </div>
      </div>
    );
  }

  if (kind === 'ios-wallet') {
    const grads = list(spec, 'cardColors');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#000', color: '#fff', padding: '12px 16px 20px', gap: 14, borderRadius: 32 })}>
        <div className="flex items-center justify-between" style={{ height: 44 }}>
          <span style={{ fontSize: 28, fontWeight: 700 }}>{title}</span>
          <span className="grid place-items-center" style={{ ...GLASS_DARK, width: 36, height: 36, borderRadius: 18 }}>
            <Icon name="Plus" size={20} />
          </span>
        </div>
        <div data-m="stack" className="relative" style={{ height: 230 + (methods.length - 1) * 50 }}>
          {methods.map((m, i) => {
            const top = i * 50;
            const c = grads[i] ?? '#2c2c2e';
            const on = i === methods.length - 1;
            return (
              <div key={m.title} data-m={on ? 'method-selected' : 'method'} className="absolute flex flex-col justify-between" style={{ left: 0, right: 0, top, height: 200, padding: '14px 18px', borderRadius: 16, background: `linear-gradient(140deg, ${c} 0%, ${alpha(c, 0.75)} 60%, #111 140%)`, boxShadow: '0 -1px 0 rgba(255,255,255,0.25) inset, 0 -6px 18px rgba(0,0,0,0.45)' }}>
                <div className="flex items-start justify-between">
                  <span style={{ fontSize: 15, fontWeight: 600 }}>{m.title}</span>
                  <MethodMark type={m.type} h={22} />
                </div>
                {on && (
                  <div className="flex items-end justify-between">
                    <span style={{ fontSize: 13, opacity: 0.8 }}>{m.sub}</span>
                    <span style={{ ...GLASS_DARK, padding: '4px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600 }}>{i === def ? 'Default' : 'Set as default'}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <span style={{ fontSize: 13, color: 'rgba(235,235,245,0.6)', textAlign: 'center' }}>{str(spec, 'footer')}</span>
      </div>
    );
  }

  if (kind === 'ios-sheet') {
    return (
      <div data-m-root className="relative flex flex-col justify-end overflow-hidden" style={root(platform, w, { height: num(spec, 'height', 560), padding: 8, background: aurora('#ffd1b8', '#cfd8ff', '#c9f2df', '#ece9f5') })}>
        <Art kind={str(spec, 'product', 'sneaker')} plain style={{ position: 'absolute', left: 30, right: 30, top: 10, height: 220, opacity: 0.9 }} />
        <div data-m="sheet" className="relative flex flex-col" style={{ ...GLASS, borderRadius: 34, padding: '8px 12px 14px', gap: 10 }}>
          <span style={{ alignSelf: 'center', width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)' }} />
          <div className="flex items-center justify-between" style={{ padding: '2px 6px' }}>
            <span style={{ fontSize: 17, fontWeight: 600 }}>{title}</span>
            <span style={{ fontSize: 17, color: accent }}>Done</span>
          </div>
          <div className="flex flex-col overflow-hidden" style={{ borderRadius: 20, background: 'rgba(255,255,255,0.55)' }}>
            {methods.map((m, i) => (
              <div key={m.title} data-m={i === sel ? 'method-selected' : 'method'} className="relative flex items-center" style={{ minHeight: 56, padding: '0 14px', gap: 12 }}>
                <MethodMark type={m.type} h={28} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span style={{ fontSize: 16, ...nowrap }}>{m.title}</span>
                  {m.sub && <span style={{ fontSize: 13, color: ISUB, ...nowrap }}>{m.sub}</span>}
                </div>
                {i === sel ? (
                  <span className="grid place-items-center" style={{ width: 22, height: 22, borderRadius: 11, background: accent, color: '#fff' }}>
                    <Icon name="Check" size={14} strokeWidth={3} />
                  </span>
                ) : (
                  <span style={{ width: 22, height: 22, borderRadius: 11, boxShadow: 'inset 0 0 0 1.5px rgba(60,60,67,0.3)' }} />
                )}
                {i < methods.length - 1 && <span className="absolute" style={{ left: 70, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
              </div>
            ))}
          </div>
          <span data-m="add" className="flex items-center justify-center" style={{ height: 48, borderRadius: 24, background: 'rgba(255,255,255,0.6)', color: accent, fontSize: 16, fontWeight: 600, gap: 6, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.7)' }}>
            <Icon name="Plus" size={18} /> {add}
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'm3-list') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, paddingBottom: 16 })}>
        <M3Top title={title} />
        <div role="radiogroup" className="flex flex-col">
          {methods.map((m, i) => {
            const on = i === sel;
            return (
              <div key={m.title} role="radio" aria-checked={on} data-m={on ? 'method-selected' : 'method'} className="flex items-center" style={{ minHeight: 72, padding: '8px 24px 8px 16px', gap: 16 }}>
                <MethodMark type={m.type} h={28} m3 />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="flex items-center" style={{ gap: 8, fontSize: 16, color: ON }}>
                    <span style={nowrap}>{m.title}</span>
                    {i === def && <span style={{ fontSize: 11, fontWeight: 500, height: 20, padding: '0 8px', display: 'inline-flex', alignItems: 'center', borderRadius: 6, background: SEC, color: ONSEC }}>Default</span>}
                  </span>
                  <span style={{ fontSize: 14, color: ONV }}>{m.sub}</span>
                </div>
                <span className="grid shrink-0 place-items-center" style={{ width: 20, height: 20, borderRadius: 10, boxShadow: `inset 0 0 0 2px ${on ? P : ONV}` }}>
                  {on && <span style={{ width: 10, height: 10, borderRadius: 5, background: P }} />}
                </span>
              </div>
            );
          })}
          <div data-m="add" className="flex items-center" style={{ minHeight: 56, padding: '0 16px', gap: 16, color: P, fontSize: 16, fontWeight: 500, borderTop: `1px solid ${OUTV}` }}>
            <span className="grid place-items-center" style={{ width: 41 }}>
              <Icon name="Plus" size={24} />
            </span>
            {add}
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'm3-upi') {
    const apps = pipes(spec, 'apps');
    const appColors = list(spec, 'appColors');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, paddingBottom: 16 })}>
        <M3Top title={title} />
        <div className="flex flex-col" style={{ padding: '0 16px', gap: 14 }}>
          <span style={{ fontSize: 14, fontWeight: 500, color: P }}>Pay by any UPI app</span>
          <div className="grid" style={{ gridTemplateColumns: `repeat(${apps.length}, minmax(0, 1fr))`, gap: 8 }}>
            {apps.map((a, i) => (
              <div key={a} data-m={i === sel ? 'method-selected' : 'method'} className="flex flex-col items-center" style={{ gap: 6, padding: '12px 4px', borderRadius: 16, background: i === sel ? SEC : 'transparent', boxShadow: i === sel ? undefined : `inset 0 0 0 1px ${OUTV}` }}>
                <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 12, background: appColors[i] ?? P, color: '#fff', fontSize: 16, fontWeight: 700 }}>{a.slice(0, 1)}</span>
                <span style={{ fontSize: 12, color: ON, ...nowrap, maxWidth: '100%' }}>{a}</span>
              </div>
            ))}
          </div>
          <span style={{ fontSize: 14, fontWeight: 500, color: P, marginTop: 4 }}>Or enter UPI ID</span>
          <div className="relative flex items-center" style={{ height: 56, padding: '0 8px 0 16px', borderRadius: 4, boxShadow: `inset 0 0 0 2px ${P}`, gap: 8 }}>
            <span className="absolute" style={{ top: -8, left: 12, padding: '0 4px', background: SURF, fontSize: 12, color: P }}>UPI ID</span>
            <span className="flex-1" style={{ fontSize: 16, color: ON }}>{str(spec, 'vpa')}<span style={{ display: 'inline-block', width: 2, height: 20, background: P, verticalAlign: 'middle', marginLeft: 1 }} /></span>
            <M3Btn kind="text">Verify</M3Btn>
          </div>
          <span className="flex items-center" style={{ gap: 6, fontSize: 12, color: '#146c2e', marginTop: -8, paddingLeft: 16 }}>
            <Icon name="CircleCheck" size={14} /> {str(spec, 'verified')}
          </span>
          <div className="flex flex-col" style={{ borderRadius: 16, background: SC, overflow: 'hidden' }}>
            {methods.map((m, i) => (
              <div key={m.title} className="flex items-center" style={{ minHeight: 56, padding: '0 16px', gap: 14, borderTop: i ? `1px solid ${OUTV}` : undefined }}>
                <MethodMark type={m.type} h={24} m3 />
                <span className="min-w-0 flex-1" style={{ fontSize: 15, color: ON, ...nowrap }}>{m.title}</span>
                <Icon name="ChevronRight" size={20} color={ONV} />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* m3-expressive */
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, padding: 12, gap: 8 })}>
      <span style={{ fontSize: 32, fontWeight: 500, color: ON, padding: '8px 8px 6px' }}>{title}</span>
      {methods.map((m, i) => {
        const on = i === sel;
        return (
          <div key={m.title} data-m={on ? 'method-selected' : 'method'} className="flex items-center" style={{ padding: on ? '20px 18px' : '14px 18px', gap: 14, borderRadius: on ? 28 : 12, background: on ? P : SC, color: on ? '#fff' : ON }}>
            <MethodMark type={m.type} h={on ? 32 : 26} m3 />
            <div className="flex min-w-0 flex-1 flex-col">
              <span style={{ fontSize: on ? 18 : 16, fontWeight: 500, ...nowrap }}>{m.title}</span>
              <span style={{ fontSize: 13, opacity: 0.8 }}>{i === def ? `Default · ${m.sub}` : m.sub}</span>
            </div>
            <span className="grid shrink-0 place-items-center" style={{ width: 32, height: 32, borderRadius: on ? 10 : 16, background: on ? '#fff' : 'transparent', color: P, boxShadow: on ? undefined : `inset 0 0 0 2px ${OUT}` }}>
              {on && <Icon name="Check" size={18} strokeWidth={3} />}
            </span>
          </div>
        );
      })}
      <span data-m="add" className="flex items-center justify-center" style={{ height: 56, borderRadius: 28, background: SEC, color: ONSEC, fontSize: 16, fontWeight: 500, gap: 8, marginTop: 4 }}>
        <Icon name="Plus" size={20} /> {add}
      </span>
    </div>
  );
}

/* ================================================================== */
/* 6. Promo code                                                       */
/* ================================================================== */

/**
 * kind: states (collapsed → error → applied, stacked) · inline (summary with field + applied chip) · ai (auto-applied best code)
 *       ios-grouped (text-field row + error footer) · ios-applied (code capsule + savings) · ios-glass (Liquid Glass capsule field)
 *       m3-field (outlined field, error) · m3-applied (input chip) · m3-expressive (pill field + cookie badge)
 * spec: code · bad (invalid code) · error · saving · subtotal · total · offers| ("CODE·desc·saving")
 */
export function PromoCodeR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'states');
  const code = str(spec, 'code', 'FALL25');
  const bad = str(spec, 'bad', 'WELCOME10');
  const error = str(spec, 'error');
  const saving = str(spec, 'saving');
  const desc = str(spec, 'desc');
  const subtotal = str(spec, 'subtotal');
  const total = str(spec, 'total');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#3b5bdb');
  const w = num(spec, 'width', kind.startsWith('ios') || kind.startsWith('m3') ? 350 : 380);
  const caption = (t: string) => <span style={{ fontSize: 11, fontWeight: 600, color: '#98a2b3', textTransform: 'uppercase', letterSpacing: 0.8 }}>{t}</span>;
  const webChip = (
    <span data-m="chip" className="inline-flex items-center" style={{ height: 30, padding: '0 6px 0 10px', borderRadius: 8, gap: 6, background: '#f2f4f7', fontSize: 13, fontWeight: 600, color: BODY, letterSpacing: 0.4 }}>
      <Icon name="Tag" size={14} color={SUB} />
      {code}
      <span className="grid place-items-center" style={{ width: 20, height: 20, borderRadius: 4, color: SUB }} aria-label={`Remove ${code}`}>
        <Icon name="X" size={14} />
      </span>
    </span>
  );

  if (kind === 'states') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 20, gap: 18, borderRadius: 16, background: '#fff', boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div className="flex flex-col" style={{ gap: 8 }}>
          {caption('1 · Collapsed')}
          <span data-m="link" className="inline-flex items-center" style={{ gap: 6, fontSize: 14, fontWeight: 500, color: accent }}>
            <Icon name="Ticket" size={16} /> Have a promo code?
          </span>
        </div>
        <div className="flex flex-col" style={{ gap: 8 }}>
          {caption('2 · Invalid')}
          <div className="flex" style={{ gap: 8 }}>
            <span data-m="field-error" className="flex min-w-0 flex-1 items-center" style={{ height: 42, padding: '0 12px', borderRadius: 8, boxShadow: 'inset 0 0 0 1px #fda29b, 0 0 0 4px #fee4e2', fontSize: 14, color: INK, letterSpacing: 0.4, gap: 8 }}>
              <span className="flex-1">{bad}</span>
              <Icon name="CircleAlert" size={16} color="#d92d20" />
            </span>
            <span className="flex items-center" style={{ height: 42, padding: '0 16px', borderRadius: 8, background: INK, color: '#fff', fontSize: 14, fontWeight: 600 }}>Apply</span>
          </div>
          <span role="alert" style={{ fontSize: 13, color: '#d92d20' }}>{error}</span>
        </div>
        <div className="flex flex-col" style={{ gap: 8 }}>
          {caption('3 · Applied')}
          <div className="flex items-center justify-between">
            {webChip}
            <span style={{ fontSize: 14, fontWeight: 600, color: '#067647' }}>{saving}</span>
          </div>
          <span style={{ fontSize: 13, color: SUB }}>{desc}</span>
        </div>
      </div>
    );
  }

  if (kind === 'inline') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 20, gap: 14, borderRadius: 16, background: '#fff', boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <span style={{ fontSize: 14, fontWeight: 500, color: BODY }}>Gift card or discount code</span>
        <div className="flex" style={{ gap: 8 }}>
          <span data-m="field" className="flex min-w-0 flex-1 items-center" style={{ height: 44, padding: '0 12px', borderRadius: 8, boxShadow: `inset 0 0 0 1px ${accent}, 0 0 0 4px ${alpha(accent, 0.15)}`, fontSize: 15, color: INK, letterSpacing: 0.6 }}>
            {str(spec, 'typing', 'FREESHIP')}
            <span style={{ width: 1.5, height: 18, background: accent, marginLeft: 1 }} />
          </span>
          <span className="flex items-center" style={{ height: 44, padding: '0 18px', borderRadius: 8, background: accent, color: '#fff', fontSize: 14, fontWeight: 600 }}>Apply</span>
        </div>
        <div className="flex flex-wrap" style={{ gap: 8 }}>{webChip}</div>
        <div className="flex flex-col" style={{ gap: 8, paddingTop: 12, borderTop: `1px solid ${LINE}`, fontSize: 14 }}>
          <span className="flex justify-between" style={{ color: SUB }}>
            Subtotal <span style={{ color: INK }}>{subtotal}</span>
          </span>
          <span className="flex justify-between" style={{ color: SUB }}>
            <span className="inline-flex items-center" style={{ gap: 6 }}>
              Discount <Icon name="Tag" size={13} /> <span style={{ fontSize: 12, letterSpacing: 0.4 }}>{code}</span>
            </span>
            <span style={{ color: '#067647', fontWeight: 500 }}>{saving}</span>
          </span>
          <span className="flex justify-between" style={{ fontSize: 16, fontWeight: 600, color: INK, paddingTop: 4 }}>
            Total <span>{total}</span>
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'ai') {
    const offers = pipes(spec, 'offers').map((o) => o.split('·').map((s) => s.trim()));
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 18, gap: 12, borderRadius: 16, background: '#fff', boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div data-m="ai" className="flex items-start" style={{ gap: 12, padding: 14, borderRadius: 12, background: 'linear-gradient(135deg, #f4f3ff, #ecfdf3)', boxShadow: 'inset 0 0 0 1px #e4e0ff' }}>
          <span className="grid shrink-0 place-items-center" style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg, #7a5af8, #17b26a)', color: '#fff' }}>
            <Icon name="Sparkles" size={17} />
          </span>
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 3 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: INK }}>Best offer applied automatically</span>
            <span style={{ fontSize: 13, color: BODY, lineHeight: 1.4 }}>{desc}</span>
          </div>
          <span style={{ fontSize: 15, fontWeight: 700, color: '#067647', whiteSpace: 'nowrap' }}>{saving}</span>
        </div>
        <span style={{ fontSize: 12, fontWeight: 600, color: SUB, textTransform: 'uppercase', letterSpacing: 0.6 }}>Compared {offers.length + 1} codes</span>
        <div className="flex flex-col" style={{ gap: 6 }}>
          {[[code, str(spec, 'codeDesc'), saving], ...offers].map(([c, d, s], i) => (
            <div key={c} data-m={i === 0 ? 'best' : 'offer'} className="flex items-center" style={{ gap: 10, padding: '8px 10px', borderRadius: 10, boxShadow: i === 0 ? 'inset 0 0 0 1.5px #17b26a' : `inset 0 0 0 1px ${LINE}` }}>
              <span style={{ fontSize: 12.5, fontWeight: 700, letterSpacing: 0.5, padding: '3px 7px', borderRadius: 6, border: `1px dashed ${i === 0 ? '#17b26a' : '#d0d5dd'}`, color: i === 0 ? '#067647' : BODY }}>{c}</span>
              <span className="min-w-0 flex-1" style={{ fontSize: 13, color: SUB, ...nowrap }}>{d}</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: i === 0 ? '#067647' : BODY }}>{s}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between" style={{ fontSize: 12, color: '#98a2b3' }}>
          <span className="inline-flex items-center" style={{ gap: 4 }}>
            <Icon name="Sparkles" size={12} /> AI-checked just now
          </span>
          <span style={{ color: accent, fontWeight: 600 }}>Enter a different code</span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-grouped') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: IBG, paddingBottom: 20 })}>
        <IosNav title="Checkout" back="Bag" />
        <div className="flex flex-col" style={{ padding: '8px 16px', gap: 22 }}>
          <IosGroup
            header="Promo code"
            footer={
              <span className="inline-flex items-center" style={{ gap: 4, color: IRED }}>
                <Icon name="CircleAlert" size={13} /> {error}
              </span>
            }
            m="field-error"
          >
            <IosRow last>
              <Icon name="Ticket" size={20} color={ISUB} />
              <span className="flex-1" style={{ letterSpacing: 0.4 }}>{bad}</span>
              <span className="grid place-items-center" style={{ width: 18, height: 18, borderRadius: 9, background: 'rgba(60,60,67,0.3)', color: '#fff' }}>
                <Icon name="X" size={11} strokeWidth={3} />
              </span>
              <span style={{ fontSize: 17, fontWeight: 600, color: accent }}>Apply</span>
            </IosRow>
          </IosGroup>
          <IosGroup>
            <IosRow>
              <span className="flex-1">Subtotal</span>
              <span style={{ color: ISUB }}>{subtotal}</span>
            </IosRow>
            <IosRow last>
              <span className="flex-1" style={{ fontWeight: 600 }}>Total</span>
              <span style={{ fontWeight: 600 }}>{subtotal}</span>
            </IosRow>
          </IosGroup>
        </div>
      </div>
    );
  }

  if (kind === 'ios-applied') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: IBG, paddingBottom: 20 })}>
        <IosNav title="Checkout" back="Bag" />
        <div className="flex flex-col" style={{ padding: '8px 16px', gap: 22 }}>
          <IosGroup header="Offers" footer={desc}>
            <IosRow h={56} m="chip">
              <span className="inline-flex items-center" style={{ height: 32, padding: '0 6px 0 12px', borderRadius: 16, gap: 6, background: alpha(IGREEN, 0.15), color: '#248a3d', fontSize: 15, fontWeight: 600, letterSpacing: 0.4 }}>
                <Icon name="Tag" size={15} />
                {code}
                <span className="grid place-items-center" style={{ width: 20, height: 20, borderRadius: 10, background: alpha('#248a3d', 0.2) }}>
                  <Icon name="X" size={12} strokeWidth={3} />
                </span>
              </span>
              <span className="flex-1" />
              <span style={{ color: '#248a3d', fontWeight: 600 }}>{saving}</span>
            </IosRow>
            <IosRow last>
              <span style={{ color: accent }}>Add Another Code</span>
            </IosRow>
          </IosGroup>
          <IosGroup>
            <IosRow>
              <span className="flex-1">Subtotal</span>
              <span style={{ color: ISUB }}>{subtotal}</span>
            </IosRow>
            <IosRow>
              <span className="flex-1">Discount</span>
              <span style={{ color: '#248a3d' }}>{saving}</span>
            </IosRow>
            <IosRow last>
              <span className="flex-1" style={{ fontWeight: 600 }}>Total</span>
              <span style={{ fontWeight: 600 }}>{total}</span>
            </IosRow>
          </IosGroup>
        </div>
      </div>
    );
  }

  if (kind === 'ios-glass') {
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, w, { padding: '24px 14px 18px', gap: 14, borderRadius: 32, background: aurora('#ffd8c2', '#ffc2dc', '#d6f5ff', '#fbf6f2') })}>
        <span style={{ fontSize: 13, fontWeight: 600, color: ISUB, textTransform: 'uppercase', padding: '0 8px' }}>Promo code</span>
        <div data-m="field" className="flex items-center" style={{ ...GLASS, height: 56, padding: '0 6px 0 18px', borderRadius: 28, gap: 10 }}>
          <Icon name="Ticket" size={20} color={ISUB} />
          <span className="flex-1" style={{ fontSize: 17, letterSpacing: 0.6 }}>
            {str(spec, 'typing', 'GLOW')}
            <span style={{ display: 'inline-block', width: 2, height: 20, background: accent, verticalAlign: 'middle', marginLeft: 1 }} />
          </span>
          <span className="flex items-center" style={{ height: 44, padding: '0 20px', borderRadius: 22, background: accent, color: '#fff', fontSize: 17, fontWeight: 600 }}>Apply</span>
        </div>
        <div className="flex flex-wrap" style={{ gap: 8, padding: '0 4px' }}>
          <span data-m="chip" className="inline-flex items-center" style={{ ...GLASS, height: 36, padding: '0 8px 0 14px', borderRadius: 18, gap: 8, fontSize: 15, fontWeight: 600, letterSpacing: 0.4, color: '#000' }}>
            <span className="grid place-items-center" style={{ width: 18, height: 18, borderRadius: 9, background: IGREEN, color: '#fff' }}>
              <Icon name="Check" size={12} strokeWidth={3} />
            </span>
            {code}
            <span style={{ color: '#248a3d' }}>{saving}</span>
            <Icon name="X" size={15} color={ISUB} strokeWidth={2.6} />
          </span>
        </div>
        <div className="flex flex-col" style={{ ...GLASS, borderRadius: 22, padding: '12px 16px', gap: 8, fontSize: 15 }}>
          <span className="flex justify-between">
            Subtotal <span style={{ color: ISUB }}>{subtotal}</span>
          </span>
          <span className="flex justify-between">
            {code} <span style={{ color: '#248a3d' }}>{saving}</span>
          </span>
          <span className="flex justify-between" style={{ fontWeight: 600, fontSize: 17 }}>
            Total <span>{total}</span>
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'm3-field') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, paddingBottom: 16 })}>
        <M3Top title="Checkout" />
        <div className="flex flex-col" style={{ padding: '4px 16px', gap: 20 }}>
          <div className="flex items-start" style={{ gap: 8 }}>
            <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 4 }}>
              <div data-m="field-error" className="relative flex items-center" style={{ height: 56, padding: '0 12px 0 16px', borderRadius: 4, boxShadow: `inset 0 0 0 2px ${ERR}`, gap: 8 }}>
                <span className="absolute" style={{ top: -8, left: 12, padding: '0 4px', background: SURF, fontSize: 12, color: ERR }}>Promo code</span>
                <span className="flex-1" style={{ fontSize: 16, color: ON, letterSpacing: 0.5 }}>{bad}</span>
                <Icon name="CircleAlert" size={24} color={ERR} />
              </div>
              <span role="alert" style={{ fontSize: 12, color: ERR, padding: '0 16px' }}>{error}</span>
            </div>
            <M3Btn kind="tonal" h={56} style={{ borderRadius: 16 }}>Apply</M3Btn>
          </div>
          <div className="flex items-center" style={{ minHeight: 56, gap: 16, color: ON, fontSize: 16 }}>
            <Icon name="Ticket" size={24} color={ONV} />
            <div className="flex flex-1 flex-col">
              <span>See available offers</span>
              <span style={{ fontSize: 14, color: ONV }}>{str(spec, 'offersHint', '2 offers for your bag')}</span>
            </div>
            <Icon name="ChevronRight" size={24} color={ONV} />
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'm3-applied') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, paddingBottom: 16 })}>
        <M3Top title="Checkout" />
        <div className="flex flex-col" style={{ padding: '0 16px', gap: 12 }}>
          <span style={{ fontSize: 14, fontWeight: 500, color: P }}>Promo code</span>
          <div className="flex flex-wrap items-center" style={{ gap: 8 }}>
            <span data-m="chip" className="inline-flex items-center" style={{ height: 32, padding: '0 8px', borderRadius: 8, gap: 8, background: SEC, color: ONSEC, fontSize: 14, fontWeight: 500 }}>
              <Icon name="Tag" size={18} />
              {code}
              <Icon name="X" size={18} />
            </span>
            <span style={{ fontSize: 14, color: '#146c2e', fontWeight: 500 }}>{saving} applied</span>
          </div>
          <span style={{ fontSize: 14, color: ONV }}>{desc}</span>
          <div className="flex flex-col" style={{ padding: 16, gap: 10, borderRadius: 12, background: SC, fontSize: 14, color: ONV, marginTop: 4 }}>
            <span className="flex justify-between">
              Subtotal <span style={{ color: ON }}>{subtotal}</span>
            </span>
            <span className="flex justify-between">
              Discount <span style={{ color: '#146c2e' }}>{saving}</span>
            </span>
            <span className="flex justify-between" style={{ fontSize: 16, color: ON, fontWeight: 500 }}>
              Total <span>{total}</span>
            </span>
          </div>
        </div>
      </div>
    );
  }

  /* m3-expressive */
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, padding: 16, gap: 14, borderRadius: 28 })}>
      <div data-m="applied" className="relative flex items-center overflow-hidden" style={{ padding: 18, gap: 14, borderRadius: 28, background: '#c4eed0', color: '#002111' }}>
        <Cookie size={64} color="#0f6d3a">
          <Icon name="Percent" size={26} color="#fff" strokeWidth={2.6} />
        </Cookie>
        <div className="flex min-w-0 flex-1 flex-col">
          <span style={{ fontSize: 14, fontWeight: 500 }}>{code} applied</span>
          <span style={{ fontSize: 36, lineHeight: 1.1, fontWeight: 500 }}>{saving}</span>
          <span style={{ fontSize: 13, opacity: 0.8 }}>{desc}</span>
        </div>
        <span className="grid shrink-0 place-items-center" style={{ width: 40, height: 40, borderRadius: 20, background: 'rgba(0,33,17,0.1)' }}>
          <Icon name="X" size={20} />
        </span>
      </div>
      <div data-m="field" className="flex items-center" style={{ height: 64, padding: '0 8px 0 24px', borderRadius: 32, background: SCH, gap: 10 }}>
        <span className="flex-1" style={{ fontSize: 16, color: ONV }}>Add another code</span>
        <span className="flex items-center" style={{ height: 48, padding: '0 22px', borderRadius: 16, background: P, color: '#fff', fontSize: 16, fontWeight: 500 }}>Apply</span>
      </div>
      <span className="flex justify-between" style={{ fontSize: 22, color: ON, padding: '0 8px' }}>
        Total <span style={{ fontWeight: 500 }}>{total}</span>
      </span>
    </div>
  );
}

/* ================================================================== */
/* 7. Order tracking                                                   */
/* ================================================================== */

/** Stylised street map with a route from depot to door and the courier's position. */
function MapSnip({ h, accent, dark, style, courier = 0.62 }: { h: number; accent: string; dark?: boolean; style?: CSSProperties; courier?: number }) {
  const land = dark ? '#1f2329' : '#eef0ea';
  const road = dark ? '#363b44' : '#ffffff';
  const park = dark ? '#1f3a2c' : '#d4ecd0';
  const water = dark ? '#16304a' : '#c6e2f7';
  const block = dark ? '#262a31' : '#e3e5de';
  const route = 'M30 150 L30 110 L110 110 L110 62 L210 62 L210 30 L262 30';
  const cx = courier < 0.5 ? 110 : 110 + (courier - 0.5) * 2 * 100;
  const cy = courier < 0.5 ? 110 - courier * 2 * 48 : 62;
  return (
    <div data-m="map" className="relative overflow-hidden" style={{ height: h, background: land, ...style }}>
      <svg viewBox="0 0 300 170" preserveAspectRatio="xMidYMid slice" className="absolute" style={{ inset: 0, width: '100%', height: '100%' }} aria-hidden>
        <path d="M210 170 Q240 120 300 112 L300 170Z" fill={water} />
        <rect x="128" y="76" width="66" height="44" rx="6" fill={park} />
        {[[40, 14, 56, 34], [44, 124, 52, 30], [124, 128, 72, 30], [228, 46, 60, 0], [10, 60, 84, 34], [230, 50, 56, 40]].map(([x, y, w, hh], i) => (hh ? <rect key={i} x={x} y={y} width={w} height={hh} rx="4" fill={block} /> : null))}
        {['M0 110 L300 110', 'M0 62 L300 62', 'M110 0 L110 170', 'M210 0 L210 170', 'M30 0 L30 170', 'M0 30 L300 30', 'M0 150 L200 150'].map((d) => (
          <path key={d} d={d} stroke={road} strokeWidth="9" fill="none" />
        ))}
        <path d={route} stroke={alpha(accent, 0.3)} strokeWidth="6" fill="none" strokeLinejoin="round" />
        <path d={route} stroke={accent} strokeWidth="4" fill="none" strokeLinejoin="round" strokeDasharray={`${courier * 380} 1000`} />
        <circle cx="30" cy="150" r="5" fill="#fff" stroke={accent} strokeWidth="3" />
      </svg>
      <span className="absolute grid place-items-center" style={{ left: `${(262 / 300) * 100}%`, top: `${(30 / 170) * 100}%`, width: 28, height: 28, marginLeft: -14, marginTop: -28, color: dark ? '#fff' : INK }}>
        <Icon name="MapPin" size={28} fill={dark ? '#fff' : INK} color={dark ? '#000' : '#fff'} strokeWidth={1.5} />
      </span>
      <span data-m="courier" className="absolute grid place-items-center" style={{ left: `${(cx / 300) * 100}%`, top: `${(cy / 170) * 100}%`, width: 32, height: 32, marginLeft: -16, marginTop: -16, borderRadius: 16, background: accent, color: '#fff', boxShadow: `0 0 0 6px ${alpha(accent, 0.22)}, 0 2px 6px rgba(0,0,0,0.25)` }}>
        <Icon name="Truck" size={16} />
      </span>
    </div>
  );
}

/**
 * kind: timeline (card with vertical timeline) · map (map snippet + horizontal progress) · bento (ETA/map/courier/timeline tiles)
 *       ios-detail (map + timeline) · ios-live (Live Activity on Lock Screen + Dynamic Island) · ios-list (grouped list)
 *       m3-detail (list timeline) · m3-expressive (oversized ETA + wavy progress) · m3-live (Live Update notification)
 * spec: steps| ("Label·time·detail") · current · eta · etaSub · courier · tracking · orderNo · product · address
 */
export function OrderTrackingR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'timeline');
  const steps = pipes(spec, 'steps').map((s) => {
    const [label, time, detail] = s.split('·').map((x) => x.trim());
    return { label: label ?? '', time: time ?? '', detail: detail ?? '' };
  });
  const cur = num(spec, 'current', 2);
  const eta = str(spec, 'eta');
  const etaSub = str(spec, 'etaSub');
  const courier = str(spec, 'courier');
  const tracking = str(spec, 'tracking');
  const orderNo = str(spec, 'orderNo');
  const product = str(spec, 'product', 'sneaker');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#3b5bdb');
  const w = num(spec, 'width', kind.startsWith('ios') || kind.startsWith('m3') ? 350 : 400);
  const progress = steps.length > 1 ? cur / (steps.length - 1) : 0;

  const vTimeline = (o: { done: string; idle: string; text: string; sub: string; fs?: number; line?: string; icons?: boolean }) => (
    <div data-m="timeline" className="flex flex-col">
      {steps.map((s, i) => {
        const done = i < cur;
        const now = i === cur;
        const last = i === steps.length - 1;
        const icons = ['ShoppingBag', 'Package', 'Truck', 'House'];
        return (
          <div key={s.label} className="flex" style={{ gap: 12 }}>
            <div className="flex flex-col items-center" style={{ width: 24 }}>
              <span className="grid shrink-0 place-items-center" style={{ width: 24, height: 24, borderRadius: 12, background: done || now ? o.done : 'transparent', boxShadow: done || now ? (now ? `0 0 0 5px ${alpha(o.done, 0.18)}` : undefined) : `inset 0 0 0 2px ${o.idle}`, color: '#fff' }}>
                {done && <Icon name="Check" size={14} strokeWidth={3} />}
                {now && (o.icons ? <Icon name={icons[i] ?? 'Truck'} size={13} /> : <span style={{ width: 8, height: 8, borderRadius: 4, background: '#fff' }} />)}
              </span>
              {!last && <span style={{ flex: 1, width: 2, minHeight: 18, background: done ? o.done : o.line ?? o.idle, margin: '2px 0' }} />}
            </div>
            <div className="flex min-w-0 flex-1 flex-col" style={{ paddingBottom: last ? 0 : 14, gap: 1 }}>
              <div className="flex items-baseline justify-between" style={{ gap: 8 }}>
                <span style={{ fontSize: o.fs ?? 14, fontWeight: now ? 600 : 500, color: done || now ? o.text : o.sub }}>{s.label}</span>
                <span style={{ fontSize: 12.5, color: o.sub, whiteSpace: 'nowrap' }}>{s.time}</span>
              </div>
              {s.detail && <span style={{ fontSize: 13, color: o.sub, lineHeight: 1.35 }}>{s.detail}</span>}
            </div>
          </div>
        );
      })}
    </div>
  );

  if (kind === 'timeline') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 20, gap: 16, borderRadius: 16, background: '#fff', boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div className="flex items-start" style={{ gap: 14 }}>
          <Art kind={product} style={{ width: 56, height: 56, borderRadius: 10, flexShrink: 0, background: '#f2f4f7' }} />
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
            <span style={{ fontSize: 13, color: SUB }}>{orderNo}</span>
            <span data-m="eta" style={{ fontSize: 20, fontWeight: 700, color: INK, letterSpacing: -0.3 }}>{eta}</span>
            <span style={{ fontSize: 13, color: '#067647', fontWeight: 500 }}>{etaSub}</span>
          </div>
        </div>
        <div data-m="courier" className="flex items-center" style={{ gap: 10, padding: '10px 12px', borderRadius: 10, background: '#f9fafb', fontSize: 13 }}>
          <Icon name="Truck" size={16} color={SUB} />
          <span style={{ color: BODY, fontWeight: 500 }}>{courier}</span>
          <span className="min-w-0 flex-1" style={{ color: SUB, fontVariantNumeric: 'tabular-nums', ...nowrap }}>{tracking}</span>
          <Icon name="Copy" size={15} color={SUB} />
        </div>
        {vTimeline({ done: accent, idle: '#d0d5dd', text: INK, sub: SUB, line: LINE })}
        <div className="flex" style={{ gap: 8 }}>
          <span className="flex flex-1 items-center justify-center" style={{ height: 40, borderRadius: 8, boxShadow: 'inset 0 0 0 1px #d0d5dd', fontSize: 14, fontWeight: 600, color: INK }}>Delivery instructions</span>
          <span className="flex flex-1 items-center justify-center" style={{ height: 40, borderRadius: 8, background: accent, color: '#fff', fontSize: 14, fontWeight: 600 }}>Track on map</span>
        </div>
      </div>
    );
  }

  if (kind === 'map') {
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, w, { borderRadius: 16, background: '#fff', boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <MapSnip h={170} accent={accent} courier={0.35 + progress * 0.4} />
        <div className="flex flex-col" style={{ padding: 18, gap: 14 }}>
          <div className="flex items-end justify-between" style={{ gap: 10 }}>
            <div className="flex flex-col">
              <span style={{ fontSize: 13, color: SUB }}>{steps[cur]?.label}</span>
              <span data-m="eta" style={{ fontSize: 22, fontWeight: 700, color: INK, letterSpacing: -0.4 }}>{eta}</span>
            </div>
            <span style={{ fontSize: 13, color: SUB, textAlign: 'right' }}>{etaSub}</span>
          </div>
          <div data-m="progress" className="flex flex-col" style={{ gap: 8 }}>
            <div className="flex" style={{ gap: 4 }}>
              {steps.map((s, i) => (
                <span key={s.label} style={{ flex: 1, height: 6, borderRadius: 3, background: i <= cur ? accent : LINE, opacity: i === cur ? 0.6 : 1 }} />
              ))}
            </div>
            <div className="grid" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))`, fontSize: 12, color: SUB }}>
              {steps.map((s, i) => (
                <span key={s.label} style={{ fontWeight: i === cur ? 600 : 400, color: i === cur ? INK : SUB, ...nowrap }}>{s.label}</span>
              ))}
            </div>
          </div>
          <div className="flex items-center" style={{ gap: 12, paddingTop: 12, borderTop: `1px solid ${LINE}` }}>
            <span className="grid place-items-center" style={{ width: 36, height: 36, borderRadius: 18, background: alpha(accent, 0.12), color: accent, fontSize: 13, fontWeight: 700 }}>{str(spec, 'driver', 'D').slice(0, 1)}</span>
            <div className="flex min-w-0 flex-1 flex-col">
              <span style={{ fontSize: 14, fontWeight: 600, color: INK }}>{str(spec, 'driver')}</span>
              <span style={{ fontSize: 12.5, color: SUB, ...nowrap }}>{courier} · {tracking}</span>
            </div>
            {['MessageCircle', 'Phone'].map((ic) => (
              <span key={ic} className="grid place-items-center" style={{ width: 36, height: 36, borderRadius: 18, boxShadow: `inset 0 0 0 1px ${LINE}`, color: BODY }}>
                <Icon name={ic} size={16} />
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'bento') {
    return (
      <div data-m-root className="grid" style={root(platform, num(spec, 'width', 440), { padding: 12, gap: 10, borderRadius: 24, background: '#f4f4f5', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)' })}>
        <div data-m="eta" className="flex flex-col justify-between" style={{ padding: 18, borderRadius: 18, background: accent, color: '#fff', minHeight: 150 }}>
          <span className="inline-flex items-center" style={{ gap: 6, fontSize: 13, fontWeight: 500, opacity: 0.85 }}>
            <Icon name="Clock" size={14} /> {steps[cur]?.label}
          </span>
          <div className="flex flex-col">
            <span style={{ fontSize: 40, lineHeight: 1, fontWeight: 800, letterSpacing: -1.4 }}>{eta}</span>
            <span style={{ fontSize: 13, opacity: 0.85, marginTop: 4 }}>{etaSub}</span>
          </div>
        </div>
        <MapSnip h={150} accent={accent} style={{ borderRadius: 18 }} courier={0.7} />
        <div data-m="timeline" className="flex flex-col" style={{ gridColumn: 'span 2', padding: 16, borderRadius: 18, background: '#fff', gap: 10 }}>
          <div className="flex items-center justify-between">
            <span style={{ fontSize: 14, fontWeight: 600, color: INK }}>{orderNo}</span>
            <span style={{ fontSize: 12.5, color: SUB }}>{courier} · {tracking}</span>
          </div>
          <div className="flex" style={{ gap: 4 }}>
            {steps.map((s, i) => (
              <div key={s.label} className="flex min-w-0 flex-1 flex-col" style={{ gap: 6 }}>
                <span style={{ height: 6, borderRadius: 3, background: i < cur ? accent : i === cur ? alpha(accent, 0.45) : LINE }} />
                <span style={{ fontSize: 12, fontWeight: i === cur ? 600 : 500, color: i <= cur ? INK : '#98a2b3', ...nowrap }}>{s.label}</span>
                <span style={{ fontSize: 11.5, color: SUB, ...nowrap }}>{s.time}</span>
              </div>
            ))}
          </div>
        </div>
        <div data-m="product" className="flex items-center" style={{ padding: 12, borderRadius: 18, background: '#fff', gap: 10 }}>
          <Art kind={product} style={{ width: 44, height: 44, borderRadius: 10, flexShrink: 0, background: '#f2f4f7' }} />
          <span style={{ fontSize: 13, fontWeight: 500, color: INK, lineHeight: 1.3 }}>{str(spec, 'productName')}</span>
        </div>
        <div data-m="address" className="flex items-center" style={{ padding: 12, borderRadius: 18, background: '#fff', gap: 10 }}>
          <span className="grid shrink-0 place-items-center" style={{ width: 36, height: 36, borderRadius: 10, background: '#f2f4f7', color: BODY }}>
            <Icon name="House" size={18} />
          </span>
          <span style={{ fontSize: 13, color: BODY, lineHeight: 1.3 }}>{str(spec, 'address')}</span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-detail') {
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, w, { background: IBG })}>
        <MapSnip h={220} accent={accent} courier={0.62} />
        <span className="absolute grid place-items-center" style={{ ...GLASS, top: 12, left: 12, width: 36, height: 36, borderRadius: 18 }}>
          <Icon name="ChevronLeft" size={20} strokeWidth={2.6} />
        </span>
        <div className="relative flex flex-col" style={{ marginTop: -20, borderRadius: '20px 20px 0 0', background: IBG, padding: '18px 16px 20px', gap: 16 }}>
          <div className="flex flex-col" style={{ gap: 2 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: accent, textTransform: 'uppercase' }}>{steps[cur]?.label}</span>
            <span data-m="eta" style={{ fontSize: 28, fontWeight: 700, letterSpacing: 0.2 }}>{eta}</span>
            <span style={{ fontSize: 15, color: ISUB }}>{etaSub}</span>
          </div>
          <div className="flex flex-col" style={{ padding: 16, borderRadius: 12, background: '#fff' }}>
            {vTimeline({ done: accent, idle: 'rgba(60,60,67,0.25)', text: '#000', sub: ISUB, fs: 16 })}
          </div>
          <IosGroup>
            <IosRow last m="courier">
              <Icon name="Truck" size={20} color={ISUB} />
              <div className="flex min-w-0 flex-1 flex-col">
                <span style={{ fontSize: 16 }}>{courier}</span>
                <span style={{ fontSize: 13, color: ISUB }}>{tracking}</span>
              </div>
              <Icon name="ChevronRight" size={15} color="rgba(60,60,67,0.3)" strokeWidth={2.6} />
            </IosRow>
          </IosGroup>
        </div>
      </div>
    );
  }

  if (kind === 'ios-live') {
    return (
      <div data-m-root className="relative flex flex-col items-center overflow-hidden" style={root(platform, w, { height: num(spec, 'height', 470), padding: '12px 10px', gap: 14, borderRadius: 40, background: 'radial-gradient(90% 60% at 20% 10%, #f59e0b 0%, transparent 60%), radial-gradient(80% 60% at 90% 80%, #db2777 0%, transparent 60%), #3b0764', color: '#fff' })}>
        <div data-m="island" className="flex items-center justify-between" style={{ width: 230, height: 37, padding: '0 12px 0 8px', borderRadius: 20, background: '#000' }}>
          <span className="grid place-items-center" style={{ width: 24, height: 24, borderRadius: 12, background: accent }}>
            <Icon name="Truck" size={13} />
          </span>
          <span style={{ fontSize: 14, fontWeight: 600, color: accent }}>{str(spec, 'islandText', '12 min')}</span>
        </div>
        <div className="flex flex-col items-center" style={{ marginTop: 18 }}>
          <span style={{ fontSize: 17, fontWeight: 600, opacity: 0.85 }}>{str(spec, 'date', 'Thursday 29 October')}</span>
          <span style={{ fontSize: 84, lineHeight: 1, fontWeight: 600, letterSpacing: -2 }}>{str(spec, 'clock', '2:41')}</span>
        </div>
        <div data-m="live-activity" className="flex flex-col" style={{ ...GLASS_DARK, width: '100%', marginTop: 'auto', padding: 16, borderRadius: 26, gap: 12 }}>
          <div className="flex items-center" style={{ gap: 12 }}>
            <span className="grid shrink-0 place-items-center" style={{ width: 40, height: 40, borderRadius: 10, background: accent }}>
              <Icon name="Package" size={22} />
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <span style={{ fontSize: 15, fontWeight: 600 }}>{steps[cur]?.label}</span>
              <span style={{ fontSize: 13, color: 'rgba(235,235,245,0.7)', ...nowrap }}>{etaSub}</span>
            </div>
            <span className="flex flex-col items-end">
              <span data-m="eta" style={{ fontSize: 22, fontWeight: 700, color: accent }}>{eta}</span>
            </span>
          </div>
          <div className="relative" style={{ height: 22 }}>
            <span className="absolute" style={{ left: 0, right: 0, top: 9, height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.2)' }} />
            <span className="absolute" style={{ left: 0, width: `${Math.max(8, progress * 100)}%`, top: 9, height: 4, borderRadius: 2, background: accent }} />
            {steps.map((s, i) => (
              <span key={s.label} className="absolute grid place-items-center" style={{ left: `${(i / Math.max(1, steps.length - 1)) * 100}%`, top: 0, width: 22, height: 22, marginLeft: i === 0 ? 0 : i === steps.length - 1 ? -22 : -11, borderRadius: 11, background: i <= cur ? accent : '#3a3a3c', color: '#fff' }}>
                <Icon name={['ShoppingBag', 'Package', 'Truck', 'House'][i] ?? 'Circle'} size={12} />
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-list') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: IBG, paddingBottom: 20 })}>
        <IosNav title={orderNo} back="Orders" />
        <div className="flex flex-col" style={{ padding: '8px 16px', gap: 22 }}>
          <div className="flex items-center" style={{ gap: 14, padding: '4px 4px' }}>
            <Art kind={product} style={{ width: 64, height: 64, borderRadius: 12, flexShrink: 0, background: '#fff' }} />
            <div className="flex min-w-0 flex-1 flex-col">
              <span data-m="eta" style={{ fontSize: 22, fontWeight: 700 }}>{eta}</span>
              <span style={{ fontSize: 15, color: ISUB }}>{etaSub}</span>
            </div>
          </div>
          <IosGroup header="Shipment" m="timeline">
            {steps.map((s, i) => {
              const done = i <= cur;
              return (
                <IosRow key={s.label} last={i === steps.length - 1} inset={52} h={60}>
                  <span className="grid shrink-0 place-items-center" style={{ width: 24, height: 24, borderRadius: 12, background: done ? (i === cur ? accent : IGREEN) : IFILL, color: '#fff' }}>
                    {done && <Icon name={i === cur ? 'Truck' : 'Check'} size={13} strokeWidth={3} />}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span style={{ fontSize: 16, fontWeight: i === cur ? 600 : 400, color: done ? '#000' : ISUB }}>{s.label}</span>
                    {s.detail && <span style={{ fontSize: 13, color: ISUB, ...nowrap }}>{s.detail}</span>}
                  </div>
                  <span style={{ fontSize: 15, color: ISUB }}>{s.time}</span>
                </IosRow>
              );
            })}
          </IosGroup>
          <IosGroup header="Carrier">
            <IosRow>
              <span className="flex-1">{courier}</span>
              <span style={{ color: ISUB, fontSize: 15 }}>{tracking}</span>
            </IosRow>
            <IosRow last>
              <span style={{ color: accent }}>Track on Carrier Website</span>
            </IosRow>
          </IosGroup>
        </div>
      </div>
    );
  }

  if (kind === 'm3-detail') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, paddingBottom: 16 })}>
        <M3Top title={orderNo} actions={['Share']} />
        <div className="flex flex-col" style={{ padding: '0 16px', gap: 16 }}>
          <MapSnip h={150} accent={accent} style={{ borderRadius: 16 }} courier={0.6} />
          <div className="flex flex-col" style={{ gap: 2 }}>
            <span data-m="eta" style={{ fontSize: 24, color: ON }}>{eta}</span>
            <span style={{ fontSize: 14, color: ONV }}>{etaSub}</span>
          </div>
          {vTimeline({ done: P, idle: OUTV, text: ON, sub: ONV, icons: true })}
          <div data-m="courier" className="flex items-center" style={{ padding: '12px 16px', gap: 14, borderRadius: 12, background: SC }}>
            <Icon name="Truck" size={22} color={ONV} />
            <div className="flex min-w-0 flex-1 flex-col">
              <span style={{ fontSize: 14, color: ON }}>{courier}</span>
              <span style={{ fontSize: 12, color: ONV }}>{tracking}</span>
            </div>
            <M3Btn kind="text">Copy</M3Btn>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'm3-expressive') {
    const W = w - 64;
    const waveEnd = Math.max(20, progress * W);
    let d = 'M0 10';
    for (let x = 0; x <= waveEnd; x += 2) d += ` L${x} ${(10 + 4 * Math.sin((x / 22) * Math.PI * 2)).toFixed(2)}`;
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, padding: 12, gap: 10 })}>
        <div data-m="eta" className="flex flex-col" style={{ padding: '22px 20px', gap: 14, borderRadius: 28, background: PC, color: ONPC }}>
          <span className="inline-flex items-center" style={{ gap: 8, fontSize: 14, fontWeight: 500 }}>
            <Icon name="Truck" size={18} /> {steps[cur]?.label}
          </span>
          <span style={{ fontSize: 45, lineHeight: 1.05, fontWeight: 500, letterSpacing: -0.5 }}>{eta}</span>
          <svg data-m="wavy-progress" width={W} height={20} aria-hidden>
            <path d={d} stroke={P} strokeWidth="4" fill="none" strokeLinecap="round" />
            <line x1={waveEnd + 8} y1="10" x2={W - 4} y2="10" stroke={alpha(P, 0.25)} strokeWidth="4" strokeLinecap="round" />
            <circle cx={W - 2} cy="10" r="2" fill={P} />
          </svg>
          <span style={{ fontSize: 14 }}>{etaSub}</span>
        </div>
        <div className="flex flex-col" style={{ gap: 2 }}>
          {steps.map((s, i) => {
            const done = i <= cur;
            return (
              <div key={s.label} className="flex items-center" style={{ padding: '12px 16px', gap: 14, borderRadius: i === 0 ? '20px 20px 4px 4px' : i === steps.length - 1 ? '4px 4px 20px 20px' : 4, background: i === cur ? SEC : SC }}>
                <span className="grid shrink-0 place-items-center" style={{ width: 36, height: 36, borderRadius: i === cur ? 12 : 18, background: done ? P : 'transparent', color: done ? '#fff' : ONV, boxShadow: done ? undefined : `inset 0 0 0 1.5px ${OUTV}` }}>
                  <Icon name={done && i !== cur ? 'Check' : ['ShoppingBag', 'Package', 'Truck', 'House'][i] ?? 'Circle'} size={18} />
                </span>
                <span className="min-w-0 flex-1" style={{ fontSize: 16, fontWeight: i === cur ? 600 : 400, color: done ? ON : ONV }}>{s.label}</span>
                <span style={{ fontSize: 13, color: ONV }}>{s.time}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  /* m3-live — Android 16 Live Update (progress-centric notification) */
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '14px 10px 16px', gap: 10, borderRadius: 28, background: 'linear-gradient(#2b2930, #1d1b20)' })}>
      <div className="flex items-center justify-between" style={{ padding: '0 10px', color: '#e6e0e9', fontSize: 14 }}>
        <span style={{ fontSize: 32, fontWeight: 400 }}>{str(spec, 'clock', '2:41')}</span>
        <span style={{ fontSize: 13, color: '#cac4d0' }}>{str(spec, 'date', 'Thu, 29 Oct')}</span>
      </div>
      <div data-m="live-update" className="flex flex-col" style={{ padding: 16, gap: 12, borderRadius: 24, background: '#f7f2fa' }}>
        <div className="flex items-center" style={{ gap: 8, fontSize: 12, color: ONV }}>
          <span className="grid place-items-center" style={{ width: 18, height: 18, borderRadius: 9, background: accent, color: '#fff' }}>
            <Icon name="Package" size={11} />
          </span>
          {str(spec, 'app', 'Parcelly')} · {str(spec, 'islandText', 'now')}
        </div>
        <div className="flex items-start justify-between" style={{ gap: 10 }}>
          <div className="flex min-w-0 flex-1 flex-col">
            <span style={{ fontSize: 16, fontWeight: 500, color: ON }}>{steps[cur]?.label}</span>
            <span style={{ fontSize: 14, color: ONV }}>{etaSub}</span>
          </div>
          <span data-m="eta" style={{ fontSize: 22, color: accent, fontWeight: 500, whiteSpace: 'nowrap' }}>{eta}</span>
        </div>
        <div className="relative" style={{ height: 24 }}>
          <span className="absolute" style={{ left: 0, right: 0, top: 10, height: 4, borderRadius: 2, background: SEC }} />
          <span className="absolute" style={{ left: 0, width: `${progress * 100}%`, top: 10, height: 4, borderRadius: 2, background: accent }} />
          {steps.map((s, i) => (
            <span key={s.label} className="absolute" style={{ left: `${(i / Math.max(1, steps.length - 1)) * 100}%`, top: 8, width: 8, height: 8, marginLeft: i === 0 ? 0 : i === steps.length - 1 ? -8 : -4, borderRadius: 4, background: i <= cur ? accent : OUTV }} />
          ))}
          <span className="absolute grid place-items-center" style={{ left: `${progress * 100}%`, top: 0, width: 24, height: 24, marginLeft: -12, borderRadius: 12, background: accent, color: '#fff', boxShadow: '0 0 0 3px #f7f2fa' }}>
            <Icon name="Truck" size={13} />
          </span>
        </div>
        <div className="flex" style={{ gap: 8 }}>
          <M3Btn kind="tonal" h={36} style={{ padding: '0 16px', fontSize: 13 }}>Message driver</M3Btn>
          <M3Btn kind="text" h={36} color={accent} style={{ padding: '0 12px', fontSize: 13 }}>Details</M3Btn>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* 8. Review summary                                                   */
/* ================================================================== */

/**
 * kind: summary (average + histogram + review cards) · ai ("What customers say" AI summary) · photos (customer photo strip + review)
 *       ios-summary (App Store ratings block) · ios-ai (AI summary card, disclosure) · ios-photos (photo grid + review)
 *       m3-summary (Play-style bars) · m3-ai (AI summary + chips) · m3-expressive (cookie average, chunky bars)
 * spec: avg · count · dist (5★→1★ percents) · reviews| ("Name·stars·date·title·body·helpful·v") · photos (comma art kinds) · ai · aiChips| ("+Comfort" / "-Runs small")
 */
export function ReviewSummaryR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'summary');
  const avg = num(spec, 'avg', 4.6);
  const count = str(spec, 'count');
  const dist = nums(spec, 'dist');
  const reviews = pipes(spec, 'reviews').map((r) => {
    const [name, stars, date, title, body, helpful, v] = r.split('·').map((x) => x.trim());
    return { name: name ?? '', stars: Number(stars) || 5, date: date ?? '', title: title ?? '', body: body ?? '', helpful: helpful ?? '', verified: v === 'v' };
  });
  const photos = list(spec, 'photos');
  const ai = str(spec, 'ai');
  const chips = pipes(spec, 'aiChips');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : '#3b5bdb');
  const star = str(spec, 'starColor', kind.startsWith('ios') ? '#ff9500' : kind.startsWith('m3') ? '#01875f' : '#f59e0b');
  const w = num(spec, 'width', kind.startsWith('ios') || kind.startsWith('m3') ? 350 : 420);
  const fmt = avg.toFixed(1);

  const bars = (o: { h: number; fill: string; track: string; label: string; fs?: number; showPct?: boolean; radius?: number; starIcon?: boolean }) => (
    <div data-m="histogram" className="flex flex-col" style={{ gap: o.h > 8 ? 6 : 4, flex: 1, minWidth: 0 }}>
      {[5, 4, 3, 2, 1].map((s, i) => (
        <div key={s} className="flex items-center" style={{ gap: 8 }}>
          <span className="inline-flex items-center" style={{ width: o.starIcon ? 22 : 10, fontSize: o.fs ?? 12, color: o.label, gap: 2 }}>
            {s}
            {o.starIcon && <Icon name="Star" size={10} fill={o.label} strokeWidth={0} />}
          </span>
          <span className="flex-1" style={{ height: o.h, borderRadius: o.radius ?? o.h, background: o.track, overflow: 'hidden' }}>
            <span style={{ display: 'block', width: `${dist[i] ?? 0}%`, height: '100%', borderRadius: o.radius ?? o.h, background: o.fill }} />
          </span>
          {o.showPct && <span style={{ width: 30, textAlign: 'right', fontSize: 12, color: o.label, fontVariantNumeric: 'tabular-nums' }}>{dist[i] ?? 0}%</span>}
        </div>
      ))}
    </div>
  );

  const webReview = (r: (typeof reviews)[number], withPhotos?: boolean) => (
    <div key={r.name} data-m="review" className="flex flex-col" style={{ gap: 6, paddingTop: 14, borderTop: `1px solid ${LINE}` }}>
      <div className="flex items-center justify-between">
        <Stars value={r.stars} size={14} color={star} />
        <span style={{ fontSize: 12.5, color: SUB }}>{r.date}</span>
      </div>
      <span style={{ fontSize: 14, fontWeight: 600, color: INK }}>{r.title}</span>
      <span style={{ fontSize: 13.5, lineHeight: 1.5, color: BODY }}>{r.body}</span>
      {withPhotos && (
        <div className="flex" style={{ gap: 6 }}>
          {photos.slice(0, 3).map((p, i) => (
            <Art key={i} kind={p} style={{ width: 56, height: 56, borderRadius: 8 }} />
          ))}
        </div>
      )}
      <div className="flex items-center justify-between" style={{ fontSize: 12.5, color: SUB, marginTop: 2 }}>
        <span className="inline-flex items-center" style={{ gap: 6 }}>
          <span style={{ fontWeight: 600, color: BODY }}>{r.name}</span>
          {r.verified && (
            <span data-m="verified" className="inline-flex items-center" style={{ gap: 3, color: '#067647', fontWeight: 500 }}>
              <Icon name="BadgeCheck" size={14} /> Verified buyer
            </span>
          )}
        </span>
        <span className="inline-flex items-center" style={{ gap: 6, padding: '4px 8px', borderRadius: 999, boxShadow: `inset 0 0 0 1px ${LINE}` }}>
          <Icon name="ThumbsUp" size={13} /> Helpful ({r.helpful})
        </span>
      </div>
    </div>
  );

  if (kind === 'summary' || kind === 'photos') {
    const ph = kind === 'photos';
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 20, gap: 16, borderRadius: 16, background: '#fff', boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div className="flex items-center justify-between">
          <span style={{ fontSize: 17, fontWeight: 600, color: INK }}>Reviews</span>
          <span style={{ height: 34, padding: '0 12px', display: 'inline-flex', alignItems: 'center', borderRadius: 8, boxShadow: 'inset 0 0 0 1px #d0d5dd', fontSize: 13, fontWeight: 600, color: INK }}>Write a review</span>
        </div>
        <div className="flex items-center" style={{ gap: 20 }}>
          <div data-m="average" className="flex shrink-0 flex-col" style={{ gap: 4 }}>
            <span style={{ fontSize: 44, lineHeight: 1, fontWeight: 700, color: INK, letterSpacing: -1.2 }}>{fmt}</span>
            <Stars value={avg} size={15} color={star} />
            <span style={{ fontSize: 12.5, color: SUB }}>{count} reviews</span>
          </div>
          {bars({ h: 8, fill: star, track: '#f2f4f7', label: SUB, showPct: true })}
        </div>
        {ph && (
          <div data-m="photos" className="flex flex-col" style={{ gap: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: INK }}>{str(spec, 'photoTitle', 'Customer photos')}</span>
            <div className="grid" style={{ gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 6 }}>
              {photos.slice(0, 5).map((p, i) => (
                <Art key={i} kind={p} style={{ aspectRatio: '1', borderRadius: 8 }}>
                  {i === 4 && <span className="absolute grid place-items-center" style={{ inset: 0, background: 'rgba(16,24,40,0.55)', color: '#fff', fontSize: 13, fontWeight: 600 }}>{str(spec, 'morePhotos', '+124')}</span>}
                </Art>
              ))}
            </div>
          </div>
        )}
        {reviews.slice(0, ph ? 1 : 2).map((r) => webReview(r, ph))}
      </div>
    );
  }

  if (kind === 'ai') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 20, gap: 14, borderRadius: 16, background: '#fff', boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div className="flex items-center" style={{ gap: 14 }}>
          <span style={{ fontSize: 36, lineHeight: 1, fontWeight: 700, color: INK, letterSpacing: -1 }}>{fmt}</span>
          <div className="flex flex-col" style={{ gap: 3 }}>
            <Stars value={avg} size={14} color={star} />
            <span style={{ fontSize: 12.5, color: SUB }}>{count} reviews</span>
          </div>
          <div className="flex flex-1" style={{ minWidth: 0 }}>{bars({ h: 5, fill: star, track: '#f2f4f7', label: '#98a2b3', fs: 10 })}</div>
        </div>
        <div data-m="ai-summary" className="relative flex flex-col" style={{ padding: 16, gap: 10, borderRadius: 14, background: 'linear-gradient(#fff, #fff) padding-box, linear-gradient(120deg, #7a5af8, #ee46bc, #f79009) border-box', border: '1.5px solid transparent' }}>
          <span className="inline-flex items-center" style={{ gap: 6, fontSize: 14, fontWeight: 600, color: INK }}>
            <Icon name="Sparkles" size={16} color="#7a5af8" /> What customers say
          </span>
          <span style={{ fontSize: 14, lineHeight: 1.55, color: BODY }}>{ai}</span>
          <div className="flex flex-wrap" style={{ gap: 6 }}>
            {chips.map((c) => {
              const pos = !c.startsWith('-');
              const label = c.replace(/^[+-]/, '');
              return (
                <span key={c} className="inline-flex items-center" style={{ height: 28, padding: '0 10px', borderRadius: 999, gap: 5, fontSize: 12.5, fontWeight: 500, background: pos ? '#ecfdf3' : '#fffaeb', color: pos ? '#067647' : '#b54708' }}>
                  <Icon name={pos ? 'Check' : 'Info'} size={13} strokeWidth={2.6} /> {label}
                </span>
              );
            })}
          </div>
          <span style={{ fontSize: 11.5, color: '#98a2b3' }}>AI-generated from {count} reviews · Updated weekly · Report</span>
        </div>
        {reviews.slice(0, 1).map((r) => webReview(r))}
      </div>
    );
  }

  if (kind === 'ios-summary' || kind === 'ios-photos') {
    const ph = kind === 'ios-photos';
    const r = reviews[0];
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#fff', padding: '12px 16px 20px', gap: 14 })}>
        <div className="flex items-center justify-between">
          <span style={{ fontSize: 22, fontWeight: 700 }}>Ratings & Reviews</span>
          <span style={{ fontSize: 17, color: accent }}>See All</span>
        </div>
        <div className="flex items-end" style={{ gap: 16 }}>
          <div data-m="average" className="flex shrink-0 flex-col items-center">
            <span style={{ fontSize: 60, lineHeight: 0.95, fontWeight: 700, letterSpacing: -1.5, color: '#3a3a3c' }}>{fmt}</span>
            <span style={{ fontSize: 15, fontWeight: 600, color: ISUB }}>out of 5</span>
          </div>
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 4 }}>
            <div data-m="histogram" className="flex flex-col" style={{ gap: 3 }}>
              {[5, 4, 3, 2, 1].map((s, i) => (
                <div key={s} className="flex items-center" style={{ gap: 6 }}>
                  <span className="flex justify-end" style={{ width: 46, gap: 1 }}>
                    {Array.from({ length: s }, (_, k) => (
                      <Icon key={k} name="Star" size={7} fill={ISUB} strokeWidth={0} />
                    ))}
                  </span>
                  <span className="flex-1" style={{ height: 3, borderRadius: 2, background: IFILL }}>
                    <span style={{ display: 'block', width: `${dist[i] ?? 0}%`, height: '100%', borderRadius: 2, background: ISUB }} />
                  </span>
                </div>
              ))}
            </div>
            <span style={{ fontSize: 13, color: ISUB, textAlign: 'right' }}>{count} Ratings</span>
          </div>
        </div>
        {ph && (
          <div data-m="photos" className="grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 4 }}>
            {photos.slice(0, 3).map((p, i) => (
              <Art key={i} kind={p} style={{ aspectRatio: '1', borderRadius: i === 0 ? '12px 4px 4px 12px' : i === 2 ? '4px 12px 12px 4px' : 4 }}>
                {i === 2 && <span className="absolute" style={{ ...GLASS, right: 6, bottom: 6, padding: '3px 8px', borderRadius: 999, fontSize: 12, fontWeight: 600 }}>{str(spec, 'morePhotos', '+86')}</span>}
              </Art>
            ))}
          </div>
        )}
        {r && (
          <div data-m="review" className="flex flex-col" style={{ padding: 16, gap: 6, borderRadius: 14, background: IBG }}>
            <div className="flex items-baseline justify-between" style={{ gap: 8 }}>
              <span style={{ fontSize: 15, fontWeight: 600, ...nowrap }}>{r.title}</span>
              <span style={{ fontSize: 13, color: ISUB, whiteSpace: 'nowrap' }}>{r.date}</span>
            </div>
            <div className="flex items-center justify-between">
              <Stars value={r.stars} size={12} color={star} empty="#d1d1d6" gap={1} />
              <span className="inline-flex items-center" style={{ gap: 4, fontSize: 13, color: ISUB }}>
                {r.name}
                {r.verified && <Icon name="BadgeCheck" size={14} color={IB} />}
              </span>
            </div>
            <span style={{ fontSize: 15, lineHeight: 1.4, color: '#000' }}>{r.body}</span>
            <span className="inline-flex items-center" style={{ gap: 5, fontSize: 13, color: ISUB, marginTop: 2 }}>
              <Icon name="ThumbsUp" size={13} /> {r.helpful} found this helpful
            </span>
          </div>
        )}
      </div>
    );
  }

  if (kind === 'ios-ai') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: IBG, padding: '16px 16px 20px', gap: 12 })}>
        <div className="flex items-baseline justify-between">
          <span style={{ fontSize: 22, fontWeight: 700 }}>Reviews</span>
          <span className="inline-flex items-center" style={{ gap: 4, fontSize: 15, color: ISUB }}>
            <Icon name="Star" size={14} fill={star} strokeWidth={0} /> <b style={{ color: '#000' }}>{fmt}</b> · {count}
          </span>
        </div>
        <div data-m="ai-summary" className="relative flex flex-col" style={{ padding: 16, gap: 10, borderRadius: 22, background: 'linear-gradient(#fff, #fff) padding-box, conic-gradient(from 200deg, #5ac8fa, #af52de, #ff2d55, #ff9500, #5ac8fa) border-box', border: '2px solid transparent', boxShadow: '0 10px 30px -10px rgba(175,82,222,0.35)' }}>
          <span className="inline-flex items-center" style={{ gap: 6, fontSize: 13, fontWeight: 600, color: ISUB, textTransform: 'uppercase' }}>
            <Icon name="Sparkles" size={14} color="#af52de" /> Review summary
          </span>
          <span style={{ fontSize: 17, lineHeight: 1.4, color: '#000' }}>{ai}</span>
          <div className="flex flex-wrap" style={{ gap: 6 }}>
            {chips.map((c) => {
              const pos = !c.startsWith('-');
              return (
                <span key={c} style={{ height: 28, padding: '0 10px', display: 'inline-flex', alignItems: 'center', borderRadius: 14, fontSize: 13, fontWeight: 500, background: pos ? alpha(IGREEN, 0.14) : alpha('#ff9500', 0.14), color: pos ? '#248a3d' : '#c93400' }}>{c.replace(/^[+-]/, '')}</span>
              );
            })}
          </div>
          <span style={{ fontSize: 12, color: ISUB }}>Summarised with AI from {count} reviews.</span>
        </div>
        {reviews.slice(0, 1).map((r) => (
          <div key={r.name} data-m="review" className="flex flex-col" style={{ padding: 16, gap: 6, borderRadius: 14, background: '#fff' }}>
            <div className="flex items-center justify-between">
              <Stars value={r.stars} size={13} color={star} empty="#d1d1d6" gap={1} />
              <span style={{ fontSize: 13, color: ISUB }}>{r.date}</span>
            </div>
            <span style={{ fontSize: 15, fontWeight: 600 }}>{r.title}</span>
            <span style={{ fontSize: 15, lineHeight: 1.4 }}>{r.body}</span>
            <span className="inline-flex items-center" style={{ gap: 4, fontSize: 13, color: ISUB }}>
              {r.name} {r.verified && <><Icon name="BadgeCheck" size={14} color={IB} /> Verified purchase</>}
            </span>
          </div>
        ))}
      </div>
    );
  }

  const m3Review = (r: (typeof reviews)[number]) => (
    <div key={r.name} data-m="review" className="flex flex-col" style={{ gap: 8 }}>
      <div className="flex items-center" style={{ gap: 12 }}>
        <span className="grid place-items-center" style={{ width: 32, height: 32, borderRadius: 16, background: PC, color: ONPC, fontSize: 14, fontWeight: 500 }}>{r.name.slice(0, 1)}</span>
        <span className="flex-1" style={{ fontSize: 14, color: ON }}>{r.name}</span>
        {r.verified && (
          <span className="inline-flex items-center" style={{ gap: 4, fontSize: 12, color: '#146c2e' }}>
            <Icon name="BadgeCheck" size={14} /> Verified
          </span>
        )}
      </div>
      <div className="flex items-center" style={{ gap: 8 }}>
        <Stars value={r.stars} size={12} color={star} empty={OUTV} gap={1} />
        <span style={{ fontSize: 12, color: ONV }}>{r.date}</span>
      </div>
      <span style={{ fontSize: 14, lineHeight: 1.45, color: ONV }}>{r.body}</span>
      <span style={{ fontSize: 12, color: ONV }}>{r.helpful} people found this review helpful</span>
      <div className="flex items-center" style={{ gap: 8, fontSize: 12, color: ONV }}>
        Did you find this helpful?
        {['Yes', 'No'].map((t) => (
          <span key={t} style={{ height: 32, padding: '0 16px', display: 'inline-flex', alignItems: 'center', borderRadius: 8, boxShadow: `inset 0 0 0 1px ${OUTV}`, fontSize: 14, color: ONV }}>{t}</span>
        ))}
      </div>
    </div>
  );

  if (kind === 'm3-summary') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, padding: '16px 24px 20px', gap: 16 })}>
        <div className="flex items-center justify-between">
          <span style={{ fontSize: 18, fontWeight: 500, color: ON }}>Ratings and reviews</span>
          <Icon name="ArrowRight" size={22} color={ONV} />
        </div>
        <div className="flex items-center" style={{ gap: 20 }}>
          <div data-m="average" className="flex shrink-0 flex-col items-start">
            <span style={{ fontSize: 56, lineHeight: 1, color: ON }}>{fmt}</span>
            <Stars value={avg} size={12} color={star} empty={OUTV} gap={1} />
            <span style={{ fontSize: 12, color: ONV, marginTop: 4 }}>{count}</span>
          </div>
          {bars({ h: 10, fill: star, track: SCH, label: ONV })}
        </div>
        {reviews.slice(0, 1).map(m3Review)}
      </div>
    );
  }

  if (kind === 'm3-ai') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, padding: '16px 16px 20px', gap: 14 })}>
        <div className="flex items-center" style={{ gap: 12, padding: '0 8px' }}>
          <span style={{ fontSize: 36, color: ON }}>{fmt}</span>
          <div className="flex flex-col">
            <Stars value={avg} size={13} color={star} empty={OUTV} gap={1} />
            <span style={{ fontSize: 12, color: ONV }}>{count} reviews</span>
          </div>
        </div>
        <div data-m="ai-summary" className="flex flex-col" style={{ padding: 20, gap: 12, borderRadius: 24, background: 'linear-gradient(140deg, #e9ddff 0%, #f6e2f4 55%, #dceaff 100%)' }}>
          <span className="inline-flex items-center" style={{ gap: 8, fontSize: 14, fontWeight: 500, color: ONPC }}>
            <Icon name="Sparkles" size={18} /> What customers say
          </span>
          <span style={{ fontSize: 16, lineHeight: 1.5, color: ON }}>{ai}</span>
          <div className="flex flex-wrap" style={{ gap: 8 }}>
            {chips.map((c) => {
              const pos = !c.startsWith('-');
              return (
                <span key={c} className="inline-flex items-center" style={{ height: 32, padding: '0 12px 0 8px', borderRadius: 8, gap: 6, background: 'rgba(255,255,255,0.7)', fontSize: 14, color: ON }}>
                  <Icon name={pos ? 'ThumbsUp' : 'CircleAlert'} size={16} color={pos ? '#146c2e' : '#8c4a00'} /> {c.replace(/^[+-]/, '')}
                </span>
              );
            })}
          </div>
          <span style={{ fontSize: 12, color: ONV }}>Generated by AI from customer reviews. Check details before buying.</span>
        </div>
        <div style={{ padding: '0 8px' }}>{reviews.slice(0, 1).map(m3Review)}</div>
      </div>
    );
  }

  /* m3-expressive */
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, padding: 12, gap: 8 })}>
      <div className="flex items-center" style={{ padding: 18, gap: 18, borderRadius: 28, background: SC }}>
        <Cookie size={104} color={P}>
          <span className="flex flex-col items-center" style={{ color: '#fff' }}>
            <span style={{ fontSize: 34, lineHeight: 1, fontWeight: 600 }}>{fmt}</span>
            <span style={{ fontSize: 11, opacity: 0.85 }}>of 5</span>
          </span>
        </Cookie>
        <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 8 }}>
          {bars({ h: 12, fill: P, track: SEC, label: ONV, starIcon: true })}
          <span style={{ fontSize: 12, color: ONV }}>{count} reviews</span>
        </div>
      </div>
      <div className="flex flex-wrap" style={{ gap: 8, padding: '4px 4px' }}>
        {chips.map((c, i) => (
          <span key={c} style={{ height: 36, padding: '0 16px', display: 'inline-flex', alignItems: 'center', borderRadius: i === 0 ? 12 : 18, background: i === 0 ? P : SCH, color: i === 0 ? '#fff' : ON, fontSize: 14, fontWeight: 500 }}>{c.replace(/^[+-]/, '')}</span>
        ))}
      </div>
      {reviews.slice(0, 1).map((r) => (
        <div key={r.name} data-m="review" className="flex flex-col" style={{ padding: 20, gap: 8, borderRadius: 28, background: SCL, boxShadow: `inset 0 0 0 1px ${OUTV}` }}>
          <div className="flex items-center justify-between">
            <span style={{ fontSize: 18, fontWeight: 500, color: ON }}>{r.title}</span>
            <span className="inline-flex items-center" style={{ height: 28, padding: '0 10px', gap: 4, borderRadius: 14, background: P, color: '#fff', fontSize: 13, fontWeight: 600 }}>
              {r.stars} <Icon name="Star" size={12} fill="#fff" strokeWidth={0} />
            </span>
          </div>
          <span style={{ fontSize: 15, lineHeight: 1.45, color: ONV }}>{r.body}</span>
          <div className="flex items-center justify-between" style={{ fontSize: 13, color: ONV }}>
            <span className="inline-flex items-center" style={{ gap: 4 }}>
              {r.name} {r.verified && <Icon name="BadgeCheck" size={14} color="#146c2e" />}
            </span>
            <span className="inline-flex items-center" style={{ gap: 6, height: 32, padding: '0 12px', borderRadius: 16, background: SEC, color: ONSEC }}>
              <Icon name="ThumbsUp" size={14} /> {r.helpful}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ================================================================== */
/* 9. Variant selector                                                 */
/* ================================================================== */

/** Diagonal strike for sold-out sizes. */
const STRIKE = (c: string): CSSProperties => ({ backgroundImage: `linear-gradient(to top right, transparent calc(50% - 0.75px), ${c} calc(50% - 0.75px), ${c} calc(50% + 0.75px), transparent calc(50% + 0.75px))` });

/**
 * kind: pdp (swatches + size grid + fit + low stock) · tiles (capacity tiles with price deltas) · mono (monochrome + one accent)
 *       ios-inline (product page section) · ios-sheet (Liquid Glass size sheet) · ios-menu (grouped list, Notify Me)
 *       m3-inline (filter chips) · m3-expressive (shape-morph selection) · m3-sheet (modal bottom sheet)
 * spec: sizes| · soldOut (idx) · size · colors (hex) · colorNames| · color · stock · fit · fitPos (0–100) · options| ("label·delta") · product · name · price
 */
export function VariantSelectorR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'pdp');
  const sizes = pipes(spec, 'sizes');
  const sold = nums(spec, 'soldOut');
  const sz = num(spec, 'size', 2);
  const colors = list(spec, 'colors');
  const colorNames = pipes(spec, 'colorNames');
  const ci = num(spec, 'color', 0);
  const stock = str(spec, 'stock');
  const fit = str(spec, 'fit');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : INK);
  const name = str(spec, 'name');
  const price = str(spec, 'price');
  const product = str(spec, 'product', 'sneaker');
  const sizeLabel = str(spec, 'sizeLabel', 'Size');
  const w = num(spec, 'width', kind.startsWith('ios') || kind.startsWith('m3') ? 350 : 400);

  if (kind === 'pdp' || kind === 'mono') {
    const mono = kind === 'mono';
    const ink = mono ? '#0a0a0a' : INK;
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 20, gap: 18, borderRadius: mono ? 4 : 16, background: mono ? '#fafafa' : '#fff', boxShadow: mono ? `0 0 0 1px #e5e5e5` : `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div data-m="colours" className="flex flex-col" style={{ gap: 10 }}>
          <span style={{ fontSize: 14, color: SUB }}>
            Colour: <b style={{ color: ink, fontWeight: 600 }}>{colorNames[ci]}</b>
          </span>
          {mono ? (
            <div className="flex flex-wrap" style={{ gap: 8 }}>
              {colors.map((c, i) => (
                <span key={c} className="inline-flex items-center" style={{ height: 36, padding: '0 14px 0 8px', gap: 8, borderRadius: 999, fontSize: 13, fontWeight: 500, color: ink, boxShadow: i === ci ? `inset 0 0 0 2px ${ink}` : 'inset 0 0 0 1px #d4d4d4' }}>
                  <span style={{ width: 20, height: 20, borderRadius: 10, background: c, boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.12)' }} />
                  {colorNames[i]}
                </span>
              ))}
            </div>
          ) : (
            <div className="flex" style={{ gap: 10 }}>
              {colors.map((c, i) => (
                <Art key={c} kind={`${product.split(':')[0]}:${c}`} style={{ width: 56, height: 56, borderRadius: 10, boxShadow: i === ci ? `0 0 0 2px #fff, 0 0 0 4px ${ink}` : `0 0 0 1px ${LINE}` }} />
              ))}
            </div>
          )}
        </div>
        <div data-m="sizes" className="flex flex-col" style={{ gap: 10 }}>
          <div className="flex items-center justify-between">
            <span style={{ fontSize: 14, color: SUB }}>
              {sizeLabel}: <b style={{ color: ink, fontWeight: 600 }}>{sizes[sz]}</b>
            </span>
            <span data-m="fit-guide" className="inline-flex items-center" style={{ gap: 5, fontSize: 13, fontWeight: 500, color: ink, textDecoration: 'underline', textUnderlineOffset: 3 }}>
              <Icon name="Ruler" size={14} /> Size guide
            </span>
          </div>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 8 }}>
            {sizes.map((s, i) => {
              const off = sold.includes(i);
              const on = i === sz;
              return (
                <span key={s} aria-disabled={off} className="grid place-items-center" style={{ height: mono ? 52 : 44, borderRadius: mono ? 0 : 8, fontSize: mono ? 17 : 14, fontWeight: on ? 700 : 500, color: off ? '#98a2b3' : on ? (mono ? '#fff' : ink) : ink, background: on && mono ? accent : off ? '#f9fafb' : '#fff', boxShadow: on ? (mono ? undefined : `inset 0 0 0 2px ${ink}`) : `inset 0 0 0 1px ${mono ? '#d4d4d4' : '#d0d5dd'}`, ...(off ? STRIKE('#d0d5dd') : {}) }}>
                  {s}
                </span>
              );
            })}
          </div>
        </div>
        {fit && (
          <div data-m="fit" className="flex flex-col" style={{ gap: 6 }}>
            <div className="relative" style={{ height: 4, borderRadius: 2, background: LINE }}>
              <span className="absolute" style={{ left: `${num(spec, 'fitPos', 35)}%`, top: -4, width: 12, height: 12, marginLeft: -6, borderRadius: 6, background: mono ? accent : ink, boxShadow: '0 0 0 3px #fff' }} />
            </div>
            <div className="flex justify-between" style={{ fontSize: 12, color: SUB }}>
              <span>Runs small</span>
              <span>True to size</span>
              <span>Runs large</span>
            </div>
            <span style={{ fontSize: 13, color: BODY }}>{fit}</span>
          </div>
        )}
        {stock && (
          <span data-m="low-stock" className="inline-flex items-center" style={{ gap: 8, fontSize: 13, fontWeight: 500, color: mono ? ink : '#b54708' }}>
            <span style={{ width: 8, height: 8, borderRadius: 4, background: mono ? accent : '#f79009', boxShadow: `0 0 0 3px ${alpha(mono ? accent : '#f79009', 0.2)}` }} />
            {stock}
          </span>
        )}
      </div>
    );
  }

  if (kind === 'tiles') {
    const opts = pipes(spec, 'options').map((o) => o.split('·').map((s) => s.trim()));
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 20, gap: 16, borderRadius: 16, background: '#fff', boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div className="flex items-baseline justify-between">
          <span style={{ fontSize: 17, fontWeight: 600, color: INK }}>{name}</span>
          <span style={{ fontSize: 15, fontWeight: 600, color: INK }}>{price}</span>
        </div>
        <div data-m="colours" className="flex flex-col" style={{ gap: 8 }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: INK }}>
            Finish. <span style={{ color: SUB, fontWeight: 400 }}>{colorNames[ci]}</span>
          </span>
          <div className="flex" style={{ gap: 12 }}>
            {colors.map((c, i) => (
              <span key={c} style={{ width: 30, height: 30, borderRadius: 15, background: `linear-gradient(135deg, ${alpha('#ffffff', 0.5)}, transparent 60%), ${c}`, boxShadow: i === ci ? `0 0 0 2px #fff, 0 0 0 4px ${accent}` : 'inset 0 0 0 1px rgba(0,0,0,0.15)' }} />
            ))}
          </div>
        </div>
        <div data-m="sizes" className="flex flex-col" style={{ gap: 8 }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: INK }}>
            {sizeLabel}. <span style={{ color: SUB, fontWeight: 400 }}>How much space do you need?</span>
          </span>
          <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 8 }}>
            {opts.map(([l, d], i) => {
              const off = sold.includes(i);
              const on = i === sz;
              return (
                <span key={l} className="flex flex-col" style={{ padding: '12px 14px', borderRadius: 12, gap: 2, boxShadow: on ? `inset 0 0 0 2px ${accent}` : `inset 0 0 0 1px #d0d5dd`, opacity: off ? 0.5 : 1 }}>
                  <span style={{ fontSize: 15, fontWeight: 600, color: INK, textDecoration: off ? 'line-through' : undefined }}>{l}</span>
                  <span style={{ fontSize: 12.5, color: off ? '#b42318' : SUB }}>{off ? 'Currently unavailable' : d}</span>
                </span>
              );
            })}
          </div>
        </div>
        {stock && (
          <span className="flex items-center" style={{ gap: 8, fontSize: 13, color: BODY, padding: '10px 12px', borderRadius: 10, background: '#f9fafb' }}>
            <Icon name="Truck" size={16} color={SUB} /> {stock}
          </span>
        )}
      </div>
    );
  }

  if (kind === 'ios-inline') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#fff', padding: '16px 0 20px', gap: 18 })}>
        <div className="flex flex-col" style={{ padding: '0 16px', gap: 2 }}>
          <span style={{ fontSize: 22, fontWeight: 700 }}>{name}</span>
          <span style={{ fontSize: 17, color: ISUB }}>{price}</span>
        </div>
        <div data-m="colours" className="flex flex-col" style={{ padding: '0 16px', gap: 10 }}>
          <span style={{ fontSize: 15, color: ISUB }}>
            Color · <span style={{ color: '#000', fontWeight: 600 }}>{colorNames[ci]}</span>
          </span>
          <div className="flex" style={{ gap: 14 }}>
            {colors.map((c, i) => (
              <span key={c} style={{ width: 32, height: 32, borderRadius: 16, background: c, boxShadow: i === ci ? `0 0 0 2.5px #fff, 0 0 0 4.5px ${accent}` : 'inset 0 0 0 0.5px rgba(0,0,0,0.2)' }} />
            ))}
          </div>
        </div>
        <div data-m="sizes" className="flex flex-col" style={{ gap: 10 }}>
          <div className="flex items-center justify-between" style={{ padding: '0 16px' }}>
            <span style={{ fontSize: 15, color: ISUB }}>{sizeLabel}</span>
            <span data-m="fit-guide" className="inline-flex items-center" style={{ fontSize: 15, color: accent, gap: 4 }}>
              <Icon name="Ruler" size={15} /> Fit Guide
            </span>
          </div>
          <div className="flex overflow-hidden" style={{ gap: 8, paddingLeft: 16 }}>
            {sizes.map((s, i) => {
              const off = sold.includes(i);
              const on = i === sz;
              return (
                <span key={s} className="grid shrink-0 place-items-center" style={{ minWidth: 56, height: 44, padding: '0 12px', borderRadius: 22, fontSize: 17, fontWeight: on ? 600 : 400, background: on ? '#000' : IFILL, color: on ? '#fff' : off ? 'rgba(60,60,67,0.3)' : '#000', textDecoration: off ? 'line-through' : undefined }}>
                  {s}
                </span>
              );
            })}
          </div>
        </div>
        <div className="flex flex-col" style={{ padding: '0 16px', gap: 6 }}>
          {stock && (
            <span data-m="low-stock" className="inline-flex items-center" style={{ gap: 6, fontSize: 15, color: '#c93400' }}>
              <Icon name="Flame" size={16} /> {stock}
            </span>
          )}
          {fit && <span style={{ fontSize: 15, color: ISUB }}>{fit}</span>}
        </div>
      </div>
    );
  }

  if (kind === 'ios-sheet') {
    return (
      <div data-m-root className="relative flex flex-col justify-end overflow-hidden" style={root(platform, w, { height: num(spec, 'height', 560), padding: 8, background: aurora('#ffe0cc', '#e0e7ff', '#dcfce7', '#f5f3ef') })}>
        <Art kind={`${product.split(':')[0]}:${colors[ci] ?? ''}`} plain style={{ position: 'absolute', left: 20, right: 20, top: 0, height: 240 }} />
        <div data-m="sheet" className="relative flex flex-col" style={{ ...GLASS, borderRadius: 34, padding: '8px 16px 16px', gap: 14 }}>
          <span style={{ alignSelf: 'center', width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)' }} />
          <div className="flex items-center justify-between">
            <span style={{ fontSize: 20, fontWeight: 700 }}>Select {sizeLabel}</span>
            <span data-m="fit-guide" style={{ fontSize: 15, color: accent }}>Fit Guide</span>
          </div>
          <div data-m="sizes" className="grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8 }}>
            {sizes.map((s, i) => {
              const off = sold.includes(i);
              const on = i === sz;
              return (
                <span key={s} className="flex flex-col items-center justify-center" style={{ height: 52, borderRadius: 16, background: on ? accent : 'rgba(255,255,255,0.6)', color: on ? '#fff' : off ? 'rgba(60,60,67,0.35)' : '#000', boxShadow: on ? '0 4px 12px rgba(0,122,255,0.35)' : 'inset 0 1px 0 rgba(255,255,255,0.8), 0 0 0 0.5px rgba(0,0,0,0.06)', fontSize: 17, fontWeight: on ? 600 : 500 }}>
                  <span style={{ textDecoration: off ? 'line-through' : undefined }}>{s}</span>
                  {off && <span style={{ fontSize: 10, fontWeight: 600 }}>Notify me</span>}
                </span>
              );
            })}
          </div>
          {stock && (
            <span data-m="low-stock" className="inline-flex items-center" style={{ gap: 6, fontSize: 15, color: '#c93400' }}>
              <Icon name="Flame" size={16} /> {stock}
            </span>
          )}
          <span className="flex items-center justify-center" style={{ height: 52, borderRadius: 26, background: '#000', color: '#fff', fontSize: 17, fontWeight: 600 }}>Add to Bag · {price}</span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-menu') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: IBG, paddingBottom: 20 })}>
        <IosNav title={sizeLabel} back={name} />
        <div className="flex flex-col" style={{ padding: '8px 16px', gap: 22 }}>
          <IosGroup header={`${colorNames[ci] ?? ''}`} footer={fit} m="sizes">
            {sizes.map((s, i) => {
              const off = sold.includes(i);
              return (
                <IosRow key={s} last={i === sizes.length - 1}>
                  <span className="flex-1" style={{ color: off ? 'rgba(60,60,67,0.3)' : '#000' }}>{s}</span>
                  {off ? (
                    <span className="inline-flex items-center" style={{ fontSize: 15, color: accent, gap: 4 }}>
                      <Icon name="Bell" size={15} /> Notify Me
                    </span>
                  ) : i === sz ? (
                    <Icon name="Check" size={20} color={accent} strokeWidth={2.6} />
                  ) : stock && i === sz + 1 ? (
                    <span style={{ fontSize: 15, color: '#c93400' }}>{stock}</span>
                  ) : null}
                </IosRow>
              );
            })}
          </IosGroup>
          <IosGroup>
            <IosRow last m="fit-guide">
              <Icon name="Ruler" size={20} color={accent} />
              <span className="flex-1">Fit Guide</span>
              <Icon name="ChevronRight" size={15} color="rgba(60,60,67,0.3)" strokeWidth={2.6} />
            </IosRow>
          </IosGroup>
        </div>
      </div>
    );
  }

  if (kind === 'm3-inline') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, padding: '16px 16px 20px', gap: 18 })}>
        <div className="flex flex-col" style={{ gap: 2 }}>
          <span style={{ fontSize: 22, color: ON }}>{name}</span>
          <span style={{ fontSize: 16, color: ONV }}>{price}</span>
        </div>
        <div data-m="colours" className="flex flex-col" style={{ gap: 10 }}>
          <span style={{ fontSize: 14, fontWeight: 500, color: ONV }}>Colour · {colorNames[ci]}</span>
          <div className="flex" style={{ gap: 12 }}>
            {colors.map((c, i) => (
              <span key={c} className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, background: c, boxShadow: i === ci ? `0 0 0 3px ${SURF}, 0 0 0 5px ${P}` : `inset 0 0 0 1px ${OUTV}`, color: '#fff' }}>
                {i === ci && <Icon name="Check" size={18} strokeWidth={3} color={c.toLowerCase() === '#ffffff' || c.toLowerCase() === '#f5f5f4' ? ON : '#fff'} />}
              </span>
            ))}
          </div>
        </div>
        <div data-m="sizes" className="flex flex-col" style={{ gap: 10 }}>
          <div className="flex items-center justify-between">
            <span style={{ fontSize: 14, fontWeight: 500, color: ONV }}>{sizeLabel}</span>
            <span data-m="fit-guide" className="inline-flex items-center" style={{ gap: 6, fontSize: 14, fontWeight: 500, color: P }}>
              <Icon name="Ruler" size={18} /> Size guide
            </span>
          </div>
          <div className="flex flex-wrap" style={{ gap: 8 }}>
            {sizes.map((s, i) => {
              const off = sold.includes(i);
              const on = i === sz;
              return (
                <span key={s} className="inline-flex items-center" style={{ height: 32, padding: on ? '0 16px 0 8px' : '0 16px', gap: 8, borderRadius: 8, fontSize: 14, fontWeight: 500, background: on ? SEC : 'transparent', color: off ? alpha(ON, 0.38) : on ? ONSEC : ONV, boxShadow: on ? undefined : `inset 0 0 0 1px ${off ? alpha(ON, 0.12) : OUTV}`, textDecoration: off ? 'line-through' : undefined }}>
                  {on && <Icon name="Check" size={18} />}
                  {s}
                </span>
              );
            })}
          </div>
        </div>
        {stock && (
          <span data-m="low-stock" className="inline-flex items-center" style={{ gap: 8, fontSize: 14, color: ERR }}>
            <Icon name="TriangleAlert" size={18} /> {stock}
          </span>
        )}
      </div>
    );
  }

  if (kind === 'm3-expressive') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, padding: 12, gap: 10 })}>
        <div className="flex items-center" style={{ padding: 14, gap: 14, borderRadius: 28, background: SC }}>
          <Art kind={`${product.split(':')[0]}:${colors[ci] ?? ''}`} style={{ width: 88, height: 88, borderRadius: 44, flexShrink: 0, background: PC }} />
          <div className="flex min-w-0 flex-1 flex-col">
            <span style={{ fontSize: 14, color: ONV }}>{colorNames[ci]}</span>
            <span style={{ fontSize: 22, fontWeight: 500, color: ON, ...nowrap }}>{name}</span>
            <span style={{ fontSize: 22, color: P, fontWeight: 600 }}>{price}</span>
          </div>
        </div>
        <div data-m="colours" className="flex" style={{ gap: 10, padding: '4px 8px' }}>
          {colors.map((c, i) => (
            <span key={c} style={{ width: i === ci ? 64 : 44, height: 44, borderRadius: i === ci ? 16 : 22, background: c, boxShadow: `inset 0 0 0 1px ${alpha('#000000', 0.1)}`, outline: i === ci ? `3px solid ${P}` : undefined, outlineOffset: 3 }} />
          ))}
        </div>
        <div data-m="sizes" className="grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8, padding: '4px 0' }}>
          {sizes.map((s, i) => {
            const off = sold.includes(i);
            const on = i === sz;
            return (
              <span key={s} className="grid place-items-center" style={{ height: 64, borderRadius: on ? 18 : 32, fontSize: on ? 24 : 20, fontWeight: on ? 600 : 400, background: on ? P : off ? 'transparent' : SCH, color: on ? '#fff' : off ? alpha(ON, 0.38) : ON, boxShadow: off ? `inset 0 0 0 1px ${alpha(ON, 0.12)}` : undefined, ...(off ? STRIKE(alpha(ON, 0.2)) : {}) }}>
                {s}
              </span>
            );
          })}
        </div>
        <div className="flex items-center justify-between" style={{ padding: '0 8px' }}>
          {stock && (
            <span data-m="low-stock" className="inline-flex items-center" style={{ height: 32, padding: '0 12px', gap: 6, borderRadius: 16, background: ERRC, color: '#410e0b', fontSize: 13, fontWeight: 500 }}>
              <Icon name="Hourglass" size={14} /> {stock}
            </span>
          )}
          <span data-m="fit-guide" style={{ fontSize: 14, fontWeight: 500, color: P }}>Size guide</span>
        </div>
      </div>
    );
  }

  /* m3-sheet */
  return (
    <div data-m-root className="relative flex flex-col justify-end overflow-hidden" style={root(platform, w, { height: num(spec, 'height', 580), background: 'rgba(29,27,32,0.32)' })}>
      <div data-m="sheet" className="flex flex-col" style={{ background: SCL, borderRadius: '28px 28px 0 0', paddingBottom: 16 }}>
        <span style={{ alignSelf: 'center', width: 32, height: 4, borderRadius: 2, background: OUT, margin: '22px 0 12px' }} />
        <div className="flex items-center justify-between" style={{ padding: '0 24px 8px' }}>
          <span style={{ fontSize: 22, color: ON }}>Choose {sizeLabel.toLowerCase()}</span>
          <span data-m="fit-guide" style={{ fontSize: 14, fontWeight: 500, color: P }}>Size guide</span>
        </div>
        <span style={{ fontSize: 14, color: ONV, padding: '0 24px 8px' }}>{fit}</span>
        <div role="radiogroup" data-m="sizes" className="flex flex-col">
          {sizes.map((s, i) => {
            const off = sold.includes(i);
            const on = i === sz;
            return (
              <div key={s} className="flex items-center" style={{ minHeight: 56, padding: '0 24px', gap: 16, background: on ? SC : undefined }}>
                <span className="grid shrink-0 place-items-center" style={{ width: 20, height: 20, borderRadius: 10, boxShadow: `inset 0 0 0 2px ${off ? alpha(ON, 0.38) : on ? P : ONV}` }}>
                  {on && <span style={{ width: 10, height: 10, borderRadius: 5, background: P }} />}
                </span>
                <span className="flex-1" style={{ fontSize: 16, color: off ? alpha(ON, 0.38) : ON }}>{s}</span>
                {off ? <M3Btn kind="text" h={32} style={{ padding: '0 8px' }}>Notify me</M3Btn> : stock && i === sz ? <span style={{ fontSize: 14, color: ERR }}>{stock}</span> : null}
              </div>
            );
          })}
        </div>
        <div style={{ padding: '12px 24px 0' }}>
          <M3Btn full h={48}>Add to bag · {price}</M3Btn>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* 10. Add to bag                                                      */
/* ================================================================== */

/**
 * kind: sticky (sticky buy bar) · toast (added-to-bag popover with mini cart) · express (buy box: Add to bag + hop Pay express)
 *       ios-glass (Liquid Glass floating buy bar) · ios-sheet (added sheet + mini cart) · ios-express (Add to Bag + express)
 *       m3-bar (bottom bar) · m3-snackbar (added snackbar + extended FAB) · m3-expressive (split button + big shapes)
 * spec: name · brand · price · was · product · variant · cta · bagCount · subtotal · items| ("name·variant·price") · itemProducts|
 */
export function AddToBagR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'sticky');
  const name = str(spec, 'name');
  const brand = str(spec, 'brand');
  const price = str(spec, 'price');
  const was = str(spec, 'was');
  const product = str(spec, 'product', 'sneaker');
  const variant = str(spec, 'variant');
  const cta = str(spec, 'cta', kind.startsWith('ios') ? 'Add to Bag' : 'Add to bag');
  const bagCount = num(spec, 'bagCount', 2);
  const subtotal = str(spec, 'subtotal');
  const items = pipes(spec, 'items').map((s) => s.split('·').map((x) => x.trim()));
  const itemProducts = pipes(spec, 'itemProducts');
  const accent = str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : INK);
  const bnpl = str(spec, 'bnpl');
  const w = num(spec, 'width', kind.startsWith('ios') || kind.startsWith('m3') ? 350 : 440);

  if (kind === 'sticky') {
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, w, { height: num(spec, 'height', 300), borderRadius: 16, background: '#fff', boxShadow: `0 0 0 1px ${LINE}` })}>
        <div className="flex" style={{ padding: 20, gap: 16, opacity: 0.55 }}>
          <Art kind={product} style={{ width: 160, height: 170, borderRadius: 12, flexShrink: 0 }} />
          <div className="flex flex-1 flex-col" style={{ gap: 8 }}>
            <span style={{ fontSize: 13, color: SUB }}>Product details</span>
            <span style={{ fontSize: 13, lineHeight: 1.5, color: BODY }}>{str(spec, 'details')}</span>
          </div>
        </div>
        <div data-m="sticky-bar" className="absolute flex items-center" style={{ left: 0, right: 0, bottom: 0, padding: '12px 16px', gap: 12, background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(12px)', borderTop: `1px solid ${LINE}`, boxShadow: '0 -8px 24px -12px rgba(16,24,40,0.18)' }}>
          <Art kind={product} style={{ width: 44, height: 44, borderRadius: 8, flexShrink: 0 }} />
          <div className="flex min-w-0 flex-1 flex-col">
            <span style={{ fontSize: 14, fontWeight: 600, color: INK, ...nowrap }}>{name}</span>
            <Price now={price} was={was || undefined} size={13} />
          </div>
          <span className="inline-flex shrink-0 items-center" style={{ height: 40, padding: '0 10px', gap: 6, borderRadius: 8, boxShadow: 'inset 0 0 0 1px #d0d5dd', fontSize: 13, color: INK }}>
            {variant} <Icon name="ChevronDown" size={14} color={SUB} />
          </span>
          <span data-m="cta" className="inline-flex shrink-0 items-center" style={{ height: 40, padding: '0 16px', gap: 6, borderRadius: 8, background: accent, color: '#fff', fontSize: 14, fontWeight: 600 }}>
            <Icon name="ShoppingBag" size={16} /> {cta}
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'toast') {
    return (
      <div data-m-root className="relative flex flex-col" style={root(platform, w, { paddingTop: 0 })}>
        <div className="flex items-center justify-between" style={{ height: 56, padding: '0 16px', borderBottom: `1px solid ${LINE}`, background: '#fff', borderRadius: '12px 12px 0 0' }}>
          <span style={{ fontSize: 17, fontWeight: 800, letterSpacing: -0.4, color: INK }}>{brand}</span>
          <div className="flex items-center" style={{ gap: 16, color: INK }}>
            <Icon name="Search" size={20} />
            <Icon name="Heart" size={20} />
            <span className="relative">
              <Icon name="ShoppingBag" size={20} />
              <span className="absolute grid place-items-center" style={{ top: -6, right: -8, minWidth: 16, height: 16, borderRadius: 8, background: accent, color: '#fff', fontSize: 10, fontWeight: 700 }}>{bagCount}</span>
            </span>
          </div>
        </div>
        <div data-m="popover" className="flex flex-col" style={{ alignSelf: 'flex-end', width: 340, marginTop: 8, padding: 16, gap: 14, borderRadius: 14, background: '#fff', boxShadow: `0 0 0 1px ${LINE}, 0 20px 40px -12px rgba(16,24,40,0.25)` }} role="status">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center" style={{ gap: 8, fontSize: 14, fontWeight: 600, color: '#067647' }}>
              <span className="grid place-items-center" style={{ width: 20, height: 20, borderRadius: 10, background: '#17b26a', color: '#fff' }}>
                <Icon name="Check" size={13} strokeWidth={3} />
              </span>
              Added to bag
            </span>
            <Icon name="X" size={18} color={SUB} />
          </div>
          <div className="flex items-center" style={{ gap: 12 }}>
            <Art kind={product} style={{ width: 64, height: 64, borderRadius: 10, flexShrink: 0 }} />
            <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: INK, ...nowrap }}>{name}</span>
              <span style={{ fontSize: 13, color: SUB }}>{variant}</span>
              <Price now={price} was={was || undefined} size={14} />
            </div>
          </div>
          <div className="flex items-center justify-between" style={{ fontSize: 13, color: SUB, paddingTop: 12, borderTop: `1px solid ${LINE}` }}>
            <span>Bag subtotal ({bagCount} items)</span>
            <span style={{ fontWeight: 600, color: INK }}>{subtotal}</span>
          </div>
          <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 8 }}>
            <span className="flex items-center justify-center" style={{ height: 40, borderRadius: 8, boxShadow: 'inset 0 0 0 1px #d0d5dd', fontSize: 14, fontWeight: 600, color: INK }}>View bag ({bagCount})</span>
            <span data-m="cta" className="flex items-center justify-center" style={{ height: 40, borderRadius: 8, background: accent, color: '#fff', fontSize: 14, fontWeight: 600 }}>Checkout</span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'express') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 24, gap: 12, borderRadius: 16, background: '#fff', boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <span style={{ fontSize: 13, color: SUB }}>{brand}</span>
        <span style={{ fontSize: 22, fontWeight: 700, color: INK, letterSpacing: -0.3, marginTop: -6 }}>{name}</span>
        <Price now={price} was={was || undefined} size={20} weight={700} />
        {bnpl && (
          <span style={{ fontSize: 13, color: BODY, marginTop: -4 }}>
            {bnpl} <span style={{ color: '#5b3df5', fontWeight: 700 }}>hop</span> <span style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>Learn more</span>
          </span>
        )}
        <span style={{ fontSize: 13, color: SUB }}>{variant}</span>
        <span data-m="cta" className="flex items-center justify-center" style={{ height: 50, borderRadius: 999, background: INK, color: '#fff', fontSize: 15, fontWeight: 600, gap: 8, marginTop: 4 }}>
          <Icon name="ShoppingBag" size={18} /> {cta}
        </span>
        <HopPay h={50} radius={999} label="Buy with" />
        <span style={{ fontSize: 13, color: SUB, textAlign: 'center', textDecoration: 'underline', textUnderlineOffset: 3 }}>More payment options</span>
        <div className="flex items-center justify-center" style={{ gap: 16, fontSize: 12.5, color: SUB, paddingTop: 10, borderTop: `1px solid ${LINE}` }}>
          <span className="inline-flex items-center" style={{ gap: 5 }}>
            <Icon name="Truck" size={14} /> Free delivery
          </span>
          <span className="inline-flex items-center" style={{ gap: 5 }}>
            <Icon name="RotateCcw" size={14} /> 30-day returns
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-glass') {
    return (
      <div data-m-root className="relative overflow-hidden" style={root(platform, w, { height: num(spec, 'height', 520), background: '#f2f2f7' })}>
        <Art kind={product} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 360 }} />
        <div className="absolute flex items-center justify-between" style={{ top: 12, left: 12, right: 12 }}>
          {['ChevronLeft', 'Share'].map((ic) => (
            <span key={ic} className="grid place-items-center" style={{ ...GLASS, width: 40, height: 40, borderRadius: 20 }}>
              <Icon name={ic} size={20} strokeWidth={2.2} />
            </span>
          ))}
        </div>
        <div className="absolute flex flex-col" style={{ left: 16, right: 16, top: 372, gap: 2 }}>
          <span style={{ fontSize: 13, color: ISUB }}>{brand}</span>
          <span style={{ fontSize: 22, fontWeight: 700 }}>{name}</span>
          <span style={{ fontSize: 15, color: ISUB }}>{variant}</span>
        </div>
        <div data-m="buy-bar" className="absolute flex items-center" style={{ ...GLASS, left: 12, right: 12, bottom: 14, padding: '8px 8px 8px 20px', borderRadius: 32, gap: 12 }}>
          <div className="flex min-w-0 flex-1 flex-col">
            <Price now={price} was={was || undefined} size={19} color="#000" sale={IRED} wasColor={ISUB} weight={700} />
            <span style={{ fontSize: 12, color: ISUB }}>{str(spec, 'delivery')}</span>
          </div>
          <span className="grid place-items-center" style={{ width: 48, height: 48, borderRadius: 24, background: 'rgba(255,255,255,0.7)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.8)' }}>
            <Icon name="Heart" size={20} />
          </span>
          <span data-m="cta" className="flex items-center justify-center" style={{ height: 48, padding: '0 22px', borderRadius: 24, background: accent, color: '#fff', fontSize: 17, fontWeight: 600 }}>{cta}</span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-sheet') {
    return (
      <div data-m-root className="relative flex flex-col justify-end overflow-hidden" style={root(platform, w, { height: num(spec, 'height', 540), background: 'linear-gradient(#6b6b72, #48484e)' })}>
        <div data-m="sheet" className="flex flex-col" style={{ background: '#fff', borderRadius: '38px 38px 0 0', padding: '8px 16px 22px', gap: 14 }}>
          <span style={{ alignSelf: 'center', width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)' }} />
          <div className="flex flex-col items-center" style={{ gap: 6, padding: '6px 0' }}>
            <span className="grid place-items-center" style={{ width: 44, height: 44, borderRadius: 22, background: IGREEN, color: '#fff' }}>
              <Icon name="Check" size={24} strokeWidth={3} />
            </span>
            <span style={{ fontSize: 20, fontWeight: 700 }}>Added to Bag</span>
          </div>
          <div className="flex flex-col" style={{ borderRadius: 14, background: IBG }}>
            {[[name, variant, price], ...items].map(([n, v, p], i, arr) => (
              <div key={`${n}${i}`} className="relative flex items-center" style={{ padding: '10px 14px', gap: 12 }}>
                <Art kind={i === 0 ? product : itemProducts[i - 1] ?? 'bottle'} style={{ width: 48, height: 48, borderRadius: 10, flexShrink: 0, background: '#fff' }} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span style={{ fontSize: 15, fontWeight: i === 0 ? 600 : 400, ...nowrap }}>{n}</span>
                  <span style={{ fontSize: 13, color: ISUB }}>{v}</span>
                </div>
                <span style={{ fontSize: 15 }}>{p}</span>
                {i < arr.length - 1 && <span className="absolute" style={{ left: 74, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between" style={{ padding: '0 4px', fontSize: 17 }}>
            <span style={{ color: ISUB }}>Subtotal · {bagCount} items</span>
            <span style={{ fontWeight: 600 }}>{subtotal}</span>
          </div>
          <span data-m="cta" className="flex items-center justify-center" style={{ height: 52, borderRadius: 14, background: accent, color: '#fff', fontSize: 17, fontWeight: 600 }}>Check Out</span>
          <span className="flex items-center justify-center" style={{ height: 44, fontSize: 17, color: accent }}>Continue Shopping</span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-express') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#fff', padding: '16px 16px 20px', gap: 12 })}>
        <div className="flex items-center" style={{ gap: 14 }}>
          <Art kind={product} style={{ width: 72, height: 72, borderRadius: 14, flexShrink: 0 }} />
          <div className="flex min-w-0 flex-1 flex-col">
            <span style={{ fontSize: 13, color: ISUB }}>{brand}</span>
            <span style={{ fontSize: 17, fontWeight: 600, ...nowrap }}>{name}</span>
            <span style={{ fontSize: 15, color: ISUB }}>{variant}</span>
          </div>
          <span style={{ fontSize: 20, fontWeight: 700 }}>{price}</span>
        </div>
        {bnpl && <span style={{ fontSize: 13, color: ISUB }}>{bnpl}</span>}
        <span data-m="cta" className="flex items-center justify-center" style={{ height: 50, borderRadius: 12, background: accent, color: '#fff', fontSize: 17, fontWeight: 600, gap: 8 }}>
          <Icon name="ShoppingBag" size={18} /> {cta}
        </span>
        <HopPay h={50} radius={12} label="Buy now with" />
        <span className="flex items-center justify-center" style={{ fontSize: 13, color: ISUB, gap: 4 }}>
          <Icon name="Truck" size={14} /> {str(spec, 'delivery')}
        </span>
      </div>
    );
  }

  if (kind === 'm3-bar') {
    return (
      <div data-m-root className="relative overflow-hidden" style={root(platform, w, { height: num(spec, 'height', 460), background: SURF })}>
        <Art kind={product} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 270 }} />
        <div className="absolute flex flex-col" style={{ left: 16, right: 16, top: 284, gap: 4 }}>
          <span style={{ fontSize: 14, color: ONV }}>{brand}</span>
          <span style={{ fontSize: 22, color: ON }}>{name}</span>
          <span style={{ fontSize: 14, color: ONV }}>{variant}</span>
        </div>
        <div data-m="buy-bar" className="absolute flex items-center" style={{ left: 0, right: 0, bottom: 0, height: 80, padding: '0 16px', gap: 8, background: SC }}>
          <div className="flex min-w-0 flex-1 flex-col">
            <Price now={price} was={was || undefined} size={22} color={ON} sale={P} wasColor={ONV} weight={500} />
            <span style={{ fontSize: 12, color: ONV }}>{str(spec, 'delivery')}</span>
          </div>
          <span className="grid place-items-center" style={{ width: 48, height: 48, borderRadius: 24, color: ONV }}>
            <Icon name="Heart" size={24} />
          </span>
          <M3Btn h={56} style={{ borderRadius: 16, fontSize: 16, padding: '0 20px' }}>
            <Icon name="ShoppingBag" size={20} /> {cta}
          </M3Btn>
        </div>
      </div>
    );
  }

  if (kind === 'm3-snackbar') {
    return (
      <div data-m-root className="relative overflow-hidden" style={root(platform, w, { height: num(spec, 'height', 460), background: SURF })}>
        <M3Top title={name} actions={['Share', 'ShoppingBag']} />
        <Art kind={product} style={{ margin: '0 16px', height: 220, borderRadius: 28 }} />
        <div className="flex flex-col" style={{ padding: '14px 16px', gap: 2 }}>
          <span style={{ fontSize: 22, color: ON }}>{price}</span>
          <span style={{ fontSize: 14, color: ONV }}>{variant}</span>
        </div>
        <span data-m="fab" className="absolute inline-flex items-center" style={{ right: 16, bottom: 84, height: 56, padding: '0 20px 0 16px', gap: 12, borderRadius: 16, background: PC, color: ONPC, fontSize: 16, fontWeight: 500, boxShadow: '0 4px 8px 3px rgba(0,0,0,0.15), 0 1px 3px rgba(0,0,0,0.3)' }}>
          <Icon name="Check" size={24} /> Added
        </span>
        <div data-m="snackbar" role="status" className="absolute flex items-center" style={{ left: 12, right: 12, bottom: 16, minHeight: 48, padding: '6px 8px 6px 16px', gap: 8, borderRadius: 4, background: '#322f35', color: '#f5eff7', fontSize: 14, boxShadow: '0 4px 8px 3px rgba(0,0,0,0.15)' }}>
          <span className="min-w-0 flex-1">{str(spec, 'snackbar', 'Added to bag')}</span>
          <span style={{ color: '#d0bcff', fontWeight: 500, padding: '0 8px' }}>View bag</span>
        </div>
      </div>
    );
  }

  /* m3-expressive */
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, padding: 12, gap: 10 })}>
      <div className="relative" style={{ borderRadius: 28, overflow: 'hidden' }}>
        <Art kind={product} style={{ height: 240, background: str(spec, 'tone', '#ffd8e4') }} />
        <span className="absolute" style={{ top: 12, left: 12 }}>
          <Cookie size={60} color="#7d5260">
            <span style={{ fontSize: 12, fontWeight: 700, color: '#fff' }}>{str(spec, 'badge', 'New')}</span>
          </Cookie>
        </span>
      </div>
      <div className="flex items-end justify-between" style={{ padding: '4px 8px', gap: 8 }}>
        <div className="flex min-w-0 flex-col">
          <span style={{ fontSize: 14, color: ONV }}>{variant}</span>
          <span style={{ fontSize: 24, fontWeight: 500, color: ON, ...nowrap }}>{name}</span>
        </div>
        <span style={{ fontSize: 32, fontWeight: 500, color: ON }}>{price}</span>
      </div>
      <div data-m="split-button" className="flex" style={{ gap: 2 }}>
        <span data-m="cta" className="flex flex-1 items-center justify-center" style={{ height: 64, gap: 10, borderRadius: '32px 8px 8px 32px', background: P, color: '#fff', fontSize: 18, fontWeight: 500 }}>
          <Icon name="ShoppingBag" size={22} /> {cta}
        </span>
        <span className="grid place-items-center" style={{ width: 64, height: 64, borderRadius: '8px 32px 32px 8px', background: P, color: '#fff' }}>
          <Icon name="ChevronDown" size={24} />
        </span>
      </div>
      <HopPay h={56} radius={28} label="Buy now with" />
    </div>
  );
}

export const RENDERERS_B05: Record<string, ComponentType<RenderProps>> = {
  'product-card': ProductCardR,
  'pricing-table': PricingTableR,
  'cart-item': CartItemR,
  'order-summary': OrderSummaryR,
  'payment-methods': PaymentMethodsR,
  'promo-code': PromoCodeR,
  'order-tracking': OrderTrackingR,
  'review-summary': ReviewSummaryR,
  'variant-selector': VariantSelectorR,
  'add-to-bag': AddToBagR,
};
