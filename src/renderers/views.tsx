import { ChevronRight, MoreHorizontal } from 'lucide-react';
import { PLATFORM_FONT } from '../lib/platform';
import { Icon, alpha, bool, list, num, shadow, str, type RenderProps } from './util';

const SAMPLE_ROWS = [
  ['Olivia Rhye', 'Active', 'Design', '$1,240'],
  ['Phoenix Baker', 'Invited', 'Product', '$860'],
  ['Lana Steiner', 'Active', 'Engineering', '$2,105'],
  ['Demi Wilkinson', 'Paused', 'Marketing', '$415'],
  ['Candice Wu', 'Active', 'Sales', '$1,780'],
];

const STATUS: Record<string, string> = { Active: '#067647', Invited: '#b54708', Paused: '#667085' };

export function TableR({ spec, platform }: RenderProps) {
  const cols = list(spec, 'columns');
  const rows = SAMPLE_ROWS.slice(0, num(spec, 'rows', 4));
  const rowH = num(spec, 'rowHeight', 48);
  const padX = num(spec, 'cellPadX', 16);
  const line = str(spec, 'borderColor', '#eaecf0');
  const zebra = bool(spec, 'zebra');
  const pills = bool(spec, 'statusPills', true);
  const checkbox = bool(spec, 'checkbox');
  const fs = num(spec, 'fontSize', 13);

  const cell = (content: React.ReactNode, i: number, header = false, measured = false) => (
    <div
      key={i}
      data-m={measured ? 'cell' : undefined}
      className="flex items-center"
      style={{
        padding: `0 ${padX}px`,
        justifyContent: i === cols.length - 1 ? 'flex-end' : 'flex-start',
        fontWeight: header ? num(spec, 'headerWeight', 500) : i === 0 ? 500 : 400,
        color: header ? str(spec, 'headerFg', '#475467') : i === 0 ? '#101828' : '#475467',
        fontSize: header ? num(spec, 'headerSize', 12) : fs,
        textTransform: header && bool(spec, 'headerCaps') ? 'uppercase' : undefined,
        letterSpacing: header && bool(spec, 'headerCaps') ? '0.04em' : undefined,
      }}
    >
      {content}
    </div>
  );

  const grid = `${checkbox ? '40px ' : ''}1.4fr 1fr 1fr 0.8fr`;
  return (
    <div
      data-m-root
      style={{
        width: num(spec, 'width', 560),
        borderRadius: num(spec, 'radius', 12),
        border: bool(spec, 'outerBorder', true) ? `1px solid ${line}` : undefined,
        background: '#fff',
        overflow: 'hidden',
        boxShadow: shadow(spec),
        fontFamily: PLATFORM_FONT[platform],
      }}
    >
      <div data-m="header" className="grid" style={{ gridTemplateColumns: grid, height: num(spec, 'headerHeight', 44), background: str(spec, 'headerBg', '#f9fafb'), borderBottom: `1px solid ${line}` }}>
        {checkbox && <div className="grid place-items-center"><span style={{ width: 16, height: 16, border: '1.5px solid #d0d5dd', borderRadius: 4 }} /></div>}
        {cols.map((c, i) => cell(c, i, true))}
      </div>
      {rows.map((r, ri) => (
        <div
          key={ri}
          data-m={ri === 0 ? 'row' : undefined}
          className="grid"
          style={{
            gridTemplateColumns: grid,
            height: rowH,
            background: zebra && ri % 2 === 1 ? str(spec, 'zebraBg', '#f9fafb') : '#fff',
            borderBottom: ri < rows.length - 1 && bool(spec, 'dividers', true) ? `1px solid ${line}` : undefined,
          }}
        >
          {checkbox && <div className="grid place-items-center"><span style={{ width: 16, height: 16, border: '1.5px solid #d0d5dd', borderRadius: 4 }} /></div>}
          {r.map((v, i) =>
            cell(
              i === 1 && pills ? (
                <span style={{ padding: '2px 8px', borderRadius: 999, fontSize: 12, fontWeight: 500, color: STATUS[v], background: alpha(STATUS[v], 0.1) }}>{v}</span>
              ) : (
                v
              ),
              i,
              false,
              ri === 0 && i === 0,
            ),
          )}
        </div>
      ))}
    </div>
  );
}

export function CardR({ spec, platform }: RenderProps) {
  const pad = num(spec, 'padding', 16);
  const imgH = num(spec, 'imageHeight', 140);
  const radius = num(spec, 'radius', 12);
  const inset = bool(spec, 'imageInset');
  const cta = str(spec, 'cta');
  const accent = str(spec, 'accent', '#3b5bdb');

  return (
    <div
      data-m-root
      className="flex flex-col overflow-hidden"
      style={{
        width: num(spec, 'width', 300),
        borderRadius: radius,
        background: str(spec, 'bg', '#fff'),
        border: num(spec, 'borderWidth', 1) ? `${num(spec, 'borderWidth', 1)}px solid ${str(spec, 'border', '#eaecf0')}` : undefined,
        boxShadow: shadow(spec),
        padding: inset ? pad : 0,
        gap: inset ? num(spec, 'gap', 12) : 0,
        fontFamily: PLATFORM_FONT[platform],
      }}
    >
      {imgH > 0 && (
        <div
          data-m="media"
          style={{
            height: imgH,
            borderRadius: inset ? Math.max(0, radius - pad / 2) : 0,
            background: `linear-gradient(135deg, ${str(spec, 'mediaFrom', '#c7d2fe')}, ${str(spec, 'mediaTo', '#fbcfe8')})`,
          }}
        />
      )}
      <div data-m="body" className="flex flex-col" style={{ padding: inset ? 0 : pad, gap: num(spec, 'gap', 12) }}>
        <div className="flex flex-col" style={{ gap: 4 }}>
          {str(spec, 'eyebrow') && <span style={{ fontSize: 12, fontWeight: 600, color: accent }}>{str(spec, 'eyebrow')}</span>}
          <span style={{ fontSize: num(spec, 'titleSize', 16), fontWeight: 600, color: '#101828' }}>{str(spec, 'title', 'Card title')}</span>
          <span style={{ fontSize: num(spec, 'bodySize', 14), color: '#475467', lineHeight: 1.5 }}>{str(spec, 'body')}</span>
        </div>
        {cta && (
          <div className="flex items-center" style={{ gap: 6, fontSize: 14, fontWeight: 600, color: accent }}>
            {cta}
            <ChevronRight size={16} />
          </div>
        )}
      </div>
    </div>
  );
}

export function ListRowR({ spec, platform }: RenderProps) {
  const titles = list(spec, 'titles');
  const subtitles = list(spec, 'subtitles');
  const icons = list(spec, 'icons');
  const leading = str(spec, 'leading', 'icon');
  const trailing = str(spec, 'trailing', 'chevron');
  const lead = num(spec, 'leadingSize', 32);
  const accent = str(spec, 'accent', '#3b5bdb');
  const inset = bool(spec, 'insetGroup');
  const padX = num(spec, 'padX', 16);

  return (
    <div
      data-m-root
      className="flex flex-col overflow-hidden"
      style={{
        width: num(spec, 'width', 340),
        background: str(spec, 'bg', '#fff'),
        borderRadius: inset ? num(spec, 'radius', 12) : 0,
        border: inset ? undefined : '1px solid #eaecf0',
        fontFamily: PLATFORM_FONT[platform],
      }}
    >
      {titles.map((t, i) => (
        <div key={t} data-m={i === 0 ? 'row' : undefined} className="flex items-center" style={{ minHeight: num(spec, 'height', 56), padding: `0 ${padX}px`, gap: num(spec, 'gap', 12) }}>
          {leading !== 'none' && (
            <div
              className="grid shrink-0 place-items-center"
              style={{
                width: lead,
                height: lead,
                borderRadius: leading === 'avatar' ? lead / 2 : num(spec, 'leadingRadius', 8),
                background: leading === 'avatar' ? `linear-gradient(135deg, #a5b4fc, #f0abfc)` : str(spec, 'iconBg', alpha(accent, 0.1)),
                color: str(spec, 'iconFg', accent),
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              {leading === 'avatar' ? t.split(' ').map((w) => w[0]).join('').slice(0, 2) : <Icon name={icons[i] ?? 'Circle'} size={lead * 0.55} strokeWidth={1.9} />}
            </div>
          )}
          <div
            className="flex min-w-0 flex-1 items-center self-stretch"
            style={{ borderBottom: bool(spec, 'divider', true) && i < titles.length - 1 ? '1px solid #eaecf0' : undefined, gap: 8, padding: `${num(spec, 'padY', 8)}px 0` }}
          >
            <div className="flex min-w-0 flex-1 flex-col" style={{ gap: 2 }}>
              <span style={{ fontSize: num(spec, 'fontSize', 15), fontWeight: num(spec, 'titleWeight', 500), color: '#101828' }}>{t}</span>
              {subtitles[i] && <span style={{ fontSize: 13, color: '#667085' }}>{subtitles[i]}</span>}
            </div>
            {trailing === 'chevron' && <ChevronRight size={18} color="#98a2b3" />}
            {trailing === 'value' && (
              <span className="flex items-center" style={{ fontSize: 14, color: '#667085', gap: 4 }}>
                {i === 0 ? 'On' : 'English'}
                <ChevronRight size={16} color="#98a2b3" />
              </span>
            )}
            {trailing === 'more' && <MoreHorizontal size={18} color="#98a2b3" />}
            {trailing === 'switch' && (
              <span style={{ width: 40, height: 24, borderRadius: 12, background: i === 0 ? accent : '#e4e7ec', position: 'relative', flexShrink: 0 }}>
                <span style={{ position: 'absolute', top: 2, left: i === 0 ? 18 : 2, width: 20, height: 20, borderRadius: 10, background: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,.2)' }} />
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
