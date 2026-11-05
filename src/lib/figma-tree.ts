/**
 * Turns a rendered component into a Figma layer tree with real auto layout.
 * Flex and grid containers become auto-layout frames (direction, gap, padding, alignment, wrap),
 * children get Fill / Hug / Fixed sizing from how the browser laid them out, text becomes text
 * layers with styled runs, and SVG icons stay vectors. The Playbook Figma plugin builds the tree.
 */

type RGBA = { r: number; g: number; b: number; a: number };
/** Figma's paint transform (layer-normalised → paint space) */
export type PaintMatrix = { m00: number; m01: number; m02: number; m10: number; m11: number; m12: number };
export type Paint = (
  | { type: 'SOLID'; color: RGBA }
  | { type: 'GRADIENT_LINEAR' | 'GRADIENT_RADIAL' | 'GRADIENT_ANGULAR' | 'GRADIENT_DIAMOND'; angle: number; stops: { pos: number; color: RGBA }[]; cx?: number; cy?: number; rx?: number; ry?: number; paintOpacity?: number; /** exact handles, when the gradient was placed on the canvas */ transform?: PaintMatrix }
  /** a raster image (data: or same-origin URL); embedded into the Figma paste. CROP is Figma's STRETCH with `transform`;
   *  TILE uses `scale`; `rotation` is the image's own 90° turns; `filters` Figma's image adjustments (-1…1) */
  | { type: 'IMAGE'; src: string; fit: 'FILL' | 'FIT' | 'CROP' | 'TILE'; opacity?: number; transform?: PaintMatrix; scale?: number; rotation?: number; filters?: Record<string, number> }
) & { /** per-paint blend mode, CSS name */ blend?: string };
export interface Effect {
  type: 'DROP_SHADOW' | 'INNER_SHADOW' | 'BACKGROUND_BLUR' | 'LAYER_BLUR' | 'NOISE' | 'TEXTURE' | 'GLASS';
  color?: RGBA;
  x?: number;
  y?: number;
  blur: number;
  spread?: number;
  /** NOISE grain size; GLASS refraction 0–1 */
  size?: number;
  /** NOISE amount / GLASS strength 0–1 */
  amount?: number;
  /** blurs: Figma's progressive blur, from `startBlur` at `startOffset` to `blur` at `endOffset` (fractions of the box) */
  progressive?: { startBlur: number; startOffset: { x: number; y: number }; endOffset: { x: number; y: number } };
  /** the effect's own blend mode, CSS name */
  blend?: string;
  /** NOISE: Figma's noise type, Duo's second colour, size Y */
  noiseType?: 'MONOTONE' | 'DUOTONE' | 'MULTITONE';
  color2?: RGBA;
  sizeY?: number;
  /** TEXTURE: kept inside the layer's shape */
  clip?: boolean;
}
/** A frame's stroke settings beyond paint and weight (Figma's stroke settings and individual strokes). */
export interface StrokeSpec {
  align?: 'INSIDE' | 'CENTER' | 'OUTSIDE';
  /** individual weights t r b l */
  sides?: [number, number, number, number];
  dashes?: number[];
  cap?: 'NONE' | 'ROUND' | 'SQUARE';
  join?: 'MITER' | 'BEVEL' | 'ROUND';
  /** SVG / Figma miter limit (ratio) */
  miterLimit?: number;
  dynamic?: { frequency: number; wiggle: number; smoothen: number };
  /** the Board's own stroke settings Figma has no plain field for (width profile, brush), carried in plugin data */
  form?: Record<string, unknown>;
}
type Sizing = 'FIXED' | 'HUG' | 'FILL';
interface Base {
  name: string;
  w: number;
  h: number;
  x: number;
  y: number;
  /** Absolutely positioned inside an auto-layout parent. */
  abs?: boolean;
  sizeH: Sizing;
  sizeV: Sizing;
  opacity?: number;
  /** Board layer id (stable key for components, instances and their mirrored layers) */
  bid?: string;
  /** a hidden layer travels hidden, as Figma's own copy does */
  hidden?: boolean;
  /** inside an instance: the main component's layer this one mirrors, and which props differ from it */
  mainRef?: string;
  overrides?: string[];
  /** prototype: reactions, overlay / scroll settings, and a flow starting here (the Board's model, carried as-is) */
  reactions?: import('../board/types').Reaction[];
  overlay?: import('../board/types').OverlaySettings;
  overflow?: 'NONE' | 'HORIZONTAL' | 'VERTICAL' | 'BOTH';
  flow?: string;
  /** Figma's min / max sizes, and the Board's own layout extras (align-self, shrink, word breaking) */
  minW?: number;
  maxW?: number;
  minH?: number;
  maxH?: number;
  alignSelf?: 'MIN' | 'CENTER' | 'MAX';
  shrink?: boolean;
  keepWords?: boolean;
  margin?: [number, number, number, number];
  anchorX?: 'CENTER' | 'MAX';
  pct?: { w?: number; h?: number };
  baselineShift?: number;
  /** Figma constraints of a child in a frame without auto layout */
  constraints?: { h: 'MIN' | 'MAX' | 'CENTER' | 'STRETCH' | 'SCALE'; v: 'MIN' | 'MAX' | 'CENTER' | 'STRETCH' | 'SCALE' };
  scrollBehavior?: 'FIXED' | 'STICKY';
  /** TEXT: tabular figures */
  tnum?: boolean;
  /** layer blend mode, CSS names as the Board stores them ('pass-through' for frames that don't isolate) */
  blend?: string;
  /** the Board's own effects when some have no Figma equivalent (a beautiful shadow pastes as its layers); restored on the way back */
  fx?: import('../board/types').Effect[];
  /** this layer masks the siblings above it */
  mask?: boolean;
  maskType?: 'ALPHA' | 'VECTOR' | 'LUMINANCE';
  /** component properties: definitions (on a main or set), bindings (on a layer inside a main), values (on an instance) */
  props?: import('../board/types').ComponentProp[];
  propRefs?: { visible?: string; text?: string; swap?: string; slot?: string };
  propValues?: Record<string, boolean | string>;
}
export interface FrameNode extends Base {
  t: 'frame';
  layout: 'H' | 'V' | 'NONE';
  wrap?: boolean;
  gap: number;
  crossGap?: number;
  pad: [number, number, number, number];
  main: 'MIN' | 'CENTER' | 'MAX' | 'SPACE_BETWEEN';
  cross: 'MIN' | 'CENTER' | 'MAX' | 'BASELINE';
  fills: Paint[];
  strokes: Paint[];
  strokeW: number;
  stroke?: StrokeSpec;
  radius: [number, number, number, number];
  effects: Effect[];
  clip: boolean;
  /** CSS clip-path: path(…) in element-local px; becomes a vector mask in Figma. */
  clipPathD?: string;
  children: TreeNode[];
  /** a component, a component set (variants as children) or an instance (ref = its component's bid) */
  kind?: 'COMPONENT' | 'COMPONENT_SET' | 'INSTANCE';
  ref?: string;
}
export interface TextRun {
  text: string;
  size: number;
  weight: number;
  italic: boolean;
  color: RGBA;
  underline: boolean;
  strike: boolean;
}
export interface TextNode extends Base {
  t: 'text';
  runs: TextRun[];
  family: string;
  line: number | null;
  tracking: number;
  align: 'LEFT' | 'CENTER' | 'RIGHT';
  upper: boolean;
  truncate: boolean;
}
export interface SvgNode extends Base {
  t: 'svg';
  svg: string;
  /** Corner radii of the svg element itself (it clips to them in the browser). */
  radius?: [number, number, number, number];
  /** CSS clip-path: path(…) in element-local px; becomes a vector mask in Figma. */
  clipPathD?: string;
}
export type TreeNode = FrameNode | TextNode | SvgNode;
export interface FigmaPayload {
  kind: 'playbook-figma';
  version: 1;
  name: string;
  platform: string;
  root: TreeNode;
  /** main components of instances in the root that live elsewhere: they travel along, hidden, so the paste can link to them */
  mains?: FrameNode[];
}

export const FIGMA_PREFIX = 'PLAYBOOK_FIGMA:';
const MAX_NODES = 1500;

/* ---------- small parsers ---------- */

const n = (v: string) => parseFloat(v) || 0;
const r1 = (v: number) => Math.round(v * 10) / 10;

function rgba(c: string): RGBA | null {
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const p = m[1].split(/[\s,/]+/).filter(Boolean).map((x) => (x.endsWith('%') ? (parseFloat(x) / 100) * 255 : parseFloat(x)));
  const a = p[3] === undefined ? 1 : m[1].includes('%') && p[3] > 1 ? p[3] / 255 : p[3];
  if (a < 0.01) return null;
  return { r: p[0] / 255, g: p[1] / 255, b: p[2] / 255, a };
}

/** Splits a CSS list on top-level commas (not the ones inside rgb() or gradients). */
function splitTop(s: string): string[] {
  const out: string[] = [];
  let depth = 0,
    cur = '';
  for (const ch of s) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) {
      out.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function gradients(bg: string): Paint[] {
  const out: Paint[] = [];
  for (const part of splitTop(bg)) {
    const m = part.match(/^(repeating-)?(linear|radial)-gradient\((.*)\)$/s);
    if (!m) continue;
    const args = splitTop(m[3]);
    let angle = 180;
    if (m[2] === 'linear' && args[0] && !args[0].includes('rgb')) {
      const a = args.shift()!;
      const deg = a.match(/(-?[\d.]+)deg/);
      if (deg) angle = parseFloat(deg[1]);
      else if (a.startsWith('to ')) angle = { 'to top': 0, 'to right': 90, 'to bottom': 180, 'to left': 270, 'to top right': 45, 'to bottom right': 135, 'to bottom left': 225, 'to top left': 315 }[a] ?? 180;
    }
    let radial: { cx: number; cy: number; rx: number; ry: number } | undefined;
    if (m[2] === 'radial' && args[0] && !args[0].startsWith('rgb')) {
      // e.g. "130% 90% at 15% 0%" or "ellipse at 50% 38%"
      const pre = args.shift()!;
      const at = pre.match(/at\s+([\d.]+)%\s+([\d.]+)%/);
      const size = pre.match(/^([\d.]+)%\s+([\d.]+)%/);
      radial = {
        cx: at ? parseFloat(at[1]) / 100 : 0.5,
        cy: at ? parseFloat(at[2]) / 100 : 0.5,
        rx: size ? parseFloat(size[1]) / 100 : 0.7,
        ry: size ? parseFloat(size[2]) / 100 : 0.7,
      };
    }
    // keep fully transparent stops (rgba() drops them): fade into the neighbour's hue, not into black
    const parsed = args.map((s) => {
      const pos = s.match(/([\d.]+)%\s*$/);
      const mm = s.match(/rgba?\(([^)]+)\)/);
      if (!mm) return null;
      const p = mm[1].split(/[\s,/]+/).filter(Boolean).map((x) => (x.endsWith('%') ? (parseFloat(x) / 100) * 255 : parseFloat(x)));
      const a = p[3] === undefined ? 1 : p[3];
      return { pos: pos ? parseFloat(pos[1]) / 100 : null, color: { r: p[0] / 255, g: p[1] / 255, b: p[2] / 255, a } };
    });
    const known = parsed.filter((x): x is NonNullable<typeof x> => !!x);
    known.forEach((st, i) => {
      if (st.color.a < 0.01 && (st.color.r + st.color.g + st.color.b === 0)) {
        const donor = known.slice(0, i).reverse().find((o) => o.color.a >= 0.01) ?? known.slice(i + 1).find((o) => o.color.a >= 0.01);
        if (donor) st.color = { ...donor.color, a: 0 };
      }
      if (st.pos == null) st.pos = known.length > 1 ? i / (known.length - 1) : 0;
    });
    const stops = known.map((st) => ({ pos: st.pos!, color: st.color }));
    if (stops.length >= 2) out.push({ type: m[2] === 'linear' ? 'GRADIENT_LINEAR' : 'GRADIENT_RADIAL', angle, stops, ...radial });
  }
  return out;
}

function shadows(v: string): Effect[] {
  if (!v || v === 'none') return [];
  return splitTop(v)
    .map((s): Effect | null => {
      const color = rgba(s);
      const nums = s.replace(/rgba?\([^)]*\)/, '').match(/-?[\d.]+px/g)?.map(n) ?? [];
      if (!color || nums.length < 2) return null;
      return { type: s.includes('inset') ? 'INNER_SHADOW' : 'DROP_SHADOW', color, x: nums[0], y: nums[1], blur: nums[2] ?? 0, spread: nums[3] ?? 0 };
    })
    .filter((x): x is Effect => !!x);
}

const isText = (node: Node) => node.nodeType === 3 && /\S/.test(node.textContent ?? '');
const visible = (cs: CSSStyleDeclaration) => cs.display !== 'none' && cs.visibility !== 'hidden' && n(cs.opacity) > 0.01;

/** True when the element draws something itself (so text inside needs a frame around it). */
function hasBox(cs: CSSStyleDeclaration): boolean {
  return (
    !!rgba(cs.backgroundColor) ||
    cs.backgroundImage !== 'none' ||
    n(cs.borderTopWidth) + n(cs.borderRightWidth) + n(cs.borderBottomWidth) + n(cs.borderLeftWidth) > 0 ||
    n(cs.paddingTop) + n(cs.paddingRight) + n(cs.paddingBottom) + n(cs.paddingLeft) > 0 ||
    (cs.boxShadow !== 'none' && !!cs.boxShadow)
  );
}

/** Element whose whole subtree is text and box-less inline elements: becomes one text layer. */
function isTextBlock(el: Element): boolean {
  if (el instanceof SVGElement) return false;
  let sawText = false;
  for (const c of el.childNodes) {
    if (c.nodeType === 3) {
      if (/\S/.test(c.textContent ?? '')) sawText = true;
      continue;
    }
    if (c.nodeType !== 1) continue;
    const e = c as HTMLElement;
    if (e.tagName === 'BR') continue;
    const cs = getComputedStyle(e);
    if (!visible(cs)) continue;
    if (e instanceof SVGElement || e.tagName === 'IMG' || hasBox(cs) || !cs.display.startsWith('inline') || cs.position === 'absolute') return false;
    if (!isTextBlock(e)) return false;
    sawText = true;
  }
  return sawText;
}

function runs(el: Element, out: TextRun[] = []): TextRun[] {
  for (const c of el.childNodes) {
    if (c.nodeType === 3) {
      const text = (c.textContent ?? '').replace(/\s+/g, ' ');
      if (!text) continue;
      const cs = getComputedStyle(c.parentElement!);
      out.push({
        text,
        size: n(cs.fontSize),
        weight: parseInt(cs.fontWeight) || 400,
        italic: cs.fontStyle === 'italic',
        color: rgba(cs.color) ?? { r: 0, g: 0, b: 0, a: 1 },
        underline: cs.textDecorationLine.includes('underline'),
        strike: cs.textDecorationLine.includes('line-through'),
      });
    } else if (c.nodeType === 1) {
      if ((c as Element).tagName === 'BR') out.push({ ...(out[out.length - 1] ?? runs(el)[0]), text: '\n' });
      else runs(c as Element, out);
    }
  }
  return out;
}

/** Trims outer whitespace across runs, drops empties. */
function tidy(rs: TextRun[]): TextRun[] {
  const out = rs.map((r) => ({ ...r }));
  if (out[0]) out[0].text = out[0].text.replace(/^\s+/, '');
  if (out.length) out[out.length - 1].text = out[out.length - 1].text.replace(/\s+$/, '');
  return out.filter((r) => r.text);
}

const FAMILY: Record<string, string> = { web: 'Inter', ios: 'SF Pro', android: 'Roboto' };
/** The element's own font when it names a real family (style kits); otherwise the platform default. */
function familyOf(cs: CSSStyleDeclaration, platform: string): string {
  const first = cs.fontFamily.split(',')[0].trim().replace(/^["']|["']$/g, '');
  return !first || /^(ui-|system-ui|-apple-system|sans-serif|serif|monospace|BlinkMacSystemFont)/.test(first) ? (FAMILY[platform] ?? 'Inter') : first;
}

/* ---------- tree builder ---------- */

interface Ctx {
  scale: number;
  platform: string;
  count: number;
}
interface ParentInfo {
  layout: 'H' | 'V' | 'NONE';
  /** Content box in unscaled px, relative to the viewport. */
  inner: { x: number; y: number; w: number; h: number };
  alignItems: string;
  /** CSS grid: cells take their width from the track, so they keep their measured size. */
  grid?: boolean;
}

function rectOf(el: Element, ctx: Ctx) {
  const r = el.getBoundingClientRect();
  return { x: r.left / ctx.scale, y: r.top / ctx.scale, w: r.width / ctx.scale, h: r.height / ctx.scale };
}

function nameOf(el: Element): string {
  const m = (el as HTMLElement).dataset?.m;
  if (m) return m.replace(/[-_]/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
  const role = el.getAttribute('role');
  if (role) return role[0].toUpperCase() + role.slice(1);
  const tag = el.tagName.toLowerCase();
  const map: Record<string, string> = { button: 'Button', input: 'Input', label: 'Label', nav: 'Nav', header: 'Header', footer: 'Footer', ul: 'List', li: 'Item', img: 'Image', svg: 'Icon' };
  if (map[tag]) return map[tag];
  const txt = (el.textContent ?? '').trim().replace(/\s+/g, ' ');
  return txt && txt.length <= 24 ? txt : 'Frame';
}

/** Has an explicit size (inline style or a sizing utility class), so Hug would be wrong. */
function explicit(el: Element, axis: 'w' | 'h'): boolean {
  const st = (el as HTMLElement).style;
  if (axis === 'w' ? st?.width || st?.minWidth || st?.flexBasis : st?.height || st?.minHeight) return true;
  // w-full / min-w-0 / w-auto don't set a size; w-80, w-[320px], size-8 do
  const cls = (el.getAttribute('class') ?? '').split(/\s+/).filter((c) => !/^(min-[wh]-0|[wh]-(full|auto|fit|screen)|basis-(auto|full))$/.test(c)).join(' ');
  return axis === 'w' ? /(^|\s)(w|size|min-w|basis)-/.test(cls) : /(^|\s)(h|size|min-h)-/.test(cls);
}

function sizing(el: Element, cs: CSSStyleDeclaration, box: { w: number; h: number }, parent: ParentInfo | null, kind: 'layout' | 'fixed' | 'text', wraps: boolean): [Sizing, Sizing] {
  if (!parent) return ['FIXED', kind === 'layout' && !explicit(el, 'h') ? 'HUG' : 'FIXED'];
  if (parent.layout === 'NONE' || cs.position === 'absolute' || cs.position === 'fixed') return ['FIXED', 'FIXED'];
  if (parent.grid) return ['FIXED', kind === 'text' ? 'HUG' : 'FIXED'];
  const grow = n(cs.flexGrow) > 0;
  const stretch = parent.alignItems === 'normal' || parent.alignItems === 'stretch';
  const near = (a: number, b: number) => Math.abs(a - b) <= 1.5;
  const hug = (axis: 'w' | 'h'): Sizing => {
    if (kind === 'fixed') return 'FIXED';
    if (kind === 'text') return axis === 'w' && (wraps || cs.textOverflow === 'ellipsis') ? 'FIXED' : 'HUG';
    return explicit(el, axis) ? 'FIXED' : 'HUG';
  };
  let H: Sizing, V: Sizing;
  if (parent.layout === 'H') {
    H = grow ? 'FILL' : hug('w');
    V = stretch && near(box.h, parent.inner.h) && kind !== 'text' && !explicit(el, 'h') ? 'FILL' : hug('h');
  } else {
    V = grow ? 'FILL' : hug('h');
    const singleLine = kind === 'text' && !wraps && cs.textOverflow !== 'ellipsis' && cs.textAlign !== 'center' && cs.textAlign !== 'right';
    H = !singleLine && (stretch || kind === 'text') && near(box.w, parent.inner.w) && !explicit(el, 'w') ? 'FILL' : hug('w');
  }
  return [H, V];
}

function layoutOf(el: Element, cs: CSSStyleDeclaration, kids: Element[], ctx: Ctx): Pick<FrameNode, 'layout' | 'wrap' | 'gap' | 'crossGap' | 'main' | 'cross'> & { blockFlow?: boolean } {
  const just = cs.justifyContent;
  const main: FrameNode['main'] = /space/.test(just) ? 'SPACE_BETWEEN' : /center/.test(just) ? 'CENTER' : /(flex-)?end|right/.test(just) ? 'MAX' : 'MIN';
  const ai = cs.alignItems;
  if (cs.display.includes('flex')) {
    const row = cs.flexDirection.startsWith('row');
    const cross: FrameNode['cross'] = /center/.test(ai) ? 'CENTER' : /end/.test(ai) ? 'MAX' : row && /baseline/.test(ai) ? 'BASELINE' : 'MIN';
    const wrap = cs.flexWrap.startsWith('wrap');
    return { layout: row ? 'H' : 'V', wrap: row && wrap, gap: n(row ? cs.columnGap : cs.rowGap), crossGap: wrap ? n(row ? cs.rowGap : cs.columnGap) : undefined, main, cross };
  }
  if (cs.display.includes('grid')) {
    const cols = cs.gridTemplateColumns.split(' ').filter(Boolean).length;
    const cross: FrameNode['cross'] = /center/.test(ai) ? 'CENTER' : /end/.test(ai) ? 'MAX' : 'MIN';
    if (cols > 1) {
      // only wrap when the grid really occupies more than one row: a single-row grid exported
      // as a wrap layout re-wraps in Figma the moment the columns fill the frame exactly
      const rows = new Set(kids.filter((k) => !/absolute|fixed/.test(getComputedStyle(k).position)).map((k) => Math.round(rectOf(k, ctx).y)));
      return rows.size > 1
        ? { layout: 'H', wrap: true, gap: n(cs.columnGap), crossGap: n(cs.rowGap), main: 'MIN', cross }
        : { layout: 'H', gap: n(cs.columnGap), main: 'MIN', cross };
    }
    return { layout: 'V', gap: n(cs.rowGap), main: 'MIN', cross };
  }
  // block flow: stack if children sit one under another with a consistent gap
  const flow = kids.filter((k) => !/absolute|fixed/.test(getComputedStyle(k).position));
  // inline content (text with an inline caret, icon or chip on the same line) reads as a row
  const looseText = [...el.childNodes].filter((c) => c.nodeType === 3 && (c.textContent ?? '').trim());
  if (looseText.length && flow.length && flow.every((k) => getComputedStyle(k).display.startsWith('inline'))) {
    const range = document.createRange();
    range.selectNodeContents(looseText[0]);
    const tr = range.getBoundingClientRect();
    const lines = range.getClientRects().length;
    const sameLine = flow.every((k) => {
      const kr = k.getBoundingClientRect();
      return kr.top < tr.bottom && kr.bottom > tr.top;
    });
    if (lines <= 1 && sameLine) return { layout: 'H', gap: 0, main: 'MIN', cross: 'CENTER' };
  }
  const textAlign = cs.textAlign;
  const crossBlock: FrameNode['cross'] = textAlign === 'center' ? 'CENTER' : textAlign === 'right' || textAlign === 'end' ? 'MAX' : 'MIN';
  if (flow.length <= 1) return { layout: 'V', gap: 0, main: 'MIN', cross: crossBlock };
  const rs = flow.map((k) => rectOf(k, ctx));
  const gaps = rs.slice(1).map((r, i) => r.y - (rs[i].y + rs[i].h));
  if (gaps.every((g) => g >= -0.5)) {
    // a vertical stack regardless of how even the spacing is: the base gap is the smallest one,
    // and build() wraps children in Spacing frames for the rest (blockFlow). Margin arithmetic
    // can't be trusted here (collapsing), so spacing comes from geometry alone.
    return { layout: 'V', gap: Math.max(0, Math.round(Math.min(...gaps))), main: 'MIN', cross: crossBlock, blockFlow: true };
  }
  const hg = rs.slice(1).map((r, i) => r.x - (rs[i].x + rs[i].w));
  if (hg.every((g) => g >= -0.5) && rs.every((r) => Math.abs(r.y - rs[0].y) < 2)) {
    const g = hg.map((x) => Math.round(x));
    if (Math.max(...g) - Math.min(...g) <= 1) return { layout: 'H', gap: Math.max(0, Math.min(...g)), main: 'MIN', cross: 'MIN' };
  }
  return { layout: 'NONE', gap: 0, main: 'MIN', cross: 'MIN' };
}

function svgString(el: SVGElement): string {
  const clone = el.cloneNode(true) as SVGElement;
  const color = getComputedStyle(el).color;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const r = el.getBoundingClientRect();
  if (!clone.getAttribute('width')) clone.setAttribute('width', String(Math.round(r.width)));
  if (!clone.getAttribute('height')) clone.setAttribute('height', String(Math.round(r.height)));
  return clone.outerHTML.replace(/currentColor/g, color);
}

function build(el: Element, ctx: Ctx, parent: ParentInfo | null, parentRect: { x: number; y: number } | null): TreeNode | null {
  if (++ctx.count > MAX_NODES) return null;
  const cs = getComputedStyle(el);
  if (!visible(cs)) return null;
  const box = rectOf(el, ctx);
  // offsetWidth is unaffected by the preview's scale transform
  const w = (el as HTMLElement).offsetWidth ?? box.w;
  const h = (el as HTMLElement).offsetHeight ?? box.h;
  const sw = el instanceof SVGElement ? box.w : w || box.w;
  const sh = el instanceof SVGElement ? box.h : h || box.h;
  const pos = { x: r1(box.x - (parentRect?.x ?? box.x)), y: r1(box.y - (parentRect?.y ?? box.y)) };
  const abs = !!parent && parent.layout !== 'NONE' && /absolute|fixed/.test(cs.position);
  if (sw < 0.5 && sh < 0.5) {
    // an empty flex-grow spacer (flex-1 pushing siblings apart) can measure 0×0 when the row
    // happens to be exactly packed; keep it as a FILL spacer so the alignment survives resizing
    if (!abs && parent && parent.layout !== 'NONE' && !parent.grid && n(cs.flexGrow) > 0) {
      return {
        t: 'frame', name: 'Spacing', w: 0.01, h: 0.01, ...pos,
        sizeH: parent.layout === 'H' ? 'FILL' : 'FIXED', sizeV: parent.layout === 'V' ? 'FILL' : 'FIXED',
        layout: 'H', gap: 0, main: 'MIN', cross: 'MIN', pad: [0, 0, 0, 0],
        fills: [], strokes: [], strokeW: 0, radius: [0, 0, 0, 0], effects: [], clip: false, children: [],
      };
    }
    return null;
  }
  const opacity = n(cs.opacity) < 1 ? n(cs.opacity) : undefined;

  if (el instanceof SVGSVGElement) {
    const [sH, sV] = sizing(el, cs, { w: sw, h: sh }, parent, 'fixed', false);
    const rad = [n(cs.borderTopLeftRadius), n(cs.borderTopRightRadius), n(cs.borderBottomRightRadius), n(cs.borderBottomLeftRadius)].map((r) => Math.min(r, Math.min(sw, sh) / 2)) as SvgNode['radius'];
    return { t: 'svg', name: nameOf(el) === 'Frame' ? 'Icon' : nameOf(el), w: r1(sw), h: r1(sh), ...pos, abs, sizeH: sH, sizeV: sV, opacity, svg: svgString(el), radius: rad && rad.some((r) => r > 0) ? rad : undefined, clipPathD: clipD(cs) };
  }

  const textual = isTextBlock(el);
  // the text's own extent: if the element is clearly bigger (centred label in a fixed box), keep the box
  const tb = textual ? (() => {
    const rg = document.createRange();
    rg.selectNodeContents(el);
    const rr = rg.getBoundingClientRect();
    return { w: rr.width / ctx.scale, h: rr.height / ctx.scale };
  })() : null;
  const roomy = !!tb && (sw - tb.w > 4 || sh - tb.h > 4);
  const asText = (): TextNode => {
    const rs = tidy(runs(el));
    const lh = cs.lineHeight === 'normal' ? null : n(cs.lineHeight);
    const wraps = !!lh && sh > lh * 1.5;
    const [sH, sV] = sizing(el, cs, { w: sw, h: sh }, parent, 'text', wraps);
    return {
      t: 'text',
      name: rs.map((r) => r.text).join('').slice(0, 40) || 'Text',
      w: r1(sw),
      h: r1(sh),
      ...pos,
      abs,
      sizeH: sH,
      sizeV: sV,
      opacity,
      runs: rs,
      family: familyOf(cs, ctx.platform),
      line: lh,
      tracking: n(cs.letterSpacing),
      align: cs.textAlign === 'center' ? 'CENTER' : cs.textAlign === 'right' || cs.textAlign === 'end' ? 'RIGHT' : 'LEFT',
      upper: cs.textTransform === 'uppercase',
      truncate: cs.textOverflow === 'ellipsis',
    };
  };
  if (textual && !hasBox(cs) && !roomy) return asText();
  // a plain block of text that is only wider than its words (a full-width label, a flex:1 title):
  // one text layer sized like the block, not a frame wrapping a text
  if (textual && !hasBox(cs) && tb && sh - tb.h <= 4 && n(cs.paddingLeft) + n(cs.paddingRight) < 0.5) {
    const t = asText();
    const [bH] = sizing(el, cs, { w: sw, h: sh }, parent, 'layout', false);
    t.sizeH = !parent || parent.layout === 'NONE' || abs ? 'FIXED' : bH === 'FILL' ? 'FILL' : 'FIXED';
    t.w = r1(sw);
    return t;
  }

  const kids = [...el.children].filter((k) => visible(getComputedStyle(k)));
  const centredX = cs.textAlign === 'center' || /center/.test(cs.justifyContent) || /center/.test(cs.justifyItems);
  const centredY = /center/.test(cs.alignItems) || cs.display.includes('grid') || cs.display.includes('flex') || /center/.test(cs.alignContent);
  const lay = textual
    ? { layout: 'H' as const, gap: 0, main: (centredX ? 'CENTER' : cs.textAlign === 'right' || cs.textAlign === 'end' ? 'MAX' : 'MIN') as FrameNode['main'], cross: (centredY ? 'CENTER' : 'MIN') as FrameNode['cross'] }
    : layoutOf(el, cs, kids, ctx);
  const pad: [number, number, number, number] = [n(cs.paddingTop) + n(cs.borderTopWidth), n(cs.paddingRight) + n(cs.borderRightWidth), n(cs.paddingBottom) + n(cs.borderBottomWidth), n(cs.paddingLeft) + n(cs.borderLeftWidth)];
  const fills: Paint[] = [];
  const bg = rgba(cs.backgroundColor);
  if (bg) fills.push({ type: 'SOLID', color: bg });
  if (cs.backgroundImage !== 'none') fills.push(...gradients(cs.backgroundImage).reverse());
  const bw = Math.max(n(cs.borderTopWidth), n(cs.borderRightWidth), n(cs.borderBottomWidth), n(cs.borderLeftWidth));
  const bc = bw ? rgba([cs.borderTopColor, cs.borderRightColor, cs.borderBottomColor, cs.borderLeftColor].find((c, i) => n([cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth][i]) > 0) ?? cs.borderTopColor) : null;
  const effects = shadows(cs.boxShadow);
  const blur = (cs.backdropFilter || (cs as unknown as Record<string, string>).webkitBackdropFilter || '').match(/blur\(([\d.]+)px\)/);
  if (blur) effects.push({ type: 'BACKGROUND_BLUR', blur: parseFloat(blur[1]) });
  const layerBlur = cs.filter.match(/blur\(([\d.]+)px\)/);
  if (layerBlur) effects.push({ type: 'LAYER_BLUR', blur: parseFloat(layerBlur[1]) });

  const kind = lay.layout === 'NONE' ? 'fixed' : 'layout';
  const [sH, sV] = sizing(el, cs, { w: sw, h: sh }, parent, kids.length || textual ? kind : 'fixed', false);
  const frame: FrameNode = {
    t: 'frame',
    name: nameOf(el),
    w: r1(sw),
    h: r1(sh),
    ...pos,
    abs,
    // frames without auto layout can't hug their content
    sizeH: lay.layout === 'NONE' && sH === 'HUG' ? 'FIXED' : sH,
    sizeV: lay.layout === 'NONE' && sV === 'HUG' ? 'FIXED' : sV,
    opacity,
    ...lay,
    pad,
    fills,
    strokes: bc ? [{ type: 'SOLID', color: bc }] : [],
    strokeW: bw,
    radius: [n(cs.borderTopLeftRadius), n(cs.borderTopRightRadius), n(cs.borderBottomRightRadius), n(cs.borderBottomLeftRadius)].map((r) => Math.min(r, Math.min(sw, sh) / 2)) as FrameNode['radius'],
    effects,
    clip: cs.overflow !== 'visible' || cs.overflowX !== 'visible',
    clipPathD: clipD(cs),
    children: [],
  };

  const inner = { x: box.x + pad[3], y: box.y + pad[0], w: sw - pad[1] - pad[3], h: sh - pad[0] - pad[2] };
  const me: ParentInfo = { layout: frame.layout, inner, alignItems: cs.display.includes('flex') || cs.display.includes('grid') ? cs.alignItems : 'normal', grid: cs.display.includes('grid') };
  if (textual) {
    // a box with text inside (badge, pill): frame + one text layer
    const t = asText();
    const innerW = sw - pad[1] - pad[3];
    const lineH = t.line ?? n(cs.fontSize) * 1.2;
    const wraps = (tb?.h ?? 0) > lineH * 1.5;
    t.abs = false;
    t.opacity = undefined;
    t.sizeH = wraps ? 'FILL' : 'HUG';
    t.sizeV = 'HUG';
    t.w = r1(wraps ? innerW : (tb?.w ?? innerW));
    t.h = r1(tb?.h ?? sh - pad[0] - pad[2]);
    t.x = pad[3];
    t.y = pad[0];
    frame.children.push(t);
    // a text box sized by its content hugs; one with its own size stays fixed (the frame is named after it)
    if (wraps && frame.sizeH === 'HUG') frame.sizeH = 'FIXED';
    frame.name = nameOf(el);
    return frame;
  }
  const margined: { node: TreeNode; m: [number, number, number, number] }[] = [];
  // inline chips inside a wrapped paragraph (citations, mentions) can't flow in auto layout:
  // keep the paragraph as the layout and pin each chip where it sits on the page
  const inlineInWrappedText =
    frame.layout !== 'NONE' &&
    kids.length > 0 &&
    kids.every((k) => getComputedStyle(k).display.startsWith('inline')) &&
    [...el.childNodes].some((c) => {
      if (c.nodeType !== 3 || !(c.textContent ?? '').trim()) return false;
      const rg = document.createRange();
      rg.selectNodeContents(c);
      return new Set([...rg.getClientRects()].map((r) => Math.round(r.top))).size > 1;
    });
  for (const c of el.childNodes) {
    if (c.nodeType === 1) {
      const node = build(c as Element, ctx, me, { x: box.x, y: box.y });
      if (!node) continue;
      if (inlineInWrappedText) {
        node.abs = true;
        frame.children.push(node);
        continue;
      }
      frame.children.push(node);
      const kc = getComputedStyle(c as Element);
      // blockFlow spacing is measured from geometry below; collecting margins too would double-count
      if (!node.abs && frame.layout !== 'NONE' && !(lay as { blockFlow?: boolean }).blockFlow) margined.push({ node, m: [n(kc.marginTop), n(kc.marginRight), n(kc.marginBottom), n(kc.marginLeft)] });
    } else if (isText(c)) {
      // loose text beside elements: wrap it as its own text layer
      const range = document.createRange();
      range.selectNodeContents(c);
      const rr = range.getBoundingClientRect();
      const text = (c.textContent ?? '').trim().replace(/\s+/g, ' ');
      // loose text that wraps onto several lines fills the width instead of hugging one long line
      const looseLine = cs.lineHeight === 'normal' ? n(cs.fontSize) * 1.2 : n(cs.lineHeight);
      const looseWraps = rr.height / ctx.scale > looseLine * 1.5;
      frame.children.push({
        t: 'text',
        name: text.slice(0, 40),
        w: r1(rr.width / ctx.scale),
        h: r1(rr.height / ctx.scale),
        x: r1(rr.left / ctx.scale - box.x),
        y: r1(rr.top / ctx.scale - box.y),
        sizeH: looseWraps ? 'FILL' : 'HUG',
        sizeV: 'HUG',
        runs: [{ text, size: n(cs.fontSize), weight: parseInt(cs.fontWeight) || 400, italic: cs.fontStyle === 'italic', color: rgba(cs.color) ?? { r: 0, g: 0, b: 0, a: 1 }, underline: false, strike: false }],
        family: familyOf(cs, ctx.platform),
        line: cs.lineHeight === 'normal' ? null : n(cs.lineHeight),
        tracking: n(cs.letterSpacing),
        align: 'LEFT',
        upper: cs.textTransform === 'uppercase',
        truncate: false,
      });
    }
  }
  // Figma's paste import treats clipping frames as frozen: their children aren't relaid out
  // (so stretch-stored texts never render) and a mask among their siblings is dropped. Only
  // keep clipsContent when a child really overflows the frame.
  if (frame.clip) {
    const over = frame.children.some((c) => (c.x ?? 0) < -0.5 || (c.y ?? 0) < -0.5 || (c.x ?? 0) + c.w > frame.w + 0.5 || (c.y ?? 0) + c.h > frame.h + 0.5);
    if (!over) frame.clip = false;
  }
  // block-flow stacks: any spacing beyond the base gap becomes a transparent Spacing wrapper
  if ((lay as { blockFlow?: boolean }).blockFlow) {
    const flow = frame.children.filter((c) => !c.abs);
    for (let i = 1; i < flow.length; i += 1) {
      const extra = r1(flow[i].y - (flow[i - 1].y + flow[i - 1].h) - frame.gap);
      if (extra < 0.75) continue;
      const child = flow[i];
      const idx = frame.children.indexOf(child);
      frame.children[idx] = {
        t: 'frame', name: 'Spacing', w: child.w, h: r1(child.h + extra), x: child.x, y: r1(child.y - extra),
        sizeH: child.sizeH === 'FILL' ? 'FILL' : 'HUG', sizeV: child.sizeV === 'FILL' ? 'FILL' : 'HUG',
        layout: 'V', gap: 0, pad: [extra, 0, 0, 0], main: 'MIN', cross: 'MIN',
        fills: [], strokes: [], strokeW: 0, radius: [0, 0, 0, 0], effects: [], clip: false,
        children: [{ ...child, x: 0, y: extra }],
      };
    }
  }
  applyMargins(frame, margined);
  fixHugFill(frame);
  inferAlign(frame);
  // wrapped rows: rounded cell widths can add up past the row and drop the last cell; leave half a pixel of slack
  if (frame.wrap && frame.gap > 0) frame.gap = Math.max(0, r1(frame.gap - 0.5));
  return frame;
}

/** Figma has no margins: uniform ones become item spacing, others a transparent spacing frame. */
function applyMargins(frame: FrameNode, items: { node: TreeNode; m: [number, number, number, number] }[]) {
  if (frame.layout === 'NONE' || !items.some((i) => i.m.some((v) => Math.abs(v) >= 0.5))) return;
  const H = frame.layout === 'H';
  // spacing between siblings = trailing margin of one + leading margin of the next (+ gap)
  const lead = (i: number) => (H ? items[i].m[3] : items[i].m[0]);
  const trail = (i: number) => (H ? items[i].m[1] : items[i].m[2]);
  const between = items.slice(1).map((_, i) => trail(i) + lead(i + 1));
  const crossOnly = items.every((it) => (H ? Math.abs(it.m[0]) + Math.abs(it.m[2]) : Math.abs(it.m[1]) + Math.abs(it.m[3])) < 0.5);
  const edges = Math.abs(lead(0)) < 0.5 && Math.abs(trail(items.length - 1)) < 0.5;
  if (!frame.wrap && crossOnly && edges && between.length && between.every((b) => Math.abs(b - between[0]) < 0.5)) {
    frame.gap = r1(frame.gap + between[0]);
    return;
  }
  for (const it of items) {
    const [t, r, b, l] = it.m.map((v) => Math.max(0, v));
    if (t + r + b + l < 0.5) continue;
    const idx = frame.children.indexOf(it.node);
    const wrap: FrameNode = {
      t: 'frame',
      name: 'Spacing',
      w: r1(it.node.w + l + r),
      h: r1(it.node.h + t + b),
      x: it.node.x - l,
      y: it.node.y - t,
      sizeH: it.node.sizeH === 'FILL' ? 'FILL' : 'HUG',
      sizeV: it.node.sizeV === 'FILL' ? 'FILL' : 'HUG',
      layout: 'V',
      gap: 0,
      pad: [t, r, b, l],
      main: 'MIN',
      cross: 'MIN',
      fills: [],
      strokes: [],
      strokeW: 0,
      radius: [0, 0, 0, 0],
      effects: [],
      clip: false,
      children: [{ ...it.node, x: l, y: t, sizeH: it.node.sizeH === 'FILL' ? 'FILL' : it.node.sizeH, sizeV: it.node.sizeV === 'FILL' ? 'FILL' : it.node.sizeV }],
    };
    frame.children[idx] = wrap;
  }
}

/**
 * CSS has more ways to centre than we parse (grid place-items, margin:auto, place-content…).
 * Where the declared alignment is "start" but the children measurably sit centred or at the end,
 * trust the measurement.
 */
function inferAlign(frame: FrameNode) {
  if (frame.layout === 'NONE' || frame.wrap) return;
  const kids = frame.children.filter((c) => !c.abs);
  if (!kids.length) return;
  const H = frame.layout === 'H';
  const [pt, pr, pb, pl] = frame.pad;
  const pos = (c: TreeNode, main: boolean) => ((H ? main : !main) ? c.x : c.y);
  const size = (c: TreeNode, main: boolean) => ((H ? main : !main) ? c.w : c.h);
  const fills = (c: TreeNode, main: boolean) => ((H ? main : !main) ? c.sizeH : c.sizeV) === 'FILL';
  const near = (a: number, b: number) => Math.abs(a - b) <= 1;
  if (frame.main === 'MIN' && !kids.some((c) => fills(c, true))) {
    const start = Math.min(...kids.map((c) => pos(c, true)));
    const end = Math.max(...kids.map((c) => pos(c, true) + size(c, true)));
    const lead = start - (H ? pl : pt);
    const trail = (H ? frame.w - pr : frame.h - pb) - end;
    if (lead > 1) frame.main = near(lead, trail) ? 'CENTER' : trail < 1 ? 'MAX' : frame.main;
  }
  if (frame.cross === 'MIN') {
    const crossKids = kids.filter((c) => !fills(c, false));
    const startPad = H ? pt : pl;
    const room = (c: TreeNode) => (H ? frame.h - pt - pb : frame.w - pl - pr) - size(c, false);
    const off = (c: TreeNode) => pos(c, false) - startPad;
    if (crossKids.length && crossKids.some((c) => off(c) > 1)) {
      if (crossKids.every((c) => near(off(c), room(c) / 2))) frame.cross = 'CENTER';
      else if (crossKids.every((c) => near(off(c), room(c)))) frame.cross = 'MAX';
    }
  }
}

/** A frame that hugs an axis can't also have children that fill it (both collapse in Figma): pin its measured size. */
function fixHugFill(frame: FrameNode) {
  const kids = frame.children.filter((c) => !c.abs);
  if (frame.sizeH === 'HUG' && kids.some((c) => c.sizeH === 'FILL')) frame.sizeH = 'FIXED';
  if (frame.sizeV === 'HUG' && kids.some((c) => c.sizeV === 'FILL')) frame.sizeV = 'FIXED';
}

/** clip-path: path("…") → the raw path data, in element-local px. */
function clipD(cs: CSSStyleDeclaration): string | undefined {
  const m = cs.clipPath?.match(/path\((["']?)(.+?)\1\)/);
  return m ? m[2] : undefined;
}

/** Layer tree for the component rooted at `root`, ready for the Playbook Figma plugin. */
export function figmaTree(root: HTMLElement, scale: number, name: string, platform: string): FigmaPayload {
  const ctx: Ctx = { scale, platform, count: 0 };
  const node = build(root, ctx, null, null);
  if (!node) throw new Error('Nothing to copy');
  node.name = name;
  node.x = 0;
  node.y = 0;
  if (node.t === 'frame') fixHugFill(node);
  return { kind: 'playbook-figma', version: 1, name, platform, root: node };
}
