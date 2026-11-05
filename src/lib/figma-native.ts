/**
 * Encodes a Playbook layer tree in Figma's own clipboard format, so a plain ⌘V on the canvas
 * pastes real auto-layout frames, text layers and vectors — no plugin needed.
 *
 * The format is the `text/html` Figma itself writes: a kiwi-encoded NODE_CHANGES message
 * (schema captured from a real Figma copy, see figma-schema.ts) wrapped in HTML comments.
 */
import { compileSchema, decodeBinarySchema } from 'kiwi-schema';
import { FIGMA_SCHEMA, FIGMA_SCHEMA_VERSION } from './figma-schema';
import type { Direction, Easing, PAction, Reaction, Transition, TriggerType } from '../board/types';
import type { Effect, FigmaPayload, FrameNode, Paint, SvgNode, TextNode, TreeNode } from './figma-tree';
import { shapeText, type Shaped } from './figma-text';

type RGBA = { r: number; g: number; b: number; a: number };
type GUID = { sessionID: number; localID: number };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Change = Record<string, any>;

const b64 = {
  decode: (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)),
  encode: (bytes: Uint8Array) => {
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  },
};

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

let compiled: ReturnType<typeof compileSchema> | null = null;
async function schema() {
  if (!compiled) compiled = compileSchema(decodeBinarySchema(await pipe(b64.decode(FIGMA_SCHEMA), new DecompressionStream('deflate-raw'))));
  return compiled;
}

/* ---------- paints & effects ---------- */

const IDENTITY = { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 };
const color = (c: RGBA) => ({ r: c.r, g: c.g, b: c.b, a: c.a });

function solid(c: RGBA, opacity = 1): Change {
  return { type: 'SOLID', color: { r: c.r, g: c.g, b: c.b, a: 1 }, opacity: c.a * opacity, visible: true, blendMode: 'NORMAL' };
}

/** CSS angle (0 = to top, clockwise) → gradient transform, same maths as the plugin. */
function gradientTransform(angle: number) {
  const rad = ((angle - 90) * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return { m00: cos, m01: sin, m02: 0.5 - 0.5 * cos - 0.5 * sin, m10: -sin, m11: cos, m12: 0.5 + 0.5 * sin - 0.5 * cos };
}

/** Places a radial gradient: centre (cx,cy) and radii (rx,ry), all as fractions of the shape. */
function radialTransform(cx: number, cy: number, rx: number, ry: number) {
  return { m00: 1 / (2 * rx), m01: 0, m02: 0.5 - cx / (2 * rx), m10: 0, m11: 1 / (2 * ry), m12: 0.5 - cy / (2 * ry) };
}

/** images loaded for the paste being encoded: src → Figma image ref (hash + blob index + size) */
let images = new Map<string, { hash: Uint8Array; blob: number; w: number; h: number }>();

/** Fetch every image in the tree, as PNG or JPEG bytes, and add it to the paste's blobs. */
async function loadImages(enc: Encoder, root: TreeNode) {
  images = new Map();
  const srcs = new Set<string>();
  const walk = (n: TreeNode) => {
    if (n.t === 'frame') {
      for (const p of n.fills) if (p.type === 'IMAGE') srcs.add(p.src);
      n.children.forEach(walk);
    }
  };
  walk(root);
  for (const src of srcs) {
    try {
      let blob = await (await fetch(src)).blob();
      const bmp = await createImageBitmap(blob);
      if (blob.type !== 'image/png' && blob.type !== 'image/jpeg') {
        const c = document.createElement('canvas');
        c.width = bmp.width;
        c.height = bmp.height;
        c.getContext('2d')!.drawImage(bmp, 0, 0);
        blob = await new Promise<Blob>((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(new Error('png'))), 'image/png'));
      }
      const bytes = new Uint8Array(await blob.arrayBuffer());
      const hash = new Uint8Array(await crypto.subtle.digest('SHA-1', bytes));
      images.set(src, { hash, blob: enc.blob(bytes), w: bmp.width, h: bmp.height });
    } catch {
      /* an image that can't load is left out rather than failing the whole copy */
    }
  }
}

function paints(list: Paint[]): Change[] {
  return list.flatMap((p): Change[] => {
    // the paint's own blend mode (Figma's per-paint blend), when it has one
    const blend = p.blend && BLEND_OUT[p.blend] ? { blendMode: BLEND_OUT[p.blend] } : {};
    if (p.type !== 'IMAGE') return [{ ...paintOf(p), ...blend }];
    const img = images.get(p.src);
    if (!img) return [];
    // the Board's adjustment names → Figma's paint filter (Figma keeps Saturation as vibrance)
    const f = p.filters ?? {};
    const filter = Object.values(f).some((v) => v) ? { paintFilter: { exposure: f.exposure ?? 0, contrast: f.contrast ?? 0, vibrance: f.saturation ?? 0, temperature: f.temperature ?? 0, tint: f.tint ?? 0, highlights: f.highlights ?? 0, shadows: f.shadows ?? 0 } } : {};
    return [
      {
        type: 'IMAGE',
        opacity: p.opacity ?? 1,
        visible: true,
        blendMode: 'NORMAL',
        ...blend,
        transform: p.fit === 'CROP' && p.transform ? p.transform : IDENTITY,
        image: { hash: img.hash, name: 'image', dataBlob: img.blob },
        imageScaleMode: p.fit === 'FIT' ? 'FIT' : p.fit === 'CROP' ? 'STRETCH' : p.fit === 'TILE' ? 'TILE' : 'FILL',
        ...(p.fit === 'TILE' ? { scale: p.scale ?? 1 } : {}),
        ...(p.rotation ? { rotation: p.rotation } : {}),
        ...filter,
        imageShouldColorManage: false,
        originalImageWidth: img.w,
        originalImageHeight: img.h,
      },
    ];
  });
}

function paintOf(p: Exclude<Paint, { type: 'IMAGE' }>): Change {
  return (
    p.type === 'SOLID'
      ? solid(p.color)
      : {
          type: p.type,
          opacity: p.paintOpacity ?? 1,
          visible: true,
          blendMode: 'NORMAL',
          transform: p.transform ?? (p.type === 'GRADIENT_LINEAR' ? gradientTransform(p.angle) : radialTransform(p.cx ?? 0.5, p.cy ?? 0.5, p.rx ?? 0.5, p.ry ?? 0.5)), // radial, angular and diamond all centre on (cx, cy)
          stops: p.stops.map((s) => ({ color: color(s.color), position: Math.min(1, Math.max(0, s.pos)) })),
        }
  );
}

/** An effect's own blend mode in Figma's names (CSS name in, NORMAL when absent or unknown). */
const fxBlend = (b?: string) => (b && (BLEND_OUT as Record<string, string>)[b]) || 'NORMAL';

function effects(list: Effect[]): Change[] {
  return list.map((e) =>
    e.type === 'NOISE'
      ? {
          type: 'NOISE',
          visible: true,
          blendMode: fxBlend(e.blend),
          color: color(e.color ?? { r: 0, g: 0, b: 0, a: 1 }),
          noiseSize: { x: e.size ?? 2, y: e.sizeY ?? e.size ?? 2 },
          density: e.amount ?? 0.5,
          opacity: e.color?.a ?? 1,
          noiseType: e.noiseType ?? 'MONOTONE',
          // Figma's Duo: the second colour
          ...(e.noiseType === 'DUOTONE' && e.color2 ? { secondaryColor: color(e.color2) } : {}),
        }
      : e.type === 'TEXTURE'
      ? // Figma's Texture effect (GRAIN in its file format): grain size, radius, clip to shape
        { type: 'GRAIN', visible: true, blendMode: 'NORMAL', noiseSize: { x: e.size ?? 0.5, y: e.sizeY ?? e.size ?? 0.5 }, radius: e.blur ?? 4, clipToShape: !!e.clip }
      : e.type === 'GLASS'
      ? { type: 'GLASS', visible: true, blendMode: 'NORMAL', radius: e.blur, refractionRadius: e.blur, refractionIntensity: e.size ?? 0.5, specularIntensity: e.amount ?? 0.2, specularAngle: 180 }
      : e.type === 'BACKGROUND_BLUR' || e.type === 'LAYER_BLUR'
      ? {
          type: e.type === 'LAYER_BLUR' ? 'FOREGROUND_BLUR' : 'BACKGROUND_BLUR',
          radius: e.blur,
          visible: true,
          blendMode: 'NORMAL',
          // Figma's progressive blur: start radius and the two points (fractions of the box) it runs between
          ...(e.progressive ? { blurOpType: 'PROGRESSIVE', startRadius: e.progressive.startBlur, startOffset: e.progressive.startOffset, endOffset: e.progressive.endOffset } : { blurOpType: 'NORMAL' }),
        }
      : {
          type: e.type,
          color: color(e.color ?? { r: 0, g: 0, b: 0, a: 0.25 }),
          offset: { x: e.x ?? 0, y: e.y ?? 0 },
          radius: e.blur ?? 0,
          spread: e.spread ?? 0,
          visible: true,
          blendMode: fxBlend(e.blend),
          showShadowBehindNode: e.type === 'DROP_SHADOW',
        },
  );
}

/* ---------- fonts ---------- */

const SPACED = new Set(['Inter', 'SF Pro', 'SF Pro Text', 'SF Pro Display', 'Roboto']);
function fontName(family: string, weight: number, italic: boolean) {
  const w = Math.min(900, Math.max(100, Math.round(weight / 100) * 100));
  const sp = SPACED.has(family);
  const base = {
    100: 'Thin',
    200: sp ? 'Extra Light' : 'ExtraLight',
    300: 'Light',
    400: 'Regular',
    500: 'Medium',
    600: sp ? 'Semi Bold' : 'SemiBold',
    700: 'Bold',
    800: sp ? 'Extra Bold' : 'ExtraBold',
    900: 'Black',
  }[w]!;
  const style = italic ? (base === 'Regular' ? 'Italic' : `${base} Italic`) : base;
  return { family, style, postscript: '' };
}

/* ---------- SVG → vector geometry ---------- */

type Pt = [number, number];
type Seg = { kind: 'L'; to: Pt } | { kind: 'C'; c1: Pt; c2: Pt; to: Pt };
type Sub = { start: Pt; segs: Seg[]; closed: boolean };

function arcToCubics(p0: Pt, rx: number, ry: number, phiDeg: number, large: boolean, sweep: boolean, p: Pt): Seg[] {
  if (!rx || !ry) return [{ kind: 'L', to: p }];
  const phi = (phiDeg * Math.PI) / 180;
  const [cos, sin] = [Math.cos(phi), Math.sin(phi)];
  const dx = (p0[0] - p[0]) / 2;
  const dy = (p0[1] - p[1]) / 2;
  const x1 = cos * dx + sin * dy;
  const y1 = -sin * dx + cos * dy;
  rx = Math.abs(rx);
  ry = Math.abs(ry);
  const lam = (x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry);
  if (lam > 1) {
    rx *= Math.sqrt(lam);
    ry *= Math.sqrt(lam);
  }
  const num = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1;
  const k = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, num / (rx * rx * y1 * y1 + ry * ry * x1 * x1)));
  const cx1 = (k * rx * y1) / ry;
  const cy1 = (-k * ry * x1) / rx;
  const cx = cos * cx1 - sin * cy1 + (p0[0] + p[0]) / 2;
  const cy = sin * cx1 + cos * cy1 + (p0[1] + p[1]) / 2;
  const ang = (ux: number, uy: number, vx: number, vy: number) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  const t1 = ang(1, 0, (x1 - cx1) / rx, (y1 - cy1) / ry);
  let dt = ang((x1 - cx1) / rx, (y1 - cy1) / ry, (-x1 - cx1) / rx, (-y1 - cy1) / ry);
  if (!sweep && dt > 0) dt -= 2 * Math.PI;
  if (sweep && dt < 0) dt += 2 * Math.PI;
  const n = Math.max(1, Math.ceil(Math.abs(dt) / (Math.PI / 2)));
  const step = dt / n;
  const alpha = (4 / 3) * Math.tan(step / 4);
  const at = (t: number): Pt => [cx + rx * Math.cos(t) * cos - ry * Math.sin(t) * sin, cy + rx * Math.cos(t) * sin + ry * Math.sin(t) * cos];
  const d = (t: number): Pt => [-rx * Math.sin(t) * cos - ry * Math.cos(t) * sin, -rx * Math.sin(t) * sin + ry * Math.cos(t) * cos];
  const out: Seg[] = [];
  for (let i = 0; i < n; i++) {
    const a = t1 + i * step;
    const b = a + step;
    const [pa, pb, da, db] = [at(a), at(b), d(a), d(b)];
    out.push({ kind: 'C', c1: [pa[0] + alpha * da[0], pa[1] + alpha * da[1]], c2: [pb[0] - alpha * db[0], pb[1] - alpha * db[1]], to: i === n - 1 ? p : pb });
  }
  return out;
}

function parsePath(d: string): Sub[] {
  const toks = d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/gi) ?? [];
  const subs: Sub[] = [];
  let i = 0;
  let cmd = '';
  let cur: Pt = [0, 0];
  let start: Pt = [0, 0];
  let lastC: Pt | null = null;
  let lastQ: Pt | null = null;
  let sub: Sub | null = null;
  const num = () => parseFloat(toks[i++]);
  const flag = () => {
    // arc flags may be packed ("011")
    const t = toks[i];
    if (t.length > 1 && /^[01]/.test(t)) {
      toks[i] = t.slice(1);
      return t[0] === '1';
    }
    i++;
    return t === '1';
  };
  const push = (s: Seg) => {
    if (!sub) {
      sub = { start: cur, segs: [], closed: false };
      subs.push(sub);
    }
    sub.segs.push(s);
    cur = s.to;
  };
  while (i < toks.length) {
    if (/^[a-zA-Z]$/.test(toks[i])) cmd = toks[i++];
    const rel = cmd === cmd.toLowerCase();
    const R = (x: number, y: number): Pt => (rel ? [cur[0] + x, cur[1] + y] : [x, y]);
    const C = cmd.toUpperCase();
    if (C === 'Z') {
      if (sub) sub.closed = true;
      cur = start;
      sub = null;
      lastC = lastQ = null;
      continue;
    }
    if (C === 'M') {
      cur = R(num(), num());
      start = cur;
      sub = { start: cur, segs: [], closed: false };
      subs.push(sub);
      cmd = rel ? 'l' : 'L';
      lastC = lastQ = null;
      continue;
    }
    if (C === 'L') push({ kind: 'L', to: R(num(), num()) });
    else if (C === 'H') push({ kind: 'L', to: [rel ? cur[0] + num() : num(), cur[1]] });
    else if (C === 'V') push({ kind: 'L', to: [cur[0], rel ? cur[1] + num() : num()] });
    else if (C === 'C') {
      const c1 = R(num(), num());
      const c2 = R(num(), num());
      const to = R(num(), num());
      push({ kind: 'C', c1, c2, to });
      lastC = c2;
      lastQ = null;
      continue;
    } else if (C === 'S') {
      const c1: Pt = lastC ? [2 * cur[0] - lastC[0], 2 * cur[1] - lastC[1]] : cur;
      const c2 = R(num(), num());
      const to = R(num(), num());
      push({ kind: 'C', c1, c2, to });
      lastC = c2;
      lastQ = null;
      continue;
    } else if (C === 'Q' || C === 'T') {
      const q: Pt = C === 'Q' ? R(num(), num()) : lastQ ? [2 * cur[0] - lastQ[0], 2 * cur[1] - lastQ[1]] : cur;
      const to = R(num(), num());
      const p0 = cur;
      push({ kind: 'C', c1: [p0[0] + (2 / 3) * (q[0] - p0[0]), p0[1] + (2 / 3) * (q[1] - p0[1])], c2: [to[0] + (2 / 3) * (q[0] - to[0]), to[1] + (2 / 3) * (q[1] - to[1])], to });
      lastQ = q;
      lastC = null;
      continue;
    } else if (C === 'A') {
      const rx = num();
      const ry = num();
      const rot = num();
      const large = flag();
      const sweep = flag();
      const to = R(num(), num());
      for (const s of arcToCubics(cur, rx, ry, rot, large, sweep, to)) push(s);
    } else i++;
    lastC = lastQ = null;
  }
  return subs.filter((s) => s.segs.length);
}

const attrs = (tag: string) => Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*"([^"]*)"/g)].map((m) => [m[1], m[2]]));

function ellipse(cx: number, cy: number, rx: number, ry: number): string {
  return `M${cx - rx},${cy}A${rx},${ry} 0 1 0 ${cx + rx},${cy}A${rx},${ry} 0 1 0 ${cx - rx},${cy}Z`;
}
function roundedRect(x: number, y: number, w: number, h: number, rx: number, ry: number): string {
  if (!rx && !ry) return `M${x},${y}H${x + w}V${y + h}H${x}Z`;
  rx = Math.min(rx || ry, w / 2);
  ry = Math.min(ry || rx, h / 2);
  return `M${x + rx},${y}H${x + w - rx}A${rx},${ry} 0 0 1 ${x + w},${y + ry}V${y + h - ry}A${rx},${ry} 0 0 1 ${x + w - rx},${y + h}H${x + rx}A${rx},${ry} 0 0 1 ${x},${y + h - ry}V${y + ry}A${rx},${ry} 0 0 1 ${x + rx},${y}Z`;
}

function cssColor(v: string | undefined, current: RGBA): RGBA | null {
  if (!v || v === 'none' || v === 'transparent') return null;
  if (v === 'currentColor') return current;
  if (v.startsWith('url(')) return current;
  const hex = v.match(/^#([\da-f]{3,8})$/i);
  if (hex) {
    let h = hex[1];
    if (h.length <= 4) h = [...h].map((c) => c + c).join('');
    const n = (k: number) => parseInt(h.slice(k, k + 2), 16) / 255;
    return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) : 1 };
  }
  const m = v.match(/rgba?\(([^)]+)\)/);
  if (m) {
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return { r: p[0] / 255, g: p[1] / 255, b: p[2] / 255, a: p.length > 3 ? p[3] : 1 };
  }
  return null;
}

interface Shape {
  subs: Sub[];
  fill: RGBA | null;
  /** Gradient fill resolved from a url(#id) reference, if any. */
  fillPaint?: Paint;
  stroke: RGBA | null;
  strokeW: number;
  cap: string;
  join: string;
  evenodd: boolean;
  opacity: number;
  /** stroke-dasharray, in the shape's final px */
  dash?: number[];
}

/** 2x3 affine in SVG order [a b c d e f]: x' = ax + cy + e, y' = bx + dy + f. */
type Mat = [number, number, number, number, number, number];
const MAT_ID: Mat = [1, 0, 0, 1, 0, 0];
const matMul = (m: Mat, n2: Mat): Mat => [
  m[0] * n2[0] + m[2] * n2[1],
  m[1] * n2[0] + m[3] * n2[1],
  m[0] * n2[2] + m[2] * n2[3],
  m[1] * n2[2] + m[3] * n2[3],
  m[0] * n2[4] + m[2] * n2[5] + m[4],
  m[1] * n2[4] + m[3] * n2[5] + m[5],
];
const matApply = (m: Mat, p: Pt): Pt => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];

/** Parses an SVG transform list (translate/scale/rotate/matrix), composed left-to-right. */
function parseSvgTransform(str?: string): Mat {
  let acc = MAT_ID;
  if (!str) return acc;
  for (const t of str.matchAll(/(translate|scale|rotate|matrix)\s*\(([^)]*)\)/g)) {
    const v = t[2].split(/[\s,]+/).filter(Boolean).map(Number);
    let m: Mat = MAT_ID;
    if (t[1] === 'translate') m = [1, 0, 0, 1, v[0] || 0, v[1] || 0];
    else if (t[1] === 'scale') m = [v[0] ?? 1, 0, 0, v[1] ?? v[0] ?? 1, 0, 0];
    else if (t[1] === 'matrix' && v.length === 6) m = v as Mat;
    else if (t[1] === 'rotate') {
      const r = ((v[0] || 0) * Math.PI) / 180;
      const [cos, sin] = [Math.cos(r), Math.sin(r)];
      const [cx, cy] = [v[1] || 0, v[2] || 0];
      // rotate about (cx,cy) = translate · rotate · translate⁻¹
      m = [cos, sin, -sin, cos, cx - cos * cx + sin * cy, cy - sin * cx - cos * cy];
    }
    acc = matMul(acc, m);
  }
  return acc;
}

/** Lucide-style icon markup → drawable shapes in the icon's own pixel space. */
function svgShapes(n: SvgNode, current: RGBA): Shape[] {
  const root = attrs(n.svg.match(/<svg[^>]*>/)?.[0] ?? '');
  const vb = (root.viewBox ?? `0 0 ${n.w} ${n.h}`).split(/[\s,]+/).map(Number);
  let sx = n.w / (vb[2] || n.w);
  let sy = n.h / (vb[3] || n.h);
  let [offX, offY] = [0, 0];
  const pa = root.preserveAspectRatio ?? 'xMidYMid meet';
  if (!/none/.test(pa)) {
    // browsers scale uniformly: "meet" letterboxes, "slice" fills and crops
    const u = /slice/.test(pa) ? Math.max(sx, sy) : Math.min(sx, sy);
    offX = (n.w - (vb[2] || n.w) * u) / 2;
    offY = (n.h - (vb[3] || n.h) * u) / 2;
    sx = sy = u;
  }
  const inherit = { fill: root.fill ?? 'black', stroke: root.stroke, 'stroke-width': root['stroke-width'] ?? '1', 'stroke-linecap': root['stroke-linecap'], 'stroke-linejoin': root['stroke-linejoin'], 'stroke-dasharray': root['stroke-dasharray'] };
  // gradient defs, so url(#id) fills survive as real gradients
  const gradDefs = new Map<string, Paint>();
  for (const gm of n.svg.matchAll(/<(linearGradient|radialGradient)\b([^>]*)>([\s\S]*?)<\/\1>/g)) {
    const ga = attrs(gm[2]);
    if (!ga.id) continue;
    const stops = [...gm[3].matchAll(/<stop\b([^>]*?)\/?>/g)]
      .map((sm) => {
        const sa = attrs(sm[1]);
        const col = cssColor(sa['stop-color'] ?? '#000', current);
        if (!col) return null;
        const op = sa['stop-opacity'] != null ? parseFloat(sa['stop-opacity']) : 1;
        const raw = sa.offset ?? '0';
        const pos = raw.endsWith('%') ? parseFloat(raw) / 100 : parseFloat(raw);
        return { pos: Number.isFinite(pos) ? pos : 0, color: { ...col, a: col.a * op } };
      })
      .filter((x): x is NonNullable<typeof x> => !!x);
    if (stops.length < 2) continue;
    if (gm[1] === 'linearGradient') {
      const [x1, y1, x2, y2] = [parseFloat(ga.x1 ?? '0'), parseFloat(ga.y1 ?? '0'), parseFloat(ga.x2 ?? '1'), parseFloat(ga.y2 ?? '0')];
      gradDefs.set(ga.id, { type: 'GRADIENT_LINEAR', angle: 90 + (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI, stops });
    } else {
      const r = parseFloat(ga.r ?? '0.5');
      gradDefs.set(ga.id, { type: 'GRADIENT_RADIAL', angle: 0, stops, cx: parseFloat(ga.cx ?? '0.5'), cy: parseFloat(ga.cy ?? '0.5'), rx: r, ry: r });
    }
  }
  const groups: { attrs: Record<string, string | undefined>; mat: Mat }[] = [{ attrs: inherit, mat: MAT_ID }];
  const out: Shape[] = [];
  const body = n.svg.replace(/<defs[\s\S]*?<\/defs>/g, '');
  for (const m of body.matchAll(/<(\/?)(g|path|circle|ellipse|rect|line|polyline|polygon)\b([^>]*?)(\/?)>/g)) {
    const [, close, tag, rest, selfClose] = m;
    if (tag === 'g') {
      if (close) groups.pop();
      else if (!selfClose) {
        const ga = attrs(rest);
        const top = groups[groups.length - 1];
        groups.push({ attrs: { ...top.attrs, ...ga }, mat: matMul(top.mat, parseSvgTransform(ga.transform)) });
      }
      continue;
    }
    if (close) continue;
    const own = attrs(rest);
    const top = groups[groups.length - 1];
    const a = { ...top.attrs, ...own } as Record<string, string>;
    // element transform ∘ group transform, then the viewBox mapping, as one affine
    const M = matMul(top.mat, parseSvgTransform(own.transform));
    const F = matMul([sx, 0, 0, sy, offX - vb[0] * sx, offY - vb[1] * sy], M);
    const detScale = Math.sqrt(Math.abs(F[0] * F[3] - F[1] * F[2]));
    const f = (k: string) => parseFloat(a[k] ?? '0') || 0;
    let d = '';
    if (tag === 'path') d = a.d ?? '';
    else if (tag === 'circle') d = ellipse(f('cx'), f('cy'), f('r'), f('r'));
    else if (tag === 'ellipse') d = ellipse(f('cx'), f('cy'), f('rx'), f('ry'));
    else if (tag === 'rect') d = roundedRect(f('x'), f('y'), f('width'), f('height'), f('rx'), f('ry'));
    else if (tag === 'line') d = `M${f('x1')},${f('y1')}L${f('x2')},${f('y2')}`;
    else {
      const pts = (a.points ?? '').trim().split(/[\s,]+/).map(Number);
      d = pts.length >= 4 ? `M${pts[0]},${pts[1]}` + pts.slice(2).reduce((s, v, k) => s + (k % 2 ? `,${v}` : `L${v}`), '') + (tag === 'polygon' ? 'Z' : '') : '';
    }
    const subs = parsePath(d).map((s) => ({
      start: matApply(F, s.start),
      closed: s.closed,
      segs: s.segs.map((g) => {
        const t = (p: Pt): Pt => matApply(F, p);
        return g.kind === 'L' ? { kind: 'L' as const, to: t(g.to) } : { kind: 'C' as const, c1: t(g.c1), c2: t(g.c2), to: t(g.to) };
      }),
    }));
    if (!subs.length) continue;
    const opacity = parseFloat(a.opacity ?? '1') * parseFloat(a['fill-opacity'] ?? '1');
    const gradRef = a.fill?.match(/url\(['"#]*([\w-]+)/);
    const fillPaint = gradRef ? gradDefs.get(gradRef[1]) : undefined;
    out.push({
      subs,
      fillPaint,
      fill: fillPaint ? null : cssColor(a.fill, current),
      stroke: cssColor(a.stroke, current),
      strokeW: (parseFloat(a['stroke-width'] ?? '1') || 1) * (detScale || sx),
      cap: a['stroke-linecap'] === 'round' ? 'ROUND' : a['stroke-linecap'] === 'square' ? 'SQUARE' : 'NONE',
      join: a['stroke-linejoin'] === 'round' ? 'ROUND' : a['stroke-linejoin'] === 'bevel' ? 'BEVEL' : 'MITER',
      evenodd: a['fill-rule'] === 'evenodd',
      opacity: Math.min(1, opacity),
      dash: a['stroke-dasharray'] && a['stroke-dasharray'] !== 'none' ? a['stroke-dasharray'].split(/[\s,]+/).map(parseFloat).filter((v) => Number.isFinite(v) && v >= 0).map((v) => v * (detScale || sx)) : undefined,
    });
  }
  return out;
}

class Bytes {
  private parts: number[] = [];
  private view = new DataView(new ArrayBuffer(4));
  u8(v: number) {
    this.parts.push(v);
  }
  u32(v: number) {
    this.view.setUint32(0, v, true);
    for (let i = 0; i < 4; i++) this.parts.push(this.view.getUint8(i));
  }
  f32(v: number) {
    this.view.setFloat32(0, v, true);
    for (let i = 0; i < 4; i++) this.parts.push(this.view.getUint8(i));
  }
  done() {
    return new Uint8Array(this.parts);
  }
}

/** Path commands blob: 0 close, 1 move, 2 line, 4 cubic; float32 little-endian. */
function commandsBlob(subs: Sub[], [ox, oy]: Pt): Uint8Array {
  const b = new Bytes();
  for (const s of subs) {
    b.u8(1);
    b.f32(s.start[0] - ox);
    b.f32(s.start[1] - oy);
    for (const g of s.segs) {
      if (g.kind === 'L') {
        b.u8(2);
        b.f32(g.to[0] - ox);
        b.f32(g.to[1] - oy);
      } else {
        b.u8(4);
        for (const p of [g.c1, g.c2, g.to]) {
          b.f32(p[0] - ox);
          b.f32(p[1] - oy);
        }
      }
    }
    if (s.closed) b.u8(0);
  }
  return b.done();
}

/** Vector network blob: vertices, segments (with tangents), and one filled region per shape. */
function networkBlob(subs: Sub[], [ox, oy]: Pt, filled: boolean, evenodd: boolean): Uint8Array {
  const verts: Pt[] = [];
  const segs: { a: number; ta: Pt; b: number; tb: Pt }[] = [];
  const loops: number[][] = [];
  const near = (p: Pt, q: Pt) => Math.abs(p[0] - q[0]) < 1e-3 && Math.abs(p[1] - q[1]) < 1e-3;
  for (const s of subs) {
    const first = verts.push([s.start[0] - ox, s.start[1] - oy]) - 1;
    let prev = first;
    let prevPt = s.start;
    const loop: number[] = [];
    s.segs.forEach((g, k) => {
      const last = k === s.segs.length - 1;
      const end = last && s.closed && near(g.to, s.start) ? first : verts.push([g.to[0] - ox, g.to[1] - oy]) - 1;
      const ta: Pt = g.kind === 'C' ? [g.c1[0] - prevPt[0], g.c1[1] - prevPt[1]] : [0, 0];
      const tb: Pt = g.kind === 'C' ? [g.c2[0] - g.to[0], g.c2[1] - g.to[1]] : [0, 0];
      loop.push(segs.push({ a: prev, ta, b: end, tb }) - 1);
      prev = end;
      prevPt = g.to;
    });
    if (s.closed && prev !== first) loop.push(segs.push({ a: prev, ta: [0, 0], b: first, tb: [0, 0] }) - 1);
    if (s.closed) loops.push(loop);
  }
  const b = new Bytes();
  const regions = filled && loops.length ? 1 : 0;
  b.u32(verts.length);
  b.u32(segs.length);
  b.u32(regions);
  for (const v of verts) {
    b.u32(0);
    b.f32(v[0]);
    b.f32(v[1]);
  }
  for (const s of segs) {
    b.u32(0);
    b.u32(s.a);
    b.f32(s.ta[0]);
    b.f32(s.ta[1]);
    b.u32(s.b);
    b.f32(s.tb[0]);
    b.f32(s.tb[1]);
  }
  if (regions) {
    b.u32(evenodd ? 0 : 1); // styleID << 1 | nonzero
    b.u32(loops.length);
    for (const l of loops) {
      b.u32(l.length);
      for (const i of l) b.u32(i);
    }
  }
  return b.done();
}

function bounds(subs: Sub[]): [number, number, number, number] {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  const add = (p: Pt) => {
    x0 = Math.min(x0, p[0]);
    y0 = Math.min(y0, p[1]);
    x1 = Math.max(x1, p[0]);
    y1 = Math.max(y1, p[1]);
  };
  for (const s of subs) {
    add(s.start);
    for (const g of s.segs) {
      add(g.to);
      if (g.kind === 'C') {
        add(g.c1);
        add(g.c2);
      }
    }
  }
  return [x0, y0, x1, y1];
}

/* ---------- tree → node changes ---------- */

class Encoder {
  changes: Change[] = [];
  blobs: { bytes: Uint8Array }[] = [];
  /** shaped text (glyph outlines Figma draws from); null when a font or glyph was missing */
  shapes = new Map<TextNode, Shaped | null>();
  /** guids fixed ahead of encoding: every layer of a component, so instances can point at them */
  pre = new Map<string, GUID>();
  /** component (Board id) → its SYMBOL guid */
  symbols = new Map<string, GUID>();
  /** component property (Board id) → its definition guid */
  propGuids = new Map<string, GUID>();
  propGuid(id: string): GUID {
    let g = this.propGuids.get(id);
    if (!g) this.propGuids.set(id, (g = this.guid()));
    return g;
  }
  /** flow starting points emitted so far (each gets the next position in the page's flow order) */
  flows = 0;
  /** variants (component Board id) whose properties are defined on their set */
  variants = new Set<string>();
  /** component property (Board id) → its type, from every main and set in the copy */
  propTypes = new Map<string, 'BOOLEAN' | 'TEXT' | 'INSTANCE_SWAP'>();
  /** the variant whose layers are being encoded (their property refs point at the variant's child definitions) */
  curVariant: string | null = null;
  /** Figma gives every variant its own child definition of each set property; refs and assignments use those */
  childPropGuid(variantRef: string, propId: string): GUID {
    const k = `${variantRef}\u0000${propId}`;
    let g = this.propGuids.get(k);
    if (!g) this.propGuids.set(k, (g = this.guid()));
    return g;
  }
  /** the definition a layer's ref should point at: the enclosing variant's child, else the main's own */
  refGuid(propId: string): GUID {
    return this.curVariant ? this.childPropGuid(this.curVariant, propId) : this.propGuid(propId);
  }
  private glyphIdx = new Map<string, number>();
  glyph(bytes: Uint8Array) {
    const k = String.fromCharCode(...bytes);
    let i = this.glyphIdx.get(k);
    if (i == null) (i = this.blob(bytes)), this.glyphIdx.set(k, i);
    return i;
  }
  private next = 2;
  blob(bytes: Uint8Array) {
    return this.blobs.push({ bytes }) - 1;
  }
  /** every id of a copy shares one session, fresh per copy: a Figma file owns its own session 1 (its property
   *  definitions live there), and a pasted id that clashes with one of those loses its bindings */
  private session = 0x40000000 + Math.floor(Math.random() * 0x3fffffff);
  guid(): GUID {
    return { sessionID: this.session, localID: this.next++ };
  }
}

/** A black alpha-mask VECTOR cut from a CSS clip-path, inserted as the first (bottom) child. */
function maskVector(enc: Encoder, d: string, guid: GUID): void {
  const subs = parsePath(d);
  if (!subs.length) return;
  const [x0, y0, x1, y1] = bounds(subs);
  const origin: Pt = [x0, y0];
  enc.changes.push({
    guid: enc.guid(),
    phase: 'CREATED',
    parentIndex: { guid, position: position(0) },
    type: 'VECTOR',
    name: 'Mask',
    visible: true,
    opacity: 1,
    mask: true,
    maskType: 'ALPHA',
    size: { x: Math.max(0.01, x1 - x0), y: Math.max(0.01, y1 - y0) },
    transform: { ...IDENTITY, m02: x0, m12: y0 },
    fillPaints: [solid({ r: 0, g: 0, b: 0, a: 1 })],
    strokePaints: [],
    strokeWeight: 0,
    strokeAlign: 'CENTER',
    vectorData: { vectorNetworkBlob: enc.blob(networkBlob(subs, origin, true, false)), normalizedSize: { x: Math.max(0.01, x1 - x0), y: Math.max(0.01, y1 - y0) } },
    fillGeometry: [{ windingRule: 'NONZERO', commandsBlob: enc.blob(commandsBlob(subs, origin)), styleID: 0 }],
    stackPositioning: 'ABSOLUTE',
  });
}

/** Fractional-index positions that sort in child order. */
/** A flow position Figma's own short keys ('"', '#', …) never collide with: 'P' then five chars from the paste id. */
const flowPosition = (i: number) => 'P' + [...Array(5)].map((_, k) => String.fromCharCode(35 + ((Math.floor(Math.random() * 1e9) + i + k * 7) % 88))).join('');
const position = (i: number) => String.fromCharCode(33 + Math.floor(i / 90)) + String.fromCharCode(33 + (i % 90));

/* ---------- prototype: the Board's reactions as Figma's prototypeInteractions ---------- */

const KEY_CODES: Record<string, number> = { Space: 32, Enter: 13, Escape: 27, Tab: 9, Backspace: 8, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 };
function keyCodeOf(code: string): number | null {
  if (code in KEY_CODES) return KEY_CODES[code];
  const m = code.match(/^Key([A-Z])$/);
  if (m) return m[1].charCodeAt(0);
  const d = code.match(/^Digit(\d)$/);
  if (d) return 48 + Number(d[1]);
  return null;
}
export function codeOfKeyCode(k: number): string | null {
  for (const [c, v] of Object.entries(KEY_CODES)) if (v === k) return c;
  if (k >= 65 && k <= 90) return `Key${String.fromCharCode(k)}`;
  if (k >= 48 && k <= 57) return `Digit${k - 48}`;
  return null;
}

/** Move/push/slide: the Board names the direction the screen moves; Figma names where it comes from. */
const FROM: Record<Direction, string> = { LEFT: 'RIGHT', RIGHT: 'LEFT', TOP: 'BOTTOM', BOTTOM: 'TOP' };
export function transitionTypeOf(t: Transition | undefined): string {
  if (!t || t.type === 'INSTANT') return 'INSTANT_TRANSITION';
  const dir = t.direction ?? 'LEFT';
  switch (t.type) {
    case 'DISSOLVE':
      return 'DISSOLVE';
    case 'SMART_ANIMATE':
      return 'SMART_ANIMATE';
    case 'MOVE_IN':
      return `MOVE_FROM_${FROM[dir]}`;
    case 'MOVE_OUT':
      return `MOVE_OUT_TO_${dir}`;
    case 'PUSH':
      return `PUSH_FROM_${FROM[dir]}`;
    case 'SLIDE_IN':
      return `SLIDE_FROM_${FROM[dir]}`;
    case 'SLIDE_OUT':
      return `SLIDE_OUT_TO_${dir}`;
  }
}
const EASING_OUT: Record<Easing, string> = {
  EASE_IN: 'IN_CUBIC',
  EASE_OUT: 'OUT_CUBIC',
  EASE_IN_AND_OUT: 'INOUT_CUBIC',
  LINEAR: 'LINEAR',
  EASE_IN_BACK: 'IN_BACK_CUBIC',
  EASE_OUT_BACK: 'OUT_BACK_CUBIC',
  EASE_IN_AND_OUT_BACK: 'INOUT_BACK_CUBIC',
  CUSTOM_BEZIER: 'CUSTOM_CUBIC',
  GENTLE: 'GENTLE_SPRING',
  QUICK: 'SPRING_PRESET_ONE',
  BOUNCY: 'SPRING_PRESET_TWO',
  SLOW: 'SPRING_PRESET_THREE',
  CUSTOM_SPRING: 'CUSTOM_SPRING',
};
function transitionFields(t: Transition | undefined): Change {
  const out: Change = { transitionType: transitionTypeOf(t), transitionDuration: t?.duration ?? 0.3, easingType: t ? EASING_OUT[t.easing] : 'OUT_CUBIC' };
  if (t?.easing === 'CUSTOM_BEZIER' && t.bezier) out.easingFunction = t.bezier;
  if (t?.easing === 'CUSTOM_SPRING' && t.spring) out.easingFunction = [t.spring.mass, t.spring.stiffness, t.spring.damping, 0];
  if (t?.matchLayers) out.transitionShouldSmartAnimate = true;
  return out;
}
function actionOut(enc: Encoder, a: PAction): Change | null {
  if (a.type === 'NODE') {
    const dest = a.destination ? enc.pre.get(a.destination) : undefined;
    if (!dest) return null; // the destination isn't in this copy
    const nav = a.navigation === 'CHANGE_TO' ? 'SWAP_STATE' : a.navigation;
    return { connectionType: 'INTERNAL_NODE', navigationType: nav, transitionNodeID: dest, transitionPreserveScroll: !!a.preserveScroll, transitionResetInteractiveComponents: !!a.resetComponents, transitionResetScrollPosition: !!a.resetScroll, ...transitionFields(a.transition) };
  }
  if (a.type === 'BACK') return { connectionType: 'BACK', ...transitionFields(a.transition) };
  if (a.type === 'CLOSE') return { connectionType: 'CLOSE', ...transitionFields(a.transition) };
  if (a.type === 'URL') return { connectionType: 'URL', connectionURL: a.url, openUrlInNewTab: true };
  // variable actions point at Board variables, which Figma can't resolve: left out
  return null;
}
const TRIGGER_OUT: Record<TriggerType, string> = { NONE: 'NONE', ON_CLICK: 'ON_CLICK', ON_DRAG: 'DRAG', ON_HOVER: 'ON_HOVER', ON_PRESS: 'ON_PRESS', MOUSE_ENTER: 'MOUSE_ENTER', MOUSE_LEAVE: 'MOUSE_LEAVE', MOUSE_DOWN: 'MOUSE_DOWN', MOUSE_UP: 'MOUSE_UP', AFTER_TIMEOUT: 'AFTER_TIMEOUT', ON_KEY_DOWN: 'ON_KEY_DOWN' };
function interactionOut(enc: Encoder, r: Reaction): Change | null {
  if (r.trigger.type === 'NONE') return null; // a trigger-less interaction does nothing; left out of the copy
  const actions = r.actions.map((a) => actionOut(enc, a)).filter((a): a is Change => !!a);
  if (!actions.length) return null;
  const t = r.trigger;
  const event: Change = { interactionType: TRIGGER_OUT[t.type], interactionMaintained: t.type === 'ON_HOVER' || t.type === 'ON_PRESS', interactionDuration: t.delay ?? 0, transitionTimeout: t.timeout ?? 0 };
  if (t.type === 'ON_KEY_DOWN') event.keyTrigger = { keyCodes: (t.keys ?? []).map(keyCodeOf).filter((k): k is number => k != null), triggerDevice: 'KEYBOARD' };
  return { id: enc.guid(), event, actions, isDeleted: false, stateManagementVersion: 1 };
}

/** Prototype, mask and property-binding fields shared by every node type. */
function extras(enc: Encoder, n: TreeNode, c: Change) {
  if (n.reactions?.length) {
    const list = n.reactions.map((r) => interactionOut(enc, r)).filter((r): r is Change => !!r);
    if (list.length) c.prototypeInteractions = list;
  }
  if (n.overlay) {
    c.overlayPositionType = n.overlay.position;
    if (n.overlay.position === 'MANUAL') c.overlayRelativePosition = { x: n.overlay.x ?? 0, y: n.overlay.y ?? 0 };
    c.overlayBackgroundInteraction = n.overlay.closeOutside === false ? 'NONE' : 'CLOSE_ON_CLICK_OUTSIDE';
    const bg = n.overlay.background !== false;
    const h = (n.overlay.bgColor ?? '#000000').replace('#', '').padEnd(6, '0');
    c.overlayBackgroundAppearance = { backgroundType: bg ? 'SOLID_COLOR' : 'NONE', backgroundColor: { r: parseInt(h.slice(0, 2), 16) / 255, g: parseInt(h.slice(2, 4), 16) / 255, b: parseInt(h.slice(4, 6), 16) / 255, a: n.overlay.bgOpacity ?? 0.25 } };
  }
  if (n.overflow && n.overflow !== 'NONE') c.scrollDirection = n.overflow;
  // a flow's position orders it in the page's flow list (a fractional index between '!' and '~'); a position the
  // page already uses for another flow drops the pasted one, so each start gets a fresh one past Figma's short keys
  if (n.flow) c.prototypeStartingPoint = { name: n.flow, description: '', position: flowPosition(enc.flows++) };
  // Figma's constraints (Board MIN/MAX/CENTER/STRETCH/SCALE are Figma's names)
  if (n.scrollBehavior) c.scrollBehavior = n.scrollBehavior === 'FIXED' ? 'FIXED_WHEN_CHILD_OF_SCROLLING_FRAME' : 'STICKY_SCROLLS';
  if (n.constraints) {
    c.horizontalConstraint = n.constraints.h;
    c.verticalConstraint = n.constraints.v;
  }
  if (n.mask) {
    c.mask = true;
    c.maskType = n.maskType === 'VECTOR' ? 'OUTLINE' : n.maskType === 'LUMINANCE' ? 'LUMINANCE' : 'ALPHA';
  }
  // Figma's min / max (a vector per pair: 0 = no min; a max needs both axes), plus the Board's layout extras
  // in plugin data so a paste back into Form keeps them exactly
  if (n.minW != null || n.minH != null) c.minSize = { value: { x: n.minW ?? 0, y: n.minH ?? 0 } };
  if (n.maxW != null && n.maxH != null) c.maxSize = { value: { x: n.maxW, y: n.maxH } };
  const lay: Record<string, unknown> = {};
  for (const k of ['minW', 'maxW', 'minH', 'maxH', 'alignSelf', 'shrink', 'keepWords', 'margin', 'anchorX', 'pct', 'baselineShift'] as const) if (n[k] != null && n[k] !== false) lay[k] = n[k];
  if (Object.keys(lay).length) c.pluginData = [...((c.pluginData as Change[] | undefined) ?? []), { pluginID: 'form', key: 'layout', value: JSON.stringify(lay) }];
  if (n.propRefs) {
    // a layer bound to a property: Figma reads the binding from the layer's parameter-consumption map (a
    // property reference per field) — exactly what its own copies carry; the older componentPropRefs is not
    // written any more, and a paste carrying it loses the binding
    const entries: Change[] = [];
    const bind = (id: string, field: string, resolved: string) =>
      entries.push({ variableData: { value: { propRefValue: { defId: enc.refGuid(id) } }, dataType: 'PROP_REF', resolvedDataType: resolved }, variableField: field });
    if (n.propRefs.visible) bind(n.propRefs.visible, 'VISIBLE', 'BOOLEAN');
    if (n.propRefs.text) bind(n.propRefs.text, 'TEXT_DATA', 'TEXT_DATA');
    if (n.propRefs.swap) bind(n.propRefs.swap, 'OVERRIDDEN_SYMBOL_ID', 'SYMBOL_ID');
    if (entries.length) c.parameterConsumptionMap = { entries };
    if (n.propRefs.slot) c.pluginData = [...((c.pluginData as Change[] | undefined) ?? []), { pluginID: 'form', key: 'slotRef', value: n.propRefs.slot }];
  }
}

function base(n: TreeNode, guid: GUID, parent: GUID, index: number, x: number, y: number, type: string): Change {
  return {
    guid,
    phase: 'CREATED',
    parentIndex: { guid: parent, position: position(index) },
    type,
    name: n.name,
    visible: !n.hidden,
    opacity: n.opacity ?? 1,
    ...(n.blend && BLEND_OUT[n.blend] ? { blendMode: BLEND_OUT[n.blend] } : {}),
    size: { x: Math.max(0.01, n.w), y: Math.max(0.01, n.h) },
    transform: { ...IDENTITY, m02: x, m12: y },
    // effects Figma can't hold as themselves travel in plugin data and come back on a paste into Form
    ...(n.fx ? { pluginData: [{ pluginID: 'form', key: 'fx', value: JSON.stringify(n.fx) }] } : {}),
  };
}

/** The Board's CSS blend names → Figma's. */
const BLEND_OUT: Record<string, string> = {
  'pass-through': 'PASS_THROUGH', normal: 'NORMAL', darken: 'DARKEN', multiply: 'MULTIPLY', 'plus-darker': 'LINEAR_BURN', 'color-burn': 'COLOR_BURN',
  lighten: 'LIGHTEN', screen: 'SCREEN', 'plus-lighter': 'LINEAR_DODGE', 'color-dodge': 'COLOR_DODGE', overlay: 'OVERLAY', 'soft-light': 'SOFT_LIGHT', 'hard-light': 'HARD_LIGHT',
  difference: 'DIFFERENCE', exclusion: 'EXCLUSION', hue: 'HUE', saturation: 'SATURATION', color: 'COLOR', luminosity: 'LUMINOSITY',
};

/** Fill / Hug / Fixed and absolute positioning inside an auto-layout parent. */
function childSizing(c: Change, n: TreeNode, parent: FrameNode | null) {
  if (!parent || parent.layout === 'NONE') return;
  if (n.abs) {
    c.stackPositioning = 'ABSOLUTE';
    return;
  }
  const primary = parent.layout === 'H' ? n.sizeH : n.sizeV;
  const counter = parent.layout === 'H' ? n.sizeV : n.sizeH;
  if (primary === 'FILL') c.stackChildPrimaryGrow = 1;
  if (counter === 'FILL') c.stackChildAlignSelf = 'STRETCH';
}

/** The glyph layout Figma draws a text from (see text()). */
function derived(enc: Encoder, shaped: Shaped) {
  return {
    layoutSize: shaped.size,
    baselines: shaped.baselines,
    glyphs: shaped.glyphs.map((g) => ({ commandsBlob: enc.glyph(g.blob), position: { x: g.x, y: g.y }, styleID: g.styleID, fontSize: g.fontSize, firstCharacter: g.firstCharacter, advance: g.advance, rotation: 0 })),
    ...(shaped.decorations.length ? { decorations: shaped.decorations } : {}),
    fontMetaData: shaped.fonts,
    logicalIndexToCharacterOffsetMap: shaped.offsets,
    derivedLines: [{ directionality: 'LTR' }],
    truncationStartIndex: shaped.truncationStartIndex,
    truncatedHeight: shaped.truncatedHeight,
  };
}

/** An instance's changed layers, as Figma stores them: one override per main layer, holding only the changed fields. */
function symbolOverrides(enc: Encoder, inst: FrameNode): Change[] {
  const out: Change[] = [];
  const walk = (t: TreeNode) => {
    const target = t.mainRef ? enc.pre.get(t.mainRef) : undefined;
    if (target && t.overrides?.length) {
      const o: Change = { guidPath: { guids: [target] } };
      for (const k of t.overrides) {
        if (k === 'fills' && t.t !== 'svg') o.fillPaints = t.t === 'frame' ? paints(t.fills) : [solid(t.runs[0].color)];
        else if (k === 'strokes' && t.t === 'frame') o.strokePaints = paints(t.strokes);
        else if (k === 'opacity') o.opacity = t.opacity ?? 1;
        else if (k === 'name') o.name = t.name;
        else if ((k === 'w' || k === 'h') && t.t === 'frame') o.size = { x: Math.max(0.01, t.w), y: Math.max(0.01, t.h) };
        else if (k === 'text' && t.t === 'text') {
          const characters = t.runs.map((r) => r.text).join('');
          o.textData = { characters, lines: characters.split('\n').map(() => ({ lineType: 'PLAIN', styleId: 0, indentationLevel: 0, sourceDirectionality: 'AUTO', listStartOffset: 0, isFirstLineOfList: false })) };
          const sh = enc.shapes.get(t);
          if (sh) o.derivedTextData = derived(enc, sh);
        }
      }
      if (Object.keys(o).length > 1) out.push(o);
    }
    if (t.t === 'frame') t.children.forEach(walk);
  };
  inst.children.forEach(walk);
  return out;
}

function frame(enc: Encoder, n: FrameNode, guid: GUID, parent: GUID, index: number, parentNode: FrameNode | null, x: number, y: number) {
  // an instance whose component travels with the paste is a real INSTANCE (no children of its own: Figma
  // derives them from the component, plus the overrides below); otherwise it pastes as a frame
  const linked = n.kind === 'INSTANCE' && n.ref && enc.symbols.has(n.ref);
  const c = base(n, guid, parent, index, x, y, n.kind === 'COMPONENT' ? 'SYMBOL' : linked ? 'INSTANCE' : 'FRAME');
  if (n.kind === 'COMPONENT_SET') c.isStateGroup = true;
  if (linked) c.symbolData = { symbolID: enc.symbols.get(n.ref!), symbolOverrides: symbolOverrides(enc, n), uniformScaleFactor: 1 };
  extras(enc, n, c);
  // component properties, as Figma stores them: definitions on the main (or on the set, with a child
  // definition per variant pointing at the set's), values on the instance — each carrying the value twice,
  // as the legacy ComponentPropValue and as the VariableData Figma reads today
  const propValue = (type: 'BOOLEAN' | 'TEXT' | 'INSTANCE_SWAP', v: unknown): { value: Change; varValue: Change } | null => {
    if (type === 'BOOLEAN') {
      const b = v === true;
      return { value: { boolValue: b }, varValue: { value: { boolValue: b }, dataType: 'BOOLEAN', resolvedDataType: 'BOOLEAN' } };
    }
    if (type === 'TEXT') {
      const characters = String(v ?? '');
      return { value: { textValue: { characters } }, varValue: { value: { textDataValue: { characters } }, dataType: 'TEXT_DATA', resolvedDataType: 'TEXT_DATA' } };
    }
    const g = typeof v === 'string' ? enc.symbols.get(v) : undefined;
    return g ? { value: { guidValue: g }, varValue: { value: { symbolIdValue: { guid: g } }, dataType: 'SYMBOL_ID', resolvedDataType: 'SYMBOL_ID' } } : null;
  };
  // slot properties have no field in the clipboard schema Form writes: they travel as Form's own plugin data
  const slotProps = (n.props ?? []).filter((p) => p.type === 'SLOT');
  if (slotProps.length && (n.kind === 'COMPONENT' || n.kind === 'COMPONENT_SET')) c.pluginData = [...((c.pluginData as Change[] | undefined) ?? []), { pluginID: 'form', key: 'slots', value: JSON.stringify(slotProps) }];
  const figmaProps = (n.props ?? []).filter((p) => p.type !== 'SLOT');
  if (figmaProps.length && (n.kind === 'COMPONENT' || n.kind === 'COMPONENT_SET')) {
    c.componentPropDefs = figmaProps.map((p, i) => {
      const def: Change = { id: enc.propGuid(p.id), name: p.name, type: p.type === 'BOOLEAN' ? 'BOOL' : p.type === 'TEXT' ? 'TEXT' : 'INSTANCE_SWAP', sortPosition: position(i), preferredValues: {} };
      const v = propValue(p.type as 'BOOLEAN' | 'TEXT' | 'INSTANCE_SWAP', p.default);
      if (v) (def.initialValue = v.value), (def.varValue = v.varValue);
      return def;
    });
  }
  const setProps = n.kind === 'COMPONENT' && parentNode?.kind === 'COMPONENT_SET' ? parentNode.props?.filter((p) => p.type !== 'SLOT') : undefined;
  if (setProps?.length && n.ref) {
    const ref = n.ref;
    c.componentPropDefs = setProps.map((p) => ({ id: enc.childPropGuid(ref, p.id), parentPropDefId: enc.propGuid(p.id) }));
  }
  if (linked && n.propValues) {
    const ref = n.ref!;
    c.componentPropAssignments = Object.entries(n.propValues).flatMap(([pid, v]) => {
      const type = enc.propTypes.get(pid) ?? (typeof v === 'boolean' ? 'BOOLEAN' : enc.symbols.has(v) ? 'INSTANCE_SWAP' : 'TEXT');
      const pv = propValue(type, v);
      return pv ? [{ defID: enc.variants.has(ref) ? enc.childPropGuid(ref, pid) : enc.propGuid(pid), ...pv }] : [];
    });
  }
  const [tl, tr, br, bl] = n.radius;
  Object.assign(c, {
    fillPaints: paints(n.fills),
    strokePaints: n.strokeW ? paints(n.strokes) : [],
    strokeWeight: n.strokeW || 1,
    strokeAlign: 'INSIDE',
    strokeJoin: 'MITER',
    effects: effects(n.effects),
    cornerRadius: tl,
    rectangleTopLeftCornerRadius: tl,
    rectangleTopRightCornerRadius: tr,
    rectangleBottomRightCornerRadius: br,
    rectangleBottomLeftCornerRadius: bl,
    rectangleCornerRadiiIndependent: !(tl === tr && tr === br && br === bl),
    frameMaskDisabled: !n.clip,
  });
  // Figma's stroke settings: alignment, individual weights, dashes, cap, join, miter, dynamic; the Board's own
  // (width profile, brush) ride along in plugin data and come back on a paste into Form
  const sk = n.stroke;
  if (sk && n.strokeW) {
    if (sk.align) c.strokeAlign = sk.align;
    if (sk.sides) {
      const [t, r, b, l] = sk.sides;
      Object.assign(c, { borderStrokeWeightsIndependent: true, borderTopWeight: t, borderRightWeight: r, borderBottomWeight: b, borderLeftWeight: l, borderTopHidden: !t, borderRightHidden: !r, borderBottomHidden: !b, borderLeftHidden: !l });
    }
    if (sk.dashes?.length) c.dashPattern = sk.dashes;
    if (sk.cap && sk.cap !== 'NONE') c.strokeCap = sk.cap;
    if (sk.join) c.strokeJoin = sk.join;
    if (sk.miterLimit) c.miterLimit = sk.miterLimit;
    if (sk.dynamic) c.dynamicStrokeSettings = sk.dynamic;
    if (sk.form) c.pluginData = [...((c.pluginData as Change[] | undefined) ?? []), { pluginID: 'form', key: 'stroke', value: JSON.stringify(sk.form) }];
  }
  if (n.layout !== 'NONE') {
    const hz = n.layout === 'H';
    const hug = (s: string) => (s === 'HUG' ? 'RESIZE_TO_FIT_WITH_IMPLICIT_SIZE' : 'FIXED');
    const stroke = n.strokeW && n.strokes.some((p) => (p as { visible?: boolean }).visible !== false) ? n.strokeW : 0;
    // the tree's padding is measured from the frame's edge (CSS padding + border). When every side has room
    // for the stroke, Figma's "borders take space" counts it once, inside the padding; a frame whose padding
    // is thinner than its stroke keeps its content where it is (the stroke draws over it, as in the Board)
    const takes = stroke > 0 && n.pad.every((p) => p >= stroke);
    const bw = takes ? stroke : 0;
    Object.assign(c, {
      stackMode: hz ? 'HORIZONTAL' : 'VERTICAL',
      stackSpacing: n.gap, // kept under Auto (space-between) too, as Figma does: it returns if spacing is set back to fixed
      stackVerticalPadding: Math.max(0, n.pad[0] - bw),
      stackPaddingRight: Math.max(0, n.pad[1] - bw),
      stackPaddingBottom: Math.max(0, n.pad[2] - bw),
      stackHorizontalPadding: Math.max(0, n.pad[3] - bw),
      stackPrimaryAlignItems: n.main,
      stackCounterAlignItems: n.cross === 'BASELINE' && !hz ? 'MIN' : n.cross,
      // a FILL child is sized by its parent; its own axis setting stays fixed
      stackPrimarySizing: hug(hz ? n.sizeH : n.sizeV),
      stackCounterSizing: hug(hz ? n.sizeV : n.sizeH),
      stackLayoutVersion: 1,
      bordersTakeSpace: stroke > 0 ? takes : true,
    });
    if (n.wrap) {
      c.stackWrap = 'WRAP';
      if (n.crossGap != null) c.stackCounterSpacing = n.crossGap;
    }
    // text children get stretched on the cross axis (see text()); a parent that hugs that axis would
    // then size from them while they size from it, and collapse — pin it at its measured size
    if (n.children.some((k) => k.t === 'text' && !k.abs && !enc.shapes.get(k)) && (hz ? n.sizeV : n.sizeH) === 'HUG') c.stackCounterSizing = 'FIXED';
  }
  childSizing(c, n, parentNode);
  if (n.clipPathD) c.frameMaskDisabled = true; // the mask does the clipping
  // a clipping sibling above a mask makes Figma's paste import drop the mask entirely
  if (parentNode?.clipPathD) c.frameMaskDisabled = true;
  enc.changes.push(c);
  if (n.clipPathD) maskVector(enc, n.clipPathD, guid);
  if (!linked) {
    const prev = enc.curVariant;
    if (setProps?.length) enc.curVariant = n.ref ?? null;
    n.children.forEach((child, i) => node(enc, child, guid, i + 1, n));
    enc.curVariant = prev;
  }
}

function text(enc: Encoder, n: TextNode, guid: GUID, parent: GUID, index: number, parentNode: FrameNode | null, x: number, y: number) {
  const c = base(n, guid, parent, index, x, y, 'TEXT');
  extras(enc, n, c);
  const first = n.runs[0];
  const characters = n.runs.map((r) => r.text).join('');
  const key = (r: TextNode['runs'][number]) => `${r.weight}|${r.italic}|${r.size}|${r.color.r},${r.color.g},${r.color.b},${r.color.a}|${r.underline}|${r.strike}`;
  const styles = new Map<string, number>([[key(first), 0]]);
  const overrides: Change[] = [];
  const ids: number[] = [];
  for (const r of n.runs) {
    let id = styles.get(key(r));
    if (id == null) {
      id = styles.size;
      styles.set(key(r), id);
      overrides.push({
        styleID: id,
        fontName: fontName(n.family, r.weight, r.italic),
        fontSize: r.size,
        fillPaints: [solid(r.color)],
        textDecoration: r.underline ? 'UNDERLINE' : r.strike ? 'STRIKETHROUGH' : 'NONE',
      });
    }
    for (let k = 0; k < r.text.length; k++) ids.push(id);
  }
  const wraps = n.sizeH !== 'HUG';
  // the true box and sizing travel with the layer (Figma keeps plugin data), so pasting back into Form is
  // exact even though the Figma-side size is bent below to make Figma lay the text out
  const orig = (n as TextNode & { orig?: { sizeH: string; sizeV: string } }).orig ?? { sizeH: n.sizeH, sizeV: n.sizeV };
  c.pluginData = [...((c.pluginData as Change[] | undefined) ?? []), { pluginID: 'form', key: 'box', value: JSON.stringify({ w: n.w, h: n.h, sizeH: orig.sizeH, sizeV: orig.sizeV, chars: characters }) }];
  Object.assign(c, {
    fontSize: first.size,
    fontName: fontName(n.family, first.weight, first.italic),
    fillPaints: [solid(first.color)],
    textDecoration: first.underline ? 'UNDERLINE' : first.strike ? 'STRIKETHROUGH' : 'NONE',
    lineHeight: n.line ? { value: n.line, units: 'PIXELS' } : { value: 100, units: 'PERCENT' },
    letterSpacing: { value: n.tracking || 0, units: 'PIXELS' },
    textAlignHorizontal: n.align,
    textAlignVertical: 'TOP',
    textCase: n.upper ? 'UPPER' : 'ORIGINAL',
    textAutoResize: wraps ? 'HEIGHT' : 'WIDTH_AND_HEIGHT',
    textData: {
      characters,
      ...(overrides.length ? { characterStyleIDs: ids, styleOverrideTable: overrides } : {}),
      lines: characters.split('\n').map(() => ({ lineType: 'PLAIN', styleId: 0, indentationLevel: 0, sourceDirectionality: 'AUTO', listStartOffset: 0, isFirstLineOfList: false })),
    },
    fontVariantNumericSpacing: n.tnum ? 'TABULAR' : 'NORMAL',
    fontVariantCommonLigatures: true,
    fontVariantContextualLigatures: true,
    textUserLayoutVersion: 5,
    textExplicitLayoutVersion: 1,
    textBidiVersion: 1,
    fontVersion: '',
    fontVariations: [],
    emojiImageSet: 'APPLE',
    textDecorationSkipInk: true,
    autoRename: false,
    strokeWeight: 1,
    strokeAlign: 'OUTSIDE',
    strokeJoin: 'MITER',
  });
  if (n.truncate) {
    c.textTruncation = 'ENDING';
    c.maxLines = 1;
  }
  childSizing(c, n, parentNode);
  // With glyphs, Figma draws the text as sent: keep its true sizing (Hug → auto width, Fill or Fixed
  // width → auto height, truncated → fixed), with no stretch and no wrapper.
  const shaped = enc.shapes.get(n);
  if (shaped) {
    c.textAutoResize = n.sizeH === 'HUG' ? 'WIDTH_AND_HEIGHT' : n.truncate ? 'NONE' : 'HEIGHT';
    c.textUserLayoutVersion = 4;
    c.derivedTextData = derived(enc, shaped);
    enc.changes.push(c);
    return;
  }
  // No glyphs (a font or glyph we couldn't load): Figma only lays text out on paste when auto layout resizes it.
  // So every text stretches on its parent's cross axis, aligned the way the parent aligned it:
  // a row keeps hug width (height fills, text centred like the row); a column fills width.
  if (parentNode && parentNode.layout !== 'NONE' && !n.abs) {
    c.stackChildAlignSelf = 'STRETCH';
    const cross = parentNode.cross === 'BASELINE' ? 'CENTER' : parentNode.cross;
    if (parentNode.layout === 'H') {
      c.textAlignVertical = { MIN: 'TOP', CENTER: 'CENTER', MAX: 'BOTTOM' }[cross];
      // a stretched text keeps its width fixed; Figma's metrics run a touch wider than the browser's,
      // so give single-line labels room, and keep a lone or centred label centred in that room
      if (n.sizeH !== 'FILL') {
        c.size = { x: Math.ceil(n.w * 1.06 + 2), y: c.size.y };
        if (n.align === 'LEFT' && parentNode.main === 'CENTER') c.textAlignHorizontal = 'CENTER';
      }
      // Figma only lays a pasted text out (and draws it) when the paste RESIZES it. A "1px short"
      // nudge can still coincide with the stretch target (15 → 14 in a 14px-inner pill), leaving the
      // text blank — so store the cross axis at 1px, which no real row or column ever resolves to.
      c.size = { x: c.size.x, y: 1 };
    } else {
      if (n.sizeH === 'HUG' && n.align === 'LEFT') c.textAlignHorizontal = { MIN: 'LEFT', CENTER: 'CENTER', MAX: 'RIGHT' }[cross];
      c.size = { x: 1, y: c.size.y };
    }
  }
  enc.changes.push(c);
}

function svg(enc: Encoder, n: SvgNode, guid: GUID, parent: GUID, index: number, parentNode: FrameNode | null, x: number, y: number) {
  const c = base(n, guid, parent, index, x, y, 'FRAME');
  extras(enc, n, c);
  // browsers clip SVG content to the viewport unless overflow is explicitly visible
  const rootTag = n.svg.match(/<svg[^>]*>/)?.[0] ?? '';
  const noClip = /overflow\s*[:=]\s*["']?\s*visible/.test(rootTag);
  const [rtl, rtr, rbr, rbl] = n.radius ?? [0, 0, 0, 0];
  Object.assign(c, {
    fillPaints: [],
    frameMaskDisabled: noClip && !n.radius,
    strokeWeight: 1,
    strokeAlign: 'INSIDE',
    strokeJoin: 'MITER',
    cornerRadius: rtl,
    rectangleTopLeftCornerRadius: rtl,
    rectangleTopRightCornerRadius: rtr,
    rectangleBottomRightCornerRadius: rbr,
    rectangleBottomLeftCornerRadius: rbl,
    rectangleCornerRadiiIndependent: !(rtl === rtr && rtr === rbr && rbr === rbl),
  });
  childSizing(c, n, parentNode);
  if (n.clipPathD) c.frameMaskDisabled = true;
  // a clipping sibling above a mask makes Figma's paste import drop the mask entirely;
  // the mask clips tighter than the viewport anyway
  if (parentNode?.clipPathD) c.frameMaskDisabled = true;
  enc.changes.push(c);
  if (n.clipPathD) maskVector(enc, n.clipPathD, guid);
  const current = { r: 0, g: 0, b: 0, a: 1 };
  const cm = n.svg.match(/color\s*[:=]\s*"?([^";]+)/);
  const cur = (cm && cssColor(cm[1].trim(), current)) || current;
  svgShapes(n, cur).forEach((s, i) => {
    const [x0, y0, x1, y1] = bounds(s.subs);
    const origin: Pt = [x0, y0];
    const size = { x: Math.max(0.01, x1 - x0), y: Math.max(0.01, y1 - y0) };
    const filled = !!s.fill || !!s.fillPaint;
    const v: Change = {
      guid: enc.guid(),
      phase: 'CREATED',
      parentIndex: { guid, position: position(i + 1) },
      type: 'VECTOR',
      name: 'Vector',
      visible: true,
      opacity: s.opacity,
      size,
      transform: { ...IDENTITY, m02: x0, m12: y0 },
      fillPaints: s.fillPaint ? paints([s.fillPaint]) : filled ? [solid(s.fill!)] : [],
      strokePaints: s.stroke ? [solid(s.stroke)] : [],
      strokeWeight: s.stroke ? s.strokeW : 0,
      strokeAlign: 'CENTER',
      strokeCap: s.cap,
      strokeJoin: s.join,
      ...(s.dash?.length ? { dashPattern: s.dash } : {}),
      vectorData: { vectorNetworkBlob: enc.blob(networkBlob(s.subs, origin, filled, s.evenodd)), normalizedSize: size },
      fillGeometry: filled ? [{ windingRule: s.evenodd ? 'ODD' : 'NONZERO', commandsBlob: enc.blob(commandsBlob(s.subs, origin)), styleID: 0 }] : [],
    };
    enc.changes.push(v);
  });
}

function node(enc: Encoder, n: TreeNode, parent: GUID, index: number, parentNode: FrameNode | null) {
  const guid = (n.bid ? enc.pre.get(n.bid) : undefined) ?? enc.guid();
  // a root keeps its offset from the copy's top-left, so several copied layers paste in the same arrangement
  const [x, y] = parentNode ? [n.x, n.y] : [n.x || 0, n.y || 0];
  if (n.t === 'frame') frame(enc, n, guid, parent, index, parentNode, x, y);
  else if (n.t === 'text') {
    // Figma lays a pasted text out (and draws it) only when auto layout resizes it. A text with no
    // auto-layout parent, or positioned absolutely, would paste invisible — so it travels inside a
    // tight auto-layout wrapper at the same place (the Board's Figma import collapses it again).
    if ((!parentNode || parentNode.layout === 'NONE' || n.abs) && !enc.shapes.get(n)) {
      const wrap: FrameNode = {
        t: 'frame',
        name: n.name,
        x: n.x,
        y: n.y,
        w: n.w,
        h: n.h,
        abs: n.abs,
        sizeH: 'FIXED',
        sizeV: 'FIXED',
        layout: 'H',
        gap: 0,
        pad: [0, 0, 0, 0],
        main: n.align === 'CENTER' ? 'CENTER' : n.align === 'RIGHT' ? 'MAX' : 'MIN',
        cross: 'MIN',
        fills: [],
        strokes: [],
        strokeW: 0,
        radius: [0, 0, 0, 0],
        effects: [],
        clip: false,
        children: [{ ...n, x: 0, y: 0, abs: false, sizeH: n.sizeH === 'HUG' ? 'HUG' : 'FILL', sizeV: 'FILL', orig: { sizeH: n.sizeH, sizeV: n.sizeV } } as TextNode],
      };
      frame(enc, wrap, guid, parent, index, parentNode, x, y);
    } else text(enc, n, guid, parent, index, parentNode, x, y);
  } else svg(enc, n, guid, parent, index, parentNode, x, y);
}

/** Figma clipboard HTML for a payload: paste it on the canvas with ⌘V. */
/** Options for an experiment: which Figma file the paste claims to come from (Figma treats a paste from the open file differently). */
export interface ClipboardOptions {
  fileKey?: string;
}

export async function figmaClipboardHtml(payload: FigmaPayload | FigmaPayload[], opts: ClipboardOptions = {}): Promise<string> {
  const payloads = Array.isArray(payload) ? payload : [payload];
  const enc = new Encoder();
  const DOC = { sessionID: 0, localID: 0 };
  const PAGE = { sessionID: 0, localID: 1 };
  enc.changes.push(
    { guid: DOC, phase: 'CREATED', type: 'DOCUMENT', name: 'Document', visible: true, opacity: 1, transform: IDENTITY },
    { guid: PAGE, phase: 'CREATED', parentIndex: { guid: DOC, position: '!' }, type: 'CANVAS', name: 'Page 1', visible: true, opacity: 1, transform: IDENTITY, backgroundOpacity: 1, backgroundEnabled: true },
  );
  // several roots (a multi-selection) paste side by side at their own positions, like Figma's own copy
  // shape every text first (fonts load in parallel)
  const texts: TextNode[] = [];
  const collect = (t: TreeNode) => (t.t === 'text' ? texts.push(t) : t.t === 'frame' ? t.children.forEach(collect) : 0);
  payloads.forEach((pl) => collect(pl.root));
  // a main that is itself part of the copy (or sits inside one) must not also ride along hidden
  const inCopy = new Set<string>();
  const mark = (t: TreeNode) => (t.bid && inCopy.add(t.bid), t.t === 'frame' && t.children.forEach(mark));
  payloads.forEach((pl) => mark(pl.root));
  const mains: FrameNode[] = [];
  for (const m of payloads.flatMap((pl) => pl.mains ?? [])) if (!(m.bid && inCopy.has(m.bid)) && !mains.some((x) => x.bid && x.bid === m.bid)) (mains.push(m), mark(m));
  mains.forEach(collect);
  // components get their guids now, so an instance can point at its component and at the component's layers
  // (every layer with a Board id gets its guid now, so prototype destinations resolve wherever they are)
  const preassign = (t: TreeNode, inside: boolean) => {
    if (t.t === 'frame' && t.props) for (const p of t.props) if (p.type !== 'SLOT') enc.propTypes.set(p.id, p.type);
    if (t.t === 'frame' && t.kind === 'COMPONENT_SET' && t.props?.length) for (const k of t.children) if (k.t === 'frame' && k.kind === 'COMPONENT' && k.ref) enc.variants.add(k.ref);
    if (t.t === 'frame' && t.kind === 'COMPONENT' && t.ref) {
      const g = enc.guid();
      if (t.bid) enc.pre.set(t.bid, g);
      enc.symbols.set(t.ref, g);
      t.children.forEach((k) => preassign(k, true));
      return;
    }
    if (t.bid && !enc.pre.has(t.bid)) enc.pre.set(t.bid, enc.guid());
    if (t.t === 'frame') t.children.forEach((k) => preassign(k, inside));
  };
  payloads.forEach((pl) => preassign(pl.root, false));
  mains.forEach((m) => preassign(m, false));
  await Promise.all(texts.map(async (t) => enc.shapes.set(t, await shapeText(t).catch(() => null))));
  const rootGuids: GUID[] = [];
  const hashes = new Set<string>();
  for (const [i, pl] of payloads.entries()) {
    await loadImages(enc, pl.root);
    for (const im of images.values()) hashes.add(hex(im.hash));
    const at = enc.changes.length;
    node(enc, { ...pl.root, name: pl.name }, PAGE, i, null);
    const root = enc.changes[at];
    rootGuids.push(root.guid as GUID);
    if (pl.root.t === 'frame' && pl.root.layout !== 'NONE') {
      // root keeps its width; height hugs when the tree said so
      const hz = pl.root.layout === 'H';
      root[hz ? 'stackPrimarySizing' : 'stackCounterSizing'] = 'FIXED';
      root[hz ? 'stackCounterSizing' : 'stackPrimarySizing'] = pl.root.sizeV === 'HUG' ? 'RESIZE_TO_FIT_WITH_IMPLICIT_SIZE' : 'FIXED';
    }
  }
  const rootGuid = rootGuids[0];
  // components used by the pasted instances but not part of the selection ride along on a hidden canvas
  if (mains.length) {
    const INTERNAL = { sessionID: 0, localID: 2 };
    enc.changes.push({ guid: INTERNAL, phase: 'CREATED', parentIndex: { guid: DOC, position: '"' }, type: 'CANVAS', name: 'Internal', visible: true, opacity: 1, transform: IDENTITY, internalOnly: true, backgroundOpacity: 1, backgroundEnabled: true });
    for (const [i, m] of mains.entries()) {
      await loadImages(enc, m);
      for (const im of images.values()) hashes.add(hex(im.hash));
      node(enc, m, INTERNAL, i, null);
    }
  }
  const pasteID = Math.floor(Math.random() * 2 ** 31);
  const fileKey = opts.fileKey ?? 'PlaybookDesignLocal000';
  const message = {
    type: 'NODE_CHANGES',
    sessionID: 0,
    ackID: 0,
    pasteID,
    pasteOffset: { x: 0, y: 0 },
    pasteFileKey: fileKey,
    pasteIsPartiallyOutsideEnclosingFrame: false,
    pastePageId: PAGE,
    isCut: false,
    pasteEditorType: 'DESIGN',
    publishedAssetGuids: [],
    clipboardSelectionRegions: [{ parent: PAGE, nodes: rootGuids, enclosingFrameOffset: { x: 0, y: 0 }, pasteIsPartiallyOutsideEnclosingFrame: false, focusType: 'NONE' }],
    pasteAssetType: 'UNKNOWN',
    nodeChangeOrder: 'GUID',
    nodeChanges: enc.changes,
    blobs: enc.blobs,
  };
  const s = await schema();
  const body = await pipe(s.encodeMessage(message), new CompressionStream('deflate-raw'));
  const schemaBytes = b64.decode(FIGMA_SCHEMA);
  const head = new Bytes();
  for (const ch of 'fig-kiwi') head.u8(ch.charCodeAt(0));
  head.u32(FIGMA_SCHEMA_VERSION);
  head.u32(schemaBytes.length);
  const h = head.done();
  const len = new Bytes();
  len.u32(body.length);
  const l = len.done();
  const buf = new Uint8Array(h.length + schemaBytes.length + l.length + body.length);
  buf.set(h, 0);
  buf.set(schemaBytes, h.length);
  buf.set(l, h.length + schemaBytes.length);
  buf.set(body, h.length + schemaBytes.length + l.length);
  const meta = { fileKey, pasteID, dataType: 'scene', editorType: 'design', environment: 'www.figma.com', selectedNodeData: `${rootGuid.sessionID}:${rootGuid.localID}|4|0|0`, imageHashes: Object.fromEntries([...hashes].map((h) => [h, h])) };
  return `<meta charset="utf-8"><span data-metadata="<!--(figmeta)${btoa(JSON.stringify(meta) + '\n')}(/figmeta)-->"></span><span data-buffer="<!--(figma)${b64.encode(buf)}(/figma)-->"></span>`;
}

const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');

/** Decode a Figma clipboard payload back into its node changes (used to verify our own pastes). */
export async function decodeFigmaClipboard(html: string): Promise<{ nodeChanges: Change[]; blobs: { bytes: Uint8Array }[] }> {
  const b64s = html.match(/\(figma\)([^(]+)\(\/figma\)/)![1];
  const buf = b64.decode(b64s);
  const dv = new DataView(buf.buffer, buf.byteOffset);
  const schemaLen = dv.getUint32(12, true);
  const bodyLen = dv.getUint32(16 + schemaLen, true);
  const body = buf.subarray(20 + schemaLen, 20 + schemaLen + bodyLen);
  const s = await schema();
  return s.decodeMessage(await pipe(body, new DecompressionStream('deflate-raw')));
}
