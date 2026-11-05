import type { FigmaPayload, FrameNode, Paint as FPaint, TreeNode, Effect as FEffect } from '../lib/figma-tree';
import { reactionsOf } from './proto';
import { measureText } from './measure';
import { smoothShadowLayers } from './render';
import { figmaGradientTransform } from './paintgeo';
import { arcPath, lineSvg, shapePath } from './shapes';
import { stopsOf, type BNode, type BoardDoc, type Paint } from './types';
import { dashesOf, miterLimitOf, sidesCapable } from './strokes';
import type { StrokeSpec } from '../lib/figma-tree';

/** Board layers → the Playbook Figma payload, so ⌘V in Figma gives the same auto layout, not a flattened picture. */

const rgba = (hex: string, a: number) => {
  const h = hex.replace('#', '').padEnd(6, '0');
  return { r: parseInt(h.slice(0, 2), 16) / 255, g: parseInt(h.slice(2, 4), 16) / 255, b: parseInt(h.slice(4, 6), 16) / 255, a };
};

function paints(ps: Paint[], w = 0, h = 0): FPaint[] {
  return ps
    // a pattern's source is a layer that may not be in the copy, and a video needs Figma's own video upload
    // (the paste can't carry one): Figma gets the rest of the paints
    .filter((p) => p.visible && p.type !== 'PATTERN' && p.type !== 'VIDEO' && (p.type !== 'IMAGE' || p.src))
    .map((p): FPaint => ({ ...paintOut(p, w, h), ...(p.blend && p.blend !== 'normal' ? { blend: p.blend } : {}) }) as FPaint);
}

function paintOut(p: Paint, w: number, h: number): FPaint {
  return p.type === 'IMAGE'
        ? {
            type: 'IMAGE',
            src: p.src!,
            fit: p.fit ?? 'FILL',
            opacity: p.opacity,
            ...(p.fit === 'CROP' && p.crop ? { transform: { m00: 1 / p.crop.w, m01: 0, m02: -p.crop.x / p.crop.w, m10: 0, m11: 1 / p.crop.h, m12: -p.crop.y / p.crop.h } } : {}),
            ...(p.fit === 'TILE' ? { scale: p.scale ?? 1 } : {}),
            ...(p.rotation ? { rotation: p.rotation } : {}),
            ...(p.adjust && Object.values(p.adjust).some((v) => v) ? { filters: { ...p.adjust } as Record<string, number> } : {}),
          }
        : p.type === 'LINEAR'
        ? {
            type: (p.gradient === 'RADIAL' ? 'GRADIENT_RADIAL' : p.gradient === 'ANGULAR' ? 'GRADIENT_ANGULAR' : p.gradient === 'DIAMOND' ? 'GRADIENT_DIAMOND' : 'GRADIENT_LINEAR') as 'GRADIENT_LINEAR',
            angle: p.angle ?? 180,
            stops: stopsOf(p).map((s) => ({ pos: s.pos, color: rgba(s.color, s.opacity) })),
            paintOpacity: p.stops?.length ? p.opacity : 1,
            cx: p.center?.x,
            cy: p.center?.y,
            rx: p.radius?.x,
            ry: p.radius?.y,
            ...(p.handles?.length === 3 && w && h ? { transform: figmaGradientTransform(p, w, h) } : {}),
          }
        : { type: 'SOLID' as const, color: rgba(p.color, p.opacity) };
}

function effects(n: BNode): FEffect[] {
  return n.effects
    .filter((e) => e.visible)
    .flatMap((e): FEffect[] => {
      // a beautiful shadow is a stack of plain drop shadows in Figma
      if (e.type === 'SMOOTH_SHADOW') return smoothShadowLayers(e).map((l) => ({ type: 'DROP_SHADOW', color: rgba(e.color, l.alpha), x: l.x, y: l.y, blur: l.blur, spread: 0 }));
      if (e.type === 'NOISE')
        return [{ type: 'NOISE', color: rgba(e.color, e.opacity), blur: 0, size: e.size ?? 2, sizeY: e.sizeY, amount: e.amount ?? 0.5, blend: e.blend, noiseType: e.noiseType === 'DUO' ? 'DUOTONE' : e.noiseType === 'MULTI' ? 'MULTITONE' : 'MONOTONE', ...(e.noiseType === 'DUO' ? { color2: rgba(e.color2 ?? '#ffffff', e.opacity2 ?? 0.25) } : {}) }];
      if (e.type === 'TEXTURE') return [{ type: 'TEXTURE', blur: e.blur, size: e.size ?? 0.5, sizeY: e.sizeY, clip: !!e.clipToShape }];
      if (e.type === 'GLASS') return [{ type: 'GLASS', blur: e.blur, size: e.size ?? 0.5, amount: e.opacity }];
      const progressive = (e.type === 'LAYER_BLUR' || e.type === 'BACKGROUND_BLUR') && e.blurType === 'PROGRESSIVE' ? { startBlur: e.startBlur ?? 0, startOffset: e.startOffset ?? { x: 0.5, y: 0 }, endOffset: e.endOffset ?? { x: 0.5, y: 1 } } : undefined;
      return [{ type: e.type, color: rgba(e.color, e.opacity), x: e.x, y: e.y, blur: e.blur, spread: e.spread, ...(progressive ? { progressive } : {}), ...(e.blend ? { blend: e.blend } : {}) }];
    });
}

/** A frame's stroke settings for Figma (only what differs from Figma's defaults). */
function strokeSpec(n: BNode): StrokeSpec | undefined {
  const o: StrokeSpec = {};
  if (n.strokeAlign !== 'INSIDE') o.align = n.strokeAlign;
  if (n.strokeSides && sidesCapable(n)) o.sides = n.strokeSides;
  const d = dashesOf(n);
  if (d) o.dashes = d;
  if (n.strokeCap) o.cap = n.strokeCap;
  if (n.strokeJoin) o.join = n.strokeJoin;
  if (n.strokeMiter != null) o.miterLimit = Math.round(miterLimitOf(n.strokeMiter) * 1000) / 1000;
  if (n.strokeMode === 'DYNAMIC') o.dynamic = n.strokeDynamic ?? { frequency: 0.75, wiggle: 0.3, smoothen: 0.5 };
  const form = { strokeMode: n.strokeMode, strokeStyle: n.strokeStyle, strokeDashes: n.strokeDashes, strokeProfile: n.strokeProfile, strokeProfileFlip: n.strokeProfileFlip, strokeDynamic: n.strokeDynamic, strokeBrush: n.strokeBrush, strokeMiter: n.strokeMiter };
  if (Object.values(form).some((v) => v !== undefined)) o.form = JSON.parse(JSON.stringify(form));
  return Object.keys(o).length ? o : undefined;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function svgFor(n: BNode): string {
  const f = n.fills.filter((p) => p.visible).slice(-1)[0];
  const s = n.strokes.filter((p) => p.visible).slice(-1)[0];
  const fill = f ? (f.type === 'IMAGE' ? '#D9D9D9' : f.color) : 'none';
  const fo = f ? f.opacity : 1;
  const dash = dashesOf(n);
  const stroke = s ? `stroke="${s.color}" stroke-opacity="${s.opacity}" stroke-width="${n.strokeWeight}"${dash ? ` stroke-dasharray="${dash.join(' ')}"` : ''}${n.strokeCap === 'ROUND' ? ' stroke-linecap="round"' : n.strokeCap === 'SQUARE' ? ' stroke-linecap="square"' : ''}${n.strokeJoin === 'ROUND' ? ' stroke-linejoin="round"' : n.strokeJoin === 'BEVEL' ? ' stroke-linejoin="bevel"' : ''}` : '';
  const w = Math.max(n.w, 1);
  const h = Math.max(n.h, 1);
  let body = '';
  if (n.type === 'ELLIPSE') {
    // an arc or a ring pastes as its outline (Figma rebuilds it as a vector)
    const d = arcPath(n);
    body = d ? `<path d="${d}" fill-rule="evenodd" fill="${fill}" fill-opacity="${fo}" ${stroke}/>` : `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2}" ry="${h / 2}" fill="${fill}" fill-opacity="${fo}" ${stroke}/>`;
  } else if (n.type === 'LINE' || n.type === 'ARROW') {
    // the line with its start / end points, in a box padded for the arrowheads (see lineBox for its position)
    return lineSvg(n, s ? s.color : '#000000', s ? s.opacity : 1).svg;
  } else if (n.type === 'VECTOR') {
    const [vw, vh] = n.viewBox ?? [w, h];
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${vw} ${vh}" preserveAspectRatio="none" style="overflow:visible"><path d="${esc(n.path ?? '')}"${n.fillRule ? ' fill-rule="evenodd"' : ''} fill="${fill}" fill-opacity="${fo}" ${stroke}/></svg>`;
  } else {
    // polygon / star with Figma's rounded corners
    body = `<path d="${shapePath(n) ?? ''}" fill="${fill}" fill-opacity="${fo}" ${stroke}/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible">${body}</svg>`;
}

function convert(doc: BoardDoc, id: string, parentAL: boolean): TreeNode | null {
  const n = doc.nodes[id];
  if (!n) return null;
  const base = {
    name: n.name,
    hidden: n.visible ? undefined : true, // a hidden layer pastes hidden, as Figma's own copy does
    x: n.x,
    y: n.y,
    w: n.w,
    h: n.h,
    abs: parentAL ? !!n.absolute : undefined,
    sizeH: parentAL || n.type === 'TEXT' || n.layout !== 'NONE' ? n.sizeH : ('FIXED' as const),
    sizeV: parentAL || n.type === 'TEXT' || n.layout !== 'NONE' ? n.sizeV : ('FIXED' as const),
    opacity: n.opacity !== 1 ? n.opacity : undefined,
    blend: n.blend,
    fx: n.effects.some((e) => e.type === 'SMOOTH_SHADOW' || e.type === 'NOISE' || e.type === 'TEXTURE' || e.type === 'GLASS' || (!!e.blend && e.blend !== 'normal')) ? n.effects : undefined,
    bid: n.id,
    mainRef: n.mainRef,
    overrides: n.overrides?.length ? n.overrides : undefined,
    // prototype, masks and component properties travel as the Board stores them
    reactions: reactionsOf(n).length ? reactionsOf(n) : undefined,
    overlay: n.overlay,
    overflow: n.overflow && n.overflow !== 'NONE' ? n.overflow : undefined,
    flow: n.flow,
    mask: n.mask || undefined,
    maskType: n.mask ? n.maskType ?? 'ALPHA' : undefined,
    minW: n.minW,
    maxW: n.maxW,
    minH: n.minH,
    maxH: n.maxH,
    alignSelf: n.alignSelf,
    shrink: n.shrink || undefined,
    keepWords: n.keepWords || undefined,
    tnum: n.tnum || undefined,
    margin: n.margin,
    anchorX: n.anchorX,
    pct: n.pct,
    baselineShift: n.baselineShift,
    constraints: n.constraints,
    scrollBehavior: n.scrollBehavior,
    props: n.props?.length ? n.props : undefined,
    propRefs: n.propRefs && Object.keys(n.propRefs).length ? n.propRefs : undefined,
    propValues: n.propValues && Object.keys(n.propValues).length ? n.propValues : undefined,
  };
  if (n.type === 'TEXT') {
    const f = n.fills.filter((p) => p.visible).slice(-1)[0];
    // a hugging text its row has squeezed (it wraps at less than its natural width) has no Figma equivalent:
    // it pastes at that width as Fixed, and the plugin data brings its hug + shrink back into Form
    const squeezed = n.shrink && n.sizeH === 'HUG' && measureText(n, null).w > n.w + 0.5;
    return {
      ...base,
      ...(squeezed ? { sizeH: 'FIXED' as const } : {}),
      t: 'text',
      runs: [{ text: n.text ?? '', size: n.fontSize ?? 16, weight: n.fontWeight ?? 400, italic: !!n.italic, color: f ? rgba(f.color, f.opacity) : { r: 0, g: 0, b: 0, a: 1 }, underline: !!n.underline, strike: !!n.strike }],
      family: n.fontFamily ?? 'Inter',
      line: n.lineHeight ?? null,
      tracking: ((n.letterSpacing ?? 0) / 100) * (n.fontSize ?? 16),
      align: n.textAlign === 'JUSTIFY' ? 'LEFT' : (n.textAlign ?? 'LEFT'),
      upper: n.textCase === 'UPPER',
      truncate: !!n.truncate || (n.sizeH === 'FIXED' && !!n.clip && !!n.lineHeight && n.h <= n.lineHeight * 1.5),
    };
  }
  if (n.svg) {
    // icons draw in currentColor: bake the layer's fill in so Figma gets the colour
    const f = n.fills.filter((p) => p.visible).slice(-1)[0];
    return { ...base, t: 'svg', svg: f ? n.svg.replace(/currentColor/g, f.color) : n.svg };
  }
  if (n.type === 'LINE' || n.type === 'ARROW') {
    // a line pastes turned to its angle with its arrowheads, in a box around both ends
    const st = n.strokes.filter((p) => p.visible).slice(-1)[0];
    const l = lineSvg(n, st ? st.color : '#000000', st ? st.opacity : 1);
    return { ...base, x: n.x + l.x, y: n.y + l.y, w: l.w, h: l.h, t: 'svg', svg: l.svg };
  }
  if (['ELLIPSE', 'POLYGON', 'STAR', 'VECTOR'].includes(n.type)) return { ...base, t: 'svg', svg: svgFor(n) };
  // grid flow has no Figma-clipboard equivalent yet: its laid-out positions paste as a plain frame
  const al = n.layout !== 'NONE' && n.layout !== 'GRID';
  const r = n.radii ?? [n.radius, n.radius, n.radius, n.radius];
  const st = n.strokes.filter((p) => p.visible);
  const frame: FrameNode = {
    ...base,
    t: 'frame',
    layout: n.layout === 'GRID' ? 'NONE' : n.layout,
    wrap: n.wrap,
    gap: n.gap,
    pad: n.pad,
    main: n.mainAlign,
    cross: n.crossAlign,
    fills: n.type === 'GROUP' ? [] : paints(n.fills, n.w, n.h),
    strokes: paints(st, n.w, n.h),
    strokeW: st.length ? n.strokeWeight : 0,
    stroke: st.length ? strokeSpec(n) : undefined,
    radius: r,
    effects: effects(n),
    clip: n.type === 'GROUP' ? false : n.clip,
    children: n.children.map((c) => convert(doc, c, al)).filter((c): c is TreeNode => !!c),
  };
  if (!al) frame.layout = 'NONE';
  if (n.type === 'COMPONENT') (frame.kind = 'COMPONENT'), (frame.ref = n.id);
  else if (n.type === 'COMPONENT_SET') frame.kind = 'COMPONENT_SET';
  else if (n.type === 'INSTANCE' && n.componentId && doc.nodes[n.componentId]?.type === 'COMPONENT') (frame.kind = 'INSTANCE'), (frame.ref = n.componentId);
  return frame;
}

/** Main components used by instances under `id` that are not themselves under `id` (nor under another main found). */
function mainsOutside(doc: BoardDoc, id: string): string[] {
  const under = (n: string, root: string) => {
    for (let c = doc.nodes[n]; c; c = doc.nodes[c.parent]) if (c.id === root) return true;
    return false;
  };
  const out: string[] = [];
  const scan = (root: string) => {
    const walk = (n: string) => {
      const x = doc.nodes[n];
      if (!x) return;
      if (x.type === 'INSTANCE' && x.componentId && doc.nodes[x.componentId]?.type === 'COMPONENT' && !under(x.componentId, id) && !out.some((m) => under(x.componentId!, m)) && !out.includes(x.componentId)) {
        out.push(x.componentId);
        scan(x.componentId);
      }
      x.children.forEach(walk);
    };
    walk(root);
  };
  scan(id);
  return out;
}

export function boardToFigma(doc: BoardDoc, id: string): FigmaPayload {
  const root = convert(doc, id, false);
  if (!root) throw new Error('Nothing visible to copy');
  root.x = 0;
  root.y = 0;
  const mains = mainsOutside(doc, id)
    .map((m) => convert(doc, m, false))
    .filter((m): m is FrameNode => !!m && m.t === 'frame');
  return { kind: 'playbook-figma', version: 1, name: doc.nodes[id].name, platform: 'web', root, ...(mains.length ? { mains } : {}) };
}
