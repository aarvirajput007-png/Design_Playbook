import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { PLATFORM_FONT } from '../lib/platform';
import { Icon, alpha, bool, list, num, shadow, str, type RenderProps } from './util';

/** Faux screen behind an overlay so the overlay is shown in context. */
function Stage({ spec, platform, children, align }: RenderProps & { children: ReactNode; align: 'center' | 'bottom' | 'top' }) {
  const w = num(spec, 'stageW', platform === 'web' ? 520 : 360);
  const h = num(spec, 'stageH', 340);
  return (
    <div
      data-m-root
      className="relative flex flex-col overflow-hidden"
      style={{ width: w, height: h, borderRadius: platform === 'web' ? 10 : 28, background: '#f2f4f7', border: '1px solid #e4e7ec', fontFamily: PLATFORM_FONT[platform] }}
    >
      <div className="flex flex-col" style={{ padding: 20, gap: 10 }}>
        <div style={{ height: 14, width: '45%', borderRadius: 4, background: '#d0d5dd' }} />
        <div style={{ height: 10, width: '80%', borderRadius: 4, background: '#e4e7ec' }} />
        <div style={{ height: 10, width: '70%', borderRadius: 4, background: '#e4e7ec' }} />
        <div style={{ height: 80, borderRadius: 8, background: '#e4e7ec', marginTop: 6 }} />
      </div>
      {str(spec, 'scrim', '0.45') !== '0' && (
        <div className="absolute inset-0" style={{ background: `rgba(16,24,40,${str(spec, 'scrim', '0.45')})`, backdropFilter: bool(spec, 'blur') ? 'blur(4px)' : undefined }} />
      )}
      <div
        className="absolute inset-0 flex"
        style={{
          alignItems: align === 'center' ? 'center' : align === 'bottom' ? 'flex-end' : 'flex-start',
          justifyContent: 'center',
          padding: align === 'center' ? 16 : num(spec, 'edgeInset', 0),
        }}
      >
        {children}
      </div>
    </div>
  );
}

export function ModalR(props: RenderProps) {
  const { spec } = props;
  const accent = str(spec, 'accent', '#3b5bdb');
  const pad = num(spec, 'padding', 24);
  const centered = str(spec, 'align', 'left') === 'center';
  const stacked = bool(spec, 'stackedActions');
  const btnR = num(spec, 'buttonRadius', 8);
  const icon = str(spec, 'icon');
  const danger = bool(spec, 'danger');
  const tone = danger ? '#d92d20' : accent;

  return (
    <Stage {...props} align="center">
      <div
        data-m="dialog"
        className="relative flex flex-col"
        style={{
          width: num(spec, 'width', 400),
          padding: pad,
          gap: num(spec, 'gap', 20),
          borderRadius: num(spec, 'radius', 12),
          background: str(spec, 'bg', '#fff'),
          boxShadow: shadow(spec),
          textAlign: centered ? 'center' : 'left',
          alignItems: centered ? 'center' : 'stretch',
        }}
      >
        {bool(spec, 'close') && <X size={20} color="#98a2b3" className="absolute" style={{ top: pad, right: pad }} />}
        {icon && (
          <div className="grid place-items-center" style={{ width: 44, height: 44, borderRadius: 22, background: alpha(tone, 0.12), color: tone }}>
            <Icon name={icon} size={22} />
          </div>
        )}
        <div data-m="copy" className="flex flex-col" style={{ gap: 6 }}>
          <span style={{ fontSize: num(spec, 'titleSize', 18), fontWeight: 600, color: '#101828' }}>{str(spec, 'title', 'Dialog title')}</span>
          <span style={{ fontSize: 14, lineHeight: 1.5, color: '#475467' }}>{str(spec, 'body')}</span>
        </div>
        <div
          data-m="actions"
          className="flex"
          style={{ gap: num(spec, 'actionGap', 12), flexDirection: stacked ? 'column-reverse' : 'row', justifyContent: centered ? 'center' : 'flex-end', width: centered || stacked ? '100%' : undefined }}
        >
          {str(spec, 'secondary') && (
            <button style={{ flex: stacked || centered ? 1 : undefined, height: num(spec, 'buttonHeight', 40), padding: '0 16px', borderRadius: btnR, border: '1px solid #d0d5dd', background: '#fff', fontSize: 14, fontWeight: 600, color: '#344054' }}>
              {str(spec, 'secondary')}
            </button>
          )}
          <button style={{ flex: stacked || centered ? 1 : undefined, height: num(spec, 'buttonHeight', 40), padding: '0 16px', borderRadius: btnR, background: tone, color: '#fff', fontSize: 14, fontWeight: 600 }}>
            {str(spec, 'primary', 'Confirm')}
          </button>
        </div>
      </div>
    </Stage>
  );
}

export function ToastR(props: RenderProps) {
  const { spec } = props;
  const accent = str(spec, 'accent', '#12b76a');
  const icon = str(spec, 'icon', 'CircleCheck');
  const pos = str(spec, 'position', 'bottom');
  const action = str(spec, 'action');

  return (
    <Stage {...{ ...props, spec: { ...spec, scrim: '0', edgeInset: num(spec, 'edgeInset', 16) } }} align={pos === 'top' ? 'top' : 'bottom'}>
      <div
        data-m="toast"
        className="flex items-center"
        style={{
          width: num(spec, 'width') || undefined,
          minHeight: num(spec, 'height', 48),
          padding: `${num(spec, 'padY', 12)}px ${num(spec, 'padX', 16)}px`,
          gap: num(spec, 'gap', 12),
          borderRadius: num(spec, 'radius', 10),
          background: str(spec, 'bg', '#101828'),
          color: str(spec, 'fg', '#fff'),
          border: num(spec, 'borderWidth') ? `1px solid ${str(spec, 'border', '#eaecf0')}` : undefined,
          boxShadow: shadow(spec),
          fontSize: 14,
        }}
      >
        {icon && <Icon name={icon} size={20} color={accent} />}
        <div className="flex flex-1 flex-col" style={{ gap: 2 }}>
          <span style={{ fontWeight: 500 }}>{str(spec, 'text', 'Changes saved')}</span>
          {str(spec, 'subtext') && <span style={{ fontSize: 13, opacity: 0.7 }}>{str(spec, 'subtext')}</span>}
        </div>
        {action && <span style={{ fontWeight: 600, color: str(spec, 'actionColor', accent), whiteSpace: 'nowrap' }}>{action}</span>}
      </div>
    </Stage>
  );
}

export function BottomSheetR(props: RenderProps) {
  const { spec } = props;
  const items = list(spec, 'items');
  const icons = list(spec, 'icons');
  const pad = num(spec, 'padding', 16);
  const radius = num(spec, 'radius', 16);
  const floating = bool(spec, 'floating');
  const accent = str(spec, 'accent', '#3b5bdb');

  return (
    <Stage {...{ ...props, spec: { ...spec, edgeInset: floating ? 8 : 0, stageH: num(spec, 'stageH', 380) } }} align="bottom">
      <div
        data-m="sheet"
        className="flex w-full flex-col"
        style={{
          padding: `${num(spec, 'padTop', 8)}px ${pad}px ${pad + num(spec, 'safeArea', 0)}px`,
          gap: num(spec, 'gap', 8),
          borderRadius: floating ? radius : `${radius}px ${radius}px 0 0`,
          background: str(spec, 'bg', '#fff'),
          boxShadow: shadow(spec),
        }}
      >
        {bool(spec, 'handle', true) && <div className="self-center" style={{ width: 36, height: 5, borderRadius: 3, background: '#d0d5dd', marginBottom: 4 }} />}
        {str(spec, 'title') && (
          <span data-m="title" style={{ fontSize: num(spec, 'titleSize', 17), fontWeight: 600, color: '#101828', textAlign: bool(spec, 'centerTitle') ? 'center' : 'left', padding: '4px 0' }}>
            {str(spec, 'title')}
          </span>
        )}
        <div className="flex flex-col" style={{ gap: num(spec, 'itemGap', 0) }}>
          {items.map((it, i) => (
            <div
              key={it}
              className="flex items-center"
              style={{
                height: num(spec, 'rowHeight', 48),
                gap: 14,
                padding: `0 ${num(spec, 'itemPadX', 4)}px`,
                borderRadius: num(spec, 'itemRadius', 0),
                background: num(spec, 'itemRadius', 0) ? '#f2f4f7' : undefined,
                fontSize: 15,
                color: i === items.length - 1 && bool(spec, 'lastDanger') ? '#d92d20' : '#101828',
              }}
            >
              {icons[i] && <Icon name={icons[i]} size={20} color={i === items.length - 1 && bool(spec, 'lastDanger') ? '#d92d20' : str(spec, 'iconColor', accent)} />}
              {it}
            </div>
          ))}
        </div>
      </div>
    </Stage>
  );
}
