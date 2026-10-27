/**
 * Batch 04 — controls: toggle group, inline edit, form section (fieldset), validation summary,
 * mentions input, rich-text editor, tag input, card input, passcode keypad, emoji picker.
 * Each renderer switches on `spec.kind`; web kinds are plain names, iOS kinds start with `ios-`,
 * Android kinds with `m3-`. Modelled on Linear, Notion, Stripe, GOV.UK, Slack, Square, Apple
 * Notes/Messages/Settings and the Material 3 (Expressive) kits.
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
const BORDER = '#d0d5dd';
const ERR = '#d92d20';
const OK = '#079455';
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
const SCHH = '#e6e0e9';
const SEC = '#e8def8';
const ONSEC = '#4a4458';
const OUT = '#79747e';
const OUTV = '#cac4d0';
const PC = '#eaddff';
const ONPC = '#21005d';
const MERR = '#b3261e';
const MERRC = '#f9dedc';
const MONERRC = '#410e0b';

const root = (platform: Platform, width: number, extra: CSSProperties = {}): CSSProperties => ({ width, fontFamily: PLATFORM_FONT[platform], ...extra });
const kindOf = (spec: ComponentSpec, fallback: string) => str(spec, 'kind', fallback);
const accentFor = (spec: ComponentSpec, kind: string, web = '#3b5bdb') => str(spec, 'accent', kind.startsWith('ios') ? IB : kind.startsWith('m3') ? P : web);
const widthFor = (spec: ComponentSpec, kind: string, web = 400) => num(spec, 'width', kind.startsWith('ios') || kind.startsWith('m3') ? 360 : web);

const GLASS: CSSProperties = {
  background: 'rgba(255,255,255,0.62)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6), 0 8px 28px rgba(0,0,0,0.12)',
  border: '0.5px solid rgba(255,255,255,0.5)',
};
const GLASS_DARK: CSSProperties = {
  background: 'rgba(40,40,46,0.55)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.14), 0 12px 32px rgba(0,0,0,0.35)',
  border: '0.5px solid rgba(255,255,255,0.12)',
};
const AURORA = 'radial-gradient(120% 80% at 10% 0%, #c7d2fe 0%, transparent 55%), radial-gradient(90% 70% at 100% 30%, #fbcfe8 0%, transparent 60%), radial-gradient(100% 80% at 40% 100%, #bae6fd 0%, transparent 60%), #f5f3ff';
const AURORA_DARK = 'radial-gradient(90% 70% at 0% 0%, rgba(99,102,241,0.55) 0%, transparent 60%), radial-gradient(80% 70% at 100% 20%, rgba(236,72,153,0.4) 0%, transparent 60%), radial-gradient(90% 80% at 50% 100%, rgba(14,165,233,0.35) 0%, transparent 60%), #0b0b12';

/* ---------- shared parts ---------- */

const AV_COLORS = ['#7a5af8', '#ee46bc', '#0ba5ec', '#f79009', '#12b76a', '#f04438', '#6172f3', '#15b79e'];
function Avatar({ name, size = 28, i = 0, ring }: { name: string; size?: number; i?: number; ring?: string }) {
  const initials = name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  return (
    <span
      className="flex shrink-0 items-center justify-center"
      style={{ width: size, height: size, borderRadius: size / 2, background: `linear-gradient(135deg, ${AV_COLORS[i % AV_COLORS.length]}, ${alpha(AV_COLORS[(i + 3) % AV_COLORS.length], 0.85)})`, color: '#fff', fontSize: size * 0.38, fontWeight: 600, boxShadow: ring ? `0 0 0 2px ${ring}` : undefined }}
    >
      {initials}
    </span>
  );
}

function IosGroup({ header, footer, children, dark, glass, footerColor }: { header?: string; footer?: string; children: ReactNode; dark?: boolean; glass?: boolean; footerColor?: string }) {
  return (
    <div className="flex flex-col" style={{ gap: 6 }}>
      {header && <span style={{ fontSize: 13, color: dark ? 'rgba(235,235,245,0.6)' : ISUB, padding: '0 16px', textTransform: 'uppercase' }}>{header}</span>}
      <div className="flex flex-col overflow-hidden" style={{ borderRadius: glass ? 22 : 10, ...(glass ? GLASS : { background: dark ? '#1c1c1e' : '#fff' }) }}>
        {children}
      </div>
      {footer && <span style={{ fontSize: 13, lineHeight: 1.35, color: footerColor ?? (dark ? 'rgba(235,235,245,0.6)' : ISUB), padding: '0 16px' }}>{footer}</span>}
    </div>
  );
}

function IosRow({ children, last, m, dark, inset = 16, h = 44 }: { children: ReactNode; last?: boolean; m?: string; dark?: boolean; inset?: number; h?: number }) {
  return (
    <div data-m={m} className="relative flex items-center" style={{ minHeight: h, padding: '0 16px', gap: 12, fontSize: 17, color: dark ? '#fff' : '#000' }}>
      {children}
      {!last && <span className="absolute" style={{ left: inset, right: 0, bottom: 0, height: 0.5, background: dark ? 'rgba(84,84,88,0.65)' : ISEP }} />}
    </div>
  );
}

function IosToggle({ on, color = IGREEN }: { on: boolean; color?: string }) {
  return (
    <span className="relative shrink-0" style={{ width: 51, height: 31, borderRadius: 16, background: on ? color : 'rgba(120,120,128,0.16)' }}>
      <span className="absolute" style={{ top: 2, left: on ? 22 : 2, width: 27, height: 27, borderRadius: 14, background: '#fff', boxShadow: '0 3px 8px rgba(0,0,0,0.15), 0 3px 1px rgba(0,0,0,0.06)' }} />
    </span>
  );
}

function IosIconBox({ icon, color }: { icon: string; color: string }) {
  return (
    <span className="flex shrink-0 items-center justify-center" style={{ width: 29, height: 29, borderRadius: 7, background: color, color: '#fff' }}>
      <Icon name={icon} size={17} strokeWidth={2.2} />
    </span>
  );
}

function IosNav({ back, left, title, right, accent = IB, dark, rightBold = true }: { back?: string; left?: string; title: string; right?: string; accent?: string; dark?: boolean; rightBold?: boolean }) {
  return (
    <div className="relative flex items-center justify-between" style={{ height: 44, padding: '0 8px', fontSize: 17 }}>
      <span className="flex items-center" style={{ color: accent, gap: 2 }}>
        {back && <Icon name="ChevronLeft" size={24} strokeWidth={2.4} />}
        {back || left}
      </span>
      <span className="absolute truncate" style={{ left: '50%', transform: 'translateX(-50%)', fontWeight: 600, color: dark ? '#fff' : '#000', maxWidth: '55%', whiteSpace: 'nowrap' }}>{title}</span>
      <span style={{ color: accent, fontWeight: rightBold ? 600 : 400 }}>{right}</span>
    </div>
  );
}

/** iOS 26 nav bar: glass capsule / circle buttons (X · ✓ when `icons`), centred 17pt semibold title. */
function IosNav26({ left = 'Cancel', title, right = 'Done', accent = IB, icons, tint }: { left?: string; title: string; right?: string; accent?: string; icons?: boolean; tint?: string }) {
  const glass: CSSProperties = { background: tint ?? 'rgba(255,255,255,0.78)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.9), 0 0 0 0.5px rgba(0,0,0,0.06), 0 2px 8px rgba(0,0,0,0.06)', backdropFilter: 'blur(16px) saturate(180%)' };
  return (
    <div className="relative flex items-center justify-between" style={{ height: 56 }}>
      {icons ? (
        <span className="flex shrink-0 items-center justify-center" style={{ width: 40, height: 40, borderRadius: 20, ...glass }}><Icon name="X" size={18} strokeWidth={2.4} color="#000" /></span>
      ) : (
        <span className="flex shrink-0 items-center justify-center" style={{ height: 38, padding: '0 14px', borderRadius: 19, ...glass }}><span style={{ fontSize: 17, letterSpacing: -0.4, color: '#000', whiteSpace: 'nowrap' }}>{left}</span></span>
      )}
      <span className="absolute" style={{ left: '50%', transform: 'translateX(-50%)', fontSize: 17, fontWeight: 600, letterSpacing: -0.4, color: '#000', whiteSpace: 'nowrap' }}>{title}</span>
      {icons ? (
        <span className="flex shrink-0 items-center justify-center" style={{ width: 40, height: 40, borderRadius: 20, background: accent, color: '#fff', boxShadow: `inset 0 1px 0 rgba(255,255,255,0.35), 0 4px 12px ${alpha(accent, 0.35)}` }}><Icon name="Check" size={19} strokeWidth={2.6} /></span>
      ) : (
        <span className="flex shrink-0 items-center justify-center" style={{ height: 38, padding: '0 14px', borderRadius: 19, background: accent, boxShadow: `inset 0 1px 0 rgba(255,255,255,0.3), 0 2px 8px ${alpha(accent, 0.3)}` }}><span style={{ fontSize: 17, fontWeight: 600, letterSpacing: -0.4, color: '#fff', whiteSpace: 'nowrap' }}>{right}</span></span>
      )}
    </div>
  );
}

function M3Switch({ on, color = P }: { on: boolean; color?: string }) {
  return (
    <span className="relative shrink-0" style={{ width: 52, height: 32, borderRadius: 16, background: on ? color : SCHH, boxShadow: on ? undefined : `inset 0 0 0 2px ${OUT}` }}>
      <span className="absolute flex items-center justify-center" style={{ top: on ? 4 : 8, left: on ? 24 : 8, width: on ? 24 : 16, height: on ? 24 : 16, borderRadius: 12, background: on ? '#fff' : OUT, color }}>
        {on && <Icon name="Check" size={14} strokeWidth={3} />}
      </span>
    </span>
  );
}

/** M3 outlined text field with floating label. */
function M3Field({ label, value, focus, error, support, trailing, leading, color = P, w, placeholder }: { label: string; value?: string; focus?: boolean; error?: boolean; support?: string; trailing?: ReactNode; leading?: ReactNode; color?: string; w?: number | string; placeholder?: string }) {
  const c = error ? MERR : focus ? color : OUT;
  return (
    <div className="flex flex-col" style={{ gap: 4, width: w }}>
      <div className="relative flex items-center" style={{ height: 56, borderRadius: 4, boxShadow: `inset 0 0 0 ${focus || error ? 2 : 1}px ${c}`, padding: '0 12px 0 16px', gap: 12 }}>
        {(value || focus) && <span className="absolute" style={{ top: -8, left: 12, padding: '0 4px', fontSize: 12, background: 'var(--m3-bg, #fef7ff)', color: c, whiteSpace: 'nowrap' }}>{label}</span>}
        {leading}
        <span className="min-w-0 flex-1 truncate" style={{ fontSize: 16, color: value ? ON : ONV, whiteSpace: 'nowrap' }}>
          {value || (focus ? placeholder : label)}
          {focus && <span style={{ display: 'inline-block', width: 2, height: 20, background: color, verticalAlign: 'middle', marginLeft: 1 }} />}
        </span>
        {trailing}
      </div>
      {support && <span style={{ fontSize: 12, color: error ? MERR : ONV, padding: '0 16px' }}>{support}</span>}
    </div>
  );
}

function Caret({ color, h = 18 }: { color: string; h?: number }) {
  return <span style={{ display: 'inline-block', width: 2, height: h, background: color, verticalAlign: 'middle', marginLeft: 1, borderRadius: 1 }} />;
}

/** Web input shell. */
function WebField({ label, value, placeholder, focus, error, ok, hint, accent = '#3b5bdb', trailing, leading, h = 40 }: { label?: string; value?: string; placeholder?: string; focus?: boolean; error?: string; ok?: boolean; hint?: string; accent?: string; trailing?: ReactNode; leading?: ReactNode; h?: number }) {
  const border = error ? '#fda29b' : focus ? accent : BORDER;
  return (
    <div className="flex min-w-0 flex-col" style={{ gap: 6 }}>
      {label && <span style={{ fontSize: 14, fontWeight: 500, color: '#344054' }}>{label}</span>}
      <div className="flex items-center" style={{ height: h, padding: '0 12px', gap: 8, borderRadius: 8, background: '#fff', border: `1px solid ${border}`, boxShadow: error ? `0 0 0 4px ${alpha(ERR, 0.1)}` : focus ? `0 0 0 4px ${alpha(accent, 0.14)}` : '0 1px 2px rgba(16,24,40,0.05)' }}>
        {leading}
        <span className="min-w-0 flex-1 truncate" style={{ fontSize: 15, color: value ? INK : '#98a2b3', whiteSpace: 'nowrap' }}>
          {value || placeholder}
          {focus && <Caret color={accent} />}
        </span>
        {error && <Icon name="CircleAlert" size={16} color={ERR} />}
        {ok && !error && <Icon name="CircleCheck" size={16} color={OK} />}
        {trailing}
      </div>
      {(error || hint) && <span style={{ fontSize: 13, color: error ? ERR : SUB }}>{error || hint}</span>}
    </div>
  );
}

/* ---------- premium web kit (2026: hairlines, inset inputs, 3px focus rings) ---------- */
const HAIR = 'rgba(16,24,40,0.10)';
const HAIR2 = 'rgba(16,24,40,0.06)';
const INK2 = '#344054';
const MUTE = '#98a2b3';
const TRACK = -0.006 * 14; // ≈ −0.01em at 14px, in px
const RAISED = `0 0 0 1px ${HAIR}, 0 1px 2px rgba(16,24,40,0.05)`;
const CARD = (s = '0 1px 2px rgba(16,24,40,0.04), 0 4px 12px -4px rgba(16,24,40,0.08)') => `0 0 0 1px ${HAIR}, ${s}`;
const MONO = 'ui-monospace, "SF Mono", SFMono-Regular, Menlo, monospace';

/** Single-line text that never wraps (Figma auto-layout friendly). */
function T({ children, size = 14, weight = 400, color = INK, mono, track, style, m }: { children: ReactNode; size?: number; weight?: number; color?: string; mono?: boolean; track?: number; style?: CSSProperties; m?: string }) {
  return <span data-m={m} style={{ fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap', letterSpacing: track ?? (size >= 18 ? -0.02 * size : -0.006 * size), fontFamily: mono ? MONO : undefined, fontVariantNumeric: 'tabular-nums', lineHeight: 1.35, ...style }}>{children}</span>;
}
/** Multi-line paragraph. */
function Pr({ children, size = 13, color = SUB, lh = 1.5, style }: { children: ReactNode; size?: number; color?: string; lh?: number; style?: CSSProperties }) {
  return <span style={{ fontSize: size, color, lineHeight: lh, letterSpacing: -0.004 * size, ...style }}>{children}</span>;
}
function Kbd({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return (
    <span className="inline-flex items-center justify-center" style={{ minWidth: 18, height: 18, padding: '0 5px', borderRadius: 5, fontSize: 11, fontWeight: 500, color: dark ? 'rgba(255,255,255,0.7)' : SUB, background: dark ? 'rgba(255,255,255,0.08)' : '#fff', boxShadow: dark ? 'inset 0 0 0 1px rgba(255,255,255,0.12)' : `0 0 0 1px ${HAIR}, 0 1px 0 ${HAIR}`, whiteSpace: 'nowrap', fontFamily: 'inherit' }}>{children}</span>
  );
}
function IconBox({ name, size = 16, box = 20, color, bg, radius = 6, stroke = 2 }: { name: string; size?: number; box?: number; color?: string; bg?: string; radius?: number; stroke?: number }) {
  return (
    <span className="flex shrink-0 items-center justify-center" style={{ width: box, height: box, borderRadius: radius, background: bg, color }}>
      <Icon name={name} size={size} strokeWidth={stroke} />
    </span>
  );
}
function WBtn({ children, kind = 'secondary', accent = INK, h = 32, icon, kbd, m }: { children: ReactNode; kind?: 'primary' | 'secondary' | 'ghost'; accent?: string; h?: number; icon?: string; kbd?: string; m?: string }) {
  const st: CSSProperties =
    kind === 'primary'
      ? { background: accent, color: '#fff', boxShadow: `inset 0 1px 0 rgba(255,255,255,0.16), 0 0 0 1px ${accent}, 0 1px 2px rgba(16,24,40,0.12)` }
      : kind === 'secondary'
        ? { background: '#fff', color: INK2, boxShadow: RAISED }
        : { color: INK2 };
  return (
    <span data-m={m} className="inline-flex shrink-0 items-center" style={{ height: h, padding: `0 ${h >= 32 ? 12 : 10}px`, gap: 6, borderRadius: 8, fontSize: 13, fontWeight: 500, letterSpacing: -0.08, whiteSpace: 'nowrap', ...st }}>
      {icon && <span className="flex items-center justify-center" style={{ width: 14, height: 14 }}><Icon name={icon} size={14} strokeWidth={2.2} /></span>}
      <span>{children}</span>
      {kbd && <span style={{ fontSize: 11, fontWeight: 500, opacity: 0.65 }}>{kbd}</span>}
    </span>
  );
}
/** Premium web input: 36px, hairline + inset shadow, 1px accent border + 3px 18% ring on focus. */
function WInput({ label, value, placeholder, focus, error, ok, hint, hintIcon, accent = '#3b5bdb', prefix, suffix, leading, trailing, counter, h = 36, mono, optional, m }: { label?: string; value?: string; placeholder?: string; focus?: boolean; error?: string; ok?: boolean; hint?: string; hintIcon?: string; accent?: string; prefix?: string; suffix?: ReactNode; leading?: string; trailing?: ReactNode; counter?: string; h?: number; mono?: boolean; optional?: boolean; m?: string }) {
  const ring = error ? `0 0 0 1px ${ERR}, 0 0 0 4px ${alpha(ERR, 0.14)}` : focus ? `0 0 0 1px ${accent}, 0 0 0 4px ${alpha(accent, 0.18)}` : `0 0 0 1px ${HAIR}, inset 0 1px 2px rgba(16,24,40,0.04)`;
  return (
    <div data-m={m} className="flex min-w-0 flex-col" style={{ gap: 6 }}>
      {label && (
        <div className="flex items-center justify-between" style={{ gap: 8 }}>
          <T size={13} weight={500} color={INK2}>{label}</T>
          {optional && <T size={12} color={MUTE}>Optional</T>}
          {counter && <T size={12} color={focus ? SUB : MUTE}>{counter}</T>}
        </div>
      )}
      <div className="flex items-center overflow-hidden" style={{ height: h, borderRadius: 8, background: '#fff', boxShadow: ring }}>
        {prefix && (
          <span className="flex h-full items-center" style={{ padding: '0 10px', background: '#f9fafb', boxShadow: `inset -1px 0 0 ${HAIR}` }}>
            <T size={14} color={SUB}>{prefix}</T>
          </span>
        )}
        <div className="flex min-w-0 flex-1 items-center" style={{ padding: '0 10px', gap: 8 }}>
          {leading && <span className="flex shrink-0 items-center justify-center" style={{ width: 16, height: 16, color: MUTE }}><Icon name={leading} size={15} /></span>}
          <span className="flex min-w-0 flex-1 items-center">
            <T size={14} color={value ? INK : MUTE} mono={mono} style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{value || placeholder}</T>
            {focus && <Caret color={accent} h={17} />}
          </span>
          {error && <span className="flex shrink-0 items-center justify-center" style={{ width: 16, height: 16 }}><Icon name="CircleAlert" size={15} color={ERR} /></span>}
          {ok && !error && <span className="flex shrink-0 items-center justify-center" style={{ width: 16, height: 16, borderRadius: 8, background: OK, color: '#fff' }}><Icon name="Check" size={11} strokeWidth={3} /></span>}
          {trailing}
        </div>
        {suffix}
      </div>
      {(error || hint) && (
        <div className="flex items-center" style={{ gap: 6 }}>
          {(error || hintIcon) && <span className="flex shrink-0 items-center justify-center" style={{ width: 14, height: 14 }}><Icon name={error ? 'CircleAlert' : hintIcon!} size={13} color={error ? ERR : MUTE} /></span>}
          <T size={12.5} color={error ? ERR : SUB}>{error || hint}</T>
        </div>
      )}
    </div>
  );
}
function MiniSwitch({ on, accent, w = 30, h = 18 }: { on: boolean; accent: string; w?: number; h?: number }) {
  const k = h - 4;
  return (
    <span className="relative shrink-0" style={{ width: w, height: h, borderRadius: h / 2, background: on ? accent : '#e4e7ec', boxShadow: on ? `inset 0 0 0 1px ${alpha('#000000', 0.06)}` : `inset 0 1px 2px rgba(16,24,40,0.08)` }}>
      <span className="absolute" style={{ top: 2, left: on ? w - k - 2 : 2, width: k, height: k, borderRadius: k / 2, background: '#fff', boxShadow: '0 1px 2px rgba(16,24,40,0.2), 0 0 0 0.5px rgba(16,24,40,0.06)' }} />
    </span>
  );
}
function Spinner({ color, size = 12 }: { color: string; size?: number }) {
  return <span className="shrink-0" style={{ width: size, height: size, borderRadius: size, border: `1.5px solid ${alpha(color, 0.25)}`, borderTopColor: color }} />;
}

/* ================================================================== */
/* 1. Toggle button group                                              */
/* ================================================================== */

/**
 * kinds — web: `format` (multi B/I/U + single align), `view` (Board/List/… switcher), `range` (glassy dark chart range)
 * ios: `ios-glass` (Liquid Glass capsule over photos), `ios-format` (Notes Aa panel), `ios-days` (repeat weekday circles)
 * m3: `m3-connected` (Expressive connected group), `m3-segmented` (segmented w/ check), `m3-icons` (Expressive icon toggles)
 */
export function ToggleGroupR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'format');
  const accent = accentFor(spec, kind);
  const w = widthFor(spec, kind, 380);
  const labels = pipes(spec, 'labels');
  const icons = list(spec, 'icons');
  const sel = num(spec, 'selected', 0);
  const on = nums(spec, 'on');

  if (kind === 'format') {
    const alignIcons = list(spec, 'alignIcons');
    const align = num(spec, 'align', 0);
    const names = ['Bold', 'Italic', 'Underline', 'Strikethrough'];
    const grp = (items: string[], isOn: (i: number) => boolean, m: string, role: string) => (
      <div data-m={m} role={role === 'radio' ? 'radiogroup' : 'group'} className="flex" style={{ padding: 2, gap: 2, borderRadius: 9, background: '#f2f4f7', boxShadow: `inset 0 0 0 1px ${HAIR2}` }}>
        {items.map((ic, i) => (
          <span key={ic} className="flex items-center justify-center" style={{ width: 30, height: 28, borderRadius: 7, background: isOn(i) ? '#fff' : 'transparent', color: isOn(i) ? INK : SUB, boxShadow: isOn(i) ? '0 1px 2px rgba(16,24,40,0.10), 0 0 0 1px rgba(16,24,40,0.06)' : undefined }}>
            <Icon name={ic} size={15} strokeWidth={isOn(i) ? 2.5 : 2} />
          </span>
        ))}
      </div>
    );
    const sel: CSSProperties = {
      fontWeight: on.includes(0) ? 650 : 400,
      fontStyle: on.includes(1) ? 'italic' : undefined,
      textDecoration: [on.includes(2) && 'underline', on.includes(3) && 'line-through'].filter(Boolean).join(' ') || undefined,
      textUnderlineOffset: 3,
      background: alpha(accent, 0.16),
      borderRadius: 2,
    };
    const tip = on.length ? names[on[on.length - 1]] : '';
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, w, { borderRadius: 12, background: '#fff', boxShadow: CARD() })}>
        <div className="relative flex items-center" style={{ padding: '8px 10px', gap: 8, boxShadow: `inset 0 -1px 0 ${HAIR2}`, background: '#fcfcfd' }}>
          {grp(icons, (i) => on.includes(i), 'marks', 'group')}
          <span style={{ width: 1, height: 20, background: HAIR }} />
          {grp(alignIcons, (i) => i === align, 'align', 'radio')}
          <span className="flex-1" />
          <IconBox name="Link" size={15} box={28} radius={7} color={SUB} />
          {tip && (
            <span data-m="tooltip" className="absolute flex items-center" style={{ top: 42, left: 10 + 2 + on[on.length - 1] * 32 - 22, height: 26, padding: '0 8px', gap: 6, borderRadius: 7, background: '#0f1011', boxShadow: '0 4px 12px rgba(16,24,40,0.2)', zIndex: 1 }}>
              <T size={12} weight={500} color="#fff">{tip}</T>
              <Kbd dark>{['⌘B', '⌘I', '⌘U', '⌘⇧X'][on[on.length - 1]]}</Kbd>
            </span>
          )}
        </div>
        <div className="flex flex-col" style={{ padding: '22px 16px 14px', gap: 12 }}>
          <span style={{ fontSize: 14.5, lineHeight: 1.6, color: INK, letterSpacing: -0.1, textAlign: (['left', 'center', 'right', 'justify'] as const)[align] ?? 'left' }}>
            <span style={sel}>{str(spec, 'boldText')}</span> {str(spec, 'text')}
          </span>
          <div className="flex items-center justify-between" style={{ paddingTop: 10, boxShadow: `inset 0 1px 0 ${HAIR2}` }}>
            <T size={12} color={MUTE}>{str(spec, 'caption')}</T>
            <span className="flex items-center" style={{ gap: 5 }}><Icon name="Check" size={12} color={OK} strokeWidth={2.6} /><T size={12} color={SUB}>Saved</T></span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'view') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '14px 16px', gap: 12, borderRadius: 14, background: '#fff', boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div className="flex items-center justify-between" style={{ gap: 12 }}>
          <span className="flex items-center truncate" style={{ gap: 8, fontSize: 15, fontWeight: 600, color: INK, whiteSpace: 'nowrap' }}>
            <span className="flex items-center justify-center" style={{ width: 22, height: 22, borderRadius: 6, background: alpha(accent, 0.12), color: accent }}><Icon name="Layers" size={13} /></span>
            {str(spec, 'title')}
          </span>
          <span style={{ fontSize: 13, color: SUB, whiteSpace: 'nowrap' }}>{str(spec, 'count')}</span>
        </div>
        <div data-m="group" role="radiogroup" className="flex [&>*]:min-w-0 [&>*]:flex-1" style={{ borderRadius: 9, border: `1px solid ${BORDER}`, overflow: 'hidden' }}>
          {labels.map((l, i) => (
            <span key={l} role="radio" aria-checked={i === sel} className="flex items-center justify-center truncate" style={{ height: 36, gap: 6, fontSize: 13.5, fontWeight: i === sel ? 600 : 500, color: i === sel ? INK : SUB, background: i === sel ? '#f9fafb' : '#fff', borderLeft: i ? `1px solid ${BORDER}` : undefined, whiteSpace: 'nowrap', boxShadow: i === sel ? `inset 0 -2px 0 ${accent}` : undefined }}>
              {icons[i] && <Icon name={icons[i]} size={15} color={i === sel ? accent : SUB} />}
              {l}
            </span>
          ))}
        </div>
        <div className="flex flex-col" style={{ gap: 6 }}>
          {pipes(spec, 'rows').map((r, i) => (
            <div key={r} className="flex items-center" style={{ height: 34, gap: 10, padding: '0 10px', borderRadius: 8, background: i === 0 ? '#f9fafb' : undefined, fontSize: 13.5, color: INK }}>
              <Icon name={['CircleDashed', 'CircleDot', 'CircleCheck'][i % 3]} size={15} color={[SUB, '#f79009', accent][i % 3]} />
              <span className="flex-1 truncate" style={{ whiteSpace: 'nowrap' }}>{r}</span>
              <Avatar name={['Maya Chen', 'Leo Park', 'Ana Ruiz'][i % 3]} size={20} i={i} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'range') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 18, gap: 14, borderRadius: 18, background: AURORA_DARK, color: '#fff' })}>
        <div className="flex items-end justify-between">
          <div className="flex flex-col" style={{ gap: 2 }}>
            <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>{str(spec, 'title')}</span>
            <span style={{ fontSize: 30, fontWeight: 700, letterSpacing: -0.8 }}>{str(spec, 'value')}</span>
          </div>
          <span style={{ fontSize: 13, fontWeight: 600, color: accent }}>{str(spec, 'delta')}</span>
        </div>
        <svg viewBox="0 0 300 70" width="100%" height={70} aria-hidden>
          <defs>
            <linearGradient id="b04g" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={accent} stopOpacity="0.35" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0 55 L25 50 L50 52 L75 40 L100 44 L125 30 L150 34 L175 22 L200 28 L225 16 L250 20 L275 8 L300 12 L300 70 L0 70Z" fill="url(#b04g)" />
          <path d="M0 55 L25 50 L50 52 L75 40 L100 44 L125 30 L150 34 L175 22 L200 28 L225 16 L250 20 L275 8 L300 12" fill="none" stroke={accent} strokeWidth="2" />
        </svg>
        <div data-m="group" role="radiogroup" className="flex [&>*]:min-w-0 [&>*]:flex-1" style={{ padding: 4, borderRadius: 14, ...GLASS_DARK }}>
          {labels.map((l, i) => (
            <span key={l} role="radio" aria-checked={i === sel} className="flex items-center justify-center" style={{ height: 32, borderRadius: 10, fontSize: 13, fontWeight: 600, color: i === sel ? '#0b0b12' : 'rgba(255,255,255,0.7)', background: i === sel ? accent : 'transparent' }}>
              {l}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'ios-glass') {
    const tiles = list(spec, 'tiles');
    const scenes = [
      ['#7fb2e5', '#cfe3f3', '#3d6b4f', '#7a9a5b'],
      ['#f6a96b', '#fbd6a5', '#2c3e57', '#4b6584'],
      ['#9cc9e8', '#e8f2f8', '#d9c3a0', '#b89b72'],
      ['#2b2d42', '#5c5f7d', '#14161f', '#2a2c3d'],
      ['#e7b8c8', '#f6dfe6', '#6c8f6b', '#94b38c'],
      ['#4ea0c9', '#a8d8ea', '#1f6f8b', '#2a9d8f'],
    ];
    return (
      <div data-m-root className="relative overflow-hidden" style={root(platform, w, { height: 360, borderRadius: 28, background: '#fff' })}>
        <div className="flex flex-wrap" style={{ gap: 2 }}>
          {Array.from({ length: 16 }, (_, i) => {
            const [s1, s2, g1, g2] = scenes[(i * 5 + (tiles.length % 3)) % scenes.length];
            const hz = 40 + ((i * 13) % 30);
            return (
              <span key={i} className="relative overflow-hidden" style={{ width: (w - 6) / 4, height: (w - 6) / 4, background: `linear-gradient(180deg, ${s1} 0%, ${s2} ${hz}%, ${g1} ${hz}%, ${g2} 100%)` }}>
                {i % 3 === 0 && <span className="absolute" style={{ left: `${20 + ((i * 17) % 50)}%`, top: `${hz - 22}%`, width: 16, height: 16, borderRadius: 8, background: 'rgba(255,248,220,0.9)', filter: 'blur(1px)' }} />}
                {i % 4 === 1 && <span className="absolute" style={{ left: '-10%', right: '-10%', bottom: 0, height: `${100 - hz + 12}%`, background: `linear-gradient(160deg, transparent 40%, ${alpha('#000000', 0.18)})`, clipPath: 'polygon(0 100%, 30% 20%, 55% 60%, 80% 10%, 100% 100%)' }} />}
                {i === 6 && <span className="absolute flex items-center" style={{ right: 5, bottom: 4, gap: 2 }}><Icon name="Play" size={9} fill="#fff" color="#fff" /><span style={{ fontSize: 10, fontWeight: 600, color: '#fff' }}>0:14</span></span>}
              </span>
            );
          })}
        </div>
        <div className="absolute flex items-end justify-between" style={{ left: 0, right: 0, top: 0, padding: '18px 16px 28px', background: 'linear-gradient(180deg, rgba(0,0,0,0.45), transparent)' }}>
          <div className="flex flex-col">
            <span style={{ fontSize: 28, fontWeight: 700, letterSpacing: 0.3, color: '#fff', whiteSpace: 'nowrap' }}>Library</span>
            <span style={{ fontSize: 13, fontWeight: 500, color: 'rgba(255,255,255,0.85)', whiteSpace: 'nowrap' }}>{str(spec, 'meta', '12,408 Items')}</span>
          </div>
          <span className="flex items-center" style={{ gap: 8 }}>
            <span className="flex items-center" style={{ height: 34, padding: '0 14px', borderRadius: 17, ...GLASS, background: 'rgba(255,255,255,0.28)', border: '0.5px solid rgba(255,255,255,0.35)' }}><span style={{ fontSize: 15, fontWeight: 600, color: '#fff' }}>Select</span></span>
            <span className="flex items-center justify-center" style={{ width: 34, height: 34, borderRadius: 17, ...GLASS, background: 'rgba(255,255,255,0.28)', border: '0.5px solid rgba(255,255,255,0.35)', color: '#fff' }}><Icon name="Search" size={16} strokeWidth={2.4} /></span>
          </span>
        </div>
        <div data-m="group" role="radiogroup" className="absolute flex" style={{ left: 20, right: 20, bottom: 20, padding: 4, borderRadius: 26, ...GLASS, background: 'rgba(255,255,255,0.5)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.8), inset 0 -1px 0 rgba(255,255,255,0.25), 0 10px 30px rgba(0,0,0,0.25)' }}>
          {labels.map((l, i) => (
            <span key={l} role="radio" aria-checked={i === sel} className="flex flex-1 items-center justify-center" style={{ height: 40, borderRadius: 20, background: i === sel ? 'rgba(255,255,255,0.92)' : 'transparent', boxShadow: i === sel ? 'inset 0 1px 0 #fff, 0 2px 10px rgba(0,0,0,0.14)' : undefined }}>
              <span style={{ fontSize: 15, fontWeight: i === sel ? 600 : 500, color: '#000', letterSpacing: -0.2, whiteSpace: 'nowrap' }}>{l}</span>
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'ios-format') {
    const styles = pipes(spec, 'styles');
    const sz = [21, 18, 15, 15];
    const lists = list(spec, 'listIcons');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '12px 16px 20px', gap: 14, borderRadius: 14, background: IBG, boxShadow: shadow(spec) })}>
        <div className="flex items-center justify-between">
          <span style={{ fontSize: 20, fontWeight: 700 }}>Format</span>
          <span className="flex items-center justify-center" style={{ width: 30, height: 30, borderRadius: 15, background: IFILL, color: ISUB }}><Icon name="X" size={16} strokeWidth={2.6} /></span>
        </div>
        <div data-m="styles" className="flex items-end" style={{ gap: 4, overflow: 'hidden' }}>
          {styles.map((s, i) => (
            <span key={s} className="shrink-0" style={{ padding: '6px 9px', borderRadius: 8, fontSize: sz[i] ?? 15, fontWeight: i < 3 ? 700 : 400, background: i === sel ? '#fff' : 'transparent', color: i === sel ? accent : '#000', whiteSpace: 'nowrap', boxShadow: i === sel ? '0 1px 3px rgba(0,0,0,0.08)' : undefined }}>
              {s}
            </span>
          ))}
        </div>
        <div className="flex [&>*]:min-w-0 [&>*]:flex-1" style={{ gap: 10 }}>
          <div data-m="marks" role="group" className="flex [&>*]:min-w-0 [&>*]:flex-1 overflow-hidden" style={{ borderRadius: 10, background: '#fff' }}>
            {icons.map((ic, i) => (
              <span key={ic} className="flex items-center justify-center" style={{ height: 44, borderLeft: i ? `0.5px solid ${ISEP}` : undefined, background: on.includes(i) ? accent : '#fff', color: on.includes(i) ? '#fff' : '#000' }}>
                <Icon name={ic} size={18} strokeWidth={2.4} />
              </span>
            ))}
          </div>
          <div role="group" className="flex [&>*]:min-w-0 [&>*]:flex-1 overflow-hidden" style={{ borderRadius: 10, background: '#fff' }}>
            {lists.map((ic, i) => (
              <span key={ic} className="flex items-center justify-center" style={{ height: 44, borderLeft: i ? `0.5px solid ${ISEP}` : undefined, color: i === num(spec, 'listOn', -1) ? accent : '#000' }}>
                <Icon name={ic} size={18} />
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-days') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '8px 16px 20px', gap: 14, background: IBG, borderRadius: 14 })}>
        <IosNav left="Cancel" title={str(spec, 'title')} right="Save" accent={accent} />
        <IosGroup header={str(spec, 'header')} footer={str(spec, 'footer')}>
          <div data-m="group" role="group" className="flex justify-between" style={{ padding: '14px 12px' }}>
            {labels.map((d, i) => (
              <span key={i} role="checkbox" aria-checked={on.includes(i)} className="flex items-center justify-center" style={{ width: 38, height: 38, borderRadius: 19, fontSize: 15, fontWeight: 600, background: on.includes(i) ? accent : IFILL, color: on.includes(i) ? '#fff' : '#000' }}>
                {d}
              </span>
            ))}
          </div>
        </IosGroup>
        <IosGroup>
          <IosRow>
            <span className="flex-1">Wake Up</span>
            <span style={{ padding: '6px 11px', borderRadius: 8, background: IFILL }}>{str(spec, 'time')}</span>
          </IosRow>
          <IosRow last>
            <span className="flex-1">Sound</span>
            <span style={{ color: ISUB }}>{str(spec, 'sound')}</span>
            <Icon name="ChevronRight" size={16} color="rgba(60,60,67,0.3)" strokeWidth={2.6} />
          </IosRow>
        </IosGroup>
      </div>
    );
  }

  if (kind === 'm3-connected') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 20, gap: 18, borderRadius: 28, background: SURF, color: ON })}>
        <span style={{ fontSize: 28, fontWeight: 500, letterSpacing: -0.2 }}>{str(spec, 'title')}</span>
        <div data-m="group" role="radiogroup" className="flex" style={{ gap: 2 }}>
          {labels.map((l, i) => {
            const s = i === sel;
            const first = i === 0;
            const last = i === labels.length - 1;
            const r = (outer: boolean) => (s ? 24 : outer ? 24 : 8);
            return (
              <span
                key={l}
                role="radio"
                aria-checked={s}
                className="flex flex-1 items-center justify-center truncate"
                style={{ height: 48, gap: 6, fontSize: 16, fontWeight: 500, whiteSpace: 'nowrap', background: s ? accent : SCHH, color: s ? '#fff' : ONV, borderTopLeftRadius: r(first), borderBottomLeftRadius: r(first), borderTopRightRadius: r(last), borderBottomRightRadius: r(last) }}
              >
                {s && <Icon name="Check" size={18} strokeWidth={2.6} />}
                {l}
              </span>
            );
          })}
        </div>
        <div className="flex flex-col" style={{ gap: 8 }}>
          {pipes(spec, 'rows').map((r, i) => (
            <div key={r} className="flex items-center" style={{ gap: 12, padding: '12px 16px', borderRadius: i === 0 ? 20 : 8, background: i === 0 ? PC : SC }}>
              <span style={{ width: 4, height: 28, borderRadius: 2, background: i === 0 ? accent : OUT }} />
              <span className="flex-1 truncate" style={{ fontSize: 15, color: i === 0 ? ONPC : ON, whiteSpace: 'nowrap' }}>{r}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'm3-segmented') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 16, gap: 16, borderRadius: 16, background: SURF, color: ON })}>
        <span style={{ fontSize: 14, fontWeight: 500, color: ONV }}>{str(spec, 'title')}</span>
        <div data-m="group" role="radiogroup" className="flex" style={{ height: 40, borderRadius: 20, boxShadow: `inset 0 0 0 1px ${OUT}`, overflow: 'hidden' }}>
          {labels.map((l, i) => (
            <span key={l} role="radio" aria-checked={i === sel} className="flex flex-1 items-center justify-center truncate" style={{ gap: 8, fontSize: 14, fontWeight: 500, letterSpacing: 0.1, background: i === sel ? SEC : 'transparent', color: i === sel ? ONSEC : ON, borderLeft: i ? `1px solid ${OUT}` : undefined, whiteSpace: 'nowrap' }}>
              {i === sel ? <Icon name="Check" size={18} /> : icons[i] && <Icon name={icons[i]} size={18} />}
              {l}
            </span>
          ))}
        </div>
        <div className="flex flex-col">
          {pipes(spec, 'rows').map((r, i) => (
            <div key={r} className="flex items-center" style={{ height: 56, gap: 16 }}>
              <span className="flex items-center justify-center" style={{ width: 40, height: 40, borderRadius: 8, background: [PC, '#ffd8e4', '#c2e7ff'][i % 3], color: ONPC }}><Icon name="Music" size={18} /></span>
              <span className="flex flex-1 flex-col">
                <span style={{ fontSize: 16 }}>{r.split('·')[0]}</span>
                <span style={{ fontSize: 14, color: ONV }}>{r.split('·')[1]}</span>
              </span>
              <Icon name="EllipsisVertical" size={20} color={ONV} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // m3-icons — Expressive icon toggle group with shape morph
  const sizes = [56, 48, 40];
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 20, gap: 16, borderRadius: 28, background: SC, color: ON })}>
      <span style={{ fontSize: 14, fontWeight: 500, color: ONV }}>{str(spec, 'title')}</span>
      {sizes.slice(0, num(spec, 'rowsShown', 2)).map((h, row) => (
        <div key={h} data-m={row === 0 ? 'group' : undefined} role="group" className="flex" style={{ gap: row === 0 ? 4 : 8 }}>
          {icons.map((ic, i) => {
            const o = on.includes(i);
            return (
              <span key={ic} role="checkbox" aria-checked={o} className="flex flex-1 items-center justify-center" style={{ height: h, borderRadius: o ? h * 0.3 : h / 2, background: o ? accent : SCHH, color: o ? '#fff' : ONV, transition: 'border-radius .2s' }}>
                <Icon name={ic} size={row === 0 ? 24 : 20} strokeWidth={o ? 2.4 : 2} />
              </span>
            );
          })}
        </div>
      ))}
      <span style={{ fontSize: 12, color: ONV }}>{str(spec, 'caption')}</span>
    </div>
  );
}

/* ================================================================== */
/* 2. Inline edit                                                      */
/* ================================================================== */

/**
 * kinds — web: `title` (read+hover pencil → edit with Save/Cancel), `properties` (Linear/Notion property rows), `ai` (inline rewrite with streaming suggestion)
 * ios: `ios-rename` (Files rename), `ios-fields` (Contacts-style edit rows), `ios-glass` (Liquid Glass title edit)
 * m3: `m3-row` (row → outlined field with icon buttons), `m3-title` (filled field + counter), `m3-expressive` (display title + round confirm)
 */
export function InlineEditR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'title');
  const accent = accentFor(spec, kind);
  const w = widthFor(spec, kind, 420);
  const value = str(spec, 'value');
  const draft = str(spec, 'draft', value);

  if (kind === 'title') {
    const max = num(spec, 'max', 80);
    const meta = pipes(spec, 'meta');
    const crumb = str(spec, 'crumb').split('/').map((s) => s.trim()).filter(Boolean);
    const titleStyle: CSSProperties = { fontSize: 20, fontWeight: 600, color: INK, letterSpacing: -0.4, lineHeight: '28px' };
    const stateTag = (t: string, c: string) => (
      <span className="flex items-center" style={{ gap: 6 }}>
        <span style={{ width: 6, height: 6, borderRadius: 3, background: c }} />
        <T size={11.5} weight={500} color={MUTE}>{t}</T>
      </span>
    );
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, w, { borderRadius: 14, background: '#fff', boxShadow: CARD() })}>
        <div data-m="crumb" className="flex items-center justify-between" style={{ height: 44, padding: '0 16px', boxShadow: `inset 0 -1px 0 ${HAIR2}` }}>
          <span className="flex items-center" style={{ gap: 6 }}>
            {crumb.map((c, i) => (
              <span key={c} className="flex items-center" style={{ gap: 6 }}>
                {i > 0 && <Icon name="ChevronRight" size={12} color={MUTE} />}
                <T size={13} weight={i === crumb.length - 1 ? 500 : 400} color={i === crumb.length - 1 ? INK : SUB}>{c}</T>
              </span>
            ))}
            {str(spec, 'id') && (
              <span className="flex items-center" style={{ height: 20, padding: '0 6px', borderRadius: 5, background: '#f2f4f7' }}>
                <T size={11.5} weight={500} color={SUB} mono track={0}>{str(spec, 'id')}</T>
              </span>
            )}
          </span>
          <span className="flex items-center" style={{ gap: 2, color: SUB }}>
            {['Link', 'Star', 'Ellipsis'].map((n) => <IconBox key={n} name={n} size={14} box={26} radius={6} />)}
          </span>
        </div>
        <div className="flex flex-col" style={{ padding: '16px 20px 18px', gap: 16 }}>
          <div className="flex flex-col" style={{ gap: 6 }}>
            {stateTag('Hover', '#d0d5dd')}
            <div data-m="read" className="relative flex items-start" style={{ gap: 8, padding: '4px 4px 4px 8px', borderRadius: 8, background: 'rgba(16,24,40,0.04)' }}>
              <span className="min-w-0 flex-1" style={titleStyle}>{value}</span>
              <span className="flex shrink-0 items-center justify-center" style={{ width: 28, height: 28, borderRadius: 7, color: INK2, background: '#fff', boxShadow: RAISED }}><Icon name="Pencil" size={13} strokeWidth={2.2} /></span>
              <span className="absolute flex items-center justify-center" style={{ right: 4, top: 20, width: 18, height: 18 }}>
                <Icon name="MousePointer2" size={17} fill={INK} color="#fff" strokeWidth={1.6} />
              </span>
            </div>
          </div>
          <div className="flex flex-col" style={{ gap: 6 }}>
            {stateTag('Editing', accent)}
            <div data-m="edit" className="flex" style={{ padding: '4px 8px', borderRadius: 8, background: '#fff', boxShadow: `0 0 0 1px ${accent}, 0 0 0 4px ${alpha(accent, 0.18)}` }}>
              <span style={titleStyle}>
                {draft}
                <Caret color={accent} h={22} />
              </span>
            </div>
            <div className="flex items-center justify-between" style={{ paddingTop: 2 }}>
              <span className="flex items-center" style={{ gap: 6 }}>
                <Kbd>↵</Kbd><T size={12} color={SUB}>Save</T>
                <span style={{ width: 4 }} />
                <Kbd>Esc</Kbd><T size={12} color={SUB}>Cancel</T>
              </span>
              <T size={12} color={MUTE}>{`${draft.length}/${max}`}</T>
            </div>
          </div>
          {meta.length > 0 && (
            <div data-m="meta" className="flex items-center" style={{ gap: 6, paddingTop: 12, boxShadow: `inset 0 1px 0 ${HAIR2}` }}>
              {meta.map((t, i) => (
                <span key={t} className="flex items-center" style={{ height: 26, padding: '0 9px 0 7px', gap: 6, borderRadius: 7, boxShadow: `0 0 0 1px ${HAIR}` }}>
                  {i === 0 ? <span style={{ width: 12, height: 12, borderRadius: 6, border: '1.5px solid #f79009', background: 'conic-gradient(#f79009 0 50%, transparent 50% 100%)', boxSizing: 'border-box' }} /> : i === 1 ? <Avatar name={t} size={16} i={2} /> : <Icon name="CalendarDays" size={13} color={SUB} />}
                  <T size={12.5} weight={500} color={INK2}>{t}</T>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (kind === 'properties') {
    const keys = pipes(spec, 'keys');
    const vals = pipes(spec, 'values');
    const icons = list(spec, 'icons');
    const hover = num(spec, 'hover', 1);
    const editing = num(spec, 'editing', 3);
    const saved = num(spec, 'saved', -1);
    const suffix = str(spec, 'suffix');
    const sub = pipes(spec, 'subs');
    const valueIcon = (i: number) => {
      const k = (keys[i] ?? '').toLowerCase();
      if (k === 'status') return <span style={{ width: 13, height: 13, borderRadius: 7, border: '1.5px solid #f79009', background: 'conic-gradient(#f79009 0 50%, transparent 50% 100%)', boxSizing: 'border-box', flexShrink: 0 }} />;
      if (k === 'assignee') return <Avatar name={vals[i]} size={18} i={2} />;
      if (k === 'priority') return <span className="flex shrink-0 items-end" style={{ width: 13, height: 12, gap: 1.5 }}>{[5, 8, 12].map((h, j) => <span key={j} style={{ width: 3, height: h, borderRadius: 1, background: j < 3 ? INK2 : '#d0d5dd' }} />)}</span>;
      return <span className="flex shrink-0 items-center justify-center" style={{ width: 14, height: 14, color: SUB }}><Icon name={icons[i] ?? 'Circle'} size={14} /></span>;
    };
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '6px 6px 8px', borderRadius: 12, background: '#fff', boxShadow: CARD() })}>
        <div className="flex items-center justify-between" style={{ height: 34, padding: '0 8px 0 10px' }}>
          <span className="flex items-center" style={{ gap: 4 }}>
            <T size={12.5} weight={500} color={SUB}>{str(spec, 'title', 'Properties')}</T>
            <Icon name="ChevronDown" size={12} color={MUTE} />
          </span>
          <IconBox name="Ellipsis" size={14} box={24} radius={6} color={MUTE} />
        </div>
        {keys.map((k, i) => {
          const isEdit = i === editing;
          const isHover = i === hover;
          return (
            <div key={k} data-m={isEdit ? 'edit' : isHover ? 'hover' : 'row'} className="flex items-center" style={{ height: 34, gap: 4 }}>
              <span className="flex shrink-0 items-center" style={{ width: 104, padding: '0 10px', gap: 8 }}>
                <T size={13} color={SUB}>{k}</T>
              </span>
              {isEdit ? (
                <span className="relative flex min-w-0 flex-1 items-center" style={{ height: 30, padding: '0 6px 0 8px', gap: 6, borderRadius: 7, background: '#fff', boxShadow: `0 0 0 1px ${accent}, 0 0 0 4px ${alpha(accent, 0.18)}` }}>
                  <span className="flex shrink-0 items-center justify-center" style={{ width: 14, height: 14, color: SUB }}><Icon name={icons[i] ?? 'Hash'} size={13} /></span>
                  <span className="flex min-w-0 flex-1 items-center">
                    <T size={13}>{vals[i]}</T>
                    <Caret color={accent} h={15} />
                    {suffix && <T size={13} color={MUTE} style={{ marginLeft: 4 }}>{suffix}</T>}
                  </span>
                  <Kbd>↵</Kbd>
                </span>
              ) : (
                <span className="relative flex min-w-0 flex-1 items-center" style={{ height: 30, padding: '0 8px', gap: 8, borderRadius: 7, background: isHover ? 'rgba(16,24,40,0.045)' : undefined }}>
                  {vals[i] ? valueIcon(i) : <span className="flex shrink-0 items-center justify-center" style={{ width: 14, height: 14, color: MUTE }}><Icon name="Plus" size={13} /></span>}
                  <T size={13} weight={vals[i] ? 500 : 400} color={vals[i] ? INK : MUTE}>{vals[i] || `Add ${k.toLowerCase().replace(/s$/, '')}`}</T>
                  {sub[i] && <T size={12} color={MUTE}>{sub[i]}</T>}
                  <span className="flex-1" />
                  {isHover && <Icon name="ChevronsUpDown" size={13} color={SUB} />}
                  {i === saved && (
                    <span className="flex items-center" style={{ gap: 3, color: OK }}>
                      <Icon name="Check" size={12} strokeWidth={2.6} />
                      <T size={11.5} weight={500} color={OK}>Saved</T>
                    </span>
                  )}
                  {isHover && (
                    <span className="absolute flex items-center justify-center" style={{ left: 88, top: 13, width: 18, height: 18 }}>
                      <Icon name="MousePointer2" size={16} fill={INK} color="#fff" strokeWidth={1.6} />
                    </span>
                  )}
                </span>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  if (kind === 'ai') {
    const suggestion = str(spec, 'suggestion');
    const chipIcons = list(spec, 'chipIcons');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 16, gap: 12, borderRadius: 14, background: '#fff', boxShadow: CARD() })}>
        <div className="flex items-center justify-between">
          <T size={13} weight={500} color={INK2}>{str(spec, 'label')}</T>
          <span data-m="status" className="flex items-center" style={{ height: 22, padding: '0 8px', gap: 6, borderRadius: 11, background: alpha(accent, 0.08) }}>
            <Spinner color={accent} size={11} />
            <T size={12} weight={500} color={accent}>{str(spec, 'status', 'Writing…')}</T>
          </span>
        </div>
        <div data-m="edit" className="flex flex-col" style={{ padding: '10px 12px', gap: 8, borderRadius: 10, boxShadow: `0 0 0 1px ${accent}, 0 0 0 4px ${alpha(accent, 0.14)}` }}>
          <Pr size={14} color={MUTE} lh={1.55} style={{ textDecoration: 'line-through', textDecorationColor: alpha(ERR, 0.45) }}>{value}</Pr>
          <span data-m="stream" style={{ fontSize: 14, lineHeight: 1.55, letterSpacing: -0.06, color: INK }}>
            <span style={{ background: alpha(accent, 0.1), boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', borderRadius: 3, padding: '1px 0' }}>{suggestion}</span>
            <Caret color={accent} h={16} />
          </span>
        </div>
        <div className="flex items-center" style={{ height: 34, padding: '0 6px 0 10px', gap: 8, borderRadius: 9, background: '#f9fafb', boxShadow: `inset 0 0 0 1px ${HAIR2}` }}>
          <Icon name="Sparkles" size={14} color={accent} />
          <T size={13} color={MUTE} style={{ flex: 1 }}>{str(spec, 'prompt', 'Tell AI what to change…')}</T>
          <Kbd>⌘J</Kbd>
        </div>
        <div className="flex items-center" style={{ gap: 6, flexWrap: 'wrap' }}>
          {pipes(spec, 'chips').map((c, i) => (
            <span key={c} className="flex items-center" style={{ height: 28, padding: '0 10px 0 8px', gap: 5, borderRadius: 14, background: '#fff', boxShadow: RAISED, color: INK2 }}>
              {chipIcons[i] && <Icon name={chipIcons[i]} size={13} />}
              <T size={12.5} weight={500} color={INK2}>{c}</T>
            </span>
          ))}
        </div>
        <div className="flex items-center justify-between" style={{ paddingTop: 12, boxShadow: `inset 0 1px 0 ${HAIR2}` }}>
          <span className="flex items-center" style={{ gap: 6 }}>
            <Icon name="Info" size={13} color={MUTE} />
            <T size={12} color={SUB}>{str(spec, 'disclosure', 'AI-generated draft')}</T>
          </span>
          <span className="flex items-center" style={{ gap: 6 }}>
            <WBtn kind="ghost">Discard</WBtn>
            <WBtn kind="primary" accent={accent} kbd="⌘↵">{str(spec, 'action', 'Accept')}</WBtn>
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-rename') {
    const ext = str(spec, 'ext');
    const sibs = pipes(spec, 'siblings');
    const metas = pipes(spec, 'siblingMeta');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#fff', borderRadius: 14, overflow: 'hidden' })}>
        <div className="flex items-center justify-between" style={{ height: 52, padding: '0 16px' }}>
          <span className="flex items-center justify-center" style={{ width: 36, height: 36, borderRadius: 18, ...GLASS, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.8), 0 1px 4px rgba(0,0,0,0.08)', background: 'rgba(242,242,247,0.9)' }}><Icon name="ChevronLeft" size={20} strokeWidth={2.4} /></span>
          <span style={{ fontSize: 17, fontWeight: 600, letterSpacing: -0.4, whiteSpace: 'nowrap' }}>{str(spec, 'folder', 'Lisbon')}</span>
          <span className="flex items-center justify-center" style={{ width: 36, height: 36, borderRadius: 18, background: 'rgba(242,242,247,0.9)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.8), 0 1px 4px rgba(0,0,0,0.08)' }}><Icon name="Ellipsis" size={20} strokeWidth={2.4} /></span>
        </div>
        <div className="relative flex items-start" style={{ padding: '62px 12px 24px', gap: 8 }}>
          {sibs.map((s, i) => (
            <div key={s} className="flex min-w-0 flex-1 flex-col items-center" style={{ gap: 8, opacity: i === 1 ? 1 : 0.5 }}>
              {i === 1 ? (
                <span className="flex flex-col" style={{ width: 70, height: 90, padding: '12px 10px', gap: 4, borderRadius: 4, background: '#fff', boxShadow: '0 0 0 0.5px rgba(0,0,0,0.12), 0 2px 6px rgba(0,0,0,0.12)' }}>
                  <span style={{ width: '70%', height: 4, borderRadius: 2, background: '#1c1c1e' }} />
                  {[90, 80, 95, 60, 85, 70].map((p, j) => <span key={j} style={{ width: `${p}%`, height: 2.5, borderRadius: 1, background: '#d1d1d6' }} />)}
                  <span className="flex items-center justify-center self-start" style={{ marginTop: 4, height: 13, padding: '0 4px', borderRadius: 3, background: IRED }}><span style={{ fontSize: 8, fontWeight: 700, color: '#fff' }}>PDF</span></span>
                </span>
              ) : (
                <span className="flex items-end justify-center" style={{ width: 90, height: 90 }}>
                  <Icon name="Folder" size={84} fill="#5fb6f6" color="#4aa8ee" strokeWidth={0.6} />
                </span>
              )}
              {i === 1 ? (
                <div data-m="edit" className="relative flex flex-col items-center" style={{ padding: '3px 6px', borderRadius: 6, background: '#fff', boxShadow: `0 0 0 1px ${alpha(accent, 0.5)}, 0 0 0 3px ${alpha(accent, 0.15)}` }}>
                  <span style={{ fontSize: 13, lineHeight: '17px', textAlign: 'center', width: 104 }}>
                    <span className="relative" style={{ background: alpha(accent, 0.22), borderRadius: 2 }}>
                      {value}
                    </span>
                    {ext}
                  </span>
                </div>
              ) : (
                <span className="flex flex-col items-center" style={{ gap: 1 }}>
                  <span className="truncate" style={{ fontSize: 13, maxWidth: 100, whiteSpace: 'nowrap', fontWeight: 500 }}>{s}</span>
                  {metas[i] && <span style={{ fontSize: 12, color: ISUB, whiteSpace: 'nowrap' }}>{metas[i]}</span>}
                </span>
              )}
            </div>
          ))}
          <div data-m="menu" className="absolute flex items-center" style={{ top: 10, left: '50%', transform: 'translateX(-50%)', height: 40, padding: '0 4px', borderRadius: 20, background: 'rgba(250,250,252,0.86)', backdropFilter: 'blur(20px) saturate(180%)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.9), 0 0 0 0.5px rgba(0,0,0,0.08), 0 8px 24px rgba(0,0,0,0.16)' }}>
            {['Cut', 'Copy', 'Paste', 'AutoFill'].map((m, i) => (
              <span key={m} className="flex items-center" style={{ height: 40, padding: '0 11px', boxShadow: i ? 'inset 1px 0 0 rgba(60,60,67,0.14)' : undefined }}>
                <span style={{ fontSize: 15, letterSpacing: -0.2, whiteSpace: 'nowrap' }}>{m}</span>
              </span>
            ))}
            <span className="flex items-center justify-center" style={{ width: 28, height: 40, boxShadow: 'inset 1px 0 0 rgba(60,60,67,0.14)' }}><Icon name="ChevronRight" size={15} strokeWidth={2.4} /></span>
          </div>
        </div>
        <div className="flex items-center justify-center" style={{ paddingBottom: 18, gap: 6 }}>
          <span style={{ fontSize: 13, color: ISUB, whiteSpace: 'nowrap' }}>{str(spec, 'meta')}</span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-fields') {
    const keys = pipes(spec, 'keys');
    const vals = pipes(spec, 'values');
    const focus = num(spec, 'focus', 1);
    const adds = pipes(spec, 'adds');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '0 16px 20px', gap: 20, background: IBG, borderRadius: 14 })}>
        <div className="flex items-center justify-between" style={{ height: 52 }}>
          <span className="flex items-center justify-center" style={{ height: 36, padding: '0 14px', borderRadius: 18, background: 'rgba(255,255,255,0.85)', boxShadow: '0 0 0 0.5px rgba(0,0,0,0.06), 0 1px 4px rgba(0,0,0,0.06)' }}><span style={{ fontSize: 17, letterSpacing: -0.4 }}>Cancel</span></span>
          <span className="flex items-center justify-center" style={{ height: 36, padding: '0 14px', borderRadius: 18, background: accent, boxShadow: `inset 0 1px 0 rgba(255,255,255,0.3), 0 2px 8px ${alpha(accent, 0.3)}` }}><span style={{ fontSize: 17, fontWeight: 600, color: '#fff', letterSpacing: -0.4 }}>Done</span></span>
        </div>
        <div className="flex flex-col items-center" style={{ gap: 10 }}>
          <Avatar name={str(spec, 'name')} size={88} i={4} />
          <span className="flex items-center justify-center" style={{ height: 26, padding: '0 12px', borderRadius: 13, background: 'rgba(118,118,128,0.12)' }}><span style={{ fontSize: 13, fontWeight: 600, color: accent }}>Edit</span></span>
        </div>
        <IosGroup>
          {keys.map((k, i) => (
            <IosRow key={k} last={i === keys.length - 1} m={i === focus ? 'edit' : undefined} inset={16}>
              <span className="flex min-w-0 flex-1 items-center">
                <span className="truncate" style={{ color: vals[i] ? '#000' : 'rgba(60,60,67,0.3)', whiteSpace: 'nowrap', letterSpacing: -0.4 }}>{vals[i] || k}</span>
                {i === focus && <Caret color={accent} h={22} />}
              </span>
              {i === focus && <span className="flex shrink-0 items-center justify-center" style={{ width: 18, height: 18, borderRadius: 9, background: 'rgba(60,60,67,0.3)', color: '#fff' }}><Icon name="X" size={11} strokeWidth={3} /></span>}
            </IosRow>
          ))}
        </IosGroup>
        <IosGroup>
          {(adds.length ? adds : ['add phone']).map((a, i, arr) => (
            <IosRow key={a} last={i === arr.length - 1} inset={50}>
              <span className="flex shrink-0 items-center justify-center" style={{ width: 22, height: 22, borderRadius: 11, background: IGREEN, color: '#fff' }}><Icon name="Plus" size={15} strokeWidth={3} /></span>
              <span style={{ letterSpacing: -0.4, whiteSpace: 'nowrap' }}>{a}</span>
            </IosRow>
          ))}
        </IosGroup>
      </div>
    );
  }

  if (kind === 'ios-glass') {
    const items = pipes(spec, 'items');
    const done = nums(spec, 'done');
    return (
      <div data-m-root className="relative flex flex-col" style={root(platform, w, { padding: '20px 20px 92px', gap: 4, borderRadius: 28, background: AURORA, minHeight: 400, overflow: 'hidden' })}>
        <div className="flex items-center" style={{ gap: 12, paddingBottom: 6 }}>
          <span className="flex shrink-0 items-center justify-center" style={{ width: 40, height: 40, borderRadius: 20, background: accent, color: '#fff', boxShadow: `inset 0 1px 0 rgba(255,255,255,0.35), 0 4px 12px ${alpha(accent, 0.35)}` }}><Icon name={str(spec, 'icon', 'Plane')} size={20} strokeWidth={2.4} /></span>
          <div data-m="edit" className="flex min-w-0 flex-1 items-center" style={{ height: 48, padding: '0 12px', borderRadius: 14, background: 'rgba(255,255,255,0.55)', boxShadow: `inset 0 1px 0 rgba(255,255,255,0.8), 0 0 0 1.5px ${alpha(accent, 0.6)}` }}>
            <span style={{ fontSize: 28, fontWeight: 700, color: accent, letterSpacing: -0.6, whiteSpace: 'nowrap' }}>{draft}</span>
            <Caret color={accent} h={30} />
          </div>
        </div>
        <span style={{ fontSize: 15, color: ISUB, padding: '4px 0 10px', whiteSpace: 'nowrap' }}>{str(spec, 'meta')}</span>
        <div className="flex flex-col">
          {items.map((t, i) => {
            const d = done.includes(i);
            return (
              <div key={t} className="relative flex items-center" style={{ gap: 12, minHeight: 46 }}>
                <span className="flex shrink-0 items-center justify-center" style={{ width: 22, height: 22, borderRadius: 11, border: `1.5px solid ${d ? accent : 'rgba(60,60,67,0.3)'}`, background: d ? accent : 'transparent', color: '#fff', boxSizing: 'border-box' }}>{d && <Icon name="Check" size={13} strokeWidth={3} />}</span>
                <span style={{ fontSize: 17, letterSpacing: -0.4, color: d ? ISUB : '#000', whiteSpace: 'nowrap' }}>{t}</span>
                <span className="absolute" style={{ left: 34, right: 0, bottom: 0, height: 0.5, background: ISEP }} />
              </div>
            );
          })}
        </div>
        <div data-m="actions" className="absolute flex items-center" style={{ left: 16, right: 16, bottom: 20, gap: 10 }}>
          <span className="flex shrink-0 items-center justify-center" style={{ width: 50, height: 50, borderRadius: 25, ...GLASS }}><Icon name="X" size={20} strokeWidth={2.4} /></span>
          <span className="flex min-w-0 flex-1 items-center" style={{ height: 50, borderRadius: 25, padding: '0 6px 0 16px', gap: 8, ...GLASS }}>
            <span className="flex shrink-0 items-center justify-center" style={{ width: 20, height: 20 }}><Icon name="Palette" size={18} color={accent} /></span>
            <span style={{ fontSize: 15, color: '#000', letterSpacing: -0.2, whiteSpace: 'nowrap', flex: 1 }}>Colour & icon</span>
            <span className="flex items-center" style={{ gap: 4, paddingRight: 8 }}>
              {[accent, '#007aff', '#34c759', '#af52de'].map((c, i) => <span key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c, boxShadow: i === 0 ? `0 0 0 2px #fff, 0 0 0 3px ${c}` : undefined }} />)}
            </span>
          </span>
          <span className="flex shrink-0 items-center justify-center" style={{ width: 50, height: 50, borderRadius: 25, background: accent, color: '#fff', boxShadow: `inset 0 1px 0 rgba(255,255,255,0.45), 0 8px 20px ${alpha(accent, 0.4)}` }}><Icon name="Check" size={22} strokeWidth={2.8} /></span>
        </div>
      </div>
    );
  }

  if (kind === 'm3-row') {
    const keys = pipes(spec, 'keys');
    const vals = pipes(spec, 'values');
    const icons = list(spec, 'icons');
    const editing = num(spec, 'editing', 0);
    const max = num(spec, 'max', 0);
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '4px 0 12px', background: SURF, color: ON, borderRadius: 24, ['--m3-bg' as string]: SURF })}>
        <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 4 }}>
          <span className="flex items-center justify-center" style={{ width: 48, height: 48 }}><Icon name="ArrowLeft" size={24} color={ON} /></span>
          <span style={{ fontSize: 22, fontWeight: 400, flex: 1, whiteSpace: 'nowrap' }}>{str(spec, 'title', 'Profile')}</span>
        </div>
        <span style={{ fontSize: 14, fontWeight: 500, color: accent, padding: '8px 16px', letterSpacing: 0.1, whiteSpace: 'nowrap' }}>{str(spec, 'section', 'Personal info')}</span>
        {keys.map((k, i) =>
          i === editing ? (
            <div key={k} data-m="edit" className="flex flex-col" style={{ padding: '8px 16px 12px', gap: 8, background: SC, margin: '0 8px', borderRadius: 20 }}>
              <div className="flex items-start" style={{ gap: 12, paddingTop: 8 }}>
                <span className="flex shrink-0 items-center justify-center" style={{ width: 24, height: 56 }}><Icon name={icons[i] ?? 'User'} size={24} color={accent} /></span>
                <div className="min-w-0 flex-1" style={{ ['--m3-bg' as string]: SC }}>
                  <M3Field label={k} value={draft} focus color={accent} trailing={<span className="flex items-center justify-center" style={{ width: 24, height: 24 }}><Icon name="CircleX" size={20} color={ONV} /></span>} />
                </div>
              </div>
              <div className="flex items-center justify-between" style={{ paddingLeft: 52, gap: 8 }}>
                <span style={{ fontSize: 12, color: ONV, whiteSpace: 'nowrap' }}>{str(spec, 'support')}</span>
                {max > 0 && <span style={{ fontSize: 12, color: ONV, whiteSpace: 'nowrap' }}>{`${draft.length}/${max}`}</span>}
              </div>
              <div className="flex items-center justify-end" style={{ gap: 8 }}>
                <span className="flex items-center" style={{ height: 40, padding: '0 16px', borderRadius: 20, color: accent }}><span style={{ fontSize: 14, fontWeight: 500 }}>Cancel</span></span>
                <span className="flex items-center" style={{ height: 40, padding: '0 16px 0 12px', gap: 8, borderRadius: 20, background: accent, color: '#fff' }}><Icon name="Check" size={18} /><span style={{ fontSize: 14, fontWeight: 500 }}>Save</span></span>
              </div>
            </div>
          ) : (
            <div key={k} className="flex items-center" style={{ minHeight: 72, padding: '0 24px 0 16px', gap: 16 }}>
              <span className="flex shrink-0 items-center justify-center" style={{ width: 24, height: 24 }}><Icon name={icons[i] ?? 'User'} size={24} color={ONV} /></span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span style={{ fontSize: 16, letterSpacing: 0.5, whiteSpace: 'nowrap' }}>{k}</span>
                <span className="truncate" style={{ fontSize: 14, color: ONV, whiteSpace: 'nowrap', letterSpacing: 0.25 }}>{vals[i]}</span>
              </span>
              <span className="flex shrink-0 items-center justify-center" style={{ width: 24, height: 24 }}><Icon name="Pencil" size={20} color={ONV} /></span>
            </div>
          ),
        )}
      </div>
    );
  }

  if (kind === 'm3-title') {
    const max = num(spec, 'max', 60);
    const body = pipes(spec, 'body');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: SURF, color: ON, borderRadius: 24, overflow: 'hidden' })}>
        <div className="flex items-center" style={{ height: 72, padding: '0 4px', gap: 4, background: SC }}>
          <span className="flex shrink-0 items-center justify-center" style={{ width: 48, height: 48, borderRadius: 24, background: alpha(accent, 0.12) }}><Icon name="Check" size={24} color={accent} /></span>
          <div data-m="edit" className="flex min-w-0 flex-1 flex-col justify-center" style={{ padding: '0 12px', gap: 2, background: SCHH, borderRadius: '4px 4px 0 0', boxShadow: `inset 0 -2px 0 ${accent}`, height: 56 }}>
            <span className="flex items-center justify-between">
              <span style={{ fontSize: 12, color: accent, whiteSpace: 'nowrap' }}>{str(spec, 'label')}</span>
              <span style={{ fontSize: 12, color: ONV, whiteSpace: 'nowrap' }}>{`${draft.length}/${max}`}</span>
            </span>
            <span className="flex items-center">
              <span className="truncate" style={{ fontSize: 16, whiteSpace: 'nowrap', letterSpacing: 0.15 }}>{draft}</span>
              <Caret color={accent} h={18} />
            </span>
          </div>
          <span className="flex shrink-0 items-center justify-center" style={{ width: 48, height: 48 }}><Icon name="EllipsisVertical" size={22} color={ONV} /></span>
        </div>
        <div className="flex flex-col" style={{ padding: '16px 20px 8px', gap: 10 }}>
          <span className="flex items-center" style={{ gap: 8 }}>
            <span className="flex items-center" style={{ height: 24, padding: '0 8px', gap: 4, borderRadius: 8, background: SEC, color: ONSEC }}><Icon name="Users" size={14} /><span style={{ fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap' }}>{str(spec, 'shared', 'Shared · 3')}</span></span>
            <span style={{ fontSize: 12, color: ONV, whiteSpace: 'nowrap' }}>{str(spec, 'edited', 'Edited just now')}</span>
          </span>
          {body.map((p, i) => (
            <span key={i} style={{ fontSize: i ? 15 : 16, fontWeight: i ? 400 : 500, lineHeight: 1.5, color: i ? ONV : ON }}>{p}</span>
          ))}
        </div>
        <div className="flex items-center" style={{ margin: '8px 16px 16px', height: 48, padding: '0 8px', gap: 4, borderRadius: 24, background: SCH }}>
          {['Bold', 'Italic', 'List', 'ListChecks', 'Image'].map((n) => <span key={n} className="flex items-center justify-center" style={{ width: 40, height: 40, borderRadius: 20, color: ONV }}><Icon name={n} size={20} /></span>)}
          <span className="flex-1" />
          <span className="flex items-center justify-center" style={{ width: 40, height: 40, borderRadius: 12, background: PC, color: ONPC }}><Icon name="Mic" size={20} /></span>
        </div>
      </div>
    );
  }

  // m3-expressive
  const sugg = pipes(spec, 'suggestions');
  const max = num(spec, 'max', 40);
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 20, gap: 14, borderRadius: 32, background: PC, color: ONPC })}>
      <span className="flex items-center self-start" style={{ height: 32, padding: '0 12px', gap: 6, borderRadius: 16, background: 'rgba(255,255,255,0.6)' }}>
        <Icon name={str(spec, 'icon', 'Plane')} size={16} />
        <span style={{ fontSize: 14, fontWeight: 500, whiteSpace: 'nowrap' }}>{str(spec, 'label')}</span>
      </span>
      <div data-m="edit" className="flex flex-col" style={{ padding: '12px 16px 10px', gap: 4, borderRadius: 24, background: '#fff', boxShadow: `inset 0 0 0 2px ${accent}` }}>
        <span className="flex items-center">
          <span style={{ fontSize: 34, fontWeight: 500, lineHeight: 1.15, letterSpacing: -0.5, whiteSpace: 'nowrap' }}>{draft}</span>
          <Caret color={accent} h={36} />
        </span>
        <span className="flex items-center justify-between">
          <span style={{ fontSize: 12, color: ONV, whiteSpace: 'nowrap' }}>{str(spec, 'meta')}</span>
          <span style={{ fontSize: 12, color: ONV, whiteSpace: 'nowrap' }}>{`${draft.length}/${max}`}</span>
        </span>
      </div>
      {sugg.length > 0 && (
        <div data-m="suggestions" className="flex items-center" style={{ gap: 8, flexWrap: 'wrap' }}>
          <span className="flex shrink-0 items-center justify-center" style={{ width: 32, height: 32, borderRadius: 16, background: 'rgba(255,255,255,0.6)', color: accent }}><Icon name="Sparkles" size={16} /></span>
          {sugg.map((s) => (
            <span key={s} className="flex items-center" style={{ height: 32, padding: '0 12px', borderRadius: 10, background: 'rgba(255,255,255,0.6)', boxShadow: `inset 0 0 0 1px ${alpha(ONPC, 0.12)}` }}>
              <span style={{ fontSize: 14, fontWeight: 500, whiteSpace: 'nowrap' }}>{s}</span>
            </span>
          ))}
        </div>
      )}
      <div className="flex items-center justify-end" style={{ gap: 8, paddingTop: 4 }}>
        <span className="flex items-center justify-center" style={{ width: 56, height: 56, borderRadius: 16, background: 'rgba(255,255,255,0.6)', color: ONSEC }}><Icon name="X" size={24} /></span>
        <span className="flex items-center" style={{ height: 56, padding: '0 24px 0 20px', gap: 8, borderRadius: 28, background: accent, color: '#fff' }}>
          <Icon name="Check" size={22} />
          <span style={{ fontSize: 16, fontWeight: 500, whiteSpace: 'nowrap' }}>Save</span>
        </span>
      </div>
    </div>
  );
}

/* ================================================================== */
/* 3. Form section (fieldset)                                          */
/* ================================================================== */

/**
 * kinds — web: `stripe` (legend + description left, fields right), `card` (Vercel-style card with footer bar), `bento` (bento settings tiles)
 * ios: `ios-form` (Form sections with header/footer), `ios-event` (New Event grouped form), `ios-glass` (Liquid Glass sections over aurora)
 * m3: `m3-grouped` (section title + outlined fields), `m3-settings` (headers + switch rows), `m3-expressive` (segmented grouped list, Android 16)
 */
export function FieldsetR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'stripe');
  const accent = accentFor(spec, kind);
  const w = widthFor(spec, kind, 480);
  const legend = str(spec, 'legend');
  const desc = str(spec, 'description');
  const labels = pipes(spec, 'labels');
  const values = pipes(spec, 'values');
  const hints = pipes(spec, 'hints');

  if (kind === 'stripe') {
    const focusI = num(spec, 'focus', -1);
    const okI = nums(spec, 'ok');
    const max = num(spec, 'max', 22);
    const leads = list(spec, 'icons');
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, w, { borderRadius: 12, background: '#fff', boxShadow: CARD() })}>
        <div className="flex" style={{ padding: 20, gap: 20 }}>
          <div data-m="legend" className="flex shrink-0 flex-col" style={{ width: 132, gap: 6 }}>
            <T size={14} weight={600}>{legend}</T>
            <Pr size={13}>{desc}</Pr>
            {str(spec, 'link') && (
              <span className="flex items-center" style={{ gap: 3, color: accent }}>
                <T size={13} weight={500} color={accent}>{str(spec, 'link')}</T>
                <Icon name="ArrowUpRight" size={13} strokeWidth={2.2} />
              </span>
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 16 }}>
            {labels.map((l, i) => (
              <WInput
                key={l}
                m={i === focusI ? 'focus' : 'field'}
                label={l}
                value={values[i]}
                hint={hints[i]}
                hintIcon="Info"
                accent={accent}
                focus={i === focusI}
                ok={okI.includes(i)}
                leading={leads[i] || undefined}
                counter={i === focusI ? `${(values[i] ?? '').length}/${max}` : undefined}
              />
            ))}
            {str(spec, 'preview') && (
              <div data-m="preview" className="flex flex-col" style={{ gap: 8, padding: 12, borderRadius: 10, background: '#f9fafb', boxShadow: `inset 0 0 0 1px ${HAIR2}` }}>
                <T size={12} weight={500} color={SUB}>How it appears on statements</T>
                <div className="flex items-center" style={{ gap: 10, padding: '8px 10px', borderRadius: 8, background: '#fff', boxShadow: RAISED }}>
                  <IconBox name="Landmark" size={14} box={28} radius={7} color={SUB} bg="#f2f4f7" />
                  <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 1, overflow: 'hidden' }}>
                    <T size={12} weight={500} mono track={0}>{str(spec, 'preview')}</T>
                    <T size={12} color={SUB}>{str(spec, 'date', 'Oct 27 · Pending')}</T>
                  </div>
                  <T size={13} weight={500}>{str(spec, 'amount', '−$48.00')}</T>
                </div>
              </div>
            )}
          </div>
        </div>
        <div data-m="footer" className="flex items-center justify-between" style={{ padding: '12px 20px', gap: 12, background: '#fcfcfd', boxShadow: `inset 0 1px 0 ${HAIR2}` }}>
          <span className="flex items-center" style={{ gap: 8 }}>
            <span style={{ width: 6, height: 6, borderRadius: 3, background: '#f79009', boxShadow: `0 0 0 3px ${alpha('#f79009', 0.16)}` }} />
            <T size={13} color={SUB}>{str(spec, 'footer', 'Unsaved changes')}</T>
          </span>
          <span className="flex items-center" style={{ gap: 8 }}>
            <WBtn>Cancel</WBtn>
            <WBtn kind="primary" accent={accent}>Save changes</WBtn>
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'card') {
    const rec = pipes(spec, 'records');
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, w, { borderRadius: 12, background: '#fff', boxShadow: CARD() })}>
        <div className="flex flex-col" style={{ padding: 20, gap: 16 }}>
          <div data-m="legend" className="flex flex-col" style={{ gap: 4 }}>
            <T size={16} weight={600}>{legend}</T>
            <Pr size={13.5}>{desc}</Pr>
          </div>
          <WInput
            m="field"
            prefix={str(spec, 'prefix')}
            value={values[0]}
            accent={accent}
            focus={bool(spec, 'focused')}
            trailing={
              str(spec, 'status') ? (
                <span className="flex shrink-0 items-center" style={{ height: 22, padding: '0 8px 0 6px', gap: 4, borderRadius: 11, background: alpha(OK, 0.1), color: OK }}>
                  <Icon name="CircleCheck" size={13} strokeWidth={2.4} />
                  <T size={12} weight={500} color={OK}>{str(spec, 'status')}</T>
                </span>
              ) : undefined
            }
          />
          {rec.length >= 3 && (
            <div data-m="records" className="flex flex-col overflow-hidden" style={{ borderRadius: 8, boxShadow: `0 0 0 1px ${HAIR}` }}>
              <div className="flex items-center" style={{ height: 30, padding: '0 12px', background: '#fafafa', boxShadow: `inset 0 -1px 0 ${HAIR2}` }}>
                {['Type', 'Name', 'Value'].map((h, i) => (
                  <span key={h} className="flex" style={{ width: i < 2 ? 64 : undefined, flex: i === 2 ? 1 : undefined }}><T size={12} weight={500} color={SUB}>{h}</T></span>
                ))}
              </div>
              <div className="flex items-center" style={{ height: 36, padding: '0 12px' }}>
                <span className="flex" style={{ width: 64 }}><T size={13} mono track={0}>{rec[0]}</T></span>
                <span className="flex" style={{ width: 64 }}><T size={13} mono track={0}>{rec[1]}</T></span>
                <span className="flex flex-1 items-center justify-between" style={{ gap: 8 }}>
                  <T size={13} mono track={0}>{rec[2]}</T>
                  <span className="flex items-center justify-center" style={{ width: 24, height: 24, borderRadius: 6, color: SUB }}><Icon name="Copy" size={13} /></span>
                </span>
              </div>
            </div>
          )}
        </div>
        <div data-m="footer" className="flex items-center justify-between" style={{ padding: '12px 20px', gap: 12, background: '#fafafa', boxShadow: `inset 0 1px 0 ${HAIR2}` }}>
          <span className="flex items-center" style={{ gap: 4 }}>
            <T size={13} color={SUB}>{str(spec, 'footer')}</T>
            {str(spec, 'link') && <T size={13} weight={500} color="#0070f3">{str(spec, 'link')}</T>}
            {str(spec, 'link') && <Icon name="ArrowUpRight" size={13} color="#0070f3" />}
          </span>
          <WBtn kind="primary" accent={accent}>Save</WBtn>
        </div>
      </div>
    );
  }

  if (kind === 'bento') {
    const toggles = pipes(spec, 'toggles');
    const toggleHints = pipes(spec, 'toggleHints');
    const onT = nums(spec, 'on');
    const theme = num(spec, 'theme', 2);
    const used = num(spec, 'used', 8.2);
    const total = num(spec, 'total', 10);
    const tile: CSSProperties = { borderRadius: 16, background: '#fff', boxShadow: `0 0 0 1px ${HAIR2}, 0 1px 2px rgba(16,24,40,0.04)`, minWidth: 0 };
    const thumbs: [string, string, string][] = [['Light', '#ffffff', '#e4e7ec'], ['Dark', '#18181b', '#3f3f46'], ['System', 'linear-gradient(90deg,#fff 50%,#18181b 50%)', '#a1a1aa']];
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { gap: 8, padding: 8, borderRadius: 22, background: '#f2f2f4', boxShadow: `inset 0 0 0 1px ${HAIR2}` })}>
        <div className="flex" style={{ gap: 8 }}>
          <div data-m="tile" className="flex flex-1 flex-col" style={{ ...tile, padding: 16, gap: 12 }}>
            <div className="flex items-center" style={{ gap: 10 }}>
              <IconBox name="Bell" size={15} box={30} radius={9} color={accent} bg={alpha(accent, 0.12)} />
              <div className="flex min-w-0 flex-col">
                <T size={14} weight={600}>{legend}</T>
                <T size={12} color={SUB}>{desc}</T>
              </div>
            </div>
            <div className="flex flex-col">
              {toggles.map((t, i) => (
                <div key={t} className="flex items-center" style={{ gap: 10, padding: '9px 0', boxShadow: i ? `inset 0 1px 0 ${HAIR2}` : undefined }}>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <T size={13} weight={500}>{t}</T>
                    {toggleHints[i] && <T size={12} color={MUTE}>{toggleHints[i]}</T>}
                  </div>
                  <MiniSwitch on={onT.includes(i)} accent={accent} />
                </div>
              ))}
            </div>
          </div>
          <div className="flex shrink-0 flex-col" style={{ width: 176, gap: 8 }}>
            <div data-m="tile" className="flex flex-col" style={{ ...tile, padding: 14, gap: 10 }}>
              <T size={13} weight={600}>Appearance</T>
              <div className="flex" style={{ gap: 6 }}>
                {thumbs.map(([n, bg, line], i) => (
                  <div key={n} className="flex flex-1 flex-col items-center" style={{ gap: 5 }}>
                    <div className="flex w-full flex-col" style={{ height: 40, padding: 6, gap: 3, borderRadius: 8, background: bg, boxShadow: i === theme ? `0 0 0 2px #fff, 0 0 0 3.5px ${accent}` : `0 0 0 1px ${HAIR}` }}>
                      <span style={{ width: '70%', height: 4, borderRadius: 2, background: line }} />
                      <span style={{ width: '45%', height: 4, borderRadius: 2, background: line }} />
                      <span style={{ width: 12, height: 6, borderRadius: 2, background: accent, opacity: 0.9 }} />
                    </div>
                    <T size={11.5} weight={i === theme ? 600 : 500} color={i === theme ? INK : SUB}>{n}</T>
                  </div>
                ))}
              </div>
            </div>
            <div data-m="tile" className="flex flex-1 flex-col justify-between" style={{ ...tile, padding: 14, gap: 10, background: 'linear-gradient(160deg,#1f2430,#0f1115)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08), 0 1px 2px rgba(16,24,40,0.2)' }}>
              <div className="flex items-center justify-between">
                <IconBox name="ShieldCheck" size={15} box={28} radius={8} color={accent} bg={alpha(accent, 0.18)} />
                <span className="flex items-center" style={{ height: 20, padding: '0 8px', gap: 5, borderRadius: 10, background: 'rgba(18,183,106,0.16)' }}>
                  <span style={{ width: 6, height: 6, borderRadius: 3, background: '#32d583' }} />
                  <T size={11.5} weight={600} color="#6ce9a6">On</T>
                </span>
              </div>
              <div className="flex flex-col" style={{ gap: 2 }}>
                <T size={13} weight={600} color="#fff">{str(spec, 'securityTitle')}</T>
                <T size={12} color="rgba(255,255,255,0.6)">{str(spec, 'securityValue')}</T>
              </div>
            </div>
          </div>
        </div>
        <div data-m="tile" className="flex items-center" style={{ ...tile, padding: '12px 14px', gap: 12 }}>
          <IconBox name="HardDrive" size={15} box={30} radius={9} color={SUB} bg="#f2f4f7" />
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 6 }}>
            <div className="flex items-center justify-between" style={{ gap: 8 }}>
              <T size={13} weight={600}>{str(spec, 'storageTitle', 'Storage')}</T>
              <T size={12} color={SUB}>{`${used} GB of ${total} GB`}</T>
            </div>
            <span className="flex" style={{ height: 6, borderRadius: 3, background: '#eaecf0', overflow: 'hidden' }}>
              <span style={{ width: `${Math.min(100, (used / total) * 100)}%`, height: '100%', borderRadius: 3, background: accent }} />
            </span>
          </div>
          <WBtn h={28}>Upgrade</WBtn>
        </div>
      </div>
    );
  }

  if (kind === 'ios-form' || kind === 'ios-glass') {
    const glass = kind === 'ios-glass';
    const toggles = pipes(spec, 'toggles');
    const onT = nums(spec, 'on');
    const focusI = num(spec, 'focus', -1);
    const rowIcons = list(spec, 'icons');
    const iconColors = list(spec, 'iconColors');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '0 16px 24px', gap: 22, background: glass ? AURORA : IBG, borderRadius: glass ? 28 : 14 })}>
        <IosNav26 title={str(spec, 'title')} accent={accent} icons={glass} />
        <IosGroup header={legend} footer={desc} glass={glass}>
          {labels.map((l, i) => (
            <IosRow key={l} last={i === labels.length - 1} m={i === focusI ? 'focus' : undefined}>
              <span style={{ width: 92, flexShrink: 0, letterSpacing: -0.4, whiteSpace: 'nowrap' }}>{l}</span>
              <span className="flex min-w-0 flex-1 items-center">
                <span className="truncate" style={{ color: values[i] ? (i === focusI ? '#000' : 'rgba(60,60,67,0.6)') : 'rgba(60,60,67,0.3)', whiteSpace: 'nowrap', letterSpacing: -0.4 }}>{values[i] || hints[i]}</span>
                {i === focusI && <Caret color={accent} h={22} />}
              </span>
              {i === focusI && values[i] && <span className="flex shrink-0 items-center justify-center" style={{ width: 18, height: 18, borderRadius: 9, background: 'rgba(60,60,67,0.3)', color: '#fff' }}><Icon name="X" size={11} strokeWidth={3} /></span>}
            </IosRow>
          ))}
        </IosGroup>
        <IosGroup header={str(spec, 'legend2')} footer={str(spec, 'description2')} glass={glass}>
          {toggles.map((t, i) => (
            <IosRow key={t} last={i === toggles.length - 1} inset={rowIcons[i] ? 57 : 16}>
              {rowIcons[i] && <IosIconBox icon={rowIcons[i]} color={iconColors[i] ?? accent} />}
              <span className="flex-1" style={{ letterSpacing: -0.4, whiteSpace: 'nowrap' }}>{t}</span>
              <IosToggle on={onT.includes(i)} color={glass ? accent : IGREEN} />
            </IosRow>
          ))}
        </IosGroup>
      </div>
    );
  }

  if (kind === 'ios-event') {
    const cal = pipes(spec, 'calendar');
    const pill = (t: string, on?: boolean) => (
      <span className="flex items-center" style={{ height: 34, padding: '0 11px', borderRadius: 8, background: on ? alpha(accent, 0.12) : IFILL }}>
        <span style={{ fontSize: 17, letterSpacing: -0.4, color: on ? accent : '#000', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>{t}</span>
      </span>
    );
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '0 16px 24px', gap: 20, background: IBG, borderRadius: 14 })}>
        <IosNav26 title="New Event" accent={accent} icons />
        <IosGroup>
          <IosRow><span style={{ letterSpacing: -0.4, whiteSpace: 'nowrap' }}>{values[0]}</span></IosRow>
          <IosRow last>
            <span className="flex-1" style={{ color: 'rgba(60,60,67,0.3)', letterSpacing: -0.4, whiteSpace: 'nowrap' }}>Location or Video Call</span>
            <Icon name="Video" size={18} color="rgba(60,60,67,0.3)" />
          </IosRow>
        </IosGroup>
        <IosGroup>
          <IosRow><span className="flex-1" style={{ letterSpacing: -0.4 }}>All-day</span><IosToggle on={false} /></IosRow>
          <IosRow>
            <span className="flex-1" style={{ letterSpacing: -0.4 }}>Starts</span>
            {pill(values[1])}
            {pill(values[2])}
          </IosRow>
          <IosRow last>
            <span className="flex-1" style={{ letterSpacing: -0.4 }}>Ends</span>
            {pill(values[3], true)}
          </IosRow>
        </IosGroup>
        <IosGroup footer={desc}>
          {cal.length >= 2 && (
            <IosRow>
              <span className="flex-1" style={{ letterSpacing: -0.4 }}>Calendar</span>
              <span style={{ width: 10, height: 10, borderRadius: 5, background: cal[1] }} />
              <span style={{ color: ISUB, letterSpacing: -0.4, whiteSpace: 'nowrap' }}>{cal[0]}</span>
              <Icon name="ChevronsUpDown" size={14} color={ISUB} />
            </IosRow>
          )}
          {labels.map((l, i) => (
            <IosRow key={l} last={i === labels.length - 1}>
              <span className="flex-1" style={{ letterSpacing: -0.4, whiteSpace: 'nowrap' }}>{l}</span>
              <span style={{ color: ISUB, letterSpacing: -0.4, whiteSpace: 'nowrap' }}>{hints[i]}</span>
              <Icon name="ChevronsUpDown" size={14} color={ISUB} />
            </IosRow>
          ))}
        </IosGroup>
      </div>
    );
  }

  if (kind === 'm3-grouped') {
    const half = num(spec, 'halfFrom', 99);
    const focusI = num(spec, 'focus', -1);
    const leads = list(spec, 'icons');
    const step = str(spec, 'step');
    const field = (l: string, i: number) => (
      <M3Field key={l} label={l} value={values[i]} support={hints[i]} focus={i === focusI} color={accent} leading={leads[i] ? <span className="flex shrink-0 items-center justify-center" style={{ width: 24, height: 24 }}><Icon name={leads[i]} size={22} color={i === focusI ? accent : ONV} /></span> : undefined} />
    );
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '20px 16px 16px', gap: 16, background: SURF, color: ON, borderRadius: 28, ['--m3-bg' as string]: SURF })}>
        {step && (
          <div className="flex flex-col" style={{ gap: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 500, color: ONV, letterSpacing: 0.5, whiteSpace: 'nowrap' }}>{step}</span>
            <span className="flex" style={{ height: 4, gap: 4 }}>
              {[0, 1, 2].map((j) => <span key={j} style={{ flex: 1, borderRadius: 2, background: j <= num(spec, 'stepIndex', 1) ? accent : SCHH }} />)}
            </span>
          </div>
        )}
        <div data-m="legend" className="flex flex-col" style={{ gap: 4 }}>
          <span style={{ fontSize: 22, fontWeight: 400, color: ON, whiteSpace: 'nowrap' }}>{legend}</span>
          <span style={{ fontSize: 14, color: ONV, letterSpacing: 0.25, lineHeight: 1.45 }}>{desc}</span>
        </div>
        <div className="flex flex-col" style={{ gap: 12 }}>
          {labels.slice(0, Math.min(half, labels.length)).map((l, i) => field(l, i))}
          {half < labels.length && (
            <div className="flex" style={{ gap: 12 }}>
              {labels.slice(half).map((l, j) => (
                <div key={l} className="min-w-0 flex-1">{field(l, half + j)}</div>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center justify-between" style={{ paddingTop: 4 }}>
          <span className="flex items-center" style={{ height: 40, padding: '0 12px', borderRadius: 20, color: accent }}><span style={{ fontSize: 14, fontWeight: 500, whiteSpace: 'nowrap' }}>Back</span></span>
          <span className="flex items-center" style={{ height: 40, padding: '0 24px', borderRadius: 20, background: accent, color: '#fff' }}><span style={{ fontSize: 14, fontWeight: 500, whiteSpace: 'nowrap' }}>{str(spec, 'cta', 'Save')}</span></span>
        </div>
      </div>
    );
  }

  if (kind === 'm3-settings') {
    const toggles = pipes(spec, 'toggles');
    const onT = nums(spec, 'on');
    const subs = pipes(spec, 'toggleHints');
    const icons = list(spec, 'icons');
    const rows: [string, string, string, boolean][] = [
      ...labels.map((l, i) => [l, values[i] ?? '', icons[i] ?? '', false] as [string, string, string, boolean]),
      ...toggles.map((t, i) => [t, subs[i] ?? '', icons[labels.length + i] ?? '', true] as [string, string, string, boolean]),
    ];
    const section = (h: string, from: number, to: number, g: number) => (
      <div key={h} className="flex flex-col" style={{ paddingTop: 8, boxShadow: g ? `inset 0 1px 0 ${OUTV}` : undefined }}>
        <span style={{ fontSize: 14, fontWeight: 500, color: accent, padding: '12px 16px 4px', letterSpacing: 0.1, whiteSpace: 'nowrap' }}>{h}</span>
        {rows.slice(from, to).map(([r, sub, ic, sw], j) => (
          <div key={r} className="flex items-center" style={{ minHeight: 72, padding: '12px 24px 12px 16px', gap: 16 }}>
            {ic && <span className="flex shrink-0 items-center justify-center" style={{ width: 24, height: 24 }}><Icon name={ic} size={24} color={ONV} /></span>}
            <span className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
              <span style={{ fontSize: 16, letterSpacing: 0.5, whiteSpace: 'nowrap' }}>{r}</span>
              {sub && <span style={{ fontSize: 14, color: ONV, lineHeight: 1.4, letterSpacing: 0.25 }}>{sub}</span>}
            </span>
            {sw && <M3Switch on={onT.includes(from - labels.length + j)} color={accent} />}
          </div>
        ))}
      </div>
    );
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '4px 0 12px', background: SURF, color: ON, borderRadius: 28 })}>
        <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 4 }}>
          <span className="flex items-center justify-center" style={{ width: 48, height: 48 }}><Icon name="ArrowLeft" size={24} color={ON} /></span>
          <span style={{ fontSize: 22, flex: 1, whiteSpace: 'nowrap' }}>{str(spec, 'title', 'Settings')}</span>
          <span className="flex items-center justify-center" style={{ width: 48, height: 48 }}><Icon name="Search" size={22} color={ONV} /></span>
        </div>
        {section(legend, 0, labels.length, 0)}
        {section(str(spec, 'legend2'), labels.length, rows.length, 1)}
      </div>
    );
  }

  // m3-expressive — Android 16 segmented groups: 24dp outer radii, 4dp inner
  const icons = list(spec, 'icons');
  const groups: [string, number, number][] = [[legend, 0, num(spec, 'split', 2)], [str(spec, 'legend2'), num(spec, 'split', 2), labels.length]];
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '20px 16px', gap: 8, background: SC, color: ON, borderRadius: 28 })}>
      <span style={{ fontSize: 32, fontWeight: 500, letterSpacing: -0.3, padding: '0 8px 12px' }}>{str(spec, 'title')}</span>
      {groups.map(([h, a, b]) => (
        <div key={h} className="flex flex-col" style={{ gap: 2, marginBottom: 12 }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: accent, padding: '0 8px 8px' }}>{h}</span>
          {labels.slice(a, b).map((l, j) => {
            const i = a + j;
            const first = j === 0;
            const last = i === b - 1;
            return (
              <div key={l} className="flex items-center" style={{ minHeight: 68, padding: '10px 16px', gap: 16, background: '#fff', borderRadius: `${first ? 24 : 4}px ${first ? 24 : 4}px ${last ? 24 : 4}px ${last ? 24 : 4}px` }}>
                <span className="flex items-center justify-center" style={{ width: 40, height: 40, borderRadius: 20, background: [PC, '#ffd8e4', '#c2e7ff', '#c4eed0'][i % 4], color: ONPC }}><Icon name={icons[i] ?? 'Settings'} size={20} /></span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span style={{ fontSize: 17, fontWeight: 500 }}>{l}</span>
                  <span className="truncate" style={{ fontSize: 14, color: ONV, whiteSpace: 'nowrap' }}>{values[i]}</span>
                </span>
                {hints[i] === 'switch' ? <M3Switch on color={accent} /> : <Icon name="ChevronRight" size={20} color={ONV} />}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/* ================================================================== */
/* 4. Validation summary                                               */
/* ================================================================== */

/**
 * kinds — web: `govuk` (error summary box linking to fields), `inline` (inline field errors + valid ticks), `ai` (AI pre-submit check with fix chips)
 * ios: `ios-banner` (inline error banner in Form + red footers), `ios-alert` (Can't Save alert listing issues), `ios-success` (Liquid Glass success toast)
 * m3: `m3-summary` (error container card + error field), `m3-fields` (supporting-text errors), `m3-success` (Expressive success shape)
 */
export function ValidationSummaryR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'govuk');
  const accent = accentFor(spec, kind);
  const w = widthFor(spec, kind, 420);
  const errors = pipes(spec, 'errors');
  const labels = pipes(spec, 'labels');
  const values = pipes(spec, 'values');
  const fieldErrors = pipes(spec, 'fieldErrors');
  const title = str(spec, 'title');

  if (kind === 'govuk') {
    const red = '#d4351c';
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 20, gap: 20, background: '#fff', color: '#0b0c0c' })}>
        <div data-m="summary" role="alert" className="flex flex-col" style={{ padding: 16, gap: 12, border: `4px solid ${red}` }}>
          <span style={{ fontSize: 20, fontWeight: 700 }}>{title}</span>
          <ul className="flex flex-col" style={{ gap: 8, margin: 0, padding: 0, listStyle: 'none' }}>
            {errors.map((e) => (
              <li key={e} style={{ fontSize: 16, fontWeight: 700, color: red, textDecoration: 'underline', textUnderlineOffset: 3 }}>{e}</li>
            ))}
          </ul>
        </div>
        {labels.map((l, i) => (
          <div key={l} data-m={fieldErrors[i] ? 'field-error' : undefined} className="flex flex-col" style={{ gap: 6, paddingLeft: fieldErrors[i] ? 15 : 0, borderLeft: fieldErrors[i] ? `5px solid ${red}` : undefined }}>
            <span style={{ fontSize: 17, fontWeight: 700 }}>{l}</span>
            {fieldErrors[i] && <span style={{ fontSize: 16, fontWeight: 700, color: red }}><span style={{ position: 'absolute', left: -9999 }}>Error:</span>{fieldErrors[i]}</span>}
            <span style={{ height: 40, border: `${fieldErrors[i] ? 4 : 2}px solid ${fieldErrors[i] ? red : '#0b0c0c'}`, padding: '0 8px', display: 'flex', alignItems: 'center', fontSize: 17, boxSizing: 'border-box' }}>{values[i]}</span>
          </div>
        ))}
      </div>
    );
  }

  if (kind === 'inline') {
    const okIdx = nums(spec, 'ok');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 24, gap: 16, borderRadius: 16, background: '#fff', boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div className="flex flex-col" style={{ gap: 4 }}>
          <span style={{ fontSize: 20, fontWeight: 600, color: INK }}>{title}</span>
          <span style={{ fontSize: 14, color: SUB }}>{str(spec, 'subtitle')}</span>
        </div>
        {labels.map((l, i) => (
          <WebField key={l} label={l} value={values[i]} error={fieldErrors[i] || undefined} ok={okIdx.includes(i)} accent={accent} />
        ))}
        <div className="flex flex-col" style={{ gap: 6 }}>
          {pipes(spec, 'rules').map((r, i) => {
            const met = nums(spec, 'met').includes(i);
            return (
              <span key={r} className="flex items-center" style={{ gap: 8, fontSize: 13, color: met ? OK : SUB }}>
                <Icon name={met ? 'CircleCheck' : 'Circle'} size={14} /> {r}
              </span>
            );
          })}
        </div>
        <span className="flex items-center justify-center" style={{ height: 42, borderRadius: 8, background: accent, color: '#fff', fontSize: 15, fontWeight: 600, opacity: 0.5 }}>{str(spec, 'cta')}</span>
      </div>
    );
  }

  if (kind === 'ai') {
    const fixes = pipes(spec, 'fixes');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 20, gap: 14, borderRadius: 16, background: '#fff', boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div data-m="summary" className="flex flex-col" style={{ padding: 14, gap: 10, borderRadius: 12, background: `linear-gradient(135deg, ${alpha(accent, 0.08)}, ${alpha('#ee46bc', 0.06)})`, boxShadow: `inset 0 0 0 1px ${alpha(accent, 0.2)}` }}>
          <span className="flex items-center" style={{ gap: 8, fontSize: 14, fontWeight: 600, color: INK }}>
            <Icon name="Sparkles" size={16} color={accent} /> {title}
          </span>
          {errors.map((e, i) => (
            <div key={e} className="flex items-start" style={{ gap: 10 }}>
              <span className="flex shrink-0 items-center justify-center" style={{ width: 18, height: 18, marginTop: 1, borderRadius: 5, fontSize: 11, fontWeight: 700, color: accent, background: '#fff', boxShadow: `inset 0 0 0 1px ${alpha(accent, 0.3)}` }}>{i + 1}</span>
              <span className="flex min-w-0 flex-1 flex-col" style={{ gap: 6 }}>
                <span style={{ fontSize: 13.5, lineHeight: 1.45, color: '#344054' }}>{e}</span>
                {fixes[i] && (
                  <span className="inline-flex items-center self-start" style={{ height: 26, padding: '0 9px', gap: 5, borderRadius: 13, background: '#fff', fontSize: 12.5, fontWeight: 600, color: accent, boxShadow: `0 0 0 1px ${alpha(accent, 0.3)}` }}>
                    <Icon name="Wand" size={12} /> {fixes[i]}
                  </span>
                )}
              </span>
            </div>
          ))}
        </div>
        {labels.map((l, i) => (
          <WebField key={l} label={l} value={values[i]} error={fieldErrors[i] || undefined} accent={accent} h={38} />
        ))}
        <span style={{ fontSize: 11.5, color: SUB }}>Checked by AI · may be wrong — you can submit anyway.</span>
      </div>
    );
  }

  if (kind === 'ios-banner') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '0 16px 24px', gap: 20, background: IBG, borderRadius: 14 })}>
        <IosNav left="Cancel" title={title} right="Save" accent={accent} />
        <div data-m="summary" role="alert" className="flex items-start" style={{ padding: 14, gap: 12, borderRadius: 12, background: alpha(IRED, 0.1) }}>
          <Icon name="TriangleAlert" size={20} color={IRED} />
          <span className="flex flex-col" style={{ gap: 2 }}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>{str(spec, 'bannerTitle')}</span>
            <span style={{ fontSize: 15, color: ISUB }}>{errors.join(' · ')}</span>
          </span>
        </div>
        {labels.map((l, i) => (
          <IosGroup key={l} header={l} footer={fieldErrors[i] || undefined} footerColor={IRED}>
            <IosRow last>
              <span className="min-w-0 flex-1 truncate" style={{ color: values[i] ? '#000' : 'rgba(60,60,67,0.3)', whiteSpace: 'nowrap' }}>{values[i] || l}</span>
              {fieldErrors[i] && <Icon name="CircleAlert" size={20} color={IRED} />}
            </IosRow>
          </IosGroup>
        ))}
      </div>
    );
  }

  if (kind === 'ios-alert') {
    return (
      <div data-m-root className="relative flex items-center justify-center" style={root(platform, w, { height: 360, borderRadius: 20, background: 'rgba(0,0,0,0.25)', overflow: 'hidden' })}>
        <div className="absolute inset-0" style={{ background: IBG, zIndex: -1 }} />
        <div data-m="alert" role="alertdialog" className="flex flex-col overflow-hidden" style={{ width: 270, borderRadius: 14, background: 'rgba(242,242,242,0.92)', backdropFilter: 'blur(20px)', textAlign: 'center' }}>
          <div className="flex flex-col" style={{ padding: '19px 16px 16px', gap: 4 }}>
            <span style={{ fontSize: 17, fontWeight: 600 }}>{title}</span>
            <span style={{ fontSize: 13, lineHeight: 1.4 }}>{str(spec, 'message')}</span>
            <ul style={{ margin: '6px 0 0', padding: 0, listStyle: 'none', fontSize: 13, lineHeight: 1.5, textAlign: 'left' }}>
              {errors.map((e) => (
                <li key={e} className="flex" style={{ gap: 6 }}><span style={{ color: IRED }}>•</span>{e}</li>
              ))}
            </ul>
          </div>
          <div className="flex [&>*]:min-w-0 [&>*]:flex-1" style={{ borderTop: `0.5px solid ${ISEP}` }}>
            <span style={{ height: 44, display: 'grid', placeItems: 'center', fontSize: 17, color: accent }}>{str(spec, 'secondary', 'Discard')}</span>
            <span style={{ height: 44, display: 'grid', placeItems: 'center', fontSize: 17, fontWeight: 600, color: accent, borderLeft: `0.5px solid ${ISEP}` }}>{str(spec, 'primary', 'Review')}</span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-success') {
    return (
      <div data-m-root className="relative flex flex-col" style={root(platform, w, { padding: '0 16px 100px', gap: 20, background: AURORA, borderRadius: 24 })}>
        <IosNav back="Settings" title={str(spec, 'navTitle')} accent={accent} />
        <IosGroup glass>
          {labels.map((l, i) => (
            <IosRow key={l} last={i === labels.length - 1}>
              <span style={{ width: 84 }}>{l}</span>
              <span className="min-w-0 flex-1 truncate" style={{ whiteSpace: 'nowrap' }}>{values[i]}</span>
              <Icon name="CircleCheck" size={20} color={IGREEN} fill={alpha(IGREEN, 0.15)} />
            </IosRow>
          ))}
        </IosGroup>
        <div data-m="toast" role="status" className="absolute flex items-center" style={{ left: 40, right: 40, bottom: 28, height: 52, gap: 10, padding: '0 16px', borderRadius: 26, ...GLASS }}>
          <span className="flex items-center justify-center" style={{ width: 28, height: 28, borderRadius: 14, background: IGREEN, color: '#fff' }}><Icon name="Check" size={17} strokeWidth={3} /></span>
          <span className="flex flex-col">
            <span style={{ fontSize: 15, fontWeight: 600 }}>{title}</span>
            <span style={{ fontSize: 13, color: ISUB }}>{str(spec, 'message')}</span>
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'm3-summary' || kind === 'm3-fields') {
    const summary = kind === 'm3-summary';
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 16, gap: 16, background: SURF, color: ON, borderRadius: 16, ['--m3-bg' as string]: SURF })}>
        <span style={{ fontSize: 22 }}>{title}</span>
        {summary && (
          <div data-m="summary" role="alert" className="flex items-start" style={{ padding: 16, gap: 12, borderRadius: 16, background: MERRC, color: MONERRC }}>
            <Icon name="CircleAlert" size={24} />
            <span className="flex flex-col" style={{ gap: 6 }}>
              <span style={{ fontSize: 16, fontWeight: 500 }}>{str(spec, 'bannerTitle')}</span>
              {errors.map((e) => (
                <span key={e} style={{ fontSize: 14, textDecoration: 'underline', textUnderlineOffset: 3 }}>{e}</span>
              ))}
            </span>
          </div>
        )}
        {labels.map((l, i) => (
          <M3Field
            key={l}
            label={l}
            value={values[i]}
            error={!!fieldErrors[i]}
            support={fieldErrors[i] || pipes(spec, 'hints')[i]}
            color={accent}
            trailing={fieldErrors[i] ? <Icon name="CircleAlert" size={22} color={MERR} /> : undefined}
          />
        ))}
        <span className="inline-flex items-center self-end" style={{ height: 40, padding: '0 24px', borderRadius: 20, background: accent, color: '#fff', fontSize: 14, fontWeight: 500 }}>{str(spec, 'cta', 'Continue')}</span>
      </div>
    );
  }

  // m3-success — Expressive
  return (
    <div data-m-root className="flex flex-col items-center" style={root(platform, w, { padding: '32px 24px 24px', gap: 16, background: '#e7f8ec', color: '#0d3a1e', borderRadius: 28, textAlign: 'center' })}>
      <svg data-m="shape" width={112} height={112} viewBox="0 0 112 112" aria-hidden>
        <path
          d="M56 4 C64 4 68 12 76 14 C84 16 92 12 98 18 C104 24 100 32 102 40 C104 48 112 52 112 60 C112 68 104 70 102 78 C100 86 104 94 98 98 C92 104 84 100 76 102 C68 104 64 112 56 112 C48 112 44 104 36 102 C28 100 20 104 14 98 C8 92 12 84 10 76 C8 68 0 64 0 56 C0 48 8 44 10 36 C12 28 8 20 14 14 C20 8 28 12 36 10 C44 8 48 4 56 4Z"
          fill="#1e8e3e"
        />
        <path d="M36 58 L50 72 L78 42" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span style={{ fontSize: 32, fontWeight: 500, letterSpacing: -0.3, lineHeight: 1.15 }}>{title}</span>
      <span style={{ fontSize: 16, lineHeight: 1.5, color: '#2c5a3a' }}>{str(spec, 'message')}</span>
      <div className="flex flex-col self-stretch" style={{ gap: 2, textAlign: 'left' }}>
        {labels.map((l, i) => (
          <div key={l} className="flex items-center" style={{ padding: '12px 16px', gap: 12, background: '#fff', borderRadius: i === 0 ? '20px 20px 4px 4px' : i === labels.length - 1 ? '4px 4px 20px 20px' : 4 }}>
            <Icon name="Check" size={20} color="#1e8e3e" />
            <span className="flex-1" style={{ fontSize: 15 }}>{l}</span>
            <span className="truncate" style={{ fontSize: 14, color: '#2c5a3a', whiteSpace: 'nowrap' }}>{values[i]}</span>
          </div>
        ))}
      </div>
      <span className="flex items-center justify-center self-stretch" style={{ height: 56, borderRadius: 28, background: '#1e8e3e', color: '#fff', fontSize: 16, fontWeight: 500 }}>{str(spec, 'cta', 'Done')}</span>
    </div>
  );
}

/* ================================================================== */
/* 5. Mentions input                                                   */
/* ================================================================== */

interface Person { name: string; handle: string; meta: string }
const people = (spec: ComponentSpec): Person[] =>
  pipes(spec, 'people').map((p) => {
    const [name = '', handle = '', meta = ''] = p.split('/').map((s) => s.trim());
    return { name, handle, meta };
  });

function MentionPill({ children, color, bg }: { children: ReactNode; color: string; bg: string }) {
  return <span style={{ padding: '1px 5px', borderRadius: 5, background: bg, color, fontWeight: 600, whiteSpace: 'nowrap' }}>{children}</span>;
}

/** Bold the matching prefix of a name. */
function Hl({ text, q }: { text: string; q: string }) {
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (!q || i < 0) return <span style={{ whiteSpace: 'nowrap' }}>{text}</span>;
  // one span so a flex parent with `gap` never splits the match from the rest of the word
  return (
    <span style={{ whiteSpace: 'nowrap' }}>
      {text.slice(0, i)}
      <strong style={{ fontWeight: 700 }}>{text.slice(i, i + q.length)}</strong>
      {text.slice(i + q.length)}
    </span>
  );
}

/**
 * kinds — web: `slack` (composer "@ma" + people popover), `pills` (comment with mention + #channel pills), `ai` (@ menu with agents + files)
 * ios: `ios-bar` (suggestion strip above keyboard), `ios-list` (comment sheet list), `ios-glass` (Liquid Glass composer + card)
 * m3: `m3-menu` (menu above field), `m3-chips` (input chips for mentions), `m3-expressive` (28dp composer + suggestion chips)
 */
export function MentionsInputR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'slack');
  const accent = accentFor(spec, kind, '#4a154b');
  const w = widthFor(spec, kind, 420);
  const ps = people(spec);
  const q = str(spec, 'query');
  const before = str(spec, 'before');
  const sel = num(spec, 'selected', 0);
  const channel = str(spec, 'channel');

  if (kind === 'slack' || kind === 'ai') {
    const ai = kind === 'ai';
    const agents = pipes(spec, 'agents');
    const files = pipes(spec, 'files');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 16, gap: 8, background: '#f9fafb', borderRadius: 16 })}>
        <div data-m="popover" role="listbox" className="flex flex-col" style={{ padding: 6, borderRadius: 12, background: '#fff', boxShadow: SHADOW_POP }}>
          {ai && agents.length > 0 && <span style={{ fontSize: 11.5, fontWeight: 600, color: SUB, padding: '6px 10px 4px', textTransform: 'uppercase', letterSpacing: 0.4 }}>Agents</span>}
          {ai &&
            agents.map((a, i) => (
              <div key={a} className="flex items-center" style={{ height: 40, gap: 10, padding: '0 10px', borderRadius: 8, background: sel === -1 - i ? alpha(accent, 0.08) : undefined }}>
                <span className="flex items-center justify-center" style={{ width: 26, height: 26, borderRadius: 8, background: `linear-gradient(135deg, ${accent}, #ee46bc)`, color: '#fff' }}><Icon name="Sparkles" size={14} /></span>
                <span className="flex-1 truncate" style={{ fontSize: 14, fontWeight: 600, color: INK, whiteSpace: 'nowrap' }}>{a.split('/')[0]}</span>
                <span className="truncate" style={{ fontSize: 12.5, color: SUB, whiteSpace: 'nowrap' }}>{a.split('/')[1]}</span>
              </div>
            ))}
          <span style={{ fontSize: 11.5, fontWeight: 600, color: SUB, padding: '6px 10px 4px', textTransform: 'uppercase', letterSpacing: 0.4 }}>People</span>
          {ps.map((p, i) => (
            <div key={p.handle} role="option" aria-selected={i === sel} className="flex items-center" style={{ height: 40, gap: 10, padding: '0 10px', borderRadius: 8, background: i === sel ? (ai ? alpha(accent, 0.08) : accent) : undefined, color: i === sel && !ai ? '#fff' : INK }}>
              <span className="relative">
                <Avatar name={p.name} size={26} i={i} />
                <span className="absolute" style={{ right: -2, bottom: -2, width: 10, height: 10, borderRadius: 5, background: i === 2 ? '#98a2b3' : '#12b76a', boxShadow: `0 0 0 2px ${i === sel && !ai ? accent : '#fff'}` }} />
              </span>
              <span className="truncate" style={{ fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap' }}><Hl text={p.name} q={q} /></span>
              <span className="flex-1 truncate" style={{ fontSize: 13, opacity: 0.7, whiteSpace: 'nowrap' }}>{p.meta}</span>
            </div>
          ))}
          {ai && files.length > 0 && <span style={{ fontSize: 11.5, fontWeight: 600, color: SUB, padding: '6px 10px 4px', textTransform: 'uppercase', letterSpacing: 0.4 }}>Files</span>}
          {ai &&
            files.map((f) => (
              <div key={f} className="flex items-center" style={{ height: 36, gap: 10, padding: '0 10px', fontSize: 14, color: INK }}>
                <Icon name="FileText" size={16} color={SUB} />
                <span className="truncate" style={{ whiteSpace: 'nowrap' }}>{f}</span>
              </div>
            ))}
        </div>
        <div data-m="composer" className="flex flex-col" style={{ borderRadius: 12, background: '#fff', boxShadow: `0 0 0 1px ${BORDER}` }}>
          <div style={{ padding: '12px 14px', fontSize: 15, lineHeight: 1.5, color: INK }}>
            {before}{' '}
            <span style={{ color: accent, background: alpha(accent, 0.08), borderRadius: 4, padding: '0 2px' }}>@{q}</span>
            <Caret color={INK} h={17} />
          </div>
          <div className="flex items-center justify-between" style={{ padding: '6px 8px', borderTop: `1px solid ${LINE}` }}>
            <div className="flex" style={{ gap: 2, color: SUB }}>
              {['Plus', 'Bold', 'AtSign', 'Smile'].map((ic) => (
                <span key={ic} className="flex items-center justify-center" style={{ width: 28, height: 28, borderRadius: 6, color: ic === 'AtSign' ? accent : SUB, background: ic === 'AtSign' ? alpha(accent, 0.08) : undefined }}><Icon name={ic} size={16} /></span>
              ))}
            </div>
            <span className="flex items-center justify-center" style={{ width: 32, height: 28, borderRadius: 6, background: '#e4e7ec', color: SUB }}><Icon name="SendHorizontal" size={15} /></span>
          </div>
        </div>
        <span style={{ fontSize: 12, color: SUB, padding: '0 4px' }}>↑↓ to navigate · ↵ or Tab to insert · Esc to dismiss</span>
      </div>
    );
  }

  if (kind === 'pills') {
    const after = str(spec, 'after');
    const thread = pipes(spec, 'thread');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 16, gap: 14, background: '#fff', borderRadius: 14, boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        {thread.map((t, i) => (
          <div key={i} className="flex items-start" style={{ gap: 10 }}>
            <Avatar name={ps[i + 1]?.name ?? 'Sam Ortiz'} size={28} i={i + 1} />
            <div className="flex flex-col" style={{ gap: 2 }}>
              <span style={{ fontSize: 13.5, fontWeight: 600, color: INK }}>{ps[i + 1]?.name} <span style={{ fontWeight: 400, color: SUB }}>· 2h</span></span>
              <span style={{ fontSize: 14, lineHeight: 1.5, color: '#344054' }}>{t}</span>
            </div>
          </div>
        ))}
        <div data-m="composer" className="flex flex-col" style={{ borderRadius: 10, boxShadow: `0 0 0 1.5px ${accent}, 0 0 0 5px ${alpha(accent, 0.12)}` }}>
          <div style={{ padding: '10px 12px', fontSize: 14.5, lineHeight: 1.8, color: INK }}>
            {before}{' '}
            <span data-m="pill"><MentionPill color={accent} bg={alpha(accent, 0.1)}>@{ps[0]?.name}</MentionPill></span>{' '}
            {str(spec, 'middle')}{' '}
            <MentionPill color="#b54708" bg="#fffaeb">#{channel}</MentionPill> {after}
            <Caret color={INK} h={16} />
          </div>
          <div className="flex items-center justify-between" style={{ padding: '6px 8px 8px 12px' }}>
            <span style={{ fontSize: 12, color: SUB }}>{ps[0]?.name.split(' ')[0]} will be notified</span>
            <span style={{ height: 30, padding: '0 12px', display: 'inline-flex', alignItems: 'center', borderRadius: 7, background: accent, color: '#fff', fontSize: 13, fontWeight: 600 }}>Comment</span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-bar') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#fff', borderRadius: 14, overflow: 'hidden' })}>
        <div className="flex flex-col" style={{ padding: '12px 12px 10px', gap: 6 }}>
          {pipes(spec, 'thread').map((t, i) => (
            <div key={i} className="flex flex-col" style={{ alignItems: i % 2 ? 'flex-end' : 'flex-start', gap: 2 }}>
              {i % 2 === 0 && <span style={{ fontSize: 11, color: ISUB, paddingLeft: 12 }}>{ps[i + 1]?.name.split(' ')[0]}</span>}
              <span style={{ maxWidth: '75%', padding: '7px 12px', borderRadius: 18, fontSize: 17, lineHeight: 1.3, background: i % 2 ? accent : '#e9e9eb', color: i % 2 ? '#fff' : '#000' }}>{t}</span>
            </div>
          ))}
        </div>
        <div className="flex items-end" style={{ padding: '6px 10px', gap: 8 }}>
          <span className="flex shrink-0 items-center justify-center" style={{ width: 34, height: 34, borderRadius: 17, background: IFILL, color: ISUB }}><Icon name="Plus" size={20} /></span>
          <div data-m="composer" className="flex flex-1 items-center" style={{ minHeight: 36, padding: '4px 4px 4px 12px', borderRadius: 18, boxShadow: `inset 0 0 0 1px ${ISEP}`, fontSize: 17 }}>
            <span className="flex-1">{before} <span style={{ color: accent }}>@{q}</span><Caret color={accent} h={20} /></span>
            <span className="flex items-center justify-center" style={{ width: 28, height: 28, borderRadius: 14, background: accent, color: '#fff' }}><Icon name="ArrowUp" size={17} strokeWidth={2.8} /></span>
          </div>
        </div>
        <div data-m="suggestions" className="flex [&>*]:min-w-0 [&>*]:flex-1" style={{ background: '#d1d3d9', padding: '8px 4px' }}>
          {ps.slice(0, 3).map((p, i) => (
            <span key={p.handle} className="flex items-center justify-center truncate" style={{ gap: 6, height: 36, fontSize: 15, borderLeft: i ? '1px solid rgba(0,0,0,0.12)' : undefined, whiteSpace: 'nowrap' }}>
              <Avatar name={p.name} size={22} i={i} />
              {p.name.split(' ')[0]}
            </span>
          ))}
        </div>
        <div className="flex [&>*]:min-w-0 [&>*]:flex-1" style={{ gap: 6, padding: '8px 4px 10px', background: '#d1d3d9' }}>
          {'qwertyuiop'.split('').map((k) => (
            <span key={k} className="flex items-center justify-center" style={{ height: 42, borderRadius: 5, background: '#fff', fontSize: 22, boxShadow: '0 1px 0 rgba(0,0,0,0.3)' }}>{k}</span>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'ios-list' || kind === 'ios-glass') {
    const glass = kind === 'ios-glass';
    return (
      <div data-m-root className="relative flex flex-col justify-end" style={root(platform, w, { padding: 12, gap: 10, minHeight: 360, borderRadius: glass ? 24 : 14, background: glass ? AURORA : IBG })}>
        {!glass && <span style={{ position: 'absolute', top: 14, left: 0, right: 0, textAlign: 'center', fontSize: 17, fontWeight: 600 }}>{str(spec, 'title')}</span>}
        <div data-m="suggestions" role="listbox" className="flex flex-col overflow-hidden" style={{ borderRadius: glass ? 22 : 12, ...(glass ? GLASS : { background: '#fff', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }) }}>
          {ps.map((p, i) => (
            <div key={p.handle} role="option" aria-selected={i === sel} className="relative flex items-center" style={{ minHeight: 52, padding: '0 14px', gap: 12, background: i === sel ? (glass ? 'rgba(255,255,255,0.55)' : alpha(accent, 0.08)) : undefined }}>
              <Avatar name={p.name} size={32} i={i} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span style={{ fontSize: 17 }}><Hl text={p.name} q={q} /></span>
                <span className="truncate" style={{ fontSize: 13, color: ISUB, whiteSpace: 'nowrap' }}>@{p.handle} · {p.meta}</span>
              </span>
              {i < ps.length - 1 && <span className="absolute" style={{ left: 58, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
            </div>
          ))}
        </div>
        <div data-m="composer" className="flex items-center" style={{ minHeight: 48, padding: '6px 6px 6px 16px', gap: 8, borderRadius: 24, fontSize: 17, ...(glass ? GLASS : { background: '#fff', boxShadow: `inset 0 0 0 0.5px ${ISEP}` }) }}>
          <span className="min-w-0 flex-1">
            {before} <span style={{ color: accent, fontWeight: 600 }}>@{q}</span>
            <Caret color={accent} h={20} />
          </span>
          <span className="flex items-center justify-center" style={{ width: 36, height: 36, borderRadius: 18, background: accent, color: '#fff' }}><Icon name="ArrowUp" size={20} strokeWidth={2.8} /></span>
        </div>
      </div>
    );
  }

  if (kind === 'm3-menu') {
    return (
      <div data-m-root className="flex flex-col justify-end" style={root(platform, w, { padding: 16, gap: 8, background: SURF, color: ON, borderRadius: 16 })}>
        <div data-m="menu" role="listbox" className="flex flex-col" style={{ padding: '8px 0', borderRadius: 16, background: SC, boxShadow: '0 2px 6px rgba(0,0,0,0.15), 0 1px 2px rgba(0,0,0,0.3)' }}>
          {ps.map((p, i) => (
            <div key={p.handle} role="option" aria-selected={i === sel} className="flex items-center" style={{ height: 56, padding: '0 16px 0 12px', gap: 12, background: i === sel ? alpha(ON, 0.1) : undefined }}>
              <Avatar name={p.name} size={32} i={i} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span style={{ fontSize: 16 }}><Hl text={p.name} q={q} /></span>
                <span className="truncate" style={{ fontSize: 14, color: ONV, whiteSpace: 'nowrap' }}>{p.meta}</span>
              </span>
            </div>
          ))}
        </div>
        <div data-m="composer" className="flex items-center" style={{ height: 56, padding: '0 4px 0 16px', gap: 8, borderRadius: 28, background: SCHH }}>
          <span className="min-w-0 flex-1 truncate" style={{ fontSize: 16, whiteSpace: 'nowrap' }}>{before} <span style={{ color: accent, fontWeight: 500 }}>@{q}</span><Caret color={accent} h={20} /></span>
          <span className="flex items-center justify-center" style={{ width: 48, height: 48, borderRadius: 24, background: accent, color: '#fff' }}><Icon name="Send" size={20} /></span>
        </div>
      </div>
    );
  }

  if (kind === 'm3-chips') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 16, gap: 12, background: SURF, color: ON, borderRadius: 16 })}>
        <span style={{ fontSize: 22 }}>{str(spec, 'title')}</span>
        <div data-m="field" className="flex flex-wrap items-center" style={{ minHeight: 56, padding: '10px 12px', gap: 8, borderRadius: 4, boxShadow: `inset 0 0 0 2px ${accent}` }}>
          {ps.slice(0, num(spec, 'inserted', 2)).map((p, i) => (
            <span key={p.handle} data-m="chip" className="inline-flex items-center" style={{ height: 32, padding: '0 8px 0 4px', gap: 8, borderRadius: 8, boxShadow: `inset 0 0 0 1px ${OUTV}`, fontSize: 14, fontWeight: 500, color: ONV }}>
              <Avatar name={p.name} size={24} i={i} />
              {p.name}
              <Icon name="X" size={16} />
            </span>
          ))}
          {channel && (
            <span className="inline-flex items-center" style={{ height: 32, padding: '0 8px', gap: 6, borderRadius: 8, background: SEC, fontSize: 14, fontWeight: 500, color: ONSEC }}>
              <Icon name="Hash" size={16} /> {channel}
              <Icon name="X" size={16} />
            </span>
          )}
          <span style={{ fontSize: 16 }}>@{q}<Caret color={accent} h={20} /></span>
        </div>
        <span style={{ fontSize: 12, color: ONV, padding: '0 16px', marginTop: -8 }}>{str(spec, 'support')}</span>
        <div className="flex flex-col" style={{ borderRadius: 16, background: SC, padding: '8px 0' }}>
          {ps.slice(num(spec, 'inserted', 2)).map((p, i) => (
            <div key={p.handle} className="flex items-center" style={{ height: 56, padding: '0 16px', gap: 12 }}>
              <Avatar name={p.name} size={32} i={i + 3} />
              <span className="flex-1" style={{ fontSize: 16 }}><Hl text={p.name} q={q} /></span>
              <span style={{ fontSize: 14, color: ONV }}>{p.meta}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // m3-expressive
  return (
    <div data-m-root className="flex flex-col justify-end" style={root(platform, w, { padding: 16, gap: 12, background: SC, color: ON, borderRadius: 28 })}>
      <div className="flex flex-col" style={{ padding: 16, gap: 6, borderRadius: 24, background: '#fff' }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: accent, letterSpacing: 0.4, textTransform: 'uppercase' }}>{str(spec, 'title')}</span>
        <span style={{ fontSize: 15, lineHeight: 1.5 }}>{pipes(spec, 'thread')[0]}</span>
      </div>
      <div data-m="suggestions" className="flex" style={{ gap: 8, overflow: 'hidden' }}>
        {ps.map((p, i) => (
          <span key={p.handle} className="inline-flex shrink-0 items-center" style={{ height: 40, padding: '0 14px 0 4px', gap: 8, borderRadius: i === sel ? 12 : 20, background: i === sel ? accent : PC, color: i === sel ? '#fff' : ONPC, fontSize: 14, fontWeight: 600 }}>
            <Avatar name={p.name} size={32} i={i} />
            <Hl text={p.name.split(' ')[0]} q={q} />
          </span>
        ))}
      </div>
      <div data-m="composer" className="flex items-center" style={{ minHeight: 64, padding: '8px 8px 8px 20px', gap: 8, borderRadius: 32, background: '#fff', boxShadow: `inset 0 0 0 2px ${accent}` }}>
        <span className="min-w-0 flex-1" style={{ fontSize: 17 }}>{before} <span style={{ color: accent, fontWeight: 600 }}>@{q}</span><Caret color={accent} h={22} /></span>
        <span className="flex items-center justify-center" style={{ width: 48, height: 48, borderRadius: 16, background: accent, color: '#fff' }}><Icon name="Send" size={22} /></span>
      </div>
    </div>
  );
}
const SHADOW_POP = '0 12px 32px -6px rgba(16,24,40,0.18), 0 0 0 1px rgba(16,24,40,0.06)';

/* ================================================================== */
/* 6. Rich text editor                                                 */
/* ================================================================== */

function TbBtn({ icon, on, accent, label }: { icon?: string; on?: boolean; accent: string; label?: string }) {
  return (
    <span className="flex shrink-0 items-center justify-center" style={{ minWidth: 28, height: 28, padding: label ? '0 6px' : 0, borderRadius: 6, fontSize: 13, fontWeight: 600, color: on ? accent : '#475467', background: on ? alpha(accent, 0.1) : undefined }}>
      {icon ? <Icon name={icon} size={16} strokeWidth={on ? 2.4 : 2} /> : label}
    </span>
  );
}

/**
 * kinds — web: `toolbar` (fixed toolbar + doc), `slash` (Notion slash menu + block handles), `ai` (bubble menu + AI continuation)
 * ios: `ios-notes` (Notes Aa format panel), `ios-glass` (Liquid Glass keyboard accessory capsule), `ios-menu` (selection edit menu → Format)
 * m3: `m3-docs` (Docs-style bottom format bar), `m3-floating` (Expressive floating toolbar), `m3-keep` (note with formatting chips)
 */
export function RichTextR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'toolbar');
  const accent = accentFor(spec, kind, '#2e90fa');
  const w = widthFor(spec, kind, 440);
  const heading = str(spec, 'heading');
  const para = str(spec, 'paragraph');
  const bullets = pipes(spec, 'bullets');
  const link = str(spec, 'link');

  const doc = (ink: string, sub: string, fs = 15) => (
    <>
      <span style={{ fontSize: fs + 7, fontWeight: 700, letterSpacing: -0.3, color: ink }}>{heading}</span>
      <p style={{ fontSize: fs, lineHeight: 1.6, color: sub, margin: 0 }}>
        {para} {link && <span style={{ color: accent, textDecoration: 'underline', textUnderlineOffset: 2 }}>{link}</span>}
      </p>
      <ul style={{ margin: 0, paddingLeft: 20, fontSize: fs, lineHeight: 1.7, color: sub, listStyle: 'disc' }}>
        {bullets.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
    </>
  );

  if (kind === 'toolbar') {
    const on = list(spec, 'on');
    const groups = [['H1', 'H2'], ['Bold', 'Italic', 'Underline', 'Strikethrough'], ['List', 'ListOrdered', 'ListChecks'], ['Link', 'Image', 'Code']];
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, w, { borderRadius: 12, background: '#fff', boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div data-m="toolbar" role="toolbar" className="flex items-center" style={{ padding: '6px 8px', gap: 2, borderBottom: `1px solid ${LINE}`, background: '#fcfcfd', overflow: 'hidden' }}>
          <span className="inline-flex shrink-0 items-center" style={{ height: 28, padding: '0 8px', gap: 4, borderRadius: 6, fontSize: 13, fontWeight: 500, color: '#344054', boxShadow: `inset 0 0 0 1px ${LINE}`, marginRight: 4 }}>Paragraph <Icon name="ChevronDown" size={13} /></span>
          {groups.map((g, gi) => (
            <span key={gi} className="flex items-center" style={{ gap: 1 }}>
              {gi > 0 && <span style={{ width: 1, height: 18, background: LINE, margin: '0 4px' }} />}
              {g.map((ic) => (
                <TbBtn key={ic} icon={ic === 'H1' ? 'Heading1' : ic === 'H2' ? 'Heading2' : ic} on={on.includes(ic)} accent={accent} />
              ))}
            </span>
          ))}
        </div>
        <div data-m="content" className="flex flex-col" style={{ padding: '18px 20px 22px', gap: 10 }}>{doc(INK, '#344054')}</div>
        <div className="flex items-center justify-between" style={{ padding: '8px 14px', borderTop: `1px solid ${LINE}`, fontSize: 12, color: SUB }}>
          <span>{str(spec, 'footer')}</span>
          <span className="flex items-center" style={{ gap: 4 }}><Icon name="CloudCheck" size={13} /> Saved</span>
        </div>
      </div>
    );
  }

  if (kind === 'slash') {
    const cmds = pipes(spec, 'commands');
    const sel = num(spec, 'selected', 0);
    const q = str(spec, 'query');
    return (
      <div data-m-root className="relative flex flex-col" style={root(platform, w, { padding: '22px 20px 22px 44px', gap: 8, borderRadius: 12, background: '#fff', boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}`, minHeight: 400 })}>
        <span style={{ fontSize: 26, fontWeight: 700, color: '#37352f', letterSpacing: -0.4 }}>{heading}</span>
        <div data-m="block" className="relative" style={{ padding: '2px 4px', margin: '0 -4px', borderRadius: 4, background: 'rgba(55,53,47,0.04)' }}>
          <span data-m="handle" className="absolute flex items-center" style={{ left: -40, top: 2, gap: 2, color: 'rgba(55,53,47,0.45)' }}>
            <Icon name="Plus" size={17} />
            <Icon name="GripVertical" size={17} />
          </span>
          <p style={{ fontSize: 15.5, lineHeight: 1.6, color: '#37352f', margin: 0 }}>{para}</p>
        </div>
        <div className="relative" style={{ fontSize: 15.5, color: '#37352f' }}>
          /{q}
          <Caret color="#37352f" h={18} />
          <div data-m="menu" role="listbox" className="absolute flex flex-col" style={{ top: 30, left: 0, width: 280, padding: 6, borderRadius: 10, background: '#fff', boxShadow: '0 0 0 1px rgba(15,15,15,0.05), 0 3px 6px rgba(15,15,15,0.1), 0 9px 24px rgba(15,15,15,0.2)', zIndex: 2 }}>
            <span style={{ fontSize: 12, fontWeight: 500, color: 'rgba(55,53,47,0.65)', padding: '4px 8px 6px' }}>Basic blocks</span>
            {cmds.map((c, i) => {
              const [label, hint = '', icon = 'Type', short = ''] = c.split('/').map((s) => s.trim());
              return (
                <div key={c} role="option" aria-selected={i === sel} className="flex items-center" style={{ height: 46, padding: '0 8px', gap: 10, borderRadius: 6, background: i === sel ? 'rgba(55,53,47,0.08)' : undefined }}>
                  <span className="flex shrink-0 items-center justify-center" style={{ width: 34, height: 34, borderRadius: 6, background: '#fff', boxShadow: '0 0 0 1px rgba(15,15,15,0.1)', color: '#37352f' }}><Icon name={icon} size={18} /></span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span style={{ fontSize: 14, color: '#37352f' }}><Hl text={label} q={q} /></span>
                    <span className="truncate" style={{ fontSize: 12, color: 'rgba(55,53,47,0.65)', whiteSpace: 'nowrap' }}>{hint}</span>
                  </span>
                  {short && <span style={{ fontSize: 12, color: 'rgba(55,53,47,0.45)' }}>{short}</span>}
                </div>
              );
            })}
          </div>
        </div>
        <div style={{ height: 240 }} />
      </div>
    );
  }

  if (kind === 'ai') {
    const stream = str(spec, 'stream');
    const sel = str(spec, 'selection');
    return (
      <div data-m-root className="relative flex flex-col" style={root(platform, w, { padding: '64px 22px 20px', gap: 12, borderRadius: 14, background: '#fff', boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div data-m="bubble" className="absolute flex items-center" style={{ top: 14, left: 22, padding: 4, gap: 2, borderRadius: 10, background: INK, color: '#fff', boxShadow: '0 8px 24px rgba(16,24,40,0.25)' }}>
          <span className="inline-flex items-center" style={{ height: 30, padding: '0 10px', gap: 6, borderRadius: 7, background: `linear-gradient(135deg, ${accent}, #ee46bc)`, fontSize: 13, fontWeight: 600 }}><Icon name="Sparkles" size={14} /> Ask AI</span>
          {['Bold', 'Italic', 'Link', 'MessageSquare'].map((ic) => (
            <span key={ic} className="flex items-center justify-center" style={{ width: 30, height: 30, color: 'rgba(255,255,255,0.85)' }}><Icon name={ic} size={15} /></span>
          ))}
        </div>
        <span style={{ fontSize: 22, fontWeight: 700, color: INK, letterSpacing: -0.3 }}>{heading}</span>
        <p style={{ fontSize: 15, lineHeight: 1.6, color: '#344054', margin: 0 }}>
          <span style={{ background: alpha(accent, 0.18), borderRadius: 2 }}>{sel}</span> {para}
        </p>
        <div data-m="ai-block" className="flex flex-col" style={{ padding: 12, gap: 10, borderRadius: 10, background: alpha(accent, 0.05), boxShadow: `inset 3px 0 0 ${accent}` }}>
          <p style={{ fontSize: 15, lineHeight: 1.6, color: INK, margin: 0 }}>
            {stream}
            <Caret color={accent} h={17} />
          </p>
          <div className="flex items-center" style={{ gap: 8 }}>
            <span className="inline-flex items-center" style={{ gap: 5, fontSize: 12, color: SUB }}><Icon name="Sparkles" size={12} color={accent} /> Writing…</span>
            <span className="flex-1" />
            <span style={{ fontSize: 13, fontWeight: 600, color: SUB }}>Discard</span>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#fff', background: INK, padding: '5px 10px', borderRadius: 6 }}>Insert ⌘↵</span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-notes') {
    const styles = pipes(spec, 'styles');
    const on = nums(spec, 'on');
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#fff', borderRadius: 14, overflow: 'hidden' })}>
        <div className="flex flex-col" style={{ padding: '14px 20px 18px', gap: 8 }}>
          <span style={{ fontSize: 13, color: ISUB, textAlign: 'center' }}>{str(spec, 'date')}</span>
          {doc('#000', '#000', 17)}
        </div>
        <div data-m="format" className="flex flex-col" style={{ padding: '14px 16px 18px', gap: 12, background: IBG, borderTopLeftRadius: 14, borderTopRightRadius: 14, boxShadow: '0 -1px 0 rgba(0,0,0,0.05)' }}>
          <div className="flex items-center justify-between">
            <span style={{ fontSize: 17, fontWeight: 600 }}>Format</span>
            <span className="flex items-center justify-center" style={{ width: 28, height: 28, borderRadius: 14, background: IFILL, color: ISUB }}><Icon name="X" size={15} strokeWidth={2.6} /></span>
          </div>
          <div className="flex items-end" style={{ gap: 4, overflow: 'hidden' }}>
            {styles.map((s, i) => (
              <span key={s} className="shrink-0" style={{ padding: '5px 10px', borderRadius: 8, fontSize: [22, 18, 16, 15, 15][i] ?? 15, fontWeight: i < 3 ? 700 : 400, background: i === num(spec, 'style', 3) ? '#ffcc00' : 'transparent', whiteSpace: 'nowrap' }}>{s}</span>
            ))}
          </div>
          <div className="flex [&>*]:min-w-0 [&>*]:flex-1" style={{ gap: 8 }}>
            <div className="flex [&>*]:min-w-0 [&>*]:flex-1 overflow-hidden" style={{ borderRadius: 10, background: '#fff' }}>
              {['Bold', 'Italic', 'Underline', 'Strikethrough'].map((ic, i) => (
                <span key={ic} className="flex items-center justify-center" style={{ height: 40, borderLeft: i ? `0.5px solid ${ISEP}` : undefined, background: on.includes(i) ? '#ffcc00' : undefined }}><Icon name={ic} size={17} strokeWidth={2.4} /></span>
              ))}
            </div>
            <div className="flex [&>*]:min-w-0 [&>*]:flex-1 overflow-hidden" style={{ borderRadius: 10, background: '#fff' }}>
              {['List', 'ListOrdered', 'IndentDecrease', 'IndentIncrease'].map((ic, i) => (
                <span key={ic} className="flex items-center justify-center" style={{ height: 40, borderLeft: i ? `0.5px solid ${ISEP}` : undefined, background: i === 0 ? '#ffcc00' : undefined }}><Icon name={ic} size={17} /></span>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-glass') {
    return (
      <div data-m-root className="relative flex flex-col" style={root(platform, w, { padding: '14px 20px 92px', gap: 8, background: '#fff', borderRadius: 24, overflow: 'hidden' })}>
        <div className="absolute" style={{ left: 0, right: 0, bottom: 0, height: 96, background: AURORA, opacity: 0.85 }} />
        {doc('#000', '#1c1c1e', 17)}
        <div data-m="accessory" role="toolbar" className="absolute flex items-center justify-between" style={{ left: 16, right: 16, bottom: 20, height: 52, padding: '0 8px', borderRadius: 26, ...GLASS }}>
          {['Type', 'ListChecks', 'Table', 'Paperclip', 'PenTool'].map((ic, i) => (
            <span key={ic} className="flex items-center justify-center" style={{ width: 44, height: 40, borderRadius: 20, color: i === num(spec, 'active', 0) ? '#fff' : '#000', background: i === num(spec, 'active', 0) ? accent : undefined }}><Icon name={ic} size={20} /></span>
          ))}
          <span className="flex items-center justify-center" style={{ width: 40, height: 40, borderRadius: 20, background: 'rgba(255,255,255,0.7)' }}><Icon name="Sparkles" size={18} color={accent} /></span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-menu') {
    const sel = str(spec, 'selection');
    return (
      <div data-m-root className="relative flex flex-col" style={root(platform, w, { padding: '80px 20px 20px', gap: 8, background: '#fff', borderRadius: 14 })}>
        <div data-m="menu" className="absolute flex overflow-hidden" style={{ top: 16, left: 20, borderRadius: 20, background: 'rgba(250,250,252,0.9)', backdropFilter: 'blur(20px) saturate(180%)', color: '#000', fontSize: 15, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.9), 0 0 0 0.5px rgba(0,0,0,0.08), 0 8px 24px rgba(0,0,0,0.16)' }}>
          {['Bold', 'Italic', 'Underline'].map((ic, i) => (
            <span key={ic} className="flex items-center justify-center" style={{ width: 44, height: 40, borderLeft: i ? '0.5px solid rgba(60,60,67,0.16)' : undefined }}><Icon name={ic} size={16} strokeWidth={2.4} /></span>
          ))}
          {pipes(spec, 'menu').map((m) => (
            <span key={m} style={{ padding: '0 12px', height: 40, display: 'flex', alignItems: 'center', borderLeft: '0.5px solid rgba(60,60,67,0.16)', whiteSpace: 'nowrap' }}>{m}</span>
          ))}
          <span className="flex items-center justify-center" style={{ width: 32, borderLeft: '0.5px solid rgba(60,60,67,0.16)' }}><Icon name="ChevronRight" size={16} /></span>
        </div>
        <span style={{ fontSize: 24, fontWeight: 700 }}>{heading}</span>
        <p style={{ fontSize: 17, lineHeight: 1.5, margin: 0 }}>
          {para}{' '}
          <span style={{ background: alpha(accent, 0.22), position: 'relative' }}>
            <span className="absolute" style={{ left: -1, top: -4, width: 2, height: 26, background: accent }} />
            {sel}
            <span className="absolute" style={{ right: -1, bottom: -4, width: 2, height: 26, background: accent }} />
          </span>
        </p>
        <ul style={{ margin: 0, paddingLeft: 20, fontSize: 17, lineHeight: 1.6, listStyle: 'disc' }}>
          {bullets.map((b) => <li key={b}>{b}</li>)}
        </ul>
      </div>
    );
  }

  if (kind === 'm3-docs') {
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, w, { background: SURF, color: ON, borderRadius: 16 })}>
        <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 4 }}>
          <span className="flex items-center justify-center" style={{ width: 48, height: 48 }}><Icon name="Check" size={24} color={accent} /></span>
          <span className="flex-1" />
          {['Undo2', 'Redo2', 'Type', 'Plus'].map((ic) => (
            <span key={ic} className="flex items-center justify-center" style={{ width: 44, height: 48, color: ic === 'Type' ? accent : ONV }}><Icon name={ic} size={22} /></span>
          ))}
        </div>
        <div className="flex flex-col" style={{ padding: '8px 20px 20px', gap: 10, background: '#fff', margin: '0 8px', borderRadius: 12 }}>{doc(ON, ONV)}</div>
        <div data-m="format" className="flex flex-col" style={{ marginTop: 12, padding: '0 16px 16px', background: SC, borderTopLeftRadius: 28, borderTopRightRadius: 28 }}>
          <span style={{ width: 32, height: 4, borderRadius: 2, background: OUT, margin: '12px auto' }} />
          <div className="flex" style={{ borderBottom: `1px solid ${OUTV}` }}>
            {['Text', 'Paragraph'].map((t, i) => (
              <span key={t} className="flex flex-1 justify-center" style={{ paddingBottom: 12, fontSize: 14, fontWeight: 500, color: i === 0 ? accent : ONV, boxShadow: i === 0 ? `inset 0 -3px 0 ${accent}` : undefined }}>{t}</span>
            ))}
          </div>
          <div className="flex" style={{ gap: 8, marginTop: 14 }}>
            {['Bold', 'Italic', 'Underline', 'Strikethrough'].map((ic, i) => (
              <span key={ic} className="flex flex-1 items-center justify-center" style={{ height: 48, borderRadius: i === 0 ? 12 : 24, background: i === 0 ? accent : SCHH, color: i === 0 ? '#fff' : ON }}><Icon name={ic} size={20} /></span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'm3-floating') {
    const on = num(spec, 'active', 1);
    return (
      <div data-m-root className="relative flex flex-col" style={root(platform, w, { padding: '20px 20px 100px', gap: 10, background: SURF, color: ON, borderRadius: 28, minHeight: 400 })}>
        {doc(ON, ONV, 16)}
        <div data-m="toolbar" role="toolbar" className="absolute flex items-center" style={{ left: '50%', transform: 'translateX(-50%)', bottom: 20, gap: 4, padding: 8, borderRadius: 32, background: SEC, boxShadow: '0 6px 16px rgba(0,0,0,0.12)' }}>
          {['Bold', 'Italic', 'Underline', 'List', 'Link'].map((ic, i) => (
            <span key={ic} className="flex items-center justify-center" style={{ width: 44, height: 44, borderRadius: i === on ? 14 : 22, background: i === on ? accent : 'transparent', color: i === on ? '#fff' : ONSEC }}><Icon name={ic} size={22} /></span>
          ))}
          <span className="flex items-center justify-center" style={{ width: 56, height: 56, marginLeft: 6, borderRadius: 18, background: PC, color: ONPC }}><Icon name="Sparkles" size={24} /></span>
        </div>
      </div>
    );
  }

  // m3-keep
  const chips = pipes(spec, 'chips');
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#fff8b8', color: ON, borderRadius: 16, overflow: 'hidden' })}>
      <div className="flex flex-col" style={{ padding: '18px 20px', gap: 10 }}>{doc(ON, '#3b3a30', 16)}</div>
      <div data-m="format" className="flex items-center" style={{ padding: '10px 12px', gap: 8, background: 'rgba(0,0,0,0.05)', overflow: 'hidden' }}>
        {chips.map((c, i) => (
          <span key={c} className="inline-flex shrink-0 items-center" style={{ height: 32, padding: '0 12px', gap: 6, borderRadius: 8, fontSize: 14, fontWeight: 500, background: i === num(spec, 'active', 0) ? SEC : 'transparent', color: i === num(spec, 'active', 0) ? ONSEC : ON, boxShadow: i === num(spec, 'active', 0) ? undefined : `inset 0 0 0 1px ${OUT}` }}>
            {i === num(spec, 'active', 0) && <Icon name="Check" size={16} />}
            {c}
          </span>
        ))}
        <span className="flex-1" />
        <Icon name="X" size={22} color={ONV} />
      </div>
    </div>
  );
}

/* ================================================================== */
/* 7. Tag input                                                        */
/* ================================================================== */

/**
 * kinds — web: `suggest` (type-to-add + dropdown with Create), `color` (Linear colour labels + picker), `ai` (AI-suggested tags + limit counter)
 * ios: `ios-tokens` (Mail-style recipient tokens), `ios-tags` (Notes #tags + suggestion row), `ios-glass` (Liquid Glass keywords over photo)
 * m3: `m3-chips` (input chips + suggestion menu), `m3-limit` (max reached error), `m3-expressive` (shape-varied tonal chips)
 */
export function TagInputR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'suggest');
  const accent = accentFor(spec, kind);
  const w = widthFor(spec, kind, 400);
  const tags = pipes(spec, 'tags');
  const colors = list(spec, 'colors');
  const sugg = pipes(spec, 'suggestions');
  const q = str(spec, 'query');
  const max = num(spec, 'max', 0);
  const label = str(spec, 'label');
  const sel = num(spec, 'selected', 0);

  if (kind === 'suggest' || kind === 'color') {
    const color = kind === 'color';
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 16, gap: 8, background: '#fff', borderRadius: 14, boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <span style={{ fontSize: 14, fontWeight: 500, color: '#344054' }}>{label}</span>
        <div data-m="field" className="flex flex-wrap items-center" style={{ minHeight: 42, padding: '6px 8px', gap: 6, borderRadius: 8, border: `1px solid ${accent}`, boxShadow: `0 0 0 4px ${alpha(accent, 0.14)}` }}>
          {tags.map((t, i) => (
            <span key={t} data-m="tag" className="inline-flex items-center" style={{ height: 26, padding: color ? '0 6px 0 8px' : '0 4px 0 8px', gap: 6, borderRadius: color ? 13 : 6, fontSize: 13, fontWeight: 500, color: '#344054', background: color ? '#fff' : '#f2f4f7', boxShadow: color ? `inset 0 0 0 1px ${LINE}` : undefined }}>
              {color && <span style={{ width: 8, height: 8, borderRadius: 4, background: colors[i] ?? accent }} />}
              {t}
              <Icon name="X" size={12} color="#98a2b3" />
            </span>
          ))}
          <span style={{ fontSize: 14, color: INK }}>{q}<Caret color={accent} h={16} /></span>
        </div>
        <div data-m="menu" role="listbox" className="flex flex-col" style={{ padding: 4, borderRadius: 10, background: '#fff', boxShadow: SHADOW_POP }}>
          {sugg.map((s, i) => (
            <div key={s} role="option" aria-selected={i === sel} className="flex items-center" style={{ height: 34, padding: '0 10px', gap: 8, borderRadius: 6, background: i === sel ? '#f2f4f7' : undefined, fontSize: 13.5, color: INK }}>
              {color ? <span style={{ width: 10, height: 10, borderRadius: 5, background: colors[tags.length + i] ?? SUB }} /> : <Icon name="Tag" size={14} color={SUB} />}
              <span className="flex-1 truncate" style={{ whiteSpace: 'nowrap' }}><Hl text={s} q={q} /></span>
              {i === sel && <Icon name="CornerDownLeft" size={13} color={SUB} />}
            </div>
          ))}
          <div className="flex items-center" style={{ height: 34, padding: '0 10px', gap: 8, borderTop: `1px solid ${LINE}`, marginTop: 4, fontSize: 13.5, color: accent }}>
            <Icon name="Plus" size={14} /> Create “{q}”
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ai') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 16, gap: 10, background: '#fff', borderRadius: 14, boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div className="flex items-center justify-between">
          <span style={{ fontSize: 14, fontWeight: 500, color: '#344054' }}>{label}</span>
          <span style={{ fontSize: 12.5, color: tags.length >= max ? ERR : SUB, fontVariantNumeric: 'tabular-nums' }}>{tags.length}/{max}</span>
        </div>
        <div data-m="field" className="flex flex-wrap items-center" style={{ minHeight: 42, padding: '6px 8px', gap: 6, borderRadius: 8, border: `1px solid ${BORDER}` }}>
          {tags.map((t) => (
            <span key={t} className="inline-flex items-center" style={{ height: 26, padding: '0 4px 0 9px', gap: 6, borderRadius: 13, fontSize: 13, fontWeight: 500, color: '#fff', background: INK }}>
              {t}
              <Icon name="X" size={12} color="rgba(255,255,255,0.7)" />
            </span>
          ))}
          <span style={{ fontSize: 14, color: '#98a2b3' }}>{str(spec, 'placeholder')}</span>
        </div>
        <div data-m="suggestions" className="flex flex-wrap items-center" style={{ gap: 6 }}>
          <span className="inline-flex items-center" style={{ gap: 4, fontSize: 12.5, fontWeight: 600, color: accent }}><Icon name="Sparkles" size={13} /> Suggested</span>
          {sugg.map((s) => (
            <span key={s} className="inline-flex items-center" style={{ height: 26, padding: '0 9px', gap: 4, borderRadius: 13, fontSize: 13, color: accent, border: `1px dashed ${alpha(accent, 0.5)}`, background: alpha(accent, 0.05) }}>
              <Icon name="Plus" size={12} /> {s}
            </span>
          ))}
        </div>
        <span style={{ fontSize: 12, color: SUB }}>{str(spec, 'hint')}</span>
      </div>
    );
  }

  if (kind === 'ios-tokens') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#fff', borderRadius: 14, overflow: 'hidden' })}>
        <IosNav left="Cancel" title={str(spec, 'title')} right="" accent={accent} />
        <div data-m="field" className="flex flex-wrap items-center" style={{ padding: '10px 16px', gap: 6, borderBottom: `0.5px solid ${ISEP}`, fontSize: 17 }}>
          <span style={{ color: ISUB }}>{label}</span>
          {tags.map((t, i) => (
            <span key={t} data-m="token" style={{ padding: '2px 6px', borderRadius: 5, color: i === tags.length - 1 && bool(spec, 'lastSelected') ? '#fff' : accent, background: i === tags.length - 1 && bool(spec, 'lastSelected') ? accent : 'transparent' }}>{t},</span>
          ))}
          <span>{q}<Caret color={accent} h={20} /></span>
          <span className="flex-1" />
          <Icon name="CirclePlus" size={22} color={accent} />
        </div>
        <div role="listbox" className="flex flex-col">
          {sugg.map((s, i) => {
            const [name, mail] = s.split('/').map((x) => x.trim());
            return (
              <div key={s} className="relative flex items-center" style={{ minHeight: 56, padding: '0 16px', gap: 12 }}>
                <Avatar name={name} size={36} i={i + 2} />
                <span className="flex min-w-0 flex-col">
                  <span style={{ fontSize: 17, fontWeight: 600 }}><Hl text={name} q={q} /></span>
                  <span className="truncate" style={{ fontSize: 15, color: ISUB, whiteSpace: 'nowrap' }}>{mail}</span>
                </span>
                <span className="absolute" style={{ left: 64, right: 0, bottom: 0, height: 0.5, background: ISEP }} />
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (kind === 'ios-tags') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#fff', borderRadius: 14, overflow: 'hidden' })}>
        <div className="flex flex-col" style={{ padding: '16px 20px', gap: 8 }}>
          <span style={{ fontSize: 24, fontWeight: 700 }}>{str(spec, 'title')}</span>
          <p style={{ fontSize: 17, lineHeight: 1.45, margin: 0 }}>
            {str(spec, 'body')}{' '}
            {tags.map((t) => (
              <span key={t} data-m="tag" style={{ color: '#ff9f0a', fontWeight: 500 }}>#{t} </span>
            ))}
            <span style={{ color: '#ff9f0a', fontWeight: 500 }}>#{q}</span>
            <Caret color="#ff9f0a" h={20} />
          </p>
        </div>
        <div data-m="suggestions" className="flex [&>*]:min-w-0 [&>*]:flex-1" style={{ background: '#d1d3d9', padding: '8px 4px' }}>
          {sugg.map((s, i) => (
            <span key={s} className="flex items-center justify-center truncate" style={{ height: 36, fontSize: 16, borderLeft: i ? '1px solid rgba(0,0,0,0.12)' : undefined, whiteSpace: 'nowrap' }}>#{s}</span>
          ))}
        </div>
        <div className="flex flex-wrap" style={{ padding: '12px 16px 16px', gap: 8, background: IBG }}>
          <span style={{ width: '100%', fontSize: 13, color: ISUB, textTransform: 'uppercase' }}>All tags</span>
          {pipes(spec, 'all').map((t, i) => (
            <span key={t} style={{ height: 32, padding: '0 12px', display: 'inline-flex', alignItems: 'center', borderRadius: 16, fontSize: 15, background: i === sel ? '#ff9f0a' : '#fff', color: i === sel ? '#fff' : '#000' }}>#{t}</span>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'ios-glass') {
    return (
      <div data-m-root className="relative flex flex-col justify-end" style={root(platform, w, { height: 420, padding: 14, gap: 10, borderRadius: 24, overflow: 'hidden', background: 'linear-gradient(160deg, #f6d365 0%, #fda085 40%, #5b5bd6 100%)' })}>
        <svg className="absolute" style={{ left: 0, top: 60, opacity: 0.55 }} width="100%" height={160} viewBox="0 0 360 160" preserveAspectRatio="none" aria-hidden>
          <path d="M0 120 L60 60 L110 100 L170 30 L230 90 L290 50 L360 110 L360 160 L0 160Z" fill="#2b2d6e" />
        </svg>
        <div data-m="sheet" className="relative flex flex-col" style={{ padding: 16, gap: 12, borderRadius: 26, ...GLASS }}>
          <span style={{ fontSize: 17, fontWeight: 600 }}>{label}</span>
          <div data-m="field" className="flex flex-wrap items-center" style={{ gap: 8 }}>
            {tags.map((t) => (
              <span key={t} className="inline-flex items-center" style={{ height: 32, padding: '0 8px 0 12px', gap: 6, borderRadius: 16, fontSize: 15, background: 'rgba(255,255,255,0.7)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.8)' }}>
                {t}
                <Icon name="CircleX" size={16} color="rgba(60,60,67,0.45)" fill="rgba(60,60,67,0.12)" />
              </span>
            ))}
            <span className="inline-flex items-center" style={{ height: 32, padding: '0 12px', borderRadius: 16, fontSize: 15, background: 'rgba(255,255,255,0.35)', boxShadow: `inset 0 0 0 1.5px ${accent}` }}>{q}<Caret color={accent} h={18} /></span>
          </div>
          <div className="flex flex-wrap" style={{ gap: 8 }}>
            {sugg.map((s) => (
              <span key={s} className="inline-flex items-center" style={{ height: 30, padding: '0 12px', gap: 4, borderRadius: 15, fontSize: 14, color: accent, background: 'rgba(255,255,255,0.4)' }}><Icon name="Plus" size={13} strokeWidth={2.6} />{s}</span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'm3-chips' || kind === 'm3-limit') {
    const limit = kind === 'm3-limit';
    const over = limit && tags.length >= max;
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 16, gap: 8, background: SURF, color: ON, borderRadius: 16 })}>
        <div data-m="field" className="relative flex flex-wrap items-center" style={{ minHeight: 56, padding: '12px 12px', gap: 8, borderRadius: 4, boxShadow: `inset 0 0 0 2px ${over ? MERR : accent}` }}>
          <span className="absolute" style={{ top: -8, left: 12, padding: '0 4px', fontSize: 12, background: SURF, color: over ? MERR : accent }}>{label}</span>
          {tags.map((t) => (
            <span key={t} data-m="chip" className="inline-flex items-center" style={{ height: 32, padding: '0 8px 0 12px', gap: 8, borderRadius: 8, boxShadow: `inset 0 0 0 1px ${OUTV}`, fontSize: 14, fontWeight: 500, color: ONV }}>
              {t}
              <Icon name="X" size={16} />
            </span>
          ))}
          {!over && <span style={{ fontSize: 16 }}>{q}<Caret color={accent} h={20} /></span>}
        </div>
        <div className="flex justify-between" style={{ padding: '0 16px', fontSize: 12, color: over ? MERR : ONV }}>
          <span>{str(spec, 'support')}</span>
          {max > 0 && <span>{tags.length}/{max}</span>}
        </div>
        {!limit ? (
          <div data-m="menu" role="listbox" className="flex flex-col" style={{ padding: '8px 0', borderRadius: 16, background: SC, boxShadow: '0 2px 6px rgba(0,0,0,0.15)' }}>
            {sugg.map((s, i) => (
              <div key={s} className="flex items-center" style={{ height: 48, padding: '0 16px', gap: 12, fontSize: 16, background: i === sel ? alpha(ON, 0.08) : undefined }}>
                <Icon name="Tag" size={20} color={ONV} />
                <Hl text={s} q={q} />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap" style={{ gap: 8, marginTop: 8 }}>
            {sugg.map((s) => (
              <span key={s} style={{ height: 32, padding: '0 16px', display: 'inline-flex', alignItems: 'center', borderRadius: 8, fontSize: 14, fontWeight: 500, color: alpha(ON, 0.38), boxShadow: `inset 0 0 0 1px ${alpha(ON, 0.12)}` }}>{s}</span>
            ))}
          </div>
        )}
      </div>
    );
  }

  // m3-expressive
  const tones = ['#eaddff', '#ffd8e4', '#c2e7ff', '#c4eed0', '#ffdcbe'];
  const inks = ['#21005d', '#31111d', '#001d35', '#072711', '#2f1500'];
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 20, gap: 14, background: SURF, color: ON, borderRadius: 28 })}>
      <span style={{ fontSize: 28, fontWeight: 500, letterSpacing: -0.2, lineHeight: 1.2 }}>{str(spec, 'title')}</span>
      <span style={{ fontSize: 15, color: ONV }}>{str(spec, 'support')}</span>
      <div data-m="field" className="flex flex-wrap" style={{ gap: 8 }}>
        {tags.map((t, i) => (
          <span key={t} data-m="chip" className="inline-flex items-center" style={{ height: 44, padding: '0 10px 0 16px', gap: 8, borderRadius: i % 2 ? 14 : 22, fontSize: 16, fontWeight: 500, background: tones[i % tones.length], color: inks[i % inks.length] }}>
            {t}
            <Icon name="X" size={18} />
          </span>
        ))}
      </div>
      <div className="flex items-center" style={{ height: 56, padding: '0 8px 0 20px', gap: 8, borderRadius: 28, background: SCHH }}>
        <span className="flex-1" style={{ fontSize: 16 }}>{q}<Caret color={accent} h={20} /></span>
        <span className="flex items-center justify-center" style={{ width: 40, height: 40, borderRadius: 20, background: accent, color: '#fff' }}><Icon name="Plus" size={22} /></span>
      </div>
      <div className="flex flex-wrap" style={{ gap: 8 }}>
        {sugg.map((s) => (
          <span key={s} style={{ height: 36, padding: '0 14px', display: 'inline-flex', alignItems: 'center', borderRadius: 18, fontSize: 14, fontWeight: 500, color: ONV, boxShadow: `inset 0 0 0 1px ${OUTV}` }}>{s}</span>
        ))}
      </div>
    </div>
  );
}

/* ================================================================== */
/* 8. Card input                                                       */
/* ================================================================== */

/** Neutral text badge for a detected card network (no trademarked artwork). */
function BrandBadge({ brand, dim }: { brand: string; dim?: boolean }) {
  const c = brand === 'Visa' ? '#1a1f71' : brand === 'Mastercard' ? '#eb001b' : brand === 'Amex' ? '#2e77bc' : '#475467';
  return (
    <span className="inline-flex shrink-0 items-center justify-center" style={{ height: 22, minWidth: 34, padding: '0 5px', borderRadius: 4, fontSize: 9.5, fontWeight: 800, letterSpacing: 0.3, color: c, background: '#fff', boxShadow: `inset 0 0 0 1px ${LINE}`, opacity: dim ? 0.35 : 1, textTransform: 'uppercase' }}>
      {brand}
    </span>
  );
}

function PayButtons({ h = 44, radius = 8, glass }: { h?: number; radius?: number; glass?: boolean }) {
  return (
    <div data-m="wallets" className="flex [&>*]:min-w-0 [&>*]:flex-1" style={{ gap: 8 }}>
      <span className="flex items-center justify-center" style={{ height: h, borderRadius: radius, background: '#000', color: '#fff', gap: 3, fontSize: 18, fontWeight: 600, boxShadow: glass ? 'inset 0 1px 0 rgba(255,255,255,0.25)' : undefined }}>
        <span style={{ marginTop: -3 }}><Icon name="Apple" size={18} /></span>Pay
      </span>
      <span className="flex items-center justify-center" style={{ height: h, borderRadius: radius, background: '#fff', color: '#3c4043', gap: 5, fontSize: 18, fontWeight: 500, boxShadow: 'inset 0 0 0 1px #dadce0' }}>
        <Icon name="Google" size={18} />Pay
      </span>
    </div>
  );
}

/**
 * kinds — web: `stripe` (wallets + divider + stacked card element), `inline` (single-line number|MM/YY|CVC|ZIP), `preview` (mesh-gradient live card + fields)
 * ios: `ios-form` (Apple Pay + grouped card rows + Scan card), `ios-add` (Wallet-style add card with preview), `ios-glass` (Liquid Glass checkout sheet)
 * m3: `m3-form` (Google Pay + outlined fields), `m3-error` (error states), `m3-expressive` (tonal card preview + big round fields)
 */
export function CardInputR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'stripe');
  const accent = accentFor(spec, kind, '#635bff');
  const w = widthFor(spec, kind, 400);
  const number = str(spec, 'number');
  const expiry = str(spec, 'expiry');
  const cvc = str(spec, 'cvc');
  const postal = str(spec, 'postal');
  const brand = str(spec, 'brand', 'Visa');
  const name = str(spec, 'name');
  const amount = str(spec, 'amount');
  const focus = str(spec, 'focus');
  const errField = str(spec, 'errorField');
  const errMsg = str(spec, 'error');

  if (kind === 'stripe') {
    const cell = (v: string, ph: string, f: string, extra: CSSProperties = {}) => (
      <span className="flex min-w-0 items-center truncate" style={{ height: 44, padding: '0 12px', fontSize: 15, color: v ? '#30313d' : '#87909f', whiteSpace: 'nowrap', ...extra }}>
        {v || ph}
        {focus === f && <Caret color={accent} />}
      </span>
    );
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 20, gap: 14, background: '#fff', borderRadius: 14, boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <PayButtons />
        <div className="flex items-center" style={{ gap: 10, fontSize: 13, color: SUB }}>
          <span className="flex-1" style={{ height: 1, background: LINE }} />
          Or pay with card
          <span className="flex-1" style={{ height: 1, background: LINE }} />
        </div>
        <div className="flex flex-col" style={{ gap: 6 }}>
          <span style={{ fontSize: 14, fontWeight: 500, color: '#30313d' }}>Card information</span>
          <div data-m="card" className="flex flex-col" style={{ borderRadius: 8, boxShadow: `0 0 0 1px #e0e0e6, 0 2px 4px rgba(0,0,0,0.04)${focus ? `, 0 0 0 4px ${alpha(accent, 0.18)}` : ''}` }}>
            <div className="flex items-center" style={{ paddingRight: 10, borderBottom: '1px solid #e0e0e6', boxShadow: focus === 'number' ? `inset 0 0 0 1.5px ${accent}` : undefined, borderRadius: '8px 8px 0 0' }}>
              {cell(number, '1234 1234 1234 1234', 'number', { flex: 1 })}
              <span className="flex" style={{ gap: 4 }}>
                {['Visa', 'Mastercard', 'Amex'].map((b) => <BrandBadge key={b} brand={b} dim={b !== brand} />)}
              </span>
            </div>
            <div className="flex [&>*]:min-w-0 [&>*]:flex-1">
              {cell(expiry, 'MM / YY', 'expiry', { borderRight: '1px solid #e0e0e6' })}
              <span className="flex items-center" style={{ paddingRight: 10 }}>
                {cell(cvc, 'CVC', 'cvc', { flex: 1 })}
                <Icon name="CreditCard" size={18} color="#87909f" />
              </span>
            </div>
          </div>
        </div>
        <div className="flex flex-col" style={{ gap: 6 }}>
          <span style={{ fontSize: 14, fontWeight: 500, color: '#30313d' }}>Country or region</span>
          <div className="flex flex-col" style={{ borderRadius: 8, boxShadow: '0 0 0 1px #e0e0e6' }}>
            <span className="flex items-center justify-between" style={{ height: 44, padding: '0 12px', fontSize: 15, color: '#30313d', borderBottom: '1px solid #e0e0e6' }}>{str(spec, 'country')} <Icon name="ChevronDown" size={16} color="#87909f" /></span>
            {cell(postal, 'ZIP', 'postal')}
          </div>
        </div>
        <span className="flex items-center justify-center" style={{ height: 46, gap: 8, borderRadius: 8, background: accent, color: '#fff', fontSize: 16, fontWeight: 600 }}><Icon name="Lock" size={15} /> Pay {amount}</span>
      </div>
    );
  }

  if (kind === 'inline') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 16, gap: 8, background: '#fff', borderRadius: 14, boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <span style={{ fontSize: 14, fontWeight: 500, color: '#344054' }}>{str(spec, 'label')}</span>
        <div data-m="card" className="flex items-center" style={{ height: 44, padding: '0 12px', gap: 10, borderRadius: 8, border: `1px solid ${errField ? '#fda29b' : accent}`, boxShadow: `0 0 0 4px ${alpha(errField ? ERR : accent, 0.14)}` }}>
          <BrandBadge brand={brand} />
          <span className="min-w-0 flex-1 truncate" style={{ fontSize: 15, color: INK, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{focus === 'number' ? number : `•••• ${number.slice(-4)}`}{focus === 'number' && <Caret color={accent} />}</span>
          <span style={{ fontSize: 15, color: expiry ? (errField === 'expiry' ? ERR : INK) : '#98a2b3', fontVariantNumeric: 'tabular-nums' }}>{expiry || 'MM/YY'}{focus === 'expiry' && <Caret color={accent} />}</span>
          <span style={{ fontSize: 15, color: cvc ? INK : '#98a2b3', width: 34 }}>{cvc || 'CVC'}{focus === 'cvc' && <Caret color={accent} />}</span>
          <span style={{ fontSize: 15, color: postal ? INK : '#98a2b3', width: 46 }}>{postal || 'ZIP'}{focus === 'postal' && <Caret color={accent} />}</span>
        </div>
        {errMsg ? <span className="flex items-center" style={{ gap: 6, fontSize: 13, color: ERR }}><Icon name="CircleAlert" size={14} /> {errMsg}</span> : <span style={{ fontSize: 13, color: SUB }}>{str(spec, 'hint')}</span>}
        <div className="flex items-center" style={{ gap: 8, marginTop: 6, fontSize: 12.5, color: SUB }}>
          <Icon name="ShieldCheck" size={14} color={OK} /> {str(spec, 'trust')}
        </div>
      </div>
    );
  }

  if (kind === 'preview' || kind === 'ios-add' || kind === 'm3-expressive') {
    const isIos = kind === 'ios-add';
    const isM3 = kind === 'm3-expressive';
    const bg = isM3
      ? `radial-gradient(120% 120% at 0% 0%, ${PC} 0%, transparent 60%), radial-gradient(100% 100% at 100% 100%, #ffd8e4 0%, transparent 60%), ${SEC}`
      : str(spec, 'cardBg', 'radial-gradient(120% 120% at 0% 0%, #7c3aed 0%, transparent 55%), radial-gradient(100% 100% at 100% 0%, #ec4899 0%, transparent 55%), radial-gradient(120% 120% at 60% 100%, #0ea5e9 0%, transparent 60%), #1e1b4b');
    const ink = isM3 ? ONPC : '#fff';
    const card = (
      <div data-m="preview" className="relative flex flex-col justify-between" style={{ height: isM3 ? 196 : 200, padding: 20, borderRadius: isM3 ? 28 : isIos ? 14 : 16, background: bg, color: ink, boxShadow: isM3 ? undefined : '0 18px 40px -12px rgba(30,27,75,0.55), inset 0 1px 0 rgba(255,255,255,0.25)', overflow: 'hidden' }}>
        <div className="flex items-start justify-between">
          <span style={{ fontSize: 15, fontWeight: 700, letterSpacing: 0.2 }}>{str(spec, 'issuer')}</span>
          <Icon name="Nfc" size={22} />
        </div>
        <span style={{ width: 40, height: 30, borderRadius: 6, background: 'linear-gradient(135deg,#f5d77a,#c9a443)', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.15)' }} />
        <span style={{ fontSize: 20, letterSpacing: 2, fontVariantNumeric: 'tabular-nums', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>{number}</span>
        <div className="flex items-end justify-between">
          <span className="flex flex-col" style={{ gap: 1 }}>
            <span style={{ fontSize: 10, opacity: 0.7, textTransform: 'uppercase', letterSpacing: 0.6 }}>Card holder</span>
            <span style={{ fontSize: 14, fontWeight: 600, textTransform: 'uppercase' }}>{name}</span>
          </span>
          <span className="flex flex-col items-end" style={{ gap: 1 }}>
            <span style={{ fontSize: 10, opacity: 0.7, textTransform: 'uppercase', letterSpacing: 0.6 }}>Expires</span>
            <span style={{ fontSize: 14, fontWeight: 600 }}>{expiry || 'MM/YY'}</span>
          </span>
          <span style={{ fontSize: 18, fontWeight: 800, fontStyle: 'italic' }}>{brand}</span>
        </div>
      </div>
    );
    if (isIos) {
      return (
        <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '0 16px 24px', gap: 18, background: IBG, borderRadius: 14 })}>
          <IosNav left="Cancel" title="Card Details" right="Next" accent={accent} />
          {card}
          <IosGroup footer={str(spec, 'footer')}>
            {[['Name', name, ''], ['Card Number', number, 'number'], ['Expiry', expiry, 'expiry'], ['Security Code', cvc, 'cvc']].map(([k, v, f], i) => (
              <IosRow key={k} last={i === 3}>
                <span style={{ width: 120 }}>{k}</span>
                <span className="min-w-0 flex-1 truncate" style={{ color: v ? '#000' : 'rgba(60,60,67,0.3)', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>{v || 'Required'}{focus === f && <Caret color={accent} h={20} />}</span>
              </IosRow>
            ))}
          </IosGroup>
        </div>
      );
    }
    if (isM3) {
      return (
        <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 16, gap: 14, background: SURF, color: ON, borderRadius: 28 })}>
          <span style={{ fontSize: 28, fontWeight: 500, padding: '4px 4px 0' }}>{str(spec, 'title')}</span>
          {card}
          {[['Card number', number, 'number', 'CreditCard'], ['MM/YY', expiry, 'expiry', 'CalendarDays'], ['CVC', cvc, 'cvc', 'Lock']].map(([k, v, f, ic]) => (
            <div key={k} className="flex items-center" style={{ height: 60, padding: '0 20px', gap: 14, borderRadius: 30, background: focus === f ? '#fff' : SCHH, boxShadow: focus === f ? `inset 0 0 0 2px ${accent}` : undefined }}>
              <Icon name={ic} size={22} color={focus === f ? accent : ONV} />
              <span className="flex flex-col">
                <span style={{ fontSize: 12, color: focus === f ? accent : ONV }}>{k}</span>
                <span style={{ fontSize: 17, fontVariantNumeric: 'tabular-nums' }}>{v}{focus === f && <Caret color={accent} h={20} />}</span>
              </span>
            </div>
          ))}
          <span className="flex items-center justify-center" style={{ height: 56, borderRadius: 28, background: accent, color: '#fff', fontSize: 16, fontWeight: 500 }}>Add card</span>
        </div>
      );
    }
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 20, gap: 14, background: '#fff', borderRadius: 18, boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        {card}
        <WebField label="Card number" value={number} focus={focus === 'number'} accent={accent} leading={<BrandBadge brand={brand} />} />
        <div className="flex [&>*]:min-w-0 [&>*]:flex-1" style={{ gap: 12 }}>
          <WebField label="Expiry" value={expiry} placeholder="MM / YY" focus={focus === 'expiry'} accent={accent} />
          <WebField label="CVC" value={cvc} placeholder="123" focus={focus === 'cvc'} accent={accent} trailing={<Icon name="CircleHelp" size={15} color="#98a2b3" />} />
        </div>
      </div>
    );
  }

  if (kind === 'ios-form' || kind === 'ios-glass') {
    const glass = kind === 'ios-glass';
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: glass ? 12 : '0 16px 24px', gap: 16, background: glass ? AURORA : IBG, borderRadius: glass ? 32 : 14 })}>
        {glass ? (
          <div className="flex items-center justify-between" style={{ padding: '6px 6px 0' }}>
            <span className="flex items-center justify-center" style={{ width: 40, height: 40, borderRadius: 20, ...GLASS }}><Icon name="X" size={18} strokeWidth={2.4} /></span>
            <span style={{ fontSize: 17, fontWeight: 600 }}>{str(spec, 'title')}</span>
            <span style={{ width: 40 }} />
          </div>
        ) : (
          <IosNav back="Bag" title={str(spec, 'title')} accent={accent} />
        )}
        <span className="flex items-center justify-center" style={{ height: 50, borderRadius: glass ? 25 : 12, background: '#000', color: '#fff', gap: 4, fontSize: 20, fontWeight: 600, boxShadow: glass ? 'inset 0 1px 0 rgba(255,255,255,0.3), 0 8px 20px rgba(0,0,0,0.2)' : undefined }}>
          <span style={{ marginTop: -3 }}><Icon name="Apple" size={20} /></span>Pay
        </span>
        <span style={{ textAlign: 'center', fontSize: 13, color: ISUB }}>or pay with card</span>
        <IosGroup header={glass ? undefined : 'Card'} glass={glass} footer={errMsg || undefined} footerColor={IRED}>
          <IosRow>
            <span className="min-w-0 flex-1 truncate" style={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>{number}{focus === 'number' && <Caret color={accent} h={20} />}</span>
            <BrandBadge brand={brand} />
          </IosRow>
          <div className="flex [&>*]:min-w-0 [&>*]:flex-1">
            <IosRow inset={0}><span style={{ color: expiry ? (errField === 'expiry' ? IRED : '#000') : 'rgba(60,60,67,0.3)' }}>{expiry || 'MM/YY'}</span></IosRow>
            <IosRow inset={0}><span style={{ color: cvc ? '#000' : 'rgba(60,60,67,0.3)', borderLeft: `0.5px solid ${ISEP}`, paddingLeft: 16, marginLeft: -16 }}>{cvc || 'CVC'}{focus === 'cvc' && <Caret color={accent} h={20} />}</span></IosRow>
          </div>
          <IosRow last><span style={{ color: postal ? '#000' : 'rgba(60,60,67,0.3)' }}>{postal || 'Postcode'}</span></IosRow>
        </IosGroup>
        {!glass && (
          <IosGroup>
            <IosRow last>
              <Icon name="Camera" size={20} color={accent} />
              <span style={{ color: accent }}>Scan Card</span>
            </IosRow>
          </IosGroup>
        )}
        <span className="flex items-center justify-center" style={{ height: 50, borderRadius: glass ? 25 : 12, background: accent, color: '#fff', fontSize: 17, fontWeight: 600, boxShadow: glass ? 'inset 0 1px 0 rgba(255,255,255,0.4)' : undefined }}>Pay {amount}</span>
      </div>
    );
  }

  // m3-form · m3-error
  const err = kind === 'm3-error';
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 16, gap: 14, background: SURF, color: ON, borderRadius: 16, ['--m3-bg' as string]: SURF })}>
      {!err && (
        <>
          <span className="flex items-center justify-center" style={{ height: 48, borderRadius: 24, background: '#000', color: '#fff', gap: 6, fontSize: 17, fontWeight: 500 }}>
            <Icon name="Google" size={20} />Pay
          </span>
          <div className="flex items-center" style={{ gap: 12, fontSize: 14, color: ONV }}>
            <span className="flex-1" style={{ height: 1, background: OUTV }} /> or <span className="flex-1" style={{ height: 1, background: OUTV }} />
          </div>
        </>
      )}
      {err && <span style={{ fontSize: 22 }}>{str(spec, 'title')}</span>}
      <M3Field label="Card number" value={number} focus={focus === 'number'} error={errField === 'number'} support={errField === 'number' ? errMsg : undefined} color={accent} leading={<Icon name="CreditCard" size={22} color={errField === 'number' ? MERR : ONV} />} trailing={errField === 'number' ? <Icon name="CircleAlert" size={22} color={MERR} /> : <BrandBadge brand={brand} />} />
      <div className="flex [&>*]:min-w-0 [&>*]:flex-1" style={{ gap: 12 }}>
        <M3Field label="MM/YY" value={expiry} focus={focus === 'expiry'} error={errField === 'expiry'} support={errField === 'expiry' ? errMsg : undefined} color={accent} />
        <M3Field label="CVC" value={cvc} focus={focus === 'cvc'} error={errField === 'cvc'} support={errField === 'cvc' ? errMsg : '3 digits on back'} color={accent} />
      </div>
      <M3Field label="Postcode" value={postal} focus={focus === 'postal'} color={accent} />
      <span className="flex items-center justify-center" style={{ height: 48, borderRadius: 24, background: err ? alpha(ON, 0.12) : accent, color: err ? alpha(ON, 0.38) : '#fff', fontSize: 14, fontWeight: 500 }}>Pay {amount}</span>
    </div>
  );
}

/* ================================================================== */
/* 9. Passcode keypad                                                  */
/* ================================================================== */

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];
const LETTERS: Record<string, string> = { '2': 'ABC', '3': 'DEF', '4': 'GHI', '5': 'JKL', '6': 'MNO', '7': 'PQRS', '8': 'TUV', '9': 'WXYZ', '0': '+' };

/**
 * kinds — web: `pos` (amount + keys + Charge), `kiosk` (dark PIN boxes, large keys), `glass` (glassy dark transfer keypad over aurora)
 * ios: `ios-passcode` (Liquid Glass lock screen keypad), `ios-setup` (Set Passcode + system number pad), `ios-error` (incorrect passcode state)
 * m3: `m3-pin` (Android lock PIN pad), `m3-expressive` (shape-morph tonal keys), `m3-amount` (send-money keypad)
 */
export function KeypadR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'pos');
  const accent = accentFor(spec, kind, '#12b76a');
  const w = widthFor(spec, kind, 340);
  const len = num(spec, 'length', 6);
  const filled = num(spec, 'filled', 2);
  const title = str(spec, 'title');
  const sub = str(spec, 'subtitle');
  const amount = str(spec, 'amount');
  const pressed = str(spec, 'pressed');

  if (kind === 'pos' || kind === 'glass' || kind === 'm3-amount') {
    const dark = kind === 'glass';
    const m3 = kind === 'm3-amount';
    const keys = m3 || kind === 'pos' ? ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'] : KEYS;
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 20, gap: 14, borderRadius: m3 ? 28 : 20, background: dark ? AURORA_DARK : m3 ? SURF : '#fff', color: dark ? '#fff' : m3 ? ON : INK, boxShadow: dark || m3 ? undefined : `0 0 0 1px ${LINE}, ${shadow(spec)}` })}>
        <div className="flex items-center justify-between">
          <span className="flex items-center" style={{ gap: 8, fontSize: 14, fontWeight: 500, color: dark ? 'rgba(255,255,255,0.7)' : m3 ? ONV : SUB }}>
            {str(spec, 'to') && <Avatar name={str(spec, 'to')} size={28} i={5} />}
            {title}
          </span>
          {kind === 'pos' && <span style={{ fontSize: 13, color: SUB }}>{sub}</span>}
        </div>
        <div data-m="amount" className="flex flex-col items-center" style={{ gap: 4, padding: '8px 0' }}>
          <span style={{ fontSize: m3 ? 56 : 48, fontWeight: m3 ? 400 : 700, letterSpacing: -1.5, fontVariantNumeric: 'tabular-nums' }}>{amount}</span>
          <span style={{ fontSize: 13, color: dark ? 'rgba(255,255,255,0.6)' : m3 ? ONV : SUB }}>{dark || m3 ? sub : str(spec, 'note')}</span>
        </div>
        <div data-m="keys" className="flex flex-wrap [&>*]:shrink-0 [&>*]:grow [&>*]:basis-[29%]" style={{ gap: dark ? 10 : m3 ? 8 : 6 }}>
          {keys.map((k, i) => (
            <span
              key={i}
              className="flex items-center justify-center"
              style={{
                height: m3 ? 64 : 56,
                borderRadius: m3 ? (k === pressed ? 16 : 32) : dark ? 16 : 10,
                fontSize: k === '⌫' ? 0 : 26,
                fontWeight: m3 ? 400 : 500,
                ...(dark ? GLASS_DARK : {}),
                background: k === pressed ? (m3 ? accent : dark ? 'rgba(255,255,255,0.28)' : '#f2f4f7') : dark ? GLASS_DARK.background : m3 ? (k === '⌫' ? SEC : SC) : '#f9fafb',
                color: k === pressed && m3 ? '#fff' : undefined,
              }}
            >
              {k === '⌫' ? <Icon name="Delete" size={24} /> : k}
            </span>
          ))}
        </div>
        <span className="flex items-center justify-center" style={{ height: m3 ? 56 : 52, borderRadius: m3 ? 28 : dark ? 16 : 12, background: accent, color: dark ? '#0b0b12' : '#fff', fontSize: 17, fontWeight: 600 }}>{str(spec, 'cta')}</span>
      </div>
    );
  }

  if (kind === 'kiosk') {
    return (
      <div data-m-root className="flex flex-col items-center" style={root(platform, w, { padding: '28px 24px', gap: 20, borderRadius: 20, background: '#0c111d', color: '#fff' })}>
        <span className="flex items-center justify-center" style={{ width: 52, height: 52, borderRadius: 16, background: alpha(accent, 0.15), color: accent }}><Icon name="LockKeyhole" size={26} /></span>
        <div className="flex flex-col items-center" style={{ gap: 4, textAlign: 'center' }}>
          <span style={{ fontSize: 22, fontWeight: 600 }}>{title}</span>
          <span style={{ fontSize: 14, color: '#98a2b3' }}>{sub}</span>
        </div>
        <div data-m="dots" className="flex" style={{ gap: 8 }}>
          {Array.from({ length: len }, (_, i) => (
            <span key={i} className="flex items-center justify-center" style={{ width: Math.min(52, Math.floor((w - 48 - 8 * (len - 1)) / len)), height: 56, borderRadius: 12, background: '#161b26', boxShadow: `inset 0 0 0 ${i === filled ? 2 : 1}px ${i === filled ? accent : '#333741'}`, fontSize: 26 }}>
              {i < filled ? '•' : i === filled ? <Caret color={accent} h={26} /> : ''}
            </span>
          ))}
        </div>
        <div data-m="keys" className="flex flex-wrap [&>*]:shrink-0 [&>*]:grow [&>*]:basis-[29%]" style={{ gap: 10, width: '100%' }}>
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Clear', '0', '⌫'].map((k) => (
            <span key={k} className="flex items-center justify-center" style={{ height: 64, borderRadius: 14, background: k === pressed ? accent : '#161b26', color: k === pressed ? '#0c111d' : '#fff', fontSize: k.length > 1 ? 15 : 28, fontWeight: 500, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06), 0 2px 0 #000' }}>
              {k === '⌫' ? <Icon name="Delete" size={26} /> : k}
            </span>
          ))}
        </div>
        <span style={{ fontSize: 13, color: '#98a2b3' }}>{str(spec, 'note')}</span>
      </div>
    );
  }

  if (kind === 'ios-passcode' || kind === 'ios-error') {
    const error = kind === 'ios-error';
    return (
      <div data-m-root className="flex flex-col items-center" style={root(platform, w, { padding: '44px 28px 28px', gap: 28, borderRadius: 32, color: '#fff', background: str(spec, 'wallpaper', 'linear-gradient(170deg, #1d2b64 0%, #6a3093 55%, #f8cdda 120%)') })}>
        <div className="flex flex-col items-center" style={{ gap: 16 }}>
          {error ? <span style={{ fontSize: 20 }}>{title}</span> : <Icon name="Lock" size={22} />}
          {!error && <span style={{ fontSize: 20 }}>{title}</span>}
          <div data-m="dots" className="flex" style={{ gap: 22, transform: error ? 'translateX(-6px)' : undefined }}>
            {Array.from({ length: len }, (_, i) => (
              <span key={i} style={{ width: 13, height: 13, borderRadius: 7, border: `1.5px solid ${error ? '#ff6961' : '#fff'}`, background: i < filled ? (error ? '#ff6961' : '#fff') : 'transparent' }} />
            ))}
          </div>
          {sub && <span style={{ fontSize: 15, color: error ? '#ffd1cf' : 'rgba(255,255,255,0.8)' }}>{sub}</span>}
        </div>
        <div data-m="keys" className="flex flex-wrap" style={{ width: 286, columnGap: 26, rowGap: 16 }}>
          {KEYS.map((k, i) =>
            k === '' || k === '⌫' ? (
              <span key={i} style={{ width: 78, height: 78 }} />
            ) : (
              <span key={i} className="flex flex-col items-center justify-center" style={{ width: 78, height: 78, borderRadius: 39, ...(k === pressed ? { background: 'rgba(255,255,255,0.75)', color: '#000' } : { background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(20px) saturate(180%)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.35)' }) }}>
                <span style={{ fontSize: 34, fontWeight: 400, lineHeight: 1 }}>{k}</span>
                {LETTERS[k] && <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: 2, marginTop: 2 }}>{LETTERS[k]}</span>}
              </span>
            ),
          )}
        </div>
        <div className="flex w-full justify-between" style={{ fontSize: 17, padding: '0 14px' }}>
          <span>Emergency</span>
          <span>{filled > 0 ? 'Delete' : 'Cancel'}</span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-setup') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: IBG, borderRadius: 14, overflow: 'hidden' })}>
        <IosNav left="Cancel" title="Set Passcode" right="" accent={accent} />
        <div className="flex flex-col items-center" style={{ padding: '28px 20px', gap: 18 }}>
          <span style={{ fontSize: 17 }}>{title}</span>
          <div data-m="dots" className="flex" style={{ gap: 18 }}>
            {Array.from({ length: len }, (_, i) => (
              <span key={i} style={{ width: 14, height: 14, borderRadius: 7, border: '1.5px solid #000', background: i < filled ? '#000' : 'transparent' }} />
            ))}
          </div>
          <span style={{ fontSize: 15, color: accent }}>{sub}</span>
        </div>
        <div data-m="keys" className="flex flex-wrap [&>*]:shrink-0 [&>*]:grow [&>*]:basis-[29%]" style={{ gap: 7, padding: '7px 6px 20px', background: '#d1d3d9' }}>
          {KEYS.map((k, i) => (
            <span key={i} className="flex flex-col items-center justify-center" style={{ height: 50, borderRadius: 6, background: k === '' || k === '⌫' ? 'transparent' : k === pressed ? '#bcc0c7' : '#fff', boxShadow: k === '' || k === '⌫' ? undefined : '0 1px 0 rgba(0,0,0,0.3)' }}>
              {k === '⌫' ? <Icon name="Delete" size={24} /> : (
                <>
                  <span style={{ fontSize: 25, lineHeight: 1 }}>{k}</span>
                  {LETTERS[k] && k !== '0' && <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1.5 }}>{LETTERS[k]}</span>}
                </>
              )}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'm3-pin') {
    return (
      <div data-m-root className="flex flex-col items-center" style={root(platform, w, { padding: '40px 24px 28px', gap: 24, borderRadius: 28, background: '#141218', color: '#e6e0e9' })}>
        <Icon name="Lock" size={24} />
        <span style={{ fontSize: 24 }}>{title}</span>
        <div data-m="dots" className="flex items-center" style={{ gap: 14, height: 24 }}>
          {Array.from({ length: filled }, (_, i) => (
            <span key={i} style={{ width: 14, height: 14, borderRadius: i === filled - 1 ? 4 : 7, background: '#d0bcff', transform: i === filled - 1 ? 'rotate(45deg)' : undefined }} />
          ))}
        </div>
        <div data-m="keys" className="flex flex-wrap" style={{ width: 272, columnGap: 28, rowGap: 14 }}>
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '↵'].map((k) => (
            <span key={k} className="flex items-center justify-center" style={{ width: 72, height: 72, borderRadius: 36, fontSize: 32, background: k === '↵' ? '#d0bcff' : k === pressed ? '#4a4458' : '#2b2930', color: k === '↵' ? '#381e72' : undefined }}>
              {k === '⌫' ? <Icon name="Delete" size={26} /> : k === '↵' ? <Icon name="ArrowRight" size={28} /> : k}
            </span>
          ))}
        </div>
        <span className="flex items-center" style={{ gap: 8, fontSize: 14, color: '#cac4d0' }}><Icon name="Fingerprint" size={20} /> {sub}</span>
      </div>
    );
  }

  // m3-expressive
  return (
    <div data-m-root className="flex flex-col items-center" style={root(platform, w, { padding: '28px 20px 20px', gap: 20, borderRadius: 32, background: SC, color: ON })}>
      <span style={{ fontSize: 32, fontWeight: 500, letterSpacing: -0.3 }}>{title}</span>
      <span style={{ fontSize: 15, color: ONV, marginTop: -12 }}>{sub}</span>
      <div data-m="dots" className="flex" style={{ gap: 10 }}>
        {Array.from({ length: len }, (_, i) => (
          <span key={i} style={{ width: 20, height: 20, borderRadius: i < filled ? 6 : 10, background: i < filled ? accent : 'transparent', boxShadow: i < filled ? undefined : `inset 0 0 0 2px ${OUT}`, transform: i < filled ? 'rotate(45deg) scale(0.85)' : undefined }} />
        ))}
      </div>
      <div data-m="keys" className="flex w-full flex-wrap [&>*]:shrink-0 [&>*]:grow [&>*]:basis-[29%]" style={{ gap: 10 }}>
        {KEYS.map((k, i) =>
          k === '' ? (
            <span key={i} className="flex items-center justify-center" style={{ height: 72, borderRadius: 36, color: accent }}><Icon name="Fingerprint" size={28} /></span>
          ) : (
            <span key={i} className="flex items-center justify-center" style={{ height: 72, borderRadius: k === pressed ? 20 : 36, fontSize: 30, fontWeight: 500, background: k === pressed ? accent : k === '⌫' ? SEC : '#fff', color: k === pressed ? '#fff' : ON }}>
              {k === '⌫' ? <Icon name="Delete" size={26} /> : k}
            </span>
          ),
        )}
      </div>
    </div>
  );
}

/* ================================================================== */
/* 10. Emoji picker                                                    */
/* ================================================================== */

const TONES = ['', '\u{1F3FB}', '\u{1F3FC}', '\u{1F3FD}', '\u{1F3FE}', '\u{1F3FF}'];
const CAT_ICONS = ['Clock', 'Smile', 'PawPrint', 'Coffee', 'Volleyball', 'Plane', 'Lightbulb', 'Heart', 'Flag'];
/** Emoji grid source: space-separated so ZWJ sequences survive. */
const emojis = (spec: ComponentSpec, key: string) => str(spec, key).split(/\s+/).filter(Boolean);

/**
 * kinds — web: `full` (search, categories, recents, grid, preview footer), `reactions` (quick bar over message + reaction chips), `dark` (glassy dark picker with skin-tone popover)
 * ios: `ios-keyboard` (emoji keyboard), `ios-tapback` (Liquid Glass tapback capsule), `ios-skin` (skin-tone callout in keyboard)
 * m3: `m3-panel` (Gboard-style panel), `m3-reactions` (Messages reactions bar), `m3-expressive` (bottom sheet with round category tabs)
 */
export function EmojiPickerR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'full');
  const accent = accentFor(spec, kind, '#7a5af8');
  const w = widthFor(spec, kind, 360);
  const grid = emojis(spec, 'emojis');
  const recent = emojis(spec, 'recent');
  const quick = emojis(spec, 'quick');
  const cat = num(spec, 'category', 1);
  const sel = num(spec, 'selected', 0);
  const q = str(spec, 'query');
  const message = str(spec, 'message');
  const reactions = pipes(spec, 'reactions');

  /** Emoji cell with explicit size — grids are flex-wrap rows (Figma auto-layout wrap), not CSS grid. */
  const cell = (e: string, i: number, size: number, box: number, hl?: string, radius = 8) => (
    <span key={i} className="flex shrink-0 items-center justify-center" style={{ width: box, height: box, borderRadius: radius, fontSize: size, lineHeight: 1, background: i === sel && hl ? hl : undefined, boxShadow: i === sel && hl ? `inset 0 0 0 1px ${alpha('#ffffff', 0.08)}` : undefined }}>{e}</span>
  );
  const wrap = (gap: number, pad: string | number = 0): CSSProperties => ({ display: 'flex', flexWrap: 'wrap', gap, padding: pad });

  if (kind === 'full' || kind === 'dark') {
    const dark = kind === 'dark';
    const ink = dark ? '#f5f5f6' : INK;
    const sub = dark ? 'rgba(255,255,255,0.55)' : SUB;
    const base = grid[sel] ?? '👍';
    return (
      <div data-m-root className="relative flex flex-col" style={root(platform, w, { borderRadius: 14, overflow: 'hidden', color: ink, ...(dark ? { background: AURORA_DARK } : { background: '#fff', boxShadow: `0 0 0 1px ${LINE}, ${shadow(spec)}` }) })}>
        <div className="flex flex-col" style={{ ...(dark ? GLASS_DARK : {}), borderRadius: dark ? 14 : 0 }}>
          <div className="flex items-center" style={{ padding: '10px 10px 6px', gap: 8 }}>
            <span data-m="search" className="flex flex-1 items-center" style={{ height: 34, padding: '0 10px', gap: 8, borderRadius: 8, background: dark ? 'rgba(255,255,255,0.08)' : '#f2f4f7', fontSize: 14, color: q ? ink : sub }}>
              <Icon name="Search" size={15} color={sub} /> {q || 'Search all emoji'}
            </span>
            <span data-m="tone" className="flex shrink-0 items-center justify-center" style={{ width: 34, height: 34, borderRadius: 8, fontSize: 20, background: dark ? 'rgba(255,255,255,0.08)' : '#f2f4f7' }}>✋{TONES[num(spec, 'tone', 0)]}</span>
          </div>
          <div data-m="tabs" className="flex justify-between" style={{ padding: '0 8px', borderBottom: `1px solid ${dark ? 'rgba(255,255,255,0.1)' : LINE}` }}>
            {CAT_ICONS.map((ic, i) => (
              <span key={ic} className="flex shrink-0 items-center justify-center" style={{ width: 32, height: 34, color: i === cat ? accent : sub, boxShadow: i === cat ? `inset 0 -2px 0 ${accent}` : undefined }}><Icon name={ic} size={17} /></span>
            ))}
          </div>
          <div className="flex flex-col" style={{ padding: '8px 10px', gap: 4, height: 230, overflow: 'hidden' }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: sub, padding: '2px 4px' }}>Frequently used</span>
            <div data-m="recent" style={wrap(1)}>{recent.slice(0, 9).map((e, i) => cell(e, 100 + i, 22, 36))}</div>
            <span style={{ fontSize: 12, fontWeight: 600, color: sub, padding: '6px 4px 2px' }}>{str(spec, 'categoryName')}</span>
            <div data-m="grid" style={wrap(1)}>{grid.slice(0, 27).map((e, i) => cell(e, i, 22, 36, dark ? 'rgba(255,255,255,0.14)' : alpha(accent, 0.12)))}</div>
          </div>
          {!dark && (
            <div data-m="preview" className="flex items-center" style={{ height: 52, padding: '0 12px', gap: 10, borderTop: `1px solid ${LINE}`, background: '#fcfcfd' }}>
              <span style={{ fontSize: 30 }}>{base}</span>
              <span className="flex flex-col">
                <span style={{ fontSize: 14, fontWeight: 600 }}>{str(spec, 'previewName')}</span>
                <span style={{ fontSize: 12, color: SUB }}>{str(spec, 'previewCode')}</span>
              </span>
            </div>
          )}
        </div>
        {dark && (
          <div data-m="skin-popover" className="absolute flex" style={{ top: 136 + Math.floor(sel / 9) * 37, left: Math.max(10, Math.min(10 + (sel % 9) * 37 + 18 - 124, w - 258)), padding: 6, gap: 2, borderRadius: 14, ...GLASS_DARK, background: 'rgba(30,30,36,0.9)' }}>
            {TONES.map((t, i) => (
              <span key={i} className="flex shrink-0 items-center justify-center" style={{ width: 38, height: 38, borderRadius: 10, fontSize: 24, background: i === num(spec, 'tone', 0) ? 'rgba(255,255,255,0.16)' : undefined }}>{base}{t}</span>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (kind === 'reactions') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '58px 16px 16px', gap: 8, borderRadius: 14, background: '#fff', boxShadow: `0 0 0 1px ${LINE}`, position: 'relative' })}>
        <div data-m="quickbar" className="absolute flex items-center" style={{ top: 10, right: 16, padding: 4, gap: 2, borderRadius: 12, background: '#fff', boxShadow: SHADOW_POP }}>
          {quick.map((e, i) => (
            <span key={i} className="flex shrink-0 items-center justify-center" style={{ width: 34, height: 34, borderRadius: 8, fontSize: 20, background: i === sel ? '#f2f4f7' : undefined, transform: i === sel ? 'scale(1.15)' : undefined }}>{e}</span>
          ))}
          <span style={{ width: 1, height: 20, background: LINE, margin: '0 2px' }} />
          <span className="flex shrink-0 items-center justify-center" style={{ width: 34, height: 34, color: SUB }}><Icon name="SmilePlus" size={18} /></span>
        </div>
        <div className="flex items-start" style={{ gap: 10, padding: 8, margin: -8, borderRadius: 8, background: '#f9fafb' }}>
          <Avatar name={str(spec, 'author')} size={36} i={1} />
          <div className="flex min-w-0 flex-col" style={{ gap: 3 }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: INK }}>{str(spec, 'author')} <span style={{ fontWeight: 400, fontSize: 12, color: SUB }}>10:42 AM</span></span>
            <span style={{ fontSize: 14.5, lineHeight: 1.5, color: '#344054' }}>{message}</span>
            <div data-m="chips" className="flex flex-wrap" style={{ gap: 6, marginTop: 4 }}>
              {reactions.map((r, i) => {
                const [e, n] = r.split(' ');
                const mine = i === 0;
                return (
                  <span key={r} className="inline-flex items-center" style={{ height: 26, padding: '0 8px', gap: 5, borderRadius: 13, fontSize: 13, fontWeight: 600, background: mine ? alpha(accent, 0.1) : '#f2f4f7', color: mine ? accent : '#475467', boxShadow: mine ? `inset 0 0 0 1px ${alpha(accent, 0.5)}` : undefined }}>
                    <span style={{ fontSize: 15 }}>{e}</span>{n}
                  </span>
                );
              })}
              <span className="inline-flex items-center justify-center" style={{ width: 30, height: 26, borderRadius: 13, background: '#f2f4f7', color: SUB }}><Icon name="SmilePlus" size={15} /></span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-keyboard' || kind === 'ios-skin') {
    const skin = kind === 'ios-skin';
    const base = grid[sel] ?? '👋';
    return (
      <div data-m-root className="relative flex flex-col" style={root(platform, w, { background: '#d1d3d9', borderRadius: 14, overflow: 'hidden' })}>
        <div className="flex items-center" style={{ padding: '8px 8px 4px', gap: 8 }}>
          <span data-m="search" className="flex flex-1 items-center" style={{ height: 36, padding: '0 10px', gap: 6, borderRadius: 10, background: '#fff', fontSize: 17, color: q ? '#000' : 'rgba(60,60,67,0.6)' }}>
            <Icon name="Search" size={17} color="rgba(60,60,67,0.6)" /> {q || 'Search Emoji'}
          </span>
        </div>
        <span style={{ fontSize: 12, fontWeight: 600, color: 'rgba(60,60,67,0.6)', padding: '6px 12px 2px', textTransform: 'uppercase' }}>{skin ? str(spec, 'categoryName') : 'Frequently Used'}</span>
        <div data-m="grid" style={wrap(1, '0 8px')}>
          {(skin ? grid : recent.concat(grid)).slice(0, 32).map((e, i) => cell(e, i, 30, 42))}
        </div>
        <div data-m="tabs" className="flex items-center justify-between" style={{ padding: '6px 10px 10px', color: 'rgba(60,60,67,0.6)' }}>
          <span style={{ fontSize: 15, fontWeight: 600, color: '#000' }}>ABC</span>
          {CAT_ICONS.slice(0, 8).map((ic, i) => (
            <span key={ic} className="flex shrink-0 items-center justify-center" style={{ width: 26, height: 26, borderRadius: 13, background: i === cat ? 'rgba(0,0,0,0.12)' : undefined, color: i === cat ? '#000' : undefined }}><Icon name={ic} size={16} /></span>
          ))}
          <Icon name="Delete" size={20} color="#000" />
        </div>
        {skin && (
          <div data-m="skin-popover" className="absolute flex" style={{ top: 64, left: 14, padding: 6, gap: 2, borderRadius: 14, background: '#fff', boxShadow: '0 6px 24px rgba(0,0,0,0.22)' }}>
            {TONES.map((t, i) => (
              <span key={i} className="flex shrink-0 items-center justify-center" style={{ width: 44, height: 46, borderRadius: 10, fontSize: 30, background: i === num(spec, 'tone', 0) ? alpha(accent, 0.18) : undefined }}>{base}{t}</span>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (kind === 'ios-tapback') {
    return (
      <div data-m-root className="relative flex flex-col" style={root(platform, w, { padding: '20px 14px', gap: 10, minHeight: 300, borderRadius: 24, background: 'rgba(0,0,0,0.04)', overflow: 'hidden' })}>
        <div className="absolute inset-0" style={{ background: 'rgba(242,242,247,0.6)', backdropFilter: 'blur(8px)' }} />
        <div className="relative flex flex-col items-start" style={{ marginTop: 70, gap: 4 }}>
          <div data-m="tapback" className="absolute flex items-center" style={{ top: -62, left: 6, padding: '6px 8px', gap: 4, borderRadius: 30, ...GLASS }}>
            {quick.map((e, i) => (
              <span key={i} className="flex shrink-0 items-center justify-center" style={{ width: 40, height: 40, borderRadius: 20, fontSize: 24, background: i === sel ? accent : undefined }}>{e}</span>
            ))}
            <span className="flex shrink-0 items-center justify-center" style={{ width: 40, height: 40, borderRadius: 20, background: 'rgba(118,118,128,0.18)', color: ISUB }}><Icon name="SmilePlus" size={20} /></span>
          </div>
          <span style={{ maxWidth: '78%', padding: '8px 13px', borderRadius: 18, fontSize: 17, lineHeight: 1.3, background: '#e9e9eb', boxShadow: '0 6px 24px rgba(0,0,0,0.12)' }}>{message}</span>
        </div>
        <div className="relative flex flex-col overflow-hidden" style={{ marginTop: 10, width: 220, borderRadius: 14, ...GLASS }}>
          {[['Reply', 'Reply'], ['Copy', 'Copy'], ['Forward', 'Forward']].map(([l, ic], i) => (
            <span key={l} className="flex items-center justify-between" style={{ height: 44, padding: '0 16px', fontSize: 17, borderTop: i ? `0.5px solid ${ISEP}` : undefined }}>{l}<Icon name={ic} size={18} /></span>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'm3-panel') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { background: '#e8eaed', borderRadius: 16, overflow: 'hidden', color: '#1f1f1f' })}>
        <div className="flex items-center" style={{ padding: '8px 8px 4px', gap: 8 }}>
          <span data-m="search" className="flex flex-1 items-center" style={{ height: 40, padding: '0 14px', gap: 10, borderRadius: 20, background: '#fff', fontSize: 15, color: q ? '#1f1f1f' : '#5f6368' }}>
            <Icon name="Search" size={18} /> {q || 'Search emoji'}
          </span>
        </div>
        <span style={{ fontSize: 13, fontWeight: 500, color: '#5f6368', padding: '4px 14px' }}>{str(spec, 'categoryName')}</span>
        <div data-m="grid" style={wrap(1, '0 8px')}>
          {recent.concat(grid).slice(0, 32).map((e, i) => cell(e, i, 28, 42, alpha(P, 0.14), 21))}
        </div>
        <div data-m="tabs" className="flex items-center justify-between" style={{ padding: '6px 10px 10px', color: '#5f6368' }}>
          <span style={{ fontSize: 14, fontWeight: 500 }}>ABC</span>
          {CAT_ICONS.slice(0, 7).map((ic, i) => (
            <span key={ic} className="flex shrink-0 items-center justify-center" style={{ width: 32, height: 32, borderRadius: 16, background: i === cat ? SEC : undefined, color: i === cat ? ONSEC : undefined }}><Icon name={ic} size={18} /></span>
          ))}
          <Icon name="Delete" size={20} />
        </div>
      </div>
    );
  }

  if (kind === 'm3-reactions') {
    return (
      <div data-m-root className="relative flex flex-col" style={root(platform, w, { padding: '78px 14px 18px', gap: 6, borderRadius: 20, background: SURF, color: ON })}>
        <div data-m="quickbar" className="absolute flex items-center" style={{ top: 14, left: 14, padding: '6px 8px', gap: 2, borderRadius: 28, background: SCHH, boxShadow: '0 2px 6px rgba(0,0,0,0.15)' }}>
          {quick.map((e, i) => (
            <span key={i} className="flex shrink-0 items-center justify-center" style={{ width: 42, height: 42, borderRadius: i === sel ? 14 : 21, fontSize: 24, background: i === sel ? PC : undefined }}>{e}</span>
          ))}
          <span className="flex shrink-0 items-center justify-center" style={{ width: 42, height: 42, borderRadius: 21, color: ONV }}><Icon name="SmilePlus" size={22} /></span>
        </div>
        <span style={{ alignSelf: 'flex-start', maxWidth: '80%', padding: '10px 16px', borderRadius: 20, fontSize: 16, lineHeight: 1.4, background: SCHH }}>{message}</span>
        <div data-m="chips" className="flex" style={{ gap: 6, marginTop: -2, paddingLeft: 10 }}>
          {reactions.map((r, i) => (
            <span key={r} className="inline-flex items-center" style={{ height: 28, padding: '0 8px', gap: 4, borderRadius: 14, fontSize: 13, background: i === 0 ? SEC : '#fff', color: ONSEC, boxShadow: `0 0 0 2px ${SURF}` }}>{r}</span>
          ))}
        </div>
      </div>
    );
  }

  // m3-expressive
  return (
    <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '0 14px 16px', gap: 12, borderRadius: '28px 28px 0 0', background: SC, color: ON })}>
      <span style={{ width: 32, height: 4, borderRadius: 2, background: OUT, margin: '12px auto 4px' }} />
      <span style={{ fontSize: 24, fontWeight: 500, padding: '0 6px' }}>{str(spec, 'title')}</span>
      <span data-m="search" className="flex items-center" style={{ height: 56, padding: '0 18px', gap: 12, borderRadius: 28, background: SCHH, fontSize: 16, color: q ? ON : ONV }}>
        <Icon name="Search" size={22} /> {q || 'Search emoji'}
      </span>
      <div data-m="tabs" className="flex" style={{ gap: 6, overflow: 'hidden' }}>
        {CAT_ICONS.slice(0, 7).map((ic, i) => (
          <span key={ic} className="flex shrink-0 items-center justify-center" style={{ width: i === cat ? 64 : 44, height: 44, borderRadius: i === cat ? 16 : 22, background: i === cat ? accent : '#fff', color: i === cat ? '#fff' : ONV }}><Icon name={ic} size={20} /></span>
        ))}
      </div>
      <div data-m="recent" className="flex items-center" style={{ padding: '8px 10px', gap: 4, borderRadius: 20, background: '#fff' }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: accent, marginRight: 6 }}>Recent</span>
        {recent.slice(0, 7).map((e, i) => <span key={i} className="flex shrink-0 items-center justify-center" style={{ width: 34, height: 34, fontSize: 24, lineHeight: 1 }}>{e}</span>)}
      </div>
      <div data-m="grid" style={wrap(4)}>
        {grid.slice(0, 28).map((e, i) => (
          <span key={i} className="flex shrink-0 items-center justify-center" style={{ width: 44, height: 44, borderRadius: i === sel ? 14 : 22, fontSize: 28, lineHeight: 1, background: i === sel ? PC : undefined }}>{e}</span>
        ))}
      </div>
    </div>
  );
}

export const RENDERERS_B04: Record<string, ComponentType<RenderProps>> = {
  'toggle-group': ToggleGroupR,
  'inline-edit': InlineEditR,
  fieldset: FieldsetR,
  'validation-summary': ValidationSummaryR,
  'mentions-input': MentionsInputR,
  'rich-text': RichTextR,
  'tag-input': TagInputR,
  'card-input': CardInputR,
  keypad: KeypadR,
  'emoji-picker': EmojiPickerR,
};
