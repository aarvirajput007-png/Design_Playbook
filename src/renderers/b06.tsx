/**
 * Batch 06 — data views: KPI card, line chart, bar chart, donut chart, sparkline row,
 * transaction row, balance card, budget progress, activity heatmap and leaderboard.
 * Every chart is hand-drawn SVG (nice ticks, gridlines, crosshair + tooltip). All products,
 * tickers, merchants and people are fictional.
 */
import { useId, type ComponentType, type CSSProperties, type ReactNode } from 'react';
import { PLATFORM_FONT } from '../lib/platform';
import type { ComponentSpec, Platform } from '../types';
import { Icon, alpha, bool, num, str, type RenderProps } from './util';

/* ------------------------------------------------------------------ */
/* Spec parsing                                                        */
/* ------------------------------------------------------------------ */

/** `|`-separated list that keeps empty entries so position i always belongs to item i. */
const pipes = (spec: ComponentSpec, key: string): string[] => {
  const raw = str(spec, key);
  return raw ? raw.split('|').map((s) => s.trim()) : [];
};
/** `a::b::c` record inside a pipe list. */
const parts = (s: string): string[] => s.split('::').map((x) => x.trim());
/** Number series written as `1,2,3` or `1 2 3`. */
const series = (raw: string): number[] =>
  raw
    .split(/[\s,]+/)
    .filter(Boolean)
    .map(Number)
    .filter((n) => !Number.isNaN(n));
const nums = (spec: ComponentSpec, key: string) => series(str(spec, key));

/* ------------------------------------------------------------------ */
/* Theme                                                               */
/* ------------------------------------------------------------------ */

type Mode = 'light' | 'dark' | 'glass' | 'glassdark';

interface Th {
  p: Platform;
  mode: Mode;
  dark: boolean;
  font: string;
  bg: string;
  card: string;
  ink: string;
  sub: string;
  faint: string;
  line: string;
  grid: string;
  accent: string;
  pos: string;
  neg: string;
  r: number;
  border: string;
  shadow: string;
  blur?: string;
  chip: string;
}

const AURORA_LIGHT =
  'radial-gradient(120% 80% at 10% 0%, #c7d2fe 0%, transparent 55%), radial-gradient(90% 70% at 100% 20%, #fbcfe8 0%, transparent 55%), radial-gradient(100% 80% at 50% 110%, #a5f3fc 0%, transparent 60%), #eef2ff';
const AURORA_DARK =
  'radial-gradient(90% 70% at 0% 0%, rgba(99,102,241,0.55) 0%, transparent 60%), radial-gradient(80% 60% at 100% 30%, rgba(236,72,153,0.35) 0%, transparent 60%), radial-gradient(90% 70% at 40% 120%, rgba(20,184,166,0.45) 0%, transparent 60%), #07080d';

function th(p: Platform, mode: Mode, accent?: string, bg?: string): Th {
  const font = PLATFORM_FONT[p];
  const dark = mode === 'dark' || mode === 'glassdark';
  const base = (() => {
    if (p === 'ios')
      return dark
        ? { bg: '#000', card: '#1c1c1e', ink: '#fff', sub: 'rgba(235,235,245,0.6)', faint: 'rgba(235,235,245,0.3)', line: 'rgba(84,84,88,0.65)', grid: 'rgba(84,84,88,0.45)', accent: '#0a84ff', pos: '#30d158', neg: '#ff453a', r: 12, chip: '#2c2c2e' }
        : { bg: '#f2f2f7', card: '#fff', ink: '#000', sub: 'rgba(60,60,67,0.6)', faint: 'rgba(60,60,67,0.3)', line: 'rgba(60,60,67,0.18)', grid: 'rgba(60,60,67,0.12)', accent: '#007aff', pos: '#34c759', neg: '#ff3b30', r: 12, chip: '#e9e9eb' };
    if (p === 'android')
      return dark
        ? { bg: '#141218', card: '#211f26', ink: '#e6e0e9', sub: '#cac4d0', faint: '#938f99', line: '#49454f', grid: '#36343b', accent: '#d0bcff', pos: '#7dd99a', neg: '#f2b8b5', r: 24, chip: '#4a4458' }
        : { bg: '#fef7ff', card: '#f3edf7', ink: '#1d1b20', sub: '#49454f', faint: '#79747e', line: '#cac4d0', grid: '#e6e0e9', accent: '#6750a4', pos: '#146c2e', neg: '#b3261e', r: 24, chip: '#e8def8' };
    return dark
      ? { bg: '#0b0d12', card: '#12151c', ink: '#f5f7fa', sub: '#98a2b3', faint: '#667085', line: 'rgba(255,255,255,0.08)', grid: 'rgba(255,255,255,0.06)', accent: '#6172f3', pos: '#32d583', neg: '#f97066', r: 14, chip: 'rgba(255,255,255,0.06)' }
      : { bg: '#f9fafb', card: '#fff', ink: '#101828', sub: '#667085', faint: '#98a2b3', line: '#eaecf0', grid: '#f2f4f7', accent: '#3b5bdb', pos: '#079455', neg: '#d92d20', r: 12, chip: '#f2f4f7' };
  })();
  const t: Th = {
    p,
    mode,
    dark,
    font,
    ...base,
    accent: accent || base.accent,
    border: p === 'web' ? `1px solid ${base.line}` : 'none',
    shadow: p === 'web' && !dark ? '0 1px 2px rgba(16,24,40,0.05)' : 'none',
  };
  if (mode === 'glass')
    Object.assign(t, {
      bg: bg || AURORA_LIGHT,
      card: 'rgba(255,255,255,0.58)',
      border: '1px solid rgba(255,255,255,0.7)',
      shadow: 'inset 0 1px 0 rgba(255,255,255,0.6), 0 12px 32px -12px rgba(31,41,95,0.28)',
      blur: 'blur(20px) saturate(180%)',
      line: 'rgba(60,60,67,0.14)',
      grid: 'rgba(60,60,67,0.1)',
      chip: 'rgba(255,255,255,0.6)',
      r: p === 'ios' ? 22 : p === 'android' ? 28 : 18,
    });
  if (mode === 'glassdark')
    Object.assign(t, {
      bg: bg || AURORA_DARK,
      card: 'rgba(22,24,32,0.55)',
      border: '1px solid rgba(255,255,255,0.12)',
      shadow: 'inset 0 1px 0 rgba(255,255,255,0.12), 0 20px 40px -16px rgba(0,0,0,0.6)',
      blur: 'blur(24px) saturate(160%)',
      line: 'rgba(255,255,255,0.1)',
      grid: 'rgba(255,255,255,0.07)',
      chip: 'rgba(255,255,255,0.08)',
      r: p === 'ios' ? 22 : p === 'android' ? 28 : 18,
    });
  if (bg && mode !== 'glass' && mode !== 'glassdark') t.bg = bg;
  return t;
}

const modeOf = (spec: ComponentSpec): Mode => {
  const m = str(spec, 'mode', 'light');
  return m === 'dark' || m === 'glass' || m === 'glassdark' ? m : 'light';
};
const themeOf = (spec: ComponentSpec, platform: Platform) => th(platform, modeOf(spec), str(spec, 'accent'), str(spec, 'bg'));

function Root({ t, w, children, pad = 16, style }: { t: Th; w: number; children: ReactNode; pad?: number; style?: CSSProperties }) {
  return (
    <div
      data-m-root
      style={{ width: w, fontFamily: t.font, background: t.bg, padding: pad, color: t.ink, boxSizing: 'border-box', fontVariantNumeric: 'tabular-nums', ...style }}
    >
      {children}
    </div>
  );
}

function cardStyle(t: Th, extra?: CSSProperties): CSSProperties {
  return {
    background: t.card,
    borderRadius: t.r,
    border: t.border,
    boxShadow: t.shadow,
    backdropFilter: t.blur,
    WebkitBackdropFilter: t.blur,
    boxSizing: 'border-box',
    minWidth: 0,
    ...extra,
  };
}

function Card({ t, children, pad = 16, style, m }: { t: Th; children: ReactNode; pad?: number; style?: CSSProperties; m?: string }) {
  return (
    <div data-m={m} style={cardStyle(t, { padding: pad, ...style })}>
      {children}
    </div>
  );
}

const ellipsis: CSSProperties = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 };

/** Delta pill: arrow + text, tinted by direction. `good` overrides colour (e.g. churn going down). */
function Delta({ t, text, up, good, solid, size = 12 }: { t: Th; text: string; up: boolean; good?: boolean; solid?: boolean; size?: number }) {
  const ok = good ?? up;
  const c = ok ? t.pos : t.neg;
  return (
    <span
      data-m="delta"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 2,
        padding: t.p === 'android' ? '3px 10px 3px 6px' : '2px 7px 2px 4px',
        borderRadius: 999,
        fontSize: size,
        fontWeight: 600,
        whiteSpace: 'nowrap',
        color: solid ? (t.dark ? '#000' : '#fff') : c,
        background: solid ? c : alpha(c.startsWith('#') ? c : '#12b76a', t.dark ? 0.18 : 0.1),
      }}
    >
      <Icon name={up ? 'ArrowUpRight' : 'ArrowDownRight'} size={size + 1} strokeWidth={2.4} />
      {text}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Chart primitives                                                    */
/* ------------------------------------------------------------------ */

type Pt = [number, number];

/** Map values to points inside a w×h box. */
function toPts(vals: number[], w: number, h: number, min: number, max: number, x0 = 0, y0 = 0): Pt[] {
  const n = Math.max(vals.length - 1, 1);
  const span = max - min || 1;
  return vals.map((v, i) => [x0 + (i / n) * w, y0 + h - ((v - min) / span) * h]);
}

/** Monotone-ish smoothing: Catmull-Rom → cubic Bézier with clamped control points. */
function smoothPath(pts: Pt[], tension = 0.18): string {
  if (pts.length < 2) return '';
  let d = `M${pts[0][0].toFixed(2)},${pts[0][1].toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const lo = Math.min(p1[1], p2[1]);
    const hi = Math.max(p1[1], p2[1]);
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) * tension, Math.min(hi, Math.max(lo, p1[1] + (p2[1] - p0[1]) * tension))];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) * tension, Math.min(hi, Math.max(lo, p2[1] - (p3[1] - p1[1]) * tension))];
    d += ` C${c1[0].toFixed(2)},${c1[1].toFixed(2)} ${c2[0].toFixed(2)},${c2[1].toFixed(2)} ${p2[0].toFixed(2)},${p2[1].toFixed(2)}`;
  }
  return d;
}
const linePath = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' ');

/** "Nice" axis ticks (1/2/2.5/5 × 10^n). */
function niceTicks(min: number, max: number, count = 4): number[] {
  const span = max - min || Math.abs(max) || 1;
  const raw = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const out: number[] = [];
  for (let v = lo; v <= hi + step / 1e6; v += step) out.push(+v.toFixed(6));
  return out;
}

function fmtTick(v: number, prefix = '', suffix = ''): string {
  const a = Math.abs(v);
  if (v === 0) return `${prefix}0`;
  const s = a >= 1e6 ? `${+(v / 1e6).toFixed(1)}M` : a >= 1e3 ? `${+(v / 1e3).toFixed(1)}k` : `${+v.toFixed(1)}`;
  return `${prefix}${s}${suffix}`;
}

/** Tiny area sparkline with gradient fill and end dot. */
function Spark({ data, w, h, color, fill = true, dot = true, sw = 1.75, baseline, smooth = true }: { data: number[]; w: number; h: number; color: string; fill?: boolean; dot?: boolean; sw?: number; baseline?: number; smooth?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '') + color.replace(/[^a-zA-Z0-9]/g, '');
  if (data.length < 2) return <svg width={w} height={h} />;
  const lo = Math.min(...data, baseline ?? Infinity);
  const hi = Math.max(...data, baseline ?? -Infinity);
  const pad = sw + (dot ? 2.5 : 0);
  const pts = toPts(data, w - pad * 2, h - pad * 2, lo, hi, pad, pad);
  const d = smooth ? smoothPath(pts) : linePath(pts);
  const last = pts[pts.length - 1];
  const by = baseline !== undefined ? toPts([baseline], 1, h - pad * 2, lo, hi, 0, pad)[0][1] : 0;
  return (
    <svg data-m="sparkline" width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block', overflow: 'visible', flexShrink: 0 }} aria-hidden>
      <defs>
        <linearGradient id={`sg${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity={0.28} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      {baseline !== undefined && <line x1={0} x2={w} y1={by} y2={by} stroke={color} strokeOpacity={0.45} strokeWidth={1} strokeDasharray="2 3" />}
      {fill && <path d={`${d} L${last[0]},${h} L${pts[0][0]},${h} Z`} fill={`url(#sg${id})`} />}
      <path d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
      {dot && <circle cx={last[0]} cy={last[1]} r={2.75} fill={color} stroke="#fff" strokeWidth={1.25} />}
    </svg>
  );
}

/** Mini bars (e.g. hourly energy in Health). */
function MiniBars({ data, w, h, color, muted, hi }: { data: number[]; w: number; h: number; color: string; muted: string; hi?: number }) {
  const max = Math.max(...data, 1);
  const gap = 2;
  const bw = (w - gap * (data.length - 1)) / data.length;
  return (
    <svg data-m="mini-bars" width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block', flexShrink: 0 }} aria-hidden>
      {data.map((v, i) => {
        const bh = Math.max(2, (v / max) * h);
        return <rect key={i} x={i * (bw + gap)} y={h - bh} width={bw} height={bh} rx={Math.min(bw / 2, 1.5)} fill={hi === undefined || i <= hi ? color : muted} />;
      })}
    </svg>
  );
}

interface LineProps {
  t: Th;
  data: number[];
  data2?: number[];
  w: number;
  h: number;
  color: string;
  color2?: string;
  xLabels?: string[];
  hover?: number;
  tip?: ReactNode;
  axis?: 'left' | 'right' | 'none';
  area?: boolean;
  baseline?: number;
  prefix?: string;
  suffix?: string;
  sw?: number;
  dots?: boolean;
  ticks?: number;
  /** dims the part of the line after `hover` (Robinhood scrub) */
  scrub?: boolean;
  zeroBase?: boolean;
}

/** Full line chart: nice y ticks, gridlines, x labels, area fill, crosshair + tooltip. */
function LinePlot({ t, data, data2, w, h, color, color2, xLabels = [], hover, tip, axis = 'left', area = true, baseline, prefix = '', suffix = '', sw = 2, dots, ticks = 4, scrub, zeroBase }: LineProps) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '') + color.replace(/[^a-zA-Z0-9]/g, '');
  const all = [...data, ...(data2 ?? []), ...(baseline !== undefined ? [baseline] : [])];
  const tk = niceTicks(zeroBase ? Math.min(0, ...all) : Math.min(...all), Math.max(...all), ticks);
  const lo = tk[0];
  const hi = tk[tk.length - 1];
  const axW = axis === 'none' ? 0 : 38;
  const xb = xLabels.length ? 20 : 4;
  const left = axis === 'left' ? axW : 2;
  const pw = w - axW - 4;
  const ph = h - xb - 6;
  const pts = toPts(data, pw, ph, lo, hi, left, 6);
  const pts2 = data2 ? toPts(data2, pw, ph, lo, hi, left, 6) : undefined;
  const d = smoothPath(pts);
  const yOf = (v: number) => 6 + ph - ((v - lo) / (hi - lo || 1)) * ph;
  const hp = hover !== undefined ? pts[Math.max(0, Math.min(pts.length - 1, hover))] : undefined;
  const tickFont = t.p === 'android' ? 11 : 11;
  return (
    <div data-m="chart" style={{ position: 'relative', width: w, height: h }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block', overflow: 'visible' }} role="img" aria-label="Line chart">
        <defs>
          <linearGradient id={`lg${id}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={color} stopOpacity={t.dark ? 0.32 : 0.2} />
            <stop offset="1" stopColor={color} stopOpacity={0} />
          </linearGradient>
          {scrub && hp && (
            <clipPath id={`cl${id}`}>
              <rect x={0} y={0} width={hp[0]} height={h} />
            </clipPath>
          )}
        </defs>
        {tk.map((v) => (
          <g key={v}>
            <line x1={left} x2={left + pw} y1={yOf(v)} y2={yOf(v)} stroke={t.grid} strokeWidth={1} strokeDasharray={t.p === 'ios' ? '2 3' : undefined} />
            {axis !== 'none' && (
              <text x={axis === 'left' ? left - 8 : left + pw + 6} y={yOf(v) + 3.5} fontSize={tickFont} fill={t.faint} textAnchor={axis === 'left' ? 'end' : 'start'}>
                {fmtTick(v, prefix, suffix)}
              </text>
            )}
          </g>
        ))}
        {xLabels.map((l, i) => (
          <text key={i} x={left + (xLabels.length === 1 ? 0 : (i / (xLabels.length - 1)) * pw)} y={h - 4} fontSize={tickFont} fill={t.faint} textAnchor={xLabels.length === data.length ? 'middle' : i === 0 ? 'start' : i === xLabels.length - 1 ? 'end' : 'middle'}>
            {l}
          </text>
        ))}
        {baseline !== undefined && <line x1={left} x2={left + pw} y1={yOf(baseline)} y2={yOf(baseline)} stroke={t.sub} strokeOpacity={0.6} strokeWidth={1} strokeDasharray="1.5 3.5" strokeLinecap="round" />}
        {pts2 && <path d={smoothPath(pts2)} fill="none" stroke={color2 ?? t.faint} strokeWidth={1.5} strokeDasharray={color2 ? undefined : '4 4'} strokeLinecap="round" />}
        {area && <path d={`${d} L${left + pw},${6 + ph} L${left},${6 + ph} Z`} fill={`url(#lg${id})`} />}
        {scrub && hp ? (
          <>
            <path d={d} fill="none" stroke={color} strokeOpacity={0.3} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />
            <path d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" clipPath={`url(#cl${id})`} />
          </>
        ) : (
          <path d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />
        )}
        {dots && pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={3} fill={t.card.startsWith('rgba') ? '#fff' : t.card} stroke={color} strokeWidth={1.75} />)}
        {hp && (
          <g data-m="crosshair">
            <line x1={hp[0]} x2={hp[0]} y1={2} y2={6 + ph} stroke={t.ink} strokeOpacity={0.35} strokeWidth={1} />
            <circle cx={hp[0]} cy={hp[1]} r={9} fill={color} fillOpacity={0.18} />
            <circle cx={hp[0]} cy={hp[1]} r={4.5} fill={color} stroke={t.dark ? '#000' : '#fff'} strokeWidth={2} />
          </g>
        )}
      </svg>
      {hp && tip && (
        <div
          data-m="tooltip"
          style={{
            position: 'absolute',
            top: hp[1] < 72 ? hp[1] + 14 : hp[1] - 64,
            left: Math.min(Math.max(hp[0] - 70, 0), w - 140),
            width: 140,
            boxSizing: 'border-box',
            padding: '8px 10px',
            borderRadius: t.p === 'android' ? 12 : 10,
            background: t.dark ? 'rgba(40,42,50,0.92)' : t.p === 'web' ? '#fff' : 'rgba(255,255,255,0.92)',
            border: t.dark ? '1px solid rgba(255,255,255,0.1)' : `1px solid ${t.p === 'web' ? '#eaecf0' : 'rgba(0,0,0,0.06)'}`,
            boxShadow: '0 8px 24px -8px rgba(16,24,40,0.25)',
            backdropFilter: 'blur(12px)',
            fontSize: 12,
            color: t.ink,
            pointerEvents: 'none',
          }}
        >
          {tip}
        </div>
      )}
    </div>
  );
}

/* ================================================================== */
/* 1. KPI card                                                         */
/* ================================================================== */

interface Tile {
  label: string;
  value: string;
  delta: string;
  up: boolean;
  good: boolean;
  data: number[];
  icon: string;
  color: string;
}
const tilesOf = (spec: ComponentSpec): Tile[] =>
  pipes(spec, 'tiles').map((row) => {
    const [label = '', value = '', delta = '', dir = 'up', good = '', data = '', icon = '', color = ''] = parts(row);
    const up = dir !== 'down';
    return { label, value, delta, up, good: good === 'good' ? true : good === 'bad' ? false : up, data: series(data), icon, color };
  });

/**
 * KPI card kinds: `web-stripe` single metric with area sparkline · `web-bento` bento grid of tiles ·
 * `web-glassdark` glass card on dark aurora · `ios-health` Health summary card with hourly bars ·
 * `ios-glass` Liquid Glass widgets · `ios-grouped` inset grouped highlights · `m3-card` tonal card ·
 * `m3-expressive` M3 Expressive bento · `m3-dark` dark tonal card.
 */
export function KpiCardR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'web-stripe');
  const t = themeOf(spec, platform);
  const w = num(spec, 'width', platform === 'web' ? 360 : 360);
  const label = str(spec, 'label', 'Gross volume');
  const value = str(spec, 'value', '$48,290.12');
  const delta = str(spec, 'delta', '12.4%');
  const up = str(spec, 'dir', 'up') !== 'down';
  const good = str(spec, 'good') === 'bad' ? false : str(spec, 'good') === 'good' ? true : up;
  const compare = str(spec, 'compare');
  const data = nums(spec, 'data');
  const tiles = tilesOf(spec);
  const from = str(spec, 'from');
  const to = str(spec, 'to');
  const col = good ? t.pos : t.neg;

  if (kind === 'web-bento' || kind === 'm3-expressive') {
    const exp = kind === 'm3-expressive';
    const [a, ...rest] = tiles;
    return (
      <Root t={t} w={w} pad={exp ? 12 : 16}>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: exp ? 8 : 12 }}>
          {a && (
            <div data-m="tile-hero" style={cardStyle(t, { gridColumn: '1 / 3', padding: exp ? 20 : 18, background: exp ? '#eaddff' : t.card, borderRadius: exp ? 28 : t.r })}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: exp ? 14 : 13, fontWeight: 500, color: exp ? '#21005d' : t.sub }}>
                {a.icon && <Icon name={a.icon} size={16} />}
                <span style={ellipsis}>{a.label}</span>
                <span style={{ marginLeft: 'auto' }}>
                  <Delta t={t} text={a.delta} up={a.up} good={a.good} />
                </span>
              </div>
              <div style={{ fontSize: exp ? 52 : 32, lineHeight: 1.05, fontWeight: exp ? 500 : 600, letterSpacing: exp ? -1.5 : -0.8, marginTop: exp ? 10 : 8, color: exp ? '#21005d' : t.ink }}>{a.value}</div>
              {compare && <div style={{ fontSize: 13, color: exp ? '#4f378b' : t.sub, marginTop: 4 }}>{compare}</div>}
              <div style={{ marginTop: 12 }}>
                <Spark data={a.data} w={w - (exp ? 24 : 32) - (exp ? 40 : 36)} h={exp ? 56 : 64} color={exp ? '#6750a4' : a.color || t.accent} sw={exp ? 3 : 2} />
              </div>
            </div>
          )}
          {rest.map((tl, i) => {
            const round = exp && i === 1;
            const pc = Math.max(0, Math.min(100, parseFloat(tl.value)));
            return (
              <div
                key={tl.label}
                data-m="tile"
                style={cardStyle(t, {
                  padding: exp ? 18 : 16,
                  borderRadius: round ? 999 : exp ? 28 : t.r,
                  aspectRatio: round ? '1 / 1' : undefined,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: round ? 'center' : 'space-between',
                  alignItems: round ? 'center' : 'stretch',
                  background: exp ? (round ? '#ffd8e4' : i % 2 ? '#e8def8' : '#f3edf7') : t.card,
                  textAlign: round ? 'center' : 'left',
                  minHeight: exp ? 150 : 128,
                })}
              >
                {round ? (
                  <>
                    <svg width={92} height={92} viewBox="0 0 92 92" aria-hidden>
                      <circle cx={46} cy={46} r={38} fill="none" stroke="rgba(49,17,29,0.12)" strokeWidth={10} />
                      <circle cx={46} cy={46} r={38} fill="none" stroke="#7d5260" strokeWidth={10} strokeLinecap="round" strokeDasharray={`${(pc / 100) * 238.8} 238.8`} transform="rotate(-90 46 46)" />
                      <text x={46} y={52} textAnchor="middle" fontSize={20} fontWeight={600} fill="#31111d">
                        {tl.value}
                      </text>
                    </svg>
                    <div style={{ fontSize: 13, fontWeight: 500, color: '#31111d', marginTop: 2 }}>{tl.label}</div>
                  </>
                ) : (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: exp ? '#49454f' : t.sub, fontWeight: 500 }}>
                      {tl.icon && <Icon name={tl.icon} size={15} />}
                      <span style={ellipsis}>{tl.label}</span>
                    </div>
                    <div>
                      <div style={{ fontSize: exp ? 32 : 24, fontWeight: exp ? 500 : 600, letterSpacing: -0.5, margin: '8px 0 6px' }}>{tl.value}</div>
                      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8 }}>
                        <Delta t={t} text={tl.delta} up={tl.up} good={tl.good} />
                        {tl.data.length > 1 &&
                          (i % 2 ? (
                            <MiniBars data={tl.data} w={56} h={24} color={tl.color || t.accent} muted={alpha(tl.color || '#667085', 0.25)} />
                          ) : (
                            <Spark data={tl.data} w={56} h={24} color={tl.color || (tl.good ? t.pos : t.neg)} fill={false} dot={false} sw={1.75} />
                          ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </Root>
    );
  }

  if (kind === 'ios-glass') {
    return (
      <Root t={t} w={w} pad={20}>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 16 }}>
          {tiles.map((tl) => (
            <div key={tl.label} data-m="widget" style={cardStyle(t, { padding: 14, aspectRatio: '1 / 1', display: 'flex', flexDirection: 'column' })}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: tl.color || t.accent }}>
                {tl.icon && <Icon name={tl.icon} size={15} fill={tl.color || t.accent} strokeWidth={0} />}
                <span style={ellipsis}>{tl.label}</span>
              </div>
              <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.6, marginTop: 6, lineHeight: 1.1 }}>{tl.value}</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: tl.good ? '#248a3d' : '#d70015', marginTop: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                <Icon name={tl.up ? 'ArrowUp' : 'ArrowDown'} size={12} strokeWidth={2.6} />
                {tl.delta}
              </div>
              <div style={{ marginTop: 'auto' }}>
                <Spark data={tl.data} w={(w - 56) / 2 - 28} h={34} color={tl.color || t.accent} sw={2.25} />
              </div>
            </div>
          ))}
        </div>
      </Root>
    );
  }

  if (kind === 'ios-grouped') {
    return (
      <Root t={t} w={w}>
        <div style={{ fontSize: 22, fontWeight: 700, padding: '0 4px 8px' }}>{label}</div>
        <div data-m="list" style={cardStyle(t, { padding: 0, overflow: 'hidden' })}>
          {tiles.map((tl, i) => (
            <div key={tl.label} data-m="row" style={{ display: 'flex', alignItems: 'center', gap: 12, minHeight: 64, padding: '10px 16px', borderTop: i ? `0.5px solid ${t.line}` : 'none' }}>
              <span style={{ width: 30, height: 30, borderRadius: 7, background: tl.color || t.accent, color: '#fff', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                <Icon name={tl.icon || 'Activity'} size={17} strokeWidth={2.2} />
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 15, color: t.sub, ...ellipsis }}>{tl.label}</div>
                <div style={{ fontSize: 20, fontWeight: 600, letterSpacing: -0.3 }}>{tl.value}</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                <Spark data={tl.data} w={64} h={22} color={tl.good ? t.pos : t.neg} fill={false} dot={false} />
                <span style={{ fontSize: 13, fontWeight: 600, color: tl.good ? t.pos : t.neg }}>
                  {tl.up ? '▲' : '▼'} {tl.delta}
                </span>
              </div>
            </div>
          ))}
        </div>
        {compare && <div style={{ fontSize: 13, color: t.sub, padding: '8px 16px 0' }}>{compare}</div>}
      </Root>
    );
  }

  if (kind === 'ios-health') {
    const now = num(spec, 'hour', 14);
    const color = t.accent;
    return (
      <Root t={t} w={w}>
        <Card t={t} pad={14} m="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Icon name={str(spec, 'icon', 'Flame')} size={17} fill={color} color={color} />
            <span style={{ fontSize: 15, fontWeight: 600, color }}>{label}</span>
            <span style={{ marginLeft: 'auto', fontSize: 15, color: t.sub, display: 'flex', alignItems: 'center', gap: 2 }}>
              {str(spec, 'time', '2:41 PM')}
              <Icon name="ChevronRight" size={16} color={t.faint} strokeWidth={2.6} />
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, marginTop: 14 }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: -0.6, lineHeight: 1 }}>
                {value}
                <span style={{ fontSize: 17, fontWeight: 600, color: t.sub, marginLeft: 3 }}>{str(spec, 'unit', 'kcal')}</span>
              </div>
            </div>
            <MiniBars data={data} w={136} h={44} color={color} muted={alpha(color.startsWith('#') ? color : '#ff2d55', 0.2)} hi={now} />
          </div>
        </Card>
        {compare && (
          <Card t={t} pad={14} style={{ marginTop: 12, display: 'flex', gap: 12, alignItems: 'center' }} m="highlight">
            <span style={{ width: 34, height: 34, borderRadius: 17, background: alpha(color.startsWith('#') ? color : '#ff2d55', 0.14), color, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
              <Icon name={up ? 'TrendingUp' : 'TrendingDown'} size={18} strokeWidth={2.4} />
            </span>
            <div style={{ fontSize: 15, lineHeight: 1.35 }}>
              <b style={{ fontWeight: 600 }}>{delta}</b> <span style={{ color: t.sub }}>{compare}</span>
            </div>
          </Card>
        )}
      </Root>
    );
  }

  /* single card: web-stripe, web-glassdark, m3-card, m3-dark */
  const android = platform === 'android';
  const cw = w - 32 - 40;
  return (
    <Root t={t} w={w}>
      <Card t={t} pad={20} m="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: android ? 14 : 13, fontWeight: 500, color: t.sub }}>
          {str(spec, 'icon') && <Icon name={str(spec, 'icon')} size={16} />}
          <span style={ellipsis}>{label}</span>
          {platform === 'web' && <Icon name="Info" size={14} color={t.faint} />}
          {str(spec, 'period') && (
            <span style={{ marginLeft: 'auto', fontSize: 12, padding: '3px 8px', borderRadius: android ? 8 : 6, border: `1px solid ${t.line}`, color: t.sub, whiteSpace: 'nowrap' }}>{str(spec, 'period')}</span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8, flexWrap: 'wrap' }}>
          <span data-m="value" style={{ fontSize: android ? 36 : 30, fontWeight: android ? 400 : 600, letterSpacing: android ? -0.25 : -0.9, lineHeight: 1.15 }}>
            {value}
          </span>
          <Delta t={t} text={delta} up={up} good={good} solid={kind === 'web-glassdark'} />
        </div>
        {compare && <div style={{ fontSize: 13, color: t.sub, marginTop: 2 }}>{compare}</div>}
        <div style={{ marginTop: 16 }}>
          <Spark data={data} w={cw} h={72} color={kind === 'web-glassdark' ? t.accent : android ? t.accent : col} sw={android ? 2.5 : 2} baseline={num(spec, 'baseline', NaN) || undefined} />
        </div>
        {(from || to) && (
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: t.faint, marginTop: 6 }}>
            <span>{from}</span>
            <span>{to}</span>
          </div>
        )}
      </Card>
    </Root>
  );
}

/* ================================================================== */
/* 2. Line chart                                                       */
/* ================================================================== */

/** Range tabs: web segmented, iOS Stocks text pills / glass capsule, M3 segmented buttons. */
function RangeTabs({ t, ranges, sel, color, style = 'seg' }: { t: Th; ranges: string[]; sel: number; color: string; style?: 'seg' | 'pill' | 'm3' | 'text' }) {
  if (!ranges.length) return null;
  if (style === 'm3')
    return (
      <div data-m="range" role="tablist" style={{ display: 'flex', border: `1px solid ${t.dark ? '#938f99' : '#79747e'}`, borderRadius: 999, overflow: 'hidden', height: 40 }}>
        {ranges.map((r, i) => (
          <span key={r} role="tab" aria-selected={i === sel} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, fontSize: 14, fontWeight: 500, borderLeft: i ? `1px solid ${t.dark ? '#938f99' : '#79747e'}` : 'none', background: i === sel ? (t.dark ? '#4a4458' : '#e8def8') : 'transparent', color: i === sel ? (t.dark ? '#e8def8' : '#1d192b') : t.ink }}>
            {i === sel && <Icon name="Check" size={16} />}
            {r}
          </span>
        ))}
      </div>
    );
  return (
    <div data-m="range" role="tablist" style={{ display: 'flex', gap: style === 'text' ? 4 : 2, padding: style === 'seg' ? 2 : 0, borderRadius: style === 'seg' ? 8 : 999, background: style === 'seg' ? t.chip : 'transparent', justifyContent: style === 'text' ? 'space-between' : undefined }}>
      {ranges.map((r, i) => (
        <span
          key={r}
          role="tab"
          aria-selected={i === sel}
          style={{
            flex: style === 'seg' ? 1 : undefined,
            textAlign: 'center',
            padding: style === 'seg' ? '4px 8px' : '5px 11px',
            fontSize: 13,
            fontWeight: 600,
            borderRadius: style === 'seg' ? 6 : 999,
            color: i === sel ? (style === 'pill' ? (t.dark ? '#000' : '#fff') : t.ink) : t.sub,
            background: i === sel ? (style === 'pill' ? color : style === 'seg' ? (t.dark ? 'rgba(255,255,255,0.12)' : '#fff') : t.chip) : 'transparent',
            boxShadow: i === sel && style === 'seg' && !t.dark ? '0 1px 2px rgba(16,24,40,0.1)' : 'none',
          }}
        >
          {r}
        </span>
      ))}
    </div>
  );
}

/**
 * Line chart kinds: `web-revenue` Stripe gross volume with dashed comparison · `web-stocks`
 * dark scrub chart with range tabs · `web-multi` two series + legend · `ios-stocks` Stocks app ·
 * `ios-health` Health weekly trend with dots · `ios-glass` Liquid Glass widget · `m3-finance` ·
 * `m3-expressive` · `m3-dark`.
 */
export function LineChartR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'web-revenue');
  const t = themeOf(spec, platform);
  const w = num(spec, 'width', platform === 'web' ? 440 : 360);
  const title = str(spec, 'title', 'Gross volume');
  const value = str(spec, 'value');
  const delta = str(spec, 'delta');
  const up = str(spec, 'dir', 'up') !== 'down';
  const sub = str(spec, 'sub');
  const data = nums(spec, 'data');
  const data2 = nums(spec, 'data2');
  const labels = pipes(spec, 'labels');
  const ranges = pipes(spec, 'ranges');
  const sel = num(spec, 'selected', 0);
  const hoverRaw = num(spec, 'hover', -1);
  const hover = hoverRaw >= 0 ? hoverRaw : undefined;
  const prefix = str(spec, 'prefix');
  const suffix = str(spec, 'suffix');
  const baseline = Number.isNaN(num(spec, 'baseline', NaN)) ? undefined : num(spec, 'baseline');
  const color = str(spec, 'color') || (kind.includes('stocks') || kind === 'm3-finance' ? (up ? t.pos : t.neg) : t.accent);
  const color2 = str(spec, 'color2');
  const s1 = str(spec, 's1');
  const s2 = str(spec, 's2');
  const tipTitle = str(spec, 'tipTitle');
  const tipValue = str(spec, 'tipValue');
  const tipValue2 = str(spec, 'tipValue2');
  const android = platform === 'android';
  const ios = platform === 'ios';
  const pad = kind === 'ios-stocks' ? 16 : 20;
  const plotW = w - 32 - pad * 2;
  const tip = tipValue ? (
    <>
      <div style={{ fontSize: 11, color: t.sub, marginBottom: 3, ...ellipsis }}>{tipTitle}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: 13 }}>
        <span style={{ width: 8, height: 8, borderRadius: 2, background: color }} />
        <span style={ellipsis}>{tipValue}</span>
      </div>
      {tipValue2 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2, color: t.sub, fontSize: 12 }}>
          <span style={{ width: 8, height: 2, background: color2 || t.faint }} />
          <span style={ellipsis}>{tipValue2}</span>
        </div>
      )}
    </>
  ) : undefined;

  if (kind === 'ios-stocks') {
    return (
      <Root t={t} w={w} pad={16}>
        <div data-m="header">
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <span style={{ fontSize: 28, fontWeight: 700, letterSpacing: 0.3 }}>{title}</span>
            <span style={{ fontSize: 15, color: t.sub, ...ellipsis }}>{sub}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 2 }}>
            <span style={{ fontSize: 22, fontWeight: 600 }}>{value}</span>
            <span style={{ fontSize: 17, fontWeight: 600, color }}>{delta}</span>
          </div>
          {tipTitle && <div style={{ fontSize: 13, color: t.sub, marginTop: 2 }}>{tipTitle}</div>}
        </div>
        <div style={{ height: 1, background: t.line, margin: '12px 0' }} />
        <RangeTabs t={t} ranges={ranges} sel={sel} color={color} style="text" />
        <div style={{ marginTop: 14 }}>
          <LinePlot t={t} data={data} w={w - 32} h={200} color={color} xLabels={labels} hover={hover} axis="right" baseline={baseline} prefix={prefix} suffix={suffix} sw={2} scrub={hover !== undefined} />
        </div>
      </Root>
    );
  }

  const legend = s1 ? (
    <div data-m="legend" style={{ display: 'flex', gap: 16, fontSize: 12, color: t.sub, marginTop: 10 }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ width: 10, height: 10, borderRadius: 3, background: color }} />
        {s1}
      </span>
      {s2 && (
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 12, height: 0, borderTop: `2px ${color2 ? 'solid' : 'dashed'} ${color2 || t.faint}` }} />
          {s2}
        </span>
      )}
    </div>
  ) : null;

  const exp = kind === 'm3-expressive';
  const health = kind === 'ios-health';
  const tabStyle: 'seg' | 'pill' | 'm3' | 'text' = android ? (exp ? 'm3' : 'pill') : ios ? 'seg' : kind === 'web-stocks' ? 'pill' : 'seg';
  const tabsTop = !android && !health && ranges.length > 0 && kind !== 'ios-glass';

  return (
    <Root t={t} w={w}>
      <Card t={t} pad={pad} m="card">
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: health ? 13 : android ? 14 : 13, fontWeight: health ? 600 : 500, color: health ? t.sub : t.sub, textTransform: health ? 'uppercase' : 'none', letterSpacing: health ? 0.2 : 0, ...ellipsis }}>{title}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
              <span data-m="value" style={{ fontSize: exp ? 44 : health ? 28 : 28, fontWeight: exp || android ? 500 : 700, letterSpacing: exp ? -1 : -0.6, lineHeight: 1.1 }}>
                {value}
                {health && str(spec, 'unit') && <span style={{ fontSize: 15, fontWeight: 600, color: t.sub, marginLeft: 4 }}>{str(spec, 'unit')}</span>}
              </span>
              {delta && !health && <Delta t={t} text={delta} up={up} solid={kind === 'web-stocks'} />}
            </div>
            {sub && <div style={{ fontSize: 13, color: t.sub, marginTop: 2 }}>{sub}</div>}
          </div>
          {tabsTop && (
            <div style={{ flexShrink: 0, width: kind === 'web-stocks' ? 'auto' : 168 }}>
              <RangeTabs t={t} ranges={ranges} sel={sel} color={color} style={tabStyle} />
            </div>
          )}
        </div>
        {health && ranges.length > 0 && (
          <div style={{ margin: '12px 0 4px' }}>
            <RangeTabs t={t} ranges={ranges} sel={sel} color={color} style="seg" />
          </div>
        )}
        {legend}
        <div style={{ marginTop: 16 }}>
          <LinePlot
            t={t}
            data={data}
            data2={data2.length ? data2 : undefined}
            w={plotW}
            h={num(spec, 'height', 180)}
            color={color}
            color2={color2 || undefined}
            xLabels={labels}
            hover={hover}
            tip={tip}
            axis={(str(spec, 'axis', 'left') as 'left' | 'right' | 'none')}
            area={!bool(spec, 'noArea')}
            baseline={baseline}
            prefix={prefix}
            suffix={suffix}
            sw={exp ? 3.5 : android ? 2.5 : 2}
            dots={health}
            scrub={kind === 'web-stocks' || kind === 'm3-finance'}
            zeroBase={bool(spec, 'zero')}
          />
        </div>
        {android && ranges.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <RangeTabs t={t} ranges={ranges} sel={sel} color={color} style={tabStyle} />
          </div>
        )}
        {kind === 'ios-glass' && ranges.length > 0 && (
          <div style={{ marginTop: 14, display: 'flex', justifyContent: 'center' }}>
            <div style={{ padding: 3, borderRadius: 999, background: 'rgba(255,255,255,0.55)', border: '1px solid rgba(255,255,255,0.8)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6)', display: 'flex', gap: 2 }}>
              {ranges.map((r, i) => (
                <span key={r} style={{ padding: '6px 14px', borderRadius: 999, fontSize: 13, fontWeight: 600, background: i === sel ? '#fff' : 'transparent', color: i === sel ? t.ink : t.sub, boxShadow: i === sel ? '0 2px 8px rgba(0,0,0,0.12)' : 'none' }}>
                  {r}
                </span>
              ))}
            </div>
          </div>
        )}
      </Card>
    </Root>
  );
}

/* ================================================================== */
/* 3. Bar chart                                                        */
/* ================================================================== */

interface Series {
  name: string;
  color: string;
  data: number[];
}
const seriesOf = (spec: ComponentSpec, key = 'series'): Series[] =>
  pipes(spec, key).map((row) => {
    const [name = '', color = '#3b5bdb', data = ''] = parts(row);
    return { name, color, data: series(data) };
  });

interface BarProps {
  t: Th;
  sets: Series[];
  labels: string[];
  w: number;
  h: number;
  mode: 'grouped' | 'stacked' | 'single';
  hi?: number;
  hiLabel?: string;
  avg?: number;
  avgLabel?: string;
  prefix?: string;
  suffix?: string;
  axis?: 'left' | 'right' | 'none';
  radius?: number;
  muted?: string;
  goal?: number;
  barW?: number;
}

/** Bar chart: grouped / stacked / single with highlight label, average or goal line. */
function BarPlot({ t, sets, labels, w, h, mode, hi, hiLabel, avg, avgLabel, prefix = '', suffix = '', axis = 'left', radius = 4, muted, goal, barW }: BarProps) {
  const n = Math.max(...sets.map((s) => s.data.length), labels.length, 1);
  const totals = Array.from({ length: n }, (_, i) => (mode === 'stacked' ? sets.reduce((a, s) => a + (s.data[i] ?? 0), 0) : Math.max(...sets.map((s) => s.data[i] ?? 0))));
  const tk = niceTicks(0, Math.max(...totals, avg ?? 0, goal ?? 0), 4);
  const top = tk[tk.length - 1] || 1;
  const axW = axis === 'none' ? 0 : 36;
  const left = axis === 'left' ? axW : 0;
  const pw = w - axW;
  const xb = labels.length ? 20 : 2;
  const y0 = hiLabel ? 22 : 8;
  const ph = h - xb - y0;
  const yOf = (v: number) => y0 + ph - (v / top) * ph;
  const slot = pw / n;
  const groupW = barW ? (mode === 'grouped' ? barW * sets.length + 3 * (sets.length - 1) : barW) : slot * (mode === 'grouped' ? 0.72 : 0.56);
  const bw = mode === 'grouped' ? (groupW - 3 * (sets.length - 1)) / sets.length : groupW;
  const rr = Math.min(radius, bw / 2);
  /** rect with only the top corners rounded */
  const topRound = (x: number, y: number, ww: number, hh: number, r: number) => {
    const rad = Math.min(r, hh, ww / 2);
    return `M${x},${y + hh} L${x},${y + rad} Q${x},${y} ${x + rad},${y} L${x + ww - rad},${y} Q${x + ww},${y} ${x + ww},${y + rad} L${x + ww},${y + hh} Z`;
  };
  return (
    <svg data-m="chart" width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block', overflow: 'visible' }} role="img" aria-label="Bar chart">
      {tk.map((v) => (
        <g key={v}>
          <line x1={left} x2={left + pw} y1={yOf(v)} y2={yOf(v)} stroke={v === 0 ? t.line : t.grid} strokeDasharray={t.p === 'ios' && v !== 0 ? '2 3' : undefined} />
          {axis !== 'none' && (
            <text x={axis === 'left' ? left - 8 : left + pw + 6} y={yOf(v) + 3.5} fontSize={11} fill={t.faint} textAnchor={axis === 'left' ? 'end' : 'start'}>
              {fmtTick(v, prefix, suffix)}
            </text>
          )}
        </g>
      ))}
      {Array.from({ length: n }, (_, i) => {
        const cx = left + slot * i + slot / 2;
        const dim = hi !== undefined && i !== hi;
        let acc = 0;
        return (
          <g key={i} data-m={i === hi ? 'bar-highlight' : undefined}>
            {sets.map((s, si) => {
              const v = s.data[i] ?? 0;
              const hh = (v / top) * ph;
              const fill = dim && muted ? muted : s.color;
              if (mode === 'stacked') {
                const y = yOf(acc + v);
                acc += v;
                const isTop = si === sets.length - 1;
                const gapH = Math.max(0, hh - (isTop ? 0 : 1.5));
                return isTop ? <path key={si} d={topRound(cx - bw / 2, y, bw, gapH, rr)} fill={fill} /> : <rect key={si} x={cx - bw / 2} y={y + 1.5} width={bw} height={gapH} fill={fill} />;
              }
              const x = cx - groupW / 2 + si * (bw + 3);
              return <path key={si} d={topRound(x, yOf(v), bw, Math.max(hh, 2), rr)} fill={fill} opacity={dim && !muted ? 0.35 : 1} />;
            })}
            {labels[i] !== undefined && (
              <text x={cx} y={h - 4} fontSize={11} fill={i === hi ? t.ink : t.faint} fontWeight={i === hi ? 600 : 400} textAnchor="middle">
                {labels[i]}
              </text>
            )}
            {i === hi && hiLabel && (
              <g>
                <rect x={cx - 26} y={yOf(totals[i]) - 24} width={52} height={19} rx={t.p === 'android' ? 9.5 : 5} fill={t.ink} />
                <text x={cx} y={yOf(totals[i]) - 11} fontSize={11} fontWeight={600} fill={t.dark ? '#000' : '#fff'} textAnchor="middle">
                  {hiLabel}
                </text>
              </g>
            )}
          </g>
        );
      })}
      {avg !== undefined && (
        <g data-m="average">
          <line x1={left} x2={left + pw} y1={yOf(avg)} y2={yOf(avg)} stroke={t.p === 'ios' ? '#34c759' : t.sub} strokeWidth={1.25} strokeDasharray="4 3" />
          {avgLabel && (
            <text x={left + pw} y={yOf(avg) - 5} fontSize={11} fontWeight={600} fill={t.p === 'ios' ? '#34c759' : t.sub} textAnchor="end">
              {avgLabel}
            </text>
          )}
        </g>
      )}
      {goal !== undefined && (
        <g data-m="goal">
          <line x1={left} x2={left + pw} y1={yOf(goal)} y2={yOf(goal)} stroke={t.ink} strokeOpacity={0.5} strokeWidth={1} strokeDasharray="1 3" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

function Legend({ t, sets, style }: { t: Th; sets: Series[]; style?: CSSProperties }) {
  return (
    <div data-m="legend" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', fontSize: 12, color: t.sub, ...style }}>
      {sets.map((s) => (
        <span key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
          <span style={{ width: 10, height: 10, borderRadius: t.p === 'android' ? 5 : 3, background: s.color }} />
          {s.name}
        </span>
      ))}
    </div>
  );
}

/**
 * Bar chart kinds: `web-grouped` this vs last year · `web-stacked` revenue by plan ·
 * `web-highlight` monochrome bars + one accent bar · `ios-activity` Health steps with average ·
 * `ios-stacked` Screen Time categories · `ios-glass` Liquid Glass sleep widget · `m3-weekly`
 * Fit-style weekly goal · `m3-grouped` · `m3-expressive` pill bars.
 */
export function BarChartR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'web-grouped');
  const t = themeOf(spec, platform);
  const w = num(spec, 'width', platform === 'web' ? 440 : 360);
  const title = str(spec, 'title');
  const value = str(spec, 'value');
  const unit = str(spec, 'unit');
  const sub = str(spec, 'sub');
  const delta = str(spec, 'delta');
  const up = str(spec, 'dir', 'up') !== 'down';
  const sets = seriesOf(spec);
  const labels = pipes(spec, 'labels');
  const mode = (str(spec, 'layout', 'grouped') as BarProps['mode']);
  const hiRaw = num(spec, 'highlight', -1);
  const hi = hiRaw >= 0 ? hiRaw : undefined;
  const avg = Number.isNaN(num(spec, 'avg', NaN)) ? undefined : num(spec, 'avg');
  const goal = Number.isNaN(num(spec, 'goal', NaN)) ? undefined : num(spec, 'goal');
  const android = platform === 'android';
  const ios = platform === 'ios';
  const exp = kind === 'm3-expressive';
  const pad = 20;
  const ranges = pipes(spec, 'ranges');
  const sel = num(spec, 'selected', 0);
  const muted = str(spec, 'muted') || undefined;
  return (
    <Root t={t} w={w}>
      <Card t={t} pad={pad} m="card">
        {ios && ranges.length > 0 && (
          <div style={{ marginBottom: 14 }}>
            <RangeTabs t={t} ranges={ranges} sel={sel} color={t.accent} style="seg" />
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: ios ? 13 : 14, fontWeight: ios ? 600 : 500, color: t.sub, textTransform: ios ? 'uppercase' : 'none', ...ellipsis }}>{title}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
              <span data-m="value" style={{ fontSize: exp ? 44 : 28, fontWeight: android ? 500 : 700, letterSpacing: exp ? -1 : -0.5, lineHeight: 1.1 }}>{value}</span>
              {unit && <span style={{ fontSize: 15, fontWeight: 600, color: t.sub }}>{unit}</span>}
              {delta && (
                <span style={{ alignSelf: 'center', marginLeft: 4 }}>
                  <Delta t={t} text={delta} up={up} />
                </span>
              )}
            </div>
            {sub && <div style={{ fontSize: 13, color: t.sub, marginTop: 2 }}>{sub}</div>}
          </div>
          {!ios && ranges.length > 0 && !android && (
            <div style={{ width: 150, flexShrink: 0 }}>
              <RangeTabs t={t} ranges={ranges} sel={sel} color={t.accent} style="seg" />
            </div>
          )}
        </div>
        {sets.length > 1 && <Legend t={t} sets={sets} style={{ marginTop: 12 }} />}
        <div style={{ marginTop: 16 }}>
          <BarPlot
            t={t}
            sets={sets}
            labels={labels}
            w={w - 32 - pad * 2}
            h={num(spec, 'height', 176)}
            mode={mode}
            hi={hi}
            hiLabel={str(spec, 'hiLabel') || undefined}
            avg={avg}
            avgLabel={str(spec, 'avgLabel') || undefined}
            goal={goal}
            prefix={str(spec, 'prefix')}
            suffix={str(spec, 'suffix')}
            axis={str(spec, 'axis', ios ? 'right' : 'left') as 'left' | 'right' | 'none'}
            radius={num(spec, 'radius', exp ? 99 : android ? 6 : 4)}
            muted={muted}
            barW={num(spec, 'barWidth', 0) || undefined}
          />
        </div>
        {android && ranges.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <RangeTabs t={t} ranges={ranges} sel={sel} color={t.accent} style={exp ? 'm3' : 'pill'} />
          </div>
        )}
        {str(spec, 'footer') && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14, paddingTop: 12, borderTop: `1px solid ${t.line}`, fontSize: 13, color: t.sub }}>
            <Icon name={str(spec, 'footerIcon', 'Sparkles')} size={15} color={t.accent} />
            <span>{str(spec, 'footer')}</span>
          </div>
        )}
      </Card>
    </Root>
  );
}

/* ================================================================== */
/* 4. Donut chart                                                      */
/* ================================================================== */

interface Seg {
  name: string;
  color: string;
  value: number;
  label: string;
  icon: string;
}
const segsOf = (spec: ComponentSpec): Seg[] =>
  pipes(spec, 'segments').map((row) => {
    const [name = '', color = '#3b5bdb', v = '0', label = '', icon = ''] = parts(row);
    return { name, color, value: Number(v) || 0, label: label || v, icon };
  });

/** Donut with gaps between segments and rounded ends. */
function Donut({ segs, size, stroke, gap = 2, track, round = false, active }: { segs: Seg[]; size: number; stroke: number; gap?: number; track: string; round?: boolean; active?: number }) {
  const r = (size - stroke) / 2 - (active !== undefined ? 3 : 0);
  const c = 2 * Math.PI * r;
  const total = segs.reduce((a, s) => a + s.value, 0) || 1;
  let off = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: 'block', flexShrink: 0 }} aria-hidden>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
      {segs.map((s, i) => {
        const len = (s.value / total) * c;
        const g = round ? gap + stroke : gap;
        const dash = Math.max(len - g, 0.5);
        const el = (
          <circle
            key={i}
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={s.color}
            strokeWidth={active === i ? stroke + 6 : stroke}
            strokeDasharray={`${dash} ${c - dash}`}
            strokeDashoffset={-(off + (round ? g / 2 : 0))}
            strokeLinecap={round ? 'round' : 'butt'}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            opacity={active !== undefined && active !== i ? 0.45 : 1}
          />
        );
        off += len;
        return el;
      })}
    </svg>
  );
}

/** Apple-style concentric activity rings. */
function Rings({ segs, size, stroke, gap = 3, dark }: { segs: Seg[]; size: number; stroke: number; gap?: number; dark: boolean }) {
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: 'block', flexShrink: 0 }} aria-hidden>
      {segs.map((s, i) => {
        const r = size / 2 - stroke / 2 - i * (stroke + gap);
        const c = 2 * Math.PI * r;
        const pc = Math.min(s.value, 100) / 100;
        return (
          <g key={i} transform={`rotate(-90 ${size / 2} ${size / 2})`}>
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={s.color} strokeOpacity={dark ? 0.25 : 0.18} strokeWidth={stroke} />
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={s.color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${pc * c} ${c}`} />
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Donut chart kinds: `web-spend` donut + legend table · `web-bento` compact donut tile + top
 * categories · `web-glassdark` dark glass with selected segment · `ios-rings` activity rings ·
 * `ios-spend` Wallet-style spending · `ios-glass` Liquid Glass storage · `m3-spend` ·
 * `m3-rings` Expressive rounded segments · `m3-dark`.
 */
export function DonutChartR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'web-spend');
  const t = themeOf(spec, platform);
  const w = num(spec, 'width', platform === 'web' ? 400 : 360);
  const title = str(spec, 'title', 'Spending');
  const total = str(spec, 'total');
  const centerLabel = str(spec, 'centerLabel', 'Total');
  const sub = str(spec, 'sub');
  const segs = segsOf(spec);
  const sum = segs.reduce((a, s) => a + s.value, 0) || 1;
  const activeRaw = num(spec, 'active', -1);
  const active = activeRaw >= 0 ? activeRaw : undefined;
  const android = platform === 'android';
  const ios = platform === 'ios';
  const size = num(spec, 'size', 168);
  const stroke = num(spec, 'stroke', 22);
  const track = t.dark ? 'rgba(255,255,255,0.06)' : t.grid;

  if (kind === 'ios-rings') {
    return (
      <Root t={t} w={w}>
        <Card t={t} pad={16} m="card">
          <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 12 }}>{title}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <Rings segs={segs} size={size} stroke={stroke} dark={t.dark} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }}>
              {segs.map((s) => (
                <div key={s.name} data-m="ring-legend">
                  <div style={{ fontSize: 15, fontWeight: 600, ...ellipsis }}>{s.name}</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: s.color, letterSpacing: -0.2, ...ellipsis }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </Root>
    );
  }

  const exp = kind === 'm3-rings';
  const center = (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
      <span style={{ fontSize: 12, color: t.sub }}>{active !== undefined ? segs[active]?.name : centerLabel}</span>
      <span data-m="total" style={{ fontSize: size > 150 ? 24 : 18, fontWeight: android ? 500 : 700, letterSpacing: -0.5 }}>{active !== undefined ? segs[active]?.label : total}</span>
      {active !== undefined && <span style={{ fontSize: 12, color: t.sub }}>{Math.round(((segs[active]?.value ?? 0) / sum) * 100)}% of {total}</span>}
    </div>
  );
  const donut = (
    <div data-m="donut" style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <Donut segs={segs} size={size} stroke={stroke} gap={exp ? 6 : 2} track={exp || android ? 'transparent' : track} round={exp || kind === 'ios-glass'} active={active} />
      {center}
    </div>
  );

  if (kind === 'web-bento' || kind === 'ios-glass') {
    return (
      <Root t={t} w={w} pad={kind === 'ios-glass' ? 20 : 16}>
        <Card t={t} pad={18} m="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>{title}</span>
            {sub && <span style={{ fontSize: 13, color: t.sub }}>{sub}</span>}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 14 }}>
            {donut}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1, minWidth: 0 }}>
              {segs.map((s) => (
                <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 4, background: s.color, flexShrink: 0 }} />
                  <span style={{ flex: 1, color: t.sub, ...ellipsis }}>{s.name}</span>
                  <span style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{s.label}</span>
                </div>
              ))}
            </div>
          </div>
          {kind === 'web-bento' && (
            <div style={{ display: 'flex', height: 8, borderRadius: 4, overflow: 'hidden', gap: 2, marginTop: 16 }}>
              {segs.map((s) => (
                <span key={s.name} style={{ flex: s.value, background: s.color }} />
              ))}
            </div>
          )}
        </Card>
      </Root>
    );
  }

  /* stacked: donut on top, legend list below */
  return (
    <Root t={t} w={w}>
      <Card t={t} pad={20} m="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: android ? 16 : 15, fontWeight: 600, ...ellipsis }}>{title}</div>
            {sub && <div style={{ fontSize: 13, color: t.sub, marginTop: 2 }}>{sub}</div>}
          </div>
          {str(spec, 'period') && (
            <span style={{ fontSize: 13, fontWeight: 500, padding: android ? '6px 12px' : '4px 10px', borderRadius: android ? 8 : 8, border: android ? `1px solid ${t.line}` : `1px solid ${t.line}`, display: 'flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}>
              {str(spec, 'period')}
              <Icon name="ChevronDown" size={14} />
            </span>
          )}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', margin: '18px 0' }}>{donut}</div>
        <div data-m="legend">
          {segs.map((s, i) => (
            <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 0', borderTop: i ? `${ios ? 0.5 : 1}px solid ${t.line}` : 'none', opacity: active !== undefined && active !== i ? 0.6 : 1 }}>
              {s.icon ? (
                <span style={{ width: 32, height: 32, borderRadius: android ? 16 : 8, background: alpha(s.color, t.dark ? 0.22 : 0.14), color: s.color, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                  <Icon name={s.icon} size={16} strokeWidth={2.2} />
                </span>
              ) : (
                <span style={{ width: 10, height: 10, borderRadius: 3, background: s.color, flexShrink: 0 }} />
              )}
              <span style={{ flex: 1, fontSize: 14, fontWeight: 500, ...ellipsis }}>{s.name}</span>
              <span style={{ fontSize: 13, color: t.sub, width: 36, textAlign: 'right' }}>{Math.round((s.value / sum) * 100)}%</span>
              <span style={{ fontSize: 14, fontWeight: 600, width: 76, textAlign: 'right', whiteSpace: 'nowrap' }}>{s.label}</span>
            </div>
          ))}
        </div>
      </Card>
    </Root>
  );
}

/* ================================================================== */
/* 5. Sparkline row                                                    */
/* ================================================================== */

interface Quote {
  sym: string;
  name: string;
  price: string;
  change: string;
  up: boolean;
  data: number[];
  color: string;
}
const quotesOf = (spec: ComponentSpec): Quote[] =>
  pipes(spec, 'rows').map((row) => {
    const [sym = '', name = '', price = '', change = '', dir = 'up', data = '', color = ''] = parts(row);
    return { sym, name, price, change, up: dir !== 'down', data: series(data), color };
  });

/** Coin / company monogram tile. */
function Mono({ q, size, round }: { q: Quote; size: number; round: boolean }) {
  return (
    <span style={{ width: size, height: size, borderRadius: round ? size / 2 : size * 0.28, background: q.color || '#475467', color: '#fff', display: 'grid', placeItems: 'center', fontSize: size * 0.36, fontWeight: 700, flexShrink: 0, letterSpacing: -0.3 }}>
      {q.sym.slice(0, q.sym.length > 3 ? 1 : 2)}
    </span>
  );
}

/**
 * Sparkline row kinds: `web-watchlist` table with column headers · `web-glassdark` crypto rows
 * with change pills · `web-compact` dense sidebar list · `ios-stocks` Stocks app (dark) ·
 * `ios-light` light grouped watchlist · `ios-glass` Liquid Glass widget · `m3-list` 72dp list ·
 * `m3-cards` M3 Expressive cards · `m3-dark`.
 */
export function SparklineRowR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'web-watchlist');
  const t = themeOf(spec, platform);
  const w = num(spec, 'width', platform === 'web' ? 420 : 360);
  const rows = quotesOf(spec);
  const title = str(spec, 'title');
  const sub = str(spec, 'sub');
  const android = platform === 'android';
  const ios = platform === 'ios';
  const ccol = (q: Quote) => (q.up ? t.pos : t.neg);

  if (kind === 'ios-stocks' || kind === 'ios-light') {
    return (
      <Root t={t} w={w} pad={kind === 'ios-stocks' ? 16 : 16}>
        {title && (
          <div style={{ padding: '0 0 6px' }}>
            <div style={{ fontSize: 28, fontWeight: 700 }}>{title}</div>
            {sub && <div style={{ fontSize: 15, color: t.sub, fontWeight: 600 }}>{sub}</div>}
          </div>
        )}
        <div data-m="list" style={kind === 'ios-light' ? cardStyle(t, { padding: '0 16px' }) : undefined}>
          {rows.map((q, i) => (
            <div key={q.sym} data-m="row" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 72px 92px', alignItems: 'center', gap: 12, height: 68, borderTop: i ? `0.5px solid ${t.line}` : 'none' }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 17, fontWeight: 700, ...ellipsis }}>{q.sym}</div>
                <div style={{ fontSize: 13, color: t.sub, ...ellipsis }}>{q.name}</div>
              </div>
              <Spark data={q.data} w={72} h={30} color={ccol(q)} fill={kind === 'ios-light'} dot={false} sw={1.5} baseline={q.data[0]} />
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 15, fontWeight: 600 }}>{q.price}</div>
                <span style={{ display: 'inline-block', marginTop: 3, minWidth: 68, padding: '2px 6px', borderRadius: 6, background: ccol(q), color: '#fff', fontSize: 13, fontWeight: 600, textAlign: 'right', boxSizing: 'border-box' }}>{q.change}</span>
              </div>
            </div>
          ))}
        </div>
      </Root>
    );
  }

  if (kind === 'm3-cards') {
    return (
      <Root t={t} w={w} pad={12}>
        {title && <div style={{ fontSize: 22, fontWeight: 500, padding: '4px 4px 12px' }}>{title}</div>}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 8 }}>
          {rows.map((q, i) => (
            <div key={q.sym} data-m="tile" style={cardStyle(t, { padding: 16, borderRadius: i === 0 ? 28 : 20, background: i === 0 ? '#eaddff' : t.card, gridColumn: i === 0 || (i === rows.length - 1 && rows.length % 2 === 0) ? '1 / 3' : undefined })}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Mono q={q} size={i === 0 ? 40 : 32} round />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 600, ...ellipsis }}>{q.sym}</div>
                  <div style={{ fontSize: 12, color: t.sub, ...ellipsis }}>{q.name}</div>
                </div>
                {i === 0 && <Delta t={t} text={q.change} up={q.up} />}
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8, marginTop: 12 }}>
                <div>
                  <div style={{ fontSize: i === 0 ? 36 : 18, fontWeight: 500, letterSpacing: i === 0 ? -0.8 : -0.2 }}>{q.price}</div>
                  {i > 0 && <div style={{ fontSize: 13, fontWeight: 600, color: ccol(q), marginTop: 2 }}>{q.change}</div>}
                </div>
                <Spark data={q.data} w={i === 0 ? 96 : 40} h={i === 0 ? 48 : 28} color={i === 0 ? '#6750a4' : ccol(q)} fill={i === 0} dot={i === 0} sw={i === 0 ? 3 : 2} />
              </div>
            </div>
          ))}
        </div>
      </Root>
    );
  }

  const compact = kind === 'web-compact';
  const table = kind === 'web-watchlist';
  const rowH = compact ? 44 : android ? 72 : 60;
  const sparkW = compact ? 48 : platform === 'web' ? 72 : 60;
  const byName = str(spec, 'primary') === 'name';
  return (
    <Root t={t} w={w} pad={kind === 'ios-glass' ? 20 : 16}>
      <div data-m="list" style={cardStyle(t, { padding: android ? '8px 0' : 0, overflow: 'hidden' })}>
        {title && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: compact ? '12px 14px 6px' : '14px 16px 8px' }}>
            <span style={{ fontSize: compact ? 13 : 15, fontWeight: 600, flex: 1 }}>{title}</span>
            {sub && <span style={{ fontSize: 12, color: t.sub }}>{sub}</span>}
            {table && <Icon name="Plus" size={16} color={t.sub} />}
          </div>
        )}
        {table && (
          <div style={{ display: 'grid', gridTemplateColumns: `minmax(0, 1fr) ${sparkW}px 84px 72px`, gap: 12, padding: '8px 16px', fontSize: 12, fontWeight: 500, color: t.sub, background: t.dark ? 'rgba(255,255,255,0.03)' : '#f9fafb', borderTop: `1px solid ${t.line}`, borderBottom: `1px solid ${t.line}` }}>
            <span>Symbol</span>
            <span>7D</span>
            <span style={{ textAlign: 'right' }}>Price</span>
            <span style={{ textAlign: 'right' }}>Change</span>
          </div>
        )}
        {rows.map((q, i) => (
          <div
            key={q.sym}
            data-m="row"
            style={{
              display: 'grid',
              gridTemplateColumns: table ? `minmax(0, 1fr) ${sparkW}px 84px 72px` : `minmax(0, 1fr) ${sparkW}px ${compact ? 92 : 96}px`,
              alignItems: 'center',
              gap: 12,
              height: rowH,
              padding: compact ? '0 14px' : '0 16px',
              borderTop: i && !android ? `${ios ? 0.5 : 1}px solid ${t.line}` : 'none',
              background: bool(spec, 'selectFirst') && i === 0 ? alpha(t.accent.startsWith('#') ? t.accent : '#3b5bdb', 0.08) : 'transparent',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: compact ? 8 : 12, minWidth: 0 }}>
              {!compact && <Mono q={q} size={android ? 40 : 34} round={android || kind === 'web-glassdark' || ios} />}
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: compact ? 13 : android ? 16 : 14, fontWeight: 600, ...ellipsis }}>{compact || !byName ? q.sym : q.name}</div>
                {!compact && <div style={{ fontSize: android ? 14 : 12, color: t.sub, ...ellipsis }}>{byName ? q.sym : q.name}</div>}
              </div>
            </div>
            <Spark data={q.data} w={sparkW} h={compact ? 20 : 28} color={ccol(q)} fill={false} dot={false} sw={1.5} />
            {table ? (
              <>
                <span style={{ textAlign: 'right', fontSize: 14, fontWeight: 600 }}>{q.price}</span>
                <span style={{ textAlign: 'right', fontSize: 13, fontWeight: 600, color: ccol(q) }}>{q.change}</span>
              </>
            ) : (
              <div style={{ textAlign: 'right', minWidth: 0 }}>
                <div style={{ fontSize: compact ? 13 : 15, fontWeight: 600, ...ellipsis }}>{q.price}</div>
                {kind === 'web-glassdark' ? (
                  <span style={{ marginTop: 3, display: 'inline-block' }}>
                    <Delta t={t} text={q.change} up={q.up} size={11} />
                  </span>
                ) : (
                  <div style={{ fontSize: 12, fontWeight: 600, color: ccol(q) }}>{q.change}</div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </Root>
  );
}

/* ================================================================== */
/* 6. Transaction row                                                  */
/* ================================================================== */

interface Tx {
  group: string;
  merchant: string;
  meta: string;
  amount: string;
  status: string;
  icon: string;
  color: string;
}
const txOf = (spec: ComponentSpec): Tx[] =>
  pipes(spec, 'rows').map((row) => {
    const [group = '', merchant = '', meta = '', amount = '', status = '', icon = 'ShoppingBag', color = '#475467'] = parts(row);
    return { group, merchant, meta, amount, status, icon, color };
  });

/**
 * Transaction row kinds: `web-table` ledger table with status badges · `web-feed` date-grouped
 * feed with daily totals · `web-glassdark` dark glass feed · `ios-wallet` Wallet-style list ·
 * `ios-grouped` inset grouped by date · `ios-glass` Liquid Glass sheet · `m3-list` M3 list with
 * sticky date headers · `m3-expressive` Expressive tonal groups · `m3-dark`.
 */
export function TransactionRowR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'web-feed');
  const t = themeOf(spec, platform);
  const w = num(spec, 'width', platform === 'web' ? 420 : 360);
  const rows = txOf(spec);
  const title = str(spec, 'title');
  const android = platform === 'android';
  const ios = platform === 'ios';
  const groups: { name: string; rows: Tx[] }[] = [];
  rows.forEach((r) => {
    const g = groups.find((x) => x.name === r.group);
    if (g) g.rows.push(r);
    else groups.push({ name: r.group, rows: [r] });
  });
  const totals = pipes(spec, 'totals');
  const isIn = (a: string) => a.trim().startsWith('+');
  const amtColor = (r: Tx) => (r.status === 'declined' ? t.faint : isIn(r.amount) ? t.pos : t.ink);

  const tile = (r: Tx, size: number, round: boolean) => (
    <span data-m="merchant-tile" style={{ width: size, height: size, borderRadius: round ? size / 2 : size * 0.26, background: r.color, color: '#fff', display: 'grid', placeItems: 'center', flexShrink: 0, position: 'relative' }}>
      <Icon name={r.icon} size={size * 0.48} strokeWidth={2} />
      {r.status === 'pending' && (
        <span style={{ position: 'absolute', right: -3, bottom: -3, width: 16, height: 16, borderRadius: 8, background: '#f79009', border: `2px solid ${t.card.startsWith('rgba') ? '#fff' : t.card}`, display: 'grid', placeItems: 'center' }}>
          <Icon name="Clock" size={9} strokeWidth={3} color="#fff" />
        </span>
      )}
    </span>
  );

  if (kind === 'web-table') {
    const badge = (s: string) => {
      const map: Record<string, [string, string]> = { pending: ['#b54708', '#fffaeb'], declined: ['#b42318', '#fef3f2'], refunded: ['#344054', '#f2f4f7'], '': ['#067647', '#ecfdf3'] };
      const [c, b] = map[s] ?? map[''];
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 500, color: c, background: b, padding: '2px 8px', borderRadius: 999, whiteSpace: 'nowrap' }}>
          <span style={{ width: 6, height: 6, borderRadius: 3, background: c }} />
          {s ? s[0].toUpperCase() + s.slice(1) : 'Settled'}
        </span>
      );
    };
    return (
      <Root t={t} w={w}>
        <div data-m="table" style={cardStyle(t, { padding: 0, overflow: 'hidden' })}>
          <div style={{ display: 'flex', alignItems: 'center', padding: '14px 16px', gap: 8 }}>
            <span style={{ fontSize: 15, fontWeight: 600, flex: 1 }}>{title}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 500, border: `1px solid ${t.line}`, borderRadius: 8, padding: '5px 10px', color: '#344054' }}>
              <Icon name="SlidersHorizontal" size={14} /> Filter
            </span>
          </div>
          {groups.map((g) => (
            <div key={g.name}>
              <div style={{ fontSize: 12, fontWeight: 500, color: t.sub, background: '#f9fafb', padding: '6px 16px', borderTop: `1px solid ${t.line}`, borderBottom: `1px solid ${t.line}` }}>{g.name}</div>
              {g.rows.map((r, i) => (
                <div key={i} data-m="row" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto 88px', alignItems: 'center', gap: 12, padding: '10px 16px', borderTop: i ? `1px solid ${t.line}` : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    {tile(r, 32, false)}
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 500, ...ellipsis }}>{r.merchant}</div>
                      <div style={{ fontSize: 12, color: t.sub, ...ellipsis }}>{r.meta}</div>
                    </div>
                  </div>
                  {badge(r.status)}
                  <span style={{ textAlign: 'right', fontSize: 14, fontWeight: 600, color: amtColor(r), textDecoration: r.status === 'declined' ? 'line-through' : 'none' }}>{r.amount}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Root>
    );
  }

  const exp = kind === 'm3-expressive';
  const grouped = kind === 'ios-grouped' || exp || kind === 'web-glassdark' || kind === 'ios-glass';
  return (
    <Root t={t} w={w} pad={android ? 12 : 16}>
      {title && <div style={{ fontSize: ios ? 22 : android ? 22 : 16, fontWeight: ios ? 700 : android ? 400 : 600, padding: android ? '4px 4px 8px' : '0 4px 8px' }}>{title}</div>}
      <div style={grouped ? { display: 'flex', flexDirection: 'column', gap: exp ? 16 : 14 } : cardStyle(t, { padding: 0, overflow: 'hidden', background: android && !t.dark ? t.bg : t.card, border: android ? 'none' : t.border })}>
        {groups.map((g, gi) => (
          <div key={g.name} data-m="group">
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, padding: grouped ? (ios ? '0 16px 6px' : '0 8px 6px') : '12px 16px 4px', fontSize: ios ? 13 : android ? 14 : 12, fontWeight: android ? 500 : 600, color: android ? (t.dark ? '#d0bcff' : '#6750a4') : t.sub, textTransform: ios && grouped ? 'uppercase' : 'none', borderTop: !grouped && gi ? `1px solid ${t.line}` : 'none' }}>
              <span>{g.name}</span>
              {totals[gi] && <span style={{ fontWeight: 500, color: t.sub, textTransform: 'none' }}>{totals[gi]}</span>}
            </div>
            <div style={grouped ? cardStyle(t, { padding: exp ? 4 : 0, overflow: 'hidden', borderRadius: exp ? 28 : t.r, display: exp ? 'flex' : 'block', flexDirection: 'column', gap: exp ? 2 : 0, background: exp ? 'transparent' : t.card }) : undefined}>
              {g.rows.map((r, i) => (
                <div
                  key={i}
                  data-m={r.status === 'pending' ? 'row-pending' : 'row'}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    minHeight: android ? 72 : ios ? 60 : 56,
                    padding: '8px 16px',
                    boxSizing: 'border-box',
                    background: exp ? t.card : 'transparent',
                    borderRadius: exp ? (i === 0 ? '24px 24px 6px 6px' : i === g.rows.length - 1 ? '6px 6px 24px 24px' : 6) : 0,
                    borderTop: !exp && i ? `${ios ? 0.5 : 1}px solid ${t.line}` : 'none',
                    marginLeft: 0,
                  }}
                >
                  {tile(r, android ? 40 : ios ? 38 : 36, android || kind === 'web-glassdark')}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: android ? 16 : ios ? 17 : 14, fontWeight: ios ? 600 : 500, ...ellipsis }}>{r.merchant}</div>
                    <div style={{ fontSize: android ? 14 : ios ? 13 : 12, color: t.sub, ...ellipsis }}>
                      {r.status === 'pending' ? <span style={{ color: '#dc6803', fontWeight: 600 }}>Pending · </span> : null}
                      {r.status === 'declined' ? <span style={{ color: t.neg, fontWeight: 600 }}>Declined · </span> : null}
                      {r.meta}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontSize: android ? 16 : ios ? 17 : 14, fontWeight: 600, color: amtColor(r), textDecoration: r.status === 'declined' ? 'line-through' : 'none', opacity: r.status === 'pending' ? 0.7 : 1 }}>{r.amount}</div>
                  </div>
                  {ios && <Icon name="ChevronRight" size={16} color={t.faint} strokeWidth={2.4} />}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Root>
  );
}

/* ================================================================== */
/* 7. Balance card                                                     */
/* ================================================================== */

/** Payment card visual with chip, contactless mark and fictional network wordmark. */
function PayCard({ w, from, to, name, last4, brand, holder, dark = true }: { w: number; from: string; to: string; name: string; last4: string; brand: string; holder: string; dark?: boolean }) {
  const h = Math.round(w / 1.586);
  const ink = dark ? '#fff' : '#101828';
  return (
    <div
      data-m="card-visual"
      style={{
        width: w,
        height: h,
        borderRadius: Math.round(w * 0.055),
        background: `radial-gradient(120% 90% at 100% 0%, ${alpha(to, 0.9)} 0%, transparent 60%), linear-gradient(135deg, ${from}, ${to})`,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.25), 0 18px 36px -18px ${alpha(from, 0.7)}`,
        color: ink,
        padding: Math.round(w * 0.06),
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      <div style={{ position: 'absolute', right: -w * 0.2, bottom: -w * 0.35, width: w * 0.8, height: w * 0.8, borderRadius: '50%', border: `1px solid ${alpha('#ffffff', 0.18)}` }} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 15, fontWeight: 700, letterSpacing: -0.2 }}>{name}</span>
        <Icon name="Nfc" size={20} />
      </div>
      <div style={{ width: 34, height: 26, borderRadius: 5, marginTop: 'auto', marginBottom: 10, background: 'linear-gradient(135deg, #f4d58d, #c9a24a)', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.15)' }} />
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 11, opacity: 0.75, ...ellipsis }}>{holder}</div>
          <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: 1.5 }}>•••• {last4}</div>
        </div>
        <span style={{ fontSize: 16, fontWeight: 800, fontStyle: 'italic', letterSpacing: -0.4 }}>{brand}</span>
      </div>
    </div>
  );
}

/**
 * Balance card kinds: `web-hero` balance + action buttons · `web-aurora` mesh-gradient hero with
 * card visual · `web-glassdark` glassy dark hero · `ios-wallet` card visual + round actions ·
 * `ios-glass` Liquid Glass with floating capsule actions · `ios-hidden` dark, balance hidden ·
 * `m3-tonal` primary-container card · `m3-expressive` oversized type + pill actions · `m3-dark`.
 */
export function BalanceCardR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'web-hero');
  const t = themeOf(spec, platform);
  const w = num(spec, 'width', platform === 'web' ? 400 : 360);
  const label = str(spec, 'label', 'Total balance');
  const value = str(spec, 'value', '$12,480.55');
  const hidden = bool(spec, 'hidden');
  const delta = str(spec, 'delta');
  const up = str(spec, 'dir', 'up') !== 'down';
  const account = str(spec, 'account');
  const actions = pipes(spec, 'actions').map((a) => {
    const [l = '', icon = 'Plus'] = parts(a);
    return { l, icon };
  });
  const android = platform === 'android';
  const ios = platform === 'ios';
  const cardFrom = str(spec, 'cardFrom', '#1e1b4b');
  const cardTo = str(spec, 'cardTo', '#7c3aed');
  const cardVis = (cw: number) => (
    <PayCard w={cw} from={cardFrom} to={cardTo} name={str(spec, 'cardName', 'Northwind')} last4={str(spec, 'last4', '4021')} brand={str(spec, 'brand', 'VELA')} holder={str(spec, 'holder', 'Maya Okafor')} />
  );
  const [whole, cents] = (() => {
    const m = value.match(/^(.*?)([.,]\d{2})$/);
    return m ? [m[1], m[2]] : [value, ''];
  })();
  const exp = kind === 'm3-expressive';
  const tonal = kind === 'm3-tonal';
  const onC = tonal ? '#21005d' : t.ink;
  const valueEl = (size: number, weight: number) => (
    <div data-m="balance" style={{ display: 'flex', alignItems: 'baseline', gap: 2, fontSize: size, fontWeight: weight, letterSpacing: size > 40 ? -1.5 : -1, lineHeight: 1.05, color: onC }}>
      {hidden ? (
        <span style={{ letterSpacing: 4 }}>••••••</span>
      ) : (
        <>
          <span>{whole}</span>
          <span style={{ fontSize: size * 0.55, opacity: 0.55 }}>{cents}</span>
        </>
      )}
    </div>
  );
  const eye = (
    <span role="button" aria-label={hidden ? 'Show balance' : 'Hide balance'} style={{ display: 'inline-grid', placeItems: 'center', width: 28, height: 28, borderRadius: 14, background: t.chip, color: tonal ? '#21005d' : t.sub }}>
      <Icon name={hidden ? 'EyeOff' : 'Eye'} size={15} />
    </span>
  );
  const head = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: android ? 14 : 13, fontWeight: 500, color: tonal ? '#4f378b' : t.sub }}>
      <span style={ellipsis}>{label}</span>
      {eye}
      {account && (
        <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: tonal ? '#21005d' : t.ink, fontWeight: 600, whiteSpace: 'nowrap' }}>
          {account}
          <Icon name="ChevronDown" size={14} />
        </span>
      )}
    </div>
  );
  const deltaEl = delta ? (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, fontSize: 13, color: tonal ? '#4f378b' : t.sub }}>
      <Delta t={t} text={delta} up={up} />
      <span>{str(spec, 'deltaNote')}</span>
    </div>
  ) : null;

  if (ios && kind !== 'ios-glass') {
    return (
      <Root t={t} w={w}>
        {kind === 'ios-wallet' && <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 18 }}>{cardVis(w - 64)}</div>}
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 15, color: t.sub, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            {label}
            <Icon name={hidden ? 'EyeOff' : 'Eye'} size={15} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 4 }}>{valueEl(44, 700)}</div>
          {delta && <div style={{ fontSize: 15, color: hidden ? t.sub : up ? t.pos : t.neg, fontWeight: 600, marginTop: 4 }}>{hidden ? 'Tap to reveal' : `${up ? '▲' : '▼'} ${delta} ${str(spec, 'deltaNote')}`}</div>}
        </div>
        <div data-m="actions" style={{ display: 'flex', justifyContent: 'center', gap: 22, marginTop: 20 }}>
          {actions.map((a) => (
            <div key={a.l} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 52, height: 52, borderRadius: 26, background: t.dark ? '#2c2c2e' : t.accent, color: t.dark ? t.accent : '#fff', display: 'grid', placeItems: 'center' }}>
                <Icon name={a.icon} size={22} strokeWidth={2.2} />
              </span>
              <span style={{ fontSize: 13, fontWeight: 500, color: t.dark ? t.ink : t.accent }}>{a.l}</span>
            </div>
          ))}
        </div>
        {kind === 'ios-hidden' && (
          <div style={{ marginTop: 20 }}>{cardVis(w - 32)}</div>
        )}
      </Root>
    );
  }

  if (kind === 'ios-glass') {
    return (
      <Root t={t} w={w} pad={20}>
        <Card t={t} pad={20} m="card">
          {head}
          <div style={{ marginTop: 8 }}>{valueEl(40, 700)}</div>
          {deltaEl}
          <div style={{ marginTop: 16 }}>{cardVis(w - 80)}</div>
        </Card>
        <div data-m="actions" style={{ display: 'flex', gap: 8, marginTop: 14, padding: 6, borderRadius: 999, background: 'rgba(255,255,255,0.55)', border: '1px solid rgba(255,255,255,0.75)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6), 0 10px 30px -10px rgba(31,41,95,0.35)', backdropFilter: 'blur(20px) saturate(180%)' }}>
          {actions.map((a, i) => (
            <span key={a.l} style={{ flex: 1, height: 44, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 15, fontWeight: 600, background: i === 0 ? t.accent : 'transparent', color: i === 0 ? '#fff' : t.ink }}>
              <Icon name={a.icon} size={17} strokeWidth={2.2} />
              {a.l}
            </span>
          ))}
        </div>
      </Root>
    );
  }

  if (kind === 'web-aurora') {
    return (
      <Root t={t} w={w}>
        <div data-m="hero" style={{ borderRadius: 20, padding: 22, color: '#fff', background: `radial-gradient(100% 80% at 0% 0%, #6366f1 0%, transparent 60%), radial-gradient(90% 90% at 100% 10%, #ec4899 0%, transparent 55%), radial-gradient(90% 80% at 60% 120%, #14b8a6 0%, transparent 60%), #0f172a`, position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, opacity: 0.85 }}>
            {label}
            <span style={{ display: 'inline-grid', placeItems: 'center', width: 26, height: 26, borderRadius: 13, background: 'rgba(255,255,255,0.16)' }}>
              <Icon name={hidden ? 'EyeOff' : 'Eye'} size={14} />
            </span>
          </div>
          <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: -1.5, marginTop: 6, display: 'flex', alignItems: 'baseline' }}>
            {whole}
            <span style={{ fontSize: 22, opacity: 0.6 }}>{cents}</span>
          </div>
          {delta && (
            <div style={{ fontSize: 13, marginTop: 4, opacity: 0.9 }}>
              {up ? '▲' : '▼'} {delta} {str(spec, 'deltaNote')}
            </div>
          )}
          <div data-m="actions" style={{ display: 'grid', gridTemplateColumns: `repeat(${actions.length}, minmax(0, 1fr))`, gap: 8, marginTop: 20 }}>
            {actions.map((a, i) => (
              <span key={a.l} style={{ height: 40, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 14, fontWeight: 600, background: i === 0 ? '#fff' : 'rgba(255,255,255,0.14)', color: i === 0 ? '#0f172a' : '#fff', border: i ? '1px solid rgba(255,255,255,0.18)' : 'none', backdropFilter: 'blur(12px)' }}>
                <Icon name={a.icon} size={16} strokeWidth={2.2} />
                {a.l}
              </span>
            ))}
          </div>
        </div>
      </Root>
    );
  }

  /* web-hero, web-glassdark, m3-tonal, m3-expressive, m3-dark */
  return (
    <Root t={t} w={w} pad={android ? 12 : 16}>
      <Card t={t} pad={android ? 24 : 20} m="card" style={{ background: tonal ? '#eaddff' : exp ? '#f3edf7' : t.card, borderRadius: exp ? 32 : t.r }}>
        {head}
        <div style={{ marginTop: android ? 12 : 8 }}>{valueEl(exp ? 57 : android ? 44 : 36, exp || android ? 400 : 600)}</div>
        {deltaEl}
        {bool(spec, 'showCard') && <div style={{ marginTop: 18 }}>{cardVis(w - 32 - 40)}</div>}
        <div data-m="actions" style={{ display: 'grid', gridTemplateColumns: `repeat(${actions.length}, minmax(0, 1fr))`, gap: 8, marginTop: 20 }}>
          {actions.map((a, i) =>
            android ? (
              <div key={a.l} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <span
                  style={{
                    width: exp ? (i === 0 ? '100%' : 56) : 56,
                    height: 56,
                    borderRadius: exp ? (i === 0 ? 28 : 16) : 16,
                    background: i === 0 ? (t.dark ? '#d0bcff' : '#6750a4') : t.dark ? '#4a4458' : tonal ? '#fff' : '#e8def8',
                    color: i === 0 ? (t.dark ? '#381e72' : '#fff') : t.dark ? '#e8def8' : '#1d192b',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <Icon name={a.icon} size={22} />
                </span>
                <span style={{ fontSize: 12, fontWeight: 500, color: onC }}>{a.l}</span>
              </div>
            ) : (
              <span
                key={a.l}
                style={{
                  height: 40,
                  borderRadius: 10,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  fontSize: 14,
                  fontWeight: 600,
                  background: i === 0 ? t.accent : t.dark ? 'rgba(255,255,255,0.06)' : '#fff',
                  color: i === 0 ? '#fff' : t.ink,
                  border: i === 0 ? 'none' : `1px solid ${t.dark ? 'rgba(255,255,255,0.12)' : '#d0d5dd'}`,
                  boxShadow: !t.dark ? '0 1px 2px rgba(16,24,40,0.05)' : 'none',
                }}
              >
                <Icon name={a.icon} size={16} strokeWidth={2.2} />
                {a.l}
              </span>
            ),
          )}
        </div>
      </Card>
    </Root>
  );
}

/* ================================================================== */
/* 8. Budget progress                                                  */
/* ================================================================== */

interface Budget {
  name: string;
  icon: string;
  color: string;
  spent: number;
  limit: number;
  cur: string;
}
const budgetsOf = (spec: ComponentSpec): Budget[] =>
  pipes(spec, 'rows').map((row) => {
    const [name = '', icon = 'Wallet', color = '#3b5bdb', spent = '0', limit = '1'] = parts(row);
    return { name, icon, color, spent: Number(spent) || 0, limit: Number(limit) || 1, cur: str(spec, 'currency', '$') };
  });
const money = (cur: string, v: number) => `${cur}${Math.round(v).toLocaleString('en-US')}`;

/** Progress track: web thin bar, iOS capsule, M3 Expressive thick bar with gap + stop dot. */
function Track({ t, pc, color, h, pace, exp }: { t: Th; pc: number; color: string; h: number; pace?: number; exp?: boolean }) {
  const over = pc > 1;
  const fill = Math.min(pc, 1) * 100;
  const trackC = t.dark ? 'rgba(255,255,255,0.1)' : t.p === 'android' ? (exp ? '#e8def8' : '#e6e0e9') : t.p === 'ios' ? 'rgba(120,120,128,0.16)' : '#f2f4f7';
  if (exp)
    return (
      <div data-m="track" style={{ display: 'flex', alignItems: 'center', gap: 4, height: h }}>
        <span style={{ width: `${fill}%`, height: h, borderRadius: h / 2, background: over ? t.neg : color }} />
        {fill < 100 && (
          <span style={{ flex: 1, height: h, borderRadius: h / 2, background: trackC, position: 'relative' }}>
            <span style={{ position: 'absolute', right: h / 2 - 2, top: h / 2 - 2, width: 4, height: 4, borderRadius: 2, background: color }} />
          </span>
        )}
      </div>
    );
  return (
    <div data-m="track" style={{ position: 'relative', height: h, borderRadius: h / 2, background: trackC, overflow: 'visible' }}>
      <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${fill}%`, borderRadius: h / 2, background: over ? `repeating-linear-gradient(-45deg, ${t.neg}, ${t.neg} 4px, ${alpha(t.neg.startsWith('#') ? t.neg : '#d92d20', 0.8)} 4px, ${alpha(t.neg.startsWith('#') ? t.neg : '#d92d20', 0.8)} 8px)` : color }} />
      {pace !== undefined && <span title="Expected pace" style={{ position: 'absolute', left: `${pace * 100}%`, top: -3, bottom: -3, width: 2, borderRadius: 1, background: t.ink, opacity: 0.55 }} />}
    </div>
  );
}

/**
 * Budget progress kinds: `web-list` category rows with pace marker · `web-segmented` one stacked
 * bar + legend · `web-glassdark` · `ios-grouped` inset grouped rows · `ios-glass` Liquid Glass tiles ·
 * `ios-dark` dark summary + rows · `m3-list` · `m3-expressive` thick bars with stop indicator ·
 * `m3-cards` tonal tiles.
 */
export function BudgetProgressR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'web-list');
  const t = themeOf(spec, platform);
  const w = num(spec, 'width', platform === 'web' ? 400 : 360);
  const rows = budgetsOf(spec);
  const title = str(spec, 'title', 'October budget');
  const daysLeft = str(spec, 'daysLeft');
  const pace = Number.isNaN(num(spec, 'pace', NaN)) ? undefined : num(spec, 'pace');
  const cur = str(spec, 'currency', '$');
  const spent = rows.reduce((a, r) => a + r.spent, 0);
  const limit = rows.reduce((a, r) => a + r.limit, 0);
  const android = platform === 'android';
  const ios = platform === 'ios';
  const exp = kind === 'm3-expressive';
  const left = limit - spent;

  const summary = (
    <div data-m="summary">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: ios ? 17 : android ? 16 : 15, fontWeight: 600, flex: 1, ...ellipsis }}>{title}</span>
        {daysLeft && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 600, padding: android ? '4px 10px' : '3px 8px', borderRadius: 999, background: t.chip, color: t.sub, whiteSpace: 'nowrap' }}>
            <Icon name="CalendarDays" size={13} />
            {daysLeft}
          </span>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 8 }}>
        <span style={{ fontSize: exp ? 44 : 28, fontWeight: android ? 500 : 700, letterSpacing: -0.8, color: left < 0 ? t.neg : t.ink }}>{money(cur, Math.abs(left))}</span>
        <span style={{ fontSize: 14, color: t.sub }}>{left < 0 ? 'over budget' : `left of ${money(cur, limit)}`}</span>
      </div>
    </div>
  );

  if (kind === 'web-segmented') {
    return (
      <Root t={t} w={w}>
        <Card t={t} pad={20} m="card">
          {summary}
          <div data-m="stacked-bar" style={{ display: 'flex', gap: 2, height: 12, borderRadius: 6, overflow: 'hidden', marginTop: 14, background: t.chip }}>
            {rows.map((r) => (
              <span key={r.name} style={{ width: `${(r.spent / limit) * 100}%`, background: r.color }} />
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: t.sub, marginTop: 6 }}>
            <span>{money(cur, spent)} spent</span>
            <span>{Math.round((spent / limit) * 100)}%</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '10px 16px', marginTop: 16, paddingTop: 14, borderTop: `1px solid ${t.line}` }}>
            {rows.map((r) => {
              const over = r.spent > r.limit;
              return (
                <div key={r.name} style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 2, background: r.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 13, flex: 1, ...ellipsis }}>{r.name}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: over ? t.neg : t.ink }}>{over ? `+${money(cur, r.spent - r.limit)}` : money(cur, r.spent)}</span>
                </div>
              );
            })}
          </div>
        </Card>
      </Root>
    );
  }

  if (kind === 'ios-glass' || kind === 'm3-cards') {
    return (
      <Root t={t} w={w} pad={kind === 'ios-glass' ? 20 : 12}>
        <div style={{ padding: '0 4px 12px' }}>{summary}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: kind === 'ios-glass' ? 12 : 8 }}>
          {rows.map((r) => {
            const pc = r.spent / r.limit;
            const over = pc > 1;
            return (
              <div key={r.name} data-m={over ? 'tile-over' : 'tile'} style={cardStyle(t, { padding: 14, borderRadius: android ? 20 : t.r, background: over && android ? (t.dark ? '#601410' : '#f9dedc') : t.card })}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ width: 32, height: 32, borderRadius: android ? 16 : 9, background: alpha(r.color, 0.16), color: r.color, display: 'grid', placeItems: 'center' }}>
                    <Icon name={r.icon} size={17} strokeWidth={2.2} />
                  </span>
                  {over && <Icon name="TriangleAlert" size={16} color={t.neg} />}
                </div>
                <div style={{ fontSize: 14, fontWeight: 600, marginTop: 10, ...ellipsis }}>{r.name}</div>
                <div style={{ fontSize: 13, color: over ? t.neg : t.sub, marginTop: 2, ...ellipsis }}>{over ? `${money(cur, r.spent - r.limit)} over` : `${money(cur, r.limit - r.spent)} left`}</div>
                <div style={{ marginTop: 10 }}>
                  <Track t={t} pc={pc} color={r.color} h={6} />
                </div>
              </div>
            );
          })}
        </div>
      </Root>
    );
  }

  const listed = ios || kind === 'm3-list';
  return (
    <Root t={t} w={w} pad={android ? 12 : 16}>
      <div style={listed ? {} : cardStyle(t, { padding: 20, borderRadius: exp ? 28 : t.r })}>
        <div style={listed ? cardStyle(t, { padding: 16, marginBottom: 12 }) : {}}>
          {summary}
          <div style={{ marginTop: 12 }}>
            <Track t={t} pc={spent / limit} color={t.accent} h={exp ? 16 : 8} pace={exp ? undefined : pace} exp={exp} />
          </div>
          {pace !== undefined && !exp && (
            <div style={{ fontSize: 12, color: t.sub, marginTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 2, height: 10, background: t.ink, opacity: 0.55, borderRadius: 1 }} />
              Today’s pace: {money(cur, limit * pace)}
            </div>
          )}
        </div>
        <div data-m="list" style={listed ? cardStyle(t, { padding: 0, overflow: 'hidden' }) : { marginTop: 18 }}>
          {rows.map((r, i) => {
            const pc = r.spent / r.limit;
            const over = pc > 1;
            return (
              <div key={r.name} data-m={over ? 'row-over' : 'row'} style={{ padding: listed ? '12px 16px' : '12px 0', borderTop: i ? `${ios ? 0.5 : 1}px solid ${t.line}` : listed ? 'none' : `1px solid ${t.line}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ width: 36, height: 36, borderRadius: android ? 18 : ios ? 8 : 10, background: ios ? r.color : alpha(r.color, t.dark ? 0.22 : 0.14), color: ios ? '#fff' : r.color, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <Icon name={r.icon} size={18} strokeWidth={2.2} />
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                      <span style={{ fontSize: ios ? 17 : 15, fontWeight: ios ? 400 : 500, flex: 1, ...ellipsis }}>{r.name}</span>
                      <span style={{ fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap', color: over ? t.neg : t.ink }}>
                        {money(cur, r.spent)}
                        <span style={{ fontWeight: 400, color: t.sub }}> / {money(cur, r.limit)}</span>
                      </span>
                    </div>
                    <div style={{ marginTop: 8 }}>
                      <Track t={t} pc={pc} color={r.color} h={exp ? 12 : ios ? 6 : 6} exp={exp} />
                    </div>
                    <div style={{ fontSize: 12, marginTop: 5, color: over ? t.neg : t.sub, fontWeight: over ? 600 : 400, display: 'flex', alignItems: 'center', gap: 4 }}>
                      {over && <Icon name="TriangleAlert" size={12} />}
                      {over ? `${money(cur, r.spent - r.limit)} over budget` : `${money(cur, r.limit - r.spent)} left · ${Math.round(pc * 100)}%`}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Root>
  );
}

/* ================================================================== */
/* 9. Activity heatmap                                                 */
/* ================================================================== */

/** Deterministic activity levels (0–4): weekday rhythm + slow trend + seeded noise; last `streak` days active. */
function levels(count: number, seed: number, streak: number, density = 0.7): number[] {
  let s = seed * 9301 + 49297;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const out: number[] = Array.from({ length: count }, (_, i) => {
    const dow = i % 7;
    const weekend = dow === 0 || dow === 6;
    const trend = 0.6 + 0.4 * (i / count);
    const r = rnd();
    if (r > density * (weekend ? 0.55 : 1)) return 0;
    const v = rnd() * trend * (weekend ? 0.6 : 1);
    return v > 0.75 ? 4 : v > 0.5 ? 3 : v > 0.25 ? 2 : 1;
  });
  for (let i = 0; i < streak && i < count; i++) out[count - 1 - i] = Math.max(1, out[count - 1 - i]);
  if (count - 1 - streak >= 0) out[count - 1 - streak] = 0;
  return out;
}

/**
 * Activity heatmap kinds: `web-github` 26-week contribution grid · `web-calendar` month habit
 * calendar · `web-glassdark` dark grid + stat bento · `ios-month` Fitness-style month with
 * streak · `ios-year` compact year grid · `ios-glass` Liquid Glass widget · `m3-github` ·
 * `m3-month` M3 Expressive month with shape contrast · `m3-dark`.
 */
export function ActivityHeatmapR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'web-github');
  const t = themeOf(spec, platform);
  const w = num(spec, 'width', platform === 'web' ? 440 : 360);
  const title = str(spec, 'title');
  const total = str(spec, 'total');
  const streak = num(spec, 'streak', 0);
  const seed = num(spec, 'seed', 7);
  const scale = pipes(spec, 'scale');
  const pal = scale.length === 5 ? scale : t.dark ? ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'] : ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'];
  const android = platform === 'android';
  const ios = platform === 'ios';
  const stats = pipes(spec, 'stats').map(parts);
  const legend = (
    <div data-m="legend" style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: t.sub }}>
      <span style={{ marginRight: 2 }}>Less</span>
      {pal.map((c) => (
        <span key={c} style={{ width: 11, height: 11, borderRadius: android ? 4 : 2.5, background: c, boxShadow: t.dark ? 'none' : 'inset 0 0 0 1px rgba(27,31,36,0.06)' }} />
      ))}
      <span style={{ marginLeft: 2 }}>More</span>
    </div>
  );
  const streakChip = streak ? (
    <span data-m="streak" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 600, padding: android ? '6px 12px' : '4px 10px', borderRadius: 999, background: t.dark ? 'rgba(255,149,0,0.18)' : '#fff4e5', color: t.dark ? '#ffb340' : '#c4320a', whiteSpace: 'nowrap' }}>
      <Icon name="Flame" size={14} fill="currentColor" />
      {streak}-day streak
    </span>
  ) : null;

  /* month calendar variants */
  if (kind === 'web-calendar' || kind === 'ios-month' || kind === 'm3-month') {
    const days = num(spec, 'days', 31);
    const start = num(spec, 'startDow', 4); // 0 = Sunday
    const today = num(spec, 'today', 27);
    const lv = levels(today, seed, streak, 0.78);
    const month = str(spec, 'month', 'October 2026');
    const exp = kind === 'm3-month';
    const cell = Math.floor((w - 32 - 40 - 6 * 6) / 7);
    const wk = ios || exp ? ['S', 'M', 'T', 'W', 'T', 'F', 'S'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return (
      <Root t={t} w={w}>
        <Card t={t} pad={20} m="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: ios ? 20 : exp ? 22 : 15, fontWeight: ios ? 700 : exp ? 500 : 600, ...ellipsis }}>{month}</div>
              {title && <div style={{ fontSize: 13, color: t.sub, marginTop: 2, ...ellipsis }}>{title}</div>}
            </div>
            {streakChip}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(7, ${cell}px)`, gap: 6, marginTop: 16, justifyContent: 'space-between' }}>
            {wk.map((d, i) => (
              <span key={i} style={{ textAlign: 'center', fontSize: 11, fontWeight: 600, color: t.faint }}>
                {d}
              </span>
            ))}
            {Array.from({ length: start }, (_, i) => (
              <span key={`e${i}`} />
            ))}
            {Array.from({ length: days }, (_, i) => {
              const day = i + 1;
              const future = day > today;
              const l = future ? -1 : lv[i];
              const isToday = day === today;
              const bg = l < 0 ? 'transparent' : pal[l];
              const lightText = l >= 3;
              const round = ios || (exp && l === 4);
              return (
                <span
                  key={day}
                  data-m={isToday ? 'today' : undefined}
                  style={{
                    height: cell,
                    borderRadius: round ? cell / 2 : exp ? 12 : 8,
                    background: bg,
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: 13,
                    fontWeight: isToday ? 700 : 500,
                    color: l < 0 ? t.faint : lightText ? '#fff' : t.ink,
                    boxShadow: isToday ? `0 0 0 2px ${t.card.startsWith('rgba') ? '#fff' : t.card}, 0 0 0 4px ${t.ink}` : 'none',
                    border: l < 0 ? `1px dashed ${t.line}` : 'none',
                    boxSizing: 'border-box',
                  }}
                >
                  {day}
                </span>
              );
            })}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, gap: 8 }}>
            <span style={{ fontSize: 13, color: t.sub, ...ellipsis }}>{total}</span>
            {legend}
          </div>
        </Card>
      </Root>
    );
  }

  /* week-column grid variants */
  const weeks = num(spec, 'weeks', 26);
  const gap = num(spec, 'gap', 3);
  const dayLabels = platform === 'web' || android;
  const labelW = dayLabels ? 26 : 0;
  const pad = 20;
  const cell = Math.floor((w - 32 - pad * 2 - labelW - gap * (weeks - 1)) / weeks);
  const lv = levels(weeks * 7, seed, streak);
  const months = pipes(spec, 'months');
  const radius = android ? Math.max(3, cell * 0.3) : ios ? cell * 0.28 : 2.5;
  const hoverRaw = num(spec, 'hover', -1);
  const grid = (
    <div style={{ display: 'flex', gap: 0 }}>
      {dayLabels && (
        <div style={{ width: labelW, display: 'grid', gridTemplateRows: `repeat(7, ${cell}px)`, rowGap: gap, marginTop: months.length ? 18 : 0, fontSize: 10, color: t.faint }}>
          {['', 'Mon', '', 'Wed', '', 'Fri', ''].map((d, i) => (
            <span key={i} style={{ lineHeight: `${cell}px` }}>
              {d}
            </span>
          ))}
        </div>
      )}
      <div style={{ position: 'relative' }}>
        {months.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${months.length}, minmax(0, 1fr))`, height: 18, fontSize: 11, color: t.sub }}>
            {months.map((m) => (
              <span key={m}>{m}</span>
            ))}
          </div>
        )}
        <div data-m="grid" style={{ display: 'grid', gridAutoFlow: 'column', gridTemplateRows: `repeat(7, ${cell}px)`, gridAutoColumns: `${cell}px`, gap }}>
          {lv.map((l, i) => (
            <span key={i} style={{ width: cell, height: cell, borderRadius: radius, background: pal[l], boxShadow: i === hoverRaw ? `0 0 0 1.5px ${t.ink}` : t.dark ? 'none' : 'inset 0 0 0 1px rgba(27,31,36,0.05)' }} />
          ))}
        </div>
        {hoverRaw >= 0 && str(spec, 'tip') && (
          <div
            data-m="tooltip"
            style={{
              position: 'absolute',
              left: Math.min(Math.floor(hoverRaw / 7) * (cell + gap) - 70, w - 32 - pad * 2 - labelW - 170),
              top: (months.length ? 18 : 0) + (hoverRaw % 7) * (cell + gap) - 34,
              width: 170,
              textAlign: 'center',
              fontSize: 12,
              padding: '6px 8px',
              borderRadius: 6,
              background: t.dark ? '#f5f7fa' : '#101828',
              color: t.dark ? '#101828' : '#fff',
              boxSizing: 'border-box',
            }}
          >
            {str(spec, 'tip')}
          </div>
        )}
      </div>
    </div>
  );
  const exp = kind === 'm3-github';
  return (
    <Root t={t} w={w} pad={kind === 'ios-glass' ? 20 : 16}>
      <Card t={t} pad={pad} m="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: ios ? 17 : android ? 16 : 15, fontWeight: 600, ...ellipsis }}>{title}</div>
            {total && <div style={{ fontSize: 13, color: t.sub, marginTop: 2, ...ellipsis }}>{total}</div>}
          </div>
          {streakChip}
        </div>
        {grid}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: dayLabels ? 'space-between' : 'flex-end', marginTop: 12, gap: 8 }}>
          {dayLabels && <span style={{ fontSize: 12, color: t.sub }}>{str(spec, 'footnote')}</span>}
          {legend}
        </div>
        {stats.length > 0 && (
          <div data-m="stats" style={{ display: 'grid', gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))`, gap: 8, marginTop: 16 }}>
            {stats.map(([v = '', l = ''], i) => (
              <div key={i} style={{ padding: '10px 12px', borderRadius: exp ? 16 : android ? 16 : 10, background: t.chip }}>
                <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: -0.3 }}>{v}</div>
                <div style={{ fontSize: 12, color: t.sub, ...ellipsis }}>{l}</div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </Root>
  );
}

/* ================================================================== */
/* 10. Leaderboard                                                     */
/* ================================================================== */

interface Ranked {
  rank: number;
  name: string;
  score: string;
  change: number;
  you: boolean;
  color: string;
  meta: string;
}
const rankedOf = (spec: ComponentSpec): Ranked[] =>
  pipes(spec, 'rows').map((row, i) => {
    const [rank = '', name = '', score = '', change = '0', you = '', color = '', meta = ''] = parts(row);
    return { rank: Number(rank) || i + 1, name, score, change: Number(change) || 0, you: you === 'you', color: color || ['#7c3aed', '#0ea5e9', '#f97316', '#10b981', '#ec4899', '#6366f1', '#eab308'][i % 7], meta };
  });
const initials = (n: string) =>
  n
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((x) => x[0])
    .join('')
    .toUpperCase();

function Avatar({ r, size, ring }: { r: Ranked; size: number; ring?: string }) {
  return (
    <span style={{ width: size, height: size, borderRadius: size / 2, background: `linear-gradient(135deg, ${r.color}, ${alpha(r.color, 0.65)})`, color: '#fff', display: 'grid', placeItems: 'center', fontSize: size * 0.36, fontWeight: 700, flexShrink: 0, boxShadow: ring ? `0 0 0 2px #fff, 0 0 0 4px ${ring}` : 'none' }}>
      {initials(r.name)}
    </span>
  );
}

function RankChange({ t, c }: { t: Th; c: number }) {
  if (!c)
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', width: 34, justifyContent: 'flex-end', color: t.faint }}>
        <Icon name="Minus" size={12} strokeWidth={2.6} />
      </span>
    );
  return (
    <span data-m="rank-change" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1, width: 34, fontSize: 12, fontWeight: 600, color: c > 0 ? t.pos : t.neg }}>
      <Icon name={c > 0 ? 'ChevronUp' : 'ChevronDown'} size={13} strokeWidth={2.8} />
      {Math.abs(c)}
    </span>
  );
}

const MEDAL = ['#f5b301', '#a8b2bd', '#c97a3d'];

/**
 * Leaderboard kinds: `web-podium` podium + ranked list + pinned "you" row · `web-table` dense table
 * with rank change · `web-glassdark` glassy dark podium · `ios-league` league with promotion zone ·
 * `ios-list` inset grouped with medals · `ios-glass` Liquid Glass podium · `m3-podium` ·
 * `m3-list` · `m3-expressive` oversized rank shapes.
 */
export function LeaderboardR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'web-podium');
  const t = themeOf(spec, platform);
  const w = num(spec, 'width', platform === 'web' ? 400 : 360);
  const rows = rankedOf(spec);
  const title = str(spec, 'title', 'Leaderboard');
  const sub = str(spec, 'sub');
  const unit = str(spec, 'unit');
  const android = platform === 'android';
  const ios = platform === 'ios';
  const podium = kind.includes('podium') || kind === 'web-glassdark' || kind === 'ios-glass';
  const exp = kind === 'm3-expressive';
  const promote = num(spec, 'promote', 0);
  const top3 = rows.slice(0, 3);
  const rest = podium ? rows.slice(3) : rows;
  const youRow = rows.find((r) => r.you);
  const visible = rest.filter((r) => !r.you || rest.indexOf(r) < num(spec, 'visible', 99));
  const pinYou = bool(spec, 'pinYou') && youRow;
  const listRows = pinYou ? visible.filter((r) => !r.you) : visible;
  const hl = t.dark ? alpha(t.accent.startsWith('#') ? t.accent : '#6172f3', 0.18) : alpha(t.accent.startsWith('#') ? t.accent : '#3b5bdb', 0.09);

  const header = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: ios ? 22 : android ? 22 : 16, fontWeight: ios ? 700 : android ? 400 : 600, ...ellipsis }}>{title}</div>
        {sub && <div style={{ fontSize: 13, color: t.sub, marginTop: 2, display: 'flex', alignItems: 'center', gap: 4, ...ellipsis }}><Icon name="Clock" size={13} />{sub}</div>}
      </div>
      {str(spec, 'badge') && (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, padding: '5px 10px', borderRadius: 999, background: t.chip, whiteSpace: 'nowrap' }}>
          <Icon name="Trophy" size={14} color="#f5b301" />
          {str(spec, 'badge')}
        </span>
      )}
    </div>
  );

  const podiumEl = (
    <div data-m="podium" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr)', alignItems: 'end', gap: 8, marginBottom: 14 }}>
      {[1, 0, 2].map((idx) => {
        const r = top3[idx];
        if (!r) return <span key={idx} />;
        const hgt = [92, 68, 52][idx];
        return (
          <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 0 }}>
            {idx === 0 && <Icon name="Crown" size={20} color={MEDAL[0]} fill={MEDAL[0]} style={{ marginBottom: 2 }} />}
            <Avatar r={r} size={idx === 0 ? 56 : 46} ring={MEDAL[idx]} />
            <div style={{ fontSize: 13, fontWeight: 600, marginTop: 8, maxWidth: '100%', textAlign: 'center', ...ellipsis }}>{r.you ? 'You' : r.name.split(' ')[0]}</div>
            <div style={{ fontSize: 12, color: t.sub, whiteSpace: 'nowrap' }}>
              {r.score}
              {unit && ` ${unit}`}
            </div>
            <div
              style={{
                width: '100%',
                height: hgt,
                marginTop: 8,
                borderRadius: android ? '20px 20px 8px 8px' : '10px 10px 4px 4px',
                background: t.mode === 'glass' ? 'rgba(255,255,255,0.55)' : t.dark ? `linear-gradient(180deg, ${alpha(MEDAL[idx], 0.35)}, ${alpha(MEDAL[idx], 0.05)})` : `linear-gradient(180deg, ${alpha(MEDAL[idx], 0.32)}, ${alpha(MEDAL[idx], 0.08)})`,
                border: t.mode === 'glass' ? '1px solid rgba(255,255,255,0.8)' : 'none',
                boxShadow: t.mode === 'glass' ? 'inset 0 1px 0 rgba(255,255,255,0.7)' : 'none',
                display: 'grid',
                placeItems: 'start center',
                paddingTop: 8,
                boxSizing: 'border-box',
                fontSize: 22,
                fontWeight: 800,
                color: t.dark ? '#fff' : alpha('#101828', 0.7),
              }}
            >
              {r.rank}
            </div>
          </div>
        );
      })}
    </div>
  );

  const row = (r: Ranked, i: number, pinned = false) => {
    const medal = !podium && r.rank <= 3;
    return (
      <div key={`${r.rank}${pinned ? 'p' : ''}`}>
        {promote > 0 && !pinned && r.rank === promote + 1 && (
          <div data-m="promotion-line" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 16px', fontSize: 11, fontWeight: 700, color: t.pos, letterSpacing: 0.4, textTransform: 'uppercase' }}>
            <Icon name="ArrowUp" size={12} strokeWidth={3} />
            Promotion zone
            <span style={{ flex: 1, height: 1, background: alpha(t.pos.startsWith('#') ? t.pos : '#34c759', 0.5) }} />
          </div>
        )}
        <div
          data-m={r.you ? 'row-you' : 'row'}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            minHeight: android ? 64 : ios ? 56 : 52,
            padding: '6px 16px',
            boxSizing: 'border-box',
            background: r.you ? hl : exp ? t.card : 'transparent',
            borderRadius: exp ? 20 : r.you && !pinned && android ? 16 : 0,
            borderTop: !exp && i && !r.you && !pinned ? `${ios ? 0.5 : 1}px solid ${t.line}` : 'none',
            boxShadow: r.you && pinned ? `0 -8px 20px -12px rgba(16,24,40,0.25)` : 'none',
            marginBottom: exp ? 4 : 0,
          }}
        >
          {exp ? (
            <span style={{ width: 40, height: 40, borderRadius: r.rank <= 3 ? 20 : 12, background: r.rank <= 3 ? MEDAL[r.rank - 1] : t.dark ? '#4a4458' : '#e8def8', color: r.rank <= 3 ? '#fff' : '#1d192b', display: 'grid', placeItems: 'center', fontSize: 18, fontWeight: 700, flexShrink: 0 }}>{r.rank}</span>
          ) : medal ? (
            <span style={{ width: 24, height: 24, borderRadius: 12, background: MEDAL[r.rank - 1], color: '#fff', display: 'grid', placeItems: 'center', fontSize: 12, fontWeight: 800, flexShrink: 0 }}>{r.rank}</span>
          ) : (
            <span style={{ width: 24, textAlign: 'center', fontSize: 14, fontWeight: 600, color: t.sub, flexShrink: 0 }}>{r.rank}</span>
          )}
          <Avatar r={r} size={android ? 40 : 34} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: ios ? 17 : android ? 16 : 14, fontWeight: r.you ? 700 : ios ? 400 : 500, ...ellipsis }}>
              {r.name}
              {r.you && <span style={{ fontSize: 12, fontWeight: 600, color: t.accent, marginLeft: 6 }}>You</span>}
            </div>
            {r.meta && <div style={{ fontSize: 12, color: t.sub, ...ellipsis }}>{r.meta}</div>}
          </div>
          <span style={{ fontSize: android ? 15 : 14, fontWeight: 600, whiteSpace: 'nowrap' }}>
            {r.score}
            {unit && platform === 'web' && <span style={{ fontWeight: 400, color: t.sub }}> {unit}</span>}
          </span>
          <RankChange t={t} c={r.change} />
        </div>
      </div>
    );
  };

  if (kind === 'web-table') {
    return (
      <Root t={t} w={w}>
        <div style={cardStyle(t, { padding: 0, overflow: 'hidden' })}>
          <div style={{ padding: '16px 16px 2px' }}>{header}</div>
          <div style={{ display: 'flex', fontSize: 12, fontWeight: 500, color: t.sub, padding: '8px 16px', background: '#f9fafb', borderTop: `1px solid ${t.line}`, borderBottom: `1px solid ${t.line}` }}>
            <span style={{ width: 36 }}>#</span>
            <span style={{ flex: 1 }}>Name</span>
            <span style={{ width: 84, textAlign: 'right' }}>{str(spec, 'scoreLabel', 'Score')}</span>
          </div>
          {listRows.map((r, i) => row(r, i))}
        </div>
      </Root>
    );
  }

  return (
    <Root t={t} w={w} pad={kind === 'ios-glass' ? 20 : android ? 12 : 16}>
      <Card t={t} pad={0} m="card" style={{ overflow: 'hidden', background: exp ? 'transparent' : t.card, border: exp ? 'none' : t.border, boxShadow: exp ? 'none' : t.shadow }}>
        <div style={{ padding: exp ? '8px 4px 0' : '16px 16px 0' }}>{header}</div>
        {podium && <div style={{ padding: '0 16px' }}>{podiumEl}</div>}
        <div data-m="list" style={{ padding: exp ? 0 : '0 0 4px', borderTop: podium && !exp ? `1px solid ${t.line}` : 'none' }}>{listRows.map((r, i) => row(r, i))}</div>
        {pinYou && youRow && (
          <div style={{ borderTop: `1px solid ${t.line}` }}>
            {row(youRow, 0, true)}
          </div>
        )}
      </Card>
    </Root>
  );
}

/* ------------------------------------------------------------------ */

export const RENDERERS_B06: Record<string, ComponentType<RenderProps>> = {
  'kpi-card': KpiCardR,
  'line-chart': LineChartR,
  'bar-chart': BarChartR,
  'donut-chart': DonutChartR,
  'sparkline-row': SparklineRowR,
  'transaction-row': TransactionRowR,
  'balance-card': BalanceCardR,
  'budget-progress': BudgetProgressR,
  'activity-heatmap': ActivityHeatmapR,
  'leaderboard': LeaderboardR,
};
