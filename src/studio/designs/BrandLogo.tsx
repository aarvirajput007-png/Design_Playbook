/**
 * A real brand mark in a design, from the logo set (#/icons/logos). `id` is an entry id, an alias
 * ("jio") or a Simple Icons slug ("zerodha"). Simple Icons marks are monochrome and come in their
 * brand colour unless `color` says otherwise. Renders as an <img>, which the Board export turns
 * into an image fill, so the mark travels to the Board and to Figma as itself.
 */
export const logoUrl = (id: string, color?: string) => `/api/logos/by/${encodeURIComponent(id)}${color ? `?color=${encodeURIComponent(color.replace('#', ''))}` : ''}`;

export function BrandLogo({ id, height = 20, color, alt, style }: { id: string; height?: number; color?: string; alt?: string; style?: React.CSSProperties }) {
  return <img src={logoUrl(id, color)} alt={alt ?? id} style={{ height, width: 'auto', display: 'block', objectFit: 'contain', ...style }} />;
}
