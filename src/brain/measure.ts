/**
 * Measured and Drift: pure functions over a Board document, run by the server on every read of
 * the brain when the Board changed. No DOM, no guessing: every number here has node ids behind it.
 */
import type { BoardDoc, BNode } from '../board/types';
import type { BrainKit, BrainMeasured, BrainTold, DriftFinding, MeasuredComponent, RepeatedFrame } from './types';

/** Frame roles that are layout, not design vocabulary. */
const LAYOUT_ROLES = new Set(['row', 'stack', 'group', 'spacer', 'paint', 'underline', 'frame', 'rectangle', 'column', 'grid', 'section', 'page', 'screen', 'divider', 'line', 'wrap', 'content', 'body', 'header', 'footer', 'main', 'inner', 'outer', 'container', 'layer']);
const role = (name: string) => name.split(' · ')[0].trim();
/** A role is a word, not a number or a glyph: "Button", "Card", "Tab bar"; never "3" or "•". */
const isLayoutRole = (r: string) => LAYOUT_ROLES.has(r.toLowerCase()) || /^border /i.test(r) || !/^[A-Za-z][A-Za-z0-9 &/-]{2,}$/.test(r);

const hex6 = (c: string | undefined) => {
  if (!c) return null;
  const m = c.trim().toLowerCase().match(/^#([0-9a-f]{6})/);
  return m ? `#${m[1]}` : null;
};
const histogram = (m: Map<number, number>) => [...m.entries()].sort((a, b) => b[1] - a[1]).map(([v, count]) => ({ v, count }));
const bump = <K>(m: Map<K, number>, k: K, n = 1) => m.set(k, (m.get(k) ?? 0) + n);

export function measureBoard(doc: BoardDoc, kit: BrainKit | null): BrainMeasured {
  const nodes = doc.nodes;
  const pageOf = new Map<string, string>();
  const attached: BNode[] = [];
  const walk = (id: string, page: string) => {
    const n = nodes[id];
    if (!n) return;
    pageOf.set(id, page);
    attached.push(n);
    for (const c of n.children ?? []) walk(c, page);
  };
  for (const p of doc.pages) for (const c of p.children) walk(c, p.id);
  const pageName = (id: string) => doc.pages.find((p) => p.id === id)?.name ?? id;
  const topLevel = new Set(doc.pages.flatMap((p) => p.children));

  // screens: top-level frames
  const screens = doc.pages.flatMap((p) =>
    p.children
      .map((id) => nodes[id])
      .filter((n): n is BNode => !!n && (n.type === 'FRAME' || n.type === 'SECTION' || n.type === 'COMPONENT'))
      .map((n) => ({ id: n.id, name: n.name, page: p.id, pageName: p.name, w: Math.round(n.w), h: Math.round(n.h) })),
  );

  // components and their instances
  const instancesOf = new Map<string, { count: number; pages: Set<string> }>();
  for (const n of attached)
    if (n.type === 'INSTANCE' && n.componentId) {
      const e = instancesOf.get(n.componentId) ?? { count: 0, pages: new Set<string>() };
      e.count++;
      e.pages.add(pageName(pageOf.get(n.id) ?? ''));
      instancesOf.set(n.componentId, e);
    }
  const components: MeasuredComponent[] = attached
    .filter((n) => n.type === 'COMPONENT' || n.type === 'COMPONENT_SET')
    .filter((n) => !(n.type === 'COMPONENT' && nodes[n.parent]?.type === 'COMPONENT_SET'))
    .map((n) => {
      const variants = n.type === 'COMPONENT_SET' ? (n.children ?? []).map((c) => nodes[c]?.name ?? c) : [];
      const members = n.type === 'COMPONENT_SET' ? [n.id, ...(n.children ?? [])] : [n.id];
      const use = members.reduce((acc, id) => ({ count: acc.count + (instancesOf.get(id)?.count ?? 0), pages: new Set([...acc.pages, ...(instancesOf.get(id)?.pages ?? [])]) }), { count: 0, pages: new Set<string>() });
      return { id: n.id, name: n.name, type: n.type as 'COMPONENT' | 'COMPONENT_SET', variants, props: (n.props ?? []).map((p) => p.name), instances: use.count, pages: [...use.pages] };
    })
    .sort((a, b) => b.instances - a.instances || a.name.localeCompare(b.name));

  // repeated frames: the same role name again and again, but not a component
  const byRole = new Map<string, BNode[]>();
  for (const n of attached) {
    if (n.type !== 'FRAME' || topLevel.has(n.id)) continue;
    const r = role(n.name);
    if (!r || isLayoutRole(r)) continue;
    byRole.set(r, [...(byRole.get(r) ?? []), n]);
  }
  const repeated: RepeatedFrame[] = [...byRole.entries()]
    .filter(([, list]) => list.length >= 3)
    .map(([r, list]) => {
      const sizes = new Map<string, number>();
      for (const n of list) bump(sizes, `${Math.round(n.w)}×${Math.round(n.h)}`);
      return {
        role: r,
        count: list.length,
        sizes: [...sizes.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([s, c]) => (c > 1 ? `${s} ×${c}` : s)),
        samples: list.slice(0, 3).map((n) => ({ id: n.id, name: n.name, page: pageName(pageOf.get(n.id) ?? '') })),
      };
    })
    .sort((a, b) => b.count - a.count);

  // text: styles in use and ad-hoc text
  const styleUse = new Map<string, number>();
  const adhoc = new Map<string, { family: string; size: number; weight: number; count: number }>();
  const fonts = new Map<string, number>();
  for (const n of attached) {
    if (n.type !== 'TEXT') continue;
    if (n.fontFamily) bump(fonts, n.fontFamily);
    if (n.textStyle) bump(styleUse, n.textStyle);
    else {
      const k = `${n.fontFamily}|${n.fontSize}|${n.fontWeight}`;
      const e = adhoc.get(k) ?? { family: n.fontFamily ?? '?', size: n.fontSize ?? 0, weight: n.fontWeight ?? 400, count: 0 };
      e.count++;
      adhoc.set(k, e);
    }
  }
  const textStyles = (doc.system?.text ?? []).map((t) => ({ id: t.id, name: t.group ? `${t.group} / ${t.name}` : t.name, family: t.fontFamily, size: t.fontSize, weight: t.fontWeight, uses: styleUse.get(t.id) ?? 0 })).sort((a, b) => b.uses - a.uses);

  // colour: every solid fill and stroke that is visible
  const kitHex = new Set(Object.values(kit?.colors ?? {}).map(hex6).filter(Boolean) as string[]);
  const colourUse = new Map<string, number>();
  let images = 0;
  for (const n of attached) {
    if (n.visible === false) continue;
    for (const p of [...(n.fills ?? []), ...(n.strokes ?? [])]) {
      if (p.visible === false) continue;
      if (p.type === 'IMAGE') images++;
      const h = hex6(p.color);
      if (h && p.type !== 'IMAGE') bump(colourUse, h);
    }
  }
  const styleByHex = new Map((doc.colorStyles ?? []).map((s) => [hex6(s.color), s.name]));
  const colours = [...colourUse.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 40)
    .map(([hex, count]) => ({ hex, count, style: styleByHex.get(hex), inKit: kit ? kitHex.has(hex) : null }));

  // spacing and shape
  const gaps = new Map<number, number>();
  const pads = new Map<number, number>();
  const radii = new Map<number, number>();
  for (const n of attached) {
    if (n.layout === 'H' || n.layout === 'V') {
      if (n.gap > 0) bump(gaps, n.gap);
      for (const v of n.pad ?? []) if (v > 0) bump(pads, v);
    }
    if ((n.type === 'FRAME' || n.type === 'RECTANGLE' || n.type === 'COMPONENT' || n.type === 'INSTANCE') && n.radius > 0) bump(radii, n.radius);
  }

  const comments = doc.comments ?? [];
  const owner = comments.filter((c) => !c.id.startsWith('sc-'));
  return {
    boardId: doc.id,
    boardUpdatedAt: doc.updatedAt,
    measuredAt: new Date().toISOString(),
    nodes: attached.length,
    pages: doc.pages.map((p) => ({ id: p.id, name: p.name, screens: screens.filter((s) => s.page === p.id).length })),
    screens,
    components,
    repeated,
    textStyles,
    adhocText: [...adhoc.values()].sort((a, b) => b.count - a.count).slice(0, 20),
    fonts: [...fonts.entries()].sort((a, b) => b[1] - a[1]).map(([family, count]) => ({ family, count })),
    colours,
    gaps: histogram(gaps),
    pads: histogram(pads),
    radii: histogram(radii),
    images,
    icons: attached.filter((n) => n.type === 'VECTOR').length,
    comments: { total: comments.length, owner: owner.length, open: owner.filter((c) => !c.resolved).length },
    ownerComments: owner.map((c) => ({ id: c.id, text: c.text, author: c.author, at: c.at, page: pageName(c.page), node: c.node, resolved: !!c.resolved })),
  };
}

/** Where what the owner told us and what the Board shows disagree. */
export function findDrift(told: BrainTold, m: BrainMeasured | null, base: 4 | 8 = 4): DriftFinding[] {
  if (!m) return [];
  const out: DriftFinding[] = [];
  const kit = told.kit;
  const list = (vals: { v: number; count: number }[]) => vals.map((x) => `${x.v}px ×${x.count}`).join(', ');

  if (kit) {
    for (const c of m.colours.filter((c) => c.inKit === false && c.count >= 5).slice(0, 8))
      out.push({
        id: `colour-off-kit:${c.hex}`,
        kind: 'colour-off-kit',
        title: `${c.hex} is not a ${kit.name} colour`,
        detail: `Used ${c.count} times on the Board${c.style ? ` as the style “${c.style}”` : ''}. The kit has ${Object.keys(kit.colors).length} colour roles and this is none of them.`,
        count: c.count,
        nodes: [],
        rules: { kit: `Only use ${kit.name} kit colours; ${c.hex} is not one of them.`, board: `${c.hex} is part of this project's palette even though it is not in the ${kit.name} kit.` },
      });
    const kitFonts = new Set([kit.fonts.display, kit.fonts.body, kit.fonts.mono].filter(Boolean).map((f) => f!.toLowerCase()));
    for (const f of m.fonts.filter((f) => !kitFonts.has(f.family.toLowerCase())))
      out.push({
        id: `font-off-kit:${f.family}`,
        kind: 'font-off-kit',
        title: `${f.family} is not a ${kit.name} typeface`,
        detail: `${f.count} text layers use it. The kit pairs ${kit.fonts.display} with ${kit.fonts.body}${kit.fonts.mono ? ` and ${kit.fonts.mono} for numbers` : ''}.`,
        count: f.count,
        nodes: [],
        rules: { kit: `Type is ${kit.fonts.display} and ${kit.fonts.body} only; never ${f.family}.`, board: `${f.family} is allowed in this project alongside the ${kit.name} kit faces.` },
      });
    const kitRadii = new Set(Object.values(kit.radius));
    const offRadii = m.radii.filter((r) => !kitRadii.has(r.v) && r.count >= 5);
    if (offRadii.length)
      out.push({
        id: 'radius-off-kit',
        kind: 'radius-off-kit',
        title: 'Corner radii outside the kit',
        detail: `${list(offRadii)}. The kit's radii are ${Object.entries(kit.radius).map(([k, v]) => `${k} ${v}`).join(', ')}.`,
        count: offRadii.reduce((a, r) => a + r.count, 0),
        nodes: [],
        rules: { kit: `Corner radius comes from the kit scale (${Object.values(kit.radius).join(', ')}); no other values.`, board: `This project also uses radii ${offRadii.map((r) => r.v).join(', ')} on purpose.` },
      });
  }
  const off = [...m.gaps, ...m.pads].filter((x) => x.v % base !== 0 && x.count >= 5);
  if (off.length)
    out.push({
      id: 'spacing-off-grid',
      kind: 'spacing-off-grid',
      title: `Spacing off the ${base}px grid`,
      detail: `${list(off)} are gaps or padding that do not sit on the grid.`,
      count: off.reduce((a, r) => a + r.count, 0),
      nodes: [],
      rules: { kit: `All gaps and padding are multiples of ${base}px.`, board: `Spacing values ${[...new Set(off.map((x) => x.v))].join(', ')} are deliberate in this project.` },
    });
  if (m.adhocText.length) {
    const count = m.adhocText.reduce((a, t) => a + t.count, 0);
    out.push({
      id: 'text-adhoc',
      kind: 'text-adhoc',
      title: 'Text without a text style',
      detail: `${count} text layers set their own font. Most common: ${m.adhocText.slice(0, 3).map((t) => `${t.family} ${t.size}/${t.weight} ×${t.count}`).join(', ')}.`,
      count,
      nodes: [],
      rules: { kit: 'Every text layer uses a text style from the system; no ad-hoc fonts.', board: 'Ad-hoc text is acceptable for one-off display moments in this project.' },
    });
  }
  const componentRoles = new Set(m.components.map((c) => role(c.name).toLowerCase()));
  for (const r of m.repeated.filter((r) => !componentRoles.has(r.role.toLowerCase())).slice(0, 10))
    out.push({
      id: `repeated-not-component:${r.role}`,
      kind: 'repeated-not-component',
      title: `“${r.role}” repeats ${r.count} times but is not a component`,
      detail: `Sizes ${r.sizes.join(', ')}. ${r.samples.map((s) => s.name).join(' · ')}.`,
      count: r.count,
      nodes: r.samples.map((s) => s.id),
      rules: { kit: `${r.role} is one component with variants; new screens place an instance, never a fresh frame.`, board: `${r.role} stays a plain frame in this project; copies are fine.` },
    });
  const seen = new Map<string, number>();
  for (const c of m.components) bump(seen, c.name.toLowerCase());
  for (const [name, n] of seen)
    if (n > 1)
      out.push({
        id: `component-name-clash:${name}`,
        kind: 'component-name-clash',
        title: `Two components are called “${m.components.find((c) => c.name.toLowerCase() === name)?.name}”`,
        detail: `${n} main components share this name; an agent asked for it cannot tell which to reuse.`,
        count: n,
        nodes: m.components.filter((c) => c.name.toLowerCase() === name).map((c) => c.id),
        rules: { kit: `One main component per name; merge the duplicates of “${name}”.`, board: `Duplicate “${name}” components are intentional (different contexts).` },
      });
  return out;
}
