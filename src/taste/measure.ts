/**
 * Measures a reference from its pixels: the palette (k-means in Lab, merged by ΔE), how much of the
 * picture is neutral / dark / light, how colourful and how busy it is. Videos are sampled across
 * their length. Runs in the browser on same-origin files.
 */
import type { Measured } from './types';

const SIDE = 160;

type Lab = [number, number, number];

function srgbToLin(c: number) {
  c /= 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}
function rgbToLab(r: number, g: number, b: number): Lab {
  const R = srgbToLin(r), G = srgbToLin(g), B = srgbToLin(b);
  const x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047;
  const y = R * 0.2126 + G * 0.7152 + B * 0.0722;
  const z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(x), fy = f(y), fz = f(z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
function labToHex([L, a, b]: Lab): string {
  const fy = (L + 16) / 116, fx = fy + a / 500, fz = fy - b / 200;
  const inv = (t: number) => (t ** 3 > 0.008856 ? t ** 3 : (t - 16 / 116) / 7.787);
  const x = inv(fx) * 0.95047, y = inv(fy), z = inv(fz) * 1.08883;
  const lin = [x * 3.2406 - y * 1.5372 - z * 0.4986, -x * 0.9689 + y * 1.8758 + z * 0.0415, x * 0.0557 - y * 0.204 + z * 1.057];
  return '#' + lin.map((c) => Math.round(255 * Math.max(0, Math.min(1, c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055))).toString(16).padStart(2, '0')).join('').toUpperCase();
}
const dE = (p: Lab, q: Lab) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
const chromaOf = (p: Lab) => Math.hypot(p[1], p[2]);

interface Sample {
  labs: Lab[];
  rgb: Uint8ClampedArray;
  w: number;
  h: number;
}

function sampleCanvas(src: CanvasImageSource, sw: number, sh: number): Sample {
  const scale = SIDE / Math.max(sw, sh);
  const w = Math.max(1, Math.round(sw * scale)), h = Math.max(1, Math.round(sh * scale));
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(src, 0, 0, w, h);
  const rgb = ctx.getImageData(0, 0, w, h).data;
  const labs: Lab[] = [];
  for (let i = 0; i < rgb.length; i += 4) labs.push(rgbToLab(rgb[i], rgb[i + 1], rgb[i + 2]));
  return { labs, rgb, w, h };
}

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => no(new Error(`Could not load ${url}`));
    i.src = url;
  });
}

async function videoFrames(url: string, n = 8): Promise<Sample[]> {
  const v = document.createElement('video');
  v.muted = true;
  v.preload = 'auto';
  v.src = url;
  await new Promise<void>((ok, no) => {
    v.onloadeddata = () => ok();
    v.onerror = () => no(new Error('This video format does not play in this browser'));
  });
  const out: Sample[] = [];
  for (let i = 0; i < n; i++) {
    await new Promise<void>((ok) => {
      const t = setTimeout(ok, 4000);
      v.onseeked = () => (clearTimeout(t), ok());
      v.currentTime = (v.duration * (i + 0.5)) / n;
    });
    out.push(sampleCanvas(v, v.videoWidth, v.videoHeight));
  }
  return out;
}

/** deterministic k-means++ (seeded), then clusters closer than ΔE 10 are merged */
function palette(labs: Lab[], k = 10) {
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const step = Math.max(1, Math.floor(labs.length / 6000));
  const pts = labs.filter((_, i) => i % step === 0);
  const cents: Lab[] = [pts[Math.floor(rand() * pts.length)]];
  while (cents.length < k) {
    const d = pts.map((p) => Math.min(...cents.map((c) => dE(p, c))) ** 2);
    const sum = d.reduce((s, x) => s + x, 0);
    let r = rand() * sum, i = 0;
    while (i < d.length - 1 && (r -= d[i]) > 0) i++;
    cents.push(pts[i]);
  }
  const assign = new Array<number>(pts.length).fill(0);
  for (let it = 0; it < 12; it++) {
    pts.forEach((p, i) => {
      let best = 0, bd = Infinity;
      cents.forEach((c, j) => {
        const dd = dE(p, c);
        if (dd < bd) (bd = dd), (best = j);
      });
      assign[i] = best;
    });
    cents.forEach((_, j) => {
      const mine = pts.filter((_, i) => assign[i] === j);
      if (mine.length) cents[j] = [0, 1, 2].map((a) => mine.reduce((s, p) => s + p[a], 0) / mine.length) as Lab;
    });
  }
  let groups = cents.map((c, j) => ({ c, n: assign.filter((a) => a === j).length })).filter((g) => g.n > 0);
  for (let merged = true; merged; ) {
    merged = false;
    outer: for (let a = 0; a < groups.length; a++)
      for (let b = a + 1; b < groups.length; b++)
        if (dE(groups[a].c, groups[b].c) < 10) {
          const n = groups[a].n + groups[b].n;
          groups[a] = { c: [0, 1, 2].map((i) => (groups[a].c[i] * groups[a].n + groups[b].c[i] * groups[b].n) / n) as Lab, n };
          groups.splice(b, 1);
          merged = true;
          break outer;
        }
  }
  groups = groups.sort((x, y) => y.n - x.n);
  return groups.map((g) => ({ hex: labToHex(g.c), share: g.n / pts.length, chroma: Math.round(chromaOf(g.c)), l: Math.round(g.c[0]) }));
}

function stats(samples: Sample[]): Omit<Measured, 'palette' | 'frames'> {
  let n = 0, neutral = 0, dark = 0, light = 0, lSum = 0, cSum = 0, cN = 0, edge = 0, eN = 0;
  let rgS = 0, ybS = 0, rgS2 = 0, ybS2 = 0;
  for (const s of samples) {
    s.labs.forEach((p, i) => {
      n++;
      lSum += p[0];
      const c = chromaOf(p);
      if (c < 12) neutral++;
      else (cSum += c), cN++;
      if (p[0] < 30) dark++;
      if (p[0] > 85) light++;
      const r = s.rgb[i * 4], g = s.rgb[i * 4 + 1], b = s.rgb[i * 4 + 2];
      const rg = r - g, yb = 0.5 * (r + g) - b;
      rgS += rg; ybS += yb; rgS2 += rg * rg; ybS2 += yb * yb;
      const x = i % s.w, y = Math.floor(i / s.w);
      if (x + 1 < s.w && y + 1 < s.h) {
        edge += Math.abs(p[0] - s.labs[i + 1][0]) + Math.abs(p[0] - s.labs[i + s.w][0]);
        eN++;
      }
    });
  }
  const mrg = rgS / n, myb = ybS / n;
  const colourfulness = Math.sqrt(Math.max(0, rgS2 / n - mrg * mrg) + Math.max(0, ybS2 / n - myb * myb)) + 0.3 * Math.hypot(mrg, myb);
  const r2 = (v: number) => Math.round(v * 100) / 100;
  return { neutralShare: r2(neutral / n), darkShare: r2(dark / n), lightShare: r2(light / n), lightness: Math.round(lSum / n), chroma: Math.round(cN ? cSum / cN : 0), colourfulness: Math.round(colourfulness), busyness: Math.round((edge / Math.max(1, eN)) * 10) / 10 };
}

/** Measure one reference from its files (the first video if there is one, else the first image). */
export async function measureFiles(urls: string[]): Promise<Measured> {
  const video = urls.find((u) => /\.(mp4|webm|mov)$/i.test(u));
  const image = urls.find((u) => /\.(jpe?g|png|webp|gif)$/i.test(u) && !/-frames\./.test(u));
  let samples: Sample[] = [];
  if (video) samples = await videoFrames(video).catch(() => []);
  if (!samples.length && image) {
    const img = await loadImage(image);
    samples = [sampleCanvas(img, img.naturalWidth, img.naturalHeight)];
  }
  if (!samples.length) throw new Error('Nothing to measure: add an image or a video');
  const all = samples.flatMap((s) => s.labs);
  return { palette: palette(all).slice(0, 8), ...stats(samples), frames: samples.length };
}
