/**
 * Kit k01 — "Auth & onboarding": the seven screens between first open and first value,
 * for the fictional notes/research workspace **Fieldnote**. One renderer (`kit-auth`)
 * switching on `spec.kind`, in flow order:
 *   welcome | create-account | verify | profile | personalise | plan | done
 * Web screens are 1180×760 (split brand panel on welcome, centred step card after);
 * iOS/Android are full 380×760 phone screens following HIG / Material 3.
 * Copy stays continuous across the flow: same product, same user (Maya Chen,
 * maya@fieldnote.app), the plan picked on screen 6 shows up in the recap on screen 7.
 */
import type { ComponentType, CSSProperties, ReactNode } from 'react';
import { PLATFORM_FONT } from '../lib/platform';
import type { ComponentSpec, Platform } from '../types';
import { alpha, Icon, num, str, type RenderProps } from './util';

/* ------------------------------------------------------------------ helpers */

const row = (gap: number, extra: CSSProperties = {}): CSSProperties => ({ display: 'flex', alignItems: 'center', gap, ...extra });
const col = (gap: number, extra: CSSProperties = {}): CSSProperties => ({ display: 'flex', flexDirection: 'column', gap, ...extra });
/** `|`-separated list that may contain commas (keeps empty entries). */
const pipes = (s: ComponentSpec, key: string): string[] => {
  const raw = str(s, key);
  return raw ? raw.split('|').map((x) => x.trim()) : [];
};
const parts = (x: string): string[] => x.split('::').map((y) => y.trim());

interface T {
  p: Platform;
  accent: string;
  ink: string;
  sub: string;
  faint: string;
  line: string;
  bg: string;
  card: string;
  fieldH: number;
  fieldR: number;
  btnH: number;
  btnR: number;
  body: number;
  label: number;
  cta: number;
}

function theme(p: Platform, s: ComponentSpec): T {
  if (p === 'ios')
    return {
      p, accent: str(s, 'accent', '#007aff'), ink: '#000000', sub: 'rgba(60,60,67,0.60)', faint: 'rgba(60,60,67,0.33)',
      line: 'rgba(60,60,67,0.18)', bg: '#f2f2f7', card: '#ffffff',
      fieldH: 44, fieldR: 10, btnH: 50, btnR: 12, body: 17, label: 15, cta: 17,
    };
  if (p === 'android')
    return {
      p, accent: str(s, 'accent', '#6750a4'), ink: '#1d1b20', sub: '#49454f', faint: '#79747e',
      line: '#cac4d0', bg: '#fef7ff', card: '#ffffff',
      fieldH: 56, fieldR: 4, btnH: 48, btnR: 24, body: 16, label: 14, cta: 15,
    };
  return {
    p, accent: str(s, 'accent', '#5e6ad2'), ink: '#101828', sub: '#667085', faint: '#98a2b3',
    line: '#eaecf0', bg: '#fafafa', card: '#ffffff',
    fieldH: 42, fieldR: 8, btnH: 44, btnR: 10, body: 14, label: 13, cta: 14,
  };
}

/* ------------------------------------------------------------------ atoms */

function IconBox({ name, size = 18, box, color, stroke = 1.8, style }: { name: string; size?: number; box?: number; color?: string; stroke?: number; style?: CSSProperties }) {
  const b = box ?? size;
  return (
    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: b, height: b, flex: 'none', color, ...style }}>
      <Icon name={name} size={size} strokeWidth={stroke} />
    </span>
  );
}

function Logo({ t, size = 28, wordmark = true, onDark = false }: { t: T; size?: number; wordmark?: boolean; onDark?: boolean }) {
  return (
    <div data-m="logo" style={row(10)}>
      <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: size, height: size, flex: 'none', borderRadius: Math.round(size * 0.3), background: onDark ? 'rgba(255,255,255,0.14)' : t.accent, color: '#ffffff', boxShadow: onDark ? 'inset 0 1px 0 rgba(255,255,255,0.25)' : 'none' }}>
        <Icon name="NotebookPen" size={Math.round(size * 0.56)} strokeWidth={2} />
      </span>
      {wordmark && (
        <span style={{ fontSize: Math.round(size * 0.64), fontWeight: 650, letterSpacing: '-0.02em', color: onDark ? '#ffffff' : t.ink, whiteSpace: 'nowrap' }}>Fieldnote</span>
      )}
    </div>
  );
}

function CTA({ t, label, trailing = false, style }: { t: T; label: string; trailing?: boolean; style?: CSSProperties }) {
  return (
    <button
      data-m="cta"
      type="button"
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        height: t.btnH, borderRadius: t.btnR, border: 'none', width: '100%',
        background: t.accent, color: '#ffffff', fontFamily: 'inherit',
        fontSize: t.cta, fontWeight: 600, letterSpacing: t.p === 'web' ? '-0.005em' : t.p === 'android' ? '0.1px' : '-0.01em',
        boxShadow: t.p === 'web' ? `0 1px 2px ${alpha(t.accent, 0.4)}, inset 0 1px 0 rgba(255,255,255,0.12)` : 'none',
      }}
    >
      <span style={{ whiteSpace: 'nowrap' }}>{label}</span>
      {trailing && <IconBox name="ArrowRight" size={16} stroke={2.2} />}
    </button>
  );
}

function GhostLink({ t, label, size }: { t: T; label: string; size?: number }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      <span data-m="skip" style={{ fontSize: size ?? (t.p === 'ios' ? 17 : t.p === 'android' ? 14 : 13), fontWeight: 500, color: t.accent, whiteSpace: 'nowrap' }}>{label}</span>
    </div>
  );
}

function Sso({ t, brand, label }: { t: T; brand: 'Google' | 'Apple'; label: string }) {
  const black = brand === 'Apple';
  return (
    <button
      data-m={`sso-${brand.toLowerCase()}`}
      type="button"
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
        height: t.p === 'web' ? 42 : t.btnH, borderRadius: t.btnR, width: '100%', fontFamily: 'inherit',
        background: black ? (t.p === 'web' ? '#101828' : '#000000') : '#ffffff',
        color: black ? '#ffffff' : '#1f1f1f',
        border: black ? 'none' : `1px solid ${t.p === 'web' ? '#d0d5dd' : t.p === 'ios' ? 'rgba(60,60,67,0.29)' : '#747775'}`,
        fontSize: t.p === 'ios' ? 17 : 14, fontWeight: 500,
      }}
    >
      <IconBox name={brand} size={t.p === 'ios' ? 18 : 18} />
      <span style={{ whiteSpace: 'nowrap' }}>{label}</span>
    </button>
  );
}

function Or({ t, label = 'or' }: { t: T; label?: string }) {
  return (
    <div data-m="divider" style={row(12)}>
      <span style={{ height: 1, background: t.line, flex: 1 }} />
      <span style={{ fontSize: 12, color: t.faint, whiteSpace: 'nowrap', textTransform: 'lowercase' }}>{label}</span>
      <span style={{ height: 1, background: t.line, flex: 1 }} />
    </div>
  );
}

/* ------------------------------------------------------------------ fields */

function WebField({ t, label, value, placeholder, focus = false, valid = false, secure = false, trailing, helper }: {
  t: T; label: string; value?: string; placeholder?: string; focus?: boolean; valid?: boolean; secure?: boolean; trailing?: ReactNode; helper?: ReactNode;
}) {
  return (
    <div data-m="field" style={col(6)}>
      <span style={{ fontSize: 13, fontWeight: 500, color: t.ink, letterSpacing: '-0.005em', whiteSpace: 'nowrap' }}>{label}</span>
      <div
        style={{
          display: 'flex', alignItems: 'center', gap: 8, height: t.fieldH, padding: '0 12px',
          borderRadius: t.fieldR, background: '#ffffff',
          border: `1px solid ${focus ? t.accent : '#d0d5dd'}`,
          boxShadow: focus ? `0 0 0 4px ${alpha(t.accent, 0.16)}` : 'inset 0 1px 2px rgba(16,24,40,0.04)',
        }}
      >
        <span style={{ flex: 1, minWidth: 0, fontSize: 14, color: value ? t.ink : t.faint, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', letterSpacing: secure ? '0.14em' : '-0.005em' }}>
          {value || placeholder}
        </span>
        {focus && !value && <span style={{ width: 1.5, height: 18, flex: 'none', background: t.accent }} />}
        {valid && <IconBox name="Check" size={16} color="#12b76a" stroke={2.4} />}
        {trailing}
      </div>
      {helper}
    </div>
  );
}

function IosGroup({ t, children }: { t: T; children: ReactNode }) {
  return <div data-m="group" style={{ ...col(0), background: t.card, borderRadius: 10, overflow: 'hidden' }}>{children}</div>;
}

function IosRow({ t, label, value, placeholder, last = false, trailing }: { t: T; label?: string; value?: string; placeholder?: string; last?: boolean; trailing?: ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', paddingLeft: 16, minHeight: 44 }}>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 12, padding: '11px 16px 11px 0', borderBottom: last ? 'none' : `1px solid ${t.line}` }}>
        {label && <span style={{ fontSize: 17, color: t.ink, whiteSpace: 'nowrap', flex: 'none' }}>{label}</span>}
        <span style={{ flex: 1, minWidth: 0, fontSize: 17, color: value ? t.ink : t.faint, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textAlign: label ? 'right' : 'left' }}>
          {value || placeholder}
        </span>
        {trailing}
      </div>
    </div>
  );
}

function M3Field({ t, label, value, focus = false, secure = false, trailing, helper }: {
  t: T; label: string; value?: string; focus?: boolean; secure?: boolean; trailing?: ReactNode; helper?: ReactNode;
}) {
  const active = focus || !!value;
  return (
    <div data-m="field" style={col(4)}>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 12, height: 56, padding: '0 16px', borderRadius: 4, border: focus ? `2px solid ${t.accent}` : `1px solid ${t.faint}`, background: t.bg }}>
        {active && (
          <span style={{ position: 'absolute', top: -8, left: 12, padding: '0 4px', background: t.bg, fontSize: 12, letterSpacing: '0.3px', color: focus ? t.accent : t.sub, whiteSpace: 'nowrap' }}>{label}</span>
        )}
        <span style={{ flex: 1, minWidth: 0, fontSize: 16, color: active ? t.ink : t.sub, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', letterSpacing: secure ? '0.14em' : '0.2px' }}>
          {value || (active ? '' : label)}
        </span>
        {focus && !value && <span style={{ width: 2, height: 20, flex: 'none', background: t.accent }} />}
        {trailing}
      </div>
      {helper}
    </div>
  );
}

/* ------------------------------------------------------------------ OTP + options + plans */

function OtpRow({ t, code, filled }: { t: T; code: string; filled: number }) {
  const digits = code.replace(/\D/g, '').slice(0, 6).split('');
  const w = t.p === 'web' ? 48 : 46;
  const h = t.p === 'web' ? 56 : 54;
  return (
    <div data-m="otp" style={{ display: 'flex', justifyContent: 'center', gap: t.p === 'web' ? 10 : 8 }}>
      {Array.from({ length: 6 }, (_, i) => {
        const active = i === filled;
        return (
          <span
            key={i}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', width: w, height: h, flex: 'none',
              borderRadius: t.p === 'android' ? 8 : 10, background: t.p === 'ios' ? t.card : t.p === 'android' ? t.bg : '#ffffff',
              border: active ? `2px solid ${t.accent}` : `1px solid ${t.p === 'web' ? '#d0d5dd' : t.p === 'ios' ? t.line : t.faint}`,
              boxShadow: active && t.p === 'web' ? `0 0 0 4px ${alpha(t.accent, 0.16)}` : 'none',
              fontSize: t.p === 'web' ? 22 : 24, fontWeight: 600, color: t.ink, fontVariantNumeric: 'tabular-nums',
            }}
          >
            {i < filled ? <span>{digits[i] ?? ''}</span> : active ? <span style={{ width: 2, height: 24, background: t.accent }} /> : <span />}
          </span>
        );
      })}
    </div>
  );
}

function OptionCard({ t, icon, label, selected }: { t: T; icon: string; label: string; selected: boolean }) {
  const selBg = t.p === 'android' ? '#e8def8' : alpha(t.accent, 0.08);
  const selFg = t.p === 'android' ? '#1d192b' : t.ink;
  return (
    <div
      data-m="option"
      style={{
        display: 'flex', flexDirection: 'column', gap: 10, padding: t.p === 'web' ? 14 : 12,
        borderRadius: t.p === 'android' ? 16 : 12, minWidth: 0,
        background: selected ? selBg : t.p === 'ios' ? t.card : '#ffffff',
        border: `1px solid ${selected ? t.accent : t.p === 'web' ? t.line : t.p === 'ios' ? 'rgba(60,60,67,0.12)' : t.line}`,
        boxShadow: selected ? `0 0 0 1px ${t.accent}` : 'none',
      }}
    >
      <div style={row(0, { justifyContent: 'space-between' })}>
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32, flex: 'none', borderRadius: t.p === 'android' ? 16 : 8, background: selected ? t.accent : t.p === 'android' ? '#f3edf7' : alpha(t.ink === '#000000' ? '#3c3c43' : t.ink, 0.06), color: selected ? '#ffffff' : t.sub }}>
          <Icon name={icon} size={17} strokeWidth={1.9} />
        </span>
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 18, height: 18, flex: 'none', borderRadius: 9, background: selected ? t.accent : 'transparent', border: selected ? 'none' : `1.5px solid ${t.line}`, color: '#ffffff' }}>
          {selected && <Icon name="Check" size={11} strokeWidth={3} />}
        </span>
      </div>
      <span style={{ fontSize: t.p === 'ios' ? 15 : t.p === 'android' ? 14 : 13.5, fontWeight: selected ? 600 : 500, letterSpacing: '-0.005em', color: selected ? selFg : t.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</span>
    </div>
  );
}

function PlanCard({ t, name, price, meta, feats, rec, compact = false }: { t: T; name: string; price: string; meta: string; feats: string[]; rec: boolean; compact?: boolean }) {
  return (
    <div
      data-m="plan"
      style={{
        display: 'flex', flexDirection: 'column', gap: compact ? 8 : 12, padding: compact ? 14 : 20, flex: 1, minWidth: 0,
        borderRadius: t.p === 'android' ? 16 : 14,
        background: rec ? (t.p === 'android' ? '#e8def8' : alpha(t.accent, 0.05)) : t.p === 'web' ? '#ffffff' : t.card,
        border: `1px solid ${rec ? t.accent : t.p === 'web' ? t.line : t.p === 'ios' ? 'rgba(60,60,67,0.12)' : t.line}`,
        boxShadow: rec ? `0 0 0 1px ${t.accent}` : 'none',
      }}
    >
      <div style={row(8, { justifyContent: 'space-between' })}>
        <span style={{ fontSize: compact ? 15 : 15, fontWeight: 650, letterSpacing: '-0.01em', color: t.p === 'android' && rec ? '#1d192b' : t.ink, whiteSpace: 'nowrap' }}>{name}</span>
        {rec && (
          <span style={{ display: 'flex', alignItems: 'center', height: 20, padding: '0 8px', borderRadius: 10, background: t.accent, color: '#ffffff', fontSize: 11, fontWeight: 600, letterSpacing: '0.02em', whiteSpace: 'nowrap' }}>Recommended</span>
        )}
      </div>
      <div style={row(5, { alignItems: 'baseline' })}>
        <span style={{ fontSize: compact ? 24 : 28, fontWeight: 700, letterSpacing: '-0.02em', color: t.ink, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{price}</span>
        <span style={{ fontSize: 12, color: t.sub, whiteSpace: 'nowrap' }}>{meta}</span>
      </div>
      <div style={col(compact ? 5 : 7)}>
        {feats.map((f) => (
          <div key={f} style={row(7)}>
            <IconBox name="Check" size={13} color={rec ? t.accent : t.p === 'web' ? '#12b76a' : t.sub} stroke={2.6} />
            <span style={{ fontSize: compact ? 13 : 13, color: t.sub, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ shells */

const STEPS = ['Account', 'Verify', 'Profile', 'Personalise', 'Plan'];

function WebShell({ t, step, width = 440, children }: { t: T; step: number; width?: number; children: ReactNode }) {
  return (
    <div data-m-root style={{ width: 1180, height: 760, display: 'flex', flexDirection: 'column', background: t.bg, fontFamily: PLATFORM_FONT.web, color: t.ink }}>
      <div data-m="topbar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64, padding: '0 32px', borderBottom: `1px solid ${t.line}`, background: '#ffffff', flex: 'none' }}>
        <Logo t={t} />
        <div data-m="steps" style={row(10)}>
          {STEPS.map((s, i) => {
            const stepN = i + 1;
            const done = stepN < step;
            const current = stepN === step;
            return (
              <div key={s} style={row(6)}>
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 20, height: 20, flex: 'none', borderRadius: 10, fontSize: 11, fontWeight: 600, background: done || current ? t.accent : 'transparent', border: done || current ? 'none' : `1.5px solid ${t.line}`, color: done || current ? '#ffffff' : t.faint }}>
                  {done ? <Icon name="Check" size={11} strokeWidth={3} /> : <span>{stepN}</span>}
                </span>
                <span style={{ fontSize: 12.5, fontWeight: current ? 600 : 450, letterSpacing: '-0.005em', color: current ? t.ink : t.faint, whiteSpace: 'nowrap' }}>{s}</span>
                {i < STEPS.length - 1 && <span style={{ width: 18, height: 1, background: t.line, flex: 'none' }} />}
              </div>
            );
          })}
        </div>
        <div style={row(6)}>
          <span style={{ fontSize: 13, color: t.sub, whiteSpace: 'nowrap' }}>Signed up as</span>
          <span style={{ fontSize: 13, fontWeight: 550, color: t.ink, whiteSpace: 'nowrap' }}>maya@fieldnote.app</span>
        </div>
      </div>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div data-m="panel" style={{ width, display: 'flex', flexDirection: 'column', gap: 20, padding: 32, background: '#ffffff', border: `1px solid ${t.line}`, borderRadius: 16, boxShadow: '0 1px 2px rgba(16,24,40,0.05), 0 16px 40px -20px rgba(16,24,40,0.14)' }}>
          {children}
        </div>
      </div>
    </div>
  );
}

function IosStatus({ t, onDark = false }: { t: T; onDark?: boolean }) {
  const c = onDark ? '#ffffff' : t.ink;
  return (
    <div data-m="statusbar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 44, padding: '10px 28px 0', flex: 'none' }}>
      <span style={{ fontSize: 15, fontWeight: 600, color: c, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>9:41</span>
      <div style={row(6, { color: c })}>
        <IconBox name="Signal" size={14} stroke={2.4} />
        <IconBox name="Wifi" size={15} stroke={2.2} />
        <IconBox name="BatteryFull" size={20} stroke={1.6} />
      </div>
    </div>
  );
}

function AndroidStatus({ t }: { t: T }) {
  return (
    <div data-m="statusbar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 36, padding: '8px 24px 0', flex: 'none' }}>
      <span style={{ fontSize: 14, fontWeight: 500, color: t.ink, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>10:30</span>
      <div style={row(5, { color: t.ink })}>
        <IconBox name="Wifi" size={14} stroke={2.2} />
        <IconBox name="Signal" size={13} stroke={2.4} />
        <IconBox name="Battery" size={17} stroke={1.8} />
      </div>
    </div>
  );
}

function Phone({ t, children, bg, dark = false }: { t: T; children: ReactNode; bg?: string; dark?: boolean }) {
  return (
    <div data-m-root style={{ width: 380, height: 760, display: 'flex', flexDirection: 'column', borderRadius: 28, overflow: 'hidden', background: bg ?? t.bg, border: '1px solid rgba(16,24,40,0.10)', fontFamily: PLATFORM_FONT[t.p], color: t.ink }}>
      {t.p === 'ios' ? <IosStatus t={t} onDark={dark} /> : <AndroidStatus t={t} />}
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>{children}</div>
      <div data-m="home" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 24, flex: 'none' }}>
        <span style={{ width: t.p === 'ios' ? 134 : 108, height: t.p === 'ios' ? 5 : 4, borderRadius: 3, background: dark ? 'rgba(255,255,255,0.8)' : alpha('#101828', t.p === 'ios' ? 0.9 : 0.75) }} />
      </div>
    </div>
  );
}

/** iOS nav bar (44pt) with back chevron + step caption, then large title (HIG large-title pattern). */
function IosHeader({ t, step, title, sub }: { t: T; step?: number; title: string; sub?: string }) {
  return (
    <div style={col(0, { flex: 'none' })}>
      <div data-m="navbar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 44, padding: '0 16px' }}>
        <div style={row(2, { color: t.accent })}>
          <IconBox name="ChevronLeft" size={24} stroke={2.4} />
          <span style={{ fontSize: 17, whiteSpace: 'nowrap' }}>Back</span>
        </div>
        {step !== undefined && <span style={{ fontSize: 13, color: t.sub, whiteSpace: 'nowrap' }}>{`Step ${step} of 5`}</span>}
      </div>
      <div style={col(4, { padding: '4px 20px 0' })}>
        <span style={{ fontSize: 30, fontWeight: 700, letterSpacing: '-0.015em', color: t.ink }}>{title}</span>
        {sub && <span style={{ fontSize: 15, color: t.sub, lineHeight: 1.35 }}>{sub}</span>}
      </div>
    </div>
  );
}

/** M3 small top app bar (64dp) + 4dp determinate progress for the step. */
function M3Header({ t, step, title, sub }: { t: T; step?: number; title: string; sub?: string }) {
  return (
    <div style={col(0, { flex: 'none' })}>
      <div data-m="appbar" style={{ display: 'flex', alignItems: 'center', gap: 12, height: 64, padding: '0 8px 0 12px' }}>
        <IconBox name="ArrowLeft" size={24} box={40} color={t.ink} stroke={2} />
        <span style={{ flex: 1, minWidth: 0, fontSize: 22, fontWeight: 450, color: t.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</span>
        {step !== undefined && <span style={{ fontSize: 12, color: t.sub, whiteSpace: 'nowrap', paddingRight: 12 }}>{`${step} / 5`}</span>}
      </div>
      {step !== undefined && (
        <div data-m="progress" style={{ display: 'flex', height: 4, background: '#e8def8' }}>
          <span style={{ width: `${(step / 5) * 100}%`, background: t.accent, borderRadius: 2 }} />
        </div>
      )}
      {sub && <span style={{ fontSize: 14, color: t.sub, lineHeight: 1.4, padding: '12px 20px 0' }}>{sub}</span>}
    </div>
  );
}

/* ------------------------------------------------------------------ shared bits */

function Strength({ t, level, label }: { t: T; level: number; label: string }) {
  const color = level >= 3 ? '#12b76a' : level === 2 ? '#f79009' : '#f04438';
  return (
    <div data-m="strength" style={col(6)}>
      <div style={row(4)}>
        {Array.from({ length: 4 }, (_, i) => (
          <span key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i < level ? color : alpha('#101828', 0.08) }} />
        ))}
      </div>
      <div style={row(0, { justifyContent: 'space-between' })}>
        <span style={{ fontSize: 12, color: t.sub, whiteSpace: 'nowrap' }}>Password strength</span>
        <span style={{ fontSize: 12, fontWeight: 600, color, whiteSpace: 'nowrap' }}>{label}</span>
      </div>
    </div>
  );
}

function Req({ t, label, done }: { t: T; label: string; done: boolean }) {
  return (
    <div style={row(8)}>
      <IconBox name={done ? 'CheckCircle2' : 'Circle'} size={14} color={done ? '#12b76a' : t.faint} stroke={2} />
      <span style={{ fontSize: t.p === 'ios' ? 13 : 12.5, color: done ? t.sub : t.faint, whiteSpace: 'nowrap' }}>{label}</span>
    </div>
  );
}

function Terms({ t, center = false }: { t: T; center?: boolean }) {
  const link: CSSProperties = { color: t.accent, fontWeight: 500, whiteSpace: 'nowrap' };
  return (
    <p data-m="terms" style={{ margin: 0, fontSize: 12, lineHeight: 1.5, color: t.sub, textAlign: center ? 'center' : 'left' }}>
      <span>By continuing you agree to the </span>
      <span style={link}>Terms of Service</span>
      <span> and </span>
      <span style={link}>Privacy Policy</span>
      <span>.</span>
    </p>
  );
}

function Avatar({ t, initials }: { t: T; initials: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      <div data-m="avatar" style={{ position: 'relative', width: 88, height: 88 }}>
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 88, height: 88, borderRadius: 44, background: t.p === 'android' ? '#e8def8' : alpha(t.accent, 0.12), color: t.p === 'android' ? '#4f378b' : t.accent, fontSize: 28, fontWeight: 650, letterSpacing: '-0.01em' }}>{initials}</span>
        <span style={{ position: 'absolute', right: -2, bottom: -2, display: 'flex', alignItems: 'center', justifyContent: 'center', width: 30, height: 30, borderRadius: 15, background: t.accent, color: '#ffffff', boxShadow: `0 0 0 3px ${t.p === 'web' ? '#ffffff' : t.bg}` }}>
          <Icon name="Camera" size={15} strokeWidth={2} />
        </span>
      </div>
    </div>
  );
}

function RecapRow({ t, icon, label, value, last = false }: { t: T; icon: string; label: string; value: string; last?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingLeft: 14 }}>
      <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28, flex: 'none', borderRadius: t.p === 'android' ? 14 : 8, background: t.p === 'android' ? '#e8def8' : alpha(t.accent, 0.1), color: t.p === 'android' ? '#4f378b' : t.accent }}>
        <Icon name={icon} size={15} strokeWidth={2} />
      </span>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px 12px 0', borderBottom: last ? 'none' : `1px solid ${t.p === 'web' ? t.line : t.p === 'ios' ? 'rgba(60,60,67,0.14)' : '#e7e0ec'}` }}>
        <span style={{ fontSize: t.p === 'ios' ? 15 : 13, color: t.sub, whiteSpace: 'nowrap', flex: 'none' }}>{label}</span>
        <span style={{ flex: 1, minWidth: 0, fontSize: t.p === 'ios' ? 15 : 13, fontWeight: 550, color: t.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textAlign: 'right' }}>{value}</span>
      </div>
    </div>
  );
}

interface ScreenProps { s: ComponentSpec; t: T }

/* ------------------------------------------------------------------ 1 · Welcome / sign in */

function Welcome({ s, t }: ScreenProps) {
  const email = str(s, 'email', 'maya@fieldnote.app');
  const cta = str(s, 'cta', 'Continue');
  const google = str(s, 'google', 'Continue with Google');
  const apple = str(s, 'apple', 'Continue with Apple');
  const headline = str(s, 'headline', 'Research notes that organise themselves');
  const value = str(s, 'sub', 'Capture interviews, papers and ideas — Fieldnote links them for you.');

  if (t.p === 'web') {
    return (
      <div data-m-root style={{ width: 1180, height: 760, display: 'flex', background: '#ffffff', fontFamily: PLATFORM_FONT.web, color: t.ink }}>
        <div data-m="brand-panel" style={{ width: 480, flex: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 40, background: 'radial-gradient(90% 70% at 10% 0%, rgba(94,106,210,0.55), transparent 60%), radial-gradient(80% 60% at 100% 100%, rgba(45,186,169,0.32), transparent 60%), radial-gradient(60% 50% at 90% 10%, rgba(197,138,255,0.25), transparent 70%), #13152a' }}>
          <Logo t={t} onDark />
          <div style={col(16)}>
            <span style={{ fontSize: 40, fontWeight: 650, lineHeight: 1.12, letterSpacing: '-0.02em', color: '#ffffff' }}>{headline}</span>
            <span style={{ fontSize: 15, lineHeight: 1.55, color: 'rgba(255,255,255,0.72)', maxWidth: 360 }}>{value}</span>
          </div>
          <div data-m="quote" style={{ ...col(10), padding: 20, borderRadius: 14, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)', backdropFilter: 'blur(20px)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18)' }}>
            <span style={{ fontSize: 14, lineHeight: 1.5, color: 'rgba(255,255,255,0.9)' }}>{str(s, 'quote', '“Fieldnote replaced four tools for our research team. The weekly synthesis writes itself.”')}</span>
            <span style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.55)', whiteSpace: 'nowrap' }}>{str(s, 'quoteBy', 'Dana Keller · Head of UX, Northwind Labs')}</span>
          </div>
        </div>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div data-m="form" style={{ width: 360, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={col(6)}>
              <span style={{ fontSize: 22, fontWeight: 650, letterSpacing: '-0.015em', color: t.ink }}>{str(s, 'title', 'Welcome to Fieldnote')}</span>
              <span style={{ fontSize: 14, color: t.sub }}>Sign in, or we’ll create your account.</span>
            </div>
            <Sso t={t} brand="Google" label={google} />
            <Sso t={t} brand="Apple" label={apple} />
            <Or t={t} label="or continue with email" />
            <WebField t={t} label="Work email" value={email} focus />
            <CTA t={t} label={cta} trailing />
            <Terms t={t} />
          </div>
        </div>
      </div>
    );
  }

  const ios = t.p === 'ios';
  return (
    <Phone t={t} bg={ios ? '#ffffff' : t.bg}>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: '0 32px' }}>
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 64, height: 64, borderRadius: ios ? 15 : 32, background: t.accent, color: '#ffffff', boxShadow: ios ? '0 8px 20px -8px rgba(0,122,255,0.5)' : '0 6px 16px -8px rgba(103,80,164,0.5)' }}>
          <Icon name="NotebookPen" size={32} strokeWidth={2} />
        </span>
        <span style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em', color: t.ink }}>Fieldnote</span>
        <span style={{ fontSize: ios ? 17 : 16, lineHeight: 1.4, color: t.sub, textAlign: 'center' }}>{value}</span>
      </div>
      <div style={col(10, { flex: 'none', padding: '0 20px 12px' })}>
        {ios ? (
          <>
            <Sso t={t} brand="Apple" label={apple} />
            <Sso t={t} brand="Google" label={google} />
          </>
        ) : (
          <>
            <Sso t={t} brand="Google" label={google} />
            <Sso t={t} brand="Apple" label={apple} />
          </>
        )}
        <Or t={t} label="or" />
        {ios ? (
          <div data-m="field" style={{ display: 'flex', alignItems: 'center', gap: 12, height: 44, padding: '0 16px', borderRadius: 10, background: 'rgba(118,118,128,0.12)' }}>
            <span style={{ flex: 1, minWidth: 0, fontSize: 17, color: t.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{email}</span>
            <IconBox name="Check" size={16} color="#34c759" stroke={2.4} />
          </div>
        ) : (
          <M3Field t={t} label="Email" value={email} />
        )}
        <CTA t={t} label={cta} />
        <Terms t={t} center />
      </div>
    </Phone>
  );
}

/* ------------------------------------------------------------------ 2 · Create account */

function CreateAccount({ s, t }: ScreenProps) {
  const email = str(s, 'email', 'maya@fieldnote.app');
  const pw = str(s, 'password', '••••••••••');
  const level = num(s, 'strength', 3);
  const strengthLabel = str(s, 'strengthLabel', 'Good');
  const reqs = pipes(s, 'reqs').map(parts);
  const cta = str(s, 'cta', 'Create account');
  const title = str(s, 'title', 'Create your account');

  const reqList = (
    <div data-m="requirements" style={col(7)}>
      {reqs.map(([label, done]) => (
        <Req key={label} t={t} label={label} done={done === '1'} />
      ))}
    </div>
  );

  if (t.p === 'web')
    return (
      <WebShell t={t} step={1}>
        <div style={col(4)}>
          <span style={{ fontSize: 20, fontWeight: 650, letterSpacing: '-0.015em', color: t.ink }}>{title}</span>
          <span style={{ fontSize: 13.5, color: t.sub }}>One password, then you’re in — we verify the email next.</span>
        </div>
        <WebField t={t} label="Work email" value={email} valid />
        <WebField t={t} label="Password" value={pw} secure focus trailing={<IconBox name="Eye" size={16} color={t.faint} />} />
        <Strength t={t} level={level} label={strengthLabel} />
        {reqList}
        <CTA t={t} label={cta} />
        <Terms t={t} />
      </WebShell>
    );

  if (t.p === 'ios')
    return (
      <Phone t={t}>
        <IosHeader t={t} step={1} title="Create account" sub={`Signing up as ${email}`} />
        <div style={col(14, { padding: '16px 16px 0', flex: 1, minHeight: 0 })}>
          <IosGroup t={t}>
            <IosRow t={t} value={email} trailing={<IconBox name="Check" size={16} color="#34c759" stroke={2.4} />} />
            <IosRow t={t} value={pw} last trailing={<IconBox name="Eye" size={18} color={t.faint} />} />
          </IosGroup>
          <div style={col(10, { padding: '0 4px' })}>
            <Strength t={t} level={level} label={strengthLabel} />
            {reqList}
          </div>
        </div>
        <div style={col(12, { flex: 'none', padding: '0 20px 12px' })}>
          <CTA t={t} label={cta} />
          <Terms t={t} center />
        </div>
      </Phone>
    );

  return (
    <Phone t={t}>
      <M3Header t={t} step={1} title="Create account" />
      <div style={col(18, { padding: '20px 20px 0', flex: 1, minHeight: 0 })}>
        <M3Field t={t} label="Email" value={email} trailing={<IconBox name="Check" size={18} color="#2e7d32" stroke={2.2} />} />
        <M3Field t={t} label="Password" value={pw} secure focus trailing={<IconBox name="EyeOff" size={18} color={t.sub} />} />
        <Strength t={t} level={level} label={strengthLabel} />
        {reqList}
      </div>
      <div style={col(12, { flex: 'none', padding: '0 20px 12px' })}>
        <CTA t={t} label={cta} />
        <Terms t={t} center />
      </div>
    </Phone>
  );
}

/* ------------------------------------------------------------------ 3 · Verify email */

function Verify({ s, t }: ScreenProps) {
  const email = str(s, 'email', 'maya@fieldnote.app');
  const code = str(s, 'code', '482913');
  const filled = num(s, 'filled', 4);
  const resend = num(s, 'resendIn', 24);
  const timer = `0:${String(resend).padStart(2, '0')}`;
  const cta = str(s, 'cta', 'Verify');

  const resendRow = (
    <div data-m="resend" style={row(6, { justifyContent: 'center' })}>
      <IconBox name="Clock" size={13} color={t.faint} stroke={2} />
      <span style={{ fontSize: t.p === 'ios' ? 15 : 13, color: t.sub, whiteSpace: 'nowrap' }}>Resend code in</span>
      <span style={{ fontSize: t.p === 'ios' ? 15 : 13, fontWeight: 600, color: t.ink, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{timer}</span>
    </div>
  );

  if (t.p === 'web')
    return (
      <WebShell t={t} step={2}>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 48, height: 48, borderRadius: 12, background: alpha(t.accent, 0.1), color: t.accent }}>
            <Icon name="MailOpen" size={24} strokeWidth={1.8} />
          </span>
        </div>
        <div style={col(6, { alignItems: 'center' })}>
          <span style={{ fontSize: 20, fontWeight: 650, letterSpacing: '-0.015em', color: t.ink }}>{str(s, 'title', 'Check your email')}</span>
          <div style={row(4, { flexWrap: 'wrap', justifyContent: 'center' })}>
            <span style={{ fontSize: 13.5, color: t.sub, whiteSpace: 'nowrap' }}>We sent a 6-digit code to</span>
            <span style={{ fontSize: 13.5, fontWeight: 600, color: t.ink, whiteSpace: 'nowrap' }}>{email}</span>
          </div>
        </div>
        <OtpRow t={t} code={code} filled={filled} />
        {resendRow}
        <CTA t={t} label={cta} />
        <GhostLink t={t} label="Use a different email" size={13} />
      </WebShell>
    );

  if (t.p === 'ios')
    return (
      <Phone t={t}>
        <IosHeader t={t} step={2} title="Enter code" sub={`Sent to ${email}`} />
        <div style={col(18, { padding: '28px 16px 0', flex: 1, minHeight: 0 })}>
          <OtpRow t={t} code={code} filled={filled} />
          {resendRow}
          <GhostLink t={t} label="Open Mail" size={15} />
        </div>
        <div style={col(10, { flex: 'none' })}>
          <div style={col(12, { padding: '0 20px 12px' })}>
            <CTA t={t} label={cta} />
          </div>
          <div data-m="autofill" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 48, background: '#d6d8dd' }}>
            <div style={row(8, { height: 34, padding: '0 14px', borderRadius: 8, background: '#ffffff', boxShadow: '0 1px 2px rgba(0,0,0,0.18)' })}>
              <IconBox name="MessageSquare" size={14} color="#34c759" stroke={2.2} />
              <span style={{ fontSize: 15, color: t.ink, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{`${code} from Messages`}</span>
            </div>
          </div>
        </div>
      </Phone>
    );

  return (
    <Phone t={t}>
      <M3Header t={t} step={2} title="Verify your email" sub={`Enter the 6-digit code we sent to ${email}.`} />
      <div style={col(18, { padding: '24px 20px 0', flex: 1, minHeight: 0 })}>
        <OtpRow t={t} code={code} filled={filled} />
        {resendRow}
      </div>
      <div style={col(10, { flex: 'none' })}>
        <div style={col(12, { padding: '0 20px 12px' })}>
          <CTA t={t} label={cta} />
        </div>
        <div data-m="gboard" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, height: 48, background: '#f3edf7', borderTop: '1px solid #e7e0ec' }}>
          <IconBox name="KeyRound" size={14} color={t.sub} stroke={2} />
          <span style={{ fontSize: 14, fontWeight: 600, color: t.ink, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{code}</span>
          <span style={{ fontSize: 12, color: t.sub, whiteSpace: 'nowrap' }}>Suggested from Fieldnote</span>
        </div>
      </div>
    </Phone>
  );
}

/* ------------------------------------------------------------------ 4 · Profile basics */

function Profile({ s, t }: ScreenProps) {
  const name = str(s, 'name', 'Maya Chen');
  const initials = str(s, 'initials', 'MC');
  const role = str(s, 'role', 'Product designer');
  const cta = str(s, 'cta', 'Continue');
  const skip = str(s, 'skip', 'Skip for now');

  if (t.p === 'web')
    return (
      <WebShell t={t} step={3}>
        <div style={col(4)}>
          <span style={{ fontSize: 20, fontWeight: 650, letterSpacing: '-0.015em', color: t.ink }}>{str(s, 'title', 'Set up your profile')}</span>
          <span style={{ fontSize: 13.5, color: t.sub }}>Shown to teammates on shared notes.</span>
        </div>
        <Avatar t={t} initials={initials} />
        <WebField t={t} label="Full name" value={name} valid />
        <WebField t={t} label="What best describes your role?" value={role} trailing={<IconBox name="ChevronDown" size={16} color={t.faint} stroke={2} />} />
        <CTA t={t} label={cta} />
        <GhostLink t={t} label={skip} />
      </WebShell>
    );

  if (t.p === 'ios')
    return (
      <Phone t={t}>
        <IosHeader t={t} step={3} title="Your profile" sub="Shown to teammates on shared notes." />
        <div style={col(20, { padding: '24px 16px 0', flex: 1, minHeight: 0 })}>
          <Avatar t={t} initials={initials} />
          <IosGroup t={t}>
            <IosRow t={t} label="Name" value={name} />
            <IosRow t={t} label="Role" value={role} last trailing={<IconBox name="ChevronDown" size={16} color={t.faint} stroke={2.2} />} />
          </IosGroup>
        </div>
        <div style={col(10, { flex: 'none', padding: '0 20px 12px' })}>
          <CTA t={t} label={cta} />
          <GhostLink t={t} label={skip} />
        </div>
      </Phone>
    );

  return (
    <Phone t={t}>
      <M3Header t={t} step={3} title="Your profile" />
      <div style={col(22, { padding: '28px 20px 0', flex: 1, minHeight: 0 })}>
        <Avatar t={t} initials={initials} />
        <M3Field t={t} label="Full name" value={name} />
        <M3Field t={t} label="Role" value={role} trailing={<IconBox name="ChevronDown" size={18} color={t.sub} stroke={2} />} />
      </div>
      <div style={col(10, { flex: 'none', padding: '0 20px 12px' })}>
        <CTA t={t} label={cta} />
        <GhostLink t={t} label={skip} />
      </div>
    </Phone>
  );
}

/* ------------------------------------------------------------------ 5 · Personalise */

function Personalise({ s, t }: ScreenProps) {
  const options = pipes(s, 'options').map(parts);
  const selected = new Set(str(s, 'selected', '0,2').split(',').map((x) => Number(x.trim())));
  const cta = str(s, 'cta', 'Continue');
  const skip = str(s, 'skip', 'Skip');
  const title = str(s, 'title', 'What brings you to Fieldnote?');
  const sub = str(s, 'sub', 'Pick any that apply — we’ll shape your workspace around it.');

  const grid = (
    <div data-m="options" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
      {options.map(([label, icon], i) => (
        <OptionCard key={label} t={t} icon={icon || 'Circle'} label={label} selected={selected.has(i)} />
      ))}
    </div>
  );
  const count = (
    <div style={row(0, { justifyContent: 'space-between' })}>
      <span style={{ fontSize: t.p === 'ios' ? 13 : 12.5, color: t.sub, whiteSpace: 'nowrap' }}>{`${selected.size} of ${options.length} selected`}</span>
      <span style={{ fontSize: t.p === 'ios' ? 15 : 13, fontWeight: 500, color: t.accent, whiteSpace: 'nowrap' }}>{skip}</span>
    </div>
  );

  if (t.p === 'web')
    return (
      <WebShell t={t} step={4} width={480}>
        <div style={col(4)}>
          <span style={{ fontSize: 20, fontWeight: 650, letterSpacing: '-0.015em', color: t.ink }}>{title}</span>
          <span style={{ fontSize: 13.5, color: t.sub }}>{sub}</span>
        </div>
        {grid}
        {count}
        <CTA t={t} label={cta} />
      </WebShell>
    );

  if (t.p === 'ios')
    return (
      <Phone t={t}>
        <IosHeader t={t} step={4} title="What brings you here?" sub={sub} />
        <div style={col(14, { padding: '20px 16px 0', flex: 1, minHeight: 0 })}>
          {grid}
          {count}
        </div>
        <div style={col(10, { flex: 'none', padding: '0 20px 12px' })}>
          <CTA t={t} label={cta} />
        </div>
      </Phone>
    );

  return (
    <Phone t={t}>
      <M3Header t={t} step={4} title="Personalise" sub={sub} />
      <div style={col(14, { padding: '16px 20px 0', flex: 1, minHeight: 0 })}>
        {grid}
        {count}
      </div>
      <div style={col(10, { flex: 'none', padding: '0 20px 12px' })}>
        <CTA t={t} label={cta} />
      </div>
    </Phone>
  );
}

/* ------------------------------------------------------------------ 6 · Choose a plan */

function Plan({ s, t }: ScreenProps) {
  const plans = pipes(s, 'plans').map(parts);
  const trial = str(s, 'trial', '14-day free Pro trial — no card needed');
  const cta = str(s, 'cta', 'Start free trial');
  const restore = str(s, 'restore', 'Restore purchase');
  const title = str(s, 'title', 'Choose your plan');

  const trialRow = (
    <div data-m="trial" style={row(7, { justifyContent: 'center' })}>
      <IconBox name="Sparkles" size={14} color={t.accent} stroke={2} />
      <span style={{ fontSize: t.p === 'ios' ? 13 : 12.5, color: t.sub, whiteSpace: 'nowrap' }}>{trial}</span>
    </div>
  );

  if (t.p === 'web')
    return (
      <WebShell t={t} step={5} width={720}>
        <div style={col(4, { alignItems: 'center' })}>
          <span style={{ fontSize: 20, fontWeight: 650, letterSpacing: '-0.015em', color: t.ink }}>{title}</span>
          <span style={{ fontSize: 13.5, color: t.sub }}>Switch or cancel anytime — your notes stay yours.</span>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'stretch' }}>
          {plans.map(([name, price, meta, feats, rec]) => (
            <PlanCard key={name} t={t} name={name} price={price} meta={meta} feats={feats ? feats.split(',').map((f) => f.trim()) : []} rec={rec === 'rec'} />
          ))}
        </div>
        {trialRow}
        <CTA t={t} label={cta} />
      </WebShell>
    );

  const body = (
    <div style={col(10, { padding: t.p === 'ios' ? '16px 16px 0' : '16px 20px 0', flex: 1, minHeight: 0 })}>
      {plans.map(([name, price, meta, feats, rec]) => (
        <PlanCard key={name} t={t} name={name} price={price} meta={meta} feats={feats ? feats.split(',').map((f) => f.trim()) : []} rec={rec === 'rec'} compact />
      ))}
      {trialRow}
    </div>
  );
  const footer = (
    <div style={col(10, { flex: 'none', padding: '0 20px 12px' })}>
      <CTA t={t} label={cta} />
      <GhostLink t={t} label={restore} size={t.p === 'ios' ? 15 : 13} />
    </div>
  );
  return (
    <Phone t={t}>
      {t.p === 'ios' ? <IosHeader t={t} step={5} title="Choose a plan" /> : <M3Header t={t} step={5} title="Choose a plan" />}
      {body}
      {footer}
    </Phone>
  );
}

/* ------------------------------------------------------------------ 7 · You're in */

function Done({ s, t }: ScreenProps) {
  const title = str(s, 'title', 'You’re in, Maya');
  const sub = str(s, 'sub', 'Your workspace is ready.');
  const recap = pipes(s, 'recap').map(parts);
  const cta = str(s, 'cta', 'Open dashboard');

  const hero = (
    <div style={col(12, { alignItems: 'center' })}>
      <span data-m="check" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 76, height: 76, borderRadius: 38, background: alpha(t.accent, 0.12) }}>
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 54, height: 54, borderRadius: 27, background: t.accent, color: '#ffffff', boxShadow: `0 10px 24px -10px ${alpha(t.accent, 0.7)}` }}>
          <Icon name="Check" size={28} strokeWidth={2.6} />
        </span>
      </span>
      <div style={col(4, { alignItems: 'center' })}>
        <span style={{ fontSize: t.p === 'web' ? 22 : 26, fontWeight: 700, letterSpacing: '-0.02em', color: t.ink, textAlign: 'center' }}>{title}</span>
        <span style={{ fontSize: t.p === 'ios' ? 15 : 13.5, color: t.sub, textAlign: 'center' }}>{sub}</span>
      </div>
    </div>
  );
  const recapCard = (
    <div data-m="recap" style={{ ...col(0), borderRadius: t.p === 'android' ? 16 : 12, background: t.p === 'web' ? '#fafafa' : t.p === 'android' ? '#f3edf7' : '#f2f2f7', border: t.p === 'web' ? `1px solid ${t.line}` : 'none', overflow: 'hidden' }}>
      {recap.map(([label, value, icon], i) => (
        <RecapRow key={label} t={t} icon={icon || 'Check'} label={label} value={value} last={i === recap.length - 1} />
      ))}
    </div>
  );

  if (t.p === 'web')
    return (
      <WebShell t={t} step={6}>
        {hero}
        {recapCard}
        <CTA t={t} label={cta} trailing />
      </WebShell>
    );

  return (
    <Phone t={t} bg={t.p === 'ios' ? '#ffffff' : t.bg}>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 24, padding: '0 20px' }}>
        {hero}
        {recapCard}
      </div>
      <div style={col(10, { flex: 'none', padding: '0 20px 12px' })}>
        <CTA t={t} label={cta} />
      </div>
    </Phone>
  );
}

/* ------------------------------------------------------------------ renderer */

const SCREENS: Record<string, (p: ScreenProps) => ReactNode> = {
  welcome: Welcome,
  'create-account': CreateAccount,
  verify: Verify,
  profile: Profile,
  personalise: Personalise,
  plan: Plan,
  done: Done,
};

/**
 * `kit-auth` — kinds: welcome | create-account | verify | profile | personalise | plan | done.
 * Platform comes from RenderProps; each kind renders the full screen for that platform.
 */
export function KitAuthR({ spec, platform }: RenderProps) {
  const t = theme(platform, spec);
  const Screen = SCREENS[str(spec, 'kind', 'welcome')] ?? Welcome;
  return <>{Screen({ s: spec, t })}</>;
}

export const RENDERERS_K01: Record<string, ComponentType<RenderProps>> = {
  'kit-auth': KitAuthR,
};


