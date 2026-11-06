/**
 * Thompson Motor brand + core components (v0.1). Drawn by Noor as the system floor; screens are Jules's.
 * Monogram: a milestone (kilometre stone) whose yellow cap and stem form a T.
 */
import type { ReactNode } from 'react';
import { splitINR } from './tokens';

/** The monogram. 40×48 grid: stone body in ink, semicircle cap in milestone yellow, the cap + stem read as a T. */
export function ThompsonMark({ size = 40, ink = '#17181C', cap = '#F5B800', paper }: { size?: number; ink?: string; cap?: string; paper?: string }) {
  const h = (size * 48) / 40;
  return (
    <svg width={size} height={h} viewBox="0 0 40 48" role="img" aria-label="Thompson Motor">
      {/* stone */}
      <path d="M3 47V19.5C3 10.4 10.6 3 20 3s17 7.4 17 16.5V47Z" fill={ink} />
      {/* cap (painted top of the stone) */}
      <path d="M3 19.5C3 10.4 10.6 3 20 3s17 7.4 17 16.5V21H3Z" fill={cap} />
      {/* T stem */}
      <path d="M16.5 21h7v19.5a1.5 1.5 0 0 1-1.5 1.5h-4a1.5 1.5 0 0 1-1.5-1.5Z" fill={cap} />
      {/* base course, the stone sits on the road */}
      {paper ? <rect x="3" y="44" width="34" height="3" fill={paper} opacity=".14" /> : null}
    </svg>
  );
}

/** Wordmark: mark + "Thompson" (Anek Latin 650, slightly condensed) + "Motor" quiet. */
export function ThompsonWordmark({ size = 20, color = '#17181C', sub = '#575B63', cap = '#F5B800' }: { size?: number; color?: string; sub?: string; cap?: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.45 }}>
      <ThompsonMark size={size * 1.2} ink={color} cap={cap} />
      <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: size * 0.3, lineHeight: 1 }}>
        <span style={{ fontSize: size, fontWeight: 650, letterSpacing: '-0.02em', fontStretch: '92%', color }}>Thompson</span>
        <span style={{ fontSize: size * 0.62, fontWeight: 500, letterSpacing: '0.04em', color: sub }}>Motor</span>
      </span>
    </span>
  );
}

/** ₹ amount: lighter ₹, figure in Indian grouping, optional raised paise. */
export function Money({ n, decimals = 0, className = '' }: { n: number; decimals?: 0 | 2; className?: string }) {
  const { rupees, paise } = splitINR(n, decimals);
  return (
    <span className={`tm-money ${className}`}>
      <span className="tm-cur">₹</span>
      {rupees}
      {paise ? <span className="tm-paise">.{paise}</span> : null}
    </span>
  );
}

/** The signature milestone object. One per screen, only for the next-service / km fact. */
export function Milestone({ cap, value, unit, w = 112 }: { cap: ReactNode; value: ReactNode; unit: ReactNode; w?: number }) {
  return (
    <div className="tm-milestone" style={{ ['--w' as string]: `${w}px` }} data-name="Milestone">
      <div className="tm-stone">
        <div className="tm-cap">{cap}</div>
        <div className="tm-val">{value}</div>
        <div className="tm-unit">{unit}</div>
      </div>
    </div>
  );
}
