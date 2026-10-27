/**
 * Core controls: button, text field, dropdown, switch, checkbox, segmented control and search.
 * Every variation is drawn in a small piece of real product UI (a dialog footer, a checkout,
 * a settings group…) with the control as the hero. Brands are fictional (Fennel, Orbit, Pebble, Lumen).
 * Layout is flex-only so the DOM pastes into Figma as auto layout.
 */
import type { CSSProperties, ReactNode } from 'react';
import { PLATFORM_FONT } from '../lib/platform';
import type { ComponentSpec, Platform } from '../types';
import { Icon, alpha, bool, list, num, str, type RenderProps } from './util';

/* ------------------------------------------------------------------ */
/* Tokens                                                              */
/* ------------------------------------------------------------------ */

/** Web neutrals (Linear / Vercel-like): never pure black text. */
const W = {
  ink: '#0f1115',
  ink2: '#2f3540',
  sub: '#5f6672',
  faint: '#99a0aa',
  line: 'rgba(16,24,40,0.09)',
  line2: 'rgba(16,24,40,0.14)',
  wash: '#f7f7f8',
  panel: '#fafafb',
  ok: '#0f9f6e',
  err: '#d92d20',
};
/** iOS system colours (light). */
const I = {
  label: '#000000',
  sub: 'rgba(60,60,67,0.6)',
  faint: 'rgba(60,60,67,0.3)',
  sep: 'rgba(60,60,67,0.16)',
  bg: '#f2f2f7',
  blue: '#007aff',
  fill: 'rgba(118,118,128,0.12)',
  red: '#ff3b30',
  green: '#34c759',
};
/** Material 3 baseline (light). */
const M = {
  primary: '#6750a4',
  onPrimary: '#ffffff',
  primCont: '#eaddff',
  onPrimCont: '#21005d',
  sec: '#e8def8',
  onSec: '#1d192b',
  onSurface: '#1d1b20',
  onVar: '#49454f',
  surface: '#fef7ff',
  scl: '#f7f2fa',
  sc: '#f3edf7',
  sch: '#ece6f0',
  schh: '#e6e0e9',
  outline: '#79747e',
  outlineVar: '#cac4d0',
  error: '#b3261e',
};

const RAISED = '0 0 0 1px rgba(16,24,40,0.09), 0 1px 2px rgba(16,24,40,0.06)';
const CARD = '0 0 0 1px rgba(16,24,40,0.07), 0 1px 2px rgba(16,24,40,0.04), 0 12px 32px -16px rgba(16,24,40,0.14)';
const POP = '0 0 0 1px rgba(16,24,40,0.08), 0 4px 8px -2px rgba(16,24,40,0.06), 0 18px 36px -10px rgba(16,24,40,0.2)';
const INSET = 'inset 0 1px 2px rgba(16,24,40,0.04)';
const GLASS_EDGE = 'inset 0 1px 0 rgba(255,255,255,0.55), inset 0 0 0 1px rgba(255,255,255,0.22)';

/** Box-shadow presets a spec can name. `lift` = filled web button with 1px top highlight. */
const SHADOW: Record<string, string> = {
  none: 'none',
  xs: '0 1px 2px rgba(16,24,40,0.06)',
  sm: '0 1px 2px rgba(16,24,40,0.06), 0 1px 3px rgba(16,24,40,0.10)',
  md: '0 4px 8px -2px rgba(16,24,40,0.10), 0 2px 4px -2px rgba(16,24,40,0.06)',
  lg: '0 12px 16px -4px rgba(16,24,40,0.10), 0 4px 6px -2px rgba(16,24,40,0.05)',
  xl: '0 24px 48px -12px rgba(16,24,40,0.22)',
  lift: 'inset 0 1px 0 rgba(255,255,255,0.18), 0 0 0 1px rgba(16,24,40,0.18), 0 1px 2px rgba(16,24,40,0.18)',
  raised: RAISED,
  fab: '0 1px 3px rgba(0,0,0,0.12), 0 4px 8px 3px rgba(0,0,0,0.10)',
  glass: `${GLASS_EDGE}, 0 8px 24px -6px rgba(0,0,0,0.25)`,
};
const sh = (spec: ComponentSpec, key = 'shadow', fallback = 'none') => SHADOW[str(spec, key, fallback)] ?? 'none';

/** `|`-separated list that keeps empty entries so index i always belongs to row i. */
const pipes = (spec: ComponentSpec, key: string): string[] => {
  const raw = str(spec, key);
  return raw ? raw.split('|').map((s) => s.trim()) : [];
};
/** `a::b` pair */
const pair = (s: string): [string, string] => {
  const [a, b = ''] = s.split('::').map((x) => x.trim());
  return [a, b];
};

/* ------------------------------------------------------------------ */
/* Primitives                                                          */
/* ------------------------------------------------------------------ */

interface TxProps {
  children: ReactNode;
  size: number;
  weight?: number;
  color?: string;
  ls?: number | string;
  lh?: number | string;
  wrap?: boolean;
  m?: string;
  style?: CSSProperties;
}
/** One text run in its own element. Single-line by default (nowrap). */
function Tx({ children, size, weight = 400, color, ls, lh, wrap, m, style }: TxProps) {
  return (
    <span
      data-m={m}
      style={{
        fontSize: size,
        fontWeight: weight,
        color,
        letterSpacing: ls,
        lineHeight: lh ?? (wrap ? 1.45 : `${Math.round(size * 1.35)}px`),
        whiteSpace: wrap ? 'normal' : 'nowrap',
        fontVariantNumeric: 'tabular-nums',
        ...style,
      }}
    >
      {children}
    </span>
  );
}

/** Icon inside a fixed-size flex box. */
function Ic({ name, size = 16, box, color, sw = 1.8, fill, style }: { name: string; size?: number; box?: number; color?: string; sw?: number; fill?: string; style?: CSSProperties }) {
  const b = box ?? size;
  return (
    <span style={{ display: 'flex', width: b, height: b, alignItems: 'center', justifyContent: 'center', flexShrink: 0, color, ...style }}>
      <Icon name={name} size={size} strokeWidth={sw} fill={fill ?? 'none'} />
    </span>
  );
}

function Row({ children, gap = 0, align = 'center', justify, style, m }: { children: ReactNode; gap?: number; align?: CSSProperties['alignItems']; justify?: CSSProperties['justifyContent']; style?: CSSProperties; m?: string }) {
  return (
    <div data-m={m} style={{ display: 'flex', flexDirection: 'row', alignItems: align, justifyContent: justify, gap, ...style }}>
      {children}
    </div>
  );
}
function Col({ children, gap = 0, align, justify, style, m }: { children: ReactNode; gap?: number; align?: CSSProperties['alignItems']; justify?: CSSProperties['justifyContent']; style?: CSSProperties; m?: string }) {
  return (
    <div data-m={m} style={{ display: 'flex', flexDirection: 'column', alignItems: align, justifyContent: justify, gap, ...style }}>
      {children}
    </div>
  );
}

/** Keyboard hint chip. `dark` = drawn on a filled button. */
function Kbd({ k, dark, size = 11 }: { k: string; dark?: boolean; size?: number }) {
  return (
    <span
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: size + 7,
        minWidth: size + 7,
        padding: '0 5px',
        borderRadius: 5,
        fontSize: size,
        fontWeight: 500,
        whiteSpace: 'nowrap',
        color: dark ? 'rgba(255,255,255,0.78)' : W.sub,
        background: dark ? 'rgba(255,255,255,0.14)' : '#f4f4f5',
        boxShadow: dark ? 'inset 0 0 0 1px rgba(255,255,255,0.12)' : `inset 0 0 0 1px ${W.line}, 0 1px 0 rgba(16,24,40,0.06)`,
      }}
    >
      {k}
    </span>
  );
}

function Spinner({ size = 16, color = 'currentColor', track = 'rgba(255,255,255,0.3)' }: { size?: number; color?: string; track?: string }) {
  return <span style={{ width: size, height: size, flexShrink: 0, borderRadius: size / 2, border: `2px solid ${track}`, borderTopColor: color, boxSizing: 'border-box' }} />;
}

function Caret({ h, color }: { h: number; color: string }) {
  return <span data-m="caret" style={{ width: 1.5, height: h, borderRadius: 1, background: color, flexShrink: 0 }} />;
}

/** Initials avatar. */
function Av({ t, size = 28, bg = '#e0e7ff', fg = '#3730a3' }: { t: string; size?: number; bg?: string; fg?: string }) {
  return (
    <span style={{ display: 'flex', width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', background: bg, color: fg, fontSize: size * 0.38, fontWeight: 600, flexShrink: 0, whiteSpace: 'nowrap' }}>
      {t}
    </span>
  );
}

/** Coloured rounded-square icon tile (iOS Settings / web settings rows). */
function Tile({ icon, bg, size = 29, r = 7, fg = '#fff', iconSize }: { icon: string; bg: string; size?: number; r?: number; fg?: string; iconSize?: number }) {
  return (
    <span style={{ display: 'flex', width: size, height: size, borderRadius: r, background: bg, color: fg, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <Icon name={icon} size={iconSize ?? Math.round(size * 0.6)} strokeWidth={2} />
    </span>
  );
}

function Hairline({ inset = 0, color = W.line, vertical }: { inset?: number; color?: string; vertical?: boolean }) {
  return vertical ? <span style={{ width: 1, alignSelf: 'stretch', background: color, flexShrink: 0 }} /> : <span style={{ height: 1, marginLeft: inset, background: color, alignSelf: 'stretch', flexShrink: 0 }} />;
}

/** Helper / validation line with a leading icon. tone: neutral | error | ok */
function Helper({ text, tone = 'neutral', platform, counter, color }: { text?: string; tone?: 'neutral' | 'error' | 'ok'; platform: Platform; counter?: string; color?: string }) {
  if (!text && !counter) return null;
  const c = color ?? (tone === 'error' ? (platform === 'android' ? M.error : platform === 'ios' ? I.red : W.err) : tone === 'ok' ? (platform === 'ios' ? '#248a3d' : W.ok) : platform === 'android' ? M.onVar : platform === 'ios' ? I.sub : W.sub);
  const icon = tone === 'error' ? 'CircleAlert' : tone === 'ok' ? 'CircleCheck' : platform === 'web' ? 'Info' : '';
  const fs = platform === 'web' ? 12.5 : platform === 'ios' ? 13 : 12;
  return (
    <Row m="helper" gap={6} align="flex-start" style={{ padding: platform === 'android' ? '0 16px' : 0 }}>
      {text && icon && platform !== 'android' && <Ic name={icon} size={13.5} box={16} color={c} sw={2} style={{ marginTop: 1 }} />}
      {text && (
        <Tx size={fs} color={c} wrap ls={platform === 'web' ? '-0.005em' : platform === 'android' ? '0.025em' : undefined} style={{ flex: 1 }}>
          {text}
        </Tx>
      )}
      {counter && (
        <Tx size={fs} color={platform === 'android' ? M.onVar : platform === 'ios' ? I.sub : W.faint} style={{ marginLeft: 'auto' }}>
          {counter}
        </Tx>
      )}
    </Row>
  );
}

/** iOS inset-grouped section (iOS 26 uses larger continuous corners). */
function IosGroup({ header, footer, children, r = 24 }: { header?: string; footer?: string; children: ReactNode; r?: number }) {
  return (
    <Col gap={7} style={{ alignSelf: 'stretch' }}>
      {header && (
        <Tx size={13} color={I.sub} style={{ padding: '0 16px' }} ls="-0.08px">
          {header}
        </Tx>
      )}
      <Col m="group" style={{ background: '#fff', borderRadius: r, overflow: 'hidden' }}>
        {children}
      </Col>
      {footer && (
        <Tx size={13} color={I.sub} wrap style={{ padding: '0 16px' }} ls="-0.08px">
          {footer}
        </Tx>
      )}
    </Col>
  );
}

/** Root container with the platform font and an explicit width. */
function Root({ platform, width, children, style, gap = 0 }: { platform: Platform; width: number; children: ReactNode; style?: CSSProperties; gap?: number }) {
  return (
    <div data-m-root style={{ display: 'flex', flexDirection: 'column', width, gap, fontFamily: PLATFORM_FONT[platform], WebkitFontSmoothing: 'antialiased', ...style }}>
      {children}
    </div>
  );
}

/** Web card with optional header (title + subtitle) and a tinted footer bar. */
function WebCard({ width, title, subtitle, children, footer, pad = 20, gap = 16, m }: { width: number; title?: string; subtitle?: string; children: ReactNode; footer?: ReactNode; pad?: number; gap?: number; m?: string }) {
  return (
    <Root platform="web" width={width} style={{ background: '#fff', borderRadius: 14, boxShadow: CARD, overflow: 'hidden' }}>
      <Col m={m ?? 'card'} gap={gap} style={{ padding: pad }}>
        {(title || subtitle) && (
          <Col gap={4}>
            {title && (
              <Tx size={15} weight={600} color={W.ink} ls="-0.012em">
                {title}
              </Tx>
            )}
            {subtitle && (
              <Tx size={13} color={W.sub} wrap ls="-0.005em">
                {subtitle}
              </Tx>
            )}
          </Col>
        )}
        {children}
      </Col>
      {footer && (
        <Row m="footer" gap={8} justify="flex-end" style={{ padding: '12px 16px', borderTop: `1px solid ${W.line}`, background: W.panel }}>
          {footer}
        </Row>
      )}
    </Root>
  );
}

/* ------------------------------------------------------------------ */
/* Button                                                              */
/* ------------------------------------------------------------------ */

interface BtnProps {
  label: string;
  icon?: string;
  iconRight?: boolean;
  h: number;
  px: number;
  r: number;
  fs: number;
  fw: number;
  ls?: number | string;
  bg: string;
  fg: string;
  border?: string;
  shadow?: string;
  full?: boolean;
  width?: number;
  kbd?: string;
  gap?: number;
  iconSize?: number;
  loading?: boolean;
  glass?: boolean;
  m?: string;
}
function Btn(p: BtnProps) {
  const iconEl = p.loading ? <Spinner size={p.fs + 1} color={p.fg} track={alpha(p.fg.startsWith('#') ? p.fg : '#ffffff', 0.3)} /> : p.icon ? <Ic name={p.icon} size={p.iconSize ?? p.fs + 2} sw={2} /> : null;
  return (
    <div
      data-m={p.m ?? 'button'}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: p.gap ?? 8,
        height: p.h,
        padding: `0 ${p.px}px`,
        borderRadius: p.r,
        background: p.bg,
        color: p.fg,
        border: p.border,
        boxShadow: p.shadow,
        width: p.width || undefined,
        flex: p.full ? '1 0 auto' : undefined,
        alignSelf: p.full ? 'stretch' : undefined,
        boxSizing: 'border-box',
        backdropFilter: p.glass ? 'blur(18px) saturate(180%)' : undefined,
        WebkitBackdropFilter: p.glass ? 'blur(18px) saturate(180%)' : undefined,
        flexShrink: 0,
      }}
    >
      {!p.iconRight && iconEl}
      <Tx size={p.fs} weight={p.fw} ls={p.ls} color={p.fg}>
        {p.label}
      </Tx>
      {p.iconRight && iconEl}
      {p.kbd && <Kbd k={p.kbd} dark={!/^#f|^#e|^#fff|transparent|rgba\(255/i.test(p.bg)} />}
    </div>
  );
}

/** Reads the primary + secondary button from a spec. */
function buttonsFrom(spec: ComponentSpec, platform: Platform) {
  const fs = num(spec, 'fontSize', 14);
  const glass = str(spec, 'style') === 'glass';
  const full = num(spec, 'width') < 0 || bool(spec, 'full');
  const primary = (
    <Btn
      label={str(spec, 'label', 'Create account')}
      icon={str(spec, 'icon') || undefined}
      iconRight={str(spec, 'iconPosition') === 'right'}
      h={num(spec, 'height', 40)}
      px={num(spec, 'padX', 16)}
      r={num(spec, 'radius', 8)}
      fs={fs}
      fw={num(spec, 'fontWeight', 600)}
      ls={num(spec, 'tracking') ? num(spec, 'tracking') : platform === 'web' ? '-0.006em' : undefined}
      bg={str(spec, 'bg', '#1c1c1a')}
      fg={str(spec, 'fg', '#ffffff')}
      border={num(spec, 'borderWidth') ? `${num(spec, 'borderWidth')}px solid ${str(spec, 'border', 'transparent')}` : undefined}
      shadow={sh(spec)}
      full={full}
      width={full ? undefined : num(spec, 'width') || undefined}
      kbd={str(spec, 'shortcut') || undefined}
      gap={num(spec, 'iconGap', 8)}
      iconSize={num(spec, 'iconSize') || undefined}
      loading={bool(spec, 'loading')}
      glass={glass}
    />
  );
  const sl = str(spec, 'secondaryLabel');
  const sStyle = str(spec, 'secondaryStyle', 'outline');
  const sIcon = str(spec, 'secondaryIcon');
  const secondary = sl ? (
    <Btn
      m="secondary"
      label={sl}
      icon={sIcon || undefined}
      h={sStyle === 'plain' ? num(spec, 'secondaryHeight', 44) : num(spec, 'height', 40)}
      px={sStyle === 'plain' ? 8 : num(spec, 'padX', 16)}
      r={num(spec, 'radius', 8)}
      fs={fs}
      fw={sStyle === 'plain' ? num(spec, 'secondaryWeight', 500) : num(spec, 'fontWeight', 600)}
      ls={num(spec, 'tracking') ? num(spec, 'tracking') : platform === 'web' ? '-0.006em' : undefined}
      bg={sStyle === 'plain' ? 'transparent' : sStyle === 'glass' ? 'rgba(255,255,255,0.2)' : str(spec, 'secondaryBg', sStyle === 'raised' ? '#ffffff' : 'transparent')}
      fg={str(spec, 'secondaryFg', sStyle === 'glass' ? '#ffffff' : W.ink)}
      border={sStyle === 'outline' ? `${num(spec, 'secondaryBorderWidth', 1)}px solid ${str(spec, 'secondaryBorder', '#d0d5dd')}` : undefined}
      shadow={sStyle === 'raised' ? RAISED : sStyle === 'glass' ? SHADOW.glass : undefined}
      full={bool(spec, 'stacked') || bool(spec, 'secondaryFull')}
      glass={sStyle === 'glass'}
      gap={num(spec, 'iconGap', 8)}
      iconSize={num(spec, 'iconSize') || undefined}
    />
  ) : null;
  return { primary, secondary };
}

export function ButtonR({ spec, platform }: RenderProps) {
  const frame = str(spec, 'frame', 'none');
  const { primary, secondary } = buttonsFrom(spec, platform);
  const stacked = bool(spec, 'stacked');
  const gap = num(spec, 'groupGap', 12);
  const secondFirst = bool(spec, 'secondaryFirst');
  const group = (
    <div data-m="group" style={{ display: 'flex', flexDirection: stacked ? 'column' : 'row', alignItems: stacked ? 'stretch' : 'center', gap, alignSelf: stacked || bool(spec, 'full') ? 'stretch' : undefined }}>
      {secondFirst && secondary}
      {primary}
      {!secondFirst && secondary}
    </div>
  );
  const title = str(spec, 'title');
  const body = str(spec, 'body');
  const caption = str(spec, 'caption');
  const accent = str(spec, 'accent', str(spec, 'bg', '#3b5bdb'));

  /* Web · dialog footer (Linear / Vercel) */
  if (frame === 'dialog')
    return (
      <Root platform={platform} width={num(spec, 'frameWidth', 440)} style={{ background: '#fff', borderRadius: 14, boxShadow: POP, overflow: 'hidden' }}>
        <Col gap={14} style={{ padding: '18px 20px 20px' }}>
          <Row gap={8}>
            <Ic name={str(spec, 'titleIcon', 'FolderPlus')} size={16} box={18} color={W.sub} />
            <Tx size={14} weight={600} color={W.ink} ls="-0.01em" style={{ flex: 1 }}>
              {title}
            </Tx>
            <Ic name="X" size={16} color={W.faint} />
          </Row>
          <Col gap={6}>
            <Tx size={12.5} weight={500} color={W.ink2} ls="-0.005em">
              {str(spec, 'fieldLabel', 'Name')}
            </Tx>
            <Row gap={8} style={{ height: 36, padding: '0 10px', borderRadius: 8, background: '#fff', boxShadow: `0 0 0 1px ${W.line2}, ${INSET}` }}>
              <Ic name={str(spec, 'fieldIcon', 'Hash')} size={14} color={W.faint} />
              <Tx size={13.5} color={W.ink} ls="-0.006em" style={{ flex: 1 }}>
                {str(spec, 'fieldValue')}
              </Tx>
              <Tx size={12} color={W.faint}>
                {str(spec, 'fieldMeta')}
              </Tx>
            </Row>
          </Col>
          {body && (
            <Tx size={12.5} color={W.sub} wrap ls="-0.005em">
              {body}
            </Tx>
          )}
        </Col>
        <Row m="footer" gap={8} style={{ padding: '12px 16px 12px 20px', borderTop: `1px solid ${W.line}`, background: W.panel }}>
          <Row gap={6} style={{ flex: 1 }}>
            <Ic name="CircleCheck" size={14} color={W.ok} sw={2} />
            <Tx size={12.5} color={W.sub}>
              {str(spec, 'meta')}
            </Tx>
          </Row>
          {group}
        </Row>
      </Root>
    );

  /* Web · checkout (Stripe-like) */
  if (frame === 'checkout') {
    const lines = pipes(spec, 'lines').map(pair);
    return (
      <WebCard width={num(spec, 'frameWidth', 400)} pad={24} gap={18}>
        <Row gap={12}>
          <span style={{ display: 'flex', width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg,#ffb36b,#ff5f6d 55%,#a855f7)', alignItems: 'center', justifyContent: 'center', color: '#fff', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.25)' }}>
            <Icon name="Leaf" size={18} strokeWidth={2.2} />
          </span>
          <Col gap={2} style={{ flex: 1 }}>
            <Tx size={14} weight={600} color={W.ink} ls="-0.01em">
              {title}
            </Tx>
            <Tx size={12.5} color={W.sub}>
              {body}
            </Tx>
          </Col>
        </Row>
        <Col gap={10} style={{ padding: '14px 0', borderTop: `1px solid ${W.line}`, borderBottom: `1px solid ${W.line}` }}>
          {lines.map(([k, v]) => (
            <Row key={k} justify="space-between">
              <Tx size={13} color={W.sub}>
                {k}
              </Tx>
              <Tx size={13} color={W.ink2}>
                {v}
              </Tx>
            </Row>
          ))}
          <Row justify="space-between" style={{ paddingTop: 2 }}>
            <Tx size={13.5} weight={600} color={W.ink}>
              {str(spec, 'totalLabel', 'Total due today')}
            </Tx>
            <Tx size={15} weight={600} color={W.ink} ls="-0.01em">
              {str(spec, 'total')}
            </Tx>
          </Row>
        </Col>
        <Col gap={12} align="stretch">
          {group}
          <Row gap={6} justify="center">
            <Ic name="Lock" size={12} color={W.faint} sw={2} />
            <Tx size={12} color={W.faint}>
              {caption}
            </Tx>
          </Row>
        </Col>
      </WebCard>
    );
  }

  /* Web · sign-in card */
  if (frame === 'auth')
    return (
      <WebCard width={num(spec, 'frameWidth', 380)} pad={28} gap={22}>
        <Col gap={14} align="center">
          <span style={{ display: 'flex', width: 40, height: 40, borderRadius: 11, background: W.ink, color: '#fff', alignItems: 'center', justifyContent: 'center', boxShadow: SHADOW.lift }}>
            <Icon name="Orbit" size={20} strokeWidth={2} />
          </span>
          <Col gap={5} align="center">
            <Tx size={18} weight={600} color={W.ink} ls="-0.02em">
              {title}
            </Tx>
            <Tx size={13} color={W.sub} ls="-0.005em">
              {body}
            </Tx>
          </Col>
        </Col>
        <Col gap={14} align="stretch">
          {group}
          <Row gap={12}>
            <span style={{ flex: 1, height: 1, background: W.line }} />
            <Tx size={12} color={W.faint}>
              {str(spec, 'divider', 'or')}
            </Tx>
            <span style={{ flex: 1, height: 1, background: W.line }} />
          </Row>
          <Row gap={8} style={{ height: 40, padding: '0 12px', borderRadius: 8, boxShadow: `0 0 0 1px ${W.line2}, ${INSET}` }}>
            <Ic name="Mail" size={15} color={W.faint} />
            <Tx size={14} color={W.faint} style={{ flex: 1 }}>
              {str(spec, 'emailPlaceholder', 'name@work-email.com')}
            </Tx>
          </Row>
        </Col>
        <Tx size={11.5} color={W.faint} wrap style={{ textAlign: 'center' }}>
          {caption}
        </Tx>
      </WebCard>
    );

  /* iOS · bottom sheet with a prominent capsule */
  if (frame === 'sheet')
    return (
      <Root platform={platform} width={num(spec, 'frameWidth', 360)} style={{ background: '#fff', borderRadius: 34, padding: '8px 20px 20px', boxShadow: '0 0 0 0.5px rgba(0,0,0,0.06), 0 20px 50px -20px rgba(0,0,0,0.3)' }}>
        <Row justify="center" style={{ paddingBottom: 18 }}>
          <span style={{ width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)' }} />
        </Row>
        <Col gap={20} align="center">
          <span style={{ display: 'flex', width: 64, height: 64, borderRadius: 32, background: alpha(accent, 0.12), color: accent, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={str(spec, 'titleIcon', 'BellRing')} size={30} strokeWidth={2} />
          </span>
          <Col gap={8} align="center">
            <Tx size={22} weight={700} color={I.label} ls="-0.4px">
              {title}
            </Tx>
            <Tx size={15} color={I.sub} wrap ls="-0.2px" style={{ textAlign: 'center' }}>
              {body}
            </Tx>
          </Col>
          <Col gap={10} align="stretch" style={{ alignSelf: 'stretch', paddingTop: 4 }}>
            {group}
            {caption && (
              <Tx size={13} color={I.sub} style={{ textAlign: 'center' }} ls="-0.08px">
                {caption}
              </Tx>
            )}
          </Col>
        </Col>
      </Root>
    );

  /* iOS · onboarding screen footer */
  if (frame === 'onboard')
    return (
      <Root platform={platform} width={num(spec, 'frameWidth', 360)} gap={22} style={{ background: '#fff', borderRadius: 36, padding: 16, paddingBottom: 20, boxShadow: '0 0 0 0.5px rgba(0,0,0,0.08)' }}>
        <Col
          align="center"
          justify="center"
          style={{ height: 200, borderRadius: 26, background: 'radial-gradient(120% 90% at 15% 10%, #ffd36e 0%, transparent 55%), radial-gradient(90% 90% at 90% 20%, #ff7aa8 0%, transparent 60%), radial-gradient(120% 120% at 60% 100%, #6c8cff 0%, #3a2fd6 70%)' }}
        >
          <span style={{ display: 'flex', width: 76, height: 76, borderRadius: 22, background: 'rgba(255,255,255,0.22)', boxShadow: SHADOW.glass, backdropFilter: 'blur(20px)', color: '#fff', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="MapPinned" size={36} strokeWidth={1.8} />
          </span>
        </Col>
        <Col gap={8} align="center" style={{ padding: '0 8px' }}>
          <Tx size={28} weight={700} color={I.label} ls="0.36px">
            {title}
          </Tx>
          <Tx size={17} color={I.sub} wrap ls="-0.4px" style={{ textAlign: 'center' }}>
            {body}
          </Tx>
        </Col>
        <Row gap={7} justify="center">
          {[0, 1, 2].map((i) => (
            <span key={i} style={{ width: i === 0 ? 18 : 7, height: 7, borderRadius: 4, background: i === 0 ? I.label : 'rgba(60,60,67,0.2)' }} />
          ))}
        </Row>
        <Col gap={4} align="stretch" style={{ padding: '0 4px' }}>
          {group}
        </Col>
      </Root>
    );

  /* iOS 26 · Liquid Glass over media */
  if (frame === 'glass')
    return (
      <Root
        platform={platform}
        width={num(spec, 'frameWidth', 360)}
        style={{
          height: 400,
          borderRadius: 36,
          overflow: 'hidden',
          justifyContent: 'space-between',
          padding: 16,
          boxSizing: 'border-box',
          background:
            'radial-gradient(60% 45% at 50% 42%, #ffe0c2 0%, rgba(255,224,194,0) 70%), radial-gradient(80% 60% at 80% 10%, #ff8a5b 0%, rgba(255,138,91,0) 70%), linear-gradient(160deg, #f45d48 0%, #c2366b 45%, #3b1f5e 100%)',
        }}
      >
        <Row justify="space-between">
          {['ChevronLeft', 'Share'].map((n) => (
            <span key={n} style={{ display: 'flex', width: 44, height: 44, borderRadius: 22, background: 'rgba(255,255,255,0.2)', boxShadow: SHADOW.glass, backdropFilter: 'blur(18px)', color: '#fff', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={n} size={20} strokeWidth={2.2} />
            </span>
          ))}
        </Row>
        <Col gap={16}>
          <Col gap={4} style={{ padding: '0 4px' }}>
            <Tx size={13} weight={600} color="rgba(255,255,255,0.75)" ls="0.2px">
              {str(spec, 'eyebrow')}
            </Tx>
            <Tx size={28} weight={700} color="#fff" ls="0.3px">
              {title}
            </Tx>
            <Tx size={15} color="rgba(255,255,255,0.85)">
              {body}
            </Tx>
          </Col>
          <Row gap={10} style={{ padding: 6, borderRadius: 34, background: 'rgba(255,255,255,0.14)', boxShadow: SHADOW.glass, backdropFilter: 'blur(24px) saturate(180%)' }}>
            {secondary}
            <div style={{ display: 'flex', flex: 1 }}>{primary}</div>
          </Row>
        </Col>
      </Root>
    );

  /* Android · M3 basic dialog */
  if (frame === 'm3dialog')
    return (
      <Root platform={platform} width={num(spec, 'frameWidth', 340)} gap={16} style={{ background: M.sch, borderRadius: 28, padding: 24 }}>
        <Row justify="center">
          <Ic name={str(spec, 'titleIcon', 'CloudUpload')} size={24} color={M.primary} sw={2} />
        </Row>
        <Tx size={24} color={M.onSurface} wrap lh="32px" style={{ textAlign: 'center' }}>
          {title}
        </Tx>
        <Tx size={14} color={M.onVar} wrap lh="20px" ls="0.25px">
          {body}
        </Tx>
        <Row justify="flex-end" style={{ paddingTop: 8 }}>
          {group}
        </Row>
      </Root>
    );

  /* Android · M3 Expressive card with medium buttons */
  if (frame === 'm3card')
    return (
      <Root platform={platform} width={num(spec, 'frameWidth', 360)} style={{ background: M.surface, padding: 12, borderRadius: 28 }}>
        <Col gap={16} style={{ background: M.sc, borderRadius: 24, padding: 20 }}>
          <Row gap={10}>
            <Av t="AR" size={32} bg="#ffd8e4" fg="#633b48" />
            <Col gap={1} style={{ flex: 1 }}>
              <Tx size={14} weight={500} color={M.onSurface} ls="0.1px">
                {str(spec, 'author', 'Ana Ruiz')}
              </Tx>
              <Tx size={12} color={M.onVar} ls="0.4px">
                {str(spec, 'meta')}
              </Tx>
            </Col>
            <Ic name="EllipsisVertical" size={20} color={M.onVar} />
          </Row>
          <Col gap={6}>
            <Tx size={22} color={M.onSurface} lh="28px">
              {title}
            </Tx>
            <Tx size={14} color={M.onVar} wrap lh="20px" ls="0.25px">
              {body}
            </Tx>
          </Col>
          <Row justify="flex-end">{group}</Row>
        </Col>
      </Root>
    );

  /* Android · list screen with an Extended FAB */
  if (frame === 'fabscreen') {
    const rows = pipes(spec, 'rows').map((r) => r.split('::').map((x) => x.trim()));
    const avBg = ['#ffd8e4', '#c4eed0', '#d3e3fd', '#ffdcc1'];
    const avFg = ['#633b48', '#0f5223', '#0b57d0', '#6d3a00'];
    return (
      <Root platform={platform} width={num(spec, 'frameWidth', 360)} style={{ background: M.surface, borderRadius: 28, overflow: 'hidden', height: 420, position: 'relative' }}>
        <Row gap={16} style={{ height: 64, padding: '0 16px' }}>
          <Ic name="Menu" size={22} color={M.onSurface} />
          <Tx size={22} color={M.onSurface} style={{ flex: 1 }}>
            {title}
          </Tx>
          <Av t="KS" size={32} bg={M.primary} fg="#fff" />
        </Row>
        <Col>
          {rows.map(([name, subject, time], i) => (
            <Row key={name} gap={16} align="flex-start" style={{ padding: '12px 16px' }}>
              <Av t={name.slice(0, 1)} size={40} bg={avBg[i % 4]} fg={avFg[i % 4]} />
              <Col gap={2} style={{ flex: 1, minWidth: 0 }}>
                <Row justify="space-between">
                  <Tx size={16} weight={i < 2 ? 500 : 400} color={M.onSurface} ls="0.15px">
                    {name}
                  </Tx>
                  <Tx size={12} weight={i < 2 ? 500 : 400} color={i < 2 ? M.onSurface : M.onVar}>
                    {time}
                  </Tx>
                </Row>
                <Tx size={14} color={M.onVar} ls="0.25px" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {subject}
                </Tx>
              </Col>
            </Row>
          ))}
        </Col>
        <div style={{ position: 'absolute', right: 16, bottom: 16, display: 'flex' }}>{primary}</div>
      </Root>
    );
  }

  return (
    <Root platform={platform} width={num(spec, 'frameWidth', 360)} style={{ alignItems: 'flex-start' }}>
      {group}
    </Root>
  );
}


/* ------------------------------------------------------------------ */
/* Text field                                                          */
/* ------------------------------------------------------------------ */

/** Web outlined field body (shared by the input, dropdown trigger and search). */
function fieldShadow(state: 'idle' | 'focus' | 'error', accent: string, border = W.line2) {
  if (state === 'focus') return `0 0 0 1px ${accent}, 0 0 0 4px ${alpha(accent, 0.18)}`;
  if (state === 'error') return `0 0 0 1px ${W.err}, 0 0 0 4px ${alpha(W.err, 0.14)}`;
  return `0 0 0 1px ${border}, ${INSET}, 0 1px 1px rgba(16,24,40,0.03)`;
}

function InputField({ spec, platform, frameBg }: { spec: ComponentSpec; platform: Platform; frameBg: string }) {
  const style = str(spec, 'style', 'outlined');
  const labelPos = str(spec, 'labelPosition', platform === 'android' ? 'floating' : 'top');
  const accent = str(spec, 'accent', platform === 'ios' ? I.blue : platform === 'android' ? M.primary : '#3b5bdb');
  const focused = bool(spec, 'focused');
  const error = str(spec, 'error');
  const value = str(spec, 'value');
  const fs = num(spec, 'fontSize', platform === 'web' ? 14 : platform === 'ios' ? 17 : 16);
  const h = num(spec, 'height', platform === 'web' ? 40 : platform === 'ios' ? 44 : 56);
  const r = num(spec, 'radius', platform === 'android' ? 4 : 8);
  const px = num(spec, 'padX', platform === 'web' ? 12 : 16);
  const label = str(spec, 'label', 'Email');
  const helper = str(spec, 'helper');
  const counter = str(spec, 'counter');
  const success = bool(spec, 'success');
  const icon = str(spec, 'icon');
  const trailing = str(spec, 'trailingIcon');
  const prefix = str(spec, 'prefix');
  const suffix = str(spec, 'suffix');
  const caret = bool(spec, 'caret', focused);
  const strength = num(spec, 'strength', -1);
  const ink = platform === 'android' ? M.onSurface : platform === 'ios' ? I.label : W.ink;
  const ph = platform === 'android' ? M.onVar : platform === 'ios' ? 'rgba(60,60,67,0.3)' : W.faint;
  const errC = platform === 'android' ? M.error : platform === 'ios' ? I.red : W.err;

  const text = (
    <Row gap={1} style={{ flex: 1, minWidth: 0 }}>
      <Tx size={fs} color={value ? str(spec, 'fg', ink) : ph} ls={platform === 'web' ? '-0.006em' : platform === 'ios' ? '-0.4px' : '0.5px'} style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {value || str(spec, 'placeholder', 'you@company.com')}
      </Tx>
      {caret && <Caret h={fs + 4} color={error ? errC : accent} />}
    </Row>
  );
  const trailingEls = (
    <>
      {suffix && (
        <Tx size={fs - 1} color={platform === 'web' ? W.faint : ph}>
          {suffix}
        </Tx>
      )}
      {success && <Ic name="CircleCheck" size={16} color={W.ok} sw={2.2} />}
      {error && platform === 'android' && (
        <span style={{ display: 'flex', width: 20, height: 20, borderRadius: 10, background: M.error, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <span style={{ color: '#fff', fontSize: 13, fontWeight: 700, lineHeight: 1 }}>!</span>
        </span>
      )}
      {trailing && <Ic name={trailing} size={platform === 'android' ? 22 : platform === 'ios' ? 18 : 16} color={platform === 'ios' ? 'rgba(60,60,67,0.3)' : platform === 'android' ? M.onVar : W.faint} fill={trailing === 'CircleX' && platform === 'ios' ? 'rgba(60,60,67,0.3)' : undefined} sw={trailing === 'CircleX' && platform === 'ios' ? 2 : 1.8} />}
      {str(spec, 'kbd') && <Kbd k={str(spec, 'kbd')} />}
    </>
  );
  const meter =
    strength >= 0 ? (
      <Row gap={4} m="meter">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i < strength ? (strength <= 1 ? errC : strength === 2 ? '#f79009' : W.ok) : 'rgba(16,24,40,0.08)' }} />
        ))}
      </Row>
    ) : null;
  const helperEl = <Helper platform={platform} text={error || helper} tone={error ? 'error' : success ? 'ok' : 'neutral'} counter={counter} />;

  /* ---- Android: outlined (notched) / filled ---- */
  if (platform === 'android') {
    const filled = style === 'filled';
    const bw = focused || error ? 2 : 1;
    const bc = error ? M.error : focused ? accent : str(spec, 'border', M.outline);
    const labelC = error ? M.error : focused ? accent : M.onVar;
    const hasValue = !!value || focused;
    return (
      <Col gap={4}>
        <div
          data-m="field"
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            height: h,
            padding: `0 ${icon ? 12 : px}px`,
            boxSizing: 'border-box',
            ...(filled
              ? { background: str(spec, 'bg', M.schh), borderRadius: `${r}px ${r}px 0 0`, boxShadow: `inset 0 -${bw}px 0 ${error ? M.error : focused ? accent : M.onVar}` }
              : { borderRadius: r, boxShadow: `inset 0 0 0 ${bw}px ${bc}` }),
          }}
        >
          {icon && <Ic name={icon} size={22} box={24} color={M.onVar} />}
          <Col justify="center" gap={2} style={{ flex: 1, minWidth: 0 }}>
            {filled && hasValue && (
              <Tx size={12} color={labelC} ls="0.4px">
                {label}
              </Tx>
            )}
            {text}
          </Col>
          {trailingEls}
          {!filled && hasValue && (
            <span style={{ position: 'absolute', top: -9, left: icon ? 8 : 12, padding: '0 4px', background: frameBg, display: 'flex' }}>
              <Tx size={12} color={labelC} ls="0.4px">
                {label}
              </Tx>
            </span>
          )}
        </div>
        {helperEl}
      </Col>
    );
  }

  /* ---- iOS ---- */
  if (platform === 'ios') {
    if (style === 'underline')
      return (
        <Col gap={8}>
          <Tx size={13} color={I.sub} ls="-0.08px">
            {label}
          </Tx>
          <Row gap={8} m="field" style={{ height: h, boxShadow: `inset 0 -${focused ? 2 : 1}px 0 ${focused ? accent : I.sep}` }}>
            {text}
            {trailingEls}
          </Row>
          {helperEl}
        </Col>
      );
    // floating label card
    return (
      <Col gap={8}>
        <Row
          m="field"
          gap={10}
          style={{ height: h, padding: `0 ${px}px`, borderRadius: r, background: str(spec, 'bg', '#fff'), boxShadow: error ? `inset 0 0 0 1.5px ${I.red}` : focused ? `inset 0 0 0 1.5px ${accent}, 0 0 0 4px ${alpha(accent, 0.12)}` : `inset 0 0 0 0.5px ${I.sep}` }}
        >
          {icon && <Ic name={icon} size={20} color={I.sub} />}
          <Col gap={1} style={{ flex: 1, minWidth: 0 }}>
            {labelPos === 'floating' && (
              <Tx size={12} weight={500} color={error ? I.red : focused ? accent : I.sub}>
                {label}
              </Tx>
            )}
            {text}
          </Col>
          {trailingEls}
        </Row>
        {helperEl}
      </Col>
    );
  }

  /* ---- Web ---- */
  const state = error ? 'error' : focused ? 'focus' : 'idle';
  return (
    <Col gap={num(spec, 'labelGap', 6)}>
      {labelPos === 'top' && (
        <Row justify="space-between">
          <Tx m="label" size={num(spec, 'labelSize', 13)} weight={500} color={str(spec, 'labelColor', W.ink2)} ls="-0.006em">
            {label}
          </Tx>
          {str(spec, 'optional') && (
            <Tx size={12} color={W.faint}>
              {str(spec, 'optional')}
            </Tx>
          )}
        </Row>
      )}
      <Row m="field" gap={8} style={{ height: h, padding: prefix ? `0 ${px}px 0 0` : `0 ${px}px`, borderRadius: r, background: str(spec, 'bg', '#fff'), boxShadow: fieldShadow(state, accent, str(spec, 'border', W.line2)), overflow: 'hidden' }}>
        {prefix && (
          <Row style={{ alignSelf: 'stretch', padding: `0 10px 0 ${px}px`, background: W.wash, boxShadow: `inset -1px 0 0 ${W.line}` }}>
            <Tx size={fs} color={W.sub} ls="-0.006em">
              {prefix}
            </Tx>
          </Row>
        )}
        {icon && <Ic name={icon} size={16} color={focused ? W.ink2 : W.faint} />}
        {text}
        {trailingEls}
      </Row>
      {meter}
      {helperEl}
    </Col>
  );
}

export function InputR({ spec, platform }: RenderProps) {
  const frame = str(spec, 'frame', 'none');
  const width = num(spec, 'width', 320);
  const title = str(spec, 'title');
  const subtitle = str(spec, 'subtitle');
  const action = str(spec, 'action');
  const accent = str(spec, 'accent', '#3b5bdb');

  if (frame === 'card')
    return (
      <WebCard
        width={width}
        title={title}
        subtitle={subtitle}
        footer={
          action ? (
            <>
              {str(spec, 'secondaryAction') && <Btn m="secondary" label={str(spec, 'secondaryAction')} h={32} px={12} r={8} fs={13} fw={500} bg="#fff" fg={W.ink} shadow={RAISED} />}
              <Btn label={action} h={32} px={12} r={8} fs={13} fw={500} bg={str(spec, 'actionBg', W.ink)} fg="#fff" shadow={SHADOW.lift} />
            </>
          ) : undefined
        }
      >
        <InputField spec={spec} platform={platform} frameBg="#fff" />
      </WebCard>
    );

  if (frame === 'ios-grouped') {
    const rows = pipes(spec, 'rows').map(pair);
    const lw = num(spec, 'rowLabelWidth', 92);
    const fs = num(spec, 'fontSize', 17);
    const row = (l: string, v: string, hero: boolean) => (
      <Col key={l}>
        <Row gap={12} m={hero ? 'field' : 'row'} style={{ height: num(spec, 'height', 44), padding: '0 16px' }}>
          <Tx size={fs} color={I.label} ls="-0.4px" style={{ width: lw }}>
            {l}
          </Tx>
          <Row gap={1} style={{ flex: 1, minWidth: 0 }}>
            <Tx size={fs} color={v ? I.label : 'rgba(60,60,67,0.3)'} ls="-0.4px">
              {v || str(spec, 'placeholder')}
            </Tx>
            {hero && bool(spec, 'focused') && <Caret h={fs + 5} color={accent} />}
          </Row>
          {hero && str(spec, 'trailingIcon') && <Ic name={str(spec, 'trailingIcon')} size={17} color="#fff" fill="rgba(60,60,67,0.3)" sw={2} />}
        </Row>
      </Col>
    );
    const all: [string, string, boolean][] = [...rows.map(([a, b]) => [a, b, false] as [string, string, boolean])];
    all.splice(num(spec, 'heroIndex', all.length), 0, [str(spec, 'label'), str(spec, 'value'), true]);
    return (
      <Root platform={platform} width={width} gap={20} style={{ background: I.bg, padding: '20px 16px', borderRadius: 28 }}>
        {title && (
          <Tx size={28} weight={700} color={I.label} ls="0.36px" style={{ padding: '0 4px' }}>
            {title}
          </Tx>
        )}
        <IosGroup header={str(spec, 'header')} footer={str(spec, 'helper')}>
          {all.map(([l, v, hero], i) => (
            <Col key={l}>
              {i > 0 && <Hairline inset={16} color={I.sep} />}
              {row(l, v, hero)}
            </Col>
          ))}
        </IosGroup>
      </Root>
    );
  }

  if (frame === 'ios-plain') {
    const sugg = list(spec, 'suggestions');
    return (
      <Root platform={platform} width={width} style={{ background: str(spec, 'frameBg', I.bg), borderRadius: 28, overflow: 'hidden' }}>
        <Col gap={20} style={{ padding: '24px 20px 22px' }}>
          {(title || subtitle) && (
            <Col gap={6}>
              <Tx size={28} weight={700} color={I.label} ls="0.36px">
                {title}
              </Tx>
              {subtitle && (
                <Tx size={15} color={I.sub} wrap ls="-0.24px">
                  {subtitle}
                </Tx>
              )}
            </Col>
          )}
          <InputField spec={spec} platform={platform} frameBg={I.bg} />
          {action && (
            <Btn label={action} h={50} px={20} r={25} fs={17} fw={600} bg={str(spec, 'actionBg', I.blue)} fg="#fff" full />
          )}
        </Col>
        {sugg.length > 0 && (
          <Row m="quicktype" style={{ height: 44, background: '#d1d4da', padding: '0 4px' }}>
            {sugg.map((s, i) => (
              <Row key={s} justify="center" style={{ flex: 1, height: 30, boxShadow: i ? 'inset 1px 0 0 rgba(60,60,67,0.2)' : undefined }}>
                <Tx size={16} color={I.label} ls="-0.3px">
                  {i === 0 ? `“${s}”` : s}
                </Tx>
              </Row>
            ))}
          </Row>
        )}
      </Root>
    );
  }

  if (frame === 'm3')
    return (
      <Root platform={platform} width={width} gap={20} style={{ background: M.surface, padding: '20px 20px 24px', borderRadius: 28 }}>
        {title && (
          <Row gap={16} style={{ height: 40 }}>
            <Ic name="ArrowLeft" size={22} color={M.onSurface} />
            <Tx size={22} color={M.onSurface}>
              {title}
            </Tx>
          </Row>
        )}
        {subtitle && (
          <Tx size={14} color={M.onVar} wrap lh="20px" ls="0.25px">
            {subtitle}
          </Tx>
        )}
        {pipes(spec, 'rows').map((r) => {
          const [l, v] = pair(r);
          return (
            <div key={l} style={{ position: 'relative', display: 'flex', alignItems: 'center', height: 56, padding: '0 16px', borderRadius: 4, boxShadow: `inset 0 0 0 1px ${M.outline}` }}>
              <Tx size={16} color={M.onSurface} ls="0.5px">
                {v}
              </Tx>
              <span style={{ position: 'absolute', top: -9, left: 12, padding: '0 4px', background: M.surface, display: 'flex' }}>
                <Tx size={12} color={M.onVar} ls="0.4px">
                  {l}
                </Tx>
              </span>
            </div>
          );
        })}
        <InputField spec={spec} platform={platform} frameBg={M.surface} />
        {action && (
          <Row justify="flex-end">
            <Btn label={action} h={40} px={24} r={20} fs={14} fw={500} ls={0.1} bg={M.primary} fg="#fff" />
          </Row>
        )}
      </Root>
    );

  return (
    <Root platform={platform} width={width}>
      <InputField spec={spec} platform={platform} frameBg="#fff" />
    </Root>
  );
}

/* ------------------------------------------------------------------ */
/* Dropdown / menu                                                     */
/* ------------------------------------------------------------------ */

function DropdownMenu({ spec, platform }: { spec: ComponentSpec; platform: Platform }) {
  const options = list(spec, 'options');
  const value = str(spec, 'value', options[0] ?? '');
  const icons = list(spec, 'icons');
  const iconColors = list(spec, 'iconColors');
  const meta = pipes(spec, 'meta');
  const descs = pipes(spec, 'descriptions');
  const keys = list(spec, 'shortcuts');
  const accent = str(spec, 'accent', platform === 'ios' ? I.blue : platform === 'android' ? M.primary : '#3b5bdb');
  const fs = num(spec, 'menuFontSize', num(spec, 'fontSize', platform === 'ios' ? 17 : 14));
  const rowH = num(spec, 'rowHeight', platform === 'web' ? 32 : platform === 'ios' ? 44 : 48);
  const pad = num(spec, 'menuPad', platform === 'web' ? 4 : platform === 'ios' ? 0 : 8);
  const mr = num(spec, 'menuRadius', platform === 'web' ? 10 : platform === 'ios' ? 14 : 4);
  const ipx = num(spec, 'itemPadX', platform === 'web' ? 8 : 16);
  const divider = num(spec, 'dividerBefore', -1);
  const hl = num(spec, 'highlight', options.indexOf(value));
  const mw = num(spec, 'menuWidth') || undefined;
  const footer = str(spec, 'footerOption');
  const search = str(spec, 'search');
  const header = str(spec, 'header');

  if (platform === 'ios')
    return (
      <Col m="menu" style={{ width: mw, alignSelf: mw ? undefined : 'stretch', borderRadius: mr, overflow: 'hidden', background: 'rgba(249,249,251,0.97)', backdropFilter: 'blur(30px) saturate(180%)', boxShadow: '0 0 0 0.5px rgba(0,0,0,0.08), 0 10px 40px -6px rgba(0,0,0,0.22)' }}>
        {header && (
          <Row style={{ height: 34, padding: `0 ${ipx}px`, boxShadow: `inset 0 -0.5px 0 ${I.sep}` }}>
            <Tx size={13} color={I.sub} ls="-0.08px">
              {header}
            </Tx>
          </Row>
        )}
        {options.map((o, i) => (
          <Col key={o}>
            {i === divider && <span style={{ height: 8, background: 'rgba(0,0,0,0.06)' }} />}
            {i > 0 && i !== divider && <Hairline color={I.sep} />}
            <Row gap={8} style={{ height: rowH, padding: `0 ${ipx}px 0 ${ipx - 4}px`, background: i === hl && bool(spec, 'pressed') ? 'rgba(0,0,0,0.06)' : undefined }}>
              <Ic name="Check" size={15} box={18} sw={2.6} color={o === value ? I.label : 'transparent'} />
              <Col gap={1} style={{ flex: 1 }}>
                <Tx size={fs} color={I.label} ls="-0.4px">
                  {o}
                </Tx>
                {descs[i] && (
                  <Tx size={13} color={I.sub} ls="-0.08px">
                    {descs[i]}
                  </Tx>
                )}
              </Col>
              {meta[i] && (
                <Tx size={15} color={I.sub}>
                  {meta[i]}
                </Tx>
              )}
              {icons[i] && <Ic name={icons[i]} size={19} color={iconColors[i] || I.label} sw={1.9} />}
            </Row>
          </Col>
        ))}
      </Col>
    );

  if (platform === 'android')
    return (
      <Col m="menu" style={{ width: mw, alignSelf: mw ? undefined : 'stretch', padding: `${pad}px ${num(spec, 'menuInset', 0)}px`, borderRadius: mr, background: M.sc, boxShadow: '0 2px 6px 2px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.2)', gap: 2 }}>
        {options.map((o, i) => {
          const sel = o === value;
          return (
            <Row key={o} gap={12} style={{ minHeight: rowH, padding: `0 ${ipx}px`, borderRadius: num(spec, 'itemRadius', 0), background: sel ? str(spec, 'selectedBg', M.sec) : undefined }}>
              {icons[i] && <Ic name={icons[i]} size={22} box={24} color={sel ? M.onSec : M.onVar} />}
              <Col gap={2} style={{ flex: 1, padding: descs[i] ? '8px 0' : 0 }}>
                <Tx size={fs} weight={sel ? 500 : 400} color={sel ? M.onSec : M.onSurface} ls="0.1px">
                  {o}
                </Tx>
                {descs[i] && (
                  <Tx size={12} color={M.onVar} ls="0.4px">
                    {descs[i]}
                  </Tx>
                )}
              </Col>
              {meta[i] && (
                <Tx size={14} color={M.onVar}>
                  {meta[i]}
                </Tx>
              )}
              {sel && <Ic name="Check" size={20} color={M.onSec} sw={2.2} />}
            </Row>
          );
        })}
      </Col>
    );

  return (
    <Col m="menu" style={{ width: mw, alignSelf: mw ? undefined : 'stretch', borderRadius: mr, background: '#fff', boxShadow: POP, overflow: 'hidden' }}>
      {search && (
        <Row gap={8} style={{ height: 38, padding: '0 12px', boxShadow: `inset 0 -1px 0 ${W.line}` }}>
          <Tx size={13} color={W.faint} ls="-0.006em" style={{ flex: 1 }}>
            {search}
          </Tx>
          {str(spec, 'searchKbd') && <Kbd k={str(spec, 'searchKbd')} />}
        </Row>
      )}
      <Col gap={1} style={{ padding: pad }}>
        {header && (
          <Tx size={11.5} weight={500} color={W.faint} style={{ padding: `6px ${ipx}px 4px` }}>
            {header}
          </Tx>
        )}
        {options.map((o, i) => {
          const sel = o === value;
          return (
            <Col key={o}>
              {i === divider && <span style={{ height: 1, background: W.line, margin: '4px -4px' }} />}
              <Row gap={10} style={{ height: rowH, padding: `0 ${ipx}px`, borderRadius: Math.max(4, mr - pad), background: i === hl ? 'rgba(16,24,40,0.05)' : undefined }}>
                {icons[i] && <Ic name={icons[i]} size={15} color={iconColors[i] || W.sub} sw={2} />}
                <Tx size={fs} weight={sel ? 500 : 400} color={W.ink} ls="-0.006em" style={{ flex: 1 }}>
                  {o}
                </Tx>
                {meta[i] && (
                  <Tx size={12} color={W.faint}>
                    {meta[i]}
                  </Tx>
                )}
                {sel && <Ic name="Check" size={15} color={accent} sw={2.4} />}
                {keys[i] && <Kbd k={keys[i]} size={10.5} />}
              </Row>
            </Col>
          );
        })}
        {footer && (
          <Col>
            <span style={{ height: 1, background: W.line, margin: '4px -4px' }} />
            <Row gap={10} style={{ height: rowH, padding: `0 ${ipx}px` }}>
              <Ic name={str(spec, 'footerIcon', 'Plus')} size={15} color={W.sub} sw={2} />
              <Tx size={fs} color={W.ink2} ls="-0.006em">
                {footer}
              </Tx>
            </Row>
          </Col>
        )}
      </Col>
    </Col>
  );
}

function DropdownTrigger({ spec, platform, frameBg }: { spec: ComponentSpec; platform: Platform; frameBg: string }) {
  const style = str(spec, 'style', 'field');
  const options = list(spec, 'options');
  const value = str(spec, 'value', options[0] ?? 'Select');
  const open = bool(spec, 'open', true);
  const accent = str(spec, 'accent', platform === 'ios' ? I.blue : platform === 'android' ? M.primary : '#3b5bdb');
  const h = num(spec, 'height', 40);
  const r = num(spec, 'radius', 8);
  const px = num(spec, 'padX', 12);
  const fs = num(spec, 'fontSize', 14);
  const lead = str(spec, 'leadingIcon');
  const leadText = str(spec, 'leadingText');
  const tw = num(spec, 'triggerWidth') || undefined;
  const label = str(spec, 'label');

  if (style === 'ios-chip')
    return (
      <Row m="trigger" gap={5} style={{ height: h, padding: `0 ${px}px`, borderRadius: h / 2, background: str(spec, 'bg', 'rgba(255,255,255,0.7)'), boxShadow: SHADOW.glass.replace('0.25', '0.08'), backdropFilter: 'blur(20px)', alignSelf: 'flex-start' }}>
        {lead && <Ic name={lead} size={16} color={accent} sw={2} />}
        <Tx size={fs} weight={600} color={I.label} ls="-0.24px">
          {value}
        </Tx>
        <Ic name="ChevronDown" size={14} color={I.sub} sw={2.6} />
      </Row>
    );

  if (style === 'm3-chip')
    return (
      <Row m="trigger" gap={8} style={{ height: 32, padding: '0 8px 0 8px', borderRadius: 8, background: M.sec, alignSelf: 'flex-start' }}>
        <Ic name="Check" size={18} color={M.onSec} sw={2.2} />
        <Tx size={14} weight={500} color={M.onSec} ls="0.1px">
          {value}
        </Tx>
        <Ic name={open ? 'ChevronUp' : 'ChevronDown'} size={18} color={M.onSec} sw={2} />
      </Row>
    );

  if (platform === 'android') {
    const filled = style === 'm3-filled';
    return (
      <div
        data-m="trigger"
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          height: 56,
          width: tw,
          padding: `0 12px 0 ${lead ? 12 : 16}px`,
          boxSizing: 'border-box',
          ...(filled
            ? { background: str(spec, 'bg', M.schh), borderRadius: '4px 4px 0 0', boxShadow: `inset 0 -${open ? 2 : 1}px 0 ${open ? accent : M.onVar}` }
            : { borderRadius: r, boxShadow: `inset 0 0 0 ${open ? 2 : 1}px ${open ? accent : M.outline}` }),
        }}
      >
        {lead && <Ic name={lead} size={22} box={24} color={M.onVar} />}
        <Col gap={2} style={{ flex: 1 }}>
          {filled && (
            <Tx size={12} color={open ? accent : M.onVar} ls="0.4px">
              {label}
            </Tx>
          )}
          <Tx size={16} color={M.onSurface} ls="0.5px">
            {value}
          </Tx>
        </Col>
        <Ic name="Triangle" size={9} box={24} fill={M.onVar} color={M.onVar} style={{ transform: open ? undefined : 'rotate(180deg)' }} />
        {!filled && (
          <span style={{ position: 'absolute', top: -9, left: 12, padding: '0 4px', background: frameBg, display: 'flex' }}>
            <Tx size={12} color={open ? accent : M.onVar} ls="0.4px">
              {label}
            </Tx>
          </span>
        )}
      </div>
    );
  }

  // web field
  return (
    <Row m="trigger" gap={8} style={{ height: h, width: tw, alignSelf: tw ? 'flex-start' : undefined, padding: `0 ${px - 2}px 0 ${px}px`, borderRadius: r, background: str(spec, 'bg', '#fff'), boxShadow: open ? fieldShadow('focus', accent) : `${RAISED}` }}>
      {lead && <Ic name={lead} size={15} color={str(spec, 'leadingColor', W.sub)} sw={2} />}
      {leadText && (
        <Tx size={fs + 1} color={W.ink}>
          {leadText}
        </Tx>
      )}
      <Tx size={fs} weight={500} color={W.ink} ls="-0.006em" style={{ flex: 1 }}>
        {value}
      </Tx>
      <Ic name="ChevronsUpDown" size={14} color={W.faint} sw={2} />
    </Row>
  );
}

export function DropdownR({ spec, platform }: RenderProps) {
  const frame = str(spec, 'frame', 'none');
  const width = num(spec, 'width', 320);
  const open = bool(spec, 'open', true);
  const label = str(spec, 'label');
  const helper = str(spec, 'helper');
  const title = str(spec, 'title');
  const style = str(spec, 'style', 'field');
  const options = list(spec, 'options');
  const value = str(spec, 'value', options[0] ?? '');
  const gap = num(spec, 'menuOffset', 6);

  /* iOS: grouped form rows, one is a menu-style picker */
  if (frame === 'ios-grouped') {
    const rows = pipes(spec, 'rows').map(pair);
    const all: [string, string, boolean][] = rows.map(([a, b]) => [a, b, false]);
    all.splice(num(spec, 'heroIndex', 1), 0, [label, value, true]);
    return (
      <Root platform={platform} width={width} gap={18} style={{ background: I.bg, padding: '20px 16px', borderRadius: 28 }}>
        {title && (
          <Tx size={28} weight={700} color={I.label} ls="0.36px" style={{ padding: '0 4px' }}>
            {title}
          </Tx>
        )}
        <IosGroup header={str(spec, 'header')} footer={helper}>
          {all.map(([l, v, hero], i) => (
            <Col key={l}>
              {i > 0 && <Hairline inset={16} color={I.sep} />}
              <Row m={hero ? 'trigger' : 'row'} gap={6} style={{ height: 44, padding: '0 16px' }}>
                <Tx size={17} color={I.label} ls="-0.4px" style={{ flex: 1 }}>
                  {l}
                </Tx>
                <Tx size={17} color={hero ? str(spec, 'accent', I.blue) : I.sub} ls="-0.4px">
                  {v}
                </Tx>
                {hero ? <Ic name="ChevronsUpDown" size={14} color={str(spec, 'accent', I.blue)} sw={2.4} /> : <Ic name="ChevronRight" size={15} color="rgba(60,60,67,0.3)" sw={2.6} />}
              </Row>
            </Col>
          ))}
        </IosGroup>
        {open && (
          <Row justify="flex-end" style={{ marginTop: -8 }}>
            <DropdownMenu spec={spec} platform={platform} />
          </Row>
        )}
      </Root>
    );
  }

  /* iOS: navigation bar with a pull-down sort menu */
  if (frame === 'ios-nav') {
    const items = pipes(spec, 'rows');
    return (
      <Root platform={platform} width={width} style={{ background: '#fff', borderRadius: 28, overflow: 'hidden', position: 'relative', height: num(spec, 'frameHeight', 400) }}>
        <Row justify={style === 'ios-chip' ? 'space-between' : 'flex-end'} gap={10} style={{ padding: '14px 16px 4px' }}>
          {style === 'ios-chip' ? (
            <>
              <DropdownTrigger spec={spec} platform={platform} frameBg="#fff" />
              <span style={{ display: 'flex', width: 38, height: 38, borderRadius: 19, background: 'rgba(255,255,255,0.7)', boxShadow: SHADOW.glass.replace('0.25', '0.08'), alignItems: 'center', justifyContent: 'center', color: I.label }}>
                <Icon name="SquarePen" size={18} strokeWidth={2} />
              </span>
            </>
          ) : (
            <span data-m="trigger" style={{ display: 'flex', width: 38, height: 38, borderRadius: 19, background: 'rgba(118,118,128,0.14)', alignItems: 'center', justifyContent: 'center', color: I.label }}>
              <Icon name="ArrowUpDown" size={18} strokeWidth={2.2} />
            </span>
          )}
        </Row>
        <Tx size={34} weight={700} color={I.label} ls="0.4px" style={{ padding: '2px 16px 10px' }}>
          {title}
        </Tx>
        <Col>
          {items.map((it, i) => {
            const [a, b, c] = it.split('::').map((x) => x.trim());
            return (
              <Col key={a} style={{ padding: '0 0 0 16px' }}>
                {i > 0 && <Hairline color={I.sep} />}
                <Row gap={12} style={{ padding: '10px 16px 10px 0' }}>
                  <span style={{ width: 44, height: 44, borderRadius: 10, flexShrink: 0, background: ['linear-gradient(135deg,#fbcfe8,#f472b6)', 'linear-gradient(135deg,#bae6fd,#38bdf8)', 'linear-gradient(135deg,#fde68a,#f59e0b)', 'linear-gradient(135deg,#bbf7d0,#22c55e)'][i % 4] }} />
                  <Col gap={2} style={{ flex: 1 }}>
                    <Tx size={17} weight={600} color={I.label} ls="-0.4px">
                      {a}
                    </Tx>
                    <Tx size={15} color={I.sub} ls="-0.2px">
                      {b}
                    </Tx>
                  </Col>
                  <Tx size={15} color={I.sub}>
                    {c}
                  </Tx>
                </Row>
              </Col>
            );
          })}
        </Col>
        {open && (
          <div style={{ position: 'absolute', top: 58, ...(style === 'ios-chip' ? { left: 16 } : { right: 16 }), display: 'flex' }}>
            <DropdownMenu spec={spec} platform={platform} />
          </div>
        )}
      </Root>
    );
  }

  /* Android: filter chips over results, one chip open */
  if (frame === 'm3-chips') {
    const chips = list(spec, 'chips');
    return (
      <Root platform={platform} width={width} gap={8} style={{ background: M.surface, padding: 16, borderRadius: 28 }}>
        <Row gap={12} style={{ height: 56, padding: '0 16px', borderRadius: 28, background: M.sch }}>
          <Ic name="ArrowLeft" size={22} color={M.onSurface} />
          <Tx size={16} color={M.onSurface} ls="0.5px" style={{ flex: 1 }}>
            {title}
          </Tx>
          <Ic name="Mic" size={22} color={M.onVar} />
        </Row>
        <Row gap={8} style={{ paddingTop: 4 }}>
          <DropdownTrigger spec={spec} platform={platform} frameBg={M.surface} />
          {chips.map((c) => (
            <Row key={c} gap={6} style={{ height: 32, padding: '0 8px 0 12px', borderRadius: 8, boxShadow: `inset 0 0 0 1px ${M.outlineVar}` }}>
              <Tx size={14} weight={500} color={M.onVar} ls="0.1px">
                {c}
              </Tx>
              <Ic name="ChevronDown" size={18} color={M.onVar} />
            </Row>
          ))}
        </Row>
        {open && <DropdownMenu spec={spec} platform={platform} />}
      </Root>
    );
  }

  /* Android: form surface */
  if (frame === 'm3')
    return (
      <Root platform={platform} width={width} gap={16} style={{ background: M.surface, padding: '20px 20px 24px', borderRadius: 28 }}>
        {title && (
          <Row gap={16} style={{ height: 40 }}>
            <Ic name="ArrowLeft" size={22} color={M.onSurface} />
            <Tx size={22} color={M.onSurface}>
              {title}
            </Tx>
          </Row>
        )}
        <Col gap={gap}>
          <DropdownTrigger spec={spec} platform={platform} frameBg={M.surface} />
          {!open && helper && <Helper platform={platform} text={helper} />}
          {open && <DropdownMenu spec={spec} platform={platform} />}
        </Col>
      </Root>
    );

  /* Web: toolbar above a table */
  if (frame === 'toolbar')
    return (
      <WebCard width={width} pad={0} gap={0}>
        <Row gap={8} style={{ padding: '12px 14px', boxShadow: `inset 0 -1px 0 ${W.line}` }}>
          <Tx size={14} weight={600} color={W.ink} ls="-0.01em" style={{ flex: 1 }}>
            {title}
          </Tx>
          <Col gap={gap} style={{ position: 'relative' }}>
            <DropdownTrigger spec={spec} platform={platform} frameBg="#fff" />
          </Col>
        </Row>
        <Row style={{ padding: '10px 14px 4px' }} justify="flex-end">
          {open && <DropdownMenu spec={spec} platform={platform} />}
        </Row>
        <Row gap={8} style={{ padding: '12px 14px 16px' }} align="flex-end">
          {[38, 52, 30, 64, 48, 70, 56, 44, 60, 76, 58, 66].map((v, i) => (
            <span key={i} style={{ flex: 1, height: v * 0.7, borderRadius: 3, background: i === 11 ? str(spec, 'accent', '#3b5bdb') : alpha(str(spec, 'accent', '#3b5bdb'), 0.18) }} />
          ))}
        </Row>
      </WebCard>
    );

  /* Web: form card */
  if (frame === 'card')
    return (
      <WebCard width={width} title={title} subtitle={str(spec, 'subtitle')}>
        {pipes(spec, 'before').map((r) => {
          const [l, v] = pair(r);
          return (
            <Col key={l} gap={6}>
              <Tx size={13} weight={500} color={W.ink2} ls="-0.006em">
                {l}
              </Tx>
              <Row style={{ height: num(spec, 'height', 36), padding: '0 12px', borderRadius: num(spec, 'radius', 8), boxShadow: fieldShadow('idle', '#000') }}>
                <Tx size={14} color={W.ink} ls="-0.006em">
                  {v}
                </Tx>
              </Row>
            </Col>
          );
        })}
        <Col gap={6}>
          {label && (
            <Tx m="label" size={13} weight={500} color={W.ink2} ls="-0.006em">
              {label}
            </Tx>
          )}
          <Col gap={gap}>
            <DropdownTrigger spec={spec} platform={platform} frameBg="#fff" />
            {open && <DropdownMenu spec={spec} platform={platform} />}
          </Col>
          {!open && helper && <Helper platform={platform} text={helper} />}
        </Col>
      </WebCard>
    );

  return (
    <Root platform={platform} width={width} gap={gap}>
      <DropdownTrigger spec={spec} platform={platform} frameBg="#fff" />
      {open && <DropdownMenu spec={spec} platform={platform} />}
    </Root>
  );
}

/* ------------------------------------------------------------------ */
/* Switch                                                              */
/* ------------------------------------------------------------------ */

function Switch({ on, spec, platform, focus, disabled }: { on: boolean; spec: ComponentSpec; platform: Platform; focus?: boolean; disabled?: boolean }) {
  const kind = str(spec, 'switchStyle', platform);
  const w = num(spec, 'trackW', kind === 'ios26' ? 64 : platform === 'ios' ? 51 : platform === 'android' ? 52 : 36);
  const h = num(spec, 'trackH', kind === 'ios26' ? 28 : platform === 'ios' ? 31 : platform === 'android' ? 32 : 20);
  const inset = num(spec, 'thumbInset', 2);
  const onC = str(spec, 'onColor', platform === 'ios' ? I.green : platform === 'android' ? M.primary : '#3b5bdb');
  const offC = str(spec, 'offColor', platform === 'ios' ? '#e9e9eb' : platform === 'android' ? M.schh : '#e4e4e7');
  const icons = bool(spec, 'thumbIcon');
  let thumbW = h - inset * 2;
  let thumbH = thumbW;
  let thumbBg = on ? str(spec, 'thumbOn', '#ffffff') : str(spec, 'thumbOff', '#ffffff');
  let thumbShadow = platform === 'ios' ? '0 3px 8px rgba(0,0,0,0.15), 0 3px 1px rgba(0,0,0,0.06)' : '0 1px 2px rgba(16,24,40,0.22), 0 0 0 0.5px rgba(16,24,40,0.06)';
  let trackShadow = on ? undefined : 'inset 0 0 0 1px rgba(16,24,40,0.05)';
  let pad = inset;
  if (kind === 'ios26') {
    thumbW = 38;
    thumbH = h - 4;
    thumbShadow = '0 2px 6px rgba(0,0,0,0.14), 0 0 0 0.5px rgba(0,0,0,0.04)';
  }
  if (platform === 'android') {
    trackShadow = on ? undefined : `inset 0 0 0 2px ${M.outline}`;
    thumbW = thumbH = on ? 24 : icons ? 24 : 16;
    thumbBg = on ? str(spec, 'thumbOn', '#ffffff') : str(spec, 'thumbOff', M.outline);
    thumbShadow = 'none';
    pad = on ? 4 : icons ? 4 : 8;
  }
  if (platform === 'web') trackShadow = on ? `inset 0 0 0 1px rgba(0,0,0,0.06)` : 'inset 0 0 0 1px rgba(16,24,40,0.06), inset 0 1px 2px rgba(16,24,40,0.06)';
  return (
    <span
      data-m="track"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: on ? 'flex-end' : 'flex-start',
        width: w,
        height: h,
        padding: `0 ${pad}px`,
        boxSizing: 'border-box',
        borderRadius: h / 2,
        flexShrink: 0,
        background: on ? onC : offC,
        boxShadow: [trackShadow, focus ? `0 0 0 2px #fff, 0 0 0 4px ${alpha(onC, 0.45)}` : undefined].filter(Boolean).join(', ') || undefined,
        opacity: disabled ? 0.45 : 1,
      }}
    >
      <span data-m="thumb" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: thumbW, height: thumbH, borderRadius: thumbH / 2, background: thumbBg, boxShadow: thumbShadow }}>
        {icons && platform === 'android' && <Icon name={on ? 'Check' : 'X'} size={16} strokeWidth={2.6} color={on ? onC : M.schh} />}
      </span>
    </span>
  );
}

export function ToggleR({ spec, platform }: RenderProps) {
  const frame = str(spec, 'frame', platform === 'ios' ? 'ios-grouped' : platform === 'android' ? 'm3-list' : 'card');
  const labels = list(spec, 'labels').length ? list(spec, 'labels') : [str(spec, 'label', 'Email notifications')];
  const states = list(spec, 'states').map((s) => s === 'on');
  const descs = pipes(spec, 'descriptions');
  if (!descs.length && str(spec, 'description')) descs.push(str(spec, 'description'));
  const icons = list(spec, 'icons');
  const iconColors = list(spec, 'iconColors');
  const meta = pipes(spec, 'meta');
  const badges = pipes(spec, 'badges');
  const focusI = num(spec, 'focusIndex', -1);
  const disabledI = num(spec, 'disabledIndex', -1);
  const width = num(spec, 'width', 360);
  const title = str(spec, 'title');
  const subtitle = str(spec, 'subtitle');
  const fs = num(spec, 'fontSize', platform === 'web' ? 13.5 : platform === 'ios' ? 17 : 16);
  const on = (i: number) => states[i] ?? true;

  /* Web · table toolbar with a compact switch */
  if (frame === 'toolbar') {
    const rows = pipes(spec, 'rows').map((r) => r.split('::').map((x) => x.trim()));
    return (
      <WebCard width={width} pad={0} gap={0}>
        <Row gap={10} style={{ padding: '10px 12px 10px 16px', boxShadow: `inset 0 -1px 0 ${W.line}` }}>
          <Tx size={14} weight={600} color={W.ink} ls="-0.01em">
            {title}
          </Tx>
          <Tx size={12} color={W.faint}>
            {subtitle}
          </Tx>
          <span style={{ flex: 1 }} />
          <Row m="row" gap={8} style={{ height: 28, padding: '0 8px', borderRadius: 7, background: 'rgba(16,24,40,0.035)' }}>
            <Tx size={fs} weight={500} color={W.ink2} ls="-0.006em">
              {labels[0]}
            </Tx>
            <Switch on={on(0)} spec={spec} platform={platform} focus={focusI === 0} />
          </Row>
          <Hairline vertical />
          <Btn m="secondary" label="Filter" icon="ListFilter" iconSize={13} h={28} px={10} r={7} fs={12.5} fw={500} bg="#fff" fg={W.ink2} shadow={RAISED} gap={6} />
        </Row>
        {rows.map(([a, b, c, d], i) => (
          <Row key={a} gap={10} style={{ height: 44, padding: '0 16px', boxShadow: i < rows.length - 1 ? `inset 0 -1px 0 ${W.line}` : undefined, opacity: d ? 0.62 : 1 }}>
            <Tx size={13} weight={500} color={W.ink} style={{ width: 92 }}>
              {a}
            </Tx>
            <Tx size={13} color={W.sub} style={{ flex: 1 }}>
              {b}
            </Tx>
            {d && (
              <Row gap={4} style={{ height: 20, padding: '0 6px', borderRadius: 5, background: 'rgba(16,24,40,0.05)' }}>
                <Ic name="Archive" size={11} color={W.sub} sw={2} />
                <Tx size={11.5} weight={500} color={W.sub}>
                  {d}
                </Tx>
              </Row>
            )}
            <Tx size={13} weight={500} color={W.ink} style={{ width: 72, textAlign: 'right' }}>
              {c}
            </Tx>
          </Row>
        ))}
      </WebCard>
    );
  }

  /* Web · settings card */
  if (frame === 'card')
    return (
      <WebCard width={width} title={title} subtitle={subtitle} gap={4}>
        <Col style={{ paddingTop: title ? 8 : 0 }}>
          {labels.map((l, i) => (
            <Col key={l}>
              {i > 0 && <Hairline />}
              <Row m="row" gap={12} align={descs[i] ? 'flex-start' : 'center'} style={{ padding: '14px 0' }}>
                {icons[i] && (
                  <span style={{ display: 'flex', width: 34, height: 34, borderRadius: 9, alignItems: 'center', justifyContent: 'center', flexShrink: 0, background: iconColors[i] ? alpha(iconColors[i], 0.1) : W.wash, color: iconColors[i] || W.sub, boxShadow: `inset 0 0 0 1px ${iconColors[i] ? alpha(iconColors[i], 0.14) : W.line}` }}>
                    <Icon name={icons[i]} size={17} strokeWidth={1.9} />
                  </span>
                )}
                <Col gap={3} style={{ flex: 1, minWidth: 0 }}>
                  <Row gap={8}>
                    <Tx size={fs} weight={500} color={i === disabledI ? W.faint : W.ink} ls="-0.008em">
                      {l}
                    </Tx>
                    {badges[i] && (
                      <span style={{ display: 'flex', alignItems: 'center', height: 18, padding: '0 6px', borderRadius: 5, background: alpha(str(spec, 'onColor', '#3b5bdb'), 0.1) }}>
                        <Tx size={11} weight={600} color={str(spec, 'onColor', '#3b5bdb')}>
                          {badges[i]}
                        </Tx>
                      </span>
                    )}
                  </Row>
                  {descs[i] && (
                    <Tx size={12.5} color={W.sub} wrap ls="-0.004em">
                      {descs[i]}
                    </Tx>
                  )}
                </Col>
                <Row style={{ paddingTop: descs[i] ? 2 : 0 }}>
                  <Switch on={on(i)} spec={spec} platform={platform} focus={i === focusI} disabled={i === disabledI} />
                </Row>
              </Row>
            </Col>
          ))}
        </Col>
      </WebCard>
    );

  /* iOS · grouped settings */
  if (frame === 'ios-grouped')
    return (
      <Root platform={platform} width={width} gap={18} style={{ background: I.bg, padding: '20px 16px 24px', borderRadius: 28 }}>
        {title && (
          <Tx size={34} weight={700} color={I.label} ls="0.4px" style={{ padding: '0 4px' }}>
            {title}
          </Tx>
        )}
        <IosGroup header={str(spec, 'header')} footer={str(spec, 'footer')}>
          {labels.map((l, i) => (
            <Col key={l}>
              {i > 0 && <Hairline inset={icons.length ? 57 : 16} color={I.sep} />}
              <Row m="row" gap={12} style={{ minHeight: 52, padding: '8px 16px' }}>
                {icons[i] && <Tile icon={icons[i]} bg={iconColors[i] || I.blue} size={30} r={8} />}
                <Col gap={2} style={{ flex: 1 }}>
                  <Tx size={fs} color={I.label} ls="-0.4px">
                    {l}
                  </Tx>
                  {descs[i] && (
                    <Tx size={13} color={I.sub} wrap ls="-0.08px">
                      {descs[i]}
                    </Tx>
                  )}
                </Col>
                {meta[i] && (
                  <Tx size={17} color={I.sub} ls="-0.4px">
                    {meta[i]}
                  </Tx>
                )}
                {meta[i] && states[i] === undefined ? <Ic name="ChevronRight" size={15} color="rgba(60,60,67,0.3)" sw={2.6} /> : <Switch on={on(i)} spec={spec} platform={platform} />}
              </Row>
            </Col>
          ))}
        </IosGroup>
      </Root>
    );

  /* Android · settings list (classic or Expressive grouped) */
  const expressive = frame === 'm3-expressive';
  return (
    <Root platform={platform} width={width} gap={expressive ? 2 : 0} style={{ background: expressive ? M.sc : M.surface, padding: expressive ? '8px 12px 16px' : '8px 0 12px', borderRadius: 28 }}>
      {title && (
        <Row gap={16} style={{ height: 56, padding: expressive ? '0 4px' : '0 16px' }}>
          <Ic name="ArrowLeft" size={22} color={M.onSurface} />
          <Tx size={22} color={M.onSurface}>
            {title}
          </Tx>
        </Row>
      )}
      {str(spec, 'header') && (
        <Tx size={14} weight={500} color={M.primary} ls="0.1px" style={{ padding: expressive ? '12px 16px 8px' : '16px 16px 4px' }}>
          {str(spec, 'header')}
        </Tx>
      )}
      {labels.map((l, i) => {
        const first = i === 0;
        const last = i === labels.length - 1;
        return (
          <Row
            key={l}
            m="row"
            gap={16}
            style={{
              minHeight: descs[i] ? 72 : 56,
              padding: '8px 24px 8px 16px',
              ...(expressive ? { background: M.surface, borderRadius: `${first ? 20 : 4}px ${first ? 20 : 4}px ${last ? 20 : 4}px ${last ? 20 : 4}px` } : {}),
            }}
          >
            {icons[i] &&
              (expressive ? (
                <span style={{ display: 'flex', width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', background: iconColors[i] ? alpha(iconColors[i], 0.16) : M.primCont, color: iconColors[i] || M.onPrimCont, flexShrink: 0 }}>
                  <Icon name={icons[i]} size={20} strokeWidth={2} />
                </span>
              ) : (
                <Ic name={icons[i]} size={22} box={24} color={M.onVar} />
              ))}
            <Col gap={2} style={{ flex: 1, minWidth: 0 }}>
              <Tx size={fs} color={M.onSurface} ls="0.15px">
                {l}
              </Tx>
              {descs[i] && (
                <Tx size={14} color={M.onVar} ls="0.25px" wrap lh="20px">
                  {descs[i]}
                </Tx>
              )}
            </Col>
            <Switch on={on(i)} spec={spec} platform={platform} />
          </Row>
        );
      })}
    </Root>
  );
}

/* ------------------------------------------------------------------ */
/* Checkbox                                                            */
/* ------------------------------------------------------------------ */

type CheckState = 'on' | 'off' | 'mixed';

function CheckBox({ state, spec, platform, error, focus }: { state: CheckState; spec: ComponentSpec; platform: Platform; error?: boolean; focus?: boolean }) {
  const size = num(spec, 'size', platform === 'ios' ? 22 : 18);
  const circle = bool(spec, 'circle');
  const accent = error ? (platform === 'android' ? M.error : W.err) : str(spec, 'accent', platform === 'ios' ? I.blue : platform === 'android' ? M.primary : '#3b5bdb');
  const bw = num(spec, 'borderWidth', platform === 'android' ? 2 : platform === 'ios' ? 1.5 : 1);
  const border = error ? accent : str(spec, 'border', platform === 'android' ? M.onVar : platform === 'ios' ? '#c7c7cc' : 'rgba(16,24,40,0.24)');
  const filled = state !== 'off';
  const box = (
    <span
      data-m="box"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        flexShrink: 0,
        boxSizing: 'border-box',
        borderRadius: circle ? size / 2 : num(spec, 'radius', 4),
        background: filled ? accent : '#fff',
        boxShadow: filled
          ? platform === 'web'
            ? `inset 0 1px 0 rgba(255,255,255,0.18), 0 0 0 1px ${accent}, 0 1px 2px ${alpha(accent.startsWith('#') ? accent : '#3b5bdb', 0.3)}`
            : undefined
          : platform === 'web'
            ? `inset 0 0 0 ${bw}px ${border}, 0 1px 2px rgba(16,24,40,0.05)`
            : `inset 0 0 0 ${bw}px ${border}`,
        color: '#fff',
      }}
    >
      {state === 'on' && <Icon name="Check" size={Math.round(size * (circle ? 0.6 : 0.72))} strokeWidth={3.2} />}
      {state === 'mixed' && <Icon name="Minus" size={Math.round(size * 0.72)} strokeWidth={3.2} />}
    </span>
  );
  if (platform === 'android')
    return (
      <span style={{ display: 'flex', width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', flexShrink: 0, margin: -11, background: focus ? alpha(accent, 0.12) : undefined }}>
        {box}
      </span>
    );
  if (focus) return <span style={{ display: 'flex', borderRadius: num(spec, 'radius', 4) + 3, boxShadow: `0 0 0 3px ${alpha(accent, 0.22)}` }}>{box}</span>;
  return box;
}

/** Label text where `[…]` segments render as inline links. */
function LinkText({ text, size, color, link, ls, weight = 400 }: { text: string; size: number; color: string; link: string; ls?: string; weight?: number }) {
  const parts = text.split(/(\[[^\]]+\])/).filter(Boolean);
  return (
    <span style={{ fontSize: size, color, lineHeight: 1.45, letterSpacing: ls, fontWeight: weight }}>
      {parts.map((p, i) =>
        p.startsWith('[') ? (
          <span key={i} style={{ color: link, fontWeight: 500, textDecoration: 'underline', textDecorationColor: alpha(link.startsWith('#') ? link : '#3b5bdb', 0.35), textUnderlineOffset: 3 }}>
            {p.slice(1, -1)}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </span>
  );
}

export function CheckboxR({ spec, platform }: RenderProps) {
  const frame = str(spec, 'frame', 'list');
  const labels = pipes(spec, 'labels');
  const states = list(spec, 'states') as CheckState[];
  const st = (i: number): CheckState => states[i] ?? 'off';
  const descs = pipes(spec, 'descriptions');
  const meta = pipes(spec, 'meta');
  const width = num(spec, 'width', 360);
  const title = str(spec, 'title');
  const subtitle = str(spec, 'subtitle');
  const action = str(spec, 'action');
  const accent = str(spec, 'accent', platform === 'ios' ? I.blue : platform === 'android' ? M.primary : '#3b5bdb');
  const fs = num(spec, 'fontSize', platform === 'web' ? 13.5 : platform === 'ios' ? 17 : 16);
  const gap = num(spec, 'gap', platform === 'android' ? 16 : 10);
  const focusI = num(spec, 'focusIndex', -1);
  const errorI = num(spec, 'errorIndex', -1);
  const error = str(spec, 'error');

  /* Web · signup consent */
  if (frame === 'consent')
    return (
      <WebCard width={width} title={title} subtitle={subtitle} pad={24}>
        <Row gap={10}>
          {pipes(spec, 'fields').map((f) => {
            const [l, v] = pair(f);
            return (
              <Col key={l} gap={6} style={{ flex: 1 }}>
                <Tx size={13} weight={500} color={W.ink2}>
                  {l}
                </Tx>
                <Row style={{ height: 36, padding: '0 12px', borderRadius: 8, boxShadow: fieldShadow('idle', accent) }}>
                  <Tx size={14} color={W.ink} ls="-0.006em">
                    {v}
                  </Tx>
                </Row>
              </Col>
            );
          })}
        </Row>
        <Col gap={num(spec, 'rowGap', 12)} style={{ paddingTop: 2 }}>
          {labels.map((l, i) => (
            <Row key={l} m="row" gap={gap} align="flex-start">
              <span style={{ display: 'flex', paddingTop: 1.5 }}>
                <CheckBox state={st(i)} spec={spec} platform={platform} focus={i === focusI} />
              </span>
              <Col gap={2} style={{ flex: 1 }}>
                <LinkText text={l} size={fs} color={W.ink2} link={accent} ls="-0.006em" />
                {descs[i] && (
                  <Tx size={12.5} color={W.sub} wrap>
                    {descs[i]}
                  </Tx>
                )}
              </Col>
            </Row>
          ))}
        </Col>
        {action && <Btn label={action} h={38} px={16} r={8} fs={14} fw={500} bg={accent} fg="#fff" shadow={SHADOW.lift} full />}
      </WebCard>
    );

  /* Web · sidebar filter with a parent (indeterminate) */
  if (frame === 'filter')
    return (
      <Root platform={platform} width={width} gap={12} style={{ background: '#fff', borderRadius: 14, boxShadow: CARD, padding: 16 }}>
        <Row justify="space-between">
          <Tx size={12} weight={600} color={W.sub} ls="0.02em">
            {title}
          </Tx>
          <Tx size={12} weight={500} color={accent}>
            {str(spec, 'clear', 'Clear')}
          </Tx>
        </Row>
        <Col gap={2}>
          {labels.map((l, i) => {
            const parent = i === 0 && bool(spec, 'parent');
            return (
              <Row key={l} m="row" gap={gap} style={{ height: 30, padding: `0 6px 0 ${parent || !bool(spec, 'parent') ? 6 : 30}px`, borderRadius: 6, background: i === focusI ? 'rgba(16,24,40,0.04)' : undefined }}>
                <CheckBox state={st(i)} spec={spec} platform={platform} />
                <Tx size={fs} weight={parent ? 500 : 400} color={st(i) === 'off' ? W.ink2 : W.ink} ls="-0.006em" style={{ flex: 1 }}>
                  {l}
                </Tx>
                <Tx size={12} color={W.faint}>
                  {meta[i]}
                </Tx>
              </Row>
            );
          })}
        </Col>
      </Root>
    );

  /* Web · selectable add-on cards */
  if (frame === 'cards')
    return (
      <WebCard width={width} title={title} subtitle={subtitle} gap={14}>
        <Col gap={10}>
          {labels.map((l, i) => {
            const on = st(i) === 'on';
            return (
              <Row key={l} m="option" gap={12} align="flex-start" style={{ padding: 14, borderRadius: 10, background: on ? alpha(accent, 0.05) : '#fff', boxShadow: on ? `0 0 0 1.5px ${accent}` : `0 0 0 1px ${W.line2}, 0 1px 2px rgba(16,24,40,0.04)` }}>
                <span style={{ display: 'flex', paddingTop: 1 }}>
                  <CheckBox state={st(i)} spec={spec} platform={platform} />
                </span>
                <Col gap={3} style={{ flex: 1 }}>
                  <Row justify="space-between" gap={8}>
                    <Tx size={13.5} weight={600} color={W.ink} ls="-0.01em">
                      {l}
                    </Tx>
                    <Tx size={13} weight={500} color={on ? accent : W.ink2}>
                      {meta[i]}
                    </Tx>
                  </Row>
                  <Tx size={12.5} color={W.sub} wrap>
                    {descs[i]}
                  </Tx>
                </Col>
              </Row>
            );
          })}
        </Col>
        <Row justify="space-between" style={{ paddingTop: 4 }}>
          <Tx size={13} color={W.sub}>
            {str(spec, 'totalLabel')}
          </Tx>
          <Tx size={14} weight={600} color={W.ink}>
            {str(spec, 'total')}
          </Tx>
        </Row>
      </WebCard>
    );

  /* iOS · Reminders list */
  if (frame === 'reminders')
    return (
      <Root platform={platform} width={width} gap={6} style={{ background: '#fff', borderRadius: 28, padding: '20px 0 16px' }}>
        <Row justify="space-between" style={{ padding: '0 20px 8px' }}>
          <Tx size={34} weight={700} color={accent} ls="0.4px">
            {title}
          </Tx>
          <Tx size={34} weight={700} color={accent} ls="0.4px">
            {String(labels.length)}
          </Tx>
        </Row>
        {labels.map((l, i) => {
          const done = st(i) === 'on';
          return (
            <Row key={l} m="row" gap={12} align="flex-start" style={{ padding: '0 0 0 20px' }}>
              <span style={{ display: 'flex', paddingTop: 11 }}>
                {done ? (
                  <span data-m="box" style={{ display: 'flex', width: 22, height: 22, borderRadius: 11, boxShadow: `inset 0 0 0 1.5px ${accent}`, alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ width: 14, height: 14, borderRadius: 7, background: accent }} />
                  </span>
                ) : (
                  <CheckBox state="off" spec={spec} platform={platform} />
                )}
              </span>
              <Col gap={2} style={{ flex: 1, padding: '11px 20px 11px 0', boxShadow: i < labels.length - 1 ? `inset 0 -0.5px 0 ${I.sep}` : undefined }}>
                <Tx size={fs} color={done ? I.sub : I.label} ls="-0.4px">
                  {l}
                </Tx>
                {meta[i] && (
                  <Tx size={15} color={meta[i].startsWith('Today') ? I.red : I.sub} ls="-0.2px">
                    {meta[i]}
                  </Tx>
                )}
              </Col>
            </Row>
          );
        })}
      </Root>
    );

  /* iOS · consent in a sheet */
  if (frame === 'ios-sheet')
    return (
      <Root platform={platform} width={width} gap={20} style={{ background: '#fff', borderRadius: 34, padding: '8px 20px 20px', boxShadow: '0 0 0 0.5px rgba(0,0,0,0.06), 0 20px 50px -20px rgba(0,0,0,0.3)' }}>
        <Row justify="center">
          <span style={{ width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)' }} />
        </Row>
        <Col gap={8} style={{ paddingTop: 6 }}>
          <Tx size={22} weight={700} color={I.label} ls="-0.4px">
            {title}
          </Tx>
          <Tx size={15} color={I.sub} wrap ls="-0.2px">
            {subtitle}
          </Tx>
        </Col>
        <Col gap={14} style={{ padding: 16, borderRadius: 18, background: I.bg }}>
          {labels.map((l, i) => (
            <Row key={l} m="row" gap={12} align="flex-start">
              <CheckBox state={st(i)} spec={spec} platform={platform} />
              <LinkText text={l} size={fs} color={I.label} link={accent} ls="-0.24px" />
            </Row>
          ))}
        </Col>
        {action && <Btn label={action} h={52} px={20} r={26} fs={17} fw={600} bg={accent} fg="#fff" full />}
      </Root>
    );

  /* iOS · native trailing checkmarks */
  if (frame === 'ios-checkmark')
    return (
      <Root platform={platform} width={width} gap={18} style={{ background: I.bg, padding: '20px 16px 24px', borderRadius: 28 }}>
        <Tx size={34} weight={700} color={I.label} ls="0.4px" style={{ padding: '0 4px' }}>
          {title}
        </Tx>
        <IosGroup header={str(spec, 'header')} footer={str(spec, 'footer')}>
          {labels.map((l, i) => (
            <Col key={l}>
              {i > 0 && <Hairline inset={16} color={I.sep} />}
              <Row m="row" gap={12} style={{ minHeight: 52, padding: '8px 16px' }}>
                <Col gap={2} style={{ flex: 1 }}>
                  <Tx size={fs} color={I.label} ls="-0.4px">
                    {l}
                  </Tx>
                  {descs[i] && (
                    <Tx size={13} color={I.sub} ls="-0.08px">
                      {descs[i]}
                    </Tx>
                  )}
                </Col>
                <Ic name="Check" size={19} sw={2.6} color={st(i) === 'on' ? accent : 'transparent'} />
              </Row>
            </Col>
          ))}
        </IosGroup>
      </Root>
    );

  /* Android · filter bottom sheet */
  if (frame === 'm3-sheet')
    return (
      <Root platform={platform} width={width} style={{ background: M.scl, borderRadius: '28px 28px 0 0', padding: '0 0 16px' }}>
        <Row justify="center" style={{ height: 36 }}>
          <span style={{ width: 32, height: 4, borderRadius: 2, background: M.onVar, opacity: 0.4 }} />
        </Row>
        <Row justify="space-between" style={{ padding: '0 24px 8px' }}>
          <Tx size={22} color={M.onSurface}>
            {title}
          </Tx>
          <Tx size={14} weight={500} color={M.primary} ls="0.1px">
            Clear all
          </Tx>
        </Row>
        <Tx size={14} weight={500} color={M.onVar} ls="0.1px" style={{ padding: '12px 24px 4px' }}>
          {subtitle}
        </Tx>
        {labels.map((l, i) => (
          <Row key={l} m="row" gap={16} style={{ height: 56, padding: '0 24px 0 24px' }}>
            <Tx size={fs} color={M.onSurface} ls="0.5px" style={{ flex: 1 }}>
              {l}
            </Tx>
            <Tx size={14} color={M.onVar}>
              {meta[i]}
            </Tx>
            <span style={{ display: 'flex', padding: '0 11px' }}>
              <CheckBox state={st(i)} spec={spec} platform={platform} focus={i === focusI} />
            </span>
          </Row>
        ))}
        <Row gap={8} style={{ padding: '16px 24px 8px' }}>
          <Btn m="secondary" label="Reset" h={48} px={24} r={24} fs={16} fw={500} bg="transparent" fg={accent} border={`1px solid ${M.outline}`} />
          <Btn label={action} h={48} px={24} r={24} fs={16} fw={500} bg={accent} fg="#fff" full />
        </Row>
      </Root>
    );

  /* Android · list / form */
  return (
    <Root platform={platform} width={width} gap={4} style={{ background: M.surface, padding: '16px 0 20px', borderRadius: 28 }}>
      {title && (
        <Row gap={16} style={{ height: 48, padding: '0 16px' }}>
          <Ic name="ArrowLeft" size={22} color={M.onSurface} />
          <Tx size={22} color={M.onSurface}>
            {title}
          </Tx>
        </Row>
      )}
      {subtitle && (
        <Tx size={14} color={M.onVar} wrap lh="20px" ls="0.25px" style={{ padding: '4px 24px 8px' }}>
          {subtitle}
        </Tx>
      )}
      {pipes(spec, 'fields').map((f) => {
        const [l, v] = pair(f);
        return (
          <Col key={l} style={{ padding: '8px 24px' }}>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', height: 56, padding: '0 16px', borderRadius: 4, boxShadow: `inset 0 0 0 1px ${M.outline}` }}>
              <Tx size={16} color={M.onSurface} ls="0.5px">
                {v}
              </Tx>
              <span style={{ position: 'absolute', top: -9, left: 12, padding: '0 4px', background: M.surface, display: 'flex' }}>
                <Tx size={12} color={M.onVar} ls="0.4px">
                  {l}
                </Tx>
              </span>
            </div>
          </Col>
        );
      })}
      <Col style={{ padding: '4px 0' }}>
        {labels.map((l, i) => (
          <Row key={l} m="row" gap={gap + 8} align={descs[i] ? 'flex-start' : 'center'} style={{ minHeight: descs[i] ? 72 : 48, padding: `${descs[i] ? 12 : 0}px 24px 0 ${24 + 11}px` }}>
            <span style={{ display: 'flex', paddingTop: descs[i] ? 2 : 0 }}>
              <CheckBox state={st(i)} spec={spec} platform={platform} focus={i === focusI} error={i === errorI} />
            </span>
            <Col gap={2} style={{ flex: 1 }}>
              <LinkText text={l} size={fs} color={i === errorI ? M.error : M.onSurface} link={i === errorI ? M.error : accent} ls="0.5px" />
              {descs[i] && (
                <Tx size={14} color={M.onVar} wrap lh="20px" ls="0.25px">
                  {descs[i]}
                </Tx>
              )}
            </Col>
          </Row>
        ))}
        {error && (
          <Row gap={6} style={{ padding: '0 24px 0 74px' }}>
            <Tx size={12} color={M.error} ls="0.4px">
              {error}
            </Tx>
          </Row>
        )}
      </Col>
      {action && (
        <Row justify="flex-end" style={{ padding: '12px 24px 0' }}>
          <Btn label={action} h={40} px={24} r={20} fs={14} fw={500} ls={0.1} bg={accent} fg="#fff" />
        </Row>
      )}
    </Root>
  );
}

/* ------------------------------------------------------------------ */
/* Segmented control / tabs                                            */
/* ------------------------------------------------------------------ */

function SegControl({ spec, platform }: { spec: ComponentSpec; platform: Platform }) {
  const items = list(spec, 'items');
  const counts = list(spec, 'counts');
  const icons = list(spec, 'icons');
  const sel = num(spec, 'selected', 0);
  const style = str(spec, 'style', 'segmented');
  const accent = str(spec, 'accent', platform === 'ios' ? I.blue : platform === 'android' ? M.primary : '#3b5bdb');
  const h = num(spec, 'height', style === 'tabs' ? 40 : 32);
  const fill = bool(spec, 'fill');
  const badge = num(spec, 'badgeIndex', -1);
  const ink = platform === 'ios' ? I.label : platform === 'android' ? M.onSurface : W.ink;
  const sub = platform === 'ios' ? I.sub : platform === 'android' ? M.onVar : W.sub;

  if (style === 'tabs')
    return (
      <Row m="tabs" gap={fill ? 0 : num(spec, 'gap', 20)} align="stretch" style={{ boxShadow: `inset 0 -1px 0 ${platform === 'ios' ? I.sep : W.line}`, alignSelf: 'stretch' }}>
        {items.map((t, i) => {
          const on = i === sel;
          return (
            <Row key={t} m={on ? 'tab' : undefined} gap={6} justify="center" style={{ height: h, flex: fill ? 1 : undefined, boxShadow: on ? `inset 0 -2px 0 ${accent}` : undefined }}>
              {icons[i] && <Ic name={icons[i]} size={15} color={on ? ink : sub} sw={2} />}
              <Tx size={platform === 'ios' ? 15 : 13.5} weight={on ? 600 : 500} color={on ? ink : sub} ls={platform === 'web' ? '-0.008em' : '-0.2px'}>
                {t}
              </Tx>
              {counts[i] && (
                <span style={{ display: 'flex', alignItems: 'center', height: 18, padding: '0 6px', borderRadius: 9, background: on ? alpha(accent, 0.1) : 'rgba(16,24,40,0.05)' }}>
                  <Tx size={11.5} weight={600} color={on ? accent : sub}>
                    {counts[i]}
                  </Tx>
                </span>
              )}
            </Row>
          );
        })}
      </Row>
    );

  if (style === 'm3-tabs')
    return (
      <Row m="tabs" align="stretch" style={{ boxShadow: `inset 0 -1px 0 ${M.outlineVar}`, alignSelf: 'stretch' }}>
        {items.map((t, i) => {
          const on = i === sel;
          return (
            <Col key={t} m={on ? 'tab' : undefined} align="center" justify="flex-end" gap={icons[i] ? 4 : 0} style={{ flex: 1, height: icons.length ? 64 : 48 }}>
              {icons[i] && (
                <span style={{ display: 'flex', position: 'relative' }}>
                  <Ic name={icons[i]} size={22} box={24} color={on ? accent : M.onVar} fill={on ? alpha(accent, 0.0001) : undefined} sw={on ? 2.2 : 1.8} />
                  {i === badge && (
                    <span style={{ position: 'absolute', top: -4, right: -10, display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 16, height: 16, padding: '0 4px', borderRadius: 8, background: M.error, boxSizing: 'border-box' }}>
                      <Tx size={11} weight={500} color="#fff">
                        {str(spec, 'badge', '3')}
                      </Tx>
                    </span>
                  )}
                </span>
              )}
              <Col align="center" gap={icons.length ? 6 : 12}>
                <Tx size={14} weight={500} color={on ? accent : M.onVar} ls="0.1px">
                  {t}
                </Tx>
                <span style={{ width: on ? Math.max(24, t.length * 8) : 0, height: 3, borderRadius: '3px 3px 0 0', background: on ? accent : 'transparent' }} />
              </Col>
            </Col>
          );
        })}
      </Row>
    );

  if (style === 'pills' || style === 'chips' || style === 'glass-pills') {
    const m3 = style === 'chips';
    const glass = style === 'glass-pills';
    return (
      <Row m="pills" gap={8} style={{ flexWrap: 'nowrap' }}>
        {items.map((t, i) => {
          const on = i === sel;
          const bg = m3 ? (on ? M.sec : 'transparent') : glass ? (on ? I.label : 'rgba(118,118,128,0.12)') : on ? str(spec, 'selectedBg', W.ink) : '#fff';
          const fg = m3 ? (on ? M.onSec : M.onVar) : glass ? (on ? '#fff' : I.label) : on ? '#fff' : W.ink2;
          return (
            <Row
              key={t}
              m={on ? 'pill' : undefined}
              gap={6}
              style={{
                height: h,
                padding: m3 ? `0 ${on ? 12 : 16}px 0 ${on ? 8 : 16}px` : `0 ${counts.length ? 10 : 14}px 0 ${icons[i] ? 10 : 14}px`,
                borderRadius: m3 ? 8 : h / 2,
                background: bg,
                boxShadow: m3 ? (on ? undefined : `inset 0 0 0 1px ${M.outlineVar}`) : glass ? undefined : on ? SHADOW.lift : RAISED,
                flexShrink: 0,
              }}
            >
              {m3 && on && <Ic name="Check" size={18} color={M.onSec} sw={2.2} />}
              {icons[i] && <Ic name={icons[i]} size={14} color={fg} sw={2} />}
              <Tx size={m3 ? 14 : glass ? 15 : 13} weight={m3 ? 500 : glass ? (on ? 600 : 500) : 500} color={fg} ls={m3 ? '0.1px' : glass ? '-0.24px' : '-0.006em'}>
                {t}
              </Tx>
              {counts[i] && (
                <Tx size={12} weight={500} color={on ? 'rgba(255,255,255,0.6)' : W.faint}>
                  {counts[i]}
                </Tx>
              )}
            </Row>
          );
        })}
        {str(spec, 'addLabel') && (
          <Row gap={6} style={{ height: h, padding: '0 12px', borderRadius: h / 2, boxShadow: `inset 0 0 0 1px ${W.line2}`, border: 'none', backgroundImage: 'none', outline: `1px dashed ${W.line2}`, outlineOffset: -1 }}>
            <Ic name="Plus" size={14} color={W.sub} sw={2} />
            <Tx size={13} weight={500} color={W.sub}>
              {str(spec, 'addLabel')}
            </Tx>
          </Row>
        )}
      </Row>
    );
  }

  if (style === 'outlined')
    return (
      <Row m="segmented" style={{ height: h, borderRadius: h / 2, boxShadow: `inset 0 0 0 1px ${M.outline}`, overflow: 'hidden', alignSelf: 'stretch' }}>
        {items.map((t, i) => {
          const on = i === sel;
          return (
            <Row key={t} m={on ? 'segment' : undefined} gap={8} justify="center" style={{ flex: 1, alignSelf: 'stretch', background: on ? str(spec, 'selectedBg', M.sec) : 'transparent', boxShadow: i ? `inset 1px 0 0 ${M.outline}` : undefined }}>
              {on && <Ic name="Check" size={18} color={M.onSec} sw={2.2} />}
              {!on && icons[i] && <Ic name={icons[i]} size={18} color={M.onSurface} />}
              <Tx size={14} weight={500} color={on ? M.onSec : M.onSurface} ls="0.1px">
                {t}
              </Tx>
            </Row>
          );
        })}
      </Row>
    );

  // segmented track (web / iOS; iOS 26 glass = fully rounded)
  const glass = style === 'glass';
  const r = glass ? h / 2 : num(spec, 'radius', platform === 'ios' ? 9 : 8);
  return (
    <Row
      m="segmented"
      style={{
        height: h,
        padding: 2,
        boxSizing: 'border-box',
        borderRadius: r,
        alignSelf: fill || num(spec, 'controlWidth') ? undefined : 'stretch',
        width: num(spec, 'controlWidth') || undefined,
        background: str(spec, 'track', platform === 'web' ? '#f1f1f3' : 'rgba(118,118,128,0.12)'),
        boxShadow: platform === 'web' ? `inset 0 0 0 1px ${W.line}` : glass ? 'inset 0 0 0 0.5px rgba(0,0,0,0.04)' : undefined,
      }}
    >
      {items.map((t, i) => {
        const on = i === sel;
        const sepVisible = platform === 'ios' && !glass && i > 0 && i !== sel && i - 1 !== sel;
        return (
          <Row key={t} m={on ? 'segment' : undefined} gap={6} justify="center" style={{ flex: 1, alignSelf: 'stretch', padding: '0 12px', borderRadius: r - 2, background: on ? '#fff' : 'transparent', boxShadow: on ? (platform === 'web' ? '0 0 0 1px rgba(16,24,40,0.08), 0 1px 2px rgba(16,24,40,0.08)' : '0 3px 8px rgba(0,0,0,0.12), 0 3px 1px rgba(0,0,0,0.04)') : sepVisible ? 'inset 1px 0 0 rgba(60,60,67,0.18)' : undefined }}>
            {icons[i] && <Ic name={icons[i]} size={14} color={on ? ink : sub} sw={2} />}
            <Tx size={platform === 'web' ? 13 : 13} weight={on ? 600 : 500} color={on ? ink : platform === 'web' ? W.sub : ink} ls={platform === 'web' ? '-0.006em' : '-0.08px'}>
              {t}
            </Tx>
          </Row>
        );
      })}
    </Row>
  );
}

export function SegmentedView({ spec, platform }: RenderProps) {
  const frame = str(spec, 'frame', 'none');
  const width = num(spec, 'width', 380);
  const title = str(spec, 'title');
  const subtitle = str(spec, 'subtitle');
  const accent = str(spec, 'accent', '#3b5bdb');
  const control = <SegControl spec={spec} platform={platform} />;
  const rows = pipes(spec, 'rows').map((r) => r.split('::').map((x) => x.trim()));

  if (frame === 'page')
    return (
      <WebCard width={width} pad={0} gap={0}>
        <Col gap={14} style={{ padding: '18px 20px 0' }}>
          <Row gap={10}>
            <Tx size={18} weight={600} color={W.ink} ls="-0.02em" style={{ flex: 1 }}>
              {title}
            </Tx>
            <Btn m="secondary" label="Export" icon="Download" iconSize={13} h={30} px={10} r={7} fs={12.5} fw={500} bg="#fff" fg={W.ink2} shadow={RAISED} gap={6} />
            <Btn label="New order" icon="Plus" iconSize={13} h={30} px={10} r={7} fs={12.5} fw={500} bg={W.ink} fg="#fff" shadow={SHADOW.lift} gap={6} />
          </Row>
          {control}
        </Col>
        {rows.map(([a, b, c, d], i) => (
          <Row key={a} gap={12} style={{ height: 46, padding: '0 20px', boxShadow: i < rows.length - 1 ? `inset 0 -1px 0 ${W.line}` : undefined }}>
            <Tx size={13} weight={500} color={W.ink} style={{ width: 64 }}>
              {a}
            </Tx>
            <Tx size={13} color={W.sub} style={{ flex: 1 }}>
              {b}
            </Tx>
            <Row gap={5} style={{ height: 20, padding: '0 7px', borderRadius: 10, background: '#fff7ed', boxShadow: 'inset 0 0 0 1px #fed7aa' }}>
              <span style={{ width: 6, height: 6, borderRadius: 3, background: '#f97316' }} />
              <Tx size={11.5} weight={500} color="#c2410c">
                {d}
              </Tx>
            </Row>
            <Tx size={13} weight={500} color={W.ink} style={{ width: 70, textAlign: 'right' }}>
              {c}
            </Tx>
          </Row>
        ))}
      </WebCard>
    );

  if (frame === 'card') {
    const bars = list(spec, 'bars').map(Number);
    const max = Math.max(...bars, 1);
    return (
      <WebCard width={width} gap={18}>
        <Row align="flex-start" gap={12}>
          <Col gap={4} style={{ flex: 1 }}>
            <Tx size={13} weight={500} color={W.sub}>
              {title}
            </Tx>
            <Row gap={8} align="baseline">
              <Tx size={24} weight={600} color={W.ink} ls="-0.025em">
                {subtitle}
              </Tx>
              <Tx size={12.5} weight={500} color={W.ok}>
                {str(spec, 'delta')}
              </Tx>
            </Row>
          </Col>
          {control}
        </Row>
        <Row gap={6} align="flex-end" style={{ height: 96 }}>
          {bars.map((v, i) => (
            <span key={i} style={{ flex: 1, height: `${(v / max) * 100}%`, borderRadius: 4, background: i === bars.length - 1 ? accent : alpha(accent, 0.16) }} />
          ))}
        </Row>
      </WebCard>
    );
  }

  if (frame === 'toolbar')
    return (
      <Root platform={platform} width={width} gap={14} style={{ background: W.wash, padding: 16, borderRadius: 14, boxShadow: `inset 0 0 0 1px ${W.line}` }}>
        <Row gap={8}>
          <Tx size={15} weight={600} color={W.ink} ls="-0.012em" style={{ flex: 1 }}>
            {title}
          </Tx>
          <Tx size={12.5} color={W.faint}>
            {subtitle}
          </Tx>
        </Row>
        {control}
      </Root>
    );

  if (frame === 'ios-nav')
    return (
      <Root platform={platform} width={width} gap={14} style={{ background: '#fff', padding: '18px 16px 16px', borderRadius: 28 }}>
        <Tx size={34} weight={700} color={I.label} ls="0.4px">
          {title}
        </Tx>
        {control}
        <Row gap={10} style={{ paddingTop: 4 }}>
          {rows.map(([a, b, c]) => (
            <Col key={a} gap={4} style={{ flex: 1, padding: 12, borderRadius: 16, background: I.bg }}>
              <Tx size={13} weight={600} color={c || I.blue} ls="-0.08px">
                {a}
              </Tx>
              <Tx size={22} weight={700} color={I.label} ls="0.35px">
                {b}
              </Tx>
            </Col>
          ))}
        </Row>
      </Root>
    );

  if (frame === 'ios-profile')
    return (
      <Root platform={platform} width={width} gap={14} style={{ background: '#fff', padding: '20px 0 0', borderRadius: 28, overflow: 'hidden' }}>
        <Row gap={14} style={{ padding: '0 16px' }}>
          <span style={{ width: 64, height: 64, borderRadius: 32, background: 'linear-gradient(135deg,#ffd36e,#ff7aa8 50%,#6c8cff)', flexShrink: 0 }} />
          <Col gap={2} style={{ flex: 1 }}>
            <Tx size={20} weight={700} color={I.label} ls="0.38px">
              {title}
            </Tx>
            <Tx size={15} color={I.sub} ls="-0.24px">
              {subtitle}
            </Tx>
          </Col>
        </Row>
        <Row gap={20} style={{ padding: '0 16px' }}>
          {rows.map(([a, b]) => (
            <Row key={a} gap={4}>
              <Tx size={15} weight={600} color={I.label}>
                {a}
              </Tx>
              <Tx size={15} color={I.sub}>
                {b}
              </Tx>
            </Row>
          ))}
        </Row>
        {control}
        <Row gap={2} style={{ marginTop: -14 + 2 }}>
          {['#fde68a', '#bae6fd', '#fbcfe8'].map((c) => (
            <span key={c} style={{ flex: 1, height: 116, background: `linear-gradient(160deg, ${c}, ${alpha('#6c8cff', 0.35)})` }} />
          ))}
        </Row>
      </Root>
    );

  if (frame === 'ios-search')
    return (
      <Root platform={platform} width={width} gap={12} style={{ background: '#fff', padding: '18px 16px 18px', borderRadius: 28 }}>
        <Row gap={8} style={{ height: 40, padding: '0 12px', borderRadius: 20, background: 'rgba(118,118,128,0.12)' }}>
          <Ic name="Search" size={17} color={I.sub} sw={2.2} />
          <Tx size={17} color={I.label} ls="-0.4px" style={{ flex: 1 }}>
            {title}
          </Tx>
          <Ic name="CircleX" size={17} color="#fff" fill="rgba(60,60,67,0.3)" sw={2} />
        </Row>
        {control}
        <Col>
          {rows.map(([a, b], i) => (
            <Row key={a} gap={12} style={{ padding: '10px 0', boxShadow: i < rows.length - 1 ? `inset 0 -0.5px 0 ${I.sep}` : undefined }}>
              <Av t={a.split(' ').map((w) => w[0]).join('')} size={40} bg={['#ffd8e4', '#d3e3fd', '#c4eed0'][i % 3]} fg={['#633b48', '#0b57d0', '#0f5223'][i % 3]} />
              <Col gap={1} style={{ flex: 1 }}>
                <Tx size={17} weight={600} color={I.label} ls="-0.4px">
                  {a}
                </Tx>
                <Tx size={15} color={I.sub} ls="-0.24px">
                  {b}
                </Tx>
              </Col>
            </Row>
          ))}
        </Col>
      </Root>
    );

  if (frame === 'm3-card')
    return (
      <Root platform={platform} width={width} gap={16} style={{ background: M.surface, padding: 20, borderRadius: 28 }}>
        <Row gap={16} style={{ height: 40 }}>
          <Ic name="Menu" size={22} color={M.onSurface} />
          <Tx size={22} color={M.onSurface} style={{ flex: 1 }}>
            {title}
          </Tx>
          <Ic name="CalendarCheck" size={22} color={M.onVar} />
        </Row>
        {control}
        <Col gap={8}>
          {rows.map(([a, b, c], i) => (
            <Row key={a} gap={12} style={{ padding: '12px 16px', borderRadius: 16, background: i === 0 ? M.primCont : M.sc }}>
              <span style={{ width: 4, alignSelf: 'stretch', borderRadius: 2, background: i === 0 ? M.primary : M.outline }} />
              <Col gap={2} style={{ flex: 1 }}>
                <Tx size={16} weight={500} color={i === 0 ? M.onPrimCont : M.onSurface} ls="0.15px">
                  {a}
                </Tx>
                <Tx size={14} color={M.onVar} ls="0.25px">
                  {b}
                </Tx>
              </Col>
              <Tx size={12} weight={500} color={M.onVar}>
                {c}
              </Tx>
            </Row>
          ))}
        </Col>
      </Root>
    );

  if (frame === 'm3-appbar')
    return (
      <Root platform={platform} width={width} style={{ background: M.surface, borderRadius: 28, overflow: 'hidden', paddingBottom: 8 }}>
        <Row gap={16} style={{ height: 64, padding: '0 16px' }}>
          <Tx size={22} color={M.onSurface} style={{ flex: 1 }}>
            {title}
          </Tx>
          <Ic name="Search" size={22} color={M.onVar} />
          <Ic name="EllipsisVertical" size={22} color={M.onVar} />
        </Row>
        {control}
        <Col>
          {rows.map(([a, b, c], i) => (
            <Row key={a} gap={16} style={{ padding: '12px 16px' }}>
              <Av t={a.slice(0, 1)} size={40} bg={['#ffd8e4', '#c4eed0', '#d3e3fd'][i % 3]} fg={['#633b48', '#0f5223', '#0b57d0'][i % 3]} />
              <Col gap={2} style={{ flex: 1 }}>
                <Tx size={16} weight={500} color={M.onSurface} ls="0.15px">
                  {a}
                </Tx>
                <Tx size={14} color={M.onVar} ls="0.25px">
                  {b}
                </Tx>
              </Col>
              <Tx size={12} color={M.onVar}>
                {c}
              </Tx>
            </Row>
          ))}
        </Col>
      </Root>
    );

  if (frame === 'm3-search')
    return (
      <Root platform={platform} width={width} gap={12} style={{ background: M.surface, padding: 16, borderRadius: 28 }}>
        <Row gap={12} style={{ height: 56, padding: '0 16px', borderRadius: 28, background: M.sch }}>
          <Ic name="Search" size={22} color={M.onSurface} />
          <Tx size={16} color={M.onSurface} ls="0.5px" style={{ flex: 1 }}>
            {title}
          </Tx>
          <Av t="AR" size={30} bg={M.primary} fg="#fff" />
        </Row>
        {control}
        <Col gap={2} style={{ paddingTop: 4 }}>
          {rows.map(([a, b, c], i) => (
            <Row key={a} gap={14} style={{ padding: 12, borderRadius: i === 0 ? '16px 16px 4px 4px' : i === rows.length - 1 ? '4px 4px 16px 16px' : 4, background: M.sc }}>
              <span style={{ width: 48, height: 48, borderRadius: 12, background: ['linear-gradient(135deg,#ffdcc1,#ffb68a)', 'linear-gradient(135deg,#c4eed0,#7fd49b)', 'linear-gradient(135deg,#d3e3fd,#8ab4f8)'][i % 3], flexShrink: 0 }} />
              <Col gap={2} style={{ flex: 1 }}>
                <Tx size={16} color={M.onSurface} ls="0.15px">
                  {a}
                </Tx>
                <Tx size={14} color={M.onVar} ls="0.25px">
                  {b}
                </Tx>
              </Col>
              <Tx size={12} weight={500} color={M.onVar}>
                {c}
              </Tx>
            </Row>
          ))}
        </Col>
      </Root>
    );

  return (
    <Root platform={platform} width={width}>
      {control}
    </Root>
  );
}

/* ------------------------------------------------------------------ */
/* Search                                                              */
/* ------------------------------------------------------------------ */

/** Suggestion text with the typed query in regular weight and the completion emphasised (or vice versa). */
function Hi({ text, q, size, color, strong, ls, matchBold }: { text: string; q: string; size: number; color: string; strong: string; ls?: string; matchBold?: boolean }) {
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i < 0)
    return (
      <Tx size={size} color={color} ls={ls}>
        {text}
      </Tx>
    );
  const segs = [text.slice(0, i), text.slice(i, i + q.length), text.slice(i + q.length)];
  return (
    <span style={{ display: 'flex', whiteSpace: 'pre', fontSize: size, letterSpacing: ls, color, lineHeight: `${Math.round(size * 1.35)}px` }}>
      {segs.map((s, k) =>
        s ? (
          <span key={k} style={{ fontWeight: (k === 1) === !!matchBold ? 600 : 400, color: (k === 1) === !!matchBold ? strong : color }}>
            {s}
          </span>
        ) : null,
      )}
    </span>
  );
}

/** `label::icon::meta` entries with optional `@Section` headers (an entry that starts with @). */
function entries(spec: ComponentSpec) {
  return pipes(spec, 'suggestions').map((e) => {
    if (e.startsWith('@')) return { section: e.slice(1) };
    const [label, icon = '', meta = ''] = e.split('::').map((x) => x.trim());
    return { label, icon, meta };
  });
}

export function SearchView({ spec, platform }: RenderProps) {
  const style = str(spec, 'style', 'field');
  const width = num(spec, 'width', 380);
  const value = str(spec, 'value');
  const ph = str(spec, 'placeholder', 'Search');
  const accent = str(spec, 'accent', platform === 'ios' ? I.blue : platform === 'android' ? M.primary : '#4f46e5');
  const title = str(spec, 'title');
  const items = entries(spec);
  const hl = num(spec, 'highlight', 0);
  const rows = pipes(spec, 'rows').map((r) => r.split('::').map((x) => x.trim()));

  /* Web · ⌘K command palette with an AI row */
  if (style === 'command') {
    let n = -1;
    return (
      <Root platform={platform} width={width} style={{ background: '#fff', borderRadius: 14, boxShadow: POP, overflow: 'hidden' }}>
        <Row m="field" gap={10} style={{ height: 52, padding: '0 16px', boxShadow: `inset 0 -1px 0 ${W.line}` }}>
          <Ic name="Search" size={17} color={W.sub} sw={2} />
          <Row gap={1} style={{ flex: 1 }}>
            <Tx size={15} color={value ? W.ink : W.faint} ls="-0.01em">
              {value || ph}
            </Tx>
            <Caret h={18} color={accent} />
          </Row>
          <Kbd k={str(spec, 'shortcut', 'esc')} />
        </Row>
        <Col style={{ padding: 6 }}>
          {items.map((it, k) => {
            if ('section' in it)
              return (
                <Tx key={k} size={11.5} weight={500} color={W.faint} style={{ padding: '10px 10px 6px' }}>
                  {it.section}
                </Tx>
              );
            n += 1;
            const on = n === hl;
            const ai = it.icon === 'Sparkles';
            return (
              <Row key={k} gap={10} style={{ height: 40, padding: '0 10px', borderRadius: 8, background: on ? 'rgba(16,24,40,0.05)' : undefined }}>
                {ai ? (
                  <span style={{ display: 'flex', width: 22, height: 22, borderRadius: 6, alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg,#8b5cf6,#ec4899 60%,#f59e0b)', color: '#fff', flexShrink: 0 }}>
                    <Icon name="Sparkles" size={13} strokeWidth={2.2} />
                  </span>
                ) : (
                  <Ic name={it.icon || 'FileText'} size={16} box={22} color={W.sub} sw={1.9} />
                )}
                <span style={{ display: 'flex', flex: 1, minWidth: 0 }}>
                  <Hi text={it.label} q={ai ? '' : value} size={13.5} color={W.ink2} strong={W.ink} ls="-0.008em" matchBold />
                </span>
                {it.meta && (on ? <Kbd k={it.meta} /> : <Tx size={12} color={W.faint}>{it.meta}</Tx>)}
              </Row>
            );
          })}
        </Col>
        <Row gap={14} style={{ height: 38, padding: '0 14px', background: W.panel, boxShadow: `inset 0 1px 0 ${W.line}` }}>
          <Row gap={6} style={{ flex: 1 }}>
            <Ic name="Orbit" size={14} color={W.sub} />
            <Tx size={12} weight={500} color={W.sub}>
              {title}
            </Tx>
          </Row>
          {[
            ['↑↓', 'Navigate'],
            ['↵', 'Open'],
          ].map(([k, l]) => (
            <Row key={l} gap={6}>
              <Kbd k={k} size={10.5} />
              <Tx size={12} color={W.faint}>
                {l}
              </Tx>
            </Row>
          ))}
        </Row>
      </Root>
    );
  }

  /* Web · focused field with grouped suggestions */
  if (style === 'field' && platform === 'web' && !bool(spec, 'filter')) {
    let n = -1;
    return (
      <Root platform={platform} width={width} gap={8}>
        <Row m="field" gap={10} style={{ height: num(spec, 'height', 40), padding: '0 10px 0 12px', borderRadius: num(spec, 'radius', 10), background: '#fff', boxShadow: fieldShadow(value ? 'focus' : 'idle', accent) }}>
          <Ic name="Search" size={16} color={value ? W.ink2 : W.faint} sw={2} />
          <Row gap={1} style={{ flex: 1 }}>
            <Tx size={14} color={value ? W.ink : W.faint} ls="-0.006em">
              {value || ph}
            </Tx>
            {value && <Caret h={18} color={accent} />}
          </Row>
          {value && <Ic name="CircleX" size={16} color="#fff" fill={W.faint} sw={2} />}
          {str(spec, 'shortcut') && <Kbd k={str(spec, 'shortcut')} />}
        </Row>
        {items.length > 0 && (
          <Col m="suggestions" style={{ padding: 6, borderRadius: 12, background: '#fff', boxShadow: POP }}>
            {items.map((it, k) => {
              if ('section' in it)
                return (
                  <Tx key={k} size={11.5} weight={500} color={W.faint} style={{ padding: '8px 10px 4px' }}>
                    {it.section}
                  </Tx>
                );
              n += 1;
              const on = n === hl;
              const [main, sub2] = it.label.split(' — ');
              return (
                <Row key={k} gap={10} style={{ minHeight: 36, padding: '6px 10px', borderRadius: 8, background: on ? alpha(accent, 0.07) : undefined }}>
                  <Ic name={it.icon || 'Clock'} size={15} box={18} color={on ? accent : W.faint} sw={2} />
                  <Col gap={1} style={{ flex: 1, minWidth: 0 }}>
                    <Hi text={main} q={value} size={13.5} color={W.ink2} strong={W.ink} ls="-0.006em" matchBold />
                    {sub2 && (
                      <Tx size={12} color={W.faint}>
                        {sub2}
                      </Tx>
                    )}
                  </Col>
                  {it.meta && (
                    <Tx size={12.5} weight={500} color={W.sub}>
                      {it.meta}
                    </Tx>
                  )}
                  {on && <Kbd k="↵" />}
                </Row>
              );
            })}
          </Col>
        )}
      </Root>
    );
  }

  /* Web / Android · search + filter toolbar */
  if (style === 'field' || style === 'docked') {
    const m3 = platform === 'android';
    const chips = pipes(spec, 'chips');
    const h = num(spec, 'height', m3 ? 56 : 36);
    const r = num(spec, 'radius', m3 ? 28 : 8);
    const fcount = str(spec, 'filterCount');
    return (
      <Root platform={platform} width={width} gap={12} style={m3 ? { background: M.surface, padding: 16, borderRadius: 28 } : { background: '#fff', padding: 16, borderRadius: 14, boxShadow: CARD }}>
        {title && !m3 && (
          <Row justify="space-between">
            <Tx size={15} weight={600} color={W.ink} ls="-0.012em">
              {title}
            </Tx>
            <Tx size={12.5} color={W.faint}>
              {str(spec, 'resultCount')}
            </Tx>
          </Row>
        )}
        <Row gap={8}>
          <Row m="field" gap={m3 ? 14 : 8} style={{ flex: 1, height: h, padding: `0 ${m3 ? 16 : 10}px`, borderRadius: r, background: m3 ? M.sch : '#fff', boxShadow: m3 ? undefined : fieldShadow('idle', accent) }}>
            <Ic name="Search" size={m3 ? 22 : 15} color={m3 ? M.onSurface : W.faint} sw={m3 ? 1.8 : 2} />
            <Tx size={m3 ? 16 : 13.5} color={value ? (m3 ? M.onSurface : W.ink) : m3 ? M.onVar : W.faint} ls={m3 ? '0.5px' : '-0.006em'} style={{ flex: 1 }}>
              {value || ph}
            </Tx>
            {!m3 && str(spec, 'shortcut') && <Kbd k={str(spec, 'shortcut')} />}
            {m3 && <Ic name="Mic" size={22} color={M.onVar} />}
          </Row>
          {bool(spec, 'filter') && (
            <span style={{ position: 'relative', display: 'flex' }}>
              {m3 ? (
                <span style={{ display: 'flex', width: h, height: h, borderRadius: 16, alignItems: 'center', justifyContent: 'center', background: M.sec, color: M.onSec }}>
                  <Icon name="SlidersHorizontal" size={22} strokeWidth={1.9} />
                </span>
              ) : (
                <Btn m="filter" label="Filter" icon="ListFilter" iconSize={14} h={h} px={11} r={r} fs={13} fw={500} bg="#fff" fg={W.ink2} shadow={RAISED} gap={6} />
              )}
              {fcount && (
                <span style={{ position: 'absolute', top: -6, right: -6, display: 'flex', minWidth: 18, height: 18, padding: '0 5px', boxSizing: 'border-box', borderRadius: 9, alignItems: 'center', justifyContent: 'center', background: m3 ? M.error : accent, boxShadow: '0 0 0 2px #fff' }}>
                  <Tx size={11} weight={600} color="#fff">
                    {fcount}
                  </Tx>
                </span>
              )}
            </span>
          )}
        </Row>
        {chips.length > 0 && (
          <Row gap={6} style={{ flexWrap: 'wrap' }}>
            {chips.map((c, i) =>
              m3 ? (
                <Row key={c} gap={8} style={{ height: 32, padding: i === 0 ? '0 16px 0 8px' : '0 16px', borderRadius: 8, background: i === 0 ? M.sec : 'transparent', boxShadow: i === 0 ? undefined : `inset 0 0 0 1px ${M.outlineVar}` }}>
                  {i === 0 && <Ic name="Check" size={18} color={M.onSec} sw={2.2} />}
                  <Tx size={14} weight={500} color={i === 0 ? M.onSec : M.onVar} ls="0.1px">
                    {c}
                  </Tx>
                </Row>
              ) : (
                <Row key={c} gap={6} style={{ height: 26, padding: '0 6px 0 10px', borderRadius: 7, background: alpha(accent, 0.07), boxShadow: `inset 0 0 0 1px ${alpha(accent, 0.18)}` }}>
                  <Tx size={12.5} weight={500} color={accent}>
                    {c}
                  </Tx>
                  <Ic name="X" size={12} color={accent} sw={2.2} />
                </Row>
              ),
            )}
            {!m3 && (
              <Tx size={12.5} weight={500} color={W.sub} style={{ padding: '0 6px' }}>
                Clear all
              </Tx>
            )}
          </Row>
        )}
        {rows.length > 0 && (
          <Col style={m3 ? {} : { margin: '0 -16px -16px', boxShadow: `inset 0 1px 0 ${W.line}` }}>
            {rows.map(([a, b, c, d], i) =>
              m3 ? (
                <Row key={a} gap={16} style={{ padding: '10px 4px' }}>
                  <Av t={a.split(' ').map((w) => w[0]).join('')} size={40} bg={['#ffd8e4', '#c4eed0', '#d3e3fd'][i % 3]} fg={['#633b48', '#0f5223', '#0b57d0'][i % 3]} />
                  <Col gap={2} style={{ flex: 1 }}>
                    <Tx size={16} color={M.onSurface} ls="0.15px">
                      {a}
                    </Tx>
                    <Tx size={14} color={M.onVar} ls="0.25px">
                      {b}
                    </Tx>
                  </Col>
                  <Ic name={c || 'Phone'} size={20} color={M.onVar} />
                </Row>
              ) : (
                <Row key={a} gap={12} style={{ height: 44, padding: '0 16px', boxShadow: i < rows.length - 1 ? `inset 0 -1px 0 ${W.line}` : undefined }}>
                  <Tx size={13} weight={500} color={W.ink} style={{ width: 64 }}>
                    {a}
                  </Tx>
                  <Tx size={13} color={W.sub} style={{ flex: 1 }}>
                    {b}
                  </Tx>
                  <Row gap={5} style={{ height: 20, padding: '0 7px', borderRadius: 10, background: '#fef3f2', boxShadow: 'inset 0 0 0 1px #fecdca' }}>
                    <span style={{ width: 6, height: 6, borderRadius: 3, background: W.err }} />
                    <Tx size={11.5} weight={500} color="#b42318">
                      {d}
                    </Tx>
                  </Row>
                  <Tx size={13} weight={500} color={W.ink} style={{ width: 72, textAlign: 'right' }}>
                    {c}
                  </Tx>
                </Row>
              ),
            )}
          </Col>
        )}
      </Root>
    );
  }

  /* iOS 26 · bottom Liquid Glass search */
  if (style === 'ios26')
    return (
      <Root platform={platform} width={width} style={{ background: '#fff', borderRadius: 36, overflow: 'hidden', height: num(spec, 'frameHeight', 440), position: 'relative' }}>
        <Tx size={34} weight={700} color={I.label} ls="0.4px" style={{ padding: '56px 20px 8px' }}>
          {title}
        </Tx>
        <Col style={{ padding: '0 0 0 20px' }}>
          {rows.map(([a, b, c], i) => (
            <Col key={a} gap={2} style={{ padding: '11px 20px 11px 0', boxShadow: `inset 0 -0.5px 0 ${I.sep}` }}>
              <Row justify="space-between">
                <Tx size={17} weight={600} color={I.label} ls="-0.4px">
                  {a}
                </Tx>
                <Tx size={15} color={I.sub}>
                  {c}
                </Tx>
              </Row>
              <Tx size={15} color={I.sub} ls="-0.24px" style={{ opacity: i > 2 ? 0.6 : 1 }}>
                {b}
              </Tx>
            </Col>
          ))}
        </Col>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 120, background: 'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.92) 55%, #fff 100%)' }} />
        <Row gap={10} style={{ position: 'absolute', left: 16, right: 16, bottom: 22 }}>
          <Row m="field" gap={8} style={{ flex: 1, height: 48, padding: '0 16px', borderRadius: 24, background: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(24px) saturate(180%)', boxShadow: `${GLASS_EDGE}, 0 0 0 0.5px rgba(0,0,0,0.08), 0 8px 24px -6px rgba(0,0,0,0.18)` }}>
            <Ic name="Search" size={18} color={I.label} sw={2.2} />
            <Tx size={17} color="rgba(60,60,67,0.6)" ls="-0.4px" style={{ flex: 1 }}>
              {ph}
            </Tx>
            <Ic name="Mic" size={18} color={I.label} sw={2} />
          </Row>
          <span style={{ display: 'flex', width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', color: accent, background: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(24px)', boxShadow: `${GLASS_EDGE}, 0 0 0 0.5px rgba(0,0,0,0.08), 0 8px 24px -6px rgba(0,0,0,0.18)` }}>
            <Icon name="SquarePen" size={20} strokeWidth={2} />
          </span>
        </Row>
      </Root>
    );

  /* iOS · active / scoped */
  if (style === 'ios') {
    const scopes = list(spec, 'scopes');
    const recent = pipes(spec, 'recent');
    return (
      <Root platform={platform} width={width} gap={14} style={{ background: '#fff', padding: '18px 16px 16px', borderRadius: 28 }}>
        <Row gap={10}>
          <Row m="field" gap={7} style={{ flex: 1, height: 38, padding: '0 10px', borderRadius: num(spec, 'radius', 19), background: 'rgba(118,118,128,0.12)' }}>
            <Ic name="Search" size={17} color={I.sub} sw={2.2} />
            <Row gap={1} style={{ flex: 1 }}>
              {!value && bool(spec, 'focused') && <Caret h={21} color={accent} />}
              <Tx size={17} color={value ? I.label : 'rgba(60,60,67,0.6)'} ls="-0.4px">
                {value || ph}
              </Tx>
              {value && <Caret h={21} color={accent} />}
            </Row>
            {value ? <Ic name="CircleX" size={17} color="#fff" fill="rgba(60,60,67,0.3)" sw={2} /> : <Ic name="Mic" size={17} color={I.sub} sw={2} />}
          </Row>
          {(value || bool(spec, 'focused')) && (
            <Tx size={17} color={accent} ls="-0.4px">
              Cancel
            </Tx>
          )}
        </Row>
        {scopes.length > 0 && <SegControl spec={{ items: str(spec, 'scopes'), selected: num(spec, 'scope', 0), style: 'segmented', height: 32 }} platform={platform} />}
        {str(spec, 'topHit') && (
          <Col gap={8}>
            <Tx size={20} weight={700} color={I.label} ls="0.38px">
              Top Hit
            </Tx>
            <Row gap={12} style={{ padding: 12, borderRadius: 18, background: I.bg }}>
              <span style={{ display: 'flex', width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg,#c08457,#6b3e1f)', color: '#fff', flexShrink: 0 }}>
                <Icon name="Coffee" size={24} strokeWidth={2} />
              </span>
              <Col gap={2} style={{ flex: 1 }}>
                <Tx size={17} weight={600} color={I.label} ls="-0.4px">
                  {pair(str(spec, 'topHit'))[0]}
                </Tx>
                <Tx size={15} color={I.sub} ls="-0.24px">
                  {pair(str(spec, 'topHit'))[1]}
                </Tx>
              </Col>
              <span style={{ display: 'flex', height: 30, padding: '0 14px', borderRadius: 15, alignItems: 'center', background: alpha(accent, 0.12) }}>
                <Tx size={15} weight={600} color={accent}>
                  Go
                </Tx>
              </span>
            </Row>
          </Col>
        )}
        {items.length > 0 && (
          <Col>
            {items.map((it, k) =>
              'section' in it ? (
                <Tx key={k} size={20} weight={700} color={I.label} ls="0.38px" style={{ padding: '4px 0 6px' }}>
                  {it.section}
                </Tx>
              ) : (
                <Row key={k} gap={12} style={{ height: 44, boxShadow: `inset 0 -0.5px 0 ${I.sep}` }}>
                  <Ic name={it.icon || 'Search'} size={17} color={I.sub} sw={2} />
                  <span style={{ display: 'flex', flex: 1 }}>
                    <Hi text={it.label} q={value} size={17} color={I.sub} strong={I.label} ls="-0.4px" />
                  </span>
                  <Ic name="ArrowUpLeft" size={17} color="rgba(60,60,67,0.3)" sw={2} />
                </Row>
              ),
            )}
          </Col>
        )}
        {recent.length > 0 && (
          <Col gap={10}>
            <Row justify="space-between">
              <Tx size={20} weight={700} color={I.label} ls="0.38px">
                Recent
              </Tx>
              <Tx size={15} color={accent}>
                Clear
              </Tx>
            </Row>
            <Row gap={8} style={{ flexWrap: 'wrap' }}>
              {recent.map((r) => (
                <Row key={r} gap={6} style={{ height: 34, padding: '0 14px 0 10px', borderRadius: 17, background: I.bg }}>
                  <Ic name="Clock" size={14} color={I.sub} sw={2} />
                  <Tx size={15} color={I.label} ls="-0.24px">
                    {r}
                  </Tx>
                </Row>
              ))}
            </Row>
          </Col>
        )}
      </Root>
    );
  }

  /* Android · expanded search view */
  if (style === 'm3-view')
    return (
      <Root platform={platform} width={width} style={{ background: M.sch, borderRadius: 28, overflow: 'hidden', paddingBottom: 8 }}>
        <Row m="field" gap={16} style={{ height: 72, padding: '0 16px' }}>
          <Ic name="ArrowLeft" size={22} color={M.onSurface} />
          <Row gap={1} style={{ flex: 1 }}>
            <Tx size={16} color={M.onSurface} ls="0.5px">
              {value || ph}
            </Tx>
            <Caret h={20} color={accent} />
          </Row>
          <Ic name="X" size={22} color={M.onVar} />
        </Row>
        <span style={{ height: 1, background: M.outline, opacity: 0.6 }} />
        <Col style={{ paddingTop: 8 }}>
          {items.map((it, k) =>
            'section' in it ? (
              <Tx key={k} size={14} weight={500} color={M.onVar} ls="0.1px" style={{ padding: '12px 16px 8px' }}>
                {it.section}
              </Tx>
            ) : (
              <Row key={k} gap={16} style={{ height: 56, padding: '0 16px' }}>
                <Ic name={it.icon || 'History'} size={22} box={24} color={M.onVar} />
                <Col gap={0} style={{ flex: 1 }}>
                  <Hi text={it.label} q={value} size={16} color={M.onVar} strong={M.onSurface} ls="0.5px" matchBold={false} />
                  {it.meta && (
                    <Tx size={14} color={M.onVar} ls="0.25px">
                      {it.meta}
                    </Tx>
                  )}
                </Col>
                <Ic name="ArrowUpLeft" size={22} color={M.onVar} />
              </Row>
            ),
          )}
        </Col>
      </Root>
    );

  /* Android · M3 search bar (Gmail) */
  return (
    <Root platform={platform} width={width} gap={8} style={{ background: M.surface, padding: '12px 16px 8px', borderRadius: 28 }}>
      <Row m="field" gap={16} style={{ height: 56, padding: '0 6px 0 18px', borderRadius: 28, background: M.sch }}>
        <Ic name="Menu" size={22} color={M.onSurface} />
        <Tx size={16} color={M.onVar} ls="0.5px" style={{ flex: 1 }}>
          {ph}
        </Tx>
        <span style={{ display: 'flex', position: 'relative' }}>
          <Av t={str(spec, 'avatar', 'AR')} size={32} bg="#7d5260" fg="#fff" />
        </span>
        <span style={{ width: 4 }} />
      </Row>
      <Tx size={14} weight={500} color={M.onVar} ls="0.1px" style={{ padding: '12px 4px 4px' }}>
        {title}
      </Tx>
      <Col>
        {rows.map(([a, b, c], i) => (
          <Row key={a} gap={14} align="flex-start" style={{ padding: '10px 4px' }}>
            <Av t={a.slice(0, 1)} size={40} bg={['#ffd8e4', '#c4eed0', '#d3e3fd'][i % 3]} fg={['#633b48', '#0f5223', '#0b57d0'][i % 3]} />
            <Col gap={2} style={{ flex: 1, minWidth: 0 }}>
              <Row justify="space-between">
                <Tx size={16} weight={i === 0 ? 600 : 400} color={M.onSurface} ls="0.15px">
                  {a}
                </Tx>
                <Tx size={12} weight={i === 0 ? 600 : 400} color={i === 0 ? M.onSurface : M.onVar}>
                  {c}
                </Tx>
              </Row>
              <Tx size={14} color={M.onVar} ls="0.25px" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {b}
              </Tx>
            </Col>
          </Row>
        ))}
      </Col>
    </Root>
  );
}
