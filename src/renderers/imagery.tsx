import { PLATFORM_FONT } from '../lib/platform';
import { bool, list, num, str, type RenderProps } from './util';

const GRADIENTS = [
  ['#a5b4fc', '#f0abfc'],
  ['#fcd34d', '#fb923c'],
  ['#6ee7b7', '#3b82f6'],
  ['#fda4af', '#c084fc'],
  ['#93c5fd', '#a7f3d0'],
];

export function AvatarR({ spec, platform }: RenderProps) {
  const size = num(spec, 'size', 40);
  const names = list(spec, 'names');
  const overlap = num(spec, 'overlap', 0);
  const square = str(spec, 'shape', 'circle') === 'rounded';
  const radius = square ? num(spec, 'radius', size * 0.25) : size / 2;
  const ring = num(spec, 'ring', 0);
  const status = bool(spec, 'status');
  const showName = bool(spec, 'showName');
  const maxShown = num(spec, 'max', names.length);
  const shown = names.slice(0, maxShown);
  const extra = names.length - shown.length;
  const solid = str(spec, 'fill', 'gradient') === 'solid';

  const avatar = (name: string, i: number) => {
    const initials = name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    const [a, b] = GRADIENTS[i % GRADIENTS.length];
    return (
      <div
        key={name}
        data-m={i === 0 ? 'avatar' : undefined}
        className="relative grid shrink-0 place-items-center"
        style={{
          width: size,
          height: size,
          borderRadius: radius,
          marginLeft: i === 0 ? 0 : -overlap,
          background: solid ? str(spec, 'bg', '#e0e7ff') : `linear-gradient(135deg, ${a}, ${b})`,
          color: solid ? str(spec, 'fg', '#3730a3') : '#fff',
          fontSize: size * 0.38,
          fontWeight: 600,
          boxShadow: ring ? `0 0 0 ${ring}px ${str(spec, 'ringColor', '#ffffff')}` : undefined,
          zIndex: names.length - i,
        }}
      >
        {initials}
        {status && i === 0 && (
          <span
            className="absolute"
            style={{
              right: square ? -2 : 0,
              bottom: square ? -2 : 0,
              width: size * 0.28,
              height: size * 0.28,
              borderRadius: '50%',
              background: str(spec, 'statusColor', '#17b26a'),
              boxShadow: '0 0 0 2px #fff',
            }}
          />
        )}
      </div>
    );
  };

  return (
    <div data-m-root className="flex items-center" style={{ gap: showName ? num(spec, 'gap', 12) : 0, fontFamily: PLATFORM_FONT[platform] }}>
      <div className="flex items-center">
        {shown.map(avatar)}
        {extra > 0 && (
          <div
            className="grid shrink-0 place-items-center"
            style={{ width: size, height: size, borderRadius: radius, marginLeft: -overlap, background: '#f2f4f7', color: '#475467', fontSize: size * 0.34, fontWeight: 600, boxShadow: ring ? `0 0 0 ${ring}px #fff` : undefined }}
          >
            +{extra}
          </div>
        )}
      </div>
      {showName && (
        <div className="flex flex-col" style={{ gap: 2 }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: '#101828' }}>{names[0]}</span>
          <span style={{ fontSize: 13, color: '#667085' }}>{str(spec, 'subtitle', 'Product designer')}</span>
        </div>
      )}
    </div>
  );
}
