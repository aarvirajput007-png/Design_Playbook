import type { ComponentSpec, Platform, Variation } from '../src/types.ts';

export const IOS = '#007aff';
export const M3 = '#6750a4';
export const WEB = '#3b5bdb';

export function variations(render: string, id: string, sets: Record<Platform, [string, string, ComponentSpec][]>): Variation[] {
  return (Object.keys(sets) as Platform[]).flatMap((platform) =>
    sets[platform].map(([label, notes, spec], i) => ({
      id: `${id}-${platform}-${i + 1}`,
      platform,
      label,
      notes,
      render,
      spec,
    })),
  );
}
