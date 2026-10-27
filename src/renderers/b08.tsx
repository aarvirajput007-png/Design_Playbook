/**
 * Batch 08 — Navigation & wayfinding: breadcrumbs, pagination, command menu, mega menu, back to
 * top, wizard footer, table of contents, floating dock, filter bar and account switcher.
 * Every product, workspace and person is fictional.
 */
import type { ComponentType, CSSProperties, ReactNode } from 'react';
import { PLATFORM_FONT } from '../lib/platform';
import type { ComponentSpec, Platform } from '../types';
import { Icon, alpha, bool, num, str, type RenderProps } from './util';

/** `|`-separated list that keeps empty entries so position i always belongs to item i. */
const pipes = (spec: ComponentSpec, key: string): string[] => {
  const raw = str(spec, key);
  return raw ? raw.split('|').map((s) => s.trim()) : [];
};
/** `a::b::c` record inside a pipe list. */
const parts = (s: string): string[] => s.split('::').map((x) => x.trim());
const kindOf = (spec: ComponentSpec, fallback: string) => str(spec, 'kind', fallback);

const INK = '#101828';
const SUB = '#667085';
const LINE = '#eaecf0';
const FAINT = '#98a2b3';
const IB = '#007aff';
const IBG = '#f2f2f7';
const ISEP = 'rgba(60,60,67,0.18)';
const ISUB = 'rgba(60,60,67,0.6)';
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
  tertCont: '#ffd8e4',
};

const GLASS: CSSProperties = {
  background: 'rgba(255,255,255,0.62)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6), 0 8px 28px rgba(0,0,0,0.12)',
  border: '0.5px solid rgba(255,255,255,0.55)',
};
const GLASS_DARK: CSSProperties = {
  background: 'rgba(30,30,36,0.55)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.14), 0 12px 32px rgba(0,0,0,0.4)',
  border: '0.5px solid rgba(255,255,255,0.12)',
};
const AURORA = 'radial-gradient(120% 80% at 10% 0%, #c7d2fe 0%, transparent 55%), radial-gradient(90% 70% at 100% 30%, #fbcfe8 0%, transparent 60%), radial-gradient(100% 80% at 40% 100%, #bae6fd 0%, transparent 60%), #f5f3ff';
const AURORA_DARK = 'radial-gradient(90% 70% at 0% 0%, rgba(99,102,241,0.55) 0%, transparent 60%), radial-gradient(80% 70% at 100% 20%, rgba(236,72,153,0.4) 0%, transparent 60%), radial-gradient(90% 80% at 50% 100%, rgba(14,165,233,0.35) 0%, transparent 60%), #0b0b12';

const root = (platform: Platform, width: number, style: CSSProperties = {}): CSSProperties => ({ width, fontFamily: PLATFORM_FONT[platform], boxSizing: 'border-box', ...style });
const nw: CSSProperties = { whiteSpace: 'nowrap' };

const AV_COLORS = ['#7a5af8', '#ee46bc', '#0ba5ec', '#f79009', '#12b76a', '#f04438', '#6172f3', '#15b79e'];
function Avatar({ name, size = 28, i = 0, radius, ring }: { name: string; size?: number; i?: number; radius?: number; ring?: string }) {
  const initials = name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center"
      style={{ width: size, height: size, borderRadius: radius ?? size / 2, background: `linear-gradient(135deg, ${AV_COLORS[i % AV_COLORS.length]}, ${alpha(AV_COLORS[(i + 3) % AV_COLORS.length], 0.85)})`, color: '#fff', fontSize: Math.round(size * 0.38), fontWeight: 600, boxShadow: ring ? `0 0 0 2px ${ring}` : undefined }}
    >
      {initials}
    </span>
  );
}

function Kbd({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return (
    <kbd className="inline-grid place-items-center" style={{ minWidth: 20, height: 20, padding: '0 5px', borderRadius: 5, fontFamily: 'inherit', fontSize: 11.5, fontWeight: 500, color: dark ? 'rgba(255,255,255,0.7)' : SUB, background: dark ? 'rgba(255,255,255,0.08)' : '#f2f4f7', boxShadow: dark ? 'inset 0 -1px 0 rgba(255,255,255,0.08)' : `inset 0 -1px 0 ${LINE}, 0 0 0 1px ${LINE}` }}>
      {children}
    </kbd>
  );
}

function StatusBar({ p, dark }: { p: Platform; dark?: boolean }) {
  const c = dark ? '#fff' : p === 'android' ? M.onSurface : '#000';
  if (p === 'android')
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
    <div className="relative z-10 flex shrink-0 items-center justify-between" style={{ height: 44, padding: '0 26px 0 32px', fontSize: 16, fontWeight: 600, color: c }}>
      <span>9:41</span>
      <span className="flex items-center" style={{ gap: 5 }}>
        <Icon name="Signal" size={15} strokeWidth={2.6} />
        <Icon name="Wifi" size={15} strokeWidth={2.6} />
        <Icon name="BatteryFull" size={20} strokeWidth={1.8} />
      </span>
    </div>
  );
}

/** A phone-sized screen with a status bar. */
function Phone({ p, w, h, bg, dark, children, m }: { p: Platform; w: number; h: number; bg: string; dark?: boolean; children: ReactNode; m?: string }) {
  return (
    <div data-m-root data-m={m} className="relative flex flex-col overflow-hidden" style={root(p, w, { height: h, background: bg, borderRadius: p === 'ios' ? 40 : 28, color: dark ? '#fff' : p === 'ios' ? '#000' : M.onSurface, boxShadow: '0 0 0 1px rgba(16,24,40,0.08), 0 20px 40px -16px rgba(16,24,40,0.25)' })}>
      <StatusBar p={p} dark={dark} />
      {children}
    </div>
  );
}

function HomeIndicator({ dark }: { dark?: boolean }) {
  return <span className="absolute" style={{ bottom: 8, left: '50%', transform: 'translateX(-50%)', width: 134, height: 5, borderRadius: 3, background: dark ? 'rgba(255,255,255,0.85)' : '#000' }} />;
}

/** Realistic text paragraph lines for article backdrops (real copy, not grey bars). */
function Para({ text, color, size = 15, lh = 1.5 }: { text: string; color: string; size?: number; lh?: number }) {
  return <p style={{ fontSize: size, lineHeight: lh, color, margin: 0 }}>{text}</p>;
}

/* ================================================================== */
/* 1. Breadcrumbs                                                       */
/* ================================================================== */

/**
 * kinds: web-default (slash separators, "…" menu open) · web-header (chevrons above a page header)
 * · web-switcher (monochrome scope switcher, trend) · ios-back (back title + large title)
 * · ios-history (Liquid Glass back-button history menu, trend) · ios-title-menu (Files-style title
 * path menu) · m3-chips (path chips) · m3-topbar (top app bar subtitle path) · m3-expressive (trend)
 */
export function BreadcrumbsR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'web-default');
  const items = pipes(spec, 'items');
  const hidden = pipes(spec, 'hidden');
  const accent = str(spec, 'accent', platform === 'ios' ? IB : platform === 'android' ? M.primary : '#3b5bdb');
  const w = num(spec, 'width', platform === 'web' ? 460 : 360);
  const last = items.length - 1;

  if (kind === 'web-default' || kind === 'web-header') {
    const slash = kind === 'web-default';
    const sep = (i: number) => (
      <span key={`s${i}`} aria-hidden style={{ color: '#d0d5dd', fontSize: 15, display: 'grid', placeItems: 'center' }}>
        {slash ? '/' : <Icon name="ChevronRight" size={14} color={FAINT} />}
      </span>
    );
    const crumbs: ReactNode[] = [];
    items.forEach((it, i) => {
      if (i > 0) crumbs.push(sep(i));
      if (i === 1 && hidden.length && slash) {
        crumbs.push(
          <span key="more" className="relative">
            <span data-m="overflow" aria-label="Show hidden pages" aria-expanded className="grid place-items-center" style={{ width: 28, height: 24, borderRadius: 6, background: '#f2f4f7', color: INK }}>
              <Icon name="Ellipsis" size={16} />
            </span>
            <span data-m="overflow-menu" role="menu" className="absolute flex flex-col" style={{ top: 30, left: -6, width: 200, padding: 4, borderRadius: 10, background: '#fff', boxShadow: `0 0 0 1px ${LINE}, 0 12px 24px -6px rgba(16,24,40,0.18)`, zIndex: 2 }}>
              {hidden.map((h) => (
                <span key={h} role="menuitem" className="flex items-center truncate" style={{ height: 32, gap: 8, padding: '0 8px', borderRadius: 6, fontSize: 13.5, color: INK, ...nw }}>
                  <Icon name="Folder" size={14} color={SUB} />
                  {h}
                </span>
              ))}
            </span>
          </span>,
        );
        crumbs.push(sep(100 + i));
      }
      const cur = i === last;
      crumbs.push(
        <span key={it} data-m={cur ? 'current' : undefined} aria-current={cur ? 'page' : undefined} className="flex items-center truncate" style={{ gap: 6, fontSize: 14, fontWeight: cur ? 600 : 500, color: cur ? INK : SUB, padding: cur && slash ? '2px 8px' : undefined, borderRadius: 6, background: cur && slash ? alpha(accent, 0.08) : undefined, maxWidth: 150, ...nw }}>
          {i === 0 && <Icon name="House" size={15} color={SUB} />}
          {i === 0 && slash ? <span className="sr-only">{it}</span> : it}
        </span>,
      );
    });
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: slash ? '14px 16px 124px' : '16px 20px', gap: 14, borderRadius: 14, background: '#fff', boxShadow: `0 0 0 1px ${LINE}` })}>
        <nav aria-label="Breadcrumb" data-m="trail" className="flex items-center" style={{ gap: 6, minWidth: 0 }}>
          {crumbs}
        </nav>
        {!slash && (
          <>
            <div className="flex items-start justify-between" style={{ gap: 12 }}>
              <div className="flex min-w-0 flex-col" style={{ gap: 4 }}>
                <span className="truncate" style={{ fontSize: 22, fontWeight: 650, letterSpacing: -0.4, color: INK, ...nw }}>{str(spec, 'title')}</span>
                <span style={{ fontSize: 13.5, color: SUB }}>{str(spec, 'subtitle')}</span>
              </div>
              <span className="flex shrink-0 items-center" style={{ height: 34, gap: 6, padding: '0 12px', borderRadius: 8, background: INK, color: '#fff', fontSize: 13.5, fontWeight: 600 }}>
                <Icon name="Pencil" size={14} />
                Edit
              </span>
            </div>
            <div className="flex" style={{ gap: 18, borderBottom: `1px solid ${LINE}`, fontSize: 13.5, fontWeight: 500 }}>
              {pipes(spec, 'tabs').map((t, i) => (
                <span key={t} style={{ paddingBottom: 9, color: i === 0 ? INK : SUB, boxShadow: i === 0 ? `inset 0 -2px 0 ${accent}` : undefined }}>{t}</span>
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  if (kind === 'web-switcher') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 0, borderRadius: 14, background: '#0a0a0a', color: '#ededed', overflow: 'hidden', boxShadow: '0 0 0 1px #262626' })}>
        <nav aria-label="Breadcrumb" data-m="trail" className="flex items-center" style={{ height: 52, padding: '0 14px', gap: 4, borderBottom: '1px solid #262626' }}>
          {items.map((it, i) => {
            const [label, meta] = parts(it);
            const cur = i === last;
            return (
              <span key={it} className="flex items-center" style={{ gap: 4, minWidth: 0, flexShrink: cur ? 1 : 0 }}>
                {i > 0 && <svg width="14" height="22" viewBox="0 0 14 22" aria-hidden><path d="M10 3 L4 19" stroke="#3f3f46" strokeWidth="1.4" strokeLinecap="round" /></svg>}
                <span data-m={cur ? 'current' : undefined} aria-current={cur ? 'page' : undefined} className="flex min-w-0 items-center truncate" style={{ height: 30, gap: 7, padding: '0 6px', borderRadius: 7, fontSize: 13.5, fontWeight: cur ? 600 : 500, color: cur ? '#fff' : '#a1a1aa', background: cur ? '#1c1c1f' : undefined, ...nw }}>
                  {i === 0 && <Avatar name={label} size={20} i={2} />}
                  {i === 1 && <span className="grid place-items-center" style={{ width: 18, height: 18, borderRadius: 5, background: '#fff', color: '#000' }}><Icon name="Triangle" size={10} fill="#000" /></span>}
                  {i === 2 && <Icon name="GitBranch" size={14} color={accent} />}
                  <span className="truncate">{label}</span>
                  {meta && <span style={{ fontSize: 11, fontWeight: 600, padding: '1px 6px', borderRadius: 99, background: alpha(accent, 0.18), color: accent }}>{meta}</span>}
                  <Icon name="ChevronsUpDown" size={13} color="#71717a" />
                </span>
              </span>
            );
          })}
        </nav>
        <div className="flex flex-col" style={{ padding: 14, gap: 10 }}>
          {pipes(spec, 'rows').map((r, i) => {
            const [a, b, c] = parts(r);
            return (
              <div key={r} className="flex items-center" style={{ gap: 10, fontSize: 13 }}>
                <span style={{ width: 8, height: 8, borderRadius: 4, background: i === 0 ? accent : '#52525b' }} />
                <span className="flex-1 truncate" style={{ color: '#ededed', ...nw }}>{a}</span>
                <span style={{ color: '#71717a', fontFamily: 'ui-monospace, SFMono-Regular, monospace', fontSize: 12 }}>{b}</span>
                <span style={{ color: '#71717a', width: 44, textAlign: 'right' }}>{c}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (kind === 'ios-back' || kind === 'ios-history' || kind === 'ios-title-menu') {
    const back = str(spec, 'back');
    const title = str(spec, 'title');
    const rows = pipes(spec, 'rows');
    const glassy = kind === 'ios-history';
    return (
      <Phone p="ios" w={w} h={num(spec, 'height', 520)} bg={glassy ? AURORA : kind === 'ios-back' ? IBG : '#fff'}>
        <div className="relative flex items-center justify-between" style={{ height: 44, padding: '0 8px' }}>
          {glassy ? (
            <span data-m="back" aria-label={`Back to ${back}`} className="grid place-items-center" style={{ width: 44, height: 44, borderRadius: 22, color: '#000', ...GLASS }}>
              <Icon name="ChevronLeft" size={24} strokeWidth={2.2} />
            </span>
          ) : (
            <span data-m="back" className="flex items-center truncate" style={{ color: accent, fontSize: 17, gap: 1, maxWidth: 130, ...nw }}>
              <Icon name="ChevronLeft" size={26} strokeWidth={2.3} />
              {back}
            </span>
          )}
          {kind === 'ios-title-menu' && (
            <span data-m="current" className="absolute flex items-center" style={{ left: '50%', transform: 'translateX(-50%)', gap: 4, fontSize: 17, fontWeight: 600 }}>
              {title}
              <span className="grid place-items-center" style={{ width: 18, height: 18, borderRadius: 9, background: 'rgba(120,120,128,0.16)' }}><Icon name="ChevronDown" size={12} strokeWidth={3} color={ISUB} /></span>
            </span>
          )}
          <span className="flex items-center" style={{ gap: 18, color: glassy ? '#000' : accent, paddingRight: 8 }}>
            {glassy ? (
              <span className="flex items-center" style={{ height: 44, padding: '0 14px', gap: 18, borderRadius: 22, ...GLASS }}><Icon name="Share" size={20} /><Icon name="Ellipsis" size={20} /></span>
            ) : (
              <Icon name="Ellipsis" size={22} />
            )}
          </span>
        </div>
        {kind !== 'ios-title-menu' && (
          <div style={{ padding: '4px 16px 10px', fontSize: 34, fontWeight: 700, letterSpacing: 0.4 }} data-m={glassy ? undefined : 'current'}>{title}</div>
        )}
        {kind === 'ios-back' && (
          <div className="flex flex-col overflow-hidden" style={{ margin: '0 16px', borderRadius: 10, background: '#fff' }}>
            {rows.map((r, i) => {
              const [a, b] = parts(r);
              return (
                <div key={r} className="relative flex items-center" style={{ minHeight: 44, padding: '0 16px', gap: 12, fontSize: 17 }}>
                  <Icon name="FileText" size={20} color={accent} />
                  <span className="flex-1 truncate" style={nw}>{a}</span>
                  <span style={{ color: ISUB, fontSize: 15 }}>{b}</span>
                  <Icon name="ChevronRight" size={16} color="rgba(60,60,67,0.3)" strokeWidth={2.6} />
                  {i < rows.length - 1 && <span className="absolute" style={{ left: 48, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
                </div>
              );
            })}
          </div>
        )}
        {kind === 'ios-back' && <div style={{ padding: '8px 32px', fontSize: 13, color: ISUB }}>{str(spec, 'footer')}</div>}
        {(glassy || kind === 'ios-title-menu') && (
          <>
            <div className="flex flex-col" style={{ padding: '0 16px', gap: 10, opacity: 0.5 }}>
              {rows.map((r) => (
                <div key={r} className="flex items-center" style={{ height: 52, gap: 12, padding: '0 14px', borderRadius: 14, background: 'rgba(255,255,255,0.7)', fontSize: 17 }}>
                  <Icon name={kind === 'ios-title-menu' ? 'Folder' : 'FileText'} size={20} color={accent} fill={kind === 'ios-title-menu' ? alpha(accent, 0.25) : 'none'} />
                  <span className="truncate" style={nw}>{parts(r)[0]}</span>
                </div>
              ))}
            </div>
            <div data-m="history-menu" role="menu" className="absolute flex flex-col overflow-hidden" style={{ top: 96, left: glassy ? 12 : '50%', transform: glassy ? undefined : 'translateX(-50%)', width: 250, borderRadius: glassy ? 24 : 14, ...(glassy ? GLASS : { background: 'rgba(249,249,249,0.94)', backdropFilter: 'blur(20px)', boxShadow: '0 12px 40px rgba(0,0,0,0.18)' }), background: glassy ? 'rgba(255,255,255,0.72)' : 'rgba(249,249,249,0.94)' }}>
              {(glassy ? hidden : [...hidden].reverse()).map((h, i, arr) => {
                const cur = !glassy && i === 0;
                return (
                  <span key={h} role="menuitem" aria-current={cur ? 'page' : undefined} className="relative flex items-center" style={{ height: 44, padding: '0 16px', gap: 10, fontSize: 17 }}>
                    <span style={{ width: 16 }}>{cur && <Icon name="Check" size={16} strokeWidth={2.6} />}</span>
                    <span className="flex-1 truncate" style={nw}>{h}</span>
                    <Icon name={!glassy && i === arr.length - 1 ? 'Cloud' : 'Folder'} size={18} color={ISUB} />
                    {i < arr.length - 1 && <span className="absolute" style={{ left: 16, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
                  </span>
                );
              })}
            </div>
          </>
        )}
        <HomeIndicator />
      </Phone>
    );
  }

  // Android
  const rows = pipes(spec, 'rows');
  const chips = kind === 'm3-chips' || kind === 'm3-expressive';
  return (
    <Phone p="android" w={w} h={num(spec, 'height', 480)} bg={M.surface}>
      <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 4 }}>
        <span className="grid place-items-center" style={{ width: 48, height: 48 }}><Icon name="ArrowLeft" size={24} /></span>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate" style={{ fontSize: 22, ...nw }}>{str(spec, 'title')}</span>
          {kind === 'm3-topbar' && (
            <span data-m="trail" className="truncate" style={{ fontSize: 13, color: M.onVar, ...nw }}>{items.slice(0, -1).join('  ›  ')}</span>
          )}
        </div>
        <span className="grid place-items-center" style={{ width: 48, height: 48 }}><Icon name="Search" size={22} /></span>
        <span className="grid place-items-center" style={{ width: 48, height: 48 }}><Icon name="EllipsisVertical" size={22} /></span>
      </div>
      {chips && (
        <nav aria-label="Folder path" data-m="trail" className="flex items-center overflow-hidden" style={{ padding: '4px 16px 12px', gap: kind === 'm3-expressive' ? 6 : 2, justifyContent: kind === 'm3-chips' ? 'flex-end' : 'flex-start' }}>
          {items.map((it, i) => {
            const cur = i === last;
            if (kind === 'm3-expressive')
              return (
                <span key={it} data-m={cur ? 'current' : undefined} aria-current={cur ? 'page' : undefined} className="flex shrink-0 items-center" style={{ height: 40, gap: 6, padding: cur ? '0 18px' : '0 14px', borderRadius: cur ? 20 : 12, background: cur ? M.primary : M.sch, color: cur ? '#fff' : M.onVar, fontSize: cur ? 16 : 14, fontWeight: cur ? 600 : 500, ...nw }}>
                  {i === 0 && <Icon name="HardDrive" size={16} />}
                  {it}
                </span>
              );
            return (
              <span key={it} className="flex shrink-0 items-center" style={{ gap: 2 }}>
                {i > 0 && <Icon name="ChevronRight" size={18} color={M.outline} />}
                <span data-m={cur ? 'current' : undefined} aria-current={cur ? 'page' : undefined} className="flex items-center" style={{ height: 32, padding: '0 12px', gap: 6, borderRadius: 8, fontSize: 14, fontWeight: 500, background: cur ? M.sec : 'transparent', color: cur ? M.onSec : M.onVar, border: cur ? 'none' : undefined, ...nw }}>
                  {i === 0 && <Icon name="HardDrive" size={16} />}
                  {it}
                </span>
              </span>
            );
          })}
        </nav>
      )}
      <div className="flex flex-col" style={{ padding: '0 8px' }}>
        {rows.map((r, i) => {
          const [a, b, ic] = parts(r);
          return (
            <div key={r} className="flex items-center" style={{ height: 64, gap: 16, padding: '0 16px', borderRadius: kind === 'm3-expressive' ? 16 : 0, background: kind === 'm3-expressive' && i === 0 ? M.sc : undefined }}>
              <span className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: kind === 'm3-expressive' ? 12 : 20, background: M.primCont, color: M.onPrimCont }}><Icon name={ic || 'Folder'} size={20} /></span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate" style={{ fontSize: 16, ...nw }}>{a}</span>
                <span style={{ fontSize: 14, color: M.onVar }}>{b}</span>
              </div>
              <Icon name="EllipsisVertical" size={20} color={M.onVar} />
            </div>
          );
        })}
      </div>
    </Phone>
  );
}

/* ================================================================== */
/* 2. Pagination                                                        */
/* ================================================================== */

/** 1 … 4 5 6 … 13 style sequence; 0 marks an ellipsis. */
function pageSeq(cur: number, total: number, sib = 1): number[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const out: number[] = [1];
  const lo = Math.max(2, cur - sib);
  const hi = Math.min(total - 1, cur + sib);
  if (lo > 2) out.push(0);
  for (let i = lo; i <= hi; i++) out.push(i);
  if (hi < total - 1) out.push(0);
  out.push(total);
  return out;
}

/** M3 Expressive loading indicator: a morphing soft polygon. */
function M3Loader({ color, size = 40 }: { color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" role="progressbar" aria-label="Loading">
      <path d="M20 4 C24 4 25 8 28.5 9.5 C32 11 36 11 36 15.5 C36 19 33 21 33 24.5 C33 28 35 31 32 33.5 C29 36 25.5 34 22 35 C18.5 36 16 38 12.5 36 C9 34 9 30.5 6.5 28 C4 25.5 3.5 22 4.5 18.5 C5.5 15 5 11.5 8 9 C11 6.5 16 4 20 4Z" fill={color} />
    </svg>
  );
}

/**
 * kinds: web-numbered · web-table (rows-per-page + range) · web-load-more (monochrome + accent, trend)
 * · ios-infinite · ios-load-more · ios-glass (Liquid Glass floating pager, trend) · m3-expressive
 * (shape-morph numbered, trend) · m3-table · m3-infinite
 */
export function PaginationR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'web-numbered');
  const cur = num(spec, 'page', 1);
  const total = num(spec, 'pages', 10);
  const accent = str(spec, 'accent', platform === 'ios' ? IB : platform === 'android' ? M.primary : '#3b5bdb');
  const w = num(spec, 'width', platform === 'web' ? 460 : 360);
  const rows = pipes(spec, 'rows');
  const range = str(spec, 'range');

  if (kind === 'web-numbered') {
    const btn = (content: ReactNode, key: string | number, on = false, label?: string) => (
      <span key={key} aria-current={on ? 'page' : undefined} aria-label={label} className="grid place-items-center" style={{ minWidth: 34, height: 36, padding: '0 4px', borderRadius: 8, fontSize: 14, fontWeight: on ? 600 : 500, color: on ? accent : SUB, background: on ? alpha(accent, 0.08) : undefined }}>
        {content}
      </span>
    );
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: '14px 16px', gap: 12, borderRadius: 14, background: '#fff', boxShadow: `0 0 0 1px ${LINE}` })}>
        <span style={{ fontSize: 13.5, color: SUB }}>{range}</span>
        <nav aria-label="Pagination" data-m="pager" className="flex items-center justify-between" style={{ borderTop: `1px solid ${LINE}`, paddingTop: 12, gap: 6 }}>
          <span data-m="prev" className="flex items-center" style={{ height: 36, gap: 6, padding: '0 10px', ...nw, borderRadius: 8, boxShadow: `0 0 0 1px #d0d5dd`, fontSize: 14, fontWeight: 600, color: '#344054' }}><Icon name="ArrowLeft" size={16} />Previous</span>
          <span className="flex items-center" style={{ gap: 2 }}>
            {pageSeq(cur, total).map((n, i) => (n === 0 ? btn('…', `e${i}`) : btn(n, n, n === cur, `Page ${n}`)))}
          </span>
          <span data-m="next" className="flex items-center" style={{ height: 36, gap: 6, padding: '0 10px', ...nw, borderRadius: 8, boxShadow: `0 0 0 1px #d0d5dd`, fontSize: 14, fontWeight: 600, color: '#344054' }}>Next<Icon name="ArrowRight" size={16} /></span>
        </nav>
      </div>
    );
  }

  if (kind === 'web-table') {
    const cols = pipes(spec, 'columns');
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, w, { borderRadius: 12, background: '#fff', boxShadow: `0 0 0 1px ${LINE}, 0 1px 2px rgba(16,24,40,0.05)` })}>
        <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr)', padding: '0 16px', height: 40, alignItems: 'center', background: '#f9fafb', fontSize: 12, fontWeight: 500, color: SUB, borderBottom: `1px solid ${LINE}` }}>
          {cols.map((c, i) => <span key={c} style={{ textAlign: i === 2 ? 'right' : 'left' }}>{c}</span>)}
        </div>
        {rows.map((r) => {
          const [a, b, c] = parts(r);
          return (
            <div key={r} className="grid" style={{ gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr)', padding: '0 16px', height: 44, alignItems: 'center', fontSize: 13.5, color: INK, borderBottom: `1px solid ${LINE}` }}>
              <span className="truncate" style={{ fontWeight: 500, ...nw }}>{a}</span>
              <span><span style={{ fontSize: 12, fontWeight: 500, padding: '2px 8px', borderRadius: 99, background: b === 'Paid' ? '#ecfdf3' : b === 'Overdue' ? '#fef3f2' : '#f2f4f7', color: b === 'Paid' ? '#067647' : b === 'Overdue' ? '#b42318' : '#344054' }}>{b}</span></span>
              <span style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{c}</span>
            </div>
          );
        })}
        <div data-m="pager" className="flex items-center justify-between" style={{ height: 52, padding: '0 12px 0 16px', fontSize: 13, color: SUB, gap: 10 }}>
          <span className="flex items-center" style={{ gap: 8, ...nw }}>
            Rows per page
            <span data-m="rows-per-page" className="flex items-center" style={{ height: 30, gap: 4, padding: '0 8px', borderRadius: 7, boxShadow: '0 0 0 1px #d0d5dd', color: INK, fontWeight: 500 }}>{num(spec, 'perPage', 20)}<Icon name="ChevronDown" size={14} color={SUB} /></span>
          </span>
          <span className="flex items-center" style={{ gap: 12 }}>
            <span data-m="range" style={{ color: INK, fontVariantNumeric: 'tabular-nums', ...nw }}>{range}</span>
            <span className="flex items-center" style={{ gap: 2 }}>
              {['ChevronsLeft', 'ChevronLeft', 'ChevronRight', 'ChevronsRight'].map((ic, i) => (
                <span key={ic} className="grid place-items-center" style={{ width: 30, height: 30, borderRadius: 7, color: i < 2 && cur === 1 ? '#d0d5dd' : INK }}><Icon name={ic} size={16} /></span>
              ))}
            </span>
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'web-load-more') {
    const shown = num(spec, 'shown', 24);
    const of = num(spec, 'total', 120);
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 16, gap: 14, borderRadius: 16, background: '#fafafa', boxShadow: '0 0 0 1px #ececec' })}>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
          {rows.map((r, i) => {
            const [name, price] = parts(r);
            return (
              <div key={r} className="flex flex-col" style={{ gap: 6 }}>
                <span className="grid place-items-center" style={{ aspectRatio: '1', borderRadius: 12, background: ['#e7e5e4', '#d6d3d1', '#f5f5f4'][i % 3], color: '#a8a29e' }}><Icon name={['Armchair', 'Lamp', 'Sofa'][i % 3]} size={30} strokeWidth={1.4} /></span>
                <span className="truncate" style={{ fontSize: 13, color: '#0a0a0a', fontWeight: 500, ...nw }}>{name}</span>
                <span style={{ fontSize: 12.5, color: '#737373' }}>{price}</span>
              </div>
            );
          })}
        </div>
        <div className="flex flex-col items-center" style={{ gap: 10, paddingTop: 4 }}>
          <span style={{ fontSize: 13, color: '#525252' }}>Showing {shown} of {of} products</span>
          <span role="progressbar" aria-valuenow={shown} aria-valuemax={of} style={{ width: 160, height: 3, borderRadius: 2, background: '#e5e5e5', overflow: 'hidden' }}><span style={{ display: 'block', width: `${(shown / of) * 100}%`, height: '100%', background: accent }} /></span>
          <span data-m="load-more" className="flex items-center" style={{ height: 42, padding: '0 22px', gap: 8, borderRadius: 999, background: '#0a0a0a', color: '#fff', fontSize: 14, fontWeight: 600 }}>
            {str(spec, 'label', 'Load more')}
            <Icon name="ArrowDown" size={15} />
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-infinite' || kind === 'ios-load-more') {
    const infinite = kind === 'ios-infinite';
    return (
      <Phone p="ios" w={w} h={num(spec, 'height', 520)} bg={infinite ? '#fff' : IBG}>
        <div className="relative flex items-center justify-center" style={{ height: 44, fontSize: 17, fontWeight: 600 }}>
          {str(spec, 'title')}
        </div>
        {infinite ? (
          <div className="flex flex-col">
            {rows.map((r, i) => {
              const [a, b, c] = parts(r);
              return (
                <div key={r} className="relative flex items-center" style={{ padding: '10px 16px', gap: 12 }}>
                  <Avatar name={a} size={44} i={i} />
                  <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
                    <span className="flex justify-between" style={{ fontSize: 17, fontWeight: 600 }}><span className="truncate" style={nw}>{a}</span><span style={{ fontSize: 15, fontWeight: 400, color: ISUB }}>{c}</span></span>
                    <span className="truncate" style={{ fontSize: 15, color: ISUB, ...nw }}>{b}</span>
                  </div>
                  <span className="absolute" style={{ left: 72, right: 0, bottom: 0, height: 0.5, background: ISEP }} />
                </div>
              );
            })}
            <div data-m="loader" role="status" className="flex items-center justify-center" style={{ height: 64, gap: 10, color: ISUB, fontSize: 15 }}>
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
                {Array.from({ length: 8 }, (_, i) => (
                  <rect key={i} x="9" y="1.5" width="2" height="5" rx="1" fill="#8e8e93" opacity={0.25 + (i / 8) * 0.75} transform={`rotate(${i * 45} 10 10)`} />
                ))}
              </svg>
              {str(spec, 'label', 'Loading…')}
            </div>
          </div>
        ) : (
          <div className="flex flex-col" style={{ padding: '8px 16px', gap: 6 }}>
            <span style={{ fontSize: 13, color: ISUB, padding: '0 16px', textTransform: 'uppercase' }}>{str(spec, 'header')}</span>
            <div className="flex flex-col overflow-hidden" style={{ borderRadius: 10, background: '#fff' }}>
              {rows.map((r) => {
                const [a, b, c] = parts(r);
                return (
                  <div key={r} className="relative flex items-center" style={{ minHeight: 56, padding: '0 16px', gap: 12 }}>
                    <span className="grid place-items-center" style={{ width: 32, height: 32, borderRadius: 8, background: alpha(accent, 0.12), color: accent }}><Icon name="Receipt" size={17} /></span>
                    <div className="flex min-w-0 flex-1 flex-col"><span className="truncate" style={{ fontSize: 17, ...nw }}>{a}</span><span style={{ fontSize: 13, color: ISUB }}>{b}</span></div>
                    <span style={{ fontSize: 17, fontVariantNumeric: 'tabular-nums' }}>{c}</span>
                    <span className="absolute" style={{ left: 60, right: 0, bottom: 0, height: 0.5, background: ISEP }} />
                  </div>
                );
              })}
              <div data-m="load-more" className="flex items-center justify-center" style={{ height: 44, fontSize: 17, color: accent }}>{str(spec, 'label')}</div>
            </div>
            <span style={{ fontSize: 13, color: ISUB, padding: '0 16px' }}>{range}</span>
          </div>
        )}
        <HomeIndicator />
      </Phone>
    );
  }

  if (kind === 'ios-glass') {
    return (
      <Phone p="ios" w={w} h={num(spec, 'height', 520)} bg="#1c1c1e" dark>
        <div className="flex flex-1 flex-col" style={{ margin: '8px 20px 0', padding: '28px 24px', gap: 12, borderRadius: 6, background: '#fbfaf7', color: '#1c1917' }}>
          <span style={{ fontSize: 11, letterSpacing: 1.2, textTransform: 'uppercase', color: '#a8a29e' }}>{str(spec, 'eyebrow')}</span>
          <span style={{ fontSize: 22, fontWeight: 700, fontFamily: 'Georgia, serif', lineHeight: 1.2 }}>{str(spec, 'title')}</span>
          <Para text={str(spec, 'body')} color="#44403c" size={13.5} lh={1.6} />
        </div>
        <nav aria-label="Pages" data-m="pager" className="absolute flex items-center" style={{ bottom: 34, left: '50%', transform: 'translateX(-50%)', height: 48, padding: '0 6px', gap: 4, borderRadius: 24, ...GLASS_DARK, color: '#fff' }}>
          <span aria-label="Previous page" className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20 }}><Icon name="ChevronLeft" size={22} /></span>
          <span style={{ fontSize: 15, fontWeight: 600, fontVariantNumeric: 'tabular-nums', padding: '0 8px', ...nw }}>{cur} <span style={{ color: 'rgba(255,255,255,0.55)', fontWeight: 400 }}>of {total}</span></span>
          <span aria-label="Next page" className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 20, background: 'rgba(255,255,255,0.14)' }}><Icon name="ChevronRight" size={22} /></span>
        </nav>
        <HomeIndicator dark />
      </Phone>
    );
  }

  if (kind === 'm3-expressive') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 16, gap: 14, borderRadius: 28, background: M.surface, color: M.onSurface, boxShadow: `0 0 0 1px ${M.outlineVar}` })}>
        <span style={{ fontSize: 14, color: M.onVar }}>{range}</span>
        <nav aria-label="Pagination" data-m="pager" className="flex items-center justify-between">
          <span aria-label="Previous page" className="grid place-items-center" style={{ width: 48, height: 48, borderRadius: 16, background: M.sch }}><Icon name="ChevronLeft" size={22} /></span>
          <span className="flex items-center" style={{ gap: 4 }}>
            {pageSeq(cur, total).map((n, i) =>
              n === 0 ? (
                <span key={`e${i}`} style={{ width: 20, textAlign: 'center', color: M.onVar }}>…</span>
              ) : (
                <span key={n} aria-current={n === cur ? 'page' : undefined} className="grid place-items-center" style={{ width: n === cur ? 52 : 36, height: 40, borderRadius: n === cur ? 20 : 12, background: n === cur ? accent : 'transparent', color: n === cur ? '#fff' : M.onSurface, fontSize: n === cur ? 16 : 14, fontWeight: n === cur ? 700 : 500 }}>{n}</span>
              ),
            )}
          </span>
          <span aria-label="Next page" className="grid place-items-center" style={{ width: 48, height: 48, borderRadius: 24, background: M.primCont, color: M.onPrimCont }}><Icon name="ChevronRight" size={22} /></span>
        </nav>
      </div>
    );
  }

  if (kind === 'm3-table') {
    return (
      <div data-m-root className="flex flex-col overflow-hidden" style={root(platform, w, { borderRadius: 16, background: M.surface, color: M.onSurface, boxShadow: `0 0 0 1px ${M.outlineVar}` })}>
        {rows.map((r) => {
          const [a, b, c] = parts(r);
          return (
            <div key={r} className="flex items-center" style={{ height: 52, padding: '0 16px', gap: 12, borderBottom: `1px solid ${M.outlineVar}`, fontSize: 14 }}>
              <span className="flex-1 truncate" style={nw}>{a}</span>
              <span style={{ color: M.onVar, width: 70 }}>{b}</span>
              <span style={{ width: 64, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{c}</span>
            </div>
          );
        })}
        <div data-m="pager" className="flex items-center justify-end" style={{ height: 56, padding: '0 8px 0 16px', gap: 12, fontSize: 12, color: M.onVar }}>
          <span className="flex items-center" style={{ gap: 6, ...nw }}>Rows per page: <span data-m="rows-per-page" className="flex items-center" style={{ color: M.onSurface, fontSize: 14 }}>{num(spec, 'perPage', 10)}<Icon name="ChevronDown" size={18} /></span></span>
          <span data-m="range" style={{ color: M.onSurface, fontSize: 14, ...nw }}>{range}</span>
          <span className="flex">
            <span className="grid place-items-center" style={{ width: 40, height: 40, color: cur === 1 ? alpha(M.onSurface, 0.38) : M.onVar }}><Icon name="ChevronLeft" size={22} /></span>
            <span className="grid place-items-center" style={{ width: 40, height: 40, color: M.onVar }}><Icon name="ChevronRight" size={22} /></span>
          </span>
        </div>
      </div>
    );
  }

  // m3-infinite
  return (
    <Phone p="android" w={w} h={num(spec, 'height', 500)} bg={M.surface}>
      <div className="flex items-center" style={{ height: 64, padding: '0 16px', fontSize: 22 }}>{str(spec, 'title')}</div>
      <div className="flex flex-col">
        {rows.map((r, i) => {
          const [a, b, c] = parts(r);
          return (
            <div key={r} className="flex items-center" style={{ minHeight: 72, padding: '8px 16px', gap: 16 }}>
              <span className="grid shrink-0 place-items-center" style={{ width: 56, height: 56, borderRadius: 12, background: [M.primCont, M.tertCont, M.sec][i % 3], color: M.onPrimCont }}><Icon name="Music" size={22} /></span>
              <div className="flex min-w-0 flex-1 flex-col"><span className="truncate" style={{ fontSize: 16, ...nw }}>{a}</span><span className="truncate" style={{ fontSize: 14, color: M.onVar, ...nw }}>{b}</span></div>
              <span style={{ fontSize: 12, color: M.onVar }}>{c}</span>
            </div>
          );
        })}
        <div data-m="loader" role="status" className="flex flex-col items-center" style={{ padding: '14px 0', gap: 8 }}>
          <M3Loader color={accent} size={38} />
          <span style={{ fontSize: 12, color: M.onVar }}>{str(spec, 'label')}</span>
        </div>
      </div>
    </Phone>
  );
}

/* ================================================================== */
/* 3. Command menu                                                      */
/* ================================================================== */

interface Cmd { group: string; label: string; icon: string; keys: string; hint: string }
const cmds = (spec: ComponentSpec): Cmd[] =>
  pipes(spec, 'items').map((r) => {
    const [group = '', label = '', icon = 'Circle', keys = '', hint = ''] = parts(r);
    return { group, label, icon, keys, hint };
  });
/** Groups consecutive commands by their group name, remembering each command's flat index. */
function grouped(list: Cmd[]): [string, { c: Cmd; i: number }[]][] {
  const out: [string, { c: Cmd; i: number }[]][] = [];
  list.forEach((c, i) => {
    const g = out[out.length - 1];
    if (g && g[0] === c.group) g[1].push({ c, i });
    else out.push([c.group, [{ c, i }]]);
  });
  return out;
}
const keyList = (k: string) => (k ? k.split(' ').filter(Boolean) : []);

/**
 * kinds: web-default (light ⌘K palette) · web-glass (glassy dark, trend) · web-nested (sub-page with
 * scope chip, Linear-style) · ios-glass (Liquid Glass bottom search, trend) · ios-shortcuts (iPadOS
 * ⌘-hold shortcut menu) · ios-sheet · m3-search (full-screen search view) · m3-sheet · m3-expressive (trend)
 */
export function CommandMenuR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'web-default');
  const list = cmds(spec);
  const sel = num(spec, 'selected', 0);
  const query = str(spec, 'query');
  const placeholder = str(spec, 'placeholder', 'Type a command or search…');
  const accent = str(spec, 'accent', platform === 'ios' ? IB : platform === 'android' ? M.primary : '#5e6ad2');
  const w = num(spec, 'width', platform === 'web' ? 460 : 360);

  if (kind === 'web-default' || kind === 'web-glass' || kind === 'web-nested') {
    const dark = kind === 'web-glass';
    const ink = dark ? '#f4f4f5' : INK;
    const sub = dark ? 'rgba(255,255,255,0.5)' : SUB;
    const line = dark ? 'rgba(255,255,255,0.08)' : LINE;
    const panel: CSSProperties = dark ? { ...GLASS_DARK, borderRadius: 16 } : { background: '#fff', borderRadius: 14, boxShadow: `0 0 0 1px ${LINE}, 0 24px 48px -12px rgba(16,24,40,0.22)` };
    const box = (
      <div data-m="palette" role="dialog" aria-label="Command menu" className="flex flex-col overflow-hidden" style={{ ...panel, color: ink }}>
        {kind === 'web-nested' && (
          <div className="flex items-center" style={{ padding: '12px 14px 0', gap: 6 }}>
            {pipes(spec, 'scope').map((s, i) => (
              <span key={s} data-m="scope" className="flex items-center" style={{ height: 24, padding: '0 8px', gap: 5, borderRadius: 6, background: '#f2f4f7', fontSize: 12, fontWeight: 500, color: '#344054', ...nw }}>
                {i === 0 && <Icon name="SquareDashed" size={12} />}
                {s}
              </span>
            ))}
          </div>
        )}
        <div data-m="input" className="flex items-center" style={{ height: 52, padding: '0 16px', gap: 10, borderBottom: `1px solid ${line}` }}>
          {kind !== 'web-nested' && <Icon name="Search" size={18} color={sub} />}
          <span className="flex-1 truncate" role="combobox" aria-expanded style={{ fontSize: 15.5, color: query ? ink : sub, ...nw }}>
            {query || placeholder}
            {query && <span aria-hidden style={{ display: 'inline-block', width: 1.5, height: 18, marginLeft: 1, verticalAlign: -3, background: accent }} />}
          </span>
          {kind === 'web-default' && <Kbd>esc</Kbd>}
        </div>
        <div role="listbox" className="flex flex-col" style={{ padding: 6 }}>
          {grouped(list).map(([g, entries]) => (
            <div key={g || 'none'} role="group" aria-label={g || undefined} className="flex flex-col">
              {g && <span style={{ padding: '8px 10px 4px', fontSize: 12, fontWeight: 500, color: sub }}>{g}</span>}
              {entries.map(({ c, i }) => {
                const on = i === sel;
                return (
                  <span key={c.label} role="option" aria-selected={on} data-m={on ? 'selected' : undefined} className="relative flex items-center" style={{ height: 40, padding: '0 10px', gap: 10, borderRadius: 8, fontSize: 14, background: on ? (dark ? 'rgba(255,255,255,0.08)' : '#f2f4f7') : undefined }}>
                    {on && kind === 'web-default' && <span className="absolute" style={{ left: -6, top: 10, bottom: 10, width: 3, borderRadius: 2, background: accent }} />}
                    {kind === 'web-nested' ? (
                      <span className="grid place-items-center" style={{ width: 16, height: 16, borderRadius: 8, border: `2px solid ${c.hint || SUB}`, background: c.icon === 'done' ? c.hint : undefined }} />
                    ) : (
                      <span className="grid place-items-center" style={{ width: 24, height: 24, borderRadius: 6, background: dark ? 'rgba(255,255,255,0.06)' : undefined, color: on ? (dark ? '#fff' : INK) : sub }}><Icon name={c.icon} size={16} /></span>
                    )}
                    <span className="flex-1 truncate" style={{ color: ink, fontWeight: on ? 500 : 400, ...nw }}>{c.label}</span>
                    {kind !== 'web-nested' && c.hint && <span style={{ fontSize: 12.5, color: sub, ...nw }}>{c.hint}</span>}
                    {keyList(c.keys).length > 0 && <span className="flex" style={{ gap: 3 }}>{keyList(c.keys).map((k, j) => <Kbd key={j} dark={dark}>{k}</Kbd>)}</span>}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between" style={{ height: 40, padding: '0 14px', borderTop: `1px solid ${line}`, fontSize: 12, color: sub, background: dark ? 'rgba(255,255,255,0.03)' : '#fcfcfd' }}>
          <span className="flex items-center" style={{ gap: 6 }}>
            {dark ? <><span className="grid place-items-center" style={{ width: 18, height: 18, borderRadius: 5, background: accent, color: '#fff' }}><Icon name="Command" size={11} /></span>{str(spec, 'brand')}</> : <><Kbd>↑</Kbd><Kbd>↓</Kbd> to navigate</>}
          </span>
          <span className="flex items-center" style={{ gap: 10 }}>
            <span className="flex items-center" style={{ gap: 5, color: dark ? '#fff' : sub }}>{dark ? 'Open' : 'Select'} <Kbd dark={dark}>↵</Kbd></span>
            {dark && <span className="flex items-center" style={{ gap: 5 }}>Actions <Kbd dark>⌘</Kbd><Kbd dark>K</Kbd></span>}
          </span>
        </div>
      </div>
    );
    return (
      <div data-m-root style={root(platform, w, { padding: dark ? 18 : 0, borderRadius: 20, background: dark ? AURORA_DARK : undefined })}>
        {box}
      </div>
    );
  }

  if (kind === 'ios-glass' || kind === 'ios-sheet') {
    const glassy = kind === 'ios-glass';
    return (
      <Phone p="ios" w={w} h={num(spec, 'height', 600)} bg={glassy ? AURORA : 'rgba(0,0,0,0.35)'}>
        {glassy ? (
          <>
            <div className="flex flex-col" style={{ padding: '6px 16px', gap: 14 }}>
              {grouped(list).map(([g, entries]) => (
                <div key={g} className="flex flex-col" style={{ gap: 6 }}>
                  <span style={{ fontSize: 15, fontWeight: 600, padding: '0 4px' }}>{g}</span>
                  <div className="flex flex-col overflow-hidden" style={{ borderRadius: 22, ...GLASS }}>
                    {entries.map(({ c, i }, j) => (
                      <span key={c.label} role="option" aria-selected={i === sel} className="relative flex items-center" style={{ minHeight: 48, padding: '0 14px', gap: 12, fontSize: 17, background: i === sel ? 'rgba(0,122,255,0.12)' : undefined }}>
                        <span className="grid place-items-center" style={{ width: 30, height: 30, borderRadius: 8, background: c.hint || accent, color: '#fff' }}><Icon name={c.icon} size={17} /></span>
                        <span className="flex-1 truncate" style={nw}>{c.label}</span>
                        {c.keys && <span style={{ fontSize: 15, color: ISUB }}>{c.keys}</span>}
                        {j < entries.length - 1 && <span className="absolute" style={{ left: 56, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="absolute flex items-center" style={{ left: 12, right: 12, bottom: 40, gap: 8 }}>
              <span data-m="input" className="flex flex-1 items-center" style={{ height: 48, padding: '0 16px', gap: 8, borderRadius: 24, ...GLASS, fontSize: 17 }}>
                <Icon name="Search" size={18} color={ISUB} />
                <span className="flex-1 truncate" style={{ color: query ? '#000' : ISUB, ...nw }}>{query || placeholder}</span>
                <Icon name="Mic" size={18} color={ISUB} />
              </span>
              <span aria-label="Close" className="grid place-items-center" style={{ width: 48, height: 48, borderRadius: 24, ...GLASS }}><Icon name="X" size={20} /></span>
            </div>
          </>
        ) : (
          <div data-m="palette" className="absolute flex flex-col" style={{ left: 0, right: 0, bottom: 0, top: 120, borderRadius: '12px 12px 0 0', background: IBG }}>
            <span className="self-center" style={{ width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)', marginTop: 6 }} />
            <div className="flex items-center justify-between" style={{ padding: '10px 16px 8px' }}>
              <span style={{ fontSize: 20, fontWeight: 700 }}>{str(spec, 'title')}</span>
              <span className="grid place-items-center" style={{ width: 30, height: 30, borderRadius: 15, background: 'rgba(120,120,128,0.16)', color: ISUB }}><Icon name="X" size={16} strokeWidth={2.6} /></span>
            </div>
            <span data-m="input" className="flex items-center" style={{ margin: '0 16px 12px', height: 36, padding: '0 8px', gap: 6, borderRadius: 10, background: 'rgba(118,118,128,0.12)', fontSize: 17, color: query ? '#000' : ISUB }}>
              <Icon name="Search" size={17} color={ISUB} />{query || placeholder}
            </span>
            {grouped(list).map(([g, entries]) => (
              <div key={g} className="flex flex-col" style={{ padding: '0 16px 14px', gap: 6 }}>
                <span style={{ fontSize: 13, color: ISUB, padding: '0 16px', textTransform: 'uppercase' }}>{g}</span>
                <div className="flex flex-col overflow-hidden" style={{ borderRadius: 10, background: '#fff' }}>
                  {entries.map(({ c, i }, j) => (
                    <span key={c.label} role="option" aria-selected={i === sel} className="relative flex items-center" style={{ minHeight: 44, padding: '0 16px', gap: 12, fontSize: 17, background: i === sel ? '#e5e5ea' : undefined }}>
                      <Icon name={c.icon} size={20} color={c.hint || accent} />
                      <span className="flex-1 truncate" style={nw}>{c.label}</span>
                      {c.keys && <span style={{ fontSize: 15, color: ISUB }}>{c.keys}</span>}
                      {j < entries.length - 1 && <span className="absolute" style={{ left: 48, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
        <HomeIndicator />
      </Phone>
    );
  }

  if (kind === 'ios-shortcuts') {
    const groups = grouped(list);
    return (
      <div data-m-root className="relative overflow-hidden" style={root(platform, w, { height: num(spec, 'height', 340), borderRadius: 22, background: 'linear-gradient(160deg, #e0e7ff, #fce7f3 60%, #fef3c7)', padding: 16 })}>
        <div className="flex flex-col" style={{ gap: 6, opacity: 0.45 }}>
          <span style={{ fontSize: 22, fontWeight: 700 }}>{str(spec, 'title')}</span>
          <Para text={str(spec, 'body')} color="#3a3a3c" size={14} />
        </div>
        <div data-m="palette" role="dialog" aria-label="Keyboard shortcuts" className="absolute flex flex-col" style={{ left: 16, right: 16, top: 54, padding: '14px 16px', gap: 10, borderRadius: 24, ...GLASS, background: 'rgba(255,255,255,0.7)' }}>
          <span className="flex items-center justify-between" style={{ fontSize: 15, fontWeight: 600 }}>{str(spec, 'app')}<span style={{ fontSize: 12, fontWeight: 500, color: ISUB }}>Hold ⌘ to show</span></span>
          <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', columnGap: 18, rowGap: 10 }}>
            {groups.map(([g, entries]) => (
              <div key={g} className="flex flex-col" style={{ gap: 4 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: ISUB, textTransform: 'uppercase', letterSpacing: 0.3 }}>{g}</span>
                {entries.map(({ c, i }) => (
                  <span key={c.label} className="flex items-center justify-between" style={{ height: 24, gap: 6, fontSize: 13.5, fontWeight: i === sel ? 600 : 400, color: i === sel ? accent : '#000' }}>
                    <span className="truncate" style={nw}>{c.label}</span>
                    <span style={{ fontSize: 13, color: ISUB, letterSpacing: 1, ...nw }}>{c.keys.replace(/ /g, '')}</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Android
  if (kind === 'm3-search') {
    return (
      <Phone p="android" w={w} h={num(spec, 'height', 560)} bg={M.schh}>
        <div data-m="input" className="flex items-center" style={{ height: 72, padding: '0 8px', gap: 4, borderBottom: `1px solid ${M.outline}` }}>
          <span className="grid place-items-center" style={{ width: 48, height: 48 }}><Icon name="ArrowLeft" size={24} /></span>
          <span className="flex-1 truncate" style={{ fontSize: 16, color: query ? M.onSurface : M.onVar, ...nw }}>{query || placeholder}<span aria-hidden style={{ display: 'inline-block', width: 2, height: 20, marginLeft: 1, verticalAlign: -4, background: accent }} /></span>
          <span className="grid place-items-center" style={{ width: 48, height: 48 }}><Icon name="X" size={22} /></span>
        </div>
        <div role="listbox" className="flex flex-col" style={{ paddingTop: 8 }}>
          {grouped(list).map(([g, entries]) => (
            <div key={g} className="flex flex-col">
              <span style={{ padding: '10px 16px 6px', fontSize: 14, fontWeight: 500, color: accent }}>{g}</span>
              {entries.map(({ c, i }) => (
                <span key={c.label} role="option" aria-selected={i === sel} className="flex items-center" style={{ height: 56, padding: '0 16px', gap: 16, fontSize: 16, background: i === sel ? alpha(M.onSurface, 0.08) : undefined }}>
                  <Icon name={c.icon} size={22} color={M.onVar} />
                  <span className="flex-1 truncate" style={nw}>{c.label}</span>
                  {c.hint && <span style={{ fontSize: 14, color: M.onVar }}>{c.hint}</span>}
                  {g === 'Recent' && <Icon name="ArrowUpLeft" size={20} color={M.onVar} />}
                </span>
              ))}
            </div>
          ))}
        </div>
      </Phone>
    );
  }

  if (kind === 'm3-sheet') {
    return (
      <Phone p="android" w={w} h={num(spec, 'height', 560)} bg="rgba(0,0,0,0.32)">
        <div data-m="palette" className="absolute flex flex-col" style={{ left: 0, right: 0, bottom: 0, borderRadius: '28px 28px 0 0', background: M.scl, paddingBottom: 20 }}>
          <span className="self-center" style={{ width: 32, height: 4, borderRadius: 2, background: M.onVar, opacity: 0.4, margin: '16px 0 12px' }} />
          <span data-m="input" className="flex items-center" style={{ margin: '0 16px 8px', height: 56, padding: '0 16px', gap: 12, borderRadius: 28, background: M.schh, fontSize: 16, color: query ? M.onSurface : M.onVar }}>
            <Icon name="Search" size={22} color={M.onVar} />{query || placeholder}
          </span>
          {grouped(list).map(([g, entries]) => (
            <div key={g} className="flex flex-col">
              <span style={{ padding: '12px 24px 4px', fontSize: 14, fontWeight: 500, color: M.onVar }}>{g}</span>
              {entries.map(({ c, i }) => (
                <span key={c.label} role="option" aria-selected={i === sel} className="flex items-center" style={{ height: 52, margin: '0 12px', padding: '0 12px', gap: 16, fontSize: 16, borderRadius: 26, background: i === sel ? M.sec : undefined, color: i === sel ? M.onSec : M.onSurface }}>
                  <Icon name={c.icon} size={22} />
                  <span className="flex-1 truncate" style={nw}>{c.label}</span>
                  {c.keys && <span style={{ fontSize: 13, color: M.onVar }}>{c.keys}</span>}
                </span>
              ))}
            </div>
          ))}
        </div>
      </Phone>
    );
  }

  // m3-expressive
  const groups = grouped(list);
  return (
    <Phone p="android" w={w} h={num(spec, 'height', 580)} bg={M.surface}>
      <span data-m="input" className="flex items-center" style={{ margin: '8px 16px 14px', height: 56, padding: '0 6px 0 16px', gap: 12, borderRadius: 28, background: M.sch, fontSize: 16, color: query ? M.onSurface : M.onVar }}>
        <Icon name="Search" size={22} />
        <span className="flex-1 truncate" style={nw}>{query || placeholder}</span>
        <Avatar name={str(spec, 'user', 'Ana Ruiz')} size={32} i={4} />
      </span>
      {groups.map(([g, entries], gi) => (
        <div key={g} className="flex flex-col" style={{ padding: '0 16px 16px', gap: 8 }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: M.onVar }}>{g}</span>
          {gi === 0 ? (
            <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 8 }}>
              {entries.map(({ c, i }) => (
                <span key={c.label} role="option" aria-selected={i === sel} className="flex flex-col justify-between" style={{ height: 88, padding: 14, borderRadius: i === sel ? 28 : 16, background: i === sel ? accent : [M.primCont, M.tertCont, M.sec, M.sch][i % 4], color: i === sel ? '#fff' : M.onSurface }}>
                  <Icon name={c.icon} size={24} />
                  <span className="truncate" style={{ fontSize: 16, fontWeight: 600, ...nw }}>{c.label}</span>
                </span>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap" style={{ gap: 8 }}>
              {entries.map(({ c }) => (
                <span key={c.label} className="flex items-center" style={{ height: 36, padding: '0 14px 0 10px', gap: 6, borderRadius: 12, border: `1px solid ${M.outlineVar}`, fontSize: 14, fontWeight: 500, color: M.onVar, ...nw }}>
                  <Icon name={c.icon} size={16} />{c.label}
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
    </Phone>
  );
}

/* ================================================================== */
/* 4. Mega menu                                                         */
/* ================================================================== */

interface MegaItem { group: string; title: string; desc: string; icon: string }
const megaItems = (spec: ComponentSpec): MegaItem[] =>
  pipes(spec, 'items').map((r) => {
    const [group = '', title = '', desc = '', icon = 'Circle'] = parts(r);
    return { group, title, desc, icon };
  });
const byGroup = (items: MegaItem[]) => {
  const out: [string, MegaItem[]][] = [];
  items.forEach((it) => {
    const g = out.find((x) => x[0] === it.group);
    if (g) g[1].push(it);
    else out.push([it.group, [it]]);
  });
  return out;
};

function Logo({ name, color, dark }: { name: string; color: string; dark?: boolean }) {
  return (
    <span className="flex items-center" style={{ gap: 7, fontSize: 15, fontWeight: 700, letterSpacing: -0.3, color: dark ? '#fff' : INK, ...nw }}>
      <span className="grid place-items-center" style={{ width: 22, height: 22, borderRadius: 7, background: color, color: '#fff' }}><Icon name="Hexagon" size={13} strokeWidth={2.6} /></span>
      {name}
    </span>
  );
}

/**
 * kinds: web-columns (icon columns + featured card) · web-bento (bento tiles, trend) · web-dark
 * (glassy dark + aurora featured, trend) · ios-accordion · ios-glass (Liquid Glass panel, trend)
 * · ios-drill (drill-down list) · m3-accordion · m3-expressive (tonal shape cards, trend) · m3-drawer
 */
export function MegaMenuR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'web-columns');
  const items = megaItems(spec);
  const groups = byGroup(items);
  const nav = pipes(spec, 'nav');
  const open = num(spec, 'open', 0);
  const brand = str(spec, 'brand', 'Northwind');
  const accent = str(spec, 'accent', platform === 'ios' ? IB : platform === 'android' ? M.primary : '#3b5bdb');
  const w = num(spec, 'width', platform === 'web' ? 480 : 360);
  const feat = { eyebrow: str(spec, 'featEyebrow'), title: str(spec, 'featTitle'), body: str(spec, 'featBody'), cta: str(spec, 'featCta') };

  if (kind.startsWith('web')) {
    const dark = kind === 'web-dark';
    const ink = dark ? '#f5f5f7' : INK;
    const sub = dark ? 'rgba(255,255,255,0.55)' : SUB;
    const bar = (
      <div className="flex items-center justify-between" style={{ height: 56, padding: '0 16px', gap: 10, borderBottom: `1px solid ${dark ? 'rgba(255,255,255,0.08)' : LINE}` }}>
        <Logo name={brand} color={accent} dark={dark} />
        <nav aria-label="Main" className="flex items-center" style={{ gap: 2 }}>
          {nav.map((n, i) => (
            <span key={n} aria-expanded={i === open ? true : undefined} data-m={i === open ? 'trigger' : undefined} className="flex items-center" style={{ height: 30, padding: '0 8px', gap: 3, borderRadius: 7, fontSize: 13, fontWeight: 500, color: i === open ? ink : sub, background: i === open ? (dark ? 'rgba(255,255,255,0.08)' : '#f2f4f7') : undefined, ...nw }}>
              {n}
              {i < 2 && <Icon name={i === open ? 'ChevronUp' : 'ChevronDown'} size={13} />}
            </span>
          ))}
        </nav>
        <span style={{ height: 30, padding: '0 11px', display: 'grid', placeItems: 'center', borderRadius: 8, background: dark ? '#fff' : INK, color: dark ? '#000' : '#fff', fontSize: 13, fontWeight: 600, ...nw }}>{str(spec, 'cta', 'Start free')}</span>
      </div>
    );
    const itemRow = (it: MegaItem) => (
      <span key={it.title} role="menuitem" className="flex items-start" style={{ gap: 10, padding: 8, borderRadius: 10 }}>
        <span className="grid shrink-0 place-items-center" style={{ width: 32, height: 32, borderRadius: 8, background: dark ? 'rgba(255,255,255,0.06)' : alpha(accent, 0.08), color: dark ? '#fff' : accent, boxShadow: dark ? 'inset 0 0 0 1px rgba(255,255,255,0.08)' : undefined }}><Icon name={it.icon} size={16} /></span>
        <span className="flex min-w-0 flex-col" style={{ gap: 1 }}>
          <span className="truncate" style={{ fontSize: 13.5, fontWeight: 600, color: ink, ...nw }}>{it.title}</span>
          <span style={{ fontSize: 12, lineHeight: 1.4, color: sub }}>{it.desc}</span>
        </span>
      </span>
    );
    let panel: ReactNode;
    if (kind === 'web-bento') {
      panel = (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gridAutoRows: 92, gap: 8, padding: 10 }}>
          <span data-m="featured" className="flex flex-col justify-end" style={{ gridColumn: 'span 2', gridRow: 'span 2', padding: 14, gap: 4, borderRadius: 14, background: `radial-gradient(120% 90% at 100% 0%, ${alpha(accent, 0.55)}, transparent 60%), radial-gradient(90% 90% at 0% 100%, #fde68a, transparent 60%), #fff7ed`, color: INK }}>
            <span style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.6, color: accent }}>{feat.eyebrow}</span>
            <span style={{ fontSize: 19, fontWeight: 700, letterSpacing: -0.4, lineHeight: 1.15 }}>{feat.title}</span>
            <span style={{ fontSize: 12.5, color: '#475467' }}>{feat.body}</span>
          </span>
          {items.map((it, i) => (
            <span key={it.title} role="menuitem" className="flex flex-col justify-between" style={{ padding: 12, borderRadius: 14, background: i === 0 ? INK : '#f9fafb', color: i === 0 ? '#fff' : INK, boxShadow: i === 0 ? undefined : `inset 0 0 0 1px ${LINE}` }}>
              <Icon name={it.icon} size={18} color={i === 0 ? '#fff' : accent} />
              <span className="flex flex-col"><span className="truncate" style={{ fontSize: 13, fontWeight: 600, ...nw }}>{it.title}</span><span className="truncate" style={{ fontSize: 11.5, color: i === 0 ? 'rgba(255,255,255,0.6)' : SUB, ...nw }}>{it.desc}</span></span>
            </span>
          ))}
        </div>
      );
    } else {
      panel = (
        <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr) 130px', gap: 6, padding: 10 }}>
          {groups.slice(0, 2).map(([g, its]) => (
            <div key={g} className="flex flex-col" style={{ gap: 2 }}>
              <span style={{ padding: '4px 8px', fontSize: 11, fontWeight: 600, letterSpacing: 0.6, textTransform: 'uppercase', color: sub }}>{g}</span>
              {its.map(itemRow)}
            </div>
          ))}
          <span data-m="featured" className="flex flex-col" style={{ padding: 10, gap: 6, borderRadius: 12, background: dark ? AURORA_DARK : '#f9fafb', boxShadow: dark ? 'inset 0 0 0 1px rgba(255,255,255,0.1)' : `inset 0 0 0 1px ${LINE}` }}>
            <span className="grid place-items-center" style={{ height: 70, borderRadius: 8, background: dark ? 'rgba(255,255,255,0.06)' : `linear-gradient(135deg, ${alpha(accent, 0.18)}, ${alpha(accent, 0.04)})`, color: dark ? '#fff' : accent }}><Icon name="PlayCircle" size={26} strokeWidth={1.6} /></span>
            <span style={{ fontSize: 10.5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.6, color: dark ? '#c7d2fe' : accent }}>{feat.eyebrow}</span>
            <span style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.3, color: ink }}>{feat.title}</span>
            <span className="flex items-center" style={{ gap: 4, fontSize: 12, fontWeight: 600, color: dark ? '#fff' : accent }}>{feat.cta}<Icon name="ArrowRight" size={12} /></span>
          </span>
        </div>
      );
    }
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { borderRadius: 16, background: dark ? '#0b0b10' : '#fff', boxShadow: dark ? '0 0 0 1px #1f1f27' : `0 0 0 1px ${LINE}`, overflow: 'hidden' })}>
        {bar}
        <div style={{ padding: 10, background: dark ? '#0b0b10' : '#f9fafb' }}>
          <div data-m="panel" role="menu" style={{ borderRadius: 14, ...(dark ? GLASS_DARK : { background: '#fff', boxShadow: `0 0 0 1px ${LINE}, 0 16px 32px -12px rgba(16,24,40,0.18)` }) }}>{panel}</div>
          {kind !== 'web-bento' && (
            <div className="flex items-center justify-between" style={{ padding: '10px 6px 0', fontSize: 12, color: sub }}>
              <span>{str(spec, 'footer')}</span>
              <span className="flex items-center" style={{ gap: 4, fontWeight: 600, color: dark ? '#fff' : INK }}>{str(spec, 'footerCta')}<Icon name="ArrowUpRight" size={12} /></span>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (platform === 'ios' || kind.startsWith('ios')) {
    if (kind === 'ios-glass') {
      return (
        <Phone p="ios" w={w} h={num(spec, 'height', 600)} bg={AURORA}>
          <div className="flex items-center justify-between" style={{ margin: '4px 12px', height: 52, padding: '0 8px 0 16px', borderRadius: 26, ...GLASS }}>
            <Logo name={brand} color={accent} />
            <span aria-label="Close menu" className="grid place-items-center" style={{ width: 38, height: 38, borderRadius: 19, background: 'rgba(0,0,0,0.06)' }}><Icon name="X" size={20} /></span>
          </div>
          <div data-m="panel" role="menu" className="flex flex-col" style={{ margin: '8px 12px', padding: 12, gap: 10, borderRadius: 28, ...GLASS, background: 'rgba(255,255,255,0.68)' }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: ISUB, padding: '0 4px' }}>{nav[open]}</span>
            <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 8 }}>
              {items.slice(0, 4).map((it) => (
                <span key={it.title} role="menuitem" className="flex flex-col" style={{ padding: 12, gap: 8, borderRadius: 18, background: 'rgba(255,255,255,0.7)' }}>
                  <span className="grid place-items-center" style={{ width: 34, height: 34, borderRadius: 10, background: accent, color: '#fff' }}><Icon name={it.icon} size={18} /></span>
                  <span className="truncate" style={{ fontSize: 15, fontWeight: 600, ...nw }}>{it.title}</span>
                  <span style={{ fontSize: 12.5, color: ISUB, lineHeight: 1.3 }}>{it.desc}</span>
                </span>
              ))}
            </div>
            <span data-m="featured" className="flex items-center" style={{ padding: 12, gap: 12, borderRadius: 18, background: '#000', color: '#fff' }}>
              <span className="grid shrink-0 place-items-center" style={{ width: 44, height: 44, borderRadius: 12, background: AURORA_DARK }}><Icon name="Sparkles" size={20} /></span>
              <span className="flex min-w-0 flex-col"><span style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>{feat.eyebrow}</span><span className="truncate" style={{ fontSize: 15, fontWeight: 600, ...nw }}>{feat.title}</span></span>
            </span>
          </div>
          <div className="flex flex-col" style={{ padding: '4px 28px', gap: 14, fontSize: 20, fontWeight: 600 }}>
            {nav.filter((_, i) => i !== open).map((n) => <span key={n} className="flex items-center justify-between">{n}<Icon name="ChevronRight" size={18} color={ISUB} /></span>)}
          </div>
          <HomeIndicator />
        </Phone>
      );
    }
    const drill = kind === 'ios-drill';
    return (
      <Phone p="ios" w={w} h={num(spec, 'height', 620)} bg="#fff">
        <div className="relative flex items-center justify-between" style={{ height: 52, padding: '0 16px' }}>
          {drill ? <span className="flex items-center" style={{ color: accent, fontSize: 17, marginLeft: -8 }}><Icon name="ChevronLeft" size={26} strokeWidth={2.3} />Menu</span> : <Logo name={brand} color={accent} />}
          {drill && <span className="absolute" style={{ left: '50%', transform: 'translateX(-50%)', fontSize: 17, fontWeight: 600 }}>{nav[open]}</span>}
          <Icon name="X" size={24} />
        </div>
        <div className="flex flex-col" style={{ padding: '0 16px' }}>
          {drill ? (
            groups.map(([g, its]) => (
              <div key={g} className="flex flex-col" style={{ paddingTop: 12 }}>
                <span style={{ fontSize: 13, color: ISUB, textTransform: 'uppercase', padding: '0 0 6px' }}>{g}</span>
                {its.map((it) => (
                  <span key={it.title} role="menuitem" className="flex items-center" style={{ minHeight: 60, gap: 12, borderBottom: `0.5px solid ${ISEP}` }}>
                    <span className="grid shrink-0 place-items-center" style={{ width: 36, height: 36, borderRadius: 9, background: alpha(accent, 0.12), color: accent }}><Icon name={it.icon} size={19} /></span>
                    <span className="flex min-w-0 flex-1 flex-col"><span style={{ fontSize: 17 }}>{it.title}</span><span className="truncate" style={{ fontSize: 13, color: ISUB, ...nw }}>{it.desc}</span></span>
                    <Icon name="ChevronRight" size={16} color="rgba(60,60,67,0.3)" strokeWidth={2.6} />
                  </span>
                ))}
              </div>
            ))
          ) : (
            nav.map((n, i) => (
              <div key={n} className="flex flex-col" style={{ borderBottom: `0.5px solid ${ISEP}` }}>
                <span aria-expanded={i < 2 ? i === open : undefined} className="flex items-center justify-between" style={{ height: 56, fontSize: 22, fontWeight: 600, letterSpacing: -0.3 }}>
                  {n}
                  {i < 2 && <Icon name={i === open ? 'Minus' : 'Plus'} size={20} color={i === open ? accent : ISUB} />}
                </span>
                {i === open && (
                  <div data-m="panel" role="menu" className="flex flex-col" style={{ paddingBottom: 12, gap: 2 }}>
                    {items.map((it) => (
                      <span key={it.title} role="menuitem" className="flex items-center" style={{ minHeight: 44, gap: 12, fontSize: 17 }}>
                        <Icon name={it.icon} size={20} color={accent} />
                        {it.title}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
        {!drill && (
          <div className="absolute flex flex-col" style={{ left: 16, right: 16, bottom: 34, gap: 10 }}>
            <span className="grid place-items-center" style={{ height: 50, borderRadius: 14, background: accent, color: '#fff', fontSize: 17, fontWeight: 600 }}>{str(spec, 'cta', 'Start free')}</span>
            <span className="grid place-items-center" style={{ height: 50, borderRadius: 14, background: alpha(accent, 0.1), color: accent, fontSize: 17, fontWeight: 600 }}>Sign in</span>
          </div>
        )}
        <HomeIndicator />
      </Phone>
    );
  }

  // Android
  if (kind === 'm3-drawer') {
    return (
      <Phone p="android" w={w} h={num(spec, 'height', 620)} bg="rgba(0,0,0,0.32)">
        <div data-m="panel" role="menu" className="absolute flex flex-col" style={{ top: 0, bottom: 0, left: 0, width: w - 56, padding: '40px 12px 12px', borderRadius: '0 16px 16px 0', background: M.scl }}>
          <span style={{ padding: '0 16px 14px' }}><Logo name={brand} color={accent} /></span>
          {groups.map(([g, its], gi) => (
            <div key={g} className="flex flex-col" style={{ borderTop: gi ? `1px solid ${M.outlineVar}` : undefined, paddingTop: gi ? 8 : 0, marginTop: gi ? 8 : 0 }}>
              <span style={{ padding: '10px 16px', fontSize: 14, fontWeight: 500, color: M.onVar }}>{g}</span>
              {its.map((it, i) => (
                <span key={it.title} role="menuitem" className="flex items-center" style={{ height: 56, padding: '0 16px', gap: 12, borderRadius: 28, fontSize: 14, fontWeight: 500, background: gi === 0 && i === 0 ? M.sec : undefined, color: gi === 0 && i === 0 ? M.onSec : M.onVar }}>
                  <Icon name={it.icon} size={22} />
                  <span className="flex-1 truncate" style={nw}>{it.title}</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </Phone>
    );
  }
  const expressive = kind === 'm3-expressive';
  return (
    <Phone p="android" w={w} h={num(spec, 'height', 620)} bg={M.surface}>
      <div className="flex items-center justify-between" style={{ height: 64, padding: '0 8px 0 16px' }}>
        <Logo name={brand} color={accent} />
        <span aria-label="Close menu" className="grid place-items-center" style={{ width: 48, height: 48, borderRadius: 24, background: expressive ? M.sch : undefined }}><Icon name="X" size={24} /></span>
      </div>
      <div className="flex flex-col" style={{ padding: '0 16px', gap: expressive ? 8 : 0 }}>
        {nav.map((n, i) => (
          <div key={n} className="flex flex-col" style={expressive ? { borderRadius: i === open ? 28 : 20, background: i === open ? M.sc : M.scl, padding: '0 16px' } : { borderBottom: `1px solid ${M.outlineVar}` }}>
            <span aria-expanded={i < 2 ? i === open : undefined} className="flex items-center justify-between" style={{ height: expressive ? 60 : 56, fontSize: expressive ? 22 : 16, fontWeight: expressive ? 600 : 500 }}>
              {n}
              {i < 2 && <Icon name={i === open ? 'ChevronUp' : 'ChevronDown'} size={22} color={M.onVar} />}
            </span>
            {i === open && (
              <div data-m="panel" role="menu" className={expressive ? 'grid' : 'flex flex-col'} style={expressive ? { gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 8, paddingBottom: 16 } : { paddingBottom: 8 }}>
                {items.slice(0, expressive ? 4 : items.length).map((it, j) =>
                  expressive ? (
                    <span key={it.title} role="menuitem" className="flex flex-col" style={{ padding: 14, gap: 10, borderRadius: j === 0 ? 24 : 16, background: [M.primCont, M.tertCont, M.sec, M.schh][j % 4] }}>
                      <Icon name={it.icon} size={24} color={M.onPrimCont} />
                      <span className="truncate" style={{ fontSize: 15, fontWeight: 600, ...nw }}>{it.title}</span>
                    </span>
                  ) : (
                    <span key={it.title} role="menuitem" className="flex items-center" style={{ minHeight: 56, gap: 16 }}>
                      <span className="grid shrink-0 place-items-center" style={{ width: 40, height: 40, borderRadius: 12, background: M.sec, color: M.onSec }}><Icon name={it.icon} size={20} /></span>
                      <span className="flex min-w-0 flex-col"><span style={{ fontSize: 16 }}>{it.title}</span><span className="truncate" style={{ fontSize: 14, color: M.onVar, ...nw }}>{it.desc}</span></span>
                    </span>
                  ),
                )}
              </div>
            )}
          </div>
        ))}
      </div>
      <span className="absolute grid place-items-center" style={{ left: 16, right: 16, bottom: 20, height: expressive ? 56 : 40, borderRadius: expressive ? 28 : 20, background: accent, color: '#fff', fontSize: expressive ? 16 : 14, fontWeight: 600 }}>{str(spec, 'cta', 'Start free')}</span>
    </Phone>
  );
}

/* ================================================================== */
/* 5. Back to top                                                       */
/* ================================================================== */

function Ring({ size, stroke, p, color, track }: { size: number; stroke: number; p: number; color: string; track: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="absolute" style={{ inset: 0, transform: 'rotate(-90deg)' }} aria-hidden>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${c * p} ${c}`} />
    </svg>
  );
}

/**
 * kinds: web-ring (progress-ring button) · web-pill (reading bar + pill) · web-glass (glass ring on
 * aurora, trend) · ios-status-tap (status-bar tap hint) · ios-glass (Liquid Glass ring button, trend)
 * · ios-tab-retap (tap active tab again) · m3-fab (small FAB) · m3-extended (Expressive extended FAB,
 * trend) · m3-progress (FAB with progress ring)
 */
export function BackToTopR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'web-ring');
  const p = Math.min(1, Math.max(0, num(spec, 'progress', 0.6)));
  const pct = Math.round(p * 100);
  const accent = str(spec, 'accent', platform === 'ios' ? IB : platform === 'android' ? M.primary : '#3b5bdb');
  const w = num(spec, 'width', platform === 'web' ? 440 : 360);
  const h = num(spec, 'height', platform === 'web' ? 320 : 560);
  const label = str(spec, 'label', 'Back to top');
  const paras = pipes(spec, 'paras');
  const title = str(spec, 'title');

  if (kind.startsWith('web')) {
    const glass = kind === 'web-glass';
    return (
      <div data-m-root className="relative overflow-hidden" style={root(platform, w, { height: h, borderRadius: 14, background: glass ? AURORA : '#fff', boxShadow: `0 0 0 1px ${LINE}` })}>
        {kind === 'web-pill' && (
          <span role="progressbar" aria-label="Reading progress" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="absolute" style={{ top: 0, left: 0, right: 0, height: 3, background: '#f2f4f7', zIndex: 2 }}>
            <span style={{ display: 'block', width: `${pct}%`, height: '100%', background: accent }} />
          </span>
        )}
        <div className="flex flex-col" style={{ padding: '22px 26px', gap: 12 }}>
          <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: 0.6, textTransform: 'uppercase', color: accent }}>{str(spec, 'eyebrow')}</span>
          <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.4, color: INK, lineHeight: 1.25 }}>{title}</span>
          {paras.map((t) => <Para key={t} text={t} color="#475467" size={14.5} lh={1.65} />)}
        </div>
        {kind === 'web-pill' ? (
          <span data-m="button" role="button" aria-label="Back to top" className="absolute flex items-center" style={{ bottom: 18, left: '50%', transform: 'translateX(-50%)', height: 38, padding: '0 14px 0 12px', gap: 8, borderRadius: 19, background: INK, color: '#fff', fontSize: 13.5, fontWeight: 600, boxShadow: '0 8px 20px -6px rgba(16,24,40,0.4)', ...nw }}>
            <Icon name="ArrowUp" size={15} />
            {label}
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.55)', fontWeight: 500 }}>{pct}%</span>
          </span>
        ) : (
          <span data-m="button" role="button" aria-label={`${label}, ${pct}% read`} className="absolute grid place-items-center" style={{ right: 18, bottom: 18, width: glass ? 52 : 46, height: glass ? 52 : 46, borderRadius: '50%', ...(glass ? GLASS : { background: '#fff', boxShadow: '0 0 0 1px #eaecf0, 0 10px 24px -8px rgba(16,24,40,0.3)' }), color: INK }}>
            <Ring size={glass ? 52 : 46} stroke={3} p={p} color={accent} track={glass ? 'rgba(255,255,255,0.5)' : '#f2f4f7'} />
            <Icon name="ArrowUp" size={glass ? 20 : 18} strokeWidth={2.4} />
          </span>
        )}
        {glass && <span className="absolute" style={{ right: 78, bottom: 30, fontSize: 12, fontWeight: 600, color: INK, padding: '4px 8px', borderRadius: 8, ...GLASS }}>{pct}% read</span>}
      </div>
    );
  }

  const feed = (
    <div className="flex flex-col" style={{ padding: '0 16px', gap: 14 }}>
      <span style={{ fontSize: platform === 'ios' ? 28 : 22, fontWeight: platform === 'ios' ? 700 : 400, lineHeight: 1.2 }}>{title}</span>
      {paras.map((t, i) => (
        <div key={t} className="flex flex-col" style={{ gap: 8 }}>
          {i === 1 && <span className="grid place-items-center" style={{ height: 120, borderRadius: platform === 'ios' ? 14 : 16, background: `linear-gradient(135deg, ${alpha(accent, 0.25)}, ${alpha(accent, 0.06)})`, color: accent }}><Icon name="Mountain" size={36} strokeWidth={1.4} /></span>}
          <Para text={t} color={platform === 'ios' ? '#3a3a3c' : M.onVar} size={15} lh={1.55} />
        </div>
      ))}
    </div>
  );

  if (platform === 'ios' || kind.startsWith('ios')) {
    const tabs = pipes(spec, 'tabs');
    const tabBar = (
      <div data-m={kind === 'ios-tab-retap' ? 'button' : undefined} className="absolute flex items-center justify-around" style={{ left: 16, right: 16, bottom: 26, height: 62, padding: '0 6px', borderRadius: 31, ...GLASS }}>
        {tabs.map((t, i) => {
          const [l, ic] = parts(t);
          const on = i === 0;
          return (
            <span key={t} className="relative flex flex-col items-center" style={{ gap: 2, padding: '6px 14px', borderRadius: 24, background: on ? 'rgba(0,0,0,0.06)' : undefined, color: on ? accent : '#1c1c1e', fontSize: 10, fontWeight: 600 }}>
              {on && kind === 'ios-tab-retap' && <span className="absolute" style={{ inset: -6, borderRadius: 30, border: `2px solid ${alpha(accent, 0.45)}` }} />}
              <Icon name={ic || 'Circle'} size={22} strokeWidth={on ? 2.4 : 2} />
              {l}
            </span>
          );
        })}
      </div>
    );
    return (
      <Phone p="ios" w={w} h={h} bg="#fff">
        {kind === 'ios-status-tap' && (
          <>
            <span data-m="button" className="absolute" style={{ top: 4, left: '50%', transform: 'translateX(-50%)', width: 44, height: 44, borderRadius: 22, background: alpha(accent, 0.18), boxShadow: `0 0 0 8px ${alpha(accent, 0.08)}` }} />
            <span className="absolute flex items-center" style={{ top: 54, left: '50%', transform: 'translateX(-50%)', zIndex: 3, padding: '8px 12px', gap: 6, borderRadius: 12, background: '#1c1c1e', color: '#fff', fontSize: 13, fontWeight: 500, ...nw }}>
              <Icon name="Pointer" size={14} />
              {label}
            </span>
          </>
        )}
        <div style={{ height: kind === 'ios-status-tap' ? 48 : 8 }} />
        {feed}
        {kind === 'ios-glass' && (
          <span data-m="button" role="button" aria-label={`${label}, ${pct}% read`} className="absolute grid place-items-center" style={{ right: 20, bottom: 102, width: 50, height: 50, borderRadius: 25, ...GLASS, color: '#000' }}>
            <Ring size={50} stroke={2.5} p={p} color={accent} track="rgba(0,0,0,0.06)" />
            <Icon name="ArrowUp" size={20} strokeWidth={2.4} />
          </span>
        )}
        {kind === 'ios-tab-retap' && (
          <span className="absolute flex items-center" style={{ left: '50%', transform: 'translateX(-50%)', bottom: 100, padding: '8px 14px', gap: 6, borderRadius: 18, ...GLASS, fontSize: 13, fontWeight: 600, ...nw }}>
            <Icon name="ArrowUp" size={14} />
            {label}
          </span>
        )}
        {tabs.length > 0 && tabBar}
        <HomeIndicator />
      </Phone>
    );
  }

  // Android
  const nav = (
    <div className="absolute flex items-center justify-around" style={{ left: 0, right: 0, bottom: 0, height: 80, background: M.sc }}>
      {pipes(spec, 'tabs').map((t, i) => {
        const [l, ic] = parts(t);
        return (
          <span key={t} className="flex flex-col items-center" style={{ gap: 4, fontSize: 12, fontWeight: 500, color: i === 0 ? M.onSurface : M.onVar }}>
            <span className="grid place-items-center" style={{ width: 56, height: 32, borderRadius: 16, background: i === 0 ? M.sec : undefined }}><Icon name={ic || 'Circle'} size={22} /></span>
            {l}
          </span>
        );
      })}
    </div>
  );
  return (
    <Phone p="android" w={w} h={h} bg={M.surface}>
      <div className="flex items-center" style={{ height: 56, padding: '0 16px', fontSize: 22 }}>{str(spec, 'app')}</div>
      {feed}
      {kind === 'm3-fab' && (
        <span data-m="button" role="button" aria-label={label} className="absolute grid place-items-center" style={{ right: 16, bottom: 96, width: 40, height: 40, borderRadius: 12, background: M.sch, color: M.primary, boxShadow: '0 3px 6px rgba(0,0,0,0.15), 0 1px 2px rgba(0,0,0,0.2)' }}>
          <Icon name="ArrowUp" size={22} />
        </span>
      )}
      {kind === 'm3-extended' && (
        <span data-m="button" role="button" className="absolute flex items-center" style={{ left: '50%', transform: 'translateX(-50%)', bottom: 96, height: 56, padding: '0 22px 0 18px', gap: 10, borderRadius: 28, background: M.primCont, color: M.onPrimCont, fontSize: 16, fontWeight: 600, boxShadow: '0 6px 14px rgba(103,80,164,0.25)', ...nw }}>
          <Icon name="ArrowUp" size={22} strokeWidth={2.4} />
          {label}
        </span>
      )}
      {kind === 'm3-progress' && (
        <span data-m="button" role="button" aria-label={`${label}, ${pct}% read`} className="absolute grid place-items-center" style={{ right: 16, bottom: 96, width: 56, height: 56, borderRadius: 28, background: M.primCont, color: M.onPrimCont, boxShadow: '0 3px 6px rgba(0,0,0,0.15)' }}>
          <Ring size={56} stroke={4} p={p} color={accent} track={alpha(accent, 0.15)} />
          <Icon name="ArrowUp" size={24} />
        </span>
      )}
      {nav}
    </Phone>
  );
}

/* ================================================================== */
/* 6. Wizard footer                                                     */
/* ================================================================== */

function Segments({ n, at, color, track, h = 4, gap = 4, w }: { n: number; at: number; color: string; track: string; h?: number; gap?: number; w?: number }) {
  return (
    <span role="progressbar" aria-valuenow={at} aria-valuemin={1} aria-valuemax={n} className="flex" style={{ gap, width: w }}>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} style={{ flex: 1, minWidth: 10, height: h, borderRadius: h, background: i < at ? color : track }} />
      ))}
    </span>
  );
}

/** M3 Expressive wavy determinate progress. */
function Wavy({ p, color, track, w }: { p: number; color: string; track: string; w: number }) {
  const done = w * p;
  let d = 'M2 6';
  for (let x = 2; x < done; x += 2) d += ` L${x.toFixed(1)} ${(6 + 3 * Math.sin(x / 4)).toFixed(2)}`;
  return (
    <svg width={w} height={12} viewBox={`0 0 ${w} 12`} role="progressbar" aria-valuenow={Math.round(p * 100)} aria-valuemin={0} aria-valuemax={100}>
      <path d={d} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" />
      <line x1={done + 8} y1={6} x2={w - 2} y2={6} stroke={track} strokeWidth={4} strokeLinecap="round" />
      <circle cx={w - 2} cy={6} r={2} fill={color} />
    </svg>
  );
}

/**
 * kinds: web-default · web-draft (save draft + skip) · web-floating (glass capsule on aurora, trend)
 * · ios-default · ios-glass (Liquid Glass, trend) · ios-segments · m3-default · m3-expressive (wavy
 * progress + 56dp pill, trend) · m3-dots
 */
export function WizardFooterR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'web-default');
  const step = num(spec, 'step', 2);
  const steps = num(spec, 'steps', 4);
  const accent = str(spec, 'accent', platform === 'ios' ? IB : platform === 'android' ? M.primary : '#3b5bdb');
  const w = num(spec, 'width', platform === 'web' ? 460 : 360);
  const primary = str(spec, 'primary', 'Continue');
  const back = str(spec, 'back', 'Back');
  const title = str(spec, 'title');
  const sub = str(spec, 'subtitle');
  const fields = pipes(spec, 'fields').map(parts);
  const stepLabel = `Step ${step} of ${steps}`;
  const saved = str(spec, 'saved');
  const skip = str(spec, 'skip');

  if (kind.startsWith('web')) {
    const floating = kind === 'web-floating';
    return (
      <div data-m-root className="relative flex flex-col overflow-hidden" style={root(platform, w, { borderRadius: 16, background: floating ? AURORA : '#fff', boxShadow: `0 0 0 1px ${LINE}`, minHeight: 300 })}>
        <div className="flex flex-col" style={{ padding: '22px 24px', gap: 14, flex: 1 }}>
          <div className="flex flex-col" style={{ gap: 4 }}>
            <span style={{ fontSize: 19, fontWeight: 650, color: INK, letterSpacing: -0.3 }}>{title}</span>
            <span style={{ fontSize: 13.5, color: SUB }}>{sub}</span>
          </div>
          {fields.map(([l, v]) => (
            <label key={l} className="flex flex-col" style={{ gap: 6, fontSize: 13, fontWeight: 500, color: '#344054' }}>
              {l}
              <span className="flex items-center" style={{ height: 40, padding: '0 12px', borderRadius: 8, background: '#fff', boxShadow: '0 0 0 1px #d0d5dd, 0 1px 2px rgba(16,24,40,0.05)', fontSize: 14, fontWeight: 400, color: INK }}>{v}</span>
            </label>
          ))}
        </div>
        {floating ? (
          <div data-m="footer" className="flex items-center justify-between" style={{ margin: '0 16px 16px', height: 56, padding: '0 8px', gap: 10, borderRadius: 28, ...GLASS_DARK, background: 'rgba(16,24,40,0.72)', color: '#fff' }}>
            <span data-m="back" className="flex items-center" style={{ height: 40, padding: '0 14px', gap: 6, borderRadius: 20, fontSize: 14, fontWeight: 500, color: 'rgba(255,255,255,0.8)' }}><Icon name="ArrowLeft" size={16} />{back}</span>
            <span className="flex flex-col items-center" style={{ gap: 5 }}>
              <span data-m="step" style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)', ...nw }}>{stepLabel}</span>
              <Segments n={steps} at={step} color={accent} track="rgba(255,255,255,0.18)" w={92} h={3} />
            </span>
            <span data-m="primary" className="flex items-center" style={{ height: 40, padding: '0 16px', gap: 6, borderRadius: 20, background: accent, color: '#0b0b12', fontSize: 14, fontWeight: 650 }}>{primary}<Icon name="ArrowRight" size={16} /></span>
          </div>
        ) : (
          <div data-m="footer" className="flex flex-col" style={{ borderTop: `1px solid ${LINE}`, background: '#fff', boxShadow: '0 -8px 16px -12px rgba(16,24,40,0.12)' }}>
            {kind === 'web-default' && <Segments n={steps} at={step} color={accent} track="#f2f4f7" h={3} gap={0} />}
            <div className="flex items-center justify-between" style={{ height: 64, padding: '0 16px', gap: 10 }}>
              {kind === 'web-draft' ? (
                <span className="flex flex-col" style={{ gap: 2 }}>
                  <span data-m="draft" className="flex items-center" style={{ gap: 6, fontSize: 13.5, fontWeight: 600, color: '#344054' }}><Icon name="Save" size={15} />Save draft</span>
                  <span className="flex items-center" style={{ gap: 4, fontSize: 12, color: '#067647' }}><Icon name="Check" size={12} />{saved}</span>
                </span>
              ) : (
                <span data-m="back" className="flex items-center" style={{ height: 40, padding: '0 14px', gap: 6, borderRadius: 8, boxShadow: '0 0 0 1px #d0d5dd', fontSize: 14, fontWeight: 600, color: '#344054' }}><Icon name="ArrowLeft" size={16} />{back}</span>
              )}
              {kind === 'web-default' && <span data-m="step" style={{ fontSize: 13, color: SUB, ...nw }}>{stepLabel}</span>}
              <span className="flex items-center" style={{ gap: 8 }}>
                {kind === 'web-draft' && skip && <span data-m="skip" style={{ fontSize: 14, fontWeight: 600, color: SUB, padding: '0 6px', ...nw }}>{skip}</span>}
                {kind === 'web-draft' && <span data-m="back" className="grid place-items-center" style={{ width: 40, height: 40, borderRadius: 8, boxShadow: '0 0 0 1px #d0d5dd', color: '#344054' }} aria-label={back}><Icon name="ArrowLeft" size={16} /></span>}
                <span data-m="primary" className="flex items-center" style={{ height: 40, padding: '0 16px', gap: 6, borderRadius: 8, background: accent, color: '#fff', fontSize: 14, fontWeight: 600, boxShadow: '0 1px 2px rgba(16,24,40,0.1)', ...nw }}>{primary}<Icon name="ArrowRight" size={16} /></span>
              </span>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (platform === 'ios' || kind.startsWith('ios')) {
    const glass = kind === 'ios-glass';
    return (
      <Phone p="ios" w={w} h={num(spec, 'height', 600)} bg={glass ? AURORA : kind === 'ios-segments' ? IBG : '#fff'}>
        <div className="relative flex items-center justify-between" style={{ height: 44, padding: '0 16px' }}>
          {kind === 'ios-default' ? <span className="flex items-center" style={{ color: accent, fontSize: 17, marginLeft: -8 }}><Icon name="ChevronLeft" size={26} strokeWidth={2.3} />{back}</span> : <span style={{ width: 20 }} />}
          {kind === 'ios-segments' ? <span className="absolute" style={{ left: 60, right: 60 }}><Segments n={steps} at={step} color={accent} track="rgba(120,120,128,0.2)" /></span> : kind === 'ios-default' && <span data-m="step" className="absolute" style={{ left: '50%', transform: 'translateX(-50%)', fontSize: 15, color: ISUB }}>{stepLabel}</span>}
          {skip && <span data-m="skip" style={{ color: glass ? '#000' : accent, fontSize: 17 }}>{skip}</span>}
        </div>
        <div className="flex flex-col" style={{ padding: '18px 20px', gap: 8 }}>
          {glass && <span data-m="step" style={{ fontSize: 13, fontWeight: 600, color: accent, textTransform: 'uppercase', letterSpacing: 0.5 }}>{stepLabel}</span>}
          <span style={{ fontSize: 30, fontWeight: 700, lineHeight: 1.15, letterSpacing: 0.2 }}>{title}</span>
          <span style={{ fontSize: 17, color: ISUB, lineHeight: 1.35 }}>{sub}</span>
        </div>
        <div className="flex flex-col overflow-hidden" style={{ margin: '6px 16px', borderRadius: glass ? 22 : 10, ...(glass ? GLASS : { background: kind === 'ios-segments' ? '#fff' : IBG }) }}>
          {fields.map(([l, v, ic], i) => (
            <div key={l} className="relative flex items-center" style={{ minHeight: 52, padding: '0 16px', gap: 12, fontSize: 17 }}>
              {ic && <Icon name={ic} size={20} color={accent} />}
              <span className="flex-1 truncate" style={nw}>{l}</span>
              <span style={{ color: v === 'on' ? accent : ISUB }}>{v === 'on' ? <Icon name="Check" size={20} strokeWidth={2.6} /> : v}</span>
              {i < fields.length - 1 && <span className="absolute" style={{ left: ic ? 48 : 16, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
            </div>
          ))}
        </div>
        <div data-m="footer" className="absolute flex flex-col" style={{ left: 0, right: 0, bottom: 0, padding: '14px 20px 40px', gap: 12, background: glass ? undefined : kind === 'ios-segments' ? IBG : '#fff', borderTop: kind === 'ios-segments' ? `0.5px solid ${ISEP}` : undefined }}>
          {glass ? (
            <div className="flex items-center" style={{ gap: 10 }}>
              <span data-m="back" aria-label={back} className="grid shrink-0 place-items-center" style={{ width: 52, height: 52, borderRadius: 26, ...GLASS }}><Icon name="ChevronLeft" size={24} /></span>
              <span data-m="primary" className="flex flex-1 items-center justify-center" style={{ height: 52, borderRadius: 26, background: alpha(accent, 0.88), color: '#fff', fontSize: 17, fontWeight: 600, boxShadow: `inset 0 1px 0 rgba(255,255,255,0.45), 0 8px 24px ${alpha(accent, 0.35)}`, backdropFilter: 'blur(20px) saturate(180%)' }}>{primary}</span>
            </div>
          ) : kind === 'ios-segments' ? (
            <div className="flex items-center" style={{ gap: 10 }}>
              <span data-m="back" className="grid flex-1 place-items-center" style={{ height: 50, borderRadius: 14, background: 'rgba(120,120,128,0.14)', color: accent, fontSize: 17, fontWeight: 600 }}>{back}</span>
              <span data-m="primary" className="grid place-items-center" style={{ flex: 2, height: 50, borderRadius: 14, background: accent, color: '#fff', fontSize: 17, fontWeight: 600 }}>{primary}</span>
            </div>
          ) : (
            <>
              <span data-m="primary" className="grid place-items-center" style={{ height: 50, borderRadius: 14, background: accent, color: '#fff', fontSize: 17, fontWeight: 600 }}>{primary}</span>
              {saved && <span data-m="draft" className="text-center" style={{ fontSize: 15, color: accent }}>{saved}</span>}
            </>
          )}
          {kind === 'ios-segments' && <span data-m="step" className="text-center" style={{ fontSize: 13, color: ISUB }}>{stepLabel}{saved ? ` · ${saved}` : ''}</span>}
        </div>
        <HomeIndicator />
      </Phone>
    );
  }

  // Android
  const expressive = kind === 'm3-expressive';
  return (
    <Phone p="android" w={w} h={num(spec, 'height', 600)} bg={M.surface}>
      <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 4 }}>
        <span className="grid place-items-center" style={{ width: 48, height: 48 }}><Icon name="X" size={24} /></span>
        <span className="flex-1" style={{ fontSize: 22 }}>{str(spec, 'appTitle')}</span>
        {kind === 'm3-dots' && skip && <span data-m="skip" style={{ padding: '0 12px', fontSize: 14, fontWeight: 500, color: accent }}>{skip}</span>}
      </div>
      {expressive && <span style={{ padding: '0 20px 6px' }}><Wavy p={step / steps} color={accent} track={M.sec} w={w - 40} /></span>}
      <div className="flex flex-col" style={{ padding: '14px 20px', gap: 8 }}>
        {expressive && <span data-m="step" style={{ fontSize: 14, fontWeight: 600, color: accent }}>{stepLabel}</span>}
        <span style={{ fontSize: expressive ? 32 : 28, fontWeight: expressive ? 600 : 400, lineHeight: 1.2 }}>{title}</span>
        <span style={{ fontSize: 16, color: M.onVar, lineHeight: 1.4 }}>{sub}</span>
      </div>
      <div className="flex flex-col" style={{ padding: '8px 16px', gap: 8 }}>
        {fields.map(([l, v, ic], i) => (
          <div key={l} className="flex items-center" style={{ minHeight: 56, padding: '0 16px', gap: 16, borderRadius: expressive ? (v === 'on' ? 28 : 16) : 12, background: v === 'on' ? M.sec : M.sc, color: v === 'on' ? M.onSec : M.onSurface }}>
            {ic && <Icon name={ic} size={22} />}
            <span className="flex-1 truncate" style={{ fontSize: 16, ...nw }}>{l}</span>
            {v === 'on' ? <Icon name="CircleCheck" size={22} color={accent} /> : <span style={{ fontSize: 14, color: M.onVar }}>{v || (i === 99 ? '' : '')}</span>}
          </div>
        ))}
      </div>
      <div data-m="footer" className="absolute flex items-center justify-between" style={{ left: 0, right: 0, bottom: 0, height: expressive ? 96 : 80, padding: '0 16px', gap: 12, background: expressive ? M.surface : M.sc }}>
        {kind === 'm3-dots' ? (
          <>
            <span data-m="back" style={{ fontSize: 14, fontWeight: 500, color: accent, padding: '0 12px' }}>{back}</span>
            <span data-m="step" role="progressbar" aria-label={stepLabel} className="flex items-center" style={{ gap: 8 }}>
              {Array.from({ length: steps }, (_, i) => <span key={i} style={{ width: i === step - 1 ? 24 : 8, height: 8, borderRadius: 4, background: i === step - 1 ? accent : M.outlineVar }} />)}
            </span>
            <span data-m="primary" aria-label={primary} className="grid place-items-center" style={{ width: 56, height: 56, borderRadius: 16, background: M.primCont, color: M.onPrimCont }}><Icon name="ArrowRight" size={24} /></span>
          </>
        ) : expressive ? (
          <>
            <span data-m="back" aria-label={back} className="grid shrink-0 place-items-center" style={{ width: 56, height: 56, borderRadius: 16, background: M.sch }}><Icon name="ArrowLeft" size={24} /></span>
            <span data-m="primary" className="flex flex-1 items-center justify-center" style={{ height: 56, gap: 8, borderRadius: 28, background: accent, color: '#fff', fontSize: 16, fontWeight: 600 }}>{primary}<Icon name="ArrowRight" size={20} /></span>
          </>
        ) : (
          <>
            <span data-m="back" style={{ height: 40, padding: '0 12px', display: 'grid', placeItems: 'center', fontSize: 14, fontWeight: 500, color: accent }}>{back}</span>
            <span data-m="step" style={{ fontSize: 14, color: M.onVar }}>{step} of {steps}</span>
            <span data-m="primary" className="grid place-items-center" style={{ height: 40, padding: '0 24px', borderRadius: 20, background: accent, color: '#fff', fontSize: 14, fontWeight: 500 }}>{primary}</span>
          </>
        )}
      </div>
    </Phone>
  );
}

/* ================================================================== */
/* 7. Table of contents                                                 */
/* ================================================================== */

/**
 * kinds: web-sticky (doc + "On this page" with active bar) · web-rail (Notion-style dash rail with
 * hover popover) · web-glass (glassy dark docs, trend) · ios-collapsed · ios-expanded · ios-glass
 * (Liquid Glass capsule + popover, trend) · m3-collapsed · m3-sheet · m3-expressive (trend)
 */
export function TableOfContentsR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'web-sticky');
  const items = pipes(spec, 'items').map((r) => {
    const [lvl, label] = parts(r);
    return { lvl: +lvl || 1, label: label ?? lvl };
  });
  const active = num(spec, 'active', 0);
  const accent = str(spec, 'accent', platform === 'ios' ? IB : platform === 'android' ? M.primary : '#3b5bdb');
  const w = num(spec, 'width', platform === 'web' ? 480 : 360);
  const title = str(spec, 'title');
  const heading = str(spec, 'heading', 'On this page');
  const paras = pipes(spec, 'paras');
  const cur = items[active]?.label ?? '';
  const p = items.length ? (active + 1) / items.length : 0;

  if (kind.startsWith('web')) {
    const dark = kind === 'web-glass';
    const ink = dark ? '#f4f4f5' : INK;
    const sub = dark ? 'rgba(255,255,255,0.55)' : SUB;
    const doc = (
      <div className="flex min-w-0 flex-col" style={{ gap: 10 }}>
        <span style={{ fontSize: 12, color: sub }}>{str(spec, 'eyebrow')}</span>
        <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.5, color: ink }}>{title}</span>
        <span style={{ fontSize: 15, fontWeight: 650, color: ink, marginTop: 4 }}>{cur}</span>
        {paras.map((t) => <Para key={t} text={t} color={dark ? 'rgba(255,255,255,0.7)' : '#475467'} size={13.5} lh={1.6} />)}
        <code style={{ fontSize: 12, padding: '10px 12px', borderRadius: 8, background: dark ? 'rgba(255,255,255,0.06)' : '#0f1320', color: '#e2e8f0', fontFamily: 'ui-monospace, SFMono-Regular, monospace', ...nw }}>{str(spec, 'code')}</code>
      </div>
    );
    if (kind === 'web-rail') {
      return (
        <div data-m-root className="relative flex" style={root(platform, w, { padding: '22px 56px 22px 24px', minHeight: 300, borderRadius: 14, background: '#fff', boxShadow: `0 0 0 1px ${LINE}` })}>
          {doc}
          <nav aria-label={heading} data-m="toc" className="absolute flex flex-col items-end" style={{ right: 16, top: 30, gap: 9 }}>
            {items.map((it, i) => <span key={it.label} style={{ width: it.lvl === 1 ? 16 : 10, height: 2, borderRadius: 1, background: i === active ? INK : '#d0d5dd' }} />)}
          </nav>
          <div data-m="popover" role="menu" className="absolute flex flex-col" style={{ right: 12, top: 18, width: 200, padding: 6, borderRadius: 12, background: '#fff', boxShadow: `0 0 0 1px ${LINE}, 0 16px 32px -10px rgba(16,24,40,0.22)` }}>
            {items.map((it, i) => (
              <span key={it.label} role="menuitem" aria-current={i === active ? 'location' : undefined} className="truncate" style={{ height: 28, display: 'flex', alignItems: 'center', padding: `0 8px 0 ${it.lvl === 1 ? 8 : 20}px`, borderRadius: 6, fontSize: 13, fontWeight: i === active ? 600 : 400, color: i === active ? INK : SUB, background: i === active ? '#f2f4f7' : undefined, ...nw }}>{it.label}</span>
            ))}
          </div>
        </div>
      );
    }
    return (
      <div data-m-root className="grid" style={root(platform, w, { gridTemplateColumns: 'minmax(0, 1fr) 150px', gap: 22, padding: '22px 20px 22px 24px', borderRadius: 14, background: dark ? AURORA_DARK : '#fff', boxShadow: dark ? '0 0 0 1px #1f1f27' : `0 0 0 1px ${LINE}` })}>
        {doc}
        <nav aria-label={heading} data-m="toc" className="flex flex-col" style={{ gap: 8, alignSelf: 'start', ...(dark ? { ...GLASS_DARK, padding: 12, borderRadius: 14 } : {}) }}>
          <span className="flex items-center" style={{ gap: 6, fontSize: 12, fontWeight: 600, color: ink }}><Icon name="AlignLeft" size={13} />{heading}</span>
          <div className="relative flex flex-col" style={{ borderLeft: `1px solid ${dark ? 'rgba(255,255,255,0.12)' : LINE}` }}>
            {items.map((it, i) => (
              <span key={it.label} aria-current={i === active ? 'location' : undefined} data-m={i === active ? 'active' : undefined} className="relative truncate" style={{ padding: `4px 0 4px ${it.lvl === 1 ? 12 : 22}px`, fontSize: 12.5, lineHeight: 1.35, fontWeight: i === active ? 600 : 400, color: i === active ? (dark ? '#fff' : accent) : sub, ...nw }}>
                {i === active && <span className="absolute" style={{ left: -1.5, top: 3, bottom: 3, width: 2, borderRadius: 1, background: dark ? '#a5b4fc' : accent, boxShadow: dark ? '0 0 10px #a5b4fc' : undefined }} />}
                {it.label}
              </span>
            ))}
          </div>
          <span className="flex items-center" style={{ gap: 6, marginTop: 6, fontSize: 12, color: sub }}><Icon name="ArrowUp" size={12} />Back to top</span>
        </nav>
      </div>
    );
  }

  const body = (
    <div className="flex flex-col" style={{ padding: '14px 16px', gap: 10 }}>
      <span style={{ fontSize: platform === 'ios' ? 20 : 22, fontWeight: platform === 'ios' ? 700 : 500 }}>{cur}</span>
      {paras.map((t) => <Para key={t} text={t} color={platform === 'ios' ? '#3a3a3c' : M.onVar} size={15} lh={1.55} />)}
    </div>
  );

  if (platform === 'ios' || kind.startsWith('ios')) {
    const glass = kind === 'ios-glass';
    const menu = (
      <div data-m="popover" role="menu" className="flex flex-col overflow-hidden" style={{ borderRadius: glass ? 24 : 14, ...(glass ? GLASS : { boxShadow: '0 12px 40px rgba(0,0,0,0.18)' }), background: glass ? 'rgba(255,255,255,0.75)' : '#f9f9f9' }}>
        {items.map((it, i) => (
          <span key={it.label} role="menuitem" aria-current={i === active ? 'location' : undefined} className="relative flex items-center" style={{ minHeight: 44, padding: `0 16px 0 ${it.lvl === 1 ? 16 : 34}px`, gap: 10, fontSize: it.lvl === 1 ? 17 : 15, color: it.lvl === 1 ? '#000' : '#3a3a3c' }}>
            <span style={{ width: 16 }}>{i === active && <Icon name="Check" size={16} strokeWidth={2.6} color={accent} />}</span>
            <span className="flex-1 truncate" style={{ fontWeight: i === active ? 600 : 400, ...nw }}>{it.label}</span>
            {i < items.length - 1 && <span className="absolute" style={{ left: 16, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
          </span>
        ))}
      </div>
    );
    return (
      <Phone p="ios" w={w} h={num(spec, 'height', 580)} bg="#fff">
        <div className="relative flex items-center justify-between" style={{ height: 44, padding: '0 8px' }}>
          <span className="flex items-center" style={{ color: accent, fontSize: 17 }}><Icon name="ChevronLeft" size={26} strokeWidth={2.3} />{str(spec, 'back', 'Guides')}</span>
          <span className="absolute truncate" style={{ left: '50%', transform: 'translateX(-50%)', fontSize: 17, fontWeight: 600, maxWidth: 170, ...nw }}>{title}</span>
          <span style={{ color: accent, paddingRight: 8 }}><Icon name="Share" size={21} /></span>
        </div>
        {!glass && (
          <div data-m="toc" role="button" aria-expanded={kind === 'ios-expanded'} className="relative flex items-center" style={{ height: 44, padding: '0 16px', gap: 8, background: 'rgba(249,249,249,0.94)', borderBottom: `0.5px solid ${ISEP}`, fontSize: 15 }}>
            <Icon name="ListTree" size={17} color={accent} />
            <span style={{ color: ISUB, ...nw }}>{heading}</span>
            <span className="flex-1 truncate" style={{ fontWeight: 600, ...nw }}>{cur}</span>
            <Icon name={kind === 'ios-expanded' ? 'ChevronUp' : 'ChevronDown'} size={18} color={ISUB} />
            <span className="absolute" style={{ left: 0, bottom: -0.5, height: 2, width: `${p * 100}%`, background: accent }} />
          </div>
        )}
        <div className="relative">
          {body}
          {kind === 'ios-expanded' && <div className="absolute" style={{ left: 8, right: 8, top: 4 }}>{menu}</div>}
        </div>
        {glass && (
          <>
            <div className="absolute" style={{ left: 16, right: 16, bottom: 98 }}>{menu}</div>
            <span data-m="toc" role="button" aria-expanded className="absolute flex items-center" style={{ left: '50%', transform: 'translateX(-50%)', bottom: 34, height: 50, padding: '0 18px 0 8px', gap: 10, borderRadius: 25, ...GLASS, ...nw }}>
              <span className="relative grid place-items-center" style={{ width: 34, height: 34 }}>
                <Ring size={34} stroke={2.5} p={p} color={accent} track="rgba(0,0,0,0.08)" />
                <span style={{ fontSize: 11, fontWeight: 700 }}>{active + 1}/{items.length}</span>
              </span>
              <span style={{ fontSize: 15, fontWeight: 600 }}>{cur}</span>
              <Icon name="ChevronUp" size={16} />
            </span>
          </>
        )}
        <HomeIndicator />
      </Phone>
    );
  }

  // Android
  const expressive = kind === 'm3-expressive';
  const list = (
    <div role="menu" className="flex flex-col" style={{ gap: expressive ? 4 : 0 }}>
      {items.map((it, i) => (
        <span key={it.label} role="menuitem" aria-current={i === active ? 'location' : undefined} className="flex items-center" style={{ minHeight: expressive ? 52 : 48, padding: `0 16px 0 ${it.lvl === 1 ? 16 : 40}px`, gap: 12, borderRadius: expressive ? (i === active ? 26 : 12) : 28, background: i === active ? (expressive ? accent : M.sec) : undefined, color: i === active ? (expressive ? '#fff' : M.onSec) : it.lvl === 1 ? M.onSurface : M.onVar, fontSize: it.lvl === 1 ? 16 : 14, fontWeight: i === active ? 600 : 400 }}>
          {expressive && it.lvl === 1 && <span style={{ width: 22, fontSize: 13, fontWeight: 700, opacity: 0.7 }}>{String(items.filter((x, j) => x.lvl === 1 && j <= i).length).padStart(2, '0')}</span>}
          <span className="flex-1 truncate" style={nw}>{it.label}</span>
        </span>
      ))}
    </div>
  );
  return (
    <Phone p="android" w={w} h={num(spec, 'height', 580)} bg={kind === 'm3-sheet' ? M.surface : M.surface}>
      <div className="flex items-center" style={{ height: 64, padding: '0 4px', gap: 4 }}>
        <span className="grid place-items-center" style={{ width: 48, height: 48 }}><Icon name="ArrowLeft" size={24} /></span>
        <span className="flex-1 truncate" style={{ fontSize: 22, ...nw }}>{title}</span>
        <span className="grid place-items-center" style={{ width: 48, height: 48 }}><Icon name="Bookmark" size={22} /></span>
      </div>
      {kind === 'm3-collapsed' && (
        <div data-m="toc" role="button" aria-expanded={false} className="flex flex-col" style={{ margin: '0 16px', padding: '10px 16px', gap: 8, borderRadius: 12, border: `1px solid ${M.outlineVar}` }}>
          <span className="flex items-center" style={{ gap: 10 }}>
            <Icon name="ListTree" size={20} color={accent} />
            <span className="flex min-w-0 flex-1 flex-col"><span style={{ fontSize: 12, color: M.onVar }}>{heading}</span><span className="truncate" style={{ fontSize: 16, fontWeight: 500, ...nw }}>{cur}</span></span>
            <Icon name="ChevronDown" size={22} color={M.onVar} />
          </span>
          <span role="progressbar" aria-valuenow={Math.round(p * 100)} style={{ height: 4, borderRadius: 2, background: M.sec, overflow: 'hidden' }}><span style={{ display: 'block', width: `${p * 100}%`, height: '100%', background: accent, borderRadius: 2 }} /></span>
        </div>
      )}
      {expressive ? (
        <div data-m="toc" className="flex flex-col" style={{ margin: '4px 16px', padding: 12, gap: 6, borderRadius: 28, background: M.sc }}>
          <span className="flex items-center justify-between" style={{ padding: '4px 8px 6px' }}>
            <span style={{ fontSize: 22, fontWeight: 600 }}>{heading}</span>
            <span style={{ fontSize: 13, fontWeight: 600, padding: '4px 10px', borderRadius: 12, background: M.tertCont, color: '#31111d' }}>{Math.round(p * 100)}% read</span>
          </span>
          {list}
        </div>
      ) : (
        body
      )}
      {kind === 'm3-sheet' && (
        <>
          <div className="absolute" style={{ inset: 0, background: 'rgba(0,0,0,0.32)' }} />
          <div data-m="toc" className="absolute flex flex-col" style={{ left: 0, right: 0, bottom: 0, padding: '0 12px 20px', borderRadius: '28px 28px 0 0', background: M.scl }}>
            <span className="self-center" style={{ width: 32, height: 4, borderRadius: 2, background: M.onVar, opacity: 0.4, margin: '16px 0 14px' }} />
            <span style={{ padding: '0 16px 10px', fontSize: 22 }}>{heading}</span>
            {list}
          </div>
        </>
      )}
    </Phone>
  );
}

/* ================================================================== */
/* 8. Floating dock                                                     */
/* ================================================================== */

/** App-icon tile with a glossy gradient (fictional apps). */
function AppTile({ icon, color, size }: { icon: string; color: string; size: number }) {
  return (
    <span className="grid shrink-0 place-items-center" style={{ width: size, height: size, borderRadius: size * 0.225, background: `linear-gradient(160deg, ${alpha(color, 0.75)}, ${color})`, color: '#fff', boxShadow: `inset 0 1px 0 rgba(255,255,255,0.35), 0 ${size * 0.08}px ${size * 0.2}px rgba(0,0,0,0.25)` }}>
      <Icon name={icon} size={Math.round(size * 0.5)} strokeWidth={2} />
    </span>
  );
}

/**
 * kinds: web-mac-dock (magnifying dock) · web-pill-nav (floating pill nav, trend) · web-glass-dark
 * (glassy dark dock, trend) · ios-ipad-tabbar (iPadOS floating tab bar) · ios-glass-tabbar (iOS 26
 * Liquid Glass tab bar + search, trend) · ios-minimized (minimized tab bar + accessory) · m3-toolbar
 * (M3 Expressive floating toolbar + FAB, trend) · m3-pill-nav · m3-vibrant
 */
export function FloatingDockR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'web-mac-dock');
  const items = pipes(spec, 'items').map((r) => {
    const [label = '', icon = 'Circle', color = '#667085'] = parts(r);
    return { label, icon, color };
  });
  const active = num(spec, 'active', 0);
  const hover = num(spec, 'hover', -1);
  const accent = str(spec, 'accent', platform === 'ios' ? IB : platform === 'android' ? M.primary : '#3b5bdb');
  const w = num(spec, 'width', platform === 'web' ? 460 : 360);
  const h = num(spec, 'height', platform === 'web' ? 260 : 560);
  const content = pipes(spec, 'content');

  if (kind === 'web-mac-dock' || kind === 'web-glass-dark') {
    const dark = kind === 'web-glass-dark';
    const base = num(spec, 'size', 44);
    const sizeAt = (i: number) => (hover < 0 ? base : Math.round(base * (1 + 0.55 * Math.max(0, 1 - Math.abs(i - hover) / 2.2))));
    const sep = num(spec, 'separator', -1);
    return (
      <div data-m-root className="relative overflow-hidden" style={root(platform, w, { height: h, borderRadius: 16, background: dark ? AURORA_DARK : 'radial-gradient(100% 90% at 20% 10%, #fde68a, transparent 55%), radial-gradient(90% 90% at 90% 20%, #f9a8d4, transparent 55%), radial-gradient(120% 90% at 50% 100%, #93c5fd, transparent 60%), #e0e7ff' })}>
        <div className="absolute flex items-center" style={{ top: 0, left: 0, right: 0, height: 24, padding: '0 12px', gap: 14, fontSize: 12, fontWeight: 500, color: dark ? '#fff' : '#1c1c1e', background: dark ? 'rgba(0,0,0,0.25)' : 'rgba(255,255,255,0.35)', backdropFilter: 'blur(20px)' }}>
          <Icon name="Hexagon" size={13} />
          <b>{items[active]?.label}</b>
          <span>File</span><span>Edit</span><span>View</span><span>Window</span>
        </div>
        {hover >= 0 && items[hover] && (
          <span className="absolute" style={{ bottom: 22 + sizeAt(hover) + 18, left: '50%', transform: `translateX(calc(-50% + ${(hover - (items.length - 1) / 2) * (base + 10)}px))`, padding: '4px 10px', borderRadius: 7, fontSize: 12.5, fontWeight: 500, color: dark ? '#fff' : '#1c1c1e', ...(dark ? GLASS_DARK : GLASS), ...nw }}>{items[hover].label}</span>
        )}
        <nav aria-label="Dock" data-m="dock" className="absolute flex items-end" style={{ bottom: 10, left: '50%', transform: 'translateX(-50%)', padding: 6, gap: 6, borderRadius: 20, ...(dark ? GLASS_DARK : { ...GLASS, background: 'rgba(255,255,255,0.4)' }) }}>
          {items.map((it, i) => (
            <span key={it.label} className="flex items-end" style={{ gap: 6 }}>
              {i === sep && <span style={{ width: 1, height: base, alignSelf: 'center', background: dark ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.15)' }} />}
              <span aria-label={it.label} aria-current={i === active ? 'page' : undefined} data-m={i === hover ? 'magnified' : undefined} className="relative flex flex-col items-center" style={{ paddingBottom: 6 }}>
                <AppTile icon={it.icon} color={it.color} size={sizeAt(i)} />
                {(i === active || bool(spec, 'allRunning')) && <span className="absolute" style={{ bottom: 0, width: 4, height: 4, borderRadius: 2, background: dark ? '#fff' : '#1c1c1e', opacity: i === active ? 0.9 : 0.5 }} />}
              </span>
            </span>
          ))}
        </nav>
      </div>
    );
  }

  if (kind === 'web-pill-nav') {
    return (
      <div data-m-root className="relative overflow-hidden" style={root(platform, w, { height: h, borderRadius: 16, background: '#fafafa', boxShadow: '0 0 0 1px #ececec' })}>
        <div className="flex flex-col" style={{ padding: 20, gap: 10 }}>
          <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.5, color: '#0a0a0a' }}>{str(spec, 'title')}</span>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
            {content.map((c, i) => {
              const [k, v] = parts(c);
              return (
                <span key={c} className="flex flex-col" style={{ padding: 12, gap: 4, borderRadius: 14, background: i === 0 ? '#0a0a0a' : '#fff', color: i === 0 ? '#fff' : '#0a0a0a', boxShadow: i === 0 ? undefined : '0 0 0 1px #ececec' }}>
                  <span style={{ fontSize: 12, opacity: 0.6 }}>{k}</span>
                  <span style={{ fontSize: 18, fontWeight: 700 }}>{v}</span>
                </span>
              );
            })}
          </div>
        </div>
        <div className="absolute flex items-center" style={{ bottom: 18, left: '50%', transform: 'translateX(-50%)', gap: 8 }}>
          <nav aria-label="Primary" data-m="dock" className="flex items-center" style={{ padding: 5, gap: 2, borderRadius: 999, background: '#0a0a0a', boxShadow: '0 12px 30px -8px rgba(0,0,0,0.45)' }}>
            {items.map((it, i) => (
              <span key={it.label} aria-label={it.label} aria-current={i === active ? 'page' : undefined} className="flex items-center" style={{ height: 40, padding: i === active ? '0 14px 0 12px' : '0 12px', gap: 7, borderRadius: 999, background: i === active ? accent : undefined, color: i === active ? '#0a0a0a' : 'rgba(255,255,255,0.65)', fontSize: 13.5, fontWeight: 600, ...nw }}>
                <Icon name={it.icon} size={18} />
                {i === active && it.label}
              </span>
            ))}
          </nav>
          <span aria-label={str(spec, 'action', 'New')} className="grid place-items-center" style={{ width: 50, height: 50, borderRadius: 25, background: '#fff', color: '#0a0a0a', boxShadow: '0 0 0 1px #ececec, 0 12px 30px -8px rgba(0,0,0,0.3)' }}><Icon name="Plus" size={22} /></span>
        </div>
      </div>
    );
  }

  if (kind === 'ios-ipad-tabbar') {
    return (
      <div data-m-root className="relative overflow-hidden" style={root(platform, w, { height: h, borderRadius: 22, background: '#fff', boxShadow: '0 0 0 1px rgba(0,0,0,0.08)' })}>
        <div className="flex items-center justify-between" style={{ height: 24, padding: '0 16px', fontSize: 12, fontWeight: 600 }}><span>9:41 Mon 27 Oct</span><span className="flex" style={{ gap: 4 }}><Icon name="Wifi" size={12} /><Icon name="BatteryFull" size={14} /></span></div>
        <div className="flex items-center justify-between" style={{ padding: '6px 12px' }}>
          <span aria-label="Show sidebar" className="grid place-items-center" style={{ width: 38, height: 38, borderRadius: 19, ...GLASS, color: accent }}><Icon name="PanelLeft" size={19} /></span>
          <nav aria-label="Tabs" data-m="dock" className="flex items-center" style={{ padding: 4, gap: 2, borderRadius: 22, ...GLASS }}>
            {items.map((it, i) => (
              <span key={it.label} aria-current={i === active ? 'page' : undefined} style={{ height: 34, display: 'grid', placeItems: 'center', padding: '0 12px', borderRadius: 17, fontSize: 14, fontWeight: 600, background: i === active ? 'rgba(0,0,0,0.07)' : undefined, color: i === active ? accent : '#1c1c1e', ...nw }}>{it.label}</span>
            ))}
          </nav>
          <span aria-label="Search" className="grid place-items-center" style={{ width: 38, height: 38, borderRadius: 19, ...GLASS, color: '#1c1c1e' }}><Icon name="Search" size={18} /></span>
        </div>
        <div className="flex flex-col" style={{ padding: '10px 18px', gap: 10 }}>
          <span style={{ fontSize: 28, fontWeight: 700 }}>{items[active]?.label}</span>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
            {content.map((c, i) => (
              <span key={c} className="flex flex-col" style={{ gap: 5 }}>
                <span style={{ aspectRatio: '1', borderRadius: 10, background: `linear-gradient(135deg, ${AV_COLORS[i % 8]}, ${AV_COLORS[(i + 2) % 8]})` }} />
                <span className="truncate" style={{ fontSize: 12.5, fontWeight: 500, ...nw }}>{c}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'ios-glass-tabbar' || kind === 'ios-minimized') {
    const mini = kind === 'ios-minimized';
    return (
      <Phone p="ios" w={w} h={h} bg="#fff">
        <div className="flex flex-col" style={{ padding: '6px 16px', gap: 12 }}>
          <span style={{ fontSize: 34, fontWeight: 700 }}>{str(spec, 'title')}</span>
          {content.map((c, i) => {
            const [a, b] = parts(c);
            return (
              <span key={c} className="flex items-center" style={{ gap: 12 }}>
                <span className="shrink-0" style={{ width: 64, height: 64, borderRadius: 10, background: `linear-gradient(135deg, ${AV_COLORS[(i + 1) % 8]}, ${AV_COLORS[(i + 4) % 8]})` }} />
                <span className="flex min-w-0 flex-col"><span className="truncate" style={{ fontSize: 17, fontWeight: 600, ...nw }}>{a}</span><span style={{ fontSize: 15, color: ISUB }}>{b}</span></span>
              </span>
            );
          })}
        </div>
        {mini && (
          <div data-m="accessory" className="absolute flex items-center" style={{ left: 82, right: 16, bottom: 34, height: 52, padding: '0 8px 0 8px', gap: 10, borderRadius: 26, ...GLASS }}>
            <span className="shrink-0" style={{ width: 36, height: 36, borderRadius: 8, background: `linear-gradient(135deg, ${AV_COLORS[1]}, ${AV_COLORS[4]})` }} />
            <span className="flex min-w-0 flex-1 flex-col"><span className="truncate" style={{ fontSize: 14, fontWeight: 600, ...nw }}>{str(spec, 'nowPlaying')}</span><span className="truncate" style={{ fontSize: 12, color: ISUB, ...nw }}>{str(spec, 'nowArtist')}</span></span>
            <Icon name="Pause" size={20} fill="#000" />
            <Icon name="SkipForward" size={20} fill="#000" />
          </div>
        )}
        <div className="absolute flex items-center" style={{ left: 16, right: 16, bottom: mini ? 34 : 26, gap: 10 }}>
          {mini ? (
            <span data-m="dock" aria-label={items[active]?.label} className="grid place-items-center" style={{ width: 56, height: 52, borderRadius: 26, ...GLASS, color: accent }}><Icon name={items[active]?.icon ?? 'Circle'} size={24} strokeWidth={2.3} /></span>
          ) : (
            <>
              <nav aria-label="Tabs" data-m="dock" className="flex flex-1 items-center justify-between" style={{ height: 62, padding: '0 4px', borderRadius: 31, ...GLASS }}>
                {items.map((it, i) => (
                  <span key={it.label} aria-current={i === active ? 'page' : undefined} className="flex flex-1 flex-col items-center" style={{ gap: 2, padding: '6px 0', borderRadius: 26, background: i === active ? 'rgba(0,0,0,0.06)' : undefined, color: i === active ? accent : '#1c1c1e', fontSize: 10, fontWeight: 600 }}>
                    <Icon name={it.icon} size={22} strokeWidth={i === active ? 2.4 : 2} />
                    {it.label}
                  </span>
                ))}
              </nav>
              <span aria-label="Search" className="grid shrink-0 place-items-center" style={{ width: 62, height: 62, borderRadius: 31, ...GLASS }}><Icon name="Search" size={22} /></span>
            </>
          )}
        </div>
        <HomeIndicator />
      </Phone>
    );
  }

  // Android
  const vibrant = kind === 'm3-vibrant';
  return (
    <Phone p="android" w={w} h={h} bg={M.surface}>
      <div className="flex items-center" style={{ height: 64, padding: '0 16px', fontSize: 22 }}>{str(spec, 'title')}</div>
      <div className="flex flex-col" style={{ padding: '0 16px', gap: 8 }}>
        {content.map((c, i) => {
          const [a, b] = parts(c);
          return (
            <span key={c} className="flex items-center" style={{ padding: 12, gap: 14, borderRadius: 16, background: M.sc }}>
              <span className="grid shrink-0 place-items-center" style={{ width: 48, height: 48, borderRadius: i === 0 ? 24 : 12, background: [M.primCont, M.tertCont, M.sec][i % 3], color: M.onPrimCont }}><Icon name={items[i % items.length]?.icon ?? 'Circle'} size={22} /></span>
              <span className="flex min-w-0 flex-col"><span className="truncate" style={{ fontSize: 16, ...nw }}>{a}</span><span className="truncate" style={{ fontSize: 14, color: M.onVar, ...nw }}>{b}</span></span>
            </span>
          );
        })}
      </div>
      <div className="absolute flex items-center" style={{ bottom: 22, left: '50%', transform: 'translateX(-50%)', gap: 8 }}>
        {kind === 'm3-pill-nav' ? (
          <nav aria-label="Primary" data-m="dock" className="flex items-center" style={{ height: 64, padding: '0 8px', gap: 4, borderRadius: 32, background: M.sc, boxShadow: '0 6px 16px rgba(0,0,0,0.14)' }}>
            {items.map((it, i) => (
              <span key={it.label} aria-current={i === active ? 'page' : undefined} className="flex items-center" style={{ height: 48, padding: '0 16px', gap: 8, borderRadius: 24, background: i === active ? M.sec : undefined, color: i === active ? M.onSec : M.onVar, fontSize: 14, fontWeight: 600, ...nw }}>
                <Icon name={it.icon} size={22} />
                {i === active && it.label}
              </span>
            ))}
          </nav>
        ) : (
          <>
            <nav aria-label="Toolbar" data-m="dock" className="flex items-center" style={{ height: 64, padding: '0 8px', gap: 4, borderRadius: 32, background: vibrant ? M.primCont : M.sc, boxShadow: '0 6px 16px rgba(0,0,0,0.14)' }}>
              {items.map((it, i) => (
                <span key={it.label} aria-label={it.label} aria-pressed={i === active} className="grid place-items-center" style={{ width: 48, height: 48, borderRadius: i === active ? 16 : 24, background: i === active ? (vibrant ? M.primary : M.sec) : undefined, color: i === active ? (vibrant ? '#fff' : M.onSec) : vibrant ? M.onPrimCont : M.onVar }}>
                  <Icon name={it.icon} size={22} />
                </span>
              ))}
            </nav>
            <span data-m="fab" aria-label={str(spec, 'action', 'Compose')} className="grid place-items-center" style={{ width: 64, height: 64, borderRadius: 20, background: vibrant ? M.tertCont : M.primCont, color: vibrant ? '#31111d' : M.onPrimCont, boxShadow: '0 6px 16px rgba(0,0,0,0.18)' }}><Icon name={str(spec, 'fabIcon', 'PenLine')} size={24} /></span>
          </>
        )}
      </div>
    </Phone>
  );
}

/* ================================================================== */
/* 9. Filter bar                                                        */
/* ================================================================== */

/**
 * kinds: web-default (chips + sort + view toggle + Clear) · web-tokens (Linear-style applied tokens)
 * · web-commerce (monochrome + accent, trend) · ios-chips · ios-glass (Liquid Glass chips, trend)
 * · ios-sort-menu · m3-chips · m3-expressive (connected button group, trend) · m3-sheet
 */
export function FilterBarR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'web-default');
  const chips = pipes(spec, 'chips').map((r) => {
    const [label = '', value = '', on = '', icon = ''] = parts(r);
    return { label, value, on: on === 'on', icon };
  });
  const applied = chips.filter((c) => c.on).length;
  const sort = str(spec, 'sort');
  const results = str(spec, 'results');
  const view = str(spec, 'view', 'grid');
  const accent = str(spec, 'accent', platform === 'ios' ? IB : platform === 'android' ? M.primary : '#3b5bdb');
  const w = num(spec, 'width', platform === 'web' ? 480 : 360);
  const rows = pipes(spec, 'rows');

  if (kind === 'web-default' || kind === 'web-commerce') {
    const mono = kind === 'web-commerce';
    const chipStyle = (on: boolean): CSSProperties => ({ height: 32, padding: '0 10px', gap: 6, borderRadius: mono ? 999 : 8, fontSize: 13, fontWeight: 500, display: 'flex', alignItems: 'center', ...nw, ...(on ? { background: mono ? '#0a0a0a' : alpha(accent, 0.08), color: mono ? '#fff' : accent, boxShadow: mono ? undefined : `inset 0 0 0 1px ${alpha(accent, 0.3)}` } : { background: '#fff', color: '#344054', boxShadow: `inset 0 0 0 1px ${mono ? '#e5e5e5' : '#d0d5dd'}` }) });
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { padding: 14, gap: 12, borderRadius: 14, background: mono ? '#fafafa' : '#fff', boxShadow: `0 0 0 1px ${mono ? '#ececec' : LINE}` })}>
        {mono && (
          <div className="flex items-baseline justify-between">
            <span style={{ fontSize: 24, fontWeight: 800, letterSpacing: -0.8, color: '#0a0a0a' }}>{str(spec, 'title')}</span>
            <span style={{ fontSize: 13, color: '#737373' }}>{results}</span>
          </div>
        )}
        <div data-m="bar" role="toolbar" aria-label="Filters" className="flex flex-wrap items-center" style={{ gap: 6 }}>
          <span data-m="filters" style={{ ...chipStyle(false), background: mono ? '#fff' : '#fff', fontWeight: 600 }}>
            <Icon name="ListFilter" size={15} />
            Filters
            {applied > 0 && <span data-m="count" className="grid place-items-center" style={{ minWidth: 18, height: 18, padding: '0 5px', borderRadius: 9, background: mono ? accent : accent, color: mono ? '#0a0a0a' : '#fff', fontSize: 11, fontWeight: 700 }}>{applied}</span>}
          </span>
          {!mono && <span style={{ width: 1, height: 20, background: LINE, margin: '0 2px' }} />}
          {chips.map((c) => (
            <span key={c.label} role="button" aria-pressed={c.on} style={chipStyle(c.on)}>
              {c.icon && <Icon name={c.icon} size={14} />}
              {c.on && c.value ? <><span style={{ opacity: 0.7 }}>{c.label}:</span> {c.value}</> : c.label}
              <Icon name={c.on && mono ? 'X' : 'ChevronDown'} size={13} />
            </span>
          ))}
        </div>
        <div className="flex items-center justify-between" style={{ gap: 8, borderTop: mono ? undefined : `1px solid ${LINE}`, paddingTop: mono ? 0 : 10 }}>
          <span className="flex items-center" style={{ gap: 10, fontSize: 13, color: SUB }}>
            {!mono && <span>{results}</span>}
            {applied > 0 && <span data-m="clear" role="button" style={{ fontWeight: 600, color: mono ? '#0a0a0a' : accent, textDecoration: mono ? 'underline' : undefined, ...nw }}>Clear all</span>}
          </span>
          <span className="flex items-center" style={{ gap: 6 }}>
            <span data-m="sort" className="flex items-center" style={{ height: 32, padding: '0 10px', gap: 6, borderRadius: mono ? 999 : 8, fontSize: 13, color: '#344054', boxShadow: `inset 0 0 0 1px ${mono ? '#e5e5e5' : '#d0d5dd'}`, background: '#fff', ...nw }}><Icon name="ArrowUpDown" size={14} />{sort}</span>
            <span data-m="view" role="radiogroup" aria-label="View" className="flex" style={{ padding: 2, gap: 2, borderRadius: mono ? 999 : 8, background: mono ? '#ededed' : '#f2f4f7' }}>
              {(['grid', 'list'] as const).map((v) => (
                <span key={v} role="radio" aria-checked={view === v} aria-label={`${v} view`} className="grid place-items-center" style={{ width: 30, height: 28, borderRadius: mono ? 999 : 6, background: view === v ? '#fff' : undefined, color: view === v ? INK : SUB, boxShadow: view === v ? '0 1px 2px rgba(16,24,40,0.12)' : undefined }}><Icon name={v === 'grid' ? 'LayoutGrid' : 'List'} size={15} /></span>
              ))}
            </span>
          </span>
        </div>
      </div>
    );
  }

  if (kind === 'web-tokens') {
    return (
      <div data-m-root className="flex flex-col" style={root(platform, w, { borderRadius: 12, background: '#fff', boxShadow: `0 0 0 1px ${LINE}`, overflow: 'hidden' })}>
        <div data-m="bar" role="toolbar" aria-label="Applied filters" className="flex flex-wrap items-center" style={{ padding: '10px 12px', gap: 6, borderBottom: `1px solid ${LINE}` }}>
          {chips.filter((c) => c.on).map((c) => {
            const [op, val] = c.value.split('~').map((s) => s.trim());
            return (
              <span key={c.label} className="flex items-stretch overflow-hidden" style={{ height: 28, borderRadius: 7, boxShadow: `inset 0 0 0 1px ${LINE}`, fontSize: 12.5, ...nw }}>
                <span className="flex items-center" style={{ padding: '0 8px', gap: 5, color: '#344054', fontWeight: 500 }}>{c.icon && <Icon name={c.icon} size={13} color={SUB} />}{c.label}</span>
                <span className="flex items-center" style={{ padding: '0 8px', color: SUB, borderLeft: `1px solid ${LINE}` }}>{op}</span>
                <span className="flex items-center" style={{ padding: '0 8px', color: INK, fontWeight: 500, borderLeft: `1px solid ${LINE}` }}>{val}</span>
                <span aria-label={`Remove ${c.label} filter`} className="grid place-items-center" style={{ width: 26, color: SUB, borderLeft: `1px solid ${LINE}` }}><Icon name="X" size={13} /></span>
              </span>
            );
          })}
          <span data-m="filters" className="flex items-center" style={{ height: 28, padding: '0 8px', gap: 4, borderRadius: 7, fontSize: 12.5, color: SUB }}><Icon name="Plus" size={13} />Filter</span>
          <span className="flex-1" />
          <span data-m="clear" style={{ fontSize: 12.5, color: SUB, ...nw }}>Clear</span>
          <span style={{ height: 28, padding: '0 10px', display: 'grid', placeItems: 'center', borderRadius: 7, background: accent, color: '#fff', fontSize: 12.5, fontWeight: 600, ...nw }}>Save view</span>
        </div>
        <div className="flex items-center justify-between" style={{ padding: '8px 14px', fontSize: 12, color: SUB, background: '#fcfcfd', borderBottom: `1px solid ${LINE}` }}>
          <span><b style={{ color: INK }}>{applied}</b> filters · {results}</span>
          <span data-m="sort" className="flex items-center" style={{ gap: 4 }}><Icon name="ArrowUpDown" size={12} />{sort}</span>
        </div>
        {rows.map((r) => {
          const [id, t, st] = parts(r);
          return (
            <div key={r} className="flex items-center" style={{ height: 40, padding: '0 14px', gap: 10, fontSize: 13, borderBottom: `1px solid ${LINE}` }}>
              <span style={{ color: FAINT, width: 52, fontVariantNumeric: 'tabular-nums' }}>{id}</span>
              <Icon name="CircleDot" size={14} color="#f79009" />
              <span className="flex-1 truncate" style={{ color: INK, ...nw }}>{t}</span>
              <span style={{ fontSize: 12, color: SUB }}>{st}</span>
            </div>
          );
        })}
      </div>
    );
  }

  if (platform === 'ios' || kind.startsWith('ios')) {
    const glass = kind === 'ios-glass';
    return (
      <Phone p="ios" w={w} h={num(spec, 'height', 520)} bg={glass ? '#000' : '#fff'} dark={glass}>
        {glass && (
          <div className="absolute grid" style={{ inset: 0, gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 2, alignContent: 'start' }}>
            {Array.from({ length: 18 }, (_, i) => <span key={i} style={{ aspectRatio: '1', background: `linear-gradient(${(i * 47) % 360}deg, ${AV_COLORS[i % 8]}, ${AV_COLORS[(i + 3) % 8]})`, opacity: 0.9 }} />)}
          </div>
        )}
        {!glass && (
          <>
            <div style={{ padding: '4px 16px 8px', fontSize: 34, fontWeight: 700 }}>{str(spec, 'title')}</div>
            <span className="flex items-center" style={{ margin: '0 16px 10px', height: 36, padding: '0 8px', gap: 6, borderRadius: 10, background: 'rgba(118,118,128,0.12)', fontSize: 17, color: ISUB }}><Icon name="Search" size={17} />{str(spec, 'placeholder', 'Search')}</span>
          </>
        )}
        <div data-m="bar" role="toolbar" aria-label="Filters" className={glass ? 'absolute flex items-center' : 'relative flex items-center'} style={{ ...(glass ? { left: 0, right: 0, bottom: 112 } : {}), padding: '0 16px', gap: 8, overflow: 'hidden' }}>
          <span data-m="filters" aria-label={`Filters, ${applied} applied`} className="relative grid shrink-0 place-items-center" style={{ width: 36, height: 36, borderRadius: 18, ...(glass ? GLASS_DARK : { background: 'rgba(118,118,128,0.12)' }), color: glass ? '#fff' : '#000' }}>
            <Icon name="SlidersHorizontal" size={17} />
            {applied > 0 && <span data-m="count" className="absolute grid place-items-center" style={{ top: -3, right: -3, width: 17, height: 17, borderRadius: 9, background: accent, color: '#fff', fontSize: 11, fontWeight: 700 }}>{applied}</span>}
          </span>
          {kind === 'ios-sort-menu' && <span data-m="sort" className="flex shrink-0 items-center" style={{ height: 36, padding: '0 12px', gap: 4, borderRadius: 18, background: 'rgba(118,118,128,0.12)', fontSize: 15, fontWeight: 500, ...nw }}>{sort}<Icon name="ChevronDown" size={14} strokeWidth={2.6} /></span>}
          {chips.map((c) => (
            <span key={c.label} role="button" aria-pressed={c.on} className="flex shrink-0 items-center" style={{ height: 36, padding: '0 14px', gap: 5, borderRadius: 18, fontSize: 15, fontWeight: c.on ? 600 : 500, ...nw, ...(glass ? { ...GLASS_DARK, background: c.on ? 'rgba(255,255,255,0.9)' : 'rgba(30,30,36,0.55)', color: c.on ? '#000' : '#fff' } : { background: c.on ? accent : 'rgba(118,118,128,0.12)', color: c.on ? '#fff' : '#000' }) }}>
              {c.icon && <Icon name={c.icon} size={15} />}
              {c.on && c.value ? c.value : c.label}
              {!c.on && c.value === 'menu' && <Icon name="ChevronDown" size={14} />}
            </span>
          ))}
        </div>
        {!glass && (
          <div className="relative flex flex-col" style={{ padding: '10px 16px', gap: 2 }}>
            <span style={{ fontSize: 13, color: ISUB, padding: '4px 0 6px' }}>{results}</span>
            {rows.map((r, i) => {
              const [a, b, c] = parts(r);
              return (
                <span key={r} className="flex items-center" style={{ minHeight: 64, gap: 12, borderBottom: `0.5px solid ${ISEP}` }}>
                  <span className="shrink-0" style={{ width: 52, height: 52, borderRadius: 10, background: `linear-gradient(135deg, ${AV_COLORS[i % 8]}, ${AV_COLORS[(i + 3) % 8]})` }} />
                  <span className="flex min-w-0 flex-1 flex-col"><span className="truncate" style={{ fontSize: 17, ...nw }}>{a}</span><span style={{ fontSize: 13, color: ISUB }}>{b}</span></span>
                  <span style={{ fontSize: 15, fontWeight: 600 }}>{c}</span>
                </span>
              );
            })}
            {kind === 'ios-sort-menu' && (
              <div data-m="menu" role="menu" className="absolute flex flex-col overflow-hidden" style={{ top: -6, left: 60, width: 240, borderRadius: 14, background: 'rgba(249,249,249,0.96)', backdropFilter: 'blur(20px)', boxShadow: '0 12px 40px rgba(0,0,0,0.2)' }}>
                <span style={{ padding: '8px 16px 4px', fontSize: 13, color: ISUB }}>Sort by</span>
                {pipes(spec, 'sortOptions').map((o, i, arr) => (
                  <span key={o} role="menuitemradio" aria-checked={o === sort} className="relative flex items-center" style={{ height: 44, padding: '0 16px', gap: 10, fontSize: 17 }}>
                    <span style={{ width: 16 }}>{o === sort && <Icon name="Check" size={16} strokeWidth={2.6} />}</span>
                    {o}
                    {i < arr.length - 1 && <span className="absolute" style={{ left: 16, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
        {glass && (
          <div className="absolute flex items-center justify-between" style={{ left: 16, right: 16, bottom: 34, height: 62, padding: '0 20px', borderRadius: 31, ...GLASS_DARK, color: '#fff', fontSize: 15, fontWeight: 600 }}>
            <span>{results}</span>
            {applied > 0 && <span data-m="clear" style={{ color: '#64d2ff' }}>Clear</span>}
          </div>
        )}
        <HomeIndicator dark={glass} />
      </Phone>
    );
  }

  // Android
  const expressive = kind === 'm3-expressive';
  const chipRow = (wrap: boolean) => (
    <div data-m="bar" role="toolbar" aria-label="Filters" className={`flex items-center ${wrap ? 'flex-wrap' : ''}`} style={{ padding: wrap ? 0 : '0 16px', gap: 8, overflow: 'hidden' }}>
      {!wrap && (
        <span data-m="filters" aria-label={`Filters, ${applied} applied`} className="relative flex shrink-0 items-center" style={{ height: expressive ? 40 : 32, padding: '0 12px', gap: 6, borderRadius: expressive ? 20 : 8, border: `1px solid ${M.outlineVar}`, fontSize: 14, fontWeight: 500, color: M.onVar }}>
          <Icon name="SlidersHorizontal" size={18} />
          {applied > 0 && <span data-m="count" className="grid place-items-center" style={{ minWidth: 16, height: 16, padding: '0 4px', borderRadius: 8, background: '#b3261e', color: '#fff', fontSize: 11, fontWeight: 500 }}>{applied}</span>}
        </span>
      )}
      {chips.map((c) => (
        <span key={c.label} role="checkbox" aria-checked={c.on} className="flex shrink-0 items-center" style={{ height: expressive ? 40 : 32, padding: c.on ? '0 14px 0 8px' : '0 14px', gap: 6, borderRadius: expressive ? (c.on ? 20 : 12) : 8, fontSize: 14, fontWeight: 500, ...nw, ...(c.on ? { background: expressive ? accent : M.sec, color: expressive ? '#fff' : M.onSec } : { border: `1px solid ${M.outlineVar}`, color: M.onVar }) }}>
          {c.on && <Icon name="Check" size={18} />}
          {!c.on && c.icon && <Icon name={c.icon} size={16} />}
          {c.on && c.value ? c.value : c.label}
          {c.value === 'menu' && <Icon name="ChevronDown" size={16} />}
        </span>
      ))}
    </div>
  );
  return (
    <Phone p="android" w={w} h={num(spec, 'height', 540)} bg={M.surface}>
      <span className="flex items-center" style={{ margin: '8px 16px 12px', height: 56, padding: '0 16px', gap: 12, borderRadius: 28, background: M.sch, fontSize: 16, color: M.onVar }}><Icon name="Search" size={22} />{str(spec, 'placeholder', 'Search')}</span>
      {kind !== 'm3-sheet' && chipRow(false)}
      {kind !== 'm3-sheet' && (
        <div className="flex items-center justify-between" style={{ padding: '12px 16px 4px', fontSize: 14, color: M.onVar }}>
          <span>{results}</span>
          {expressive ? (
            <span data-m="view" role="radiogroup" aria-label="View" className="flex" style={{ gap: 2 }}>
              {(['grid', 'list'] as const).map((v, i) => (
                <span key={v} role="radio" aria-checked={view === v} className="grid place-items-center" style={{ width: 48, height: 40, borderRadius: view === v ? 20 : i === 0 ? '20px 6px 6px 20px' : '6px 20px 20px 6px', background: view === v ? M.primary : M.sch, color: view === v ? '#fff' : M.onVar }}><Icon name={v === 'grid' ? 'LayoutGrid' : 'List'} size={18} /></span>
              ))}
            </span>
          ) : (
            <span data-m="sort" className="flex items-center" style={{ gap: 6, color: accent, fontWeight: 500 }}><Icon name="ArrowUpDown" size={16} />{sort}</span>
          )}
        </div>
      )}
      <div className="flex flex-col" style={{ padding: '4px 16px', gap: 8 }}>
        {rows.map((r, i) => {
          const [a, b, c] = parts(r);
          return (
            <span key={r} className="flex items-center" style={{ padding: 12, gap: 14, borderRadius: 16, background: M.sc }}>
              <span className="shrink-0" style={{ width: 56, height: 56, borderRadius: 12, background: `linear-gradient(135deg, ${AV_COLORS[(i + 2) % 8]}, ${AV_COLORS[(i + 5) % 8]})` }} />
              <span className="flex min-w-0 flex-1 flex-col"><span className="truncate" style={{ fontSize: 16, ...nw }}>{a}</span><span style={{ fontSize: 14, color: M.onVar }}>{b}</span></span>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{c}</span>
            </span>
          );
        })}
      </div>
      {kind === 'm3-sheet' && (
        <>
          <div className="absolute" style={{ inset: 0, background: 'rgba(0,0,0,0.32)' }} />
          <div data-m="sheet" className="absolute flex flex-col" style={{ left: 0, right: 0, bottom: 0, padding: '0 20px 20px', gap: 14, borderRadius: '28px 28px 0 0', background: M.scl }}>
            <span className="self-center" style={{ width: 32, height: 4, borderRadius: 2, background: M.onVar, opacity: 0.4, marginTop: 16 }} />
            <span className="flex items-center justify-between"><span style={{ fontSize: 22 }}>Filters</span><span data-m="clear" style={{ fontSize: 14, fontWeight: 500, color: accent }}>Clear all</span></span>
            <span style={{ fontSize: 14, fontWeight: 500, color: M.onVar }}>{str(spec, 'groupLabel')}</span>
            {chipRow(true)}
            <span style={{ fontSize: 14, fontWeight: 500, color: M.onVar }}>Sort by</span>
            <div className="flex flex-col">
              {pipes(spec, 'sortOptions').map((o) => (
                <span key={o} role="radio" aria-checked={o === sort} className="flex items-center" style={{ height: 44, gap: 14, fontSize: 16 }}>
                  <span className="grid place-items-center" style={{ width: 20, height: 20, borderRadius: 10, border: `2px solid ${o === sort ? accent : M.onVar}` }}>{o === sort && <span style={{ width: 10, height: 10, borderRadius: 5, background: accent }} />}</span>
                  {o}
                </span>
              ))}
            </div>
            <span className="grid place-items-center" style={{ height: 48, borderRadius: 24, background: accent, color: '#fff', fontSize: 15, fontWeight: 600 }}>{str(spec, 'cta', results)}</span>
          </div>
        </>
      )}
    </Phone>
  );
}

/* ================================================================== */
/* 10. Account switcher                                                 */
/* ================================================================== */

/**
 * kinds: web-workspace (workspace menu, Linear/Slack-style) · web-accounts (centred profile card +
 * accounts) · web-dark (glassy dark, trend) · ios-sheet (grouped sheet) · ios-glass (Liquid Glass menu,
 * trend) · ios-profile (social-app bottom sheet) · m3-dialog · m3-sheet · m3-expressive (trend)
 */
export function AccountSwitcherR({ spec, platform }: RenderProps) {
  const kind = kindOf(spec, 'web-workspace');
  const accounts = pipes(spec, 'accounts').map((r) => {
    const [name = '', detail = '', meta = '', cur = ''] = parts(r);
    return { name, detail, meta, cur: cur === 'on' };
  });
  const current = accounts.find((a) => a.cur) ?? accounts[0] ?? { name: '', detail: '', meta: '', cur: true };
  const accent = str(spec, 'accent', platform === 'ios' ? IB : platform === 'android' ? M.primary : '#3b5bdb');
  const w = num(spec, 'width', platform === 'web' ? 340 : 360);
  const user = str(spec, 'user');
  const email = str(spec, 'email');
  const add = str(spec, 'add', 'Add account');
  const signOut = str(spec, 'signOut', 'Sign out');
  const square = kind === 'web-workspace' || kind === 'web-dark';

  if (kind.startsWith('web')) {
    const dark = kind === 'web-dark';
    const ink = dark ? '#f4f4f5' : INK;
    const sub = dark ? 'rgba(255,255,255,0.5)' : SUB;
    const line = dark ? 'rgba(255,255,255,0.08)' : LINE;
    const item = (icon: string, label: string, keys?: string, m?: string) => (
      <span data-m={m} role="menuitem" className="flex items-center" style={{ height: 34, padding: '0 10px', gap: 10, borderRadius: 7, fontSize: 13.5, color: ink }}>
        <Icon name={icon} size={16} color={sub} />
        <span className="flex-1">{label}</span>
        {keys && <span className="flex" style={{ gap: 3 }}>{keyList(keys).map((k, j) => <Kbd key={j} dark={dark}>{k}</Kbd>)}</span>}
      </span>
    );
    if (kind === 'web-accounts') {
      return (
        <div data-m-root data-m="menu" role="dialog" aria-label="Accounts" className="flex flex-col" style={root(platform, w, { padding: 8, gap: 6, borderRadius: 24, background: '#f0f4f9', boxShadow: '0 16px 40px -12px rgba(16,24,40,0.3)' })}>
          <span className="text-center" style={{ fontSize: 13.5, fontWeight: 500, color: '#344054', padding: '10px 0 0' }}>{current.detail}</span>
          <div className="flex flex-col items-center" style={{ padding: '10px 0 14px', gap: 8 }}>
            <Avatar name={current.name} size={72} i={0} />
            <span style={{ fontSize: 20, fontWeight: 500, color: INK }}>Hi, {current.name.split(' ')[0]}!</span>
            <span style={{ height: 36, padding: '0 18px', display: 'grid', placeItems: 'center', borderRadius: 18, boxShadow: 'inset 0 0 0 1px #747775', fontSize: 13.5, fontWeight: 500, color: accent }}>{str(spec, 'manage', 'Manage your account')}</span>
          </div>
          <div className="flex flex-col overflow-hidden" style={{ borderRadius: 18, background: '#fff' }}>
            {accounts.filter((a) => !a.cur).map((a, i) => (
              <span key={a.detail} role="menuitem" className="flex items-center" style={{ minHeight: 56, padding: '0 16px', gap: 12, borderBottom: `1px solid ${LINE}` }}>
                <Avatar name={a.name} size={32} i={i + 1} />
                <span className="flex min-w-0 flex-1 flex-col"><span className="truncate" style={{ fontSize: 14, fontWeight: 500, color: INK, ...nw }}>{a.name}</span><span className="truncate" style={{ fontSize: 12.5, color: SUB, ...nw }}>{a.detail}</span></span>
                {a.meta && <span style={{ fontSize: 12, color: SUB }}>{a.meta}</span>}
              </span>
            ))}
            <span data-m="add" role="menuitem" className="flex items-center" style={{ height: 52, padding: '0 16px', gap: 12, fontSize: 14, color: INK, borderBottom: `1px solid ${LINE}` }}><span className="grid place-items-center" style={{ width: 32, height: 32, borderRadius: 16, background: '#f2f4f7' }}><Icon name="Plus" size={18} color={accent} /></span>{add}</span>
            <span data-m="sign-out" role="menuitem" className="flex items-center" style={{ height: 52, padding: '0 16px', gap: 12, fontSize: 14, color: INK }}><span className="grid place-items-center" style={{ width: 32 }}><Icon name="LogOut" size={18} color={SUB} /></span>{signOut}</span>
          </div>
          <span className="text-center" style={{ fontSize: 12, color: SUB, padding: '6px 0 4px' }}>Privacy Policy · Terms of Service</span>
        </div>
      );
    }
    return (
      <div data-m-root style={root(platform, w, { padding: dark ? 14 : 0, borderRadius: 20, background: dark ? AURORA_DARK : undefined })}>
        <span data-m="trigger" aria-expanded className="flex items-center" style={{ height: 40, padding: '0 8px', gap: 8, marginBottom: 6, borderRadius: 9, background: dark ? 'rgba(255,255,255,0.08)' : '#f2f4f7', width: 'fit-content', color: ink, fontSize: 14, fontWeight: 600 }}>
          <Avatar name={current.name} size={24} i={0} radius={6} />
          {current.name}
          <Icon name="ChevronDown" size={15} color={sub} />
        </span>
        <div data-m="menu" role="menu" className="flex flex-col" style={{ padding: 5, borderRadius: 12, ...(dark ? GLASS_DARK : { background: '#fff', boxShadow: `0 0 0 1px ${LINE}, 0 16px 32px -10px rgba(16,24,40,0.22)` }) }}>
          <span className="truncate" style={{ padding: '8px 10px 6px', fontSize: 12, color: sub, ...nw }}>{email}</span>
          {accounts.map((a, i) => (
            <span key={a.name} role="menuitemradio" aria-checked={a.cur} data-m={a.cur ? 'current' : undefined} className="flex items-center" style={{ height: 40, padding: '0 10px', gap: 10, borderRadius: 7, background: a.cur ? (dark ? 'rgba(255,255,255,0.07)' : '#f9fafb') : undefined }}>
              <Avatar name={a.name} size={24} i={i} radius={square ? 6 : undefined} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate" style={{ fontSize: 13.5, fontWeight: 500, color: ink, ...nw }}>{a.name}</span>
                {dark && <span className="truncate" style={{ fontSize: 11.5, color: sub, ...nw }}>{a.detail}</span>}
              </span>
              {a.meta && !a.cur && <span className="grid place-items-center" style={{ minWidth: 18, height: 18, padding: '0 5px', borderRadius: 9, fontSize: 11, fontWeight: 600, background: dark ? accent : alpha(accent, 0.1), color: dark ? '#0b0b12' : accent }}>{a.meta}</span>}
              {a.cur ? <Icon name="Check" size={16} color={dark ? '#fff' : accent} strokeWidth={2.4} /> : !dark && <Kbd>⌘{i + 1}</Kbd>}
            </span>
          ))}
          <span style={{ height: 1, background: line, margin: '5px 4px' }} />
          {item('Plus', str(spec, 'create', 'Create workspace'), undefined, 'create')}
          {item('UserPlus', add, undefined, 'add')}
          <span style={{ height: 1, background: line, margin: '5px 4px' }} />
          {item('Settings', 'Settings', 'G S')}
          {item('LogOut', signOut, '⌥ ⇧ Q', 'sign-out')}
        </div>
      </div>
    );
  }

  if (platform === 'ios' || kind.startsWith('ios')) {
    if (kind === 'ios-glass') {
      return (
        <Phone p="ios" w={w} h={num(spec, 'height', 560)} bg={AURORA}>
          <div className="flex items-center justify-between" style={{ height: 52, padding: '0 16px' }}>
            <span style={{ fontSize: 34, fontWeight: 700 }}>{str(spec, 'title')}</span>
            <span data-m="trigger" aria-expanded className="rounded-full" style={{ boxShadow: `0 0 0 2px #fff, 0 0 0 4px ${accent}`, borderRadius: 20 }}><Avatar name={current.name} size={36} i={0} /></span>
          </div>
          <div data-m="menu" role="menu" className="absolute flex flex-col overflow-hidden" style={{ top: 104, right: 12, width: 280, borderRadius: 26, ...GLASS, background: 'rgba(255,255,255,0.7)' }}>
            {accounts.map((a, i) => (
              <span key={a.name} role="menuitemradio" aria-checked={a.cur} data-m={a.cur ? 'current' : undefined} className="relative flex items-center" style={{ minHeight: 60, padding: '0 16px', gap: 12 }}>
                <Avatar name={a.name} size={36} i={i} />
                <span className="flex min-w-0 flex-1 flex-col"><span className="truncate" style={{ fontSize: 17, fontWeight: a.cur ? 600 : 400, ...nw }}>{a.name}</span><span className="truncate" style={{ fontSize: 13, color: ISUB, ...nw }}>{a.detail}</span></span>
                {a.cur ? <Icon name="Check" size={18} strokeWidth={2.6} color={accent} /> : a.meta && <span className="grid place-items-center" style={{ minWidth: 20, height: 20, padding: '0 6px', borderRadius: 10, background: '#ff3b30', color: '#fff', fontSize: 12, fontWeight: 600 }}>{a.meta}</span>}
                <span className="absolute" style={{ left: 64, right: 0, bottom: 0, height: 0.5, background: ISEP }} />
              </span>
            ))}
            <span style={{ height: 8, background: 'rgba(0,0,0,0.04)' }} />
            <span data-m="add" role="menuitem" className="flex items-center justify-between" style={{ height: 48, padding: '0 16px', fontSize: 17 }}>{add}<Icon name="UserPlus" size={19} /></span>
            <span data-m="sign-out" role="menuitem" className="flex items-center justify-between" style={{ height: 48, padding: '0 16px', fontSize: 17, color: '#ff3b30', borderTop: `0.5px solid ${ISEP}` }}>{signOut}<Icon name="LogOut" size={19} /></span>
          </div>
          <HomeIndicator />
        </Phone>
      );
    }
    const profile = kind === 'ios-profile';
    return (
      <Phone p="ios" w={w} h={num(spec, 'height', 560)} bg="rgba(0,0,0,0.4)">
        <div data-m="menu" role="dialog" aria-label="Switch account" className="absolute flex flex-col" style={{ left: profile ? 0 : 0, right: 0, bottom: 0, padding: '6px 16px 40px', gap: 8, borderRadius: profile ? '20px 20px 0 0' : '12px 12px 0 0', background: profile ? '#fff' : IBG }}>
          <span className="self-center" style={{ width: 36, height: 5, borderRadius: 3, background: 'rgba(60,60,67,0.3)' }} />
          <div className="relative flex items-center justify-center" style={{ height: 44 }}>
            <span style={{ fontSize: 17, fontWeight: 600 }}>{str(spec, 'title')}</span>
            {!profile && <span className="absolute" style={{ right: 0, color: accent, fontSize: 17, fontWeight: 600 }}>Done</span>}
          </div>
          {profile ? (
            <div className="flex flex-col">
              {accounts.map((a, i) => (
                <span key={a.name} role="radio" aria-checked={a.cur} data-m={a.cur ? 'current' : undefined} className="flex items-center" style={{ minHeight: 72, gap: 14 }}>
                  <span style={{ padding: 2, borderRadius: 32, background: a.meta ? 'conic-gradient(#f59e0b, #ec4899, #8b5cf6, #f59e0b)' : undefined }}><span style={{ display: 'block', padding: 2, borderRadius: 30, background: '#fff' }}><Avatar name={a.name} size={52} i={i} /></span></span>
                  <span className="flex min-w-0 flex-1 flex-col"><span className="truncate" style={{ fontSize: 16, fontWeight: 600, ...nw }}>{a.detail}</span>{a.meta && <span style={{ fontSize: 13, color: ISUB }}>{a.meta}</span>}</span>
                  <span className="grid place-items-center" style={{ width: 24, height: 24, borderRadius: 12, background: a.cur ? accent : undefined, border: a.cur ? undefined : '1.5px solid #c7c7cc', color: '#fff' }}>{a.cur && <Icon name="Check" size={15} strokeWidth={3} />}</span>
                </span>
              ))}
              <span data-m="add" role="button" className="flex items-center" style={{ minHeight: 64, gap: 14, fontSize: 16, fontWeight: 600 }}>
                <span className="grid place-items-center" style={{ width: 60, height: 60, borderRadius: 30, border: '1px solid #dbdbdb' }}><Icon name="Plus" size={24} /></span>
                {add}
              </span>
            </div>
          ) : (
            <>
              <div className="flex flex-col overflow-hidden" style={{ borderRadius: 10, background: '#fff' }}>
                {accounts.map((a, i) => (
                  <span key={a.name} role="radio" aria-checked={a.cur} data-m={a.cur ? 'current' : undefined} className="relative flex items-center" style={{ minHeight: 60, padding: '0 16px', gap: 12 }}>
                    <Avatar name={a.name} size={40} i={i} />
                    <span className="flex min-w-0 flex-1 flex-col"><span className="truncate" style={{ fontSize: 17, ...nw }}>{a.name}</span><span className="truncate" style={{ fontSize: 13, color: ISUB, ...nw }}>{a.detail}</span></span>
                    {a.cur && <Icon name="Check" size={18} strokeWidth={2.6} color={accent} />}
                    {i < accounts.length - 1 && <span className="absolute" style={{ left: 68, right: 0, bottom: 0, height: 0.5, background: ISEP }} />}
                  </span>
                ))}
              </div>
              <div className="flex flex-col overflow-hidden" style={{ borderRadius: 10, background: '#fff', marginTop: 16 }}>
                <span data-m="add" role="button" className="relative flex items-center" style={{ height: 44, padding: '0 16px', fontSize: 17, color: accent }}>{add}<span className="absolute" style={{ left: 16, right: 0, bottom: 0, height: 0.5, background: ISEP }} /></span>
                <span data-m="sign-out" role="button" className="flex items-center" style={{ height: 44, padding: '0 16px', fontSize: 17, color: '#ff3b30' }}>{signOut}</span>
              </div>
            </>
          )}
        </div>
      </Phone>
    );
  }

  // Android
  if (kind === 'm3-dialog') {
    return (
      <Phone p="android" w={w} h={num(spec, 'height', 580)} bg="rgba(0,0,0,0.32)">
        <div data-m="menu" role="dialog" aria-label="Accounts" className="absolute flex flex-col" style={{ left: 12, right: 12, top: 56, padding: 8, gap: 4, borderRadius: 28, background: M.sch }}>
          <div className="relative flex items-center justify-center" style={{ height: 48 }}>
            <span className="absolute grid place-items-center" style={{ left: 4, width: 40, height: 40 }}><Icon name="X" size={22} /></span>
            <span style={{ fontSize: 18, fontWeight: 500 }}>{str(spec, 'title')}</span>
          </div>
          <div className="flex flex-col" style={{ padding: 16, gap: 14, borderRadius: 24, background: M.surface }}>
            <span data-m="current" className="flex items-center" style={{ gap: 14 }}>
              <Avatar name={current.name} size={40} i={0} />
              <span className="flex min-w-0 flex-1 flex-col"><span className="truncate" style={{ fontSize: 16, fontWeight: 500, ...nw }}>{current.name}</span><span className="truncate" style={{ fontSize: 14, color: M.onVar, ...nw }}>{current.detail}</span></span>
            </span>
            <span className="self-center" style={{ height: 40, padding: '0 24px', display: 'grid', placeItems: 'center', borderRadius: 20, border: `1px solid ${M.outline}`, fontSize: 14, fontWeight: 500, color: accent }}>{str(spec, 'manage', 'Manage your account')}</span>
          </div>
          <div className="flex flex-col" style={{ borderRadius: 24, background: M.surface, overflow: 'hidden', marginTop: 2 }}>
            {accounts.filter((a) => !a.cur).map((a, i) => (
              <span key={a.name} role="menuitem" className="flex items-center" style={{ minHeight: 64, padding: '0 16px', gap: 14, borderBottom: `1px solid ${M.sch}` }}>
                <Avatar name={a.name} size={32} i={i + 1} />
                <span className="flex min-w-0 flex-1 flex-col"><span className="truncate" style={{ fontSize: 14, fontWeight: 500, ...nw }}>{a.name}</span><span className="truncate" style={{ fontSize: 13, color: M.onVar, ...nw }}>{a.detail}</span></span>
                {a.meta && <span style={{ fontSize: 12, fontWeight: 500, color: M.onVar }}>{a.meta}</span>}
              </span>
            ))}
            <span data-m="add" role="menuitem" className="flex items-center" style={{ height: 56, padding: '0 16px', gap: 14, fontSize: 14, fontWeight: 500, borderBottom: `1px solid ${M.sch}` }}><span className="grid place-items-center" style={{ width: 32 }}><Icon name="UserPlus" size={20} color={M.onVar} /></span>{add}</span>
            <span data-m="sign-out" role="menuitem" className="flex items-center" style={{ height: 56, padding: '0 16px', gap: 14, fontSize: 14, fontWeight: 500 }}><span className="grid place-items-center" style={{ width: 32 }}><Icon name="LogOut" size={20} color={M.onVar} /></span>{signOut}</span>
          </div>
          <span className="text-center" style={{ fontSize: 12, color: M.onVar, padding: '8px 0 6px' }}>Privacy Policy · Terms of Service</span>
        </div>
      </Phone>
    );
  }
  const expressive = kind === 'm3-expressive';
  return (
    <Phone p="android" w={w} h={num(spec, 'height', 560)} bg="rgba(0,0,0,0.32)">
      <div data-m="menu" role="dialog" aria-label="Switch account" className="absolute flex flex-col" style={{ left: 0, right: 0, bottom: 0, padding: '0 16px 20px', gap: expressive ? 8 : 0, borderRadius: '28px 28px 0 0', background: M.scl }}>
        <span className="self-center" style={{ width: 32, height: 4, borderRadius: 2, background: M.onVar, opacity: 0.4, margin: '16px 0 12px' }} />
        <span style={{ padding: '0 8px 10px', fontSize: expressive ? 28 : 22, fontWeight: expressive ? 600 : 400 }}>{str(spec, 'title')}</span>
        {accounts.map((a, i) => (
          <span key={a.name} role="radio" aria-checked={a.cur} data-m={a.cur ? 'current' : undefined} className="flex items-center" style={{ minHeight: expressive ? 76 : 64, padding: '0 16px', gap: 16, borderRadius: expressive ? (a.cur ? 28 : 16) : 0, background: expressive ? (a.cur ? M.primCont : M.sc) : undefined }}>
            <Avatar name={a.name} size={expressive ? 48 : 40} i={i} radius={expressive && a.cur ? 16 : undefined} />
            <span className="flex min-w-0 flex-1 flex-col"><span className="truncate" style={{ fontSize: expressive ? 18 : 16, fontWeight: expressive && a.cur ? 600 : 400, color: expressive && a.cur ? M.onPrimCont : M.onSurface, ...nw }}>{a.name}</span><span className="truncate" style={{ fontSize: 14, color: M.onVar, ...nw }}>{a.detail}</span></span>
            {a.meta && !a.cur && <span className="grid place-items-center" style={{ minWidth: 20, height: 20, padding: '0 6px', borderRadius: 10, background: expressive ? M.primary : '#b3261e', color: '#fff', fontSize: 11, fontWeight: 600 }}>{a.meta}</span>}
            {expressive ? a.cur && <Icon name="CircleCheck" size={24} color={M.primary} fill={M.primCont} /> : (
              <span className="grid place-items-center" style={{ width: 20, height: 20, borderRadius: 10, border: `2px solid ${a.cur ? accent : M.onVar}` }}>{a.cur && <span style={{ width: 10, height: 10, borderRadius: 5, background: accent }} />}</span>
            )}
          </span>
        ))}
        {expressive ? (
          <div className="flex" style={{ gap: 8, marginTop: 6 }}>
            <span data-m="add" role="button" className="flex flex-1 items-center justify-center" style={{ height: 56, gap: 8, borderRadius: 28, background: M.primary, color: '#fff', fontSize: 16, fontWeight: 600 }}><Icon name="UserPlus" size={20} />{add}</span>
            <span data-m="sign-out" role="button" aria-label={signOut} className="grid place-items-center" style={{ width: 56, height: 56, borderRadius: 16, background: M.sch, color: M.onVar }}><Icon name="LogOut" size={22} /></span>
          </div>
        ) : (
          <>
            <span style={{ height: 1, background: M.outlineVar, margin: '8px 0' }} />
            <span data-m="add" role="button" className="flex items-center" style={{ height: 56, padding: '0 16px', gap: 16, fontSize: 16 }}><Icon name="UserPlus" size={22} color={M.onVar} />{add}</span>
            <span data-m="sign-out" role="button" className="flex items-center" style={{ height: 56, padding: '0 16px', gap: 16, fontSize: 16 }}><Icon name="LogOut" size={22} color={M.onVar} />{signOut}</span>
          </>
        )}
      </div>
    </Phone>
  );
}

/* ------------------------------------------------------------------ */

export const RENDERERS_B08: Record<string, ComponentType<RenderProps>> = {
  breadcrumbs: BreadcrumbsR,
  pagination: PaginationR,
  'command-menu': CommandMenuR,
  'mega-menu': MegaMenuR,
  'back-to-top': BackToTopR,
  'wizard-footer': WizardFooterR,
  'table-of-contents': TableOfContentsR,
  'floating-dock': FloatingDockR,
  'filter-bar': FilterBarR,
  'account-switcher': AccountSwitcherR,
};
