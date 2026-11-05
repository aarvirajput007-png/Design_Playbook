/**
 * Vector PDF from the export scene (vexport.ts): outlines as path operators, solid fills and strokes as colours,
 * linear / radial gradients as shadings (with a soft mask for stop transparency), angular / diamond as shapes,
 * images as image objects, and text as its glyph outlines plus an invisible text layer so the PDF can be searched
 * and copied from. Shadows and blurs have no PDF equivalent and are drawn as images, as Figma's PDFs do.
 */
import { IDENTITY, mul, parsePath, type Mat, type Seg } from './pathdata';
import { DIAMOND_QUADS, angularWedges, boundsOf, colorAt, invert, primPath, sceneSvg, sideBars, type LoadedImage, type Scene, type Stop, type VNode, type VPaint } from './vexport';
import { adjustFilter } from './paintgeo';
import type { Paint } from './types';

const num = (v: number) => {
  const r = Math.round(v * 1000) / 1000;
  return Object.is(r, -0) ? '0' : String(r);
};
const mat = (m: Mat) => m.map(num).join(' ');
const rgb = (c: string) => {
  const h = c.replace('#', '');
  const f = h.length === 3 ? h.split('').map((x) => x + x).join('') : h.padEnd(6, '0');
  return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16) / 255);
};
const rgbOps = (c: string) => rgb(c).map(num).join(' ');
/** sRGB as a calibrated colour space (D65 white, gamma 2.2, the sRGB primaries), so viewers don't treat the
 *  colours as uncalibrated device RGB */
const SRGB = '[/CalRGB << /WhitePoint [0.9505 1 1.089] /Gamma [2.2 2.2 2.2] /Matrix [0.4124 0.2126 0.0193 0.3576 0.7152 0.1192 0.1805 0.0722 0.9505] >>]';
const fillRgb = (c: string) => `/CS0 cs ${rgbOps(c)} sc\n`;
const strokeRgb = (c: string) => `/CS0 CS ${rgbOps(c)} SC\n`;

function segOps(segs: Seg[]): string {
  let s = '';
  for (const g of segs) {
    if (g.c === 'M') s += `${num(g.x)} ${num(g.y)} m\n`;
    else if (g.c === 'L') s += `${num(g.x)} ${num(g.y)} l\n`;
    else if (g.c === 'C') s += `${num(g.x1)} ${num(g.y1)} ${num(g.x2)} ${num(g.y2)} ${num(g.x)} ${num(g.y)} c\n`;
    else s += 'h\n';
  }
  return s;
}

async function deflate(data: Uint8Array): Promise<Uint8Array> {
  const s = new Blob([data as BlobPart]).stream().pipeThrough(new CompressionStream('deflate'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}

/** PDF string literal in WinAnsi (characters outside it become ?). */
function pdfString(t: string): string {
  let s = '(';
  for (const ch of t) {
    let c = ch.codePointAt(0)!;
    if (ch === '…') c = 0x85;
    else if (ch === '–') c = 0x96;
    else if (ch === '—') c = 0x97;
    else if (ch === '‘') c = 0x91;
    else if (ch === '’') c = 0x92;
    else if (ch === '“') c = 0x93;
    else if (ch === '”') c = 0x94;
    else if (ch === '•') c = 0x95;
    else if (ch === '€') c = 0x80;
    else if (c > 255) c = 0x3f;
    if (ch === '(' || ch === ')' || ch === '\\') s += '\\' + ch;
    else if (c < 32 || c > 126) s += '\\' + c.toString(8).padStart(3, '0');
    else s += ch;
  }
  return s + ')';
}

/** A standard PDF font for a family: the text layer (and the look when no font file could be had). */
function stdFont(family: string, weight: number, italic: boolean): string {
  const f = family.toLowerCase();
  const bold = weight >= 600;
  if (/mono|code|courier|consol/.test(f)) return `Courier${bold || italic ? '-' : ''}${bold ? 'Bold' : ''}${italic ? 'Oblique' : ''}`;
  if (/serif|times|georgia|garamond|playfair|merriweather|lora|baskerville|caslon|didot|bodoni/.test(f) && !/sans/.test(f)) return bold && italic ? 'Times-BoldItalic' : bold ? 'Times-Bold' : italic ? 'Times-Italic' : 'Times-Roman';
  return `Helvetica${bold || italic ? '-' : ''}${bold ? 'Bold' : ''}${italic ? 'Oblique' : ''}`;
}

type Obj = { dict: string; stream?: Uint8Array | string };

class Pdf {
  objs: (Obj | null)[] = [];
  res = { ExtGState: new Map<string, string>(), Shading: new Map<string, string>(), Pattern: new Map<string, string>(), XObject: new Map<string, string>(), Font: new Map<string, string>() };
  cache = new Map<string, string>();
  resRef: number;
  constructor() {
    this.resRef = this.alloc();
  }
  alloc(): number {
    this.objs.push(null);
    return this.objs.length;
  }
  set(n: number, o: Obj) {
    this.objs[n - 1] = o;
  }
  add(o: Obj): number {
    const n = this.alloc();
    this.set(n, o);
    return n;
  }
  /** a named resource, made once per key */
  named(kind: keyof Pdf['res'], prefix: string, key: string, make: () => number | string): string {
    const k = `${kind}|${key}`;
    const hit = this.cache.get(k);
    if (hit) return hit;
    const name = `${prefix}${this.res[kind].size}`;
    const r = make();
    this.res[kind].set(name, typeof r === 'number' ? `${r} 0 R` : r);
    this.cache.set(k, name);
    return name;
  }
  gs(o: { ca?: number; CA?: number; bm?: string; smask?: number }): string {
    const key = JSON.stringify(o);
    return this.named('ExtGState', 'GS', key, () => `<< /Type /ExtGState${o.ca != null ? ` /ca ${num(o.ca)}` : ''}${o.CA != null ? ` /CA ${num(o.CA)}` : ''}${o.bm ? ` /BM /${o.bm}` : ''}${o.smask ? ` /SMask << /Type /Mask /S /Luminosity /G ${o.smask} 0 R >>` : ''} >>`);
  }
  font(base: string): string {
    return this.named('Font', 'F', base, () => this.add({ dict: `<< /Type /Font /Subtype /Type1 /BaseFont /${base} /Encoding /WinAnsiEncoding >>` }));
  }
  /** an exponential / stitching function through the stops (colour, or gray for the alpha mask) */
  fn(stops: Stop[], gray: boolean): string {
    const st = stops.length ? stops.slice() : [{ pos: 0, color: '#000000', a: 1 }];
    if (st[0].pos > 0) st.unshift({ ...st[0], pos: 0 });
    if (st[st.length - 1].pos < 1) st.push({ ...st[st.length - 1], pos: 1 });
    if (st.length === 1) st.push({ ...st[0], pos: 1 });
    const c = (s: Stop) => (gray ? num(Math.max(0, Math.min(1, s.a))) : rgbOps(s.color));
    const parts: string[] = [];
    for (let i = 0; i < st.length - 1; i++) parts.push(`<< /FunctionType 2 /Domain [0 1] /C0 [${c(st[i])}] /C1 [${c(st[i + 1])}] /N 1 >>`);
    if (parts.length === 1) return parts[0];
    const bounds = st.slice(1, -1).map((s) => num(s.pos));
    return `<< /FunctionType 3 /Domain [0 1] /Functions [${parts.join(' ')}] /Bounds [${bounds.join(' ')}] /Encode [${parts.map(() => '0 1').join(' ')}] >>`;
  }
  shadingDict(kind: 'axial' | 'radial', coords: number[], stops: Stop[], gray = false): string {
    return `<< /ShadingType ${kind === 'axial' ? 2 : 3} /ColorSpace ${gray ? '/DeviceGray' : SRGB} /Coords [${coords.map(num).join(' ')}] /Function ${this.fn(stops, gray)} /Extend [true true] >>`;
  }
  shading(kind: 'axial' | 'radial', coords: number[], stops: Stop[], gray = false): string {
    return this.named('Shading', 'Sh', JSON.stringify([kind, coords, stops, gray]), () => this.add({ dict: this.shadingDict(kind, coords, stops, gray) }));
  }
  /** a soft mask (luminosity) that gives a gradient its stops' transparency; `pre` places the shading */
  alphaMask(kind: 'axial' | 'radial', coords: number[], stops: Stop[], pre: Mat | null): string | null {
    if (stops.every((s) => s.a >= 0.999)) return null;
    const sh = this.shading(kind, coords, stops, true);
    const form = this.add({ dict: `<< /Type /XObject /Subtype /Form /BBox [-100000 -100000 100000 100000] /Group << /S /Transparency /CS /DeviceGray >> /Resources ${this.resRef} 0 R`, stream: `${pre ? `${mat(pre)} cm\n` : ''}/${sh} sh\n` });
    return this.gs({ smask: form });
  }
  async image(img: LoadedImage, adjust?: Paint['adjust']): Promise<string> {
    const key = img.url.length > 200 ? `${img.url.length}|${img.url.slice(0, 100)}|${img.url.slice(-100)}|${JSON.stringify(adjust ?? null)}` : img.url + JSON.stringify(adjust ?? null);
    const hit = this.cache.get(`img|${key}`);
    if (hit) return hit;
    const cap = 4096;
    const k = Math.min(1, cap / Math.max(img.iw, img.ih));
    const w = Math.max(1, Math.round(img.iw * k));
    const h = Math.max(1, Math.round(img.ih * k));
    let data: ImageData;
    if (adjust) {
      const a = adjustFilter(adjust);
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><filter id="a" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="table" tableValues="${a.r}"/><feFuncG type="table" tableValues="${a.g}"/><feFuncB type="table" tableValues="${a.b}"/></feComponentTransfer><feColorMatrix type="saturate" values="${a.sat}"/></filter><image width="${w}" height="${h}" preserveAspectRatio="none" filter="url(#a)" href="${img.url}"/></svg>`;
      data = await rasterize(svg, w, h);
    } else {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const g = c.getContext('2d')!;
      g.drawImage(img.el, 0, 0, w, h);
      data = g.getImageData(0, 0, w, h);
    }
    const name = await this.imageData(data);
    this.cache.set(`img|${key}`, name);
    return name;
  }
  async imageData(data: ImageData): Promise<string> {
    const { width: w, height: h } = data;
    const px = data.data;
    const rgbBytes = new Uint8Array(w * h * 3);
    const alpha = new Uint8Array(w * h);
    let opaque = true;
    for (let i = 0, j = 0, q = 0; i < px.length; i += 4) {
      const a = px[i + 3];
      // canvas pixels are un-premultiplied already; fully transparent pixels keep a neutral colour
      rgbBytes[j++] = px[i];
      rgbBytes[j++] = px[i + 1];
      rgbBytes[j++] = px[i + 2];
      alpha[q++] = a;
      if (a !== 255) opaque = false;
    }
    let smask = '';
    if (!opaque) {
      const z = await deflate(alpha);
      const m = this.add({ dict: `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /FlateDecode /Length ${z.length} >>`, stream: z });
      smask = ` /SMask ${m} 0 R`;
    }
    const z = await deflate(rgbBytes);
    const ref = this.add({ dict: `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace ${SRGB} /BitsPerComponent 8 /Filter /FlateDecode${smask} /Length ${z.length} >>`, stream: z });
    const name = `Im${this.res.XObject.size}`;
    this.res.XObject.set(name, `${ref} 0 R`);
    return name;
  }
  form(content: string): string {
    const ref = this.add({ dict: `<< /Type /XObject /Subtype /Form /BBox [-100000 -100000 100000 100000] /Group << /S /Transparency >> /Resources ${this.resRef} 0 R`, stream: content });
    const name = `Fm${this.res.XObject.size}`;
    this.res.XObject.set(name, `${ref} 0 R`);
    return name;
  }
  async bytes(pageW: number, pageH: number, content: string): Promise<Blob> {
    const contentRef = this.add({ dict: '<<', stream: content });
    const pagesRef = this.alloc();
    const pageRef = this.add({ dict: `<< /Type /Page /Parent ${pagesRef} 0 R /MediaBox [0 0 ${num(pageW)} ${num(pageH)}] /Resources ${this.resRef} 0 R /Contents ${contentRef} 0 R >>` });
    this.set(pagesRef, { dict: `<< /Type /Pages /Kids [${pageRef} 0 R] /Count 1 >>` });
    const catalog = this.add({ dict: `<< /Type /Catalog /Pages ${pagesRef} 0 R >>` });
    const info = this.add({ dict: `<< /Producer (Form Board) /Creator (Form Board) >>` });
    const dict = (m: Map<string, string>) => [...m].map(([k, v]) => `/${k} ${v}`).join(' ');
    const r = this.res;
    this.set(this.resRef, { dict: `<< /ProcSet [/PDF /Text /ImageB /ImageC] /ColorSpace << /CS0 ${SRGB} >> /ExtGState << ${dict(r.ExtGState)} >> /Shading << ${dict(r.Shading)} >> /Pattern << ${dict(r.Pattern)} >> /XObject << ${dict(r.XObject)} >> /Font << ${dict(r.Font)} >> >>` });
    const enc = new TextEncoder();
    const chunks: Uint8Array[] = [];
    let len = 0;
    const push = (b: Uint8Array | string) => {
      const u = typeof b === 'string' ? enc.encode(b) : b;
      chunks.push(u);
      len += u.length;
    };
    push('%PDF-1.7\n%\xE2\xE3\xCF\xD3\n');
    const offsets: number[] = [];
    this.objs.forEach((o, i) => {
      offsets[i] = len;
      push(`${i + 1} 0 obj\n`);
      const ob = o ?? { dict: 'null' };
      if (ob.stream != null) {
        const data = typeof ob.stream === 'string' ? enc.encode(ob.stream) : ob.stream;
        const d = ob.dict.trimEnd().endsWith('>>') ? ob.dict.trimEnd().replace(/>>$/, '') : ob.dict;
        push(`${/\/Length \d/.test(d) ? d : `${d} /Length ${data.length}`} >>\nstream\n`);
        push(data);
        push('\nendstream');
      } else push(ob.dict);
      push('\nendobj\n');
    });
    const xref = len;
    let x = `xref\n0 ${this.objs.length + 1}\n0000000000 65535 f \n`;
    for (const o of offsets) x += `${String(o).padStart(10, '0')} 00000 n \n`;
    push(`${x}trailer\n<< /Size ${this.objs.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(chunks as BlobPart[], { type: 'application/pdf' });
  }
}

/** SVG markup → pixels. */
async function rasterize(svg: string, w: number, h: number): Promise<ImageData> {
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  const g = c.getContext('2d')!;
  g.drawImage(img, 0, 0, c.width, c.height);
  return g.getImageData(0, 0, c.width, c.height);
}

const BLEND: Record<string, string> = { multiply: 'Multiply', screen: 'Screen', overlay: 'Overlay', darken: 'Darken', lighten: 'Lighten', 'color-dodge': 'ColorDodge', 'color-burn': 'ColorBurn', 'hard-light': 'HardLight', 'soft-light': 'SoftLight', difference: 'Difference', exclusion: 'Exclusion', hue: 'Hue', saturation: 'Saturation', color: 'Color', luminosity: 'Luminosity', 'plus-darker': 'Multiply', 'plus-lighter': 'Screen' };

class Writer {
  constructor(
    public pdf: Pdf,
    public scene: Scene,
    public k: number,
    public flip: Mat,
  ) {}

  /** one paint filling an outline, in the layer's coordinates (the caller has set the layer's transform) */
  async fill(segs: Seg[], evenodd: boolean, p: VPaint, alpha: number): Promise<string> {
    const pdf = this.pdf;
    const clip = `${segOps(segs)}W${evenodd ? '*' : ''} n\n`;
    const bm = p.blend && BLEND[p.blend] ? pdf.gs({ bm: BLEND[p.blend] }) : null;
    const pre = bm ? `/${bm} gs\n` : '';
    const scaled = (st: Stop[]) => st.map((s) => ({ ...s, a: s.a * alpha }));
    if (p.k === 'solid') return `q\n${pre}${p.a * alpha < 1 ? `/${pdf.gs({ ca: p.a * alpha })} gs\n` : ''}${fillRgb(p.color)}${segOps(segs)}f${evenodd ? '*' : ''}\nQ\n`;
    if (p.k === 'linear') {
      const coords = [p.x1, p.y1, p.x2, p.y2];
      const st = scaled(p.stops);
      const sm = pdf.alphaMask('axial', coords, st, null);
      return `q\n${pre}${clip}${sm ? `/${sm} gs\n` : ''}/${pdf.shading('axial', coords, st)} sh\nQ\n`;
    }
    if (p.k === 'radial') {
      const coords = [0, 0, 0, 0, 0, 1];
      const st = scaled(p.stops);
      const sm = pdf.alphaMask('radial', coords, st, p.m);
      return `q\n${pre}${clip}${sm ? `/${sm} gs\n` : ''}${mat(p.m)} cm\n/${pdf.shading('radial', coords, st)} sh\nQ\n`;
    }
    if (p.k === 'angular') {
      let s = `q\n${pre}${clip}${mat(p.m)} cm\n`;
      for (const w of angularWedges(p.stops)) s += `${w.a * alpha < 1 ? `/${pdf.gs({ ca: w.a * alpha })} gs\n` : `/${pdf.gs({ ca: 1 })} gs\n`}${fillRgb(w.color)}${segOps(w.d)}f\n`;
      return s + 'Q\n';
    }
    if (p.k === 'diamond') {
      let s = `q\n${pre}${clip}${mat(p.m)} cm\n`;
      const st = scaled(p.stops);
      for (const q of DIAMOND_QUADS) {
        const coords = [0, 0, q[0] * 0.5, q[1] * 0.5];
        const sm = pdf.alphaMask('axial', coords, st, null);
        s += `q\n${q[0] < 0 ? -4000 : 0} ${q[1] < 0 ? -4000 : 0} 4000 4000 re W n\n${sm ? `/${sm} gs\n` : ''}/${pdf.shading('axial', coords, st)} sh\nQ\n`;
      }
      return s + 'Q\n';
    }
    if (p.k !== 'image') return '';
    const name = await pdf.image(p.img, p.adjust);
    const unit: Mat = [p.img.iw, 0, 0, -p.img.ih, 0, p.img.ih];
    let s = `q\n${pre}${clip}${p.a * alpha < 1 ? `/${pdf.gs({ ca: p.a * alpha })} gs\n` : ''}`;
    if (p.tile) {
      const b = segBox(segs);
      let n = 0;
      for (let y = Math.floor(b.y0 / p.tile.h) * p.tile.h; y < b.y1 && n < 2500; y += p.tile.h)
        for (let x = Math.floor(b.x0 / p.tile.w) * p.tile.w; x < b.x1 && n < 2500; x += p.tile.w, n++) s += `q\n${mat(mul([1, 0, 0, 1, x, y], mul(p.m, unit)))} cm\n/${name} Do\nQ\n`;
    } else s += `${mat(mul(p.m, unit))} cm\n/${name} Do\n`;
    return s + 'Q\n';
  }

  /** the stroke colour operators; a gradient stroke is a shading pattern placed in the content's own space */
  strokeColor(p: VPaint, M: Mat, inForm: boolean, alpha: number): string {
    const pdf = this.pdf;
    if (p.k === 'solid') return `${p.a * alpha < 1 ? `/${pdf.gs({ CA: p.a * alpha })} gs\n` : ''}${strokeRgb(p.color)}`;
    if (p.k === 'linear' || p.k === 'radial') {
      const base = mul(inForm ? IDENTITY : this.flip, M);
      const pm = p.k === 'linear' ? base : mul(base, p.m);
      const coords = p.k === 'linear' ? [p.x1, p.y1, p.x2, p.y2] : [0, 0, 0, 0, 0, 1];
      const kind = p.k === 'linear' ? 'axial' : 'radial';
      const st = p.stops.map((s) => ({ ...s, a: s.a * alpha }));
      const name = pdf.named('Pattern', 'P', JSON.stringify([pm, coords, st]), () => pdf.add({ dict: `<< /Type /Pattern /PatternType 2 /Matrix [${mat(pm)}] /Shading ${pdf.shadingDict(kind, coords, st)} >>` }));
      const a = Math.min(...st.map((s) => s.a));
      return `${a < 1 ? `/${pdf.gs({ CA: (a + Math.max(...st.map((s) => s.a))) / 2 })} gs\n` : ''}/Pattern CS\n/${name} SCN\n`;
    }
    const c = p.k === 'image' ? { color: '#808080', a: p.a } : colorAt(p.stops, 0.5);
    return `${c.a * alpha < 1 ? `/${pdf.gs({ CA: c.a * alpha })} gs\n` : ''}${strokeRgb(c.color)}`;
  }

  async stroke(v: VNode, inForm: boolean, alpha: number): Promise<string> {
    const s = v.stroke;
    if (!s || !v.prim || s.w <= 0) return '';
    let out = '';
    if (s.sides) {
      for (const p of s.paints)
        for (const [x, y, w, h] of sideBars(v, s.sides)) out += await this.fill(parsePath(`M${x} ${y}h${w}v${h}h${-w}Z`), false, p, alpha);
      return out;
    }
    const segs = parsePath(primPath(v.prim));
    const evenodd = v.prim.tag === 'path' && !!v.prim.evenodd;
    const style = `${s.cap === 'round' ? 1 : s.cap === 'square' ? 2 : 0} J\n${s.join === 'round' ? 1 : s.join === 'bevel' ? 2 : 0} j\n${num(s.miter)} M\n${s.dash ? `[${s.dash.map(num).join(' ')}] 0 d\n` : ''}`;
    for (const p of s.paints) {
      const col = this.strokeColor(p, v.M, inForm, alpha);
      if (s.align === 'CENTER') out += `q\n${style}${num(s.w)} w\n${col}${segOps(segs)}S\nQ\n`;
      else if (s.align === 'INSIDE') out += `q\n${segOps(segs)}W${evenodd ? '*' : ''} n\n${style}${num(s.w * 2)} w\n${col}${segOps(segs)}S\nQ\n`;
      else out += `q\n-100000 -100000 200000 200000 re\n${segOps(segs)}W* n\n${style}${num(s.w * 2)} w\n${col}${segOps(segs)}S\nQ\n`;
    }
    return out;
  }

  /** an image of part of the scene (shadows, blurs), placed over its area */
  async rasterPart(v: VNode, only?: 'drop' | 'inner'): Promise<string> {
    const b = boundsOf(v);
    const w = b.x1 - b.x0;
    const h = b.y1 - b.y0;
    if (!(w > 0 && h > 0)) return '';
    const k = Math.min(this.k, 6000 / Math.max(w, h));
    const svg = sceneSvg(this.scene, { outlineText: true, fxOnly: only }, { x: b.x0, y: b.y0, w, h, k }, v);
    let data: ImageData;
    try {
      data = await rasterize(svg, w * k, h * k);
    } catch {
      return '';
    }
    const name = await this.pdf.imageData(data);
    return `q\n${num(w)} 0 0 ${num(-h)} ${num(b.x0)} ${num(b.y0 + h)} cm\n/${name} Do\nQ\n`;
  }

  textLayer(v: VNode): string {
    const t = v.text!;
    const pdf = this.pdf;
    const base = stdFont(t.family, t.weight, t.italic);
    const f = pdf.font(base);
    const visible = !t.glyphs;
    const first = v.fills.find((p) => p.k === 'solid') as Extract<VPaint, { k: 'solid' }> | undefined;
    const g = document.createElement('canvas').getContext('2d')!;
    let s = '';
    for (const l of t.lines) {
      if (!l.text.trim()) continue;
      // fit the standard font's line to the real line's width, so selecting the text follows the glyphs
      g.font = `${t.italic ? 'italic ' : ''}${t.weight} ${t.size}px ${JSON.stringify(t.family)}, sans-serif`;
      const real = g.measureText(l.text).width + t.ls * [...l.text].length;
      g.font = `${t.italic ? 'italic ' : ''}${t.weight >= 600 ? 700 : 400} ${t.size}px ${/^Times/.test(base) ? 'Times New Roman, Times, serif' : /^Courier/.test(base) ? 'Courier New, Courier, monospace' : 'Helvetica, Arial, sans-serif'}`;
      const std = g.measureText(l.text).width;
      const tz = std > 0 ? (real / std) * 100 : 100;
      s += `BT\n/${f} ${num(t.size)} Tf\n${visible ? `0 Tr\n${first ? fillRgb(first.color) : ''}` : '3 Tr\n'}${num(tz)} Tz\n1 0 0 -1 ${num(l.x)} ${num(l.y)} Tm\n${pdfString(l.text)} Tj\nET\n`;
    }
    return s;
  }

  async node(v: VNode, inForm: boolean): Promise<string> {
    // a layer blur: the layer is drawn as an image
    if (v.blur > 0) return this.rasterPart(v);
    if (v.opacity < 1 || v.blend) {
      // a transparency group: the layer and its children fade (or blend) as one
      const inner = await this.body(v, true);
      const name = this.pdf.form(inner);
      const gs = this.pdf.gs({ ca: v.opacity, CA: v.opacity, ...(v.blend && BLEND[v.blend] ? { bm: BLEND[v.blend] } : {}) });
      return `q\n/${gs} gs\n/${name} Do\nQ\n`;
    }
    return this.body(v, inForm);
  }

  async body(v: VNode, inForm: boolean): Promise<string> {
    let s = '';
    if (v.drops.length) s += await this.rasterPart(v, 'drop');
    const local = `q\n${mat(v.M)} cm\n`;
    if (v.raw) {
      // icon markup that is not plain shapes: an image of it
      s += await this.rasterPart({ ...v, drops: [], inners: [], blur: 0 });
    }
    if (v.prim && v.fills.length) {
      const segs = parsePath(primPath(v.prim));
      const evenodd = v.prim.tag === 'path' && !!v.prim.evenodd;
      s += local;
      for (const p of v.fills) s += await this.fill(segs, evenodd, p, 1);
      s += 'Q\n';
    }
    if (v.text) {
      s += local;
      if (v.text.glyphs) {
        const segs = parsePath(v.text.glyphs);
        for (const p of v.fills) s += await this.fill(segs, false, p, 1);
      }
      for (const r of v.text.deco) for (const p of v.fills) s += await this.fill(parsePath(`M${r.x} ${r.y}h${r.w}v${r.h}h${-r.w}Z`), false, p, 1);
      s += this.textLayer(v);
      s += 'Q\n';
    }
    if (v.inners.length) s += await this.rasterPart(v, 'inner');
    // children: clipped to the layer when it clips, each mask group clipped to its mask's outline
    let kids = '';
    for (const g of v.groups) {
      let body = '';
      for (const k of g.items) body += await this.node(k, inForm);
      if (!body) continue;
      if (g.mask?.prim) kids += `q\n${mat(g.mask.M)} cm\n${segOps(parsePath(primPath(g.mask.prim)))}W${g.mask.prim.tag === 'path' && g.mask.prim.evenodd ? '*' : ''} n\n${mat(invert(g.mask.M))} cm\n${body}Q\n`;
      else kids += body;
    }
    if (kids) {
      if (v.clip && v.prim) s += `q\n${mat(v.M)} cm\n${segOps(parsePath(primPath(v.prim)))}W n\n${mat(invert(v.M))} cm\n${kids}Q\n`;
      else s += kids;
    }
    if (v.solids && v.stroke) {
      s += local;
      for (const p of v.stroke.paints) s += await this.fill(parsePath(v.solids), false, p, 1);
      s += 'Q\n';
    }
    if (v.stroke) s += local + (await this.stroke(v, inForm, 1)) + 'Q\n';
    return s;
  }
}

function segBox(segs: Seg[]) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const g of segs)
    if (g.c !== 'Z') {
      x0 = Math.min(x0, g.x);
      y0 = Math.min(y0, g.y);
      x1 = Math.max(x1, g.x);
      y1 = Math.max(y1, g.y);
    }
  return { x0, y0, x1, y1 };
}

/** The scene as a one-page vector PDF (1pt per px). Quality sets the resolution of the parts drawn as images. */
export async function scenePdf(scene: Scene, quality: 'LOW' | 'MEDIUM' | 'HIGH' = 'HIGH'): Promise<Blob> {
  const pdf = new Pdf();
  const flip: Mat = [1, 0, 0, -1, 0, scene.h];
  const w = new Writer(pdf, scene, quality === 'HIGH' ? 3 : quality === 'MEDIUM' ? 2 : 1, flip);
  let content = `${mat(flip)} cm\n0 0 ${num(scene.w)} ${num(scene.h)} re W n\n`;
  for (const v of scene.items) content += await w.node(v, false);
  return pdf.bytes(scene.w, scene.h, content);
}
