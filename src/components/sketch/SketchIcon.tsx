/**
 * SketchIcon — the hand-drawn style as a drop-in React component.
 *
 *   import { Bell } from 'lucide';             // icon data (npm i lucide)
 *   <SketchIcon node={Bell} name="Bell" size={24} strokeWidth={1.75} />
 *
 * Works with any Lucide icon, so "more icons" is the whole Lucide set.
 * `strokeWidth` and `size` come straight from your page's dropdowns.
 * `name` only matters for the doodle accents (see ACCENTS in sketch.ts); leave it out for none.
 */
import { useEffect, useState } from 'react';
import { sketchNode, sketchSvgString, ACCENTS, type IconNode, type SketchOptions } from './sketch';

export interface SketchIconProps extends Omit<SketchOptions, 'accents'> {
  node: IconNode;
  /** Lucide name, used to look up accents; or pass `accents` directly */
  name?: string;
  accents?: IconNode | false;
  size?: number;
  strokeWidth?: number;
  className?: string;
  title?: string;
}

export function SketchIcon({ node, name, accents, size = 24, strokeWidth = 1.75, className, title, ...opts }: SketchIconProps) {
  const acc = accents === false ? undefined : accents ?? (name ? ACCENTS[name] : undefined);
  const [inner, setInner] = useState('');
  // computed on the client after mount: the generator measures paths with the SVG DOM
  useEffect(() => { setInner(sketchNode(node, strokeWidth, { ...opts, accents: acc })); },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [node, strokeWidth, acc, opts.amp, opts.overshoot, opts.passes, opts.seed]);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size}
      fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"
      className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}
      dangerouslySetInnerHTML={{ __html: (title ? `<title>${title}</title>` : '') + inner }} />
  );
}

/** Copy one icon as a standalone SVG (colour baked in) so it pastes into Figma as vectors. */
export async function copySketchSvg(node: IconNode, o: { name?: string; size?: number; strokeWidth?: number; color?: string } & Omit<SketchOptions, 'accents'> = {}) {
  const svg = sketchSvgString(node, { ...o, accents: o.name ? ACCENTS[o.name] : undefined });
  await navigator.clipboard.writeText(svg);
  return svg;
}

/** Copy a whole row of icons as one SVG, spaced `gap` units apart. */
export async function copySketchRow(items: { node: IconNode; name?: string }[], o: { size?: number; strokeWidth?: number; color?: string; gap?: number } & Omit<SketchOptions, 'accents'> = {}) {
  const { gap = 32, size = 24, strokeWidth = 1.75, color = '#15171C', ...rest } = o;
  const groups = items.map(({ node, name }, i) => {
    const inner = sketchNode(node, strokeWidth, { ...rest, accents: name ? ACCENTS[name] : undefined }).replace(/currentColor/g, color);
    return `<g transform="translate(${i * gap} 0)">${inner}</g>`;
  }).join('');
  const w = items.length * gap, scale = size / 24;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 24" width="${w * scale}" height="${size}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${groups}</svg>`;
  await navigator.clipboard.writeText(svg);
  return svg;
}
