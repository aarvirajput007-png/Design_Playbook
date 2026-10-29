/**
 * Turns a Calculator result into a Figma paste: the device-size frame, shell and grid as real
 * auto layout with the exact computed numbers — a scaffold to drop components into.
 */
import type { FigmaPayload, FrameNode, TreeNode } from './figma-tree';
import type { CalcInput, CalcResult } from './layout-calc';

type Color = { r: number; g: number; b: number; a: number };
const hex = (h: string): Color => ({ r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255, a: 1 });
const WHITE = hex('#ffffff');
const CANVAS = hex('#fafafa');
const SHELL = hex('#f4f4f5');
const CELL = hex('#eef0fb');
const LINE = hex('#e4e4e7');

const r2 = (n: number) => Math.round(n * 100) / 100;

function frame(partial: Partial<FrameNode> & Pick<FrameNode, 'name' | 'w' | 'h'>): FrameNode {
  return {
    t: 'frame', x: 0, y: 0, sizeH: 'FIXED', sizeV: 'FIXED', layout: 'V', gap: 0,
    main: 'MIN', cross: 'MIN', pad: [0, 0, 0, 0], fills: [], strokes: [], strokeW: 0,
    radius: [0, 0, 0, 0], effects: [], clip: false, children: [],
    ...partial,
  };
}
const fill = (c: Color) => [{ type: 'SOLID' as const, color: c }];

function cell(name: string, w: number, h: number, sizeH: FrameNode['sizeH'] = 'FIXED'): FrameNode {
  return frame({ name, w: r2(w), h: r2(h), sizeH, fills: fill(CELL), radius: [10, 10, 10, 10] });
}

function divider(w: number): FrameNode {
  return frame({ name: 'Divider', w, h: 1, sizeH: 'FILL', fills: fill(LINE) });
}

function contentChildren(i: CalcInput, r: CalcResult): TreeNode[] {
  if (i.block === 'form') {
    const field = () => frame({ name: 'Field', w: r.formW, h: 44, sizeH: 'FILL', fills: fill(WHITE), strokes: fill(hex('#d9d9de')), strokeW: 1, radius: [10, 10, 10, 10] });
    const form = frame({
      name: `Form ${r2(r.formW)}`, w: r.formW, h: 44 * 4 + 16 * 3 + 48 + 16, sizeV: 'HUG', gap: 16,
      children: [field(), field(), field(), frame({ name: 'Submit', w: r.formW, h: 48, sizeH: 'FILL', fills: fill(hex('#18181b')), radius: [10, 10, 10, 10] })],
    });
    return [frame({ name: 'Centre', w: r.innerW, h: r.innerH, sizeH: 'FILL', sizeV: 'FILL', layout: 'H', main: 'CENTER', cross: 'CENTER', children: [form] })];
  }
  if (i.block === 'list') {
    const rows = Math.max(1, Math.min(r.rowsVisible || 1, 10));
    return Array.from({ length: rows }, (_, k) => cell(`Row ${k + 1}`, r.innerW, i.rowHeight, 'FILL'));
  }
  if (i.block === 'table') {
    const rows = Math.max(1, Math.min(r.rowsVisible || 1, 10));
    const children: TreeNode[] = [frame({ name: 'Header', w: r.innerW, h: 40, sizeH: 'FILL', fills: fill(SHELL) })];
    for (let k = 0; k < rows; k += 1) children.push(divider(r.innerW), frame({ name: `Row ${k + 1}`, w: r.innerW, h: i.rowHeight, sizeH: 'FILL', fills: fill(WHITE) }));
    return [frame({ name: 'Table', w: r.innerW, h: 40 + rows * (i.rowHeight + 1), sizeH: 'FILL', sizeV: 'HUG', strokes: fill(LINE), strokeW: 1, radius: [12, 12, 12, 12], clip: true, children })];
  }
  // cards
  const cardH = Math.max(i.rowHeight, Math.round(r.itemW * 0.72));
  const rows = Math.max(1, Math.min(Math.floor((r.innerH + i.gap) / (cardH + i.gap)) || 1, 6));
  return Array.from({ length: rows }, (_, k) =>
    frame({
      name: `Card row ${k + 1}`, w: r.innerW, h: cardH, sizeH: 'FILL', sizeV: 'HUG', layout: 'H', gap: i.gap,
      children: Array.from({ length: Math.max(1, i.perRow) }, (_, c) => ({ ...cell(`Card · ${r2(r.itemW)}`, r.itemW, cardH), sizeH: 'FILL' as const })),
    }),
  );
}

export function calcFigmaPayload(i: CalcInput, r: CalcResult): FigmaPayload {
  const content = frame({
    name: `Content · ${i.columns} col · pad ${i.padding}`,
    w: r.contentW, h: r.contentH, sizeH: 'FILL', sizeV: 'FILL',
    gap: i.gap, pad: [i.padding, i.padding, i.padding, i.padding], fills: fill(CANVAS),
    children: contentChildren(i, r),
  });

  const main: TreeNode[] = [];
  if (i.top > 0) main.push(frame({ name: `Status bar ${i.top}`, w: r.contentW, h: i.top, sizeH: 'FILL', fills: fill(WHITE) }));
  if (r.topBar > 0) main.push(frame({ name: `Top bar ${r.topBar}`, w: r.contentW, h: r.topBar, sizeH: 'FILL', fills: fill(WHITE) }), divider(r.contentW));
  main.push(content);
  if (r.bottomBar > 0) main.push(divider(r.contentW), frame({ name: `Bottom bar ${r.bottomBar}`, w: r.contentW, h: r.bottomBar, sizeH: 'FILL', fills: fill(WHITE) }));
  if (i.bottom > 0) main.push(frame({ name: `Home indicator ${i.bottom}`, w: r.contentW, h: i.bottom, sizeH: 'FILL', fills: fill(WHITE) }));

  const mainCol = frame({ name: 'Main', w: r.contentW, h: i.h, sizeH: 'FILL', sizeV: 'FILL', children: main });

  const rootChildren: TreeNode[] = r.sidebar > 0 ? [frame({ name: `Sidebar ${r.sidebar}`, w: r.sidebar, h: i.h, sizeV: 'FILL', fills: fill(SHELL) }), divider(1), mainCol] : [mainCol];
  if (r.sidebar > 0) {
    // the divider between sidebar and main runs vertically
    rootChildren[1] = frame({ name: 'Divider', w: 1, h: i.h, sizeV: 'FILL', fills: fill(LINE) });
  }

  const name = `Layout ${i.w}×${i.h} · ${i.columns} col`;
  const root = frame({
    name, w: i.w, h: i.h, layout: 'H', fills: fill(WHITE), clip: true,
    children: rootChildren,
  });
  return { kind: 'playbook-figma', version: 1, name, platform: i.platform, root };
}
