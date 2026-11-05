/**
 * Flat geometric portraits for the six specialists: one silhouette each (bun, side part, beard,
 * long bob, beanie, white beard + glasses), a few flat colours, built on a 48-unit grid so they
 * stay crisp from 24 to 96px.
 */
import { useId, type ReactNode } from 'react';
import type { SpecialistId } from './types';
import { specialist } from './helpers';

type Look = { bg: string; skin: string; hair: string; shirt: string; extra?: string };
const LOOKS: Record<SpecialistId, Look> = {
  maya: { bg: '#ef8a6f', skin: '#8f5b3c', hair: '#2a1913', shirt: '#22384a' },
  kai: { bg: '#5fc3b4', skin: '#f0c6a0', hair: '#26262e', shirt: '#24313a', extra: '#1b2226' },
  arjun: { bg: '#7fa5f0', skin: '#ad7750', hair: '#1c1817', shirt: '#2e2a48' },
  elena: { bg: '#f1c45c', skin: '#e6b38d', hair: '#7a3c20', shirt: '#3a2c27' },
  jules: { bg: '#b39ef0', skin: '#cf9670', hair: '#2b2840', shirt: '#1f2830', extra: '#e9e4ff' },
  arthur: { bg: '#a7bcb0', skin: '#efc8a6', hair: '#f1efe9', shirt: '#2a3431', extra: '#1d2422' },
  noor: { bg: '#e8a0b4', skin: '#c58a63', hair: '#161214', shirt: '#121416', extra: '#f2d06b' },
};

const CAP = 'M14.6 22 Q15 12.4 24 12.4 Q33 12.4 33.4 22 Q30 16.6 24 17 Q18 16.6 14.6 22Z';

function Figure({ id }: { id: SpecialistId }) {
  const c = LOOKS[id];
  const eyes = (
    <g fill="#1a1514">
      <circle cx="20.4" cy="24" r="1.15" />
      <circle cx="27.6" cy="24" r="1.15" />
    </g>
  );
  const glasses = (stroke: string) => (
    <g fill="none" stroke={stroke} strokeWidth="1.3">
      <rect x="16.6" y="21.4" width="6.4" height="5.2" rx="2.2" />
      <rect x="25" y="21.4" width="6.4" height="5.2" rx="2.2" />
      <path d="M23 23.6 H25" />
    </g>
  );
  const back: ReactNode[] = [];
  const front: ReactNode[] = [];
  if (id === 'maya') {
    back.push(<circle key="bun" cx="24" cy="9.6" r="5.2" fill={c.hair} />);
    front.push(<path key="cap" d={CAP} fill={c.hair} />);
  }
  if (id === 'kai') front.push(<path key="cap" d="M14.8 22.5 Q14.6 12.4 24 12.4 Q33.2 12.4 33.3 20.5 Q28.6 14.8 19.6 17.6 Q16.6 18.8 14.8 22.5Z" fill={c.hair} />, <g key="g">{glasses(c.extra!)}</g>);
  if (id === 'arjun')
    front.push(
      <path key="cap" d="M14.9 21.5 L15.3 15.4 Q24 10.4 32.7 15.4 L33.1 21.5 Q30.4 17.2 24 17.2 Q17.6 17.2 14.9 21.5Z" fill={c.hair} />,
      <path key="beard" d="M15.1 24.2 Q15.4 34.6 24 34.8 Q32.6 34.6 32.9 24.2 Q31.2 29.6 24 29.9 Q16.8 29.6 15.1 24.2Z" fill={c.hair} />,
    );
  if (id === 'elena') {
    back.push(<path key="long" d="M12.8 23.5 Q12.6 10.8 24 10.8 Q35.4 10.8 35.2 23.5 L35.8 36.5 Q24 39 12.2 36.5Z" fill={c.hair} />);
    front.push(<path key="fringe" d="M15 22.6 Q15.4 12.4 24 12.4 Q32.6 12.4 33 22.6 Q28.4 15.4 20.6 17.2 Q16.8 18.4 15 22.6Z" fill={c.hair} />);
  }
  if (id === 'jules')
    front.push(
      <path key="hat" d="M14.4 19.4 Q14.4 9 24 9 Q33.6 9 33.6 19.4Z" fill={c.hair} />,
      <rect key="band" x="13.8" y="16.6" width="20.4" height="4.4" rx="2.2" fill={c.extra} />,
      <circle key="pom" cx="24" cy="8.4" r="2.4" fill={c.extra} />,
    );
  if (id === 'arthur')
    front.push(
      <ellipse key="l" cx="15.4" cy="20.6" rx="2.1" ry="3.6" fill={c.hair} />,
      <ellipse key="r" cx="32.6" cy="20.6" rx="2.1" ry="3.6" fill={c.hair} />,
      <path key="beard" d="M15.2 25.4 Q15.6 35.6 24 35.8 Q32.4 35.6 32.8 25.4 Q30.4 30.6 24 30.9 Q17.6 30.6 15.2 25.4Z" fill={c.hair} />,
      <g key="g">{glasses(c.extra!)}</g>,
    );
  if (id === 'noor')
    front.push(
      // a sharp asymmetric bob and a gold earring: the art director
      <path key="bob" d="M14.4 27.5 Q13.2 11.6 24 11.6 Q34.8 11.6 33.8 26 L33.6 28.4 Q32.6 18.6 27 16.6 Q20.6 17.8 17.4 22.4 Q16.2 25 16.6 28.6Z" fill={c.hair} />,
      <circle key="ear" cx="15.4" cy="29.2" r="1.3" fill={c.extra} />,
    );
  return (
    <>
      <rect width="48" height="48" fill={c.bg} />
      <g transform="translate(24 44) scale(1.13) translate(-24 -44)">
      {back}
      <path d="M6 50 Q6 37.5 24 37.5 Q42 37.5 42 50Z" fill={c.shirt} />
      <rect x="20.6" y="30" width="6.8" height="8.6" rx="2" fill={c.skin} />
      <ellipse cx="24" cy="23.2" rx="9" ry="10.6" fill={c.skin} />
      {eyes}
      {front}
      </g>
    </>
  );
}

export function Avatar({ id, size = 32, working = false, ring = false }: { id: SpecialistId | 'you'; size?: 14 | 16 | 20 | 24 | 32 | 40 | 48 | 96; working?: boolean; ring?: boolean }) {
  const clip = useId();
  const name = id === 'you' ? 'You' : specialist(id).name;
  return (
    <span className="relative inline-grid shrink-0" style={{ width: size, height: size }} title={working ? `${name} is working` : name}>
      {id === 'you' ? (
        <span className="grid size-full place-items-center rounded-full bg-accent font-display font-semibold text-on-accent" style={{ fontSize: size * 0.42 }} aria-hidden>
          Y
        </span>
      ) : (
        <svg viewBox="0 0 48 48" width={size} height={size} role="img" aria-label={name} className={ring ? 'rounded-full ring-2 ring-canvas' : 'rounded-full'}>
          <clipPath id={clip}>
            <circle cx="24" cy="24" r="24" />
          </clipPath>
          <g clipPath={`url(#${clip})`}>
            <Figure id={id} />
          </g>
        </svg>
      )}
      {working && (
        <>
          <span className="studio-pulse pointer-events-none absolute -inset-[3px] rounded-full border-2 border-accent" aria-hidden />
          <span className="absolute -bottom-px -right-px size-[30%] max-h-3 max-w-3 rounded-full border-2 border-canvas bg-accent" aria-hidden />
        </>
      )}
    </span>
  );
}
