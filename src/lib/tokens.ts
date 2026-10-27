/**
 * Design tokens used across the Playbook's patterns. One source, exported as CSS variables,
 * Tailwind (v4 @theme and v3 config) and Figma variables (W3C design-token JSON).
 */
export interface ColorToken { name: string; value: string; use: string }
export interface TypeToken { name: string; size: number; line: number; weight: number; tracking: number; use: string }
export interface ScaleToken { name: string; value: number; use: string }
export interface ShadowToken { name: string; value: string; use: string }

export const COLORS: { group: string; tokens: ColorToken[] }[] = [
  {
    group: 'Neutral',
    tokens: [
      { name: 'gray-25', value: '#fcfcfd', use: 'Page background (light)' },
      { name: 'gray-50', value: '#f9fafb', use: 'Subtle surface, table header' },
      { name: 'gray-100', value: '#f2f4f7', use: 'Hover fill, skeleton' },
      { name: 'gray-200', value: '#eaecf0', use: 'Dividers, card borders' },
      { name: 'gray-300', value: '#d0d5dd', use: 'Input borders (3:1 on white)' },
      { name: 'gray-400', value: '#98a2b3', use: 'Placeholder, disabled icon' },
      { name: 'gray-500', value: '#667085', use: 'Secondary text (4.8:1)' },
      { name: 'gray-700', value: '#344054', use: 'Labels, body on tinted surfaces' },
      { name: 'gray-900', value: '#101828', use: 'Primary text, headings' },
      { name: 'gray-950', value: '#0c111d', use: 'Dark mode background' },
    ],
  },
  {
    group: 'Brand',
    tokens: [
      { name: 'brand-50', value: '#eef4ff', use: 'Selected row, tinted badge' },
      { name: 'brand-100', value: '#e0eaff', use: 'Focus ring fill, hover tint' },
      { name: 'brand-500', value: '#3b5bdb', use: 'Primary action, links' },
      { name: 'brand-600', value: '#3249c4', use: 'Primary hover / pressed' },
      { name: 'brand-700', value: '#2a3b9e', use: 'Text on brand-50' },
    ],
  },
  {
    group: 'Semantic',
    tokens: [
      { name: 'success-500', value: '#12b76a', use: 'Success icon, positive delta' },
      { name: 'success-700', value: '#067647', use: 'Success text on tint' },
      { name: 'warning-500', value: '#f79009', use: 'Warning icon' },
      { name: 'warning-700', value: '#b54708', use: 'Warning text on tint' },
      { name: 'error-500', value: '#f04438', use: 'Error icon, destructive fill' },
      { name: 'error-700', value: '#b42318', use: 'Error text (5.9:1 on white)' },
      { name: 'info-500', value: '#2e90fa', use: 'Info icon' },
    ],
  },
  {
    group: 'Platform accents',
    tokens: [
      { name: 'ios-blue', value: '#007aff', use: 'iOS tint (systemBlue)' },
      { name: 'ios-grouped', value: '#f2f2f7', use: 'iOS grouped background' },
      { name: 'm3-primary', value: '#6750a4', use: 'Material 3 baseline primary' },
      { name: 'm3-secondary-container', value: '#e8def8', use: 'M3 tonal button, active indicator' },
      { name: 'm3-surface', value: '#fef7ff', use: 'M3 surface' },
    ],
  },
];

export const TYPE: TypeToken[] = [
  { name: 'display', size: 48, line: 56, weight: 650, tracking: -0.02, use: 'Marketing hero, onboarding' },
  { name: 'title-1', size: 32, line: 40, weight: 650, tracking: -0.02, use: 'Page titles (web), iOS large title ≈ 34pt' },
  { name: 'title-2', size: 24, line: 32, weight: 600, tracking: -0.01, use: 'Section headings, dialog titles' },
  { name: 'title-3', size: 20, line: 28, weight: 600, tracking: -0.01, use: 'Card titles, sheet headers' },
  { name: 'headline', size: 17, line: 24, weight: 600, tracking: 0, use: 'iOS headline, list titles' },
  { name: 'body', size: 16, line: 24, weight: 400, tracking: 0, use: 'Reading text (mobile 16–17)' },
  { name: 'body-sm', size: 14, line: 20, weight: 400, tracking: 0, use: 'App UI body, inputs, buttons' },
  { name: 'label', size: 13, line: 18, weight: 500, tracking: 0, use: 'Form labels, table headers' },
  { name: 'caption', size: 12, line: 16, weight: 400, tracking: 0, use: 'Helper text, metadata' },
  { name: 'overline', size: 11, line: 16, weight: 600, tracking: 0.06, use: 'Section eyebrow, uppercase' },
];

export const SPACING: ScaleToken[] = [
  { name: '0.5', value: 2, use: 'Hairline offsets' },
  { name: '1', value: 4, use: 'Icon ↔ text in tight chips' },
  { name: '2', value: 8, use: 'Icon ↔ label, inline gaps' },
  { name: '3', value: 12, use: 'Control padding (y), list gaps' },
  { name: '4', value: 16, use: 'Card padding, mobile margins' },
  { name: '5', value: 20, use: 'Form field gaps' },
  { name: '6', value: 24, use: 'Card padding (web), section inner' },
  { name: '8', value: 32, use: 'Between sections' },
  { name: '10', value: 40, use: 'Page sections (mobile)' },
  { name: '12', value: 48, use: 'Page sections (web)' },
  { name: '16', value: 64, use: 'Hero and marketing blocks' },
];

export const RADII: ScaleToken[] = [
  { name: 'xs', value: 4, use: 'Badges, M3 extra-small, checkboxes' },
  { name: 'sm', value: 8, use: 'Inputs, buttons (web), M3 small' },
  { name: 'md', value: 12, use: 'Cards, menus, M3 medium' },
  { name: 'lg', value: 16, use: 'Large cards, M3 large, popovers' },
  { name: 'xl', value: 24, use: 'Sheets, dialogs' },
  { name: '2xl', value: 28, use: 'M3 extra-large, bottom sheets' },
  { name: 'full', value: 9999, use: 'Pills, avatars, FAB (M3 Expressive)' },
];

export const SHADOWS: ShadowToken[] = [
  { name: 'xs', value: '0 1px 2px rgba(16,24,40,0.05)', use: 'Inputs, secondary buttons' },
  { name: 'sm', value: '0 1px 3px rgba(16,24,40,0.10), 0 1px 2px rgba(16,24,40,0.06)', use: 'Cards at rest' },
  { name: 'md', value: '0 4px 8px -2px rgba(16,24,40,0.10), 0 2px 4px -2px rgba(16,24,40,0.06)', use: 'Hovered cards, dropdowns' },
  { name: 'lg', value: '0 12px 16px -4px rgba(16,24,40,0.08), 0 4px 6px -2px rgba(16,24,40,0.03)', use: 'Popovers, menus' },
  { name: 'xl', value: '0 20px 24px -4px rgba(16,24,40,0.08), 0 8px 8px -4px rgba(16,24,40,0.03)', use: 'Dialogs, sheets' },
  { name: 'glass', value: 'inset 0 1px 0 rgba(255,255,255,0.6), 0 8px 24px -8px rgba(16,24,40,0.18)', use: 'Liquid Glass surfaces (pair with blur 20px)' },
];

const flatColors = () => COLORS.flatMap((g) => g.tokens);

/** CSS custom properties. */
export function toCss(): string {
  return [
    ':root {',
    '  /* colour */',
    ...flatColors().map((c) => `  --color-${c.name}: ${c.value};`),
    '',
    '  /* type */',
    ...TYPE.map((t) => `  --text-${t.name}: ${t.size}px; --leading-${t.name}: ${t.line}px; --weight-${t.name}: ${t.weight};`),
    '',
    '  /* spacing (4px grid) */',
    ...SPACING.map((s) => `  --space-${s.name.replace('.', '_')}: ${s.value}px;`),
    '',
    '  /* radius */',
    ...RADII.map((r) => `  --radius-${r.name}: ${r.value === 9999 ? '9999px' : `${r.value}px`};`),
    '',
    '  /* shadow */',
    ...SHADOWS.map((s) => `  --shadow-${s.name}: ${s.value};`),
    '}',
  ].join('\n');
}

/** Tailwind CSS v4 (@theme in your CSS). */
export function toTailwind4(): string {
  return [
    '@import "tailwindcss";',
    '',
    '@theme {',
    ...flatColors().map((c) => `  --color-${c.name}: ${c.value};`),
    ...TYPE.map((t) => `  --text-${t.name}: ${t.size / 16}rem;\n  --text-${t.name}--line-height: ${t.line / 16}rem;\n  --text-${t.name}--font-weight: ${t.weight};`),
    `  --spacing: 4px;`,
    ...RADII.map((r) => `  --radius-${r.name}: ${r.value === 9999 ? '9999px' : `${r.value}px`};`),
    ...SHADOWS.map((s) => `  --shadow-${s.name}: ${s.value};`),
    '}',
  ].join('\n');
}

/** Tailwind CSS v3 (tailwind.config.js). */
export function toTailwind3(): string {
  const colors = Object.fromEntries(flatColors().map((c) => [c.name, c.value]));
  const fontSize = Object.fromEntries(TYPE.map((t) => [t.name, [`${t.size}px`, { lineHeight: `${t.line}px`, fontWeight: String(t.weight), letterSpacing: `${t.tracking}em` }]]));
  const spacing = Object.fromEntries(SPACING.map((s) => [s.name, `${s.value}px`]));
  const borderRadius = Object.fromEntries(RADII.map((r) => [r.name, r.value === 9999 ? '9999px' : `${r.value}px`]));
  const boxShadow = Object.fromEntries(SHADOWS.map((s) => [s.name, s.value]));
  return `/** @type {import('tailwindcss').Config} */\nmodule.exports = {\n  theme: {\n    extend: ${JSON.stringify({ colors, fontSize, spacing, borderRadius, boxShadow }, null, 2).replace(/\n/g, '\n    ')},\n  },\n};`;
}

/** Figma variables as W3C design tokens (import with Tokens Studio or Figma's variables import). */
export function toFigma(): string {
  const tok = (type: string, value: unknown, description: string) => ({ $type: type, $value: value, $description: description });
  const json = {
    color: Object.fromEntries(COLORS.map((g) => [g.group.toLowerCase().replace(/\s+/g, '-'), Object.fromEntries(g.tokens.map((c) => [c.name, tok('color', c.value, c.use)]))])),
    typography: Object.fromEntries(
      TYPE.map((t) => [t.name, tok('typography', { fontFamily: 'Inter', fontSize: `${t.size}px`, lineHeight: `${t.line}px`, fontWeight: t.weight, letterSpacing: `${t.tracking}em` }, t.use)]),
    ),
    spacing: Object.fromEntries(SPACING.map((s) => [s.name, tok('dimension', `${s.value}px`, s.use)])),
    radius: Object.fromEntries(RADII.map((r) => [r.name, tok('dimension', `${r.value}px`, r.use)])),
    shadow: Object.fromEntries(SHADOWS.map((s) => [s.name, tok('shadow', s.value, s.use)])),
  };
  return JSON.stringify(json, null, 2);
}

/** Compact token summary for AI prompts. */
export function tokenBrief(): string {
  return [
    `Colours: text ${'#101828'}, secondary ${'#667085'}, border ${'#eaecf0'}/${'#d0d5dd'}, brand ${'#3b5bdb'}, error ${'#b42318'}, success ${'#067647'}.`,
    `Type: ${TYPE.filter((t) => ['title-2', 'title-3', 'body', 'body-sm', 'label', 'caption'].includes(t.name)).map((t) => `${t.name} ${t.size}/${t.line} ${t.weight}`).join(', ')}.`,
    `Spacing: 4px grid (${SPACING.map((s) => s.value).join(', ')}).`,
    `Radius: ${RADII.map((r) => `${r.name} ${r.value === 9999 ? 'full' : r.value}`).join(', ')}.`,
    `Shadows: sm for cards, lg for popovers, xl for dialogs.`,
  ].join('\n');
}
