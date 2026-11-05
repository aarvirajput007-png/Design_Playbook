// "Add a bar": real platform bars with their content — a status bar shows a time and the signal, wifi and
// battery glyphs, a nav bar its back link and title — instead of an empty white frame.
import { cloneSubtree, insertClones, isPageId, makeNode, solid, type Draft } from './doc';
import { uniqueAmong } from './spacing';
import type { BNode, BoardDoc } from './types';

export interface BarSpec {
  label: string;
  h: number;
  at: 'top' | 'bottom';
  name: string;
  /** what the bar is, for grouping in the picker */
  role?: 'Status bar' | 'Navigation' | 'Tab bar' | 'Title' | 'Header';
  platform?: 'iOS' | 'Android' | 'Web';
  /** which content to build; `copy` duplicates a bar already in the file (see `sourceId`) */
  kind: 'ios-status' | 'ios-nav' | 'ios-large' | 'ios-tab' | 'android-status' | 'android-top' | 'android-nav' | 'web-header' | 'web-compact' | 'plain' | 'copy';
  /** for `copy`: the node to duplicate, content included */
  sourceId?: string;
}

/** The bars already in the file: a picker row per visible bar/header/nav layer that spans (nearly) its frame's width,
 *  so picking one gives that bar again rather than an empty frame of its height. "Sidebar" or a narrow "Progress bar"
 *  is not a bar in this sense. Top or bottom comes from where the source sits in its own frame, not from its name. */
export function barsInFile(doc: BoardDoc, limit = 4): BarSpec[] {
  const out: BarSpec[] = [];
  const seen = new Set<string>();
  for (const n of Object.values(doc.nodes)) {
    if (!n.visible || n.mainRef || n.type === 'TEXT' || !/bar|header|nav/i.test(n.name) || isPageId(doc, n.parent)) continue;
    const h = Math.round(n.h * 100) / 100;
    if (h < 4) continue;
    const parent = doc.nodes[n.parent];
    if (!parent || n.w < parent.w * 0.8 || /sidebar|progress|scroll/i.test(n.name)) continue;
    const key = `${n.name}@${h}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ label: n.name, name: n.name, h, at: n.y + n.h / 2 > parent.h / 2 ? 'bottom' : 'top', kind: 'copy', sourceId: n.id });
  }
  return out.slice(0, limit);
}

/** A layer that reads as a bar: full width (≥ 80% of the frame) and named like one. */
const isBarLike = (n: BNode | undefined, f: BNode) => !!n && n.visible && n.w >= f.w * 0.8 && n.h <= f.h / 2 && /bar|header|nav|title/i.test(n.name);

/** Where a new bar goes so it stacks with the bars already there instead of covering them: a top bar under the frame's
 *  top bars (status bar, then nav bar), a bottom bar above its bottom bars. In auto layout that is the child index; in a
 *  free frame it is the y. */
function edge(d: Draft, f: BNode, at: BarSpec['at'], h: number): { y: number; index?: number } {
  const kids = f.children.map((c) => d.doc.nodes[c]);
  if (f.layout !== 'NONE') {
    if (at === 'bottom') return { y: 0 };
    let i = 0;
    while (i < kids.length && isBarLike(kids[i], f)) i++;
    return { y: 0, index: i };
  }
  const near = (a: number, b: number) => Math.abs(a - b) < 1;
  if (at === 'top') {
    let y = 0;
    for (let k; (k = kids.find((c) => isBarLike(c, f) && near(c!.y, y))); ) y = k!.y + k!.h;
    return { y };
  }
  let bottom = f.h;
  for (let k; (k = kids.find((c) => isBarLike(c, f) && near(c!.y + c!.h, bottom))); ) bottom = k!.y;
  return { y: bottom - h };
}

/** Duplicates the bar `spec.sourceId` into `parentId` at the frame's top or bottom edge, full width. */
function copyBar(d: Draft, parentId: string, spec: BarSpec): string | null {
  const src = spec.sourceId ? d.get(spec.sourceId) : undefined;
  if (!src) return null;
  const f = d.get(parentId)!;
  const at = edge(d, f, spec.at, src.h);
  const clones = cloneSubtree(d.doc, src.id, parentId);
  const root = clones[0];
  root.name = uniqueAmong(d.doc, parentId, src.name.replace(/ \d+$/, ''));
  root.x = 0;
  root.y = at.y;
  root.w = f.w;
  root.absolute = false;
  if (f.layout === 'V') root.sizeH = 'FILL';
  insertClones(d, clones, at.index);
  return root.id;
}

export const BAR_GROUPS: { group: string; bars: BarSpec[] }[] = [
  {
    group: 'iOS',
    bars: [
      { label: 'Status bar', h: 54, at: 'top', name: 'Status bar', kind: 'ios-status', role: 'Status bar', platform: 'iOS' },
      { label: 'Navigation bar', h: 44, at: 'top', name: 'Nav bar', kind: 'ios-nav', role: 'Navigation', platform: 'iOS' },
      { label: 'Large title', h: 96, at: 'top', name: 'Large title', kind: 'ios-large', role: 'Title', platform: 'iOS' },
      { label: 'Tab bar', h: 83, at: 'bottom', name: 'Tab bar', kind: 'ios-tab', role: 'Tab bar', platform: 'iOS' },
    ],
  },
  {
    group: 'Android',
    bars: [
      { label: 'Status bar', h: 24, at: 'top', name: 'Status bar', kind: 'android-status', role: 'Status bar', platform: 'Android' },
      { label: 'Top app bar', h: 64, at: 'top', name: 'Top app bar', kind: 'android-top', role: 'Navigation', platform: 'Android' },
      { label: 'Navigation bar', h: 80, at: 'bottom', name: 'Navigation bar', kind: 'android-nav', role: 'Tab bar', platform: 'Android' },
    ],
  },
  {
    group: 'Web',
    bars: [
      { label: 'Regular', h: 64, at: 'top', name: 'Header', kind: 'web-header', role: 'Header', platform: 'Web' },
      { label: 'Compact', h: 56, at: 'top', name: 'Header', kind: 'web-compact', role: 'Header', platform: 'Web' },
    ],
  },
];

const INK = '#111111';
const IOS_BLUE = '#007AFF';
const ANDROID_INK = '#1D1B20';
const ANDROID_ACCENT = '#6750A4';

/* ---------- glyphs, drawn as small vectors (stroke-based, like the system icons) ---------- */
const glyph = (d: string, w = 24, h = 24, stroke = true) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" ${stroke ? 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' : 'fill="currentColor"'}>${d}</svg>`;
const G = {
  signal: glyph('<rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="6" width="3" height="6" rx="1"/><rect x="10" y="3.5" width="3" height="8.5" rx="1"/><rect x="15" y="1" width="3" height="11" rx="1"/>', 18, 12, false),
  wifi: glyph('<path d="M1.5 5.2a10 10 0 0 1 14 0"/><path d="M4.2 8a6.2 6.2 0 0 1 8.6 0"/><path d="M6.9 10.6a2.5 2.5 0 0 1 3.2 0"/><circle cx="8.5" cy="12.3" r="0.9" fill="currentColor" stroke="none"/>', 17, 13),
  battery: glyph('<rect x="0.75" y="0.75" width="22.5" height="11.5" rx="3.5" opacity="0.4"/><rect x="2.5" y="2.5" width="19" height="8" rx="2" fill="currentColor" stroke="none"/><path d="M25 4.5v4a2 2 0 0 0 0-4z" fill="currentColor" stroke="none" opacity="0.4"/>', 27, 13),
  chevronLeft: glyph('<path d="M15 18l-6-6 6-6"/>'),
  menu: glyph('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  search: glyph('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>'),
  more: glyph('<circle cx="12" cy="5" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="19" r="1.5" fill="currentColor"/>'),
  home: glyph('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
  plus: glyph('<path d="M12 5v14M5 12h14"/>'),
  bell: glyph('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>'),
  user: glyph('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  heart: glyph('<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 12 5a5.5 5.5 0 0 0-10 3.5c0 2.3 1.5 4 3 5.5l7 7z"/>'),
  mark: glyph('<rect x="2" y="2" width="20" height="20" rx="6" fill="currentColor"/><path d="M8 12h8M12 8v8" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>', 24, 24, false),
};

/* ---------- builders ---------- */
type Box = { x: number; y: number; w: number; h: number };
function frame(d: Draft, parent: string, name: string, box: Box, props: Partial<BNode> = {}, index?: number): BNode {
  const n = makeNode('FRAME', parent, box, { name, fills: [], ...props });
  d.add(n, index);
  return n;
}
function text(d: Draft, parent: string, name: string, s: string, size: number, weight: number, color: string, props: Partial<BNode> = {}): BNode {
  const n = makeNode('TEXT', parent, { x: 0, y: 0, w: 10, h: size * 1.3 }, { name, text: s, fontFamily: 'Inter', fontSize: size, fontWeight: weight, lineHeight: Math.round(size * 1.25), fills: [solid(color)], sizeH: 'HUG', sizeV: 'HUG', ...props });
  d.add(n);
  return n;
}
function icon(d: Draft, parent: string, name: string, svg: string, w: number, h: number, color: string): BNode {
  const n = makeNode('VECTOR', parent, { x: 0, y: 0, w, h }, { name, svg, fills: [solid(color)], strokes: [], radius: 0 });
  d.add(n);
  return n;
}
/** A horizontal row: padding, gap, items centred on the cross axis. */
function row(d: Draft, parent: string, name: string, box: Box, pad: [number, number, number, number], gap: number, main: BNode['mainAlign'], props: Partial<BNode> = {}, index?: number): BNode {
  return frame(d, parent, name, box, { layout: 'H', pad, gap, mainAlign: main, crossAlign: 'CENTER', sizeH: 'FIXED', sizeV: 'FIXED', ...props }, index);
}
const hug = (d: Draft, parent: string, name: string, gap: number, dir: 'H' | 'V' = 'H', props: Partial<BNode> = {}) =>
  frame(d, parent, name, { x: 0, y: 0, w: 10, h: 10 }, { layout: dir, gap, pad: [0, 0, 0, 0], mainAlign: 'MIN', crossAlign: 'CENTER', sizeH: 'HUG', sizeV: 'HUG', ...props });

function statusGlyphs(d: Draft, parent: string, color: string, scale = 1) {
  const g = hug(d, parent, 'Status icons', Math.round(7 * scale));
  icon(d, g.id, 'Cellular', G.signal, Math.round(18 * scale), Math.round(12 * scale), color);
  icon(d, g.id, 'Wi-Fi', G.wifi, Math.round(17 * scale), Math.round(13 * scale), color);
  icon(d, g.id, 'Battery', G.battery, Math.round(27 * scale), Math.round(13 * scale), color);
}

/** Builds the bar with its content inside `parentId`, returns the bar's id. */
export function buildBar(d: Draft, parentId: string, spec: BarSpec): string {
  if (spec.kind === 'copy') {
    const copied = copyBar(d, parentId, spec);
    if (copied) return copied;
  }
  const f = d.get(parentId)!;
  const role = spec.at === 'bottom' && /top bar|header/i.test(spec.name) ? 'Bottom bar' : spec.at === 'top' && /bottom bar|footer/i.test(spec.name) ? 'Top bar' : spec.name;
  const { y, index } = edge(d, f, spec.at, spec.h);
  const box: Box = { x: 0, y, w: f.w, h: spec.h };
  const name = uniqueAmong(d.doc, parentId, role);
  let bar: BNode;
  switch (spec.kind) {
    case 'ios-status': {
      bar = row(d, parentId, name, box, [14, 32, 0, 32], 0, 'SPACE_BETWEEN', { fills: [solid('#FFFFFF')] }, index);
      text(d, bar.id, 'Time', '9:41', 17, 600, INK, { letterSpacing: -2 });
      statusGlyphs(d, bar.id, INK);
      break;
    }
    case 'ios-nav': {
      bar = row(d, parentId, name, box, [0, 8, 0, 8], 0, 'SPACE_BETWEEN', { fills: [solid('#FFFFFF')] }, index);
      const back = hug(d, bar.id, 'Back', 2);
      icon(d, back.id, 'Chevron', G.chevronLeft, 24, 24, IOS_BLUE);
      text(d, back.id, 'Label', 'Back', 17, 400, IOS_BLUE);
      text(d, bar.id, 'Title', 'Title', 17, 600, INK);
      text(d, bar.id, 'Action', 'Done', 17, 600, IOS_BLUE);
      break;
    }
    case 'ios-large': {
      bar = frame(d, parentId, name, box, { layout: 'V', pad: [48, 16, 8, 16], gap: 0, mainAlign: 'MAX', crossAlign: 'MIN', sizeH: 'FIXED', sizeV: 'FIXED', fills: [solid('#FFFFFF')] }, index);
      text(d, bar.id, 'Title', 'Large title', 34, 700, INK, { letterSpacing: -1 });
      break;
    }
    case 'ios-tab': {
      bar = frame(d, parentId, name, box, { layout: 'V', pad: [0, 0, 0, 0], gap: 0, mainAlign: 'MIN', crossAlign: 'MIN', sizeH: 'FIXED', sizeV: 'FIXED', fills: [solid('#F9F9F9')], strokes: [solid('#E5E5EA')], strokeWeight: 1, strokeAlign: 'INSIDE' }, index);
      const items = row(d, bar.id, 'Items', { x: 0, y: 0, w: f.w, h: 49 }, [6, 8, 0, 8], 0, 'SPACE_BETWEEN', { sizeH: 'FILL', crossAlign: 'MIN' });
      const tabs: [string, string][] = [
        ['Home', G.home],
        ['Search', G.search],
        ['Add', G.plus],
        ['Activity', G.bell],
        ['Profile', G.user],
      ];
      tabs.forEach(([label, svg], i) => {
        const it = hug(d, items.id, label, 3, 'V', { sizeH: 'FILL' });
        const color = i === 0 ? IOS_BLUE : '#8E8E93';
        icon(d, it.id, 'Icon', svg, 26, 26, color);
        text(d, it.id, 'Label', label, 10, 500, color);
      });
      const indicator = frame(d, bar.id, 'Home indicator', { x: 0, y: 49, w: f.w, h: 34 }, { layout: 'H', pad: [0, 0, 8, 0], gap: 0, mainAlign: 'CENTER', crossAlign: 'MAX', sizeH: 'FILL', sizeV: 'FIXED' });
      frame(d, indicator.id, 'Bar', { x: 0, y: 0, w: 134, h: 5 }, { fills: [solid(INK)], radius: 100, sizeH: 'FIXED', sizeV: 'FIXED' });
      break;
    }
    case 'android-status': {
      bar = row(d, parentId, name, box, [0, 24, 0, 24], 0, 'SPACE_BETWEEN', { fills: [solid('#FFFFFF')] }, index);
      text(d, bar.id, 'Time', '12:30', 14, 500, ANDROID_INK);
      statusGlyphs(d, bar.id, ANDROID_INK, 0.8);
      break;
    }
    case 'android-top': {
      bar = row(d, parentId, name, box, [0, 4, 0, 4], 4, 'MIN', { fills: [solid('#FFFFFF')] }, index);
      const lead = row(d, bar.id, 'Leading', { x: 0, y: 0, w: 48, h: 48 }, [0, 0, 0, 0], 0, 'CENTER');
      icon(d, lead.id, 'Menu', G.menu, 24, 24, ANDROID_INK);
      text(d, bar.id, 'Title', 'Title', 22, 400, ANDROID_INK, { sizeH: 'FILL' });
      for (const [nm, svg] of [
        ['Search', G.search],
        ['More', G.more],
      ] as const) {
        const a = row(d, bar.id, nm, { x: 0, y: 0, w: 48, h: 48 }, [0, 0, 0, 0], 0, 'CENTER');
        icon(d, a.id, 'Icon', svg, 24, 24, ANDROID_INK);
      }
      break;
    }
    case 'android-nav': {
      bar = row(d, parentId, name, box, [12, 8, 16, 8], 8, 'SPACE_BETWEEN', { fills: [solid('#F3EDF7')] }, index);
      const tabs: [string, string][] = [
        ['Home', G.home],
        ['Favorites', G.heart],
        ['Profile', G.user],
      ];
      tabs.forEach(([label, svg], i) => {
        const it = hug(d, bar.id, label, 4, 'V', { sizeH: 'FILL' });
        const pill = row(d, it.id, 'Indicator', { x: 0, y: 0, w: 64, h: 32 }, [0, 0, 0, 0], 0, 'CENTER', { radius: 16, fills: i === 0 ? [solid('#E8DEF8')] : [] });
        icon(d, pill.id, 'Icon', svg, 24, 24, i === 0 ? ANDROID_ACCENT : '#49454F');
        text(d, it.id, 'Label', label, 12, i === 0 ? 600 : 500, i === 0 ? ANDROID_INK : '#49454F');
      });
      break;
    }
    case 'web-header':
    case 'web-compact': {
      const compact = spec.kind === 'web-compact';
      bar = row(d, parentId, name, box, [0, 24, 0, 24], 32, 'SPACE_BETWEEN', { fills: [solid('#FFFFFF')], strokes: [solid('#E5E7EB')], strokeWeight: 1, strokeAlign: 'INSIDE' }, index);
      const logo = hug(d, bar.id, 'Logo', 8);
      icon(d, logo.id, 'Mark', G.mark, compact ? 24 : 28, compact ? 24 : 28, INK);
      text(d, logo.id, 'Wordmark', 'Brand', compact ? 15 : 16, 700, INK);
      const nav = hug(d, bar.id, 'Nav', compact ? 20 : 28);
      for (const l of ['Product', 'Pricing', 'Docs', 'Company']) text(d, nav.id, l, l, 14, 500, '#374151');
      const actions = hug(d, bar.id, 'Actions', 8);
      const ghost = row(d, actions.id, 'Sign in', { x: 0, y: 0, w: 10, h: compact ? 32 : 36 }, [0, 12, 0, 12], 0, 'CENTER', { sizeH: 'HUG', radius: 8 });
      text(d, ghost.id, 'Label', 'Sign in', 14, 500, INK);
      const primary = row(d, actions.id, 'Get started', { x: 0, y: 0, w: 10, h: compact ? 32 : 36 }, [0, 14, 0, 14], 0, 'CENTER', { sizeH: 'HUG', radius: 8, fills: [solid(INK)] });
      text(d, primary.id, 'Label', 'Get started', 14, 600, '#FFFFFF');
      break;
    }
    default: {
      bar = frame(d, parentId, name, box, { fills: [solid('#FFFFFF')], sizeH: 'FIXED', sizeV: 'FIXED' }, index);
    }
  }
  if (f.layout === 'V') d.mut(bar.id).sizeH = 'FILL';
  return bar.id;
}
