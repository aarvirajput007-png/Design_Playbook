import {
  absBox,
  addAutoLayout,
  addVariant,
  addFirstVariant,
  align,
  ancestors,
  childrenOf,
  cloneSubtree,
  combineAsVariants,
  createComponent,
  createInstance,
  deleteNodes,
  detachInstance,
  distribute,
  docOrder,
  duplicate,
  insertClones,
  insideInstance,
  isPageId,
  pageOf,
  removeAutoLayout,
  resetInstance,
  setProps,
  topmost,
  ungroup,
  unionBox,
  wrap,
  zorder,
  absPos,
  inAutoLayout,
  isAncestor,
  nextName,
  descendants,
  matchingLayers,
  resizeToFit,
  uid,
  useAsMask,
  type Draft,
} from './doc';
import type { Camera, Store } from './store';
import { protoMode, protoUI, reactionsOf } from './proto';
import { lint, suggestName, uniqueAmong } from './spacing';
import { isContainer, isFrameish, type BNode, type BoardDoc, type Box, type Reaction, type Tool } from './types';
import { enterCrop } from './PaintHandles';

/* ---------- key bindings ---------- */

export const IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

interface Key {
  mod?: boolean;
  alt?: boolean;
  shift?: boolean;
  ctrl?: boolean;
  code: string;
}

/** 'mod+alt+KeyK' — mod is ⌘ on a Mac, Ctrl elsewhere; ctrl is the real Control key. */
function parse(spec: string): Key {
  const parts = spec.split('+');
  const k: Key = { code: parts[parts.length - 1] };
  for (const p of parts.slice(0, -1)) (k as unknown as Record<string, boolean>)[p] = true;
  return k;
}

const KEY_LABEL: Record<string, string> = {
  BracketRight: ']',
  BracketLeft: '[',
  Backslash: '\\',
  Equal: '+',
  Minus: '−',
  Slash: '/',
  Enter: '↵',
  Escape: 'Esc',
  Tab: 'Tab',
  Backspace: '⌫',
  Delete: '⌦',
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  Space: 'Space',
  Period: '.',
  Comma: ',',
  PageDown: 'PgDn',
  PageUp: 'PgUp',
};

export function keyLabel(spec: string): string {
  const k = parse(spec);
  const key = KEY_LABEL[k.code] ?? k.code.replace(/^Key|^Digit/, '');
  if (IS_MAC) return `${k.ctrl ? '⌃' : ''}${k.alt ? '⌥' : ''}${k.shift ? '⇧' : ''}${k.mod ? '⌘' : ''}${key}`;
  return [k.ctrl || k.mod ? 'Ctrl' : '', k.alt ? 'Alt' : '', k.shift ? 'Shift' : '', key].filter(Boolean).join('+');
}

export function matches(spec: string, e: KeyboardEvent): boolean {
  const k = parse(spec);
  const mod = IS_MAC ? e.metaKey : e.ctrlKey;
  const ctrl = IS_MAC ? e.ctrlKey : false;
  if (!!k.mod !== mod || !!k.alt !== e.altKey || !!k.shift !== e.shiftKey || !!k.ctrl !== ctrl) return false;
  return e.code === k.code;
}

/* ---------- editor context ---------- */

export interface EditorCtx {
  store: Store;
  viewport: () => { w: number; h: number };
  toast: (msg: string) => void;
  ui: {
    toggleShortcuts: () => void;
    openMenu: (clientX: number, clientY: number) => void;
    toggleFind: () => void;
    toggleQuick: () => void;
    toggleUI: () => void;
    rename: (id: string) => void;
    pickImage: () => void;
    present: () => void;
    /** Figma's floating prototype preview (Shift+Space) */
    preview: () => void;
    exportSelection: () => void;
  };
}

export interface Action {
  id: string;
  label: string;
  group: 'Tools' | 'Edit' | 'Selection' | 'Arrange' | 'Layout' | 'Components' | 'View' | 'Text' | 'Zoom' | 'Shape';
  keys?: string[]; // first is shown
  run: (c: EditorCtx) => void;
  /** shown greyed in menus when false */
  enabled?: (c: EditorCtx) => boolean;
  /** keep the key working while typing in a field? never for these */
  hidden?: boolean;
}

/* ---------- helpers ---------- */

const sel = (c: EditorCtx) => c.store.selRef.current;
const hasSel = (c: EditorCtx) => sel(c).length > 0;
const doc = (c: EditorCtx) => c.store.docRef.current;
const node = (c: EditorCtx, id: string) => doc(c).nodes[id];

function editSel(c: EditorCtx, fn: (d: Draft, ids: string[]) => string[] | void) {
  const ids = sel(c);
  if (!ids.length) return;
  const out = c.store.edit((d) => fn(d, ids));
  if (Array.isArray(out)) c.store.setSelection(out);
}

export function zoomAt(c: EditorCtx, zoom: number, sx?: number, sy?: number) {
  const cam = c.store.camRef.current;
  const vp = c.viewport();
  const px = sx ?? vp.w / 2;
  const py = sy ?? vp.h / 2;
  const z = Math.min(256, Math.max(0.02, zoom));
  const wx = (px - cam.x) / cam.zoom;
  const wy = (py - cam.y) / cam.zoom;
  c.store.setCamera({ zoom: z, x: px - wx * z, y: py - wy * z });
}

export function fitBox(c: EditorCtx, b: Box | null, maxZoom = 1) {
  const vp = c.viewport();
  if (!b || b.w + b.h === 0) {
    c.store.setCamera({ x: vp.w / 2, y: vp.h / 2, zoom: 1 });
    return;
  }
  const pad = 80;
  const z = Math.min(maxZoom, (vp.w - pad * 2) / Math.max(b.w, 1), (vp.h - pad * 2) / Math.max(b.h, 1));
  const cam: Camera = { zoom: Math.max(0.02, z), x: 0, y: 0 };
  cam.x = vp.w / 2 - (b.x + b.w / 2) * cam.zoom;
  cam.y = vp.h / 2 - (b.y + b.h / 2) * cam.zoom;
  c.store.setCamera(cam);
}

export function pageBounds(d: BoardDoc, pageId: string): Box | null {
  const ids = childrenOf(d, pageId).filter((i) => d.nodes[i]?.visible);
  return ids.length ? unionBox(ids.map((i) => absBox(d, i))) : null;
}

/** View switches show a toast the way Figma does ("Layout guides visible"). */
function toggleView(key: 'rulers' | 'pixelGrid' | 'outlines' | 'guides' | 'comments', label: string) {
  return (c: EditorCtx) => {
    const on = !c.store.view[key];
    c.store.setView({ [key]: on });
    c.toast(`${label} ${on ? 'visible' : 'hidden'}`);
  };
}

function setTool(t: Tool) {
  return (c: EditorCtx) => {
    c.store.setTool(t);
    c.store.setEditingText(null);
  };
}

function nudge(dx0: number, dy0: number, big = false) {
  return (c: EditorCtx) => {
    let dx = dx0;
    let dy = dy0;
    // Figma's nudges: 1px, and 10px with shift — snapping to the spacing grid never redefines them
    void big;
    const ids = topmost(doc(c), sel(c)).filter((id) => !node(c, id).locked);
    if (!ids.length) return;
    // inside auto layout the arrows reorder instead
    const first = node(c, ids[0]);
    if (ids.length === 1 && inAutoLayout(doc(c), first)) {
      const p = node(c, first.parent);
      const forward = p.layout === 'H' ? dx > 0 : dy > 0;
      const back = p.layout === 'H' ? dx < 0 : dy < 0;
      if (!forward && !back) return;
      c.store.edit((d) => {
        const k = d.kids(p.id);
        const i = k.indexOf(first.id);
        const j = forward ? i + 1 : i - 1;
        if (j < 0 || j >= k.length) return;
        [k[i], k[j]] = [k[j], k[i]];
      });
      return;
    }
    c.store.edit((d) => {
      for (const id of ids) {
        if (inAutoLayout(d.doc, d.get(id)!)) continue;
        setProps(d, id, { x: d.get(id)!.x + dx, y: d.get(id)!.y + dy });
      }
    });
  };
}

/* ---------- clipboard ---------- */

interface Clip {
  kind: 'board-clip';
  roots: { nodes: BNode[]; abs: { x: number; y: number }; parent: string; srcId?: string; boardId?: string }[];
}
let memoryClip: Clip | null = null;
export const CLIP_PREFIX = 'BOARD_CLIP:';

export function buildClip(c: EditorCtx): Clip | null {
  const d = doc(c);
  const ids = docOrder(d, topmost(d, sel(c)));
  if (!ids.length) return null;
  return {
    kind: 'board-clip',
    roots: ids.map((id) => ({ nodes: cloneSubtree(d, id, '__', true), abs: absPos(d, id), parent: d.nodes[id].parent, srcId: id, boardId: d.id })),
  };
}

/** Menu copy: memory + system clipboard (so another board tab can paste it). */
function copyToClipboard(c: EditorCtx): boolean {
  // a selected connection (Figma): ⌘C copies the interaction itself, to paste onto another layer
  const rt = copiedReactionText(c);
  if (rt) {
    navigator.clipboard?.writeText(rt).catch(() => {});
    return true;
  }
  const clip = buildClip(c);
  if (!clip) return false;
  rememberClip(clip);
  navigator.clipboard?.writeText(CLIP_PREFIX + JSON.stringify(clip)).catch(() => {});
  return true;
}

/* ---------- copying an interaction (a selected connection in Prototype mode) ---------- */
export const REACTION_PREFIX = 'form-interaction:';
/** The clipboard text for the connection selected on the canvas, if one is. */
export function copiedReactionText(c: EditorCtx): string | null {
  if (!protoMode.get()) return null;
  const rid = protoUI.get().focus;
  if (!rid) return null;
  const doc = c.store.docRef.current;
  for (const id of c.store.selRef.current) {
    const r = doc.nodes[id] && reactionsOf(doc.nodes[id]).find((x) => x.id === rid);
    if (r) return REACTION_PREFIX + JSON.stringify(r);
  }
  return null;
}
/** Removes the connection selected on the canvas (the second half of ⌘X). */
export function cutCopiedReaction(c: EditorCtx) {
  const rid = protoUI.get().focus;
  if (!rid) return;
  editSel(c, (d, ids) => {
    for (const id of ids) {
      const n = d.get(id);
      if (!n || !reactionsOf(n).some((x) => x.id === rid)) continue;
      const rest = reactionsOf(n).filter((x) => x.id !== rid);
      setProps(d, id, { reactions: rest.length ? rest : undefined });
    }
  });
  protoUI.focus(null);
}
/** Pastes a copied interaction onto every selected layer, each getting its own copy; true when the text was one. */
export function pasteReactionText(c: EditorCtx, text: string | undefined): boolean {
  if (!text?.startsWith(REACTION_PREFIX)) return false;
  let r: Reaction;
  try {
    r = JSON.parse(text.slice(REACTION_PREFIX.length));
  } catch {
    return false;
  }
  if (!r || !r.trigger || !Array.isArray(r.actions)) return false;
  const ids = c.store.selRef.current;
  if (!ids.length) {
    c.toast('Select a layer to paste the interaction onto');
    return true;
  }
  let first: string | null = null;
  c.store.edit((d) => {
    for (const id of ids) {
      const n = d.get(id);
      if (!n) continue;
      const copy: Reaction = { ...r, id: Math.random().toString(36).slice(2, 10) };
      setProps(d, id, { reactions: [...reactionsOf(n), copy], link: undefined, linkMode: undefined });
      first ??= copy.id;
    }
  });
  protoUI.requestTab('prototype');
  protoUI.focus(first);
  c.toast(ids.length > 1 ? `Interaction pasted onto ${ids.length} layers` : 'Interaction pasted');
  return true;
}

export function rememberClip(clip: Clip) {
  memoryClip = clip;
  try {
    localStorage.setItem('board:clipboard', JSON.stringify(clip));
  } catch {
    /* too big for storage: memory only */
  }
}

export function readClipText(text: string | null | undefined): Clip | null {
  if (text?.startsWith(CLIP_PREFIX)) {
    try {
      return JSON.parse(text.slice(CLIP_PREFIX.length));
    } catch {
      return null;
    }
  }
  return null;
}

export function fallbackClip(): Clip | null {
  if (memoryClip) return memoryClip;
  try {
    const raw = localStorage.getItem('board:clipboard');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/** Paste: into the selected frame, or beside the originals, or the middle of the view. */
export function pasteClip(c: EditorCtx, clip: Clip, mode: 'normal' | 'over' | 'replace' | 'here', at?: { x: number; y: number }) {
  const st = c.store;
  const d0 = doc(c);
  const page = st.pageRef.current;
  const selected = sel(c).map((i) => d0.nodes[i]).filter(Boolean);
  let target = page;
  let replaceBox: Box | null = null;
  if (mode === 'replace' && selected.length) {
    replaceBox = unionBox(selected.map((s) => absBox(d0, s.id)));
    target = selected[0].parent;
  } else if (selected.length === 1 && (isFrameish(selected[0]) || selected[0].type === 'SECTION') && selected[0].type !== 'INSTANCE' && !insideInstance(d0, selected[0].id) && !clip.roots.some((r) => r.nodes[0].mainRef === undefined && false)) {
    target = selected[0].id;
  } else if (selected.length) {
    target = selected[0].parent;
  } else if (clip.roots[0] && (d0.nodes[clip.roots[0].parent] || isPageId(d0, clip.roots[0].parent)) && pageOf(d0, clip.roots[0].parent) === page) {
    target = clip.roots[0].parent;
  }
  // never paste into the very layer that was copied: Figma puts it beside it instead
  const sources = clip.roots.filter((r) => r.boardId === d0.id && r.srcId && d0.nodes[r.srcId]).map((r) => r.srcId!);
  if (sources.some((s) => s === target || isAncestor(d0, s, target))) target = d0.nodes[sources[0]].parent;
  if (target !== page && insideInstance(d0, target)) target = page;
  const bounds = unionBox(clip.roots.map((r) => ({ x: r.abs.x, y: r.abs.y, w: r.nodes[0].w, h: r.nodes[0].h })));
  const cam = st.camRef.current;
  const vp = c.viewport();
  const view = { x: -cam.x / cam.zoom, y: -cam.y / cam.zoom, w: vp.w / cam.zoom, h: vp.h / cam.zoom };
  const tAbs = d0.nodes[target] ? absPos(d0, target) : { x: 0, y: 0 };
  const tNode = d0.nodes[target];
  let dx = 0;
  let dy = 0;
  if (replaceBox) {
    dx = replaceBox.x + replaceBox.w / 2 - (bounds.x + bounds.w / 2);
    dy = replaceBox.y + replaceBox.h / 2 - (bounds.y + bounds.h / 2);
  } else if (at) {
    dx = at.x - bounds.x;
    dy = at.y - bounds.y;
  } else if (mode === 'over') {
    /* exactly where it was */
  } else if (tNode && target !== clip.roots[0]?.parent) {
    // center inside the frame
    dx = tAbs.x + tNode.w / 2 - (bounds.x + bounds.w / 2);
    dy = tAbs.y + tNode.h / 2 - (bounds.y + bounds.h / 2);
  } else {
    const visible = bounds.x < view.x + view.w && bounds.x + bounds.w > view.x && bounds.y < view.y + view.h && bounds.y + bounds.h > view.y;
    if (!visible) {
      dx = view.x + view.w / 2 - (bounds.x + bounds.w / 2);
      dy = view.y + view.h / 2 - (bounds.y + bounds.h / 2);
    }
  }
  // one id map for the whole clip, so a component and its instances stay linked across roots
  const fresh = new Map<string, string>();
  for (const r of clip.roots) for (const n of r.nodes) fresh.set(n.id, uid());
  const arriving = new Set(fresh.values());
  const out = st.edit((d) => {
    if (mode === 'replace') deleteNodes(d, selected.map((s) => s.id));
    const ids: string[] = [];
    for (const r of clip.roots) {
      // fresh ids each paste
      // a copied main component pastes as an instance of it, like Figma
      if (r.nodes[0].type === 'COMPONENT' && r.boardId === d.doc.id && r.srcId && d.get(r.srcId)?.type === 'COMPONENT' && !(target === r.srcId || isAncestor(d.doc, r.srcId, target))) {
        ids.push(createInstance(d, r.srcId, target, Math.round(r.abs.x + dx - tAbs.x), Math.round(r.abs.y + dy - tAbs.y)));
        continue;
      }
      const tmp: BoardDoc = { ...d.doc, nodes: Object.fromEntries(r.nodes.map((n) => [n.id, n])) };
      const clones = cloneSubtree(tmp, r.nodes[0].id, target, true, fresh);
      const root = clones[0];
      root.x = Math.round(r.abs.x + dx - tAbs.x);
      root.y = Math.round(r.abs.y + dy - tAbs.y);
      // an instance whose main is gone becomes a frame
      for (const n of clones) if (n.type === 'INSTANCE' && n.componentId && !d.get(n.componentId) && !arriving.has(n.componentId)) n.type = 'FRAME';
      // pasted main components become instances of the original when it's still here (Figma does the same on a second paste)
      // a pasted layer keeps its name exactly, as in Figma ("Frame 1441" stays "Frame 1441", even beside its original)
      insertClones(d, clones);
      ids.push(root.id);
    }
    return ids;
  });
  st.setSelection(out);
}

/* ---------- copy / paste properties ---------- */

let propClip: Partial<BNode> | null = null;
const PROP_KEYS: (keyof BNode)[] = ['fills', 'strokes', 'strokeWeight', 'strokeAlign', 'strokeSides', 'strokeMode', 'strokeStyle', 'strokeDashes', 'strokeCap', 'strokeJoin', 'strokeMiter', 'strokeProfile', 'strokeProfileFlip', 'strokeDynamic', 'strokeBrush', 'radius', 'radii', 'effects', 'opacity', 'fontFamily', 'fontSize', 'fontWeight', 'italic', 'lineHeight', 'letterSpacing', 'textAlign', 'textCase', 'underline', 'strike'];

/* ---------- the actions ---------- */

export const ACTIONS: Action[] = [
  // tools
  { id: 'tool.move', label: 'Move', group: 'Tools', keys: ['KeyV'], run: setTool('MOVE') },
  { id: 'tool.scale', label: 'Scale', group: 'Tools', keys: ['KeyK'], run: setTool('SCALE') },
  { id: 'tool.hand', label: 'Hand tool', group: 'Tools', keys: ['KeyH'], run: setTool('HAND') },
  { id: 'tool.frame', label: 'Frame', group: 'Tools', keys: ['KeyF', 'KeyA'], run: setTool('FRAME') },
  { id: 'tool.section', label: 'Section', group: 'Tools', keys: ['shift+KeyS'], run: setTool('SECTION') },
  { id: 'tool.slice', label: 'Slice', group: 'Tools', keys: ['KeyS'], run: setTool('SLICE') },
  {
    id: 'sec.devStatus',
    label: 'Mark as ready for dev',
    group: 'Layout',
    // Figma's section status: Ready for dev, then Completed, then back to none
    run: (c) =>
      editSel(c, (d, ids) => {
        for (const id of ids) {
          const n = d.get(id);
          if (n?.type !== 'SECTION') continue;
          d.mut(id).devStatus = !n.devStatus ? 'READY_FOR_DEV' : n.devStatus === 'READY_FOR_DEV' ? 'COMPLETED' : undefined;
        }
      }),
    enabled: (c) => sel(c).some((i) => node(c, i)?.type === 'SECTION'),
  },
  { id: 'tool.rect', label: 'Rectangle', group: 'Tools', keys: ['KeyR'], run: setTool('RECTANGLE') },
  { id: 'tool.ellipse', label: 'Ellipse', group: 'Tools', keys: ['KeyO'], run: setTool('ELLIPSE') },
  { id: 'tool.line', label: 'Line', group: 'Tools', keys: ['KeyL'], run: setTool('LINE') },
  { id: 'tool.arrow', label: 'Arrow', group: 'Tools', keys: ['shift+KeyL'], run: setTool('ARROW') },
  { id: 'tool.polygon', label: 'Polygon', group: 'Tools', run: setTool('POLYGON') },
  { id: 'tool.star', label: 'Star', group: 'Tools', run: setTool('STAR') },
  { id: 'tool.pen', label: 'Pen', group: 'Tools', keys: ['KeyP'], run: setTool('PEN') },
  { id: 'tool.pencil', label: 'Pencil', group: 'Tools', keys: ['shift+KeyP'], run: setTool('PENCIL') },
  { id: 'tool.text', label: 'Text', group: 'Tools', keys: ['KeyT'], run: setTool('TEXT') },
  { id: 'tool.image', label: 'Place image…', group: 'Tools', keys: ['mod+shift+KeyK'], run: (c) => c.ui.pickImage() },
  { id: 'tool.comment', label: 'Comment', group: 'Tools', keys: ['KeyC'], run: setTool('COMMENT') },
  { id: 'tool.eyedropper', label: 'Pick colour', group: 'Tools', keys: ['KeyI'], run: (c) => void eyedrop(c) },

  // edit
  { id: 'edit.undo', label: 'Undo', group: 'Edit', keys: ['mod+KeyZ'], run: (c) => c.store.undo() },
  { id: 'edit.redo', label: 'Redo', group: 'Edit', keys: IS_MAC ? ['mod+shift+KeyZ'] : ['mod+shift+KeyZ', 'mod+KeyY'], run: (c) => c.store.redo() },
  { id: 'edit.copy', label: 'Copy', group: 'Edit', keys: ['mod+KeyC'], run: (c) => void copyToClipboard(c), enabled: hasSel },
  {
    id: 'edit.cut',
    label: 'Cut',
    group: 'Edit',
    keys: ['mod+KeyX'],
    run: (c) => {
      if (copiedReactionText(c)) {
        copyToClipboard(c);
        cutCopiedReaction(c);
        return;
      }
      if (!copyToClipboard(c)) return;
      editSel(c, (d, ids) => (deleteNodes(d, ids), []));
    },
    enabled: hasSel,
  },
  {
    id: 'edit.paste',
    label: 'Paste',
    group: 'Edit',
    keys: ['mod+KeyV'],
    run: (c) => {
      // the menu's Paste: a copied interaction, else the Board's own clip
      void navigator.clipboard?.readText().then((t) => {
        if (pasteReactionText(c, t)) return;
        const clip = fallbackClip();
        if (clip) pasteClip(c, clip, 'normal');
      });
    },
  },
  {
    id: 'edit.pasteOver',
    label: 'Paste over selection',
    group: 'Edit',
    keys: ['mod+shift+KeyV'],
    run: (c) => {
      const clip = fallbackClip();
      if (clip) pasteClip(c, clip, 'over');
    },
  },
  {
    id: 'edit.pasteReplace',
    label: 'Paste to replace',
    group: 'Edit',
    keys: ['mod+shift+KeyR'],
    run: (c) => {
      const clip = fallbackClip();
      if (clip && hasSel(c)) pasteClip(c, clip, 'replace');
    },
    enabled: hasSel,
  },
  { id: 'edit.duplicate', label: 'Duplicate', group: 'Edit', keys: ['mod+KeyD'], run: (c) => editSel(c, (d, ids) => duplicate(d, ids)), enabled: hasSel },
  { id: 'edit.delete', label: 'Delete', group: 'Edit', keys: ['Backspace', 'Delete'], run: (c) => editSel(c, (d, ids) => (deleteNodes(d, ids), [])), enabled: hasSel },
  {
    id: 'edit.copyProps',
    label: 'Copy properties',
    group: 'Edit',
    keys: ['mod+alt+KeyC'],
    run: (c) => {
      const n = node(c, sel(c)[0]);
      if (!n) return;
      propClip = Object.fromEntries(PROP_KEYS.filter((k) => n[k] !== undefined).map((k) => [k, JSON.parse(JSON.stringify(n[k]))])) as Partial<BNode>;
      c.toast('Properties copied');
    },
    enabled: hasSel,
  },
  {
    id: 'edit.pasteProps',
    label: 'Paste properties',
    group: 'Edit',
    keys: ['mod+alt+KeyV'],
    run: (c) => {
      if (!propClip) return;
      const clip = propClip;
      editSel(c, (d, ids) => {
        for (const id of ids) {
          const n = d.get(id)!;
          const patch = { ...clip };
          if (n.type !== 'TEXT') for (const k of ['fontFamily', 'fontSize', 'fontWeight', 'italic', 'lineHeight', 'letterSpacing', 'textAlign', 'textCase', 'underline', 'strike'] as const) delete patch[k];
          setProps(d, id, patch);
        }
      });
    },
    enabled: hasSel,
  },
  {
    id: 'edit.copyFigma',
    label: 'Copy for Figma',
    group: 'Edit',
    keys: ['mod+alt+shift+KeyC'],
    run: async (c) => {
      const id = sel(c)[0];
      if (!id) return;
      const { boardToFigma } = await import('./toFigma');
      const { copyFigmaPayload } = await import('../lib/copy');
      await copyFigmaPayload(boardToFigma(doc(c), id));
      c.toast('Copied — paste into Figma with ⌘V');
    },
    enabled: hasSel,
  },
  {
    id: 'edit.copyPng',
    label: 'Copy as PNG',
    group: 'Edit',
    keys: ['mod+shift+KeyC'],
    run: async (c) => {
      const id = sel(c)[0];
      if (!id) return;
      const { copyPng } = await import('./exporter');
      try {
        await copyPng(doc(c), id);
        c.toast('Copied as PNG');
      } catch (e) {
        c.toast((e as Error).message);
      }
    },
    enabled: hasSel,
  },
  { id: 'edit.export', label: 'Export…', group: 'Edit', keys: ['mod+shift+KeyE'], run: (c) => c.ui.exportSelection(), enabled: hasSel },

  // selection
  {
    id: 'sel.all',
    label: 'Select all',
    group: 'Selection',
    keys: ['mod+KeyA'],
    run: (c) => {
      const d = doc(c);
      const first = sel(c)[0];
      const parent = first ? d.nodes[first].parent : c.store.pageRef.current;
      c.store.setSelection(childrenOf(d, parent).filter((i) => d.nodes[i].visible && !d.nodes[i].locked));
    },
  },
  {
    id: 'sel.inverse',
    label: 'Select inverse',
    group: 'Selection',
    keys: ['mod+shift+KeyA'],
    run: (c) => {
      const d = doc(c);
      const first = sel(c)[0];
      const parent = first ? d.nodes[first].parent : c.store.pageRef.current;
      const s = new Set(sel(c));
      c.store.setSelection(childrenOf(d, parent).filter((i) => !s.has(i) && d.nodes[i].visible && !d.nodes[i].locked));
    },
  },
  {
    id: 'sel.matching',
    label: 'Select matching layers',
    group: 'Selection',
    keys: ['mod+alt+KeyA'],
    run: (c) => c.store.setSelection(matchingLayers(doc(c), c.store.pageRef.current, sel(c))),
    enabled: hasSel,
  },
  {
    id: 'sel.children',
    label: 'Select children',
    group: 'Selection',
    keys: ['Enter'],
    run: (c) => {
      const ids = sel(c);
      if (ids.length === 1 && node(c, ids[0])?.type === 'TEXT') {
        c.store.begin();
        c.store.setEditingText(ids[0]);
        return;
      }
      // an image layer with nothing inside: Enter crops its image (Figma's image edit mode)
      if (ids.length === 1 && !node(c, ids[0])?.children.length && enterCrop(c.store, ids[0])) return;
      const kids = ids.flatMap((i) => node(c, i)?.children ?? []);
      if (kids.length) c.store.setSelection(kids);
    },
  },
  {
    id: 'sel.parent',
    label: 'Select parent',
    group: 'Selection',
    keys: ['shift+Enter', 'Backslash'],
    run: (c) => {
      const ps = [...new Set(sel(c).map((i) => node(c, i)?.parent))].filter((p) => p && doc(c).nodes[p]);
      if (ps.length) c.store.setSelection(ps as string[]);
    },
  },
  {
    id: 'sel.next',
    label: 'Select next sibling',
    group: 'Selection',
    keys: ['Tab'],
    run: (c) => siblingStep(c, 1),
  },
  {
    id: 'sel.prev',
    label: 'Select previous sibling',
    group: 'Selection',
    keys: ['shift+Tab'],
    run: (c) => siblingStep(c, -1),
  },
  {
    id: 'sel.escape',
    label: 'Deselect / select parent',
    group: 'Selection',
    keys: ['Escape'],
    hidden: true,
    run: (c) => {
      if (c.store.tool !== 'MOVE') {
        c.store.setTool('MOVE');
        return;
      }
      const ps = [...new Set(sel(c).map((i) => node(c, i)?.parent))].filter((p) => p && doc(c).nodes[p]);
      c.store.setSelection(ps.length ? (ps as string[]) : []);
    },
  },

  // arrange
  { id: 'arr.group', label: 'Group selection', group: 'Arrange', keys: ['mod+KeyG'], run: (c) => editSel(c, (d, ids) => [wrap(d, ids, 'GROUP')].filter(Boolean) as string[]), enabled: hasSel },
  { id: 'arr.ungroup', label: 'Ungroup', group: 'Arrange', keys: ['mod+shift+KeyG', 'mod+Backspace'], run: (c) => editSel(c, (d, ids) => ungroup(d, ids)), enabled: (c) => sel(c).some((i) => isContainer(node(c, i)) && node(c, i).type !== 'INSTANCE') },
  { id: 'arr.frame', label: 'Frame selection', group: 'Arrange', keys: ['mod+alt+KeyG'], run: (c) => editSel(c, (d, ids) => [wrap(d, ids, 'FRAME')].filter(Boolean) as string[]), enabled: hasSel },
  { id: 'arr.section', label: 'Wrap in section', group: 'Arrange', run: (c) => editSel(c, (d, ids) => [wrap(d, ids, 'SECTION')].filter(Boolean) as string[]), enabled: (c) => sel(c).every((i) => isPageId(doc(c), node(c, i).parent) || node(c, node(c, i).parent)?.type === 'SECTION') && hasSel(c) },
  {
    id: 'arr.toGroup',
    label: 'Convert frame to group',
    group: 'Arrange',
    run: (c) =>
      editSel(c, (d, ids) =>
        ids.flatMap((id) => {
          const n = d.get(id);
          if (n?.type !== 'FRAME' || !n.children.length) return [id];
          const name = n.name;
          const kids = ungroup(d, [id]);
          const g = wrap(d, kids, 'GROUP');
          if (g) d.mut(g).name = name;
          return g ? [g] : kids;
        }),
      ),
    enabled: (c) => sel(c).some((i) => node(c, i).type === 'FRAME'),
  },
  {
    id: 'arr.toFrame',
    label: 'Convert group to frame',
    group: 'Arrange',
    run: (c) =>
      editSel(c, (d, ids) =>
        ids.map((id) => {
          const n = d.get(id);
          if (n?.type !== 'GROUP') return id;
          const name = n.name;
          const f = wrap(d, [id], 'FRAME')!;
          ungroup(d, [id]);
          d.mut(f).name = name;
          return f;
        }),
      ),
    enabled: (c) => sel(c).some((i) => node(c, i).type === 'GROUP'),
  },
  {
    id: 'edit.copyCss',
    label: 'Copy CSS',
    group: 'Edit',
    run: async (c) => {
      const n = node(c, sel(c)[0]);
      if (!n) return;
      await navigator.clipboard?.writeText(cssFor(n)).catch(() => {});
      c.toast('CSS copied');
    },
    enabled: hasSel,
  },
  { id: 'arr.front', label: 'Bring to front', group: 'Arrange', keys: ['mod+alt+BracketRight'], run: (c) => editSel(c, (d, ids) => zorder(d, ids, 'front')), enabled: hasSel },
  { id: 'arr.forward', label: 'Bring forward', group: 'Arrange', keys: ['mod+BracketRight'], run: (c) => editSel(c, (d, ids) => zorder(d, ids, 'forward')), enabled: hasSel },
  { id: 'arr.backward', label: 'Send backward', group: 'Arrange', keys: ['mod+BracketLeft'], run: (c) => editSel(c, (d, ids) => zorder(d, ids, 'backward')), enabled: hasSel },
  { id: 'arr.back', label: 'Send to back', group: 'Arrange', keys: ['mod+alt+BracketLeft'], run: (c) => editSel(c, (d, ids) => zorder(d, ids, 'back')), enabled: hasSel },
  { id: 'arr.flipH', label: 'Flip horizontal', group: 'Arrange', keys: ['shift+KeyH'], run: (c) => editSel(c, (d, ids) => ids.forEach((i) => setProps(d, i, { flipX: !d.get(i)!.flipX }))), enabled: hasSel },
  { id: 'arr.flipV', label: 'Flip vertical', group: 'Arrange', keys: ['shift+KeyV'], run: (c) => editSel(c, (d, ids) => ids.forEach((i) => setProps(d, i, { flipY: !d.get(i)!.flipY }))), enabled: hasSel },
  { id: 'arr.alignLeft', label: 'Align left', group: 'Arrange', keys: ['alt+KeyA'], run: (c) => editSel(c, (d, ids) => align(d, ids, 'left')), enabled: hasSel },
  { id: 'arr.alignHC', label: 'Align horizontal centers', group: 'Arrange', keys: ['alt+KeyH'], run: (c) => editSel(c, (d, ids) => align(d, ids, 'hcenter')), enabled: hasSel },
  { id: 'arr.alignRight', label: 'Align right', group: 'Arrange', keys: ['alt+KeyD'], run: (c) => editSel(c, (d, ids) => align(d, ids, 'right')), enabled: hasSel },
  { id: 'arr.alignTop', label: 'Align top', group: 'Arrange', keys: ['alt+KeyW'], run: (c) => editSel(c, (d, ids) => align(d, ids, 'top')), enabled: hasSel },
  { id: 'arr.alignVC', label: 'Align vertical centers', group: 'Arrange', keys: ['alt+KeyV'], run: (c) => editSel(c, (d, ids) => align(d, ids, 'vcenter')), enabled: hasSel },
  { id: 'arr.alignBottom', label: 'Align bottom', group: 'Arrange', keys: ['alt+KeyS'], run: (c) => editSel(c, (d, ids) => align(d, ids, 'bottom')), enabled: hasSel },
  { id: 'arr.distH', label: 'Distribute horizontal spacing', group: 'Arrange', keys: ['ctrl+alt+KeyH'], run: (c) => editSel(c, (d, ids) => distribute(d, ids, 'h')), enabled: (c) => sel(c).length > 2 },
  { id: 'arr.distV', label: 'Distribute vertical spacing', group: 'Arrange', keys: ['ctrl+alt+KeyV'], run: (c) => editSel(c, (d, ids) => distribute(d, ids, 'v')), enabled: (c) => sel(c).length > 2 },
  {
    id: 'arr.tidy',
    label: 'Tidy up',
    group: 'Arrange',
    keys: ['ctrl+alt+KeyT'],
    run: (c) =>
      editSel(c, (d, ids) => {
        const list = topmost(d.doc, ids).filter((i) => !inAutoLayout(d.doc, d.get(i)!));
        if (list.length < 2) return;
        const b = unionBox(list.map((i) => absBox(d.doc, i)));
        const horizontal = b.w >= b.h;
        const sorted = [...list].sort((a, z) => (horizontal ? d.get(a)!.x - d.get(z)!.x : d.get(a)!.y - d.get(z)!.y));
        const gap = 20;
        let cur = horizontal ? d.get(sorted[0])!.x : d.get(sorted[0])!.y;
        const line = horizontal ? Math.min(...sorted.map((i) => d.get(i)!.y)) : Math.min(...sorted.map((i) => d.get(i)!.x));
        for (const i of sorted) {
          const n = d.mut(i);
          if (horizontal) {
            n.x = cur;
            n.y = line;
            cur += n.w + gap;
          } else {
            n.y = cur;
            n.x = line;
            cur += n.h + gap;
          }
        }
      }),
    enabled: (c) => sel(c).length > 1,
  },
  { id: 'arr.up', label: 'Nudge up', group: 'Arrange', keys: ['ArrowUp'], hidden: true, run: nudge(0, -1) },
  { id: 'arr.down', label: 'Nudge down', group: 'Arrange', keys: ['ArrowDown'], hidden: true, run: nudge(0, 1) },
  { id: 'arr.left', label: 'Nudge left', group: 'Arrange', keys: ['ArrowLeft'], hidden: true, run: nudge(-1, 0) },
  { id: 'arr.right', label: 'Nudge right', group: 'Arrange', keys: ['ArrowRight'], hidden: true, run: nudge(1, 0) },
  { id: 'arr.up10', label: 'Big nudge up', group: 'Arrange', keys: ['shift+ArrowUp'], hidden: true, run: nudge(0, -10, true) },
  { id: 'arr.down10', label: 'Big nudge down', group: 'Arrange', keys: ['shift+ArrowDown'], hidden: true, run: nudge(0, 10, true) },
  { id: 'arr.left10', label: 'Big nudge left', group: 'Arrange', keys: ['shift+ArrowLeft'], hidden: true, run: nudge(-10, 0, true) },
  { id: 'arr.right10', label: 'Big nudge right', group: 'Arrange', keys: ['shift+ArrowRight'], hidden: true, run: nudge(10, 0, true) },

  // layout
  { id: 'lay.auto', label: 'Add auto layout', group: 'Layout', keys: ['shift+KeyA'], run: (c) => editSel(c, (d, ids) => addAutoLayout(d, ids)), enabled: hasSel },
  { id: 'lay.fit', label: 'Resize to fit', group: 'Layout', keys: ['mod+alt+shift+KeyR'], run: (c) => editSel(c, (d, ids) => resizeToFit(d, ids)), enabled: (c) => sel(c).some((i) => (isFrameish(node(c, i)) || node(c, i)?.type === 'SECTION') && node(c, i).children.length > 0) },
  {
    id: 'lay.swap',
    label: 'Swap fill and stroke',
    group: 'Layout',
    keys: ['shift+KeyX'],
    run: (c) => editSel(c, (d, ids) => ids.forEach((i) => { const n = d.get(i)!; setProps(d, i, { fills: n.strokes, strokes: n.fills }); })),
    enabled: hasSel,
  },
  {
    id: 'lay.rotate90',
    label: 'Rotate 90°',
    group: 'Layout',
    run: (c) => editSel(c, (d, ids) => ids.forEach((i) => setProps(d, i, { rotation: ((((d.get(i)!.rotation + 90) + 180) % 360) + 360) % 360 - 180 }))),
    enabled: hasSel,
  },
  { id: 'lay.remove', label: 'Remove auto layout', group: 'Layout', keys: ['alt+shift+KeyA'], run: (c) => editSel(c, (d, ids) => removeAutoLayout(d, ids)), enabled: (c) => sel(c).some((i) => node(c, i).layout !== 'NONE') },
  { id: 'lay.hide', label: 'Show / hide selection', group: 'Layout', keys: ['mod+shift+KeyH'], run: (c) => editSel(c, (d, ids) => ids.forEach((i) => setProps(d, i, { visible: !d.get(i)!.visible }))), enabled: hasSel },
  { id: 'lay.lock', label: 'Lock / unlock selection', group: 'Layout', keys: ['mod+shift+KeyL'], run: (c) => editSel(c, (d, ids) => ids.forEach((i) => (d.mut(i).locked = !d.get(i)!.locked))), enabled: hasSel },
  { id: 'lay.rename', label: 'Rename', group: 'Layout', keys: ['mod+KeyR'], run: (c) => sel(c)[0] && c.ui.rename(sel(c)[0]), enabled: hasSel },
  { id: 'lay.mask', label: 'Use as mask', group: 'Layout', keys: ['mod+ctrl+KeyM'], run: (c) => editSel(c, (d, ids) => useAsMask(d, ids)), enabled: hasSel },
  // prototype, as Figma's right-click menu and ⇧E offer them
  { id: 'view.prototype', label: 'Prototype tab and connections', group: 'View', keys: ['shift+KeyE'], run: () => protoUI.toggleTab() },
  {
    id: 'proto.flow',
    label: 'Add / remove flow starting point',
    group: 'View',
    run: (c) =>
      editSel(c, (d, ids) => {
        const count = Object.values(d.doc.nodes).filter((n) => n.flow).length;
        ids.forEach((i, k) => {
          const n = d.get(i);
          if (n) setProps(d, i, { flow: n.flow ? undefined : `Flow ${count + k + 1}` });
        });
      }),
    enabled: hasSel,
  },
  { id: 'proto.clear', label: 'Remove interactions', group: 'View', run: (c) => editSel(c, (d, ids) => ids.forEach((i) => setProps(d, i, { reactions: undefined, link: undefined, linkMode: undefined }))), enabled: (c) => c.store.selRef.current.some((i) => (c.store.docRef.current.nodes[i]?.reactions?.length ?? 0) > 0 || !!c.store.docRef.current.nodes[i]?.link) },

  // components
  { id: 'cmp.create', label: 'Create component', group: 'Components', keys: ['mod+alt+KeyK'], run: (c) => editSel(c, (d, ids) => createComponent(d, ids)), enabled: hasSel },
  { id: 'cmp.createMany', label: 'Create multiple components', group: 'Components', run: (c) => editSel(c, (d, ids) => createComponent(d, ids, true)), enabled: (c) => sel(c).length > 1 },
  {
    id: 'cmp.set',
    label: 'Create component set',
    group: 'Components',
    run: (c) =>
      editSel(c, (d, ids) => {
        const comps = createComponent(d, ids, true);
        const set = comps.length ? combineAsVariants(d, comps) : null; // Figma: one layer makes a set with one variant
        return set ? [set] : comps;
      }),
    enabled: (c) => sel(c).length > 0 && sel(c).every((i) => node(c, i).type === 'FRAME' || node(c, i).type === 'COMPONENT'),
  },
  { id: 'cmp.detach', label: 'Detach instance', group: 'Components', keys: ['mod+alt+KeyB'], run: (c) => editSel(c, (d, ids) => detachInstance(d, ids)), enabled: (c) => sel(c).some((i) => node(c, i).type === 'INSTANCE') },
  { id: 'cmp.reset', label: 'Reset all changes', group: 'Components', run: (c) => editSel(c, (d, ids) => resetInstance(d, ids)), enabled: (c) => sel(c).some((i) => !!node(c, i).overrides?.length || node(c, i).type === 'INSTANCE') },
  {
    id: 'cmp.resetName',
    label: 'Reset name',
    group: 'Components',
    run: (c) =>
      editSel(c, (d, ids) => {
        // an instance is named after its set (or main) again
        for (const id of ids) {
          const n = d.get(id);
          const main = n?.type === 'INSTANCE' && n.componentId ? d.get(n.componentId) : null;
          if (!n || !main) continue;
          const set = d.get(main.parent)?.type === 'COMPONENT_SET' ? d.get(main.parent) : null;
          d.mut(id).name = set ? set.name : main.name;
        }
        return ids;
      }),
    enabled: (c) => sel(c).some((i) => node(c, i).type === 'INSTANCE'),
  },
  {
    id: 'cmp.main',
    label: 'Go to main component',
    group: 'Components',
    run: (c) => {
      const n = node(c, sel(c)[0]);
      const main = n?.type === 'INSTANCE' ? n.componentId : n?.mainRef ? ancestors(doc(c), n.id).map((a) => node(c, a)).find((a) => a.type === 'INSTANCE')?.componentId : undefined;
      if (!main || !node(c, main)) return c.toast('Main component not found');
      const p = pageOf(doc(c), main);
      if (p !== c.store.pageRef.current) c.store.setPageId(p);
      c.store.setSelection([main]);
      setTimeout(() => fitBox(c, absBox(doc(c), main), 1), 0);
    },
    enabled: (c) => sel(c).length === 1 && (node(c, sel(c)[0]).type === 'INSTANCE' || !!node(c, sel(c)[0]).mainRef),
  },
  { id: 'cmp.variants', label: 'Combine as variants', group: 'Components', run: (c) => editSel(c, (d, ids) => [combineAsVariants(d, ids)].filter(Boolean) as string[]), enabled: (c) => sel(c).length > 0 && sel(c).every((i) => node(c, i).type === 'COMPONENT') },
  {
    id: 'cmp.addVariant',
    label: 'Add variant',
    group: 'Components',
    // Figma: on a set or one of its variants a new variant joins the set; on a standalone main the main becomes a set
    // (its own name, Default + Variant2); the new variant is selected with its value ready to type
    run: (c) => {
      editSel(c, (d, ids) => {
        const n = d.get(ids[0]);
        if (!n) return;
        if (n.type === 'COMPONENT_SET') return [addVariant(d, n.id)].filter(Boolean) as string[];
        if (n.type === 'COMPONENT' && d.get(n.parent)?.type === 'COMPONENT_SET') return [addVariant(d, n.parent)].filter(Boolean) as string[];
        if (n.type === 'COMPONENT') return [addFirstVariant(d, n.id)].filter(Boolean) as string[];
      });
      setTimeout(() => {
        const el = document.querySelector<HTMLInputElement>('[data-variant-value]');
        el?.focus();
        el?.select();
      }, 80);
    },
    enabled: (c) => ['COMPONENT_SET', 'COMPONENT'].includes(node(c, sel(c)[0])?.type ?? '') && !node(c, sel(c)[0])?.mainRef,
  },
  {
    id: 'cmp.instance',
    label: 'Create instance',
    group: 'Components',
    run: (c) => {
      const comp = node(c, sel(c)[0]);
      if (comp?.type !== 'COMPONENT') return;
      const b = absBox(doc(c), comp.id);
      const id = c.store.edit((d) => createInstance(d, comp.id, c.store.pageRef.current, b.x + b.w + 40, b.y));
      c.store.setSelection([id]);
    },
    enabled: (c) => node(c, sel(c)[0])?.type === 'COMPONENT',
  },

  // text
  { id: 'txt.bold', label: 'Bold', group: 'Text', keys: ['mod+KeyB'], run: (c) => textToggle(c, (n) => ({ fontWeight: (n.fontWeight ?? 400) >= 600 ? 400 : 700 })) },
  { id: 'txt.italic', label: 'Italic', group: 'Text', keys: ['mod+KeyI'], run: (c) => textToggle(c, (n) => ({ italic: !n.italic })) },
  { id: 'txt.underline', label: 'Underline', group: 'Text', keys: ['mod+KeyU'], run: (c) => textToggle(c, (n) => ({ underline: !n.underline })) },
  { id: 'txt.strike', label: 'Strikethrough', group: 'Text', keys: ['mod+shift+KeyX'], run: (c) => textToggle(c, (n) => ({ strike: !n.strike })) },
  { id: 'txt.alignL', label: 'Text align left', group: 'Text', keys: ['mod+alt+KeyL'], run: (c) => textToggle(c, () => ({ textAlign: 'LEFT' })) },
  { id: 'txt.alignC', label: 'Text align center', group: 'Text', keys: ['mod+alt+KeyT'], run: (c) => textToggle(c, () => ({ textAlign: 'CENTER' })) },
  { id: 'txt.alignR', label: 'Text align right', group: 'Text', keys: ['mod+alt+KeyR'], run: (c) => textToggle(c, () => ({ textAlign: 'RIGHT' })) },
  { id: 'txt.alignJ', label: 'Text justify', group: 'Text', keys: ['mod+alt+KeyJ'], run: (c) => textToggle(c, () => ({ textAlign: 'JUSTIFY' })) },
  { id: 'txt.bigger', label: 'Increase font size', group: 'Text', keys: ['mod+shift+Period'], run: (c) => textToggle(c, (n) => ({ fontSize: (n.fontSize ?? 16) + 1 })) },
  { id: 'txt.smaller', label: 'Decrease font size', group: 'Text', keys: ['mod+shift+Comma'], run: (c) => textToggle(c, (n) => ({ fontSize: Math.max(1, (n.fontSize ?? 16) - 1) })) },
  { id: 'txt.lhUp', label: 'Increase line height', group: 'Text', keys: ['alt+shift+Period'], run: (c) => textToggle(c, (n) => ({ lineHeight: Math.round((n.lineHeight ?? (n.fontSize ?? 16) * 1.2) + 1) })) },
  { id: 'txt.lhDown', label: 'Decrease line height', group: 'Text', keys: ['alt+shift+Comma'], run: (c) => textToggle(c, (n) => ({ lineHeight: Math.max(1, Math.round((n.lineHeight ?? (n.fontSize ?? 16) * 1.2) - 1)) })) },
  { id: 'txt.lsUp', label: 'Increase letter spacing', group: 'Text', keys: ['alt+Period'], run: (c) => textToggle(c, (n) => ({ letterSpacing: (n.letterSpacing ?? 0) + 1 })) },
  { id: 'txt.lsDown', label: 'Decrease letter spacing', group: 'Text', keys: ['alt+Comma'], run: (c) => textToggle(c, (n) => ({ letterSpacing: (n.letterSpacing ?? 0) - 1 })) },

  // view & zoom
  { id: 'view.zoomIn', label: 'Zoom in', group: 'Zoom', keys: ['Equal', 'mod+Equal', 'shift+Equal'], run: (c) => zoomAt(c, c.store.camRef.current.zoom * 2) },
  { id: 'view.zoomOut', label: 'Zoom out', group: 'Zoom', keys: ['Minus', 'mod+Minus'], run: (c) => zoomAt(c, c.store.camRef.current.zoom / 2) },
  { id: 'view.zoom100', label: 'Zoom to 100%', group: 'Zoom', keys: ['shift+Digit0', 'mod+Digit0'], run: (c) => zoomAt(c, 1) },
  { id: 'view.zoomFit', label: 'Zoom to fit', group: 'Zoom', keys: ['shift+Digit1'], run: (c) => fitBox(c, pageBounds(doc(c), c.store.pageRef.current), 64) },
  { id: 'view.zoomSel', label: 'Zoom to selection', group: 'Zoom', keys: ['shift+Digit2'], run: (c) => hasSel(c) && fitBox(c, unionBox(sel(c).map((i) => absBox(doc(c), i))), 64), enabled: hasSel },
  { id: 'view.nextFrame', label: 'Next frame', group: 'Zoom', keys: ['KeyN'], run: (c) => frameStep(c, 1) },
  { id: 'view.prevFrame', label: 'Previous frame', group: 'Zoom', keys: ['shift+KeyN'], run: (c) => frameStep(c, -1) },
  { id: 'view.nextPage', label: 'Next page', group: 'View', keys: ['PageDown'], run: (c) => pageStep(c, 1) },
  { id: 'view.prevPage', label: 'Previous page', group: 'View', keys: ['PageUp'], run: (c) => pageStep(c, -1) },
  { id: 'view.rulers', label: 'Rulers', group: 'View', keys: ['shift+KeyR'], run: toggleView('rulers', 'Rulers') },
  { id: 'view.pixelGrid', label: 'Pixel grid', group: 'View', keys: ['shift+Quote'], run: toggleView('pixelGrid', 'Pixel grid') },
  { id: 'view.outlines', label: 'Outlines', group: 'View', keys: IS_MAC ? ['mod+KeyY'] : ['ctrl+shift+Digit3'], run: toggleView('outlines', 'Outlines') },
  { id: 'view.guides', label: 'Layout guides', group: 'View', keys: ['shift+KeyG', 'ctrl+KeyG'], run: toggleView('guides', 'Layout guides') },
  { id: 'view.comments', label: 'Show comments', group: 'View', keys: ['shift+KeyC'], run: toggleView('comments', 'Comments') },
  { id: 'view.layers', label: 'Show layers', group: 'View', keys: ['alt+Digit1'], run: (c) => c.store.setView({ leftTab: 'layers' }) },
  {
    id: 'view.assets',
    label: 'Show assets',
    group: 'View',
    keys: ['alt+Digit2', 'alt+KeyI'],
    run: (c) => c.store.setView({ leftTab: 'assets' }),
  },
  {
    // Figma's ⇧I: search the components in this file
    id: 'view.insertComponent',
    label: 'Find components',
    group: 'View',
    keys: ['shift+KeyI'],
    run: (c) => {
      c.store.setView({ leftTab: 'assets' });
      setTimeout(() => document.querySelector<HTMLInputElement>('[data-assets-search]')?.focus(), 30);
    },
  },
  { id: 'view.playbook', label: 'Show Playbook', group: 'View', keys: ['alt+Digit3'], run: (c) => c.store.setView({ leftTab: 'playbook' }) },
  { id: 'view.history', label: 'Show history & snapshots', group: 'View', keys: ['alt+Digit4'], run: (c) => c.store.setView({ leftTab: 'history' }) },
  { id: 'view.system', label: 'Open variables', group: 'View', keys: ['alt+Digit5'], run: () => void window.dispatchEvent(new CustomEvent('board:variables')) },
  { id: 'view.collapse', label: 'Collapse layers', group: 'View', keys: ['alt+KeyL'], run: (c) => c.store.setView((v) => ({ collapseTick: v.collapseTick + 1, leftTab: 'layers' })) },
  {
    id: 'view.gridSnap',
    label: 'Snap to spacing grid',
    group: 'View',
    keys: ['mod+shift+Quote'],
    run: (c) => {
      const g = c.store.docRef.current.grid ?? { base: 4 as const, snap: true };
      c.store.edit((d) => (d.doc.grid = { ...g, snap: !g.snap }));
      c.toast(`Snap to ${g.base}px grid ${g.snap ? 'off' : 'on'}`);
    },
  },
  {
    id: 'lay.autoName',
    label: 'Auto-name layers',
    group: 'Layout',
    keys: ['mod+alt+KeyN'],
    run: (c) => {
      // the selection (and everything inside it), or the whole page when nothing is selected
      const d0 = doc(c);
      const roots = sel(c).length ? sel(c) : childrenOf(d0, c.store.pageRef.current);
      const all = [...new Set(roots.flatMap((r) => [r, ...descendants(d0, r)]))].filter((i) => !d0.nodes[i].mainRef);
      let count = 0;
      // the same renames the Check tab suggests: unnamed layers, duplicates, bars that moved
      const scope = new Set(all);
      const renames = lint(d0, c.store.pageRef.current).filter((i) => i.rename && scope.has(i.id));
      c.store.edit((d) => {
        for (const i of renames) {
          const n = d.get(i.id);
          // unique as we go, so four cards become Card, Card 2, Card 3, Card 4
          const name = n ? uniqueAmong(d.doc, n.parent, i.rename!, i.id) : '';
          if (n && n.name !== name) {
            d.mut(i.id).name = name;
            count++;
          }
        }
        for (const id of all) {
          const n = d.get(id)!;
          if (n.type === 'TEXT' && n.name === 'Text' && n.text) {
            d.mut(id).name = suggestName(d.doc, id);
            count++;
          }
        }
      });
      c.toast(count ? `Renamed ${count} layer${count === 1 ? '' : 's'}` : 'Every layer already has a name');
    },
  },
  { id: 'view.find', label: 'Find & replace', group: 'View', keys: ['mod+KeyF'], run: (c) => c.ui.toggleFind() },
  {
    id: 'file.snapshot',
    label: 'Save snapshot',
    group: 'View',
    keys: ['mod+alt+KeyS'],
    run: async (c) => {
      const { snapApi } = await import('./History');
      const at = new Date().toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
      const meta = await snapApi.save(c.store.docRef.current, `Snapshot · ${at}`);
      c.toast(meta ? 'Snapshot saved — see History (⌥4)' : 'Couldn’t save the snapshot');
    },
  },
  { id: 'tool.dark', label: 'Make dark version', group: 'Tools', run: (c) => void import('./Tools').then((t) => t.runDark(c, sel(c))), enabled: (c) => sel(c).some((i) => isFrameish(node(c, i))) },
  { id: 'tool.breakpoints', label: 'Preview breakpoints', group: 'Tools', run: (c) => void import('./Tools').then((t) => t.openTool('breakpoints', sel(c)[0])), enabled: (c) => sel(c).length === 1 && isFrameish(node(c, sel(c)[0])) },
  { id: 'tool.code', label: 'Export code (HTML / React)', group: 'Tools', run: (c) => void import('./Tools').then((t) => t.openTool('code', sel(c)[0])), enabled: (c) => sel(c).length === 1 },
  { id: 'tool.critique', label: 'Critique with Studio', group: 'Tools', run: (c) => void import('./Tools').then((t) => t.openTool('critique', sel(c)[0])), enabled: (c) => sel(c).length === 1 },
  { id: 'view.ui', label: 'Show / hide UI', group: 'View', keys: ['mod+Backslash', 'mod+Period'], run: (c) => c.ui.toggleUI() },
  { id: 'view.quick', label: 'Actions…', group: 'View', keys: ['mod+KeyK', 'mod+Slash'], run: (c) => c.ui.toggleQuick() },
  { id: 'view.shortcuts', label: 'Keyboard shortcuts', group: 'View', keys: ['ctrl+shift+Slash', 'shift+Slash'], run: (c) => c.ui.toggleShortcuts() },
  { id: 'view.present', label: 'Present', group: 'View', keys: ['mod+alt+Enter'], run: (c) => c.ui.present() },
  { id: 'view.preview', label: 'Preview', group: 'View', keys: ['shift+Space'], run: (c) => c.ui.preview() },
  { id: 'view.save', label: 'Save', group: 'View', keys: ['mod+KeyS'], run: (c) => (void c.store.flush(), c.toast('Saved')) },

  // opacity 1..0
  ...Array.from({ length: 10 }, (_, i) => ({
    id: `op.${i}`,
    label: `Opacity ${i === 0 ? 100 : i * 10}%`,
    group: 'Shape' as const,
    keys: [`Digit${i}`],
    hidden: true,
    run: (c: EditorCtx) => setOpacityKey(c, i),
  })),
];

/** Dev-style CSS for one layer, the way Figma's code panel writes it. */
function cssFor(n: BNode): string {
  const px = (v: number) => `${Math.round(v * 100) / 100}px`;
  const out: string[] = [`/* ${n.name} */`];
  out.push(`width: ${n.sizeH === 'HUG' ? 'fit-content' : n.sizeH === 'FILL' ? '100%' : px(n.w)};`);
  if (n.type !== 'LINE' && n.type !== 'ARROW') out.push(`height: ${n.sizeV === 'HUG' ? 'fit-content' : n.sizeV === 'FILL' ? '100%' : px(n.h)};`);
  if (n.layout === 'H' || n.layout === 'V') {
    out.push('display: flex;', `flex-direction: ${n.layout === 'H' ? 'row' : 'column'};`);
    if (n.wrap) out.push('flex-wrap: wrap;');
    const map = { MIN: 'flex-start', CENTER: 'center', MAX: 'flex-end', SPACE_BETWEEN: 'space-between', BASELINE: 'baseline' } as const;
    out.push(`justify-content: ${map[n.mainAlign]};`, `align-items: ${map[n.crossAlign]};`);
    if (n.mainAlign !== 'SPACE_BETWEEN') out.push(`gap: ${px(n.gap)};`);
  }
  if (n.layout === 'GRID') out.push('display: grid;', `grid-template-columns: repeat(${n.gridCols ?? 2}, 1fr);`, `gap: ${px(n.rowGap ?? n.gap)} ${px(n.gap)};`);
  if (n.pad.some(Boolean)) out.push(`padding: ${n.pad.map(px).join(' ')};`);
  const fill = n.fills.filter((f) => f.visible && f.type === 'SOLID').slice(-1)[0];
  if (fill) out.push(`${n.type === 'TEXT' ? 'color' : 'background'}: ${fill.color}${fill.opacity < 1 ? Math.round(fill.opacity * 255).toString(16).padStart(2, '0') : ''};`);
  if (n.radius || n.radii) out.push(`border-radius: ${n.radii ? n.radii.map(px).join(' ') : px(n.radius)};`);
  const st = n.strokes.filter((f) => f.visible).slice(-1)[0];
  if (st) out.push(`border: ${px(n.strokeWeight)} solid ${st.color};`);
  if (n.opacity !== 1) out.push(`opacity: ${n.opacity};`);
  if (n.rotation) out.push(`transform: rotate(${n.rotation}deg);`);
  const sh = n.effects.filter((e) => e.visible && e.type.includes('SHADOW')).map((e) => `${e.type === 'INNER_SHADOW' ? 'inset ' : ''}${px(e.x)} ${px(e.y)} ${px(e.blur)} ${px(e.spread)} ${e.color}${Math.round(e.opacity * 255).toString(16).padStart(2, '0')}`);
  if (sh.length) out.push(`box-shadow: ${sh.join(', ')};`);
  if (n.type === 'TEXT') {
    out.push(`font-family: '${n.fontFamily ?? 'Inter'}';`, `font-size: ${px(n.fontSize ?? 16)};`, `font-weight: ${n.fontWeight ?? 400};`);
    out.push(`line-height: ${n.lineHeight ? px(n.lineHeight) : 'normal'};`);
    if (n.letterSpacing) out.push(`letter-spacing: ${(n.letterSpacing / 100).toFixed(3)}em;`);
  }
  if (n.blend) out.push(`mix-blend-mode: ${n.blend};`);
  return out.join('\n');
}

/** I — the browser's own eyedropper; the colour lands on the selection's top fill. */
async function eyedrop(c: EditorCtx) {
  const ED = (window as unknown as { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper;
  if (!ED) return c.toast('Colour picking needs Chrome or Edge');
  try {
    const { sRGBHex } = await new ED().open();
    const hex = sRGBHex.startsWith('#') ? sRGBHex.toUpperCase() : `#${sRGBHex.match(/\d+/g)!.slice(0, 3).map((v) => (+v).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
    if (!hasSel(c)) {
      await navigator.clipboard?.writeText(hex).catch(() => {});
      return c.toast(`${hex} copied`);
    }
    editSel(c, (d, ids) =>
      ids.forEach((i) => {
        const n = d.get(i)!;
        const fills = n.fills.length ? n.fills.map((f, k) => (k === n.fills.length - 1 ? { ...f, type: 'SOLID' as const, color: hex } : f)) : [{ id: uid(), type: 'SOLID' as const, color: hex, opacity: 1, visible: true }];
        setProps(d, i, { fills });
      }),
    );
  } catch {
    /* cancelled */
  }
}

/* typing "5" then "5" quickly gives 55%, like Figma */
let lastDigit: { at: number; d: number } | null = null;
function setOpacityKey(c: EditorCtx, digit: number) {
  const now = Date.now();
  let v = digit === 0 ? 1 : digit / 10;
  if (lastDigit && now - lastDigit.at < 500) v = (lastDigit.d * 10 + digit) / 100;
  lastDigit = { at: now, d: digit };
  editSel(c, (d, ids) => ids.forEach((i) => setProps(d, i, { opacity: v })));
}

function textToggle(c: EditorCtx, patch: (n: BNode) => Partial<BNode>) {
  const editing = c.store.editingText;
  const ids = editing ? [editing] : sel(c).filter((i) => node(c, i)?.type === 'TEXT');
  if (!ids.length) return;
  if (editing) {
    // keep the text session open: apply live to the transaction base
    c.store.live((d) => ids.forEach((i) => setProps(d, i, patch(d.get(i)!))));
    return;
  }
  c.store.edit((d) => ids.forEach((i) => setProps(d, i, patch(d.get(i)!))));
}

function siblingStep(c: EditorCtx, dir: 1 | -1) {
  const d = doc(c);
  const first = sel(c)[0];
  if (!first) {
    const top = childrenOf(d, c.store.pageRef.current);
    if (top.length) c.store.setSelection([top[dir === 1 ? 0 : top.length - 1]]);
    return;
  }
  const sibs = childrenOf(d, d.nodes[first].parent);
  const i = sibs.indexOf(first);
  c.store.setSelection([sibs[(i + dir + sibs.length) % sibs.length]]);
}

function frameStep(c: EditorCtx, dir: 1 | -1) {
  const d = doc(c);
  const frames = childrenOf(d, c.store.pageRef.current)
    .filter((i) => isFrameish(d.nodes[i]) || d.nodes[i].type === 'SECTION')
    .sort((a, b) => d.nodes[a].y - d.nodes[b].y || d.nodes[a].x - d.nodes[b].x);
  if (!frames.length) return;
  const cur = frames.indexOf(sel(c)[0]);
  const next = frames[(cur + dir + frames.length) % frames.length];
  c.store.setSelection([next]);
  fitBox(c, absBox(d, next), 4);
}

function pageStep(c: EditorCtx, dir: 1 | -1) {
  const pages = doc(c).pages;
  const i = pages.findIndex((p) => p.id === c.store.pageRef.current);
  c.store.setPageId(pages[(i + dir + pages.length) % pages.length].id);
}

export const actionById = (id: string) => ACTIONS.find((a) => a.id === id)!;

export function runAction(c: EditorCtx, id: string) {
  const a = actionById(id);
  if (a && (!a.enabled || a.enabled(c))) a.run(c);
}
