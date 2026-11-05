/**
 * SVG path data as editable segments. Every path is normalised to absolute M / L / C / Z, so
 * quadratic curves, smooth curves and arcs all become cubics that the vector editor can move
 * point by point, and an SVG transform can be baked straight into the coordinates.
 */
export type Seg = { c: 'M'; x: number; y: number } | { c: 'L'; x: number; y: number } | { c: 'C'; x1: number; y1: number; x2: number; y2: number; x: number; y: number } | { c: 'Z' };
/** a 2D affine matrix [a b c d e f]: x' = a x + c y + e, y' = b x + d y + f */
export type Mat = [number, number, number, number, number, number];
export const IDENTITY: Mat = [1, 0, 0, 1, 0, 0];

export function mul(m: Mat, n: Mat): Mat {
  return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
}
const ap = (m: Mat, x: number, y: number): [number, number] => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

const PARAMS: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };

function tokens(d: string): (string | number)[] {
  const out: (string | number)[] = [];
  const re = /([MmLlHhVvCcSsQqTtAaZz])|([-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(d))) out.push(m[1] ?? parseFloat(m[2]));
  return out;
}

/** Arc endpoint parameterisation → cubic segments (SVG implementation notes, F.6). */
function arcToCubics(x1: number, y1: number, rx: number, ry: number, phiDeg: number, large: number, sweep: number, x2: number, y2: number): Seg[] {
  if ((x1 === x2 && y1 === y2) || !rx || !ry) return [{ c: 'L', x: x2, y: y2 }];
  rx = Math.abs(rx);
  ry = Math.abs(ry);
  const phi = (phiDeg * Math.PI) / 180;
  const cos = Math.cos(phi);
  const sin = Math.sin(phi);
  const dx = (x1 - x2) / 2;
  const dy = (y1 - y2) / 2;
  const xp = cos * dx + sin * dy;
  const yp = -sin * dx + cos * dy;
  const lam = (xp * xp) / (rx * rx) + (yp * yp) / (ry * ry);
  if (lam > 1) {
    rx *= Math.sqrt(lam);
    ry *= Math.sqrt(lam);
  }
  const num = rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp;
  const den = rx * rx * yp * yp + ry * ry * xp * xp;
  let k = Math.sqrt(Math.max(0, num / den));
  if (large === sweep) k = -k;
  const cxp = (k * rx * yp) / ry;
  const cyp = (-k * ry * xp) / rx;
  const cx = cos * cxp - sin * cyp + (x1 + x2) / 2;
  const cy = sin * cxp + cos * cyp + (y1 + y2) / 2;
  const ang = (ux: number, uy: number, vx: number, vy: number) => {
    const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    return a;
  };
  const t1 = ang(1, 0, (xp - cxp) / rx, (yp - cyp) / ry);
  let dt = ang((xp - cxp) / rx, (yp - cyp) / ry, (-xp - cxp) / rx, (-yp - cyp) / ry);
  if (!sweep && dt > 0) dt -= 2 * Math.PI;
  if (sweep && dt < 0) dt += 2 * Math.PI;
  const n = Math.max(1, Math.ceil(Math.abs(dt) / (Math.PI / 2)));
  const step = dt / n;
  const kk = (4 / 3) * Math.tan(step / 4);
  const out: Seg[] = [];
  const pt = (t: number): [number, number] => [cx + rx * Math.cos(t) * cos - ry * Math.sin(t) * sin, cy + rx * Math.cos(t) * sin + ry * Math.sin(t) * cos];
  const der = (t: number): [number, number] => [-rx * Math.sin(t) * cos - ry * Math.cos(t) * sin, -rx * Math.sin(t) * sin + ry * Math.cos(t) * cos];
  for (let i = 0; i < n; i++) {
    const a = t1 + i * step;
    const b = a + step;
    const [ax, ay] = pt(a);
    const [bx, by] = pt(b);
    const [dax, day] = der(a);
    const [dbx, dby] = der(b);
    out.push({ c: 'C', x1: ax + kk * dax, y1: ay + kk * day, x2: bx - kk * dbx, y2: by - kk * dby, x: bx, y: by });
  }
  // land exactly on the endpoint
  const last = out[out.length - 1] as Extract<Seg, { c: 'C' }>;
  last.x = x2;
  last.y = y2;
  return out;
}

/** Parse any SVG path data into absolute M / L / C / Z. */
export function parsePath(d: string): Seg[] {
  const t = tokens(d);
  const out: Seg[] = [];
  let i = 0;
  let cmd = '';
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  let lastC: [number, number] | null = null; // previous cubic's second control, for S
  let lastQ: [number, number] | null = null; // previous quadratic control, for T
  while (i < t.length) {
    if (typeof t[i] === 'string') cmd = t[i++] as string;
    else if (!cmd) {
      i++;
      continue;
    }
    const up = cmd.toUpperCase();
    const rel = cmd !== up;
    const n = PARAMS[up];
    if (up === 'Z') {
      out.push({ c: 'Z' });
      x = sx;
      y = sy;
      lastC = lastQ = null;
      cmd = '';
      continue;
    }
    if (i + n > t.length || t.slice(i, i + n).some((v) => typeof v !== 'number')) break;
    const a = t.slice(i, i + n) as number[];
    i += n;
    const ox = rel ? x : 0;
    const oy = rel ? y : 0;
    let nextC: [number, number] | null = null;
    let nextQ: [number, number] | null = null;
    switch (up) {
      case 'M':
        x = a[0] + ox;
        y = a[1] + oy;
        sx = x;
        sy = y;
        out.push({ c: 'M', x, y });
        cmd = rel ? 'l' : 'L'; // further pairs are line-tos
        break;
      case 'L':
        x = a[0] + ox;
        y = a[1] + oy;
        out.push({ c: 'L', x, y });
        break;
      case 'H':
        x = a[0] + (rel ? x : 0);
        out.push({ c: 'L', x, y });
        break;
      case 'V':
        y = a[0] + (rel ? y : 0);
        out.push({ c: 'L', x, y });
        break;
      case 'C': {
        const s: Seg = { c: 'C', x1: a[0] + ox, y1: a[1] + oy, x2: a[2] + ox, y2: a[3] + oy, x: a[4] + ox, y: a[5] + oy };
        out.push(s);
        nextC = [s.x2, s.y2];
        x = s.x;
        y = s.y;
        break;
      }
      case 'S': {
        const pc: [number, number] | null = lastC;
        const rx1: number = pc ? 2 * x - pc[0] : x;
        const ry1: number = pc ? 2 * y - pc[1] : y;
        const s: Seg = { c: 'C', x1: rx1, y1: ry1, x2: a[0] + ox, y2: a[1] + oy, x: a[2] + ox, y: a[3] + oy };
        out.push(s);
        nextC = [s.x2, s.y2];
        x = s.x;
        y = s.y;
        break;
      }
      case 'Q':
      case 'T': {
        const pq: [number, number] | null = lastQ;
        const qx: number = up === 'Q' ? a[0] + ox : pq ? 2 * x - pq[0] : x;
        const qy: number = up === 'Q' ? a[1] + oy : pq ? 2 * y - pq[1] : y;
        const ex = (up === 'Q' ? a[2] : a[0]) + ox;
        const ey = (up === 'Q' ? a[3] : a[1]) + oy;
        out.push({ c: 'C', x1: x + (2 / 3) * (qx - x), y1: y + (2 / 3) * (qy - y), x2: ex + (2 / 3) * (qx - ex), y2: ey + (2 / 3) * (qy - ey), x: ex, y: ey });
        nextQ = [qx, qy];
        x = ex;
        y = ey;
        break;
      }
      case 'A': {
        const ex = a[5] + ox;
        const ey = a[6] + oy;
        out.push(...arcToCubics(x, y, a[0], a[1], a[2], a[3] ? 1 : 0, a[4] ? 1 : 0, ex, ey));
        x = ex;
        y = ey;
        break;
      }
    }
    lastC = nextC;
    lastQ = nextQ;
  }
  return out;
}

const f = (v: number) => {
  const r = Math.round(v * 100) / 100;
  return Object.is(r, -0) ? '0' : String(r);
};
export function serialize(segs: Seg[]): string {
  return segs
    .map((s) => (s.c === 'Z' ? 'Z' : s.c === 'C' ? `C${f(s.x1)} ${f(s.y1)} ${f(s.x2)} ${f(s.y2)} ${f(s.x)} ${f(s.y)}` : `${s.c}${f(s.x)} ${f(s.y)}`))
    .join(' ');
}

export function transformSegs(segs: Seg[], m: Mat): Seg[] {
  return segs.map((s) => {
    if (s.c === 'Z') return s;
    if (s.c === 'C') {
      const [x1, y1] = ap(m, s.x1, s.y1);
      const [x2, y2] = ap(m, s.x2, s.y2);
      const [x, y] = ap(m, s.x, s.y);
      return { c: 'C', x1, y1, x2, y2, x, y };
    }
    const [x, y] = ap(m, s.x, s.y);
    return { c: s.c, x, y };
  });
}

/** Tight bounds: the curves sampled, not their control points. */
export function bounds(segs: Seg[]): { x: number; y: number; w: number; h: number } {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  const add = (x: number, y: number) => {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  };
  let px = 0;
  let py = 0;
  let sx = 0;
  let sy = 0;
  for (const s of segs) {
    if (s.c === 'Z') {
      px = sx;
      py = sy;
      continue;
    }
    if (s.c === 'C') {
      for (let k = 1; k <= 16; k++) {
        const t = k / 16;
        const u = 1 - t;
        add(u * u * u * px + 3 * u * u * t * s.x1 + 3 * u * t * t * s.x2 + t * t * t * s.x, u * u * u * py + 3 * u * u * t * s.y1 + 3 * u * t * t * s.y2 + t * t * t * s.y);
      }
    } else add(s.x, s.y);
    if (s.c === 'M') {
      sx = s.x;
      sy = s.y;
    }
    px = s.x;
    py = s.y;
  }
  if (!isFinite(x0)) return { x: 0, y: 0, w: 0, h: 0 };
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** Basic shapes as path data, so every imported element becomes one editable vector. */
export function rectPath(x: number, y: number, w: number, h: number, rx = 0, ry = rx): string {
  rx = Math.min(Math.abs(rx), w / 2);
  ry = Math.min(Math.abs(ry), h / 2);
  if (!rx || !ry) return `M${x} ${y} L${x + w} ${y} L${x + w} ${y + h} L${x} ${y + h} Z`;
  return `M${x + rx} ${y} L${x + w - rx} ${y} A${rx} ${ry} 0 0 1 ${x + w} ${y + ry} L${x + w} ${y + h - ry} A${rx} ${ry} 0 0 1 ${x + w - rx} ${y + h} L${x + rx} ${y + h} A${rx} ${ry} 0 0 1 ${x} ${y + h - ry} L${x} ${y + ry} A${rx} ${ry} 0 0 1 ${x + rx} ${y} Z`;
}
export function ellipsePath(cx: number, cy: number, rx: number, ry: number): string {
  return `M${cx - rx} ${cy} A${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`;
}

/** Parse an SVG transform attribute into one matrix. */
export function parseTransform(s: string | null | undefined): Mat {
  let m: Mat = IDENTITY;
  if (!s) return m;
  const re = /(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g;
  let r: RegExpExecArray | null;
  while ((r = re.exec(s))) {
    const a = (r[2].match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) ?? []).map(Number);
    let t: Mat = IDENTITY;
    switch (r[1]) {
      case 'matrix':
        if (a.length === 6) t = a as Mat;
        break;
      case 'translate':
        t = [1, 0, 0, 1, a[0] ?? 0, a[1] ?? 0];
        break;
      case 'scale':
        t = [a[0] ?? 1, 0, 0, a[1] ?? a[0] ?? 1, 0, 0];
        break;
      case 'rotate': {
        const rad = ((a[0] ?? 0) * Math.PI) / 180;
        const c = Math.cos(rad);
        const sn = Math.sin(rad);
        const rot: Mat = [c, sn, -sn, c, 0, 0];
        t = a.length >= 3 ? mul(mul([1, 0, 0, 1, a[1], a[2]], rot), [1, 0, 0, 1, -a[1], -a[2]]) : rot;
        break;
      }
      case 'skewX':
        t = [1, 0, Math.tan(((a[0] ?? 0) * Math.PI) / 180), 1, 0, 0];
        break;
      case 'skewY':
        t = [1, Math.tan(((a[0] ?? 0) * Math.PI) / 180), 0, 1, 0, 0];
        break;
    }
    m = mul(m, t);
  }
  return m;
}
