import { Check, ChevronDown, ChevronRight, Minus, Plus, Search, X } from 'lucide-react';
import { PLATFORM_FONT } from '../lib/platform';
import type { ComponentSpec } from '../types';
import { Icon, alpha, bool, list, num, shadow, str, type RenderProps } from './util';
import { SearchView, SegmentedView } from './controls';

/**
 * Like list(), but split on `|` so entries can contain commas. Empty entries are kept so that
 * position i always belongs to item i ("|Second item's text|" leaves the first item without text).
 */
const pipes = (spec: ComponentSpec, key: string): string[] => {
  const raw = str(spec, key);
  return raw ? raw.split('|').map((s) => s.trim()) : [];
};

const INK = '#101828';
const SUB = '#667085';
const LINE = '#eaecf0';

/* ------------------------------------------------------------------ */
/* Accordion                                                           */
/* ------------------------------------------------------------------ */

/**
 * style: grouped (one card, dividers) · separated (a card per item) · plain (dividers only)
 * leading: none | circle (checklist) | icon
 */
export function AccordionR({ spec, platform }: RenderProps) {
  const titles = list(spec, 'titles');
  const bodies = pipes(spec, 'bodies');
  const icons = list(spec, 'icons');
  const open = num(spec, 'open', 0);
  const done = num(spec, 'done', 0);
  const style = str(spec, 'style', 'grouped');
  const leading = str(spec, 'leading', 'none');
  const marker = str(spec, 'marker', 'chevron');
  const accent = str(spec, 'accent', '#3b5bdb');
  const action = str(spec, 'action');
  const radius = num(spec, 'radius', 12);
  // the plain style's seeds pass padX 0 from its transparent days; a surface needs a gutter
  const padX = style === 'plain' ? Math.max(20, num(spec, 'padX', 16)) : num(spec, 'padX', 16);
  const fs = num(spec, 'fontSize', 15);
  const separated = style === 'separated';

  return (
    <div
      data-m-root
      className="flex flex-col overflow-hidden"
      style={{
        width: num(spec, 'width', 360),
        gap: separated ? num(spec, 'gap', 8) : 0,
        // every list carries its own surface: a transparent "plain" list is unreadable on a
        // dark canvas and pastes into Figma with no fill
        background: separated ? 'transparent' : str(spec, 'bg', '#fff'),
        borderRadius: style === 'plain' ? 16 : radius,
        border: style === 'grouped' && bool(spec, 'border', true) ? `1px solid ${LINE}` : undefined,
        fontFamily: PLATFORM_FONT[platform],
      }}
    >
      {titles.map((t, i) => {
        const isOpen = i === open;
        const isDone = i < done;
        return (
          <div
            key={t}
            data-m={isOpen ? 'item' : undefined}
            className="flex flex-col"
            style={{
              padding: `0 ${padX}px`,
              background: separated ? str(spec, 'itemBg', isOpen ? '#fff' : '#f7f7f8') : undefined,
              borderRadius: separated ? radius : 0,
              boxShadow: separated && isOpen ? `0 0 0 1px ${LINE}, ${shadow(spec)}` : undefined,
              borderBottom: !separated && i < titles.length - 1 ? `1px solid ${LINE}` : undefined,
            }}
          >
            <div className="flex items-center" style={{ minHeight: num(spec, 'rowHeight', 56), gap: 12 }}>
              {leading === 'circle' && (
                <span className="grid shrink-0 place-items-center" style={{ width: 22, height: 22, borderRadius: 11, border: isDone ? 'none' : '1.5px solid #d0d5dd', background: isDone ? accent : 'transparent', color: '#fff' }}>
                  {isDone && <Check size={13} strokeWidth={3} />}
                </span>
              )}
              {leading === 'icon' && (
                <span className="grid shrink-0 place-items-center" style={{ width: 32, height: 32, borderRadius: 8, background: alpha(accent, 0.1), color: accent }}>
                  <Icon name={icons[i] ?? 'Circle'} size={17} />
                </span>
              )}
              <span className="flex-1" style={{ fontSize: fs, fontWeight: num(spec, 'titleWeight', 500), color: isDone ? SUB : INK, textDecoration: isDone && bool(spec, 'strike') ? 'line-through' : undefined }}>
                {t}
              </span>
              {marker === 'plus' ? (
                isOpen ? <Minus size={18} color={SUB} /> : <Plus size={18} color={SUB} />
              ) : (
                <ChevronDown size={18} color={SUB} style={{ transform: isOpen ? 'rotate(180deg)' : undefined }} />
              )}
            </div>
            {isOpen && (
              <div data-m="panel" className="flex flex-col items-start" style={{ gap: 14, padding: `0 0 ${num(spec, 'panelPad', 18)}px ${leading === 'none' ? 0 : leading === 'circle' ? 34 : 44}px` }}>
                {bodies[i] && <span style={{ fontSize: fs - 1, lineHeight: 1.5, color: '#475467' }}>{bodies[i]}</span>}
                {action && (
                  <span style={{ height: 40, padding: '0 20px', borderRadius: num(spec, 'actionRadius', 20), background: accent, color: '#fff', fontSize: 14, fontWeight: 600, display: 'inline-flex', alignItems: 'center', letterSpacing: num(spec, 'actionTracking', 0), textTransform: bool(spec, 'actionCaps') ? 'uppercase' : undefined }}>
                    {action}
                  </span>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Progress / stepper                                                  */
/* ------------------------------------------------------------------ */

/** kind: segments · bar · labelled (Step x of y over a line) · stepper (numbered) · dots */
export function ProgressR({ spec, platform }: RenderProps) {
  const kind = str(spec, 'kind', 'segments');
  const total = Math.max(1, num(spec, 'total', 5));
  const current = num(spec, 'current', 1);
  const value = num(spec, 'value', current / total);
  const accent = str(spec, 'accent', '#3b5bdb');
  const track = str(spec, 'track', '#eaecf0');
  const h = num(spec, 'height', 6);
  const w = num(spec, 'width', 340);
  const labels = list(spec, 'labels');
  const font = PLATFORM_FONT[platform];

  if (kind === 'segments')
    return (
      <div data-m-root className="flex" style={{ width: w, gap: num(spec, 'gap', 4), fontFamily: font }}>
        {Array.from({ length: total }, (_, i) => (
          <span key={i} data-m={i === 0 ? 'segment' : undefined} className="flex-1 overflow-hidden" style={{ height: h, borderRadius: h / 2, background: track }}>
            <span style={{ display: 'block', height: '100%', width: i < current ? '100%' : i === current ? `${num(spec, 'partial', 0) * 100}%` : 0, background: accent, borderRadius: h / 2 }} />
          </span>
        ))}
      </div>
    );

  if (kind === 'labelled')
    return (
      <div data-m-root className="flex flex-col" style={{ width: w, gap: 8, fontFamily: font }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: INK }}>{str(spec, 'label', `Step ${current} of ${total}`)}</span>
        <span style={{ height: h, background: track, borderRadius: h / 2, overflow: 'hidden' }}>
          <span style={{ display: 'block', height: '100%', width: `${value * 100}%`, background: accent, borderRadius: h / 2 }} />
        </span>
      </div>
    );

  if (kind === 'stepper')
    return (
      <div data-m-root className="flex items-start" style={{ width: w, fontFamily: font }}>
        {Array.from({ length: total }, (_, i) => {
          const isDone = i < current - 1, isCur = i === current - 1;
          return (
            <div key={i} className="flex flex-1 flex-col items-center" style={{ gap: 8, position: 'relative' }}>
              {/* connector to the previous step, kept under the circles */}
              {i > 0 && <span style={{ position: 'absolute', top: 13, right: '50%', width: '100%', height: 2, background: i <= current - 1 ? accent : track, zIndex: 0 }} />}
              <span
                data-m={isCur ? 'step' : undefined}
                className="relative grid place-items-center"
                style={{ zIndex: 1, width: 28, height: 28, borderRadius: 14, background: isDone || isCur ? accent : '#fff', border: isDone || isCur ? 'none' : `2px solid ${track}`, color: isDone || isCur ? '#fff' : SUB, fontSize: 13, fontWeight: 600, boxShadow: isCur ? `0 0 0 4px ${alpha(accent, 0.18)}` : undefined }}
              >
                {isDone ? <Check size={14} strokeWidth={3} /> : i + 1}
              </span>
              {labels[i] && <span style={{ fontSize: 12, fontWeight: isCur ? 600 : 500, color: isCur ? INK : SUB, textAlign: 'center' }}>{labels[i]}</span>}
            </div>
          );
        })}
      </div>
    );

  if (kind === 'dots')
    return (
      <div data-m-root className="flex items-center justify-center" style={{ gap: 8, fontFamily: font }}>
        {Array.from({ length: total }, (_, i) => (
          <span key={i} style={{ height: 8, width: i === current - 1 ? 24 : 8, borderRadius: 4, background: i === current - 1 ? accent : track }} />
        ))}
      </div>
    );

  // bar: single track with an optional caption under it
  return (
    <div data-m-root className="flex flex-col" style={{ width: w, gap: 8, fontFamily: font }}>
      <span data-m="track" style={{ height: h, background: track, borderRadius: h / 2, overflow: 'hidden' }}>
        <span style={{ display: 'block', height: '100%', width: `${value * 100}%`, background: accent, borderRadius: h / 2 }} />
      </span>
      {str(spec, 'caption') && <span style={{ fontSize: 13, fontWeight: 600, color: INK, textAlign: str(spec, 'captionAlign', 'right') as 'right' }}>{str(spec, 'caption')}</span>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Setup checklist (task cards)                                        */
/* ------------------------------------------------------------------ */

/** style: cards (tinted cards, Gemini) · outlined (bordered rows, Coinbase) · compact (list) */
export function ChecklistR({ spec, platform }: RenderProps) {
  const titles = list(spec, 'titles');
  const descs = pipes(spec, 'descs');
  const icons = list(spec, 'icons');
  const done = num(spec, 'done', 1);
  const style = str(spec, 'style', 'cards');
  const accent = str(spec, 'accent', '#101828');
  const success = str(spec, 'success', '#12b76a');
  const action = str(spec, 'action', 'Continue');
  const radius = num(spec, 'radius', 14);
  const title = str(spec, 'title');

  return (
    <div data-m-root className="flex flex-col" style={{ width: num(spec, 'width', 360), gap: num(spec, 'gap', 10), fontFamily: PLATFORM_FONT[platform] }}>
      {title && (
        <div className="flex flex-col" style={{ gap: 8, marginBottom: 4 }}>
          <div className="flex items-baseline justify-between">
            <span style={{ fontSize: 15, fontWeight: 600, color: INK }}>{title}</span>
            <span style={{ fontSize: 13, color: SUB }}>
              {done} of {titles.length}
            </span>
          </div>
          <span style={{ height: 6, borderRadius: 3, background: LINE, overflow: 'hidden' }}>
            <span style={{ display: 'block', height: '100%', width: `${(done / titles.length) * 100}%`, background: accent, borderRadius: 3 }} />
          </span>
        </div>
      )}
      {titles.map((t, i) => {
        const isDone = i < done, isCur = i === done;
        const box =
          style === 'cards'
            ? { background: str(spec, 'cardBg', '#f4f4f5'), borderRadius: radius, padding: 16 }
            : style === 'outlined'
              ? { background: '#fff', border: `1px solid ${LINE}`, borderRadius: radius, padding: '14px 16px' }
              : { padding: '10px 0', borderBottom: i < titles.length - 1 ? `1px solid ${LINE}` : undefined };
        return (
          <div key={t} data-m={isCur ? 'task' : undefined} className="flex items-start" style={{ gap: 14, ...box }}>
            <span
              className="grid shrink-0 place-items-center"
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                background: isDone ? (style === 'outlined' ? success : '#e4e4e7') : '#fff',
                border: isDone ? 'none' : `1px solid ${LINE}`,
                color: isDone ? (style === 'outlined' ? '#fff' : '#3f3f46') : INK,
              }}
            >
              {isDone ? <Check size={16} strokeWidth={2.6} /> : <Icon name={icons[i] ?? 'Circle'} size={16} />}
            </span>
            <div className="flex min-w-0 flex-1 flex-col items-start" style={{ gap: 4, paddingTop: 6 }}>
              <span style={{ fontSize: 15, fontWeight: isDone ? 500 : 600, color: isDone ? SUB : INK }}>{t}</span>
              {isCur && descs[i] && <span style={{ fontSize: 14, lineHeight: 1.45, color: '#475467' }}>{descs[i]}</span>}
              {isCur && (
                <span style={{ marginTop: 8, height: 40, padding: '0 20px', borderRadius: 20, background: accent, color: '#fff', fontSize: 14, fontWeight: 600, display: 'inline-flex', alignItems: 'center' }}>
                  {action}
                </span>
              )}
            </div>
            {!isCur && !isDone && style === 'compact' && <ChevronRight size={18} color="#98a2b3" style={{ marginTop: 6 }} />}
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Option cards / radio group                                          */
/* ------------------------------------------------------------------ */

/** style: rows (one card, description under the selected row) · cards (separate) · tiles (grid) */
export function OptionsR({ spec, platform }: RenderProps) {
  const titles = list(spec, 'titles');
  const descs = pipes(spec, 'descs');
  const icons = list(spec, 'icons');
  const meta = pipes(spec, 'meta');
  const sel = num(spec, 'selected', 0);
  const style = str(spec, 'style', 'rows');
  const accent = str(spec, 'accent', '#3b5bdb');
  const radius = num(spec, 'radius', 14);
  const indicator = str(spec, 'indicator', 'radio');
  const allDesc = bool(spec, 'allDesc');
  const w = num(spec, 'width', 360);

  const mark = (on: boolean) =>
    indicator === 'none' ? null : (
      <span
        className="grid shrink-0 place-items-center"
        style={{ width: 22, height: 22, borderRadius: indicator === 'check' ? 6 : 11, background: on ? accent : '#fff', border: on ? 'none' : '1.5px solid #d0d5dd', color: '#fff' }}
      >
        {on && (indicator === 'radio' ? <span style={{ width: 8, height: 8, borderRadius: 4, background: '#fff' }} /> : <Check size={13} strokeWidth={3} />)}
      </span>
    );

  if (style === 'tiles')
    return (
      <div data-m-root className="grid" style={{ width: w, gridTemplateColumns: `repeat(${num(spec, 'columns', 2)}, 1fr)`, gap: 10, fontFamily: PLATFORM_FONT[platform] }}>
        {titles.map((t, i) => (
          <div key={t} data-m={i === sel ? 'option' : undefined} className="relative flex flex-col" style={{ gap: 10, padding: 14, borderRadius: radius, background: i === sel ? alpha(accent, 0.06) : '#fff', boxShadow: `0 0 0 ${i === sel ? 2 : 1}px ${i === sel ? accent : LINE}` }}>
            <span className="grid place-items-center" style={{ width: 36, height: 36, borderRadius: 10, background: i === sel ? accent : '#f2f4f7', color: i === sel ? '#fff' : '#344054' }}>
              <Icon name={icons[i] ?? 'Circle'} size={18} />
            </span>
            <span style={{ fontSize: 14, fontWeight: 600, color: INK }}>{t}</span>
            {descs[i] && <span style={{ fontSize: 12.5, color: SUB, lineHeight: 1.4 }}>{descs[i]}</span>}
            {i === sel && (
              <span className="absolute grid place-items-center" style={{ top: 12, right: 12, width: 20, height: 20, borderRadius: 10, background: accent, color: '#fff' }}>
                <Check size={12} strokeWidth={3} />
              </span>
            )}
          </div>
        ))}
      </div>
    );

  const separated = style === 'cards';
  return (
    <div
      data-m-root
      className="flex flex-col overflow-hidden"
      style={{ width: w, gap: separated ? 10 : 0, borderRadius: separated ? 0 : radius, background: separated ? 'transparent' : '#fff', boxShadow: separated ? undefined : `0 0 0 1px ${LINE}, ${shadow(spec)}`, fontFamily: PLATFORM_FONT[platform] }}
    >
      {titles.map((t, i) => {
        const on = i === sel;
        return (
          <div
            key={t}
            data-m={on ? 'option' : undefined}
            className="flex items-start"
            style={{
              gap: 12,
              padding: '16px 18px',
              background: on ? str(spec, 'selectedBg', separated ? alpha(accent, 0.05) : '#f9fafb') : '#fff',
              borderRadius: separated ? radius : 0,
              boxShadow: separated ? `0 0 0 ${on ? 2 : 1}px ${on ? accent : LINE}` : undefined,
              borderBottom: !separated && i < titles.length - 1 ? `1px solid ${LINE}` : undefined,
            }}
          >
            {mark(on)}
            <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 4 }}>
              <div className="flex items-center" style={{ gap: 8 }}>
                {icons[i] && <Icon name={icons[i]} size={16} color="#344054" />}
                <span style={{ fontSize: 15, fontWeight: on ? 600 : 500, color: INK }}>{t}</span>
                {str(spec, 'badge') && i === num(spec, 'badgeIndex', 1) && (
                  <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 10, background: alpha(accent, 0.12), color: accent }}>{str(spec, 'badge')}</span>
                )}
              </div>
              {(on || allDesc) && descs[i] && <span style={{ fontSize: 13.5, lineHeight: 1.45, color: SUB }}>{descs[i]}</span>}
            </div>
            {meta[i] && <span style={{ fontSize: 15, fontWeight: 600, color: INK }}>{meta[i]}</span>}
            {!meta[i] && !on && bool(spec, 'chevrons') && <ChevronDown size={16} color="#98a2b3" style={{ marginTop: 3 }} />}
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Segmented control / tabs                                            */
/* ------------------------------------------------------------------ */

/** style: segmented (iOS track) · tabs (underline) · pills · outlined (M3 segmented buttons) */
export function SegmentedR(props: RenderProps) {
  return <SegmentedView {...props} />;
}

/* ------------------------------------------------------------------ */
/* Alert banner                                                        */
/* ------------------------------------------------------------------ */

const TONE: Record<string, { bg: string; fg: string; icon: string; border: string; solid: string }> = {
  info: { bg: '#eff8ff', fg: '#175cd3', icon: 'Info', border: '#b2ddff', solid: '#1570ef' },
  success: { bg: '#ecfdf3', fg: '#067647', icon: 'CircleCheck', border: '#abefc6', solid: '#079455' },
  warning: { bg: '#fffaeb', fg: '#b54708', icon: 'TriangleAlert', border: '#fedf89', solid: '#dc6803' },
  critical: { bg: '#fef3f2', fg: '#b42318', icon: 'CircleAlert', border: '#fecdca', solid: '#d92d20' },
};

/** style: subtle (tinted) · outline (white with accent bar) · solid · inline (no container) */
export function BannerR({ spec, platform }: RenderProps) {
  const t = TONE[str(spec, 'tone', 'info')] ?? TONE.info;
  const style = str(spec, 'style', 'subtle');
  const solid = style === 'solid';
  const fg = solid ? '#fff' : t.fg;
  const action = str(spec, 'action');
  const secondary = str(spec, 'secondary');
  const box =
    style === 'outline'
      ? { background: '#fff', border: `1px solid ${LINE}`, boxShadow: `inset 3px 0 0 ${t.solid}, 0 1px 2px rgba(16,24,40,0.05)` }
      : style === 'solid'
        ? { background: t.solid }
        : style === 'inline'
          ? {}
          : { background: t.bg, border: `1px solid ${t.border}` };
  return (
    <div data-m-root className="flex items-start" style={{ width: num(spec, 'width', 400), gap: 12, padding: style === 'inline' ? 0 : num(spec, 'padding', 14), borderRadius: num(spec, 'radius', 12), fontFamily: PLATFORM_FONT[platform], ...box }}>
      <span style={{ color: solid ? '#fff' : t.solid, marginTop: 1, flexShrink: 0 }}>
        <Icon name={str(spec, 'icon', t.icon)} size={18} />
      </span>
      <div data-m="copy" className="flex min-w-0 flex-1 flex-col" style={{ gap: 4 }}>
        {str(spec, 'title') && <span style={{ fontSize: 14, fontWeight: 600, color: style === 'outline' || style === 'inline' ? INK : fg }}>{str(spec, 'title')}</span>}
        {str(spec, 'body') && <span style={{ fontSize: 13.5, lineHeight: 1.45, color: style === 'outline' || style === 'inline' ? '#475467' : solid ? 'rgba(255,255,255,0.9)' : fg }}>{str(spec, 'body')}</span>}
        {(action || secondary) && (
          <div className="flex items-center" style={{ gap: 14, marginTop: 6 }}>
            {action && <span style={{ fontSize: 13.5, fontWeight: 600, color: solid ? '#fff' : t.solid }}>{action}</span>}
            {secondary && <span style={{ fontSize: 13.5, fontWeight: 500, color: solid ? 'rgba(255,255,255,0.8)' : SUB }}>{secondary}</span>}
          </div>
        )}
      </div>
      {bool(spec, 'dismiss') && <X size={16} color={solid ? '#fff' : SUB} style={{ flexShrink: 0, marginTop: 1 }} />}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Search bar                                                          */
/* ------------------------------------------------------------------ */

/** style: field (web, with shortcut) · ios (filled, Cancel) · m3 (pill with avatar) ; suggestions open below */
export function SearchR(props: RenderProps) {
  return <SearchView {...props} />;
}

/* ------------------------------------------------------------------ */
/* Empty state                                                         */
/* ------------------------------------------------------------------ */

/** style: centered · card (bordered, dashed optional) · inline (icon left) */
export function EmptyR({ spec, platform }: RenderProps) {
  const style = str(spec, 'style', 'centered');
  const accent = str(spec, 'accent', '#3b5bdb');
  const icon = str(spec, 'icon', 'Inbox');
  const action = str(spec, 'action');
  const secondary = str(spec, 'secondary');
  const inline = style === 'inline';
  const tile = (
    <span className="relative grid shrink-0 place-items-center" style={{ width: 56, height: 56, borderRadius: num(spec, 'iconRadius', 16), background: alpha(accent, 0.1), color: accent }}>
      {bool(spec, 'rings') && <span className="absolute" style={{ inset: -10, borderRadius: num(spec, 'iconRadius', 16) + 10, border: `1px solid ${alpha(accent, 0.15)}` }} />}
      <Icon name={icon} size={26} />
    </span>
  );
  return (
    <div
      data-m-root
      className="flex"
      style={{
        width: num(spec, 'width', 360),
        flexDirection: inline ? 'row' : 'column',
        alignItems: inline ? 'flex-start' : 'center',
        textAlign: inline ? 'left' : 'center',
        gap: inline ? 16 : 14,
        padding: num(spec, 'padding', style === 'card' ? 32 : 8),
        borderRadius: num(spec, 'radius', 16),
        background: style === 'card' ? '#fff' : 'transparent',
        border: style === 'card' ? `1px ${bool(spec, 'dashed') ? 'dashed' : 'solid'} ${bool(spec, 'dashed') ? '#d0d5dd' : LINE}` : undefined,
        fontFamily: PLATFORM_FONT[platform],
      }}
    >
      {tile}
      <div data-m="copy" className="flex flex-col" style={{ gap: 6, alignItems: inline ? 'flex-start' : 'center', marginTop: bool(spec, 'rings') && !inline ? 8 : 0 }}>
        <span style={{ fontSize: num(spec, 'titleSize', 17), fontWeight: 600, color: INK }}>{str(spec, 'title', 'Nothing here yet')}</span>
        <span style={{ fontSize: 14, lineHeight: 1.5, color: SUB, maxWidth: 300 }}>{str(spec, 'body')}</span>
        {(action || secondary) && (
          <div className="flex items-center" style={{ gap: 10, marginTop: 10 }}>
            {action && (
              <span className="inline-flex items-center" style={{ height: num(spec, 'actionHeight', 40), padding: '0 16px', gap: 6, borderRadius: num(spec, 'actionRadius', 8), background: accent, color: '#fff', fontSize: 14, fontWeight: 600 }}>
                {str(spec, 'actionIcon') && <Icon name={str(spec, 'actionIcon')} size={16} />}
                {action}
              </span>
            )}
            {secondary && <span style={{ height: num(spec, 'actionHeight', 40), padding: '0 14px', display: 'inline-flex', alignItems: 'center', borderRadius: num(spec, 'actionRadius', 8), fontSize: 14, fontWeight: 600, color: '#344054', boxShadow: `inset 0 0 0 1px #d0d5dd` }}>{secondary}</span>}
          </div>
        )}
      </div>
    </div>
  );
}
