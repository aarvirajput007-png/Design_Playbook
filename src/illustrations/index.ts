/**
 * Form collection · Vol. 01 — six built-in SVG illustrations. Every piece shares one
 * `--illustration-accent` CSS variable, so a swatch recolours all of them live when the
 * markup is inlined. Copies and downloads bake the chosen accent in (`bake`), because
 * an <img> tag or Figma can't read a CSS variable from the page.
 */
import welcome from './welcome.svg?raw';
import setup from './setup.svg?raw';
import together from './together.svg?raw';
import milestone from './milestone.svg?raw';
import firstProject from './first-project.svg?raw';
import lostFound from './lost-found.svg?raw';

export interface CollectionPiece {
  id: string;
  title: string;
  use: string;
  svg: string;
}

export const COLLECTION: CollectionPiece[] = [
  { id: 'welcome', title: 'A new beginning', use: 'Welcome / onboarding', svg: welcome },
  { id: 'setup', title: 'Make it yours', use: 'Setup / preferences', svg: setup },
  { id: 'together', title: 'Better together', use: 'Team / invitations', svg: together },
  { id: 'milestone', title: 'A little milestone', use: 'Success / completion', svg: milestone },
  { id: 'first-project', title: 'Room for your ideas', use: 'Empty state / first project', svg: firstProject },
  { id: 'lost-found', title: 'A way back', use: '404 / recovery', svg: lostFound },
];

export const DEFAULT_ACCENT = '#8FA96B';

export const ILLUSTRATION_ACCENTS = [
  { name: 'Sage', value: '#8FA96B' },
  { name: 'Blue', value: '#6F88CE' },
  { name: 'Terracotta', value: '#CE8B6D' },
  { name: 'Lilac', value: '#A38BBC' },
];

/** The SVG with the accent made concrete, ready for <img> use. */
export const bake = (svg: string, accent: string): string => svg.split(`var(--illustration-accent, ${DEFAULT_ACCENT})`).join(accent);

/**
 * Export-ready SVG: the accent baked in AND the internal stylesheet inlined as plain
 * attributes. Figma's SVG importer ignores <style> blocks, so classed shapes (.accent,
 * .paper, .edge…) come in black unless their fills and strokes are set on the elements.
 */
export function bakeForExport(svg: string, accent: string): string {
  const doc = new DOMParser().parseFromString(bake(svg, accent), 'image/svg+xml');
  const root = doc.documentElement;
  const rules = new Map<string, [string, string][]>();
  for (const styleEl of [...root.querySelectorAll('style')]) {
    for (const m of (styleEl.textContent ?? '').matchAll(/\.([\w-]+)\s*\{([^}]*)\}/g)) {
      rules.set(
        m[1],
        m[2]
          .split(';')
          .map((d) => d.split(':').map((x) => x.trim()) as [string, string])
          .filter((d) => d[0] && d[1]),
      );
    }
    styleEl.remove();
  }
  for (const el of [...root.querySelectorAll('[class]')]) {
    for (const cls of (el.getAttribute('class') ?? '').split(/\s+/)) {
      for (const [prop, value] of rules.get(cls) ?? []) el.setAttribute(prop, value);
    }
    el.removeAttribute('class');
  }
  return new XMLSerializer().serializeToString(root);
}
