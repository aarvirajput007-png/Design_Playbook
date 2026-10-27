import * as Lucide from 'lucide-react';
import { icons, type LucideProps } from 'lucide-react';
import type { ReactElement } from 'react';
import type { ComponentSpec, Platform } from '../types';

export interface RenderProps {
  spec: ComponentSpec;
  platform: Platform;
}

export const num = (spec: ComponentSpec, key: string, fallback = 0): number => {
  const v = spec[key];
  return typeof v === 'number' ? v : typeof v === 'string' && v !== '' && !Number.isNaN(+v) ? +v : fallback;
};
export const str = (spec: ComponentSpec, key: string, fallback = ''): string => {
  const v = spec[key];
  return v === undefined ? fallback : String(v);
};
export const bool = (spec: ComponentSpec, key: string, fallback = false): boolean => {
  const v = spec[key];
  return typeof v === 'boolean' ? v : v === undefined ? fallback : v === 'true';
};
export const list = (spec: ComponentSpec, key: string): string[] =>
  str(spec, key)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

export const SHADOWS: Record<string, string> = {
  none: 'none',
  sm: '0 1px 2px rgba(16,24,40,0.06), 0 1px 3px rgba(16,24,40,0.10)',
  md: '0 4px 8px -2px rgba(16,24,40,0.10), 0 2px 4px -2px rgba(16,24,40,0.06)',
  lg: '0 12px 16px -4px rgba(16,24,40,0.10), 0 4px 6px -2px rgba(16,24,40,0.05)',
  xl: '0 24px 48px -12px rgba(16,24,40,0.22)',
};
export const shadow = (spec: ComponentSpec, key = 'shadow') => SHADOWS[str(spec, key, 'none')] ?? 'none';

/** Brand marks that must be drawn exactly as the brand ships them (never a Lucide stand-in). */
const BRANDS: Record<string, (size: number) => ReactElement> = {
  // Sign in with Google: the standard-colour G, unmodified (developers.google.com/identity/branding-guidelines)
  Google: (size) => (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  ),
  Apple: (size) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M16.37 1.43c0 1.14-.49 2.27-1.18 3.08-.74.9-1.99 1.57-2.99 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.57-2.27 1.21-2.98.8-.94 2.14-1.64 3.25-1.68.03.13.05.28.05.43zm4.56 15.71c-.03.07-.46 1.58-1.52 3.12-.94 1.34-1.94 2.71-3.43 2.71-1.52 0-1.9-.88-3.63-.88-1.7 0-2.3.91-3.67.91-1.38 0-2.33-1.26-3.43-2.8-1.29-1.82-2.32-4.63-2.32-7.28 0-4.28 2.8-6.55 5.55-6.55 1.45 0 2.68.95 3.6.95.87 0 2.22-1.01 3.9-1.01.61 0 2.89.06 4.37 2.19-.13.09-2.38 1.37-2.38 4.19 0 3.26 2.85 4.42 2.96 4.45z" />
    </svg>
  ),
};

export function Icon({ name, ...props }: { name: string } & LucideProps) {
  const brand = BRANDS[name];
  if (brand) return brand(Number(props.size ?? 24));
  // `icons` only holds current names; older ones (Building2, Music, Fingerprint…) are still named exports
  const Cmp = icons[name as keyof typeof icons] ?? (Lucide as unknown as Record<string, typeof icons.Circle>)[name];
  return Cmp ? <Cmp {...props} /> : null;
}

/** Hex colour with alpha, e.g. alpha('#3b5bdb', 0.12). */
export function alpha(hex: string, a: number): string {
  const h = hex.replace('#', '');
  if (h.length !== 6) return hex;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return `rgba(${r},${g},${b},${a})`;
}
