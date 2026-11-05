/** Dark versions and code export — pure functions over the board model. */
import { gradientCss } from './render';
import { descendants, duplicate, type Draft } from './doc';
import { cssForVariables, cssVarName } from './vars';

const kebabCase = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
import type { BNode, BoardDoc, Paint } from './types';

/* ---------- colour maths ---------- */

export function hexToHsl(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const hue = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [hue * 60, s, l];
}

export function hslToHex(h: number, s: number, l: number): string {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const to = (v: number) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0');
  return `#${to(f(0))}${to(f(8))}${to(f(4))}`.toUpperCase();
}

/**
 * Light → dark, the way a designer does it by hand: surfaces flip to near-black (never pure black),
 * text and icons flip to near-white, brand colours keep their hue and get lighter so they still read.
 */
export function darkColor(hex: string, role: 'surface' | 'content'): string {
  const [h, s, l] = hexToHsl(hex);
  if (s < 0.18) {
    // neutrals
    return role === 'surface' ? hslToHex(h, s * 0.5, 0.075 + (1 - l) * 0.8) : hslToHex(h, s * 0.5, Math.min(0.93, Math.max(0.12, 1 - l)));
  }
  if (role === 'surface') {
    // pale tints become deep tinted surfaces; vivid brand colours (buttons, badges) stay as they are
    if (l > 0.85) return hslToHex(h, s * 0.55, 0.16);
    if (l > 0.7 && s < 0.6) return hslToHex(h, s * 0.6, 0.24);
    return hex.toUpperCase();
  }
  // very dark tinted ink (navy body text) is text, not a brand colour: flip it to a light tint
  if (l < 0.3) return hslToHex(h, Math.min(s, 0.35), 0.9);
  // accents and coloured text: lift dark ones so they read on a dark surface
  return l < 0.55 ? hslToHex(h, Math.min(1, s * 1.05), Math.min(0.72, l + 0.22)) : hex.toUpperCase();
}

function roleOf(n: BNode): 'surface' | 'content' {
  if (n.type === 'TEXT' || n.svg || n.type === 'VECTOR' || n.type === 'LINE' || n.type === 'ARROW') return 'content';
  if ((n.type === 'ELLIPSE' || n.type === 'RECTANGLE' || n.type === 'POLYGON' || n.type === 'STAR') && Math.max(n.w, n.h) <= 24) return 'content';
  return 'surface';
}

/** Is the nearest solid fill behind this layer a vivid colour that the dark version leaves alone? */
function onColour(d: Draft, id: string): boolean {
  let cur = d.get(d.get(id)!.parent);
  while (cur) {
    const f = cur.fills.filter((p) => p.visible && p.type === 'SOLID' && p.opacity > 0.5).slice(-1)[0];
    if (f) {
      const [, s, l] = hexToHsl(f.color);
      return s >= 0.18 && darkColor(f.color, 'surface') === f.color.toUpperCase() && l > 0.2;
    }
    cur = d.get(cur.parent);
  }
  return false;
}

const mapPaints = (ps: Paint[], role: 'surface' | 'content') => ps.map((p) => (p.type === 'IMAGE' || p.var ? p : { ...p, color: darkColor(p.color, role), ...(p.to ? { to: darkColor(p.to, role) } : {}) }));

/** Duplicate frames beside themselves and recolour the copies for dark mode. Returns the new ids. */
export function makeDark(d: Draft, ids: string[]): string[] {
  const out: string[] = [];
  for (const id of ids) {
    const n = d.get(id);
    if (!n) continue;
    const [copy] = duplicate(d, [id], { x: n.w + 80, y: 0 });
    const c = d.mut(copy);
    c.name = `${n.name} · Dark`;
    // colours bound to variables switch through any collection's "Dark" mode; the rest are mapped below
    for (const col of d.doc.variables?.collections ?? []) {
      const darkMode = col.modes.find((m) => /dark/i.test(m.name));
      if (darkMode) c.modes = { ...(c.modes ?? {}), [col.id]: darkMode.id };
    }
    for (const x of [copy, ...descendants(d.doc, copy)]) {
      const m = d.mut(x);
      const role = roleOf(m);
      // text and icons sitting on a coloured surface (a purple button) keep their colour: the surface keeps its own
      if (role === 'content' && onColour(d, x)) {
        m.effects = m.effects.map((e) => (e.type.includes('SHADOW') ? { ...e, opacity: Math.min(0.6, e.opacity * 1.8) } : e));
        continue;
      }
      m.fills = mapPaints(m.fills, role);
      // artwork with its own colours (logos, imported icons): flip only the neutrals, keep brand colours
      if (m.svg) m.svg = m.svg.replace(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi, (hex) => {
        const full = hex.length === 4 ? `#${hex.slice(1).split('').map((c) => c + c).join('')}` : hex;
        return hexToHsl(full)[1] < 0.18 ? darkColor(full, 'content') : hex;
      }).replace(/(fill|stroke)="(white|black)"/gi, (_m, a: string, c: string) => `${a}="${c.toLowerCase() === 'white' ? '#1F1F1F' : '#EDEDED'}"`);
      // strokes are mostly hairline borders and dividers: treat them as surfaces so they stay subtle
      m.strokes = mapPaints(m.strokes, m.type === 'TEXT' || m.svg ? 'content' : 'surface');
      m.effects = m.effects.map((e) => (e.type.includes('SHADOW') ? { ...e, opacity: Math.min(0.6, e.opacity * 1.8) } : e));
    }
    out.push(copy);
  }
  return out;
}

/* ---------- code export ---------- */

const slug = (s: string, used: Map<string, number>) => {
  let b = s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32) || 'layer';
  if (/^\d/.test(b)) b = `l-${b}`;
  const n = used.get(b) ?? 0;
  used.set(b, n + 1);
  return n ? `${b}-${n + 1}` : b;
};
const px = (v: number) => `${Math.round(v * 100) / 100}px`;
const rgba = (hex: string, a: number) => {
  if (a >= 1) return hex.toLowerCase();
  const h = hex.replace('#', '');
  return `rgba(${parseInt(h.slice(0, 2), 16)}, ${parseInt(h.slice(2, 4), 16)}, ${parseInt(h.slice(4, 6), 16)}, ${Math.round(a * 100) / 100})`;
};
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

interface Out {
  css: string[];
  rules: Map<string, Record<string, string>>;
}

function styleFor(doc: BoardDoc, n: BNode, parent: BNode | null, root: boolean): Record<string, string> {
  const s: Record<string, string> = {};
  const inFlow = !!parent && parent.layout !== 'NONE' && !n.absolute;
  if (root) {
    s.position = 'relative';
  } else if (!inFlow) {
    s.position = 'absolute';
    s.left = px(n.x);
    s.top = px(n.y);
  } else if (parent?.layout === 'GRID') {
    /* grid cells place themselves */
  }
  const hz = parent?.layout === 'H';
  // width
  if (n.sizeH === 'HUG' && (n.type === 'TEXT' || n.layout !== 'NONE')) s.width = 'max-content';
  else if (n.sizeH === 'FILL' && inFlow) {
    if (hz) s.flex = '1 1 0';
    else s['align-self'] = 'stretch';
  } else s.width = px(n.w);
  // height
  if (n.type === 'LINE' || n.type === 'ARROW') s.height = '0';
  else if (n.sizeV === 'HUG' && (n.type === 'TEXT' || n.layout !== 'NONE')) {
    /* height follows content */
  } else if (n.sizeV === 'FILL' && inFlow) {
    if (!hz && parent?.layout === 'V') s.flex = '1 1 0';
    else s['align-self'] = 'stretch';
  } else s.height = px(n.h);
  // layout
  if (n.layout === 'H' || n.layout === 'V') {
    s.display = 'flex';
    s['flex-direction'] = n.layout === 'H' ? 'row' : 'column';
    if (n.wrap) s['flex-wrap'] = 'wrap';
    const map = { MIN: 'flex-start', CENTER: 'center', MAX: 'flex-end', SPACE_BETWEEN: 'space-between', BASELINE: 'baseline' } as const;
    s['justify-content'] = map[n.mainAlign];
    s['align-items'] = map[n.crossAlign];
    if (n.mainAlign !== 'SPACE_BETWEEN' && n.gap) s.gap = px(n.gap);
  }
  if (n.layout === 'GRID') {
    s.display = 'grid';
    s['grid-template-columns'] = `repeat(${n.gridCols ?? 2}, minmax(0, 1fr))`;
    s.gap = `${px(n.rowGap ?? n.gap)} ${px(n.gap)}`;
  }
  if (n.layout !== 'NONE' && n.pad.some(Boolean)) s.padding = n.pad.map(px).join(' ');
  if (n.layout !== 'NONE' || isBoxy(n)) s['box-sizing'] = 'border-box';
  // paint
  const fills = n.fills.filter((f) => f.visible);
  if (n.type === 'TEXT') {
    const f = fills.slice(-1)[0];
    if (f) s.color = rgba(f.color, f.opacity);
    s['font-family'] = `'${n.fontFamily ?? 'Inter'}', system-ui, sans-serif`;
    s['font-size'] = px(n.fontSize ?? 16);
    s['font-weight'] = String(n.fontWeight ?? 400);
    if (n.italic) s['font-style'] = 'italic';
    if (n.lineHeight) s['line-height'] = px(n.lineHeight);
    if (n.letterSpacing) s['letter-spacing'] = `${(n.letterSpacing / 100).toFixed(3)}em`;
    if (n.textAlign && n.textAlign !== 'LEFT') s['text-align'] = n.textAlign.toLowerCase();
    if (n.textCase === 'UPPER') s['text-transform'] = 'uppercase';
    if (n.underline || n.strike) s['text-decoration'] = [n.underline && 'underline', n.strike && 'line-through'].filter(Boolean).join(' ');
    s.margin = '0';
    s['white-space'] = n.sizeH === 'HUG' ? 'pre' : 'pre-wrap';
  } else if (!n.svg && !['VECTOR', 'POLYGON', 'STAR', 'LINE', 'ARROW'].includes(n.type) && fills.length) {
    const layers = [...fills].reverse().map((f) =>
      f.type === 'IMAGE' ? `url("${f.src}") center / ${f.fit === 'FIT' ? 'contain' : 'cover'} no-repeat` : f.type === 'LINEAR' ? gradientCss(f, n.w, n.h) : f.type === 'PATTERN' || f.type === 'VIDEO' ? 'none' : rgba(f.color, f.opacity),
    );
    s.background = layers.length === 1 && !layers[0].includes('(') ? layers[0] : layers.join(', ');
  }
  if (n.svg) {
    const f = fills.slice(-1)[0];
    if (f) s.color = rgba(f.color, f.opacity);
  }
  const st = n.strokes.filter((f) => f.visible).slice(-1)[0];
  if (st && n.type === 'LINE') s['border-top'] = `${px(n.strokeWeight)} solid ${rgba(st.color, st.opacity)}`;
  else if (st && isBoxy(n)) {
    if (n.strokeAlign === 'INSIDE') s.border = `${px(n.strokeWeight)} solid ${rgba(st.color, st.opacity)}`;
    else s.outline = `${px(n.strokeWeight)} solid ${rgba(st.color, st.opacity)}`;
  }
  if (n.type === 'ELLIPSE') s['border-radius'] = '50%';
  else if (n.radii) s['border-radius'] = n.radii.map(px).join(' ');
  else if (n.radius) s['border-radius'] = px(n.radius);
  const shadows = n.effects.filter((e) => e.visible && e.type.includes('SHADOW')).map((e) => `${e.type === 'INNER_SHADOW' ? 'inset ' : ''}${px(e.x)} ${px(e.y)} ${px(e.blur)} ${px(e.spread)} ${rgba(e.color, e.opacity)}`);
  if (shadows.length) s['box-shadow'] = shadows.join(', ');
  const blur = n.effects.find((e) => e.visible && e.type === 'LAYER_BLUR');
  if (blur) s.filter = `blur(${px(blur.blur)})`;
  const bg = n.effects.find((e) => e.visible && e.type === 'BACKGROUND_BLUR');
  if (bg) s['backdrop-filter'] = `blur(${px(bg.blur)})`;
  if (n.opacity !== 1) s.opacity = String(Math.round(n.opacity * 100) / 100);
  if (n.clip && n.children.length) s.overflow = 'hidden';
  const tr = [n.rotation && `rotate(${n.rotation}deg)`, n.flipX && 'scaleX(-1)', n.flipY && 'scaleY(-1)'].filter(Boolean);
  if (tr.length) s.transform = tr.join(' ');
  if (n.blend) s['mix-blend-mode'] = n.blend;
  if (!n.visible) s.display = 'none';
  // values bound to variables export as CSS custom properties
  const store = doc.variables;
  if (store) {
    const ref = (id?: string) => {
      const v = id ? store.vars.find((x) => x.id === id) : undefined;
      return v ? `var(${cssVarName(v)})` : undefined;
    };
    const fill = n.fills.filter((f) => f.visible).slice(-1)[0];
    if (fill?.var && fills.length === 1) {
      if (n.type === 'TEXT') s.color = ref(fill.var) ?? s.color;
      else if (!n.svg && isBoxy(n)) s.background = ref(fill.var) ?? s.background;
      else if (n.svg) s.color = ref(fill.var) ?? s.color;
    }
    const stroke = n.strokes.filter((f) => f.visible).slice(-1)[0];
    if (stroke?.var && s.border) s.border = s.border.replace(/(#[0-9a-f]{3,8}|rgba?\([^)]*\))$/i, ref(stroke.var)!);
    const b = n.vars ?? {};
    if (b.gap && s.gap && n.layout !== 'GRID') s.gap = ref(b.gap)!;
    if ((b.padT || b.padR || b.padB || b.padL) && s.padding) s.padding = (['padT', 'padR', 'padB', 'padL'] as const).map((k, i) => ref(b[k]) ?? px(n.pad[i])).join(' ');
    if (b.radius && s['border-radius']) s['border-radius'] = ref(b.radius)!;
    if (b.fontSize) s['font-size'] = ref(b.fontSize)!;
    if (b.lineHeight) s['line-height'] = ref(b.lineHeight)!;
    if (b.fontFamily) s['font-family'] = ref(b.fontFamily)!;
    if (b.w && s.width && s.width.endsWith('px')) s.width = ref(b.w)!;
    if (b.h && s.height && s.height.endsWith('px')) s.height = ref(b.h)!;
  }
  return s;
}

const isBoxy = (n: BNode) => !['TEXT', 'VECTOR', 'POLYGON', 'STAR', 'LINE', 'ARROW'].includes(n.type) && !n.svg;

function vectorSvg(n: BNode): string {
  const f = n.fills.filter((p) => p.visible).slice(-1)[0];
  const s = n.strokes.filter((p) => p.visible).slice(-1)[0];
  const attrs = `fill="${f ? rgba(f.color, f.opacity) : 'none'}" stroke="${s ? rgba(s.color, s.opacity) : 'none'}" stroke-width="${s ? n.strokeWeight : 0}"`;
  // the icon's own width/height come off the root first, so the export carries exactly one of each
  if (n.svg) return n.svg.replace(/<svg\b([^>]*)>/, (_m, attrs: string) => `<svg width="100%" height="100%"${attrs.replace(/\s(width|height)="[^"]*"/g, '')}>`);
  if (n.type === 'VECTOR') {
    const [vw, vh] = n.viewBox ?? [n.w, n.h];
    return `<svg width="100%" height="100%" viewBox="0 0 ${vw} ${vh}" preserveAspectRatio="none" style="overflow:visible"><path d="${n.path ?? ''}" ${attrs} vector-effect="non-scaling-stroke"/></svg>`;
  }
  const cx = n.w / 2;
  const cy = n.h / 2;
  const count = Math.max(3, n.points ?? 3);
  const steps = n.type === 'STAR' ? count * 2 : count;
  const pts: string[] = [];
  for (let i = 0; i < steps; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / steps;
    const k = n.type === 'STAR' && i % 2 ? (n.innerRadius ?? 0.38) : 1;
    pts.push(`${(cx + Math.cos(a) * cx * k).toFixed(2)},${(cy + Math.sin(a) * cy * k).toFixed(2)}`);
  }
  return `<svg width="100%" height="100%" viewBox="0 0 ${n.w} ${n.h}"><polygon points="${pts.join(' ')}" ${attrs}/></svg>`;
}

interface Built {
  html: string;
  css: string;
  jsx: string;
}

/** A frame as clean HTML + CSS (flexbox for auto layout, CSS grid for grids) and as a React component. */
export function exportCode(doc: BoardDoc, id: string): Built {
  const used = new Map<string, number>();
  const rules: [string, Record<string, string>][] = [];
  const walkHtml = (nid: string, parent: BNode | null, depth: number): { html: string; jsx: string } => {
    const n = doc.nodes[nid];
    const cls = slug(n.name, used);
    const style = styleFor(doc, n, parent, depth === 0);
    rules.push([cls, style]);
    const pad = '  '.repeat(depth);
    const jsxStyle = `{${JSON.stringify(Object.fromEntries(Object.entries(style).map(([k, v]) => [k.replace(/-([a-z])/g, (_m, c: string) => c.toUpperCase()), v])))}}`.replace(/"([a-zA-Z]+)":/g, '$1: ');
    // a frame set to a variable mode carries it as a data attribute (matches the mode blocks in the CSS)
    const modeAttr = Object.entries(n.modes ?? {})
      .map(([c, m]) => {
        const col = doc.variables?.collections.find((x) => x.id === c);
        const mode = col?.modes.find((x) => x.id === m);
        return col && mode ? ` data-${kebabCase(col.name)}="${kebabCase(mode.name)}"` : '';
      })
      .join('');
    if (n.type === 'TEXT') {
      const text = esc(n.text ?? '');
      return { html: `${pad}<p class="${cls}"${modeAttr}>${text}</p>`, jsx: `${pad}<p style=${jsxStyle}>${text.replace(/\n/g, '{"\\n"}')}</p>` };
    }
    if (n.svg || ['VECTOR', 'POLYGON', 'STAR'].includes(n.type)) {
      const svg = vectorSvg(n);
      return { html: `${pad}<div class="${cls}">${svg}</div>`, jsx: `${pad}<div style=${jsxStyle} dangerouslySetInnerHTML={{ __html: ${JSON.stringify(svg)} }} />` };
    }
    const kids = n.children.filter((c) => doc.nodes[c]).map((c) => walkHtml(c, n, depth + 1));
    if (!kids.length) return { html: `${pad}<div class="${cls}"${modeAttr}></div>`, jsx: `${pad}<div style=${jsxStyle} />` };
    return {
      html: `${pad}<div class="${cls}"${modeAttr}>\n${kids.map((k) => k.html).join('\n')}\n${pad}</div>`,
      jsx: `${pad}<div style=${jsxStyle}>\n${kids.map((k) => k.jsx).join('\n')}\n${pad}</div>`,
    };
  };
  const out = walkHtml(id, null, 0);
  const css = rules.map(([c, s]) => `.${c} {\n${Object.entries(s).map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}`).join('\n\n');
  const name = doc.nodes[id].name.replace(/[^a-zA-Z0-9]+(.)?/g, (_m, c: string) => (c ? c.toUpperCase() : '')).replace(/^./, (c) => c.toUpperCase()).replace(/^(\d)/, 'Screen$1') || 'Screen';
  const fonts = [...new Set(Object.values(doc.nodes).filter((n) => n.type === 'TEXT').map((n) => n.fontFamily ?? 'Inter'))];
  const fontLink = fonts.filter((f) => !/system|Helvetica|Arial|Georgia|Times/.test(f)).map((f) => `family=${f.replace(/ /g, '+')}:wght@300..800`).join('&');
  const head = fontLink ? `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fontLink}&display=swap" />\n` : '';
  return {
    html: `${head}<style>\n${doc.variables?.vars.length ? `${cssForVariables(doc.variables)}\n\n` : ''}${css}\n</style>\n\n${out.html}`,
    css: doc.variables?.vars.length ? `${cssForVariables(doc.variables)}\n\n${css}` : css,
    jsx: `export function ${name}() {\n  return (\n${out.jsx
      .split('\n')
      .map((l) => `    ${l}`)
      .join('\n')}\n  );\n}\n`,
  };
}
