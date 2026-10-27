import type { Platform } from '../types';

export interface Preset {
  id: string;
  name: string;
  w: number;
  h: number;
  /** Status bar / notch inset. */
  top: number;
  /** Home indicator / gesture nav inset. */
  bottom: number;
}

export const PRESETS: Record<Platform, Preset[]> = {
  web: [
    { id: 'mba13', name: 'MacBook Air 13″', w: 1280, h: 832, top: 0, bottom: 0 },
    { id: 'mbp14', name: 'MacBook Pro 14″', w: 1512, h: 982, top: 0, bottom: 0 },
    { id: 'desk1440', name: 'Desktop', w: 1440, h: 1024, top: 0, bottom: 0 },
    { id: 'desk1920', name: 'Desktop HD', w: 1920, h: 1080, top: 0, bottom: 0 },
    { id: 'tablet', name: 'Tablet (portrait)', w: 768, h: 1024, top: 0, bottom: 0 },
  ],
  ios: [
    { id: 'ip16', name: 'iPhone 16 / 15', w: 393, h: 852, top: 59, bottom: 34 },
    { id: 'ip16pm', name: 'iPhone 16 Pro Max', w: 440, h: 956, top: 62, bottom: 34 },
    { id: 'ip13mini', name: 'iPhone 13 mini', w: 375, h: 812, top: 50, bottom: 34 },
    { id: 'ipse', name: 'iPhone SE', w: 375, h: 667, top: 20, bottom: 0 },
    { id: 'ipad11', name: 'iPad Pro 11″', w: 834, h: 1194, top: 24, bottom: 20 },
  ],
  android: [
    { id: 'pixel9', name: 'Pixel 9', w: 412, h: 923, top: 24, bottom: 24 },
    { id: 'pixel9xl', name: 'Pixel 9 Pro XL', w: 448, h: 998, top: 24, bottom: 24 },
    { id: 's24', name: 'Galaxy S24', w: 360, h: 780, top: 24, bottom: 24 },
    { id: 'compact', name: 'M3 compact (360)', w: 360, h: 800, top: 24, bottom: 48 },
    { id: 'pixeltab', name: 'Pixel Tablet', w: 1280, h: 800, top: 24, bottom: 24 },
  ],
};

export type ShellId = 'none' | 'top' | 'sidebar-top' | 'sidebar' | 'nav-tab' | 'nav';
export const SHELLS: Record<Platform, { id: ShellId; name: string }[]> = {
  web: [
    { id: 'sidebar-top', name: 'Sidebar + top bar' },
    { id: 'top', name: 'Top bar only' },
    { id: 'sidebar', name: 'Sidebar only' },
    { id: 'none', name: 'No shell' },
  ],
  ios: [
    { id: 'nav-tab', name: 'Nav bar + tab bar' },
    { id: 'nav', name: 'Nav bar only' },
    { id: 'none', name: 'No shell' },
  ],
  android: [
    { id: 'nav-tab', name: 'Top app bar + nav bar' },
    { id: 'nav', name: 'Top app bar only' },
    { id: 'none', name: 'No shell' },
  ],
};

export const SHELL_DEFAULTS: Record<Platform, { sidebar: number; topBar: number; bottomBar: number; padding: number; gutter: number; columns: number }> = {
  web: { sidebar: 240, topBar: 56, bottomBar: 0, padding: 24, gutter: 16, columns: 12 },
  ios: { sidebar: 0, topBar: 44, bottomBar: 49, padding: 16, gutter: 16, columns: 4 },
  android: { sidebar: 0, topBar: 64, bottomBar: 80, padding: 16, gutter: 16, columns: 4 },
};

export type BlockId = 'cards' | 'list' | 'table' | 'form';
export const BLOCKS: { id: BlockId; name: string }[] = [
  { id: 'cards', name: 'Cards grid' },
  { id: 'list', name: 'List / feed' },
  { id: 'table', name: 'Table' },
  { id: 'form', name: 'Centred form' },
];

export interface CalcInput {
  platform: Platform;
  w: number;
  h: number;
  top: number;
  bottom: number;
  shell: ShellId;
  sidebar: number;
  topBar: number;
  bottomBar: number;
  padding: number;
  gutter: number;
  columns: number;
  block: BlockId;
  perRow: number;
  gap: number;
  rowHeight: number;
  formWidth: number;
}

export interface CalcResult {
  sidebar: number;
  topBar: number;
  bottomBar: number;
  contentW: number;
  contentH: number;
  innerW: number;
  innerH: number;
  column: number;
  itemW: number;
  /** How many grid columns each item spans when it lines up with the grid, else null. */
  span: number | null;
  rowsVisible: number;
  formW: number;
}

export function calc(i: CalcInput): CalcResult {
  const hasSidebar = i.shell === 'sidebar' || i.shell === 'sidebar-top';
  const hasTop = i.shell !== 'none' && i.shell !== 'sidebar';
  const hasBottom = i.shell === 'nav-tab';
  const sidebar = hasSidebar ? i.sidebar : 0;
  const topBar = hasTop ? i.topBar : 0;
  const bottomBar = hasBottom ? i.bottomBar : 0;
  const contentW = i.w - sidebar;
  const contentH = i.h - i.top - topBar - bottomBar - i.bottom;
  const innerW = contentW - 2 * i.padding;
  const innerH = contentH - 2 * i.padding;
  const column = (innerW - (i.columns - 1) * i.gutter) / i.columns;
  const n = Math.max(1, i.perRow);
  const itemW = (innerW - (n - 1) * i.gap) / n;
  const span = i.columns % n === 0 && i.gap === i.gutter ? i.columns / n : null;
  const rowsVisible = Math.max(0, Math.floor((innerH + i.gap) / (i.rowHeight + i.gap)));
  return { sidebar, topBar, bottomBar, contentW, contentH, innerW, innerH, column, itemW, span, rowsVisible, formW: Math.min(i.formWidth, innerW) };
}

export const isWhole = (n: number) => Math.abs(n - Math.round(n)) < 1e-9;
export const fmt = (n: number) => (isWhole(n) ? String(Math.round(n)) : n.toFixed(2));

export interface Suggestion {
  label: string;
  patch: Partial<CalcInput>;
}

/** Nearest 4pt-aligned padding/gutter (or gap) changes that make the column / item width whole. */
export function suggestions(i: CalcInput, target: 'column' | 'item'): Suggestion[] {
  const on4 = search(i, target, 4);
  return on4.length ? on4 : search(i, target, 1);
}

function search(i: CalcInput, target: 'column' | 'item', step: number): Suggestion[] {
  const out: (Suggestion & { cost: number })[] = [];
  const pads = Array.from({ length: Math.floor(80 / step) + 1 }, (_, k) => k * step);
  const spaces = Array.from({ length: Math.floor(48 / step) + 1 }, (_, k) => k * step);
  for (const p of pads) {
    for (const g of spaces) {
      const next = target === 'column' ? { ...i, padding: p, gutter: g } : { ...i, padding: p, gap: g };
      const r = calc(next);
      const v = target === 'column' ? r.column : r.itemW;
      if (!isWhole(v) || v <= 0) continue;
      const cost = Math.abs(p - i.padding) + Math.abs(g - (target === 'column' ? i.gutter : i.gap));
      if (cost === 0) continue;
      const spaceName = target === 'column' ? 'gutter' : 'gap';
      const spaceNow = target === 'column' ? i.gutter : i.gap;
      const parts = [p !== i.padding && `padding ${i.padding} → ${p}`, g !== spaceNow && `${spaceName} ${spaceNow} → ${g}`].filter(Boolean);
      const label = `${parts.join(', ')}: ${fmt(v)}px ${target === 'column' ? 'columns' : 'items'}${step < 4 ? ' (off 4pt)' : ''}`;
      out.push({ label, patch: target === 'column' ? { padding: p, gutter: g } : { padding: p, gap: g }, cost });
    }
  }
  if (target === 'column' && step === 4) {
    for (const c of [2, 3, 4, 6, 8, 12, 16, 24]) {
      if (c === i.columns) continue;
      const r = calc({ ...i, columns: c });
      if (isWhole(r.column) && r.column > 0) out.push({ label: `columns ${i.columns} → ${c}: ${fmt(r.column)}px columns`, patch: { columns: c }, cost: 6 + Math.abs(c - i.columns) });
    }
  }
  return out.sort((a, b) => a.cost - b.cost).slice(0, 3);
}
