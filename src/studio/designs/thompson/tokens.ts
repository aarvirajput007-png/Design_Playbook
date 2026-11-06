/**
 * Thompson Design System v0.1 — tokens in TS (mirror of system.css) + formatting helpers.
 * Money: Western digits, Indian lakh grouping (₹1,24,500), paise only where the job needs them (fuel price).
 */
import css from './system.css?raw';

export const TM_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Anek+Latin:wdth,wght@75..125,400..700&family=Anek+Devanagari:wdth,wght@75..125,400..700&family=Anek+Tamil:wdth,wght@75..125,400..700&family=Anek+Telugu:wdth,wght@75..125,400..700&family=Anek+Bangla:wdth,wght@75..125,400..700&display=swap';

/** Inject the system stylesheet + Anek fonts once. */
export function ensureThompsonCss() {
  if (typeof document === 'undefined') return;
  const ID = 'thompson-system-v01';
  const had = document.getElementById(ID);
  if (had) {
    if (had.textContent !== css) had.textContent = css;
    return;
  }
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = TM_FONTS_HREF;
  document.head.appendChild(link);
  const st = document.createElement('style');
  st.id = ID;
  st.textContent = css;
  document.head.appendChild(st);
}

export const TM = {
  color: {
    ink: '#17181C', ink2: '#3A3D44', muted: '#575B63', faint: '#8C9098',
    cap: '#F5B800', capHi: '#FFD34D', capDeep: '#D69A00', cap50: '#FFF5D1', night: '#141518',
    shell: '#F2F0EB', sheet: '#FFFFFF', tray: '#F7F6F2',
    ok: '#1E7A4C', ok50: '#E6F2EA', okInk: '#12512F',
    due: '#B4520A', due50: '#FCEFE1', dueInk: '#7A3504',
    act: '#C42B1C', act50: '#FBE9E6', actInk: '#8E1A0F',
  },
  /** size / Latin line-height / Indic line-height */
  type: {
    display: [44, 50, 62], t1: [28, 34, 44], t2: [22, 28, 34], lg: [18, 26, 30], body: [16, 24, 26], label: [14, 20, 24], micro: [13, 18, 22],
  },
  space: [4, 8, 12, 16, 20, 24, 32, 40, 56],
  radius: { sm: 10, md: 14, lg: 20, xl: 28, full: 999 },
  target: 48,
  motion: { press: 120, state: 220, sheet: 320, count: 640, ease: 'cubic-bezier(.2,.8,.2,1)' },
} as const;

const inr0 = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const inr2 = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** ₹ amount with lakh grouping: formatINR(124500) → "1,24,500"; formatINR(104.62, 2) → "104.62". */
export function formatINR(n: number, decimals: 0 | 2 = 0): string {
  return (decimals ? inr2 : inr0).format(n);
}
/** Split for the .money component: { rupees: "1,24,500", paise: "62" | undefined } */
export function splitINR(n: number, decimals: 0 | 2 = 0) {
  const [rupees, paise] = formatINR(n, decimals).split('.');
  return { rupees, paise };
}
/** Odometer / distance: formatKm(30000) → "30,000 km" */
export function formatKm(n: number): string {
  return `${inr0.format(n)} km`;
}
