import type { BoardDoc } from './types';

/** Render a layer to an image by wrapping its (inline-styled) DOM in an SVG foreignObject. */
function svgMarkup(doc: BoardDoc, id: string): { svg: string; w: number; h: number } {
  const n = doc.nodes[id];
  const el = document.querySelector<HTMLElement>(`[data-board-canvas] [data-node="${id}"]`);
  if (!n || !el) throw new Error('Layer is not on the current page');
  const clone = el.cloneNode(true) as HTMLElement;
  clone.style.left = '0px';
  clone.style.top = '0px';
  clone.style.transform = '';
  clone.querySelectorAll('[contenteditable]').forEach((x) => x.removeAttribute('contenteditable'));
  const w = Math.max(1, Math.ceil(n.w));
  const h = Math.max(1, Math.ceil(n.h || 1));
  const html = new XMLSerializer().serializeToString(clone);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><foreignObject x="0" y="0" width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml" style="position:relative;width:${w}px;height:${h}px">${html}</div></foreignObject></svg>`;
  return { svg, w, h };
}

export async function exportNode(doc: BoardDoc, id: string, format: 'PNG' | 'JPG' | 'SVG', scale: number): Promise<Blob> {
  const { svg, w, h } = svgMarkup(doc, id);
  if (format === 'SVG') return new Blob([svg], { type: 'image/svg+xml' });
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = Math.round(w * scale);
  c.height = Math.round(h * scale);
  const g = c.getContext('2d')!;
  if (format === 'JPG') {
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
  }
  g.scale(scale, scale);
  g.drawImage(img, 0, 0);
  return new Promise((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(new Error('Could not encode'))), format === 'JPG' ? 'image/jpeg' : 'image/png', 0.92));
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
