/**
 * One clipboard with Figma, both ways.
 *
 * Form → Figma: ⌘C in the Board also writes Figma's own clipboard format (text/html, kiwi
 * NODE_CHANGES), so ⌘V in Figma pastes real frames with auto layout. The Board's own clip stays in
 * text/plain, so pasting back into Form is still exact.
 *
 * Figma → Form: ⌘V of a Figma copy decodes the kiwi message with the schema embedded in that paste
 * (so newer Figma versions still decode) and rebuilds it as Board layers: frames, auto layout and
 * sizing, text, vectors (exact outlines), images carried in the paste, strokes, radii, effects,
 * blend, rotation, and component instances (expanded from their main, with overrides).
 */
import { compileSchema, decodeBinarySchema } from 'kiwi-schema';
import type { BNode, BoardDoc, Direction, Easing, Effect, PAction, Paint, Reaction, Transition, TriggerType } from '../board/types';
import { absPos, uid } from '../board/doc';
import { handlesFromTransform } from '../board/paintgeo';

/* ---------- decode ---------- */

type Any = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
type Msg = { nodeChanges: Any[]; blobs?: { bytes: Uint8Array }[]; clipboardSelectionRegions?: Any[] };

export const isFigmaHtml = (html: string | null | undefined): html is string => !!html && html.includes('(figma)') && html.includes('(/figma)');

async function stream(bytes: Uint8Array, format: 'deflate-raw' | 'deflate'): Promise<Uint8Array> {
  const out = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream(format));
  return new Uint8Array(await new Response(out).arrayBuffer());
}

async function inflate(bytes: Uint8Array): Promise<Uint8Array> {
  // zstd frame (newer Figma builds compress the data chunk with zstd)
  if (bytes[0] === 0x28 && bytes[1] === 0xb5 && bytes[2] === 0x2f && bytes[3] === 0xfd) {
    const { decompress } = await import('fzstd');
    return decompress(bytes);
  }
  try {
    return await stream(bytes, 'deflate-raw');
  } catch {
    return await stream(bytes, 'deflate');
  }
}

function b64(s: string): Uint8Array {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** The NODE_CHANGES message inside Figma's clipboard HTML, decoded with the paste's own schema. */
export async function decodeFigmaHtml(html: string): Promise<Msg> {
  const m = html.match(/\(figma\)([\s\S]*?)\(\/figma\)/);
  if (!m) throw new Error('No Figma data on the clipboard');
  const buf = b64(m[1].replace(/\s+/g, ''));
  const head = String.fromCharCode(...buf.subarray(0, 8));
  if (head !== 'fig-kiwi') throw new Error('Unknown Figma clipboard format');
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const chunks: Uint8Array[] = [];
  for (let at = 12; at + 4 <= buf.length; ) {
    const len = dv.getUint32(at, true);
    chunks.push(buf.subarray(at + 4, at + 4 + len));
    at += 4 + len;
  }
  if (chunks.length < 2) throw new Error('Figma clipboard is missing its data');
  const schema = compileSchema(decodeBinarySchema(await inflate(chunks[0])));
  return schema.decodeMessage(await inflate(chunks[1])) as Msg;
}

/* ---------- convert ---------- */

const key = (g: Any | undefined) => (g ? `${g.sessionID}:${g.localID}` : '');
const hex2 = (v: number) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0');
const hexOf = (c: Any | undefined) => (c ? `#${hex2(c.r)}${hex2(c.g)}${hex2(c.b)}`.toUpperCase() : '#000000');
const r2 = (n: number) => Math.round(n * 100) / 100;

const WEIGHTS: [RegExp, number][] = [
  [/thin|hairline/, 100],
  [/extra ?light|ultra ?light/, 200],
  [/light/, 300],
  [/medium/, 500],
  [/semi ?bold|demi ?bold/, 600],
  [/extra ?bold|ultra ?bold/, 800],
  [/black|heavy/, 900],
  [/bold/, 700],
];
function weightOf(style = ''): number {
  const s = style.toLowerCase();
  for (const [re, w] of WEIGHTS) if (re.test(s)) return w;
  return 400;
}

const BLEND: Record<string, string> = {
  MULTIPLY: 'multiply', SCREEN: 'screen', OVERLAY: 'overlay', DARKEN: 'darken', LIGHTEN: 'lighten', LINEAR_BURN: 'plus-darker', LINEAR_DODGE: 'plus-lighter',
  COLOR_DODGE: 'color-dodge', COLOR_BURN: 'color-burn', HARD_LIGHT: 'hard-light', SOFT_LIGHT: 'soft-light',
  DIFFERENCE: 'difference', EXCLUSION: 'exclusion', HUE: 'hue', SATURATION: 'saturation', COLOR: 'color', LUMINOSITY: 'luminosity',
};

interface Ctx {
  byKey: Map<string, Any>;
  kids: Map<string, Any[]>;
  blobs: Uint8Array[];
  /** prototype interactions and instance-swap values to resolve once every layer has its Board id */
  pending: { node: BNode; interactions?: Any[]; swapDefaults?: boolean; swapValues?: Record<string, Any> }[];
  out: BNode[];
  notes: Set<string>;
  /** Figma guid → Board id, for layers converted as themselves (not as part of an instance) */
  ids: Map<string, string>;
  /** a variant's child property definition → the set's definition it mirrors (the Board keeps one id per property) */
  parentDef: Map<string, string>;
  /** instances to link once every main component is converted */
  links: { node: BNode; symbol: string; from: Map<string, string> }[];
}

function imageUrl(bytes: Uint8Array): string {
  const png = bytes[0] === 0x89 && bytes[1] === 0x50;
  const gif = bytes[0] === 0x47 && bytes[1] === 0x49;
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return `data:${png ? 'image/png' : gif ? 'image/gif' : 'image/jpeg'};base64,${btoa(bin)}`;
}

/** A paint's own blend mode (Figma's per-paint blend). */
const paintBlend = (p: Any): Partial<Paint> => (BLEND[p.blendMode] ? { blend: BLEND[p.blendMode] } : {});

/** Figma's image paint settings: scale mode (STRETCH = Crop, with the image's place from its transform), tile
 *  scale, the image's own rotation and its adjustments (Figma keeps Saturation as vibrance). */
function imageFields(p: Any): Partial<Paint> {
  const mode = p.imageScaleMode;
  const out: Partial<Paint> = { fit: mode === 'FIT' ? 'FIT' : mode === 'TILE' ? 'TILE' : mode === 'STRETCH' ? 'CROP' : 'FILL', ...paintBlend(p) };
  if (mode === 'TILE') out.scale = r2(p.scale ?? 1);
  if (mode === 'STRETCH' && p.transform) {
    const t = p.transform;
    const det = t.m00 * t.m11 - t.m01 * t.m10 || 1;
    const inv = (sx: number, sy: number) => [(t.m11 * (sx - t.m02) - t.m01 * (sy - t.m12)) / det, (-t.m10 * (sx - t.m02) + t.m00 * (sy - t.m12)) / det];
    const [x0, y0] = inv(0, 0);
    const [x1, y1] = inv(1, 1);
    out.crop = { x: r2(Math.min(x0, x1)), y: r2(Math.min(y0, y1)), w: r2(Math.abs(x1 - x0)), h: r2(Math.abs(y1 - y0)) };
  }
  if (p.rotation) out.rotation = ((Math.round(p.rotation / 90) * 90) % 360 + 360) % 360;
  if (p.originalImageWidth && p.originalImageHeight) out.imageSize = { w: p.originalImageWidth, h: p.originalImageHeight };
  const f = p.paintFilter;
  if (f) {
    const adj = { exposure: f.exposure ?? 0, contrast: f.contrast ?? 0, saturation: f.vibrance ?? f.saturation ?? 0, temperature: f.temperature ?? 0, tint: f.tint ?? 0, highlights: f.highlights ?? 0, shadows: f.shadows ?? 0 };
    if (Object.values(adj).some((v) => Math.abs(v) > 0.0001)) out.adjust = adj;
  }
  return out;
}

function paintsOf(list: Any[] | undefined, ctx: Ctx): Paint[] {
  const out: Paint[] = [];
  for (const p of list ?? []) {
    const visible = p.visible !== false;
    const op = p.opacity ?? 1;
    if (p.type === 'SOLID') out.push({ id: uid(), type: 'SOLID', color: hexOf(p.color), opacity: r2((p.color?.a ?? 1) * op), visible, ...paintBlend(p) });
    else if (p.type?.startsWith('GRADIENT')) {
      // Figma's gradient as itself: its kind, every stop, and the angle / centre / radii read off its transform
      const stops = (p.stops ?? []).map((st: Any) => ({ pos: r2(st.position ?? 0), color: hexOf(st.color), opacity: r2(st.color?.a ?? 1) }));
      const kind = p.type === 'GRADIENT_RADIAL' ? 'RADIAL' : p.type === 'GRADIENT_ANGULAR' ? 'ANGULAR' : p.type === 'GRADIENT_DIAMOND' ? 'DIAMOND' : 'LINEAR';
      const t = p.transform ?? { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 };
      const det = t.m00 * t.m11 - t.m01 * t.m10 || 1;
      const inv = (sx: number, sy: number): [number, number] => [(t.m11 * (sx - t.m02) - t.m01 * (sy - t.m12)) / det, (-t.m10 * (sx - t.m02) + t.m00 * (sy - t.m12)) / det];
      const [ax, ay] = inv(0, 0.5);
      const [bx, by] = inv(1, 0.5);
      const [cx, cy] = inv(0.5, 0.5);
      const [ex, ey] = inv(0.5, 1);
      const angle = Math.round((((Math.atan2(bx - ax, -(by - ay)) * 180) / Math.PI + 360) % 360) * 10) / 10;
      out.push({
        id: uid(),
        type: 'LINEAR',
        gradient: kind,
        stops,
        color: stops[0]?.color ?? '#000000',
        to: stops[stops.length - 1]?.color ?? '#ffffff',
        opacity: r2(op), // Figma's paint opacity, separate from each stop's alpha
        visible,
        ...(kind === 'LINEAR' ? { angle } : { center: { x: r2(cx), y: r2(cy) }, radius: { x: r2(Math.hypot(bx - cx, by - cy)), y: r2(Math.hypot(ex - cx, ey - cy)) }, ...(kind === 'ANGULAR' ? { angle: Math.round(((Math.atan2(by - cy, bx - cx) * 180) / Math.PI) * 10) / 10 } : {}) }),
        // Figma's exact handles, so a gradient placed on the canvas (turned, off-centre) comes back as it was
        ...(p.transform ? { handles: handlesFromTransform(t, kind !== 'LINEAR') } : {}),
        ...paintBlend(p),
      });
    } else if (p.type === 'IMAGE') {
      const blob = p.image?.dataBlob != null ? ctx.blobs[p.image.dataBlob] : undefined;
      if (blob) out.push({ id: uid(), type: 'IMAGE', color: '#000000', opacity: op, visible, src: imageUrl(blob), ...imageFields(p) });
      else {
        // Figma keeps image bytes on its servers: a placeholder now, filled from Figma after decoding
        const hash = p.image?.hash ? [...(p.image.hash as Uint8Array)].map((b) => b.toString(16).padStart(2, '0')).join('') : '';
        const ph: Paint & { figmaHash?: string } = { id: uid(), type: 'SOLID', color: '#D9D9D9', opacity: 1, visible, ...(hash ? { figmaHash: hash, ...imageFields(p) } : {}) };
        out.push(ph);
      }
    }
  }
  return out;
}

function effectsOf(list: Any[] | undefined): Effect[] {
  const out: Effect[] = [];
  for (const e of list ?? []) {
    const visible = e.visible !== false;
    if (e.type === 'DROP_SHADOW' || e.type === 'INNER_SHADOW')
      out.push({ id: uid(), type: e.type, visible, x: e.offset?.x ?? 0, y: e.offset?.y ?? 0, blur: e.radius ?? 0, spread: e.spread ?? 0, color: hexOf(e.color), opacity: r2(e.color?.a ?? 1), ...(BLEND[e.blendMode] && BLEND[e.blendMode] !== 'normal' ? { blend: BLEND[e.blendMode] } : {}) });
    else if (e.type === 'FOREGROUND_BLUR' || e.type === 'BACKGROUND_BLUR')
      out.push({
        id: uid(),
        type: e.type === 'FOREGROUND_BLUR' ? 'LAYER_BLUR' : 'BACKGROUND_BLUR',
        visible,
        x: 0,
        y: 0,
        blur: e.radius ?? 0,
        spread: 0,
        color: '#000000',
        opacity: 1,
        ...(e.blurOpType === 'PROGRESSIVE' ? { blurType: 'PROGRESSIVE' as const, startBlur: e.startRadius ?? 0, startOffset: { x: e.startOffset?.x ?? 0.5, y: e.startOffset?.y ?? 0 }, endOffset: { x: e.endOffset?.x ?? 0.5, y: e.endOffset?.y ?? 1 } } : {}),
      });
    else if (e.type === 'NOISE') {
      // Figma's Mono / Duo / Multi noise; Multi has no colour, only an opacity
      const kind = e.noiseType === 'DUOTONE' ? 'DUO' : e.noiseType === 'MULTITONE' ? 'MULTI' : 'MONO';
      out.push({
        id: uid(),
        type: 'NOISE',
        visible,
        x: 0,
        y: 0,
        blur: 0,
        spread: 0,
        color: e.color ? hexOf(e.color) : '#000000',
        opacity: r2(kind === 'MULTI' ? (e.opacity ?? 0.15) : (e.color?.a ?? e.opacity ?? 1)),
        amount: r2(e.density ?? 0.5),
        size: e.noiseSize?.x ?? 2,
        ...(e.noiseSize?.y != null && e.noiseSize.y !== e.noiseSize.x ? { sizeY: e.noiseSize.y } : {}),
        ...(kind !== 'MONO' ? { noiseType: kind as 'DUO' | 'MULTI' } : {}),
        ...(kind === 'DUO' && e.secondaryColor ? { color2: hexOf(e.secondaryColor), opacity2: r2(e.secondaryColor.a ?? 1) } : {}),
        ...(BLEND[e.blendMode] && BLEND[e.blendMode] !== 'normal' ? { blend: BLEND[e.blendMode] } : {}),
      });
    } else if (e.type === 'GRAIN' || e.type === 'TEXTURE')
      out.push({ id: uid(), type: 'TEXTURE', visible, x: 0, y: 0, blur: e.radius ?? 4, spread: 0, color: '#000000', opacity: 1, size: e.noiseSize?.x ?? 0.5, ...(e.noiseSize?.y != null && e.noiseSize.y !== e.noiseSize.x ? { sizeY: e.noiseSize.y } : {}), ...(e.clipToShape ? { clipToShape: true } : {}) });
    else if (e.type === 'GLASS') out.push({ id: uid(), type: 'GLASS', visible, x: 0, y: 0, blur: e.refractionRadius ?? e.radius ?? 12, spread: 0, color: '#ffffff', opacity: r2(e.specularIntensity ?? 0.2), size: r2(e.refractionIntensity ?? 0.5) });
  }
  return out;
}

/** Figma's stroke settings on a pasted layer: dashes, cap, join, miter, dynamic; the Board's own (width profile,
 *  brush, custom dashes) come back from plugin data as they were. */
function strokeSettingsOf(nc: Any, n: BNode) {
  const dash: number[] = Array.isArray(nc.dashPattern) ? nc.dashPattern.filter((v: number) => Number.isFinite(v)) : [];
  if (dash.length) {
    n.strokeStyle = dash.length === 2 ? 'DASHED' : 'CUSTOM';
    n.strokeDashes = dash.map(r2);
  }
  if (nc.strokeCap === 'ROUND' || nc.strokeCap === 'SQUARE') n.strokeCap = nc.strokeCap;
  if ((nc.strokeJoin === 'ROUND' || nc.strokeJoin === 'BEVEL') && n.type !== 'LINE') n.strokeJoin = nc.strokeJoin;
  if (typeof nc.miterLimit === 'number' && nc.miterLimit > 1 && Math.abs(nc.miterLimit - 4) > 0.01) n.strokeMiter = r2((2 * Math.asin(1 / nc.miterLimit) * 180) / Math.PI);
  if (nc.dynamicStrokeSettings) {
    const d = nc.dynamicStrokeSettings;
    n.strokeMode = 'DYNAMIC';
    n.strokeDynamic = { frequency: r2(d.frequency ?? 0.75), wiggle: r2(d.wiggle ?? 0.3), smoothen: r2(d.smoothen ?? 0.5) };
  }
  const p = (nc.pluginData ?? []).find((x: Any) => x.pluginID === 'form' && x.key === 'stroke');
  if (p?.value)
    try {
      Object.assign(n, JSON.parse(p.value));
    } catch {
      /* not ours */
    }
}

/** Effects the Board sent through plugin data (beautiful shadows and the like) come back as themselves. */
function ownEffects(nc: Any): Effect[] | null {
  const p = (nc.pluginData ?? []).find((x: Any) => x.pluginID === 'form' && x.key === 'fx');
  if (!p?.value) return null;
  try {
    const list = JSON.parse(p.value);
    return Array.isArray(list) ? list.map((e: Effect) => ({ ...e, id: uid() })) : null;
  } catch {
    return null;
  }
}

/** Figma path commands blob → SVG path data (0 close, 1 move, 2 line, 3 quad, 4 cubic; float32 LE). */
function pathOf(bytes: Uint8Array | undefined): string {
  if (!bytes) return '';
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const f = (o: number) => r2(dv.getFloat32(o, true));
  let d = '';
  for (let i = 0; i < bytes.length; ) {
    const op = bytes[i++];
    if (op === 0) d += 'Z';
    else if (op === 1) (d += `M${f(i)} ${f(i + 4)}`), (i += 8);
    else if (op === 2) (d += `L${f(i)} ${f(i + 4)}`), (i += 8);
    else if (op === 3) (d += `Q${f(i)} ${f(i + 4)} ${f(i + 8)} ${f(i + 12)}`), (i += 16);
    else if (op === 4) (d += `C${f(i)} ${f(i + 4)} ${f(i + 8)} ${f(i + 12)} ${f(i + 16)} ${f(i + 20)}`), (i += 24);
    else break;
  }
  return d;
}

/** Figma vector network blob → SVG path data, scaled to the layer's size. */
function networkPath(bytes: Uint8Array | undefined, sx: number, sy: number): string {
  if (!bytes || bytes.length < 12) return '';
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const nv = dv.getUint32(0, true);
  const ns = dv.getUint32(4, true);
  let o = 12;
  const v: [number, number][] = [];
  for (let i = 0; i < nv && o + 12 <= bytes.length; i++, o += 12) v.push([dv.getFloat32(o + 4, true) * sx, dv.getFloat32(o + 8, true) * sy]);
  let d = '';
  let at = -1;
  for (let i = 0; i < ns && o + 28 <= bytes.length; i++, o += 28) {
    const a = dv.getUint32(o + 4, true);
    const tax = dv.getFloat32(o + 8, true) * sx, tay = dv.getFloat32(o + 12, true) * sy;
    const b = dv.getUint32(o + 16, true);
    const tbx = dv.getFloat32(o + 20, true) * sx, tby = dv.getFloat32(o + 24, true) * sy;
    if (!v[a] || !v[b]) continue;
    if (a !== at) d += `M${r2(v[a][0])} ${r2(v[a][1])}`;
    if (tax || tay || tbx || tby) d += `C${r2(v[a][0] + tax)} ${r2(v[a][1] + tay)} ${r2(v[b][0] + tbx)} ${r2(v[b][1] + tby)} ${r2(v[b][0])} ${r2(v[b][1])}`;
    else d += `L${r2(v[b][0])} ${r2(v[b][1])}`;
    at = b;
  }
  return d;
}

/** A Figma gradient paint as an SVG gradient in the layer's own px (Figma stores the inverse of the handles). */
function svgGradient(p: Any, w: number, h: number, id: string): string | null {
  const t = p.transform ?? { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 };
  const det = t.m00 * t.m11 - t.m01 * t.m10;
  if (!det) return null;
  // gradient space (s, t) → layer-normalised (u, v)
  const inv = (sx: number, sy: number): [number, number] => {
    const x = sx - t.m02;
    const y = sy - t.m12;
    return [((t.m11 * x - t.m01 * y) / det) * w, ((-t.m10 * x + t.m00 * y) / det) * h];
  };
  const stops = (p.stops ?? []).map((st: Any) => `<stop offset="${r2(st.position ?? 0)}" stop-color="${hexOf(st.color)}" stop-opacity="${r2((st.color?.a ?? 1) * (p.opacity ?? 1))}"/>`).join('');
  if (p.type === 'GRADIENT_LINEAR') {
    const [x1, y1] = inv(0, 0.5);
    const [x2, y2] = inv(1, 0.5);
    return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}">${stops}</linearGradient>`;
  }
  const [cx, cy] = inv(0.5, 0.5);
  const [ex, ey] = inv(1, 0.5);
  return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${r2(cx)}" cy="${r2(cy)}" r="${r2(Math.hypot(ex - cx, ey - cy))}">${stops}</radialGradient>`;
}

const CAP: Record<string, string> = { ROUND: 'round', SQUARE: 'square' };
const JOIN: Record<string, string> = { ROUND: 'round', BEVEL: 'bevel' };

/** The layer's geometry as SVG: outlines from Figma's geometry, else rebuilt from its vector network. */
function vectorSvg(nc: Any, ctx: Ctx, w: number, h: number): { svg: string; colour: 'fill' | 'stroke'; ox: number; oy: number; W: number; H: number } | null {
  const fill = (nc.fillPaints ?? []).find((p: Any) => p.visible !== false);
  const stroke = (nc.strokePaints ?? []).find((p: Any) => p.visible !== false && (nc.strokeWeight ?? 0) > 0);
  const col = (p: Any) => (p?.type === 'SOLID' ? hexOf(p.color) : p?.stops?.[0] ? hexOf(p.stops[0].color) : '#000000');
  const alpha = (p: Any) => r2((p?.color?.a ?? p?.stops?.[0]?.color?.a ?? 1) * (p?.opacity ?? 1));
  const ns = nc.vectorData?.normalizedSize;
  const net = networkPath(ctx.blobs[nc.vectorData?.vectorNetworkBlob], ns?.x ? w / ns.x : 1, ns?.y ? h / ns.y : 1);
  // stroke-only shapes take their colour from the layer (currentColor), like the Board's own icons
  const strokeOnly = !!stroke && !fill;
  const parts: string[] = [];
  const defs: string[] = [];
  if (fill) {
    // a gradient fill stays a gradient (the Board's two-colour paint can't hold an angle or stops)
    let paint = 'currentColor';
    if (fill.type?.startsWith('GRADIENT')) {
      const gid = `g${uid()}`;
      const g = svgGradient(fill, w, h, gid);
      if (g) (defs.push(g), (paint = `url(#${gid})`));
    }
    const geo = (nc.fillGeometry ?? []).map((g: Any) => ({ d: pathOf(ctx.blobs[g.commandsBlob]), odd: g.windingRule === 'ODD' })).filter((g: { d: string }) => g.d);
    if (geo.length) for (const g of geo) parts.push(`<path d="${g.d}" fill="${paint}"${g.odd ? ' fill-rule="evenodd"' : ''}/>`);
    else if (net) parts.push(`<path d="${net}" fill="${paint}"/>`);
  }
  if (stroke) {
    const sc = strokeOnly ? 'currentColor' : col(stroke);
    const geo = (nc.strokeGeometry ?? []).map((g: Any) => pathOf(ctx.blobs[g.commandsBlob])).filter(Boolean);
    if (geo.length) for (const d of geo) parts.push(`<path d="${d}" fill="${sc}"${!strokeOnly && alpha(stroke) < 1 ? ` fill-opacity="${alpha(stroke)}"` : ''}/>`);
    else if (net)
      parts.push(`<path d="${net}" fill="none" stroke="${sc}" stroke-width="${nc.strokeWeight}"${nc.dashPattern?.length ? ` stroke-dasharray="${nc.dashPattern.map(r2).join(' ')}"` : ''}${CAP[nc.strokeCap] ? ` stroke-linecap="${CAP[nc.strokeCap]}"` : ''}${JOIN[nc.strokeJoin] ? ` stroke-linejoin="${JOIN[nc.strokeJoin]}"` : ''}${!strokeOnly && alpha(stroke) < 1 ? ` stroke-opacity="${alpha(stroke)}"` : ''}/>`);
  }
  if (!parts.length) return null;
  // a straight line has zero width or height; an SVG with a zero-size viewBox draws nothing, so give it a 1px box, centred
  const W = Math.max(w, 1);
  const H = Math.max(h, 1);
  const ox = (W - w) / 2;
  const oy = (H - h) / 2;
  const body = (defs.length ? `<defs>${defs.join('')}</defs>` : '') + (ox || oy ? `<g transform="translate(${r2(ox)} ${r2(oy)})">${parts.join('')}</g>` : parts.join(''));
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${r2(W)}" height="${r2(H)}" viewBox="0 0 ${r2(W)} ${r2(H)}" overflow="visible">${body}</svg>`, colour: strokeOnly ? 'stroke' : 'fill', ox, oy, W, H };
}

const hug = (s: string | undefined) => !!s && s.startsWith('RESIZE_TO_FIT');

/** Apply an instance's overrides (and derived layout) to a node of its main component. */
type Overrides = Map<string, Any[]>;
function withOverrides(nc: Any, path: string, ov: Overrides, props: Map<string, Any>): Any {
  let out = nc;
  for (const o of ov.get(path) ?? []) {
    const { guidPath, ...rest } = o; // eslint-disable-line @typescript-eslint/no-unused-vars
    out = { ...out, ...rest };
  }
  // component properties: text and visibility bound to a property of the instance
  for (const ref of bindingsOf(out)) {
    const v = props.get(key(ref.defID));
    if (!v) continue;
    if (ref.field === 'TEXT_DATA' && v.textValue) out = { ...out, textData: v.textValue };
    if (ref.field === 'VISIBLE' && v.boolValue != null) out = { ...out, visible: v.boolValue };
  }
  return out;
}

/** A layer's property bindings: Figma writes them to its parameter-consumption map now and kept the older componentPropRefs for a while. */
function bindingsOf(nc: Any): { defID: Any; field: string }[] {
  const out: { defID: Any; field: string }[] = [];
  for (const e of nc.parameterConsumptionMap?.entries ?? []) {
    const d = e.variableData?.value?.propRefValue?.defId;
    if (d && e.variableField) out.push({ defID: d, field: e.variableField });
  }
  for (const r of nc.componentPropRefs ?? []) if (!r.isDeleted && r.defID && r.componentPropNodeField && !out.some((o) => o.field === r.componentPropNodeField)) out.push({ defID: r.defID, field: r.componentPropNodeField });
  return out;
}

type Inst = { path: string; ov: Overrides; props: Map<string, Any>; from?: Map<string, string> };
function convert(ncIn: Any, parentId: string, parentNc: Any | null, ctx: Ctx, inst: Inst | null): string | null {
  let nc = inst ? withOverrides(ncIn, inst.path, inst.ov, inst.props) : ncIn;
  // Form wraps texts that have no auto-layout parent in a bare auto-layout frame (so Figma draws them);
  // collapse that wrapper back into the text at the wrapper's place
  if (nc.type === 'FRAME' && nc.stackMode === 'HORIZONTAL' && nc.frameMaskDisabled && !(nc.fillPaints ?? []).length && !(nc.strokePaints ?? []).length && !(nc.effects ?? []).length) {
    const only = ctx.kids.get(key(nc.guid)) ?? [];
    if (only.length === 1 && only[0].type === 'TEXT' && only[0].name === nc.name) {
      const t = only[0];
      const hugW = t.textAutoResize === 'WIDTH_AND_HEIGHT';
      nc = { ...t, transform: nc.transform, size: nc.size, stackPositioning: nc.stackPositioning, stackChildPrimaryGrow: nc.stackChildPrimaryGrow, stackChildAlignSelf: nc.stackChildAlignSelf, textAutoResize: hugW ? 'WIDTH_AND_HEIGHT' : 'HEIGHT' };
    }
  }
  const type: string = nc.type;
  if (['CANVAS', 'DOCUMENT', 'STICKY', 'CONNECTOR', 'SHAPE_WITH_TEXT', 'WIDGET', 'STAMP', 'SLICE'].includes(type)) return null;

  const w = nc.size?.x ?? 0;
  const h = nc.size?.y ?? 0;
  const t = nc.transform ?? { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 };
  const det = t.m00 * t.m11 - t.m01 * t.m10;
  const flip = det < 0;
  const rot = Math.round((Math.atan2(t.m10, flip ? -t.m00 : t.m00) * 180) / Math.PI * 100) / 100;
  // the Board rotates around the centre; Figma's transform places the rotated top-left
  const cx = t.m00 * (w / 2) + t.m01 * (h / 2) + t.m02;
  const cy = t.m10 * (w / 2) + t.m11 * (h / 2) + t.m12;

  const geometryOnly = ['VECTOR', 'BOOLEAN_OPERATION', 'STAR', 'REGULAR_POLYGON'].includes(type);
  const map: Record<string, BNode['type']> = {
    FRAME: 'FRAME', GROUP: 'FRAME', SECTION: 'SECTION', SYMBOL: 'COMPONENT', INSTANCE: 'INSTANCE',
    RECTANGLE: 'RECTANGLE', ROUNDED_RECTANGLE: 'RECTANGLE', ELLIPSE: 'ELLIPSE', LINE: 'LINE', TEXT: 'TEXT',
  };
  // a component set is a frame Figma marks as a state group; its children are the variants
  const btype: BNode['type'] = geometryOnly ? 'VECTOR' : type === 'FRAME' && nc.isStateGroup ? 'COMPONENT_SET' : map[type] ?? 'FRAME';
  const n: BNode = {
    id: uid(),
    type: btype,
    name: nc.name ?? type,
    parent: parentId,
    children: [],
    x: r2(cx - w / 2),
    y: r2(cy - h / 2),
    w: r2(w),
    h: r2(h),
    rotation: rot,
    ...(flip ? { flipX: true } : {}),
    visible: nc.visible !== false,
    locked: !!nc.locked,
    opacity: nc.opacity ?? 1,
    fills: type === 'GROUP' ? [] : paintsOf(nc.fillPaints, ctx),
    strokes: paintsOf(nc.strokePaints, ctx),
    strokeWeight: nc.strokeWeight ?? 0,
    strokeAlign: nc.strokeAlign === 'CENTER' ? 'CENTER' : nc.strokeAlign === 'OUTSIDE' ? 'OUTSIDE' : 'INSIDE',
    radius: nc.cornerRadius ?? 0,
    effects: ownEffects(nc) ?? effectsOf(nc.effects),
    clip: ['FRAME', 'SYMBOL', 'INSTANCE'].includes(type) && !nc.isStateGroup ? nc.frameMaskDisabled !== true : false,
    layout: 'NONE',
    gap: 0,
    pad: [0, 0, 0, 0],
    mainAlign: 'MIN',
    crossAlign: 'MIN',
    sizeH: 'FIXED',
    sizeV: 'FIXED',
  };
  if (BLEND[nc.blendMode]) n.blend = BLEND[nc.blendMode];
  if (nc.rectangleCornerRadiiIndependent || [nc.rectangleTopLeftCornerRadius, nc.rectangleTopRightCornerRadius, nc.rectangleBottomRightCornerRadius, nc.rectangleBottomLeftCornerRadius].some((v) => v != null && v !== nc.cornerRadius)) {
    const rr: [number, number, number, number] = [nc.rectangleTopLeftCornerRadius ?? n.radius, nc.rectangleTopRightCornerRadius ?? n.radius, nc.rectangleBottomRightCornerRadius ?? n.radius, nc.rectangleBottomLeftCornerRadius ?? n.radius];
    if (rr.some((v) => v !== rr[0])) n.radii = rr;
    else n.radius = rr[0];
  }
  if (nc.borderStrokeWeightsIndependent) {
    // Figma's individual strokes: a weight per side (a hidden side has none)
    const ws = [
      nc.borderTopHidden ? 0 : nc.borderTopWeight,
      nc.borderRightHidden ? 0 : nc.borderRightWeight,
      nc.borderBottomHidden ? 0 : nc.borderBottomWeight,
      nc.borderLeftHidden ? 0 : nc.borderLeftWeight,
    ].map((v) => v ?? 0) as [number, number, number, number];
    n.strokeWeight = Math.max(...ws);
    n.strokeSides = ws;
  }
  strokeSettingsOf(nc, n);

  // auto layout on this frame
  if (nc.stackMode === 'HORIZONTAL' || nc.stackMode === 'VERTICAL') {
    const hz = nc.stackMode === 'HORIZONTAL';
    n.layout = hz ? 'H' : 'V';
    n.gap = nc.stackSpacing ?? 0;
    const pl = nc.stackHorizontalPadding ?? nc.stackPaddingLeft ?? 0;
    const pt = nc.stackVerticalPadding ?? nc.stackPaddingTop ?? 0;
    // the Board measures padding from the frame's edge: a stroke that takes space in Figma adds to it
    const sw = nc.bordersTakeSpace !== false && (nc.strokePaints ?? []).some((p: Any) => p.visible !== false) ? (nc.strokeAlign === 'OUTSIDE' ? 0 : nc.strokeAlign === 'CENTER' ? (nc.strokeWeight ?? 0) / 2 : nc.strokeWeight ?? 0) : 0;
    n.pad = [pt + sw, (nc.stackPaddingRight ?? pl) + sw, (nc.stackPaddingBottom ?? pt) + sw, pl + sw];
    const main = nc.stackPrimaryAlignItems;
    n.mainAlign = main === 'CENTER' ? 'CENTER' : main === 'MAX' ? 'MAX' : main === 'SPACE_EVENLY' || main === 'SPACE_BETWEEN' ? 'SPACE_BETWEEN' : 'MIN';
    const cross = nc.stackCounterAlignItems;
    n.crossAlign = cross === 'CENTER' ? 'CENTER' : cross === 'MAX' ? 'MAX' : cross === 'BASELINE' && hz ? 'BASELINE' : 'MIN';
    if (nc.stackWrap === 'WRAP') n.wrap = true;
    const pHug = hug(nc.stackPrimarySizing);
    const cHug = hug(nc.stackCounterSizing);
    n.sizeH = (hz ? pHug : cHug) ? 'HUG' : 'FIXED';
    n.sizeV = (hz ? cHug : pHug) ? 'HUG' : 'FIXED';
  }
  // sizing inside an auto-layout parent
  if (parentNc && (parentNc.stackMode === 'HORIZONTAL' || parentNc.stackMode === 'VERTICAL')) {
    const phz = parentNc.stackMode === 'HORIZONTAL';
    if (nc.stackPositioning === 'ABSOLUTE') n.absolute = true;
    if (nc.stackChildPrimaryGrow) phz ? (n.sizeH = 'FILL') : (n.sizeV = 'FILL');
    if (nc.stackChildAlignSelf === 'STRETCH') phz ? (n.sizeV = 'FILL') : (n.sizeH = 'FILL');
  }

  if (type === 'TEXT') {
    const fs = nc.fontSize ?? 16;
    const lh = nc.lineHeight;
    const ls = nc.letterSpacing;
    const chars: string = nc.textData?.characters ?? '';
    if (nc.textData?.styleOverrideTable?.length) ctx.notes.add('mixed styles inside one text use the text’s base style (the Board has one style per text)');
    Object.assign(n, {
      text: chars,
      fontFamily: nc.fontName?.family ?? 'Inter',
      fontSize: fs,
      fontWeight: weightOf(nc.fontName?.style),
      italic: /italic|oblique/i.test(nc.fontName?.style ?? ''),
      lineHeight: !lh || (lh.units === 'PERCENT' && lh.value === 100) ? null : lh.units === 'PIXELS' ? lh.value : lh.units === 'RAW' ? r2(lh.value * fs) : r2((lh.value / 100) * fs),
      letterSpacing: !ls ? 0 : ls.units === 'PERCENT' ? ls.value : r2((ls.value / fs) * 100),
      textAlign: nc.textAlignHorizontal === 'CENTER' ? 'CENTER' : nc.textAlignHorizontal === 'RIGHT' ? 'RIGHT' : nc.textAlignHorizontal === 'JUSTIFIED' ? 'JUSTIFY' : 'LEFT',
      textAlignV: nc.textAlignVertical === 'CENTER' ? 'CENTER' : nc.textAlignVertical === 'BOTTOM' ? 'BOTTOM' : 'TOP',
      textCase: nc.textCase === 'UPPER' ? 'UPPER' : nc.textCase === 'LOWER' ? 'LOWER' : nc.textCase === 'TITLE' ? 'TITLE' : 'NONE',
      underline: nc.textDecoration === 'UNDERLINE',
      strike: nc.textDecoration === 'STRIKETHROUGH',
    } satisfies Partial<BNode>);
    n.strokes = [];
    // a text Figma sizes to its content hugs; a stretch on it is only the layout trick that makes Figma draw it
    if (nc.textAutoResize === 'WIDTH_AND_HEIGHT') (n.sizeH = 'HUG'), (n.sizeV = 'HUG');
    else if (nc.textAutoResize === 'HEIGHT') n.sizeV = n.sizeV === 'FILL' ? 'FILL' : 'HUG';
    if (nc.textTruncation === 'ENDING') (n.clip = true), (n.truncate = true);
    // a text that came from Form carries its true box; use it while the text is unchanged
    const box = (nc.pluginData ?? []).find((p: Any) => p.pluginID === 'form' && p.key === 'box');
    if (box) {
      try {
        const b = JSON.parse(box.value);
        if (b.chars === chars) {
          n.w = r2(b.w);
          n.h = r2(b.h);
          n.x = r2(cx - b.w / 2);
          n.y = r2(cy - b.h / 2);
          if (rot === 0) (n.x = r2(t.m02)), (n.y = r2(t.m12));
          n.sizeH = b.sizeH;
          n.sizeV = b.sizeV;
        }
      } catch {
        /* not ours */
      }
    }
  }

  if (btype === 'VECTOR') {
    const v = vectorSvg(nc, ctx, w, h);
    if (v) {
      n.svg = v.svg;
      n.x = r2(n.x - v.ox);
      n.y = r2(n.y - v.oy);
      n.w = r2(v.W);
      n.h = r2(v.H);
      n.viewBox = [r2(v.W), r2(v.H)];
      if (v.colour === 'stroke') n.fills = n.strokes;
      n.strokes = [];
    }
  }

  // masks, prototype settings, flows and component properties (outside instances: an instance's copies follow its main)
  if (nc.mask) {
    n.mask = true;
    n.maskType = nc.maskType === 'OUTLINE' ? 'VECTOR' : nc.maskType === 'LUMINANCE' ? 'LUMINANCE' : 'ALPHA';
  }
  // min / max (Figma's vectors; 0 = none), then Form's own layout extras when the copy came from Form
  if (nc.minSize?.value) {
    if (nc.minSize.value.x > 0) n.minW = r2(nc.minSize.value.x);
    if (nc.minSize.value.y > 0) n.minH = r2(nc.minSize.value.y);
  }
  if (nc.maxSize?.value) {
    if (nc.maxSize.value.x > 0 && isFinite(nc.maxSize.value.x)) n.maxW = r2(nc.maxSize.value.x);
    if (nc.maxSize.value.y > 0 && isFinite(nc.maxSize.value.y)) n.maxH = r2(nc.maxSize.value.y);
  }
  if (nc.scrollBehavior === 'FIXED_WHEN_CHILD_OF_SCROLLING_FRAME') n.scrollBehavior = 'FIXED';
  else if (nc.scrollBehavior === 'STICKY_SCROLLS') n.scrollBehavior = 'STICKY';
  // Figma's constraints come in as themselves (top-left is the default and needs no record)
  {
    const ok = ['MIN', 'MAX', 'CENTER', 'STRETCH', 'SCALE'];
    const h = ok.includes(nc.horizontalConstraint) ? nc.horizontalConstraint : 'MIN';
    const v = ok.includes(nc.verticalConstraint) ? nc.verticalConstraint : 'MIN';
    if (h !== 'MIN' || v !== 'MIN') n.constraints = { h, v };
  }
  const lay = (nc.pluginData ?? []).find((p: Any) => p.pluginID === 'form' && p.key === 'layout');
  if (lay) {
    try {
      const l = JSON.parse(lay.value);
      for (const k of ['minW', 'maxW', 'minH', 'maxH'] as const) if (typeof l[k] === 'number') n[k] = l[k];
      if (l.alignSelf === 'MIN' || l.alignSelf === 'CENTER' || l.alignSelf === 'MAX') n.alignSelf = l.alignSelf;
      if (l.shrink) {
        n.shrink = true;
        if (type === 'TEXT') n.sizeH = 'HUG'; // pasted as Fixed at its squeezed width; it hugs and shrinks here
      }
      if (l.keepWords) n.keepWords = true;
      if (Array.isArray(l.margin) && l.margin.length === 4 && l.margin.every((v: unknown) => typeof v === 'number')) n.margin = l.margin;
      if (l.anchorX === 'CENTER' || l.anchorX === 'MAX') n.anchorX = l.anchorX;
      if (typeof l.baselineShift === 'number') n.baselineShift = l.baselineShift;
      if (l.pct && typeof l.pct === 'object') n.pct = { ...(typeof l.pct.w === 'number' ? { w: l.pct.w } : {}), ...(typeof l.pct.h === 'number' ? { h: l.pct.h } : {}) };
    } catch {
      /* not ours */
    }
  }
  if (type === 'TEXT' && nc.fontVariantNumericSpacing === 'TABULAR') n.tnum = true;
  if (nc.scrollDirection && nc.scrollDirection !== 'NONE') n.overflow = nc.scrollDirection;
  if (nc.overlayPositionType) {
    const bg = nc.overlayBackgroundAppearance;
    n.overlay = {
      position: nc.overlayPositionType,
      ...(nc.overlayPositionType === 'MANUAL' ? { x: r2(nc.overlayRelativePosition?.x ?? 0), y: r2(nc.overlayRelativePosition?.y ?? 0) } : {}),
      closeOutside: nc.overlayBackgroundInteraction !== 'NONE',
      background: bg ? bg.backgroundType !== 'NONE' : true,
      ...(bg?.backgroundColor ? { bgColor: hexOf(bg.backgroundColor), bgOpacity: r2(bg.backgroundColor.a ?? 0.25) } : {}),
    };
  }
  if (nc.prototypeStartingPoint?.name && !inst) n.flow = nc.prototypeStartingPoint.name;
  if (!inst) {
    const inter = (nc.prototypeInteractions ?? []).filter((i: Any) => !i.isDeleted && i.event);
    if (inter.length) ctx.pending.push({ node: n, interactions: inter });
    const defs = (nc.componentPropDefs ?? []).filter((d: Any) => !d.isDeleted && ['BOOL', 'TEXT', 'INSTANCE_SWAP'].includes(d.type));
    if (defs.length && (btype === 'COMPONENT' || btype === 'COMPONENT_SET')) {
      n.props = defs.map((d: Any) => ({
        id: key(d.id),
        name: d.name ?? 'Property',
        type: d.type === 'BOOL' ? 'BOOLEAN' : d.type === 'TEXT' ? 'TEXT' : 'INSTANCE_SWAP',
        default: d.type === 'BOOL' ? d.initialValue?.boolValue !== false : d.type === 'TEXT' ? d.initialValue?.textValue?.characters ?? '' : key(d.initialValue?.guidValue),
      }));
      if (n.props!.some((p) => p.type === 'INSTANCE_SWAP')) ctx.pending.push({ node: n, swapDefaults: true });
    }
    // Form's slot properties ride along as Form plugin data (no clipboard field for them)
    const slots = (nc.pluginData ?? []).find((p: Any) => p.pluginID === 'form' && p.key === 'slots');
    if (slots && (btype === 'COMPONENT' || btype === 'COMPONENT_SET')) {
      try {
        const list = JSON.parse(slots.value);
        if (Array.isArray(list) && list.length) n.props = [...(n.props ?? []), ...list.filter((p: Any) => p && p.type === 'SLOT' && typeof p.id === 'string')];
      } catch {
        /* not ours */
      }
    }
    // a variant's layers and an instance of it name the variant's child definitions; the Board keys by the set's
    const def = (g: Any) => ctx.parentDef.get(key(g)) ?? key(g);
    const refs = bindingsOf(nc);
    if (refs.length) {
      const pr: NonNullable<BNode['propRefs']> = {};
      for (const r of refs) {
        if (r.field === 'VISIBLE') pr.visible = def(r.defID);
        else if (r.field === 'TEXT_DATA') pr.text = def(r.defID);
        else if (r.field === 'OVERRIDDEN_SYMBOL_ID') pr.swap = def(r.defID);
      }
      if (Object.keys(pr).length) n.propRefs = pr;
    }
    const slotRef = (nc.pluginData ?? []).find((p: Any) => p.pluginID === 'form' && p.key === 'slotRef');
    if (slotRef?.value) n.propRefs = { ...(n.propRefs ?? {}), slot: String(slotRef.value) };
    if (type === 'INSTANCE' && nc.componentPropAssignments?.length) {
      const vals: Record<string, boolean | string> = {};
      const swaps: Record<string, Any> = {};
      for (const a of nc.componentPropAssignments) {
        const v = a.value ?? {};
        if (v.boolValue != null) vals[def(a.defID)] = !!v.boolValue;
        else if (v.textValue) vals[def(a.defID)] = v.textValue.characters ?? '';
        else if (v.guidValue) swaps[def(a.defID)] = v.guidValue;
      }
      if (Object.keys(vals).length) n.propValues = vals;
      if (Object.keys(swaps).length) ctx.pending.push({ node: n, swapValues: swaps });
    }
  }
  ctx.out.push(n);
  if (!inst) ctx.ids.set(key(nc.guid), n.id);
  else if (inst.from) inst.from.set(n.id, key(nc.guid)); // which main layer this instance layer mirrors

  // children: own children, or an instance's main component expanded with its overrides
  if (!geometryOnly) {
    let kids = ctx.kids.get(key(nc.guid)) ?? [];
    let next = inst;
    if (type === 'INSTANCE') {
      const main = ctx.byKey.get(key(nc.symbolData?.symbolID));
      if (main) {
        if (!inst) ctx.links.push({ node: n, symbol: key(main.guid), from: new Map() });
        if (!kids.length) kids = ctx.kids.get(key(main.guid)) ?? [];
        const base = inst ? `${inst.path}/` : '';
        const ov: Overrides = new Map(inst?.ov ?? []);
        for (const o of [...(nc.derivedSymbolData ?? []), ...(nc.symbolData?.symbolOverrides ?? [])]) {
          const p = base + (o.guidPath?.guids ?? []).map(key).join('/');
          ov.set(p, [...(ov.get(p) ?? []), o]);
        }
        const props = new Map(inst?.props ?? []);
        for (const a of nc.componentPropAssignments ?? []) props.set(key(a.defID), a.value);
        next = { path: inst ? inst.path : '', ov, props, from: inst?.from ?? ctx.links[ctx.links.length - 1].from };
      } else {
        n.type = 'FRAME';
        ctx.notes.add('an instance whose main component wasn’t on the clipboard is imported as a frame');
      }
    }
    for (const k of kids) {
      const childInst = next && type === 'INSTANCE' ? { ...next, path: (next.path ? next.path + '/' : '') + key(k.guid) } : next ? { ...next, path: `${next.path}/${key(k.guid)}` } : null;
      const id = convert(k, n.id, nc, ctx, childInst);
      if (id) n.children.push(id);
    }
  }
  return n.id;
}

/* ---------- Figma's prototypeInteractions → the Board's reactions ---------- */

const TRIGGER_IN: Record<string, TriggerType> = { ON_CLICK: 'ON_CLICK', DRAG: 'ON_DRAG', ON_HOVER: 'ON_HOVER', ON_PRESS: 'ON_PRESS', MOUSE_ENTER: 'MOUSE_ENTER', MOUSE_IN: 'MOUSE_ENTER', MOUSE_LEAVE: 'MOUSE_LEAVE', MOUSE_OUT: 'MOUSE_LEAVE', MOUSE_DOWN: 'MOUSE_DOWN', MOUSE_UP: 'MOUSE_UP', AFTER_TIMEOUT: 'AFTER_TIMEOUT', ON_KEY_DOWN: 'ON_KEY_DOWN' };
const EASING_IN: Record<string, Easing> = { IN_CUBIC: 'EASE_IN', OUT_CUBIC: 'EASE_OUT', INOUT_CUBIC: 'EASE_IN_AND_OUT', LINEAR: 'LINEAR', IN_BACK_CUBIC: 'EASE_IN_BACK', OUT_BACK_CUBIC: 'EASE_OUT_BACK', INOUT_BACK_CUBIC: 'EASE_IN_AND_OUT_BACK', CUSTOM_CUBIC: 'CUSTOM_BEZIER', GENTLE_SPRING: 'GENTLE', SPRING: 'GENTLE', SPRING_PRESET_ONE: 'QUICK', SPRING_PRESET_TWO: 'BOUNCY', SPRING_PRESET_THREE: 'SLOW', CUSTOM_SPRING: 'CUSTOM_SPRING', EASE_IN: 'EASE_IN' };
const KEYS_IN: Record<number, string> = { 32: 'Space', 13: 'Enter', 27: 'Escape', 9: 'Tab', 8: 'Backspace', 37: 'ArrowLeft', 38: 'ArrowUp', 39: 'ArrowRight', 40: 'ArrowDown' };
const codeOf = (k: number) => KEYS_IN[k] ?? (k >= 65 && k <= 90 ? `Key${String.fromCharCode(k)}` : k >= 48 && k <= 57 ? `Digit${k - 48}` : null);

/** Figma names where a screen comes from; the Board names the direction it moves. */
function transitionIn(a: Any): Transition {
  const type: string = a.transitionType ?? 'INSTANT_TRANSITION';
  const easing = EASING_IN[a.easingType] ?? 'EASE_OUT';
  const t: Transition = { type: 'INSTANT', duration: r2(a.transitionDuration ?? 0.3), easing };
  const opposite: Record<string, Direction> = { LEFT: 'RIGHT', RIGHT: 'LEFT', TOP: 'BOTTOM', BOTTOM: 'TOP' };
  let m: RegExpMatchArray | null;
  if (type === 'DISSOLVE' || type === 'FADE') t.type = 'DISSOLVE';
  else if (type === 'SMART_ANIMATE' || type === 'MAGIC_MOVE') t.type = 'SMART_ANIMATE';
  else if ((m = type.match(/^MOVE_FROM_(\w+)$/))) (t.type = 'MOVE_IN'), (t.direction = opposite[m[1]]);
  else if ((m = type.match(/^MOVE_OUT_TO_(\w+)$/))) (t.type = 'MOVE_OUT'), (t.direction = m[1] as Direction);
  else if ((m = type.match(/^PUSH_FROM_(\w+)$/))) (t.type = 'PUSH'), (t.direction = opposite[m[1]]);
  else if ((m = type.match(/^SLIDE_FROM_(\w+)$/))) (t.type = 'SLIDE_IN'), (t.direction = opposite[m[1]]);
  else if ((m = type.match(/^SLIDE_OUT_TO_(\w+)$/))) (t.type = 'SLIDE_OUT'), (t.direction = m[1] as Direction);
  if (a.transitionShouldSmartAnimate) t.matchLayers = true;
  const f: number[] | undefined = a.easingFunction;
  const r3 = (v: number) => Math.round(v * 1000) / 1000; // float32 → the numbers that were typed
  if (easing === 'CUSTOM_BEZIER' && f?.length === 4) t.bezier = [r3(f[0]), r3(f[1]), r3(f[2]), r3(f[3])];
  if (easing === 'CUSTOM_SPRING' && f && f.length >= 3) t.spring = { mass: r3(f[0]), stiffness: r3(f[1]), damping: r3(f[2]) };
  return t;
}

function actionIn(a: Any, idOf: (g: Any) => string | null): PAction | null {
  const ct: string = a.connectionType ?? 'NONE';
  if (ct === 'INTERNAL_NODE') {
    const nav: string = a.navigationType ?? 'NAVIGATE';
    const navigation = nav === 'SWAP_STATE' ? 'CHANGE_TO' : nav === 'OVERLAY' || nav === 'SWAP' || nav === 'SCROLL_TO' ? nav : 'NAVIGATE';
    const destination = idOf(a.transitionNodeID);
    if (!destination) return null;
    return { type: 'NODE', navigation, destination, transition: transitionIn(a), ...(a.transitionPreserveScroll ? { preserveScroll: true } : {}), ...(a.transitionResetInteractiveComponents ? { resetComponents: true } : {}), ...(a.transitionResetScrollPosition ? { resetScroll: true } : {}) };
  }
  if (ct === 'BACK') return { type: 'BACK', transition: transitionIn(a) };
  if (ct === 'CLOSE') return { type: 'CLOSE', transition: transitionIn(a) };
  if (ct === 'URL') return { type: 'URL', url: a.connectionURL ?? '' };
  return null; // variables and conditions are Figma-side; nothing to point them at here
}

function interactionIn(i: Any, idOf: (g: Any) => string | null): Reaction | null {
  const type = TRIGGER_IN[i.event?.interactionType];
  if (!type) return null;
  const actions = (i.actions ?? []).map((a: Any) => actionIn(a, idOf)).filter((a: PAction | null): a is PAction => !!a);
  if (!actions.length) return null;
  const trigger: Reaction['trigger'] = { type };
  if (type === 'AFTER_TIMEOUT') trigger.timeout = r2(i.event.transitionTimeout ?? 0);
  if (['MOUSE_ENTER', 'MOUSE_LEAVE', 'MOUSE_DOWN', 'MOUSE_UP'].includes(type) && i.event.interactionDuration) trigger.delay = r2(i.event.interactionDuration);
  if (type === 'ON_KEY_DOWN') trigger.keys = ((i.event.keyTrigger?.keyCodes ?? []) as number[]).map(codeOf).filter((c): c is string => !!c);
  return { id: key(i.id) || uid(), trigger, actions };
}

/** A Board clip (the Board's own paste format) built from a Figma clipboard. */
export async function figmaHtmlToClip(html: string, pageId: string, existing?: BoardDoc): Promise<{ clip: { kind: 'board-clip'; roots: { nodes: BNode[]; abs: { x: number; y: number }; parent: string }[] }; notes: string[] }> {
  const msg = await decodeFigmaHtml(html);
  const byKey = new Map<string, Any>();
  const kids = new Map<string, Any[]>();
  for (const nc of msg.nodeChanges) {
    if (nc.phase === 'REMOVED') continue;
    byKey.set(key(nc.guid), nc);
  }
  for (const nc of byKey.values()) {
    const p = key(nc.parentIndex?.guid);
    if (!p) continue;
    kids.set(p, [...(kids.get(p) ?? []), nc]);
  }
  for (const list of kids.values()) list.sort((a, b) => ((a.parentIndex?.position ?? '') < (b.parentIndex?.position ?? '') ? -1 : 1));
  const parentDef = new Map<string, string>();
  for (const nc of byKey.values()) for (const d of nc.componentPropDefs ?? []) if (d.parentPropDefId && d.id) parentDef.set(key(d.id), key(d.parentPropDefId));
  const ctx: Ctx = { byKey, kids, blobs: (msg.blobs ?? []).map((b) => b.bytes), out: [], notes: new Set(), ids: new Map(), links: [], pending: [], parentDef };

  // what was selected in Figma: the selection regions, else every top-level layer on a visible page
  let roots: Any[] = (msg.clipboardSelectionRegions ?? []).flatMap((r) => (r.nodes ?? []).map((g: Any) => byKey.get(key(g)))).filter(Boolean);
  if (!roots.length)
    roots = [...byKey.values()].filter((nc) => {
      const p = byKey.get(key(nc.parentIndex?.guid));
      return p?.type === 'CANVAS' && !p.internalOnly;
    });

  const out: { nodes: BNode[]; abs: { x: number; y: number }; parent: string }[] = [];
  for (const r of roots) {
    ctx.out = [];
    const id = convert(r, pageId, null, ctx, null);
    if (!id) continue;
    const root = ctx.out[0];
    out.push({ nodes: ctx.out, abs: { x: root.x, y: root.y }, parent: pageId });
  }
  if (!out.length) throw new Error('Nothing on the Figma clipboard that the Board can show');
  // components the pasted instances use that weren't selected ride on Figma's hidden canvas: reuse a
  // component of the same name and size the Board already has, else bring the component in beside the paste
  const hidden = [...byKey.values()].filter((nc) => byKey.get(key(nc.parentIndex?.guid))?.internalOnly && (nc.type === 'SYMBOL' || (nc.type === 'FRAME' && nc.isStateGroup)));
  const needed = new Set(ctx.links.map((L) => L.symbol));
  // components named by instance-swap properties (a value on an instance, a default on a main) are needed too
  for (const nc of byKey.values()) {
    for (const a of nc.componentPropAssignments ?? []) if (a.value?.guidValue) needed.add(key(a.value.guidValue));
    for (const d of nc.componentPropDefs ?? []) if (d.initialValue?.guidValue) needed.add(key(d.initialValue.guidValue));
  }
  const usesIt = (nc: Any): boolean => needed.has(key(nc.guid)) || (ctx.kids.get(key(nc.guid)) ?? []).some(usesIt);
  let right = Math.max(...out.map((r) => r.abs.x + r.nodes[0].w), -Infinity);
  let top = Math.min(...out.map((r) => r.abs.y));
  let reused = 0;
  for (const nc of hidden.filter(usesIt)) {
    const match = existing && Object.values(existing.nodes).find((n) => (n.type === 'COMPONENT' || n.type === 'COMPONENT_SET') && n.name === nc.name && Math.abs(n.w - (nc.size?.x ?? 0)) < 0.5 && Math.abs(n.h - (nc.size?.y ?? 0)) < 0.5);
    if (match) {
      ctx.ids.set(key(nc.guid), match.id);
      if (match.type === 'COMPONENT_SET') for (const k of ctx.kids.get(key(nc.guid)) ?? []) { const v = match.children.map((c) => existing!.nodes[c]).find((c) => c && c.name === k.name); if (v) ctx.ids.set(key(k.guid), v.id); }
      reused++;
      continue;
    }
    ctx.out = [];
    const id = convert(nc, pageId, null, ctx, null);
    if (!id) continue;
    const root = ctx.out[0];
    root.x = right + 80;
    root.y = top;
    top += root.h + 40;
    out.push({ nodes: ctx.out, abs: { x: root.x, y: root.y }, parent: pageId });
  }
  if (reused) ctx.notes.add(`${reused} component${reused > 1 ? 's' : ''} already in this board reused`);
  // instances: link each to its main component when that came along; otherwise it stays a plain frame
  // (Figma does the same when the main isn't in the file). Props that differ from the main become overrides.
  const all = new Map(out.flatMap((r) => r.nodes).map((n) => [n.id, n]));
  if (existing) for (const n of Object.values(existing.nodes)) if (!all.has(n.id)) all.set(n.id, n);
  const ROOT_KEEP = new Set(['id', 'type', 'parent', 'children', 'x', 'y', 'componentId', 'overrides', 'mainRef', 'name', 'locked', 'absolute', 'link', 'reactions', 'props', 'propRefs', 'propValues', 'varProps', 'flow']);
  const CHILD_KEEP = new Set(['id', 'parent', 'children', 'mainRef', 'overrides', 'x', 'y', 'reactions', 'props', 'propRefs', 'propValues', 'varProps']);
  const strip = (v: unknown) => (Array.isArray(v) ? v.map((x) => (x && typeof x === 'object' ? { ...(x as object), id: undefined } : x)) : v);
  const same = (a: unknown, b: unknown) => JSON.stringify(strip(a) ?? null) === JSON.stringify(strip(b) ?? null);
  const LAYOUT = new Set(['gap', 'pad', 'mainAlign', 'crossAlign', 'wrap', 'rowGap']);
  const diff = (n: BNode, m: BNode, keep: Set<string>) => {
    const o: string[] = [];
    const rn = n as unknown as Record<string, unknown>;
    const rm = m as unknown as Record<string, unknown>;
    for (const k of new Set([...Object.keys(rn), ...Object.keys(rm)])) {
      if (keep.has(k)) continue;
      if (LAYOUT.has(k) && n.layout === 'NONE' && m.layout === 'NONE') continue;
      if ((k === 'w' && n.sizeH !== 'FIXED') || (k === 'h' && n.sizeV !== 'FIXED')) continue;
      if (!same(rn[k], rm[k])) o.push(k);
    }
    return o;
  };
  let linked = 0;
  for (const L of ctx.links) {
    const mainId = ctx.ids.get(L.symbol);
    const main = mainId ? all.get(mainId) : undefined;
    if (!main || main.type !== 'COMPONENT') {
      L.node.type = 'FRAME';
      ctx.notes.add('an instance whose main component wasn’t on the clipboard is imported as a frame');
      continue;
    }
    L.node.componentId = mainId;
    L.node.overrides = diff(L.node, main, ROOT_KEEP);
    const walk = (id: string) => {
      const c = all.get(id)!;
      const ref = L.from.get(id);
      const mainChild = ref ? ctx.ids.get(ref) : undefined;
      if (mainChild && all.get(mainChild)) {
        const m = all.get(mainChild)!;
        c.mainRef = mainChild;
        // a field that follows a component property is the property's doing, not an override
        const bound = new Set<string>();
        if (m.propRefs?.visible) bound.add('visible');
        if (m.propRefs?.text) bound.add('text');
        if (m.propRefs?.swap) bound.add('componentId');
        c.overrides = diff(c, m, CHILD_KEEP).filter((k) => !bound.has(k));
      }
      c.children.forEach(walk);
    };
    L.node.children.forEach(walk);
    linked++;
  }
  if (linked) ctx.notes.add(`${linked} instance${linked > 1 ? 's' : ''} linked to ${linked > 1 ? 'their' : 'its'} component`);
  // prototype interactions and instance-swap targets: Figma guids → Board ids, now that every layer has one
  const idOf = (g: Any | undefined) => (g ? ctx.ids.get(key(g)) ?? null : null);
  let dropped = 0;
  for (const p of ctx.pending) {
    if (p.interactions) {
      const list = p.interactions.map((i: Any) => interactionIn(i, idOf)).filter((r): r is Reaction => !!r);
      dropped += p.interactions.length - list.length;
      if (list.length) p.node.reactions = list;
    }
    if (p.swapDefaults && p.node.props) p.node.props = p.node.props.map((pr) => (pr.type === 'INSTANCE_SWAP' ? { ...pr, default: ctx.ids.get(String(pr.default)) ?? '' } : pr));
    if (p.swapValues) {
      const vals = { ...(p.node.propValues ?? {}) };
      for (const [pid, g] of Object.entries(p.swapValues)) {
        const id = idOf(g);
        if (id) vals[pid] = id;
      }
      if (Object.keys(vals).length) p.node.propValues = vals;
    }
  }
  if (dropped) ctx.notes.add(`${dropped} interaction${dropped > 1 ? 's' : ''} pointed at frames that weren't copied`);
  // images: ask Figma's image service for the hashes the clipboard named
  const holes = out.flatMap((r) => r.nodes.flatMap((n) => [...n.fills, ...n.strokes])).filter((f) => (f as Paint & { figmaHash?: string }).figmaHash) as (Paint & { figmaHash?: string })[];
  if (holes.length) {
    let fileKey = '';
    try {
      fileKey = JSON.parse(atob(html.match(/\(figmeta\)([\s\S]*?)\(\/figmeta\)/)?.[1] ?? '')).fileKey ?? '';
    } catch {
      /* no metadata */
    }
    const got: Record<string, string> = fileKey
      ? await fetch('/api/board-figma-images', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fileKey, hashes: holes.map((h) => h.figmaHash) }) })
          .then((r) => r.json())
          .catch(() => ({}))
      : {};
    let missing = 0;
    for (const f of holes) {
      const url = got[f.figmaHash!];
      if (url) Object.assign(f, { type: 'IMAGE', src: url, color: '#000000' });
      else missing++;
      delete f.figmaHash;
    }
    if (missing) ctx.notes.add(`${missing} image${missing > 1 ? 's' : ''} couldn't be fetched from Figma and show as grey placeholders`);
  }
  return { clip: { kind: 'board-clip', roots: out }, notes: [...ctx.notes] };
}

/* ---------- Form → Figma on ⌘C ---------- */

let sharing = false;

/**
 * After a Board copy, also put Figma's clipboard format on the system clipboard, so ⌘V in Figma
 * pastes the same frames. The Board's own clip text stays alongside it (Form pastes stay exact).
 */
export async function shareCopyWithFigma(doc: BoardDoc, ids: string[], boardText: string): Promise<boolean> {
  if (sharing || !ids.length) return false;
  sharing = true;
  try {
    const { boardToFigma } = await import('../board/toFigma');
    const { figmaClipboardHtml } = await import('./figma-native');
    const at = ids.map((id) => absPos(doc, id));
    const x0 = Math.min(...at.map((p) => p.x));
    const y0 = Math.min(...at.map((p) => p.y));
    const payloads = ids.map((id, i) => {
      const p = boardToFigma(doc, id);
      p.root.x = at[i].x - x0;
      p.root.y = at[i].y - y0;
      return p;
    });
    const html = await figmaClipboardHtml(payloads.length === 1 ? payloads[0] : payloads);
    let written = false;
    const onCopy = (e: ClipboardEvent) => {
      e.clipboardData?.setData('text/html', html);
      e.clipboardData?.setData('text/plain', boardText);
      e.preventDefault();
      e.stopImmediatePropagation();
      written = !!e.clipboardData;
    };
    // capture phase and first: the Board's own copy handler must not run for this synthetic copy
    window.addEventListener('copy', onCopy, true);
    try {
      document.execCommand('copy');
    } finally {
      window.removeEventListener('copy', onCopy, true);
    }
    if (!written && navigator.clipboard?.write) {
      await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([boardText], { type: 'text/plain' }) })]);
      written = true;
    }
    return written;
  } catch {
    return false;
  } finally {
    sharing = false;
  }
}
