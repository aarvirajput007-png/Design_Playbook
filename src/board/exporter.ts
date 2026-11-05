import type { BoardDoc, ExportSetting } from './types';
import { absBox } from './doc';

/** The page a layer sits on. */
function pageOf(doc: BoardDoc, id: string): string | null {
  let cur = doc.nodes[id];
  while (cur && doc.nodes[cur.parent]) cur = doc.nodes[cur.parent];
  return cur ? cur.parent : null;
}

const cleanClone = (el: HTMLElement, includeId: boolean, doc: BoardDoc) => {
  const clone = el.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('[contenteditable]').forEach((x) => x.removeAttribute('contenteditable'));
  if (includeId) {
    const all = [clone, ...clone.querySelectorAll<HTMLElement>('[data-node]')];
    for (const x of all) {
      const n = doc.nodes[x.getAttribute('data-node') ?? ''];
      if (n) x.setAttribute('id', n.name.trim().replace(/\s+/g, '_').replace(/[^\w\-:.]/g, '') || n.id);
    }
  }
  return clone;
};

/** The layer's own stroke overlay and blended shadows (drawn as siblings of the layer, see render.tsx). */
function overlaysOf(el: HTMLElement, atOrigin: boolean): string {
  const out: string[] = [];
  // blended drop shadows sit just before the layer, its stroke overlay just after
  const before: Element[] = [];
  for (let p = el.previousElementSibling; p && p.hasAttribute('data-fx-blend'); p = p.previousElementSibling) before.unshift(p);
  const after = el.nextElementSibling?.hasAttribute('data-stroke-overlay') ? [el.nextElementSibling] : [];
  for (const sib of [...before, ...after]) {
    if (!(sib instanceof HTMLElement)) continue;
    const c = sib.cloneNode(true) as HTMLElement;
    if (atOrigin) {
      c.style.left = '0px';
      c.style.top = '0px';
      c.style.transform = '';
    }
    out.push(new XMLSerializer().serializeToString(c));
  }
  return out.join('');
}

/** Render a layer to SVG markup by wrapping its (inline-styled) DOM in an SVG foreignObject. With `region`, everything
 *  on the page inside the layer's box is drawn (a slice, or "Ignore overlapping layers" turned off). */
export function svgMarkup(doc: BoardDoc, id: string, opts: { region?: boolean; includeId?: boolean } = {}): { svg: string; w: number; h: number } {
  const n = doc.nodes[id];
  const el = document.querySelector<HTMLElement>(`[data-board-canvas] [data-node="${id}"]`);
  if (!n || !el) throw new Error('Layer is not on the current page');
  const region = opts.region || n.type === 'SLICE';
  const w = Math.max(1, Math.ceil(n.w));
  const h = Math.max(1, Math.ceil(n.h || 1));
  let html = '';
  if (!region) {
    const clone = cleanClone(el, !!opts.includeId, doc);
    clone.style.left = '0px';
    clone.style.top = '0px';
    clone.style.transform = '';
    html = new XMLSerializer().serializeToString(clone) + overlaysOf(el, true);
  } else {
    // every top-level layer that touches the box, placed where it is on the page
    const box = absBox(doc, id);
    const page = doc.pages.find((p) => p.id === pageOf(doc, id));
    const parts: string[] = [];
    for (const rid of page?.children ?? []) {
      const r = doc.nodes[rid];
      if (!r || !r.visible || r.type === 'SLICE') continue;
      const b = absBox(doc, rid);
      if (b.x > box.x + box.w || b.x + b.w < box.x || b.y > box.y + box.h || b.y + b.h < box.y) continue;
      const rel = document.querySelector<HTMLElement>(`[data-board-canvas] [data-node="${rid}"]`);
      if (!rel) continue;
      const c = cleanClone(rel, !!opts.includeId, doc);
      // a slice inside a frame must not export its own outline
      c.querySelectorAll<HTMLElement>('[data-slice]').forEach((s) => s.remove());
      parts.push(new XMLSerializer().serializeToString(c) + overlaysOf(rel, false));
    }
    html = `<div xmlns="http://www.w3.org/1999/xhtml" style="position:absolute;left:${-box.x}px;top:${-box.y}px">${parts.join('')}</div>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><foreignObject x="0" y="0" width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml" style="position:relative;width:${w}px;height:${h}px;overflow:hidden">${html}</div></foreignObject></svg>`;
  return { svg, w, h };
}

/** The scale an export setting renders at for this layer (a fixed width / height becomes a scale). */
export function exportScale(doc: BoardDoc, id: string, r: Pick<ExportSetting, 'scale' | 'constraint'>): number {
  const n = doc.nodes[id];
  if (r.constraint && n) {
    const base = r.constraint.type === 'WIDTH' ? Math.max(1, Math.ceil(n.w)) : Math.max(1, Math.ceil(n.h || 1));
    return r.constraint.value / base;
  }
  return r.scale || 1;
}

/** Figma's default suffix: the scale (or the fixed size) unless it is 1x. */
export function defaultSuffix(r: Pick<ExportSetting, 'scale' | 'constraint' | 'format'>): string {
  if (r.format === 'SVG' || r.format === 'PDF') return '';
  if (r.constraint) return `@${r.constraint.value}${r.constraint.type === 'WIDTH' ? 'w' : 'h'}`;
  return r.scale !== 1 ? `@${r.scale}x` : '';
}

export function exportFileName(name: string, r: ExportSetting): string {
  const ext = r.format === 'JPG' ? 'jpg' : r.format.toLowerCase();
  return `${name}${r.suffix ?? defaultSuffix(r)}.${ext}`;
}

const JPG_QUALITY = { LOW: 0.4, MEDIUM: 0.7, HIGH: 0.92 } as const;

async function raster(svg: string, w: number, h: number, scale: number, o: { background?: string; profile?: ExportSetting['profile']; resampling?: ExportSetting['resampling'] }): Promise<HTMLCanvasElement> {
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * scale));
  c.height = Math.max(1, Math.round(h * scale));
  const g = (o.profile === 'DISPLAY_P3' ? c.getContext('2d', { colorSpace: 'display-p3' }) : c.getContext('2d'))!;
  if (o.background) {
    g.fillStyle = o.background;
    g.fillRect(0, 0, c.width, c.height);
  }
  if (o.resampling === 'BASIC' && scale !== 1) {
    // Basic: draw at 1x, then scale those pixels (Figma's faster, blockier resampling)
    const base = document.createElement('canvas');
    base.width = Math.max(1, Math.round(w));
    base.height = Math.max(1, Math.round(h));
    base.getContext('2d')!.drawImage(img, 0, 0);
    g.imageSmoothingEnabled = scale < 1;
    g.drawImage(base, 0, 0, c.width, c.height);
  } else {
    g.imageSmoothingQuality = 'high';
    g.scale(scale, scale);
    g.drawImage(img, 0, 0, w, h);
  }
  return c;
}

const toBlob = (c: HTMLCanvasElement, type: string, q?: number) => new Promise<Blob>((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(new Error('Could not encode'))), type, q));

/** Export one layer with one export setting, as Figma does: the file and its name. SVG and PDF are true vector
 *  files (vexport.ts / pdfvec.ts); PNG and JPG are pictures of the rendered layer. */
export async function exportWith(doc: BoardDoc, id: string, r: ExportSetting): Promise<{ blob: Blob; name: string }> {
  const n = doc.nodes[id];
  if (!n) throw new Error('Layer not found');
  const region = n.type === 'SLICE' || r.ignoreOverlap === false;
  const name = exportFileName(n.name, r);
  if (r.format === 'SVG' || r.format === 'PDF') {
    const { buildScene, sceneSvg } = await import('./vexport');
    const scene = await buildScene(doc, id, r.format === 'SVG' && region);
    if (r.format === 'SVG') return { blob: new Blob([sceneSvg(scene, { includeId: !!r.includeId, outlineText: !!r.outlineText })], { type: 'image/svg+xml' }), name };
    const { scenePdf } = await import('./pdfvec');
    return { blob: await scenePdf(scene, r.quality ?? 'HIGH'), name };
  }
  const { svg, w, h } = svgMarkup(doc, id, { region });
  const scale = exportScale(doc, id, r);
  const c = await raster(svg, w, h, scale, { background: r.format === 'JPG' ? '#ffffff' : undefined, profile: r.profile, resampling: r.resampling });
  const blob = r.format === 'JPG' ? await toBlob(c, 'image/jpeg', JPG_QUALITY[r.quality ?? 'HIGH']) : await toBlob(c, 'image/png');
  return { blob, name };
}

/** Several files download as one zip, as Figma's export does. */
export async function downloadAll(files: { blob: Blob; name: string }[], zipName: string) {
  if (!files.length) return;
  if (files.length === 1) return download(files[0].blob, files[0].name);
  const { makeZip } = await import('./zip');
  download(await makeZip(files), zipName.endsWith('.zip') ? zipName : `${zipName}.zip`);
}

export async function exportNode(doc: BoardDoc, id: string, format: ExportSetting['format'], scale: number): Promise<Blob> {
  return (await exportWith(doc, id, { format, scale })).blob;
}

export function download(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export async function copyPng(doc: BoardDoc, id: string) {
  const blob = exportNode(doc, id, 'PNG', 2);
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
}
