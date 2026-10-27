/**
 * Batch 01 — AI-native patterns: prompt composer, AI response, streaming response, prompt
 * suggestions, model picker, citations & sources, reasoning disclosure, tool call, response
 * actions and chat history. The assistant is a fictional product ("Lumen"); every source,
 * domain and project name is invented.
 */
import type { ComponentType, CSSProperties, ReactNode } from 'react';
import { PLATFORM_FONT } from '../lib/platform';
import type { ComponentSpec, Platform } from '../types';
import { Icon, alpha, bool, list, num, str, type RenderProps } from './util';

/** `|`-separated list that keeps empty entries so position i always belongs to item i. */
const pipes = (spec: ComponentSpec, key: string): string[] => {
  const raw = str(spec, key);
  return raw ? raw.split('|').map((s) => s.trim()) : [];
};
/** `a::b::c` record inside a pipe list. */
const parts = (s: string): string[] => s.split('::').map((x) => x.trim());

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
  tert: '#7d5260',
  tertCont: '#ffd8e4',
  error: '#b3261e',
};

/* ------------------------------------------------------------------ */
/* Theme: one token set per platform × light/dark                      */
/* ------------------------------------------------------------------ */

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
  code: string;
  codeInk: string;
  chip: string;
  chipInk: string;
  font: string;
  fs: number;
}

function theme(p: Platform, dark: boolean, accent?: string): Theme {
  const font = PLATFORM_FONT[p];
  if (p === 'ios')
    return dark
      ? { p, dark, font, fs: 17, bg: '#000', surface: '#1c1c1e', raised: '#2c2c2e', ink: '#fff', sub: 'rgba(235,235,245,0.6)', faint: 'rgba(235,235,245,0.3)', line: 'rgba(84,84,88,0.6)', accent: accent || '#0a84ff', onAccent: '#fff', code: '#1c1c1e', codeInk: '#f2f2f7', chip: '#262628', chipInk: '#fff' }
      : { p, dark, font, fs: 17, bg: '#fff', surface: IOS_BG, raised: '#fff', ink: '#000', sub: 'rgba(60,60,67,0.6)', faint: 'rgba(60,60,67,0.3)', line: IOS_SEP, accent: accent || IOS_BLUE, onAccent: '#fff', code: '#f2f2f7', codeInk: '#1c1c1e', chip: '#e9e9eb', chipInk: '#000' };
  if (p === 'android')
    return dark
      ? { p, dark, font, fs: 16, bg: '#141218', surface: '#211f26', raised: '#2b2930', ink: '#e6e0e9', sub: '#cac4d0', faint: '#938f99', line: '#49454f', accent: accent || '#d0bcff', onAccent: '#381e72', code: '#0f0d13', codeInk: '#e6e0e9', chip: '#4a4458', chipInk: '#e8def8' }
      : { p, dark, font, fs: 16, bg: M.surface, surface: M.sc, raised: M.scl, ink: M.onSurface, sub: M.onVar, faint: M.outline, line: M.outlineVar, accent: accent || M.primary, onAccent: '#fff', code: M.sch, codeInk: M.onSurface, chip: M.sec, chipInk: M.onSec };
  return dark
    ? { p, dark, font, fs: 15, bg: '#0b0d12', surface: '#14171f', raised: '#1b1f29', ink: '#f5f6f8', sub: '#9aa3b2', faint: '#6b7280', line: 'rgba(255,255,255,0.09)', accent: accent || '#8b9dff', onAccent: '#0b0d12', code: '#07080b', codeInk: '#e2e8f0', chip: 'rgba(255,255,255,0.06)', chipInk: '#e4e7ec' }
    : { p, dark, font, fs: 15, bg: '#fff', surface: '#f9fafb', raised: '#fff', ink: INK, sub: SUB, faint: '#98a2b3', line: LINE, accent: accent || INK, onAccent: '#fff', code: '#0f1320', codeInk: '#e2e8f0', chip: '#f2f4f7', chipInk: '#344054' };
}

const glass = (dark = false): CSSProperties =>
  dark
    ? { background: 'rgba(28,28,32,0.55)', backdropFilter: 'blur(20px) saturate(180%)', WebkitBackdropFilter: 'blur(20px) saturate(180%)', border: '1px solid rgba(255,255,255,0.12)', boxShadow: '0 10px 30px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.14)' }
    : { background: 'rgba(255,255,255,0.62)', backdropFilter: 'blur(20px) saturate(180%)', WebkitBackdropFilter: 'blur(20px) saturate(180%)', border: '1px solid rgba(255,255,255,0.7)', boxShadow: '0 10px 30px rgba(15,23,42,0.14), inset 0 1px 0 rgba(255,255,255,0.6)' };

const AURORA = 'radial-gradient(120% 80% at 10% 0%, #c7d2fe 0%, transparent 55%), radial-gradient(90% 70% at 100% 20%, #fbcfe8 0%, transparent 55%), radial-gradient(100% 80% at 50% 110%, #a7f3d0 0%, transparent 60%), #f8fafc';
const AURORA_DARK = 'radial-gradient(110% 70% at 0% 0%, rgba(99,102,241,0.55) 0%, transparent 55%), radial-gradient(90% 70% at 100% 30%, rgba(236,72,153,0.38) 0%, transparent 55%), radial-gradient(100% 70% at 50% 110%, rgba(20,184,166,0.35) 0%, transparent 60%), #07080d';

/** Keyframes for caret blink, shimmer and spinners (rendered once per root). */
const KEYFRAMES = `
@keyframes b01-blink{0%,49%{opacity:1}50%,100%{opacity:0}}
@keyframes b01-shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
@keyframes b01-spin{to{transform:rotate(360deg)}}
@keyframes b01-pulse{0%,100%{opacity:.45}50%{opacity:1}}
`;
function Keyframes() {
  return <style>{KEYFRAMES}</style>;
}

function Caret({ color, h = '1.05em' }: { color: string; h?: string }) {
  return <span aria-hidden style={{ display: 'inline-block', width: 2, height: h, marginLeft: 2, verticalAlign: '-0.15em', borderRadius: 1, background: color, animation: 'b01-blink 1s steps(1) infinite' }} />;
}

/** Text with a moving highlight (status lines while the model works). */
function Shimmer({ children, base, hi, size = 14, weight = 500 }: { children: ReactNode; base: string; hi: string; size?: number; weight?: number }) {
  return (
    <span style={{ fontSize: size, fontWeight: weight, color: 'transparent', backgroundImage: `linear-gradient(90deg, ${base} 0%, ${base} 35%, ${hi} 50%, ${base} 65%, ${base} 100%)`, backgroundSize: '200% 100%', WebkitBackgroundClip: 'text', backgroundClip: 'text', animation: 'b01-shimmer 2.2s linear infinite', whiteSpace: 'nowrap' }}>
      {children}
    </span>
  );
}

function Spinner({ size = 14, color }: { size?: number; color: string }) {
  return <span aria-label="Running" role="status" style={{ display: 'inline-block', width: size, height: size, borderRadius: '50%', border: `2px solid ${alpha(color.startsWith('#') ? color : '#667085', 0.2)}`, borderTopColor: color, animation: 'b01-spin .8s linear infinite', flexShrink: 0 }} />;
}

/** The fictional assistant's mark: a sparkle on an iridescent disc. */
function AiMark({ size = 28, mono, color }: { size?: number; mono?: boolean; color?: string }) {
  return (
    <span aria-hidden className="grid shrink-0 place-items-center" style={{ width: size, height: size, borderRadius: '50%', background: mono ? color || INK : 'conic-gradient(from 210deg, #6366f1, #a855f7, #ec4899, #f59e0b, #22c55e, #06b6d4, #6366f1)', color: '#fff', boxShadow: mono ? undefined : 'inset 0 0 0 1.5px rgba(255,255,255,0.35)' }}>
      <Icon name="Sparkles" size={Math.round(size * 0.52)} strokeWidth={2.2} />
    </span>
  );
}

function StatusBar({ t }: { t: Theme }) {
  const c = t.ink;
  if (t.p === 'android')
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

/** Phone screen: status bar, content, home indicator / gesture bar. */
function Phone({ t, w, h, bg, children, status = true, style }: { t: Theme; w: number; h: number; bg?: string; children: ReactNode; status?: boolean; style?: CSSProperties }) {
  return (
    <div data-m-root className="relative flex flex-col overflow-hidden" style={{ width: w, height: h, borderRadius: t.p === 'ios' ? 44 : 28, background: bg ?? t.bg, fontFamily: t.font, color: t.ink, border: `1px solid ${t.dark ? '#26262b' : '#e4e4e7'}`, ...style }}>
      <Keyframes />
      {status && <StatusBar t={t} />}
      {children}
      <div className="absolute left-1/2 z-30" style={{ bottom: 8, width: t.p === 'ios' ? 134 : 108, height: t.p === 'ios' ? 5 : 4, borderRadius: 3, transform: 'translateX(-50%)', background: t.ink, opacity: t.p === 'ios' ? 1 : 0.4 }} />
    </div>
  );
}

/** Web canvas card. */
function Canvas({ t, w, children, bg, pad = 20, style }: { t: Theme; w: number; children: ReactNode; bg?: string; pad?: number; style?: CSSProperties }) {
  return (
    <div data-m-root className="relative flex flex-col" style={{ width: w, padding: pad, borderRadius: 16, background: bg ?? t.bg, border: `1px solid ${t.dark ? '#1f2330' : LINE}`, fontFamily: t.font, color: t.ink, ...style }}>
      <Keyframes />
      {children}
    </div>
  );
}

/** Platform nav bar for a chat screen. */
function ChatNav({ t, title, sub, glassy, left = 'menu', right = 'SquarePen' }: { t: Theme; title: string; sub?: string; glassy?: boolean; left?: 'menu' | 'back'; right?: string }) {
  if (t.p === 'ios') {
    const btn: CSSProperties = glassy ? { ...glass(t.dark), width: 40, height: 40, borderRadius: 20 } : { width: 40, height: 40 };
    return (
      <div className="relative z-10 flex shrink-0 items-center justify-between" style={{ padding: '4px 14px 8px' }}>
        <span className="grid place-items-center" style={{ ...btn, color: glassy ? t.ink : t.accent }}>
          <Icon name={left === 'menu' ? 'Menu' : 'ChevronLeft'} size={22} strokeWidth={2.2} />
        </span>
        <span className="flex flex-col items-center" style={glassy ? { ...glass(t.dark), padding: '6px 14px', borderRadius: 20 } : undefined}>
          <span className="flex items-center" style={{ gap: 3, fontSize: 17, fontWeight: 600, letterSpacing: -0.4 }}>
            {title}
            <Icon name="ChevronRight" size={14} strokeWidth={2.6} style={{ color: t.faint }} />
          </span>
          {sub && <span style={{ fontSize: 12, color: t.sub, marginTop: -1 }}>{sub}</span>}
        </span>
        <span className="grid place-items-center" style={{ ...btn, color: glassy ? t.ink : t.accent }}>
          <Icon name={right} size={21} strokeWidth={2} />
        </span>
      </div>
    );
  }
  return (
    <div className="relative z-10 flex shrink-0 items-center" style={{ height: 64, padding: '0 4px 0 4px', gap: 2 }}>
      <span className="grid place-items-center" style={{ width: 48, height: 48, color: t.ink }}>
        <Icon name={left === 'menu' ? 'Menu' : 'ArrowLeft'} size={22} />
      </span>
      <span className="flex min-w-0 flex-1 items-center" style={{ gap: 4, fontSize: 20, fontWeight: 500, color: t.ink }}>
        <span className="truncate">{title}</span>
        <Icon name="ChevronDown" size={18} style={{ color: t.sub }} />
      </span>
      <span className="grid place-items-center" style={{ width: 48, height: 48, color: t.sub }}>
        <Icon name={right} size={22} />
      </span>
    </div>
  );
}

/** User message bubble per platform. */
function UserBubble({ t, text, maxW = '80%' }: { t: Theme; text: string; maxW?: string }) {
  const s: CSSProperties =
    t.p === 'ios'
      ? { background: t.accent, color: '#fff', borderRadius: 20, padding: '9px 14px', fontSize: 16, lineHeight: 1.35 }
      : t.p === 'android'
        ? { background: t.dark ? '#4f378b' : M.primCont, color: t.dark ? '#eaddff' : M.onPrimCont, borderRadius: '24px 24px 6px 24px', padding: '12px 16px', fontSize: 15, lineHeight: 1.45 }
        : { background: t.dark ? '#232838' : '#f2f4f7', color: t.ink, borderRadius: 18, padding: '10px 14px', fontSize: 14.5, lineHeight: 1.5 };
  return (
    <div className="flex justify-end">
      <div data-m="user-bubble" style={{ maxWidth: maxW, ...s }}>
        {text}
      </div>
    </div>
  );
}

/** Small round icon button. */
function IconBtn({ name, size = 32, icon = 18, color, bg, border, label, style }: { name: string; size?: number; icon?: number; color: string; bg?: string; border?: string; label?: string; style?: CSSProperties }) {
  return (
    <span role="button" aria-label={label ?? name} className="grid shrink-0 place-items-center" style={{ width: size, height: size, borderRadius: size / 2, color, background: bg, border, ...style }}>
      <Icon name={name} size={icon} strokeWidth={2} />
    </span>
  );
}

/** Pretend photo used for attachment thumbnails and source cards. */
function Thumb({ hue = 210, w = 56, h = 56, r = 10, children }: { hue?: number; w?: number; h?: number; r?: number; children?: ReactNode }) {
  return (
    <span className="relative block shrink-0 overflow-hidden" style={{ width: w, height: h, borderRadius: r, background: `linear-gradient(160deg, hsl(${hue} 70% 72%) 0%, hsl(${(hue + 40) % 360} 65% 55%) 55%, hsl(${(hue + 80) % 360} 55% 32%) 100%)` }}>
      <span className="absolute" style={{ left: '-10%', right: '-10%', bottom: '-20%', height: '55%', borderRadius: '50% 50% 0 0', background: `hsl(${(hue + 120) % 360} 40% 26%)`, opacity: 0.75 }} />
      <span className="absolute" style={{ right: '22%', top: '18%', width: '18%', height: '18%', borderRadius: '50%', background: 'rgba(255,255,255,0.85)' }} />
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* 1. Prompt composer                                                   */
/* ------------------------------------------------------------------ */

/** Attachment record: `name::meta::type` where type is pdf | sheet | doc | image. */
function Attachment({ t, a, compact }: { t: Theme; a: string; compact?: boolean }) {
  const [name, meta, type = 'pdf'] = parts(a);
  const r = t.p === 'android' ? 16 : 12;
  if (type === 'image')
    return (
      <span className="relative shrink-0">
        <Thumb hue={meta ? Number(meta) || 24 : 24} w={compact ? 52 : 60} h={compact ? 52 : 60} r={r} />
        <span className="absolute grid place-items-center" style={{ top: -6, right: -6, width: 20, height: 20, borderRadius: 10, background: t.dark ? '#f5f6f8' : '#101828', color: t.dark ? '#101828' : '#fff', border: `2px solid ${t.raised}` }}>
          <Icon name="X" size={11} strokeWidth={3} />
        </span>
      </span>
    );
  const tone = type === 'sheet' ? '#12b76a' : type === 'doc' ? '#2e90fa' : '#f04438';
  const ic = type === 'sheet' ? 'FileSpreadsheet' : type === 'doc' ? 'FileText' : 'FileText';
  return (
    <span className="relative flex min-w-0 shrink-0 items-center" style={{ gap: 10, padding: '8px 12px 8px 8px', borderRadius: r, background: t.dark ? 'rgba(255,255,255,0.05)' : t.p === 'android' ? M.sch : '#fff', border: t.p === 'android' ? undefined : `1px solid ${t.line}`, maxWidth: 196 }}>
      <span className="grid shrink-0 place-items-center" style={{ width: 36, height: 36, borderRadius: t.p === 'android' ? 12 : 8, background: tone, color: '#fff' }}>
        <Icon name={ic} size={18} />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate" style={{ fontSize: 13, fontWeight: 600, color: t.ink, whiteSpace: 'nowrap' }}>{name}</span>
        <span style={{ fontSize: 12, color: t.sub, whiteSpace: 'nowrap' }}>{meta}</span>
      </span>
      <span className="absolute grid place-items-center" style={{ top: -6, right: -6, width: 20, height: 20, borderRadius: 10, background: t.dark ? '#f5f6f8' : '#101828', color: t.dark ? '#101828' : '#fff', border: `2px solid ${t.raised}` }}>
        <Icon name="X" size={11} strokeWidth={3} />
      </span>
    </span>
  );
}

/** The last exchange above a docked composer, for context. */
function ChatContext({ t, q, a }: { t: Theme; q: string; a: string }) {
  return (
    <div className="flex flex-col" style={{ gap: 14, padding: '6px 16px 0' }}>
      <UserBubble t={t} text={q} />
      <div className="flex" style={{ gap: 10 }}>
        {t.p !== 'ios' && <AiMark size={24} />}
        <p style={{ margin: 0, fontSize: t.p === 'ios' ? 16 : 15, lineHeight: 1.5, color: t.ink, opacity: 0.92 }}>{a}</p>
      </div>
    </div>
  );
}

/**
 * kinds — web: web-default (empty / typing via `text`), web-attach, web-glass (dark aurora);
 * ios: ios-glass (Liquid Glass floating), ios-standard, ios-attach;
 * android: m3-expressive, m3-standard, m3-attach.
 */
export function ComposerR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-glass' : platform === 'android' ? 'm3-expressive' : 'web-default');
  const dark = bool(spec, 'dark');
  const t = theme(platform, dark, str(spec, 'accent') || undefined);
  const text = str(spec, 'text');
  const placeholder = str(spec, 'placeholder', 'Ask anything');
  const model = str(spec, 'model', 'Lumen 4.1');
  const atts = pipes(spec, 'attachments');
  const tools = pipes(spec, 'tools');
  const hasText = text.length > 0;
  const w = num(spec, 'width', platform === 'web' ? 460 : 375);
  const h = num(spec, 'height', 420);
  const q = str(spec, 'contextQ', 'Can you compare the two leases I uploaded?');
  const a = str(spec, 'contextA', 'Sure — the Alfama flat is €140/month cheaper, but the Príncipe Real lease includes utilities and has a shorter 6-month break clause.');

  const field = (color = t.ink) =>
    hasText ? (
      <span style={{ fontSize: t.fs, lineHeight: 1.45, color, whiteSpace: 'pre-wrap' }}>
        {text}
        <Caret color={t.accent === INK ? '#2e90fa' : t.accent} />
      </span>
    ) : (
      <span style={{ fontSize: t.fs, lineHeight: 1.45, color: t.faint }}>{placeholder}</span>
    );

  /* ---------------- web ---------------- */
  if (platform === 'web') {
    const glassy = kind === 'web-glass';
    const tt = glassy ? theme('web', true, t.accent === INK ? '#a5b4fc' : t.accent) : t;
    const box: CSSProperties = glassy
      ? { background: 'rgba(17,19,28,0.55)', backdropFilter: 'blur(24px) saturate(160%)', WebkitBackdropFilter: 'blur(24px) saturate(160%)', border: '1px solid rgba(255,255,255,0.12)', boxShadow: '0 20px 50px -12px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.10)' }
      : { background: '#fff', border: `1px solid ${LINE}`, boxShadow: '0 1px 2px rgba(16,24,40,0.04), 0 12px 32px -12px rgba(16,24,40,0.16)' };
    const sendOn = hasText || atts.length > 0;
    return (
      <Canvas t={tt} w={w} bg={glassy ? AURORA_DARK : '#fcfcfd'} pad={24} style={{ gap: 18 }}>
        {str(spec, 'greeting') && (
          <div className="flex flex-col items-center" style={{ gap: 10, paddingTop: 10 }}>
            <AiMark size={34} />
            <span style={{ fontSize: 24, fontWeight: 600, letterSpacing: -0.6, color: tt.ink, textAlign: 'center' }}>{str(spec, 'greeting')}</span>
          </div>
        )}
        <div data-m="composer" role="group" aria-label="Message composer" className="flex flex-col" style={{ ...box, borderRadius: 24, padding: 12, gap: 10 }}>
          {atts.length > 0 && (
            <div data-m="attachments" className="flex flex-wrap" style={{ gap: 10, padding: '4px 4px 0' }}>
              {atts.map((x, i) => (
                <Attachment key={i} t={tt} a={x} />
              ))}
            </div>
          )}
          <div data-m="input" style={{ minHeight: 44, padding: '4px 6px' }}>{field(tt.ink)}</div>
          <div className="flex items-center" style={{ gap: 6 }}>
            <IconBtn name="Plus" size={34} color={tt.sub} border={`1px solid ${tt.line}`} label="Add files" />
            {tools.map((x, i) => {
              const [label, ic, on] = parts(x);
              return (
                <span key={i} className="flex items-center" style={{ gap: 6, height: 34, padding: '0 12px', borderRadius: 17, fontSize: 13.5, fontWeight: 500, whiteSpace: 'nowrap', color: on ? (glassy ? '#c7d2fe' : '#1849a9') : tt.sub, background: on ? (glassy ? 'rgba(129,140,248,0.18)' : '#eff8ff') : undefined, border: on ? undefined : `1px solid ${tt.line}` }}>
                  <Icon name={ic || 'SlidersHorizontal'} size={15} />
                  {label}
                </span>
              );
            })}
            <span className="flex-1" />
            <span data-m="model-chip" className="flex items-center" style={{ gap: 4, height: 30, padding: '0 8px', borderRadius: 8, fontSize: 13.5, fontWeight: 500, color: tt.sub, whiteSpace: 'nowrap' }}>
              {model}
              <Icon name="ChevronDown" size={14} />
            </span>
            <span data-m="send" role="button" aria-label={sendOn ? 'Send message' : 'Start voice mode'} aria-disabled={false} className="grid place-items-center" style={{ width: 36, height: 36, borderRadius: 18, background: sendOn ? (glassy ? '#fff' : t.accent) : glassy ? 'rgba(255,255,255,0.12)' : INK, color: sendOn ? (glassy ? '#0b0d12' : '#fff') : '#fff' }}>
              <Icon name={sendOn ? 'ArrowUp' : 'AudioLines'} size={18} strokeWidth={2.4} />
            </span>
          </div>
        </div>
        <span style={{ fontSize: 12, color: tt.faint, textAlign: 'center' }}>{str(spec, 'disclaimer', 'Lumen can make mistakes. Check important info.')}</span>
      </Canvas>
    );
  }

  /* ---------------- iOS ---------------- */
  if (platform === 'ios') {
    const glassy = kind === 'ios-glass';
    const sendOn = hasText || atts.length > 0;
    return (
      <Phone t={t} w={w} h={h} bg={glassy ? (dark ? AURORA_DARK : AURORA) : t.bg}>
        <ChatNav t={t} title={model} sub={glassy ? undefined : 'Lumen'} glassy={glassy} />
        <div className="flex-1 overflow-hidden">
          <ChatContext t={t} q={q} a={a} />
        </div>
        <div data-m="composer" className="relative z-10 flex items-end" style={{ gap: 8, padding: '8px 12px 30px', background: glassy ? undefined : t.bg, borderTop: glassy ? undefined : `0.5px solid ${t.line}` }}>
          <span role="button" aria-label="Add photos and files" className="grid shrink-0 place-items-center" style={{ width: 40, height: 40, borderRadius: 20, color: t.ink, ...(glassy ? glass(dark) : { background: t.surface }) }}>
            <Icon name="Plus" size={22} strokeWidth={2.2} />
          </span>
          <div className="flex min-w-0 flex-1 flex-col" style={{ borderRadius: 22, padding: atts.length ? '8px 6px 6px 8px' : '0 6px 0 16px', minHeight: 44, justifyContent: 'center', ...(glassy ? glass(dark) : { background: t.raised, border: `1px solid ${dark ? 'rgba(255,255,255,0.12)' : 'rgba(60,60,67,0.2)'}` }) }}>
            {atts.length > 0 && (
              <div className="flex" style={{ gap: 8, paddingBottom: 6, overflow: 'hidden' }}>
                {atts.map((x, i) => (
                  <Attachment key={i} t={t} a={x} compact />
                ))}
              </div>
            )}
            <div className="flex items-end" style={{ gap: 6, paddingLeft: atts.length ? 8 : 0 }}>
              <div className="min-w-0 flex-1" style={{ padding: '10px 0', fontSize: 17 }}>{field()}</div>
              <span data-m="send" role="button" aria-label={sendOn ? 'Send' : 'Voice'} className="mb-[5px] grid shrink-0 place-items-center" style={{ width: 32, height: 32, borderRadius: 16, background: sendOn ? t.accent : 'transparent', color: sendOn ? '#fff' : t.sub }}>
                <Icon name={sendOn ? 'ArrowUp' : 'Mic'} size={sendOn ? 19 : 20} strokeWidth={sendOn ? 2.8 : 2} />
              </span>
            </div>
          </div>
          {!sendOn && (
            <span role="button" aria-label="Voice mode" className="grid shrink-0 place-items-center" style={{ width: 40, height: 40, borderRadius: 20, background: dark ? '#fff' : '#000', color: dark ? '#000' : '#fff' }}>
              <Icon name="AudioLines" size={19} strokeWidth={2.4} />
            </span>
          )}
        </div>
      </Phone>
    );
  }

  /* ---------------- Android ---------------- */
  const expressive = kind === 'm3-expressive';
  const sendOn = hasText || atts.length > 0;
  return (
    <Phone t={t} w={w} h={h}>
      <ChatNav t={t} title={model} />
      <div className="flex-1 overflow-hidden">
        <ChatContext t={t} q={q} a={a} />
      </div>
      <div data-m="composer" className="relative z-10 flex flex-col" style={{ gap: 10, padding: '10px 12px 24px' }}>
        <div className="flex flex-col" style={{ borderRadius: 28, background: dark ? '#2b2930' : M.schh, padding: '8px 8px 8px 8px', gap: 6 }}>
          {atts.length > 0 && (
            <div className="flex" style={{ gap: 8, padding: '6px 6px 2px', overflow: 'hidden' }}>
              {atts.map((x, i) => (
                <Attachment key={i} t={t} a={x} compact />
              ))}
            </div>
          )}
          <div style={{ padding: '8px 12px 4px', minHeight: 32 }}>{field()}</div>
          <div className="flex items-center" style={{ gap: 4 }}>
            <IconBtn name="Plus" size={40} icon={22} color={t.sub} label="Add" />
            {tools.map((x, i) => {
              const [label, ic, on] = parts(x);
              return (
                <span key={i} className="flex items-center" style={{ gap: 6, height: 32, padding: '0 12px', borderRadius: expressive ? 16 : 8, fontSize: 14, fontWeight: 500, whiteSpace: 'nowrap', color: on ? (dark ? '#e8def8' : M.onSec) : t.sub, background: on ? (dark ? '#4a4458' : M.sec) : undefined, border: on ? undefined : `1px solid ${dark ? '#49454f' : M.outlineVar}` }}>
                  <Icon name={ic || 'Sparkles'} size={16} />
                  {label}
                </span>
              );
            })}
            <span className="flex-1" />
            {!sendOn && <IconBtn name="Mic" size={40} icon={22} color={t.sub} label="Voice input" />}
            <span data-m="send" role="button" aria-label={sendOn ? 'Send' : 'Live'} className="grid place-items-center" style={{ width: expressive ? 56 : 48, height: 48, borderRadius: expressive ? (sendOn ? 16 : 24) : 24, background: sendOn ? t.accent : dark ? '#4a4458' : M.sec, color: sendOn ? t.onAccent : dark ? '#e8def8' : M.onSec, transition: 'border-radius .3s' }}>
              <Icon name={sendOn ? 'Send' : 'AudioLines'} size={22} />
            </span>
          </div>
        </div>
      </div>
    </Phone>
  );
}

/* ------------------------------------------------------------------ */
/* Markdown body (shared)                                               */
/* ------------------------------------------------------------------ */

const KW = /\b(const|let|var|function|return|import|from|export|def|await|async|for|in|if|else|class|SELECT|FROM|WHERE|GROUP|BY|ORDER|LIMIT|AS|JOIN|ON|fun|val|struct|print|with|True|False|None|null|true|false)\b/;

/** Tiny syntax colouring: comments, strings, keywords, numbers. */
function CodeLine({ line, dark }: { line: string; dark: boolean }) {
  const c = dark
    ? { kw: '#c792ea', str: '#c3e88d', com: '#697098', num: '#f78c6c', fn: '#82aaff' }
    : { kw: '#c792ea', str: '#c3e88d', com: '#7f8aa3', num: '#f78c6c', fn: '#82aaff' };
  const ci = line.search(/(#|\/\/|--)\s/);
  const body = ci >= 0 ? line.slice(0, ci) : line;
  const comment = ci >= 0 ? line.slice(ci) : '';
  const tokens = body.split(/('[^']*'|"[^"]*"|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]+\b(?=\())/g);
  return (
    <div style={{ whiteSpace: 'pre', minHeight: '1.55em' }}>
      {tokens.map((tk, i) => {
        if (!tk) return null;
        if (/^['"]/.test(tk)) return <span key={i} style={{ color: c.str }}>{tk}</span>;
        if (/^\d/.test(tk)) return <span key={i} style={{ color: c.num }}>{tk}</span>;
        if (i % 2 === 1 && /^[A-Za-z_]+$/.test(tk)) return <span key={i} style={{ color: c.fn }}>{tk}</span>;
        return (
          <span key={i}>
            {tk.split(KW).map((p, j) => (j % 2 === 1 ? <span key={j} style={{ color: c.kw }}>{p}</span> : p))}
          </span>
        );
      })}
      {comment && <span style={{ color: c.com, fontStyle: 'italic' }}>{comment}</span>}
    </div>
  );
}

function CodeBlock({ t, code, lang, fs = 12.5, radius }: { t: Theme; code: string; lang: string; fs?: number; radius?: number }) {
  const r = radius ?? (t.p === 'android' ? 16 : t.p === 'ios' ? 12 : 10);
  const darkCode = t.p === 'web' || t.dark;
  const bg = darkCode ? (t.dark ? '#07080b' : '#0f1320') : t.code;
  const ink = darkCode ? '#e2e8f0' : t.codeInk;
  return (
    <div data-m="code-block" className="overflow-hidden" style={{ borderRadius: r, background: bg, border: t.dark ? `1px solid ${t.line}` : undefined }}>
      <div className="flex items-center justify-between" style={{ padding: '7px 12px', fontSize: 12, color: darkCode ? '#94a3b8' : t.sub, background: darkCode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.035)' }}>
        <span style={{ fontWeight: 500 }}>{lang}</span>
        <span className="flex items-center" style={{ gap: 5 }}>
          <Icon name="Copy" size={13} />
          Copy
        </span>
      </div>
      <div style={{ padding: '10px 14px 12px', fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: fs, lineHeight: 1.55, color: ink, overflow: 'hidden' }}>
        {code.split('\n').map((l, i) => (
          <CodeLine key={i} line={l} dark={darkCode} />
        ))}
      </div>
    </div>
  );
}

/** Bullet text: `Lead::rest` renders the lead in bold. */
function Rich({ s, ink }: { s: string; ink: string }) {
  const [lead, ...rest] = s.split('::');
  if (!rest.length) return <>{lead}</>;
  return (
    <>
      <strong style={{ fontWeight: 600, color: ink }}>{lead}</strong>
      {rest.join('::')}
    </>
  );
}

function Markdown({ t, spec, scale = 1, headingSize }: { t: Theme; spec: ComponentSpec; scale?: number; headingSize?: number }) {
  const fs = (t.p === 'web' ? 14.5 : t.p === 'ios' ? 16 : 15) * scale;
  const heading = str(spec, 'heading');
  const para = str(spec, 'para');
  const bullets = pipes(spec, 'bullets');
  const ordered = bool(spec, 'ordered');
  const code = str(spec, 'code');
  const after = str(spec, 'after');
  return (
    <div data-m="markdown" className="flex min-w-0 flex-col" style={{ gap: 10 * scale, fontSize: fs, lineHeight: 1.6, color: t.ink }}>
      {heading && <div style={{ fontSize: headingSize ?? fs * 1.18, fontWeight: t.p === 'android' ? 500 : 650, letterSpacing: t.p === 'android' ? 0 : -0.3, lineHeight: 1.3, marginTop: 2 }}>{heading}</div>}
      {para && <p style={{ margin: 0 }}>{para}</p>}
      {bullets.length > 0 && (
        <div className="flex flex-col" style={{ gap: 6 * scale }}>
          {bullets.map((b, i) => (
            <div key={i} className="flex" style={{ gap: 10 }}>
              <span className="shrink-0" style={{ width: ordered ? 18 : 10, color: t.sub, fontWeight: ordered ? 600 : 400, textAlign: 'right' }}>{ordered ? `${i + 1}.` : '•'}</span>
              <span className="min-w-0">
                <Rich s={b} ink={t.ink} />
              </span>
            </div>
          ))}
        </div>
      )}
      {code && <CodeBlock t={t} code={code} lang={str(spec, 'lang', 'python')} fs={12.5 * Math.min(scale, 1.05)} />}
      {after && <p style={{ margin: 0 }}>{after}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. AI response                                                       */
/* ------------------------------------------------------------------ */

/**
 * kinds — web: web-flat, web-dark, web-display (oversized heading, reading column);
 * ios: ios-flat, ios-bubble (assistant in a grey bubble), ios-glass;
 * android: m3-flat, m3-card (Expressive surface card), m3-dark.
 */
export function MessageR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-flat' : platform === 'android' ? 'm3-flat' : 'web-flat');
  const dark = bool(spec, 'dark') || kind === 'web-dark' || kind === 'm3-dark';
  const t = theme(platform, dark, str(spec, 'accent') || undefined);
  const user = str(spec, 'user', 'How do I dedupe a CSV of customers by email in Python?');
  const time = str(spec, 'time', '2:14 PM');
  const name = str(spec, 'assistant', 'Lumen');
  const w = num(spec, 'width', platform === 'web' ? 480 : 375);
  const h = num(spec, 'height', 700);

  if (platform === 'web') {
    const display = kind === 'web-display';
    return (
      <Canvas t={t} w={w} pad={24} style={{ gap: 20 }}>
        <UserBubble t={t} text={user} />
        <div data-m="assistant" className="flex" style={{ gap: 12 }}>
          {!display && <AiMark size={28} />}
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 10 }}>
            <div className="flex items-center" style={{ gap: 8, fontSize: 13 }}>
              {display && <AiMark size={20} />}
              <span style={{ fontWeight: 600, color: t.ink }}>{name}</span>
              <span style={{ color: t.faint }}>{time}</span>
            </div>
            <Markdown t={t} spec={spec} headingSize={display ? 26 : undefined} scale={display ? 1.04 : 1} />
          </div>
        </div>
      </Canvas>
    );
  }

  if (platform === 'ios') {
    const glassy = kind === 'ios-glass';
    const bubble = kind === 'ios-bubble';
    return (
      <Phone t={t} w={w} h={h} bg={glassy ? (dark ? AURORA_DARK : AURORA) : t.bg}>
        <ChatNav t={t} title={name} sub={glassy ? undefined : 'Lumen 4.1'} glassy={glassy} />
        <div className="flex flex-1 flex-col overflow-hidden" style={{ padding: '6px 16px 0', gap: 12 }}>
          <span className="self-center" style={{ fontSize: 12, color: t.sub, fontWeight: 500 }}>Today {time}</span>
          <UserBubble t={t} text={user} />
          {bubble ? (
            <div className="flex flex-col" style={{ gap: 4 }}>
              <div data-m="assistant" style={{ maxWidth: '86%', background: t.chip, color: t.chipInk, borderRadius: 20, padding: '10px 14px' }}>
                <Markdown t={t} spec={{ ...spec, code: '' }} scale={0.98} />
              </div>
              <span style={{ fontSize: 12, color: t.sub, paddingLeft: 12 }}>{name} · {time}</span>
            </div>
          ) : (
            <div data-m="assistant" className="flex flex-col" style={glassy ? { ...glass(dark), borderRadius: 24, padding: 16, gap: 10 } : { gap: 10 }}>
              <span className="flex items-center" style={{ gap: 8, fontSize: 13, color: t.sub, fontWeight: 500 }}>
                <AiMark size={22} />
                {name}
              </span>
              <Markdown t={t} spec={spec} />
            </div>
          )}
        </div>
      </Phone>
    );
  }

  const card = kind === 'm3-card';
  return (
    <Phone t={t} w={w} h={h}>
      <ChatNav t={t} title={name} />
      <div className="flex flex-1 flex-col overflow-hidden" style={{ padding: '4px 16px 0', gap: 16 }}>
        <UserBubble t={t} text={user} />
        <div data-m="assistant" className="flex flex-col" style={card ? { background: dark ? '#211f26' : M.sc, borderRadius: 28, padding: 20, gap: 12 } : { gap: 10 }}>
          <span className="flex items-center" style={{ gap: 10, fontSize: 14, color: t.sub, fontWeight: 500 }}>
            <AiMark size={card ? 32 : 26} />
            <span className="flex flex-col" style={{ lineHeight: 1.25 }}>
              <span style={{ color: t.ink }}>{name}</span>
              <span style={{ fontSize: 12 }}>{time}</span>
            </span>
          </span>
          <Markdown t={t} spec={spec} headingSize={card ? 24 : undefined} />
        </div>
      </div>
    </Phone>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Streaming response                                                */
/* ------------------------------------------------------------------ */

/** Last tokens fade in, the caret leads. */
function Partial({ t, text }: { t: Theme; text: string }) {
  const words = text.split(' ');
  const n = words.length;
  return (
    <>
      {words.map((wd, i) => {
        const fromEnd = n - 1 - i;
        return (
          <span key={i} style={{ opacity: fromEnd > 3 ? 1 : 0.4 + fromEnd * 0.2 }}>
            {wd}
            {i < n - 1 ? ' ' : ''}
          </span>
        );
      })}
      <Caret color={t.p === 'web' && !t.dark ? '#2e90fa' : t.accent} />
    </>
  );
}

function SkeletonLines({ t, n = 3 }: { t: Theme; n?: number }) {
  const base = t.dark ? 'rgba(255,255,255,0.07)' : t.p === 'android' ? M.sch : '#eef0f3';
  const hi = t.dark ? 'rgba(255,255,255,0.16)' : '#fff';
  return (
    <div className="flex flex-col" style={{ gap: 9 }}>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} style={{ height: 12, width: i === n - 1 ? '58%' : i % 2 ? '88%' : '100%', borderRadius: 6, backgroundImage: `linear-gradient(90deg, ${base} 0%, ${base} 35%, ${hi} 50%, ${base} 65%, ${base} 100%)`, backgroundSize: '200% 100%', animation: 'b01-shimmer 1.8s linear infinite' }} />
      ))}
    </div>
  );
}

function StopSquare({ size = 12, color }: { size?: number; color: string }) {
  return <span aria-hidden style={{ width: size, height: size, borderRadius: size / 4, background: color, display: 'block' }} />;
}

/**
 * kinds — web: web-pill, web-composer, web-glass; ios: ios-composer, ios-glass, ios-thinking;
 * android: m3-composer, m3-expressive, m3-dark.
 */
export function StreamingR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-composer' : platform === 'android' ? 'm3-composer' : 'web-pill');
  const glassy = kind.endsWith('glass');
  const dark = bool(spec, 'dark') || kind === 'm3-dark' || kind === 'web-glass';
  const t = theme(platform, dark, str(spec, 'accent') || undefined);
  const user = str(spec, 'user', 'Draft a launch email for our new budgeting feature');
  const done = pipes(spec, 'done');
  const partial = str(spec, 'partial');
  const status = str(spec, 'status');
  const thinking = kind === 'ios-thinking';
  const stopLabel = str(spec, 'stopLabel', 'Stop generating');
  const w = num(spec, 'width', platform === 'web' ? 460 : 375);
  const h = num(spec, 'height', 640);
  const fs = platform === 'web' ? 14.5 : platform === 'ios' ? 16 : 15;

  const body = (
    <div data-m="stream" className="flex min-w-0 flex-col" style={{ gap: 10, fontSize: fs, lineHeight: 1.6, color: t.ink }}>
      {status && (
        <span className="flex items-center" style={{ gap: 8 }}>
          {thinking ? <span style={{ width: 8, height: 8, borderRadius: 4, background: t.accent, animation: 'b01-pulse 1.2s ease-in-out infinite' }} /> : <Spinner size={13} color={t.sub} />}
          <Shimmer base={t.sub} hi={t.dark ? '#fff' : t.ink} size={fs - 1}>
            {status}
          </Shimmer>
        </span>
      )}
      {thinking ? (
        <SkeletonLines t={t} n={4} />
      ) : (
        <>
          {done.map((p, i) => (
            <p key={i} style={{ margin: 0 }}>
              <Rich s={p} ink={t.ink} />
            </p>
          ))}
          {partial && (
            <p style={{ margin: 0 }}>
              <Partial t={t} text={partial} />
            </p>
          )}
        </>
      )}
    </div>
  );

  if (platform === 'web') {
    const inComposer = kind === 'web-composer';
    const box: CSSProperties = glassy
      ? { background: 'rgba(17,19,28,0.55)', backdropFilter: 'blur(24px) saturate(160%)', WebkitBackdropFilter: 'blur(24px) saturate(160%)', border: '1px solid rgba(255,255,255,0.12)' }
      : { background: '#fff', border: `1px solid ${LINE}`, boxShadow: '0 8px 24px -12px rgba(16,24,40,0.18)' };
    return (
      <Canvas t={t} w={w} pad={24} bg={glassy ? AURORA_DARK : '#fff'} style={{ gap: 18 }}>
        <UserBubble t={t} text={user} />
        <div className="flex" style={{ gap: 12 }}>
          <AiMark size={28} />
          {body}
        </div>
        <div className="relative flex flex-col items-center" style={{ gap: 10, marginTop: 4 }}>
          {!inComposer && (
            <span data-m="stop" role="button" aria-label={stopLabel} className="flex items-center" style={{ gap: 8, height: 34, padding: '0 14px', borderRadius: 17, fontSize: 13.5, fontWeight: 500, whiteSpace: 'nowrap', color: t.ink, ...(glassy ? glass(true) : { background: '#fff', border: `1px solid ${LINE}`, boxShadow: '0 1px 2px rgba(16,24,40,0.06)' }) }}>
              <StopSquare size={10} color={t.ink} />
              {stopLabel}
            </span>
          )}
          <div className="flex w-full items-center" style={{ ...box, borderRadius: 22, padding: '8px 8px 8px 16px', gap: 8 }}>
            <span className="flex-1" style={{ fontSize: 14.5, color: t.faint }}>Reply to Lumen…</span>
            {inComposer ? (
              <span data-m="stop" role="button" aria-label={stopLabel} title={stopLabel} className="grid place-items-center" style={{ width: 36, height: 36, borderRadius: 18, background: t.dark ? '#fff' : INK }}>
                <StopSquare size={12} color={t.dark ? INK : '#fff'} />
              </span>
            ) : (
              <span className="grid place-items-center" style={{ width: 36, height: 36, borderRadius: 18, background: t.dark ? 'rgba(255,255,255,0.1)' : '#e4e7ec', color: '#fff' }}>
                <Icon name="ArrowUp" size={18} strokeWidth={2.4} />
              </span>
            )}
          </div>
        </div>
      </Canvas>
    );
  }

  if (platform === 'ios')
    return (
      <Phone t={t} w={w} h={h} bg={glassy ? (dark ? AURORA_DARK : AURORA) : t.bg}>
        <ChatNav t={t} title="Lumen" sub={glassy ? undefined : 'Writing…'} glassy={glassy} />
        <div className="flex flex-1 flex-col overflow-hidden" style={{ padding: '6px 16px 0', gap: 14 }}>
          <UserBubble t={t} text={user} />
          <div className="flex flex-col" style={glassy ? { ...glass(dark), borderRadius: 24, padding: 16 } : undefined}>
            {body}
          </div>
        </div>
        <div className="relative z-10 flex items-center" style={{ gap: 8, padding: '8px 12px 30px' }}>
          <span className="grid shrink-0 place-items-center" style={{ width: 40, height: 40, borderRadius: 20, color: t.ink, ...(glassy ? glass(dark) : { background: t.surface }) }}>
            <Icon name="Plus" size={22} />
          </span>
          <div className="flex min-w-0 flex-1 items-center" style={{ height: 44, borderRadius: 22, padding: '0 6px 0 16px', ...(glassy ? glass(dark) : { background: t.raised, border: `1px solid ${dark ? 'rgba(255,255,255,0.12)' : 'rgba(60,60,67,0.2)'}` }) }}>
            <span className="flex-1" style={{ fontSize: 17, color: t.faint }}>Message</span>
            <span data-m="stop" role="button" aria-label={stopLabel} className="grid place-items-center" style={{ width: 32, height: 32, borderRadius: 16, background: t.ink }}>
              <StopSquare size={11} color={t.bg === '#000' ? '#000' : '#fff'} />
            </span>
          </div>
        </div>
      </Phone>
    );

  const expressive = kind === 'm3-expressive';
  return (
    <Phone t={t} w={w} h={h}>
      <ChatNav t={t} title="Lumen" />
      <div className="flex flex-1 flex-col overflow-hidden" style={{ padding: '4px 16px 0', gap: 16 }}>
        <UserBubble t={t} text={user} />
        <div className="flex" style={{ gap: 10 }}>
          <AiMark size={26} />
          {body}
        </div>
      </div>
      <div className="relative z-10 flex flex-col items-center" style={{ gap: 12, padding: '8px 12px 24px' }}>
        {expressive && (
          <span data-m="stop" role="button" aria-label={stopLabel} className="flex items-center" style={{ gap: 10, height: 56, padding: '0 24px 0 20px', borderRadius: 28, background: M.primCont, color: M.onPrimCont, fontSize: 16, fontWeight: 500, boxShadow: '0 3px 8px rgba(0,0,0,0.12)' }}>
            <StopSquare size={14} color={M.onPrimCont} />
            {stopLabel}
          </span>
        )}
        <div className="flex w-full items-center" style={{ height: 56, borderRadius: 28, background: dark ? '#2b2930' : M.schh, padding: '0 6px 0 8px', gap: 4 }}>
          <IconBtn name="Plus" size={40} icon={22} color={t.sub} />
          <span className="flex-1" style={{ fontSize: 16, color: t.sub }}>Ask Lumen</span>
          {!expressive && (
            <span data-m="stop" role="button" aria-label={stopLabel} className="grid place-items-center" style={{ width: 44, height: 44, borderRadius: 14, background: t.accent }}>
              <StopSquare size={14} color={t.onAccent} />
            </span>
          )}
          {expressive && <IconBtn name="Mic" size={44} icon={22} color={t.sub} />}
        </div>
      </div>
    </Phone>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Prompt suggestions                                                */
/* ------------------------------------------------------------------ */

const TONES = ['#2e90fa', '#f79009', '#12b76a', '#ee46bc', '#7a5af8', '#f04438'];

/** Composer stub docked at the bottom of a phone screen. */
function DockComposer({ t, glassy, label = 'Ask anything' }: { t: Theme; glassy?: boolean; label?: string }) {
  if (t.p === 'android')
    return (
      <div className="relative z-10" style={{ padding: '8px 12px 24px' }}>
        <div className="flex items-center" style={{ height: 56, borderRadius: 28, background: t.dark ? '#2b2930' : M.schh, padding: '0 6px 0 8px', gap: 4 }}>
          <IconBtn name="Plus" size={40} icon={22} color={t.sub} />
          <span className="flex-1" style={{ fontSize: 16, color: t.sub }}>{label}</span>
          <IconBtn name="Mic" size={40} icon={22} color={t.sub} />
          <IconBtn name="AudioLines" size={44} icon={20} color={t.dark ? '#e8def8' : M.onSec} bg={t.dark ? '#4a4458' : M.sec} />
        </div>
      </div>
    );
  return (
    <div className="relative z-10 flex items-center" style={{ gap: 8, padding: '8px 12px 30px' }}>
      <span className="grid shrink-0 place-items-center" style={{ width: 40, height: 40, borderRadius: 20, color: t.ink, ...(glassy ? glass(t.dark) : { background: t.surface }) }}>
        <Icon name="Plus" size={22} />
      </span>
      <div className="flex min-w-0 flex-1 items-center" style={{ height: 44, borderRadius: 22, padding: '0 10px 0 16px', ...(glassy ? glass(t.dark) : { background: t.raised, border: `1px solid ${t.dark ? 'rgba(255,255,255,0.12)' : 'rgba(60,60,67,0.2)'}` }) }}>
        <span className="flex-1" style={{ fontSize: 17, color: t.faint }}>{label}</span>
        <Icon name="Mic" size={20} style={{ color: t.sub }} />
      </div>
    </div>
  );
}

/**
 * Items: `Title::subtitle::Icon`. kinds — web: web-starters, web-bento, web-followups;
 * ios: ios-starters, ios-glass, ios-followups; android: m3-greeting, m3-cards, m3-followups.
 */
export function SuggestionsR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-starters' : platform === 'android' ? 'm3-greeting' : 'web-starters');
  const dark = bool(spec, 'dark');
  const t = theme(platform, dark, str(spec, 'accent') || undefined);
  const items = pipes(spec, 'items').map(parts);
  const greeting = str(spec, 'greeting', 'Good afternoon, Maya');
  const sub = str(spec, 'sub', 'How can I help you today?');
  const answer = str(spec, 'answer');
  const w = num(spec, 'width', platform === 'web' ? 480 : 375);
  const h = num(spec, 'height', 640);
  const followups = kind.endsWith('followups');

  const answerTail = (
    <div className="flex" style={{ gap: 10 }}>
      {platform !== 'ios' && <AiMark size={24} />}
      <p style={{ margin: 0, fontSize: platform === 'ios' ? 16 : platform === 'android' ? 15 : 14.5, lineHeight: 1.6, color: t.ink }}>{answer}</p>
    </div>
  );

  if (platform === 'web') {
    if (followups)
      return (
        <Canvas t={t} w={w} pad={24} style={{ gap: 18 }}>
          {answerTail}
          <div data-m="followups" role="list" aria-label="Related questions" className="flex flex-col" style={{ paddingLeft: 36 }}>
            <span className="flex items-center" style={{ gap: 6, fontSize: 13, fontWeight: 600, color: t.ink, paddingBottom: 6 }}>
              <Icon name="Layers" size={15} />
              {str(spec, 'title', 'Related')}
            </span>
            {items.map(([title], i) => (
              <span key={i} role="listitem" className="flex items-center justify-between" style={{ gap: 12, padding: '10px 0', borderTop: `1px solid ${t.line}`, fontSize: 14, color: i === 0 ? t.accent : t.ink, fontWeight: i === 0 ? 500 : 400 }}>
                <span className="min-w-0 truncate" style={{ whiteSpace: 'nowrap' }}>{title}</span>
                <Icon name="Plus" size={16} style={{ color: i === 0 ? t.accent : t.faint, flexShrink: 0 }} />
              </span>
            ))}
          </div>
        </Canvas>
      );
    const bento = kind === 'web-bento';
    return (
      <Canvas t={t} w={w} pad={24} bg={bento ? AURORA : '#fff'} style={{ gap: 20 }}>
        <div className="flex flex-col" style={{ gap: 4, paddingTop: 8 }}>
          {bento && <AiMark size={30} />}
          <span style={{ fontSize: bento ? 30 : 24, fontWeight: 650, letterSpacing: bento ? -1 : -0.6, color: t.ink, lineHeight: 1.15, marginTop: bento ? 10 : 0 }}>{greeting}</span>
          <span style={{ fontSize: 15, color: t.sub }}>{sub}</span>
        </div>
        <div data-m="starters" role="list" className="grid" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gridTemplateRows: bento ? '96px 96px auto' : undefined, gap: 10 }}>
          {items.map(([title, desc, ic], i) => {
            const hero = bento && i === 0;
            return (
              <span key={i} role="listitem" className="flex flex-col justify-between" style={{ gridRow: hero ? 'span 2' : undefined, gridColumn: bento && i === 3 ? 'span 2' : undefined, gap: 10, padding: 14, borderRadius: bento ? 20 : 14, minHeight: bento ? undefined : 92, background: hero ? INK : bento ? 'rgba(255,255,255,0.7)' : '#fff', border: hero ? undefined : `1px solid ${bento ? 'rgba(255,255,255,0.9)' : LINE}`, boxShadow: bento ? '0 1px 2px rgba(16,24,40,0.05)' : undefined, backdropFilter: bento ? 'blur(12px)' : undefined }}>
                <span className="grid place-items-center" style={{ width: 30, height: 30, borderRadius: 9, background: hero ? 'rgba(255,255,255,0.12)' : alpha(TONES[i % TONES.length], 0.12), color: hero ? '#fff' : TONES[i % TONES.length] }}>
                  <Icon name={ic || 'Sparkles'} size={16} />
                </span>
                <span className="flex flex-col" style={{ gap: 2 }}>
                  <span style={{ fontSize: hero ? 16 : 14, fontWeight: 600, color: hero ? '#fff' : t.ink, lineHeight: 1.3 }}>{title}</span>
                  {desc && <span style={{ fontSize: 13, color: hero ? 'rgba(255,255,255,0.65)' : t.sub, lineHeight: 1.35 }}>{desc}</span>}
                </span>
              </span>
            );
          })}
        </div>
      </Canvas>
    );
  }

  if (platform === 'ios') {
    const glassy = kind === 'ios-glass';
    return (
      <Phone t={t} w={w} h={h} bg={glassy ? (dark ? AURORA_DARK : AURORA) : t.bg}>
        <ChatNav t={t} title="Lumen" glassy={glassy} />
        {followups ? (
          <div className="flex flex-1 flex-col overflow-hidden" style={{ padding: '6px 16px 0', gap: 14 }}>
            <UserBubble t={t} text={str(spec, 'user', 'Plan a 3-day trip to Lisbon')} />
            {answerTail}
            <div data-m="followups" className="flex flex-col items-start" style={{ gap: 8, marginTop: 4 }}>
              {items.map(([title], i) => (
                <span key={i} role="button" className="flex items-center" style={{ gap: 8, minHeight: 36, padding: '7px 14px', borderRadius: 18, background: t.surface, fontSize: 15, color: t.ink }}>
                  <Icon name="CornerDownRight" size={15} style={{ color: t.accent }} />
                  {title}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col justify-end overflow-hidden" style={{ gap: 16 }}>
            <div className="flex flex-col items-center" style={{ gap: 10, flex: 1, justifyContent: 'center', padding: '0 24px' }}>
              <AiMark size={44} />
              <span style={{ fontSize: glassy ? 30 : 26, fontWeight: 700, letterSpacing: -0.6, textAlign: 'center', lineHeight: 1.15 }}>{greeting}</span>
              <span style={{ fontSize: 16, color: t.sub, textAlign: 'center' }}>{sub}</span>
            </div>
            {glassy ? (
              <div data-m="starters" className="flex flex-wrap justify-center" style={{ gap: 8, padding: '0 16px' }}>
                {items.map(([title, , ic], i) => (
                  <span key={i} role="button" className="flex items-center" style={{ ...glass(dark), gap: 7, height: 40, padding: '0 15px', borderRadius: 20, fontSize: 15, fontWeight: 500, whiteSpace: 'nowrap' }}>
                    <Icon name={ic || 'Sparkles'} size={16} style={{ color: TONES[i % TONES.length] }} />
                    {title}
                  </span>
                ))}
              </div>
            ) : (
              <div data-m="starters" className="flex" style={{ gap: 10, padding: '0 16px', overflow: 'hidden' }}>
                {items.map(([title, desc], i) => (
                  <span key={i} role="button" className="flex shrink-0 flex-col" style={{ width: 196, padding: '12px 14px', borderRadius: 16, background: t.surface, gap: 2 }}>
                    <span className="truncate" style={{ fontSize: 15, fontWeight: 600, whiteSpace: 'nowrap' }}>{title}</span>
                    <span className="truncate" style={{ fontSize: 15, color: t.sub, whiteSpace: 'nowrap' }}>{desc}</span>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
        <DockComposer t={t} glassy={glassy} />
      </Phone>
    );
  }

  const cards = kind === 'm3-cards';
  return (
    <Phone t={t} w={w} h={h}>
      <ChatNav t={t} title="Lumen" />
      {followups ? (
        <div className="flex flex-1 flex-col overflow-hidden" style={{ padding: '4px 16px 0', gap: 16 }}>
          <UserBubble t={t} text={str(spec, 'user', 'Plan a 3-day trip to Lisbon')} />
          {answerTail}
          <div data-m="followups" className="flex flex-wrap" style={{ gap: 8, paddingLeft: 34 }}>
            {items.map(([title, , ic], i) => (
              <span key={i} role="button" className="flex items-center" style={{ gap: 8, height: 32, padding: '0 16px 0 8px', borderRadius: 8, border: `1px solid ${t.line}`, fontSize: 14, fontWeight: 500, color: t.sub, whiteSpace: 'nowrap' }}>
                <Icon name={ic || 'Sparkles'} size={18} style={{ color: t.accent }} />
                {title}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col justify-end overflow-hidden" style={{ padding: '0 16px', gap: 20 }}>
          <div className="flex flex-col" style={{ gap: 2 }}>
            <span style={{ fontSize: cards ? 32 : 40, fontWeight: 500, lineHeight: 1.12, letterSpacing: -0.5, backgroundImage: 'linear-gradient(90deg, #4f6bed, #9b5de5 45%, #e0569c)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>{greeting}</span>
            <span style={{ fontSize: cards ? 32 : 40, fontWeight: 500, lineHeight: 1.12, letterSpacing: -0.5, color: dark ? '#49454f' : '#c4c0cc' }}>{sub}</span>
          </div>
          {cards ? (
            <div data-m="starters" className="grid" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 8 }}>
              {items.map(([title, desc, ic], i) => (
                <span key={i} role="button" className="flex flex-col justify-between" style={{ minHeight: 104, padding: 16, gap: 10, borderRadius: i === 0 ? 48 : i === 3 ? '28px 28px 28px 8px' : 28, background: i === 0 ? M.primCont : dark ? '#211f26' : M.sc }}>
                  <Icon name={ic || 'Sparkles'} size={22} style={{ color: i === 0 ? M.onPrimCont : t.accent }} />
                  <span className="flex flex-col">
                    <span style={{ fontSize: 15, fontWeight: 500, color: i === 0 ? M.onPrimCont : t.ink, lineHeight: 1.3 }}>{title}</span>
                    {desc && <span style={{ fontSize: 13, color: i === 0 ? alpha(M.onPrimCont, 0.7) : t.sub }}>{desc}</span>}
                  </span>
                </span>
              ))}
            </div>
          ) : (
            <div data-m="starters" className="flex flex-col items-start" style={{ gap: 8 }}>
              {items.map(([title, , ic], i) => (
                <span key={i} role="button" className="flex items-center" style={{ gap: 10, height: 48, padding: '0 20px 0 16px', borderRadius: 24, background: dark ? '#211f26' : M.sc, fontSize: 15, fontWeight: 500, color: t.ink, whiteSpace: 'nowrap' }}>
                  <Icon name={ic || 'Sparkles'} size={20} style={{ color: TONES[i % TONES.length] }} />
                  {title}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
      <DockComposer t={t} label="Ask Lumen" />
    </Phone>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Model picker                                                      */
/* ------------------------------------------------------------------ */

interface Model {
  name: string;
  desc: string;
  badge: string;
  state: string;
  speed: number;
  quality: number;
}
const models = (spec: ComponentSpec): Model[] =>
  pipes(spec, 'models').map((m) => {
    const [name, desc = '', badge = '', state = '', speed = '0', quality = '0'] = parts(m);
    return { name, desc, badge, state, speed: +speed || 0, quality: +quality || 0 };
  });

function Meter({ label, value, color, track }: { label: string; value: number; color: string; track: string }) {
  return (
    <span className="flex items-center" style={{ gap: 6, fontSize: 12, color: track === 'x' ? color : undefined }}>
      <span style={{ width: 44, whiteSpace: 'nowrap' }}>{label}</span>
      <span className="flex" style={{ gap: 2 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} style={{ width: 10, height: 4, borderRadius: 2, background: i < value ? color : track }} />
        ))}
      </span>
    </span>
  );
}

function ModelBadge({ t, text, tone }: { t: Theme; text: string; tone?: string }) {
  if (!text) return null;
  const c = tone ?? (text.toLowerCase().includes('fast') ? '#079455' : text.toLowerCase().includes('new') ? '#1570ef' : '#7a5af8');
  return <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 7px', borderRadius: t.p === 'ios' ? 6 : 999, color: t.dark ? '#fff' : c, background: alpha(c, t.dark ? 0.35 : 0.1), whiteSpace: 'nowrap', letterSpacing: 0.1 }}>{text}</span>;
}

/**
 * Models: `Name::description::badge::state::speed(0-5)::quality(0-5)`, state = selected | locked.
 * kinds — web: web-dropdown, web-modes, web-glass; ios: ios-menu (Liquid Glass), ios-sheet, ios-list;
 * android: m3-menu, m3-sheet, m3-segmented.
 */
export function ModelPickerR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-menu' : platform === 'android' ? 'm3-menu' : 'web-dropdown');
  const dark = bool(spec, 'dark') || kind === 'web-glass';
  const t = theme(platform, dark, str(spec, 'accent') || undefined);
  const ms = models(spec);
  const sel = ms.find((m) => m.state === 'selected') ?? ms[0];
  const w = num(spec, 'width', platform === 'web' ? 420 : 375);
  const h = num(spec, 'height', 600);
  const upsell = str(spec, 'upsell');

  if (platform === 'web') {
    if (kind === 'web-modes') {
      return (
        <Canvas t={t} w={w} pad={20} style={{ gap: 14 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: t.sub }}>{str(spec, 'title', 'Response mode')}</span>
          <div data-m="segmented" role="radiogroup" aria-label="Response mode" className="flex" style={{ padding: 4, gap: 2, borderRadius: 12, background: '#f2f4f7' }}>
            {ms.map((m) => (
              <span key={m.name} role="radio" aria-checked={m === sel} className="flex flex-1 items-center justify-center" style={{ gap: 5, height: 34, borderRadius: 9, fontSize: 13.5, fontWeight: 600, whiteSpace: 'nowrap', color: m === sel ? t.ink : t.sub, background: m === sel ? '#fff' : undefined, boxShadow: m === sel ? '0 1px 3px rgba(16,24,40,0.12)' : undefined }}>
                {m.state === 'locked' && <Icon name="Lock" size={12} />}
                {m.name}
              </span>
            ))}
          </div>
          <div className="flex flex-col" style={{ gap: 8, padding: 14, borderRadius: 12, border: `1px solid ${LINE}` }}>
            <span className="flex items-center" style={{ gap: 8 }}>
              <span style={{ fontSize: 15, fontWeight: 600 }}>{sel.name}</span>
              <ModelBadge t={t} text={sel.badge} />
            </span>
            <span style={{ fontSize: 13.5, color: t.sub, lineHeight: 1.5 }}>{sel.desc}</span>
            <span className="flex" style={{ gap: 18, color: t.sub, marginTop: 2 }}>
              <Meter label="Speed" value={sel.speed} color="#12b76a" track="#eaecf0" />
              <Meter label="Depth" value={sel.quality} color="#7a5af8" track="#eaecf0" />
            </span>
          </div>
        </Canvas>
      );
    }
    const glassy = kind === 'web-glass';
    return (
      <Canvas t={t} w={w} pad={18} bg={glassy ? AURORA_DARK : '#fcfcfd'} style={{ gap: 8, minHeight: 380 }}>
        <span role="button" aria-haspopup="menu" aria-expanded className="flex items-center self-start" style={{ gap: 6, height: 36, padding: '0 10px', borderRadius: 10, fontSize: 17, fontWeight: 600, color: t.ink, background: glassy ? 'rgba(255,255,255,0.08)' : '#f2f4f7' }}>
          {sel.name}
          <Icon name="ChevronDown" size={16} style={{ color: t.sub }} />
        </span>
        <div data-m="menu" role="menu" className="flex flex-col" style={{ width: 320, padding: 6, borderRadius: 16, ...(glassy ? { background: 'rgba(20,22,32,0.7)', backdropFilter: 'blur(24px) saturate(160%)', WebkitBackdropFilter: 'blur(24px) saturate(160%)', border: '1px solid rgba(255,255,255,0.12)', boxShadow: '0 24px 48px -12px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)' } : { background: '#fff', border: `1px solid ${LINE}`, boxShadow: '0 24px 48px -12px rgba(16,24,40,0.22)' }) }}>
          <span style={{ padding: '6px 10px 4px', fontSize: 12, fontWeight: 600, color: t.faint, letterSpacing: 0.2 }}>{str(spec, 'title', 'Model')}</span>
          {ms.map((m) => {
            const on = m === sel;
            const locked = m.state === 'locked';
            return (
              <span key={m.name} role="menuitemradio" aria-checked={on} aria-disabled={locked} className="flex items-start" style={{ gap: 10, padding: '9px 10px', borderRadius: 10, background: on ? (glassy ? 'rgba(255,255,255,0.07)' : '#f9fafb') : undefined, opacity: locked ? 0.75 : 1 }}>
                <span className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
                  <span className="flex items-center" style={{ gap: 7, fontSize: 14, fontWeight: 600, color: t.ink }}>
                    {m.name}
                    <ModelBadge t={t} text={m.badge} />
                  </span>
                  <span style={{ fontSize: 13, color: t.sub, lineHeight: 1.4 }}>{m.desc}</span>
                </span>
                <span className="grid shrink-0 place-items-center" style={{ width: 22, height: 22, marginTop: 1, color: locked ? t.sub : t.ink }}>
                  {on ? <Icon name="Check" size={17} strokeWidth={2.4} /> : locked ? <Icon name="Lock" size={15} /> : null}
                </span>
              </span>
            );
          })}
          {upsell && (
            <>
              <span style={{ height: 1, background: t.line, margin: '6px 4px' }} />
              <span className="flex items-center" style={{ gap: 10, padding: '9px 10px', fontSize: 13.5, color: t.ink }}>
                <span className="grid place-items-center" style={{ width: 26, height: 26, borderRadius: 8, background: 'linear-gradient(135deg, #f59e0b, #ec4899)', color: '#fff' }}>
                  <Icon name="Crown" size={14} />
                </span>
                <span className="flex-1">{upsell}</span>
                <Icon name="ChevronRight" size={15} style={{ color: t.faint }} />
              </span>
            </>
          )}
        </div>
      </Canvas>
    );
  }

  if (platform === 'ios') {
    if (kind === 'ios-menu')
      return (
        <Phone t={t} w={w} h={h} bg={dark ? AURORA_DARK : AURORA}>
          <ChatNav t={t} title={sel.name} glassy />
          <div className="relative flex-1" style={{ padding: '0 16px' }}>
            <div className="pointer-events-none flex flex-col" style={{ gap: 14, padding: '270px 4px 0', opacity: 0.35, filter: 'blur(1px)' }}>
              <UserBubble t={t} text="Summarise this week’s standups" />
              <span style={{ fontSize: 16, lineHeight: 1.5 }}>Three themes stood out: the payments migration slipped two days, design review moved to Thursday…</span>
            </div>
            <div data-m="menu" role="menu" className="absolute flex flex-col" style={{ top: 2, left: '50%', transform: 'translateX(-50%)', width: 290, padding: 6, borderRadius: 26, ...glass(dark), background: dark ? 'rgba(40,40,46,0.72)' : 'rgba(255,255,255,0.72)' }}>
              {ms.map((m, i) => {
                const on = m === sel;
                return (
                  <span key={m.name} role="menuitemradio" aria-checked={on} className="flex items-center" style={{ gap: 10, padding: '10px 12px', minHeight: 44, borderRadius: 18, background: on ? (dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.05)') : undefined, borderTop: i && !on && ms[i - 1] !== sel ? undefined : undefined }}>
                    <span className="grid shrink-0 place-items-center" style={{ width: 18, color: t.ink }}>{on && <Icon name="Check" size={17} strokeWidth={2.6} />}</span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span style={{ fontSize: 17, color: t.ink, letterSpacing: -0.3 }}>{m.name}</span>
                      <span className="truncate" style={{ fontSize: 13, color: t.sub, whiteSpace: 'nowrap' }}>{m.desc}</span>
                    </span>
                    {m.state === 'locked' ? <Icon name="Lock" size={16} style={{ color: t.sub }} /> : m.badge ? <ModelBadge t={t} text={m.badge} /> : null}
                  </span>
                );
              })}
            </div>
          </div>
        </Phone>
      );
    if (kind === 'ios-sheet')
      return (
        <Phone t={t} w={w} h={h}>
          <ChatNav t={t} title="Lumen" />
<ChatContext t={t} q="Which flight is cheaper overall?" a="The 7:05 is €84 all-in versus €97 for the 9:40, even with the early taxi." />
<div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.35)' }} />
          <div data-m="sheet" className="absolute inset-x-0 bottom-0 flex flex-col" style={{ top: 104, borderRadius: '38px 38px 0 0', background: t.surface, padding: '8px 16px 34px', gap: 10 }}>
            <span className="self-center" style={{ width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)' }} />
            <div className="flex items-center justify-between" style={{ padding: '4px 0' }}>
              <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.4 }}>{str(spec, 'title', 'Choose a model')}</span>
              <IconBtn name="X" size={30} icon={16} color={t.sub} bg="rgba(120,120,128,0.16)" />
            </div>
            {ms.map((m) => {
              const on = m === sel;
              return (
                <span key={m.name} role="radio" aria-checked={on} className="flex items-start" style={{ gap: 12, padding: 14, borderRadius: 16, background: '#fff', border: on ? `2px solid ${t.accent}` : '2px solid transparent' }}>
                  <span className="flex min-w-0 flex-1 flex-col" style={{ gap: 4 }}>
                    <span className="flex items-center" style={{ gap: 8, fontSize: 17, fontWeight: 600, letterSpacing: -0.3 }}>
                      {m.name}
                      {m.state !== 'locked' && <ModelBadge t={t} text={m.badge} />}
                    </span>
                    <span style={{ fontSize: 15, color: t.sub, lineHeight: 1.35 }}>{m.desc}</span>
                    <span className="flex" style={{ gap: 14, color: t.sub, marginTop: 2 }}>
                      <Meter label="Speed" value={m.speed} color="#34c759" track="#e5e5ea" />
                      <Meter label="Depth" value={m.quality} color="#af52de" track="#e5e5ea" />
                    </span>
                  </span>
                  {m.state === 'locked' ? (
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#fff', background: 'linear-gradient(135deg, #ff9f0a, #ff375f)', padding: '4px 10px', borderRadius: 12, whiteSpace: 'nowrap' }}>Pro</span>
                  ) : (
                    <span className="grid shrink-0 place-items-center" style={{ width: 24, height: 24, borderRadius: 12, background: on ? t.accent : undefined, border: on ? undefined : '1.5px solid rgba(60,60,67,0.3)', color: '#fff' }}>{on && <Icon name="Check" size={15} strokeWidth={3} />}</span>
                  )}
                </span>
              );
            })}
          </div>
        </Phone>
      );
    return (
      <Phone t={t} w={w} h={h} bg={t.surface}>
        <div className="flex items-center" style={{ padding: '4px 8px 6px', height: 44 }}>
          <span className="flex items-center" style={{ color: t.accent, fontSize: 17, gap: 2 }}>
            <Icon name="ChevronLeft" size={24} strokeWidth={2.4} />
            Settings
          </span>
          <span className="flex-1 text-center" style={{ fontSize: 17, fontWeight: 600, marginRight: 70 }}>Model</span>
        </div>
        <div className="flex flex-col" style={{ padding: '12px 16px', gap: 8 }}>
          <span style={{ fontSize: 13, color: t.sub, padding: '0 16px', textTransform: 'uppercase' }}>{str(spec, 'title', 'Default model')}</span>
          <div data-m="list" role="radiogroup" className="flex flex-col overflow-hidden" style={{ borderRadius: 12, background: '#fff' }}>
            {ms.map((m, i) => (
              <span key={m.name} role="radio" aria-checked={m === sel} className="flex items-center" style={{ minHeight: 60, padding: '8px 16px', gap: 12, borderTop: i ? `0.5px solid ${IOS_SEP}` : undefined }}>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="flex items-center" style={{ gap: 8, fontSize: 17 }}>
                    {m.name}
                    {m.state === 'locked' && <Icon name="Lock" size={14} style={{ color: t.sub }} />}
                  </span>
                  <span style={{ fontSize: 15, color: t.sub }}>{m.desc}</span>
                </span>
                {m === sel && <Icon name="Check" size={20} strokeWidth={2.6} style={{ color: t.accent }} />}
              </span>
            ))}
          </div>
          <span style={{ fontSize: 13, color: t.sub, padding: '0 16px', lineHeight: 1.4 }}>{str(spec, 'footer', 'New chats start with this model. You can switch any time from the chat title.')}</span>
        </div>
      </Phone>
    );
  }

  /* Android */
  if (kind === 'm3-segmented')
    return (
      <Phone t={t} w={w} h={h}>
        <ChatNav t={t} title="New chat" />
        <div className="flex flex-col" style={{ padding: '12px 16px', gap: 16 }}>
          <span style={{ fontSize: 28, fontWeight: 400, lineHeight: 1.2 }}>{str(spec, 'title', 'How should Lumen answer?')}</span>
          <div data-m="button-group" role="radiogroup" className="flex" style={{ gap: 2 }}>
            {ms.map((m, i) => {
              const on = m === sel;
              const first = i === 0, last = i === ms.length - 1;
              return (
                <span key={m.name} role="radio" aria-checked={on} className="flex flex-1 items-center justify-center" style={{ gap: 6, height: 56, fontSize: 15, fontWeight: 500, whiteSpace: 'nowrap', borderRadius: on ? 28 : first ? '28px 8px 8px 28px' : last ? '8px 28px 28px 8px' : 8, background: on ? t.accent : dark ? '#2b2930' : M.sch, color: on ? t.onAccent : t.ink }}>
                  {on ? <Icon name="Check" size={18} /> : m.state === 'locked' ? <Icon name="Lock" size={15} /> : null}
                  {m.name}
                </span>
              );
            })}
          </div>
          <div className="flex flex-col" style={{ gap: 10, padding: 20, borderRadius: 28, background: dark ? '#211f26' : M.sc }}>
            <span className="flex items-center" style={{ gap: 8 }}>
              <span style={{ fontSize: 18, fontWeight: 500 }}>{sel.name}</span>
              <ModelBadge t={t} text={sel.badge} />
            </span>
            <span style={{ fontSize: 15, color: t.sub, lineHeight: 1.5 }}>{sel.desc}</span>
            <span className="flex" style={{ gap: 18, color: t.sub }}>
              <Meter label="Speed" value={sel.speed} color={t.accent} track={M.outlineVar} />
              <Meter label="Depth" value={sel.quality} color={M.tert} track={M.outlineVar} />
            </span>
          </div>
        </div>
      </Phone>
    );
  if (kind === 'm3-sheet')
    return (
      <Phone t={t} w={w} h={h}>
        <ChatNav t={t} title="Lumen" />
<ChatContext t={t} q="Which flight is cheaper overall?" a="The 7:05 is €84 all-in versus €97 for the 9:40, even with the early taxi." />
<div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.32)' }} />
        <div data-m="sheet" className="absolute inset-x-0 bottom-0 flex flex-col" style={{ borderRadius: '28px 28px 0 0', background: t.surface === M.sc ? M.scl : t.surface, padding: '0 0 28px' }}>
          <span className="self-center" style={{ width: 32, height: 4, borderRadius: 2, background: M.onVar, opacity: 0.4, margin: '22px 0' }} />
          <span style={{ fontSize: 22, padding: '0 24px 12px', color: t.ink }}>{str(spec, 'title', 'Model')}</span>
          {ms.map((m) => {
            const on = m === sel;
            return (
              <span key={m.name} role="radio" aria-checked={on} className="flex items-center" style={{ gap: 16, padding: '12px 24px', minHeight: 72 }}>
                <span className="grid shrink-0 place-items-center" style={{ width: 20, height: 20, borderRadius: 10, border: `2px solid ${on ? t.accent : M.onVar}` }}>{on && <span style={{ width: 10, height: 10, borderRadius: 5, background: t.accent }} />}</span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="flex items-center" style={{ gap: 8, fontSize: 16, color: t.ink }}>
                    {m.name}
                    <ModelBadge t={t} text={m.badge} />
                  </span>
                  <span style={{ fontSize: 14, color: t.sub, lineHeight: 1.4 }}>{m.desc}</span>
                </span>
                {m.state === 'locked' && (
                  <span className="flex items-center" style={{ gap: 4, height: 32, padding: '0 12px', borderRadius: 16, background: M.tertCont, color: '#31111d', fontSize: 13, fontWeight: 500 }}>
                    <Icon name="Lock" size={13} /> Upgrade
                  </span>
                )}
              </span>
            );
          })}
        </div>
      </Phone>
    );
  return (
    <Phone t={t} w={w} h={h}>
      <ChatNav t={t} title={sel.name} />
      <div className="relative flex-1">
        <div data-m="menu" role="menu" className="absolute flex flex-col" style={{ top: -8, left: 52, width: 280, padding: '8px 0', borderRadius: 16, background: dark ? '#2b2930' : M.sc, boxShadow: '0 4px 12px rgba(0,0,0,0.14), 0 1px 3px rgba(0,0,0,0.1)' }}>
          {ms.map((m) => {
            const on = m === sel;
            return (
              <span key={m.name} role="menuitemradio" aria-checked={on} className="flex items-center" style={{ gap: 12, padding: '10px 12px', margin: '0 4px', borderRadius: 12, background: on ? (dark ? '#4a4458' : M.sec) : undefined }}>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="flex items-center" style={{ gap: 6, fontSize: 15, fontWeight: 500, color: on ? (dark ? '#e8def8' : M.onSec) : t.ink }}>
                    {m.name}
                    <ModelBadge t={t} text={m.badge} />
                  </span>
                  <span style={{ fontSize: 13, color: t.sub, lineHeight: 1.35 }}>{m.desc}</span>
                </span>
                {on ? <Icon name="Check" size={20} style={{ color: dark ? '#e8def8' : M.onSec }} /> : m.state === 'locked' ? <Icon name="Lock" size={18} style={{ color: t.sub }} /> : null}
              </span>
            );
          })}
          {upsell && (
            <>
              <span style={{ height: 1, background: t.line, margin: '8px 0' }} />
              <span className="flex items-center" style={{ gap: 12, padding: '10px 16px', fontSize: 15, color: t.ink }}>
                <Icon name="Sparkles" size={20} style={{ color: t.accent }} />
                {upsell}
              </span>
            </>
          )}
        </div>
      </div>
    </Phone>
  );
}

/* ------------------------------------------------------------------ */
/* 6. Citations & sources                                               */
/* ------------------------------------------------------------------ */

interface Source {
  domain: string;
  title: string;
  snippet: string;
  hue: number;
}
const sources = (spec: ComponentSpec): Source[] =>
  pipes(spec, 'sources').map((s, i) => {
    const [domain, title = '', snippet = ''] = parts(s);
    return { domain, title, snippet, hue: [215, 15, 150, 270, 40, 330, 190][i % 7] };
  });

/** Favicon stand-in: first letter on a tinted tile. */
function Fav({ s, size = 18, r }: { s: Source; size?: number; r?: number }) {
  return (
    <span aria-hidden className="grid shrink-0 place-items-center" style={{ width: size, height: size, borderRadius: r ?? size * 0.28, background: `hsl(${s.hue} 70% 45%)`, color: '#fff', fontSize: size * 0.55, fontWeight: 700, lineHeight: 1 }}>
      {s.domain.charAt(0).toUpperCase()}
    </span>
  );
}

function CiteChip({ t, n, s, style, active }: { t: Theme; n: number; s?: Source; style: string; active?: boolean }) {
  const bg = active ? t.accent : t.dark ? 'rgba(255,255,255,0.1)' : t.p === 'android' ? M.sec : t.p === 'ios' ? 'rgba(120,120,128,0.14)' : '#eef0f3';
  const fg = active ? t.onAccent : t.dark ? t.ink : t.p === 'android' ? M.onSec : t.sub;
  if (style === 'domain' && s)
    return (
      <span data-m="citation" role="link" aria-label={`Source ${n}: ${s.domain}`} className="inline-flex items-center" style={{ gap: 4, height: 20, padding: '0 7px 0 3px', margin: '0 2px', borderRadius: 10, background: bg, color: fg, fontSize: 11.5, fontWeight: 500, verticalAlign: '0.1em', lineHeight: 1 }}>
        <Fav s={s} size={14} r={7} />
        {s.domain.replace(/\..*$/, '')}
      </span>
    );
  return (
    <span data-m="citation" role="link" aria-label={`Source ${n}`} className="inline-grid place-items-center" style={{ minWidth: 17, height: 17, padding: '0 4px', margin: '0 1px 0 2px', borderRadius: t.p === 'android' ? 9 : 5, background: bg, color: fg, fontSize: 11, fontWeight: 600, verticalAlign: '0.15em', lineHeight: 1 }}>
      {n}
    </span>
  );
}

/** Paragraph text with `[n]` markers turned into chips. */
function Cited({ t, text, srcs, chip, active, fs }: { t: Theme; text: string; srcs: Source[]; chip: string; active?: number; fs: number }) {
  const segs = text.split(/\[(\d+)\]/);
  return (
    <p style={{ margin: 0, fontSize: fs, lineHeight: 1.65, color: t.ink }}>
      {segs.map((seg, i) => (i % 2 === 1 ? <CiteChip key={i} t={t} n={+seg} s={srcs[+seg - 1]} style={chip} active={+seg === active} /> : <span key={i}>{seg}</span>))}
    </p>
  );
}

function SourceCard({ t, s, n, w = 150 }: { t: Theme; s: Source; n: number; w?: number | string }) {
  const r = t.p === 'android' ? 16 : 12;
  return (
    <span data-m="source-card" className={`flex flex-col ${w === 'flex' ? '' : 'shrink-0'}`} style={{ width: w === 'flex' ? undefined : w, flex: w === 'flex' ? '1 1 0' : undefined, minWidth: 0, gap: 6, padding: 10, borderRadius: r, background: t.dark ? 'rgba(255,255,255,0.05)' : t.p === 'android' ? M.sc : t.p === 'ios' ? IOS_BG : '#f9fafb', border: t.p === 'web' && !t.dark ? `1px solid ${LINE}` : undefined }}>
      <span style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.35, color: t.ink, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{s.title}</span>
      <span className="flex items-center" style={{ gap: 6, fontSize: 12, color: t.sub }}>
        <Fav s={s} size={16} />
        <span className="min-w-0 truncate" style={{ whiteSpace: 'nowrap' }}>{s.domain}</span>
        <span style={{ marginLeft: 'auto', color: t.faint }}>{n}</span>
      </span>
    </span>
  );
}

function Preview({ t, s, n, style }: { t: Theme; s: Source; n: number; style?: CSSProperties }) {
  return (
    <div data-m="preview" role="tooltip" className="flex flex-col" style={{ width: 260, gap: 8, padding: 14, borderRadius: t.p === 'ios' ? 22 : t.p === 'android' ? 16 : 12, background: t.dark ? '#1b1f29' : '#fff', border: t.p === 'web' ? `1px solid ${t.line}` : undefined, boxShadow: '0 16px 40px -10px rgba(16,24,40,0.28)', ...style }}>
      <span className="flex items-center" style={{ gap: 8, fontSize: 12.5, color: t.sub }}>
        <Fav s={s} size={18} />
        <span className="flex-1 truncate" style={{ whiteSpace: 'nowrap' }}>{s.domain}</span>
        <span style={{ fontSize: 11.5, color: t.faint }}>[{n}]</span>
      </span>
      <span style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.35, color: t.ink }}>{s.title}</span>
      <span style={{ fontSize: 13, lineHeight: 1.5, color: t.sub }}>{s.snippet}</span>
      <span className="flex items-center" style={{ gap: 4, fontSize: 13, fontWeight: 500, color: t.accent === INK ? '#1570ef' : t.accent }}>
        Open source <Icon name="ArrowUpRight" size={14} />
      </span>
    </div>
  );
}

/**
 * Text uses `[n]` markers; sources: `domain::title::snippet`. chip: num | domain.
 * kinds — web: web-inline, web-hover, web-panel; ios: ios-inline, ios-sheet, ios-glass;
 * android: m3-inline, m3-carousel, m3-sheet.
 */
export function CitationsR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-inline' : platform === 'android' ? 'm3-inline' : 'web-inline');
  const dark = bool(spec, 'dark');
  const t = theme(platform, dark, str(spec, 'accent') || undefined);
  const srcs = sources(spec);
  const text = str(spec, 'text');
  const chip = str(spec, 'chip', 'num');
  const active = num(spec, 'active', 0);
  const user = str(spec, 'user', 'Is the Lisbon metro extending to Alcântara?');
  const w = num(spec, 'width', platform === 'web' ? 480 : 375);
  const h = num(spec, 'height', 640);
  const fs = platform === 'web' ? 14.5 : platform === 'ios' ? 16 : 15;
  const header = (
    <span className="flex items-center" style={{ gap: 8, fontSize: 13, fontWeight: 600, color: t.ink }}>
      <span className="flex">
        {srcs.slice(0, 3).map((s, i) => (
          <span key={i} style={{ marginLeft: i ? -5 : 0, borderRadius: 9, boxShadow: `0 0 0 2px ${t.bg.startsWith('#') ? t.bg : '#fff'}` }}>
            <Fav s={s} size={18} r={9} />
          </span>
        ))}
      </span>
      {srcs.length} sources
    </span>
  );

  if (platform === 'web') {
    if (kind === 'web-panel')
      return (
        <Canvas t={t} w={w} pad={0} style={{ overflow: 'hidden' }}>
          <div className="flex flex-col" style={{ padding: 20, gap: 12 }}>
            <span style={{ fontSize: 18, fontWeight: 650, letterSpacing: -0.3 }}>{user}</span>
            <Cited t={t} text={text} srcs={srcs} chip={chip} fs={fs} active={active} />
          </div>
          <div data-m="sources" role="list" aria-label="Sources" className="flex flex-col" style={{ borderTop: `1px solid ${t.line}`, background: t.surface, padding: '12px 12px 14px' }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: t.sub, padding: '0 8px 6px', letterSpacing: 0.3, textTransform: 'uppercase' }}>Sources</span>
            {srcs.map((s, i) => (
              <span key={i} role="listitem" className="flex items-center" style={{ gap: 10, padding: '8px', borderRadius: 8, background: i + 1 === active ? '#fff' : undefined, boxShadow: i + 1 === active ? '0 1px 2px rgba(16,24,40,0.08)' : undefined }}>
                <span style={{ width: 16, fontSize: 12, fontWeight: 600, color: t.faint, textAlign: 'right' }}>{i + 1}</span>
                <Fav s={s} size={20} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate" style={{ fontSize: 13.5, fontWeight: 500, whiteSpace: 'nowrap' }}>{s.title}</span>
                  <span style={{ fontSize: 12, color: t.sub }}>{s.domain}</span>
                </span>
                <Icon name="ExternalLink" size={14} style={{ color: t.faint }} />
              </span>
            ))}
          </div>
        </Canvas>
      );
    const hover = kind === 'web-hover';
    return (
      <Canvas t={t} w={w} pad={22} style={{ gap: 14 }}>
        <div className="flex" style={{ gap: 12 }}>
          <AiMark size={26} />
          <div className="relative flex min-w-0 flex-1 flex-col" style={{ gap: 14 }}>
            {!hover && header}
            <Cited t={t} text={text} srcs={srcs} chip={chip} fs={fs} active={hover ? active : undefined} />
            {hover && srcs[active - 1] && <Preview t={t} s={srcs[active - 1]} n={active} style={{ position: 'absolute', top: num(spec, 'previewTop', 52), left: num(spec, 'previewLeft', 60), zIndex: 5 }} />}
            {!hover && (
              <div className="flex" style={{ gap: 8 }}>
                {srcs.slice(0, 2).map((s, i) => (
                  <SourceCard key={i} t={t} s={s} n={i + 1} w="flex" />
                ))}
                {srcs.length > 2 && (
                  <span className="flex shrink-0 flex-col justify-between" style={{ width: 92, padding: 10, borderRadius: 12, background: '#f9fafb', border: `1px solid ${LINE}` }}>
                    <span className="flex">
                      {srcs.slice(2, 5).map((s, i) => (
                        <span key={i} style={{ marginLeft: i ? -4 : 0 }}>
                          <Fav s={s} size={18} r={9} />
                        </span>
                      ))}
                    </span>
                    <span style={{ fontSize: 12.5, color: t.sub, fontWeight: 500 }}>+{srcs.length - 2} more</span>
                  </span>
                )}
              </div>
            )}
            {hover && <div style={{ height: 150 }} />}
          </div>
        </div>
      </Canvas>
    );
  }

  const answer = (
    <div className="flex flex-col" style={{ gap: 12 }}>
      {header}
      <Cited t={t} text={text} srcs={srcs} chip={chip} fs={fs} active={kind === 'ios-glass' ? active : undefined} />
    </div>
  );

  if (platform === 'ios') {
    if (kind === 'ios-sheet' || kind === 'ios-glass') {
      const glassy = kind === 'ios-glass';
      return (
        <Phone t={t} w={w} h={h} bg={glassy ? AURORA : t.bg}>
          <ChatNav t={t} title="Lumen" glassy={glassy} />
          <div className="relative flex flex-1 flex-col" style={{ padding: '6px 16px', gap: 14 }}>
            <UserBubble t={t} text={user} />
            {answer}
            {glassy && srcs[active - 1] && <Preview t={t} s={srcs[active - 1]} n={active} style={{ ...glass(false), background: 'rgba(255,255,255,0.75)', position: 'absolute', left: 40, top: num(spec, 'previewTop', 230), width: 290 }} />}
          </div>
          {!glassy && (
            <div data-m="sheet" className="absolute inset-x-0 bottom-0 z-20 flex flex-col" style={{ height: 330, borderRadius: '38px 38px 0 0', background: '#fff', boxShadow: '0 -8px 30px rgba(0,0,0,0.14)', padding: '8px 0 30px' }}>
              <span className="self-center" style={{ width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)' }} />
              <div className="flex items-center justify-between" style={{ padding: '10px 20px 6px' }}>
                <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.4 }}>Sources</span>
                <span style={{ fontSize: 17, color: t.accent, fontWeight: 600 }}>Done</span>
              </div>
              {srcs.map((s, i) => (
                <span key={i} className="flex items-center" style={{ gap: 12, padding: '0 20px', minHeight: 60 }}>
                  <Fav s={s} size={30} r={8} />
                  <span className="flex min-w-0 flex-1 flex-col" style={{ borderBottom: i < srcs.length - 1 ? `0.5px solid ${IOS_SEP}` : undefined, padding: '9px 0' }}>
                    <span className="truncate" style={{ fontSize: 16, whiteSpace: 'nowrap' }}>{s.title}</span>
                    <span style={{ fontSize: 13, color: t.sub }}>{i + 1} · {s.domain}</span>
                  </span>
                </span>
              ))}
            </div>
          )}
        </Phone>
      );
    }
    return (
      <Phone t={t} w={w} h={h}>
        <ChatNav t={t} title="Lumen" />
        <div className="flex flex-1 flex-col overflow-hidden" style={{ padding: '6px 16px', gap: 14 }}>
          <UserBubble t={t} text={user} />
          {answer}
          <div data-m="sources" className="flex" style={{ gap: 8, marginRight: -16 }}>
            {srcs.map((s, i) => (
              <SourceCard key={i} t={t} s={s} n={i + 1} w={150} />
            ))}
          </div>
        </div>
      </Phone>
    );
  }

  if (kind === 'm3-carousel')
    return (
      <Phone t={t} w={w} h={h}>
        <ChatNav t={t} title="Lumen" />
        <div className="flex flex-1 flex-col overflow-hidden" style={{ padding: '4px 16px', gap: 16 }}>
          <UserBubble t={t} text={user} />
          <span style={{ fontSize: 14, fontWeight: 500, color: t.sub }}>Sources</span>
          <div data-m="carousel" className="flex" style={{ gap: 8, height: 168, marginTop: -6 }}>
            {srcs.slice(0, 3).map((s, i) => (
              <span key={i} className="relative flex shrink-0 flex-col justify-end overflow-hidden" style={{ width: i === 0 ? 196 : i === 1 ? 96 : 40, borderRadius: 28, padding: i === 0 ? 14 : 0, background: `linear-gradient(170deg, hsl(${s.hue} 60% 62%), hsl(${s.hue + 30} 55% 30%))` }}>
                {i === 0 && (
                  <>
                    <span className="flex items-center" style={{ gap: 6, fontSize: 12, color: 'rgba(255,255,255,0.85)' }}>
                      <span style={{ background: '#fff', borderRadius: 6 }}><Fav s={s} size={18} r={6} /></span>
                      {s.domain}
                    </span>
                    <span style={{ fontSize: 15, fontWeight: 500, color: '#fff', lineHeight: 1.3, marginTop: 6 }}>{s.title}</span>
                  </>
                )}
              </span>
            ))}
          </div>
          <div className="flex" style={{ gap: 10 }}>
            <AiMark size={26} />
            <Cited t={t} text={text} srcs={srcs} chip={chip} fs={fs} />
          </div>
        </div>
      </Phone>
    );
  return (
    <Phone t={t} w={w} h={h}>
      <ChatNav t={t} title="Lumen" />
      <div className="flex flex-1 flex-col overflow-hidden" style={{ padding: '4px 16px', gap: 14 }}>
        <UserBubble t={t} text={user} />
        <div className="flex" style={{ gap: 10 }}>
          <AiMark size={26} />
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 12 }}>
            <Cited t={t} text={text} srcs={srcs} chip={chip} fs={fs} active={kind === 'm3-sheet' ? active : undefined} />
            {kind === 'm3-inline' && (
              <span role="button" className="flex items-center self-start" style={{ gap: 8, height: 40, padding: '0 16px 0 12px', borderRadius: 20, background: dark ? '#4a4458' : M.sec, color: dark ? '#e8def8' : M.onSec, fontSize: 14, fontWeight: 500 }}>
                <span className="flex">
                  {srcs.slice(0, 3).map((s, i) => (
                    <span key={i} style={{ marginLeft: i ? -5 : 0, borderRadius: 9, boxShadow: `0 0 0 2px ${M.sec}` }}>
                      <Fav s={s} size={18} r={9} />
                    </span>
                  ))}
                </span>
                Sources · {srcs.length}
              </span>
            )}
          </div>
        </div>
      </div>
      {kind === 'm3-sheet' && (
        <div data-m="sheet" className="absolute inset-x-0 bottom-0 z-20 flex flex-col" style={{ borderRadius: '28px 28px 0 0', background: M.scl, boxShadow: '0 -2px 12px rgba(0,0,0,0.12)', padding: '0 0 26px' }}>
          <span className="self-center" style={{ width: 32, height: 4, borderRadius: 2, background: M.onVar, opacity: 0.4, margin: '18px 0 14px' }} />
          {srcs.slice(0, 4).map((s, i) => (
            <span key={i} className="flex items-center" style={{ gap: 16, padding: '0 20px', minHeight: 64, background: i + 1 === active ? M.sec : undefined }}>
              <Fav s={s} size={36} r={18} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate" style={{ fontSize: 16, whiteSpace: 'nowrap', color: M.onSurface }}>{s.title}</span>
                <span style={{ fontSize: 14, color: M.onVar }}>[{i + 1}] {s.domain}</span>
              </span>
              <Icon name="ArrowUpRight" size={20} style={{ color: M.onVar }} />
            </span>
          ))}
        </div>
      )}
    </Phone>
  );
}

/* ------------------------------------------------------------------ */
/* 7. Reasoning disclosure                                              */
/* ------------------------------------------------------------------ */

function ReasonSteps({ t, steps, live, rail = true }: { t: Theme; steps: string[][]; live?: boolean; rail?: boolean }) {
  const fs = t.p === 'web' ? 13.5 : t.p === 'ios' ? 15 : 14;
  return (
    <ol data-m="steps" className="flex flex-col" style={{ margin: 0, padding: 0, listStyle: 'none' }}>
      {steps.map(([title, detail], i) => {
        const last = i === steps.length - 1;
        const running = live && last;
        return (
          <li key={i} className="flex" style={{ gap: 12 }}>
            <span className="flex shrink-0 flex-col items-center" style={{ width: 14 }}>
              <span style={{ width: 7, height: 7, borderRadius: 4, marginTop: 7, background: running ? t.accent : t.faint, boxShadow: running ? `0 0 0 4px ${alpha(t.accent.startsWith('#') ? t.accent : '#6366f1', 0.18)}` : undefined, animation: running ? 'b01-pulse 1.2s ease-in-out infinite' : undefined }} />
              {rail && !last && <span style={{ flex: 1, width: 1.5, background: t.line, marginTop: 4 }} />}
            </span>
            <span className="flex min-w-0 flex-col" style={{ paddingBottom: last ? 0 : 12, gap: 2 }}>
              {running ? (
                <Shimmer base={t.sub} hi={t.dark ? '#fff' : t.ink} size={fs} weight={600}>
                  {title}
                </Shimmer>
              ) : (
                <span style={{ fontSize: fs, fontWeight: 600, color: t.ink }}>{title}</span>
              )}
              {detail && <span style={{ fontSize: fs, lineHeight: 1.55, color: t.sub }}>{detail}{running && <Caret color={t.sub} />}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Steps: `Title::detail`. kinds — web: web-collapsed, web-expanded, web-live;
 * ios: ios-collapsed, ios-expanded, ios-glass (live); android: m3-collapsed, m3-expanded, m3-live.
 */
export function ReasoningR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-collapsed' : platform === 'android' ? 'm3-collapsed' : 'web-collapsed');
  const dark = bool(spec, 'dark');
  const t = theme(platform, dark, str(spec, 'accent') || undefined);
  const steps = pipes(spec, 'steps').map(parts);
  const label = str(spec, 'label', 'Thought for 12s');
  const answer = str(spec, 'answer');
  const user = str(spec, 'user', 'Which is cheaper overall: the 7:05 or the 9:40 flight to Porto?');
  const expanded = kind.endsWith('expanded');
  const live = kind.endsWith('live') || kind === 'ios-glass';
  const w = num(spec, 'width', platform === 'web' ? 460 : 375);
  const h = num(spec, 'height', 640);
  const fs = platform === 'web' ? 14.5 : platform === 'ios' ? 16 : 15;

  const ans = answer && !live && (
    <p style={{ margin: 0, fontSize: fs, lineHeight: 1.6, color: t.ink }}>
      <Rich s={answer} ink={t.ink} />
    </p>
  );

  if (platform === 'web') {
    return (
      <Canvas t={t} w={w} pad={22} style={{ gap: 16 }}>
        <UserBubble t={t} text={user} />
        <div className="flex" style={{ gap: 12 }}>
          <AiMark size={26} />
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 12 }}>
            <span data-m="disclosure" role="button" aria-expanded={expanded || live} className="flex items-center self-start" style={{ gap: 6, fontSize: 14, fontWeight: 500, color: t.sub, height: 26 }}>
              {live ? (
                <>
                  <Icon name="Brain" size={15} style={{ color: t.accent === INK ? '#7a5af8' : t.accent }} />
                  <Shimmer base={t.sub} hi={t.ink} size={14}>
                    {str(spec, 'liveLabel', 'Thinking')}
                  </Shimmer>
                  <span style={{ color: t.faint, fontVariantNumeric: 'tabular-nums' }}>· {str(spec, 'elapsed', '6s')}</span>
                </>
              ) : (
                <>
                  {label}
                  <Icon name={expanded ? 'ChevronDown' : 'ChevronRight'} size={15} />
                </>
              )}
            </span>
            {(expanded || live) && (
              <div style={{ paddingLeft: 2, borderLeft: expanded ? `2px solid ${t.line}` : undefined, paddingTop: 2 }}>
                <div style={{ paddingLeft: expanded ? 12 : 0 }}>
                  <ReasonSteps t={t} steps={steps} live={live} rail={!expanded} />
                </div>
              </div>
            )}
            {ans}
          </div>
        </div>
      </Canvas>
    );
  }

  if (platform === 'ios') {
    const glassy = kind === 'ios-glass';
    return (
      <Phone t={t} w={w} h={h} bg={glassy ? (dark ? AURORA_DARK : AURORA) : t.bg}>
        <ChatNav t={t} title="Lumen" glassy={glassy} />
        <div className="flex flex-1 flex-col overflow-hidden" style={{ padding: '6px 16px', gap: 14 }}>
          <UserBubble t={t} text={user} />
          {expanded || glassy ? (
            <div data-m="disclosure" className="flex flex-col" style={{ gap: 12, padding: 16, borderRadius: 22, ...(glassy ? glass(dark) : { background: t.surface }) }}>
              <span className="flex items-center" style={{ gap: 8, fontSize: 15, fontWeight: 600, color: t.sub }}>
                <Icon name="Brain" size={17} style={{ color: glassy ? '#af52de' : t.sub }} />
                {glassy ? (
                  <Shimmer base={t.sub} hi={t.ink} size={15} weight={600}>
                    {str(spec, 'liveLabel', 'Thinking')}
                  </Shimmer>
                ) : (
                  label
                )}
                <span className="flex-1" />
                <Icon name={glassy ? 'ChevronDown' : 'ChevronUp'} size={17} />
              </span>
              <ReasonSteps t={t} steps={steps} live={glassy} />
            </div>
          ) : (
            <span data-m="disclosure" role="button" aria-expanded={false} className="flex items-center self-start" style={{ gap: 6, height: 32, padding: '0 12px', borderRadius: 16, background: t.surface, fontSize: 15, color: t.sub }}>
              <Icon name="Brain" size={15} />
              {label}
              <Icon name="ChevronRight" size={14} strokeWidth={2.6} />
            </span>
          )}
          {ans}
        </div>
      </Phone>
    );
  }

  return (
    <Phone t={t} w={w} h={h}>
      <ChatNav t={t} title="Lumen" />
      <div className="flex flex-1 flex-col overflow-hidden" style={{ padding: '4px 16px', gap: 16 }}>
        <UserBubble t={t} text={user} />
        <div className="flex" style={{ gap: 10 }}>
          <AiMark size={26} />
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 12 }}>
            {expanded || live ? (
              <div data-m="disclosure" className="flex flex-col" style={{ borderRadius: 28, background: dark ? '#211f26' : M.sc, padding: '6px 16px 16px', gap: 8 }}>
                <span className="flex items-center" style={{ gap: 8, height: 44, fontSize: 14, fontWeight: 500, color: t.ink }}>
                  {live ? (
                    <>
                      <Spinner size={16} color={t.accent} />
                      <Shimmer base={t.sub} hi={t.ink} size={14}>
                        {str(spec, 'liveLabel', 'Thinking')}
                      </Shimmer>
                    </>
                  ) : (
                    label
                  )}
                  <span className="flex-1" />
                  <Icon name={live ? 'ChevronDown' : 'ChevronUp'} size={20} style={{ color: t.sub }} />
                </span>
                <ReasonSteps t={t} steps={steps} live={live} />
              </div>
            ) : (
              <span data-m="disclosure" role="button" aria-expanded={false} className="flex items-center self-start" style={{ gap: 8, height: 40, padding: '0 12px 0 16px', borderRadius: 20, background: dark ? '#4a4458' : M.sec, color: dark ? '#e8def8' : M.onSec, fontSize: 14, fontWeight: 500 }}>
                {str(spec, 'showLabel', 'Show thinking')}
                <Icon name="ChevronDown" size={18} />
              </span>
            )}
            {ans}
          </div>
        </div>
      </div>
    </Phone>
  );
}

/* ------------------------------------------------------------------ */
/* 8. Tool call                                                         */
/* ------------------------------------------------------------------ */

const STATUS_C = { done: '#17b26a', failed: '#f04438' };

function StatusIcon({ t, status, size = 16 }: { t: Theme; status: string; size?: number }) {
  if (status === 'running') return <Spinner size={size - 2} color={t.accent === INK ? '#1570ef' : t.accent} />;
  if (status === 'failed') return <Icon name="CircleX" size={size} style={{ color: t.p === 'android' ? M.error : STATUS_C.failed }} aria-label="Failed" />;
  if (status === 'queued') return <Icon name="CircleDashed" size={size} style={{ color: t.faint }} aria-label="Queued" />;
  return <Icon name="CircleCheck" size={size} style={{ color: STATUS_C.done }} aria-label="Done" />;
}

/** Output panel: lines prefixed `$ ` read as commands. */
function ToolOutput({ t, text }: { t: Theme; text: string }) {
  const darkOut = t.p === 'web' || t.dark;
  return (
    <div data-m="output" style={{ borderRadius: t.p === 'android' ? 16 : 10, background: darkOut ? '#0b0e14' : t.code, padding: '10px 12px', fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 12, lineHeight: 1.6, color: darkOut ? '#cbd5e1' : t.codeInk, overflow: 'hidden' }}>
      {text.split('\n').map((l, i) => (
        <div key={i} style={{ whiteSpace: 'pre', color: l.startsWith('$') ? (darkOut ? '#7dd3fc' : t.accent) : l.startsWith('!') ? '#f97066' : l.startsWith('✓') ? '#4ade80' : undefined }}>
          {l}
        </div>
      ))}
    </div>
  );
}

/**
 * Steps: `Label::meta::status::Icon`, status = done | running | failed | queued; `open` = index of
 * the expanded step (-1 none) with `output`. kinds — web: web-steps, web-expanded, web-console (dark);
 * ios: ios-steps, ios-expanded, ios-glass (live progress); android: m3-steps, m3-expanded, m3-expressive.
 */
export function ToolCallR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-steps' : platform === 'android' ? 'm3-steps' : 'web-steps');
  const dark = bool(spec, 'dark') || kind === 'web-console';
  const t = theme(platform, dark, str(spec, 'accent') || undefined);
  const steps = pipes(spec, 'steps').map(parts);
  const open = num(spec, 'open', -1);
  const output = str(spec, 'output');
  const title = str(spec, 'title', 'Working on it');
  const user = str(spec, 'user', 'Find the 3 cheapest coworking day passes near Cais do Sodré and add them to my sheet');
  const w = num(spec, 'width', platform === 'web' ? 480 : 375);
  const h = num(spec, 'height', 660);
  const doneN = steps.filter((s) => s[2] === 'done').length;

  const rows = (fs: number, rowH: number, divider: boolean) =>
    steps.map(([label, meta, status = 'done', ic], i) => {
      const isOpen = i === open;
      return (
        <li key={i} className="flex flex-col" style={{ borderTop: divider && i ? `${t.p === 'ios' ? 0.5 : 1}px solid ${t.line}` : undefined }}>
          <span role="button" aria-expanded={isOpen} className="flex items-center" style={{ gap: 10, minHeight: rowH, padding: t.p === 'web' ? '0 12px' : '0 14px' }}>
            <span className="grid shrink-0 place-items-center" style={{ width: 28, height: 28, borderRadius: t.p === 'android' ? 14 : 8, background: t.dark ? 'rgba(255,255,255,0.06)' : t.p === 'android' ? M.sch : t.p === 'ios' ? IOS_BG : '#f2f4f7', color: t.sub }}>
              <Icon name={ic || 'Wrench'} size={15} />
            </span>
            <span className={`flex min-w-0 flex-1 ${t.p === 'web' ? 'items-baseline' : 'flex-col'}`} style={{ gap: t.p === 'web' ? 6 : 0, padding: t.p === 'web' ? 0 : '6px 0' }}>
              {status === 'running' ? (
                <span className="block min-w-0 overflow-hidden" style={{ lineHeight: 1.3 }}>
                  <Shimmer base={t.sub} hi={t.ink} size={fs} weight={500}>
                    {label}
                  </Shimmer>
                </span>
              ) : (
                <span className="truncate" style={{ fontSize: fs, fontWeight: 500, color: status === 'queued' ? t.faint : t.ink, whiteSpace: 'nowrap', lineHeight: 1.3 }}>{label}</span>
              )}
              {meta && <span className="truncate" style={{ fontSize: fs - (t.p === 'web' ? 1.5 : 2.5), color: status === 'failed' ? (t.p === 'android' ? M.error : STATUS_C.failed) : t.p === 'web' ? t.faint : t.sub, whiteSpace: 'nowrap', lineHeight: 1.3 }}>{t.p === 'web' ? '· ' : ''}{meta}</span>}
            </span>
            <StatusIcon t={t} status={status} />
            {status !== 'queued' && <Icon name={isOpen ? 'ChevronUp' : 'ChevronDown'} size={15} style={{ color: t.faint, flexShrink: 0 }} />}
          </span>
          {isOpen && output && (
            <div style={{ padding: t.p === 'web' ? '0 12px 12px 50px' : '0 14px 14px 52px' }}>
              <ToolOutput t={t} text={output} />
            </div>
          )}
        </li>
      );
    });

  if (platform === 'web') {
    const consoleMode = kind === 'web-console';
    return (
      <Canvas t={t} w={w} pad={22} style={{ gap: 14 }}>
        <UserBubble t={t} text={user} />
        <div className="flex" style={{ gap: 12 }}>
          <AiMark size={26} />
          <div data-m="agent-steps" className="flex min-w-0 flex-1 flex-col overflow-hidden" style={{ borderRadius: 12, border: `1px solid ${t.line}`, background: consoleMode ? '#0f1219' : '#fff' }}>
            <span className="flex items-center" style={{ gap: 8, height: 40, padding: '0 12px', fontSize: 13, fontWeight: 600, color: t.ink, borderBottom: `1px solid ${t.line}`, background: consoleMode ? 'rgba(255,255,255,0.03)' : t.surface }}>
              {steps.some((s) => s[2] === 'running') ? <Spinner size={13} color={consoleMode ? '#a5b4fc' : '#1570ef'} /> : <Icon name="ListChecks" size={15} />}
              {title}
              <span className="flex-1" />
              <span style={{ fontWeight: 500, color: t.faint, fontVariantNumeric: 'tabular-nums' }}>{doneN}/{steps.length} · {str(spec, 'elapsed', '38s')}</span>
            </span>
            <ol className="flex flex-col" style={{ margin: 0, padding: 0, listStyle: 'none' }}>{rows(13.5, 44, true)}</ol>
          </div>
        </div>
      </Canvas>
    );
  }

  if (platform === 'ios') {
    if (kind === 'ios-glass') {
      const cur = steps.find((s) => s[2] === 'running') ?? steps[steps.length - 1];
      const pct = Math.round((doneN / Math.max(steps.length, 1)) * 100);
      return (
        <Phone t={t} w={w} h={h} bg={dark ? AURORA_DARK : AURORA}>
          <ChatNav t={t} title="Lumen" glassy />
          <div className="flex flex-1 flex-col" style={{ padding: '6px 16px', gap: 14 }}>
            <UserBubble t={t} text={user} />
            <div data-m="agent-steps" className="flex flex-col" style={{ ...glass(dark), borderRadius: 26, padding: 16, gap: 12 }}>
              <span className="flex items-center" style={{ gap: 10 }}>
                <AiMark size={30} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span style={{ fontSize: 15, fontWeight: 600 }}>{title}</span>
                  <Shimmer base={t.sub} hi={t.ink} size={14}>
                    {cur?.[0]}
                  </Shimmer>
                </span>
                <span style={{ fontSize: 13, color: t.sub, fontVariantNumeric: 'tabular-nums' }}>{doneN} of {steps.length}</span>
              </span>
              <span role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} style={{ height: 6, borderRadius: 3, background: 'rgba(120,120,128,0.2)', overflow: 'hidden' }}>
                <span style={{ display: 'block', width: `${pct}%`, height: '100%', borderRadius: 3, background: t.accent }} />
              </span>
              <div className="flex flex-col" style={{ gap: 8 }}>
                {steps.map(([label, meta, status = 'done'], i) => (
                  <span key={i} className="flex items-center" style={{ gap: 10, fontSize: 15, color: status === 'queued' ? t.faint : t.ink }}>
                    <StatusIcon t={t} status={status} size={17} />
                    <span className="min-w-0 flex-1 truncate" style={{ whiteSpace: 'nowrap' }}>{label}</span>
                    {meta && <span style={{ fontSize: 13, color: t.sub, whiteSpace: 'nowrap' }}>{meta}</span>}
                  </span>
                ))}
              </div>
              <span role="button" className="flex items-center justify-center self-start" style={{ gap: 6, height: 34, padding: '0 14px', borderRadius: 17, background: 'rgba(120,120,128,0.16)', fontSize: 15, fontWeight: 500 }}>
                <Icon name="Square" size={12} fill="currentColor" /> Stop
              </span>
            </div>
          </div>
        </Phone>
      );
    }
    return (
      <Phone t={t} w={w} h={h}>
        <ChatNav t={t} title="Lumen" />
        <div className="flex flex-1 flex-col overflow-hidden" style={{ padding: '6px 16px', gap: 14 }}>
          <UserBubble t={t} text={user} />
          <span className="flex items-center" style={{ gap: 8, fontSize: 15, color: t.sub, fontWeight: 500 }}>
            <AiMark size={22} />
            {title} · {doneN} of {steps.length}
          </span>
          <ol data-m="agent-steps" className="flex flex-col overflow-hidden" style={{ margin: 0, padding: 0, listStyle: 'none', borderRadius: 14, background: t.surface }}>
            {rows(16, 48, true)}
          </ol>
        </div>
      </Phone>
    );
  }

  const expressive = kind === 'm3-expressive';
  if (expressive)
    return (
      <Phone t={t} w={w} h={h}>
        <ChatNav t={t} title="Lumen" />
        <div className="flex flex-1 flex-col overflow-hidden" style={{ padding: '4px 16px', gap: 16 }}>
          <UserBubble t={t} text={user} />
          <span style={{ fontSize: 24, fontWeight: 400, lineHeight: 1.25 }}>{title}</span>
          <div data-m="agent-steps" className="flex flex-col" style={{ gap: 4 }}>
            {steps.map(([label, meta, status = 'done', ic], i) => {
              const first = i === 0, last = i === steps.length - 1;
              const running = status === 'running';
              return (
                <span key={i} className="flex items-center" style={{ gap: 14, minHeight: 64, padding: '0 16px', background: running ? M.primCont : status === 'failed' ? '#f9dedc' : dark ? '#211f26' : M.sc, borderRadius: first ? '24px 24px 6px 6px' : last ? '6px 6px 24px 24px' : 6 }}>
                  <span className="grid shrink-0 place-items-center" style={{ width: 40, height: 40, borderRadius: status === 'done' ? 20 : 12, background: running ? M.primary : status === 'failed' ? M.error : dark ? '#4a4458' : M.sec, color: running || status === 'failed' ? '#fff' : M.onSec }}>
                    {running ? <Spinner size={18} color="#fff" /> : <Icon name={status === 'done' ? 'Check' : status === 'failed' ? 'X' : ic || 'Wrench'} size={20} />}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate" style={{ fontSize: 16, color: running ? M.onPrimCont : t.ink, whiteSpace: 'nowrap' }}>{label}</span>
                    {meta && <span style={{ fontSize: 14, color: status === 'failed' ? M.error : t.sub }}>{meta}</span>}
                  </span>
                  {status === 'failed' && <span style={{ fontSize: 14, fontWeight: 500, color: M.primary }}>Retry</span>}
                </span>
              );
            })}
          </div>
        </div>
      </Phone>
    );
  return (
    <Phone t={t} w={w} h={h}>
      <ChatNav t={t} title="Lumen" />
      <div className="flex flex-1 flex-col overflow-hidden" style={{ padding: '4px 16px', gap: 14 }}>
        <UserBubble t={t} text={user} />
        <div className="flex">
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 8 }}>
            <span className="flex items-center" style={{ gap: 8, fontSize: 14, fontWeight: 500, color: t.sub }}>
              <AiMark size={24} />
              {title} · {doneN}/{steps.length}
            </span>
            <ol data-m="agent-steps" className="flex flex-col overflow-hidden" style={{ margin: 0, padding: '4px 0', listStyle: 'none', borderRadius: 16, background: dark ? '#211f26' : M.sc }}>
              {rows(14.5, 48, false)}
            </ol>
          </div>
        </div>
      </div>
    </Phone>
  );
}

/* ------------------------------------------------------------------ */
/* 9. Response actions                                                  */
/* ------------------------------------------------------------------ */

const ACTION_LABEL: Record<string, string> = {
  Copy: 'Copy',
  Check: 'Copied',
  ThumbsUp: 'Good response',
  ThumbsDown: 'Bad response',
  RefreshCw: 'Regenerate',
  Share: 'Share',
  Share2: 'Share',
  Volume2: 'Read aloud',
  Ellipsis: 'More',
  EllipsisVertical: 'More',
  Bookmark: 'Save',
  GitBranch: 'Branch in new chat',
};

/**
 * actions: Lucide names; `pressed` = names shown as active (e.g. ThumbsDown); reasons: `|` list,
 * `picked`: comma indexes. kinds — web: web-row, web-feedback, web-glass; ios: ios-row, ios-menu,
 * ios-feedback; android: m3-row, m3-feedback, m3-expressive.
 */
export function ResponseActionsR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ios-row' : platform === 'android' ? 'm3-row' : 'web-row');
  const dark = bool(spec, 'dark') || kind === 'web-glass';
  const t = theme(platform, dark, str(spec, 'accent') || undefined);
  const actions = list(spec, 'actions');
  const pressed = list(spec, 'pressed');
  const hover = num(spec, 'hover', -1);
  const reasons = pipes(spec, 'reasons');
  const picked = list(spec, 'picked').map(Number);
  const answer = str(spec, 'answer', 'Your best option is the 7:05 departure: €84 with a cabin bag, versus €112 for the 9:40 once seat selection is added.');
  const comment = str(spec, 'comment');
  const w = num(spec, 'width', platform === 'web' ? 440 : 375);
  const h = num(spec, 'height', 600);
  const fs = platform === 'web' ? 14.5 : platform === 'ios' ? 16 : 15;
  const answerP = <p style={{ margin: 0, fontSize: fs, lineHeight: 1.6, color: t.ink }}>{answer}</p>;
  const feedbackTitle = str(spec, 'feedbackTitle', 'What went wrong?');

  const iconRow = (size: number, icon: number, gap: number, opts: { bgOn: string; fgOn: string; fg: string }) => (
    <div data-m="actions" role="toolbar" aria-label="Response actions" className="relative flex items-center" style={{ gap }}>
      {actions.map((a, i) => {
        const on = pressed.includes(a);
        return (
          <span key={a + i} className="relative">
            <span role="button" aria-label={ACTION_LABEL[a] ?? a} aria-pressed={a.startsWith('Thumbs') ? on : undefined} className="grid place-items-center" style={{ width: size, height: size, borderRadius: platform === 'web' ? 8 : size / 2, color: on ? opts.fgOn : opts.fg, background: on || i === hover ? opts.bgOn : undefined }}>
              <Icon name={a} size={icon} fill={on && a.startsWith('Thumbs') ? 'currentColor' : 'none'} strokeWidth={1.9} />
            </span>
            {i === hover && (
              <span role="tooltip" className="absolute left-1/2" style={{ top: size + 6, transform: 'translateX(-50%)', padding: '5px 8px', borderRadius: 6, background: dark ? '#f5f6f8' : INK, color: dark ? INK : '#fff', fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap', zIndex: 5 }}>
                {ACTION_LABEL[a] ?? a}
              </span>
            )}
          </span>
        );
      })}
    </div>
  );

  if (platform === 'web') {
    const glassy = kind === 'web-glass';
    const fb = kind === 'web-feedback';
    return (
      <Canvas t={t} w={w} pad={22} bg={glassy ? AURORA_DARK : '#fff'} style={{ gap: 10, minHeight: fb ? 400 : undefined }}>
        <div className="flex" style={{ gap: 12 }}>
          <AiMark size={26} />
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 10 }}>
            {answerP}
            {glassy ? (
              <div className="flex items-center self-start" style={{ ...glass(true), borderRadius: 14, padding: 4 }}>
                {iconRow(34, 17, 2, { bgOn: 'rgba(255,255,255,0.12)', fgOn: '#fff', fg: '#c4c9d4' })}
              </div>
            ) : (
              <div className="flex items-center" style={{ gap: 8, marginLeft: -6 }}>
                {iconRow(32, 16, 0, { bgOn: '#f2f4f7', fgOn: INK, fg: SUB })}
                <span className="flex-1" />
                {str(spec, 'meta') && <span style={{ fontSize: 12.5, color: t.faint, whiteSpace: 'nowrap' }}>{str(spec, 'meta')}</span>}
              </div>
            )}
            {fb && (
              <div data-m="feedback" role="dialog" aria-label={feedbackTitle} className="flex flex-col" style={{ width: 340, gap: 12, padding: 16, borderRadius: 14, background: '#fff', border: `1px solid ${LINE}`, boxShadow: '0 20px 40px -12px rgba(16,24,40,0.22)' }}>
                <span className="flex items-center justify-between">
                  <span style={{ fontSize: 15, fontWeight: 600 }}>{feedbackTitle}</span>
                  <Icon name="X" size={16} style={{ color: t.faint }} />
                </span>
                <div className="flex flex-wrap" style={{ gap: 6 }}>
                  {reasons.map((r, i) => {
                    const on = picked.includes(i);
                    return (
                      <span key={i} role="checkbox" aria-checked={on} style={{ padding: '6px 11px', borderRadius: 999, fontSize: 13, fontWeight: 500, border: `1px solid ${on ? INK : LINE}`, background: on ? INK : '#fff', color: on ? '#fff' : '#344054' }}>{r}</span>
                    );
                  })}
                </div>
                <div style={{ minHeight: 64, padding: '8px 10px', borderRadius: 8, border: `1px solid ${LINE}`, fontSize: 13.5, color: comment ? t.ink : t.faint, lineHeight: 1.5 }}>{comment || 'Tell us more (optional)'}</div>
                <span className="flex items-center justify-between">
                  <span style={{ fontSize: 12, color: t.faint }}>Shares this chat with Lumen’s review team</span>
                  <span role="button" style={{ padding: '7px 14px', borderRadius: 8, background: INK, color: '#fff', fontSize: 13.5, fontWeight: 600 }}>Submit</span>
                </span>
              </div>
            )}
          </div>
        </div>
        {hover >= 0 && <div style={{ height: 26 }} />}
      </Canvas>
    );
  }

  if (platform === 'ios') {
    if (kind === 'ios-menu') {
      const items = pipes(spec, 'menu').map(parts);
      return (
        <Phone t={t} w={w} h={h} bg={t.bg}>
          <div className="absolute inset-0 z-10" style={{ background: dark ? 'rgba(0,0,0,0.35)' : 'rgba(242,242,247,0.4)', backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)' }} />
          <div className="pointer-events-none flex flex-col" style={{ padding: '10px 16px', gap: 14, opacity: 0.7 }}>
            <ChatNav t={t} title="Lumen" />
            <UserBubble t={t} text="Which flight is cheaper overall?" />
          </div>
          <div className="absolute z-20 flex flex-col" style={{ top: 160, left: 16, right: 16, gap: 10 }}>
            <div style={{ padding: '12px 14px', borderRadius: 20, background: t.raised === '#fff' ? '#fff' : t.raised, boxShadow: '0 10px 30px rgba(0,0,0,0.12)' }}>{answerP}</div>
            <div data-m="menu" role="menu" className="flex flex-col overflow-hidden" style={{ width: 250, borderRadius: 22, ...glass(dark), background: dark ? 'rgba(44,44,46,0.75)' : 'rgba(255,255,255,0.75)' }}>
              {items.map(([label, ic, tone], i) => (
                <span key={i} role="menuitem" className="flex items-center justify-between" style={{ height: 44, padding: '0 16px', fontSize: 17, letterSpacing: -0.3, color: tone === 'red' ? '#ff3b30' : t.ink, borderTop: i ? `${label === '' ? 8 : 0.5}px solid ${dark ? 'rgba(255,255,255,0.1)' : 'rgba(60,60,67,0.15)'}` : undefined }}>
                  {label}
                  <Icon name={ic} size={18} />
                </span>
              ))}
            </div>
          </div>
        </Phone>
      );
    }
    if (kind === 'ios-feedback')
      return (
        <Phone t={t} w={w} h={h}>
          <ChatNav t={t} title="Lumen" />
<ChatContext t={t} q="Which flight is cheaper overall?" a="The 7:05 is €84 all-in versus €97 for the 9:40, even with the early taxi." />
<div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.3)' }} />
          <div data-m="feedback" className="absolute inset-x-0 bottom-0 flex flex-col" style={{ top: 110, borderRadius: '38px 38px 0 0', background: IOS_BG, padding: '8px 16px 34px', gap: 14 }}>
            <span className="self-center" style={{ width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)' }} />
            <div className="flex items-center justify-between">
              <span style={{ fontSize: 17, color: t.accent }}>Cancel</span>
              <span style={{ fontSize: 17, fontWeight: 600 }}>Feedback</span>
              <span style={{ fontSize: 17, color: t.accent, fontWeight: 600 }}>Send</span>
            </div>
            <span className="flex flex-col items-center" style={{ gap: 6, padding: '6px 0' }}>
              <span className="grid place-items-center" style={{ width: 52, height: 52, borderRadius: 26, background: '#fff', color: '#ff3b30' }}>
                <Icon name="ThumbsDown" size={24} />
              </span>
              <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.4 }}>{feedbackTitle}</span>
            </span>
            <div className="flex flex-col overflow-hidden" style={{ borderRadius: 12, background: '#fff' }}>
              {reasons.map((r, i) => (
                <span key={i} role="checkbox" aria-checked={picked.includes(i)} className="flex items-center justify-between" style={{ height: 44, padding: '0 16px', fontSize: 17, borderTop: i ? `0.5px solid ${IOS_SEP}` : undefined }}>
                  {r}
                  {picked.includes(i) && <Icon name="Check" size={19} strokeWidth={2.6} style={{ color: t.accent }} />}
                </span>
              ))}
            </div>
            <div style={{ minHeight: 70, padding: '11px 16px', borderRadius: 12, background: '#fff', fontSize: 17, color: comment ? '#000' : 'rgba(60,60,67,0.3)' }}>{comment || 'Add details (optional)'}</div>
          </div>
        </Phone>
      );
    return (
      <Phone t={t} w={w} h={h}>
        <ChatNav t={t} title="Lumen" />
        <div className="flex flex-1 flex-col" style={{ padding: '6px 16px', gap: 12 }}>
          <UserBubble t={t} text="Which flight is cheaper overall?" />
          {answerP}
          <div style={{ marginLeft: -10 }}>{iconRow(40, 19, 2, { bgOn: 'rgba(120,120,128,0.14)', fgOn: t.ink, fg: t.sub })}</div>
          {str(spec, 'toast') && (
            <span className="flex items-center self-center" style={{ ...glass(dark), gap: 8, marginTop: 'auto', marginBottom: 40, height: 44, padding: '0 18px', borderRadius: 22, fontSize: 15, fontWeight: 500 }}>
              <Icon name="Check" size={17} strokeWidth={2.6} style={{ color: '#34c759' }} />
              {str(spec, 'toast')}
            </span>
          )}
        </div>
      </Phone>
    );
  }

  if (kind === 'm3-feedback')
    return (
      <Phone t={t} w={w} h={h}>
        <ChatNav t={t} title="Lumen" />
<ChatContext t={t} q="Which flight is cheaper overall?" a="The 7:05 is €84 all-in versus €97 for the 9:40, even with the early taxi." />
<div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.32)' }} />
        <div data-m="feedback" className="absolute inset-x-0 bottom-0 flex flex-col" style={{ borderRadius: '28px 28px 0 0', background: M.scl, padding: '0 24px 28px', gap: 16 }}>
          <span className="self-center" style={{ width: 32, height: 4, borderRadius: 2, background: M.onVar, opacity: 0.4, marginTop: 22 }} />
          <span style={{ fontSize: 22, color: M.onSurface }}>{feedbackTitle}</span>
          <div className="flex flex-wrap" style={{ gap: 8 }}>
            {reasons.map((r, i) => {
              const on = picked.includes(i);
              return (
                <span key={i} role="checkbox" aria-checked={on} className="flex items-center" style={{ gap: 6, height: 32, padding: on ? '0 16px 0 8px' : '0 16px', borderRadius: 8, fontSize: 14, fontWeight: 500, background: on ? M.sec : undefined, color: on ? M.onSec : M.onVar, border: on ? undefined : `1px solid ${M.outline}` }}>
                  {on && <Icon name="Check" size={18} />}
                  {r}
                </span>
              );
            })}
          </div>
          <div className="relative" style={{ borderRadius: 4, border: `1px solid ${M.outline}`, padding: '16px 16px', minHeight: 80, fontSize: 16, color: comment ? M.onSurface : M.onVar }}>
            <span className="absolute" style={{ top: -9, left: 12, padding: '0 4px', background: M.scl, fontSize: 12, color: M.onVar }}>Details (optional)</span>
            {comment || 'What should the answer have said?'}
          </div>
          <div className="flex justify-end" style={{ gap: 8 }}>
            <span style={{ height: 40, padding: '0 16px', display: 'grid', placeItems: 'center', color: M.primary, fontSize: 14, fontWeight: 500 }}>Cancel</span>
            <span style={{ height: 40, padding: '0 24px', display: 'grid', placeItems: 'center', borderRadius: 20, background: M.primary, color: '#fff', fontSize: 14, fontWeight: 500 }}>Send feedback</span>
          </div>
        </div>
      </Phone>
    );
  const expressive = kind === 'm3-expressive';
  return (
    <Phone t={t} w={w} h={h}>
      <ChatNav t={t} title="Lumen" />
      <div className="flex flex-1 flex-col" style={{ padding: '4px 16px', gap: 12 }}>
        <UserBubble t={t} text="Which flight is cheaper overall?" />
        <div className="flex" style={{ gap: 10 }}>
          <AiMark size={26} />
          <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 12 }}>
            {answerP}
            {expressive ? (
              <div data-m="actions" role="toolbar" className="flex items-center" style={{ gap: 8 }}>
                <span className="flex" style={{ gap: 2 }}>
                  {['ThumbsUp', 'ThumbsDown'].map((a, i) => {
                    const on = pressed.includes(a);
                    return (
                      <span key={a} role="button" aria-label={ACTION_LABEL[a]} aria-pressed={on} className="grid place-items-center" style={{ width: 52, height: 40, borderRadius: on ? 20 : i === 0 ? '20px 6px 6px 20px' : '6px 20px 20px 6px', background: on ? M.primary : M.sch, color: on ? '#fff' : M.onVar }}>
                        <Icon name={a} size={18} fill={on ? 'currentColor' : 'none'} />
                      </span>
                    );
                  })}
                </span>
                {actions.filter((a) => !a.startsWith('Thumbs')).map((a) => (
                  <span key={a} role="button" aria-label={ACTION_LABEL[a] ?? a} className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: a === 'RefreshCw' ? 12 : 20, background: a === 'RefreshCw' ? M.tertCont : undefined, color: a === 'RefreshCw' ? '#31111d' : M.onVar }}>
                    <Icon name={a} size={20} />
                  </span>
                ))}
              </div>
            ) : (
              <div style={{ marginLeft: -8 }}>{iconRow(40, 20, 0, { bgOn: dark ? '#4a4458' : M.sec, fgOn: dark ? '#e8def8' : M.onSec, fg: t.sub })}</div>
            )}
          </div>
        </div>
        {str(spec, 'toast') && (
          <span className="flex items-center justify-between" style={{ marginTop: 'auto', marginBottom: 32, height: 48, padding: '0 8px 0 16px', borderRadius: 4, background: '#322f35', color: '#f5eff7', fontSize: 14 }}>
            {str(spec, 'toast')}
            <span style={{ color: '#d0bcff', fontWeight: 500, padding: '0 8px' }}>Undo</span>
          </span>
        )}
      </div>
    </Phone>
  );
}

/* ------------------------------------------------------------------ */
/* 10. Chat history                                                     */
/* ------------------------------------------------------------------ */

interface Chat {
  section: string;
  title: string;
  flag: string;
}
const chats = (spec: ComponentSpec): Chat[] =>
  pipes(spec, 'items').map((s) => {
    const [section, title = '', flag = ''] = parts(s);
    return { section, title, flag };
  });
const grouped = (cs: Chat[]): [string, Chat[]][] => {
  const out: [string, Chat[]][] = [];
  cs.forEach((c) => {
    const g = out.find((x) => x[0] === c.section);
    if (g) g[1].push(c);
    else out.push([c.section, [c]]);
  });
  return out;
};

/** Highlights `q` inside `s`. */
function Hit({ s, q, color }: { s: string; q: string; color: string }) {
  if (!q) return <>{s}</>;
  const i = s.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return <>{s}</>;
  return (
    <>
      {s.slice(0, i)}
      <mark style={{ background: alpha(color, 0.18), color: 'inherit', borderRadius: 3, padding: '0 1px' }}>{s.slice(i, i + q.length)}</mark>
      {s.slice(i + q.length)}
    </>
  );
}

/**
 * items: `Section::Title::flag` (flag = active | pinned); projects: `Name::count::#hex`; query for search.
 * kinds — web: web-sidebar, web-search, web-dark; ios: ipad-sidebar, ios-list, ios-glass;
 * android: m3-drawer, m3-list, m3-search.
 */
export function HistoryR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', platform === 'ios' ? 'ipad-sidebar' : platform === 'android' ? 'm3-drawer' : 'web-sidebar');
  const dark = bool(spec, 'dark') || kind === 'web-dark';
  const t = theme(platform, dark, str(spec, 'accent') || undefined);
  const cs = chats(spec);
  const groups = grouped(cs);
  const projects = pipes(spec, 'projects').map(parts);
  const query = str(spec, 'query');
  const user = str(spec, 'userName', 'Maya Okafor');
  const plan = str(spec, 'plan', 'Pro plan');
  const w = num(spec, 'width', platform === 'web' ? 300 : 375);
  const h = num(spec, 'height', 660);
  const swipe = num(spec, 'swipe', -1);

  if (platform === 'web') {
    if (kind === 'web-search') {
      const hits = cs.filter((c) => !query || c.title.toLowerCase().includes(query.toLowerCase()) || c.flag === 'match');
      return (
        <Canvas t={t} w={num(spec, 'width', 460)} pad={0} style={{ overflow: 'hidden', boxShadow: '0 24px 48px -12px rgba(16,24,40,0.22)' }}>
          <div className="flex items-center" style={{ gap: 10, height: 52, padding: '0 16px', borderBottom: `1px solid ${LINE}` }}>
            <Icon name="Search" size={18} style={{ color: SUB }} />
            <span className="flex-1" style={{ fontSize: 15, color: INK }}>
              {query}
              <Caret color="#1570ef" />
            </span>
            <kbd style={{ fontSize: 11.5, color: SUB, border: `1px solid ${LINE}`, borderRadius: 5, padding: '2px 6px', fontFamily: 'inherit' }}>esc</kbd>
          </div>
          <div role="listbox" aria-label="Chats" className="flex flex-col" style={{ padding: 8 }}>
            <span className="flex items-center" style={{ gap: 10, padding: '10px', borderRadius: 8, fontSize: 14, fontWeight: 500 }}>
              <Icon name="SquarePen" size={16} style={{ color: SUB }} />
              New chat
            </span>
            {grouped(hits).map(([sec, items]) => (
              <div key={sec} className="flex flex-col">
                <span style={{ fontSize: 12, fontWeight: 600, color: '#98a2b3', padding: '10px 10px 4px' }}>{sec}</span>
                {items.map((c, i) => (
                  <span key={i} role="option" aria-selected={c.flag === 'active'} className="flex items-center" style={{ gap: 10, padding: '9px 10px', borderRadius: 8, background: c.flag === 'active' ? '#f2f4f7' : undefined }}>
                    <Icon name="MessageCircle" size={16} style={{ color: SUB, flexShrink: 0 }} />
                    <span className="min-w-0 flex-1 truncate" style={{ fontSize: 14, color: INK, whiteSpace: 'nowrap' }}>
                      <Hit s={c.title} q={query} color="#f79009" />
                    </span>
                    {c.flag === 'active' && <Icon name="CornerDownLeft" size={14} style={{ color: SUB }} />}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </Canvas>
      );
    }
    const tt = t;
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, height: h, padding: '12px 10px', gap: 4, background: dark ? '#0d0f14' : '#f9fafb', borderRight: `1px solid ${tt.line}`, borderRadius: 14, border: `1px solid ${tt.line}`, fontFamily: tt.font, color: tt.ink, overflow: 'hidden' }}>
        <div className="flex items-center justify-between" style={{ padding: '2px 6px 8px' }}>
          <span className="flex items-center" style={{ gap: 8, fontSize: 15, fontWeight: 650 }}>
            <AiMark size={24} />
            Lumen
          </span>
          <span className="flex" style={{ gap: 2, color: tt.sub }}>
            <IconBtn name="Search" size={30} icon={17} color={tt.sub} label="Search chats" />
            <IconBtn name="PanelLeft" size={30} icon={17} color={tt.sub} label="Close sidebar" />
          </span>
        </div>
        <span role="button" className="flex items-center" style={{ gap: 10, height: 36, padding: '0 10px', borderRadius: 9, fontSize: 14, fontWeight: 500, background: dark ? 'rgba(255,255,255,0.06)' : '#fff', border: dark ? undefined : `1px solid ${LINE}` }}>
          <Icon name="SquarePen" size={16} />
          New chat
          <span className="flex-1" />
          <span style={{ fontSize: 12, color: tt.faint }}>⌘ ⇧ O</span>
        </span>
        {projects.length > 0 && (
          <div className="flex flex-col" style={{ marginTop: 10 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: tt.faint, padding: '4px 10px' }}>Projects</span>
            {projects.map(([name, count, color], i) => (
              <span key={i} className="flex items-center" style={{ gap: 10, height: 34, padding: '0 10px', borderRadius: 8, fontSize: 14 }}>
                <Icon name="Folder" size={16} style={{ color: color || tt.sub }} fill={alpha(color || '#667085', 0.18)} />
                <span className="min-w-0 flex-1 truncate" style={{ whiteSpace: 'nowrap' }}>{name}</span>
                <span style={{ fontSize: 12, color: tt.faint }}>{count}</span>
              </span>
            ))}
          </div>
        )}
        <nav aria-label="Chat history" className="flex min-h-0 flex-1 flex-col" style={{ overflow: 'hidden' }}>
          {groups.map(([sec, items]) => (
            <div key={sec} className="flex flex-col" style={{ marginTop: 10 }}>
              <span className="flex items-center" style={{ gap: 6, fontSize: 12, fontWeight: 600, color: tt.faint, padding: '4px 10px' }}>
                {sec === 'Pinned' && <Icon name="Pin" size={12} />}
                {sec}
              </span>
              {items.map((c, i) => {
                const on = c.flag === 'active';
                return (
                  <span key={i} aria-current={on ? 'page' : undefined} className="flex items-center" style={{ gap: 8, height: 34, padding: '0 10px', borderRadius: 8, fontSize: 14, background: on ? (dark ? 'rgba(255,255,255,0.08)' : '#eaecf0') : undefined, fontWeight: on ? 500 : 400 }}>
                    <span className="min-w-0 flex-1 truncate" style={{ whiteSpace: 'nowrap' }}>{c.title}</span>
                    {on && <Icon name="Ellipsis" size={16} style={{ color: tt.sub }} />}
                  </span>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="flex items-center" style={{ gap: 10, padding: '10px 8px 2px', borderTop: `1px solid ${tt.line}` }}>
          <span className="grid place-items-center" style={{ width: 30, height: 30, borderRadius: 15, background: 'linear-gradient(135deg,#f59e0b,#ef4444)', color: '#fff', fontSize: 12, fontWeight: 700 }}>{user.split(' ').map((x) => x[0]).join('').slice(0, 2)}</span>
          <span className="flex min-w-0 flex-1 flex-col" style={{ lineHeight: 1.25 }}>
            <span className="truncate" style={{ fontSize: 13.5, fontWeight: 500, whiteSpace: 'nowrap' }}>{user}</span>
            <span style={{ fontSize: 12, color: tt.faint }}>{plan}</span>
          </span>
          <Icon name="Settings" size={16} style={{ color: tt.sub }} />
        </div>
      </div>
    );
  }

  if (platform === 'ios') {
    if (kind === 'ipad-sidebar' || kind === 'ios-glass') {
      const glassy = kind === 'ios-glass';
      const side = (
        <div data-m="sidebar" className="flex min-h-0 flex-col" style={{ gap: 6, padding: '6px 12px 0', height: '100%' }}>
          <div className="flex items-center justify-between" style={{ padding: '0 4px' }}>
            <span style={{ fontSize: 30, fontWeight: 700, letterSpacing: 0.3 }}>{str(spec, 'title', 'Chats')}</span>
            <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, color: t.accent, ...(glassy ? glass(dark) : {}) }}>
              <Icon name="SquarePen" size={21} />
            </span>
          </div>
          <span className="flex items-center" style={{ gap: 6, height: 38, padding: '0 10px', borderRadius: glassy ? 19 : 10, background: glassy ? 'rgba(118,118,128,0.14)' : 'rgba(118,118,128,0.12)', color: t.sub, fontSize: 17 }}>
            <Icon name="Search" size={17} />
            Search
            <span className="flex-1" />
            <Icon name="Mic" size={17} />
          </span>
          {projects.length > 0 && (
            <div className="flex flex-col" style={{ marginTop: 8 }}>
              <span style={{ fontSize: 15, fontWeight: 600, padding: '4px 8px', color: t.ink }}>Projects</span>
              {projects.map(([name, count, color], i) => (
                <span key={i} className="flex items-center" style={{ gap: 12, height: 44, padding: '0 8px', fontSize: 17 }}>
                  <Icon name="Folder" size={20} style={{ color: color || t.accent }} />
                  <span className="min-w-0 flex-1 truncate" style={{ whiteSpace: 'nowrap' }}>{name}</span>
                  <span style={{ fontSize: 15, color: t.sub }}>{count}</span>
                </span>
              ))}
            </div>
          )}
          {groups.map(([sec, items]) => (
            <div key={sec} className="flex flex-col" style={{ marginTop: 6 }}>
              <span className="flex items-center justify-between" style={{ fontSize: 15, fontWeight: 600, padding: '4px 8px' }}>
                {sec}
                <Icon name="ChevronDown" size={15} style={{ color: t.accent }} />
              </span>
              {items.map((c, i) => {
                const on = c.flag === 'active';
                return (
                  <span key={i} aria-current={on ? 'page' : undefined} className="flex items-center" style={{ gap: 12, height: 44, padding: '0 10px', borderRadius: glassy ? 22 : 10, fontSize: 17, letterSpacing: -0.3, background: on ? (glassy ? 'rgba(255,255,255,0.75)' : t.accent) : undefined, color: on && !glassy ? '#fff' : t.ink, boxShadow: on && glassy ? '0 2px 10px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.8)' : undefined }}>
                    <Icon name={c.flag === 'pinned' || sec === 'Pinned' ? 'Pin' : 'MessageCircle'} size={18} style={{ color: on && !glassy ? '#fff' : t.accent, flexShrink: 0 }} />
                    <span className="min-w-0 flex-1 truncate" style={{ whiteSpace: 'nowrap' }}>{c.title}</span>
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      );
      if (!glassy)
        return (
          <div data-m-root className="relative flex flex-col overflow-hidden" style={{ width: num(spec, 'width', 360), height: h, borderRadius: 18, background: IOS_BG, border: '1px solid #e4e4e7', fontFamily: t.font, color: t.ink }}>
            <Keyframes />
            <div className="flex items-center justify-between" style={{ height: 30, padding: '6px 22px 0', fontSize: 13, fontWeight: 600 }}>
              <span>9:41 Tue 27 Oct</span>
              <span className="flex items-center" style={{ gap: 5 }}>
                <Icon name="Wifi" size={14} strokeWidth={2.6} />
                <Icon name="BatteryFull" size={20} strokeWidth={1.8} />
              </span>
            </div>
            <div className="flex items-center justify-between" style={{ padding: '4px 16px 0', color: t.accent }}>
              <Icon name="PanelLeft" size={22} />
              <Icon name="Ellipsis" size={22} />
            </div>
            {side}
          </div>
        );
      return (
        <Phone t={t} w={w} h={h} bg={dark ? AURORA_DARK : AURORA}>
          <div className="absolute z-10 flex flex-col overflow-hidden" style={{ top: 50, bottom: 10, left: 10, width: 300, borderRadius: 34, ...glass(dark), background: dark ? 'rgba(30,30,34,0.6)' : 'rgba(255,255,255,0.55)', paddingTop: 10 }}>
            {side}
          </div>
        </Phone>
      );
    }
    return (
      <Phone t={t} w={w} h={h} bg={t.surface}>
        <div className="flex items-center justify-between" style={{ padding: '4px 16px', color: t.accent, fontSize: 17 }}>
          <span>Edit</span>
          <Icon name="SquarePen" size={22} />
        </div>
        <div className="flex flex-col" style={{ padding: '0 16px', gap: 8 }}>
          <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: 0.4 }}>{str(spec, 'title', 'History')}</span>
          <span className="flex items-center" style={{ gap: 6, height: 36, padding: '0 8px', borderRadius: 10, background: 'rgba(118,118,128,0.12)', color: t.sub, fontSize: 17 }}>
            <Icon name="Search" size={17} />
            Search chats
          </span>
        </div>
        <div className="flex flex-col overflow-hidden" style={{ padding: '6px 16px', gap: 4 }}>
          {groups.map(([sec, items], gi) => (
            <div key={sec} className="flex flex-col">
              <span style={{ fontSize: 13, color: t.sub, textTransform: 'uppercase', padding: '14px 16px 6px' }}>{sec}</span>
              <div className="flex flex-col overflow-hidden" style={{ borderRadius: 12, background: '#fff' }}>
                {items.map((c, i) => {
                  const idx = cs.indexOf(c);
                  const swiped = idx === swipe;
                  return (
                    <span key={i} className="relative flex overflow-hidden" style={{ borderTop: i ? `0.5px solid ${IOS_SEP}` : undefined }}>
                      <span className="flex min-w-0 flex-1 items-center" style={{ gap: 12, height: 52, padding: '0 16px', transform: swiped ? 'translateX(-148px)' : undefined, background: '#fff', flexShrink: 0, width: '100%' }}>
                        {(c.flag === 'pinned' || sec === 'Pinned') && <Icon name="Pin" size={15} style={{ color: '#ff9500' }} fill="#ff9500" />}
                        <span className="min-w-0 flex-1 truncate" style={{ fontSize: 17, whiteSpace: 'nowrap' }}>{c.title}</span>
                        <Icon name="ChevronRight" size={16} style={{ color: 'rgba(60,60,67,0.3)' }} />
                      </span>
                      {swiped && (
                        <span className="absolute inset-y-0 right-0 flex" style={{ width: 148 }}>
                          <span className="flex flex-1 flex-col items-center justify-center" style={{ background: '#ff9500', color: '#fff', fontSize: 13, gap: 2 }}>
                            <Icon name="Pin" size={18} />
                            Pin
                          </span>
                          <span className="flex flex-1 flex-col items-center justify-center" style={{ background: '#ff3b30', color: '#fff', fontSize: 13, gap: 2 }}>
                            <Icon name="Trash2" size={18} />
                            Delete
                          </span>
                        </span>
                      )}
                    </span>
                  );
                })}
              </div>
              {gi === groups.length - 1 && null}
            </div>
          ))}
        </div>
      </Phone>
    );
  }

  /* Android */
  if (kind === 'm3-drawer')
    return (
      <Phone t={t} w={w} h={h}>
        <ChatNav t={t} title="Lumen" />
        <div style={{ padding: '0 16px', fontSize: 15, lineHeight: 1.5, color: t.sub }}>Lisbon is compact enough to walk, but the hills are real…</div>
        <div className="absolute inset-0 z-20" style={{ background: 'rgba(0,0,0,0.32)' }} />
        <nav data-m="drawer" aria-label="Chat history" className="absolute inset-y-0 left-0 z-30 flex flex-col" style={{ width: 300, background: dark ? '#1d1b20' : M.scl, borderRadius: '0 16px 16px 0', padding: '40px 12px 20px', gap: 2, overflow: 'hidden' }}>
          <span className="flex items-center" style={{ gap: 10, height: 56, padding: '0 16px', borderRadius: 16, background: M.primCont, color: M.onPrimCont, fontSize: 15, fontWeight: 500, marginBottom: 8, alignSelf: 'flex-start' }}>
            <Icon name="SquarePen" size={20} />
            New chat
          </span>
          {projects.length > 0 && (
            <>
              <span style={{ fontSize: 14, fontWeight: 500, color: t.sub, padding: '12px 16px 6px' }}>Projects</span>
              {projects.map(([name, count, color], i) => (
                <span key={i} className="flex items-center" style={{ gap: 12, height: 48, padding: '0 16px', borderRadius: 24, fontSize: 14, fontWeight: 500, color: t.sub }}>
                  <Icon name="Folder" size={22} style={{ color: color || t.sub }} />
                  <span className="min-w-0 flex-1 truncate" style={{ whiteSpace: 'nowrap', color: t.ink }}>{name}</span>
                  <span style={{ fontSize: 13 }}>{count}</span>
                </span>
              ))}
            </>
          )}
          {groups.map(([sec, items]) => (
            <div key={sec} className="flex flex-col">
              <span style={{ fontSize: 14, fontWeight: 500, color: t.sub, padding: '12px 16px 6px' }}>{sec}</span>
              {items.map((c, i) => {
                const on = c.flag === 'active';
                return (
                  <span key={i} aria-current={on ? 'page' : undefined} className="flex items-center" style={{ gap: 12, height: 48, padding: '0 16px', borderRadius: 24, fontSize: 14, fontWeight: 500, background: on ? M.sec : undefined, color: on ? M.onSec : t.sub }}>
                    {(c.flag === 'pinned' || sec === 'Pinned') && <Icon name="Pin" size={18} />}
                    <span className="min-w-0 flex-1 truncate" style={{ whiteSpace: 'nowrap' }}>{c.title}</span>
                  </span>
                );
              })}
            </div>
          ))}
        </nav>
      </Phone>
    );

  const search = kind === 'm3-search';
  const shown = search && query ? cs.filter((c) => c.title.toLowerCase().includes(query.toLowerCase())) : cs;
  return (
    <Phone t={t} w={w} h={h} bg={search ? M.sch : t.bg}>
      <div className="flex items-center" style={{ gap: 4, height: search ? 72 : 56, margin: search ? 0 : '8px 16px', padding: '0 4px', borderRadius: search ? 0 : 28, background: search ? M.sch : M.schh, borderBottom: search ? `1px solid ${M.outline}` : undefined }}>
        <IconBtn name={search ? 'ArrowLeft' : 'Menu'} size={48} icon={22} color={t.ink} />
        <span className="flex-1" style={{ fontSize: 16, color: search ? t.ink : t.sub }}>
          {search ? query : 'Search chats'}
          {search && <Caret color={M.primary} />}
        </span>
        {search ? <IconBtn name="X" size={48} icon={22} color={t.sub} /> : <span className="grid place-items-center" style={{ width: 32, height: 32, borderRadius: 16, margin: 8, background: 'linear-gradient(135deg,#f59e0b,#ef4444)', color: '#fff', fontSize: 12, fontWeight: 700 }}>{user.split(' ').map((x) => x[0]).join('').slice(0, 2)}</span>}
      </div>
      <div className="flex flex-col overflow-hidden" style={{ padding: search ? '8px 0' : 0 }}>
        {grouped(shown).map(([sec, items]) => (
          <div key={sec} className="flex flex-col">
            <span style={{ fontSize: 14, fontWeight: 500, color: t.accent, padding: '14px 16px 6px' }}>{sec}</span>
            {items.map((c, i) => (
              <span key={i} className="flex items-center" style={{ gap: 16, minHeight: 56, padding: '0 16px' }}>
                <span className="grid shrink-0 place-items-center" style={{ width: 40, height: 40, borderRadius: c.flag === 'pinned' || sec === 'Pinned' ? 12 : 20, background: c.flag === 'pinned' || sec === 'Pinned' ? M.tertCont : M.primCont, color: c.flag === 'pinned' || sec === 'Pinned' ? '#31111d' : M.onPrimCont }}>
                  <Icon name={c.flag === 'pinned' || sec === 'Pinned' ? 'Pin' : 'MessageCircle'} size={18} />
                </span>
                <span className="min-w-0 flex-1 truncate" style={{ fontSize: 16, color: t.ink, whiteSpace: 'nowrap' }}>
                  <Hit s={c.title} q={search ? query : ''} color={M.primary} />
                </span>
                <Icon name="EllipsisVertical" size={20} style={{ color: t.sub }} />
              </span>
            ))}
          </div>
        ))}
      </div>
      {!search && (
        <span className="absolute z-20 flex items-center" style={{ right: 16, bottom: 32, gap: 12, height: 56, padding: '0 20px 0 16px', borderRadius: 16, background: M.primCont, color: M.onPrimCont, fontSize: 16, fontWeight: 500, boxShadow: '0 4px 10px rgba(0,0,0,0.15)' }}>
          <Icon name="SquarePen" size={22} />
          New chat
        </span>
      )}
    </Phone>
  );
}

/* ------------------------------------------------------------------ */

export const RENDERERS_B01: Record<string, ComponentType<RenderProps>> = {
  'ai-composer': ComposerR,
  'ai-message': MessageR,
  'ai-streaming': StreamingR,
  'ai-suggestions': SuggestionsR,
  'ai-model-picker': ModelPickerR,
  'ai-citations': CitationsR,
  'ai-reasoning': ReasoningR,
  'ai-tool-call': ToolCallR,
  'ai-response-actions': ResponseActionsR,
  'ai-history': HistoryR,
};
