/**
 * Kits → Figma-style variables and styles. A kit becomes real variable collections (Primitives,
 * Color with Light/Dark, Spacing, Radius, Typography, Layout with Mobile/Tablet/Desktop, Language
 * with English/हिन्दी) plus text and effect styles — the styles use variables (a text style's
 * font family is the `font/display` variable). Older files with the first "kit" model migrate here.
 */
import { KITS, type Kit } from '../styles/kits';
import { darkColor, hexToHsl, hslToHex } from './designtools';
import type { Draft } from './doc';
import type { BNode, BoardDoc, Effect } from './types';
import { modeCtx, resolveVar, type BindKey, type VarCollection, type VarStore, type Variable } from './vars';

export interface TextStyle {
  id: string;
  group: string;
  name: string;
  fontFamily: string;
  /** the string variable that supplies the family (font/display, font/body…) */
  fontVar?: string;
  fontSize: number;
  fontWeight: number;
  lineHeight: number;
  letterSpacing: number; // %
  textCase?: 'NONE' | 'UPPER';
}
export interface EffectStyle {
  id: string;
  name: string;
  effects: Omit<Effect, 'id'>[];
}
/** Local styles (text + effect). Colours, spacing and radius are variables. */
export interface DesignSystem {
  kitId: string;
  name: string;
  text: TextStyle[];
  effects: EffectStyle[];
  /* legacy fields from the first version — read by migrateDoc only */
  colors?: { id: string; group: string; name: string; light: { c: string; a: number }; dark: { c: string; a: number } }[];
  space?: { id: string; name: string; v: number }[];
  radius?: { id: string; name: string; v: number }[];
}

/* ---------- colour helpers ---------- */

function parseColor(css: string): { c: string; a: number } {
  const s = css.trim();
  const m = s.match(/rgba?\(([^)]+)\)/);
  if (m) {
    const [r, g, b, a = '1'] = m[1].split(/[\s,/]+/).filter(Boolean);
    const hex = (v: string) => Math.round(Math.max(0, Math.min(255, parseFloat(v)))).toString(16).padStart(2, '0');
    return { c: `#${hex(r)}${hex(g)}${hex(b)}`.toUpperCase(), a: parseFloat(a) };
  }
  let h = s.replace('#', '');
  if (h.length === 3) h = h.split('').map((x) => x + x).join('');
  if (h.length === 8) return { c: `#${h.slice(0, 6)}`.toUpperCase(), a: parseInt(h.slice(6), 16) / 255 };
  return { c: `#${h.slice(0, 6)}`.toUpperCase(), a: 1 };
}

function parseShadow(css: string): Omit<Effect, 'id'>[] {
  if (!css || css === 'none') return [];
  const parts: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of css) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) {
      parts.push(cur);
      cur = '';
    } else cur += ch;
  }
  parts.push(cur);
  return parts
    .map((p) => {
      const color = p.match(/rgba?\([^)]+\)|#[0-9a-f]{3,8}/i)?.[0] ?? 'rgba(0,0,0,0.2)';
      const nums = p.replace(color, '').trim().split(/\s+/).filter((x) => /px|^0$/.test(x)).map((x) => parseFloat(x));
      const col = parseColor(color);
      return { type: p.includes('inset') ? ('INNER_SHADOW' as const) : ('DROP_SHADOW' as const), visible: true, x: nums[0] ?? 0, y: nums[1] ?? 0, blur: nums[2] ?? 0, spread: nums[3] ?? 0, color: col.c, opacity: col.a };
    })
    .filter((e) => e.blur > 0 || e.spread !== 0 || e.x || e.y);
}

const relLum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [relLum(a), relLum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
function ensureContrast(fg: string, bg: string, min: number): string {
  if (ratio(fg, bg) >= min) return fg;
  const [h, s, l0] = hexToHsl(fg);
  const lighter = relLum(bg) < 0.4;
  for (let k = 1; k <= 40; k++) {
    const c = hslToHex(h, s, lighter ? Math.min(1, l0 + k * 0.025) : Math.max(0, l0 - k * 0.025));
    if (ratio(c, bg) >= min) return c;
  }
  return lighter ? '#FFFFFF' : '#111111';
}

/** The mode a kit doesn't ship, worked out from the one it does. */
function otherMode(c: { c: string; a: number }, role: 'surface' | 'content', toDark: boolean): { c: string; a: number } {
  if (toDark) return { c: darkColor(c.c, role), a: c.a };
  const h = c.c.replace('#', '');
  const ch = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lum = (ch[0] * 0.299 + ch[1] * 0.587 + ch[2] * 0.114) / 255;
  if (Math.max(...ch) - Math.min(...ch) > 60) return c;
  const v = role === 'surface' ? 255 - Math.round(lum * 40) : Math.round(20 + (1 - lum) * 150);
  const x = Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0');
  return { c: `#${x}${x}${x}`.toUpperCase(), a: c.a };
}

/* ---------- kit → variables + styles ---------- */

const kebab = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const varId = (col: string, name: string) => `v-${kebab(col)}-${kebab(name)}`;

const ROLES: [keyof Kit['colors'], string, 'surface' | 'content', string[]][] = [
  ['bg', 'surface/background', 'surface', ['FRAME_FILL', 'SHAPE_FILL']],
  ['surface', 'surface/card', 'surface', ['FRAME_FILL', 'SHAPE_FILL']],
  ['raised', 'surface/raised', 'surface', ['FRAME_FILL', 'SHAPE_FILL']],
  ['border', 'border/default', 'surface', ['STROKE_COLOR', 'SHAPE_FILL']],
  ['ink', 'text/primary', 'content', ['TEXT_FILL', 'SHAPE_FILL']],
  ['muted', 'text/secondary', 'content', ['TEXT_FILL', 'SHAPE_FILL']],
  ['primary', 'brand/primary', 'content', ['ALL']],
  ['onPrimary', 'brand/on-primary', 'content', ['TEXT_FILL', 'SHAPE_FILL']],
  ['accent', 'brand/accent', 'content', ['ALL']],
  ['success', 'status/success', 'content', ['ALL']],
  ['danger', 'status/danger', 'content', ['ALL']],
  ['gain', 'markets/gain', 'content', ['ALL']],
  ['loss', 'markets/loss', 'content', ['ALL']],
];

export function kitToVariables(kit: Kit): { variables: VarStore; styles: DesignSystem } {
  const vars: Variable[] = [];
  const mk = (col: VarCollection, name: string, type: Variable['type'], values: Variable['values'], scopes: string[], extra: Partial<Variable> = {}) => {
    const v: Variable = { id: varId(col.name, name), collection: col.id, name, type, values, scopes, ...extra };
    vars.push(v);
    return v;
  };
  const brand = kebab(kit.name);
  const prim: VarCollection = { id: 'c-primitives', name: 'Primitives', modes: [{ id: 'm-value', name: 'Value' }] };
  const color: VarCollection = { id: 'c-color', name: 'Color', modes: [{ id: 'm-light', name: 'Light' }, { id: 'm-dark', name: 'Dark' }] };
  const spacing: VarCollection = { id: 'c-spacing', name: 'Spacing', modes: [{ id: 'm-default', name: 'Default' }] };
  const radius: VarCollection = { id: 'c-radius', name: 'Radius', modes: [{ id: 'm-default', name: 'Default' }] };
  const type: VarCollection = { id: 'c-typography', name: 'Typography', modes: [{ id: 'm-default', name: 'Default' }] };
  const layout: VarCollection = { id: 'c-layout', name: 'Layout', modes: [{ id: 'm-mobile', name: 'Mobile' }, { id: 'm-tablet', name: 'Tablet' }, { id: 'm-desktop', name: 'Desktop' }] };
  const lang: VarCollection = { id: 'c-language', name: 'Language', modes: [{ id: 'm-en', name: 'English' }, { id: 'm-hi', name: 'हिन्दी' }] };

  // Color: semantic roles with Light/Dark, each mode aliasing a raw primitive
  const light: Record<string, { c: string; a: number }> = {};
  const dark: Record<string, { c: string; a: number }> = {};
  for (const [key, name, role] of ROLES) {
    const raw = kit.colors[key];
    if (!raw) continue;
    const base = parseColor(raw);
    const other = otherMode(base, role, kit.mode === 'light');
    light[name] = kit.mode === 'light' ? base : other;
    dark[name] = kit.mode === 'dark' ? base : other;
  }
  // the generated mode is checked like a reviewer would
  const gen = kit.mode === 'light' ? dark : light;
  const card = gen['surface/card']?.c;
  if (card) {
    for (const [n, min] of [['text/primary', 7], ['text/secondary', 4.5], ['status/success', 3], ['status/danger', 3], ['markets/gain', 3], ['markets/loss', 3], ['brand/accent', 3], ['brand/primary', 3]] as const) if (gen[n]) gen[n] = { ...gen[n], c: ensureContrast(gen[n].c, card, min) };
    if (gen['brand/primary'] && gen['brand/on-primary']) {
      const p = gen['brand/primary'].c;
      gen['brand/on-primary'] = { c: ratio('#FFFFFF', p) >= ratio('#111111', p) ? '#FFFFFF' : '#111111', a: 1 };
    }
  }
  for (const [, name, , scopes] of ROLES) {
    if (!light[name]) continue;
    const leaf = name.replace('/', '-');
    const pl = mk(prim, `${brand}/${leaf}`, 'COLOR', { 'm-value': light[name] }, [], { hidden: true, description: `${kit.name} ${name} (light)` });
    const pd = light[name].c === dark[name].c && light[name].a === dark[name].a ? pl : mk(prim, `${brand}/${leaf}-dark`, 'COLOR', { 'm-value': dark[name] }, [], { hidden: true, description: `${kit.name} ${name} (dark)` });
    mk(color, name, 'COLOR', { 'm-light': { alias: pl.id }, 'm-dark': { alias: pd.id } }, scopes);
  }
  // component-level tokens alias the semantic ones, so the brand flows through
  const ref = (n: string) => vars.find((v) => v.collection === color.id && v.name === n)?.id;
  const both = (n: string) => ({ 'm-light': { alias: ref(n)! }, 'm-dark': { alias: ref(n)! } });
  if (ref('brand/primary')) {
    mk(color, 'button/primary/bg', 'COLOR', both('brand/primary'), ['FRAME_FILL', 'SHAPE_FILL'], { description: 'Primary button background' });
    mk(color, 'button/primary/text', 'COLOR', both('brand/on-primary'), ['TEXT_FILL'], { description: 'Label on the primary button' });
    mk(color, 'link/default', 'COLOR', both('brand/primary'), ['TEXT_FILL']);
    mk(color, 'focus/ring', 'COLOR', both('brand/primary'), ['STROKE_COLOR', 'EFFECT_COLOR']);
  }

  // Spacing, radius
  for (const v of [0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96]) mk(spacing, `space/${v}`, 'FLOAT', { 'm-default': v }, ['GAP', 'PADDING']);
  const spaceRef = (v: number) => vars.find((x) => x.collection === spacing.id && x.values['m-default'] === v)?.id;
  const sem = (name: string, v: number, desc: string) => mk(spacing, name, 'FLOAT', { 'm-default': spaceRef(v) ? { alias: spaceRef(v)! } : v }, ['GAP', 'PADDING'], { description: desc });
  sem('layout/gap', kit.spacing.gap, 'Default gap between items');
  sem('layout/card-padding', kit.spacing.card, 'Padding inside cards');
  sem('layout/section', kit.spacing.section, 'Space between page sections');
  for (const [n, v] of [['none', 0], ['sm', kit.radius.sm], ['md', kit.radius.md], ['lg', kit.radius.lg], ['button', kit.radius.button], ['full', 999]] as const) mk(radius, `radius/${n}`, 'FLOAT', { 'm-default': v }, ['CORNER_RADIUS']);

  // Typography: families as strings (text styles use them), plus a size scale
  const fDisplay = mk(type, 'font/display', 'STRING', { 'm-default': kit.fonts.display.family }, ['FONT_FAMILY']);
  const fBody = mk(type, 'font/body', 'STRING', { 'm-default': kit.fonts.body.family }, ['FONT_FAMILY']);
  const fMono = kit.fonts.mono ? mk(type, 'font/mono', 'STRING', { 'm-default': kit.fonts.mono }, ['FONT_FAMILY']) : undefined;
  for (const [n, v] of [['xs', 12], ['sm', 14], ['md', 16], ['lg', 18], ['xl', 22], ['2xl', 28], ['3xl', 40], ['4xl', 56]] as const) mk(type, `font-size/${n}`, 'FLOAT', { 'm-default': v }, ['FONT_SIZE']);
  for (const [n, v] of [['regular', 400], ['medium', 500], ['semibold', 600], ['bold', 700]] as const) mk(type, `font-weight/${n}`, 'FLOAT', { 'm-default': v }, ['FONT_WEIGHT']);

  // Layout: numbers and a boolean that change with the device mode
  mk(layout, 'layout/margin', 'FLOAT', { 'm-mobile': 16, 'm-tablet': 24, 'm-desktop': 48 }, ['PADDING', 'GAP'], { description: 'Page side margin' });
  mk(layout, 'layout/gutter', 'FLOAT', { 'm-mobile': 12, 'm-tablet': 16, 'm-desktop': 24 }, ['GAP']);
  mk(layout, 'layout/content-width', 'FLOAT', { 'm-mobile': 360, 'm-tablet': 720, 'm-desktop': 1200 }, ['WIDTH_HEIGHT']);
  mk(layout, 'type/headline-size', 'FLOAT', { 'm-mobile': 24, 'm-tablet': 32, 'm-desktop': 44 }, ['FONT_SIZE']);
  mk(layout, 'show/sidebar', 'BOOLEAN', { 'm-mobile': false, 'm-tablet': false, 'm-desktop': true }, [], { description: 'Bind to a sidebar’s visibility' });

  // Language: copy in English and Hindi
  for (const [n, en, hi] of [
    ['copy/read-more', 'Read more', 'और पढ़ें'],
    ['copy/live', 'LIVE', 'लाइव'],
    ['copy/breaking', 'Breaking news', 'ब्रेकिंग न्यूज़'],
    ['copy/markets', 'Markets', 'बाज़ार'],
    ['copy/subscribe', 'Subscribe', 'सब्सक्राइब करें'],
    ['copy/top-stories', 'Top stories', 'बड़ी खबरें'],
  ] as const)
    mk(lang, n, 'STRING', { 'm-en': en, 'm-hi': hi }, ['TEXT_CONTENT']);

  const t = Math.round(kit.fonts.display.tracking * 100 * 10) / 10;
  const bw = Math.round(kit.fonts.body.weight / 100) * 100 || 400;
  const dw = kit.fonts.display.weight;
  const s = (group: string, name: string, font: Variable | undefined, size: number, line: number, weight: number, tracking = 0, textCase?: 'UPPER'): TextStyle => ({
    id: kebab(`${group}-${name}`),
    group,
    name,
    fontFamily: String(font?.values['m-default'] ?? 'Inter'),
    fontVar: font?.id,
    fontSize: size,
    fontWeight: weight,
    lineHeight: line,
    letterSpacing: tracking,
    textCase,
  });
  const styles: DesignSystem = {
    kitId: kit.id,
    name: kit.name,
    text: [
      s('Display', 'XL', fDisplay, 56, 64, dw, t),
      s('Display', 'L', fDisplay, 40, 48, dw, t),
      s('Heading', 'H1', fDisplay, 28, 36, Math.min(dw, 700), t / 2),
      s('Heading', 'H2', fDisplay, 22, 28, Math.min(dw, 700)),
      s('Heading', 'H3', fBody, 18, 24, 600),
      s('Body', 'Large', fBody, 18, 28, bw),
      s('Body', 'Medium', fBody, 16, 24, bw),
      s('Body', 'Small', fBody, 14, 20, bw),
      s('Label', 'Large', fBody, 14, 20, 500),
      s('Label', 'Small', fBody, 12, 16, 500),
      s('Other', 'Caption', fBody, 12, 16, bw),
      s('Other', 'Overline', fBody, 11, 16, 600, 8, 'UPPER'),
      s('Numeric', 'Price', fMono ?? fBody, 16, 24, 500),
      s('Numeric', 'Price large', fMono ?? fBody, 28, 36, 600),
    ],
    effects: [
      { id: 'elevation-1', name: 'Elevation 1', effects: [{ type: 'DROP_SHADOW', visible: true, x: 0, y: 1, blur: 3, spread: 0, color: '#000000', opacity: 0.1 }] },
      ...(parseShadow(kit.shadow).length ? [{ id: 'elevation-2', name: 'Elevation 2 (kit)', effects: parseShadow(kit.shadow) }] : []),
      { id: 'elevation-3', name: 'Elevation 3', effects: [{ type: 'DROP_SHADOW', visible: true, x: 0, y: 24, blur: 48, spread: -12, color: '#101828', opacity: 0.22 }] },
    ],
  };
  return { variables: { collections: [prim, color, spacing, radius, type, layout, lang], vars }, styles };
}

/** A neutral system for when no brand applies. */
export const DEFAULT_KIT: Kit = {
  ...KITS[0],
  id: 'board-default',
  name: 'Neutral (Inter)',
  mood: 'Clean, neutral starting point: Inter, greys, one blue.',
  industry: 'Any product',
  mode: 'light',
  tags: ['Neutral', '4/8 grid'],
  fonts: { display: { family: 'Inter', weight: 700, tracking: -0.02 }, body: { family: 'Inter', weight: 400 } },
  colors: { bg: '#f5f5f5', surface: '#ffffff', raised: '#fafafa', ink: '#171717', muted: '#6b7280', border: '#e5e7eb', primary: '#2563eb', onPrimary: '#ffffff', accent: '#7c3aed', glow: '#dbeafe', success: '#16a34a', danger: '#dc2626' },
  radius: { sm: 4, md: 8, lg: 12, button: 8 },
  shadow: '0 1px 2px rgba(16,24,40,0.06), 0 8px 24px -12px rgba(16,24,40,0.18)',
  spacing: { section: 64, card: 16, gap: 12 },
};
export const ALL_KITS: Kit[] = [DEFAULT_KIT, ...KITS];

/** Put a kit's variables into the file, keeping any collections the file already has under other names. */
export function installKit(doc: BoardDoc, kit: Kit) {
  const { variables, styles } = kitToVariables(kit);
  const existing = doc.variables ?? { collections: [], vars: [] };
  const ours = new Set(variables.collections.map((c) => c.id));
  doc.variables = {
    collections: [...variables.collections, ...existing.collections.filter((c) => !ours.has(c.id))],
    vars: [...variables.vars, ...existing.vars.filter((v) => !ours.has(v.collection))],
  };
  doc.system = styles;
}

/* ---------- styles applied to layers ---------- */

export const TEXT_KEYS = ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'textCase'] as const;

/** Text and effect styles onto bound layers; a style's font comes from its variable in the layer's mode. */
export function applySystem(d: Draft) {
  const sys = d.doc.system;
  if (!sys) return;
  const store = d.doc.variables;
  const text = new Map(sys.text.map((t) => [t.id, t]));
  const fx = new Map(sys.effects.map((e) => [e.id, e]));
  for (const n of Object.values(d.doc.nodes)) {
    const patch: Partial<BNode> = {};
    const ts = n.textStyle ? text.get(n.textStyle) : undefined;
    if (ts) {
      let family = ts.fontFamily;
      if (ts.fontVar && store) {
        const v = resolveVar(store, ts.fontVar, modeCtx(d.doc, n.id));
        if (typeof v === 'string') family = v;
      }
      const want = { ...ts, fontFamily: family, textCase: ts.textCase ?? 'NONE' };
      for (const k of TEXT_KEYS) if ((n[k] ?? (k === 'textCase' ? 'NONE' : undefined)) !== want[k]) (patch as Record<string, unknown>)[k] = want[k];
    }
    if (n.effectStyle && fx.has(n.effectStyle)) {
      const want = fx.get(n.effectStyle)!.effects;
      const cur = n.effects.map(({ id: _i, ...e }) => e);
      if (JSON.stringify(cur) !== JSON.stringify(want)) patch.effects = want.map((e, i) => ({ ...e, id: n.effects[i]?.id ?? `${n.effectStyle}-${i}` }));
    }
    if (Object.keys(patch).length) Object.assign(d.mut(n.id), patch);
  }
}

/** Hand edits detach styles, like Figma. */
export function unbindFor(n: BNode, patch: Partial<BNode>): Partial<BNode> {
  const extra: Partial<BNode> = {};
  if (n.textStyle && !('textStyle' in patch) && TEXT_KEYS.some((k) => k in patch && patch[k] !== n[k])) extra.textStyle = undefined;
  if (n.effectStyle && !('effectStyle' in patch) && 'effects' in patch) extra.effectStyle = undefined;
  return extra;
}

/** With variables in the file, new layers start on them: text in text/primary, frames on surface/card. */
export function systemDefaults(doc: BoardDoc, n: BNode) {
  const store = doc.variables;
  const has = (id: string) => store?.vars.some((v) => v.id === id);
  if (n.type === 'TEXT' && has('v-color-text-primary')) n.fills = n.fills.map((p, i) => (i === n.fills.length - 1 ? { ...p, var: 'v-color-text-primary' } : p));
  if ((n.type === 'FRAME' || n.type === 'COMPONENT') && has('v-color-surface-card')) n.fills = n.fills.map((p, i) => (i === n.fills.length - 1 ? { ...p, var: 'v-color-surface-card' } : p));
  const body = doc.system?.text.find((t) => t.id === 'body-medium');
  // Figma's text tool starts at Inter 12 / Auto; a file with a type system starts on its Body Medium instead
  if (n.type === 'TEXT' && !body && !n.textStyle) n.fontSize = 12;
  if (n.type === 'TEXT' && body && !n.textStyle) Object.assign(n, { textStyle: body.id, fontFamily: body.fontFamily, fontSize: body.fontSize, fontWeight: body.fontWeight, lineHeight: body.lineHeight, letterSpacing: body.letterSpacing });
}

/* ---------- migration from the first "kit" model ---------- */

type Legacy = BNode & { bind?: { gap?: string; pad?: (string | null)[]; radius?: string }; mode?: 'light' | 'dark' };

export function migrateDoc(doc: BoardDoc): BoardDoc {
  const sys = doc.system;
  if (!sys || !sys.colors || doc.variables) return doc;
  const kit = ALL_KITS.find((k) => k.id === sys.kitId) ?? DEFAULT_KIT;
  const out: BoardDoc = JSON.parse(JSON.stringify(doc));
  installKit(out, kit);
  const { text, effects } = out.system!;
  out.system = { ...out.system!, text: sys.text.map((t) => ({ ...t, fontVar: text.find((x) => x.id === t.id)?.fontVar })), effects: sys.effects ?? effects };
  // old token ids → variable ids
  const colorId = (old: string) => {
    const t = sys.colors!.find((c) => c.id === old);
    return t ? varId('Color', `${t.group.toLowerCase()}/${kebab(t.name)}`) : undefined;
  };
  const numId = (old: string) => {
    if (/^space-\d+$/.test(old)) return varId('Spacing', `space/${old.slice(6)}`);
    if (old === 'gap' || old === 'card-padding' || old === 'section') return varId('Spacing', `layout/${old}`);
    if (old.startsWith('radius-')) return varId('Radius', `radius/${old.slice(7)}`);
    return undefined;
  };
  for (const raw of Object.values(out.nodes) as Legacy[]) {
    const fix = (ps: BNode['fills']) =>
      ps.map((p) => {
        const old = (p as { style?: string }).style;
        if (!old) return p;
        const { style: _s, ...rest } = p as typeof p & { style?: string };
        const id = colorId(old);
        return id ? { ...rest, var: id } : rest;
      });
    raw.fills = fix(raw.fills);
    raw.strokes = fix(raw.strokes);
    if (raw.bind) {
      const vars: Partial<Record<BindKey, string>> = {};
      if (raw.bind.gap && numId(raw.bind.gap)) vars.gap = numId(raw.bind.gap);
      raw.bind.pad?.forEach((t, i) => {
        const id = t ? numId(t) : undefined;
        if (id) vars[(['padT', 'padR', 'padB', 'padL'] as const)[i]] = id;
      });
      if (raw.bind.radius && numId(raw.bind.radius)) vars.radius = numId(raw.bind.radius);
      if (Object.keys(vars).length) raw.vars = vars;
      delete raw.bind;
    }
    if (raw.mode) {
      raw.modes = { ...(raw.modes ?? {}), 'c-color': raw.mode === 'dark' ? 'm-dark' : 'm-light' };
      delete raw.mode;
    }
  }
  delete out.system!.colors;
  delete out.system!.space;
  delete out.system!.radius;
  return out;
}
