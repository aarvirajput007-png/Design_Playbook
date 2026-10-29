// Design Playbook → Figma. Builds a component copied from the Playbook as real auto-layout frames.
// Plain JS (no build step) so it can be imported straight from manifest.json.

figma.showUI(__html__, { width: 340, height: 228, themeColors: true });

const STYLE_NAMES = {
  100: ['Thin'],
  200: ['Extra Light', 'ExtraLight', 'Ultralight'],
  300: ['Light'],
  400: ['Regular'],
  500: ['Medium'],
  600: ['Semi Bold', 'SemiBold', 'Semibold'],
  700: ['Bold'],
  800: ['Extra Bold', 'ExtraBold', 'Heavy'],
  900: ['Black'],
};
const fontCache = new Map();

/** Loads the closest available font: requested family, then Inter, at the nearest weight. */
async function font(family, weight, italic) {
  const w = Math.min(900, Math.max(100, Math.round(weight / 100) * 100));
  const key = `${family}|${w}|${italic}`;
  if (fontCache.has(key)) return fontCache.get(key);
  const families = family === 'Inter' ? ['Inter'] : [family, family === 'SF Pro' ? 'SF Pro Text' : family, 'Inter'];
  for (const fam of families) {
    for (const base of STYLE_NAMES[w] || ['Regular']) {
      const style = italic ? (base === 'Regular' ? 'Italic' : `${base} Italic`) : base;
      try {
        await figma.loadFontAsync({ family: fam, style });
        const f = { family: fam, style };
        fontCache.set(key, f);
        return f;
      } catch (e) {
        /* try the next candidate */
      }
    }
  }
  await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
  const f = { family: 'Inter', style: 'Regular' };
  fontCache.set(key, f);
  return f;
}

const solid = (c) => ({ type: 'SOLID', color: { r: c.r, g: c.g, b: c.b }, opacity: c.a });

/** CSS angle (0 = to top, clockwise) → Figma gradient transform. */
function gradientTransform(angle) {
  const rad = ((angle - 90) * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return [
    [cos, sin, 0.5 - 0.5 * cos - 0.5 * sin],
    [-sin, cos, 0.5 + 0.5 * sin - 0.5 * cos],
  ];
}

function paints(list) {
  return (list || []).map((p) => {
    if (p.type === 'SOLID') return solid(p.color);
    const radial = (cx, cy, rx, ry) => [
      [1 / (2 * rx), 0, 0.5 - cx / (2 * rx)],
      [0, 1 / (2 * ry), 0.5 - cy / (2 * ry)],
    ];
    return {
      type: p.type,
      gradientTransform: p.type === 'GRADIENT_LINEAR' ? gradientTransform(p.angle) : radial(p.cx == null ? 0.5 : p.cx, p.cy == null ? 0.5 : p.cy, p.rx == null ? 0.5 : p.rx, p.ry == null ? 0.5 : p.ry),
      gradientStops: p.stops.map((s) => ({ position: Math.min(1, Math.max(0, s.pos)), color: { r: s.color.r, g: s.color.g, b: s.color.b, a: s.color.a } })),
    };
  });
}

function effects(list) {
  return (list || []).map((e) => {
    if (e.type === 'BACKGROUND_BLUR' || e.type === 'LAYER_BLUR') return { type: e.type, radius: e.blur, visible: true };
    return {
      type: e.type,
      color: { r: e.color.r, g: e.color.g, b: e.color.b, a: e.color.a },
      offset: { x: e.x || 0, y: e.y || 0 },
      radius: e.blur || 0,
      spread: e.spread || 0,
      visible: true,
      blendMode: 'NORMAL',
    };
  });
}

async function makeText(n) {
  const t = figma.createText();
  t.name = n.name;
  const first = n.runs[0];
  t.fontName = await font(n.family, first.weight, first.italic);
  t.characters = n.runs.map((r) => r.text).join('');
  t.fontSize = first.size;
  t.fills = [solid(first.color)];
  if (n.line) t.lineHeight = { unit: 'PIXELS', value: n.line };
  if (n.tracking) t.letterSpacing = { unit: 'PIXELS', value: n.tracking };
  t.textAlignHorizontal = n.align;
  if (n.upper) t.textCase = 'UPPER';
  // styled runs (bold words, links, coloured spans)
  let i = 0;
  for (const r of n.runs) {
    const end = i + r.text.length;
    if (end > i) {
      t.setRangeFontName(i, end, await font(n.family, r.weight, r.italic));
      t.setRangeFontSize(i, end, r.size);
      t.setRangeFills(i, end, [solid(r.color)]);
      if (r.underline) t.setRangeTextDecoration(i, end, 'UNDERLINE');
      else if (r.strike) t.setRangeTextDecoration(i, end, 'STRIKETHROUGH');
    }
    i = end;
  }
  const wraps = n.sizeH !== 'HUG';
  t.textAutoResize = wraps ? 'HEIGHT' : 'WIDTH_AND_HEIGHT';
  if (wraps) t.resize(Math.max(1, n.w), Math.max(1, n.h));
  if (n.truncate) {
    try {
      t.textTruncation = 'ENDING';
      t.maxLines = 1;
    } catch (e) {
      /* older API */
    }
  }
  return t;
}

function makeSvg(n) {
  let node;
  try {
    node = figma.createNodeFromSvg(n.svg);
  } catch (e) {
    node = figma.createFrame();
    node.fills = [];
  }
  node.name = n.name;
  node.resize(Math.max(1, n.w), Math.max(1, n.h));
  applyClipPath(node, n);
  if (n.radius && 'cornerRadius' in node) {
    const [tl, tr, br, bl] = n.radius;
    if (tl === tr && tr === br && br === bl) node.cornerRadius = tl;
    else Object.assign(node, { topLeftRadius: tl, topRightRadius: tr, bottomRightRadius: br, bottomLeftRadius: bl });
    node.clipsContent = true;
  }
  return node;
}

function applyClipPath(f, n) {
  if (!n.clipPathD) return;
  try {
    const m = figma.createNodeFromSvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.max(1, n.w)}" height="${Math.max(1, n.h)}"><path d="${n.clipPathD}" fill="#000"/></svg>`);
    const v = m.children.length === 1 ? m.children[0] : m;
    v.name = 'Mask';
    v.isMask = true;
    f.insertChild(0, v);
    if (v !== m && !m.removed) m.remove();
    f.clipsContent = false;
  } catch (e) {
    /* unsupported path: fall back to rectangular clip */
  }
}

async function makeFrame(n) {
  const f = figma.createFrame();
  f.name = n.name;
  f.resize(Math.max(1, n.w), Math.max(1, n.h));
  f.fills = paints(n.fills);
  if (n.strokes && n.strokes.length && n.strokeW) {
    f.strokes = paints(n.strokes);
    f.strokeWeight = n.strokeW;
    f.strokeAlign = 'INSIDE';
  }
  const [tl, tr, br, bl] = n.radius;
  if (tl === tr && tr === br && br === bl) f.cornerRadius = tl;
  else Object.assign(f, { topLeftRadius: tl, topRightRadius: tr, bottomRightRadius: br, bottomLeftRadius: bl });
  f.effects = effects(n.effects);
  f.clipsContent = !!n.clip;
  if (n.layout !== 'NONE') {
    f.layoutMode = n.layout === 'H' ? 'HORIZONTAL' : 'VERTICAL';
    if (n.wrap) f.layoutWrap = 'WRAP';
    f.itemSpacing = n.main === 'SPACE_BETWEEN' ? 0 : n.gap;
    if (n.wrap && n.crossGap != null) f.counterAxisSpacing = n.crossGap;
    [f.paddingTop, f.paddingRight, f.paddingBottom, f.paddingLeft] = n.pad;
    f.primaryAxisAlignItems = n.main;
    f.counterAxisAlignItems = n.cross === 'BASELINE' && n.layout !== 'H' ? 'MIN' : n.cross;
    // auto layout starts as "hug"; hold the exported size while children go in, or a frame whose
    // content is all absolutely positioned collapses to its padding
    f.primaryAxisSizingMode = 'FIXED';
    f.counterAxisSizingMode = 'FIXED';
    f.resize(Math.max(1, n.w), Math.max(1, n.h));
  }
  for (const c of n.children) {
    const child = await make(c);
    if (!child) continue;
    f.appendChild(child);
    place(child, c, f);
  }
  applyClipPath(f, n);
  if (n.layout !== 'NONE') {
    const hz = n.layout === 'H';
    if ((hz ? n.sizeH : n.sizeV) === 'HUG') f.primaryAxisSizingMode = 'AUTO';
    if ((hz ? n.sizeV : n.sizeH) === 'HUG') f.counterAxisSizingMode = 'AUTO';
  }
  return f;
}

/** Positioning and Fill / Hug / Fixed, applied after the node is inside its parent. */
function place(node, n, parent) {
  const auto = parent && parent.layoutMode && parent.layoutMode !== 'NONE';
  if (auto && n.abs) {
    node.layoutPositioning = 'ABSOLUTE';
    node.x = n.x;
    node.y = n.y;
    return;
  }
  if (!auto) {
    node.x = n.x;
    node.y = n.y;
    return;
  }
  const canHug = node.type === 'TEXT' || (node.type === 'FRAME' && node.layoutMode !== 'NONE');
  const pick = (s) => (s === 'HUG' && !canHug ? 'FIXED' : s);
  if ('layoutSizingHorizontal' in node) {
    node.layoutSizingHorizontal = pick(n.sizeH);
    node.layoutSizingVertical = pick(n.sizeV);
  }
}

async function make(n) {
  let node;
  if (n.t === 'text') node = await makeText(n);
  else if (n.t === 'svg') node = makeSvg(n);
  else node = await makeFrame(n);
  if (n.opacity != null) node.opacity = n.opacity;
  return node;
}

async function insert(payload) {
  if (!payload || payload.kind !== 'playbook-figma') throw new Error('That isn’t a Design Playbook component.');
  const root = await make(payload.root);
  // root: fixed width, hug height when it has auto layout
  if (root.type === 'FRAME' && root.layoutMode !== 'NONE') {
    root.layoutSizingHorizontal = 'FIXED';
    root.layoutSizingVertical = payload.root.sizeV === 'HUG' ? 'HUG' : 'FIXED';
  }
  root.name = `${payload.name}`;
  // a flat ⌘V paste of the same component is selected: swap it for the auto-layout version in place
  const sel = figma.currentPage.selection;
  const flat = sel.length === 1 && Math.abs(sel[0].width - root.width) < 3 && Math.abs(sel[0].height - root.height) < 3 ? sel[0] : null;
  if (flat && flat.parent) {
    const parent = flat.parent;
    parent.insertChild(parent.children.indexOf(flat), root);
    if (!('layoutMode' in parent) || parent.layoutMode === 'NONE') {
      root.x = flat.x;
      root.y = flat.y;
    }
    flat.remove();
  } else {
    const c = figma.viewport.center;
    root.x = Math.round(c.x - root.width / 2);
    root.y = Math.round(c.y - root.height / 2);
    figma.currentPage.appendChild(root);
  }
  figma.currentPage.selection = [root];
  figma.viewport.scrollAndZoomIntoView([root]);
  return root;
}

figma.ui.onmessage = async (msg) => {
  if (msg.type === 'build') {
    try {
      const node = await insert(msg.payload);
      figma.notify(`Inserted “${node.name}” with auto layout`);
      figma.closePlugin();
    } catch (e) {
      figma.ui.postMessage({ type: 'error', message: String(e && e.message ? e.message : e) });
    }
  }
  if (msg.type === 'close') figma.closePlugin();
};

// exported for the local test harness (ignored inside Figma)
if (typeof module !== 'undefined') module.exports = { insert };
