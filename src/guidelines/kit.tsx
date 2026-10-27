import type { CSSProperties, ReactNode } from 'react';
import { AlertTriangle, Check, CheckCircle2, ChevronDown, ChevronRight, CircleAlert, Info, Loader2, MoreHorizontal, Search, X, XCircle } from 'lucide-react';
import { Icon } from '../renderers/util';

/**
 * Small, faithful UI pieces for guideline examples. Neutral admin styling (close to Polaris / Linear):
 * ink primary, one blue for focus and links, semantic tones only for status.
 */
export const K = {
  ink: '#1a1a1a',
  sub: '#616161',
  faint: '#8a8a8a',
  line: '#e3e3e3',
  field: '#c9c9c9',
  canvas: '#f1f1f1',
  blue: '#005bd3',
  critical: '#c70a24',
  criticalBg: '#fee9e8',
  success: '#047b5d',
  successBg: '#cdfee1',
  warning: '#8a6116',
  warningBg: '#fff1e3',
  infoBg: '#eaf4ff',
};

export const T = ({ children, s = 13, w = 400, c = K.ink, style }: { children: ReactNode; s?: number; w?: number; c?: string; style?: CSSProperties }) => (
  <span style={{ fontSize: s, fontWeight: w, color: c, lineHeight: 1.4, ...style }}>{children}</span>
);

export const Stack = ({ children, gap = 12, row, align, justify, style, w }: { children: ReactNode; gap?: number; row?: boolean; align?: CSSProperties['alignItems']; justify?: CSSProperties['justifyContent']; style?: CSSProperties; w?: number | string }) => (
  <div style={{ display: 'flex', flexDirection: row ? 'row' : 'column', gap, alignItems: align, justifyContent: justify, width: w, ...style }}>{children}</div>
);

/** White card on the canvas. */
export const Card = ({ children, pad = 16, w, style, title, action }: { children?: ReactNode; pad?: number; w?: number | string; style?: CSSProperties; title?: string; action?: ReactNode }) => (
  <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 0 0 1px rgba(0,0,0,0.07), 0 1px 2px rgba(0,0,0,0.06)', padding: pad, width: w, display: 'flex', flexDirection: 'column', gap: 12, ...style }}>
    {(title || action) && (
      <Stack row justify="space-between" align="center">
        {title && <T w={600}>{title}</T>}
        {action}
      </Stack>
    )}
    {children}
  </div>
);

/** Grey canvas an example sits on, like the admin background. */
export const Canvas = ({ children, pad = 16, style }: { children: ReactNode; pad?: number; style?: CSSProperties }) => (
  <div style={{ background: K.canvas, borderRadius: 10, padding: pad, display: 'flex', flexDirection: 'column', gap: 12, width: '100%', ...style }}>{children}</div>
);

type BtnKind = 'primary' | 'secondary' | 'plain' | 'critical' | 'critical-plain' | 'link';
export function Btn({ children, kind = 'secondary', icon, loading, disabled, full, size = 'md', style }: { children?: ReactNode; kind?: BtnKind; icon?: string; loading?: boolean; disabled?: boolean; full?: boolean; size?: 'sm' | 'md' | 'lg'; style?: CSSProperties }) {
  const h = { sm: 28, md: 32, lg: 44 }[size];
  const base: CSSProperties = {
    height: h,
    padding: kind === 'link' ? 0 : `0 ${size === 'lg' ? 18 : 12}px`,
    borderRadius: size === 'lg' ? 10 : 8,
    fontSize: size === 'lg' ? 15 : 13,
    fontWeight: 550,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    width: full ? '100%' : undefined,
    whiteSpace: 'nowrap',
    position: 'relative',
    opacity: disabled ? 0.45 : 1,
  };
  const look: Record<BtnKind, CSSProperties> = {
    primary: { background: K.ink, color: '#fff', boxShadow: 'inset 0 -1px 0 rgba(255,255,255,0.15), 0 1px 1px rgba(0,0,0,0.2)' },
    secondary: { background: '#fff', color: K.ink, boxShadow: '0 0 0 1px #d4d4d4, 0 1px 0 rgba(0,0,0,0.05)' },
    plain: { background: 'transparent', color: K.ink },
    critical: { background: K.critical, color: '#fff' },
    'critical-plain': { background: 'transparent', color: K.critical },
    link: { background: 'transparent', color: K.blue, textDecoration: 'underline', textUnderlineOffset: 3, fontWeight: 450 },
  };
  return (
    <span style={{ ...base, ...look[kind], ...style }}>
      {loading ? (
        <>
          <span style={{ visibility: 'hidden', display: 'inline-flex', gap: 6, alignItems: 'center' }}>
            {icon && <Icon name={icon} size={15} />}
            {children}
          </span>
          <Loader2 size={16} className="animate-spin" style={{ position: 'absolute' }} />
        </>
      ) : (
        <>
          {icon && <Icon name={icon} size={15} />}
          {children}
        </>
      )}
    </span>
  );
}

export function Field({ label, value, placeholder, help, error, optional, required, icon, focused, w = '100%', suffix, type, labelSide, mono }: { label?: string; value?: string; placeholder?: string; help?: string; error?: string; optional?: boolean; required?: boolean; icon?: string; focused?: boolean; w?: number | string; suffix?: string; type?: 'password' | 'select'; labelSide?: ReactNode; mono?: boolean }) {
  return (
    <Stack gap={6} w={w}>
      {label && (
        <Stack row justify="space-between" align="baseline">
          <T s={13} w={500}>
            {label}
            {required && <span style={{ color: K.critical }}> *</span>}
            {optional && <span style={{ color: K.faint, fontWeight: 400 }}> (optional)</span>}
          </T>
          {labelSide}
        </Stack>
      )}
      <div
        style={{
          height: 34,
          borderRadius: 8,
          background: error ? '#fff8f8' : '#fff',
          border: `1px solid ${error ? K.critical : focused ? K.ink : K.field}`,
          boxShadow: focused ? `0 0 0 1px ${K.ink}` : undefined,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '0 10px',
          fontSize: 13,
          color: value ? K.ink : K.faint,
          fontFamily: mono ? 'ui-monospace, monospace' : undefined,
        }}
      >
        {icon && <Icon name={icon} size={15} color={K.sub} />}
        <span style={{ flex: 1, overflow: 'hidden', whiteSpace: 'nowrap' }}>{type === 'password' && value ? '•'.repeat(value.length) : value || placeholder}</span>
        {suffix && <span style={{ color: K.sub }}>{suffix}</span>}
        {type === 'select' && <ChevronDown size={15} color={K.sub} />}
      </div>
      {error ? (
        <Stack row gap={6} align="flex-start">
          <CircleAlert size={14} color={K.critical} style={{ marginTop: 2, flexShrink: 0 }} />
          <T s={12.5} c={K.critical}>
            {error}
          </T>
        </Stack>
      ) : (
        help && (
          <T s={12.5} c={K.sub}>
            {help}
          </T>
        )
      )}
    </Stack>
  );
}

export const Checkbox = ({ label, checked, help }: { label: ReactNode; checked?: boolean; help?: string }) => (
  <Stack row gap={8} align="flex-start">
    <span style={{ width: 16, height: 16, marginTop: 1, borderRadius: 4, flexShrink: 0, display: 'grid', placeItems: 'center', background: checked ? K.ink : '#fff', border: `1px solid ${checked ? K.ink : K.field}`, color: '#fff' }}>
      {checked && <Check size={11} strokeWidth={3.5} />}
    </span>
    <Stack gap={2}>
      <T>{label}</T>
      {help && (
        <T s={12.5} c={K.sub}>
          {help}
        </T>
      )}
    </Stack>
  </Stack>
);

export const Switch = ({ on }: { on?: boolean }) => (
  <span style={{ width: 32, height: 18, borderRadius: 9, background: on ? K.ink : '#d4d4d4', position: 'relative', flexShrink: 0, display: 'inline-block' }}>
    <span style={{ position: 'absolute', top: 2, left: on ? 16 : 2, width: 14, height: 14, borderRadius: 7, background: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,0.25)' }} />
  </span>
);

const TONES = {
  info: { bg: K.infoBg, fg: '#00527c', icon: Info },
  success: { bg: K.successBg, fg: '#014b40', icon: CheckCircle2 },
  warning: { bg: K.warningBg, fg: '#5e4200', icon: AlertTriangle },
  critical: { bg: K.criticalBg, fg: '#8e0b21', icon: XCircle },
};
export function Banner({ tone = 'info', title, children, action, onDismiss }: { tone?: keyof typeof TONES; title?: string; children?: ReactNode; action?: ReactNode; onDismiss?: boolean }) {
  const t = TONES[tone];
  const I = t.icon;
  return (
    <div style={{ background: t.bg, borderRadius: 10, padding: '10px 12px', display: 'flex', gap: 10, alignItems: 'flex-start', width: '100%' }}>
      <I size={17} color={t.fg} style={{ flexShrink: 0, marginTop: 1 }} />
      <Stack gap={6} style={{ flex: 1 }}>
        {title && (
          <T w={600} c={t.fg}>
            {title}
          </T>
        )}
        {children && (
          <T s={13} c={t.fg}>
            {children}
          </T>
        )}
        {action && <div>{action}</div>}
      </Stack>
      {onDismiss && <X size={15} color={t.fg} />}
    </div>
  );
}

export const Toast = ({ children, action, error }: { children: ReactNode; action?: string; error?: boolean }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 14, background: error ? K.critical : '#1f1f1f', color: '#fff', borderRadius: 10, padding: '9px 12px 9px 14px', fontSize: 13, boxShadow: '0 8px 20px -6px rgba(0,0,0,0.35)' }}>
    {children}
    {action && <span style={{ fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 3 }}>{action}</span>}
    <X size={14} style={{ opacity: 0.7 }} />
  </div>
);

export const Badge = ({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'success' | 'warning' | 'critical' | 'info' }) => {
  const c = { neutral: ['#ebebeb', '#303030'], success: [K.successBg, '#014b40'], warning: ['#ffeb78', '#4f4700'], critical: ['#fed1d7', '#8e0b21'], info: ['#e0f0ff', '#00527c'] }[tone];
  return <span style={{ display: 'inline-flex', alignItems: 'center', height: 20, padding: '0 8px', borderRadius: 6, background: c[0], color: c[1], fontSize: 12, fontWeight: 550, whiteSpace: 'nowrap' }}>{children}</span>;
};

export const Avatar = ({ name, size = 28, color = '#8a8a8a' }: { name: string; size?: number; color?: string }) => (
  <span style={{ width: size, height: size, borderRadius: size / 2, background: color, color: '#fff', fontSize: size * 0.4, fontWeight: 600, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
    {name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)}
  </span>
);

/** Modal dialog on a dimmed backdrop. */
export const Dialog = ({ title, children, actions, w = 340 }: { title: string; children?: ReactNode; actions: ReactNode; w?: number }) => (
  <div style={{ background: 'rgba(0,0,0,0.38)', borderRadius: 10, padding: '28px 16px', display: 'grid', placeItems: 'center', width: '100%' }}>
    <div style={{ width: w, background: '#fff', borderRadius: 12, overflow: 'hidden', boxShadow: '0 20px 40px -12px rgba(0,0,0,0.4)' }}>
      <div style={{ padding: '12px 16px', borderBottom: `1px solid ${K.line}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <T w={600}>{title}</T>
        <X size={16} color={K.sub} />
      </div>
      {children && <div style={{ padding: 16 }}>{children}</div>}
      <div style={{ padding: '12px 16px', borderTop: `1px solid ${K.line}`, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>{actions}</div>
    </div>
  </div>
);

/** Data table with right-aligned numeric columns. `num` lists numeric column indexes. */
export function Table({ cols, rows, num = [], select, dense, zebra, selected = [], header }: { cols: string[]; rows: ReactNode[][]; num?: number[]; select?: boolean; dense?: boolean; zebra?: boolean; selected?: number[]; header?: ReactNode }) {
  const h = dense ? 32 : 40;
  const cell = (i: number): CSSProperties => ({ padding: '0 10px', textAlign: num.includes(i) ? 'right' : 'left', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' });
  return (
    <div style={{ background: '#fff', borderRadius: 12, overflow: 'hidden', boxShadow: '0 0 0 1px rgba(0,0,0,0.07)', width: '100%' }}>
      {header}
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ height: h - 4, background: '#f7f7f7', color: K.sub }}>
            {select && <th style={{ width: 34, paddingLeft: 12 }}><BoxMark /></th>}
            {cols.map((c, i) => (
              <th key={c} style={{ ...cell(i), fontWeight: 500, fontSize: 12.5 }}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={ri} style={{ height: h, borderTop: `1px solid ${K.line}`, background: selected.includes(ri) ? '#f3f3f3' : zebra && ri % 2 ? '#fafafa' : undefined }}>
              {select && (
                <td style={{ paddingLeft: 12 }}>
                  <BoxMark on={selected.includes(ri)} />
                </td>
              )}
              {r.map((v, i) => (
                <td key={i} style={{ ...cell(i), color: i === 0 ? K.ink : '#303030', fontWeight: i === 0 ? 500 : 400 }}>
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
const BoxMark = ({ on }: { on?: boolean }) => (
  <span style={{ width: 15, height: 15, borderRadius: 4, display: 'inline-grid', placeItems: 'center', background: on ? K.ink : '#fff', border: `1px solid ${on ? K.ink : K.field}`, color: '#fff', verticalAlign: 'middle' }}>{on && <Check size={10} strokeWidth={3.5} />}</span>
);

/** List row: leading icon/avatar, title + meta, trailing content. */
export const Row = ({ title, meta, lead, trail, chevron, last }: { title: ReactNode; meta?: ReactNode; lead?: ReactNode; trail?: ReactNode; chevron?: boolean; last?: boolean }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderBottom: last ? undefined : `1px solid ${K.line}` }}>
    {lead}
    <Stack gap={1} style={{ flex: 1, minWidth: 0 }}>
      <T w={500}>{title}</T>
      {meta && (
        <T s={12.5} c={K.sub}>
          {meta}
        </T>
      )}
    </Stack>
    {trail}
    {chevron && <ChevronRight size={16} color={K.faint} />}
  </div>
);

export const IconTile = ({ name, color = K.ink, bg = '#f1f1f1', size = 32 }: { name: string; color?: string; bg?: string; size?: number }) => (
  <span style={{ width: size, height: size, borderRadius: 8, background: bg, color, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
    <Icon name={name} size={size * 0.55} />
  </span>
);

export const More = () => <MoreHorizontal size={16} color={K.sub} />;
export const SearchBox = ({ w = 220, value }: { w?: number | string; value?: string }) => (
  <div style={{ width: w, height: 32, borderRadius: 8, border: `1px solid ${K.field}`, background: '#fff', display: 'flex', alignItems: 'center', gap: 6, padding: '0 10px', fontSize: 13, color: value ? K.ink : K.faint }}>
    <Search size={14} color={K.sub} /> {value ?? 'Search'}
  </div>
);

/** Narrow phone screen for mobile examples (no device chrome; the guideline is about the content). */
export const MiniPhone = ({ children, h = 380, bg = '#fff' }: { children: ReactNode; h?: number; bg?: string }) => (
  <div style={{ width: 220, height: h, borderRadius: 26, border: '6px solid #1d1d1f', background: bg, overflow: 'hidden', display: 'flex', flexDirection: 'column', position: 'relative', fontSize: 13 }}>{children}</div>
);

/** Annotation pin for numbered callouts on an example. */
export const Pin = ({ n, style }: { n: number; style?: CSSProperties }) => (
  <span style={{ position: 'absolute', width: 18, height: 18, borderRadius: 9, background: '#e11d48', color: '#fff', fontSize: 10.5, fontWeight: 700, display: 'grid', placeItems: 'center', boxShadow: '0 0 0 2px #fff', zIndex: 2, ...style }}>{n}</span>
);
