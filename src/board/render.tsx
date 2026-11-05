import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, memo } from 'react';
import { textCss } from './measure';
import { stopsOf, type BNode, type BoardDoc, type Paint } from './types';
import { arcPath, capsOf, lineParts, shapePath } from './shapes';
import { StrokeOverlay, dashesOf, strokeOverlay, svgStrokeAttrs } from './strokes';
import { adjustFilter, gradientTurned, hasAdjust, imagePlacement, isRadialKind, linearFromHandles, patternTiles, radialFrame } from './paintgeo';

export function hexA(hex: string, a = 1): string {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.padEnd(6, '0');
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

/** A gradient paint as CSS: linear at its angle, radial and diamond from their centre, angular as a conic sweep.
 *  Given the box size, a gradient with handles (moved on the canvas) is drawn from them exactly. */
export function gradientCss(p: Paint, w = 0, h = 0): string {
  // a gradient with its own stops also has a whole-paint opacity (Figma's row opacity) on top of each stop's alpha
  const k = p.stops?.length ? p.opacity : 1;
  const sorted = stopsOf(p)
    .slice()
    .sort((a, b) => a.pos - b.pos);
  const list = sorted.map((s) => `${hexA(s.color, s.opacity * k)} ${Math.round(s.pos * 1000) / 10}%`).join(', ');
  if (p.handles?.length === 3 && w > 0 && h > 0) {
    if (!isRadialKind(p)) return linearFromHandles(p, w, h, sorted.map((s) => ({ pos: s.pos, css: hexA(s.color, s.opacity * k) })));
    const f = radialFrame(p, w, h);
    const side = Math.abs(((f.rot % 180) + 180) % 180 - 90) < 1;
    const [rx, ry] = side ? [f.ra, f.rb] : [f.rb, f.ra];
    const at = `${Math.round(f.C.x * 100) / 100}px ${Math.round(f.C.y * 100) / 100}px`;
    if (p.gradient === 'RADIAL') return `radial-gradient(${Math.max(0.01, Math.round(rx * 100) / 100)}px ${Math.max(0.01, Math.round(ry * 100) / 100)}px at ${at}, ${list})`;
    if (p.gradient === 'ANGULAR') return `conic-gradient(from ${Math.round((f.rot + 180) * 100) / 100}deg at ${at}, ${list})`;
  }
  const cx = Math.round((p.center?.x ?? 0.5) * 1000) / 10;
  const cy = Math.round((p.center?.y ?? 0.5) * 1000) / 10;
  const rx = Math.round((p.radius?.x ?? 0.5) * 1000) / 10;
  const ry = Math.round((p.radius?.y ?? 0.5) * 1000) / 10;
  if (p.gradient === 'RADIAL') return `radial-gradient(${rx}% ${ry}% at ${cx}% ${cy}%, ${list})`;
  // CSS has no diamond: the nearest is a radial ramp measured to the box's sides
  if (p.gradient === 'DIAMOND') return diamondCss(p);
  if (p.gradient === 'ANGULAR') return `conic-gradient(from ${(p.angle ?? 0) + 90}deg at ${cx}% ${cy}%, ${list})`;
  return `linear-gradient(${p.angle ?? 180}deg, ${list})`;
}

/** Figma's diamond gradient: contours are diamonds (|x|/rx + |y|/ry = t). CSS has none, so it is drawn as an SVG:
 *  four quadrants, each a linear ramp from the centre to its corner — the line a quarter of the way along each ramp (halfway to the corner) passes through the
 *  edge midpoints, which is exactly the diamond, and stretching the SVG to the box keeps it a diamond. */
function diamondCss(p: Paint): string {
  const cx = (p.center?.x ?? 0.5) * 100;
  const cy = (p.center?.y ?? 0.5) * 100;
  const st = stopsOf(p)
    .slice()
    .sort((a, b) => a.pos - b.pos);
  const stops = st.map((s) => `<stop offset='${(s.pos / 4).toFixed(4)}' stop-color='${s.color}' stop-opacity='${s.opacity}'/>`).join('');
  const quad = (id: string, x: number, y: number, w: number, h: number, ex: number, ey: number) =>
    `<linearGradient id='${id}' gradientUnits='userSpaceOnUse' x1='${cx}' y1='${cy}' x2='${ex}' y2='${ey}'>${stops}</linearGradient><rect x='${x - 0.5}' y='${y - 0.5}' width='${w + 1}' height='${h + 1}' fill='url(%23${id})'/>`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'>${quad('a', 0, 0, cx, cy, cx - 2 * cx, cy - 2 * cy)}${quad('b', cx, 0, 100 - cx, cy, cx + 2 * (100 - cx), cy - 2 * cy)}${quad('c', 0, cy, cx, 100 - cy, cx - 2 * cx, cy + 2 * (100 - cy))}${quad('d', cx, cy, 100 - cx, 100 - cy, cx + 2 * (100 - cx), cy + 2 * (100 - cy))}</svg>`;
  return `url("data:image/svg+xml;utf8,${svg.replace(/#/g, '%23').replace(/"/g, "'")}")`;
}

/** Fills are stored bottom → top, like Figma's list read from the bottom. */
function paintLayer(p: Paint, w = 0, h = 0): string {
  if (p.type === 'IMAGE' && p.src) return `url("${p.src}")`;
  if (p.type === 'LINEAR') return gradientCss(p, w, h);
  if (p.type === 'PATTERN' || p.type === 'IMAGE' || p.type === 'VIDEO') return 'none';
  const c = hexA(p.color, p.opacity);
  return `linear-gradient(${c}, ${c})`;
}

/** A paint CSS backgrounds can't draw: a pattern, an image cropped / tiled / turned / adjusted, a turned radial
 *  gradient, or any paint with its own blend mode. A layer with one draws its fills as stacked layers instead. */
export function complexPaint(p: Paint, w: number, h: number): boolean {
  if (!p.visible) return false;
  if (p.blend && p.blend !== 'normal') return true;
  if (p.type === 'PATTERN') return true;
  if (p.type === 'VIDEO') return !!p.src; // drawn as <video> elements
  if (p.type === 'IMAGE') return !!p.src && (p.fit === 'CROP' || p.fit === 'TILE' || !!(p.rotation && p.rotation % 360) || hasAdjust(p) || p.opacity < 1);
  if (p.type === 'LINEAR') return gradientTurned(p, w, h) || (p.gradient === 'DIAMOND' && !!p.handles);
  return false;
}

function backgrounds(fills: Paint[], w = 0, h = 0): CSSProperties {
  const vis = fills.filter((f) => f.visible).reverse();
  if (!vis.length) return {};
  return {
    backgroundImage: vis.map((f) => paintLayer(f, w, h)).join(', '),
    backgroundSize: vis.map((f) => (f.type === 'IMAGE' ? (f.fit === 'FIT' ? 'contain' : 'cover') : f.type === 'LINEAR' && f.gradient === 'DIAMOND' ? '100% 100%' : 'auto')).join(', '),
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
  };
}

const firstVisible = (ps: Paint[]) => ps.filter((p) => p.visible).slice(-1)[0];

function shadows(n: BNode): string[] {
  const out: string[] = [];
  const st = firstVisible(n.strokes);
  // dashes, individual sides, joins, profiles, dynamic and brush strokes draw in the stroke overlay (strokes.tsx)
  if (st && n.strokeWeight > 0 && !strokeOverlay(n)) {
    const c = hexA(st.color, st.opacity);
    const w = n.strokeWeight;
    if (n.strokeAlign === 'INSIDE') out.push(`inset 0 0 0 ${w}px ${c}`);
    else if (n.strokeAlign === 'OUTSIDE') out.push(`0 0 0 ${w}px ${c}`);
    else out.push(`inset 0 0 0 ${w / 2}px ${c}`, `0 0 0 ${w / 2}px ${c}`);
  }
  for (const e of n.effects) {
    if (!e.visible) continue;
    // a shadow with its own blend mode draws as its own layer (see NodeViewImpl)
    if ((e.type === 'DROP_SHADOW' || e.type === 'INNER_SHADOW') && fxBlended(e)) continue;
    if (e.type === 'DROP_SHADOW') out.push(`${e.x}px ${e.y}px ${e.blur}px ${e.spread}px ${hexA(e.color, e.opacity)}`);
    if (e.type === 'INNER_SHADOW') out.push(`inset ${e.x}px ${e.y}px ${e.blur}px ${e.spread}px ${hexA(e.color, e.opacity)}`);
    if (e.type === 'SMOOTH_SHADOW') for (const l of smoothShadowLayers(e)) out.push(`${l.x}px ${l.y}px ${l.blur}px 0 ${hexA(e.color, l.alpha)}`);
    if (e.type === 'GLASS') out.push(`inset 0 0 0 1px ${hexA('#ffffff', 0.45)}`, `inset 0 1px 0 0 ${hexA('#ffffff', 0.6)}`);
  }
  return out;
}

/** A "beautiful shadow": one soft shadow built from several layers that step further and blur more, as the
 *  Beautiful Shadows plugin and shadows.brumm.af do. Each layer is a plain drop shadow, so Figma can hold it. */
export function smoothShadowLayers(e: { angle?: number; distance?: number; intensity?: number; softness?: number }): { x: number; y: number; blur: number; alpha: number }[] {
  const angle = ((e.angle ?? 180) * Math.PI) / 180; // Figma's convention: 180° is a light from above, shadow below
  const distance = e.distance ?? 18;
  const intensity = e.intensity ?? 0.1;
  const softness = e.softness ?? 0.15;
  const N = 6;
  const out: { x: number; y: number; blur: number; alpha: number }[] = [];
  for (let i = 1; i <= N; i++) {
    const t = Math.pow(i / N, 1.6);
    const d = distance * t;
    out.push({
      x: Math.round(-Math.sin(angle) * d * 100) / 100,
      y: Math.round(-Math.cos(angle) * d * 100) / 100,
      blur: Math.round(Math.max(1, d * (0.8 + softness * 4)) * 100) / 100,
      alpha: Math.round((intensity * (1.4 - 0.8 * t)) / N * 1000) / 1000,
    });
  }
  return out;
}

/** The mask that ramps a progressive blur from its start point (clear) to its end point (full), as a CSS gradient. */
export function progressiveMask(w: number, h: number, s: { x: number; y: number }, e: { x: number; y: number }): string {
  const dx = (e.x - s.x) * w;
  const dy = (e.y - s.y) * h;
  const len = Math.hypot(dx, dy) || 1;
  const vx = dx / len;
  const vy = dy / len;
  const angle = (Math.atan2(vx, -vy) * 180) / Math.PI; // CSS: 0deg points up, 180deg down
  const L = Math.abs(w * vx) + Math.abs(h * vy); // the gradient line's length for this box
  const t = (p: { x: number; y: number }) => (((p.x - 0.5) * w * vx + (p.y - 0.5) * h * vy) / L + 0.5) * 100;
  return `linear-gradient(${angle.toFixed(1)}deg, transparent ${t(s).toFixed(1)}%, black ${t(e).toFixed(1)}%)`;
}

/** An effect with its own blend mode (Figma's droplet in the effect card). */
export const fxBlended = (e: { blend?: string }) => !!e.blend && e.blend !== 'normal' && e.blend !== 'pass-through';

/** Grain for a NOISE effect: an SVG turbulence tile, sized by the effect. `multi` draws grain in every colour
 *  (Figma's Multi); `seed` gives Duo's second colour its own grains. */
export function noiseImage(e: { size?: number; sizeY?: number; color?: string; amount?: number; multi?: boolean; seed?: number }): string {
  const s = Math.max(0.5, e.size ?? 2);
  const sy = Math.max(0.5, e.sizeY ?? s);
  // grains in the effect's colour; the amount (density) decides how many grains show — independent of the colour's opacity
  const h = (e.color ?? '#000000').replace('#', '').padEnd(6, '0');
  const [r, g, b] = [0, 2, 4].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3));
  const dens = Math.min(1, Math.max(0, e.amount ?? 0.5));
  // grain alpha from the noise: density moves the threshold, so even 100% stays grain rather than a flat tint
  const k = 4;
  const off = (2 * dens - 3).toFixed(3);
  const tw = Math.round(Math.max(40, 80 * s));
  const th = Math.round(Math.max(40, 80 * sy));
  const freq = `${(0.9 / s).toFixed(3)} ${(0.9 / sy).toFixed(3)}`;
  const seed = e.seed ?? 0;
  const body = e.multi
    ? `<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='2' seed='${seed}' stitchTiles='stitch' result='c'/><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='2' seed='${seed + 7}' stitchTiles='stitch' result='a'/><feColorMatrix in='c' type='matrix' values='3 0 0 0 -1  0 3 0 0 -1  0 0 3 0 -1  0 0 0 0 1' result='cc'/><feColorMatrix in='a' type='matrix' values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${k} 0 0 0 ${off}' result='aa'/><feComposite in='cc' in2='aa' operator='in'/></filter>`
    : `<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='2' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 0 0 0 ${k} ${off}'/></filter>`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${tw}' height='${th}'>${body}<rect width='100%' height='100%' filter='url(#n)'/></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
}

/** A NOISE effect's layers: Mono one colour, Duo two colours with their own grains, Multi every colour. */
export function noiseLayers(e: { size?: number; sizeY?: number; color: string; opacity: number; amount?: number; noiseType?: string; color2?: string; opacity2?: number }): { image: string; opacity: number }[] {
  const base = { size: e.size, sizeY: e.sizeY, amount: e.amount ?? 0.5 };
  if (e.noiseType === 'MULTI') return [{ image: noiseImage({ ...base, multi: true }), opacity: e.opacity }];
  const out = [{ image: noiseImage({ ...base, color: e.color }), opacity: e.opacity }];
  if (e.noiseType === 'DUO') out.push({ image: noiseImage({ ...base, color: e.color2 ?? '#ffffff', seed: 11 }), opacity: e.opacity2 ?? 0.25 });
  return out;
}

export function radiusCss(n: BNode): string | undefined {
  if (n.type === 'ELLIPSE') return '50%';
  if (n.radii) return n.radii.map((r) => `${r}px`).join(' ');
  return n.radius ? `${n.radius}px` : undefined;
}

/** Layers drawn as SVG: polygons, stars, vectors, lines, and an ellipse that is an arc or a ring. */
export const drawnAsSvg = (n: BNode) => ['POLYGON', 'STAR', 'VECTOR', 'LINE', 'ARROW'].includes(n.type) || (n.type === 'ELLIPSE' && !!n.arc && !!arcPath(n));

export function polyPoints(n: BNode): string {
  const pts: string[] = [];
  const cx = n.w / 2;
  const cy = n.h / 2;
  const count = Math.max(3, n.points ?? 3);
  const star = n.type === 'STAR';
  const steps = star ? count * 2 : count;
  for (let i = 0; i < steps; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / steps;
    const k = star && i % 2 === 1 ? (n.innerRadius ?? 0.38) : 1;
    pts.push(`${cx + Math.cos(a) * cx * k},${cy + Math.sin(a) * cy * k}`);
  }
  return pts.join(' ');
}

function SvgShape({ n }: { n: BNode }) {
  const fill = firstVisible(n.fills);
  const st = firstVisible(n.strokes);
  const sw = st ? n.strokeWeight : 0;
  const gid = `g-${n.id}`;
  const fillAttr = !fill ? 'none' : fill.type === 'IMAGE' ? `url(#${gid})` : fill.type === 'LINEAR' ? `url(#${gid})` : hexA(fill.color, fill.opacity);
  const strokeAttr = st ? hexA(st.color, st.opacity) : 'none';
  const defs = fill && (fill.type === 'LINEAR' || fill.type === 'IMAGE') && (
    <defs>
      {fill.type === 'LINEAR' ? (
        fill.gradient === 'RADIAL' || fill.gradient === 'DIAMOND' || fill.gradient === 'ANGULAR' ? (
          <radialGradient id={gid} cx={fill.center?.x ?? 0.5} cy={fill.center?.y ?? 0.5} r={Math.max(fill.radius?.x ?? 0.5, fill.radius?.y ?? 0.5)}>
            {stopsOf(fill).map((s, i) => (
              <stop key={i} offset={s.pos} stopColor={hexA(s.color, s.opacity)} />
            ))}
          </radialGradient>
        ) : (
          (() => {
            // the CSS angle as a direction across the unit box
            const a = (((fill.angle ?? 180) - 90) * Math.PI) / 180;
            const dx = Math.cos(a) / 2;
            const dy = Math.sin(a) / 2;
            const hd = fill.handles?.length === 3 ? fill.handles : null;
            return (
              <linearGradient id={gid} x1={hd ? hd[0].x : 0.5 - dx} y1={hd ? hd[0].y : 0.5 - dy} x2={hd ? hd[1].x : 0.5 + dx} y2={hd ? hd[1].y : 0.5 + dy}>
                {stopsOf(fill).map((s, i) => (
                  <stop key={i} offset={s.pos} stopColor={hexA(s.color, s.opacity)} />
                ))}
              </linearGradient>
            );
          })()
        )
      ) : (
        <pattern id={gid} width="1" height="1" patternContentUnits="objectBoundingBox">
          <image href={fill.src} width="1" height="1" preserveAspectRatio={fill.fit === 'FIT' ? 'xMidYMid meet' : 'xMidYMid slice'} />
        </pattern>
      )}
    </defs>
  );
  if (n.type === 'LINE' || n.type === 'ARROW') {
    const hw = Math.max(sw, 1);
    const head = Math.max(6, sw * 4);
    return (
      <svg width={Math.max(n.w, 1)} height={hw} style={{ position: 'absolute', left: 0, top: -hw / 2, overflow: 'visible' }}>
        {(() => {
          // Figma's start / end points: caps and arrowheads drawn in the stroke colour
          void head;
          const lp = lineParts(n.w, sw, capsOf(n));
          return (
            <g transform={`translate(0 ${hw / 2})`} data-line-caps={capsOf(n).join(',')}>
              <path d={lp.body} stroke={strokeOverlay(n) ? 'none' : strokeAttr} strokeWidth={sw} strokeLinecap={n.strokeCap && dashesOf(n) ? svgStrokeAttrs(n).strokeLinecap : 'butt'} strokeDasharray={dashesOf(n)?.join(' ')} fill="none" />
              {lp.open && <path d={lp.open} fill="none" stroke={strokeAttr} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />}
              {lp.solid && st && <path d={lp.solid} fill={strokeAttr} stroke="none" />}
            </g>
          );
        })()}
      </svg>
    );
  }
  const common = { fill: fillAttr, stroke: strokeOverlay(n) ? 'none' : strokeAttr, strokeWidth: sw, vectorEffect: 'non-scaling-stroke' as const, ...svgStrokeAttrs(n) };
  if (n.type === 'VECTOR') {
    const [vw, vh] = n.viewBox ?? [n.w, n.h];
    return (
      <svg width={n.w} height={n.h} viewBox={`0 0 ${vw || 1} ${vh || 1}`} preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        {defs}
        <path d={n.path} {...common} fillRule={n.fillRule} />
      </svg>
    );
  }
  return (
    <svg width={n.w} height={n.h} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      {defs}
      <path d={shapePath(n) ?? ''} {...common} fillRule="evenodd" />
    </svg>
  );
}

export function nodeStyle(n: BNode, root = false, pass?: 'sharp' | 'blur'): CSSProperties {
  const tr: string[] = [];
  if (n.rotation) tr.push(`rotate(${n.rotation}deg)`);
  if (n.flipX) tr.push('scaleX(-1)');
  if (n.flipY) tr.push('scaleY(-1)');
  const svgShape = drawnAsSvg(n);
  const filters: string[] = [];
  for (const e of n.effects) {
    if (!e.visible) continue;
    // a progressive layer blur draws twice (see NodeViewImpl): the start radius, then the end radius faded in along the ramp
    if (e.type === 'TEXTURE') filters.push(`url(#${textureId(n)})`);
    if (e.type === 'LAYER_BLUR') {
      const r = e.blurType === 'PROGRESSIVE' ? (pass === 'blur' ? e.blur : e.startBlur ?? 0) : e.blur;
      if (r > 0) filters.push(`blur(${r}px)`);
    }
    if (svgShape && e.type === 'DROP_SHADOW') filters.push(`drop-shadow(${e.x}px ${e.y}px ${e.blur / 2}px ${hexA(e.color, e.opacity)})`);
  }
  const bgBlur = n.effects.find((e) => e.visible && ((e.type === 'BACKGROUND_BLUR' && e.blurType !== 'PROGRESSIVE') || e.type === 'GLASS'));
  const glass = n.effects.find((e) => e.visible && e.type === 'GLASS');
  const s: CSSProperties = {
    position: 'absolute',
    left: root ? 0 : n.x,
    top: root ? 0 : n.y,
    width: n.w,
    height: n.type === 'LINE' || n.type === 'ARROW' ? 0 : n.h,
    transform: tr.length ? tr.join(' ') : undefined,
    opacity: n.opacity !== 1 ? n.opacity : undefined,
    display: n.visible ? undefined : 'none',
    borderRadius: n.type === 'TEXT' || svgShape ? undefined : radiusCss(n),
    overflow: n.clip && n.type !== 'SECTION' ? 'hidden' : 'visible',
    filter: filters.length ? filters.join(' ') : undefined,
    backdropFilter: bgBlur ? `blur(${bgBlur.blur}px)${glass ? ` saturate(${1 + (glass.size ?? 0.5)}) brightness(${1 + (glass.opacity ?? 0.1) * 0.5})` : ''}` : undefined,
    mixBlendMode: n.blend && n.blend !== 'pass-through' ? (n.blend as CSSProperties['mixBlendMode']) : undefined,
    boxSizing: 'border-box',
  };
  if (!svgShape && n.type !== 'TEXT') {
    if (!n.fills.some((f) => complexPaint(f, n.w, n.h))) Object.assign(s, backgrounds(n.fills, n.w, n.h));
    const sh = shadows(n);
    if (sh.length) s.boxShadow = sh.join(', ');
  }
  if (n.type === 'SECTION' && !n.strokes.length && !n.radius && !n.radii) {
    // a section from before sections kept their own radius and stroke: Figma's defaults
    s.borderRadius = 2;
    if (!s.boxShadow) s.boxShadow = 'inset 0 0 0 1px rgba(0,0,0,0.1)';
  }
  if (n.type === 'TEXT') {
    const f = firstVisible(n.fills);
    Object.assign(s, textCss(n), {
      color: f ? hexA(f.color, f.opacity) : 'transparent',
      display: n.visible ? 'flex' : 'none',
      flexDirection: 'column',
      justifyContent: n.textAlignV === 'CENTER' ? 'center' : n.textAlignV === 'BOTTOM' ? 'flex-end' : 'flex-start',
      // a hugging text draws on one line, unless it was shrunk by its parent (then it wraps at its width)
      whiteSpace: n.sizeH === 'HUG' && !n.shrink ? 'pre' : 'pre-wrap',
    });
    // Figma's shadows on text follow the glyphs (CSS text-shadow has no spread or inset)
    const ts: string[] = [];
    for (const e of n.effects) {
      if (!e.visible) continue;
      if (e.type === 'DROP_SHADOW') ts.push(`${e.x}px ${e.y}px ${e.blur}px ${hexA(e.color, e.opacity)}`);
      if (e.type === 'SMOOTH_SHADOW') for (const l of smoothShadowLayers(e)) ts.push(`${l.x}px ${l.y}px ${l.blur}px ${hexA(e.color, l.alpha)}`);
    }
    if (ts.length) s.textShadow = ts.join(', ');
  }
  return s;
}

/** Stretch raw SVG to its layer box. */
const svgCache = new Map<string, string>();
function fitSvg(svg: string): string {
  let out = svgCache.get(svg);
  if (out) return out;
  out = svg.replace(/<svg\b([^>]*)>/, (_m, attrs: string) => {
    const rest = attrs.replace(/\s(width|height)="[^"]*"/g, '').replace(/style="[^"]*"/, '');
    return `<svg${rest} width="100%" height="100%" style="display:block;overflow:visible">`;
  });
  if (svgCache.size > 500) svgCache.clear();
  svgCache.set(svg, out);
  return out;
}

type NodeViewProps = { id: string; doc: BoardDoc; editing?: string | null; onTextChange?: (id: string, text: string) => void; onTextDone?: () => void; root?: boolean };
/** Same layer and same layers beneath it (by reference: an edit copies only what it changes). */
function sameSubtree(a: BoardDoc, b: BoardDoc, id: string, depth = 0): boolean {
  const x = a.nodes[id];
  if (x !== b.nodes[id]) return false;
  if (x) for (const c of x.children) if (!sameSubtree(a, b, c, depth)) return false;
  // a pattern paint draws its source layer: a change to the source redraws the pattern (live, as in Figma)
  if (x && depth < 3) for (const f of x.fills) if (f.type === 'PATTERN' && f.source && f.source !== id && !sameSubtree(a, b, f.source, depth + 1)) return false;
  return true;
}

/** Inside a pattern's tiles: copies of the source draw without `data-node`, so the canvas, tests and lookups
 *  only ever find the real layer. The number is how deep in patterns we are (a pattern of a pattern stops). */
const Ghost = createContext(0);

/** True inside the prototype player: video paints play there (by their playback settings). On the canvas a video
 *  paint shows its poster frame, the first frame, still (Figma). */
export const PlayMedia = createContext(false);

/** One video element of a video paint. On the canvas: the first frame, paused and silent. In the player: Figma's
 *  playback settings (autoplay, loop, mute; each on unless turned off). Media actions find these by `video`. */
function VideoEl({ p, style }: { p: Paint; style: CSSProperties }) {
  const play = useContext(PlayMedia);
  const ref = useRef<HTMLVideoElement>(null);
  const pb = p.playback ?? {};
  const autoplay = play && pb.autoplay !== false;
  const muted = !play || pb.muted !== false;
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = muted; // React doesn't keep the muted attribute in sync
    if (autoplay) {
      // a browser refuses to start a video with sound before a gesture: it starts muted instead
      void v.play().catch(() => {
        v.muted = true;
        void v.play().catch(() => {});
      });
    } else v.pause();
  }, [autoplay, muted, p.src]);
  return <video ref={ref} data-video-paint={p.id} src={play ? p.src : `${p.src}#t=0.001`} muted={muted} loop={play && pb.loop !== false} playsInline preload="auto" disablePictureInPicture style={{ position: 'absolute', display: 'block', pointerEvents: 'none', ...style }} />;
}

const imgSizes = new Map<string, { w: number; h: number }>();
/** An image's own pixel size: the paint's, else measured once per source. */
function useImageSize(p: Paint): { w: number; h: number } | null {
  const src = p.type === 'IMAGE' ? p.src : undefined;
  const known = p.imageSize ?? (src ? imgSizes.get(src) : undefined);
  const [, bump] = useState(0);
  useEffect(() => {
    if (known || !src) return;
    let gone = false;
    const im = new Image();
    im.onload = () => {
      imgSizes.set(src, { w: im.naturalWidth || 1, h: im.naturalHeight || 1 });
      if (!gone) bump((v) => v + 1);
    };
    im.src = src;
    return () => void (gone = true);
  }, [src, known]);
  return known ?? null;
}

/** One fill drawn as its own layer (see `complexPaint`). */
function PaintLayer({ p, n, doc, uidKey }: { p: Paint; n: BNode; doc: BoardDoc; uidKey: string }) {
  const depth = useContext(Ghost);
  const size = useImageSize(p);
  const base: CSSProperties = { position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 'inherit', mixBlendMode: p.blend && p.blend !== 'normal' ? ((p.blend === 'plus-darker' ? 'multiply' : p.blend) as CSSProperties['mixBlendMode']) : undefined };
  const w = n.w;
  const h = n.h;
  if (p.type === 'SOLID') return <div data-paint-layer="solid" style={{ ...base, background: hexA(p.color, p.opacity) }} />;
  if (p.type === 'LINEAR') {
    if (!gradientTurned(p, w, h) && !(p.gradient === 'DIAMOND' && p.handles)) return <div data-paint-layer="gradient" style={{ ...base, backgroundImage: gradientCss(p, w, h), backgroundSize: p.gradient === 'DIAMOND' ? '100% 100%' : undefined }} />;
    // a turned radial / angular / diamond: drawn upright in a large square that is turned about the centre
    const f = radialFrame(p, w, h);
    const S = 2 * (Math.hypot(w, h) + Math.hypot(f.C.x - w / 2, f.C.y - h / 2)) + 2;
    const k = p.stops?.length ? p.opacity : 1;
    const st = stopsOf(p).slice().sort((a, b) => a.pos - b.pos);
    const list = st.map((s) => `${hexA(s.color, s.opacity * k)} ${Math.round(s.pos * 1000) / 10}%`).join(', ');
    const inner: CSSProperties = { position: 'absolute', left: f.C.x - S / 2, top: f.C.y - S / 2, width: S, height: S, transform: `rotate(${f.rot}deg)` };
    if (p.gradient === 'DIAMOND') {
      const last = st[st.length - 1];
      return (
        <div data-paint-layer="gradient" style={base}>
          <div style={{ ...inner, background: last ? hexA(last.color, last.opacity * k) : undefined }}>
            <div style={{ position: 'absolute', left: S / 2 - f.rb, top: S / 2 - f.ra, width: 2 * f.rb, height: 2 * f.ra, backgroundImage: gradientCss({ ...p, handles: undefined, center: { x: 0.5, y: 0.5 } }), backgroundSize: '100% 100%', opacity: k }} />
          </div>
        </div>
      );
    }
    const bg = p.gradient === 'ANGULAR' ? `conic-gradient(from 180deg at 50% 50%, ${list})` : `radial-gradient(${Math.max(0.01, f.rb)}px ${Math.max(0.01, f.ra)}px at 50% 50%, ${list})`;
    return (
      <div data-paint-layer="gradient" style={base}>
        <div style={{ ...inner, backgroundImage: bg }} />
      </div>
    );
  }
  if (p.type === 'IMAGE') {
    if (!p.src) return null;
    const fid = `pf-${uidKey}`;
    const adj = hasAdjust(p) ? adjustFilter(p.adjust!) : null;
    const filter = adj ? (
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
        <filter id={fid} colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncR type="table" tableValues={adj.r} />
            <feFuncG type="table" tableValues={adj.g} />
            <feFuncB type="table" tableValues={adj.b} />
          </feComponentTransfer>
          <feColorMatrix type="saturate" values={String(adj.sat)} />
        </filter>
      </svg>
    ) : null;
    const fstyle: CSSProperties = { opacity: p.opacity < 1 ? p.opacity : undefined, filter: adj ? `url(#${fid})` : undefined };
    if (p.fit === 'TILE') {
      const iw = (size?.w ?? 100) * (p.scale ?? 1);
      const ih = (size?.h ?? 100) * (p.scale ?? 1);
      const rot = (((p.rotation ?? 0) % 360) + 360) % 360;
      const S = rot ? 2 * Math.hypot(w, h) : 0;
      return (
        <div data-paint-layer="image" style={{ ...base, ...fstyle }}>
          {filter}
          <div style={rot ? { position: 'absolute', left: w / 2 - S / 2, top: h / 2 - S / 2, width: S, height: S, transform: `rotate(${rot}deg)`, backgroundImage: `url("${p.src}")`, backgroundSize: `${iw}px ${ih}px`, backgroundRepeat: 'repeat', backgroundPosition: `${S / 2 - w / 2}px ${S / 2 - h / 2}px` } : { position: 'absolute', inset: 0, backgroundImage: `url("${p.src}")`, backgroundSize: `${iw}px ${ih}px`, backgroundRepeat: 'repeat' }} />
        </div>
      );
    }
    if (!size) return <div data-paint-layer="image" style={{ ...base, ...fstyle, backgroundImage: `url("${p.src}")`, backgroundSize: p.fit === 'FIT' ? 'contain' : 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }}>{filter}</div>;
    const pl = imagePlacement(p, w, h, size.w, size.h);
    return (
      <div data-paint-layer="image" style={{ ...base, ...fstyle }}>
        {filter}
        <div style={{ position: 'absolute', left: pl.left, top: pl.top, width: pl.ew, height: pl.eh, transform: pl.rot ? `rotate(${pl.rot}deg)` : undefined, backgroundImage: `url("${p.src}")`, backgroundSize: '100% 100%' }} />
      </div>
    );
  }
  if (p.type === 'VIDEO') {
    if (!p.src) return null;
    const fid = `pf-${uidKey}`;
    const adj = hasAdjust(p) ? adjustFilter(p.adjust!) : null;
    const filter = adj ? (
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
        <filter id={fid} colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncR type="table" tableValues={adj.r} />
            <feFuncG type="table" tableValues={adj.g} />
            <feFuncB type="table" tableValues={adj.b} />
          </feComponentTransfer>
          <feColorMatrix type="saturate" values={String(adj.sat)} />
        </filter>
      </svg>
    ) : null;
    const fstyle: CSSProperties = { ...base, opacity: p.opacity < 1 ? p.opacity : undefined, filter: adj ? `url(#${fid})` : undefined };
    const vs = p.imageSize;
    if (p.fit === 'TILE' && vs) {
      const tw = Math.max(4, vs.w * (p.scale ?? 1));
      const th = Math.max(4, vs.h * (p.scale ?? 1));
      const cols = Math.min(12, Math.ceil(w / tw));
      const rows = Math.min(12, Math.ceil(h / th));
      return (
        <div data-paint-layer="video" style={fstyle}>
          {filter}
          {Array.from({ length: cols * rows }, (_, i) => (
            <VideoEl key={i} p={p} style={{ left: (i % cols) * tw, top: Math.floor(i / cols) * th, width: tw, height: th, objectFit: 'fill' }} />
          ))}
        </div>
      );
    }
    if (!vs || (!p.rotation && p.fit !== 'CROP'))
      return (
        <div data-paint-layer="video" style={fstyle}>
          {filter}
          <VideoEl p={p} style={{ inset: 0, width: '100%', height: '100%', objectFit: p.fit === 'FIT' ? 'contain' : 'cover' }} />
        </div>
      );
    const pl = imagePlacement(p, w, h, vs.w, vs.h);
    return (
      <div data-paint-layer="video" style={fstyle}>
        {filter}
        <VideoEl p={p} style={{ left: pl.left, top: pl.top, width: pl.ew, height: pl.eh, objectFit: 'fill', transform: pl.rot ? `rotate(${pl.rot}deg)` : undefined }} />
      </div>
    );
  }
  if (p.type === 'PATTERN') {
    const src = p.source ? doc.nodes[p.source] : undefined;
    // no source yet, a deleted one, or one that contains this layer: nothing to repeat
    if (!src || depth > 1 || p.source === n.id || isAncestorOf(doc, p.source!, n.id)) return null;
    const k = p.scale ?? 1;
    const tw = src.w * k;
    const th = src.h * k;
    const tiles = patternTiles(p, w, h, tw, th);
    return (
      <div data-paint-layer="pattern" style={{ ...base, opacity: p.opacity < 1 ? p.opacity : undefined }}>
        <Ghost.Provider value={depth + 1}>
          {tiles.map((t, i) => (
            <div key={i} style={{ position: 'absolute', left: t.x, top: t.y, width: src.w, height: src.h, transform: `scale(${k})`, transformOrigin: '0 0' }}>
              <NodeView id={src.id} doc={doc} root />
            </div>
          ))}
        </Ghost.Provider>
      </div>
    );
  }
  return null;
}

/** A layer drawn as a copy (a preview): no `data-node`, so it is never mistaken for the layer itself. */
export function NodeCopy({ id, doc }: { id: string; doc: BoardDoc }) {
  return (
    <Ghost.Provider value={1}>
      <NodeView id={id} doc={doc} root />
    </Ghost.Provider>
  );
}

function isAncestorOf(doc: BoardDoc, anc: string, id: string): boolean {
  let cur = doc.nodes[id]?.parent;
  for (let i = 0; cur && i < 200; i++) {
    if (cur === anc) return true;
    cur = doc.nodes[cur]?.parent;
  }
  return false;
}

/** A layer's fills as stacked layers (bottom first), isolated so a paint's blend mode mixes only with the
 *  paints under it, as Figma's per-paint blend does. */
function PaintLayers({ n, doc }: { n: BNode; doc: BoardDoc }) {
  const vis = n.fills.filter((f) => f.visible);
  return (
    <div data-paint-layers style={{ position: 'absolute', inset: 0, borderRadius: 'inherit', overflow: 'hidden', isolation: 'isolate', pointerEvents: 'none' }}>
      {vis.map((p, i) => (
        <PaintLayer key={p.id + i} p={p} n={n} doc={doc} uidKey={`${n.id}-${p.id}-${i}`.replace(/[^\w-]/g, '')} />
      ))}
    </div>
  );
}
/** A layer re-renders only when it, or something inside it, changed: moving one frame redraws that frame,
 *  not the other few thousand layers on the page. */
export const NodeView = memo(NodeViewImpl, (p: NodeViewProps, q: NodeViewProps) => p.id === q.id && p.editing === q.editing && p.onTextChange === q.onTextChange && p.onTextDone === q.onTextDone && p.root === q.root && (p.doc === q.doc || sameSubtree(p.doc, q.doc, p.id)));

const TRUNCATE: CSSProperties = { display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };

function NodeViewImpl({ id: id0, doc, editing, onTextChange, onTextDone, root, pass }: NodeViewProps & { pass?: 'sharp' | 'blur' }) {
  const ghost = useContext(Ghost) > 0;
  const id = id0;
  const dn = ghost ? undefined : id;
  const n = doc.nodes[id];
  if (!n) return null;
  // Figma's progressive layer blur: the layer at its start radius, and over it the layer at its end radius,
  // revealed along the blur's ramp — a graded blur instead of one even radius
  const pb = !pass ? n.effects.find((e) => e.visible && e.type === 'LAYER_BLUR' && e.blurType === 'PROGRESSIVE') : undefined;
  if (pb) {
    const ramp = progressiveMask(n.w, n.h, pb.startOffset ?? { x: 0.5, y: 0 }, pb.endOffset ?? { x: 0.5, y: 1 });
    const at: CSSProperties = root ? { position: 'absolute', inset: 0 } : { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 };
    const mask = (img: string): CSSProperties => ({ ...at, maskImage: img, WebkitMaskImage: img, maskSize: `${n.w}px ${n.h}px`, WebkitMaskSize: `${n.w}px ${n.h}px`, maskPosition: root ? '0 0' : `${n.x}px ${n.y}px`, WebkitMaskPosition: root ? '0 0' : `${n.x}px ${n.y}px`, maskRepeat: 'no-repeat', WebkitMaskRepeat: 'no-repeat', pointerEvents: 'none' });
    return (
      <>
        <NodeViewImpl id={id} doc={doc} editing={editing} onTextChange={onTextChange} onTextDone={onTextDone} root={root} pass="sharp" />
        <div data-blur-progressive-layer style={mask(ramp)}>
          <NodeViewImpl id={id} doc={doc} root={root} pass="blur" />
        </div>
      </>
    );
  }
  const style = nodeStyle(n, root, pass);
  if (n.type === 'TEXT') {
    if (editing === id) return <TextEditor n={n} style={style} onChange={(t) => onTextChange?.(id, t)} onDone={() => onTextDone?.()} />;
    return (
      <div data-node={dn} style={style}>
        <span style={n.truncate ? TRUNCATE : undefined}>{n.text || '​'}</span>
      </div>
    );
  }
  if (n.svg) {
    const f = firstVisible(n.fills);
    return <div data-node={dn} style={{ ...style, color: f ? hexA(f.color, f.opacity) : undefined, lineHeight: 0 }} dangerouslySetInnerHTML={{ __html: fitSvg(n.svg) }} />;
  }
  const svg = drawnAsSvg(n);
  // a shadow with its own blend mode is its own layer: a drop shadow just under the layer, an inner shadow over its fills
  const blendDrop = svg ? [] : n.effects.filter((e) => e.visible && e.type === 'DROP_SHADOW' && fxBlended(e));
  const blendInner = svg ? [] : n.effects.filter((e) => e.visible && e.type === 'INNER_SHADOW' && fxBlended(e));
  const texture = n.effects.find((e) => e.visible && e.type === 'TEXTURE');
  const ovStroke = pass !== 'blur' && strokeOverlay(n);
  const box: CSSProperties = { position: 'absolute', left: style.left, top: style.top, width: n.w, height: n.h, transform: style.transform, opacity: style.opacity, display: style.display, mixBlendMode: style.mixBlendMode, filter: style.filter };
  const main = (
    <div data-node={dn} style={style}>
      {texture && <TextureFilter n={n} e={texture} />}
      {!svg && n.fills.some((f) => complexPaint(f, n.w, n.h)) && <PaintLayers n={n} doc={doc} />}
      {blendInner.map((e) => (
        <div key={e.id} data-fx-blend={e.blend} style={{ position: 'absolute', inset: 0, borderRadius: 'inherit', boxShadow: `inset ${e.x}px ${e.y}px ${e.blur}px ${e.spread}px ${hexA(e.color, e.opacity)}`, mixBlendMode: e.blend as CSSProperties['mixBlendMode'], pointerEvents: 'none' }} />
      ))}
      {svg && <SvgShape n={n} />}
      {maskedChildren(n, doc).map((grp) =>
        grp.mask ? (
          // Figma: a mask clips the siblings above it (up to the next mask); the mask layer itself is not drawn
          <div key={`mask-${grp.mask.id}`} data-mask-group={grp.mask.id} style={{ position: 'absolute', left: 0, top: 0, width: n.w, height: n.h, ...maskStyle(grp.mask, n) }}>
            {grp.ids.map((c) => (
              <NodeView key={c} id={c} doc={doc} editing={editing} onTextChange={onTextChange} onTextDone={onTextDone} />
            ))}
          </div>
        ) : (
          grp.ids.map((c) => <NodeView key={c} id={c} doc={doc} editing={editing} onTextChange={onTextChange} onTextDone={onTextDone} />)
        ),
      )}
      {n.type === 'COMPONENT_SET' && <div style={{ position: 'absolute', inset: 0, border: '1px dashed #9747FF', borderRadius: radiusCss(n), pointerEvents: 'none' }} />}
      {(() => {
        // Figma's progressive background blur: the blur fades in along a line between two points of the box
        const pb = n.effects.find((e) => e.visible && e.type === 'BACKGROUND_BLUR' && e.blurType === 'PROGRESSIVE');
        if (!pb) return null;
        const g = progressiveMask(n.w, n.h, pb.startOffset ?? { x: 0.5, y: 0 }, pb.endOffset ?? { x: 0.5, y: 1 });
        return <div data-blur-progressive style={{ position: 'absolute', inset: 0, borderRadius: radiusCss(n), backdropFilter: `blur(${pb.blur}px)`, WebkitBackdropFilter: `blur(${pb.blur}px)`, maskImage: g, WebkitMaskImage: g, pointerEvents: 'none' }} />;
      })()}
      {n.effects
        .filter((e) => e.visible && e.type === 'NOISE')
        .map((nz) => (
          // Figma's noise: Mono, Duo (two colours) or Multi, in the effect's own blend mode
          <div key={nz.id} data-noise={(nz.noiseType ?? 'MONO').toLowerCase()} style={{ position: 'absolute', inset: 0, borderRadius: radiusCss(n), overflow: 'hidden', mixBlendMode: fxBlended(nz) ? (nz.blend as CSSProperties['mixBlendMode']) : undefined, pointerEvents: 'none' }}>
            {noiseLayers(nz).map((l, i) => (
              <div key={i} style={{ position: 'absolute', inset: 0, backgroundImage: l.image, opacity: l.opacity }} />
            ))}
          </div>
        ))}
    </div>
  );
  if (!blendDrop.length && !ovStroke) return main;
  return (
    <>
      {blendDrop.map((e) => (
        <div key={e.id} data-fx-blend={e.blend} style={{ ...box, borderRadius: radiusCss(n), boxShadow: `${e.x}px ${e.y}px ${e.blur}px ${e.spread}px ${hexA(e.color, e.opacity)}`, mixBlendMode: e.blend as CSSProperties['mixBlendMode'], pointerEvents: 'none' }} />
      ))}
      {main}
      {ovStroke && <StrokeOverlay n={n} box={box} />}
    </>
  );
}

/** Figma's Texture effect: the layer's edges broken up by grain of the effect's size, `blur` far; clipped to the
 *  layer's own shape or not. The layer's CSS filter points at this. */
function TextureFilter({ n, e }: { n: BNode; e: { size?: number; sizeY?: number; blur: number; clipToShape?: boolean } }) {
  const sx = Math.max(0.1, e.size ?? 0.5);
  const sy = Math.max(0.1, e.sizeY ?? sx);
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden data-texture>
      <filter id={textureId(n)} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency={`${(0.35 / sx).toFixed(3)} ${(0.35 / sy).toFixed(3)}`} numOctaves={2} seed={3} result="t" />
        <feDisplacementMap in="SourceGraphic" in2="t" scale={Math.max(0, e.blur) * 2} xChannelSelector="R" yChannelSelector="G" result="d" />
        {e.clipToShape && <feComposite in="d" in2="SourceAlpha" operator="in" />}
      </filter>
    </svg>
  );
}
export const textureId = (n: { id: string }) => `tex-${n.id.replace(/[^\w-]/g, '')}`;

/** Children in draw order, grouped: the layers above a mask (until the next mask) draw inside it. */
function maskedChildren(n: BNode, doc: BoardDoc): { mask: BNode | null; ids: string[] }[] {
  const out: { mask: BNode | null; ids: string[] }[] = [];
  let cur: { mask: BNode | null; ids: string[] } = { mask: null, ids: [] };
  // auto layout's Canvas stacking "First on top" draws the first child last
  if (n.reverseZ && n.layout !== 'NONE' && !n.children.some((c) => doc.nodes[c]?.mask)) return [{ mask: null, ids: [...n.children].reverse() }];
  for (const c of n.children) {
    const k = doc.nodes[c];
    if (k?.mask && k.visible) {
      if (cur.ids.length || cur.mask) out.push(cur);
      cur = { mask: k, ids: [] };
      continue;
    }
    cur.ids.push(c);
  }
  out.push(cur);
  return out;
}

const svgData = (s: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(s)}")`;

/** CSS that clips a wrapper to a mask layer's shape: boxes and ellipses use clip-path (Figma's vector/outline
 *  masks), images and vectors use mask-image (alpha or luminance). */
function maskStyle(m: BNode, parent: BNode): CSSProperties {
  const type = m.maskType ?? 'ALPHA';
  const img = m.fills.filter((f) => f.visible && f.type === 'IMAGE' && f.src).slice(-1)[0];
  const mode = type === 'LUMINANCE' ? 'luminance' : 'alpha';
  if (m.svg || m.type === 'VECTOR' || m.type === 'POLYGON' || m.type === 'STAR') {
    const f = m.fills.filter((p) => p.visible).slice(-1)[0];
    let svg = m.svg;
    if (!svg) {
      const body = m.type === 'VECTOR' ? `<path d="${(m.path ?? '').replace(/"/g, '')}" fill="#000"/>` : `<polygon points="${polyPoints(m)}" fill="#000"/>`;
      const [vw, vh] = m.viewBox ?? [m.w, m.h];
      svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vw || 1} ${vh || 1}" preserveAspectRatio="none">${body}</svg>`;
    } else if (type !== 'LUMINANCE') svg = svg.replace(/currentColor/g, f ? f.color : '#000');
    return { maskImage: svgData(svg), WebkitMaskImage: svgData(svg), maskRepeat: 'no-repeat', WebkitMaskRepeat: 'no-repeat', maskPosition: `${m.x}px ${m.y}px`, WebkitMaskPosition: `${m.x}px ${m.y}px`, maskSize: `${m.w}px ${m.h}px`, WebkitMaskSize: `${m.w}px ${m.h}px`, maskMode: mode } as CSSProperties;
  }
  if (img && type !== 'VECTOR') {
    const u = `url("${img.src}")`;
    return { maskImage: u, WebkitMaskImage: u, maskRepeat: 'no-repeat', WebkitMaskRepeat: 'no-repeat', maskPosition: `${m.x}px ${m.y}px`, WebkitMaskPosition: `${m.x}px ${m.y}px`, maskSize: `${m.w}px ${m.h}px`, WebkitMaskSize: `${m.w}px ${m.h}px`, maskMode: mode } as CSSProperties;
  }
  if (m.type === 'ELLIPSE') return { clipPath: `ellipse(${m.w / 2}px ${m.h / 2}px at ${m.x + m.w / 2}px ${m.y + m.h / 2}px)` };
  const right = parent.w - (m.x + m.w);
  const bottom = parent.h - (m.y + m.h);
  const r = radiusCss(m);
  return { clipPath: `inset(${m.y}px ${right}px ${bottom}px ${m.x}px${r ? ` round ${r}` : ''})` };
}

function TextEditor({ n, style, onChange, onDone }: { n: BNode; style: CSSProperties; onChange: (t: string) => void; onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerText = n.text ?? '';
    el.focus();
    const range = document.createRange();
    range.selectNodeContents(el);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div
      ref={ref}
      data-node={n.id}
      data-editing="true"
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      style={{ ...style, outline: 'none', cursor: 'text', display: 'block', minWidth: 2, caretColor: '#0D99FF' }}
      onInput={(e) => onChange((e.currentTarget as HTMLDivElement).innerText.replace(/\n$/, ''))}
      onBlur={onDone}
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          onDone();
        }
        e.stopPropagation();
      }}
      onPaste={(e) => {
        e.preventDefault();
        document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
      }}
    />
  );
}

/** Static render of a page or node, scaled to fit a box. Used for file thumbnails and the assets panel. */
export function Thumb({ doc, ids, width, height, bg }: { doc: BoardDoc; ids: string[]; width: number; height: number; bg?: string }) {
  const nodes = ids.map((i) => doc.nodes[i]).filter(Boolean);
  if (!nodes.length) return <div style={{ width, height, background: bg }} />;
  const x1 = Math.min(...nodes.map((n) => n.x));
  const y1 = Math.min(...nodes.map((n) => n.y));
  const x2 = Math.max(...nodes.map((n) => n.x + n.w));
  const y2 = Math.max(...nodes.map((n) => n.y + n.h));
  const k = Math.min(width / Math.max(1, x2 - x1), height / Math.max(1, y2 - y1)) * 0.86;
  const ox = (width - (x2 - x1) * k) / 2;
  const oy = (height - (y2 - y1) * k) / 2;
  return (
    <div style={{ width, height, background: bg, position: 'relative', overflow: 'hidden', pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${ox}px, ${oy}px) scale(${k}) translate(${-x1}px, ${-y1}px)` }}>
        {ids.map((i) => (
          <NodeView key={i} id={i} doc={doc} />
        ))}
      </div>
    </div>
  );
}
