/**
 * Variables, the way Figma builds them: collections with modes; colour, number, string and boolean
 * variables named with slash groups ("color/primary"); aliases to other variables; scopes that limit
 * where a variable can be applied; code syntax per platform; modes picked per frame / page with Auto
 * inheritance. Layers bind properties to variables; every edit re-resolves the bound values.
 */
import type { BNode, BoardDoc, BPage, Paint } from './types';
import type { Draft } from './doc';

/** TIMING (ms) and EASING (an easing id, e.g. EASE_IN) are Figma's prototyping variable types */
export type VarType = 'COLOR' | 'FLOAT' | 'STRING' | 'BOOLEAN' | 'TIMING' | 'EASING';
export type ColorValue = { c: string; a: number };
export type Alias = { alias: string };
export type VarValue = ColorValue | number | string | boolean | Alias;

/** Figma's scopes, per type. 'ALL' = "Show in all supported properties". */
export const SCOPES: Record<VarType, { id: string; label: string }[]> = {
  COLOR: [
    { id: 'FRAME_FILL', label: 'Frame fill' },
    { id: 'SHAPE_FILL', label: 'Shape fill' },
    { id: 'TEXT_FILL', label: 'Text fill' },
    { id: 'STROKE_COLOR', label: 'Stroke' },
    { id: 'EFFECT_COLOR', label: 'Effects' },
  ],
  FLOAT: [
    { id: 'GAP', label: 'Gap (auto layout)' },
    { id: 'PADDING', label: 'Padding' },
    { id: 'CORNER_RADIUS', label: 'Corner radius' },
    { id: 'WIDTH_HEIGHT', label: 'Width and height' },
    { id: 'OPACITY', label: 'Layer opacity' },
    { id: 'STROKE_FLOAT', label: 'Stroke' },
    { id: 'EFFECT_FLOAT', label: 'Effects' },
    { id: 'FONT_SIZE', label: 'Font size' },
    { id: 'LINE_HEIGHT', label: 'Line height' },
    { id: 'LETTER_SPACING', label: 'Letter spacing' },
    { id: 'FONT_WEIGHT', label: 'Font weight' },
    { id: 'TEXT_CONTENT', label: 'Text content' },
  ],
  STRING: [
    { id: 'FONT_FAMILY', label: 'Font family' },
    { id: 'FONT_STYLE', label: 'Font weight or style' },
    { id: 'TEXT_CONTENT', label: 'Text content' },
  ],
  BOOLEAN: [],
  TIMING: [],
  EASING: [],
};

export interface Variable {
  id: string;
  collection: string;
  name: string; // "color/primary" — groups by slash
  type: VarType;
  values: Record<string, VarValue>; // modeId → value or alias
  description?: string;
  scopes: string[]; // ['ALL'] or a subset of SCOPES[type]
  codeSyntax?: { WEB?: string; ANDROID?: string; iOS?: string };
  hidden?: boolean; // hide from publishing
}

export interface VarCollection {
  id: string;
  name: string;
  modes: { id: string; name: string }[]; // first = default mode
}

export interface VarStore {
  collections: VarCollection[];
  vars: Variable[];
}

/** What a layer property binds to; the key says which property and so which scope applies. */
export type BindKey =
  | 'w'
  | 'h'
  | 'gap'
  | 'rowGap'
  | 'padT'
  | 'padR'
  | 'padB'
  | 'padL'
  | 'radius'
  | 'opacity'
  | 'strokeWeight'
  | 'fontSize'
  | 'lineHeight'
  | 'letterSpacing'
  | 'fontWeight'
  | 'fontFamily'
  | 'text'
  | 'visible';

export const KEY_SCOPE: Record<BindKey, { type: VarType[]; scope: string }> = {
  w: { type: ['FLOAT'], scope: 'WIDTH_HEIGHT' },
  h: { type: ['FLOAT'], scope: 'WIDTH_HEIGHT' },
  gap: { type: ['FLOAT'], scope: 'GAP' },
  rowGap: { type: ['FLOAT'], scope: 'GAP' },
  padT: { type: ['FLOAT'], scope: 'PADDING' },
  padR: { type: ['FLOAT'], scope: 'PADDING' },
  padB: { type: ['FLOAT'], scope: 'PADDING' },
  padL: { type: ['FLOAT'], scope: 'PADDING' },
  radius: { type: ['FLOAT'], scope: 'CORNER_RADIUS' },
  opacity: { type: ['FLOAT'], scope: 'OPACITY' },
  strokeWeight: { type: ['FLOAT'], scope: 'STROKE_FLOAT' },
  fontSize: { type: ['FLOAT'], scope: 'FONT_SIZE' },
  lineHeight: { type: ['FLOAT'], scope: 'LINE_HEIGHT' },
  letterSpacing: { type: ['FLOAT'], scope: 'LETTER_SPACING' },
  fontWeight: { type: ['FLOAT', 'STRING'], scope: 'FONT_WEIGHT' },
  fontFamily: { type: ['STRING'], scope: 'FONT_FAMILY' },
  text: { type: ['STRING', 'FLOAT'], scope: 'TEXT_CONTENT' },
  visible: { type: ['BOOLEAN'], scope: '' },
};

export const isAlias = (v: VarValue | undefined): v is Alias => !!v && typeof v === 'object' && 'alias' in v;
export const isColor = (v: VarValue | undefined): v is ColorValue => !!v && typeof v === 'object' && 'c' in v;

export const groupOf = (name: string) => (name.includes('/') ? name.slice(0, name.lastIndexOf('/')) : '');
export const leafOf = (name: string) => (name.includes('/') ? name.slice(name.lastIndexOf('/') + 1) : name);

/** Can this variable be offered for that property? (type + scope) */
export function fits(v: Variable, key: BindKey | 'fill' | 'stroke' | 'effect', node?: BNode): boolean {
  if (key === 'fill' || key === 'stroke' || key === 'effect') {
    if (v.type !== 'COLOR') return false;
    if (v.scopes.includes('ALL')) return true;
    if (key === 'stroke') return v.scopes.includes('STROKE_COLOR');
    if (key === 'effect') return v.scopes.includes('EFFECT_COLOR');
    if (node?.type === 'TEXT') return v.scopes.includes('TEXT_FILL');
    return v.scopes.includes(node && ['FRAME', 'COMPONENT', 'INSTANCE', 'SECTION', 'COMPONENT_SET'].includes(node.type) ? 'FRAME_FILL' : 'SHAPE_FILL');
  }
  const k = KEY_SCOPE[key];
  if (!k.type.includes(v.type)) return false;
  return v.type === 'BOOLEAN' || v.scopes.includes('ALL') || v.scopes.includes(k.scope);
}

/* ---------- resolving ---------- */

export type ModeCtx = Record<string, string>; // collectionId → modeId

/** The modes in effect for a layer: nearest explicit mode per collection, then the page, then each default. */
export function modeCtx(doc: BoardDoc, id: string | null, pageId?: string): ModeCtx {
  const chain: (BNode | BPage)[] = [];
  let cur: BNode | undefined = id ? doc.nodes[id] : undefined;
  let page = pageId;
  while (cur) {
    chain.push(cur);
    const p: BNode | undefined = doc.nodes[cur.parent];
    if (!p) page = cur.parent;
    cur = p;
  }
  const pg = doc.pages.find((p) => p.id === page);
  if (pg) chain.push(pg);
  const ctx: ModeCtx = {};
  for (let i = chain.length - 1; i >= 0; i--) Object.assign(ctx, chain[i].modes ?? {});
  return ctx;
}

export function resolveVar(store: VarStore, id: string, ctx: ModeCtx, depth = 0): Exclude<VarValue, Alias> | undefined {
  if (depth > 16) return undefined; // alias loop
  const v = store.vars.find((x) => x.id === id);
  if (!v) return undefined;
  const col = store.collections.find((c) => c.id === v.collection);
  if (!col) return undefined;
  const mode = ctx[col.id] && col.modes.some((m) => m.id === ctx[col.id]) ? ctx[col.id] : col.modes[0].id;
  const raw = v.values[mode] ?? v.values[col.modes[0].id];
  if (isAlias(raw)) return resolveVar(store, raw.alias, ctx, depth + 1);
  return raw;
}

const WEIGHTS: Record<string, number> = { thin: 100, extralight: 200, light: 300, regular: 400, normal: 400, medium: 500, semibold: 600, bold: 700, extrabold: 800, black: 900 };
const asWeight = (v: unknown) => (typeof v === 'number' ? v : WEIGHTS[String(v).toLowerCase().replace(/[\s-]/g, '')] ?? (parseInt(String(v)) || 400));

/** Push bound variable values onto every layer (runs after every edit). */
export function applyVariables(d: Draft) {
  const store = d.doc.variables;
  if (!store || !store.vars.length) return;
  const visit = (nid: string, inherited: ModeCtx) => {
    const n = d.get(nid);
    if (!n) return;
    const ctx = n.modes ? { ...inherited, ...n.modes } : inherited;
    const patch: Partial<BNode> = {};
    const val = (id: string) => resolveVar(store, id, ctx);
    // colours on fills, strokes and shadows
    const paints = (ps: Paint[]) => {
      let changed = false;
      const out = ps.map((p) => {
        // a gradient's stops bound to colour variables (Figma binds each stop on its own)
        if (p.type === 'LINEAR' && p.stops?.some((s) => s.var)) {
          let moved = false;
          const stops = p.stops.map((s) => {
            const v = s.var ? val(s.var) : undefined;
            if (!s.var || !isColor(v) || (s.color === v.c && s.opacity === v.a)) return s;
            moved = true;
            return { ...s, color: v.c, opacity: v.a };
          });
          if (!moved) return p;
          changed = true;
          return { ...p, stops };
        }
        if (!p.var) return p;
        const v = val(p.var);
        if (!isColor(v)) return p;
        if (p.color === v.c && p.opacity === v.a && p.type === 'SOLID') return p;
        changed = true;
        return { ...p, type: 'SOLID' as const, color: v.c, opacity: v.a };
      });
      return changed ? out : null;
    };
    const f = paints(n.fills);
    if (f) patch.fills = f;
    const s = paints(n.strokes);
    if (s) patch.strokes = s;
    if (n.effects.some((e) => e.colorVar)) {
      let changed = false;
      const effects = n.effects.map((e) => {
        if (!e.colorVar) return e;
        const v = val(e.colorVar);
        if (!isColor(v) || (e.color === v.c && e.opacity === v.a)) return e;
        changed = true;
        return { ...e, color: v.c, opacity: v.a };
      });
      if (changed) patch.effects = effects;
    }
    // numbers, strings, booleans
    for (const [key, vid] of Object.entries(n.vars ?? {}) as [BindKey, string][]) {
      const v = val(vid);
      if (v === undefined || isColor(v)) continue;
      const num = typeof v === 'number' ? v : parseFloat(String(v));
      switch (key) {
        case 'w':
        case 'h':
          if (n[key] !== num && !isNaN(num)) {
            patch[key] = num;
            if (key === 'w' && n.sizeH === 'HUG') patch.sizeH = 'FIXED';
            if (key === 'h' && n.sizeV === 'HUG') patch.sizeV = 'FIXED';
          }
          break;
        case 'gap':
        case 'rowGap':
        case 'radius':
        case 'strokeWeight':
        case 'fontSize':
        case 'lineHeight':
        case 'letterSpacing':
          if (!isNaN(num) && n[key] !== num) (patch as Record<string, unknown>)[key] = num;
          if (key === 'radius' && n.radii) patch.radii = undefined;
          break;
        case 'opacity': {
          const o = Math.max(0, Math.min(100, num)) / 100;
          if (!isNaN(num) && n.opacity !== o) patch.opacity = o;
          break;
        }
        case 'padT':
        case 'padR':
        case 'padB':
        case 'padL': {
          const i = { padT: 0, padR: 1, padB: 2, padL: 3 }[key];
          const pad = (patch.pad ?? [...n.pad]) as BNode['pad'];
          if (!isNaN(num) && pad[i] !== num) {
            pad[i] = num;
            patch.pad = pad;
          }
          break;
        }
        case 'fontWeight': {
          const w = asWeight(v);
          if (n.fontWeight !== w) patch.fontWeight = w;
          break;
        }
        case 'fontFamily':
          if (n.fontFamily !== String(v)) patch.fontFamily = String(v);
          break;
        case 'text':
          if (n.text !== String(v)) patch.text = String(v);
          break;
        case 'visible':
          if (n.visible !== !!v) patch.visible = !!v;
          break;
      }
    }
    if (Object.keys(patch).length) Object.assign(d.mut(nid), patch);
    for (const c of d.get(nid)!.children) visit(c, ctx);
  };
  for (const p of d.doc.pages) for (const c of p.children) visit(c, p.modes ?? {});
}

/** Instances whose variant property follows a variable (Figma's "Apply variable" on a property): a boolean
 *  picks the On/Off-like value, a string picks the value by name. Runs before instances sync, so the switch
 *  shows the right variant in the same edit. */
export function applyVarProps(d: Draft) {
  const store = d.doc.variables;
  if (!store || !store.vars.length) return;
  const parse = (name: string) => Object.fromEntries(name.split(',').map((p) => p.split('=').map((s) => s.trim())).filter((p) => p.length === 2 && p[0])) as Record<string, string>;
  const truthy = (x: string) => /^(on|true|yes|enabled|active|checked)$/i.test(x);
  const falsy = (x: string) => /^(off|false|no|disabled|inactive|unchecked)$/i.test(x);
  for (const n of Object.values(d.doc.nodes)) {
    if (n.type !== 'INSTANCE' || !n.varProps || !n.componentId) continue;
    const main = d.get(n.componentId);
    const set = main && d.get(main.parent)?.type === 'COMPONENT_SET' ? d.get(main.parent)! : null;
    if (!main) continue;
    // boolean / text component properties bound to a variable (keyed by property id): the variable sets the value
    const defs = (set ?? main).props ?? [];
    for (const p of defs) {
      const vid = n.varProps[p.id];
      if (!vid || (p.type !== 'BOOLEAN' && p.type !== 'TEXT')) continue;
      const v = resolveVar(store, vid, modeCtx(d.doc, n.id));
      if (v === undefined || isColor(v)) continue;
      const val = p.type === 'BOOLEAN' ? (typeof v === 'boolean' ? v : !!v) : String(v);
      if (n.propValues?.[p.id] !== val) d.mut(n.id).propValues = { ...(d.get(n.id)!.propValues ?? {}), [p.id]: val };
    }
    if (!set) continue;
    const ctx = modeCtx(d.doc, n.id);
    const want = parse(main.name);
    for (const [prop, vid] of Object.entries(n.varProps)) {
      if (defs.some((p) => p.id === prop)) continue;
      const v = resolveVar(store, vid, ctx);
      if (v === undefined || isColor(v)) continue;
      const values = [...new Set(set.children.map((c) => parse(d.get(c)?.name ?? '')[prop]).filter(Boolean))];
      const pick = typeof v === 'boolean' ? values.find((x) => (v ? truthy(x) : falsy(x))) : values.find((x) => x.toLowerCase() === String(v).toLowerCase());
      if (pick) want[prop] = pick;
    }
    const match = set.children.find((c) => {
      const p = parse(d.get(c)?.name ?? '');
      return Object.entries(want).every(([k, v]) => p[k] === v);
    });
    if (match && match !== n.componentId) d.mut(n.id).componentId = match;
  }
}

/** Which binding a hand edit breaks: changing a bound value yourself detaches it, like Figma. */
export function unbindVars(n: BNode, patch: Partial<BNode>): Partial<BNode> {
  const extra: Partial<BNode> = {};
  for (const k of ['fills', 'strokes'] as const) {
    const next = patch[k];
    if (!next) continue;
    let touched = false;
    const fixed = next.map((p) => {
      const old = n[k].find((o) => o.id === p.id);
      if (p.var && old?.var === p.var && (p.color !== old.color || p.opacity !== old.opacity || p.type !== old.type)) {
        touched = true;
        const { var: _v, ...rest } = p;
        return rest;
      }
      return p;
    });
    if (touched) (extra as Record<string, unknown>)[k] = fixed;
  }
  if (n.vars && !('vars' in patch)) {
    const vars = { ...n.vars };
    const drop = (k: BindKey, changed: boolean) => {
      if (changed && vars[k]) delete vars[k];
    };
    drop('w', 'w' in patch && patch.w !== n.w);
    drop('h', 'h' in patch && patch.h !== n.h);
    for (const k of ['gap', 'rowGap', 'radius', 'strokeWeight', 'fontSize', 'lineHeight', 'letterSpacing', 'fontWeight', 'fontFamily', 'text', 'visible'] as const) drop(k, k in patch && patch[k] !== n[k]);
    drop('opacity', 'opacity' in patch && patch.opacity !== n.opacity);
    if (patch.pad) (['padT', 'padR', 'padB', 'padL'] as const).forEach((k, i) => drop(k, patch.pad![i] !== n.pad[i]));
    if ('radii' in patch && patch.radii) drop('radius', true);
    if (Object.keys(vars).length !== Object.keys(n.vars).length) extra.vars = Object.keys(vars).length ? vars : undefined;
  }
  return extra;
}

/* ---------- code syntax ---------- */

const kebab = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const cssVarName = (v: Variable) => v.codeSyntax?.WEB?.replace(/^var\((.+)\)$/, '$1') ?? `--${kebab(v.name)}`;
export const codeName = (v: Variable, platform: 'WEB' | 'ANDROID' | 'iOS') =>
  v.codeSyntax?.[platform] ?? (platform === 'WEB' ? `var(${cssVarName(v)})` : platform === 'iOS' ? v.name.split('/').map((p, i) => (i ? p[0].toUpperCase() + p.slice(1) : p)).join('').replace(/[^a-zA-Z0-9]/g, '') : v.name.replace(/[^a-zA-Z0-9]+(.)?/g, (_m, c: string) => (c ? c.toUpperCase() : '')));

export function formatValue(v: Exclude<VarValue, Alias>): string {
  if (isColor(v)) return v.a < 1 ? `${v.c}${Math.round(v.a * 255).toString(16).padStart(2, '0')}` : v.c;
  return String(v);
}

/** :root (default modes) + a block per other mode, ready for CSS. */
export function cssForVariables(store: VarStore): string {
  const out: string[] = [];
  for (const col of store.collections) {
    // hidden-from-publishing still exports: aliases in other collections point at these
    const vars = store.vars.filter((v) => v.collection === col.id);
    if (!vars.length) continue;
    col.modes.forEach((m, i) => {
      const lines = vars.map((v) => {
        const raw = v.values[m.id];
        const val = isAlias(raw) ? `var(${cssVarName(store.vars.find((x) => x.id === raw.alias)!)})` : raw === undefined ? '' : typeof raw === 'number' ? (['GAP', 'PADDING', 'CORNER_RADIUS', 'WIDTH_HEIGHT', 'FONT_SIZE', 'LINE_HEIGHT', 'STROKE_FLOAT'].some((s) => v.scopes.includes(s)) ? `${raw}px` : String(raw)) : typeof raw === 'string' ? (v.scopes.includes('FONT_FAMILY') ? `'${raw}'` : JSON.stringify(raw)) : formatValue(raw as Exclude<VarValue, Alias>);
        return `  ${cssVarName(v)}: ${val};`;
      });
      const sel = i === 0 ? ':root' : `[data-${kebab(col.name)}="${kebab(m.name)}"]`;
      out.push(`/* ${col.name} · ${m.name}${i === 0 ? ' (default)' : ''} */\n${sel} {\n${lines.join('\n')}\n}`);
    });
  }
  return out.join('\n\n');
}

/* ---------- DTCG import / export ---------- */

export function exportMode(store: VarStore, colId: string, modeId: string): string {
  const root: Record<string, unknown> = {};
  for (const v of store.vars.filter((x) => x.collection === colId)) {
    const parts = v.name.split('/');
    let cur = root;
    for (const p of parts.slice(0, -1)) cur = (cur[p] ??= {}) as Record<string, unknown>;
    const raw = v.values[modeId];
    const target = isAlias(raw) ? store.vars.find((x) => x.id === raw.alias) : undefined;
    const $value = target ? `{${target.name.replace(/\//g, '.')}}` : isColor(raw) ? formatValue(raw) : typeof raw === 'number' && v.type === 'FLOAT' && !v.scopes.includes('OPACITY') ? `${raw}px` : raw;
    cur[parts[parts.length - 1]] = {
      $type: v.type === 'TIMING' ? 'duration' : v.type === 'EASING' ? 'string' : v.type === 'COLOR' ? 'color' : v.type === 'FLOAT' ? (v.scopes.includes('OPACITY') || v.scopes.includes('FONT_WEIGHT') ? 'number' : 'dimension') : v.type === 'STRING' ? (v.scopes.includes('FONT_FAMILY') ? 'fontFamily' : 'string') : 'number',
      $value: v.type === 'BOOLEAN' ? (raw ? 1 : 0) : v.type === 'TIMING' && typeof raw === 'number' ? `${raw}ms` : $value,
      ...(v.description ? { $description: v.description } : {}),
      ...(v.type === 'BOOLEAN' ? { $extensions: { 'com.figma.type': 'boolean' } } : {}),
    };
  }
  return JSON.stringify(root, null, 2);
}

/** Import one DTCG file as a mode of a collection: matching names update, new names are added. */
export function importMode(store: VarStore, colId: string, modeId: string, json: string, uid: () => string): { added: number; updated: number } {
  const data = JSON.parse(json);
  let added = 0;
  let updated = 0;
  const tokens: { name: string; type: string; value: unknown; ext?: Record<string, unknown> }[] = [];
  const walk = (o: Record<string, unknown>, path: string[]) => {
    if (o && typeof o === 'object' && '$value' in o) {
      tokens.push({ name: path.join('/'), type: String(o.$type ?? ''), value: o.$value, ext: o.$extensions as Record<string, unknown> });
      return;
    }
    for (const [k, v] of Object.entries(o ?? {})) if (!k.startsWith('$') && v && typeof v === 'object') walk(v as Record<string, unknown>, [...path, k]);
  };
  walk(data, []);
  for (const t of tokens) {
    const type: VarType = t.ext?.['com.figma.type'] === 'boolean' ? 'BOOLEAN' : t.type === 'color' ? 'COLOR' : t.type === 'dimension' || t.type === 'number' || t.type === 'duration' ? 'FLOAT' : 'STRING';
    let value: VarValue;
    if (typeof t.value === 'string' && /^\{.+\}$/.test(t.value)) {
      const ref = t.value.slice(1, -1).replace(/\./g, '/');
      const target = store.vars.find((v) => v.name === ref);
      if (!target) continue;
      value = { alias: target.id };
    } else if (type === 'COLOR') {
      const s = String(t.value);
      value = { c: `#${s.replace('#', '').slice(0, 6)}`.toUpperCase(), a: s.replace('#', '').length === 8 ? parseInt(s.replace('#', '').slice(6), 16) / 255 : 1 };
    } else if (type === 'FLOAT') value = parseFloat(String(t.value));
    else if (type === 'BOOLEAN') value = Number(t.value) !== 0;
    else value = String(t.value);
    const existing = store.vars.find((v) => v.collection === colId && v.name === t.name);
    if (existing && existing.type === type) {
      existing.values[modeId] = value;
      updated++;
    } else if (!existing) {
      store.vars.push({ id: uid(), collection: colId, name: t.name, type, values: { [modeId]: value }, scopes: ['ALL'] });
      added++;
    }
  }
  return { added, updated };
}
